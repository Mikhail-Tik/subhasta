import {
  BufferGeometry, Color, Float32BufferAttribute, Group, Material, Mesh,
  Object3D, Vector3, type ColorRepresentation,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export type Point = [number, number, number]
export const vec = (p: Point) => new Vector3(...p)
export const tau = Math.PI*2
export function random(seed: number) {
  return () => ((seed = (Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}
export function grid(width: number, height: number, sample: (u: number, v: number) => Point, wrap = false) {
  const positions: number[] = [], uv: number[] = [], indices: number[] = []
  for (let j = 0; j <= height; j++) for (let i = 0; i <= width; i++) {
    const u = i/width, v = j/height
    positions.push(...sample(u,v))
    uv.push(u,v)
    if (i && j) {
      const d = j*(width+1)+i, a = d-width-2
      indices.push(a,a+1,d, d,d-1,a)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  g.computeVertexNormals()
  if (wrap) {
    const normals = g.getAttribute('normal')
    for (let a = 0; a < normals.count; a += width+1) {
      const b = a+width
      const n = new Vector3().fromBufferAttribute(normals,a).add(new Vector3().fromBufferAttribute(normals,b)).normalize()
      normals.setXYZ(a,n.x,n.y,n.z)
      normals.setXYZ(b,n.x,n.y,n.z)
    }
  }
  return g
}

// Fuse fixed parts by material. A movable object gets its own local batch.
export class Parts {
  private groups = new Map<Material,BufferGeometry[]>()
  put(shape: BufferGeometry, mat: Material, colour: ColorRepresentation, at: Point = [0,0,0], angles: Point = [0,0,0]) {
    const t = new Object3D()
    t.position.set(...at)
    t.rotation.set(...angles)
    t.updateMatrix()
    shape.applyMatrix4(t.matrix)
    const c = new Color(colour)
    const colours = new Float32Array(shape.attributes.position.count*3)
    for (let i = 0; i < colours.length; i += 3) c.toArray(colours,i)
    shape.setAttribute('color',new Float32BufferAttribute(colours,3))
    if (!this.groups.has(mat)) this.groups.set(mat,[])
    this.groups.get(mat)!.push(shape)
    return shape
  }
  finish(cast = true) {
    const out = new Group()
    for (const [material, parts] of this.groups) {
      const piece = new Mesh(mergeGeometries(parts),material)
      piece.castShadow = cast
      piece.receiveShadow = true
      out.add(piece)
    }
    this.groups.clear()
    return out
  }
}

// Tube with a varying cross-section along a line. The angular coordinate is
// reversed so the triangles point outwards. Coordinates here are in metres.
export function pole(a: Point, b: Point, r: number, end = r, sides = 10) {
  const root = vec(a), axis = vec(b).sub(root)
  const side = new Vector3(0,0,1).cross(axis).normalize()
  if (!side.lengthSq()) side.set(1,0,0)
  const up = new Vector3().crossVectors(side,axis).normalize()
  return grid(sides,3,(u,v) => {
    const t = v < .5 ? 0 : 1
    const radius = v === 0 || v === 1 ? .0001 : t ? end : r
    return root.clone().addScaledVector(axis,t).addScaledVector(side,radius*Math.cos(u*tau))
      .addScaledVector(up,radius*Math.sin(u*tau)).toArray()
  },true)
}

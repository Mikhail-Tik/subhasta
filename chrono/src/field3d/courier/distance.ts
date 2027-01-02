import { pocket } from './pocket';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as T from 'three';
import type { Air } from './air';

// A distant figure is the same person in the same clothes, posed once.
// Bind-space bones and separate material passes stay out of the frame.
// A single forward bend about the waist carries the breath at this scale.
function distantMaterial(u: Air) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .91 });
  m.onBeforeCompile = shader => {
    shader.uniforms.clock = u.time;
    shader.vertexShader = 'uniform float clock; attribute vec2 breath;\n' + shader.vertexShader.replace('#include <begin_vertex>', /* glsl */ `
      #include <begin_vertex>
      transformed.x += breath.x*.017*sin(clock*.73+breath.y);
      transformed.z += breath.x*.014*sin(1.72*clock+breath.y);
    `);
  };
  return m;
}

export function distant(man: T.Object3D) {
  const geometry = new T.BufferGeometry();
  man.updateMatrixWorld(true);
  // Reserve an upper bound in typed scratch storage. The welded geometry
  // receives a compact slice. In particular, no JS array grows per vertex.
  let vertices = 0, faces = 0;
  man.traverse(o => {
    if (!(o instanceof T.Mesh)) return;
    vertices += o.geometry.attributes.position.count;
    faces += o.geometry.index?.count ?? o.geometry.attributes.position.count;
  });
  const points = new Float32Array(vertices * 3), colours = new Float32Array(points.length);
  const indices = new Uint32Array(faces);
  let used = 0, end = 0;
  const p = new T.Vector3(), local = new T.Matrix4(), inverse = man.matrixWorld.clone().invert();
  const skin = new T.Color(0xb78469);
  man.traverse(o => {
    if (!(o instanceof T.Mesh)) return;
    const g = o.geometry, panel = g.attributes.panel, tint = g.attributes.color;
    local.multiplyMatrices(inverse, o.matrixWorld);
    const dyes: T.Color[] | undefined = o.userData.dyes;
    const fallback = o.material.color;
    const n = g.attributes.position.count;
    // Weld in the posed local frame. Preserve material boundaries and small
    // equipment. A hand and the trouser underneath never share a vertex.
    const cells = new Map<number, number>();
    const scale = (o.name === 'Face' ? 52 : dyes ? 29 : 49) * (pocket ? .69 : 1);
    const index = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      o.getVertexPosition(i, p).applyMatrix4(local);
      const part = panel?.getX(i) ?? 0;
      const key = Math.round(p.x * scale) + 2048 * (Math.round(p.y * scale)
        + 2048 * (Math.round(p.z * scale) + 2048 * part));
      const known = cells.get(key);
      if (known !== undefined) { index[i] = known; continue }
      const v = used / 3;
      cells.set(key, v);
      index[i] = v;
      const dye = o.name === 'Face' ? skin : dyes?.[part] ?? fallback;
      const dirt = dyes ? .52 + .22 * Math.min(1, p.y) : 1;
      points[used] = p.x; points[used + 1] = p.y; points[used + 2] = p.z;
      colours[used++] = dye.r * dirt * (tint?.getX(i) ?? 1);
      colours[used++] = dye.g * dirt * (tint?.getY(i) ?? .85);
      colours[used++] = dye.b * dirt * (tint?.getZ(i) ?? .76);
    }
    const size = g.index?.count ?? n;
    const at = (i: number) => index[g.index?.getX(i) ?? i];
    for (let i = 0; i < size; i += 3) {
      const a = at(i), b = at(i + 1), c = at(i + 2);
      if (a !== b && a !== c && b !== c) { indices[end++] = a; indices[end++] = b; indices[end++] = c }
    }
  });
  geometry.setAttribute('position', new T.BufferAttribute(points.slice(0, used), 3));
  geometry.setAttribute('color', new T.BufferAttribute(colours.slice(0, used), 3));
  geometry.setIndex(new T.BufferAttribute(indices.slice(0, end), 1));
  geometry.computeVertexNormals();
  const breath = new T.BufferAttribute(new Float32Array(used / 3 * 2), 2);
  const phase = man.position.x * 1.4 + man.position.z * .8;
  for (let i = 0; i < breath.count; i++) breath.setXY(i, Math.max(0, points[i * 3 + 1] - .73), phase);
  geometry.setAttribute('breath', breath);
  geometry.applyMatrix4(man.matrixWorld);
  return geometry;
}

// The vertex AND index buffers stay resident. Joining adjacent ranges costs
// one extra draw when the visible people split into two groups but avoids
// resending the entire camp index buffer as the rider passes a single man.
export function farGroup(scene: T.Scene, u: Air, parts: T.BufferGeometry[]) {
  const geometry = mergeGeometries(parts);
  const mesh = new T.Mesh(geometry, [distantMaterial(u)]);
  geometry.addGroup(0, geometry.index!.count, 0);
  const spans = parts.map(g => g.index!.count);
  const enabled = spans.map(() => true);
  mesh.name = 'camp-distance';
  scene.add(mesh);
  let dirty = false;
  return {
    show(i: number, far: boolean) {
      if (far === enabled[i]) return;
      dirty = true;
      enabled[i] = far;
    },
    update() {
      if (!dirty) return;
      geometry.clearGroups();
      let first = 0, end = 0;
      for (let i = 0; i < spans.length; i++) {
        end += spans[i];
        if (!enabled[i]) first = end;
        else if (!enabled[i + 1]) geometry.addGroup(first, end - first, 0);
      }
      mesh.visible = geometry.groups.length > 0;
      dirty = false;
    },
  };
}

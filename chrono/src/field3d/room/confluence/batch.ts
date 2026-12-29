import * as THREE from 'three';

export type Point = [number, number, number];
export const tau = 2 * Math.PI;
export const colour = (hex: number, value = 1) => new THREE.Color(hex).multiplyScalar(value);
export type Paint = THREE.Color | number;

/** Join indexed parts without flattening the normals of cloth, limbs or foliage into one another.
 *  A batch is built once. Its frame is the local coordinate system of a person, boat or building. */
export class Batch {
  // End caps of joined twigs and branches are buried inside the next fork.
  constructor(private readonly openJoints=false) {}
  frame = new THREE.Matrix4();
  private readonly p: number[] = [];
  private readonly n: number[] = [];
  private readonly rgb: number[] = [];
  private readonly ix: number[] = [];
  private readonly motion: number[] = [];
  private readonly joints: number[] = [];
  private readonly rest: number[] = [];
  private readonly thread: number[] = [];
  private readonly patches: number[] = [];
  get count(){return this.p.length/3;}
  stride=0;
  fabric=3;
  fold=0;
  neck: THREE.Vector3 | null = null;
  eye = 0;
  sway: Point = [0, 0, 0];
  // The head and an arm never share a vertex. Reuse the joint slot,
  // including the blend around the elbow and a delayed fingertip weight.
  sleeve(start:number,index:number,bend:number,hand:number,tip=0,end=this.count) {
    for(let i=start;i<end;i++){
      const j=i*4;
      this.joints[j]=index;this.joints[j+1]=-12-tip;
      this.joints[j+2]=bend;this.joints[j+3]=hand;
    }
  }
  place(x: number, y: number, z: number, angle = 0, scale = 1) {
    this.frame.makeRotationY(angle).scale(new THREE.Vector3(scale, scale, scale)).setPosition(x, y, z);
  }
  add(g: THREE.BufferGeometry, paint: Paint) {
    const base = this.p.length / 3, c = typeof paint === 'number' ? colour(paint) : paint;
    if(this.sway[1]) {
      // Rest coordinates in metres, before the head turns or its wearer moves.
      const uv=g.getAttribute('skinUv'), weight=g.getAttribute('skinW');
      const pos=g.getAttribute('position'), thin=g.getAttribute('thin'), patch=g.getAttribute('atlas');
      for(let i=0;i<pos.count;i++) {
        // Keep the P-16 UV seams in the existing three-component slot. The
        // lower range belongs to the middle-distance atlas and walking limbs.
        if(uv && weight)this.patches.push(uv.getX(i),uv.getY(i),2+weight.getX(i));
        else this.patches.push(patch?.getX(i)??0,patch?.getY(i)??0,patch?.getZ(i)??this.stride);
        this.rest.push(pos.getX(i),pos.getY(i)+(this.neck?1.585:0),pos.getZ(i));
        this.thread.push(this.fabric,thin?.getX(i)??this.fold,this.sway[0]);
      }
    }
    g.applyMatrix4(this.frame);
    const pos = g.getAttribute('position'), tint = g.getAttribute('tint') ?? g.getAttribute('color'), normal = g.getAttribute('normal');
    for (let i = 0; i < pos.count; i++) {
      this.p.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      this.n.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      if (tint) this.rgb.push(c.r * tint.getX(i), c.g * tint.getY(i), c.b * tint.getZ(i));
      else this.rgb.push(c.r, c.g, c.b);
      if (this.sway[1]) {
        this.motion.push(this.sway[0],this.sway[1],this.sway[2]);
        this.joints.push(this.neck?.x ?? 0,this.neck?.y ?? -10,this.neck?.z ?? 0,this.eye);
      }
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.ix.push(base + g.index.getX(i));
    else for (let i = 0; i < pos.count; i++) this.ix.push(base + i);
    g.dispose();
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, paint: Paint, tilt = 0, roll = 0) {
    this.add(new THREE.BoxGeometry(w, h, d).rotateX(tilt).rotateZ(roll).translate(x, y, z), paint);
  }
  oval(at: Point, size: Point, paint: Paint, roll = 0, tilt = 0, sides = 10) {
    this.add(new THREE.SphereGeometry(1, sides, Math.max(4, sides / 2)).scale(...size).rotateZ(roll).rotateX(tilt).translate(...at), paint);
  }
  rod(a: Point, b: Point, r: number, end: number, paint: Paint, sides = 6) {
    const delta = new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
    const g = new THREE.CylinderGeometry(end, r, delta.length(), sides, 1, this.openJoints);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize()));
    this.add(g.translate((a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2), paint);
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    for (const [key, list] of [['position', this.p], ['normal', this.n], ['color', this.rgb], ['sway', this.motion], ['rest',this.rest], ['thread',this.thread],['atlas',this.patches]] as const) {
      if (!list.length) continue;
      if (list.length !== this.p.length) throw Error('Incomplete vertex attribute: ' + key);
      g.setAttribute(key, new THREE.Float32BufferAttribute(list, 3));
    }
    if (this.joints.length) g.setAttribute('joint',new THREE.Float32BufferAttribute(this.joints,4));
    g.setIndex(this.ix);
    return g;
  }
}

export function solid(group: THREE.Group, geometry: THREE.BufferGeometry, name: string, shadows = false) {
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide}));
  mesh.castShadow = mesh.receiveShadow = shadows;
  mesh.name = name;
  group.add(mesh);
  return mesh;
}

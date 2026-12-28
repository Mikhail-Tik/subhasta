// Batched, indexed solids. Metres, y up, viewer looking towards -z.
import * as T from 'three';

export type Point = [number, number, number];
export const tau = 2 * Math.PI;
export function random(seed: number) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
}
export const tint = (color: number, light: number) => new T.Color(color).multiplyScalar(light).getHex();
const cube = new T.BoxGeometry(), origin: Point = [0, 0, 0], unit: Point = [1, 1, 1];
export const plain = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, side: T.DoubleSide });
// A coarse grain fixed in object space keeps cloth and dusty armour from
// looking like polished plastic and stays attached when a person turns.
plain.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 p;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n p=position;');
  shader.fragmentShader='varying vec3 p;\n'+shader.fragmentShader.replace('#include <color_fragment>', `
    #include <color_fragment>
    vec3 grainCell=floor(p*450.);
    float fibre=fract(sin(dot(grainCell,vec3(6.2,18.34,53.7)))*853.47);
    float worn=fract(sin(dot(floor(p*48.),vec3(3.64,52.8,12.45)))*773.8);
    float broad=sin(14.*p.z+7.*p.y)*cos(17.*p.x+5.*p.z);
    diffuseColor.rgb*=.855+.17*fibre+.12*worn+.05*broad;
  `);
};
const matte = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });

// The pale, broken paint visible on the skirts in Ф2, frame 17. Sample in
// object space so it follows the moving parts. Rubber and dark iron stay dark.
export const armourFinish = plain.clone();
armourFinish.onBeforeCompile = (shader, renderer) => {
  plain.onBeforeCompile(shader, renderer);
  shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>', `
    vec3 spot=p*vec3(4.8,2.1,3.6)+sin(19.*p.yzx)*.18;
    float mask=sin(spot.x+spot.y*.8+cos(spot.z*1.3))+.8*cos(spot.z+spot.x*.6-.4*spot.y);
    float enamel=smoothstep(.087,.153,diffuseColor.g);
    diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.53,.61,.58),vec3(1.67,1.54,1.56),smoothstep(-.68,-.51,mask)),enamel);
    diffuseColor.rgb+=enamel*smoothstep(.88,1.,mask)*vec3(.19,.148,.115);
    #include <roughnessmap_fragment>
  `);
};

export class Batch {
  private xyz: number[] = [];
  private norms: number[] = [];
  private rgb: number[] = [];
  private index: number[] = [];
  // Keep the shared room material tags across the two batching steps of
  // a skinned figure. Buildings and vehicles don't pay for this channel.
  private stuff?:number[];
  cloth(g:T.BufferGeometry,colour:number,kind:number,code=0) {
    const a=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<a.length/3;i++){
      a[3*i]=kind;a[3*i+1]=g.attributes.thin?.getX(i)??code;a[3*i+2]=1;
    }
    g.setAttribute('aStuff',new T.BufferAttribute(a,3));
    this.add(g,colour);
  }
  add(g: T.BufferGeometry, color: number, at = origin, scale = unit, rotation: Point | T.Quaternion = origin) {
    const d = this.xyz.length / 3;
    const rot = rotation instanceof T.Quaternion ? rotation : new T.Quaternion().setFromEuler(new T.Euler(...rotation));
    const m = new T.Matrix4().compose(new T.Vector3(...at), rot, new T.Vector3(...scale));
    const n = new T.Matrix3().getNormalMatrix(m), v = new T.Vector3(), c = new T.Color(color);
    const { position, normal, tint, color: col } = g.attributes;
    const shade = tint ?? col;
    const stuff=g.attributes.aStuff;
    if(stuff&&!this.stuff){
      this.stuff=[];
      for(let i=0;i<d;i++)this.stuff.push(8,0,1);
    }
    if(this.stuff)for(let i=0;i<position.count;i++)this.stuff.push(stuff?.getX(i)??8,stuff?.getY(i)??0,1);
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(m);
      this.xyz.push(v.x, v.y, v.z);
      v.fromBufferAttribute(normal, i).applyNormalMatrix(n);
      this.norms.push(v.x, v.y, v.z);
      if (shade) this.rgb.push(c.r * shade.getX(i), c.g * shade.getY(i), c.b * shade.getZ(i));
      else this.rgb.push(c.r, c.g, c.b);
    }
    if (g.index) for (let i = 0; i < g.index.count; ++i) this.index.push(d + g.index.getX(i));
    else for (let i = 0; i < position.count; ++i) this.index.push(d + i);
  }
  box(at: Point, size: Point, c: number, turn?: Point) { this.add(cube, c, at, size, turn); }
  oval(at: Point, size: Point, c: number, seg = 12, turn?: Point) {
    this.add(new T.SphereGeometry(1, seg, Math.max(4, seg / 2)), c, at, size, turn);
  }
  rod(a: Point, b: Point, r: number, c: number, end = r, seg = 8) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a));
    const tube = new T.CylinderGeometry(end, r, v.length(), seg);
    this.add(tube, c, [(a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2], unit,
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()));
  }
  wire(path: Point[], r: number, c: number, steps = 12, sides = 5) {
    this.add(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p => new T.Vector3(...p))), steps, r, sides), c);
  }
  geometry() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.norms, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3));
    if(this.stuff)g.setAttribute('aStuff',new T.Float32BufferAttribute(this.stuff,3));
    return g.setIndex(this.index);
  }
  mesh(parent: T.Object3D, close = false, material: T.Material = close ? plain : matte) {
    const mesh = new T.Mesh(this.geometry(), material);
    mesh.castShadow = mesh.receiveShadow = close;
    parent.add(mesh);
    return mesh;
  }
}

// Smooth periodic noise for smoke, mottled masonry and worn surfaces.
export function noise(seed: number) {
  const rand = random(seed), map = Float32Array.from({ length: 65536 }, rand);
  const read = (i: number, j: number) => map[(i & 255) + ((j & 255) << 8)];
  return (x: number, y: number) => {
    const i = Math.floor(x), j = Math.floor(y), a = x-i, b = y-j;
    const u = a*a*(3-2*a), v = b*b*(3-2*b);
    return (1-v)*((1-u)*read(i,j)+u*read(i+1,j))+v*((1-u)*read(i,j+1)+u*read(i+1,j+1));
  };
}
export function paint(size: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d')!);
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

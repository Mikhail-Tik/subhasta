import * as T from 'three';
import { atmosphere, dice, world, type Air } from './air';

export function rise(x: number, z: number) {
  const d = Math.hypot(x, z);
  return T.MathUtils.smoothstep(d, 6, 39) * (1.5 * Math.sin(.181 * x + .02 * z) + .86 * Math.sin(z * .125) - 3.4)
    + T.MathUtils.smoothstep(d, 52, 190) * (4 + 3 * Math.sin(x * .04 + z * .083));
}
export function land(u: Air) {
  const g = new T.PlaneGeometry(500, 500, 144, 144).rotateX(-Math.PI / 2);
  const p = g.getAttribute('position');
  // Concentrate the grid at the hooves. Only the far hills need metre cells.
  const ground = (v: number) => v * (.08 + .92 * Math.abs(v) / 250);
  for (let i = 0; i < p.count; i++) {
    const x = ground(p.getX(i)), z = ground(p.getZ(i));
    p.setXYZ(i, x, rise(x, z), z);
  }
  return new T.Mesh(g, new T.ShaderMaterial({
    uniforms: u, vertexShader: world, fragmentShader: atmosphere + /* glsl */ `
    float shadow(vec2 p, vec2 at, vec2 size){
      vec2 d=(p-at)/size;
      return exp(-dot(d,d));
    }
    void main(){
      vec2 p=pos.xz;
      float a=billow(p*2.), dirt=billow(p*34.);
      float road=abs(p.x-.8-.50*sin(p.y*.64)+.08*p.y+.47*(a-.5));
      vec3 c=mix(vec3(.137,.13,.125),vec3(.11,.13,.11),smoothstep(.55,1.08,road));
      c*=.39+a*.61+dirt*.4;
      float wet=smoothstep(.49,.6,a*.58+.42*dirt-.38*smoothstep(.32,.72,road));
      float shine=shadow(p,vec2(1.67,-.83),vec2(.14,.9));
      c+=wet*(vec3(.24,.29,.39)*(.7+.3*dirt)+vec3(.76,.26,.06)*shine);
      c+=vec3(.86,.38,.097)/(1.+1.7*dot(p-vec2(2.8,-2.),p-vec2(2.8,-2.)));
      c*=1.-.71*shadow(p,vec2(-1.15,0.),vec2(1.06,.56));
      c*=1.-.73*shadow(p,vec2(-.58,.72),vec2(.45,.35));
      c*=1.-.73*shadow(p,vec2(2.,-2.6),vec2(.55,.45))-.8*shadow(p,vec2(3.85,-2.15),vec2(.41,.3));
      c*=1.-.74*shadow(p,vec2(1.91,.57),vec2(.25,.34))-.36*shadow(p,vec2(1.88,.94),vec2(.2,.17));
      c*=1.-.72*shadow(p,vec2(-1.78,-.12),vec2(.19,.34))-.82*shadow(p,vec2(-.60,.14),vec2(.19,.37));
      paint(air(c,pos));
    }`}));
}

// Staggered wood edges. Each crown is cut through by gaps of several sizes.
export function wood(u: Air) {
  const rnd = dice(37);
  const vertices: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i < 1750; i++) {
    const z = -25 - rnd() * 160, x = (rnd() - .5) * (-z * 2 + 25);
    if (Math.abs(x + z * .31) < 18 && z > -80 || Math.sin(x * .085 + z * .07) > .24) continue;
    const h = (2 + 6 * rnd()) * (1 + .28 * Math.sin(x * .5)), w = h * (.22 + rnd() * .27), y = rise(x, z) - .5;
    const j = vertices.length / 3;
    vertices.push(x - w, y, z, x + w, y, z, x - w, y + h, z, x + w, y + h, z);
    uv.push(-1, 0, 1, 0, -1, 1, 1, 1);
    idx.push(j, j + 1, j + 2, j + 2, j + 1, j + 3);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  return new T.Mesh(geo, new T.ShaderMaterial({
    uniforms: u,
    vertexShader: 'varying vec2 coord;' + world.replace('void main(){', 'void main(){coord=uv;'),
    fragmentShader: atmosphere + /* glsl */ `
    varying vec2 coord;
    void main(){
      float shade=billow(pos.xy*2.+pos.z);
      float r=length(vec2(coord.x*1.12,(coord.y-.59)*2.4));
      if(r+.77*shade>1.26 && abs(coord.x)>.06*(1.-coord.y))discard;
      paint(air(vec3(.048,.074,.085)+shade*.107,pos));
    }`}));
}

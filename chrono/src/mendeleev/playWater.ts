import * as T from 'three';
import { clear } from './finish';

export function playWater(scene:T.Scene,POND:T.Vector3,WET:number) {
  /* melted snow: on wool it does not soak in but stands, a lens with a swollen edge */
  const water = (() => { const g = new T.CircleGeometry(1, 180, 0).toNonIndexed(); g.dispose(); const R = 40, S = 160, v: number[] = [], ix: number[] = [];
    for (let j = 0; j <= R; j++) for (let i = 0; i < S; i++) { const a = i / S * Math.PI * 2, q = Math.pow(j / R, .6), w = WET * (1 + .10 * Math.sin(a * 2 + 1) + .06 * Math.sin(a * 3 + 2.4) + .025 * Math.sin(a * 7)); v.push(Math.cos(a) * w * q, .058 * Math.pow(1 - Math.pow(q, 7), .5), Math.sin(a) * w * q); if (j) { const n = (i + 1) % S, a0 = (j - 1) * S; ix.push(a0 + i, a0 + n, j * S + i, a0 + n, j * S + n, j * S + i); } }
    const m = new T.BufferGeometry(); m.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); m.setIndex(ix); m.computeVertexNormals(); return m; })();
  const drops = { value: Array.from({ length: 4 }, () => new T.Vector4(0, 0, 0, 0)) };
  const wet = clear({ tint: 0x9fc4b8, thin: .035, edge: .30, rough: .015 }); wet.envMapIntensity = 2.6;
  { const was = wet.onBeforeCompile; wet.onBeforeCompile = (s, r) => { was.call(wet, s, r); s.uniforms.drops = drops; s.fragmentShader = s.fragmentShader.replace('varying vec3 vL, vW;', 'varying vec3 vL, vW; uniform vec4 drops[4];')
    /* rings that run from what moves on it */
    .replace('#include <normal_fragment_maps>', `{ vec3 nw = normalize((vec4(normal, 0.) * viewMatrix).xyz); vec2 g = vec2(0.); for (int i = 0; i < 4; i++) { vec4 d = drops[i]; vec2 v = vW.xz - d.xy; float q = length(v); g += v / max(q, .004) * cos(q * 150. - time * d.w) * d.z * exp(-q * 9.); } g += (vec2(n3(vec3(vW.xz * 13., time * .5)), n3(vec3(vW.zx * 13. + 7., time * .5))) - .5) * .05; nw = normalize(nw + vec3(g.x, 0., g.y)); normal = normalize((viewMatrix * vec4(nw, 0.)).xyz); }`); }; }
  const pond = new T.Mesh(water, wet); pond.position.copy(POND); pond.renderOrder = 3; scene.add(pond);

  function bubbles(_t:number, _chip:T.Vector3, _a:number, _ball:T.Vector3, _b:number) {}
  return { pond, drops, bubbles };
}

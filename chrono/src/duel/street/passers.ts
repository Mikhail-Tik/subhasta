import * as T from 'three';
import { MOVED } from './matter';
import type { Shade } from './light';
import type { Part } from './load';

/** where each has business: a way over the snow [x, z], how fast (0: he stands at his work), where on it he is when the viewer comes */
export interface Way { part: string; way: [number, number][]; pace: number; from: number; tall?: number; work?: number; ice?: boolean }
const WAYS: Way[] = [
  { part: 'go-hawker', way: [[-24, -47.4], [-6.8, -46.6], [6.6, -46.5], [90, -47.2]], pace: 1.15, from: 50 },
  { part: 'go-clerk', way: [[4.65, -120], [4.65, -44.4], [4.62, -30], [4.62, -17], [4.65, -44.4], [4.65, -120]], pace: 1.55, from: 86 },
  { part: 'go-officer', way: [[12.6, -200], [12.7, -58], [9.5, -47], [60, -46.8]], pace: 1.3, from: 188 },
  { part: 'go-pails', way: [[-15.5, -20], [-14, -33], [-15, -20]], pace: .62, from: 5, ice: true },
  { part: 'go-water', way: [[19, -10], [44, -26], [80, -31]], pace: .75, from: 9, ice: true },
  { part: 'go-boy', way: [[-41, 4.6], [-24, 3.4], [-12.5, 5.2], [-15, 14], [-12, 40], [-9, 190]], pace: 1.2, from: 17 },
  { part: 'go-yardman', way: [[-10.9, 2.5], [-9.9, 2.9]], pace: 0, from: .5, work: 1 },
  { part: 'go-cab', way: [[-170, -51.2], [170, -51.2]], pace: 3.6, from: 176 },
  { part: 'go-cab', way: [[2.2, 280], [1.9, 60], [2.0, 22], [2.2, 280]], pace: 3.1, from: 118 },
  /* the street beyond, as far as the cathedral: it is noon and people are about */
  { part: 'go-cab', way: [[-4.2, -410], [-3.4, -240], [-4.6, -64], [-1.2, -230], [-4.2, -410]], pace: 3.3, from: 262 },
  { part: 'go-cab', way: [[2.4, -90], [1.2, -520], [3.4, -520], [2.4, -90]], pace: 2.9, from: 88 },
  { part: 'go-officer', way: [[-16.6, -63], [-16.9, -210], [-16.4, -330], [-16.6, -63]], pace: 1.35, from: 21 },
  { part: 'go-pails', way: [[-17.4, -96], [-9, -99], [11.6, -93], [-17.4, -96]], pace: .7, from: 13 },
  { part: 'go-hawker', way: [[11.9, -190], [12.1, -78], [11.7, -300], [11.9, -190]], pace: 1.05, from: 74 },
  { part: 'go-clerk', way: [[-14.8, -88], [-12, -140], [10.8, -152], [11.6, -300], [-14.8, -88]], pace: 1.45, from: 47 },
];
/** crows: on the frieze, by the road, and three that the wind throws about */
const SIT: [number, number, number, number][] = [[-3.1, 6.70, -.05, .8], [-2.78, 6.70, .03, 2.5], [3.35, 6.70, -.06, -1.1], [-2.9, .09, 9.7, 1.9], [-3.5, .09, 10.3, .4], [-2.5, .08, 10.9, 3.3], [-11.6, .10, 6.4, 2.2]];

const DECK = (z: number): number => { const q = (-z - 21.5) / 21.5; return Math.abs(q) < 1 ? .62 * (1 - q * q) + .044 : .05; };

export function passers(parts: Part[], shade: Shade, time: T.IUniform<number>, going: (g: T.Vector3) => T.ShaderMaterial, some: (w: Way) => boolean = () => true): { meshes: T.Mesh[]; under: T.Mesh[]; tick(dt: number): void } {
  const get = (n: string): T.BufferGeometry | undefined => parts.find((p) => p.name === n)?.geometry, meshes: T.Mesh[] = [], ticks: ((dt: number) => void)[] = [];
  const mesh = (part: string, gait: T.Vector3): T.Mesh | null => {
    const g = get(part); if (!g) return null; const o = new T.Mesh(g, going(gait)); o.name = part; o.userData.depth = shade.depth(time, MOVED, gait); o.rotation.order = 'YXZ'; meshes.push(o); return o;
  };
  /* what the open sky does not reach under him: a soft dark on the snow about his feet, without which he hangs over it */
  const dark = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec2 v; void main() { v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; void main() { float r = length(v); gl_FragColor = vec4(.02, .03, .06, .84 * pow(max(0., 1. - r * r), 1.7)); }' }), disc = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), under: T.Mesh[] = [];
  WAYS.forEach((w, i) => { if (!some(w)) return;
    const walks = w.part !== 'go-cab', gait = new T.Vector3(1, i * 1.7, 0), o = mesh(w.part, gait); if (!o) return;
    const P = w.way.map(([x, z]) => new T.Vector2(x, z)), L = P.slice(1).map((p, k) => p.distanceTo(P[k]!)), all = L.reduce((a, b) => a + b, 0); let s = w.from, yaw = NaN, t = i * 2.3, slow = 1;
    const foot = new T.Mesh(disc, dark); foot.name = 'under'; foot.renderOrder = 1; foot.scale.set(walks ? .98 : 1.6, 1, walks ? 1.25 : 4.8); under.push(foot);
    ticks.push((dt) => {
      t += dt; const step = w.pace > 1.4 && walks ? .74 : .62;
      /* nobody keeps one pace: he looks about, slips, hurries on */
      const v = w.pace * (1 + .12 * Math.sin(t * .31 + i) + .06 * Math.sin(t * .83 + i * 2)) * slow; slow += (1 - slow) * Math.min(1, dt); s = (s + v * dt) % all;
      let k = 0, r = s; while (k < L.length - 1 && r > L[k]!) { r -= L[k]!; k++; }
      const a = P[k]!, b = P[k + 1]!, q = r / L[k]!, x = a.x + (b.x - a.x) * q + (walks ? .10 * Math.sin(t * .27 + i * 3) : 0), z = a.y + (b.y - a.y) * q, to = w.work ? 2.2 + .35 * Math.sin(t * 1.4) : Math.atan2(-(b.x - a.x), -(b.y - a.y));
      if (Number.isNaN(yaw)) yaw = to; yaw += Math.atan2(Math.sin(to - yaw), Math.cos(to - yaw)) * (1 - Math.exp(-dt * 2.4));
      gait.y += v * dt / step * Math.PI; gait.z = walks && w.pace > 0 ? Math.min(.55, .30 + v * .13) : 0;
      o.position.set(x, w.ice ? -2.63 : Math.abs(x) < 5.4 ? DECK(z) : .05, z);
      o.rotation.set(w.work ? -.03 - .07 * Math.max(0, Math.sin(t * 1.4)) : -.05 - (walks ? .02 * Math.sin(t * .7) : 0), yaw, walks ? .018 * Math.sin(gait.y) : 0); o.updateMatrixWorld();
      foot.position.set(x, o.position.y + .038, z); foot.rotation.y = yaw; foot.updateMatrixWorld();
    });
  });
  SIT.forEach(([x, y, z, yaw], i) => {
    const o = mesh('go-crow-sits', new T.Vector3(1, 0, 0)); if (!o) return; let t = i * 3.1;
    ticks.push((dt) => { t += dt; const peck = y < 1 ? Math.max(0, Math.sin(t * .9 + i * 2)) ** 6 : 0, hop = Math.max(0, Math.sin(t * .23 + i)) ** 40; o.position.set(x + .12 * Math.sin(Math.floor(t * .23 / Math.PI) * 2.7 + i), y + hop * .10, z); o.rotation.set(-peck * .75 * (.6 + .4 * Math.sin(t * 9)), yaw + .5 * Math.sin(Math.floor(t * .37 + i) * 5.1), 0); o.updateMatrixWorld(); });
  });
  for (let i = 0; i < 4; i++) {
    const gait = new T.Vector3(2, i, .8), o = mesh('go-crow', gait); if (!o) continue; let t = i * 7.7; const last = new T.Vector3(), now = new T.Vector3();
    ticks.push((dt) => {
      t += dt; const a = t * (.16 + .03 * i) + i * 1.9, r = 15 + 5 * i + 4 * Math.sin(t * .13 + i), beat = .5 + .5 * Math.sin(t * .6 + i * 2);
      now.set(-9 + 6 * i + Math.cos(a) * r, 13 + 3.2 * i + 2.2 * Math.sin(t * .41 + i) + .15 * Math.sin(gait.y) * beat, -22 + Math.sin(a) * r * .8); gait.y += dt * (7 + 7 * beat); gait.z = .18 + .75 * beat;
      const vx = now.x - last.x, vz = now.z - last.z; if (Math.hypot(vx, vz) > 1e-4) o.rotation.set(.1 * Math.sin(t * .4), Math.atan2(-vx, -vz), -.35 * Math.sin(t * .5 + i) - .15); last.copy(now); o.position.copy(now); o.scale.setScalar(1.1); o.updateMatrixWorld();
    });
  }
  const tick = (dt: number): void => { for (const f of ticks) f(dt); };
  tick(1 / 60); return { meshes, under, tick };
}

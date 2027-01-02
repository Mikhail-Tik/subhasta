import * as T from 'three';
import { Calm, CALM_PIXELS_4X } from '../../field3d/shared/calm';
import { footing } from '../street/ground';
import { Shade } from '../street/light';
import { files } from '../street/load';
import { dome, matter, MOVED } from '../street/matter';
import { passers } from '../street/passers';
import { picture } from '../street/picture';
import { airs, dust } from '../street/weather';
import { clods } from './clods';
import { friend } from './danzas';
import { meshesOf, near } from './near';
import { Passer, TOLD, wardrobe } from './people';
import { rideEar } from './sound';
import { tail } from './tail';
import bin from './way.bin?url&no-inline';
import json from './way.json?url&no-inline';

/* «Дуэль Пушкина»: роль Пушкина, начало, `#duel-pushkin`. 27 января 1837 года, первый час дня: он едет в санях к Цепному мосту, находит
   Данзаса и окликает его. Сценарий: briefs/duel-tri-roli-scenarij.md. The street is lane DP-2's own (duel/street), in a lighter cut (tools/duel/ride.mjs).
   What he does himself: he looks, he calls, he bids the driver go faster or slower. Nobody comes nearer to the eye than five metres. */
/** the bow was painted new and red with gilt knobs, as for a fair: the paint of one who drives for hire every day is dull, and rubbed to the wood */
function dull(g: T.BufferGeometry): void { const p = g.getAttribute('position'), k = g.getAttribute('kind'), t = g.getAttribute('tint') as T.BufferAttribute; for (let i = 0; i < p.count; i++) if (k.getX(i) === 10 && p.getY(i) > .95 && p.getZ(i) < 4.9) { const gilt = t.getY(i) > .5 * t.getX(i) && t.getX(i) > .3, w = .5 + .5 * Math.sin(p.getX(i) * 23 + p.getY(i) * 31) * Math.sin(p.getY(i) * 11 + 1); if (gilt) t.setXYZ(i, .16, .13, .085); else t.setXYZ(i, .20 + .10 * w, .075 + .08 * w, .055 + .05 * w); } }

export interface Ride { scene: T.Scene; camera: T.PerspectiveCamera; look: { yaw: number; pitch: number }; pace: { value: number }; danzas(): T.Vector3; readonly state: { now: number; z: number; speed: number; gap: number; called: number; seen: number }; call(): void; frame(dt: number): void; /** time goes on and nothing is drawn */ step(dt: number): void; seek(t: number): void; redraw(): void; leave(): void; score(from: number, to: number): Promise<ArrayBuffer>; info(): T.WebGLInfo['render'] }
declare global { interface Window { __ride?: Ride } }

const FOV = 58, D = Math.PI / 180, START = 25, SEAT = new T.Vector3(1.86, 1.53, 8.62), HUB = new T.Vector3(1.66, 0, 7), SKEW = .055;
const FIND = 'Где-то здесь Данзас. Левая рука у\u00a0него на\u00a0перевязи.', PLACE = 'Цепной мост, первый час дня', WHEN = 'Петербург · 27\u00a0января 1837 · Реконструкция', WHO = 'Ты\u00a0— Пушкин';
const WORDS = ['Данзас, я ехал к тебе, садись со мной в сани', 'и поедем во французское посольство, где ты будешь свидетелем одного разговора.'];
const WHENCE = 'Пушкин. Записал А.\u00a0Аммосов со\u00a0слов Данзаса, 1863 (изд.\u00a01985, с.\u00a0370)';

/** the sleigh's old rug and its trimming go: near.ts has better. And the bell under the bow goes: on 18 December 1836, five weeks before, the Senate had left bells
    to the post and the rural police alone («Запретить употребление колокольчиков всем тем, которые едут на собственных или вольнонаемных лошадях»), and Kohl heard in
    the streets of Petersburg in 1837 only the snorting of the horses and the cries of the drivers */
function bare(g: T.BufferGeometry): void {
  const p = g.getAttribute('position'), k = g.getAttribute('kind'), ix = g.index!, keep: number[] = [];
  for (let i = 0; i < ix.count; i += 3) { const v = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (v.every((x) => k.getX(x) === 1 && p.getY(x) > 1.5 && p.getZ(x) < 5)) continue; if (v.some((x) => k.getX(x) === 6 && p.getZ(x) < 8.44 && p.getZ(x) > 7.4 && p.getY(x) > .2)) continue; keep.push(...v); }
  g.setIndex(keep); strew(g);
}
/** the straw on the floor of the sleigh lay like matches, few and thick: every stalk is made thin, bent a little, and there are three times as many */
function strew(g: T.BufferGeometry): void {
  const p = g.getAttribute('position') as T.BufferAttribute, k = g.getAttribute('kind'), ix = g.index!, up = new Map<number, number>(), find = (a: number): number => { while (up.get(a)! !== a) a = up.get(a)!; return a; }, is = (i: number): boolean => k.getX(i) === 11;
  for (let i = 0; i < p.count; i++) if (is(i)) up.set(i, i); const spot = new Map<string, number>(); for (const i of up.keys()) { const s = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 8e3)).join(); const a = spot.get(s); if (a === undefined) spot.set(s, i); else up.set(find(i), find(a)); }
  const tris: number[] = []; for (let i = 0; i < ix.count; i += 3) { const [a, b, c] = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (!is(a)) continue; tris.push(a, b, c); up.set(find(b), find(a)); up.set(find(c), find(a)); }
  const stalks = new Map<number, number[]>(); for (const i of up.keys()) { const a = find(i); stalks.get(a)?.push(i) ?? stalks.set(a, [i]); }
  const more: number[] = [], V = (i: number): T.Vector3 => new T.Vector3().fromBufferAttribute(p, i), rnd = (a: number): number => { const s = Math.sin(a * 127.1) * 43758.5453; return s - Math.floor(s); }, put: [number, T.Vector3][][] = [[], [], []]; let n = 0;
  for (const own of stalks.values()) { n++; const o = V(own[0]!), far = own.reduce((a, b) => (V(b).distanceToSquared(o) > V(a).distanceToSquared(o) ? b : a)), axis = V(far).sub(o), long = axis.length() || 1; axis.divideScalar(long); const mid = own.reduce((a, b) => a.add(V(b)), new T.Vector3()).divideScalar(own.length), curl = new T.Vector3(rnd(n) - .5, .2 * rnd(n + .3), rnd(n + .7) - .5).multiplyScalar(.30);
    for (let copy = 0; copy < 3; copy++) { const turn = copy ? (rnd(n * 3 + copy) - .5) * 3 : 0, by = copy ? new T.Vector3((rnd(n * 5 + copy) - .5) * .16, -.006 * copy, (rnd(n * 7 + copy) - .5) * .22) : new T.Vector3(), size = .55 + .7 * rnd(n * 11 + copy);
      for (const i of own) { const d = V(i).sub(mid), a = d.dot(axis), side = d.addScaledVector(axis, -a).multiplyScalar(.50 + .18 * rnd(n + copy)); put[copy]!.push([i, side.addScaledVector(axis, a * size).addScaledVector(curl, a * a / long).applyAxisAngle(new T.Vector3(0, 1, 0), turn).add(mid).add(by)]); } if (copy) { const list = put[copy]!.slice(-own.length); let x0 = 9, x1 = -9; for (const [, v] of list) { x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); } const push = Math.max(0, 1.42 - x0) - Math.max(0, x1 - 2.02); for (const [, v] of list) v.x += push; } } }
  for (const [i, v] of put[0]!) p.setXYZ(i, v.x, v.y, v.z);
  const extra = [put[1]!, put[2]!], total = p.count + extra[0]!.length * 2; for (const name of Object.keys(g.attributes)) { const a = g.getAttribute(name) as T.BufferAttribute, A = new (a.array.constructor as new (n: number) => Float32Array)(total * a.itemSize); A.set(a.array as Float32Array); let at = p.count * a.itemSize; for (const e of extra) for (const [i] of e) for (let c = 0; c < a.itemSize; c++) A[at++] = a.array[i * a.itemSize + c]!; g.setAttribute(name, new T.BufferAttribute(A, a.itemSize, a.normalized)); }
  const q = g.getAttribute('position'), base = p.count; for (const [e, list] of extra.entries()) { const to = new Map<number, number>(); list.forEach(([i, v], j) => { const at = base + e * list.length + j; to.set(i, at); q.setXYZ(at, v.x, v.y, v.z); }); for (const i of tris) more.push(to.get(i)!); }
  const tint = g.getAttribute('tint') as T.BufferAttribute; for (let i = 0; i < total; i++) if ((g.getAttribute('kind')).getX(i) === 11) { const h = rnd(Math.floor(i / 9) + 3), t = .55 + .35 * h; tint.setXYZW(i, t * .92, t * .80, t * .56, tint.itemSize > 3 ? tint.getW(i) : 1); }
  g.setIndex([...Array.from(ix.array as Uint16Array), ...more]);
}
/** the horse's straps that hung beside him and his old reins: near.ts has them lie on him */
function unstrap(g: T.BufferGeometry): void {
  const p = g.getAttribute('position'), k = g.getAttribute('kind'), ix = g.index!, on = new Map<string, number>(), up: number[] = [], find = (a: number): number => { while (up[a] !== a) a = up[a] = up[up[a]!]!; return a; }, id = new Int32Array(p.count);
  for (let i = 0; i < p.count; i++) { const s = `${Math.round(p.getX(i) * 5e3)},${Math.round(p.getY(i) * 5e3)},${Math.round(p.getZ(i) * 5e3)}`; let a = on.get(s); if (a === undefined) { a = up.length; up.push(a); on.set(s, a); } id[i] = a; }
  for (let i = 0; i < ix.count; i += 3) { if (k.getX(ix.getX(i)) !== 9) continue; const a = find(id[ix.getX(i)]!); up[find(id[ix.getX(i + 1)]!)] = a; up[find(id[ix.getX(i + 2)]!)] = a; }
  const far = new Map<number, number>(); for (let i = 0; i < p.count; i++) if (k.getX(i) === 9) { const a = find(id[i]!); far.set(a, Math.max(far.get(a) ?? -9, p.getZ(i))); }
  const keep: number[] = []; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); if (k.getX(a) === 9 && far.get(find(id[a]!))! > 5.7) continue; keep.push(a, ix.getX(i + 1), ix.getX(i + 2)); } g.setIndex(keep);
  /* where the old straps lay the baked light kept their shadows: his coat is lit evenly again */
  const l = g.getAttribute('lit') as T.BufferAttribute, nb = new Map<number, Set<number>>(), skin = (i: number): boolean => k.getX(i) === 7 && p.getZ(i) > 5.05; for (let i = 0; i < ix.count; i += 3) { const v = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (!v.every(skin)) continue; for (const a of v) { const s = nb.get(id[a]!) ?? new Set<number>(); nb.set(id[a]!, s); for (const b of v) if (b !== a) s.add(id[b]!); } }
  const at = new Map<number, number[]>(); for (let i = 0; i < p.count; i++) if (nb.has(id[i]!)) at.set(id[i]!, [l.getX(i), l.getY(i), l.getZ(i)]);
  for (let turn = 0; turn < 26; turn++) { const was = new Map(at); for (const [i, s] of nb) { const o = [0, 0, 0]; let w = 0; for (const j of s) { const q = was.get(j)!, h = q[0]! + q[1]! + q[2]!, e = h * h * h; w += e; for (let c = 0; c < 3; c++) o[c]! += q[c]! * e; } const me = was.get(i)!; if (w > 0) at.set(i, me.map((x, c) => x * .4 + .6 * o[c]! / w)); } }
  for (let i = 0; i < p.count; i++) { const q = at.get(id[i]!); if (q) l.setXYZ(i, q[0]!, q[1]!, q[2]!); }
}

/** where the square meets the bridge the far, coarse snow lay over the near, fine snow like a tarpaulin, and the quay's granite stood through both */
function mend(parts: { name: string; geometry: T.BufferGeometry }[]): T.BufferGeometry {
  for (const { name, geometry: g } of parts) if (name === 'ground') { const p = g.getAttribute('position'), ix = g.index!, keep: number[] = [], in1 = (i: number): boolean => Math.abs(p.getX(i)) < 4.0 && p.getZ(i) < 1.25; for (let i = 0; i < ix.count; i += 3) { const v = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (!v.every(in1)) keep.push(...v); } g.setIndex(keep); } else if (name === 'land') {
    const p = g.getAttribute('position') as T.BufferAttribute, k = g.getAttribute('kind'), ix = g.index!, keep: number[] = [];
    for (let i = 0; i < p.count; i++) if (k.getX(i) === 3 && Math.abs(p.getX(i)) < 4.6 && p.getZ(i) > -1.6 && p.getZ(i) < 1 && p.getY(i) > -.09) p.setY(i, -.09);
    for (let i = 0; i < ix.count; i += 3) { const v = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)], x = v.reduce((a, b) => a + p.getX(b), 0) / 3, z = v.reduce((a, b) => a + p.getZ(b), 0) / 3; if (k.getX(v[0]!) === 0 && ((Math.abs(x) < 4.1 && z > -1.0 && z < 5.6) || v.some((c) => Math.abs(p.getX(c)) < 3.9 && p.getZ(c) > -.9 && p.getZ(c) < 5.3))) continue; keep.push(...v); }
    g.setIndex(keep);
  }
  const W = 150, L = 74, pos: number[] = [], kind: number[] = [], tint: number[] = [], lit: number[] = [], ix: number[] = [], n1 = (x: number, z: number): number => Math.sin(x * 5.1 + 1.3 * Math.sin(z * 3.7 + x)) * .5 + Math.sin(x * 11.7 + z * 6.3 + 2 * Math.sin(x * 2.9)) * .3 + Math.sin(z * 17.3 - x * 8.1) * .2;
  for (let j = 0; j <= L; j++) for (let i = 0; i <= W; i++) {
    const x = -4.12 + 8.24 * i / W, z = -2.35 + 3.9 * j / L, t = Math.max(0, Math.min(1, (-.25 - z) / 1.9)), up = Math.min(1, j / 5) * (1 - Math.max(0, Math.min(1, (z - .95) / .55))), r = Math.abs(x - 1.98), rut = -.020 * Math.exp(-Math.pow((r - .37) / .045, 2)) - .012 * Math.exp(-Math.pow((r - .02) / .20, 2)) + .008 * Math.exp(-Math.pow((r - .47) / .05, 2));
    pos.push(x, .012 + .118 * t * t * (3 - 2 * t) + (.022 + .011 * n1(x, z) + rut) * up - .05 * (1 - up), z); kind.push(0); tint.push(.955, .965, .985, 1); lit.push(.425, .525, .670, 1); if (i && j) { const a = j * (W + 1) + i; ix.push(a - W - 2, a - 1, a - W - 1, a - 1, a, a - W - 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const n = g.getAttribute('normal'), f = new Float32Array(n.count * 4); for (let i = 0; i < n.count; i++) f.set([n.getX(i), n.getY(i), n.getZ(i), 0], i * 4); g.deleteAttribute('normal');
  g.setAttribute('facing', new T.BufferAttribute(f, 4)); g.setAttribute('kind', new T.Float32BufferAttribute(kind, 1)); g.setAttribute('tint', new T.Float32BufferAttribute(tint, 4)); g.setAttribute('lit', new T.Float32BufferAttribute(lit, 4)); return g;
}

export async function sleigh(host: HTMLElement): Promise<Ride> {
  const q = new URLSearchParams(location.search), slow = q.has('still') || q.has('walk'), off = new AbortController(), signal = off.signal, touch = matchMedia('(pointer: coarse)').matches;
  const renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }), canvas = renderer.domElement; renderer.toneMapping = T.NoToneMapping; renderer.info.autoReset = false;
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', background: '#8fa6bd', touchAction: 'none', outline: 'none', opacity: '0', transition: slow ? '' : 'opacity 1.6s ease', cursor: 'grab' });
  canvas.tabIndex = 0; canvas.setAttribute('role', 'img'); host.style.background = '#8fa6bd';
  canvas.setAttribute('aria-label', 'Реконструкция. 27 января 1837 года, первый час дня. Ты — Пушкин, едешь в извозчичьих санях к Цепному мосту через Фонтанку. Впереди спина кучера, конь, мост; по мосту навстречу идёт Данзас, левая рука у него на перевязи. Осматривайся мышью или пальцем. Кнопка «Окликнуть» или пробел: позвать Данзаса. Стрелки вверх и вниз: ехать быстрее или тише.');
  const bar = document.createElement('div'); Object.assign(bar.style, { position: 'fixed', left: '50%', top: '62%', width: '9rem', height: '1px', transform: 'translateX(-50%)', background: 'rgba(255,255,255,.25)' });
  const fill = bar.appendChild(document.createElement('div')); Object.assign(fill.style, { width: '0', height: '100%', background: 'rgba(255,255,255,.85)', transition: 'width .4s' }); host.append(bar);
  const [f, clothes] = await Promise.all([files((s) => { fill.style.width = `${s * 100}%`; }, { bin, json }), wardrobe()]);

  const scene = new T.Scene(), camera = new T.PerspectiveCamera(FOV, 16 / 9, .08, 1400), lens = picture(renderer), time = { value: 0 }, gust = { value: 1 }, sun = new T.Vector3(...(f.place.sun as [number, number, number]));
  camera.rotation.order = 'YXZ'; lens.bright.value = 1.2;
  const shade = new Shade(sun, time, MOVED), m = matter(f, shade, time), RIDING = new Set(['horse', 'sleigh']), riding = new Map<string, T.Mesh>(), solids = new Set<T.Object3D>(), trot = new T.Vector3(3, 0, 0);
  scene.add(dome(m.uniforms));
  /* those who live on bones are lit by the same sun and sky */
  const beam = new T.DirectionalLight(new T.Color(1, .80, .58), 4.6); beam.position.copy(sun).multiplyScalar(50); scene.add(beam, new T.HemisphereLight(new T.Color(.40, .56, .92), new T.Color(.52, .58, .70), 1.5));
  { const o = new T.Mesh(mend(f.parts), m.solid); o.name = 'ground'; solids.add(o); scene.add(o); }
  for (const p of f.parts) {
    if (p.name.startsWith('go-') || p.name === 'driver' || p.name === 'pushkin') continue; if (p.name === 'sleigh') { bare(p.geometry); dull(p.geometry); } const o = new T.Mesh(p.geometry, p.name === 'glass' ? m.glass : p.name === 'horse' ? m.going(trot) : m.solid); o.name = p.name; if (p.name === 'glass') o.renderOrder = 10;
    if (RIDING.has(p.name)) { o.matrixAutoUpdate = false; o.frustumCulled = false; riding.set(p.name, o); if (p.name === 'horse') o.userData.depth = shade.depth(time, MOVED, trot); } else if (p.name !== 'glass') solids.add(o); scene.add(o);
  }
  { const h = riding.get('horse')!; unstrap(h.geometry); const o = new T.Mesh(tail(h.geometry), m.going(trot)); o.name = 'tail'; RIDING.add('tail'); o.matrixAutoUpdate = false; o.frustumCulled = false; o.userData.depth = h.userData.depth; riding.set('tail', o); scene.add(o); }
  /* he does not see his own head, but the snow does */
  const own = [new T.SphereGeometry(.125, 16, 12), new T.CylinderGeometry(.125, .118, .19, 20).translate(0, .15, 0), new T.CylinderGeometry(.175, .175, .012, 24).translate(0, .065, 0)].map((g) => { const n = g.getAttribute('position').count; g.setAttribute('facing', new T.BufferAttribute(new Float32Array(n * 4), 4)); const o = new T.Mesh(g.translate(1.66, 1.45, 8.82), shade.material); o.matrixAutoUpdate = false; o.visible = false; scene.add(o); return o; });
  const busy = passers(f.parts, shade, time, m.going, (w) => w.way.every(([x, z]) => Math.abs(x) > 18 || z < -50)), about = new Set<T.Object3D>(busy.meshes); scene.add(...busy.meshes, ...busy.under);
  const floor = footing(f), men = TOLD.map((t) => new Passer(t, clothes.body, clothes.walks, floor)), danzas = men[0]!, pal = await friend(m.uniforms); for (const p of men.slice(1)) { scene.add(p.group); about.add(p.group); } for (const o of pal.meshes) { scene.add(o); if (!o.userData.noShadow) about.add(o); }
  /* what the open sky does not reach: a soft dark under the hem, and a hard one under each sole. Without it a man hangs over the snow */
  const dark = (much: number, hard: number): T.ShaderMaterial => new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec2 v; void main() { v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 v; void main() { float r = dot(v, v); gl_FragColor = vec4(.018, .028, .058, ${much.toFixed(2)} * pow(max(0., 1. - r), ${hard.toFixed(2)})); }` }), disc = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), hem = dark(.86, 1.5), sole = dark(.86, .9);
  const under = men.map((q) => { const three = [new T.Mesh(disc, hem), new T.Mesh(disc, sole), new T.Mesh(disc, sole)]; three.forEach((o, i) => { o.renderOrder = 1; o.name = 'under'; o.scale.set(i ? .19 : 1.15, 1, i ? .40 : 1.15); scene.add(o); }); return { q, three }; });
  const close = await near(m.uniforms), worn = meshesOf(close); for (const o of worn) { if (!o.userData.noShadow) RIDING.add(o.name); scene.add(o); }
  const u = { ...m.uniforms, gust }, how = { value: new T.Vector3(9, 1.2, 0) }, carry = { value: new T.Matrix4() }, ride = { value: new T.Vector4() }, roof = (x: number, y: number, z: number): number[] => [x, z, -y];
  scene.add(airs(u, [{ at: [1.36, 1.42, 3.36], out: [.10, -1.], beat: 1.25, off: .4, size: 1.35 }, { at: [1.72, 1.20, 7.32], out: [.35, -.9], beat: 3.1, off: 1.9 }],
    [roof(-31, 66, 9.6), roof(-52, 65.5, 9.7), roof(-73, 66, 9.6), roof(20, 64, 14.6), roof(29.5, 64.4, 14.8), roof(45, 64, 10), roof(74, 64, 14.8), roof(-27, 92, 9.7), roof(-27, 124, 9.8), roof(-96, 65, 14.5), roof(108, 65, 14.5)], how, carry, ride));
  const his = { value: new T.Vector4() }, none = { value: new T.Vector3(9, 1.2, 0) }; scene.add(airs(u, [{ at: [0, 0, 0], out: [.30, .95], beat: 3.1, off: .8, size: .72 }], [], none, carry, his));
  const grains = dust(u), thrown = clods(u, trot, ride); scene.add(grains, thrown);
  shade.draw(renderer, scene, 'near', (o) => solids.has(o)); shade.draw(renderer, scene, 'far', (o) => solids.has(o) && o.name !== 'ground');

  const air = rideEar(signal, slow), text = document.createElement('p'), words = document.createElement('span'), whence = document.createElement('small'); text.setAttribute('role', 'status'); text.append(words, whence);
  /* the words stand as in «Галлий» (src/gallium): the same letters, the date above on the left, who you are under it, what is said in the middle of the sky.
     No spot behind them: the sky is a little deeper towards its top, over its whole width, as it is on a clear frosty noon */
  const serif = 'var(--serif, "Cormorant Garamond", Georgia, serif)', sans = 'var(--sans, Manrope, system-ui, sans-serif)', U = 'clamp(12px, min(1.34vw, 2.4vh), 26px)', dim = '0 0 1px rgba(10,20,42,.75), 0 1px 3px rgba(10,20,42,.8), 0 0 18px rgba(10,20,42,.55)', plain = { position: 'fixed', margin: '0', color: '#fffaf0', textShadow: dim, pointerEvents: 'none' };
  const dusk = document.createElement('div'); dusk.setAttribute('aria-hidden', 'true'); Object.assign(dusk.style, { position: 'fixed', inset: '0 0 auto 0', height: '40vh', background: 'linear-gradient(rgba(18,40,84,.44), rgba(18,40,84,.32) 40%, rgba(18,40,84,.10) 74%, transparent)', pointerEvents: 'none' });
  const date = document.createElement('p'), who = document.createElement('p'); date.textContent = WHEN; who.textContent = WHO; Object.assign(date.style, plain, { font: `500 calc(${U} * .95)/1.35 ${sans}`, letterSpacing: '.025em' }); Object.assign(who.style, plain, { font: `500 clamp(20px, 2.2vw, 50px)/1.2 ${serif}`, opacity: '0', transition: slow ? '' : 'opacity .9s ease' }); who.dataset.ease = '.9';
  Object.assign(text.style, plain, { left: '50%', transform: 'translateX(-50%)', width: 'max-content', textAlign: 'center', textWrap: 'balance', font: `500 clamp(21px, min(2.5vw, 4.4vh), 50px)/1.16 ${serif}`, opacity: '0', isolation: 'isolate', transition: slow ? '' : 'opacity .7s ease' }); text.dataset.ease = '.7';
  Object.assign(whence.style, { display: 'block', marginTop: '.55em', font: `500 calc(${U} * .95)/1.4 ${sans}`, letterSpacing: '.01em', textWrap: 'balance' });
  const hail = document.createElement('button'), dot = document.createElement('i'); hail.type = 'button'; hail.append('Окликнуть Данзаса', dot); hail.dataset.ease = '.5';
  Object.assign(hail.style, { position: 'fixed', left: '50%', bottom: 'max(5vh, calc(env(safe-area-inset-bottom) + 1.1rem))', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: '.56em', minHeight: '3rem', padding: '.48em 2.3em', border: '0', background: 'linear-gradient(90deg, transparent, rgba(8,15,30,.72) 17%, rgba(8,15,30,.72) 83%, transparent)', color: '#fff3d9', font: `500 calc(${U} * 1.6)/1.14 ${serif}`, textShadow: '0 1px 4px rgba(0,0,0,.6)', cursor: 'pointer', opacity: '0', transition: slow ? '' : 'opacity .5s ease', whiteSpace: 'nowrap', touchAction: 'manipulation' });
  Object.assign(dot.style, { width: '.51em', height: '.51em', borderRadius: '100%', border: '1.5px solid #ffe9bb', boxShadow: '0 0 0 .25em rgba(239,191,110,.28), 0 0 25px #ecb564, inset 0 0 0 .13em #291606', background: '#ffdfa2' });
  const say = (a: string, b = '', on = true): void => { if (words.textContent !== a) words.textContent = a; if (whence.textContent !== b) whence.textContent = b; text.style.opacity = on ? '1' : '0'; };

  const narrow = (): boolean => innerWidth < innerHeight, look = { yaw: 0, pitch: -.045 }, want = { ...look }, pace = { value: 0 }, keys = new Set<string>(), way = { x: 0, y: 0, yaw: 0, pitch: 0, roll: 0 }, head = new T.Vector3(), sway = new T.Vector3(), glance = new T.Vector3(), turned = new T.Vector3(), lean = { x: 0, vx: 0, z: 0, vz: 0 };
  let led = false, hold: { x: number; y: number; far: number; at: number } | null = null, raf = 0, last = 0, shown = false, now = 0, gone = 0, speed = 3.0, breathAt = -1, calledAt = -1, tries = 0, seenAt = -1, blownAt = -9, stillAt = -1, beat = 0, grind = 0, reins = 0, near1 = 1, near1v = 0, paced = 0, rest = 0, wide = FOV, edge = 0, hush = .12, snorts = 0;
  const M = new T.Matrix4(), A = new T.Matrix4(), B = new T.Matrix4(), E = new T.Euler(0, 0, 0, 'YXZ'), eye = new T.Vector3(), box = new T.Frustum(), ball = new T.Sphere(new T.Vector3(), 1.25);
  const limit = (): void => { want.yaw = Math.max(-2.7, Math.min(2.7, want.yaw)); want.pitch = Math.max(-1.05, Math.min(.85, want.pitch)); };
  /* a mouse is followed by the eyes of itself; a finger draws the picture after it */
  canvas.addEventListener('pointerdown', (e) => { hold = { x: e.clientX, y: e.clientY, far: 0, at: performance.now() }; canvas.setPointerCapture(e.pointerId); canvas.focus({ preventScroll: true }); }, { signal });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !hold) { const x = e.clientX / innerWidth * 2 - 1, y = e.clientY / innerHeight * 2 - 1; want.yaw = -x * Math.min(1.15, .55 + .5 * Math.abs(x)); want.pitch = -.045 - y * .42; edge = Math.abs(x) > .93 ? -Math.sign(x) : 0; limit(); return; }
    if (!hold) return; led = true; const k = camera.fov * D / innerHeight * 1.25; want.yaw += (e.clientX - hold.x) * k; want.pitch += (e.clientY - hold.y) * k; hold.far += Math.hypot(e.clientX - hold.x, e.clientY - hold.y); hold.x = e.clientX; hold.y = e.clientY; limit();
  }, { signal });
  for (const n of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(n, () => { if (n === 'pointerup' && hold && hold.far < 8 && performance.now() - hold.at < 350) tap(); hold = null; }, { signal });
  canvas.addEventListener('pointerleave', () => { edge = 0; }, { signal });
  addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.code === 'Space' || e.code === 'Enter') { if (e.target !== hail) { e.preventDefault(); if (!e.repeat) call(); } return; } if (/^(Arrow|Key[WASD]$)/.test(e.code)) { keys.add(e.code); e.preventDefault(); } }, { signal });
  addEventListener('keyup', (e) => { keys.delete(e.code); }, { signal }); addEventListener('blur', () => { keys.clear(); hold = null; }, { signal }); hail.addEventListener('click', () => call(), { signal });

  const gap = (): number => danzas.here.distanceTo(eye), upon = (p: Passer): number => { const v = p.here.clone().setY(p.here.y + .5).sub(eye), g = new T.Vector3(0, 0, -1).applyQuaternion(camera.quaternion); return v.angleTo(g); };
  /** he calls: near enough Danzas hears, wherever Pushkin looks; farther off the wind has it */
  function call(): void {
    if (calledAt >= 0 && now - calledAt < 60) return; tries++; breathAt = now; air.hear({ t: now, pack: 'duel', kind: 'breath-out', loud: .5, pan: 0, rate: 1.25 });
    if (gap() < 27) { calledAt = now; for (const p of men) { p.sees.copy(eye); } danzas.heed = 1; danzas.stop(); } else blownAt = now;
  }
  /** a tap on somebody is a call too; on empty snow it is nothing */
  function tap(): void { if (men.some((p) => upon(p) < .09)) call(); }

  const calm = new Calm(renderer.getContext() as WebGL2RenderingContext, { resize: () => size(), signal, pixels: CALM_PIXELS_4X });
  const size = (): void => {
    const broad = innerWidth > innerHeight * 1.2; date.style.left = who.style.left = broad ? '3.2vw' : '5vw'; date.style.top = broad ? '4.3vh' : 'max(2.6vh, env(safe-area-inset-top))'; who.style.top = broad ? '10.5vh' : '6.2vh'; text.style.top = broad ? '11vh' : '12.5vh'; text.style.maxWidth = broad ? 'min(29em, 60vw)' : '88vw'; { const low = broad && innerHeight < 480; Object.assign(text.style, { left: low ? 'auto' : '50%', right: low ? '4vw' : 'auto', transform: low ? 'none' : 'translateX(-50%)', textAlign: low ? 'right' : 'center' }); if (low) { text.style.top = '5vh'; text.style.maxWidth = '48vw'; } } if (!broad) text.style.fontSize = 'min(5.9vw, 3.4vh)'; else text.style.fontSize = 'clamp(21px, min(2.5vw, 4.4vh), 50px)';
    const r = slow ? 1 : calm.ratio(), w = innerWidth, h = innerHeight; renderer.setPixelRatio(r); renderer.setSize(w, h, false); camera.aspect = w / h; wide = w / h >= 1.3 ? FOV : Math.min(78, 2 * Math.atan(Math.tan(FOV * D / 2) * 1.3 / (w / h)) / D); camera.fov = 2 * Math.atan(Math.tan(wide * D / 2) * near1) / D; camera.updateProjectionMatrix(); lens.resize(Math.round(w * r), Math.round(h * r));
    ((grains.material as T.ShaderMaterial).uniforms.tall!).value = ((thrown.material as T.ShaderMaterial).uniforms.tall!).value = h * r;
  };
  size();

  /** where the way lies for the middle of the sleigh, and how high */
  const track = (z: number): number => { const k = Math.min(1, Math.max(0, (z - 3) / 16)); return 1.98 + k * k * (3 - 2 * k) * (.55 * Math.sin(z * .11) - .15); };
  const live = (dt: number): void => {
    now += dt; time.value = now; lens.time.value = now; gust.value = .85 + .30 * Math.sin(now * .37 + 1.1) * Math.sin(now * .83) + .20 * Math.sin(now * .19 + 2); busy.tick(dt);
    /* the driver: he keeps a trot, slackens where his passenger bids him, and stops when he has called */
    if (calledAt >= 0 && danzas.state === 2 && !rest) {                                                  /* the rods of the bridge hang every 97 cm between them. The sleigh stops, and he sets his last steps a little longer or shorter, so that his face is in the middle between two */
      /* (and so that after his step towards the sleigh it is between two again, and he is not nearer than five metres) */
      let best = 9; const zf = danzas.end, [sx, sz] = Passer.STEP, rod = 3.96, at = 2.11, x1 = 4.64, f1 = (rod - at) / (x1 - at), f2 = (rod - at) / (x1 + sx - at), off = (z1: number): number => ((((-z1 - 1.19) / .967) % 1 + 1) % 1 - .5) * .967;
      for (let g = 5.6; g <= 6.7; g += .05) { const far = Math.sqrt(g * g - 6.8), a = off(zf + (1 - f1) * far); let b = off(zf + sz + (1 - f2) * (far - sz)); if (b - a > .4835) b -= .967; if (a - b > .4835) b += .967; const m = (a + b) / 2, cost = .6 * Math.abs(m) + Math.abs(a - b) / 2 + .12 * Math.abs(g - 5.8); if (cost < best) { best = cost; rest = g; danzas.more = m; } }
    }
    const near = Math.max(0, gap() - (calledAt >= 0 ? rest || 5.8 : 6.4)), aim = Math.min(3.35 * (1 + .55 * pace.value), Math.sqrt(2 * .95 * near));
    speed += Math.max(-1.7 * dt, Math.min(.9 * dt, aim - speed)); if (speed < .03 && near < .06) speed = 0; gone += speed * dt; if (speed === 0 && stillAt < 0) stillAt = now;
    const z = START - gone, x = track(z), yaw = Math.atan2(track(z + .6) - track(z - .6), 1.2), hi = floor(x, z - 1.4), lo = floor(x, z + 1.4), rough = .35 + .65 * Math.min(1, speed / 3), k1 = 1 - Math.exp(-dt * 7);
    way.x = x; way.y += ((hi + lo) / 2 - .05 - way.y) * k1; way.yaw = yaw; way.pitch += (Math.atan2(hi - lo, 2.8) - way.pitch) * k1; way.roll += ((floor(x + .42, z) - floor(x - .42, z)) * .5 - way.roll) * k1;
    const bob = .010 * Math.sin(gone * 2.3) + .006 * Math.sin(gone * 5.9 + 1), tilt = (.013 * Math.sin(gone * 1.7 + .5) + .007 * Math.sin(gone * 4.3)) * rough, nose = (.010 * Math.sin(gone * 2.1 + 2) + .004 * Math.sin(now * 5.2)) * rough;
    E.set(way.pitch + nose, yaw - SKEW, way.roll + tilt); M.makeTranslation(x, way.y + bob * rough, z).multiply(A.makeRotationFromEuler(E)).multiply(B.makeTranslation(-HUB.x, 0, -HUB.z));
    const put = (n: string, a: T.Matrix4): void => { const o = riding.get(n)!; o.matrix.copy(a); o.matrixWorld.copy(a); o.matrixWorldNeedsUpdate = true; };
    put('sleigh', M); for (const o of own) { o.matrix.copy(M); o.matrixWorldNeedsUpdate = true; }
    /* the horse: his steps are as long as his way */
    const st = Math.min(1, speed / 2.6), stride = .9 + 1.35 * st; trot.y += speed * dt / stride * Math.PI * 2; trot.z += (st - trot.z) * (1 - Math.exp(-dt * 4)); E.set(way.pitch * .8, yaw - SKEW + .012 * Math.sin(now * .8), .010 * Math.sin(trot.y) * st);
    put('horse', A.makeTranslation(x, way.y, z).multiply(B.makeRotationFromEuler(E)).multiply(new T.Matrix4().makeTranslation(-HUB.x, 0, -HUB.z)));
    put('tail', A);
    /* the driver gives with every bump, and leans back on the reins when he holds */
    const hard1 = Math.min(1, Math.max(0, speed - aim) * .9 + (speed > .2 && calledAt >= 0 ? .35 : 0)); reins += (hard1 - reins) * (1 - Math.exp(-dt * 5));
    const heard = calledAt >= 0 && now - calledAt < 2.6 ? Math.sin(Math.min(1, (now - calledAt) / 2.6) * Math.PI) : 0, still = Math.sin(now * .31) * Math.sin(now * .83 + 1), nod = Math.sin(trot.y * 2 + .6) * st;
    sway.set(.035 + .05 * Math.sin(gone * 2.3 + .8) * rough + .010 * nod - .10 * reins, .05 * still - .10 * heard, tilt * 1.5 + .012 * still); turned.set(.03 - .35 * (sway.x - .035) + .02 * nod, .16 * still - .42 * heard, -.6 * sway.z);
    for (const o of worn) if (o.name.startsWith('lap')) o.visible = look.pitch < -.12 || Math.abs(look.yaw) > 1.2;
    close.tick(M, riding.get('horse')!.matrix, sway, turned);
    /* on a narrow screen a friend would go out of the picture while one is stopping: the head goes after him, until a finger says otherwise */
    if (calledAt >= 0 && !led && narrow() && now - calledAt > .3) { const to = -Math.atan2(danzas.here.x - eye.x, eye.z - danzas.here.z) - way.yaw * .8 + .10; want.yaw += (Math.max(-.62, Math.min(want.yaw, to)) - want.yaw) * (1 - Math.exp(-dt * 1.6)); }
    /* he himself: the body gives late, the head keeps the horizon */
    const push = -tilt * 9 + (yaw - 0) * speed * .3, fore = (aim - speed) * -.03; lean.vx += ((push * .03 - lean.x) * 40 - 7 * lean.vx) * dt; lean.x += lean.vx * dt; lean.vz += ((fore - lean.z) * 34 - 8 * lean.vz) * dt; lean.z += lean.vz * dt;
    head.copy(SEAT).applyMatrix4(M); head.x += lean.x; head.z += Math.max(-.06, Math.min(.06, lean.z)); head.y += .5 * bob * rough; const side = Math.sin(look.yaw) * -.10 - (narrow() ? .07 : 0) /* (on a narrow screen the driver would be cut in two) */; eye.set(head.x + side * Math.cos(yaw), head.y, head.z - side * Math.sin(yaw));
    camera.position.copy(eye); camera.rotation.set(look.pitch + way.pitch * .55 + nose * .5 + .0016 * Math.sin(now * .9), look.yaw + yaw * .8 + .002 * Math.sin(now * .61), (way.roll + tilt) * .45); { const to = calledAt >= 0 && speed < .6 ? .80 : 1, was = near1; { const n = Math.max(1, Math.ceil(dt / .02)), h = dt / n; for (let j = 0; j < n; j++) { near1v += (2.25 * (to - near1) - 3 * near1v) * h; near1 += near1v * h; } } /* (it begins from nothing and ends in nothing) */ if (Math.abs(near1 - was) > 1e-5) { camera.fov = 2 * Math.atan(Math.tan(wide * D / 2) * near1) / D; camera.updateProjectionMatrix(); } } /* (he looks closer at a friend, not turned: only as one narrows one's eyes) */ camera.updateMatrixWorld(); carry.value.copy(camera.matrixWorld); box.setFromProjectionMatrix(A.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    ride.value.set(x - HUB.x, way.y, z - HUB.z, speed);
    /* he looks at him who called, then down at the sleigh and the horse, and back */ { const t = calledAt >= 0 ? now - calledAt - 4.2 : -1, k = t > 0 ? Math.pow(Math.max(0, Math.sin(t * .95)), 3) : 0; danzas.sees.copy(eye); glance.set(-.3 * k, -.75 * k, -2.4 * k); }
    for (const p of men) { p.sees.copy(eye); if (p === danzas) p.sees.add(glance); p.tick(dt, eye, (h) => { ball.center.copy(h); return box.intersectsSphere(ball); }); }
    if (danzas.paces > paced) { paced = danzas.paces; air.hear({ t: now, pack: 'duel', kind: 'snow', loud: Math.min(.3, 1.1 / gap()) * (.9 + .15 * Math.sin(paced * 5)), pan: .3, rate: .96 + .05 * Math.sin(paced * 3), low: 5600 }); } /* his boots in the snow */
    danzas.group.updateMatrixWorld(); pal.tick(danzas.dressed.person.man.rig, danzas.group.matrixWorld, danzas.group.visible, gap());
    his.value.set(danzas.mouth.x, danzas.mouth.y, danzas.mouth.z, danzas.state === 2 ? 0 : -1.1);
    for (const { q, three } of under) three.forEach((o, i) => { o.visible = q.group.visible; if (i) { const s = q.soles[i - 1]!; o.position.set(s.x, floor(s.x, s.z) + .006, s.z); o.rotation.y = q.told.yaw + s.w; const k = Math.max(0, 1 - s.y / .09); o.scale.set(.19 * (.6 + .4 * k), 1, .40 * (.6 + .4 * k)); if (k < .05) o.visible = false; } else { o.position.set(q.here.x - .10, floor(q.here.x, q.here.z) + .005, q.here.z); o.rotation.y = q.told.yaw; } });
    /* uncalled, he comes to the rail and looks at the river: one can always still call */
    if (calledAt < 0 && gap() < 13) danzas.stop();
    if (seenAt < 0 && gap() < 30 && upon(danzas) < .13) seenAt = now;
    /* ---- heard ---- */
    const four = Math.floor(trot.y / (Math.PI / 2)); if (four !== beat) { beat = four; if (speed > .3) { const r = Math.sin(four * 91.7) * .5 + .5, deck = z < 1 && z > -45, hard = Math.min(1, .35 + speed / 4), two = four % 2 ? .55 : 1; air.hear({ t: now, pack: 'duel', kind: 'snow', loud: .46 * hard * two, pan: four % 4 < 2 ? -.16 : .16, rate: .74 + .10 * r, low: 5200 }); if (deck) air.hear({ t: now, pack: 'station', kind: 'hoof-boards', loud: .38 * hard * two, pan: 0, rate: .86 + .10 * r, low: 2600 }); if (four % 4 === 0 && r > .35) air.hear({ t: now + .05, pack: 'station', kind: 'mud-bridle', loud: .07, pan: 0, rate: 1.25 + .1 * r }); } }
    if (speed > .15 && now - grind > .085) { grind = now; const r = Math.sin(now * 917) * .5 + .5; air.hear({ t: now, pack: 'duel', kind: 'snow', loud: .11 * Math.min(1, speed / 3) * (.7 + .5 * r), pan: r > .5 ? -.45 : .45, rate: 1.05 + .3 * r, low: 6500, long: .24 }); }
    const every = 3.3; if (now - breathAt > every) { breathAt = now; air.hear({ t: now, pack: 'duel', kind: 'breath-out', loud: .045, pan: 0, rate: 1 }); }
    how.value.set(now - breathAt, 1.2, .5 * Math.min(1, (every - (now - breathAt)) / .5) * (calledAt >= 0 && now - calledAt < 1.5 ? 2 : 1)); /* and when the sleigh stands there is the horse, and the town far off */ { const s = stillAt >= 0 ? now - stillAt : -1; hush += ((s > 0 ? 1 : .12) - hush) * (1 - Math.exp(-dt * .9)); const at = snorts === 0 ? 1.1 : snorts === 1 ? 7.4 : 7.4 + 11.3 * (snorts - 1) + 2.7 * Math.sin(snorts * 5); if (s > at) { snorts++; air.hear({ t: now, pack: 'sleigh', kind: 'horse-snort', loud: .26 + .08 * Math.sin(snorts * 3), pan: -.12, rate: .90 + .05 * Math.sin(snorts * 7), low: 7000 }); } }
    air.follow(now, (.07 + .10 * gust.value) * (1.35 - .2 * Math.min(1, speed / 3)) * (1 - .25 * hush), -.35 * Math.cos(look.yaw - .6), .14 * hush);
    /* ---- said ---- */ who.style.opacity = now > .5 && now < 9.5 && calledAt < 0 ? '1' : '0';
    if (calledAt >= 0) { const t = now - calledAt; if (t < 2.4) say('Данзас!', 'Оклик: реконструкция'); else { const s = stillAt >= 0 ? now - Math.max(stillAt, calledAt + 2.6) : -1; if (s < .2) say(words.textContent ?? '', whence.textContent ?? '', false); else say(WORDS[s < 5.2 ? 0 : 1]!, WHENCE, !(s > 4.8 && s < 5.3) && s < 12); } }
    else if (now - blownAt < 3.2) say('Ветер унёс. Подъезжай поближе.', '');
    else if (now < 1.2) say(FIND, PLACE, false); else say(FIND, PLACE, now < 8.5 || (gap() < 12 && speed < .2));
    const ready = calledAt < 0 && now > 1.6; hail.style.opacity = ready ? (gap() < 27 ? '1' : '.72') : '0'; hail.style.pointerEvents = ready ? '' : 'none'; hail.tabIndex = ready ? 0 : -1;
  };
  /** (a shadow of somebody across the river nobody can tell from none) */ const where = new T.Vector3(), near2 = (o: T.Object3D): boolean => { const p = men.find((q) => q.group === o); if (p) return p.here.distanceToSquared(eye) < 700; where.setFromMatrixPosition(o.matrixWorld); return where.lengthSq() < 1e-6 || where.distanceToSquared(eye) < 700; };
  /* (near at hand he is drawn in the fine picture of shadows, with the sleigh: the folds of his cape and the peak of his cap shade him) */ const his1 = new Set<T.Object3D>(pal.meshes);
  const draw = (): void => { renderer.info.reset(); pal.plain(true); const by = danzas.here.distanceTo(eye) < 9.5; shade.draw(renderer, scene, 'passing', (o) => about.has(o) && near2(o) && !(by && his1.has(o))); shade.about(new T.Vector3(way.x, 0, START - gone), sun); shade.draw(renderer, scene, 'moving', (o) => RIDING.has(o.name) || (own as T.Object3D[]).includes(o) || (by && his1.has(o) && !o.userData.noShadow)); pal.plain(false); lens.draw(scene, camera); };
  const show = (): void => { draw(); if (!shown) { shown = true; bar.remove(); canvas.style.opacity = '1'; host.dataset.ready = 'true'; } };
  const frame = (dt: number): void => {
    const on = (...a: string[]): number => (a.some((k) => keys.has(k)) ? 1 : 0); if (!slow) { pace.value += (on('ArrowUp', 'KeyW') - on('ArrowDown', 'KeyS') * 1.35 - pace.value) * (1 - Math.exp(-dt * 3)); want.yaw += ((on('ArrowLeft', 'KeyA') - on('ArrowRight', 'KeyD')) * 1.5 + edge * 1.1) * dt; limit(); }
    const k = 1 - Math.exp(-dt * (hold ? 14 : 6)); look.yaw += (want.yaw - look.yaw) * k; look.pitch += (want.pitch - look.pitch) * k; live(dt); show();
  };
  const loop = (t: number): void => { raf = requestAnimationFrame(loop); const dt = calm.begin(t); if (dt === null) return; frame(dt); calm.end(); };
  want.yaw = look.yaw = narrow() ? .015 : -.06; host.append(canvas, dusk, date, who, text, hail);
  const view: Ride = {
    scene, camera, look: want, pace, danzas: () => danzas.here, call, frame, step(dt) { const k = 1 - Math.exp(-dt * 6); look.yaw += (want.yaw - look.yaw) * k; look.pitch += (want.pitch - look.pitch) * k; live(dt); }, redraw: draw, score: (a, b) => air.score(a, b), info: () => renderer.info.render,
    get state() { return { now, z: START - gone, speed, gap: gap(), called: calledAt, seen: seenAt }; },
    seek(t) { Object.assign(look, want); while (now < t - 1e-6) live(Math.min(1 / 30, t - now)); live(0); show(); },
    leave() { cancelAnimationFrame(raf); off.abort(); air.stop(); calm.dispose(); scene.traverse((o) => { if (o instanceof T.Mesh || o instanceof T.Points) { o.geometry.dispose(); for (const k of [o.material].flat() as T.Material[]) k.dispose(); } }); f.sky.dispose(); m.noise.dispose(); close.dispose(); pal.dispose(); shade.dispose(); lens.dispose(); renderer.dispose(); for (const o of [canvas, dusk, date, who, text, hail]) o.remove(); delete host.dataset.ready; delete window.__ride; },
  };
  void touch; void last; void tries; window.__ride = view;
  if (slow) view.seek(q.has('still') ? Number(q.get('still')) || 1.2 : 1 / 30); else { addEventListener('resize', size, { signal }); frame(0); raf = requestAnimationFrame(loop); }
  return view;
}

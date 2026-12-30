/* tools/living/tailor.ts — H-54: one man in the coat of tools/living/tailor1837.mjs on a plain ground, in several views side by side.
   ?views=0.6,0,1.57,3.1 (turns, rad) &t= &near (from the waist up). The coat is read as made (tools/living/private/redingote.json). */
import * as THREE from 'three';
import { load1837, readMotion, type Part } from '../../src/field3d/living/data';
import motionUrl from '../../src/field3d/living/motion.bin?url';
import { DARCHIAC, gentleman } from '../../src/field3d/living/gentlemen';
import { at } from '../../src/field3d/living/motion';
import { woollen } from '../../src/field3d/living/wool';
const q = new URLSearchParams(location.search); declare global { interface Window { frame(t: number): void } }
const { body } = await load1837(false), motion = readMotion(await (await fetch(motionUrl)).arrayBuffer()), names = body.shapes.length;
export async function part(file: string): Promise<Part & { shade: Float32Array }> {
  const g = await (await fetch(file)).json() as { n: number; X: number[]; W: number[]; levels: number[][][]; collar: number[]; shade: number[] }, nB = g.W.length / g.n, bone = new Uint8Array(4 * g.n), weight = new Uint8Array(4 * g.n);
  for (let v = 0; v < g.n; v++) { const l: [number, number][] = []; for (let b = 0; b < nB; b++) { const w = g.W[v * nB + b]!; if (w > 0.004) l.push([w, b]); } l.sort((a, b) => b[0] - a[0]); l.length = Math.min(4, l.length); const s = l.reduce((a, x) => a + x[0], 0); let left = 255; l.forEach(([w, b], k) => { const x = k === l.length - 1 ? left : Math.min(left, Math.round((255 * w) / s)); left -= x; bone[4 * v + k] = b; weight[4 * v + k] = x; }); }
  return { n: g.n, pos: Int16Array.from(g.X, (x) => Math.round(x * 17000)), bone, weight, by: new Int8Array(3 * g.n * names), scale: new Array(names).fill(0), lods: [Uint32Array.from(g.levels[0]!.flatMap(([a, b, c, d]) => [a!, b!, c!, a!, c!, d!]))], mark: Uint8Array.from(g.collar), shade: Float32Array.from(g.shade) };
}
const coat = await part('./private/redingote.json?' + Date.now()); body.parts.redingote = coat;
const W = innerWidth, H = innerHeight, r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(Number(q.get('px') ?? 1)); r.setSize(W, H); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; document.body.append(r.domElement); r.setScissorTest(true);
const s = new THREE.Scene(); s.background = new THREE.Color(0xc9c1b2); s.add(new THREE.HemisphereLight(0xf2f4fa, 0x8d8474, 1.55)); const sun = new THREE.DirectionalLight(0xfff1de, 2.7); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -1.3, right: 1.3, top: 1.3, bottom: -1.3, near: 1, far: 12 }); sun.shadow.normalBias = 0.006; sun.shadow.bias = -0.0004; sun.shadow.radius = 5; s.add(sun, sun.target); sun.target.position.set(0, 0.9, 0);
const rimL = new THREE.DirectionalLight(0xdfe9ff, 1.1); s.add(rimL); rimL.target.position.set(0, 1, 0); s.add(rimL.target);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xb8b0a2, roughness: 1 })); floor.receiveShadow = true; s.add(floor);
const g = gentleman(body, motion, { ...DARCHIAC, looks: { ...DARCHIAC.looks, shape: {} }, dress: (list) => [...list.filter((w) => !/frock|stock|trousers|boots/.test(w.part)), { part: 'redingote', material: woollen(Number(q.get('color') ?? 0x27304a)), more: (geo) => { geo.setAttribute('shade', new THREE.BufferAttribute(coat.shade, 1)); } }] }), group = g.person.man.group, rig = g.person.man.rig; s.add(group);
const views = (q.get('views') ?? '0.6,0,1.5708,3.1416').split(',').map(Number), near = q.has('near'), cam = new THREE.PerspectiveCamera(near ? 17 : 19, W / views.length / H, 0.1, 60);
const pose = (t: number): void => {
  const E = { f: [0.16, 0.24, 0.3, 0.34] as [number, number, number, number], thumb: [0.35, 0.25] as [number, number], tip: 0.55, apart: 0.35 };
  rig.solve(at(motion, q.get('clip') ?? 'wait', t), { led: {}, grip: { L: E, R: E }, add: {}, breath: Math.sin(t * 1.5), face: { lids: 0.1, squint: 0.05, brow: 0.05, jaw: 0.08, eyes: [0, 0] } }); g.wear();
};
window.frame = (t) => {
  if (!q.has('ts')) pose(t);
  views.forEach((a, n) => { if (q.has('ts')) pose(Number(q.get('ts')!.split(',')[n])); const w = W / views.length, h = near ? 1.32 : 0.93, d = near ? 3.1 : 6.1; cam.position.set(Math.sin(a) * d, h + 0.12, Math.cos(a) * d); cam.lookAt(0, h, 0); sun.position.set(Math.sin(a - 0.75) * 5, 5.2, Math.cos(a - 0.75) * 5); rimL.position.set(Math.sin(a + 2.4) * 5, 3, Math.cos(a + 2.4) * 5); r.setViewport(n * w, 0, w, H); r.setScissor(n * w, 0, w, H); r.render(s, cam); });
};
(window as unknown as { __rig: typeof rig }).__rig = rig; window.frame(Number(q.get('t') ?? 0.3)); document.body.dataset.ready = '1';

/* tools/living/clips.ts — H-52: a recorded piece on our body, as a sheet of pictures: clips.html?clip=cap&t=0,0.2,…&view=front|side&show=… */
import * as THREE from 'three';
import { loadLiving } from '../../src/field3d/living/data';
import { Man, mixOf } from '../../src/field3d/living/man';
import { at } from '../../src/field3d/living/motion';
import type { Asked } from '../../src/field3d/living/rig';
const easy = { f: [0.25, 0.28, 0.32, 0.36] as [number, number, number, number], thumb: [0.3, 0.2] as [number, number], apart: 0.5 }, plain: Asked = { led: {}, grip: { L: easy, R: easy }, add: {}, face: { lids: 0, squint: 0, brow: 0, jaw: 0, eyes: [0, 0] }, breath: 0 };
const q = new URLSearchParams(location.search), clip = q.get('clip') ?? 'wait', n = Number(q.get('n') ?? 8), a = Number(q.get('a') ?? 0), z = Number(q.get('z') ?? 4), yaws = (q.get('yaw') ?? '0,70').split(',').map(Number), span = Number(q.get('span') ?? 2), cy = Number(q.get('cy') ?? 0.95), W = innerWidth, H = innerHeight;
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H); document.body.prepend(r.domElement);
const s = new THREE.Scene(); s.background = new THREE.Color(0x6f7276); s.add(new THREE.HemisphereLight(0xffffff, 0x665f55, 1.3)); const l = new THREE.DirectionalLight(0xffffff, 2.6); s.add(l);
const { body, motion } = await loadLiving(), m = (c: number): THREE.Material => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide });
const man = new Man(body, motion, mixOf(body, {}), [{ part: 'skin', material: m(0xd8ae8e) }, { part: 'shirt', material: m(0xdcd2b8) }, { part: 'trousers', material: m(0x7d8492) }, { part: 'wraps', material: m(0xc9c0a8) }, { part: 'shoes', material: m(0xb08a55) }, { part: 'belt', material: m(0x9a3324) }, { part: 'cords', material: m(0x6b5436) }]);
s.add(man.group); if (q.get('lod')) man.look(Number(q.get('lod')));
const cw = W / n, ch = H / yaws.length, cam = new THREE.OrthographicCamera((-span * cw) / ch / 2, (span * cw) / ch / 2, span / 2, -span / 2, 0.1, 20); r.setScissorTest(true);
yaws.forEach((y, row) => { for (let k = 0; k < n; k++) { const t = a + ((z - a) * k) / Math.max(1, n - 1), pose = at(motion, clip, t); man.rig.solve(pose, plain); const g = (y * Math.PI) / 180, c = man.rig.X[0]!; cam.position.set(c[0] + Math.sin(g) * 5, cy, c[2] + Math.cos(g) * 5); cam.lookAt(c[0], cy, c[2]); l.position.set(cam.position.x - 2 * Math.cos(g), 4, cam.position.z + 2 * Math.sin(g)); r.setViewport(k * cw, H - (row + 1) * ch, cw, ch); r.setScissor(k * cw, H - (row + 1) * ch, cw, ch); r.render(s, cam); } });
document.body.dataset.ready = '1';

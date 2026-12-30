/* tools/torzhok-morning/lico.ts — G-8: Гришка's head alone, for looking at. Not part of the build.
     lico.html?face=child|first&light=soft|morning&a=0&smile=0&t=0   a: the camera's angle about him, degrees; window.frame(t) plays four
     seconds: he looks, blinks, smiles, says «Гришка. Коней запрягаю.» */
import * as THREE from 'three';
import { loadLiving } from '../../src/field3d/living/data';
import { looksReady } from '../../src/field3d/living/look';
import { at as clipAt, isHead } from '../../src/field3d/living/motion';
import { about, ID, mix, mul, own, smooth, type Q, type V } from '../../src/field3d/living/q';
import { skinReady } from '../../src/field3d/room/skin';
import { makeGrishka } from '../../src/field3d/torzhok-morning/grishka';
import { spoken } from '../../src/field3d/torzhok-morning/talk';

const q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight, num = (k: string, d: number): number => (q.get(k) === null ? d : Number(q.get(k)));
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), morning = q.get('light') === 'morning'; scene.background = new THREE.Color(morning ? 0xb9b3a2 : 0x8d8b84);
if (morning) { scene.add(new THREE.HemisphereLight(0xb9cbe0, 0x8a7352, 0.95)); const sun = new THREE.DirectionalLight(0xffd9a8, 3.3); sun.position.set(0.35, 0.32, -0.88).multiplyScalar(8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const c = sun.shadow.camera; c.left = c.bottom = -1; c.right = c.top = 1; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.01; scene.add(sun); const open = new THREE.DirectionalLight(0xdfe9f6, 1.25); open.position.set(0.55, 0.55, 0.65); scene.add(open); }
else { scene.add(new THREE.HemisphereLight(0xffffff, 0x9a948a, 1.5)); const key = new THREE.DirectionalLight(0xfff4e6, 1.5); key.position.set(-1.2, 1.6, 3); scene.add(key); const fill = new THREE.DirectionalLight(0xe8eef8, 0.7); fill.position.set(2, 0.6, 2); scene.add(fill); }
const { body, motion } = await loadLiving(); await skinReady();
const boy = makeGrishka(body, motion, q.get('face') === 'first' ? 'first' : 'child'), P = boy.person, rig = P.man.rig, g = new THREE.Group(); g.add(P.man.group); g.scale.setScalar(boy.scale); scene.add(g); g.traverse((o) => { o.castShadow = true; o.receiveShadow = !o.userData.soft; });
await looksReady();
const cam = new THREE.PerspectiveCamera(num('fov', 13), W / H, 0.05, 50), say = spoken('Гришка. Коней запрягаю.', 1.9), bump = (a: number, b: number, c: number, d: number, x: number): number => smooth(a, b, x) * (1 - smooth(c, d, x));
function frame(t: number): void {
  /* 0–0.9 he looks at us; a blink; 0.9–1.6 the smile comes; 1.7–3.6 he says it; then the smile stays */
  const fixed = q.get('smile') !== null, smile = fixed ? num('smile', 0) : 0.15 + 0.75 * smooth(0.8, 1.6, t), jaw = fixed ? 0 : say.open(t - 1.7), shut = fixed ? 0 : Math.max(bump(0.5, 0.57, 0.6, 0.72, t), bump(2.55, 2.62, 2.65, 2.77, t));
  let p = clipAt(motion, 'bus', 2 + 0.6 * Math.sin(0.9 * t), true); p = { ...p, loc: p.loc.map((l, i) => (isHead(motion.bones[i]!) ? mix(l, ID, 1) : l)) };
  const yaw = fixed ? 0 : 0.05 * Math.sin(t * 1.3) + 0.1 * bump(2.5, 2.9, 3.2, 3.7, t), nod = fixed ? 0 : 0.05 * bump(1.7, 1.85, 1.95, 2.3, t) - 0.04 * smooth(0.8, 1.5, t), add: Record<string, Q> = { head: mul(about([0, 1, 0], yaw), about([1, 0, 0], nod)) };
  P.mood.uFeel.value.set(smile * (1 - 0.3 * jaw), 0, fixed ? 0 : 0.25 * bump(0, 0.1, 0.5, 1.0, t), 0);
  rig.solve(p, { led: {}, grip: { L: { f: [0.3, 0.4, 0.5, 0.5], thumb: [0.3, 0.3], apart: 0.5 }, R: { f: [0.3, 0.4, 0.5, 0.5], thumb: [0.3, 0.3], apart: 0.5 } }, add, face: { lids: Math.max(shut, 0.0), squint: 0.18 * smile, brow: 0.15 * smile, jaw: 0.42 * jaw, eyes: [fixed ? 0 : -yaw * 0.8 + 0.02 * (own('look', Math.floor(t * 1.5)) - 0.5), 0.03] }, breath: Math.sin(t * 2.9) });
  (['L', 'R'] as const).forEach((d, n) => { const a = rig.X[rig.i['thigh' + d]!]!, b = rig.X[rig.i['shin' + d]!]!; P.thighs.uThigh.value[n]!.set(a[0], a[1], a[2], 0.07); P.thighs.uKnee.value[n]!.set(b[0], b[1], b[2], 0.066); });
  const h = rig.X[rig.i.head!]! as V, s = boy.scale, a = (num('a', 0) * Math.PI) / 180, aim = new THREE.Vector3(h[0] * s, (h[1] + 0.085) * s, (h[2] + 0.02) * s), d = num('d', 1.9);
  cam.position.set(aim.x + d * Math.sin(a), aim.y + num('up', 0.03), aim.z + d * Math.cos(a)); cam.lookAt(aim); renderer.render(scene, cam);
}
frame(Number(q.get('t') ?? 0)); Object.assign(window, { frame }); document.body.dataset.ready = '1';

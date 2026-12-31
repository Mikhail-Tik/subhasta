/* tools/living/clip.ts — H-52: a movement read from a film of a living man, on the living body, to be looked at beside the film. The numbers
   lie in tools/living/private (not in git): ?clip=<name>&yaw=. The way there: /mnt/project-files/tools/video-dvizhenie. */
import * as THREE from 'three';
import { loadLiving } from '../../src/field3d/living/data';
import { YOUNGER } from '../../src/field3d/living/peasants';
import { makePerson } from '../../src/field3d/living/person';
import { between } from '../../src/field3d/living/motion';
import type { Grip, Pose } from '../../src/field3d/living/rig';
interface Frame { at: [number, number, number]; loc: Pose['loc']; feet: number[]; L: number[]; R: number[] }
const q = new URLSearchParams(location.search), { body, motion } = await loadLiving(), c = (await (await fetch(`./private/${q.get('clip')}.json`)).json()) as { fps: number; frames: Frame[] };
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(innerWidth, innerHeight); r.shadowMap.enabled = true; r.toneMapping = THREE.ACESFilmicToneMapping; document.body.append(r.domElement);
const s = new THREE.Scene(); s.background = new THREE.Color(0xa9b2ba); s.add(new THREE.HemisphereLight(0xe6edf5, 0x9a9488, 1.7)); const sun = new THREE.DirectionalLight(0xfff0dc, 2.2); sun.position.set(-2, 5, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2.5, bottom: -1 }); sun.shadow.normalBias = 0.02; s.add(sun);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xa8a49b })); floor.receiveShadow = true; s.add(floor);
const p = makePerson(body, motion, { ...YOUNGER, id: 'reader' }); p.man.group.rotation.y = Number(q.get('yaw') ?? 0); s.add(p.man.group); const cam = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.05, 60); cam.position.set(0, 1.25, 4.5); cam.lookAt(0, 0.9, 0);
declare global { interface Window { frame(t: number): void } }
const grip = (g: number[]): Grip => ({ f: g.slice(0, 4) as Grip['f'], tip: 0.7, thumb: [g[4]!, g[5]!], apart: 0.35 });
window.frame = (t) => {
  const f = Math.min(c.frames.length - 1.001, t * c.fps), i = Math.floor(f), u = f - i, a = c.frames[i]!, b = c.frames[i + 1]!, g = (k: 'L' | 'R'): Grip => grip(a[k].map((x, n) => x + (b[k][n]! - x) * u)), rig = p.man.rig;
  rig.solve(between(a, b, u), { led: {}, grip: { L: g('L'), R: g('R') }, add: {}, breath: Math.sin(t * 2), face: { lids: Math.max(0, 1 - Math.abs((t % 3.1) - 1.7) / 0.09), squint: 0.15, brow: 0, jaw: 0, eyes: [0, 0] } });
  (['L', 'R'] as const).forEach((d, n) => { const h = rig.X[rig.i['thigh' + d]!]!, k = rig.X[rig.i['shin' + d]!]!; p.thighs.uThigh.value[n]!.set(h[0], h[1], h[2], 0.112); p.thighs.uKnee.value[n]!.set(k[0], k[1], k[2], 0.106); });
  r.render(s, cam);
};
window.frame(0); await new Promise((d) => setTimeout(d, 400)); window.frame(0); document.body.dataset.ready = '1';

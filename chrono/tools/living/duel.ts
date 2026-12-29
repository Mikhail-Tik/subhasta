/* tools/living/duel.ts — H-53: the men of the duel on the living body. ?mode=stand: each on his feet in even light, to look at the clothes;
   ?mode=scene: lane DP's own scene (src/duel, untouched) with living men laid over its two walkers; &old=1 leaves its own, for the comparison. */
import * as THREE from 'three';
import { load1837 } from '../../src/field3d/living/data';
import { DANTES, DANZAS, DANZAS_FROCK, DARCHIAC, gentleman } from '../../src/field3d/living/gentlemen';
import { at, over } from '../../src/field3d/living/motion';
import { about, minus, own, rot, type V } from '../../src/field3d/living/q';
const q = new URLSearchParams(location.search), kinds = { dantes: DANTES, darchiac: DARCHIAC, danzas: DANZAS, frock: DANZAS_FROCK } as const;
declare global { interface Window { frame(t: number): void } }
const { body, motion } = await load1837();
if ((q.get('mode') ?? 'stand') === 'stand') {
  const who = (q.get('who') ?? 'dantes,darchiac,danzas,frock').split(',') as (keyof typeof kinds)[], r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(innerWidth, innerHeight); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; document.body.append(r.domElement);
  const s = new THREE.Scene(); s.background = new THREE.Color(0x8f98a3); s.add(new THREE.HemisphereLight(0xdfe8f5, 0x8a8478, 1.5)); const sun = new THREE.DirectionalLight(0xfff0dc, 2.6); sun.position.set(-3, 5, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); sun.shadow.normalBias = 0.02; s.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xa8a49b })); floor.receiveShadow = true; s.add(floor);
  const men = who.map((k, n) => { const g = gentleman(body, motion, kinds[k]); g.person.man.group.position.x = (n - (who.length - 1) / 2) * 0.95; g.person.man.group.rotation.y = Number(q.get('yaw') ?? 0.25); s.add(g.person.man.group); return { g, id: k }; });
  const cam = new THREE.PerspectiveCamera(28, innerWidth / innerHeight, 0.05, 60), v = q.get('view') ?? 'full'; if (v === 'full') { cam.position.set(0, 1.15, 4.6 * Math.max(1, who.length * 0.48 / (innerWidth / innerHeight) * 1.1)); cam.lookAt(0, 0.92, 0); } else if (v === 'close') { cam.position.set(0, 1.5, 2.4); cam.lookAt(0, 1.4, 0); } else { cam.position.set(0, 1.66, 1.15); cam.lookAt(0, 1.62, 0); }
  window.frame = (t) => {
    for (const { g, id } of men) {
      const rig = g.person.man.rig, a = at(motion, 'oldWait', 2.7 + ((t * 0.8 + own(id, 1)) % 1.4)), p = over(motion, a, a, () => 0), arm = Number(q.get('arm') ?? 0), E = { f: [0.16, 0.24, 0.3, 0.34] as [number, number, number, number], thumb: [0.35, 0.25] as [number, number], apart: 0.35 };
      const ask = { led: {}, grip: { L: E, R: E }, add: {}, breath: Math.sin(t * 1.5), face: { lids: 0.05, squint: 0.2, brow: 0, jaw: 0.1, eyes: [0, 0] as [number, number] } } as Parameters<typeof rig.solve>[1]; rig.solve(p, ask);
      if (arm) { const e = rig.X[rig.i.eyeR!]!; ask.led.R = { at: [e[0] - 0.12, e[1] - 0.02, e[2] + 0.02], turn: rig.hold('R', [0.25, 0.85, 0.45], [0.9, -0.25, 0]), k: arm }; rig.solve(p, ask); }
      thigh(g, rig); g.wear();
    }
    r.render(s, cam);
  };
  window.frame(Number(q.get('t') ?? 1)); document.body.dataset.ready = '1';
}
export function thigh(g: ReturnType<typeof gentleman>, rig: ReturnType<typeof gentleman>['person']['man']['rig']): void { (['L', 'R'] as const).forEach((d, n) => { const a = rig.X[rig.i['thigh' + d]!]!, b = rig.X[rig.i['shin' + d]!]!; g.person.thighs.uThigh.value[n]!.set(a[0], a[1], a[2], 0.09); g.person.thighs.uKnee.value[n]!.set(b[0], b[1], b[2], 0.07); }); }
void about; void minus; void rot; export type { V };

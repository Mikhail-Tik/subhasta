/* tools/living/duel.ts — H-53: the men of the duel on the living body. ?mode=stand: each on his feet in even light, to look at the clothes;
   ?mode=scene: lane DP's own scene (src/duel, untouched) with living men laid over its two walkers; &old=1 leaves its own, for the comparison. */
import * as THREE from 'three';
import { load1837 } from '../../src/field3d/living/data';
import { DANTES, DANZAS, DANZAS_FROCK, DARCHIAC, gentleman, SKY as MENSKY, SKYLIT } from '../../src/field3d/living/gentlemen';
import { at, over } from '../../src/field3d/living/motion';
import { about, minus, own, rot, type V } from '../../src/field3d/living/q';
const q = new URLSearchParams(location.search), kinds = { dantes: DANTES, darchiac: DARCHIAC, danzas: DANZAS, frock: DANZAS_FROCK } as const;
declare global { interface Window { frame(t: number): void } }
const { body, motion } = await load1837(/frock|danzas/.test(q.get('who') ?? ''));
if ((q.get('mode') ?? 'stand') === 'stand') {
  const who = (q.get('who') ?? 'dantes,darchiac').split(',') as (keyof typeof kinds)[], r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(innerWidth, innerHeight); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; document.body.append(r.domElement);
  const s = new THREE.Scene(); s.background = new THREE.Color(0x8f98a3); s.add(new THREE.HemisphereLight(0xdfe8f5, 0x8a8478, 1.5)); const sun = new THREE.DirectionalLight(0xfff0dc, 2.6); sun.position.set(-3, 5, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); sun.shadow.normalBias = 0.02; s.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xa8a49b })); floor.receiveShadow = true; s.add(floor);
  const men = who.map((k, n) => { const g = gentleman(body, motion, kinds[k]); g.person.man.group.position.x = (n - (who.length - 1) / 2) * 0.95; g.person.man.group.rotation.y = Number(q.get('yaw') ?? 0.25); s.add(g.person.man.group); return { g, id: k }; });
  const cam = new THREE.PerspectiveCamera(28, innerWidth / innerHeight, 0.05, 60), v = q.get('view') ?? 'full'; if (v === 'full') { cam.position.set(0, 1.15, 4.6 * Math.max(1, who.length * 0.48 / (innerWidth / innerHeight) * 1.1)); cam.lookAt(0, 0.92, 0); } else if (v === 'close') { cam.position.set(0, 1.5, 2.4); cam.lookAt(0, 1.4, 0); } else if (v === 'feet') { cam.position.set(0, 0.45, 2.2); cam.lookAt(0, 0.2, 0); } else { cam.position.set(0, 1.66, 1.15); cam.lookAt(0, 1.62, 0); }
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
export function thigh(g: ReturnType<typeof gentleman>, rig: ReturnType<typeof gentleman>['person']['man']['rig']): void { const long = g.person.man.group.userData.long === true; (['L', 'R'] as const).forEach((d, n) => { const a = rig.X[rig.i['thigh' + d]!]!, b = rig.X[rig.i['shin' + d]!]!; g.person.thighs.uThigh.value[n]!.set(a[0], a[1], a[2], long ? 0.112 : 0.094); g.person.thighs.uKnee.value[n]!.set(b[0], b[1], b[2], long ? 0.11 : 0.082); }); }
void about; void minus; void rot; export type { V };
if (q.get('mode') === 'scene') {
  const { duel } = await import('../../src/duel/index'), { Follow } = await import('../../src/field3d/living/follow');
  const host = document.createElement('div'); document.body.append(host); const D = await duel(host), old = q.get('old') === '1', view = q.get('view') ?? 'close', who = (q.get('who') ?? 'darchiac') as 'dantes' | 'darchiac';
  SKYLIT.value = 1; MENSKY.glsl = (await import('../../src/duel/sky')).SKY + '\n vec3 skyIn(vec3 d) { return dusk(d); }';
  /* the light of that sky, as three's own probe takes it (duel/sky.ts, bathed) */
  const C: [number, V][] = [[0.886227, [0.1899, 0.2157, 0.3258]], [1.023328, [-0.0249, -0.0109, 0.0219]], [1.023328, [-0.0396, -0.0199, -0.0038]], [1.023328, [0.0109, 0.0057, 0.0017]], [0.858086, [0.0016, 0.0015, 0.0011]], [0.858086, [-0.0058, -0.0052, -0.0028]], [0.247708, [0.0116, 0.0069, 0.0034]], [0.858086, [-0.0067, -0.0026, 0]], [0.429043, [0.024, 0.0169, 0.0114]]];
  const probe = new THREE.LightProbe(new THREE.SphericalHarmonics3().set(C.map(([k, v]) => new THREE.Vector3(...v).multiplyScalar(Math.PI / k)))); D.scene.add(probe);
  const mine = { dantes: { g: gentleman(body, motion, DANTES), way: { id: 'dantes', wait: ['oldWait', 2.7, 4.1, false], unrest: 0.8, swing: 0.8, breath: 0.4, stoop: 0.02 } }, darchiac: { g: gentleman(body, motion, DARCHIAC), way: { id: 'darchiac', wait: ['oldWait', 4.4, 6.0, true], unrest: 1, swing: 1, breath: 0.45, stoop: 0.04 } } } as const;
  const follow = Object.fromEntries((['dantes', 'darchiac'] as const).map((k) => [k, new Follow(mine[k].g.person.man, mine[k].way as unknown as ConstructorParameters<typeof Follow>[1])])) as Record<'dantes' | 'darchiac', InstanceType<typeof Follow>>;
  if (!old) { const gone: THREE.Object3D[] = []; D.scene.traverse((o) => { if (/^(dantes|darchiac)/.test(o.name)) gone.push(o); }); for (const o of gone) o.removeFromParent(); for (const k of ['dantes', 'darchiac'] as const) D.scene.add(mine[k].g.person.man.group); console.log('laid aside: ' + gone.map((o) => o.name).join(' ')); }
  let now = 0; const look = new THREE.Vector3(), from = new THREE.Vector3(), soft = { p: new THREE.Vector3(), y: 9 };
  const pose = (dt: number): void => { if (!old) for (const k of ['dantes', 'darchiac'] as const) { follow[k].at(D.men[k].w as never, D.stage.time, dt, D.men[k].at); thigh(mine[k].g, mine[k].g.person.man.rig); mine[k].g.wear(dt); } };
  const camera = (): void => {
    const w = D.men[who].w, face = w.eyes!.clone().applyMatrix4(w.bone.head as THREE.Matrix4), h = view === 'full' ? w.hips : new THREE.Vector3(face.x, w.hips.y, face.z), a = Number(q.get('yaw') ?? 0.6), dist = view === 'full' ? 4.2 : 1.9; if (soft.y === 9) { const e = w.bone.pelvis.elements, f = new THREE.Vector3(Math.sin(w.way), 0, Math.cos(w.way)).transformDirection(new THREE.Matrix4().fromArray(e as unknown as number[])); soft.y = Math.atan2(f.x, f.z); soft.p.copy(h); }
    soft.p.lerp(h, 0.14); const y = soft.y + a, up = view === 'full' ? 0.05 : 0.5; from.set(soft.p.x + Math.sin(y) * dist, soft.p.y + up + 0.25, soft.p.z + Math.cos(y) * dist); look.set(soft.p.x, soft.p.y + (view === 'full' ? -0.02 : 0.46), soft.p.z); D.camera.position.copy(from); D.camera.fov = view === 'full' ? 34 : 38; D.camera.aspect = innerWidth / innerHeight; D.camera.updateProjectionMatrix(); D.camera.lookAt(look); D.camera.updateMatrixWorld();
  };
  window.frame = (t) => { const step = 1 / 30; let n = Math.round((t - now) / step); if (n <= 0 && now > 0) return; const draw = D.renderer.render; for (; n > 0; n--) { D.renderer.render = () => {}; D.seek(now + step); D.renderer.render = draw; now += step; pose(step); if (view !== 'own') camera(); } D.redraw(); };
  window.__mine = mine; (window as unknown as { __D: typeof D }).__D = D; (window as unknown as { __pose: typeof pose }).__pose = pose; D.camera.near = 0.1; pose(0); window.frame(Number(q.get('t') ?? 0.1)); document.body.dataset.ready = '1';
}
declare global { interface Window { __mine?: unknown } }

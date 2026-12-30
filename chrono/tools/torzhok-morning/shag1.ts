/* tools/torzhok-morning/shag1.ts — G-8, step 1: the record's page. Not part of the build.
     shag1.html?view=two|boy|prince|eyes|coach&cap=1   window.frame(t) draws the second t. */
import * as THREE from 'three';
import { stage } from '../../src/field3d/torzhok-morning/stage';
import { PLACE } from '../../src/field3d/torzhok-morning/meeting';

const q = new URLSearchParams(location.search), view0 = q.get('view') ?? 'two', W = innerWidth, H = innerHeight;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.setPixelRatio(Number(q.get('dpr') ?? 1)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = Number(q.get('exp') ?? 1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.body.prepend(renderer.domElement);
const S = await stage(), cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 600), cap = document.getElementById('cap')!;
if (q.get('coach') === '0') S.coach.group.visible = false;
if (q.get('lod')) { S.boy.person.man.look(Number(q.get('lod'))); S.prince.person.man.look(Number(q.get('lod'))); }
const num = (k: string, d: number): number => (q.get(k) === null ? d : Number(q.get(k)));
function frame(t: number): void {
  S.frame(t); const b = S.meeting.head('grishka'), k = S.meeting.head('kutuzov'), T = S.meeting.T;
  /* the record: the old man from beside the boy while he asks; the boy from beside the door while he answers; the old man's face again */
  const view = view0 === 'film' ? (t < T.asked + 0.45 ? 'ask' : t < T.answered + 0.9 ? 'answer' : 'ask') : view0;
  if (view === 'ask') { cam.fov = num('fov', 12); cam.position.set(num('x', 1.15), num('y', 1.6), num('z', 2.0)); cam.lookAt(k[0] + 0.04, k[1] - 0.13, k[2]); }
  else if (view === 'answer') { /* (almost on the old man's own line of sight, a little below the sill) */ cam.fov = num('fov', 24); cam.position.set(num('x', 0.12), num('y', 1.72), num('z', 0.32)); cam.lookAt(b[0], b[1] - 0.2, b[2]); }
  else if (view === 'both') { /* a traveller standing aside, between the two */ cam.fov = num('fov', 30); cam.position.set(num('x', -1.15), num('y', 1.6), num('z', 2.6)); cam.lookAt(0.3, 1.55, 0.4); }
  else if (view === 'two') { /* a traveller in the crowd, a little behind the boy and to his side */ cam.fov = num('fov', 30); cam.position.set(num('x', 3.05), num('y', 1.58), num('z', 3.55)); cam.lookAt(0.42, 1.5, 0.3); }
  else if (view === 'boy') { /* from beside the door, as the old man sees him */ cam.fov = num('fov', 17); cam.position.set(num('x', -0.55), num('y', 1.72), num('z', 0.5)); cam.lookAt(PLACE.boy.at[0], b[1] - 0.2, PLACE.boy.at[2]); }
  else if (view === 'boyface') { cam.fov = num('fov', 9); cam.position.set(num('x', -0.45), num('y', 1.55), num('z', 0.45)); cam.lookAt(b[0], b[1] - 0.06, b[2]); }
  else if (view === 'prince') { /* from where the boy stands */ cam.fov = num('fov', 15); cam.position.set(num('x', 1.25), num('y', 1.5), num('z', 1.55)); cam.lookAt(k[0], k[1] - 0.1, k[2]); }
  else if (view === 'princeface') { cam.fov = num('fov', 8); cam.position.set(num('x', 1.0), num('y', 1.75), num('z', 1.3)); cam.lookAt(k[0], k[1] - 0.05, k[2]); }
  else if (view === 'boyfull') { cam.fov = 30; const a = num('a', 0.5); cam.position.set(PLACE.boy.at[0] + 3.4 * Math.sin(PLACE.boy.turn + a), 1.0, PLACE.boy.at[2] + 3.4 * Math.cos(PLACE.boy.turn + a)); cam.lookAt(PLACE.boy.at[0], 0.72, PLACE.boy.at[2]); }
  else if (view === 'princefull') { cam.fov = 30; const a = num('a', 0.5); cam.position.set(PLACE.prince.at[0] + 3.6 * Math.sin(PLACE.prince.turn + a), 1.9, PLACE.prince.at[2] + 3.6 * Math.cos(PLACE.prince.turn + a)); cam.lookAt(PLACE.prince.at[0], 1.6, PLACE.prince.at[2]); }
  else { cam.fov = num('fov', 40); cam.position.set(num('x', 0.5), num('y', 1.7), num('z', 6.5)); cam.lookAt(0, 1.5, -0.6); }
  if (q.get('feel')) { const f = q.get('feel')!.split(',').map(Number) as [number, number, number, number]; S.prince.person.mood.uFeel.value.set(...f); S.boy.person.mood.uFeel.value.set(...f); }
  cam.updateProjectionMatrix(); (S.scene.getObjectByName('sky') as THREE.Object3D).position.copy(cam.position); renderer.render(S.scene, cam);
  const c = q.get('cap') === '0' ? null : S.meeting.caption(t); cap.innerHTML = c ? `<span><i>${c.who === 'kutuzov' ? 'Кутузов' : 'Гришка'}</i>${c.text}</span>` : '';
}
frame(Number(q.get('t') ?? 0)); Object.assign(window, { frame, S, renderer, info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, T: S.meeting.T }) }); document.body.dataset.ready = '1';
if (q.get('play')) { const t0 = performance.now(); const go = (): void => { frame(((performance.now() - t0) / 1000) % S.meeting.T.end); requestAnimationFrame(go); }; go(); }

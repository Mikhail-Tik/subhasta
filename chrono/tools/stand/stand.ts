/* tools/stand/stand.ts — the portrait stand (P-17: who=id:dress:height:act:pose, the act giving the face its feeling, the pose its bearing): the people of the 1:1 scenes side by side under one light, a tile for each person and each
   angle, so a face can be checked against its portrait without walking into a scene. Not part of the build; for the record only.
     /tools/stand/index.html?who=kutuzov:general-1812,napoleon:fr-guard-chasseur&view=face|bust|full&turn=0,35,90&year=1812&space=izba */
import { soldierOf } from '../../src/field3d/room/peoples';
import { skinReady, skinUniforms } from '../../src/field3d/room/skin';
import * as THREE from 'three';
import type { Dress, Figure } from '../../src/types/sandbox';
import { buildPeople } from '../../src/field3d/room/people';
import { likenessOf } from '../../src/field3d/room/likeness';
import { useDetailedHeads } from '../../src/field3d/room/heads';

const q = new URLSearchParams(location.search);
/* fine=0: the head of before, without the detailed head near by (P-11) */
if (q.get('fine') === '0') useDetailedHeads(false);
/* skin=0: the detailed heads without the painted skin's small things (P-16, skin.ts) */
if (q.get('skin') === '0') skinUniforms().uSkinK.value.w = 0;
const who = (q.get('who') ?? 'kutuzov:general-1812').split(',').filter(Boolean).map((w) => { const [id, dress, hgt, act, pose] = w.split(':'); return { id: id!, dress: (dress ?? 'general-1812') as Dress, height: hgt ? Number(hgt) : undefined, act, pose }; });
/* (same=1, P-20: a blind sheet: everyone in the dress as it is made, without their card's own way of wearing it (Kutuzov's plain coat
   without epaulettes and his sash, another's orders), so that only the face tells who is who) */
if (q.get('same') === '1') for (const w of who) { const L = likenessOf(w.id) as { wear?: unknown } | undefined; if (L) L.wear = undefined; }
const view = q.get('view') ?? 'face', yaws = (q.get('turn') ?? '0').split(',').map((t) => Number(t) * Math.PI / 180);
const tiles = who.flatMap((w, i) => yaws.map((yaw) => ({ w, i, yaw })));
const cols = Number(q.get('cols') ?? Math.min(tiles.length, 6)), year = q.get('year') ? Number(q.get('year')) : undefined, space = q.get('space') ?? 'stand';
const W = window.innerWidth, H = window.innerHeight, rows = Math.ceil(tiles.length / cols), tw = W / cols, th = H / rows;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x4a4540);
/* light=evening: an autumn dusk with a fire to one side, as on the street of Tarutino at evening (P-11), not the even light of the stand */
const evening = q.get('light') === 'evening';
/* light=fili (P-16): inside a peasant's izba by day, as at Fili: the light of a small window from one side, warm logs all round, a
   little of the sky's blue in the shadows */
const izba = q.get('light') === 'fili';
/* light=borodino (P-17): the field in the morning of 26 August (7 September) 1812 as the research gives it: the sun up at about 5:18, low
   in the east-south-east some hours after, a haze of fog and smoke over the field (data/research: Borodino's morning); a stand's light,
   not the scene's */
const field = q.get('light') === 'borodino';
if (field) { scene.background = new THREE.Color(0x8e8d86); scene.add(new THREE.HemisphereLight(0xc9ccc8, 0x6a6150, 1.15)); const s0 = new THREE.DirectionalLight(0xffe2bc, 2.1); s0.position.set(-2.6, 0.75, -2.2); scene.add(s0); const f0 = new THREE.DirectionalLight(0xb8c2cc, 0.55); f0.position.set(3, 1.5, 1); scene.add(f0); }
if (!field) scene.add(izba ? new THREE.HemisphereLight(0xb8b4ac, 0x5a4232, 0.75) : evening ? new THREE.HemisphereLight(0x52608a, 0x2a2018, 0.9) : new THREE.HemisphereLight(0xdfe6ee, 0x5a4a3a, 1.3));
const sun = field ? new THREE.DirectionalLight(0, 0) : izba ? new THREE.DirectionalLight(0xfff0dc, 2.2) : evening ? new THREE.DirectionalLight(0xffa860, 2.4) : new THREE.DirectionalLight(0xfff1dc, 2.6); sun.position.set(izba ? -3 : evening ? -3 : -2, izba ? 1.6 : evening ? 1.2 : 4, -3); scene.add(sun);
const fill = new THREE.DirectionalLight(izba ? 0xd89a62 : evening ? 0x8090c0 : 0xc8d4e8, field ? 0 : izba ? 0.5 : evening ? 0.45 : 0.7); fill.position.set(3, 2, -2); scene.add(fill);
if (izba) scene.background = new THREE.Color(0x3a2a1e);
const GAP = 12;
const figures: Figure[] = who.map((w, i) => ({ id: w.id, space, dress: w.dress, pose: (w.pose || 'stand') as Figure['pose'], at: [i * GAP, 0], turn: 0, ...(w.height ? { height: w.height } : soldierOf({ id: w.id, dress: w.dress }) ? { height: soldierOf({ id: w.id, dress: w.dress })!.height } : {}), ...(w.act ? { does: [{ act: w.act, note: { text: 'stand' } }] } : {}), note: { text: w.id } as never } as Figure));
const people = buildPeople(figures, { year, wet: !!q.get('wet') })!;
scene.add(people.mesh);
people.update(2.0, space, new Set());
/* P-15: wet=1.1 — every figure wet up to 1.1 m (wet.ts) */
if (q.get('wet')) figures.forEach((_, i) => people.wet(i, Number(q.get('wet'))));
/* P-17: rank=1 — in the full view every tile is seen from one height at one aim, so the figures stand on one floor line as in a rank,
   with marks beside them, at their own depth, at 1,60 … 1,85 m (the 1,70 mark brighter) and each one's height under him */
const rank = view === 'full' && !!q.get('rank');
if (rank) figures.forEach((f) => {
  for (let k = 0; k <= 5; k++) {
    const y = 1.6 + 0.05 * k, line = new THREE.Mesh(new THREE.BoxGeometry(0.1, k === 2 ? 0.006 : 0.0035, 0.003), new THREE.MeshBasicMaterial({ color: k === 2 ? 0xd9cfb8 : 0x8f8676 }));
    line.position.set(f.at[0] + 0.31, y, 0); scene.add(line);
  }
});
const cam = new THREE.PerspectiveCamera(Number(q.get('fov') ?? 0) || (view === 'full' ? 30 : view === 'bust' ? 26 : 19), tw / th, 0.05, 100);   // (fov: a scene's own lens, P-20)
const cap = document.getElementById('cap')!;
cap.innerHTML = tiles.map((t, k) => `<div style="position:fixed;left:${(k % cols) * tw}px;top:${(Math.floor(k / cols) + 1) * th - 20}px;width:${tw}px;text-align:center;font:13px system-ui;color:#efe9dd;text-shadow:0 1px 2px #000">${t.w.id}${rank ? ` · ${Math.round(100 * (likenessOf(t.w.id)?.height ?? figures[t.i]!.height ?? 1.68))} см` : ''}</div>`).join('');
renderer.setScissorTest(true);
/* P-16: the skin's pictures are in before the first tile is drawn */
await skinReady();
tiles.forEach(({ w, i, yaw }, k) => {
  const c = k % cols, r = Math.floor(k / cols), s = (likenessOf(w.id)?.height ?? figures[i]!.height ?? 1.68) / 1.7, head = 1.585 * s;
  /* (dy, dz: the aim moved up or down, and toward the face (-dz) or back, by so many metres, for a head that sits lower and further
     forward than a straight man's, as Kutuzov's slumped in his shoulders; P-20) */
  const aim = new THREE.Vector3(i * GAP, (view === 'full' ? (rank ? 0.95 : 0.9 * s) : view === 'bust' ? head - 0.12 : head - 0.005) + Number(q.get('dy') ?? 0), Number(q.get('dz') ?? 0));
  /* (d: the eye this many metres off, to see a head as from across a room: P-20 sheet, Kutuzov from three metres) */
  const d = Number(q.get('d') ?? 0) || (view === 'full' ? 4.6 : view === 'bust' ? 1.5 : 0.95);
  /* (up: the eye raised by so many metres, to see the crown; P-16) */
  cam.position.set(aim.x - Math.sin(yaw) * d, aim.y + (view === 'face' ? 0.02 : 0.08) + Number(q.get('up') ?? 0), aim.z - Math.cos(yaw) * d);
  cam.lookAt(aim);
  renderer.setViewport(c * tw, H - (r + 1) * th, tw, th); renderer.setScissor(c * tw, H - (r + 1) * th, tw, th);
  /* P-13: the detailed heads are drawn for those nearest to the eye: the eye is read as the people are drawn, then chosen by */
  if (k === 0) people.fineNow();
  renderer.render(scene, cam); people.update(2.0, space, new Set());
  renderer.render(scene, cam);
});
document.body.dataset.ready = '1';

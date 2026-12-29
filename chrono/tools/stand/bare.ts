/* tools/stand/bare.ts — P-17: the near heads bare, grey, without hat, hair, brows, moustache or collar, to see the head's own form:
     /tools/stand/bare.html?who=gren-02,gren-24&dress=grenadier-1812&show=base,source,laid&turn=0,90&cols=6
   show: base — MakeHuman's cage as it comes (CC0), the same for all; source — the cage after this man's traits (faces.ts);
   laid — the head as it is laid on our skull and into the collar (heads.ts), the one the scene draws. */
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Dress, Figure } from '../../src/types/sandbox';
import { faceBase, faceSource, faceTris } from '../../src/field3d/room/faces';
import { detailedHead, useDetailedHeads } from '../../src/field3d/room/heads';
import { faceFor, looksOf } from '../../src/field3d/room/people';
import { habit } from '../../src/field3d/room/gait';
import { soldierOf } from '../../src/field3d/room/peoples';

useDetailedHeads(true);
const q = new URLSearchParams(location.search);
const ids = (q.get('who') ?? 'gren-02').split(',').filter(Boolean), dress = (q.get('dress') ?? 'grenadier-1812') as Dress;
const shows = (q.get('show') ?? 'laid').split(','), yaws = (q.get('turn') ?? '0,90').split(',').map((d) => (Number(d) * Math.PI) / 180);
const tiles = ids.flatMap((id) => shows.flatMap((show) => yaws.map((yaw) => ({ id, show, yaw }))));
const cols = Number(q.get('cols') ?? Math.min(tiles.length, 6)), rows = Math.ceil(tiles.length / cols);
const W = window.innerWidth, H = window.innerHeight, tw = W / cols, th = H / rows;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.prepend(renderer.domElement);
const grey = new THREE.MeshStandardMaterial({ color: 0xa8a6a2, roughness: 0.7, side: THREE.DoubleSide });
const cageOf = (pos: Float32Array): THREE.BufferGeometry => {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos.slice(), 3)); g.setIndex(new THREE.BufferAttribute(faceTris(), 1)); g.computeVertexNormals(); return g;
};
const made = new Map<string, THREE.BufferGeometry>(), offZ = new Map<string, number>();
const headOf = (id: string, show: string): THREE.BufferGeometry => {
  const key = `${id}/${show}`;
  if (made.has(key)) return made.get(key)!;
  const man = soldierOf({ id, dress }), fig = { id, dress, height: man?.height ?? 1.7, at: [0, 0], pose: 'stand', turn: 0 } as unknown as Figure;
  const face = faceFor(fig, 0, 1812), looks = looksOf(fig), seed = habit(id, 21) * 60 + 0.4, mood = Math.floor(habit(id, 57) * 8);
  let g: THREE.BufferGeometry;
  if (show === 'base') g = cageOf(faceBase());
  else {
    const src = faceSource(face, seed, looks?.old ?? 0, looks?.stout ?? 0, false, mood);
    if (show === 'source') g = cageOf(src.q);
    else {
      const d = detailedHead(id, face, 0, { seed, old: looks?.old ?? 0, heavy: looks?.stout ?? 0, mood }, false, (man?.height ?? 1.7) / 1.7, undefined, src)!;
      /* (the skin and the lower lip, which is a piece of its own that goes down in speech) */
      const one = (x: THREE.BufferGeometry): THREE.BufferGeometry => { const y = (x.index ? x.toNonIndexed() : x.clone()); for (const n of Object.keys(y.attributes)) if (n !== 'position') y.deleteAttribute(n); return y; };
      g = mergeVertices(mergeGeometries([one(d.skin), one(d.jaw)])!, 1e-5); g.computeVertexNormals();
    }
  }
  /* each about its eyes' height: the cage's own frame has its eyes at 0; the laid head at the eyes of our figure */
  g.computeBoundingBox(); const b = g.boundingBox!, c = new THREE.Vector3(); b.getCenter(c);
  g.translate(-c.x, show === 'laid' ? -(b.max.y - 0.118) : 0, show === 'laid' ? -c.z : 0); offZ.set(key, show === 'laid' ? c.z : 0);
  if (show === 'laid') collarAt.set(key, b.min.y - (b.max.y - 0.118) + 0.069 * ((soldierOf({ id, dress })?.height ?? 1.7) / 1.7));
  made.set(key, g); return g;
};
/* &collar=1: the stand collar's ring where the scene puts it (people.ts: r 0.066/0.071, 7.8 cm high, its top 6.9 cm above the neck's foot,
   1.1 cm under the jaw's line on most), dark and half seen through, so that what the cloth hides is plain */
const collarAt = new Map<string, number>(), showCollar = q.get('collar') === '1';
const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.071, 0.078, 32, 1, true).scale(1, 1, 0.92), new THREE.MeshStandardMaterial({ color: 0x7a2a22, roughness: 0.8, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x3a3734);
scene.add(new THREE.HemisphereLight(0xe8ecf0, 0x4a4440, 1.1));
const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-1.5, 2, -3); scene.add(key);
const rim = new THREE.DirectionalLight(0xffffff, 0.6); rim.position.set(2, 1, 2); scene.add(rim);
const mesh = new THREE.Mesh(new THREE.BufferGeometry(), grey); scene.add(mesh); scene.add(ring); ring.visible = false;
const cam = new THREE.PerspectiveCamera(19, tw / th, 0.05, 20);
const cap = document.getElementById('cap')!;
const name: Record<string, string> = { base: 'основа MakeHuman', source: 'черты', laid: 'на нашем черепе' };
cap.innerHTML = tiles.map((t, k) => `<div style="position:fixed;left:${(k % cols) * tw}px;top:${(Math.floor(k / cols) + 1) * th - 20}px;width:${tw}px;text-align:center;font:13px system-ui;color:#efe9dd;text-shadow:0 1px 2px #000">${t.id} · ${name[t.show] ?? t.show}</div>`).join('');
renderer.setScissorTest(true);
tiles.forEach(({ id, show, yaw }, k) => {
  mesh.geometry = headOf(id, show);
  /* (the head is set at its box's middle in depth: the ring at the frame's 0.004 behind the same) */
  const top = collarAt.get(`${id}/${show}`); ring.visible = showCollar && top !== undefined;
  if (ring.visible) { mesh.geometry.computeBoundingBox(); ring.position.set(0, top! - 0.039, 0.004 - offZ.get(`${id}/${show}`)!); }
  const c = k % cols, r = Math.floor(k / cols), aim = new THREE.Vector3(0, -0.045, 0), d = 1.15;
  cam.position.set(Math.sin(yaw) * d, aim.y + 0.02, -Math.cos(yaw) * d); cam.lookAt(aim);
  renderer.setViewport(c * tw, H - (r + 1) * th, tw, th); renderer.setScissor(c * tw, H - (r + 1) * th, tw, th);
  renderer.render(scene, cam);
});
document.body.dataset.ready = '1';

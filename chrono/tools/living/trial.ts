/* tools/living/trial.ts — H-52: the trial of the living body: a peasant by the road knows the courier. Side by side the body of before with
   its gesture (field3d/room) and the living one. For the record only, not part of the build.
     trial.html?who=old,ivan,yefim&view=full|close|back|hands|face&t=0&lod=0   window.frame(t) draws the second t. */
import * as THREE from 'three';
import type { Figure } from '../../src/types/sandbox';
import { buildPeople } from '../../src/field3d/room/people';
import { blend, heedIn, type Heed } from '../../src/field3d/room/heed';
import { skinReady } from '../../src/field3d/room/skin';
import { loadLiving } from '../../src/field3d/living/data';
import { looksReady } from '../../src/field3d/living/look';
import { makePerson, type Person } from '../../src/field3d/living/person';
import { Cap } from '../../src/field3d/living/cap';
import { Doff } from '../../src/field3d/living/doff';
import { LAD, LAD_WAY, OLDER, OLDER_WAY, YOUNGER, YOUNGER_WAY } from '../../src/field3d/living/peasants';
import { own, smooth, type V } from '../../src/field3d/living/q';

const q = new URLSearchParams(location.search), who = (q.get('who') ?? 'old,ivan').split(','), view = q.get('view') ?? 'full', W = innerWidth, H = innerHeight, GAP = 30, name: Record<string, string> = { old: 'прежнее тело', ivan: 'живое тело', yefim: 'старик', senka: 'парень' };
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xaab3a6, 14, 90); scene.add(new THREE.HemisphereLight(0xcfdcea, 0x6b5a42, 1.05));
const sun = new THREE.DirectionalLight(0xffe6c4, 2.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = sun.shadow.camera.bottom = -1.6; sun.shadow.camera.right = sun.shadow.camera.top = 1.6; sun.shadow.camera.far = 12; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.012; sun.shadow.radius = 3; scene.add(sun, sun.target);
/* the ground: a trodden verge, the road beyond it, grass behind; a sky with haze low down */
{
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d')!, d = x.createImageData(S, S); for (let i = 0; i < S * S; i++) { const u = i % S, v = Math.floor(i / S), n = (g: number, k: number): number => { const a = (u / S) * g, b = (v / S) * g, p = Math.floor(a), r = Math.floor(b), f = a - p, h = b - r, at = (l: number, m: number): number => own('ground' + k, (((l % g) + g) % g) + 997 * (((m % g) + g) % g)); return (at(p, r) * (1 - f) + at(p + 1, r) * f) * (1 - h) + (at(p, r + 1) * (1 - f) + at(p + 1, r + 1) * f) * h; }, e = 0.45 * n(8, 1) + 0.3 * n(32, 2) + 0.25 * n(128, 3); d.data[4 * i] = 255 * e; d.data[4 * i + 1] = 255 * n(256, 4); d.data[4 * i + 2] = 255 * n(16, 5); d.data[4 * i + 3] = 255; } x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }); m.onBeforeCompile = (s) => { s.uniforms.uN = { value: t }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform sampler2D uN;').replace('#include <color_fragment>', /* glsl */ `
    vec3 a = texture2D(uN, vW.xz * .11).rgb, b = texture2D(uN, vW.xz * .9).rgb; float road = smoothstep(1.7, 2.6, vW.z + (a.r - .5) * 1.6) * smoothstep(8., 7., vW.z + (a.b - .5) * 1.4), rut = exp(-pow((vW.z - 3.7 - .25 * (a.b - .5)) / .16, 2.)) + exp(-pow((vW.z - 5.3 - .25 * (a.b - .5)) / .16, 2.)); float trod = smoothstep(1.7, .3, length(vec2(mod(vW.x + 15., 30.) - 15., vW.z) + (a.rb - .5)));
    vec3 grass = mix(vec3(.14, .15, .055), vec3(.30, .27, .12), a.r * .7 + b.g * .5) * (.7 + .6 * b.g), dirt = mix(vec3(.25, .19, .125), vec3(.40, .32, .22), a.r * .6 + b.r * .5) * (.85 + .3 * b.g); diffuseColor.rgb = mix(grass, dirt, max(road, .85 * trod)) * (1. - .28 * rut * road);`); };
  const g = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), m); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 v; void main(){ float h = normalize(v).y; vec3 c = mix(vec3(.80,.82,.80), vec3(.42,.58,.76), smoothstep(.0, .55, h)); float a = atan(v.x, v.z), far = .012 + .006 * sin(a * 9.) + .004 * sin(a * 31. + 1.) + .0022 * sin(a * 97.) + .0014 * sin(a * 263.); c = mix(c, vec3(.47,.53,.49), smoothstep(far + .0015, far - .0015, h) * .85); gl_FragColor = vec4(c, 1.); }' })); sky.name = 'sky'; scene.add(sky);
  /* tufts of grass about the feet, so that the men stand on something */
  const blade = new THREE.BufferGeometry(), P: number[] = [], C: number[] = [], k0 = new THREE.Color(); for (let i = 0; i < 14000; i++) { const xx = (own('g', 3 * i) - 0.5) * 12, zz = -5.5 + 7.6 * own('g', 3 * i + 1), r = Math.hypot(xx, zz); if (r < 0.75 + 0.5 * own('g', 3 * i + 2) || zz > 1.75) continue; const h = 0.05 + 0.11 * own('gh', i), a = 6.28 * own('ga', i), w = 0.0035 + 0.004 * own('gw', i), b = 0.05 * (own('gb', i) - 0.5); k0.setHSL(0.17 + 0.06 * own('gc', i), 0.36, 0.16 + 0.16 * own('gl', i)); P.push(xx - w * Math.cos(a), 0, zz - w * Math.sin(a), xx + w * Math.cos(a), 0, zz + w * Math.sin(a), xx + b, h, zz + b * 0.6); for (let j = 0; j < 3; j++) C.push(k0.r * (j === 2 ? 1.3 : 0.6), k0.g * (j === 2 ? 1.3 : 0.6), k0.b * (j === 2 ? 1.2 : 0.6)); }
  blade.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); blade.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); blade.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); const bm = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1 }); bm.onBeforeCompile = (s1) => { s1.fragmentShader = s1.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); }; who.forEach((_, i) => { const o = new THREE.Mesh(blade, bm); o.position.x = i * GAP; o.receiveShadow = true; scene.add(o); });
}
/** the rider's head, from the man's own place: comes along the road from his right, checks the horse for a moment, goes on */
const rider = (t: number): V => { const s = -15 + 2.6 * Math.min(t, 4) + (t > 4 ? 4.2 * (1 - Math.exp(-(t - 4) * 0.62)) : 0) + (t > 9 ? 0.5 * 2.2 * Math.min(t - 9, 1.6) ** 2 / 1.6 + (t > 10.6 ? 2.2 * (t - 10.6) : 0) : 0); return [s, 2.25, 3.6]; };
const fixed = q.get('feel')?.split(',').map(Number) ?? null, still = q.get('still') !== null;
const { body, motion } = await loadLiving(); await skinReady();
interface Seat { kind: string; root?: THREE.Object3D; /** the cameraman goes with the man, late and softly */ path?: V[]; person?: Person; doff?: Doff; cap?: Cap; draw: (t: number) => void; head: () => V }
const seats: Seat[] = who.map((k, i) => {
  if (k === 'old') {
    const id = q.get('oldid') ?? 'peasant-host', f = { id, space: 'stand', dress: 'peasant-19c', pose: 'stand', at: [i * GAP, 0], turn: 180, height: 1.7, note: { text: id } } as unknown as Figure, see = YOUNGER_WAY.sees;
    const h = { attention: () => 1, way: () => ({ manner: 'idle' }), look: (_f: Figure, o: Parameters<typeof blend>[0], t: number) => { const r = rider(t), k1 = smooth(see, see + 0.6, t); return blend(o, { yaw: -Math.atan2(r[0], r[2]) * 0.75, pitch: 0.05, chest: -Math.atan2(r[0], r[2]) * 0.2 }, k1); } } as unknown as Heed;
    let now = 0; h.attention = () => (now >= see && now < see + 3.4 ? 1 : 0); heedIn(h); const people = buildPeople([f], { year: 1812 })!; scene.add(people.mesh); people.mesh.traverse((o) => { o.castShadow = true; });
    return { kind: k, root: people.mesh, draw: (t) => { now = t; people.update(t, 'stand', new Set()); }, head: () => [0, 1.58, 0] };
  }
  const L = k === 'ivan' ? YOUNGER : k === 'senka' ? LAD : OLDER, w = k === 'ivan' ? YOUNGER_WAY : k === 'senka' ? LAD_WAY : OLDER_WAY, person = makePerson(body, motion, L), cap = new Cap(L.felt, person.brim, L.id), doff = new Doff(person.man.rig, motion, w, cap, person.crown, person.eyesAt), g = new THREE.Group(); g.add(person.man.group, cap.mesh); g.position.x = i * GAP; scene.add(g);
  if (q.get('lod')) { person.man.look(Number(q.get('lod'))); } if (q.get('bare')) cap.mesh.visible = false;
  return { kind: k, person, doff, cap, head: () => person.man.rig.X[body.index.head!]!, draw: (t) => {
    const s = doff.at(still ? 2.05 : t, still ? () => [0, 1.6, 6] : rider); cap.set(s.cap); person.under.uBand.value.set(person.crown[1] + 0.004 + s.off * 1.5, person.crown[2], 0.17, 0); person.under.uTug!.value.set(s.tug[0], s.tug[1], s.tug[2], person.under.uTug!.value.w); person.mood.uFeel.value.set(...(fixed ?? s.feel) as [number, number, number, number]); const R = person.man.rig; (['L', 'R'] as const).forEach((d, n) => { const a = R.X[R.i['thigh' + d]!]!, b = R.X[R.i['shin' + d]!]!; person.thighs.uThigh.value[n]!.set(a[0], a[1], a[2], 0.112); person.thighs.uKnee.value[n]!.set(b[0], b[1], b[2], 0.106); });
  } };
});
await looksReady();
for (const s of seats) if (s.doff) { const raw: V[] = []; for (let k = 0; k <= 40; k++) { s.doff.at(k / 2, rider); raw.push([...s.person!.man.rig.X[body.index.hips ?? 0]!] as V); } s.path = raw.map((_, k) => { const o: V = [0, 0, 0]; let w = 0; raw.forEach((p, j) => { const g = Math.exp(-(((j - k) / 2.2) ** 2)); w += g; o[0] += g * p[0]; o[2] += g * p[2]; }); return [o[0] / w, 0, o[2] / w]; }); }
const along = (s: Seat, t: number): V => { if (!s.path) return [0, 0, 0]; const f = Math.min(39.99, Math.max(0, t * 2)), i = Math.floor(f), u = f - i, a = s.path[Math.max(0, i - 1)]!, b = s.path[i]!, c = s.path[i + 1]!, d = s.path[Math.min(40, i + 2)]!, cr = (k: 0 | 2): number => b[k] + 0.5 * u * (c[k] - a[k] + u * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + u * (3 * (b[k] - c[k]) + d[k] - a[k]))); return [cr(0), 0, cr(2)]; };
const cols = who.length, tw = W / cols, cams = who.map(() => new THREE.PerspectiveCamera(view === 'full' || view === 'back' ? 26 : view === 'face' ? 15 : view === 'hands' ? 19 : 24, tw / H, 0.05, 400)); renderer.setScissorTest(true);
if (q.get('labels') !== '0') document.getElementById('labels')!.innerHTML = who.map((k, i) => `<div class="l" style="left:${i * tw}px;width:${tw}px">${name[k]}</div>`).join('');
const yaw0 = q.get('yaw') ? (Number(q.get('yaw')) * Math.PI) / 180 : view === 'back' ? Math.PI - 0.55 : view === 'full' ? 0.32 : view === 'face' ? 0.1 : view === 'close' ? 0.06 : -0.3;
function frame(t: number): void {
  seats.forEach((s, i) => {
    s.draw(t); const go = along(s, t), soft = view === 'full' || view === 'back' ? 0.6 : 1, x = i * GAP + go[0] * soft, z = go[2] * soft, c = cams[i]!, tall = s.kind === 'yefim' ? 0.94 : 1, aim: V = view === 'full' || view === 'back' ? [0, 0.93 * tall, 0] : view === 'face' ? (() => { const h = s.head(), e = s.path ? go : [0, 0, 0]; return [h[0] - e[0]!, h[1] + 0.07, h[2] - e[2]!] as V; })() : view === 'hands' ? [0, 1.12 * tall, 0.25] : [0, 1.4 * tall, 0.08], d = view === 'full' || view === 'back' ? 5.0 : view === 'face' ? 1.9 : view === 'hands' ? 2.0 : 2.7;
    c.position.set(x + aim[0] + Math.sin(yaw0) * d, aim[1] + (view === 'full' ? 0.35 : view === 'back' ? 0.45 : 0.12), z + aim[2] + Math.cos(yaw0) * d); c.lookAt(x + aim[0], aim[1], z + aim[2]);
    sun.target.position.set(x, 0.9, z); sun.position.set(x - 2.6, 4.2, z + 3.1); (scene.getObjectByName('sky') as THREE.Object3D).position.copy(c.position);
    renderer.setViewport(i * tw, 0, tw, H); renderer.setScissor(i * tw, 0, tw, H); renderer.render(scene, c);
  });
}
frame(Number(q.get('t') ?? 0)); Object.assign(window, { frame, seats, renderer }); document.body.dataset.ready = '1';
/* (looked at by hand: it plays) */
if (q.get('play')) { const t0 = performance.now(); const go = (): void => { frame(((performance.now() - t0) / 1000) % 15); requestAnimationFrame(go); }; go(); }

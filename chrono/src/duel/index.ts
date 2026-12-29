import * as T from 'three';
import { Walker, type Beat, type Step } from './gait';
import { Ground } from './ground';
import { files, type Who } from './load';
import { COAT, matter, shared, skyline } from './matter';
import { Me } from './me';
import { joining, Man, measuring, onPlace, reached, stones, treading, type Stage } from './men';
import { bump } from './motion';
import { picture } from './picture';
import { heaven } from './sky';
import { crumbs, litter, spread, thrown } from './snow';
import { duelEar as ear } from '../field3d/shared/duelsound';
import { breath, spindrift } from './weather';

/* «Дуэль Пушкина, глазами Данзаса», `#duel`: the way is trodden and the greatcoat is thrown down as the mark (board DP-1, steps 1 and 2).
   He walks where he likes (W A S D, or a held finger), looks about by dragging, and nothing is asked of him. What he sees and where it is written: briefs/duel-pushkina.md. */
export interface Duel { scene: T.Scene; camera: T.PerspectiveCamera; renderer: T.WebGLRenderer; look: { yaw: number; pitch: number }; eye: T.Vector3; frame(dt: number): void; seek(t: number): void; leave(): void; redraw(): void;
  /** for recordings and tests: his wish to walk, the state of things, the sound of a stretch of time */
  will: Me['will']; me: Me; men: Record<'dantes' | 'darchiac', Man>; stage: Stage; score(from: number, to: number): Promise<ArrayBuffer> }
declare global { interface Window { __duel?: Duel } }

export const FOV = 58, REST = { yaw: 0, pitch: 0 };
/** how far one may turn standing in a trodden strip an arshin wide: all the way round, up to the moon and down to one's boots */
export const PITCH = [-1.42, .95] as const;

export async function duel(host: HTMLElement): Promise<Duel> {
  const q = new URLSearchParams(location.search), still = q.has('still'), slow = still || q.has('walk');       // still: when all is done, one moment at a time; walk: from the beginning, driven by a script
  const off = new AbortController(), signal = off.signal;
  const renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = T.NoToneMapping;
  const canvas = renderer.domElement;
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', background: '#0b1020', cursor: 'grab', touchAction: 'none', outline: 'none', opacity: '0', transition: slow ? '' : 'opacity 2.4s ease' });
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Реконструкция. 27 января 1837 года, без десяти пять, снег у Комендантской дачи. Вы, Данзас, идёте по целому снегу и топчете тропу; левая рука на перевязи. Там, где придётся барьер, вы снимете шинель и бросите её на снег. Пушкин сидит на сугробе в медвежьей шубе, Дантес утаптывает снег, виконт д’Аршиак придерживает шляпу и смотрит на дорогу.');
  host.style.background = '#0b1020';
  const bar = document.createElement('div');
  Object.assign(bar.style, { position: 'fixed', left: '50%', top: '62%', width: '9rem', height: '1px', transform: 'translateX(-50%)', background: 'rgba(214,170,140,.16)' });
  const fill = bar.appendChild(document.createElement('div'));
  Object.assign(fill.style, { width: '0', height: '100%', background: 'rgba(224,140,96,.8)', transition: 'width .4s' });
  host.append(bar);

  const f = await files(renderer, (share) => { fill.style.width = `${share * 100}%`; });
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(FOV, 16 / 9, .06, 1200), lens = picture(renderer), ground = new Ground(f), s = shared(ground.trace), P = f.place.people;
  const walker = (who: 'dantes' | 'darchiac'): Walker => new Walker(P[who].joints!, P[who].way, P[who].sole!), feet = { dantes: walker('dantes'), darchiac: walker('darchiac'), me: new Walker(f.place.own.joints, 0, f.place.own.sole) };
  for (const k of ['dantes', 'darchiac', 'me'] as const) { s.men[k].bones.value = feet[k].bones; s.men[k].legs.value = feet[k].legs; s.men[k].feet.value = feet[k].feet; s.men[k].hips.value = feet[k].hips; }
  const m = matter(f, s), stage: Stage = { time: 0, ground, me: { x: 0, z: 0, steps: 0, off: false }, gust: 1, marked: false };
  camera.rotation.order = 'YXZ';
  scene.add(heaven(s.time));
  const made = (x: number, z: number): number => ground.base(x, z)[1];
  const web = m.snow();
  for (const t of f.snow.tiles) { const o = new T.Mesh(t, web); o.renderOrder = -5; scene.add(o); }
  scene.add(skyline(f, s, made));
  let coat: T.Mesh | null = null;
  const clad = { dantes: [] as T.Mesh[], darchiac: [] as T.Mesh[] }, seenBy = new T.Frustum(), about = new T.Sphere(new T.Vector3(), 1.45), M4 = new T.Matrix4();
  for (const p of f.parts) {
    if (p.kind === 'own') continue;
    const o = new T.Mesh(p.geometry, p.kind === 'solid' ? m.solid(p) : p.kind === 'hair' || p.kind === 'eye' ? m.hair(p) : m.wood(p));
    o.name = p.name; o.renderOrder = p.kind === 'needles' ? 2 : p.kind === 'bark' ? 1 : 0;
    if (p.bones !== undefined || p.who === 'dantes' || p.who === 'darchiac') { o.frustumCulled = false; const w = p.who ?? p.name; if (w === 'dantes' || w === 'darchiac') clad[w].push(o); }
    if (p.name === 'greatcoat') coat = o;
    scene.add(o);
  }
  const air = ear(signal, slow);
  const line = document.createElement('p'); line.setAttribute('role', 'status');
  Object.assign(line.style, { position: 'fixed', left: '50%', bottom: '11%', transform: 'translateX(-50%)', margin: '0', width: 'min(92vw, 60rem)', textAlign: 'center', font: '500 clamp(1.75rem, 3.7vw, 4rem)/1.2 "Cormorant Garamond", "PT Serif", Georgia, serif', letterSpacing: '.01em', color: '#fffaf1', textShadow: '0 0 2px rgba(8,12,24,.6), 0 1px 18px rgba(8,12,24,.85)', opacity: '0', transition: slow ? '' : 'opacity 1.2s ease', pointerEvents: 'none' });
  let saidAt = -99;
  const me = new Me(scene, f, m, s, feet.me, stage, (h) => air.hear(h), (text) => { line.textContent = text; saidAt = stage.time; });
  me.coat = coat;
  const men = { dantes: new Man(feet.dantes, stage, 11), darchiac: new Man(feet.darchiac, stage, 23, 2.6) };
  men.dantes.other = men.darchiac; men.darchiac.other = men.dantes; men.darchiac.hatted = true;
  feet.dantes.manner = { swing: .85, lean: 1, seed: 3 }; feet.darchiac.manner = { swing: 1.1, lean: 1.15, seed: 8 };
  for (const w of ['dantes', 'darchiac'] as const) feet[w].eyes = new T.Vector3(...P[w].eyes as [number, number, number]);
  /* who goes round what */
  const trunks = f.parts.filter((p) => p.kind === 'bark' && p.at && p.name !== 'road').map((p) => ({ x: p.at![0]!, z: p.at![2]!, r: .20 })), far = onPlace(10.2, .78);
  const fixed = stones(trunks, [2.72, -5.45], () => stage.me.off, { x: COAT.x + .06, z: COAT.y, r: .62 }, { x: far[0], z: far[1], r: .42 });
  men.dantes.stride.round = men.darchiac.stride.round = () => fixed().slice(-3);
  me.stride.round = () => [...fixed(), ...Object.values(men).map((q) => { const h = q.stride.here; return { x: h.x, z: h.z, r: .62 }; })];
  const foot = (w: Walker): void => { for (const q of [w.stand.L, w.stand.R]) { const deep = Math.max(.03, ground.height(q.x, q.z) - q.y); q.deep = deep; ground.press(q.x, q.z, q.yaw + w.way, deep, 0); } };
  const eye0 = f.place.eye as [number, number, number];
  if (still) { ground.clean(true); ground.laid = 1; s.whole.value = 1; stage.me.off = stage.marked = true; me.after(); foot(feet.darchiac); men.dantes.play(treading(men.dantes)); me.stand(eye0[0], eye0[2], Math.PI); }
  else {
    if (coat) coat.visible = false;
    me.stand(eye0[0], eye0[2] + .1, Math.PI);
    /* the two came by the road to the far end, and stand there as he sets out */
    const at = (who: 'dantes', ps: number, pl: number, to: number): void => { const w = feet[who], [x, z] = onPlace(ps, pl), side = (k: number) => { const px = x + Math.cos(to) * k * .115, pz = z - Math.sin(to) * k * .115, yaw = to - w.way + k * .1; return { x: px, z: pz, yaw, ...ground.bed(px, pz, yaw + w.way) }; }; w.place(side(1), side(-1)); };
    at('dantes', 12.1, .10, .35); foot(feet.dantes); foot(feet.darchiac);
    men.darchiac.play(measuring(men.darchiac)); men.dantes.play(joining(men.dantes, reached(men.darchiac)));
  }
  let extra: Beat[] = [];
  const all = Object.values(feet), spray = thrown(s, (t) => [...all.flatMap((w) => w.beats(t)), ...extra]), grains = spindrift(s), carry = new T.Matrix4();
  const bits = litter(f, ground);
  scene.add(bits.group, crumbs(f, s, made, (x, z) => ground.lit(x, z), spread(f.parts.find((p) => p.name === 'greatcoat')!)), grains, spray.points, breath(f, s, { carry, how: me.breath }));

  const eye = new T.Vector3(...eye0);
  const look = { ...REST }, want = { ...REST };
  let held: { x: number; y: number; at: number; far: number; go: boolean } | null = null, raf = 0, last = 0, seen = false, turned = -9;
  const keys = new Set<string>();
  const clampLook = (): void => { want.pitch = Math.min(PITCH[1], Math.max(PITCH[0], want.pitch)); };
  canvas.addEventListener('pointerdown', (e) => { held = { x: e.clientX, y: e.clientY, at: performance.now(), far: 0, go: false }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; canvas.focus({ preventScroll: true }); }, { signal });
  canvas.addEventListener('pointermove', (e) => {
    if (!held) return;
    const k = camera.fov * Math.PI / 180 / innerHeight;
    want.yaw += (e.clientX - held.x) * k; want.pitch += (e.clientY - held.y) * k; clampLook();
    held.far += Math.hypot(e.clientX - held.x, e.clientY - held.y); held.x = e.clientX; held.y = e.clientY; if (held.far > 6) turned = stage.time;
  }, { signal });
  for (const n of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(n, () => { held = null; canvas.style.cursor = 'grab'; }, { signal });
  /* W A S D by their place on the board, whatever the alphabet; the arrows too, with the side ones turning him */
  const KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter']);
  addEventListener('keydown', (e) => { if (!KEYS.has(e.code) || e.metaKey || e.ctrlKey || e.altKey) return; keys.add(e.code); e.preventDefault(); }, { signal });
  addEventListener('keyup', (e) => { keys.delete(e.code); }, { signal });
  addEventListener('blur', () => { keys.clear(); held = null; }, { signal });
  /** a finger held in one place walks him forward; once he goes, moving it turns him */
  const wish = (dt: number): void => {
    if (slow) return;
    const on = (a: string): number => (keys.has(a) ? 1 : 0), busy = me.state !== 'worn' && me.state !== 'off';
    if (held && !held.go && !busy && held.far < 9 && performance.now() - held.at > 380) held.go = true;
    me.will.x = on('KeyD') - on('KeyA'); me.will.y = Math.max(-1, Math.min(1, on('KeyW') + on('ArrowUp') - on('KeyS') - on('ArrowDown') + (held?.go && !busy ? 1 : 0)));
    me.will.press = held !== null || keys.has('Space') || keys.has('Enter');
    const side = on('ArrowLeft') - on('ArrowRight'); if (side) { want.yaw += side * dt * 1.5; turned = stage.time; }
  };

  /** the picture's fineness: a slow machine gets a coarser one rather than a jerky walk */
  let fine = 1, slack = 0;
  const size = (): void => {
    const r = slow ? 1 : Math.min(devicePixelRatio, 2) * fine, w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(r); renderer.setSize(w, h, false);
    camera.aspect = w / h;
    /* a tall screen keeps the coat, the way and the man on the drift in one frame */
    camera.fov = w / h >= 1.5 ? FOV : Math.min(82, 2 * Math.atan(Math.tan(FOV * Math.PI / 360) * 1.5 / (w / h)) * 180 / Math.PI);
    camera.updateProjectionMatrix();
    lens.resize(Math.round(w * r), Math.round(h * r));
    for (const p of [grains, spray.points]) ((p.material as T.ShaderMaterial).uniforms.tall!).value = h * r;
  };
  addEventListener('resize', size, { signal }); size();

  /* each keeps to his own business: small turns, never two at once and never quite the same */
  const own: Record<Who, (t: number) => [number, number, number, number]> = {
    pushkin: (t) => [.055 * Math.sin(t * .31 + .4) + .10 * bump(t, 13, 4.2, 2.6), .012 * Math.sin(t * .47) - .02 * bump(t, 13, 4.2, 2.6), .008 * Math.sin(t * .23), Math.sin(t * 1.61)],
    dantes: (t) => [.05 * Math.sin(t * .52 + 2), .030 * Math.sin(t * .8), .012 * Math.sin(t * .6 + 1), Math.sin(t * 2.33)],
    darchiac: (t) => [-.16 * bump(t, 17, 7.5, 3.4) + .02 * Math.sin(t * .4), .014 * Math.sin(t * .63), .01 * Math.sin(t * .5), Math.sin(t * 1.85)],
  };
  /** every new step is heard: the pull, then the boot coming down; his own near, the others' from where they are */
  const known = new Map<Walker, Step | undefined>();
  const listen = (): void => {
    for (const w of all) {
      const seenStep = known.get(w), st = w.steps; let i = st.length; while (i > 0 && st[i - 1] !== seenStep) i--;
      for (; i < st.length; i++) {
        const p = st[i]!, dx = p.to.x - camera.position.x, dz = p.to.z - camera.position.z, d = w === feet.me ? 0 : Math.hypot(dx, dz), near = 1 / (1 + d * d * .13), pan = w === feet.me ? (p.left ? -.16 : .16) : .8 * Math.sin(Math.atan2(dx, -dz) + look.yaw), low = d ? 9000 / (1 + d * .35) : undefined, k = Math.sin(p.at * 91.7) * .5 + .5;
        const deep = p.to.deep, was = p.from.deep;
        if (was > .06) air.hear({ t: p.at + p.long * .26, voice: 'pull', loud: near * .60 * Math.min(1, was / .22), pan, rate: .85 + .3 * k, ...(low ? { low } : {}) });
        air.hear({ t: p.at + p.long * .70 - (deep > .12 ? .06 : 0), voice: deep > .12 ? 'stamp' : 'tread', loud: near * (deep > .12 ? .80 : .62) * (.75 + .4 * p.hard), pan, rate: .88 + .24 * k, ...(low ? { low } : {}) });
      }
      known.set(w, st[st.length - 1]);
    }
  };
  const PUSHKIN = { yaw: 0, up: 0 };
  /** the place lives on by dt seconds */
  const live = (dt: number): void => {
    stage.time += dt; const t = stage.time;
    s.time.value = t; lens.time.value = t; me.last = dt;
    s.gust.value = (.72 + .38 * Math.sin(t * .37 + 1.1) * Math.sin(t * .83) + .22 * Math.sin(t * .19 + 2)) * (1 + .30 * me.cold * (still ? 0 : 1));
    stage.gust = s.gust.value;
    if (!still) me.tick(dt, look);
    const h = me.stride.here; stage.me.x = h.x; stage.me.z = h.z; stage.me.steps = me.steps;
    men.darchiac.tick(dt); men.dantes.tick(dt);
    for (const w of all) w.landed(t, (b, q) => { ground.press(q.to.x, q.to.z, q.to.yaw + w.way, q.to.deep, still ? 0 : .35); bits.drop(b.x, b.z, q.to.deep); });
    if (me.state === 'fly') ground.lay(2.2, 5.2);
    if (me.fell > 0 && extra.length === 0) extra = [0, 1, 2].map((i) => ({ t: me.fell + i * .03, x: COAT.x + [-.25, .3, .05][i]!, y: made(COAT.x, COAT.y) + .06, z: COAT.y + [.35, .1, -.4][i]!, stamp: true, hard: .9, deep: .3, yaw: 0, wide: .55 }));
    listen(); ground.send();
    for (const [w, fn] of Object.entries(own) as [Who, (t: number) => [number, number, number, number]][]) {
      const [a, b, c, d] = fn(t); m.heads[w].chest.value = d;
      if (w === 'pushkin') {
        /* one who comes up to him gets a look; else he watches the way */
        const e = P.pushkin.eyes, dx = h.x - e[0]!, dz = h.z - e[2]!, near = !still && Math.hypot(dx, dz) < 3.0, turn = near ? Math.max(-.85, Math.min(.85, Math.atan2(Math.sin(Math.atan2(dx, dz) - P.pushkin.way - .10), Math.cos(Math.atan2(dx, dz) - P.pushkin.way - .10)))) : 0, k = 1 - Math.exp(-dt * 1.7);
        PUSHKIN.yaw += (turn - PUSHKIN.yaw) * k; PUSHKIN.up += ((near ? .20 : 0) - PUSHKIN.up) * k;
        m.heads[w].turn.value.set(a - PUSHKIN.yaw, b - PUSHKIN.up, c);
      } else men[w].w.pose(t, [a, b, c], men[w].look);
    }
    me.pose(dt, look);
    spray.follow(t);
    /* one stands and breathes */
    if (still) camera.position.set(eye.x + .006 * Math.sin(t * .7), eye.y + .0045 * Math.sin(t * 1.7), eye.z + .004 * Math.sin(t * .53));
    else camera.position.copy(me.eye);
    camera.rotation.set(look.pitch + .0018 * Math.sin(t * .9), look.yaw + .0022 * Math.sin(t * .61), still ? .0016 * Math.sin(t * .43) : me.roll);
    camera.updateMatrixWorld(); carry.copy(camera.matrixWorld);
    const said = t - saidAt; line.style.opacity = String(said < 0 || said > 6.5 ? 0 : slow ? Math.min(1, said / 1.2, (6.5 - said) / 1.2) : said < 5.3 ? 1 : 0);
    air.follow(t, s.gust.value, look.yaw, me.cold);
  };
  const coarse = f.parts.filter((p) => p.lists);
  /** those who walk are drawn only where they can be seen */
  const draw = (): void => {
    camera.updateMatrixWorld(); seenBy.setFromProjectionMatrix(M4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const w of ['dantes', 'darchiac'] as const) { about.center.copy(feet[w].hips); const on = seenBy.intersectsSphere(about); for (const o of clad[w]) o.visible = on; }
    for (const p of coarse) { const c = p.name === 'dantes' || p.name === 'darchiac' ? feet[p.name].hips : p.geometry.boundingSphere!.center, r = p.name === 'dantes' || p.name === 'darchiac' ? .9 : p.geometry.boundingSphere!.radius, l = p.lists![camera.position.distanceTo(c) - r > p.lowAt! ? 1 : 0]; if (p.geometry.getIndex() !== l) p.geometry.setIndex(l); }
    lens.draw(scene, camera);
  };
  const show = (): void => { draw(); if (!seen) { seen = true; bar.remove(); canvas.style.opacity = '1'; } };
  let led: typeof me.drawn = null, since = 0;                          // a new thing to look at draws the eye gently at first
  const frame = (dt: number): void => {
    wish(dt);
    /* where his hands are busy the eyes follow, unless the viewer is looking elsewhere */
    const d = me.drawn; if (d !== led) { led = d; since = stage.time; }
    if (d && stage.time - turned > 1.4) { const { x, y, z } = d.at().sub(camera.position), k = 1 - Math.exp(-dt * d.k * Math.min(1, .1 + (stage.time - since) * 2.6)), to = Math.atan2(-x, -z); want.yaw += Math.atan2(Math.sin(to - want.yaw), Math.cos(to - want.yaw)) * k; want.pitch += (Math.max(-1.42, Math.atan2(y, Math.hypot(x, z))) - want.pitch) * k; }
    const k = 1 - Math.exp(-dt * 7);
    look.yaw += (want.yaw - look.yaw) * k; look.pitch += (want.pitch - look.pitch) * k;
    live(dt); show();
  };
  const loop = (now: number): void => { raf = requestAnimationFrame(loop); if (document.hidden) { last = now; return; } const dt = Math.min(.1, (now - last) / 1000); last = now; frame(dt);
    slack = dt > .024 ? slack + dt : Math.max(0, slack - dt * .5); if (slack > 1.4 && fine > .55) { fine *= .84; slack = 0; size(); } };
  host.append(canvas, line);
  const view: Duel = {
    scene, camera, renderer, look: want, eye, frame,
    will: me.will, me, men, stage, score: (from, to) => air.score(from, to),
    redraw() { draw(); },
    seek(t) { look.yaw = want.yaw; look.pitch = want.pitch; while (stage.time < t - 1e-6) live(Math.min(1 / 30, t - stage.time)); live(0); show(); },
    leave() { cancelAnimationFrame(raf); off.abort(); air.stop(); scene.traverse((o) => { if (o instanceof T.Mesh || o instanceof T.Points) { o.geometry.dispose(); (o.material as T.Material).dispose(); } }); for (const t of [f.far, f.needles, ...Object.values(f.light), ground.trace]) t.dispose(); lens.dispose(); renderer.dispose(); canvas.remove(); line.remove(); delete window.__duel; },
  };
  window.__duel = view;
  if (slow) view.seek(still ? 6 : 1 / 30);
  else { frame(0); last = performance.now(); raf = requestAnimationFrame(loop); }
  return view;
}

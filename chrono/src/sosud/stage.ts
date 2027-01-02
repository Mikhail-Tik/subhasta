import * as T from 'three';
import { film } from '../alkali/film';
import { CALM_PIXELS_4X, Calm } from '../field3d/shared/calm';
import { card, entry, load, NOISE, OVER, quad, TAKE, v, VERTEX, VIEW, WORLD } from './cards';
import { inside } from './inside';
import { STEP } from './mass';
import type { Score } from './score';

type Mesh = T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
const EYE = v(WORLD.eye), RING = new T.Vector3(0, 0, WORLD.ring), PIVOT = v(WORLD.pillar).setZ(WORLD.beam), STAND = v(WORLD.stand), HUNG = v(WORLD.hung), JET = v(WORLD.jet), COALS = v(WORLD.coals);
const A = WORLD.wayA.map(v), B = WORLD.wayB.map(v), FRAMES = { A: 6, B: 9 } as const, SEAL = 15;
const clamp = (x: number, a = 0, b = 1): number => Math.max(a, Math.min(b, x)), ease = (t: number): number => { const k = clamp(t); return k * k * (3 - 2 * k); };
/** тот же путь, по которому сняты положения руки (tools/sosud/room.py, spline) */
export function spline(P: readonly T.Vector3[], t: number, to = new T.Vector3()): T.Vector3 {
  const n = P.length - 1, x = clamp(t) * n, i = Math.min(Math.floor(x), n - 1), u = x - i, a = P[Math.max(i - 1, 0)]!, b = P[i]!, c = P[i + 1]!, d = P[Math.min(i + 2, n)]!;
  const f = (k: 'x' | 'y' | 'z'): number => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3);
  return to.set(f('x'), f('y'), f('z'));
}
/** где середина шара, когда его несут */
export const globeAt = (s: Score, to = new T.Vector3()): T.Vector3 => (s.phase === 'hang' ? spline(A, s.seen.way, to) : spline(B, s.seen.way, to));


/** взгляды сцены: куда смотрим и на сколько градусов по высоте, лёжа и стоя */
type Look = [T.Vector3, number, T.Vector3, number];
const L = (x: number, y: number, z: number, f: number, px = x, py = y, pz = z, pf = f): Look => [new T.Vector3(x, y, z), f, new T.Vector3(px, py, pz), pf];
export const LOOKS = {
  self: L(.02, .74, .33, 31, .004, .74, .365, 36), seal: L(STAND.x - .006, STAND.y, STAND.z + WORLD.tip - .020, 13, STAND.x + .012, STAND.y, STAND.z + WORLD.tip - .030, 19), hang: L(.165, .10, .212, 34, .150, .10, .205, 43),
  fire: L(-.085, 0, .185, 35, -.165, 0, .165, 43), arc: L(PIVOT.x, PIVOT.y, PIVOT.z - .188, 17, PIVOT.x, PIVOT.y, PIVOT.z - .180, 24), crack: L(.155, .10, .235, 29, .150, .10, .215, 39),
} satisfies Record<string, Look>;

export async function stage(root: HTMLElement, signal: AbortSignal, fixed = 0) {
  const renderer = new T.WebGLRenderer({ antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.autoClear = false; renderer.info.autoReset = false; renderer.setClearColor(0x000000, 1);
  renderer.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); root.dataset.drawing = 'lost'; }, { signal });
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(31, 16 / 9, .01, 6); camera.up.set(0, 0, 1); camera.position.copy(EYE);
  const two = (n: number): string => String(n).padStart(2, '0'), names = ['back', 'fire', 'corner', 'beam', 'pan', 'hook', 'flask-hang-0', 'flask-hang-1', 'flask-coal-0', 'flask-coal-1', 'flask-stand-0', 'sealbody', 'tweezers-seal', 'tweezers-crack',
    ...Array.from({ length: SEAL }, (_, i) => `seal-${two(i)}`), ...(['A', 'B'] as const).flatMap((w) => Array.from({ length: FRAMES[w] }, (_, i) => [`hand-${w}${i}`, `dark-${w}${i}`]).flat())];
  const [look, ...maps] = await Promise.all([film(renderer, signal), ...names.map((n) => load(n, signal))]), map = Object.fromEntries(names.map((n, i) => [n, maps[i]!])) as Record<string, T.Texture>;
  const add = <M extends T.Object3D>(o: M): M => { scene.add(o); return o; }, blank = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blank.needsUpdate = true;

  /* комната: свечи и угли горят каждый по-своему, тень руки идёт за рукой */
  const far = v(WORLD.at), room = add(new T.Mesh(quad([0, 0, 1, 1], far, .35), new T.ShaderMaterial({ vertexShader: VERTEX, depthTest: false, depthWrite: false, uniforms: { seat: { value: VIEW }, back: { value: map.back }, fire: { value: map.fire }, corner: { value: map.corner }, rf: { value: new T.Vector4(...entry('fire').rect) }, rc: { value: new T.Vector4(...entry('corner').rect) },
    near: { value: 0 }, wick: { value: 1 }, glow: { value: 1 }, time: { value: 0 }, darkA: { value: blank }, darkB: { value: blank }, dk: { value: 0 }, arm: { value: 0 } }, fragmentShader: /* glsl */ `${TAKE} uniform sampler2D back, fire, corner, darkA, darkB; uniform vec4 rf, rc; uniform float near, wick, glow, time, dk, arm;
void main() { vec2 uu = at(vec4(0., 0., 1., 1.)), u = clamp(uu, .001, .999), f = at(rf), k = at(rc); vec3 c = undo(texture2D(back, u).rgb);
  vec2 e = smoothstep(vec2(0.), vec2(.05), k) * smoothstep(vec2(0.), vec2(.05), 1. - k); if (near > 0.) c = mix(c, undo(texture2D(corner, k).rgb), e.x * e.y * near);
  vec2 g = smoothstep(vec2(0.), vec2(.06), f) * smoothstep(vec2(0.), vec2(.06), 1. - f); float ee = (f.x < .06 ? 1. : g.x) * (f.y < .06 ? 1. : g.y); vec3 w = undo(texture2D(fire, clamp(f, .001, .999)).rgb) * ee;
  float breath = .86 + .28 * noise(f * vec2(26., 22.) + vec2(time * .22, -time * .35)) ; w *= mix(1., breath, smoothstep(.05, .5, max(w.r, w.g)));
  float d = mix(1., mix(texture2D(darkA, u).r, texture2D(darkB, u).r, dk), arm); gl_FragColor = vec4((c * wick + w * glow) * d * exp(-14. * length(uu - u)), 1.); }` }))); room.renderOrder = 0; room.frustumCulled = false; room.geometry.computeBoundingSphere();

  const pan = add(card('pan', map.pan!, PIVOT, 20)), beam = add(card('beam', map.beam!, PIVOT, 30)), hook = add(card('hook', map.hook!, v(WORLD.hook), 40));
  const hung = add(card('flask-hang-0', map['flask-hang-0']!, HUNG, 50, map['flask-hang-1'], true)), coal = add(card('flask-coal-0', map['flask-coal-0']!, v(WORLD.heated), 51, map['flask-coal-1'], true));
  const stood = add(card('flask-stand-0', map['flask-stand-0']!, STAND, 50)), body = add(card('sealbody', map.sealbody!, STAND, 49)), tail = add(card('seal-00', map['seal-00']!, STAND, 50, map['seal-01']));
  const grip = add(card('tweezers-seal', map['tweezers-seal']!, STAND, 60)), nip = add(card('tweezers-crack', map['tweezers-crack']!, HUNG, 60));
  const hands = { A: [] as Mesh[], B: [] as Mesh[] }; for (const w of ['A', 'B'] as const) for (let i = 0; i < FRAMES[w]; i++) hands[w].push(add(card(`hand-${w}${i}`, map[`hand-${w}${i}`]!, v(entry(`hand-${w}${i}`).at!), 80 + i * .01)));

  /* пламя низкой свечи: само стоит, а трубка кладёт его на бок остриём к стеклу */
  const flame = add(new T.Mesh(new T.PlaneGeometry(.19, .11).rotateX(Math.PI / 2), new T.ShaderMaterial({ ...OVER, blendDst: T.OneFactor, side: T.DoubleSide, uniforms: { time: { value: 0 }, blow: { value: 0 }, power: { value: 1 } }, vertexShader: 'varying vec2 P; void main() { P = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: /* glsl */ `${NOISE} varying vec2 P; uniform float time, blow, power;
float tear(vec2 p, float len, float w, float rise) { float t = p.x / len; if (t < 0. || t > 1.) return 0.; float r = w * pow(t * 3.2, rise) * pow(1. - t, .75) * 1.25; return 1. - smoothstep(r * .45, r * 1.1, abs(p.y)); }
void main() { vec3 c = vec3(0.); float n = noise(vec2(time * 3.1, P.y * 60.)) - .5, up = pow(1. - blow, 4.);
  vec2 a = vec2(P.y + .0125, P.x - .0006 + .0016 * n * max(0., P.y * 40.)); float t = clamp(a.x / .037, 0., 1.);
  c += tear(a, .037, .0058, .6) * mix(mix(vec3(.10, .16, .5), vec3(1., .46, .13), smoothstep(0., .22, t)), vec3(1., .40, .09), t) * 7.5 * up;
  vec2 b = vec2(.014 - P.x, P.y + .0008 - .0012 * sin(time * 31.) * max(0., -P.x * 9.)); float q = b.x / .100, f = .9 + .2 * noise(vec2(b.x * 300. + time * 46., time * 9.));
  c += (tear(b, .100 * f, .0046, .42) * vec3(.9, .34, .09) * .55 + tear(b, .070 * f, .0030, .40) * vec3(.34, .36, .70) * 1.5 + tear(b, .038, .0016, .35) * vec3(.50, .72, 1.3) * 3.2) * blow;
  vec2 o = vec2(P.y + .0115, P.x); c += tear(o, .012, .0032, .6) * vec3(1., .42, .10) * 3. * blow; gl_FragColor = vec4(c * power, 0.); }` }))); flame.position.copy(JET); flame.renderOrder = 47; flame.frustumCulled = false;

  /* метка ученика на костяной шкале: алая нить с узелком */
  const red = new T.ShaderMaterial({ ...OVER, side: T.DoubleSide, uniforms: { show: { value: 0 } }, vertexShader: 'varying vec2 P; void main() { P = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float show; varying vec2 P; void main() { float k = length(P - vec2(0., -.0275)) / .0042, line = 1. - smoothstep(.0005, .0008, abs(P.x)); line *= step(-.0240, P.y) * step(P.y, .003); float knot = 1. - smoothstep(.85, 1., k); float s = max(line, knot); gl_FragColor = vec4(vec3(.55, .022, .012) * (.55 + .8 * max(0., 1. - length(P - vec2(-.0012, -.0262)) / .005)) * s, s) * show; }' });
  const mark = add(new T.Mesh(new T.PlaneGeometry(.016, .045).rotateX(Math.PI / 2).translate(0, 0, -.012), red)); mark.renderOrder = 45; mark.frustumCulled = false;

  /* искры над углями */
  const S = 26, sp = new Float32Array(S * 3).map(() => Math.random()), sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
  const sparks = add(new T.Points(sg, new T.ShaderMaterial({ ...OVER, blendDst: T.OneFactor, uniforms: { time: { value: 0 }, size: { value: 1 }, power: { value: .4 } }, vertexShader: 'uniform float time, size, power; varying float K; void main() { float t = fract(time * (.10 + .10 * position.x) + position.y * 7.), a = position.z * 6.283; vec3 p = vec3(cos(a), sin(a), 0.) * (.02 + .05 * position.y) + vec3(.012 * sin(t * 9. + a), .01 * sin(t * 7.), .17 * t * t + .01); K = smoothstep(0., .05, t) * pow(1. - t, 1.6) * step(position.x, power); vec4 q = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = size * (.0016 + .0014 * position.y) / -q.z; }', fragmentShader: 'varying float K; void main() { float r = length(gl_PointCoord * 2. - 1.); gl_FragColor = vec4(vec3(5., 1.5, .25) * K * (1. - smoothstep(.2, 1., r)), 0.); }' }))); sparks.position.copy(COALS); sparks.renderOrder = 48; sparks.frustumCulled = false;
  const air = inside(); add(air.points);

  let calm: Calm | undefined, h = 0;
  const resize = (): void => { const a = Math.max(1, root.clientWidth), b = Math.max(1, root.clientHeight); renderer.setDrawingBufferSize(a, b, fixed || calm!.ratio(a, b)); h = renderer.domElement.height; look.size(renderer.domElement.width, h); };
  if (!fixed) calm = new Calm(renderer.getContext() as WebGL2RenderingContext, { resize, pixels: CALM_PIXELS_4X, signal });
  resize(); addEventListener('resize', resize, { signal }); root.append(renderer.domElement);

  let aside = 0; const M = new T.Matrix4(), M2 = new T.Matrix4(), rot = new T.Matrix4(), ring = new T.Vector3(), g = new T.Vector3(), end = new T.Vector3(), side = new T.Vector3(), away = new T.Vector3(), call = { metal: 0, oxygen: 0 };
  /* взгляд идёт за делом: к цели тянет пружина, а сама цель едет вместе с сосудом */
  const eye = { at: new T.Vector3(), atV: new T.Vector3(), fov: 30, fovV: 0, born: false }, want = { at: new T.Vector3(), fov: 30 }, tmp = new T.Vector3(), tmp2 = new T.Vector3();
  const pick = (k: keyof typeof LOOKS, w = 1): void => { const p = root.clientWidth < root.clientHeight ? 2 : 0, [a, f] = [LOOKS[k][p] as T.Vector3, LOOKS[k][p + 1] as number]; tmp2.copy(a).sub(EYE).normalize(); if (w >= 1) { want.at.copy(tmp2); want.fov = f; } else { want.at.lerp(tmp2, w); want.fov += (f - want.fov) * w; } };
  /** в дороге взгляд держит и сосуд */
  const along = (k: number): void => { want.at.lerp(tmp2.copy(ring).addScaledVector(RING, -.45).sub(EYE).normalize(), k); };
  function gaze(s: Score, dt: number): void {
    const w = s.seen.way, p = s.phase;
    if (p === 'self') pick('self'); else if (p === 'seal') pick('seal'); else if (p === 'hang') { pick('seal'); pick('hang', ease(w * 1.5)); along(.30); } else if (p === 'even' || p === 'same') pick('hang');
    else if (p === 'carry' || p === 'back') { pick('hang'); pick('fire', ease((w - .12) / .80)); along(.42 * Math.sin(Math.PI * clamp(w))); } else if (p === 'burn') { pick('fire'); want.fov *= 1 - .24 * ease(s.since / 2.2); want.at.lerp(tmp2.copy(v(WORLD.heated)).setZ(WORLD.heated[2] + .02).sub(EYE).normalize(), .8 * ease(s.since / 2.2)); } else if (p === 'guess') { pick('fire'); pick('arc', ease((s.since - .45) / .9)); } else pick(p === 'crack' ? 'crack' : 'hang');
    if (!eye.born) { eye.at.copy(want.at); eye.fov = want.fov; eye.born = true; }
    const K = p === 'seal' && s.since < 3 ? 2.1 : 3.4, n = Math.max(1, Math.ceil(dt * 120)), d = dt / n;
    for (let i = 0; i < n; i++) { tmp.copy(want.at).sub(eye.at).multiplyScalar(K * K).addScaledVector(eye.atV, -2 * K); eye.atV.addScaledVector(tmp, d); eye.at.addScaledVector(eye.atV, d); eye.fovV += ((want.fov - eye.fov) * K * K - 2 * K * eye.fovV) * d; eye.fov += eye.fovV * d; }
  }

  const set = (o: T.Object3D, m: T.Matrix4): void => { o.matrix.copy(m); o.matrixWorldNeedsUpdate = true; }, shift = (o: T.Object3D, d: T.Vector3): void => set(o, M2.makeTranslation(d.x, d.y, d.z));
  /** вещь висит на кольце: сдвинуть её кольцо из `from` в `to` и качнуть вокруг него */
  const hang = (o: T.Object3D, from: T.Vector3, to: T.Vector3, a: number): void => { M.makeTranslation(to.x, to.y, to.z); M.multiply(rot.makeRotationZ(turn(from) - turn(to))); M.multiply(rot.makeRotationY(a)); M.multiply(M2.makeTranslation(-from.x, -from.y, -from.z)); set(o, M); };
  /** куда от глаза смотреть на точку: снятая вещь поворачивается за взглядом, иначе стекло накреняется */
  const turn = (q: T.Vector3): number => Math.atan2(q.x - EYE.x, q.y - EYE.y);
  /* куда ушёл конец коромысла: +1 правый, -1 левый */
  const tip = (sgn: number, a: number, to: T.Vector3): T.Vector3 => to.set(sgn * WORLD.arm * (Math.cos(a) - 1), 0, sgn * WORLD.arm * Math.sin(a));

  function draw(s: Score, dt: number): void {
    gaze(s, dt); const t = s.time, p = s.phase, way = s.seen.way, a = s.balance.angle;
    const wick = 1 + .030 * Math.sin(t * 8.7) * Math.sin(t * 2.1) + .014 * Math.sin(t * 20.3), glow = (1 + .07 * Math.sin(t * 1.9) * Math.sin(t * .83) + .03 * Math.sin(t * 6.1)) * (p === 'burn' ? 1 + .22 * ease(s.since / 2) * (1 - ease((s.since - 5) / 1.6)) : 1);
    /* взгляд чуть живой: человек дышит */
    camera.fov = eye.fov; camera.aspect = root.clientWidth / root.clientHeight; tmp.copy(EYE).add(eye.at); tmp.x += .0016 * Math.sin(t * .7) * eye.fov / 34; tmp.z += .0020 * Math.sin(t * 1.25) * eye.fov / 34; camera.lookAt(tmp);
    if (aside > 0) { const k = ease(aside), q = camera.aspect, tall = q < 1; camera.setViewOffset(q, 1, tall ? 0 : .19 * q * k, tall ? .30 * k : 0, q, 1); } else if (camera.view) camera.clearViewOffset();
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();

    /* весы: плюс угла значит, что слева тяжелее */
    M.makeTranslation(PIVOT.x, PIVOT.y, PIVOT.z).multiply(rot.makeRotationY(-a)).multiply(M2.makeTranslation(-PIVOT.x, -PIVOT.y, -PIVOT.z)); set(beam, M);
    shift(pan, tip(1, a, end)); tip(-1, a, end); shift(hook, end);
    const sealing = p === 'self' || p === 'seal', carried = !s.hung && !sealing, first = p === 'hang';
    /* шар */
    if (carried) globeAt(s, g); else if (sealing) g.copy(STAND); else g.copy(HUNG).add(end);
    /* остывающий сосуд рука уносит и приносит вместе с собой */
    const out = 1 - s.hand, brought = p === 'guess' || p === 'back' && !s.hung; if (brought) { away.set(.64 * out * out, -.12 * out, .03 * out); g.add(away); } else away.set(.34 * out * out, -.12 * out, -.10 * out); ring.copy(g).add(RING);
    const lift = carried ? ease(s.hand * 1.2) : 1, kept = brought ? ease(s.hand * 9) : 1, near = first ? 0 : carried ? ease((way - .55) / .45) : 0, left = first ? 1 - ease((way - .1) / .6) : 0, sw = s.hung ? s.swing * .35 : s.swing;
    const look3 = (o: Mesh, from: T.Vector3, show: number): void => { o.visible = show > .003; if (!o.visible) return; hang(o, tmp2.copy(from).add(RING), ring, sw); const u = o.material.uniforms; u.show!.value = show; u.mix_!.value = s.burnt; u.metal!.value = call.metal; u.light!.value = 1; };
    look3(hung, HUNG, sealing ? 0 : (1 - near) * (1 - left) * kept); look3(coal, v(WORLD.heated), near * kept); look3(stood, STAND, first ? left * lift : 0);
    const i = Math.min(SEAL - 2, Math.floor(s.seen.pull * (SEAL - 1))), tu = tail.material.uniforms; tail.visible = body.visible = sealing || first && lift < 1; tu.A!.value = map[`seal-${two(i)}`]; tu.B!.value = map[`seal-${two(i + 1)}`]; tu.mix_!.value = sealing ? s.seen.pull * (SEAL - 1) - i : 1; tu.show!.value = body.material.uniforms.show!.value = sealing ? 1 : 1 - lift;
    tu.light!.value = 1; /* до огня стекло холодное: первые кадры ещё не светятся */
    /* пинцеты */
    const up = .028 * Math.max(0, s.seen.pull - .18) ** 1.3, come = sealing ? ease((s.since - (p === 'seal' ? .5 : 99)) / 1.2) : 1 - ease(s.since / .8); grip.visible = (p === 'seal' || first) && come > .004; grip.material.uniforms.show!.value = Math.min(1, come * 3); shift(grip, tmp.set(.09 * (1 - come), -.03 * (1 - come), up + .10 * (1 - come)));
    const q = p === 'crack' ? ease(s.since / 1.2) : p === 'enter' ? 1 - ease((s.since - .35) / 1.1) : 0, d = 1 - s.seen.press; nip.visible = q > .004; nip.material.uniforms.show!.value = Math.min(1, q * 2); shift(nip, tmp.set(.030 * d + .08 * (1 - q), -.012 * d, .020 * d + .09 * (1 - q)).add(end));
    /* рука: два ближних снимка из пути, каждый поставлен туда, где сосуд сейчас */
    const w = first || p === 'even' ? 'A' : 'B', /* повесив, рука уходит той же, какой вешала */ n = FRAMES[w] - 1, x = clamp(way) * n, j = Math.min(n - 1, Math.floor(x)), f = ease((x - j - .38) / .24);
    for (const k of ['A', 'B'] as const) hands[k].forEach((o, m) => { const on = s.hand > .01 && k === w && (m === j && f < 1 || m === j + 1 && f > 0); o.visible = on; if (!on) return; side.copy(ring); if (!brought) side.add(away); hang(o, tmp2.copy(v(entry(`hand-${k}${m}`).at!)).add(RING), side, 0); o.material.uniforms.show!.value = m === j ? 1 : f; });
    const ru = room.material.uniforms; ru.darkA!.value = map[`dark-${w}${j}`]; ru.darkB!.value = map[`dark-${w}${j + 1}`]; ru.dk!.value = f; ru.arm!.value = ease(s.hand); ru.near!.value = sealing ? 1 : first ? 1 - ease(way * 2.2) : 0; ru.wick!.value = wick; ru.glow!.value = glow; ru.time!.value = t;
    const fu = flame.material.uniforms; fu.time!.value = t; fu.blow!.value = s.blow; fu.power!.value = wick;
    const su = sparks.material.uniforms; su.time!.value = t; su.size!.value = h / (2 * Math.tan(camera.fov * Math.PI / 360)); su.power!.value = p === 'burn' ? .95 : .35;
    const m = s.mark * STEP.deg * Math.PI / 180; mark.position.set(PIVOT.x + .2085 * Math.sin(m), PIVOT.y - .0155, PIVOT.z - .2085 * Math.cos(m)); mark.rotation.set(0, -m, 0); red.uniforms.show!.value = p === 'guess' ? ease(s.since / .6) : s.set ? 1 : 0;
    /* воздух внутри */
    const shows = Math.max(p === 'burn' ? ease((s.since - 1.1) / 1.2) : p === 'guess' ? 1 - ease(s.since / .8) : p === 'enter' ? ease((s.since - .5) / .8) : p === 'end' ? .85 * (1 - ease((s.since - 3) / 2)) : 0, call.oxygen); air.points.visible = shows > .004;
    if (air.points.visible || p === 'burn') air.step(Math.min(dt, .05), s.burnt, s.vessel.entered / .0453); M.makeTranslation(ring.x, ring.y, ring.z).multiply(rot.makeRotationY(sw)).multiply(M2.makeTranslation(0, 0, -WORLD.ring)); set(air.points, M);
    const au = (air.points.material as T.ShaderMaterial).uniforms; au.show!.value = shows; au.call!.value = call.oxygen; au.size!.value = .0027 * h / (2 * Math.tan(camera.fov * Math.PI / 360));
    renderer.info.reset(); renderer.setRenderTarget(look.main); renderer.clear(true, true, true); renderer.render(scene, camera); look.develop((t * 60) % 97, 0); /* свечение считать всегда: пропущенное осталось бы от прошлого взгляда и висело бы мимо огня */
  }
  scene.traverse((o) => { o.visible = true; }); renderer.setRenderTarget(look.main); await renderer.compileAsync(scene, camera); renderer.setRenderTarget(null); for (const t of Object.values(map)) renderer.initTexture(t);
  const seen = new T.Vector3();
  return {
    canvas: renderer.domElement, camera, renderer, draw, call, eye,
    /** точка мира на экране, в точках страницы */
    onScreen(x: T.Vector3): { x: number; y: number } { seen.copy(x).project(camera); return { x: (seen.x + 1) / 2 * root.clientWidth, y: (1 - seen.y) / 2 * root.clientHeight }; },
    ring: (to: T.Vector3): T.Vector3 => to.copy(ring), globe: (to: T.Vector3): T.Vector3 => to.copy(g),
    set aside(k: number) { aside = k; }, get aside() { return aside; },
    begin: (now: number): number | null => (calm ? calm.begin(now) : 1 / 60), end: (): void => calm?.end(), wake: (): void => calm?.wake(),
    dispose(): void { calm?.dispose(); look.dispose(); air.dispose(); for (const t of Object.values(map)) t.dispose(); blank.dispose(); scene.traverse((o) => { if (o instanceof T.Mesh || o instanceof T.Points) { o.geometry.dispose(); (o.material as T.Material).dispose(); } }); renderer.dispose(); renderer.domElement.remove(); },
  };
}
export type Stage = Awaited<ReturnType<typeof stage>>;

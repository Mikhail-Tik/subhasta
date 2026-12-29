/* field3d/shared/gunners.ts — BOARD L-110: eight men serve a gun, each at his own work, from one shot to the next.

   Théodore Durtubie, Manuel de l'artilleur, 4e éd. (Paris: Magimel, an II [1793/94]), p. 85–89, gives the field piece eight men of the artillery and says
   where each stands and what he does. The first two servants stand outside the wheels, face to face: the one on the right holds the sponge level in both hands,
   steps up to the muzzle at «chargez», sponges and rams; the one on the left puts the charge in and steps back. The second on the right has the portfire and
   gives fire at the signal of the second on the left, who pricks the cartridge and sets the tube. The layer of the right goes between the handspikes, turns the
   piece and gives the word «chargez»; the layer of the left stops the vent and has his other hand on the screw while it is loaded. The third on the left brings
   the charges from the limber, where the eighth man is. By the piece of eight (p. 89) the third stands behind the first and gives him the charge.

   The order of the work is the book's; how many seconds each part of it takes, the run back to the gun's place by the wheels, and that the Russian numbers did
   the same are ours, a reconstruction (army.ts ARMY_NOTES). All of it is a function of the second. */
import { hash11 } from '../drill';

/** s from one shot of a gun to the next; every gun of a battery fires 0…LATE s after the battery's beat; from READY on all eight are at their posts */
export const ROUND = 40, LATE = 3, READY = 37;
/** the gun runs back so far, m, and is run up again between these seconds after the shot */
export const RECOIL = 1.15, RUN_UP = [6, 11] as const;
/** m0 the sponge, m1 the charge, m2 the portfire, m3 the tubes, m4 the layer at the vent, m5 the man who brings the charges, m6 the layer at the handspike, m7 at the limber */
export const POSTS = 8;

/** Second of the round, place in the gun's own frame (x — to the side of the sponge, z — behind the axle), the way he faces (from the gun's front, + towards the
 *  sponge's side). Between two keys he goes from the one to the other; the run-up keeps step with the wheels. */
type Key = readonly [t: number, x: number, z: number, face: number];
const R = RECOIL, H = Math.PI / 2, [U0, U1] = RUN_UP;
export const KEYS: readonly (readonly Key[])[] = [
  /* the sponge: stands to it until the word, then at the muzzle */
  [[20.6, 1.42, -0.1, -1.5], [22.4, 0.68, -1.55, -H], [32.3, 0.68, -1.55, -H], [34.3, 1.42, -0.1, -1.5]],
  /* the charge: at the wheel for the run-up, then to the muzzle with what the third man has given him */
  [[1.6, -1.42, -0.1, 1.45], [4.8, -1.14, 0.42 + R, 0.1], [U0, -1.14, 0.42 + R, 0.05], [U1, -1.14, 0.42, 0.05], [12.8, -1.42, -0.1, 1.45], [20.4, -1.42, -0.1, 1.45], [21.2, -1.42, -0.1, 3.5], [22.3, -1.42, -0.1, 3.5], [23.2, -1.42, -0.1, 1.45], [24.4, -1.42, -0.1, 1.45], [26.2, -0.68, -1.5, H], [28.4, -0.68, -1.5, H], [30.2, -1.42, -0.1, 1.45]],
  /* the portfire */
  [[1.4, 1.38, 1.2, -1.15], [4.8, 1.16, 1.0 + R, -0.05], [U0, 1.16, 1.0 + R, -0.05], [U1, 1.16, 1.0, -0.05], [12.9, 1.38, 1.2, -1.15]],
  /* the tubes */
  [[1.8, -1.38, 1.25, 1.2], [4.9, -1.16, 1.1 + R, 0.05], [U0, -1.16, 1.1 + R, 0.05], [U1, -1.16, 1.1, 0.05], [13, -1.38, 1.25, 1.2], [33, -1.38, 1.25, 1.2], [34, -0.58, 1.05, 0.9], [35.7, -0.58, 1.05, 0.9], [36.8, -1.38, 1.25, 1.2]],
  /* the layer of the charge's side: at the trail, then at the vent */
  [[1.5, -1.2, 2.9, 1.3], [4.4, -0.52, 2.0 + R, 0.35], [U0, -0.52, 2.0 + R, 0.35], [U1, -0.52, 2.0, 0.35], [20.2, -0.52, 2.0, 0.35], [21.6, -0.58, 1.05, 0.9], [31.4, -0.58, 1.05, 0.9], [33.4, -1.2, 2.9, 1.3]],
  /* he who brings the charges: to the first servant with one, to the limber for the next */
  [[16, -1.42, 4.6, 0], [20, -2.16, 0.62, 0.7], [22.4, -2.16, 0.62, 0.7], [30.2, -0.62, 6.4, 1.75], [32.6, -0.62, 6.4, 1.75], [36.4, -1.42, 4.6, 0]],
  /* the layer of the sponge's side: at the end of the handspike; he turns the piece and gives the word */
  [[1.5, 1.15, 3.2, -0.9], [4.6, 0, 3.0 + R, 0], [U0, 0, 3.0 + R, 0], [U1, 0, 3.0, 0], [19.6, 0, 3.0, 0], [21.2, 0.8, 3.1, -0.3], [22.6, 1.15, 3.2, -0.9]],
  /* the eighth, at the limber's chest */
  [[26, 1.25, 6.3, -0.5], [27.8, 0.36, 6.72, 3.05], [30.6, 0.36, 6.72, 3.05], [31.3, 0.32, 6.62, 4.9], [32.5, 0.32, 6.62, 4.9], [34.6, 1.25, 6.3, 5.7831853]],
];
/** he goes this far, m, facing the way he goes, not stepping aside or back */
const TURNS = 1.9;

const ease = (v: number): number => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); };
const wrap = (a: number): number => a - 2 * Math.PI * Math.floor((a + Math.PI) / (2 * Math.PI));

/** Where the man of post `m` is at second `t` of his gun's round (0…ROUND), and the way he faces. */
export function gunnerAt(m: number, t: number): { x: number; z: number; face: number } {
  const K = KEYS[m]!, n = K.length;
  let a = K[n - 1]!, b = K[0]!;
  if (t < K[0]![0] || t >= a[0]) return { x: b[1], z: b[2], face: b[3] };
  for (let i = 1; i < n; i++) if (t < K[i]![0]) { a = K[i - 1]!; b = K[i]!; break; }
  const u = (t - a[0]) / (b[0] - a[0]), e = ease(u), dx = b[1] - a[1], dz = b[2] - a[2];
  let face = a[3] + (b[3] - a[3]) * e;
  if (Math.hypot(dx, dz) > TURNS) { const way = Math.atan2(dx, -dz); face = u < 0.5 ? a[3] + wrap(way - a[3]) * ease(u * 3) : b[3] + wrap(way - b[3]) * ease((1 - u) * 3); }
  return { x: a[1] + dx * e, z: a[2] + dz * e, face };
}

/** a gun's own number, 0…1, from the row of its battery and its place in it: a fraction with no rounding in it, the same on the processor and in the shader */
export const gunSeed = (row: number, m: number): number => (((row * 37 + m * 11) % 64) + 0.5) / 64;
export const lateOf = (seed: number): number => hash11(seed * 2.3) * LATE;

/** What a battery does about a beat: whether its shot before this one, this one and the next are fired. */
export interface Rounds { before: boolean; now: boolean; next: boolean }
export const packRounds = (q: Rounds | undefined): number => (q ? ((q.before ? 1 : 0) + (q.now ? 2 : 0) + (q.next ? 4 : 0)) / 8 : 0);
/** The second of a gun's round, `since` s after the battery's beat; READY while its men stand by. */
export function roundAt(since: number, q: Rounds | undefined, seed: number): number {
  if (!q) return READY;
  const tau = since - lateOf(seed), will = tau < 0 ? q.now : q.next, t = tau < 0 ? ROUND + tau : tau;
  return Math.min(tau < 0 || !q.now ? Math.max(READY, t) : t, will ? ROUND : READY);
}
/** 1 — they are at the gun with their tools up, 0 — they stand by it at ease. They take the tools up a few seconds before the first round. */
export function readyAt(since: number, q: Rounds | undefined, seed: number): number {
  if (!q) return 0;
  const tau = since - lateOf(seed), was = tau < 0 ? q.before : q.now, will = tau < 0 ? q.now : q.next;
  return was === will ? +was : (was ? 1 : 0) + ((will ? 1 : 0) - (was ? 1 : 0)) * ease(((tau < 0 ? ROUND + tau : tau) - READY + 0.5) / 3);
}
/** Standing by, nobody keeps his post to the inch: how far he is from it, m, and which way he has turned (the man's own seed). */
export function easeOf(seed: number): { x: number; z: number; turn: number } {
  const a = hash11(seed * 71.9) - 0.5, b = hash11(seed * 47.1) - 0.5, c = hash11(seed * 29.7) - 0.5;
  return { x: a * 0.34, z: b * 0.7, turn: c * 2.4 };
}
/** the men about the gun go with its trail when it is laid; the two who go to the limber, which stays, the less the nearer they are to it: 1…0 by the post and the place behind the axle */
export const withTrail = (m: number, z: number): number => (m === 5 || m === 7 ? 1 - ease((z - 0.8) / 5.4) : 1);

const f = (v: number): string => { const s = String(+v.toFixed(4)); return s.includes('.') ? s : `${s}.0`; };
const flat = KEYS.flat(), first = KEYS.map((_, i) => KEYS.slice(0, i).reduce((n, k) => n + k.length, 0));

/** The same for the shader. `gPost` — the post of the man in hand (−1: he serves no gun now), `gServe` — the second of his gun's round, `gReady` — readyAt(), `gMan` — his place in
 *  the gun's frame and the way he faces, `gWent`, `gGoes` — the metres he has gone in this round and how fast he goes (0 — he stands), `gLift` — how much higher his gun stands */
export const GUNNERS_GLSL = /* glsl */ `
const vec4 GUNNER[${flat.length}] = vec4[${flat.length}](${flat.map((k) => `vec4(${k.map(f).join(',')})`).join(',')});
const int GUNNER_AT[${POSTS + 1}] = int[${POSTS + 1}](${[...first, flat.length].join(',')});
float gPost = -1.0, gServe = ${f(READY)}, gReady = 0.0, gWent = 0.0, gGoes = 0.0, gLift = 0.0;
vec3 gMan = vec3(0.0);
float gunSeed(float row, float m) { return (mod(row * 37.0 + m * 11.0, 64.0) + 0.5) / 64.0; }
void roundOf(float since, float bits, float seed) {
  float q = floor(bits * 8.0 + 0.5), before = mod(q, 2.0), now = mod(floor(q * 0.5), 2.0), next = floor(q * 0.25), tau = since - hash11(seed * 2.3) * ${f(LATE)};
  bool early = tau < 0.0; float t = early ? ${f(ROUND)} + tau : tau, was = early ? before : now, will = early ? now : next;
  gServe = min(early || now < 0.5 ? max(${f(READY)}, t) : t, will > 0.5 ? ${f(ROUND)} : ${f(READY)});
  /* they take the tools up a few seconds before the first round, and are at ease a few seconds after the last */
  gReady = mix(was, will, smoothstep(${f(READY - 0.5)}, ${f(READY + 2.5)}, t));
}
vec3 easeOf(float seed) { return vec3((hash11(seed * 71.9) - 0.5) * 0.34, (hash11(seed * 47.1) - 0.5) * 0.7, (hash11(seed * 29.7) - 0.5) * 2.4); }
/* x, z in the gun's frame, the way he faces; how far he has gone in this round, how fast he goes */
vec3 gunnerGoes(int m, float t, out float went, out float goes) {
  went = goes = 0.0;
  int i0 = GUNNER_AT[m], i1 = GUNNER_AT[m + 1];
  vec4 a = GUNNER[i1 - 1], b = GUNNER[i0];
  if (t < b.x || t >= a.x) return b.yzw;
  for (int i = i0 + 1; i < i1; i++) {
    a = GUNNER[i - 1]; b = GUNNER[i];
    vec2 d = b.yz - a.yz; float L = length(d), u = clamp((t - a.x) / (b.x - a.x), 0.0, 1.0), e = u * u * (3.0 - 2.0 * u);
    /* backwards he steps, unless the way is long */
    float back = L > ${f(TURNS)} || dot(d, vec2(sin(a.w), -cos(a.w))) > -0.3 * L ? 1.0 : -1.0;
    went += back * L * e;
    if (t < b.x) {
      float face = mix(a.w, b.w, e);
      if (L > ${f(TURNS)}) { float way = atan(d.x, -d.y); face = u < 0.5 ? a.w + wrapA(way - a.w) * smoothstep(0.0, 0.3333, u) : b.w + wrapA(way - b.w) * smoothstep(0.0, 0.3333, 1.0 - u); }
      goes = L > 0.12 ? 6.0 * u * (1.0 - u) * L / (b.x - a.x) : 0.0;
      return vec3(a.yz + d * e, face);
    }
  }
  return b.yzw;
}
vec3 gunner(int m, float t) { float went, goes; return gunnerGoes(m, t, went, goes); }
`;

/** What the eight do with their bodies, their hands and their tools (crowd.ts FOOT_VS). Everything is told in the gun's own frame, so that the sponge goes into the
 *  bore and the match comes to the vent: byMan() brings a point of it to the man, inBody() (crowd.ts) to the joints of his arm. */
export const SERVE_GLSL = (B: { rammer: number; linstock: number; pouch: number; charge: number }): string => /* glsl */ `
/* a window of the round: 1 from b to c, up from a, down to d */
float during(float t, float a, float b, float c, float d) { return smoothstep(a, b, t) * (1.0 - smoothstep(c, d, t)); }
vec2 fwdOf(float f) { return vec2(sin(f), -cos(f)); }
vec2 rightOf(float f) { return vec2(cos(f), sin(f)); }
/* how far the gun still stands back from its place */
float runBack(float t) { return ${f(RECOIL)} * smoothstep(0.0, 0.3, t) * (1.0 - smoothstep(${f(U0)}, ${f(U1)}, t)); }
/* he bends (rad), and his hips go down (m) */
vec2 serveBody(int m, float t) {
  float wheel = during(t, 4.4, 5.0, 10.9, 11.6);
  if (m == 0) { float w = during(t, 21.8, 22.6, 32.2, 33.0); return vec2(w * (0.15 + 0.12 * sin(t * 2.4)), 0.03 * w); }
  if (m == 1) return vec2(0.36 * wheel + 0.2 * during(t, 26.4, 27.2, 27.9, 28.6), 0.05 * wheel);
  if (m == 2) return vec2(0.34 * wheel + 0.1 * (smoothstep(37.8, 39.2, t) + 1.0 - smoothstep(0.1, 0.8, t)), 0.04 * wheel);
  if (m == 3) return vec2(0.38 * wheel + 0.3 * during(t, 33.5, 34.1, 35.5, 36.0), 0.05 * wheel);
  if (m == 4) { float w = during(t, 4.0, 4.9, 19.9, 20.8); return vec2(w * (0.98 + 0.06 * sin(t * 1.9)) + 0.3 * during(t, 21.2, 21.8, 31.2, 31.8), 0.13 * w); }
  if (m == 6) { float w = during(t, 4.2, 5.0, 19.3, 20.2); return vec2(w * (0.86 + 0.07 * sin(t * 1.3)), 0.11 * w); }
  if (m == 7) return vec2(0.5 * during(t, 27.8, 28.6, 30.0, 30.8), 0.0);
  return vec2(0.0);
}
/* the sponge: its middle, and how it lies in the gun's upright plane — 0 with the wool to the rear, as it goes into the bore, PI with the wool to the front, as he rams with
   its other end and as he carries it back; half a turn over his head between them; upright on the ground while the battery stands by */
vec4 spongeAt(float t, vec3 M, float ready) {
  float a = t < 13.0 ? PI : t < 14.8 ? PI * (1.0 - smoothstep(13.0, 14.8, t)) : PI * smoothstep(26.8, 28.2, t);
  vec3 held = vec3(M.x - 0.31, 0.95, M.y);
  float far_ = during(t, 20.6, 21.9, 33.0, 34.2), line = during(t, 21.2, 22.4, 32.3, 33.4), over = during(t, 26.3, 27.0, 28.1, 28.9);
  /* into the bore with the wool and out; then the charge home, and one stroke more */
  float deep = 1.75 * during(t, 22.7, 24.0, 25.3, 26.4) + 1.75 * during(t, 28.9, 29.9, 31.2, 32.2) - 0.45 * during(t, 30.0, 30.4, 30.5, 30.8);
  vec3 c = mix(held, vec3(0.0, ${f(1.08)}, -2.68 + deep), vec3(line, line, far_));
  c = mix(c, vec3(held.x, 1.08, M.y), over);
  c.y += 0.74 * sin(a);
  vec2 by = M.xy + rightOf(M.z) * 0.29 + fwdOf(M.z) * 0.12;
  return vec4(mix(vec3(by.x, 1.53, by.y), c, ready), mix(PI * 0.5, a, ready));
}
vec3 chestOf(vec3 M) { return vec3(M.xy + fwdOf(M.z) * 0.28, 1.13).xzy; }
/* the charge: where it is, and which way it lies (from the front, as a man faces); w < 0 — it is in the gun, or not taken out yet. Who has it: holderOf() */
int holderOf(float t) { return t < 21.7 || t >= 31.9 ? 5 : t < 28.2 ? 1 : t >= 29.4 ? 7 : -1; }
vec3 chargeAt(float t, out vec2 lies) {
  vec3 five = gunner(5, t), to;
  if (t < 28.8) {
    vec3 one = gunner(1, t); float e = smoothstep(21.2, 22.2, t), k = smoothstep(26.4, 27.2, t);
    lies = normalize(mix(mix(rightOf(five.z), -rightOf(one.z), e), vec2(0.0, -1.0), smoothstep(22.6, 26.0, t)) + 1e-4);
    to = mix(chestOf(five), chestOf(one), e); to = mix(to, vec3(0.0, 1.08, -1.19), k); to.z += 0.6 * smoothstep(27.4, 28.1, t);
    return to;
  }
  vec3 seven = gunner(7, t); float e = smoothstep(31.4, 32.3, t);
  lies = normalize(mix(-rightOf(seven.z), rightOf(five.z), e) + 1e-4);
  to = mix(vec3(0.28, 1.12, 7.26), chestOf(seven), smoothstep(29.4, 30.6, t));
  return mix(to, chestOf(five), e);
}
/* the portfire: the hand, and the way it points */
vec3 matchAt(float t, vec3 M, out vec3 points) {
  float e = t > 20.0 ? smoothstep(37.7, 39.3, t) : 1.0 - smoothstep(0.12, 0.8, t);
  vec2 h = M.xy + fwdOf(M.z) * 0.25 + rightOf(M.z) * 0.21; vec3 hand = mix(vec3(h.x, 1.04, h.y), vec3(0.93, 1.2, 0.98), e);
  vec2 q = fwdOf(M.z) * 0.32;
  points = normalize(mix(hand + vec3(q.x, 0.95, q.y), vec3(0.0, 1.3, 0.56), e) - hand);
  return hand;
}
/* what his right hand and his left reach for, and whether they do (0…1) */
void serveHands(int m, float t, vec3 M, float ready, out vec3 R, out vec3 L, out vec2 on) {
  float wheel = during(t, 4.4, 5.0, 10.9, 11.5), k = runBack(t); vec2 fw = fwdOf(M.z), rt = rightOf(M.z);
  R = L = vec3(M.x, 1.0, M.y); on = vec2(0.0);
  if (m == 0) {
    vec4 q = spongeAt(t, M, ready); vec3 dir = vec3(0.0, sin(q.w), cos(q.w));
    float mid = dot(vec3(M.x - 0.31, 1.13, M.y) - q.xyz, dir), apart = 0.24 * cos(q.w) + 0.2 * dir.y;
    R = q.xyz + dir * clamp(mid - apart, -1.45, 1.3); L = q.xyz + dir * clamp(mid + apart, -1.45, 1.3); on = vec2(1.0, ready);
  } else if (m == 1) {
    if (wheel > 0.0) { R = vec3(-0.76, 1.43, k - 0.08); L = vec3(-0.82, 1.35, k + 0.3); on = vec2(wheel); }
    else { vec2 a; vec3 c = chargeAt(t, a); R = c + vec3(rt.x, -0.35, rt.y) * 0.12; L = c - vec3(rt.x, 0.35, rt.y) * 0.12; on = vec2(during(t, 21.0, 21.6, 28.1, 28.7)); }
  } else if (m == 2) {
    vec3 d; R = matchAt(t, M, d); L = vec3(0.79, 1.24, k + 0.52); on = vec2(1.0, wheel);
  } else if (m == 3) {
    float prick = during(t, 33.8, 34.1, 34.8, 35.1), sign_ = during(t, 37.7, 38.2, 39.0, 39.6);
    if (wheel > 0.0) { R = vec3(-0.76, 1.42, k + 0.2); L = vec3(-0.8, 1.2, k + 0.55); on = vec2(wheel); }
    else if (sign_ > 0.0) { R = vec3(M.x + rt.x * 0.2 + fw.x * 0.12, 1.92, M.y + rt.y * 0.2 + fw.y * 0.12); on.x = sign_; }
    else { R = vec3(0.0, 1.29 + 0.05 * sin(t * 11.0), 0.575); L = vec3(0.0, 1.26, 0.575); on = vec2(prick, during(t, 34.8, 35.1, 35.6, 35.9)); }
  } else if (m == 4) {
    if (t < 20.9) { R = vec3(-0.13, 0.42, 1.7 + k); L = vec3(-0.2, 0.5, 1.42 + k); on = vec2(during(t, 4.2, 4.9, 20.0, 20.8)); }
    else { L = vec3(0.0, 1.245, 0.575); R = vec3(-0.06, 0.88, 0.64); on = vec2(during(t, 21.3, 21.8, 31.1, 31.6)); }
  } else if (m == 5 || m == 7) {
    vec2 a; vec3 c = chargeAt(t, a); R = c + vec3(rt.x, -0.35, rt.y) * 0.12; L = c - vec3(rt.x, 0.35, rt.y) * 0.12;
    if (m == 5) on = vec2(t > 25.0 ? smoothstep(31.2, 31.8, t) : 1.0 - smoothstep(22.1, 22.7, t));
    else { on = vec2(during(t, 28.0, 28.8, 32.2, 32.8)); if (t < 29.4) { R = vec3(0.16, 1.26, 7.2); L = vec3(0.42, 1.26, 7.2); } }
  } else if (m == 6) {
    if (t < 20.2) { R = vec3(0.07, 0.6, 2.42 + k); L = vec3(-0.07, 0.56, 2.34 + k); on = vec2(during(t, 4.3, 5.0, 19.4, 20.2)); }
    else { R = vec3(M.x + rt.x * 0.26 + fw.x * 0.2, 1.95, M.y + rt.y * 0.26 + fw.y * 0.2); on.x = during(t, 20.3, 20.9, 21.6, 22.3); }
  }
}
/* a point of the gun's frame as the man in hand has it: from where he stands, to his right, up, behind him */
vec3 byMan(vec3 g) { return ry(vec3(g.x - gMan.x, g.y + gLift, g.z - gMan.y), -gMan.z); }
/* a tool modelled along its y, laid along a line */
void along(inout vec3 p, inout vec3 n, vec3 u) {
  vec3 x = normalize(cross(u, abs(u.z) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0))), z = cross(x, u);
  p = x * p.x + u * p.y + z * p.z; n = x * n.x + u * n.y + z * n.z;
}
/* a vertex of a tool, into the gun's frame; false — it is not this man's, or not in his hands now */
bool toolAt(int m, float t, vec3 M, float ready, int b, inout vec3 p, inout vec3 n) {
  if (b == ${B.rammer} && m == 0) { vec4 q = spongeAt(t, M, ready); p.y -= 1.53; along(p, n, vec3(0.0, sin(q.w), cos(q.w))); p += q.xyz; return true; }
  if (b == ${B.linstock} && m == 2) { vec3 d, h = matchAt(t, M, d); along(p, n, d); p += h; return true; }
  if (b == ${B.charge} && m == holderOf(t)) { vec2 a; vec3 c = chargeAt(t, a); along(p, n, vec3(a.x, 0.0, a.y)); p += c; return true; }
  return false;
}
`;

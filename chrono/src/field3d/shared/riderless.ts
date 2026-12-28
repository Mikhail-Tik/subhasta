/* field3d/shared/riderless.ts — horses without their riders (BOARD L-96).

   L. Roth von Schreckenstein, who rode at Borodino in the 4th cavalry corps, says what became of the horses whose riders were shot: they kept their place in
   the ranks and went through the movements with the rest for a good while, and even the badly wounded followed their regiments (Die Kavallerie in der Schlacht
   an der Moskwa, Münster, 1855, p. 101, note 71; data/research/v98/roth_1855.json). So a part of the fallen riders of a squadron fall alone, and their horses
   stay where they stood, the saddle empty. Every such horse belongs to a man of the losses; which of them, and how many (LONE), is ours.

   The numbers of the ranks empty from the last one as a squadron loses men; it never loses more than CUT of them (losses.ts). The empty saddles are therefore
   among the first numbers, which are always filled: the k-th of them is number (start + k · step) mod n. A squadron's saddles are strewn over its whole front,
   no two squadrons alike, and a saddle once empty stays empty. The shader finds the same by the inverse of the step. */

/** the share of the fallen riders whose horse is not hit */
export const LONE = 0.36;
/** a unit is never cut down by more than this share of its men (losses.ts cumulate()) */
export const CUT = 0.6;

const hash = (n: number): number => { const s = Math.sin(n) * 43758.5453123; return s - Math.floor(s); };
/** whether the j-th to fall of a squadron falls alone, his horse unhurt */
export const alone = (row: number, j: number): boolean => hash(row * 2.63 + j * 1.379 + 5.1) < LONE;

export interface Saddles { n: number; start: number; step: number; back: number }
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** The order in which the saddles of a squadron of `men` empty. */
export function saddles(row: number, men: number): Saddles {
  const n = Math.floor(men * (1 - CUT) + 1e-6);
  if (n < 2) return { n, start: 0, step: 1, back: 1 };
  const start = Math.floor(hash(row * 9.17 + 1.3) * n);
  let step = Math.max(1, Math.round(n * (0.55 + 0.14 * hash(row * 4.41 + 2.9))));
  while (gcd(step, n) !== 1) step++;
  step %= n;
  let back = 1; while ((back * step) % n !== 1) back++;
  return { n, start, step, back };
}
/** the number in the ranks of the k-th empty saddle */
export const saddleOf = (q: Saddles, k: number): number => (q.start + k * q.step) % q.n;
/** whether the horse of a number has lost its rider, `count` saddles being empty */
export const riderless = (q: Saddles, m: number, count: number): boolean => count > 0 && m >= 0 && m < q.n && ((m + q.n - q.start) * q.back) % q.n < count;
/** the order in two numbers of a unit's row: the count, and the rest in one */
export const packSaddles = (q: Saddles): number => q.start * 4096 + q.back;

/** The same for the shader: `q` — the count of the empty saddles and the packed order, `men` — the squadron's men at the start of the day. */
export const RIDERLESS_GLSL = /* glsl */ `
bool riderless(vec2 q, float m, float men) {
  float n = floor(men * ${(1 - CUT).toFixed(1)} + 0.001);
  if (q.x < 0.5 || n < 2.0 || m < -0.5 || m > n - 0.5) return false;
  float start = floor(q.y / 4096.0), back = q.y - start * 4096.0, v = (floor(m + 0.5) + n - start) * back;
  return v - n * floor((v + 0.5) / n) < q.x - 0.5;
}
`;

/** Where a man who falls comes from, seen from where he will lie, m: in one number, to a decimetre and to a sixty-fourth of a turn. */
export const packFrom = (dx: number, dz: number): number => Math.min(99, Math.round(Math.hypot(dx, dz) * 10)) + 100 * (Math.round((Math.atan2(dz, dx) / (2 * Math.PI) + 1) * 64) % 64);

/** the bone of what of the rider is fixed to the horse (his legs, his boots, the scabbard): in the saddle it moves with the horse's body, on the ground with him */
export const ASTRIDE = 40;
/** the bones the shader needs, by geometry.ts's names (given by crowd.ts: geometry.ts knows nothing of this file) */
export interface Bones { body: number; neck: number; hhead: number; tail: number; legFL: number; legHRlow: number; hoofFL: number; hoofHR: number; torso: number; head: number; upperArmL: number; foreArmL: number; upperArmR: number; foreArmR: number; musket: number; belts: number; steel: number }
interface Leg { x: number; z: number; top: number; knee: number; fetlock: number }

const f = (x: number): string => { const s = String(Math.round(x * 1e5) / 1e5); return /[.e]/.test(s) ? s : `${s}.0`; };
/** What of the figure is the rider: not the horse, its saddle and its bridle. */
export const RIDER_GLSL = (B: Bones): string => /* glsl */ `
bool ofRider(int b) { return b == ${ASTRIDE} || b == ${B.torso} || b == ${B.head} || (b >= ${B.upperArmL} && b <= ${B.musket}); }
/* the reins without a hand: their end lies on the pommel */
bool reinEnd(int b, float part) { return b == ${B.foreArmL} && part > ${f(B.belts - 0.5)} && part < ${f(B.belts + 0.5)}; }
const vec3 POMMEL = vec3(0.07, 0.07, -0.2);
`;

/** A horse that is hit, and its rider. `kind` 1: both; 2: the rider alone. `lies`: 1 — he on his face, 0 — on his back.
 *  The horse breaks out of the ranks and goes over on its side, its legs bent each in its own way, the neck stretched out, the head and the tail on the ground; the rider is thrown clear of its
 *  back and lies beside it, his legs no longer astride. A man alone falls from his own saddle to where he lies. How they lie is ours. */
export const DOWNED_GLSL = (B: Bones, H: { fore: Leg; hind: Leg }): string => /* glsl */ `
${RIDER_GLSL(B)}
const float FALLS = 1.25;
void bend(inout vec3 p, inout vec3 n, vec3 o, float a) { p = rx(p - o, a) + o; n = rx(n, a); }
void swing(inout vec3 p, inout vec3 n, vec3 o, float a) { p = rz(p - o, a) + o; n = rz(n, a); }
/* false: this part is not there. air: how far from where he lies towards where he comes from, 1…0 */
bool downed(inout vec3 p, inout vec3 n, int b, float part, vec3 rest, float seed, float age, float kind, float lies, out float air) {
  air = 0.0;
  bool rein = reinEnd(b, part), man = ofRider(b) && !rein;
  if (kind > 1.5 && !man) return false;
  float side = hash11(seed * 5.9) < 0.5 ? -1.0 : 1.0, h1 = hash11(seed * 3.3), h2 = hash11(seed * 7.9), h3 = hash11(seed * 12.7), h4 = hash11(seed * 17.3);
  if (!man) {
    if (rein) p += POMMEL;
    float t = clamp(age / FALLS, 0.0, 1.0), fall = t * t * (1.6 - 0.6 * t), slack = smoothstep(0.15, 1.0, t);
    float down = 0.0;
    if (b >= ${B.legFL} && b <= ${B.legHRlow} || b >= ${B.hoofFL} && b <= ${B.hoofHR}) {
      int leg = b >= ${B.hoofFL} ? b - ${B.hoofFL} : (b - ${B.legFL}) / 2;
      bool low = b >= ${B.hoofFL} || ((b - ${B.legFL}) - leg * 2) == 1, fore = leg < 2, under = (leg == 0 || leg == 2) == (side > 0.0);
      float h = hash11(seed * 29.3 + float(leg) * 1.7), g = hash11(seed * 43.1 + float(leg) * 2.3);
      float up = fore ? mix(-0.25, 0.75, h) : mix(-0.35, 0.45, h), lo = fore ? -mix(0.1, 1.35, g) : mix(0.05, 0.75, g);
      vec3 K = fore ? vec3(0.0, ${f(H.fore.knee)}, ${f(H.fore.z)}) : vec3(0.0, ${f(H.hind.knee)}, ${f(H.hind.z + 0.09)}), T = fore ? vec3(0.0, ${f(H.fore.top)}, ${f(H.fore.z)}) : vec3(0.0, ${f(H.hind.top)}, ${f(H.hind.z)});
      if (b >= ${B.hoofFL}) bend(p, n, vec3(0.0, ${f(H.fore.fetlock)}, T.z), (fore ? -0.7 : -0.4) * slack);
      if (low) bend(p, n, K, lo * slack);
      bend(p, n, T, up * slack);
      down = (under ? 0.09 : 0.3) * (1.0 - smoothstep(0.35, 1.15, rest.y));
    } else if (b == ${B.neck} || b == ${B.hhead}) {
      if (b == ${B.hhead}) bend(p, n, vec3(0.0, 1.8, -1.0), (0.35 - 0.5 * h2) * slack);
      bend(p, n, vec3(0.0, 1.36, -0.58), -(0.1 + 0.4 * h1) * slack);
      down = 0.2 * (1.0 - smoothstep(-1.05, -0.55, rest.z));
    } else if (b == ${B.tail}) {
      bend(p, n, vec3(0.0, 1.36, 0.86), (h3 - 0.7) * 0.9 * slack);
      down = 0.25 * (1.0 - smoothstep(0.95, 1.36, rest.y));
    }
    float a = side * 1.5707963 * fall;
    p = rz(p, a); n = rz(n, a);
    p.y += 0.285 * fall - down * fall; p.x += side * 0.55 * fall;
    air = (1.0 - t) * (1.0 - t);
    return true;
  }
  /* the rider */
  float t = clamp(age / 0.8, 0.0, 1.0), slack = smoothstep(0.0, 0.9, t), fall = t * t, dir = lies > 0.5 ? -1.0 : 1.0;
  air = 1.0 - t * (1.6 - 0.6 * t);
  bool blade = b == ${B.musket}, sheath = b == ${ASTRIDE} && part > ${f(B.steel - 0.5)} && part < ${f(B.steel + 0.5)};
  if (blade) {
    /* what he held lies by him */
    float a = (h3 - 0.5) * 1.1;
    p = vec3(p.x, 0.0, dir * (p.y - 0.2)); p = ry(p, a); n = vec3(n.x, abs(n.z) + 0.4, n.y); n = normalize(n);
    p += vec3(0.52 + 0.3 * h4, 0.025 + 1.4 * (1.0 - fall), 0.0);
  } else {
    if (sheath) p.z = 0.06 + (p.z - 0.08) * 0.25;
    else if (b == ${ASTRIDE}) {
      float s = rest.x < 0.0 ? -1.0 : 1.0, h = hash11(seed * 53.9 + s), g = hash11(seed * 61.3 + s);
      /* the thigh from the saddle: along the body, or drawn up with the foot on the ground */
      float draw = lies > 0.5 ? 0.0 : h < 0.45 ? 0.08 : 0.9 * h, knee = 1.0 - smoothstep(1.46, 1.56, rest.y), sole = 1.0 - smoothstep(1.1, 1.17, rest.y);
      float tu = -(1.04 - draw) * slack, ts = -(0.9 * draw - 0.16) * slack;
      vec3 q = p, m = n;
      bend(q, m, vec3(0.0, 1.11, -0.19), (lies > 0.5 ? -1.25 : -0.45) * slack * sole);
      vec3 shin = q, shinN = m; bend(shin, shinN, vec3(0.0, 1.51, -0.27), ts - tu);
      p = mix(p, shin, knee); n = normalize(mix(n, shinN, knee));
      bend(p, n, vec3(0.0, 1.7, 0.07), tu);
      swing(p, n, vec3(s * 0.115, 1.7, 0.0), -s * (0.32 - 0.3 * g) * slack);
    } else if (b == ${B.head}) { vec3 o = vec3(0.0, 0.0, 0.05); float a = (h2 - 0.5) * 1.9 * slack; p = ry(p - o, a) + o; n = ry(n, a); }
    else if (b != ${B.torso}) {
      float s = b == ${B.upperArmL} || b == ${B.foreArmL} ? -1.0 : 1.0, h = hash11(seed * 71.7 + s), g = hash11(seed * 83.1 + s);
      if (b == ${B.foreArmL} || b == ${B.foreArmR}) swing(p, n, vec3(s * 0.22, 1.88, 0.05), s * mix(-1.5, 1.2, g) * slack);
      swing(p, n, vec3(s * 0.2, 2.15, 0.05), s * mix(0.12, 2.3, h * h) * slack);
    }
    vec3 o = vec3(0.0, 1.72, 0.05);
    float a = dir * 1.5707963 * smoothstep(0.0, 0.85, t);
    p = rx(p - o, a); n = rx(n, a);
    p.y += mix(1.72, 0.135, fall);
  }
  if (kind < 1.5) {
    /* thrown clear of the back of his horse */
    float a = (h1 - 0.5) * 1.3 + (h4 < 0.3 ? PI : 0.0);
    p = ry(p, a); n = ry(n, a);
    p.xz += vec2(-side * (2.0 + 0.7 * h2), (h3 - 0.5) * 1.8) * (1.0 - air);
    t = clamp(age / FALLS, 0.0, 1.0); air = (1.0 - t) * (1.0 - t);
  }
  return true;
}
`;

/** The soft dark under those who lie, on the ground they lie on: one quad for the man on foot, one for the horse and one for its rider (position.z 0 and 1). `q` — a corner,
 *  −1…1; `p` — where it comes, m, before his facing is taken; the places are downed()'s. False when there is nobody there. */
export const LAIN_GLSL = /* glsl */ `
bool lain(vec3 q, vec4 who, float age, out vec2 p) {
  float seed = who.z, lies = mod(who.y, 2.0), dir = lies > 0.5 ? -1.0 : 1.0, on = smoothstep(0.35, 1.0, age);
  bool second = q.z > 0.5;
  p = vec2(0.0);
  if (who.w < 0.5) { p = vec2(q.x * 0.6, dir * 0.86 + q.y * 1.15) * on; return !second; }
  float side = hash11(seed * 5.9) < 0.5 ? -1.0 : 1.0, h1 = hash11(seed * 3.3), h2 = hash11(seed * 7.9), h3 = hash11(seed * 12.7), h4 = hash11(seed * 17.3);
  if (!second) { p = vec2(-side * 0.3 + q.x * 1.15, -0.15 + q.y * 1.65) * on; return who.w < 1.5; }
  p = vec2(q.x * 0.62, dir * 0.05 + q.y * 1.15) * on;
  if (who.w < 1.5) p = r2(p, (h1 - 0.5) * 1.3 + (h4 < 0.3 ? PI : 0.0)) + vec2(-side * (2.0 + 0.7 * h2), (h3 - 0.5) * 1.8);
  return true;
}
`;

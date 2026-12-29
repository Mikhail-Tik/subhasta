/* field3d/shared/filefire.ts — BOARD L-111: the fire of two ranks, «feu de deux rangs»: every file on its own.

   Règlement concernant l'exercice et les manœuvres de l'infanterie, du 1er août 1791 (Bayerische Staatsbibliothek, bsb10784724), p. 57–59, § 174–183, and p. 89–90,
   § 50–55. The two front ranks fire, the first of them standing; the third fires no shot, it loads and hands its musket to the second. The right-hand file of each
   platoon begins, the next levels when the one that has fired primes, «et ainsi de suite jusqu'à la gauche»; but only for the first round, «chaque homme devant
   ensuite charger et tirer sans se régler sur les autres». The man of the second rank gives his empty musket back with his right hand, takes the loaded one, fires, loads
   it, fires again and hands it back in his turn. A roll of the drum ends it: nobody fires any more, whoever has fired loads and shoulders arms.

   How many seconds each part takes, how much sooner one man is ready than another, which battalions fired so and which by volleys, and that the Russian ones did it the
   same way are ours, a reconstruction (army.ts ARMY_NOTES). A function of the second, of the man's place and of his number, like everything on the field. */
import { hash11 } from '../drill';
import { type Held, HOLD, VOLLEY_AT, volleyAt } from './hold';

/** `step` — from a file's first shot to the next file's, s; a man of the first rank fires every `front` s, up to `more` later in each round; a pair of the second and the third
 *  fires twice in every `pair` s; `wait` — how long he may stand loaded before he levels; `rest` — after the drum, all have shouldered arms and may go to rest */
export const FILES = { step: 1.9, front: 23, frontMore: 8, pair: 28.5, pairMore: 7, wait: 2, rest: 24 } as const;
/** the second rank and the third, s of their round: the shot is gone and the musket comes down, it is held out, the two change hands; the other one is up, he levels as at a volley `again` s
 *  before; the third has the empty one at his hip */
const HANDS = { down: 1.9, out: 2.9, change: 3.4, up: 4.5, again: 4.6, offer: 1.7, hip: 4.4 } as const;

export interface Fire { hd: Held; /** the second of the drill (hold.ts VOLLEY_AT) his shot and his ramrod are at */ t: number }
const smooth = (t: number): number => { const q = Math.min(1, Math.max(0, t)); return q * q * (3 - 2 * q); };
const between = (from: number, to: number, k: number): Held => ({ from, to, k: smooth(k) });

/** How long the man (`own` — his number, `file` — his file's) has been in the round he is in, `since` s after the fire began; −1: loaded, he waits for the next, or the drum has gone (`span`). */
function into(since: number, span: number, place: number, file: number, own: number, every: number, more: number): number {
  const P = every + more * own, c = since - place * FILES.step - 0.5 * file, n = Math.floor(c / P), u = c - n * P - (n > 0 ? FILES.wait * hash11(own * 17.3 + n * 3.7) : 0);
  return c < 0 || u < 0 || since - u > span ? -1 : u;
}
/** What a man does with his musket `since` s after his battalion began to fire by files, the drum having beaten at `span`. `place` — files from the right of his platoon; `rank` 0, 1, 2;
 *  `file` — a number of his file's own, 0…1. */
export function fileAt(since: number, span: number, place: number, rank: number, seed: number, file: number, time: number): Fire {
  const as = (tau: number): Fire => ({ hd: volleyAt(tau, time, seed), t: tau });
  if (since < 0) return as(since);
  if (since > span + FILES.rest) return as(since - span + 14);
  if (rank < 1) { const u = into(since, span, place, file, hash11(seed * 19.7), FILES.front, FILES.frontMore); return as(u < 0 ? 30 : u); }
  const u = into(since, span, place, file, file, FILES.pair, FILES.pairMore), H = HANDS;
  if (u < 0) return as(30);
  if (rank < 2) {
    if (u < H.down) return as(u);
    if (u < H.change) return { hd: between(HOLD.aim, HOLD.back, (u - H.down) / (H.out - H.down)), t: 30 };
    if (u < H.up) return { hd: between(HOLD.back, HOLD.aim, (u - H.change) / (H.up - H.change)), t: 30 };
    return as(Math.max(VOLLEY_AT.up, u - H.again));
  }
  if (u < H.change) return { hd: between(HOLD.shoulder, HOLD.forth, (u - H.offer) / (H.out - H.offer)), t: 30 };
  if (u < H.hip) return { hd: between(HOLD.forth, HOLD.prime, (u - H.change) / (H.hip - H.change)), t: VOLLEY_AT.down };
  return as(VOLLEY_AT.shot + (VOLLEY_AT.down - VOLLEY_AT.shot) / (VOLLEY_AT.slow + VOLLEY_AT.spread * hash11(seed * 27.1)) + u - H.hip);
}
/** a shot is gone `FLASH` s after the man levels */
export const FLASH = 1.2;
/** The shots of a file, s after the fire began: of the first rank's man, and of the pair behind him. */
export function shotsOf(rank: number, span: number, place: number, seed: number, file: number): number[] {
  const out: number[] = [];
  for (let was = 0, t = 0.05; t < span + 8; t += 0.05) { const now = fileAt(t, span, place, rank, seed, file, 0).t; if (rank < 2 && was < FLASH && now >= FLASH && now < FLASH + 0.2) out.push(t); was = now; }
  return out;
}

const f = (x: number): string => { const s = String(+x.toFixed(4)); return s.includes('.') ? s : `${s}.0`; }, F = FILES, H = HANDS, V = VOLLEY_AT;
/** The same in the shader: x — from, y — to, z — how far, w — the second of the drill. After HOLD_GLSL. */
export const FILES_GLSL = /* glsl */ `
float filesInto(float since, float span, float place, float file, float own, float every, float more) {
  float P = every + more * own, c = since - place * ${f(F.step)} - 0.5 * file, n = floor(c / P), u = c - n * P - (n > 0.5 ? ${f(F.wait)} * hash11(own * 17.3 + n * 3.7) : 0.0);
  return c < 0.0 || u < 0.0 || since - u > span ? -1.0 : u;
}
vec4 fileAt(float since, float span, float place, float rank, float seed, float file) {
  float t = 30.0; vec3 hands = vec3(0.0, 0.0, -1.0);
  if (since < 0.0) t = since;
  else if (since > span + ${f(F.rest)}) t = since - span + 14.0;
  else {
    bool front = rank < 0.5;
    float u = filesInto(since, span, place, file, front ? hash11(seed * 19.7) : file, front ? ${f(F.front)} : ${f(F.pair)}, front ? ${f(F.frontMore)} : ${f(F.pairMore)});
    if (u >= 0.0) {
      if (front) t = u;
      else if (rank < 1.5) {
        if (u < ${f(H.down)}) t = u;
        else if (u < ${f(H.change)}) hands = vec3(${f(HOLD.aim)}, ${f(HOLD.back)}, (u - ${f(H.down)}) / ${f(H.out - H.down)});
        else if (u < ${f(H.up)}) hands = vec3(${f(HOLD.back)}, ${f(HOLD.aim)}, (u - ${f(H.change)}) / ${f(H.up - H.change)});
        else t = max(${f(V.up)}, u - ${f(H.again)});
      }
      else if (u < ${f(H.change)}) hands = vec3(${f(HOLD.shoulder)}, ${f(HOLD.forth)}, max(0.0, (u - ${f(H.offer)}) / ${f(H.out - H.offer)}));
      else if (u < ${f(H.hip)}) { hands = vec3(${f(HOLD.forth)}, ${f(HOLD.prime)}, (u - ${f(H.change)}) / ${f(H.hip - H.change)}); t = ${f(V.down)}; }
      else t = ${f(V.shot)} + ${f(V.down - V.shot)} / (${f(V.slow)} + ${f(V.spread)} * hash11(seed * 27.1)) + u - ${f(H.hip)};
    }
  }
  return vec4(hands.z < 0.0 ? volleyAt(t, seed) : hdBetween(hands.x, hands.y, hands.z), t);
}
`;

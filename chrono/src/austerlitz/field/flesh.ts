/* austerlitz/field/flesh.ts — BOARD AU-3: the living men about him and his own arms. Bodies and movements come whole out of flesh.bin (tools/austerlitz/flesh.mjs: lane H's living body, CMU recordings);
   here is who goes where at a second. In the book: "Ура!" закричал князь Андрей, едва удерживая в руках тяжелое знамя, и побежал вперед с несомненной уверенностью, что весь батальон побежит за ним. И действительно, он
   пробежал один только несколько шагов. Тронулся один, другой солдат, и весь батальон с криком «ура!» побежал вперед и обогнал его (vol. 1, part 3, ch. XVI). */
import { COURSE, gone } from './run';

interface Gait { from: number; n: number; long: number; pace: number; loop: number }
export interface Flesh { bones: number; rows: number; count: number; gaits: Record<string, Gait>; own: { from: number; fps: number; n: number }; sets: Record<string, [number, number]>; pos: Int16Array; nor: Int8Array; bone: Uint8Array; weight: Uint8Array; kind: Uint8Array; uv: Uint16Array; index: Uint32Array<ArrayBuffer>; /** for every picture and bone a turn and a shift, three rows of four */ told: Float32Array<ArrayBuffer> }
export function read(b: ArrayBuffer): Flesh {
  const n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))) as Record<string, [number, number]> & Omit<Flesh, 'pos'>, o = 4 + n, at = (k: string): [number, number] => { const [p, c] = (h as unknown as Record<string, [number, number]>)[k]!; return [o + p, c]; };
  const q = new Int16Array(b, ...at('rowsAt')), N = q.length / 7, told = new Float32Array(N * 12);
  for (let i = 0; i < N; i++) { const k = 7 * i, l = Math.hypot(q[k]!, q[k + 1]!, q[k + 2]!, q[k + 3]!) || 1, x = q[k]! / l, y = q[k + 1]! / l, z = q[k + 2]! / l, w = q[k + 3]! / l, t = 12 * i; told.set([1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), q[k + 4]! / 8000, 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), q[k + 5]! / 8000, 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y), q[k + 6]! / 8000], t); }
  const small = h.count < 65536, i = at('index');
  return { bones: h.bones, rows: h.rows, count: h.count, gaits: h.gaits, own: h.own, sets: h.sets, pos: new Int16Array(b, ...at('pos')), nor: new Int8Array(b, ...at('nor')), bone: new Uint8Array(b, ...at('bone')), weight: new Uint8Array(b, ...at('weight')), kind: new Uint8Array(b, ...at('kind')), uv: new Uint16Array(b, ...at('uv')), index: Uint32Array.from(small ? new Uint16Array(b, ...i) : new Uint32Array(b, ...i)), told };
}
/** which two pictures stand beside a second of his own movement */
export const mine = (f: Flesh, t: number): [number, number, number] => { const q = Math.min(Math.max(t, 0) * f.own.fps, f.own.n - 1.001), i = Math.floor(q); return [f.own.from + i, f.own.from + i + 1, q - i]; };

/* The battalion. Its front was some hundred and fifty metres long; he runs before its middle, and what he sees of it are the wings: first one man far to the side, then another, then all, each at his
   own pace, some already ahead of him. The piece of movement, how far to his right they run, how far before him they are when they set off (reckoned from the second when each comes into his sight) and when, how fast they go beside their recording, how
   tall they are, which way each drifts. NEAREST: nobody is drawn close by until the near bodies are good enough to be looked at from there. */
export const NEAREST = 16;
type Goes = readonly [gait: string, right: number, before: number, set: number, quick: number, tall: number, drift: number];
const WAYS = ['a', 'e', 'g', 'b', 'c', 'a', 'f', 'e', 'd', 'c', 'g', 'b'] as const;
const WINGS: readonly Goes[] = Array.from({ length: 110 }, (_, i): Goes => {
  const h = (k: number): number => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }, side = i % 2 ? -1 : 1, far = 17.5 + 46 * Math.pow(h(1), 1.25) + 2 * h(8);
  /* they go in clumps and with gaps, those beside him a little later than the bold ones farther off */
  const clump = Math.floor(h(2) * 5), first = i < 3 ? 1.5 + 0.55 * i : 2.4 + 4.2 * Math.pow(h(3), 1.4) + 0.25 * clump, comes = i < 3 ? 3.2 + 0.7 * i : 3.6 + 8.6 * Math.pow(h(5), 0.9); return [WAYS[Math.floor(h(4) * WAYS.length)]!, side * far, gone(comes) + 1.04 * far + 1.2 * h(6) - gone(first) - 4.1 * Math.max(0, comes - first - 0.45), first, 1.0, 0.94 + 0.11 * h(7), side * (0.02 - 0.09 * h(9))];
});
/* the pace of a man in haste: his recording, a little quickened, so that he is faster than one who carries the colour */
const HASTE = (pace: number, i: number): number => (3.75 + 0.75 * ((i * 0.377) % 1)) / pace;
/* The gunners who have left the guns and run back past him; the Frenchmen who come up to them; and those two with the sponge-staff, just behind the first gun (things.ts). */
type Comes = readonly [gait: string, right: number, from: number, quick: number, tall: number, drift: number];
const BACK: readonly Comes[] = [['flee', 17.5, 50, 1.0, 1.0, 0.02], ['fled', -18, 47, 1.15, 1.02, -0.03], ['flee', -24, 55, 1.05, 0.97, -0.01], ['fled', 23, 53, 1.2, 0.98, 0.02]];
const FRENCH: readonly Comes[] = [['fr', 8.4, 68, 0.55, 0.96, 0], ['fr', -1.2, 72, 0.6, 0.99, 0], ['fr', 5.0, 76, 0.62, 0.97, 0], ['fr', -8.5, 70, 0.58, 0.95, 0], ['fr', 13.5, 74, 0.6, 1.0, 0], ['fr', -14, 78, 0.6, 1.0, 0], ['fr', 2.2, 80, 0.6, 0.98, 0]];
export const FIGHT: readonly [ahead: number, right: number, turn: number] = [52.6, 0.4, 1.38];
export const CROWD_FLOATS = 12;
export interface Man { x: number; z: number; ahead: number; right: number; near: number }
/** everybody at a second: for each part of the dress its wearers, [north, east, way, height | picture, next, between, his own number | dress: 0 foot, 1 gunner, 2 French; girth; how his cap sits; red hair] */
export function crowd(f: Flesh, t: number, close = 9): { sets: Record<string, Float32Array<ArrayBuffer>>; men: Man[] } {
  const g = gone(t), C = Math.cos(COURSE), S = Math.sin(COURSE), out: Record<string, number[]> = { man: [], mean: [], cap: [], hat: [], queue: [], pouch: [], musket: [], sponge: [] }, men: Man[] = [];
  const put = (gait: string, ahead: number, right: number, turn: number, tall: number, own: number, dress: number, quick: number, tip = 0, red = 0): void => {
    if (ahead < g - 9 || ahead > g + 90 || Math.hypot(ahead - g, right) < NEAREST) return; const c = f.gaits[gait]!, u = (t * quick) / c.long + own * 7.13, q = c.loop ? (((u % 1) + 1) % 1) * c.n : (1 - Math.abs((((u / 2) % 1) + 1) % 1 * 2 - 1)) * (c.n - 1.001), i = Math.floor(q), near = Math.hypot(ahead - g, right);
    const x = C * ahead - S * right, z = S * ahead + C * right, v = [x, z, COURSE + turn, tall, c.from + i, c.loop ? c.from + ((i + 1) % c.n) : c.from + i + 1, q - i, own, dress, 0.94 + 0.16 * ((own * 37.7) % 1), tip, red]; men.push({ x, z, ahead, right, near });
    out[near < close ? 'man' : 'mean']!.push(...v); if (dress === 2) out.hat!.push(...v); else if (!(gait === 'fled')) out.cap!.push(...v); if (dress === 0) out.queue!.push(...v); if (dress !== 1) { out.pouch!.push(...v); if (gait !== 'pull') out.musket!.push(...v); }
    if (gait === 'keep') out.sponge!.push(...v);
  };
  WINGS.forEach(([k, r, before, set, , tall, drift], i) => { const c = f.gaits[k]!, d = t - set; if (d < 0) return; const quick = HASTE(c.pace, i), v = c.pace * quick, rise = 0.9, way = v * (d < rise ? d * d / (2 * rise) : d - rise / 2); put(k, before + gone(set) + way, r + drift * way + 0.12 * Math.sin(1.3 * t + 2.1 * i), drift, tall, (0.137 + 0.618 * i) % 1, 0, quick, 0.10 * Math.sin(5 * i)); });
  BACK.forEach(([k, r, from, quick, tall, drift], i) => { const c = f.gaits[k]!; put(k, from - c.pace * quick * tall * t, r + drift * c.pace * t, Math.PI - drift, tall, (0.71 + 0.618 * i) % 1, 1, quick, 0.16); });
  FRENCH.forEach(([k, r, from, quick, tall], i) => { const c = f.gaits[k]!; put(k, from - c.pace * quick * tall * t * 0.55, r, Math.PI + 0.1 * Math.sin(i * 3), tall, (0.33 + 0.618 * i) % 1, 2, quick); });
  put('pull', FIGHT[0], FIGHT[1], FIGHT[2], 0.98, 0.0, 2, 0.9); put('keep', FIGHT[0], FIGHT[1], FIGHT[2], 1.0, 0.0, 1, 0.9, 0.34, 1);
  return { sets: Object.fromEntries(Object.entries(out).map(([n, v]) => [n, new Float32Array(v)])), men };
}

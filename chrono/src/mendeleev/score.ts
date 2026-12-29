import { COMES, DOUBT, NIGHT } from './hours';
import { FIRST } from './elements';
import { lay } from './order';

/* score.ts — what is heard, and when: every sound is a recording from the shared kit (docs/audio/foley, rights in data/research/rights/sounds.json).
   The wind of the dream is a man's own breath, slowed. A blow is the lower the greater the weight. */
export type Pack = '' | 'table/' | 'duel/' | 'river/' | 'cabin/' | 'field/' | 'station/';
export interface Hit { t: number; pack: Pack; kind: string; /** which of the takes */ n: number; loud: number; rate?: number; /** what is above it is cut off, hertz */ cut?: number; x?: number; z?: number; /** seconds of it to play */ long?: number; /** seconds it takes to come in */ soft?: number }
export interface Bed { pack: Pack; kind: string; rate?: number; cut?: number; x?: number; z?: number; /** level by time */ level: [number, number][] }
const WAVE = 2 * Math.PI / 1.35;

export function score(): { hits: Hit[]; beds: Bed[] } {
  const hits: Hit[] = [], beds: Bed[] = [], h = (t: number, pack: Pack, kind: string, n: number, loud: number, o: Partial<Hit> = {}): void => { hits.push({ t, pack, kind, n, loud, ...o }); };
  const bed = (pack: Pack, kind: string, level: [number, number][], o: Partial<Bed> = {}): void => { beds.push({ pack, kind, level, ...o }); };
  const place = new Map(lay(FIRST).places.map((p) => [p.sign, p])), at = (g: string): { x: number; z: number } => { const p = place.get(g)!; return { x: (p.column - .5) * 1.4, z: -p.row * 1.1 }; };
  const L = NIGHT.laid;

  /* awake: a clock, snow against the window, a sleeve, a card */
  bed('cabin/', 'watch-2', [[0, .85], [6, .85], [8.4, .22], [9.2, 0]], { cut: 5200, x: 5, z: -7 });
  bed('duel/', 'wind', [[0, .08], [8, .06], [9.5, .05], [12, .085], [DOUBT.halts, .085], [DOUBT.halts + .25, .012], [DOUBT.turns, .012], [DOUBT.turns + .8, .10], [COMES.Na!, .06], [38.5, .07]], { cut: 700, rate: .8 });
  h(.15, 'duel/', 'breath-in', 1, .16, { cut: 5000 }); h(1.0, 'duel/', 'rustle', 1, .20, { long: 1.7, soft: .15, cut: 7000, x: 1 }); h(L - .02, 'table/', 'page', 3, .50, { x: 1, z: -2 }); h(L + .30, 'table/', 'page', 1, .16, { x: 1, z: -2, cut: 6000 });
  h(3.35, 'duel/', 'cloth', 0, .10, { x: 1, cut: 5000 }); h(NIGHT.nudge + .02, 'table/', 'page', 2, .30, { rate: .85, x: 1, z: -2 }); h(NIGHT.nudge + .98, 'table/', 'page', 1, .15, { rate: .8, x: 1, z: -2 });
  h(NIGHT.gives - .5, 'duel/', 'breath-out', 0, .34, { cut: 4200 }); h(NIGHT.gives + .1, 'duel/', 'rustle', 3, .24, { long: 1.3, soft: .1, x: 1.4, cut: 6500 }); h(NIGHT.gives + 1.12, 'duel/', 'cloth', 4, .22, { rate: .8, cut: 2600, x: 1.4 });
  h(7.5, 'duel/', 'rustle', 0, .30, { rate: .8, long: 1.5, soft: .3, cut: 3800 }); h(NIGHT.shut - .05, 'duel/', 'cloth', 3, .55, { rate: .55, cut: 1100 });

  /* asleep: the breath, in and out, turns into the wind */
  for (let k = 1; k * WAVE < 40; k++) { const t = k * WAVE; if (t > 5 && t < 39 && !(t > DOUBT.halts - .6 && t < DOUBT.turns)) { const w = Math.min(1, Math.max(.35, (t - 6) / 6)); h(t - .1, 'duel/', 'breath-out', k % 3, .42 * w, { rate: .46, cut: 1500, soft: .5, x: -1, z: -12 }); } const i = t - 2.2; if (i > 6.5 && i < 38 && !(i > DOUBT.halts - .8 && i < DOUBT.turns)) h(i, 'duel/', 'breath-in', k % 3, .26, { rate: .52, cut: 1300, soft: .5, x: -1, z: -12 }); }
  bed('field/', 'wheat', [[NIGHT.opens - .5, 0], [NIGHT.opens + 1, .20], [NIGHT.stands, .12], [DOUBT.halts, .10], [DOUBT.halts + .2, .01], [DOUBT.turns, .01], [DOUBT.turns + 1, .14], [38.5, .10]], { cut: 3600, rate: .9 });

  /* each comes down with its weight */
  FIRST.forEach((e, i) => {
    const t = COMES[e.sign]!, p = at(e.sign), low = Math.pow(14 / e.weight, .42), glass = e.sign === 'N' || e.sign === 'O' || e.sign === 'Cl' || e.sign === 'P';
    if (glass) { h(t - .01, 'table/', 'glass', (i * 2) % 7, .60, { ...p, rate: .82 }); h(t, 'duel/', 'cloth', i % 7, .30, { ...p, rate: .7, cut: 1200 }); }
    else { const w = Math.sqrt(e.weight / 23); h(t - .004, 'field/', 'ball-hit', i % 4, .95 * w, { ...p, rate: .62 * low, cut: 420 + 900 * low }); h(t, 'duel/', 'cloth', i % 7, .60 * w, { ...p, rate: .62 * low, cut: 1800 }); h(t + .01, 'duel/', 'snow', i % 12, .26 * w, { ...p, rate: .9, cut: 5200 }); }
    /* chalk after it */
    const say = t + (({ Li: 1.75, Na: 1.7, Be: .85, B: .40 } as Record<string, number>)[e.sign] ?? (place.get(e.sign)!.column ? .45 : .70)), strokes = e.sign.length + 3; for (let q = 0; q < strokes; q++) h(say + .75 * (.06 + q / strokes * .9), 'table/', 'scratch', (i + q * 2) % 6, .34, { ...p, z: p.z + .4, rate: .8 + .1 * (q % 3), cut: 7500 });
    if (place.get(e.sign)!.column) h(say + .60, 'table/', 'scratch', i % 6, e.sign === 'Na' ? .55 : .34, { x: 0, z: p.z + .4, rate: e.sign === 'Na' ? .30 : .42, cut: 6000 });
  });
  /* lithium, and long after it sodium: one and the same small phrase, the second lower and livelier. By this the ear knows them */
  for (const [g, r, wild] of [['Li', 1.5, 0], ['Na', 1.26, 1]] as const) {
    const t = COMES[g]!, p = at(g), w = { x: g === 'Li' ? -.15 : .2, z: .1 };
    h(t + .36, 'table/', 'glass-ring', 0, .17, { ...p, rate: r, long: 1.5, soft: .02 }); h(t + .74, 'duel/', 'cloth', 2, .26, { ...p, rate: .95, cut: 2400 });
    h(t + 1.46, 'river/', 'drip', wild ? 3 : 1, .85, { ...w, rate: wild ? .85 : 1.05 }); if (wild) for (let q = 0; q < 7; q++) h(t + 1.8 + q * .33 + .1 * (q % 2), 'river/', 'drip', q % 6, .22, { ...w, rate: 1.4 });
    bed('table/', 'hiss', wild ? [[t + 1.46, 0], [t + 1.54, .40], [t + 3.2, .34], [t + 4.4, .10], [38.5, .07]] : [[t + 1.46, 0], [t + 1.56, .26], [t + 3, .20], [t + 4.4, .05], [COMES.Na!, .02], [38.5, .02]], { ...w, rate: wild ? 1.12 : 1.3, cut: wild ? 9000 : 7000 });
    bed('table/', 'bubbles', wild ? [[t + 1.5, 0], [t + 1.6, .55], [t + 3.4, .46], [t + 4.6, .14], [38.5, .10]] : [[t + 1.5, 0], [t + 1.6, .30], [t + 3, .24], [t + 4.4, .06], [COMES.Na!, .02], [38.5, .02]], { ...w, rate: wild ? 1.5 : 1.25, cut: 6500 });
  }
  const be = at('Be'), mg = at('Mg');
  h(COMES.Be! + .44, 'river/', 'spark', 2, .8, be); h(COMES.Be! + .45, 'duel/', 'breath-out', 1, .5, { ...be, rate: 2.1, long: .8, cut: 9000 });
  h(COMES.Mg! + .30, 'river/', 'spark', 5, .8, mg); bed('table/', 'hiss', [[COMES.Mg! + .28, 0], [COMES.Mg! + .36, .55], [COMES.Mg! + 1.2, .45], [COMES.Mg! + 1.55, 0]], { ...mg, rate: 1.7 });
  bed('', 'grains', [[COMES.B! - .02, 0], [COMES.B! + .03, .34], [COMES.B! + .35, .12], [COMES.B! + .9, 0]], { ...at('B'), rate: .7, cut: 3800 });
  bed('', 'coals', [[COMES.C! + .2, 0], [COMES.C! + .8, .26], [DOUBT.halts, .16], [38.5, .14]], { ...at('C') });
  h(COMES.N! + .55, 'duel/', 'breath-out', 2, .42, { ...at('N'), rate: 2.6, long: .5, cut: 6000 });
  h(COMES.O! + .58, 'river/', 'spark', 7, .7, at('O')); h(COMES.O! + .58, 'duel/', 'breath-out', 0, .75, { ...at('O'), rate: 1.7, long: .9, cut: 3200 }); bed('river/', 'campfire', [[COMES.O! + .55, 0], [COMES.O! + .75, .34], [COMES.O! + 1.6, .16], [38.5, .09]], { ...at('O'), rate: 1.2 });
  h(COMES.F! + .03, 'table/', 'glass-glass', 1, .30, { ...at('F'), rate: 1.2 }); h(COMES.F! + .18, 'table/', 'glass', 4, .28, { ...at('F'), rate: 1.3 });
  /* the halt: all holds its breath; then the way back */
  h(DOUBT.from, 'duel/', 'breath-in', 0, .30, { rate: .9, cut: 2200, long: .9 }); h(DOUBT.turns + .25, 'duel/', 'breath-out', 2, .70, { rate: .72, cut: 1500, soft: .5, x: -.6, z: -3 });
  h(COMES.Si! + .4, '', 'crack', 1, .30, { ...at('Si'), rate: 1.3 }); h(COMES.P! + .06, 'table/', 'pour-glass', 0, .22, { ...at('P'), long: .5 }); h(COMES.S! + .3, 'river/', 'spark', 3, .5, at('S')); h(COMES.S! + .32, 'duel/', 'breath-out', 1, .30, { ...at('S'), rate: 2, long: .6, cut: 4000 });
  bed('table/', 'hiss', [[COMES.Cl! + .1, 0], [COMES.Cl! + .7, .16], [38.5, .05]], { ...at('Cl'), rate: .55, cut: 2600 });
  /* a quiet room is brought nearer, as the ear does */
  for (const x of hits) if (x.t < 6) x.loud *= 2.5; else if (x.t < 8.3) x.loud *= 1.8;
  return { hits: hits.sort((a, b) => a.t - b.t), beds };
}

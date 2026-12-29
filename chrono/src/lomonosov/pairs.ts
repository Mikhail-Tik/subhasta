/* The free table's own knowledge: five substances, ten pairs, an indicator. Every answer is a line of the checked table
   (briefs/stol-himika.md, section 2, with its sources); where there is no line there is no picture either: `unknown`. Nothing is guessed
   from a pair that looks alike. Amounts are in moles and grams; they are rounded only on the screen. */
export const AR = { H: 1, N: 14, O: 16, S: 32, Cl: 35.5, K: 39, Fe: 56, Cu: 64 } as const;
type El = keyof typeof AR;
export type Stuff = 'vitriol' | 'potash' | 'ammonia' | 'acid' | 'iron';
export type What = Stuff | 'water' | 'hydroxide' | 'basic' | 'complex' | 'potassium' | 'ammonium' | 'green' | 'copper' | 'chloride' | 'hydrogen' | 'salt' | 'sal';
/** each thing by its atoms; the charge of the screen's formula is its own writing */
export const OF: Record<What, { atoms: Partial<Record<El, number>>; says: string; name: string }> = {
  vitriol: { atoms: { Cu: 1, S: 1, O: 4 }, says: 'CuSO₄', name: 'сульфат меди(II)' },
  potash: { atoms: { K: 1, O: 1, H: 1 }, says: 'KOH', name: 'гидроксид калия' },
  ammonia: { atoms: { N: 1, H: 3 }, says: 'NH₃', name: 'аммиак' },
  acid: { atoms: { H: 1, Cl: 1 }, says: 'HCl', name: 'соляная кислота' },
  iron: { atoms: { Fe: 1 }, says: 'Fe', name: 'железо' },
  water: { atoms: { H: 2, O: 1 }, says: 'H₂O', name: 'вода' },
  hydroxide: { atoms: { Cu: 1, O: 2, H: 2 }, says: 'Cu(OH)₂', name: 'гидроксид меди(II)' },
  basic: { atoms: { Cu: 2, O: 6, H: 2, S: 1 }, says: '(CuOH)₂SO₄', name: 'основный сульфат меди' },
  complex: { atoms: { Cu: 1, N: 4, H: 12, S: 1, O: 4 }, says: '[Cu(NH₃)₄]SO₄', name: 'сульфат тетраамминмеди(II)' },
  potassium: { atoms: { K: 2, S: 1, O: 4 }, says: 'K₂SO₄', name: 'сульфат калия' },
  ammonium: { atoms: { N: 2, H: 8, S: 1, O: 4 }, says: '(NH₄)₂SO₄', name: 'сульфат аммония' },
  green: { atoms: { Fe: 1, S: 1, O: 4 }, says: 'FeSO₄', name: 'сульфат железа(II)' },
  copper: { atoms: { Cu: 1 }, says: 'Cu', name: 'медь' },
  chloride: { atoms: { Fe: 1, Cl: 2 }, says: 'FeCl₂', name: 'хлорид железа(II)' },
  hydrogen: { atoms: { H: 2 }, says: 'H₂', name: 'водород' },
  salt: { atoms: { K: 1, Cl: 1 }, says: 'KCl', name: 'хлорид калия' },
  sal: { atoms: { N: 1, H: 4, Cl: 1 }, says: 'NH₄Cl', name: 'хлорид аммония' },
};
export const molar = (w: What): number => Object.entries(OF[w].atoms).reduce((s, [e, n]) => s + AR[e as El] * n!, 0);
/** what stands on the table: the share of the substance in its solution (ours, weak ones), its name now and then */
export const STOCK: Record<Stuff, { share: number; now: string; then: string }> = {
  vitriol: { share: .16, now: 'раствор сульфата меди(II)', then: 'медный купорос' },
  potash: { share: .084, now: 'раствор гидроксида калия', then: 'постоянная щёлочь' },
  ammonia: { share: .034, now: 'раствор аммиака', then: 'животная щёлочь' },
  acid: { share: .073, now: 'соляная кислота, разбавленная', then: 'соляной спирт' },
  iron: { share: 1, now: 'железо', then: 'железо' },
};
/** the nail put in, grams; what the glass holds */
export const NAIL = 5.6, FULL = 160;

export type Sign = '↓' | '↑' | '';
export interface Equation { left: readonly (readonly [What, number])[]; right: readonly (readonly [What, number, Sign?])[]; ion: string }
export type Answer = 'seen' | 'hidden' | 'silent' | 'unknown';
export interface Pair { answer: Answer; equation?: Equation; /** what the eye is told to look for, in plain words */ sees?: string; why: string; /** the line of the table */ no: number }
const key = (a: Stuff, b: Stuff): string => [a, b].sort().join('+');
export const PAIRS: Record<string, Pair> = {
  [key('vitriol', 'potash')]: { no: 1, answer: 'seen', sees: 'голубой осадок', why: 'Ионы меди соединились с гидроксид-ионами, и вышло вещество, которое в воде не растворяется.',
    equation: { left: [['vitriol', 1], ['potash', 2]], right: [['hydroxide', 1, '↓'], ['potassium', 1]], ion: 'Cu²⁺ + 2OH⁻ = Cu(OH)₂↓' } },
  [key('vitriol', 'ammonia')]: { no: 3, answer: 'seen', sees: 'осадок исчез, раствор ярко-синий', why: 'Сначала выпал осадок. Аммиака стало много, и медь ушла обратно в раствор вместе с ним.',
    equation: { left: [['vitriol', 1], ['ammonia', 4]], right: [['complex', 1]], ion: 'Cu²⁺ + 4NH₃ = [Cu(NH₃)₄]²⁺' } },
  [key('vitriol', 'iron')]: { no: 4, answer: 'seen', sees: 'красноватый налёт на железе', why: 'Железо активнее меди: оно уходит в раствор, а медь садится на гвоздь.',
    equation: { left: [['iron', 1], ['vitriol', 1]], right: [['green', 1], ['copper', 1]], ion: 'Fe + Cu²⁺ = Fe²⁺ + Cu' } },
  [key('iron', 'acid')]: { no: 17, answer: 'seen', sees: 'пузырьки газа на железе', why: 'Железо стоит в ряду активности до водорода и вытесняет его из кислоты.',
    equation: { left: [['iron', 1], ['acid', 2]], right: [['chloride', 1], ['hydrogen', 1, '↑']], ion: 'Fe + 2H⁺ = Fe²⁺ + H₂↑' } },
  [key('potash', 'acid')]: { no: 18, answer: 'hidden', why: 'Щёлочь и кислота дали соль и воду. И то и другое бесцветно, поэтому глаз не видит ничего.',
    equation: { left: [['potash', 1], ['acid', 1]], right: [['salt', 1], ['water', 1]], ion: 'H⁺ + OH⁻ = H₂O' } },
  [key('ammonia', 'acid')]: { no: 20, answer: 'hidden', why: 'Аммиак и кислота дали соль, и она растворилась. Над склянками от неё бывает белый дымок.',
    equation: { left: [['ammonia', 1], ['acid', 1]], right: [['sal', 1]], ion: 'NH₃ + H⁺ = NH₄⁺' } },
  [key('vitriol', 'acid')]: { no: 0, answer: 'silent', why: 'Не получается ни осадка, ни газа, ни воды: все ионы остались в растворе.' },
  [key('potash', 'ammonia')]: { no: 0, answer: 'silent', why: 'Обе склянки щелочные, меняться им нечем.' },
  [key('potash', 'iron')]: { no: 0, answer: 'silent', why: 'С разбавленной щёлочью железо не реагирует.' },
/* ammonia and iron: one source only, and that not straight to the point (data/research/chemistry/reactions.json 6-9): «не посчитали» */
};
export const pair = (a: Stuff, b: Stuff): Pair => PAIRS[key(a, b)] ?? { no: -1, answer: 'unknown', why: '' };
/** The trials one may be sent to by the menu of Chemistry (board SCI-2): the sheet's own name (data/research/chemistry/sheets.json), the
 *  two that make it, in the order they are taken, and what is said on the threshold. Any other two may still be mixed. */
export const SHEETS: Readonly<Record<string, { no: number; of: readonly [Stuff, Stuff]; says: string }>> = {
  'blue-precipitate': { no: 1, of: ['vitriol', 'potash'], says: 'Начните с купороса и щёлочи.' },
  'copper-nail': { no: 4, of: ['vitriol', 'iron'], says: 'Начните с купороса и железного гвоздя.' },
  neutral: { no: 18, of: ['potash', 'acid'], says: 'Начните со щёлочи и кислоты.' },
};
/** the exact words of the four answers */
export const SAYS = {
  silent: 'Изменений нет. Здесь эти вещества не реагируют.',
  hidden: 'На вид ничего. Но что-то произошло. Чем проверить?',
  unknown: 'Этого мы ещё не посчитали. Придумывать не будем.',
  danger: 'Этот опыт не для рук. Покажем, чему он учит.',
} as const;

/** do the atoms agree on both sides with these numbers before the formulas */
export function atoms(side: readonly (readonly [What, number, Sign?])[], by: readonly number[]): Partial<Record<El, number>> {
  const o: Partial<Record<El, number>> = {};
  side.forEach(([w], i) => { for (const [e, n] of Object.entries(OF[w].atoms)) o[e as El] = (o[e as El] ?? 0) + n! * by[i]!; });
  return o;
}
export function balanced(q: Equation, left: readonly number[], right: readonly number[]): boolean {
  const a = atoms(q.left, left), b = atoms(q.right, right);
  return Object.keys({ ...a, ...b }).every((e) => a[e as El] === b[e as El]);
}

/** what is in the glass now, each thing in moles; the water is what was made, or taken from the solution, over what was poured */
export type Lot = Partial<Record<What, number>>;
const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export class Glass {
  /** what was put in, grams of each bottle, in the order it went in */
  readonly in: Partial<Record<Stuff, number>> = {};
  readonly order: Stuff[] = [];
  /** drops of the indicator; the share of a slow doing that is done */
  drops = 0; done = 0;
  /** grams of gas gone */
  get gone(): number { return this.lot().hydrogen ? this.lot().hydrogen! * molar('hydrogen') : 0; }
  get put(): number { return this.order.reduce((s, k) => s + this.in[k]!, 0); }
  /** what the scales say: nothing is lost but the gas */
  get mass(): number { return this.put - this.gone; }
  /** the volume of liquid, as grams */
  get wet(): number { return this.order.reduce((s, k) => s + (k === 'iron' ? 0 : this.in[k]!), 0); }
  /** 'yes', or why not: the glass is full, or a third thing would come to two */
  takes(k: Stuff): 'yes' | 'full' | 'unknown' {
    if (k === 'iron' ? this.in.iron : this.wet >= FULL) return 'full';
    return this.order.includes(k) || this.order.length < 2 ? 'yes' : 'unknown';
  }
  add(k: Stuff, grams: number): void {
    if (this.takes(k) !== 'yes') return;
    const more = k === 'iron' ? NAIL : Math.min(grams, FULL - this.wet), was = this.much;
    if (!this.order.includes(k)) { this.order.push(k); this.in[k] = 0; }
    this.in[k]! += more;
    /* the slow doings go on from where they were: what is done is counted in moles */
    const now = this.much; if (was > 0 && now > 0) this.done = clamp(this.done * was / now);
  }
  mol(k: Stuff): number { return (this.in[k] ?? 0) * STOCK[k].share / molar(k); }
  get pair(): Pair | null { return this.order.length < 2 ? null : pair(this.order[0]!, this.order[1]!); }
  /** how many times the equation can go: what ends first decides */
  get much(): number { const q = this.pair?.equation; return q ? Math.min(...q.left.map(([w, n]) => this.mol(w as Stuff) / n)) : 0; }
  /** what ends first, if one of the two does */
  get ends(): Stuff | null {
    const q = this.pair?.equation; if (!q) return null;
    const [a, b] = q.left.map(([w, n]) => [w as Stuff, this.mol(w as Stuff) / n] as const);
    return Math.abs(a![1] - b![1]) < 1e-6 ? null : a![1] < b![1] ? a![0] : b![0];
  }
  /** metals work slowly, solutions at once */
  get slow(): boolean { return this.order.includes('iron') && !!this.pair?.equation; }
  step(dt: number): void { if (this.slow) this.done += (1 - this.done) * (1 - Math.exp(-dt / 14)); }
  lot(): Lot {
    const o: Lot = {}; for (const k of this.order) o[k] = this.mol(k);
    const q = this.pair?.equation; if (!q) return o;
    if (this.order.includes('ammonia') && this.order.includes('vitriol')) {
      /* one ammonia for a copper throws all of it down, four take it all back: between them the sediment goes evenly */
      const cu = o.vitriol!, n = o.ammonia!, r = cu > 0 ? n / cu : 0;
      if (r <= 1) return { vitriol: cu - n, basic: n / 2, ammonium: n / 2, water: -n };
      const down = cu * Math.max(0, (4 - r) / 3), up = cu - down;
      return { basic: down / 2, ammonium: down / 2, water: -down, complex: up, ammonia: Math.max(0, n - down - 4 * up) };
    }
    const m = this.much * (this.slow ? this.done : 1);
    for (const [w, n] of q.left) o[w] = Math.max(0, o[w]! - n * m);
    for (const [w, n] of q.right) o[w] = (o[w] ?? 0) + n * m;
    return o;
  }
  /** what the eye sees */
  look(): Look {
    const o = this.lot(), v = Math.max(1, this.wet), free = (w: What): number => (o[w] ?? 0) / v * 1000;
    const nail = this.order.includes('iron'), blue = free('vitriol') / 1.0, deep = free('complex') / 1.0, green = (free('green') + free('chloride')) / 1.0;
    const down = (o.hydroxide ?? 0) * molar('hydroxide') + (o.basic ?? 0) * molar('basic');
    const alkali = (o.potash ?? 0) + (o.ammonia ?? 0) > 1e-5, copper = this.order.includes('vitriol');
    return { blue, deep, green, down, nail, coat: nail && copper ? clamp(this.done * 1.6) : 0, gas: nail && this.order.includes('acid') ? clamp((o.acid ?? 0) / .04) * clamp((o.iron ?? 0) / .01) : 0,
      smoke: this.order.includes('ammonia') && this.order.includes('acid'), crimson: this.drops > 0 && alkali && !copper ? 1 : 0 };
  }
  /** the indicator in a glass with copper is not in the table */
  get tint(): 'yes' | 'unknown' { return this.order.includes('vitriol') ? 'unknown' : 'yes'; }
  empty(): void { for (const k of this.order) delete this.in[k]; this.order.length = 0; this.drops = this.done = 0; }
}
export interface Look { blue: number; deep: number; green: number; /** grams of sediment */ down: number; nail: boolean; coat: number; gas: number; smoke: boolean; crimson: number }

/** the problem made of the viewer's own glass: what ended first, and how much fell */
export function problem(g: Glass): { ask: string; told: string; mass: number; rows: readonly { w: What; was: number; now: number }[]; ends: Stuff } | null {
  const p = g.pair; if (p?.no !== 1 || !g.ends) return null;
  const one = (x: number): string => String(+x.toFixed(1)).replace('.', ','), mol = (x: number): string => String(+x.toFixed(3)).replace('.', ',');
  const [a, b] = ['vitriol', 'potash'] as const, m = g.much, na = g.mol(a), nb = g.mol(b), of = (k: Stuff): string => String(+(STOCK[k].share * 100).toFixed(1)).replace('.', ','), end = g.ends, o = g.lot();
  return { ends: end, mass: m * molar('hydroxide'), rows: ([a, b, 'hydroxide', 'potassium'] as const).map((w) => ({ w, was: w === a ? na : w === b ? nb : 0, now: o[w] ?? 0 })),
    ask: `К ${one(g.in[a]!)} г раствора сульфата меди(II) с массовой долей ${of(a)} % прилили ${one(g.in[b]!)} г раствора гидроксида калия с массовой долей ${of(b)} %. Найдите массу осадка.`,
    told: `CuSO₄: ${one(g.in[a]!)} · ${STOCK[a].share.toString().replace('.', ',')} : ${molar(a)} = ${mol(na)} моль. KOH: ${one(g.in[b]!)} · ${STOCK[b].share.toString().replace('.', ',')} : ${molar(b)} = ${mol(nb)} моль. По уравнению на ${mol(na)} моль соли нужно ${mol(2 * na)} моль щёлочи. ${end === a ? 'Щёлочь в избытке, считаем по соли' : 'Щёлочи не хватает, считаем по ней'}: ${mol(m)} моль осадка, ${mol(m)} · ${molar('hydroxide')} = ${one(m * molar('hydroxide'))} г.` };
}

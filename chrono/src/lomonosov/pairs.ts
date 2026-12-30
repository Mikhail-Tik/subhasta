/* The free table's own knowledge: eight substances, twenty-eight pairs, an indicator, and lime water in a glass of its own for the gas. Every answer is a line of the checked table
   (briefs/stol-himika.md, section 2; data/research/chemistry/reactions.json, with its sources); where there is no line there is no picture either: `unknown`. Nothing is guessed
   from a pair that looks alike. Amounts are in moles and grams; they are rounded only on the screen. */
export const AR = { H: 1, C: 12, N: 14, O: 16, S: 32, Cl: 35.5, K: 39, Ca: 40, Fe: 56, Cu: 64 } as const;
type El = keyof typeof AR;
export type Stuff = 'vitriol' | 'potash' | 'ammonia' | 'acid' | 'iron' | 'carbonate' | 'chalk' | 'lime';
export type What = Stuff | 'water' | 'hydroxide' | 'basic' | 'complex' | 'potassium' | 'ammonium' | 'green' | 'copper' | 'chloride' | 'hydrogen' | 'salt' | 'sal' | 'gas' | 'calcium';
/** each thing by its atoms; the charge of the screen's formula is its own writing */
export const OF: Record<What, { atoms: Partial<Record<El, number>>; says: string; name: string }> = {
  vitriol: { atoms: { Cu: 1, S: 1, O: 4 }, says: 'CuSO₄', name: 'сульфат меди(II)' },
  potash: { atoms: { K: 1, O: 1, H: 1 }, says: 'KOH', name: 'гидроксид калия' },
  ammonia: { atoms: { N: 1, H: 3 }, says: 'NH₃', name: 'аммиак' },
  acid: { atoms: { H: 1, Cl: 1 }, says: 'HCl', name: 'соляная кислота' },
  iron: { atoms: { Fe: 1 }, says: 'Fe', name: 'железо' },
  carbonate: { atoms: { K: 2, C: 1, O: 3 }, says: 'K₂CO₃', name: 'карбонат калия' },
  chalk: { atoms: { Ca: 1, C: 1, O: 3 }, says: 'CaCO₃', name: 'карбонат кальция' },
  lime: { atoms: { Ca: 1, O: 2, H: 2 }, says: 'Ca(OH)₂', name: 'гидроксид кальция' },
  gas: { atoms: { C: 1, O: 2 }, says: 'CO₂', name: 'углекислый газ' },
  calcium: { atoms: { Ca: 1, Cl: 2 }, says: 'CaCl₂', name: 'хлорид кальция' },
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
  carbonate: { share: 1, now: 'карбонат калия', then: 'поташ' },
  chalk: { share: 1, now: 'карбонат кальция', then: 'мел' },
  lime: { share: .0016, now: 'известковая вода', then: 'известковая вода' },
};
/** what is put in dry and at one time, weighed beforehand, grams: a nail, a paper of potash, a lump of chalk; each of the last two is a tenth of a mole */
export const DRY = { iron: 5.6, carbonate: 13.8, chalk: 10 } as const;
export type Dry = keyof typeof DRY;
export const dry = (k: Stuff): k is Dry => k in DRY;
/** seconds in which most of it is done: iron slowly, chalk from its face inwards, potash in a rush; the seconds are ours */
const PACE: Record<Dry, number> = { iron: 14, chalk: 8, carbonate: 4 };
/** the nail put in, grams; what the glass holds */
export const NAIL = DRY.iron, FULL = 160;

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
  [key('carbonate', 'acid')]: { no: 13, answer: 'seen', sees: 'бурно идёт газ', why: 'Кислота вытеснила из поташа угольную кислоту, а она сразу распалась на воду и углекислый газ.',
    equation: { left: [['carbonate', 1], ['acid', 2]], right: [['salt', 2], ['gas', 1, '↑'], ['water', 1]], ion: 'CO₃²⁻ + 2H⁺ = CO₂↑ + H₂O' } },
  [key('chalk', 'acid')]: { no: 16, answer: 'seen', sees: 'мел шипит и тает', why: 'Мел в воде не растворяется, а в кислоте тает: его углерод уходит углекислым газом.',
    equation: { left: [['chalk', 1], ['acid', 2]], right: [['calcium', 1], ['gas', 1, '↑'], ['water', 1]], ion: 'CaCO₃ + 2H⁺ = Ca²⁺ + CO₂↑ + H₂O' } },
  [key('carbonate', 'lime')]: { no: 14, answer: 'seen', sees: 'белая муть', why: 'Кальций из известковой воды встретился с карбонатом, и вышел мел. Муть слабая: извести в этой воде очень мало.',
    equation: { left: [['carbonate', 1], ['lime', 1]], right: [['chalk', 1, '↓'], ['potash', 2]], ion: 'Ca²⁺ + CO₃²⁻ = CaCO₃↓' } },
  [key('lime', 'acid')]: { no: 19, answer: 'hidden', why: 'Известковая вода тоже щёлочь. С кислотой она дала соль и воду, и то и другое бесцветно.',
    equation: { left: [['lime', 1], ['acid', 2]], right: [['calcium', 1], ['water', 2]], ion: 'H⁺ + OH⁻ = H₂O' } },
  [key('potash', 'carbonate')]: { no: 0, answer: 'silent', why: 'В обоих калий, меняться им нечем.' },
  [key('ammonia', 'carbonate')]: { no: 0, answer: 'silent', why: 'Что бы ни встретилось, всё растворимо: ни осадка, ни газа.' },
  [key('iron', 'carbonate')]: { no: 0, answer: 'silent', why: 'Калий активнее железа, и железо его не вытеснит.' },
  [key('potash', 'chalk')]: { no: 0, answer: 'silent', why: 'Мел почти нерастворим, и щёлочь его не трогает.' },
  [key('ammonia', 'chalk')]: { no: 0, answer: 'silent', why: 'Мел почти нерастворим, а аммиак основание слабое.' },
  [key('iron', 'chalk')]: { no: 0, answer: 'silent', why: 'Кальций активнее железа, и мел в воде не растворяется.' },
  [key('carbonate', 'chalk')]: { no: 0, answer: 'silent', why: 'Оба карбонаты, меняться им нечем.' },
  [key('chalk', 'lime')]: { no: 0, answer: 'silent', why: 'В обоих кальций, меняться им нечем.' },
  [key('ammonia', 'lime')]: { no: 0, answer: 'silent', why: 'Обе склянки щелочные, меняться им нечем.' },
  [key('iron', 'lime')]: { no: 0, answer: 'silent', why: 'В щелочной воде железо не меняется.' },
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
  'lost-grams': { no: 13, of: ['acid', 'carbonate'], says: 'Начните с кислоты, потом поставьте стакан на весы.' },
  'chalk-gas': { no: 16, of: ['acid', 'chalk'], says: 'Начните с кислоты, потом поставьте стакан на весы.' },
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
  get gone(): number { const o = this.lot(); return (o.hydrogen ?? 0) * molar('hydrogen') + (o.gas ?? 0) * molar('gas'); }
  get put(): number { return this.order.reduce((s, k) => s + this.in[k]!, 0); }
  /** what the scales say: nothing is lost but the gas */
  get mass(): number { return this.put - this.gone; }
  /** the volume of liquid, as grams */
  get wet(): number { return this.order.reduce((s, k) => s + (dry(k) ? 0 : this.in[k]!), 0); }
  /** 'yes', or why not: the glass is full, or a third thing would come to two */
  takes(k: Stuff): 'yes' | 'full' | 'unknown' {
    if (dry(k) ? this.in[k] : this.wet >= FULL) return 'full';
    return this.order.includes(k) || this.order.length < 2 ? 'yes' : 'unknown';
  }
  add(k: Stuff, grams: number): void {
    if (this.takes(k) !== 'yes') return;
    const more = dry(k) ? DRY[k] : Math.min(grams, FULL - this.wet), was = this.much;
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
  /** what is dry is eaten from its face, solutions meet at once; with lime water the potash is dissolved before one sees it */
  get slow(): boolean { return !!this.pace; }
  private get pace(): number { const k = this.order.find(dry); return k && this.pair?.equation && !this.order.includes('lime') ? PACE[k] : 0; }
  step(dt: number): void { const p = this.pace; if (p) { this.done = Math.min(1, 1.05 - (1.05 - this.done) * Math.exp(-dt / p)); /* slower and slower, and yet it comes to an end */ } }
  /** grams of gas that leave in a second, now */
  get breath(): number { const p = this.pace; return p && this.lot().gas !== undefined ? this.much * (1 - this.done) / p * molar('gas') : 0; }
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
    const milk = this.order.includes('chalk') ? 0 : (o.chalk ?? 0) * molar('chalk');
    const down = (o.hydroxide ?? 0) * molar('hydroxide') + (o.basic ?? 0) * molar('basic');
    const alkali = (o.potash ?? 0) + (o.ammonia ?? 0) + (o.lime ?? 0) + (this.wet > 1 ? o.carbonate ?? 0 : 0) > 1e-5, copper = this.order.includes('vitriol');
    return { blue, deep, green, down, nail, coat: nail && copper ? clamp(this.done * 1.6) : 0, gas: nail && this.order.includes('acid') ? clamp((o.acid ?? 0) / .04) * clamp((o.iron ?? 0) / .01) : clamp(this.breath / .55) ** .6,
      milk: clamp(milk / .11), left: this.order.includes('chalk') ? (o.chalk ?? 0) / Math.max(1e-9, this.mol('chalk')) : this.order.includes('carbonate') ? (this.wet > 3 && !this.slow ? 0 : (o.carbonate ?? 0) / Math.max(1e-9, this.mol('carbonate'))) : 0,
      smoke: this.order.includes('ammonia') && this.order.includes('acid'), crimson: this.drops > 0 && alkali && !copper ? 1 : 0 };
  }
  /** the indicator in a glass with copper is not in the table */
  get tint(): 'yes' | 'unknown' { return this.order.includes('vitriol') ? 'unknown' : 'yes'; }
  empty(): void { for (const k of this.order) delete this.in[k]; this.order.length = 0; this.drops = this.done = 0; }
}
export interface Look { blue: number; deep: number; green: number; /** grams of sediment */ down: number; nail: boolean; coat: number; gas: number; /** a white cloud, 0 to 1 */ milk: number; /** how much of the lump or the powder is still there, 0 to 1 */ left: number; smoke: boolean; crimson: number }

/** the problem made of the viewer's own glass: what ended first, and how much fell */
export function problem(g: Glass): { ask: string; told: string; mass: number; rows: readonly { w: What; was: number; now: number }[]; ends: Stuff } | null {
  const p = g.pair; if (p?.no !== 1 || !g.ends) return null;
  const one = (x: number): string => String(+x.toFixed(1)).replace('.', ','), mol = (x: number): string => String(+x.toFixed(3)).replace('.', ',');
  const [a, b] = ['vitriol', 'potash'] as const, m = g.much, na = g.mol(a), nb = g.mol(b), of = (k: Stuff): string => String(+(STOCK[k].share * 100).toFixed(1)).replace('.', ','), end = g.ends, o = g.lot();
  return { ends: end, mass: m * molar('hydroxide'), rows: ([a, b, 'hydroxide', 'potassium'] as const).map((w) => ({ w, was: w === a ? na : w === b ? nb : 0, now: o[w] ?? 0 })),
    ask: `К ${one(g.in[a]!)} г раствора сульфата меди(II) с массовой долей ${of(a)} % прилили ${one(g.in[b]!)} г раствора гидроксида калия с массовой долей ${of(b)} %. Найдите массу осадка.`,
    told: `CuSO₄: ${one(g.in[a]!)} · ${STOCK[a].share.toString().replace('.', ',')} : ${molar(a)} = ${mol(na)} моль. KOH: ${one(g.in[b]!)} · ${STOCK[b].share.toString().replace('.', ',')} : ${molar(b)} = ${mol(nb)} моль. По уравнению на ${mol(na)} моль соли нужно ${mol(2 * na)} моль щёлочи. ${end === a ? 'Щёлочь в избытке, считаем по соли' : 'Щёлочи не хватает, считаем по ней'}: ${mol(m)} моль осадка, ${mol(m)} · ${molar('hydroxide')} = ${one(m * molar('hydroxide'))} г.` };
}

/** Lime water in a glass of its own. The gas is poured over it like water: it is half as heavy again as air (44 against 29) and lies in the
 *  glass where it was made. A little of it makes chalk and the water is white, much more and the chalk goes into solution again
 *  (reactions.json B5, three sources). How much of what is poured the water takes up is our number. */
export class Trap {
  static readonly WATER = 60; static readonly TAKES = .3;
  /** moles of gas taken up */
  took = 0;
  get lime(): number { return Trap.WATER * STOCK.lime.share / molar('lime'); }
  /** 0 clear, 1 as white as it can be */
  get white(): number { const x = this.took / this.lime; return clamp(x <= 1 ? x : 2 - x); }
  /** it was white and is clear again */
  get cleared(): boolean { return this.took / this.lime > 1.9; }
  lead(mol: number): void { this.took += mol * Trap.TAKES; }
  fresh(): void { this.took = 0; }
}
/** moles of the gas that can lie in the glass over the liquid, `room` millilitres of it; some air is always mixed in, that share is ours */
export const lying = (g: Glass, room: number): number => Math.min(g.gone / molar('gas'), Math.max(0, room) / 24000 * .7);
/** the exam's question on the gas of this very glass */
export function gasProblem(g: Glass): { ask: string; told: string } | null {
  const k = g.order.includes('carbonate') ? 'carbonate' : g.order.includes('chalk') ? 'chalk' : null; if (!k || !g.order.includes('acid') || g.ends === 'acid') return null;
  const one = (x: number): string => String(+x.toFixed(1)).replace('.', ','), n = g.much;
  return { ask: `В избыток соляной кислоты опустили ${one(g.in[k]!)} г ${k === 'chalk' ? 'карбоната кальция' : 'карбоната калия'}. Какой объём газа (н. у.) выделился?`,
    told: `${OF[k].says}: ${one(g.in[k]!)} : ${molar(k)} = ${one(n)} моль. По уравнению газа столько же: ${one(n)} · 22,4 = ${String(+(n * 22.4).toFixed(2)).replace('.', ',')} л. Масса газа ${one(n)} · 44 = ${one(n * 44)} г: их и не хватило на весах.` };
}
export const CAUGHT: Equation = { left: [['gas', 1], ['lime', 1]], right: [['chalk', 1, '↓'], ['water', 1]], ion: 'CO₂ + Ca²⁺ + 2OH⁻ = CaCO₃↓ + H₂O' };

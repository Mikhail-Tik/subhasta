/* Массы сосуда: весы сцены ничего не разыгрывают, они читают сумму отсюда. Граммы, моли, литры; школьные атомные массы.
   Деталь будущей лаборатории: другой металл или другой сосуд, и стрелка сама встаёт на новое место. */
/** металл: атомная масса, сколько его атомов берёт молекула O₂, имя и формула того, что получается */
export interface Metal { A: number; perO2: number; sign: string; oxide: string }
export const METALS = {
  copper: { A: 64, perO2: 2, sign: 'Cu', oxide: 'CuO' },
  tin: { A: 119, perO2: 1, sign: 'Sn', oxide: 'SnO₂' },
  lead: { A: 207, perO2: 2, sign: 'Pb', oxide: 'PbO' },
  magnesium: { A: 24, perO2: 2, sign: 'Mg', oxide: 'MgO' },
} as const satisfies Record<string, Metal>;
/** воздух комнаты: 20 °C, 101,3 кПа, сухой */
export const AIR = { litre: 24.055, M: 28.96, o2: .2095, O2: 32 };

export class Vessel {
  /** металл и оксид, г; кислород и прочий воздух внутри, моль; стекло, г; грамм воздуха, который вошёл после вскрытия */
  metal: number; oxide = 0; o2: number; rest: number; entered = 0; shut = false; cracked = false;
  readonly air0: number; readonly kind: Metal; readonly volume: number; readonly glass: number;
  constructor(kind: Metal, metal: number, volume: number, glass = 31) {
    this.kind = kind; this.metal = metal; this.volume = volume; this.glass = glass; const n = volume / AIR.litre; this.air0 = n; this.o2 = n * AIR.o2; this.rest = n - this.o2;
  }
  seal(): void { this.shut = true; }
  /** сколько ещё может сгореть, г металла: что кончится раньше, металл или кислород */
  get left(): number { return Math.min(this.metal, this.o2 * this.kind.perO2 * this.kind.A); }
  /** сжечь столько-то граммов металла: атомы кислорода переходят из воздуха в оксид */
  burn(grams: number): void {
    const g = Math.max(0, Math.min(grams, this.left)), n = g / this.kind.A, o = n / this.kind.perO2; this.metal -= g; this.o2 -= o; this.oxide += g + o * AIR.O2;
    if (!this.shut) this.flow(1);           // открытый сосуд сразу добирает воздух
  }
  /** давление внутри холодного сосуда, в долях комнатного */
  get pressure(): number { return (this.o2 + this.rest) / this.air0; }
  crack(): void { this.cracked = true; this.shut = false; }
  /** доля недостающего воздуха, которая входит через трещину */
  flow(share: number): void { const n = (this.air0 - this.o2 - this.rest) * Math.max(0, Math.min(1, share)); this.o2 += n * AIR.o2; this.rest += n * (1 - AIR.o2); this.entered += n * AIR.M; }
  /** газ весит: у кислорода своя масса, у остального воздуха своя */
  get gas(): number { return this.o2 * AIR.O2 + this.rest * (AIR.M - AIR.o2 * AIR.O2) / (1 - AIR.o2); }
  get total(): number { return this.glass + this.metal + this.oxide + this.gas; }
}
/** медь сцены: 0,20 г стружки в шаре, который вмещает 268 мл */
export const ours = (): Vessel => new Vessel(METALS.copper, .2, .268);

/** Коромысло: угол идёт за разностью масс, не за рассказом. Одно деление шкалы 1,2° и 0,01 г. */
export const STEP = { deg: 1.2, g: .01 };
export class Balance {
  angle = 0; speed = 0;
  readonly tare: number;
  constructor(tare: number) { this.tare = tare; }
  /** куда стрелка придёт; плюс значит: сосуд тяжелее гирь */
  aim(load: number): number { const k = Math.tan(STEP.deg * Math.PI / 180) / STEP.g, lim = 9.5 * Math.PI / 180; return Math.max(-lim, Math.min(lim, Math.atan(k * (load - this.tare)))); }
  step(dt: number, load: number): void { const w = 2 * Math.PI / 2.7; this.speed += (-w * w * (this.angle - this.aim(load)) - 2 * .2 * w * this.speed) * dt; this.angle += this.speed * dt; }
  /** без груза коромысло держит арретир: оно лежит ровно и ждёт */
  rest(dt: number): void { const k = Math.exp(-dt * 7); this.angle *= k; this.speed = 0; }
  get still(): boolean { return Math.abs(this.speed) < .0016; }
}

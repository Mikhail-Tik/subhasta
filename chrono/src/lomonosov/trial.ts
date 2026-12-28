import { AR } from './chemistry';
import { COPPER, type Experiment } from './experiments';
import { LEAD, TIP, Vessel } from './vessel';

/* The experiment itself, apart from the picture: what is where, how hot, how much has burnt, what the scales feel. Nothing here
   knows what the viewer ought to do. Masses in grains, temperatures in degrees C, time in seconds of the viewer's own clock. */

export const WEIGHTS = { g120: 120, g60: 60, g40: 40, g30: 30, g20: 20, g10: 10, g5: 5, g4: 4, g3: 3, g2: 2, g1: 1 } as const;
export type Weight = keyof typeof WEIGHTS;
export type Place = 'pan' | 'coals' | 'slab' | 'hand';
export type Spot = 'box' | 'left' | 'right' | 'hand';

export const AIR = 16, FIRE = 830;
/** by the fire time runs faster than on the wall clock: a second of the viewer is a minute and a half there */
export const HASTE = 90;
export const SPOONFUL = 36;
const DISH = 88;                      // the two dishes are a pair

/** what an honest reading was made of, for whoever wants to take it apart: metal weighed at first, oxygen come to it, what fell, what the heat hid */
export interface Sum { metal: number; came: number; fell: number; hid: number; /** put in after the first weighing */ added: number; /** the share that has burnt */ burnt: number }
export interface Entry { grains: number; burnt: boolean; hot: boolean; vessel?: 'sealed' | 'fired' | 'open'; sum?: Sum;
  /** the dish with copper and sand in it: weighed raw, weighed out of the fire, and the viewer's own answer */
  mix?: 'raw' | 'fired' | 'answer';
  /** with the answer: what Klementyev had put in, and what the viewer did to it since */
  of?: number; touched?: 'added' | 'spilt' }

export class Trial {
  cup = 420; spoon = 0; copper = 0; oxygen = 0; spilt = 0;
  heat = AIR; crust = 0; place: Place = 'pan';
  fired = 0;                          // seconds in the fire, for the glass
  spots: Record<Weight, Spot>;
  tilt = 0; swing = 0;                // the beam: radians, the right-hand pan down is positive
  private still = 0;                  // how long the beam has stood level, so that swinging past does not count
  notes: Entry[] = [];
  vessel: Vessel; lead: 'table' | 'left' | 'hand' = 'table';
  /** the tip lies in the right pan */
  tip = false;
  private came = 0; private fell = 0; private added = 0;
  /** sand lies among the copper: it neither burns nor loses anything */
  sand = 0;
  /** what Klementyev put in, by his own slip; the viewer is not told */
  given: { copper: number; sand: number } | null = null;
  private since = 0;

  /** the oxygen that so much metal takes when it burns through */
  private needs(metal: number): number { const m = this.of.matter; return metal / m.ar * m.takes * AR.O; }
  constructor(readonly of: Experiment = COPPER) {
    this.vessel = new Vessel(of);
    this.spots = Object.fromEntries(Object.keys(WEIGHTS).map((k) => [k, 'box'])) as Record<Weight, Spot>;
    for (const k of of.start) this.spots[k] = 'left';
  }

  /** how much of the copper in the dish has turned, 0 to 1 */
  get burnt(): number { return this.copper > 1e-9 ? Math.min(1, this.oxygen / this.needs(this.copper)) : 0; }
  get load(): number { return this.copper + this.oxygen + this.sand; }
  on(spot: Spot): number { return (Object.keys(WEIGHTS) as Weight[]).reduce((s, k) => s + (this.spots[k] === spot ? WEIGHTS[k] : 0), 0); }
  /** over a hot dish the air streams up and bears it a little: it seems lighter than it is, and never quite rests (the amount is our estimate) */
  lift(t: number): number { return this.place === 'pan' ? Math.max(0, this.heat - 45) / 780 * (1.1 + .5 * Math.sin(t * 2.3) + .3 * Math.sin(t * 5.1 + 1)) : 0; }
  /** right pan less left pan, grains */
  odds(t = 0): number {
    const v = this.vessel;
    return (this.place === 'pan' ? DISH + this.load - this.lift(t) : 0) + (v.place === 'pan' ? LEAD + v.gain - (v.sealed ? 0 : TIP) - v.lift(t) : 0) + (this.tip && v.place === 'pan' ? TIP : 0) + this.on('right')
      - DISH - this.on('left') - (this.lead === 'left' ? LEAD - DISH : 0);
  }

  scoop(): boolean {
    const take = Math.min(SPOONFUL - this.spoon, this.cup);
    if (take < .5) return false;
    this.cup -= take; this.spoon += take;
    return true;
  }
  /** back into the bowl: nothing is lost */
  empty(): void { this.cup += this.spoon; this.spoon = 0; }
  /** the spoon is tipped for `dt` seconds; over the dish the filings go in, elsewhere they are lost on the table */
  pour(dt: number, over: 'dish' | 'cup' | 'table'): number {
    const n = Math.min(this.spoon, dt * (4 + 13 * this.spoon / SPOONFUL));
    this.spoon -= n;
    if (over === 'dish') {
      /* cold filings cool what they fall on */
      this.heat = this.load + DISH > 0 ? (this.heat * (this.load + DISH) + AIR * n) / (this.load + DISH + n) : this.heat;
      this.copper += n; this.added += n;
    } else if (over === 'cup') this.cup += n; else this.spilt += n;
    return n;
  }
  /** a jerk of the hand: some of what is carried goes over the edge */
  jolt(what: 'spoon' | 'dish', n: number): number {
    if (what === 'spoon') { const k = Math.min(this.spoon, n); this.spoon -= k; this.spilt += k; return k; }
    const k = Math.min(1, n / Math.max(this.load, 1e-9)), gone = this.load * k;
    this.copper *= 1 - k; this.oxygen *= 1 - k; this.sand *= 1 - k; this.spilt += gone; this.fell += gone;
    return gone;
  }
  /** the crust is broken and fresh copper meets the air */
  stir(): void { this.crust *= .25; }
  put(place: Place): void { this.place = place; }
  /** what the weights in the left pan say, if the scales stand level: to half a grain, the least weight in the box being one */
  level(): number | null { return this.loaded && this.still > .35 ? this.on('left') - this.on('right') : null; }
  /** something stands on the right pan to be weighed */
  get loaded(): boolean { return this.place === 'pan' || this.vessel.place === 'pan'; }
  /** nothing hinders setting a thing there */
  get free(): boolean { return !this.loaded; }
  /** the tip is broken off over the pan and stays in it: Lavoisier too kept his «as part of the weight» */
  snap(): void { this.vessel.open(); this.tip = true; this.swing += .05; }
  /** another vessel stands sealed on the straw */
  renew(): void { this.vessel = new Vessel(this.of); this.tip = false; }
  /** another dish stands on the stone: a hundred grains in all, `copper` of them copper */
  bring(copper: number, whole = 100): void {
    this.copper = copper; this.sand = whole - copper; this.oxygen = 0; this.crust = 0; this.heat = AIR; this.fired = 0; this.place = 'slab';
    this.given = { copper, sand: whole - copper }; this.since = this.notes.length; this.added = this.fell = this.came = 0;
  }
  ofMix(what: Entry['mix']): Entry | undefined { return this.notes.slice(this.since).reverse().find((n) => n.mix === what && !n.hot); }
  /** both weighings are in the journal and the answer is not */
  get asking(): boolean { return !!this.ofMix('raw') && !!this.ofMix('fired') && !this.ofMix('answer'); }
  /** the answer is given in weights: as many on the left pan as there was copper, nothing against them */
  get answer(): number | null { const n = this.on('left'); return this.asking && this.free && n > 0 && this.lead !== 'left' && this.on('right') === 0 ? n : null; }
  /** written down only when the scales agree */
  note(): Entry | null {
    if (this.answer !== null) { const a: Entry = { grains: this.answer, burnt: false, hot: false, mix: 'answer', of: this.given!.copper, touched: this.added > .4 ? 'added' : this.fell > .4 ? 'spilt' : undefined }; this.notes.push(a); return a; }
    const g = this.level();
    if (g === null) return null;
    const v = this.vessel, last = this.notes[this.notes.length - 1];
    let e: Entry;
    if (v.place === 'pan') e = { grains: g, burnt: v.oxygen > .2, hot: v.heat > 60, vessel: v.sealed ? v.oxygen > .2 ? 'fired' : 'sealed' : 'open' };
    else {
      if (g <= 0) return null;
      e = { grains: g, burnt: this.oxygen > .5, hot: this.heat > 60 };
      const first = this.first();
      if (!this.given && !e.burnt) this.came = this.fell = this.added = 0;
      if (this.given) e.mix = e.burnt ? 'fired' : 'raw';
      else if (first && e.burnt) e.sum = { metal: first.grains, came: this.came, fell: this.fell, hid: this.lift(0), added: this.added, burnt: this.burnt };
    }
    if (last && last.grains === e.grains && last.burnt === e.burnt && last.hot === e.hot && last.vessel === e.vessel && last.mix === e.mix && this.notes.length > this.since) return last;
    this.notes.push(e);
    return e;
  }
  /** the last weighing of the metal before the fire */
  first(): Entry | undefined { return [...this.notes].reverse().find((n) => !n.vessel && !n.mix && !n.burnt); }
  /** the last cool weighing of the burnt metal in the open dish */
  after(): Entry | undefined { return [...this.notes].reverse().find((n) => !n.vessel && !n.mix && n.burnt && !n.hot); }
  of1756(what: Entry['vessel']): Entry | undefined { return [...this.notes].reverse().find((n) => n.vessel === what && !n.hot); }

  step(dt: number, t: number): void {
    const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n;
    for (let i = 0; i < n; i++) this.tick(h, t + i * h);
  }
  private tick(h: number, t: number): void {
    const inFire = this.place === 'coals', goal = inFire ? FIRE : AIR;
    /* off the fire it cools quickly while it glows, slowly after; stone takes the heat sooner than air */
    const pace = inFire ? 1 / 5.5 : (this.heat > 400 ? .34 : .15) * (this.place === 'slab' ? 1.5 : 1);
    this.heat += (goal - this.heat) * (1 - Math.exp(-h * pace));
    if (inFire) this.fired += h;
    const { kindle, pace: rate } = this.of.matter;
    if (this.copper > 0 && this.heat > kindle) {
      const need = this.needs(this.copper), left = Math.max(0, 1 - this.oxygen / need);
      const k = ((this.heat - kindle) / (FIRE - kindle)) ** 2 * rate * (left > 0 ? left ** .45 : 0) / (1 + 2.4 * this.crust);
      const got = Math.min(need - this.oxygen, need * k * h);
      if (got > 0) { this.oxygen += got; this.came += got; this.crust = Math.min(1, this.crust + got / need * 1.9); }
      if (need - this.oxygen < need * 5e-4) this.oxygen = need;
    }
    this.vessel.tick(h);
    /* the beam: heavier to one side it swings down there; a quarter of a grain is seen; the stops are at six degrees and a half */
    const STOP = .113, w = 3.3, still = Math.max(-STOP * 1.6, Math.min(STOP * 1.6, this.odds(t) * .026));
    this.swing += (w * w * (still - this.tilt) - 2 * .27 * w * this.swing) * h;
    this.tilt += this.swing * h;
    this.still = Math.abs(this.tilt) < .0136 && Math.abs(this.swing) < .012 ? this.still + h : 0;
    if (Math.abs(this.tilt) > STOP) { this.tilt = Math.sign(this.tilt) * STOP; this.swing *= -.22; }
  }
}

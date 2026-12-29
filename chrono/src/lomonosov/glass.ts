import { AR } from './chemistry';

/* The glass of 1752, counted. What went into a pot, how hot it was and for how long, and what colour the drop has: the recipes and
   the colours are of the laboratory journal of 1751 (Works, vol. 2, p. 371–438), the numbers of colour and of time are ours. */
type RGB = [number, number, number];
/** what can be put into a pot, grains: the white frit; the copper sediments of nos. 65 and 5 of table I; the mineral purple of table VIII */
export interface Charge { frit: number; fixed: number; volatile: number; purple: number }
export type Stuff = keyof Charge;
export const none = (): Charge => ({ frit: 0, fixed: 0, volatile: 0, purple: 0 });
/** four drachms of frit, as no. 3 of table VIII has it; a pinch of the sediment: how much copper he took is not written */
export const FRIT = 240, PINCH = 3;

/** the sediment as our textbooks have it, a basic carbonate, and what the fire leaves of it: (CuOH)₂CO₃ → 2CuO + H₂O + CO₂ */
export const SEDIMENT = 2 * (AR.Cu + AR.O + 1) + 12 + 3 * AR.O;
export const oxideOf = (grains: number): number => grains * 2 * (AR.Cu + AR.O) / SEDIMENT;

/** what a millimetre of glass takes out of red, green and blue for each part in a hundred of the thing in it (ours, by eye to the words
 *  of the journal: «берилловое», «цвета печени», clear and then red) */
const TAKES: Record<'sea' | 'liver' | 'gold', RGB> = { sea: [.58, .072, .078], liver: [.34, .92, 1.35], gold: [.05, 1.05, .52] };
/** how cloudy it is for each part in a hundred: copper drawn out of its oxide stands in the glass as fine red-brown grains */
const CLOUD = { sea: .02, liver: 1.1, gold: .10 };
/** the volatile alkali takes oxygen from the copper: most of it is one charge short (the edition's note, vol. 2, p. 684) */
export const SHORT = .85;

const smooth = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** a glass as it is now */
export class Glass {
  readonly in: Charge = none();
  heat = 16;
  /** 0 a powder, 1 clear and thin; the gold in it, 0 unseen, 1 grown into grains that redden the glass */
  melt = 0; struck = 0;
  /** it has been solid since it was last melted: gold shows itself only when such glass is heated again */
  set = false;

  get mass(): number { return this.in.frit + oxideOf(this.in.fixed + this.in.volatile) + this.in.purple; }
  /** parts in a hundred of the glass: copper that has all its oxygen, copper that has lost half of it, gold */
  get share(): { sea: number; liver: number; gold: number } {
    const m = Math.max(this.mass, 1e-6), c = this.in;
    return { sea: 100 * oxideOf(c.fixed + c.volatile * (1 - SHORT)) / m, liver: 100 * oxideOf(c.volatile * SHORT) / m + (this.crowded ? .8 : 0), gold: 100 * c.purple / m };
  }
  /** seven grains of the purple to four drachms already gave no ruby but a half-clear glass the colour of liver (VIII, 1) */
  get crowded(): boolean { return 100 * this.in.purple / Math.max(this.mass, 1e-6) > 2.4; }
  /** what is left of white light after `deep` millimetres, as linear red, green and blue */
  tint(deep: number): RGB {
    const s = this.share, g = s.gold * this.struck;
    return [0, 1, 2].map((i) => Math.exp(-deep * (s.sea * TAKES.sea[i]! + s.liver * TAKES.liver[i]! + g * TAKES.gold[i]!))) as RGB;
  }
  /** 0 clear, 1 nothing seen through it: a powder, or grains in the glass */
  get cloud(): number { const s = this.share; return Math.max(1 - smooth(.45, 1, this.melt), 1 - Math.exp(-(s.sea * CLOUD.sea + s.liver * CLOUD.liver + s.gold * this.struck * CLOUD.gold))); }
  put(what: Stuff, grains: number): void { this.in[what] += grains; if (grains > 0) this.melt *= this.mass > 0 ? 1 - grains / this.mass : 1; }

  /** `fire`: the heat of the coals round it; `thin`: how fast it follows, a drop faster than a pot */
  step(dt: number, fire: number, thin = 1): void {
    this.heat += (fire - this.heat) * (1 - Math.exp(-dt * .22 * thin));
    if (this.in.frit > 0) this.melt = Math.min(1, this.melt + dt * .16 * smooth(760, 1080, this.heat));
    if (this.heat < 520 && this.melt > .5) this.set = true;
    if (this.set) {
      this.struck = Math.min(1, this.struck + dt * .20 * smooth(560, 700, this.heat) * (1 - smooth(960, 1040, this.heat)));
      /* melted right through once more, the gold is dissolved again */
      if (this.heat > 1060) { this.struck = Math.max(0, this.struck - dt * .5); if (this.struck === 0) this.set = false; }
    }
  }
  /** it runs from a tilted pot */
  get runs(): boolean { return this.melt > .8 && this.heat > 840; }
}

/** the coals under the bellows: a blow brings them up, left alone they sink back to a dull red */
export class Forge {
  heat = 720; private air = 0;
  /** `blow` 0..1: how much air the hand has just sent in */
  step(dt: number, blow: number): void {
    this.air += (Math.min(1, blow) - this.air) * (1 - Math.exp(-dt * 1.6));
    const to = 720 + 560 * Math.min(1, this.air * 1.25);
    this.heat += (to - this.heat) * (1 - Math.exp(-dt * (to > this.heat ? .42 : .065)));
  }
}

/** alkali poured into the blue solution of copper vitriol, each by how much of it the copper there needs to fall out: 1 is just enough */
export const FULL = 2.8;
export class Beaker {
  lye = 0; spirit = 0; fallen = 0; settled = 0;
  /** the alkali that went in first: it gives the sediment its colour */
  kind: 'fixed' | 'volatile' | null = null;
  /** spirit of sal ammoniac takes the sediment back into a deep blue solution once there is twice what the falling needed (2 of ammonia to
   *  one of copper for the falling, 4 and more for the blue): how fast it goes on from there is ours */
  dissolved = 0;
  get poured(): number { return this.lye + this.spirit; }
  /** a glass takes lye until all has fallen and a little more, the spirit until it is full */
  takes(kind: 'fixed' | 'volatile'): boolean { return kind === 'fixed' ? this.lye < 1.3 && this.poured < FULL : this.poured < FULL; }
  pour(kind: 'fixed' | 'volatile', share: number): void { if (!this.takes(kind)) return; this.kind ??= kind; if (kind === 'fixed') this.lye += share; else this.spirit += share; }
  step(dt: number): void {
    const to = Math.min(1, this.poured);
    this.fallen += (to - this.fallen) * (1 - Math.exp(-dt * .75));
    this.settled += ((this.poured > 0 ? 1 : 0) - this.settled) * (1 - Math.exp(-dt * .085));
    this.dissolved += (smooth(1.9, 2.3, this.spirit) - this.dissolved) * (1 - Math.exp(-dt * .9));
  }
  /** the sediment that is there now, 0..1 of all the copper */
  get mud(): number { return this.fallen * (1 - this.dissolved); }
  get blue(): number { return 1 - this.fallen + this.dissolved * 1.7; }
}

/** what a drop is called, for the line on the screen and the journal */
export type Name = 'sea' | 'liver' | 'clear' | 'ruby' | 'white' | 'dark' | 'raw';
export function name(g: Glass): Name {
  const s = g.share;
  if (g.in.frit < 1 || g.melt < .5) return 'raw';
  if (s.sea + s.liver > 9 || g.crowded) return 'dark';
  if (s.liver > .25) return 'liver';
  if (s.sea > .12) return 'sea';
  if (s.gold > .3) return g.struck > .45 ? 'ruby' : 'clear';
  return 'clear';
}

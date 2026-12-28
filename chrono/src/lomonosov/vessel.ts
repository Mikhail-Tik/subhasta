import { GRAIN } from './chemistry';
import type { Experiment } from './experiments';

/* The sealed vessel of 1756: a thin glass ball with copper and air in it, its neck melted shut. Nothing here is told how it must end:
   the metal takes the oxygen that is inside, the glass holds or bursts, and when the tip is broken off the air flows whichever way the
   pressure sends it. Masses in grains, as in trial.ts. */
export type Stand = 'ring' | 'pan' | 'coals' | 'slab' | 'hand' | 'gone';

/** the ball as modelled (tools/lomonosov/bench.py FR = 50 mm, a wall near a millimetre): litres of air within */
export const LITRES = .49;
const ROOM = 289;                              // kelvin, 16 degrees C
const DRY = 1.2217 / (GRAIN);                  // grains of air in a litre at that warmth, 101.3 kPa
const O2 = .2314;                              // oxygen's share in the air by weight
const MO = 32, MN = 28.15;                     // the rest: nitrogen with argon
const AIR_IN = LITRES * DRY;
const moles = (o: number, n: number): number => o / MO + n / MN;
const FULL = moles(AIR_IN * O2, AIR_IN * (1 - O2));
/** glass, copper and lead: the lead is cast to the weight of the sealed vessel. 80 g, by the wall and the size of the ball */
export const LEAD = 1286;
/** the broken tip, lying in the pan with the rest */
export const TIP = 4;
/** the glass softens and the air in it presses threefold: from here it does not hold (ours; Boyle's first one burst on the coals too) */
export const BURST = 640;

export class Vessel {
  place: Stand = 'ring';
  heat = 16; crust = 0; fired = 0;
  metal: number; oxygen = 0;
  o2 = AIR_IN * O2; n2 = AIR_IN * (1 - O2);
  sealed = true;
  /** air through the neck, grains in a second: inwards is positive. The ear hears it */
  flow = 0;
  constructor(readonly of: Experiment) { this.metal = of.vessel.metal; }

  private needs(): number { const m = this.of.matter; return this.metal / m.ar * m.takes * 16; }
  get burnt(): number { return Math.min(1, this.oxygen / this.needs()); }
  /** the pressure within, the outer air being one */
  get pressure(): number { return moles(this.o2, this.n2) / FULL * (this.heat + 273) / ROOM; }
  /** what it weighs more than on the day it was sealed */
  get gain(): number { return this.oxygen + this.o2 + this.n2 - AIR_IN; }
  /** hot, it bears itself up a little in the air. Lavoisier's retort of 1774 weighed a grain less hot than cold (Œuvres, t. II, p. 115) */
  lift(t: number): number { return this.place === 'pan' ? Math.max(0, this.heat - 45) / 780 * (2.4 + .6 * Math.sin(t * 2.1) + .3 * Math.sin(t * 4.7 + 2)) : 0; }
  open(): void { this.sealed = false; }

  tick(h: number): void {
    this.flow = 0;
    if (this.place === 'gone') return;
    const inFire = this.place === 'coals';
    this.heat += ((inFire ? 760 : 16) - this.heat) * (1 - Math.exp(-h * (inFire ? 1 / 12 : this.heat > 400 ? .30 : this.place === 'slab' ? .20 : .17)));
    if (inFire) this.fired += h;
    const { kindle } = this.of.matter, need = this.needs();
    if (this.heat > kindle && this.o2 > 0) {
      const rich = this.o2 / (this.o2 + this.n2) / O2, left = Math.max(0, 1 - this.oxygen / need);
      const got = Math.min(need - this.oxygen, this.o2, need * h * ((this.heat - kindle) / 500) ** 2 * this.of.vessel.pace * rich ** .6 * left ** .45 / (1 + this.crust));
      this.oxygen += got; this.o2 -= got; this.crust = Math.min(1, this.crust + got / need * 1.9);
      if (this.o2 < AIR_IN * O2 * 2e-3) { this.oxygen += Math.min(this.o2, need - this.oxygen); this.o2 = Math.max(0, this.o2 - (need - this.oxygen)); if (this.oxygen < need) this.o2 = 0; }
    }
    if (this.sealed) {
      if (this.heat > BURST) this.place = 'gone';
      return;
    }
    /* open: the pressure evens out through the narrow neck in a few seconds */
    const have = moles(this.o2, this.n2), want = FULL * ROOM / (this.heat + 273), was = this.o2 + this.n2, d = (want - have) * (1 - Math.exp(-h / 1.7));
    if (d > 0) { const g = d / moles(O2, 1 - O2); this.o2 += g * O2; this.n2 += g * (1 - O2); } else { const k = 1 + d / have; this.o2 *= k; this.n2 *= k; }
    this.flow = (this.o2 + this.n2 - was) / h;
    /* and over the fire fresh air finds its way in, slowly */
    if (this.heat > 90) { const all = this.o2 + this.n2, k = (1 - Math.exp(-h * .10)); this.o2 += (all * O2 - this.o2) * k; this.n2 = all - this.o2; }
  }
}

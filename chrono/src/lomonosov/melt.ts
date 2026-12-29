import { Beaker, Forge, FRIT, Glass, name, none, PINCH, type Charge, type Name, type Stuff } from './glass';

/* The work at the hearth in the winter of 1752: two glasses of blue solution, three pots of white frit, the coals, the bellows, the
   marble, the mosaic. It knows what lies where and answers; forge.ts draws it and gives it hands. Any order, any mistake. */
export type Pinch = Exclude<Stuff, 'frit'>;
export interface Pot { glass: Glass; at: 'stone' | 'coals' | 'hand'; /** how much of its glass is still in it, 0..1 */ left: number; spot: number }
export interface Drop { glass: Glass; at: 'slab' | 'coals' | 'hand' | 'set'; spot: number; /** 0..1 of a whole pot */ size: number; /** what it was when it had first gone cold */ was: Name | null; again: boolean }
/** the answers to «what has changed»: less copper, another metal, oxygen taken from the copper */
export type Answer = 'less' | 'other' | 'oxygen';
export const POTS = 3, SPOTS = 3;
/** a drop that is made hotter than this among the coals runs away between them */
const RUNS = 1010;

export class Melt {
  readonly forge = new Forge();
  readonly beakers = [new Beaker(), new Beaker()] as const;
  readonly pots: Pot[] = Array.from({ length: POTS }, (_, spot) => { const glass = new Glass(); glass.put('frit', FRIT); return { glass, at: 'stone', left: 1, spot }; });
  readonly drops: Drop[] = [];
  /** the pinch in the fingers */
  held: { what: Pinch; grains: number } | null = null;
  answer: Answer | null = null;
  /** a drop has just run away in too great a heat */
  lost = 0;
  /** the names of all drops that have gone cold here */
  readonly seen = new Set<Name>();

  // ——— the hands' doings; each says whether it could be done
  take(what: Pinch): boolean { if (this.held) return false; this.held = { what, grains: PINCH }; return true; }
  sprinkle(pot: Pot): boolean {
    if (!this.held || pot.left < 1 || pot.glass.in.frit < 1) return false;
    pot.glass.put(this.held.what, this.held.grains); this.held = null; return true;
  }
  /** a pot poured out is filled with frit again */
  refill(pot: Pot): boolean {
    if (pot.at !== 'stone' || pot.left > 0) return false;
    pot.glass = new Glass(); pot.glass.put('frit', FRIT); pot.left = 1; return true;
  }
  /** the first free place there, or -1 */
  room(at: 'slab' | 'set'): number { for (let i = 0; i < SPOTS; i++) if (!this.drops.some((d) => d.at === at && d.spot === i)) return i; return -1; }
  /** so much of a pot runs out on to the slab's place; a drop there takes it while it is still being poured */
  pour(pot: Pot, spot: number, share: number): Drop | null {
    if (!pot.glass.runs || pot.left <= 0) return null;
    let d = this.drops.find((x) => x.at === 'slab' && x.spot === spot);
    if (!d) {
      const glass = new Glass();
      Object.assign(glass.in, pot.glass.in); glass.heat = pot.glass.heat; glass.melt = 1; glass.struck = pot.glass.struck;
      d = { glass, at: 'slab', spot, size: 0, was: null, again: false }; this.drops.push(d);
    }
    const n = Math.min(share, pot.left);
    d.glass.heat = Math.max(d.glass.heat, pot.glass.heat); d.size += n; pot.left -= n;
    if (pot.left < .02) { d.size += pot.left; pot.left = 0; Object.assign(pot.glass.in, none()); pot.glass.melt = 0; }
    return d;
  }
  drop(d: Drop): void { const i = this.drops.indexOf(d); if (i >= 0) this.drops.splice(i, 1); }
  choose(a: Answer): void { this.answer = a; }

  /** the two drops that ask the question lie side by side, both cold */
  get pair(): boolean { return this.seen.has('sea') && this.seen.has('liver'); }
  get set(): Drop[] { return this.drops.filter((d) => d.at === 'set'); }
  get done(): boolean { return this.set.length === SPOTS; }

  /** `blow`: the air sent in this moment, 0..1 */
  step(dt: number, blow: number): void {
    this.forge.step(dt, blow); this.lost = Math.max(0, this.lost - dt);
    for (const b of this.beakers) b.step(dt);
    for (const p of this.pots) p.glass.step(dt, p.at === 'coals' ? this.forge.heat : 16, p.at === 'coals' ? 1 : p.at === 'hand' ? .15 : .32);
    for (const d of [...this.drops]) {
      const g = d.glass, on = d.at === 'coals';
      /* put back among the coals it reddens on the way up; a thin drop follows the fire fast */
      g.step(dt, on ? this.forge.heat : 16, on ? 1.1 : d.at === 'hand' ? .7 : 1.25);
      if (on) { d.again = true; if (g.heat > RUNS) { this.drop(d); this.lost = 6; } }
      if (g.heat < 90 && d.at !== 'coals') { const n = name(g); this.seen.add(n); d.was ??= n; }
    }
  }
}

/** the pinch of the sediment as a share of the whole, in the school's words: for the sum on the card */
export const shareOf = (c: Charge): number => 100 * (c.fixed + c.volatile + c.purple) / Math.max(1e-6, c.frit + c.fixed + c.volatile + c.purple);

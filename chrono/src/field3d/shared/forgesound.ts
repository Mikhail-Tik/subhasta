/* forgesound.ts — the laboratory's sound out of the recorded kit, with the very hands of lomonosov/sound.ts, so that the scene can take
   it by one line:   import { forgeSound as sound } from '../field3d/shared/forgesound';
   Better still, and still one line each: noise.listen(eye, yaw) every frame, and the place of the thing as the last argument of a touch. */
import { foley, type Spot, type Strike } from './foley';

/** the hall as the scene has it: walls from lomonosov/walk.ts; the height of the vault is our estimate, as is the softening by goods and people */
export const LAB_HALL = { size: [9.2, 4.2, 8.5] as [number, number, number], soaks: .13 };

/** Which recorded thing answers to the note the scene asks for (forge.ts and things.ts name their touches by loudness and pitch). */
export function thing(loud: number, freq: number): { kind: Strike; weight: number } {
  if (freq === 1700) return { kind: 'tongs-up', weight: loud < .4 ? 1.3 : 1 };            // the spoon is lighter than the tongs
  if (freq === 1200) return { kind: 'grip', weight: 1 };
  if (freq === 800 || freq === 2100) return { kind: 'grip', weight: freq < 1000 ? .75 : 1.15 };   // the dish on the table, on the pan
  if (freq === 900 && loud >= .4) return { kind: 'tongs-down', weight: 1 };
  if (freq === 600 || freq === 620) return { kind: 'pot-stone', weight: 1.25 };
  if (freq < 1000) return { kind: 'glass', weight: .72 };
  return { kind: 'glass', weight: Math.min(1.3, .7 + freq / 7000) };
}

export function forgeSound(level = 1.9) {
  const kit = foley(LAB_HALL, level), now = (): number => performance.now() / 1000;
  const coals = kit.bed('coals'), near = kit.bed('coals-near'), roar = kit.bed('draught'), water = [kit.bed('pour'), kit.bed('pour-2')], crumbs = kit.bed('grains'), air = kit.bed('hiss');
  let next = 0, wet = 0, dry = 0, gas = 0, which = 0, quiet = false, timer: ReturnType<typeof setInterval> | null = null, warm = 1;
  /* the scene calls trickle, pour and hiss frame by frame while they last; when the calls stop, the sound does */
  const ebb = (): void => { const t = now(); if (wet && t > wet) { wet = 0; water[which]!(0, .07); } if (dry && t > dry) { dry = 0; crumbs(0, .05); } if (gas && t > gas) { gas = 0; air(0, .08); } };
  return {
    wake(): void { kit.wake(); timer ??= setInterval(ebb, 50); },
    listen(eye: Spot, yaw: number): void { kit.listen(eye, yaw); },
    draught(loud: number): void { roar(loud * .5, .12); near(.015 * warm + loud * .15, .15); },
    breathe(_secs: number, at?: Spot): void { kit.hit('bellows', .6, at); },
    trickle(_dt: number): void { if (!wet) { which = 1 - which; water[which]!(.5, .04); } wet = now() + .14; },
    thud(loud: number, at?: Spot): void { if (loud >= .4) kit.hit('pot-coals', .8, at); else if (loud >= .25) kit.hit('pot-stone', .75, at); /* a drop of glass on the marble lies down without a sound to speak of: none is made up */ },
    hush(on: boolean): void { quiet = on; kit.hush(on); },
    stop(): void { if (timer) clearInterval(timer); kit.stop(); },
    clink(loud: number, freq: number, at?: Spot): void { const k = thing(loud, freq); kit.hit(k.kind, Math.min(.85, .16 + loud * 1.1) * (k.kind === 'glass' ? .6 : 1), at, k.weight); },
    scrape(loud: number, at?: Spot): void { kit.hit('scrape', Math.min(.6, loud), at); },
    scratch(at?: Spot): void { kit.hit('scratch', .16, at, .9 + Math.random() * .3); },
    pour(_dt: number): void { if (!dry) crumbs(.3, .03); dry = now() + .12; },
    hiss(_dt: number, loud: number): void { air(.5 * loud, .06); gas = now() + .12; },
    crack(): void { kit.hit('crack', 1, undefined, .9); },
    /** the coals: a bed that swells as one comes near, and now and then a coal that cracks by itself, in clusters and pauses, never on a beat */
    step(t: number, close: number): void {
      warm = close; coals(.13 * close, .3); if (quiet) return;
      if (t > next) { next = t + (Math.random() < .3 ? .05 + Math.random() * .16 : .5 + Math.random() ** 2 * 4.2); kit.hit('coal', (.1 + .5 * Math.random() ** 3) * close, undefined, .7 + Math.random() * .6); }
    },
    /** for a scene that would rather keep its own sound when the files do not come */
    get failed(): boolean { return kit.failed; },
  };
}

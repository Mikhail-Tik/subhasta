/** Keep the existing preference keys across the atlas and the Paris pilot. */
export const tiers = {
  high: { label: 'High', ratio: 1.5, pixels: 2_100_000, shadow: 1536, terrain: 1 },
  mid: { label: 'Balanced', ratio: 1.2, pixels: 1_350_000, shadow: 1024, terrain: .65 },
  low: { label: 'Lite', ratio: 1, pixels: 800_000, shadow: 512, terrain: .45 },
};
export type Tier = keyof typeof tiers;
export type Quality = 'auto' | Tier;

export function preference(): Quality {
  try {
    const q = localStorage.getItem('cg-ground-quality');
    if (q === 'high' || q === 'mid' || q === 'low') return q;
  } catch { /* private window */ }
  return 'auto';
}

export function remember(q: Quality): void {
  try { localStorage.setItem('cg-ground-quality', q); } catch { /* session only */ }
}

/** A developer's switch for screenshots in a software renderer: `localStorage['cg-fixed-resolution'] = '1'` holds the drawing at
 *  its tier's full resolution however slow the frames come (the picture is judged, not the pace). Never set by the page itself. */
const fixed = (() => { try { return localStorage.getItem('cg-fixed-resolution') === '1'; } catch { return false; } })();

/** A profile caps detail and fill cost. Adapt below it without oscillating
 * on a single expensive frame or interpreting a 60 Hz tick as overload. */
/** «Auto» on a desktop with a real GPU: the effects stay Balanced, but the picture is drawn at the screen's own size up to a
 *  1440p panel (a 1080p screen at 1.25 of its CSS pixels), not at 0.6–0.8 of it; the adaptive scale below takes it down to
 *  Balanced's old budget on a GPU that cannot keep up, so a slow machine is no worse than before and a fast one is sharp. */
export const DESKTOP_SHARP = { ratio: 1.25, pixels: 3_700_000 };

export class Resolution {
  readonly tier: Tier;
  readonly cpu: boolean;
  readonly sharp: boolean;
  scale = 1;
  private slow = 0;
  private fast = 0;

  constructor(q: Quality, software: boolean, touch: boolean) {
    this.cpu = q === 'auto' && software;
    this.sharp = q === 'auto' && !software && !touch;
    this.tier = q === 'auto' ? (software || touch ? 'low' : 'mid') : q;
  }

  ratio(width: number, height: number, dpr: number): number {
    const profile = this.sharp ? DESKTOP_SHARP : tiers[this.tier];
    const pixels = this.cpu ? 220_000 : profile.pixels;
    return Math.min(dpr, profile.ratio, Math.sqrt(pixels / (width * height)));
  }

  /** Sample intervals between submitted frames, including GPU back pressure.
   * Recover slowly at vsync, even on panels that cannot tick faster than 60 Hz. */
  sample(ms: number): boolean {
    if (ms <= 0 || fixed) return false;
    this.slow = ms > 18 ? this.slow + 1 : Math.max(0, this.slow - 1);
    this.fast = ms <= 17 ? this.fast + 1 : 0;
    const previous = this.scale;
    if (this.slow >= 4) {
      this.scale = Math.max(.6, this.scale - .1);
      this.slow = 0;
    } else if (this.fast >= 120) {
      this.scale = Math.min(1, this.scale + .05);
      this.fast = 0;
    }
    return this.scale !== previous;
  }
}

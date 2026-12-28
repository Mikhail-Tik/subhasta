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

/** The device's pace, judged against the display's own refresh, not against 60 Hz.

    A frame is late when it comes a refresh after the one it was due on (more than 1.45 of the display's interval), so a projector
    at 24, 30 or 50 Hz is not a slow machine. The display's interval is not given to a page: it is learned. It starts at 60 Hz;
    a run of frames faster than that teaches a faster display (120, 144 Hz); and when late frames bring the resolution down, step by step
    (12 frames each), and the frames come no sooner even at the floor (their median interval within 15 % of before), the interval
    they keep is the display's own: the steps are given back and that interval is learned. So a steady 30 Hz panel costs about
    1.6 s of a softer picture once, a 60 Hz panel that draws every second frame comes down until it draws every frame, and after a
    dip the picture climbs back once the frames come on time again. Pure: it is told each interval and answers the scale. */
/** The shortest gap between two drawn frames: 1000/90 ms, so 60, 75 and 90 Hz panels draw every refresh and a 120 or 144 Hz
 *  panel every second one (about 60 and 72 frames a second). 2 ms of slack for a refresh that comes a little early. */
export const FRAME_FLOOR_MS = 1000 / 90;
/** whether a refresh at `now` (ms) is drawn, the last drawn at `drawnAt` (0: none yet) */
export const drawNow = (now: number, drawnAt: number): boolean => !drawnAt || now - drawnAt >= FRAME_FLOOR_MS - 2;

export class Pace {
  scale = 1;
  interval = 1000 / 60;
  private recent: number[] = [];
  private slow = 0;
  private fast = 0;
  private probe: { start: number; before: number; frames: number } | null = null;
  constructor(private readonly rule = { floor: .6, step: .1, up: .05, slowRun: 4, fastRun: 120 }) {}

  /** Measured anew from the full picture: a pause that was not the pixels' fault (a scene built between two frames) left the scale
   *  low, and the climb back is slow; the next late frames take it down again if the device asks. The display's interval is kept. */
  reset(): void { this.scale = 1; this.recent = []; this.slow = 0; this.fast = 0; this.probe = null; }
  /** One frame's interval in ms; true when the scale changed. */
  sample(ms: number): boolean {
    if (!(ms > 0) || ms > 250) return false;
    const r = this.rule, recent = this.recent;
    recent.push(ms);
    if (recent.length > 90) recent.shift();
    /* a faster display shows itself: most of the last frames came well under the interval held so far */
    if (recent.length >= 30) {
      const low = quantile(recent, .15);
      if (low < this.interval * .85 && quantile(recent, .5) < this.interval * .9) this.interval = low;
    }
    const previous = this.scale;
    if (this.probe && ++this.probe.frames >= 12) {
      const now = quantile(recent.slice(-12), .5), p = this.probe;
      if (now <= p.before * .85) this.probe = null;                       // fewer pixels brought the frames sooner: keep
      else if (this.scale > r.floor) { this.scale = Math.max(r.floor, this.scale - r.step); p.frames = 0; }   // not yet: one more step
      else {
        /* at the floor and no sooner: the frames come at the display's pace (or the work is not the pixels); the steps are given back */
        this.interval = Math.max(this.interval, now);
        this.scale = p.start;
        this.probe = null; this.slow = 0; this.fast = 0;
      }
      return this.scale !== previous;
    }
    if (this.probe) return false;
    const late = ms > this.interval * 1.45, onTime = ms <= this.interval * 1.2;
    this.slow = late ? this.slow + 1 : Math.max(0, this.slow - 1);
    this.fast = onTime ? this.fast + 1 : 0;
    if (this.slow >= r.slowRun && this.scale > r.floor) {
      this.probe = { start: this.scale, before: quantile(recent.slice(-Math.max(4, Math.min(12, r.slowRun))), .5), frames: 0 };   // the late frames that started it
      this.scale = Math.max(r.floor, this.scale - r.step);
      this.slow = 0;
    } else if (this.fast >= r.fastRun && this.scale < 1) {
      this.scale = Math.min(1, this.scale + r.up);
      this.fast = 0;
    }
    return this.scale !== previous;
  }
}
const quantile = (xs: number[], q: number): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))]!;
};

export class Resolution {
  readonly tier: Tier;
  readonly cpu: boolean;
  readonly sharp: boolean;
  scale = 1;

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

  /** Sample intervals between submitted frames, including GPU back pressure: judged against the display's own refresh (Pace). */
  sample(ms: number): boolean {
    if (fixed || !this.pace.sample(ms)) return false;
    this.scale = this.pace.scale;
    return true;
  }
  private readonly pace = new Pace();
}

/** A change of the drawing's size waits for the start of the next frame (D-23): resizing a canvas clears it, so a resize asked for
 *  after a frame is drawn — by the pace, which learns from that frame — would leave the screen blank until the frame after. */
export class SizeLater {
  private due = false;
  /** the drawing's size is to change */
  ask(): void { this.due = true; }
  /** at the start of a frame, before anything is drawn: true once after an ask */
  take(): boolean { const d = this.due; this.due = false; return d; }
}

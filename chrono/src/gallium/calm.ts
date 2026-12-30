import { FrameGate } from '../field3d/shared/frameGate';
import { drawNow, Pace } from '../field3d/shared/quality';

/* One guard against heat and jerks for every scene that has its own canvas (briefs/mac-pravila.md says how to join it). A scene asks
   `begin` before each picture and says `end` after it; the guard sees to the rest:
   — no more points than `pixels`, whatever the panel: a Retina laptop and a 4K television ask for four times what the eye tells apart;
   — about 60 pictures a second on a 120 Hz panel, one picture on its way to the screen at a time;
   — nothing at all while the tab is hidden, or while the scene has said that nothing moves (`rest`);
   — on a machine that cannot keep up: fewer points first (quality.ts Pace), then the scene's dear extras (`spare` 1, 2), and if it is
     still late an even 30 a second, which looks calmer than an uneven 45 and warms the machine half as much. */

/** what a scene's own canvas may hold by default: a little over a 1080p screen */
export const CALM_PIXELS = 2_600_000;
/** a scene drawn with four samples a point (antialias, or a target with `samples: 4`) */
export const CALM_PIXELS_4X = 2_100_000;

export const calmRatio = (width: number, height: number, dpr: number, pixels = CALM_PIXELS, most = 1.5): number =>
  Math.min(dpr, most, Math.sqrt(pixels / Math.max(1, width * height)));

const middle = (xs: number[]): number => [...xs].sort((a, b) => a - b)[xs.length >> 1] ?? 0;

/** The judge, told only the time each picture took; no page in it (tests/calm.test.ts). */
export class Steady {
  /** of the picture's side, 1 down to the floor */
  scale = 1;
  /** 0: everything; 1, 2: what the scene may leave out */
  spare = 0;
  /** an even 30 a second */
  half = false;
  private readonly pace: Pace;
  private span: number[] = [];
  private sum = 0;
  private before = 0;
  private settled = false;
  constructor(private readonly floor = .6) { this.pace = new Pace({ floor, step: .1, up: .05, slowRun: 4, fastRun: 120 }); }

  /** One picture's interval, ms; true when the size of the drawing is to change. */
  sample(ms: number): boolean {
    if (!(ms > 0) || this.half) return false;
    /* Pace leaves out a pause longer than a quarter of a second; a machine that takes that long over every picture is told all the same */
    const changed = this.pace.sample(Math.min(ms, 240));
    this.scale = this.pace.scale;
    this.span.push(ms); this.sum += ms;
    if (this.sum < 3000) return changed;
    const now = middle(this.span);
    this.span = []; this.sum = 0;
    if (this.settled) return changed;
    const late = now > 22, spent = this.scale <= this.floor + .01 || this.pace.interval > 22;
    if (!late) { this.before = 0; return changed; }
    if (!spent) return changed;                                    // the points are still coming down
    if (!this.before) { this.before = now; this.spare = 1; }
    else if (this.spare === 1) this.spare = 2;
    else {
      this.settled = true;
      /* the extras gone and no sooner: it is the panel's own pace (a television at 24 or 30 Hz), or work that is not the picture's */
      if (now > this.before * .85) this.spare = 0; else this.half = true;
    }
    return changed;
  }
}

export interface CalmOptions {
  /** the size of the drawing is to be set anew, from `calm.ratio()`: called at the start of a picture, never after one is drawn */
  resize(): void;
  pixels?: number;
  /** the most points to one of the page's */
  most?: number;
  /** how far the side of the picture may shrink */
  floor?: number;
  signal?: AbortSignal;
}

export class Calm {
  private readonly steady: Steady;
  private readonly gate: FrameGate;
  private last = 0;
  private drawnAt = 0;
  private due = false;
  private resting = false;
  constructor(gl: WebGL2RenderingContext, private readonly o: CalmOptions) {
    this.steady = new Steady(o.floor);
    this.gate = new FrameGate(gl);
    const wake = (): void => this.wake(), how = { passive: true, ...(o.signal ? { signal: o.signal } : {}) };
    for (const n of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'resize'] as const) addEventListener(n, wake, how);
    document.addEventListener('visibilitychange', wake, how);
  }
  /** points of the drawing to one of the page: for `renderer.setPixelRatio` */
  ratio(width = innerWidth, height = innerHeight): number { return calmRatio(width, height, devicePixelRatio, this.o.pixels, this.o.most) * this.steady.scale; }
  /** 0..2: how many of its dear extras the scene is to leave out */
  get spare(): number { return this.steady.spare; }
  /** Seconds since the last picture, or null when none is to be drawn now. */
  begin(now: number): number | null {
    if (document.hidden || this.resting) { this.last = 0; return null; }
    if (!drawNow(now, this.drawnAt) || (this.steady.half && this.last && now - this.last < 30) || !this.gate.ready()) return null;
    const ms = this.last ? now - this.last : 0;
    this.last = this.drawnAt = now;
    if (this.steady.sample(ms)) this.due = true;
    if (this.due) { this.due = false; this.o.resize(); }
    return Math.min(.1, ms / 1000);
  }
  /** the picture is drawn */
  end(): void { this.gate.submit(0); }
  /** nothing moves: no more pictures until the viewer stirs or `wake` */
  rest(): void { this.resting = true; }
  wake(): void { this.resting = false; }
  dispose(): void { this.gate.dispose(); }
}

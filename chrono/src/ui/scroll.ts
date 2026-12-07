/* ui/scroll.ts — Track A of the dual scroll: a wheel or a swipe over the picture drives the film, scene by scene.

   The reading room scrolls itself: that is Track B, and a wheel over them never moves the film.
   When the hand lets go, the film goes on to the scene it was heading for, so the screen never rests between two scenes. */
import type { Clock } from '../core/clock';
import type { EraIndex } from '../core/era';
import { restOfScroll, scrollOfT, tOfScroll } from '../core/scroll';
import { clamp } from '../core/math';

const WHEEL_PER_SCENE = 360;        // pixels of wheel travel for one scene: three to four notches
const REST_AFTER_MS = 240;

export interface ScrollActions {
  touched(): void; release(): void; zoom(deltaY: number, x?: number, y?: number): void;
  /** on a battle's plan the film stands on its day: the wheel brings the plan nearer instead */
  field?(): boolean;
}

export class ScrollTrack {
  private u = 0;
  private live = false;
  private direction = 0;
  private timer = 0;

  constructor(root: HTMLElement, private readonly ix: EraIndex, private readonly clock: Clock, private readonly act: ScrollActions) {
    root.addEventListener('wheel', (e) => {
      /* a sheet scrolls itself (Track B); the strips of the main window are not the picture */
      if ((e.target as Element | null)?.closest('.cg-panel,.cg-top,.cg-ts,.cg-g-inspect,.cg-person-card,.cg-spotcard')) return;
      e.preventDefault();
      /* Ctrl with the wheel (a trackpad's pinch) brings the globe nearer and hands the camera to the viewer («Облёт») */
      if (e.ctrlKey || act.field?.()) { const k = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1; act.zoom(e.deltaY * k, e.clientX, e.clientY); return; }
      const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      this.push(dy / WHEEL_PER_SCENE);
    }, { passive: false });
  }

  /** A finger dragged up or down the picture: up is forwards, as on any feed. */
  drag(dyPx: number): void { this.push(-dyPx / (innerHeight * 0.55)); }
  /** The finger has let go; a quick flick carries on to the next scene whatever the distance. */
  dragEnd(velocityPxPerMs: number): void {
    if (!this.live) return;
    if (Math.abs(velocityPxPerMs) > 0.45) this.direction = velocityPxPerMs < 0 ? 1 : -1;
    if (Math.abs(velocityPxPerMs) > 0.45) { const i = Math.floor(this.u); this.u = this.direction > 0 ? Math.max(this.u, i + 0.21) : Math.min(this.u, i + 0.79); }
    this.rest();
  }

  private push(du: number): void {
    if (!du) return;
    /* a new stroke starts from where the film is now, wherever a glide or a flight was taking it */
    if (!this.live) { this.u = scrollOfT(this.ix, this.clock.t); this.live = true; }
    this.direction = Math.sign(du);
    this.u = clamp(this.u + clamp(du, -0.6, 0.6), 0, this.ix.beats.length - 1);
    this.act.release(); this.act.touched();
    this.clock.scrubTo(tOfScroll(this.ix, this.u));
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.rest(), REST_AFTER_MS);
  }

  private rest(): void {
    clearTimeout(this.timer);
    if (!this.live) return;
    this.live = false;
    this.clock.glideTo(this.ix.beats[restOfScroll(this.ix, this.u, this.direction)]!.t);
    this.act.touched();
  }
}

/* core/clock.ts — the one clock.

   It holds a single number, t from 0 to 1, and four ways of moving it: playing at the film's own pace, a hand on the timeline
   (the shown moment follows the hand on a damped spring, so nothing ever snaps), a flight to a chosen scene (the camera takes
   its own arc there while the map runs through the time between), and a glide — the film's own road to the nearest scene, taken
   when a scrolling hand lets go. Everything else is read from sampleFrame(era, t). */
import { type EraIndex } from './era';
import { type Frame, type Pose, flyPose, keyAt, sampleFrame } from './frame';
import { clamp, lerp, smoother } from './math';

/** how many seconds into a scene «back» starts the scene again, rather than going to the one before */
const RESTART_S = 2;

interface Flight { t0: number; t1: number; from: Pose; elapsed: number; seconds: number }
interface Glide { t0: number; t1: number; elapsed: number; seconds: number }

export class Clock {
  t = 0;
  playing = false;
  private target = 0;
  private flight: Flight | null = null;
  private glide: Glide | null = null;
  private settle: { from: Pose; w: number } | null = null;
  private last: Frame;

  constructor(private readonly ix: EraIndex, start = 0) {
    this.t = this.target = clamp(start);
    this.last = sampleFrame(ix, this.t);
    /* a page opened on a scene past the first chapter (by its address) needs that scene's words for its first frame: their shelf at once */
    if (this.last.caption === undefined && !ix.has('story')) ix.need('story').catch(() => {});
  }

  get frame(): Frame { return this.last; }
  get busy(): boolean { return this.playing || this.flight !== null || this.glide !== null || this.settle !== null || Math.abs(this.target - this.t) > 1e-6; }
  /** Where the clock is heading: the moment a hand or a flight has asked for. */
  get aim(): number { return this.target; }

  play(): void { if (this.t >= 1) { this.t = this.target = 0; } this.flight = null; this.glide = null; this.playing = true; }
  pause(): void { this.playing = false; }
  toggle(): void { if (this.playing) this.pause(); else this.play(); }

  /** A hand on the timeline. */
  scrubTo(t: number): void {
    if (this.flight) { this.settle = { from: this.last.pose, w: 0 }; this.flight = null; }
    this.playing = false; this.glide = null;
    this.target = clamp(t);
  }
  /** The film's own road to a moment, unhurried: the camera, the calendar and the lines pass through everything between. */
  glideTo(t: number): void {
    const t1 = clamp(t);
    this.playing = false; this.flight = null;
    if (Math.abs(t1 - this.t) < 1e-6) { this.glide = null; this.target = t1; return; }
    /* as long as the film would take, but never a wait: between a third of a second and a second and a half */
    const seconds = clamp(Math.abs(t1 - this.t) * this.pace((t1 + this.t) / 2) * 0.32, 0.35, 1.5);
    this.glide = { t0: this.t, t1, elapsed: 0, seconds };
    this.target = t1;
  }
  /** A flight to a moment: a chapter chosen, a step to the next scene. */
  flyTo(t: number): void {
    const t1 = clamp(t);
    if (Math.abs(t1 - this.t) < 1e-6) return;
    this.playing = false;
    this.settle = null; this.glide = null;
    this.flight = { t0: this.t, t1, from: this.last.pose, elapsed: 0, seconds: clamp(1.1 + 5.2 * Math.abs(t1 - this.t), 1.1, 3.6) };
    this.target = t1;
  }
  /** To the scene before or after the one on the screen. */
  step(dir: 1 | -1): void {
    const b = this.ix.beats, i = keyAt(this.ix, this.target + 1e-9);
    const here = b[i]!.t;
    /* «next» in the last scene goes to the film's end, never back to that scene's start */
    if (dir > 0 && i >= b.length - 1) { this.flyTo(1); return; }
    /* «back» more than RESTART_S seconds into a scene goes to its start; nearer its start, to the scene before. Counted in the scene's
       own seconds, not in a share of the film: as the film grows a share grew with it (0.004 of 2533 s is 10 s, more than half of
       most scenes, D-39) */
    const j = dir > 0 ? i + 1 : (this.target - here) * this.pace(here) > RESTART_S ? i : Math.max(0, i - 1);
    this.flyTo(b[j]!.t);
  }

  /** Seconds of the film for one unit of the timeline at this moment. */
  private pace(t: number): number {
    const b = this.ix.beats, i = keyAt(this.ix, t), a = b[i]!, end = b[i + 1]?.t ?? 1;
    return a.seconds / Math.max(1e-6, end - a.t);
  }

  update(dt: number): Frame {
    /* the scenes' words from the second chapter on stand on a shelf (core/shelves.ts BEAT_SHELVES): the clock runs only once the page
       draws, so the shelf is asked for with the first frame and read right after it, long before the film can reach the next chapter */
    if (!this.ix.has('story')) this.ix.soon('story');
    const step = Math.min(0.1, Math.max(0, dt));
    if (this.flight) {
      const f = this.flight;
      f.elapsed += step;
      const e = smoother(f.elapsed / f.seconds);
      this.t = lerp(f.t0, f.t1, e);
      const frame = sampleFrame(this.ix, this.t);
      this.last = { ...frame, pose: flyPose(f.from, sampleFrame(this.ix, f.t1).pose, e) };
      if (f.elapsed >= f.seconds) { this.t = f.t1; this.flight = null; this.last = sampleFrame(this.ix, this.t); }
      return this.last;
    }
    if (this.glide) {
      const g = this.glide;
      g.elapsed += step;
      this.t = lerp(g.t0, g.t1, smoother(g.elapsed / g.seconds));
      if (g.elapsed >= g.seconds) { this.t = g.t1; this.glide = null; }
    } else if (this.playing) {
      this.target = clamp(this.target + step / this.pace(this.target));
      this.t = this.target;
      if (this.t >= 1) this.playing = false;
    } else {
      this.t += (this.target - this.t) * (1 - Math.exp(-step / 0.085));
      if (Math.abs(this.target - this.t) < 2e-5) this.t = this.target;
    }
    let frame = sampleFrame(this.ix, this.t);
    if (this.settle) {
      this.settle.w += step / 0.45;
      if (this.settle.w >= 1) this.settle = null;
      else frame = { ...frame, pose: flyPose(this.settle.from, frame.pose, smoother(this.settle.w)) };
    }
    return (this.last = frame);
  }
}

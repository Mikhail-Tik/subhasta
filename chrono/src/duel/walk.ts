import type { Foot, Walker } from './gait';
import type { Ground } from './ground';

export interface Round { x: number; z: number; r: number }
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** Where the next foot goes. Whole snow takes a slow high step to the knee, the trodden way an ordinary one. */
export class Stride {
  /** what he may not walk through */
  round: () => readonly Round[] = () => [];
  private n = 0;
  /** steps taken, and what each was like */
  taken = 0;
  constructor(readonly w: Walker, private readonly g: Ground, private readonly seed: number, private readonly wide = .115) {}
  private rand(k: number): number { const x = Math.sin((this.n + 1) * 12.9898 + this.seed * 78.233 + k * 37.7) * 43758.5453; return x - Math.floor(x); }
  get here(): { x: number; z: number; yaw: number } { const { L, R } = this.w.stand; return { x: (L.x + R.x) / 2, z: (L.z + R.z) / 2, yaw: this.w.way + (L.yaw + R.yaw) / 2 }; }
  /** the last foot has come down, or is coming */
  ready(t: number): boolean { const s = this.w.steps[this.w.steps.length - 1]; return !s || t >= s.at + s.long * .76; }

  /** go on in a direction (page, unit) while facing `face`; false when something is in the way */
  go(t: number, dx: number, dz: number, face: number, long = 1): boolean {
    if (!this.ready(t)) return true;
    const last = this.w.steps[this.w.steps.length - 1], fx = Math.sin(face), fz = Math.cos(face), ahead = dx * fx + dz * fz, over = dx * fz - dz * fx;      // his left is (fz, −fx)
    const idle = !last || t > last.at + last.long + .4;
    /* a side step begins with the foot of that side; otherwise the one that is behind */
    const behind = (this.w.stand.L.x - this.w.stand.R.x) * dx + (this.w.stand.L.z - this.w.stand.R.z) * dz < 0;
    const left = Math.abs(over) > .75 && idle ? over > 0 : idle ? behind : !last.left;
    const other = this.w.stand[left ? 'R' : 'L'], side = left ? 1 : -1;
    const free = this.g.made(other.x + dx * .4, other.z + dz * .4), len = (.50 + .17 * free) * long * (1 - .35 * Math.abs(over)) * (ahead < -.3 ? .75 : 1) * (.94 + .12 * this.rand(1)) * (idle ? .8 : 1);
    const spread = this.wide * (1 + .25 * (1 - free)) + .03 * (this.rand(2) - .5);
    let bx = other.x - fz * -side * spread + dx * len, bz = other.z + fx * -side * spread + dz * len;                // the middle of him when the step is made
    let hit = false;
    for (const o of this.round()) { const ex = bx - o.x, ez = bz - o.z, d = Math.hypot(ex, ez), r = o.r + .26; if (d < r) { hit = true; bx = o.x + ex / (d || 1) * r; bz = o.z + ez / (d || 1) * r; } }
    const h = this.here;
    if (hit && (bx - h.x) * dx + (bz - h.z) * dz < .10) return false;
    this.set(t, left, bx + fz * side * spread, bz - fx * side * spread, face, len);
    return true;
  }
  /** one foot to a place */
  set(t: number, left: boolean, x: number, z: number, face: number, len = .4): void {
    const last = this.w.steps[this.w.steps.length - 1], from = this.w.stand[left ? 'L' : 'R'], side = left ? 1 : -1;
    const yaw = from.yaw + wrap(face - this.w.way + side * (.10 + .08 * (this.rand(3) - .5)) - from.yaw), bed = this.g.bed(x, z, yaw + this.w.way);
    const deep = Math.min(1, Math.max(from.deep, bed.deep) / .26), long = (.70 + .66 * deep) * (.94 + .12 * this.rand(4)) * (.8 + .2 * Math.min(1, len / .4));
    const at = Math.max(t, last ? last.at + last.long * (.79 + .01 * deep) : t);
    this.w.step(at, long, left, { x, z, yaw, ...bed }, .065 + .015 * deep + .03 * this.rand(5), .45 + .35 * deep + .2 * this.rand(6), t);
    this.n++; this.taken++;
  }
  /** stand: the hind foot is brought up beside the other, and he turns on the spot when he has twisted too far */
  still(t: number, face: number | null = null): void {
    if (!this.ready(t)) return;
    const last = this.w.steps[this.w.steps.length - 1]; if (last && t < last.at + last.long + .12) return;
    const { L, R } = this.w.stand, left = last ? !last.left : false, on = left ? R : L, off = left ? L : R, side = left ? 1 : -1, yaw = on.yaw + this.w.way + side * .10;
    const x = on.x + Math.cos(yaw) * side * this.wide * 2, z = on.z - Math.sin(yaw) * side * this.wide * 2;
    if (last && (Math.hypot(off.x - x, off.z - z) > .13 || Math.abs(wrap(off.yaw + this.w.way - side * .10 - yaw)) > .30)) { this.set(t, left, x, z, yaw, .3); return; }
    if (face === null) return;
    const h = this.here, turn = wrap(face - h.yaw); if (Math.abs(turn) < .66) return;
    const l = turn > 0, k = l ? 1 : -1, q = l ? R : L, to = h.yaw + Math.max(-.9, Math.min(.9, turn));
    this.set(t, l, q.x + Math.cos(to) * k * this.wide * 2, q.z - Math.sin(to) * k * this.wide * 2, to, .3);
  }
  /** each foot back to where it was drawn */
  foot(t: number, left: boolean, to: Foot): boolean {
    if (!this.ready(t)) return false;
    const q = this.w.stand[left ? 'L' : 'R'];
    if (Math.hypot(q.x - to.x, q.z - to.z) < .02 && Math.abs(wrap(q.yaw - to.yaw)) < .04) return true;
    this.set(t, left, to.x, to.z, this.w.way + to.yaw - (left ? .10 : -.10), .3);
    return true;
  }
}
export { wrap };

import { type Foot, type Look, type Walker } from './gait';
import { along, onWay, type Ground } from './ground';
import { Stride, wrap, type Round } from './walk';

/* What the two do while he works beside them. Each is a small story that goes on by itself: whoever stands, it is trodden without him
   (d'Archiac measured the paces, Dantes trod with the seconds: briefs/duel-pushkina.md, the way). Everything runs on the scene's own seconds. */
export interface Stage {
  time: number; ground: Ground;
  /** where the viewer is, how many steps he has made, whether his coat is off */
  me: { x: number; z: number; steps: number; off: boolean };
  /** set by d'Archiac when his tenth pace has come down */
  marked: boolean;
}
type Story = Generator<undefined, void, undefined>;
const REST: Look = { chest: 0, head: 0, up: 0 };
export const MARK = 3.70, FAR = 10.2, PACES = 10;
const DEG = 180 / Math.PI;

export class Man {
  readonly stride: Stride;
  look: Look = { ...REST };
  private want: Look = { ...REST };
  private story: Story | null = null;
  readonly home: { L: Foot; R: Foot };
  constructor(readonly w: Walker, readonly stage: Stage, seed: number, private readonly quick = 2.2) { w.spare = true; this.stride = new Stride(w, stage.ground, seed); this.home = { L: { ...w.stand.L }, R: { ...w.stand.R } }; }
  play(s: Story): void { this.story = s; }
  tick(dt: number): void {
    if (this.story?.next().done) this.story = null;
    const k = 1 - Math.exp(-dt * this.quick);
    for (const n of ['chest', 'head', 'up'] as const) this.look[n] += (this.want[n] - this.look[n]) * k;
  }
  /** the eyes to a place, as far as a neck goes; or a fixed way of holding the head */
  face(to: { x: number; z: number } | Look | null, up = 0): void {
    if (!to) { this.want = { ...REST }; return; }
    if ('chest' in to) { this.want = { ...to }; return; }
    const h = this.stride.here, a = wrap(Math.atan2(to.x - h.x, to.z - h.z) - h.yaw) * DEG, b = Math.max(-78, Math.min(78, a));
    this.want = { chest: b * .3, head: b * .7, up };
  }
  *wait(s: number, until?: () => boolean): Story { const t = this.stage.time + s; while (this.stage.time < t && !until?.()) { this.stride.still(this.stage.time); yield; } }
  *turn(to: { x: number; z: number }): Story { const s = this.stride; for (let i = 0; i < 400; i++) { const h = s.here, a = Math.atan2(to.x - h.x, to.z - h.z); s.still(this.stage.time, a); if (Math.abs(wrap(a - s.here.yaw)) < .62 && this.stage.time > this.w.busyTill + .1) return; yield; } }
  /** along to a place, with a pause after each step if he measures; someone in the way is waited for */
  *go(x: number, z: number, long = 1, near = .32, pause = 0): Story {
    const s = this.stride; let since = 0;
    for (;; yield) {
      const h = s.here, dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz); if (d < near) return;
      const t = this.stage.time, ux = dx / d, uz = dz / d, m = this.stage.me, a = (m.x - h.x) * ux + (m.z - h.z) * uz, b = Math.abs((m.x - h.x) * uz - (m.z - h.z) * ux);
      if (a > 0 && a < (m.off ? 2.5 : 1.5) && b < .72) { since ||= t; if (t > this.w.busyTill) this.face(m, 4); s.still(t); if (t - since > 5) return; continue; }
      since = 0;
      if (!s.ready(t) || (pause > 0 && t < this.w.busyTill + pause)) continue;
      if (!s.go(t, ux, uz, h.yaw + Math.max(-.7, Math.min(.7, wrap(Math.atan2(dx, dz) - h.yaw))), Math.min(long, Math.max(.45, d / .6)))) return;
    }
  }
  *back(): Story { const c = this.home, mid = { x: (c.L.x + c.R.x) / 2, z: (c.L.z + c.R.z) / 2 }; yield* this.go(mid.x, mid.z, 1, .4); yield* this.turn({ x: mid.x + Math.sin(this.w.way) * 9, z: mid.z + Math.cos(this.w.way) * 9 }); for (const left of [true, false]) { while (!this.stride.foot(this.stage.time, left, c[left ? 'L' : 'R'])) yield; } while (this.stage.time < this.w.busyTill) yield; }
}

/** Dantes at his place: six treads forward, turning to the light at the end; he stands and looks at it; seven back. Then again */
export function* treading(m: Man): Story {
  const F = { x: Math.sin(m.w.way), z: Math.cos(m.w.way) }, S = { x: F.z, z: -F.x }, plan: [boolean, number, number, number, number][] = [        // left?, forward, to his left, the foot's turn, the wait before it
    [false, .15, -.01, -4, .7], [true, .24, .02, 5, .15], [false, .36, .0, -3, .35], [true, .40, .0, 4, .1], [true, .47, .03, 9, .25], [false, .52, -.02, 2, .2], [true, .44, .05, 52, .5], [false, .50, .09, 40, .2],
    [false, .46, -.01, 6, 6.4], [true, .36, .01, 10, .25], [false, .30, -.02, -5, .3], [true, .20, .02, 4, .15], [false, .19, .01, -2, .1], [true, .06, .0, 6, .4], [false, .0, .0, 0, .3], [true, .0, .0, 0, .25]];
  let k = 1837; const rand = (): number => { k = Math.imul(k ^ (k >>> 15), 2246822519) + 0x9e3779b9 | 0; return ((k ^ (k >>> 13)) >>> 0) / 4294967296; };
  for (;;) {
    for (const [left, f, s, yaw, wait] of plan) {
      const till = Math.max(m.w.busyTill, m.stage.time) + wait;
      while (m.stage.time < till) {
        if (wait > 6) { const a = till - m.stage.time; m.face(a < 6.2 && a > 1.2 ? { chest: 24, head: 47, up: 13 } : null); }
        yield;
      }
      const h = m.home[left ? 'L' : 'R'], x = h.x + F.x * f + S.x * s, z = h.z + F.z * f + S.z * s, turn = Math.round((m.w.stand[left ? 'L' : 'R'].yaw - yaw / DEG) / (2 * Math.PI)) * 2 * Math.PI + yaw / DEG;
      m.w.step(m.stage.time, 1.02 + rand() * .34, left, { x, z, yaw: turn, ...m.stage.ground.bed(x, z, m.w.way + turn) }, .15 + rand() * .10, .6 + rand() * .4);
      yield;
    }
    const t = m.w.busyTill + .7; while (m.stage.time < t) yield;
  }
}

const at = (s: number, l: number): [number, number] => onWay(s, l);
export { onWay as onPlace };
/** he begins when he sees the other at work, or without him */
const cue = (st: Stage, steps: number, late: number) => (): boolean => st.me.steps >= steps || st.time > late;

/** d'Archiac: from his coat ten paces, the tenth stamped twice; that is where the other coat must lie. He looks at the viewer and goes back to his place */
export function* measuring(m: Man): Story {
  const st = m.stage, down: Look = { chest: -6, head: -26, up: -17 };
  yield* m.wait(1e4, cue(st, 8, 19));
  m.face(down); m.w.arms.R = 0;
  yield* m.go(...at(FAR + .25, .02), .9, .30);
  yield* m.turn(onPoint(MARK));
  yield* m.wait(.5);
  /* the paces: he looks at each before he makes it */
  for (let i = 1; i <= PACES; i++) { const h = m.stride.here, [s] = along(h.x, h.z); if (near(m, 1.65)) break; const to = FAR - (FAR - MARK) * i / PACES; if (s - to > .1) yield* m.go(...at(to, .0), 1.35, .30, .06); }
  st.marked = true;
  m.face(st.me, 2);
  yield* m.wait(1.2);
  for (const left of [true, false]) { const f = m.w.stand[left ? 'L' : 'R']; m.w.step(Math.max(st.time, m.w.busyTill), .8, left, { ...f }, .13, 1); while (st.time < m.w.busyTill + .2) yield; }
  const t = st.time; while (st.time < t + 3.2) { m.face(st.me, 3); m.stride.still(st.time); yield; }
  m.face(down);
  yield* m.go(...at(10.4, -.05), .95);
  yield* m.back();
  m.w.arms.R = 0; m.face(null);
  for (;;) { m.face(near(m, 2.6) ? st.me : null, 2); yield; }
}
const onPoint = (s: number): { x: number; z: number } => { const [x, z] = onWay(s, 0); return { x, z }; };
const near = (m: Man, r: number): boolean => { const h = m.stride.here; return Math.hypot(h.x - m.stage.me.x, h.z - m.stage.me.z) < r; };

/** Dantes: treads the way towards the viewer, back, and once more over the middle, then stays at his own place */
export function* joining(m: Man, past: () => number): Story {
  const st = m.stage;
  yield* m.wait(1e4, () => past() < 7.7);
  yield* m.go(...at(8.6, -.12), .92);
  m.face(near(m, 3.4) ? st.me : null, 2); yield* m.wait(1.4); m.face(null);
  yield* m.go(...at(4.9, .12), .92);
  yield* m.wait(.8);
  /* the other comes back along the way: he steps off it into the whole snow, lets him by, and treads on */
  yield* m.go(...at(7.5, .05), .95);
  yield* m.go(...at(7.2, .86), .9, .22);
  yield* m.turn(onPoint(6.2));
  yield* m.wait(24, () => past() > 8.1);
  yield* m.go(...at(6.6, .05), .9);
  yield* m.go(...at(1.2, -.08), .95);
  yield* m.go(...at(6.4, .10), .95);
  yield* m.back();
  yield* treading(m);
}

/** how far along the way a man is */
export const reached = (m: Man) => (): number => { const h = m.stride.here; return along(h.x, h.z)[0]; };

/** what those on foot go round: trunks, the drift and the man on it, the coats */
export const stones = (trees: readonly Round[], pushkin: [number, number], laid: () => boolean, coat: Round, second: Round) => (): Round[] => [...trees, { x: pushkin[0], z: pushkin[1], r: .72 }, second, ...(laid() ? [coat] : [])];

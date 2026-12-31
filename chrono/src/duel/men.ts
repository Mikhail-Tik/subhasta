import { type Foot, type Look, type Reach, type Walker } from './gait';
import { along, onWay, type Ground } from './ground';
import { Stride, wrap, type Round } from './walk';

/* What the two do while he works beside them. Each is a small story that goes on by itself: whoever stands, it is trodden without him
   (d'Archiac measured the paces, Dantes trod with the seconds: briefs/duel-pushkina.md, the way). Everything runs on the scene's own seconds. */
export interface Stage {
  time: number; ground: Ground;
  /** where the viewer is, how many steps he has made, whether his coat is off */
  me: { x: number; z: number; steps: number; off: boolean };
  /** how the wind blows now, .5…1.5 */
  gust: number;
  /** set by d'Archiac when his tenth pace has come down */
  marked: boolean;
}
type Story = Generator<undefined, void, undefined>;
const REST: Look = { chest: 0, head: 0, up: 0 };
export const MARK = 3.70, FAR = 10.2, PACES = 10;
const DEG = 180 / Math.PI;

/** what hands do in such a frost. A pair: right, left; `sway` moves them a little while they are at it */
type Way = Omit<Reach, 'k'>;
const WAYS = {
  /** two fingers on the brim, when it blows */
  hat: { R: { of: 'head', at: [-.150, -.045, .000], fingers: [.22, .86, .46], palm: [.93, -.25, .0], out: 1.0 } },
  /** both before the mouth, and he breathes into them */
  warm: { R: { of: 'head', at: [-.052, -.205, .100], fingers: [.24, .95, .02], palm: [.62, -.05, -.78], out: .35 }, L: { of: 'head', at: [.050, -.198, .108], fingers: [-.24, .95, .02], palm: [-.62, -.05, -.78], out: .30 } },
  /** palm against palm */
  rub: { R: { of: 'chest', at: [-.040, -.290, .190], fingers: [.34, .42, .84], palm: [.93, .0, -.36], out: .40 }, L: { of: 'chest', at: [.036, -.300, .200], fingers: [-.38, .36, .85], palm: [-.92, .0, -.38], out: .36 } },
  /** the collar held to at the throat */
  collar: { L: { of: 'chest', at: [.075, -.150, .150], fingers: [-.62, .76, .16], palm: [-.2, .1, -.97], out: .25 } },
  /** there, on the snow */
  there: { R: { of: 'chest', at: [-.200, -.330, .400], fingers: [-.05, -.52, .85], palm: [.80, -.50, -.30], out: .15 } },
  /** against the light */
  shade: { R: { of: 'head', at: [-.165, .000, .060], fingers: [.86, .32, .36], palm: [.15, -.90, -.40], out: .95 } },
} satisfies Record<string, { L?: Way; R?: Way }>;
export type Deed = keyof typeof WAYS;

export class Man {
  readonly stride: Stride;
  look: Look = { ...REST };
  private want: Look = { ...REST };
  private story: Story | null = null;
  /** what his hands are at, and till when */
  private deed: Deed | null = null; private till = 0; private since = 0;
  private speed: Look = { chest: 0, head: 0, up: 0 };
  readonly home: { L: Foot; R: Foot };
  constructor(readonly w: Walker, readonly stage: Stage, seed: number, private readonly quick = 2.2) { w.spare = true; this.stride = new Stride(w, stage.ground, seed); this.home = { L: { ...w.stand.L }, R: { ...w.stand.R } }; }
  /** how near he comes to the viewer, metres, and how long he waits for him to go */
  room = 1.7; patience = 5;
  other: Man | null = null;
  /** he wears a tall hat */
  hatted = false; private again = 0;
  play(s: Story): void { this.story = s; }
  tick(dt: number): void {
    if (this.story?.next().done) this.story = null;
    /* a head starts, goes and stops: it is drawn to the place as by a spring, the breast slower than the head */
    for (const [n, w] of [['chest', this.quick], ['head', this.quick * 1.9], ['up', this.quick * 1.7]] as const) { const h = Math.min(dt, .05); this.speed[n] += ((this.want[n] - this.look[n]) * w * w - 2 * w * this.speed[n]) * h; this.look[n] += this.speed[n] * h; }
    /* it blows: the hat */
    if (this.hatted && this.stage.gust > 1.0 && this.stage.time > this.again && this.at !== 'there') { this.do('hat', 1.5); this.again = this.stage.time + 4.5; }
    this.handle(dt);
  }
  /** his hands take something up for a while */
  do(d: Deed, s: number): void { if (this.deed !== d) { this.deed = d; this.since = this.stage.time; } this.till = this.stage.time + s; }
  get at(): Deed | null { return this.stage.time < this.till ? this.deed : null; }
  private handle(dt: number): void {
    const t = this.stage.time, on = this.at, ways: { L?: Way; R?: Way } = this.deed ? WAYS[this.deed] : {};
    for (const n of ['L', 'R'] as const) {
      const h = this.w.hands[n], w = on ? ways[n] : undefined;
      if (!w) { if (h) { h.k -= dt / .85; if (h.k <= 0) this.w.hands[n] = null; } continue; }
      if (!h) { this.w.hands[n] = { ...w, k: n === 'L' ? .001 : .02 }; continue; }
      if (h.of !== w.of) { h.k -= dt / .5; if (h.k <= 0) this.w.hands[n] = null; continue; }
      const near = 1 - Math.exp(-dt * 7), mix = (a: readonly [number, number, number], b: readonly [number, number, number]): [number, number, number] => [a[0] + (b[0] - a[0]) * near, a[1] + (b[1] - a[1]) * near, a[2] + (b[2] - a[2]) * near];
      const s = n === 'L' ? 1 : -1, u = t - this.since, rub = this.deed === 'rub' ? .030 * Math.sin(u * 13) * s : 0, blow = this.deed === 'warm' ? .006 * Math.sin(u * 2.6) : 0;
      this.w.hands[n] = { of: w.of, at: mix(h.at, [w.at[0] + rub * .25 * s, w.at[1] + rub * .6 + blow, w.at[2] + rub]), fingers: mix(h.fingers, w.fingers), palm: mix(h.palm, w.palm), out: h.out + (w.out - h.out) * near, k: Math.min(1, h.k + dt / (this.deed === 'hat' ? .42 : .70)) };
    }
  }
  /** the eyes to a place, as far as a neck goes; or a fixed way of holding the head */
  face(to: { x: number; z: number } | Look | null, up = 0): void {
    if (!to) { this.want = { ...REST }; return; }
    if ('chest' in to) { this.want = { ...to }; return; }
    const h = this.stride.here, a = wrap(Math.atan2(to.x - h.x, to.z - h.z) - h.yaw) * DEG, b = Math.max(-78, Math.min(78, a));
    this.want = { chest: b * .3, head: b * .7, up };
  }
  *wait(s: number, until?: () => boolean): Story { const t = this.stage.time + s; while (this.stage.time < t && !until?.()) { this.stride.still(this.stage.time); yield; } }
  /** on the spot, one foot and the other */
  *stamp(n: number): Story { for (let i = 0; i < n; i++) { const left = !(this.w.steps[this.w.steps.length - 1]?.left ?? true), q = this.w.stand[left ? 'L' : 'R']; this.w.step(Math.max(this.stage.time, this.w.busyTill), .62 + .08 * (i % 2), left, { ...q }, .10, .55); while (this.stage.time < this.w.busyTill + .06) yield; } }
  *turn(to: { x: number; z: number }): Story { const s = this.stride; for (let i = 0; i < 400; i++) { const h = s.here, a = Math.atan2(to.x - h.x, to.z - h.z); s.still(this.stage.time, a); if (Math.abs(wrap(a - s.here.yaw)) < .62 && this.stage.time > this.w.busyTill + .1) return; yield; } }
  /** along to a place, with a pause after each step if he measures; someone in the way is waited for */
  *go(x: number, z: number, long = 1, near = .32, pause = 0): Story {
    const s = this.stride; let since = 0, wait = 0;
    for (;; yield) {
      const h = s.here, dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz); if (d < near) return;
      const t = this.stage.time, ux = dx / d, uz = dz / d, m = this.stage.me, a = (m.x - h.x) * ux + (m.z - h.z) * uz, b = Math.abs((m.x - h.x) * uz - (m.z - h.z) * ux);
      if (a > 0 && a < this.room && b < 1.1) { since ||= t; if (t > this.w.busyTill) this.face(m, 4); s.still(t); if (t - since > this.patience) return; continue; }
      since = 0;
      /* two do not tread on each other's heels: the one behind lets the other get on */
      const o = this.other?.stride.here, oa = o ? (o.x - h.x) * ux + (o.z - h.z) * uz : 9, ob = o ? Math.abs((o.x - h.x) * uz - (o.z - h.z) * ux) : 9;
      if (oa > 0 && oa < 1.9 && ob < .75) { wait ||= t; if (t > this.w.busyTill) this.face(this.other!.stride.here, 2); s.still(t); if (t - wait > 7) return; continue; }
      wait = 0;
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
    for (const [i, [left, f, s, yaw, wait]] of plan.entries()) {
      /* he looks where he treads; his hands do not wait idle in this frost */
      if (i === 1 || i === 9) m.face({ chest: 2, head: -5, up: -19 }); else if (i === 3) m.do('rub', 3.2); else if (i === 5) m.face(m.other ? m.other.stride.here : null, -1); else if (i === 11) m.do('warm', 3); else if (i === 14) m.face(null);
      const till = Math.max(m.w.busyTill, m.stage.time) + wait;
      while (m.stage.time < till) {
        if (wait > 6) { const a = till - m.stage.time; m.face(a < 6.2 && a > 1.2 ? { chest: 24, head: 47, up: 13 } : null); if (a < 5.6 && a > 3.8) m.do('shade', .1); else if (a < 3 && a > .9) m.do('warm', .1); }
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
  m.face(down);
  yield* m.go(...at(FAR + .25, .02), .9, .30);
  yield* m.turn(onPoint(MARK));
  yield* m.wait(.5);
  /* the paces: he looks at each before he makes it */
  for (let i = 1; i <= PACES; i++) { const h = m.stride.here, [s] = along(h.x, h.z); if (near(m, 1.65)) break; const to = FAR - (FAR - MARK) * i / PACES; if (s - to > .1) yield* m.go(...at(to, .0), 1.35, .30, .06); }
  m.face(st.me, 2);
  yield* m.wait(.9);
  m.face({ chest: 0, head: -4, up: -24 }); m.do('there', 2.2);
  for (const left of [true, false]) { const f = m.w.stand[left ? 'L' : 'R']; m.w.step(Math.max(st.time, m.w.busyTill), .8, left, { ...f }, .13, 1); while (st.time < m.w.busyTill + .2) yield; }
  const t = st.time; while (st.time < t + 2.0) { m.face(st.me, 3); m.stride.still(st.time); yield; }
  st.marked = true;
  m.face(down);
  yield* m.go(...at(10.4, -.05), .95);
  yield* m.back();
  m.face(null); let next = st.time + 2.5, k = 0;
  /* he waits: a look at the light that goes, at the other two, at the viewer if he comes; the collar, the feet */
  for (;; yield) {
    if (near(m, 2.6)) { m.face(st.me, 2); m.stride.still(st.time); continue; }
    if (st.time < next) continue;
    k++; next = st.time + 2.6 + 1.7 * ((k * 7) % 5) / 4;
    if (k % 4 === 1) m.face(m.other ? m.other.stride.here : null, -2); else if (k % 4 === 2) { m.face({ chest: 14, head: 38, up: 7 }); } else if (k % 4 === 3) { m.face(st.me, 0); if (!m.at) m.do('collar', 3.4); } else m.face({ chest: -4, head: -10, up: -14 });
  }
}
const onPoint = (s: number): { x: number; z: number } => { const [x, z] = onWay(s, 0); return { x, z }; };
const near = (m: Man, r: number): boolean => { const h = m.stride.here; return Math.hypot(h.x - m.stage.me.x, h.z - m.stage.me.z) < r; };

/** Dantes: treads the way towards the viewer, back, and once more over the middle, then stays at his own place */
export function* joining(m: Man, past: () => number): Story {
  const st = m.stage; m.room = 3.2; m.patience = .4;
  /* till then he stamps his feet and breathes into his hands, half an eye on the other */
  m.do('warm', 3.4); m.face(null, 0);
  for (let k = 0; past() >= 7.7; k++) {
    yield* m.wait(2.3 + (k % 3) * .7, () => past() < 7.7);
    if (k % 3 === 0) yield* m.stamp(2); else if (k % 3 === 1) { m.face(m.other?.stride.here ?? null, 0); m.do('rub', 2.4); } else { m.face({ chest: 16, head: 34, up: 6 }); m.do('warm', 2.8); }
  }
  m.face(null);
  yield* m.go(...at(8.6, -.12), .92);
  m.face(near(m, 3.4) ? st.me : m.other?.stride.here ?? null, 2); m.do('rub', 1.7); yield* m.wait(1.9); m.face(null);
  yield* m.go(...at(7.7, .10), .92);
  /* the other comes back along the way: he steps off it into the whole snow, looks at the light from under his hand, lets him by, and treads on */
  yield* m.go(...at(6.9, 1.55), .9, .22);
  m.face({ chest: 20, head: 42, up: 11 }); m.do('shade', 2.1); yield* m.wait(2.7); m.face(null);
  yield* m.turn(onPoint(6.2)); m.do('warm', 3);
  yield* m.wait(24, () => { m.face(m.other?.stride.here ?? null, 0); return past() > 8.4; });
  m.face(null);
  yield* m.go(...at(6.6, .05), .9);
  yield* m.go(...at(1.2, -.08), .95);
  m.do('rub', 2.2); yield* m.wait(1.5); m.face({ chest: 14, head: 44, up: 12 }); yield* m.wait(2.4); m.face(null);
  yield* m.go(...at(6.4, .10), .95);
  m.do('warm', 2.6); yield* m.stamp(2); yield* m.wait(1.2);
  yield* m.back();
  yield* treading(m);
}

/** how far along the way a man is */
export const reached = (m: Man) => (): number => { const h = m.stride.here; return along(h.x, h.z)[0]; };

/** what those on foot go round: trunks, the drift and the man on it, the coats */
export const stones = (trees: readonly Round[], pushkin: [number, number], laid: () => boolean, coat: Round, second: Round) => (): Round[] => [...trees, { x: pushkin[0], z: pushkin[1], r: .72 }, second, ...(laid() ? [coat] : [])];

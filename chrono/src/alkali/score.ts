import type { Pool } from './pool';
import { ease, rest, type Moment } from './pose';

/* The work as it goes: what the hand has done and what the metal does of itself. No page in it (tests/alkali.test.ts): the page tells
   it where the pointer is, it tells the page what to draw and which sounds have just begun. */
export type Cue = 'cut' | 'tile' | 'click' | 'glass' | 'drop' | 'drop2' | 'pop';
export type Phase = 'cut' | 'free' | 'ready' | 'lift' | 'over' | 'fall' | 'run' | 'calm' | 'back';
export interface World { pool: Pool; feed(dt: number, x: number, y: number, vx: number, vy: number, r: number, heat: number): void; cue(c: Cue, loud?: number): void }
const near = (a: number, b: number, dt: number, rate: number): number => b + (a - b) * Math.exp(-dt * rate);
const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const RUN = 11, R0 = .0039, SHORE = .0835;

/** Density in g/cm³ and melting point in °C: RSC periodic table, elements 11 and 19.
 * The other parameters are reconstruction controls, not measured reaction rates:
 * sodium sets the pace, potassium runs through the same scene in six seconds. */
export interface Alkali {
  readonly density: number; readonly melting: number;
  readonly reaction: number; readonly softness: number; readonly tarnishSeconds: number;
}
export const SODIUM: Alkali = { density: .97, melting: 97.8, reaction: 1, softness: 1, tarnishSeconds: 8.5 };
export const POTASSIUM: Alkali = { density: .89, melting: 63.5, reaction: RUN / 6, softness: 1.5, tarnishSeconds: 1.4 };

export class Score {
  /** A faster reaction releases heat sooner. A lighter piece needs less
   * energy to melt and accelerates more for the same gas thrust. */
  private readonly thrust: number;
  private readonly meltTime: number;
  private readonly ignites: boolean;
  private movingShield = false;
  private contact = 0;
  shield = 0; flame = 0;
  constructor(readonly metal: Alkali = SODIUM) {
    this.thrust = metal.reaction * SODIUM.density / metal.density;
    this.meltTime = .75 * (metal.melting / SODIUM.melting) / this.thrust;
    // In this reconstruction rapid gas evolution ignites the hydrogen.
    this.ignites = metal.reaction > 1.5;
  }
  readonly m: Moment = rest();
  phase: Phase = 'cut';
  /** seconds in this phase, seconds since the hand last did anything */
  since = 0; idle = 0;
  /** what the hand asks: the edge's depth 0..1; the lowering 0..1; the place across */
  want = 0; lower = 0; across = 0;
  /** how loud the metal is, 0..1; how many times it has been done */
  heat = 0; rounds = 0;
  /** how far to the sides the eyes can follow: a standing phone sees less of the dish */
  wide = SHORE;
  private held = false; private spin = 1.1; private vx = 0; private vy = 0; private fallen = 0; private turn = 0; private last = 0;
  private seed = 1869;
  private rnd(): number { return ((this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0) / 4294967296); }
  private go(p: Phase): void { this.phase = p; this.since = 0; }

  grab(): void { this.held = true; this.idle = 0; if (this.phase === 'ready') this.go('lift'); }
  /** The handle owns the entire gesture, even when it reaches the stop.
   * Only a new grip can lower the tweezers. */
  private lowerShield(amount: number): boolean {
    if (!this.ignites || (!this.movingShield && this.shield === 1)) return false;
    this.movingShield = true;
    this.shield = clamp(this.shield + amount);
    return true;
  }
  /** the hand moves by this share of the screen's height; right is positive, down is positive */
  move(dx: number, dy: number): void {
    this.idle = 0; if (!this.held) return;
    if (this.phase === 'cut') this.want = clamp(this.want + dy * 3.1 * this.metal.softness);
    if (this.phase === 'over' && !this.lowerShield(dy * 4)) {
      this.lower = clamp(this.lower + dy * 3.2);
      const limit = this.ignites ? this.wide : SHORE;
      this.across = clamp(this.across + dx * .16, Math.max(-.045, .012 - limit), Math.min(.045, .012 + limit));
    }
  }
  release(): void {
    this.held = false; this.idle = 0;
    if (this.movingShield) { this.movingShield = false; return; }
    if (this.phase === 'over' && this.lower > .72) this.let();
  }
  /** a key does what the hand does */
  press(dt: number): void {
    this.idle = 0;
    if (this.phase === 'cut') this.want = clamp(this.want + dt * .55 * this.metal.softness);
    if (this.phase === 'ready') this.go('lift');
    if (this.phase === 'over' && !this.lowerShield(dt * 1.25)) {
      this.lower = clamp(this.lower + dt * .8);
      if (this.lower >= 1) this.let();
    }
  }
  private let(): void {
    if (!this.ignites || this.shield === 1 && !this.movingShield) this.go('fall');
  }
  /** a finger on the water */
  touch(x: number, y: number, vx: number, vy: number, w: World): void {
    this.idle = 0; const fast = Math.min(.5, Math.hypot(vx, vy)); w.pool.push(x, y, -(.00012 + .0010 * fast), .0058);
    const b = this.m.ball; if (!b) return; const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 1e-3, k = Math.exp(-((d / .022) ** 2)) * (.05 + fast * .55); this.vx += dx / d * k; this.vy += dy / d * k;
    // A stream of pointer events cannot add unlimited momentum to the drop.
    if (this.ignites) {
      const speed = Math.hypot(this.vx, this.vy), limit = .32;
      if (speed > limit) { this.vx *= limit / speed; this.vy *= limit / speed; }
      if (this.vy < 0) this.vy *= ease((b.y + .013) / .023);
      if (b.x * this.vx > 0) this.vx *= ease((this.wide - Math.abs(b.x)) / .018);
    }
  }

  step(dt: number, w: World): void {
    const m = this.m; m.time += dt; this.since += dt; this.idle += dt; const s = this.since;
    if (m.cut >= 1) { m.age += dt / this.metal.tarnishSeconds; m.pieceAge += dt / this.metal.tarnishSeconds; }
    m.near = near(m.near, this.phase === 'run' || this.phase === 'calm' ? (this.ignites ? .72 : 1) : this.phase === 'fall' ? .6 : this.phase === 'over' ? .45 * this.lower : 0, dt, 1.5);
    /* the eyes follow what floats: lazily when it is before them, quickly when it is about to leave */
    { const b = m.ball, tx = b ? b.x + this.vx * .22 : m.afloat > 0 ? m.float[0] : 0, ty = b ? b.y + this.vy * .22 : m.afloat > 0 ? m.float[1] : 0, dx = tx - m.gaze[0], dy = ty - m.gaze[1], k = Math.min(1, dt * (1.1 + 90 * Math.max(0, Math.hypot(dx, dy) - .014))); m.gaze[0] += dx * k; m.gaze[1] += dy * k; }
    switch (this.phase) {
      case 'cut': {
        if (m.away > 0 || m.knife > 0) { m.away = Math.max(0, m.away - dt / .9); m.knife = Math.max(0, m.knife - dt / 1.1); if (m.knife > .04) { this.want = 0; break; } m.knife = 0; }
        /* left alone it shows itself, slowly, and gives the knife back at the first touch */
        if (!this.ignites && !this.held && this.idle > 4.5) this.want = clamp(this.want + dt * .24);
        const was = m.cut; if (this.want > 0) { const pull = this.want - m.cut; m.cut += clamp(pull * 7, 0, .95) * dt * (1.15 - .35 * m.cut) * this.metal.softness; }
        if (this.want > .93 && m.cut > .93) m.cut += dt * .9;
        if (was < .02 && m.cut >= .02) w.cue('cut');
        if (m.cut >= 1) { m.cut = 1; w.cue('tile', .6); m.pieceAge = 0; m.age = 0; this.turn = 1.6; this.fallen = 0; this.go('free'); }
        break;
      }
      case 'free': {
        if (this.fallen < 1 || Math.abs(this.turn) > .02) { this.turn += (26 + 20 * this.fallen) * dt; this.fallen += this.turn * dt; if (this.fallen >= 1) { this.fallen = 1; if (this.turn > 2) w.cue('click', .22); this.turn = this.turn > 1.2 ? -this.turn * .17 : 0; } }
        m.tip = clamp(this.fallen);
        const was = m.knife; m.knife = clamp((s - .16) / .85); if (was < 1 && m.knife >= 1) m.knife = 1;
        m.hold = s < .8 ? 1 - ease((s - .35) / .35) : ease((s - 1.62) / .22); m.reach = clamp((s - .55) / 1.05);
        if (this.last < 1.74 && s >= 1.74) w.cue('click', .5); this.last = s;
        if (s > 1.95) { this.last = 0; this.go('ready'); if (this.held) this.go('lift'); }
        break;
      }
      case 'ready': if (!this.ignites && this.idle > 2.6 && s > 1.2) this.go('lift'); break;
      case 'lift': m.carry = m.look = clamp(s / 2.0); m.bead = ease((s - .9) / 1.8); if (s >= 2.0) { this.lower = 0; this.across = 0; this.go('over'); } break;
      case 'over': {
        m.bead = Math.min(1, m.bead + dt * .5);
        if (!this.ignites && !this.held && this.idle > 3.2) { this.lower = clamp(this.lower + dt * .55); if (this.lower >= 1) this.let(); }
        m.carry = 1 + near(m.carry - 1, this.lower, dt, 9); m.aim = near(m.aim, this.across, dt, 9);
        /* the bead lets go before the metal does */
        if (m.beadFall <= 0 && m.bead >= 1 && s > 1.1) m.beadFall = 1e-4;
        if (m.beadFall > 0 && m.beadFall < 1) { this.last += 9.8 * dt; m.beadFall += this.last * dt; const z = this.height(); if (m.beadFall > z) { w.pool.push(this.x(), this.y(), -.0011, .0036); w.cue('drop'); m.beadFall = 1; m.bead = 0; this.last = 0; } }
        break;
      }
      case 'fall': {
        m.carry = 1 + near(m.carry - 1, 1, dt, 14); m.aim = near(m.aim, this.across, dt, 14);
        m.hold = 1 - ease((s - .10) / .12); if (s > .30) m.away = clamp((s - .30) / .8);
        if (s > .17 && m.afloat <= 0) {
          this.fallen = m.fall <= 0 ? .02 : this.fallen + 9.8 * dt; m.fall += this.fallen * dt;
          if (m.fall > .0112) { m.float = [-.012 + m.aim, -.018]; m.afloat = .001; w.pool.push(m.float[0], m.float[1], -.0030, .0066); w.cue('drop2', 1); this.vx = .02 * this.thrust; this.vy = .045 * this.thrust; }
        }
        if (m.afloat > 0) {
          const t = m.afloat = Math.min(1, m.afloat + dt / .22); m.melt = clamp(m.melt + dt / this.meltTime * t); this.heat = near(this.heat, .8, dt, 3 * this.thrust);
          if (this.ignites) { this.contact += dt; this.flame = ease(this.contact / .08); }
          m.float[0] += this.vx * dt * .5; m.float[1] += this.vy * dt * .5; w.pool.push(m.float[0], m.float[1], -.00010 * (1 + this.rnd()), .0050); w.feed(dt, m.float[0], m.float[1], this.vx, this.vy, R0 * 1.1, this.heat);
          if (m.melt >= 1) { m.ball = { x: m.float[0], y: m.float[1], r: R0, heat: 1 }; this.spin = 1.4; this.go('run'); }
        }
        break;
      }
      case 'run': {
        const b = m.ball!, left = 1 - s * this.metal.reaction / RUN; if (m.away < 1) m.away = clamp(m.away + dt / .8);
        if (this.ignites) this.flame = ease(left / .055) * (.87 + .09 * Math.cos(s * 15) + .04 * Math.sin(s * 33));
        if (left <= 0) {
          if (this.ignites) m.float = [b.x, b.y];
          m.ball = null; this.heat = 0; w.pool.push(b.x, b.y, -.0016, .0046); w.cue('pop', .7); this.go('calm'); break;
        }
        b.r = R0 * Math.cbrt(clamp(left * 1.05)); this.heat = near(this.heat, .55 + .45 * Math.sin(m.time * 2.3) ** 2, dt, 3); b.heat = this.heat;
        /* the gas pushes it from one side and then another; the walls and the water's slope turn it */
        const n = 3, h = dt / n;
        for (let i = 0; i < n; i++) {
          this.spin += (this.rnd() - .5) * 26 * h + (1.3 + 1.1 * Math.sin(m.time * .9)) * h * this.thrust; const push = (.30 + .34 * this.rnd() * this.heat) * this.thrust, r = Math.hypot(b.x, b.y) || 1e-4, [gx, gy] = w.pool.slope(b.x, b.y);
          this.vx += (Math.cos(this.spin) * push - gx * 1.9 - this.vx * 2.5) * h; this.vy += (Math.sin(this.spin) * push - gy * 1.9 - this.vy * 2.5) * h;
          const wall = Math.max(0, r - (SHORE - .016)); this.vx -= b.x / r * wall * 190 * h; this.vy -= b.y / r * wall * 190 * h;
          /* not under the near wall, where the eyes can't go */
          const nearBank = this.ignites ? .006 : -.016;
          this.vy += Math.max(0, nearBank - b.y) * 110 * h * this.thrust;
          this.vx -= Math.sign(b.x) * Math.max(0, Math.abs(b.x) - this.wide + .014) * 130 * h * this.thrust;
          b.x += this.vx * h; b.y += this.vy * h; const q = Math.hypot(b.x, b.y); if (q > SHORE) { const nx = b.x / q, ny = b.y / q, v = this.vx * nx + this.vy * ny; b.x = nx * SHORE; b.y = ny * SHORE; if (v > 0) { this.vx -= 1.6 * v * nx; this.vy -= 1.6 * v * ny; } }
        }
        const v = Math.hypot(this.vx, this.vy); w.pool.push(b.x, b.y, -(.00005 + .0022 * v) * (dt * 60) * (.3 + this.rnd()), b.r * 1.2); w.pool.mark(b.x, b.y, dt * 9, b.r * 1.5);
        w.feed(dt, b.x, b.y, this.vx, this.vy, b.r, this.heat);
        break;
      }
      case 'calm': if (s > 4.2) {
        /* the tile is out of sight now: the stick is turned to a grey end, the tools lie aside */
        const { time, near: n, gaze } = m; Object.assign(m, rest(), { time, near: n, gaze, look: 1, away: 1, knife: 1 }); this.want = this.lower = this.across = this.last = 0; this.rounds++; this.go('back');
      } break;
      case 'back':
        if (this.ignites) this.shield = 1 - ease(s / 1.1);
        m.look = 1 - clamp(s / 2.2);
        if (s >= 2.2) { m.look = 0; this.contact = 0; this.idle = 0; this.go('cut'); }
        break;
    }
  }
  private x(): number { return -.012 + this.m.aim; }
  private y(): number { return -.125 + .107 * ease(this.m.carry - 1); }
  private height(): number { return .046 * (1 - ease(this.m.carry - 1)) + .009; }
}

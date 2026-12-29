import * as T from 'three';

/* The viewer's own feet and head. Page axes: x along the window wall's normal, −z away down the hall. */
type Box = [number, number, number, number];           // x0, z0, x1, z1
const HALL: Box = [-.42, -7.55, 8.74, .92];
/** the study before the far wall, and its doorway (tools/lomonosov/study.py) */
const STUDY: Box = [-.60, -10.70, 4.70, -8.42], DOORWAY: Box = [2.96, -9.2, 3.84, -7.0], OUT = new T.Vector2(3.4, -7.05), IN = new T.Vector2(3.4, -8.75);
const SOLID: Box[] = [
  [-.70, -1.98, .40, -.10],                            // the table
  [2.56, -5.53, 5.76, -1.25],                          // the hearth
  [-.64, -3.85, -.10, -2.25],                          // the bench with crucibles
  [1.47, .22, 3.65, 1.13],                             // the coal box
  [4.00, .55, 5.70, 1.13],                             // firewood
  [7.62, -7.12, 8.60, -5.26],                          // the second table
  [8.18, -1.10, 8.96, 1.13],                           // the bench of three arshins
  [-.62, -5.62, -.06, -4.42],                          // the black board on its easel
  [2.36, -8.0, 2.88, -7.12],                           // the steps before the shelves
  [.62, -10.74, 1.98, -9.98],                          // the study's desk
  [2.96, -10.74, 4.28, -10.42],                        // its books
  [2.62, -10.0, 2.94, -8.40],                          // the leaf of its door
];
const ROUND: [number, number, number][] = [[.485, -.735, .23], [1.55, -3.1, .27], [8.52, -3.05, .33], [.98, .77, .30], [-.5, .88, .2], [2.20, -5.02, .26], [1.22, -9.68, .27]];
const BODY = .19, TALL = 1.62;
/** where one stands to work, and how high the head is, bent over the table */
export interface Place { x: number; z: number; yaw: number; pitch: number; high: number; /** the floor round it from which the hands reach: x0, z0, x1, z1 */ near: Box }
export const DESK: Place = { x: .02, z: .20, yaw: 0, pitch: -.585, high: 1.42, near: [-9, -2.3, .75, .55] };
/** before the forge on the hearth, the glass experiment of 1752 */
export const HEARTH: Place = { x: 2.25, z: -2.15, yaw: -Math.PI / 2, pitch: -.77, high: 1.50, near: [1.75, -3.0, 2.45, -1.35] };

export class Walk {
  readonly eye: T.Vector3;
  yaw: number; pitch: number;
  constructor(readonly seat: Place = DESK) { this.eye = new T.Vector3(seat.x, seat.high, seat.z); this.yaw = seat.yaw; this.pitch = seat.pitch; this.high = seat.high; this.body = new T.Vector2(seat.x, seat.z); }
  /** the small turn of the eyes after the pointer */
  gx = 0; gy = 0;
  private tx = 0; private ty = 0;
  private readonly v = new T.Vector2(); private bob = 0; private high: number;
  readonly keys = new Set<string>();
  private goal: T.Vector2 | null = null; private stuck = 0;
  private near = 0; private nearTo = 0; private nearing = 0;
  readonly aim = new T.Vector3();                      // what the wheel leans towards
  readonly body: T.Vector2;
  /** how far the shoulder of a reaching arm has pulled the body after it */
  readonly pull = new T.Vector3();
  moving = 0;
  /** a start at a sudden noise, 1 to 0 */
  shock = 0;

  look(dx: number, dy: number): void { this.face = null; this.yaw -= dx; this.pitch = Math.max(-1.12, Math.min(.72, this.pitch - dy)); }
  glance(x: number, y: number): void { this.tx = x; this.ty = y; }
  /** the head goes to it by itself, as far as `k`, and back with `lean(-1)` */
  heed(at: T.Vector3, k: number, stop = .40): void { this.aim.copy(at); this.stop = stop; this.nearTo = Math.max(this.nearTo, k); }
  /** the head goes a little aside so as to see past its own arm, metres to the right */
  aside = 0; past = 0; private passing = 0;
  /** how near the eyes come to what is looked at */
  private stop = .40;
  lean(d: number): void { this.nearTo = Math.max(0, Math.min(1, this.nearTo + d)); }
  get leaning(): number { return this.near; }
  get going(): boolean { return this.goal !== null; }
  /** goes there and turns to what it went for */
  walkTo(x: number, z: number, face: T.Vector3 | 'desk' | null = null): void { this.stuck = 0; this.reached = false;
    /* the table with the brazier beside it is walked round by its open side, a step from the hearth */
    const b = this.body, near = b.y > -.3 && b.x < .75, there = z > -.3 && x < .75;
    this.way = near === there ? [] : near ? [new T.Vector2(1.02, .08)] : [new T.Vector2(1.06, Math.max(-2.25, Math.min(b.y, -.5))), new T.Vector2(1.02, .08)];
    if (near && !there && z < -2.3) this.way.push(new T.Vector2(1.06, -2.25));
    /* from behind the hearth to its front: round its nearer end */
    if (this.seat === HEARTH && b.x > 2.5 && x < 2.5) { if (b.x > 5.8) this.way.push(new T.Vector2(6.05, b.y > -3.4 ? -.95 : -5.85)); this.way.push(new T.Vector2(2.2, b.y > -3.4 ? -.95 : -5.85)); }
    /* to the study and back only by its door */
    const DEEP = -7.9;
    if (b.y > DEEP && z < DEEP) this.way.push(OUT.clone(), IN.clone()); else if (b.y < DEEP && z > DEEP) this.way.unshift(IN.clone(), OUT.clone());
    this.way.push(new T.Vector2(x, z));
    this.goal = this.way.shift()!;
    this.face = face === 'desk' ? face : face?.clone() ?? null; }
  private way: T.Vector2[] = [];
  /** whether the last walk came to its end, and did not stop against something */
  reached = false;
  private face: T.Vector3 | 'desk' | null = null;
  /** on the way back to one's place */
  get homing(): boolean { return this.face === 'desk'; }
  /** at one's place, the eyes on the table */
  seated(): boolean { const s = this.seat, a = this.yaw - s.yaw; return Math.abs(this.body.x - s.x) < .45 && Math.abs(this.body.y - s.z) < .35 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .85 && this.pitch < .12; }
  atTable(): boolean { const [x0, z0, x1, z1] = this.seat.near, b = this.body; return b.x > x0 && b.x < x1 && b.y > z0 && b.y < z1; }
  free(p: T.Vector2): void {
    /* in the hall, in the doorway or in the study: whichever is nearest */
    let far = Infinity, x = p.x, y = p.y;
    for (const [x0, z0, x1, z1] of [HALL, DOORWAY, STUDY]) {
      const a = Math.max(x0 + BODY, Math.min(x1 - BODY, p.x)), b = Math.max(z0 + BODY, Math.min(z1 - BODY, p.y)), d = Math.hypot(a - p.x, b - p.y);
      if (d < far) { far = d; x = a; y = b; }
    }
    p.set(x, y);
    for (const [x0, z0, x1, z1] of SOLID) {
      const a = p.x - (x0 - BODY), b = x1 + BODY - p.x, c = p.y - (z0 - BODY), d = z1 + BODY - p.y;
      if (a <= 0 || b <= 0 || c <= 0 || d <= 0) continue;
      const m = Math.min(a, b, c, d);
      if (m === d) p.y = z1 + BODY; else if (m === b) p.x = x1 + BODY; else if (m === c) p.y = z0 - BODY; else p.x = x0 - BODY;
    }
    for (const [x, z, r] of ROUND) { const dx = p.x - x, dz = p.y - z, l = Math.hypot(dx, dz), R = r + BODY; if (l < R && l > 1e-4) { p.x = x + dx / l * R; p.y = z + dz / l * R; } }
  }
  step(dt: number, t: number, still = false): void {
    const k = this.keys, on = (...c: string[]): number => c.some((x) => k.has(x)) ? 1 : 0;
    let f = on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown'), s = on('KeyD') - on('KeyA');
    this.yaw += (on('ArrowLeft') - on('ArrowRight')) * dt * 1.7;
    if (f || s) this.goal = null;
    if (f || s) this.face = null;
    /* leaving the table one lifts the eyes from it */
    if ((f || s) && this.pitch < -.16 && (this.seat !== DESK || this.body.y - DESK.z > -.6) && Math.hypot(this.body.x - this.seat.x, this.body.y - this.seat.z) < 2) this.pitch += (-.14 - this.pitch) * (1 - Math.exp(-dt * 1.6));
    if (this.face && (this.way.length < 1 || this.face !== 'desk')) {
      const d = this.face === 'desk' ? null : this.face, yaw = d ? Math.atan2(this.body.x - d.x, this.body.y - d.z) : this.seat.yaw;
      const pitch = d ? Math.max(-1, Math.min(.5, Math.atan2(d.y - this.high, Math.hypot(d.x - this.body.x, d.z - this.body.y)))) * .85 : this.seat.pitch;
      const turn = Math.atan2(Math.sin(yaw - this.yaw), Math.cos(yaw - this.yaw)), e = 1 - Math.exp(-dt * 3.2);
      this.yaw += Math.max(-2.2 * dt, Math.min(2.2 * dt, turn * e)); this.pitch += Math.max(-1.4 * dt, Math.min(1.4 * dt, (pitch - this.pitch) * e));
      if (!this.goal && Math.abs(turn) < .01 && Math.abs(pitch - this.pitch) < .01) this.face = null;
    }
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    let wx = 0, wz = 0;
    if (this.goal) {
      const dx = this.goal.x - this.body.x, dz = this.goal.y - this.body.y, l = Math.hypot(dx, dz);
      if (this.stuck > .5) { this.goal = null; this.way = []; this.reached = l < .35; }
      else if (l < (this.way.length ? .30 : .05)) { this.goal = this.way.shift() ?? null; this.reached = !this.goal; wx = dx / Math.max(l, .1); wz = dz / Math.max(l, .1); }
      else { const q = this.way.length ? 1 : Math.min(1, l / .45); wx = dx / l * q; wz = dz / l * q; }
    } else { const l = Math.hypot(f, s) || 1; f /= l; s /= l; wx = -sin * f + cos * s; wz = -cos * f - sin * s; }
    const pace = on('ShiftLeft', 'ShiftRight') ? 2.1 : 1.15, a = 1 - Math.exp(-dt * 7);
    this.v.x += (wx * pace - this.v.x) * a; this.v.y += (wz * pace - this.v.y) * a;
    const was = this.body.clone();
    this.body.x += this.v.x * dt; this.body.y += this.v.y * dt;
    this.free(this.body);
    const went = was.distanceTo(this.body) / Math.max(dt, 1e-4);
    if (this.goal && went < .08) this.stuck += dt; else this.stuck = 0;
    this.moving += (Math.min(1, went / 1.1) - this.moving) * a;
    this.bob += went * dt * 7.4;
    /* over the table one bends a little; elsewhere one stands up */
    const desk = this.atTable() ? 1 : 0, high = this.seat.high * desk + TALL * (1 - desk);
    this.shock *= Math.exp(-dt * 5);
    this.high += (high - this.high) * (1 - Math.exp(-dt * 3));
    /* the head too gathers speed and loses it */
    { const o = 4.6; this.nearing += ((this.nearTo - this.near) * o * o - 2 * o * this.nearing) * Math.min(dt, .05); this.near = Math.max(0, Math.min(1, this.near + this.nearing * dt)); }
    if (this.moving > .3 && this.nearTo > 0) this.nearTo = Math.max(0, this.nearTo - dt * 1.5);
    const g = 1 - Math.exp(-dt * 4.5);
    this.gx += (this.tx - this.gx) * g; this.gy += (this.ty - this.gy) * g;
    const breath = still ? 0 : .0017 * Math.sin(t * 1.35);
    this.eye.set(this.body.x + Math.cos(this.yaw) * Math.sin(this.bob * .5) * .010 * this.moving, this.high + breath + Math.abs(Math.sin(this.bob * .5)) * .018 * this.moving, this.body.y);
    this.eye.addScaledVector(this.pull, this.seat === HEARTH ? .48 : .34);
    { const o = 4; this.passing += ((this.aside - this.past) * o * o - 2 * o * this.passing) * Math.min(dt, .05); this.past += this.passing * dt; } this.eye.x += Math.cos(this.yaw) * this.past; this.eye.z -= Math.sin(this.yaw) * this.past;
  }
  /** the view, with the eyes' own small turn and the lean towards `aim` */
  place(camera: T.PerspectiveCamera): void {
    const yaw = this.yaw - this.gx * .13, pitch = this.pitch - this.gy * .085;
    camera.position.copy(this.eye);
    const s = this.shock;                              // the head goes back a little and comes to rest
    camera.rotation.set(pitch + s * .035 * Math.cos(s * 9), yaw - s * .018, s * .006 * Math.sin(s * 14), 'YXZ');
    camera.position.y += s * .008; camera.position.z += s * .02;
    if (this.near > .001) {
      const d = this.aim.clone().sub(this.eye), l = d.length(), go = Math.max(0, l - this.stop) * this.near;
      camera.position.addScaledVector(d.normalize(), go);
      const m = new T.Matrix4().lookAt(camera.position, this.aim, camera.up);
      camera.quaternion.slerp(new T.Quaternion().setFromRotationMatrix(m), this.near * .8);
    }
  }
}

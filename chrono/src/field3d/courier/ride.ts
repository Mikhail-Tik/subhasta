import { softness } from './footing';
import { Water, Crossings } from './crossings';
import { footing, limits, town, ease, yardDistance } from './way';
import { trees, supplies, railPosts, walls } from './scenery';
import { Reactions } from './reactions';
import { byReach, Passage, Queue, roadOffset } from './formation';
import { surfaceHeight, woodland } from './land';

export const headings = { walk: 1, trot: 2, gallop: 3 } as const;
export type Gait = keyof typeof headings;
export type Obstacle = readonly [x: number, z: number, radius: number, tall?: boolean | 1];
export const origin = { x: -1.15, z: 0, yaw: -1.76 };
export const mountTime = 2.16;
export const tick = 1 / 120;
const tau = Math.PI * 2;
const pace = [0, 1.42, 3.18, 5.84];
const frequency = [1.04, 1.04, 1.54, 1.91];
const duty = [1, .632, .455, .263];
// Fore A, fore B, hind A, hind B. A is the horse's right side.
// Four separate beats, two diagonal pairs, four unequal beats and suspension.
const beats = [[0, .5, .75, .25], [0, .5, .75, .25], [0, .5, .5, 0], [.537, .326, .15, 0]];
export const legNames = ['ForeA', 'ForeB', 'HindA', 'HindB'];
export const smooth = (x: number) => {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
};
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
const approach = (v: number, x: number, d: number) => v + Math.min(d, Math.max(-d, x - v));

export const trunks: Obstacle[] = woodland.map(({ x, z, w }) => [x, z, .13 + .067 * w, true]);
for (const tree of trees) trunks.push([tree.x,tree.z,tree.r + .04,true]);
trunks.push(...walls);
export const highObjects = trunks.slice();
trunks.push(...supplies, ...railPosts);
const byBank = new Map<number, Obstacle[]>();
for (const tree of trunks) {
  const ix = Math.floor(tree[0] / 8), iz = Math.floor(tree[1] / 8);
  for (let x = ix - 1; x <= ix + 1; x++) for (let z = iz - 1; z <= iz + 1; z++) {
    const key = x + 1024 * z;
    if (!byBank.has(key)) byBank.set(key, []);
    byBank.get(key)!.push(tree);
  }
}
export function canStand(x: number, z: number, yaw: number, items: readonly Obstacle[]) {
  const sx = Math.sin(yaw), sz = Math.cos(yaw);
  for (let i = 0; i < items.length; i++) {
    const item = items[i], dx = x - item[0], dz = z - item[1];
    if (Math.abs(dx) > 1.7 + item[2] || Math.abs(dz) > 1.7 + item[2]) continue;
    const u = Math.max(-.685, Math.min(item[3] ? 1.245 : .71, dx * sx + dz * sz));
    if ((dx - u * sx) ** 2 + (dz - u * sz) ** 2 < (.347 + item[2]) ** 2) return false;
  }
  return true;
}

function foot(i: number) {
  const side = i % 2 ? -.15 : .15;
  const z = [-.6906, -.4393, .7649, .4423][i];
  const x0 = origin.x + Math.cos(origin.yaw) * side + Math.sin(origin.yaw) * z;
  const z0 = -Math.sin(origin.yaw) * side + Math.cos(origin.yaw) * z;
  return {
    x: x0, y: surfaceHeight(x0, z0), z: z0, yaw: origin.yaw, side, rest: z,
    hit: {x:x0,y:0,z:z0,t:-1,wet:0},
    ox: x0, oz: z0, oy: 0, oa: origin.yaw, arc: 0, planted: true, lift: 0,
  };
}
export type Hoof = ReturnType<typeof foot>;

// Both interactive input and replay use the same fixed steps. During support
// the anchor is never recomputed from the saddle, even while braking or turning.
export class Ride {
  x = origin.x;
  z = origin.z;
  yaw = origin.yaw;
  speed = 0;
  urgency = 1;
  trot = 1;
  care = 1;
  listen = 0;
  delivery = 0;
  turn = 0;
  gait = 0;
  cycle = 0;
  elapsed = 0;
  blend = 0;
  lift = 0;
  roll = 0;
  pitch = 0;
  seat = 0;
  lean = 0;
  hands = 0;
  blocked = false;
  arrival = 0;
  exertion = 0;
  breathingOut = 0;
  breath = 0;
  distance = 0;
  surface: ReturnType<typeof footing> = 'grass';
  impacts = 0;
  lastSoil = 0;
  stoppedAt = 0;
  readonly encounters = new Crossings();
  readonly water = new Water();
  thirst = 0;
  readonly reactions = new Reactions();
  readonly feet = [foot(0), foot(1), foot(2), foot(3)];
  // When the reins change hands the horse and the man keep separate
  // footprints. A passing cart also has to leave room for the dismount.
  readonly beside = { x: 0, z: 0, side: 0 };
  readonly passage: Passage;
  readonly queue=new Queue();
  private readonly localObjects: ReturnType<typeof byReach>;
  private traffic: readonly Obstacle[] = [];
  constructor(readonly obstacles: readonly Obstacle[], public columnTime = 2 + mountTime) {
    this.localObjects = byReach(obstacles, 1.7);
    this.passage = new Passage(obstacles, trunks);
  }
  clear(x: number, z: number, yaw: number) {
    const near = byBank.get(Math.floor(x / 8) + 1024 * Math.floor(z / 8));
    return limits(x, z) && canStand(x, z, yaw, this.localObjects(x)) && canStand(x, z, yaw, this.traffic)
      && (x<580 || canStand(x,z,yaw,this.queue.discs))
      && (!near || canStand(x, z, yaw, near));
  }

  private clearance(x: number, z: number, items: readonly Obstacle[]) {
    for (const [a, b, radius] of items) {
      if ((x - a) ** 2 + (z - b) ** 2 < (radius + .335) ** 2) return false;
    }
    return true;
  }

  landing() {
    if (this.speed || this.turn || this.feet.some(f => !f.planted)) return false;
    const dx = Math.cos(this.yaw), dz = -Math.sin(this.yaw);
    for (const side of [1, -1]) {
      const x = this.x + .73 * side * dx + .42 * dz;
      const z = this.z + .73 * side * dz - .42 * dx;
      if (!this.clearance(x, z, this.obstacles) || !this.clearance(x, z, this.traffic)
        || (x>580&&!this.clearance(x,z,this.queue.discs)) || !this.clearance(x, z, trunks)) continue;
      this.beside.x = x; this.beside.z = z; this.beside.side = side;
      return true;
    }
    return false;
  }

  step(target: number, steer: number) {
    this.elapsed += tick;
    this.queue.step(this,tick);
    this.traffic = this.passage.advance(this, tick);
    this.columnTime += tick;
    // The rider may no longer steer, but the horse must finish settling.
    // Freezing the last braking roll here carried it all the way through
    // a dismount, only releasing it when the rider was back in the saddle.
    if (this.beside.side) target = steer = 0;
    this.surface = footing(this.x, this.z);
    const far = ease(34, 65, this.x);
    let fatigue = this.gait === 3 ? .0063 : this.gait === 2 ? .0006 : this.gait ? -.0038 : -.013;
    // Only the open road permits a sustained fast gallop. Work comes
    // from the actual stride, so asking for speed on the bridge costs
    // nothing extra. Easing the reins lets him catch his breath in trot.
    if (this.urgency > 1) {
      if (this.gait === 3) fatigue += .0041 * Math.max(0, this.speed - 6.2);
      if (this.gait === 2) fatigue -= .0096 * ease(.08, .30, this.exertion);
      if (this.exertion > .96) this.breathingOut = 13;
      if (this.breathingOut > 0) {
        this.breathingOut = Math.max(0, this.breathingOut - tick);
        // Cap the request, preserving both the brake and the natural
        // deceleration through trot. The rider can still turn or dismount.
        target = Math.min(1, target);
        fatigue -= .033;
      }
    }
    this.exertion = Math.min(1, Math.max(0, this.exertion + tick * fatigue));
    this.water.step(this,tick);
    this.encounters.advance(this,tick);
    const scent = ease(30,4,yardDistance(this.x,this.z)) * ease(.26,.6,this.exertion);
    this.thirst = approach(this.thirst, this.water.served ? 0 : scent, tick*.74);
    this.breath += tick * (1 + this.exertion * .92);
    const resistance = this.surface === 'grass' ? .114 : this.surface === 'wood' ? .28 : .012;
    const rate = 1 - far * (resistance + this.exertion * .086);
    const limit = Math.sqrt(Math.max(0, 9 * (town - this.x))) + (Math.sin(this.yaw) > -.1 ? 6 : 0);
    this.speed = approach(this.speed, Math.min(limit, pace[target] * rate * (target===3 ? this.urgency : target===1 ? this.care : this.trot)), (target === 0 ? 7.8 : 4.6) * tick);
    this.turn = steer * 1.52 / (1 + .14 * this.speed);
    const angle = this.yaw + this.turn * tick;
    if (angle===this.yaw || this.clear(this.x, this.z, angle)) this.yaw = angle;
    else this.turn = 0;
    const dx = -Math.sin(this.yaw), dz = -Math.cos(this.yaw);
    const x = this.x + this.speed * tick * dx, z = this.z + this.speed * tick * dz;
    this.blocked = !this.clear(x, z, this.yaw);
    if (!this.blocked) { this.x = x; this.z = z; this.distance += this.speed * tick } else this.speed = 0;
    if (this.speed) this.stoppedAt = this.elapsed;

    // Leaving the field is a change of attention only. This envelope
    // cannot modify the reins, clock, speed or direction. It is reversible.
    const offset = roadOffset(this.x, this.z);
    const onRoad = offset <= 1.91 && offset >= -4.56;
    if (onRoad && this.speed > .1 && dx - .19 * dz > .64)
      this.arrival = Math.min(1, this.arrival + tick / 2.8);
    else if (!onRoad || dx - .19 * dz < -.3)
      this.arrival = Math.max(0, this.arrival - tick / 1.4);

    const moving = this.speed > .001 || this.turn !== 0;
    // Extended trot keeps the diagonal beats. Do not switch to four
    // beats for a fraction of a second just because a road narrows.
    const run = target===3 || this.gait===3 && this.speed>pace[2]*this.trot+.02;
    const mode = this.speed > 4.12 && run ? 3 : this.speed > 2.15 ? 2 : moving ? 1 : 0;
    const extension = mode===2 ? ease(3.18,6.6,this.speed) : 0;
    const support = duty[mode] - .156*extension;
    const stepRate = 1 + far * (this.surface === 'wood' ? .08 : this.surface === 'grass' ? -.046 : -.017 - .055 * this.exertion);
    const cadence = mode===2 ? 1+.241*extension : 1+.694*Math.max(0,this.speed/pace[3]-1);
    const hz = frequency[mode] * stepRate * (mode===1?.33+.67*this.care:1) * cadence;
    this.cycle += hz * tick;
    this.blend = approach(this.blend, moving ? 1 : 0, tick * 4.2);
    const phase = this.cycle * tau;
    const a = Math.cos(phase), b = Math.cos(2 * phase), c = Math.sin(phase);
    // The rider absorbs a walk through the hips, rises on alternate
    // diagonals and folds forward over the horse's single galloping arc.
    const vertical = mode === 3 ? .066 * Math.sin(phase + 2.6) - .022 * b : mode === 2 ? -.048 * b : -.019 * b;
    this.lift = mix(this.lift, vertical * this.blend * (1 + far * (this.surface === 'wood' ? .22 : this.surface === 'grass' ? -.16 : .05)), .235);
    this.roll = mix(this.roll, (.023 * a + this.turn * .028) * this.blend, .14);
    this.pitch = mix(this.pitch, (mode === 3 ? .078 * c : mode === 2 ? .022 * b : .019 * c) * this.blend, .19);
    this.seat = mix(this.seat, (mode === 3 ? .052 * (1 + c) : mode === 2 ? .064 * (1 - a) : .009 * (1 + b)) * this.blend, .19);
    this.lean = mix(this.lean, (mode === 3 ? .29 + .102 * a : mode === 2 ? .112 - .067 * a : .047 + .028 * c) * this.blend, .15);
    this.hands = mix(this.hands, (mode === 3 ? .046 * c : mode === 2 ? .027 * b : .016 * a) * this.blend, .17);

    for (let i = 0; i < 4; i++) {
      const f = this.feet[i], fore = i < 2;
      const u = (this.cycle + 1 - beats[mode][i]) % 1;
      const swing = moving && u >= support;
      if (f.planted) {
        if (!swing) continue;
        f.ox = f.x; f.oy = f.y; f.oz = f.z; f.oa = f.yaw;
        f.arc = 0;
        f.planted = false;
      }
      // Finish a swing already in flight when a command changes the beat.
      const progress = swing ? (u - support) / (1 - support) : 1;
      f.arc = Math.min(progress < f.arc ? 1 : progress, f.arc + tick * (moving ? 5.1 : 4.4));
      // Break over the toe sooner, especially behind, rather than
      // stretching the whole leg as the withers pass a trailing hoof.
      const w = smooth(f.arc) + (mode === 3 ? .086 * Math.sin(tau * f.arc) : 0);
      const lead = (.5 * support + (1 - support) * (1 - f.arc)) / hz;
      const heading = this.yaw + this.turn * lead;
      const fx = -Math.sin(heading), fz = -Math.cos(heading);
      const span = this.speed * lead + (fore ? .535 : -.62);
      f.x = mix(f.ox, this.x + fx * span - fz * f.side, w);
      f.z = mix(f.oz, this.z + fz * span + fx * f.side, w);
      f.yaw = mix(f.oa, heading, w);
      f.lift = Math.sin(Math.PI * f.arc) ** 2;
      const clearance = mode === 3 ? .258 : mode === 2 ? .166 : .101;
      f.y = mix(f.oy, surfaceHeight(f.x, f.z), w) + clearance * f.lift * (fore ? 1 : .96);
      if (f.arc >= 1) {
        this.impacts++; f.planted = true; f.lift = 0;
        const h=f.hit;
        h.x=f.x;h.y=f.y;h.z=f.z;h.t=this.elapsed;
        h.wet=this.lastSoil=softness(f.x,f.z);
      }
    }
    this.gait = mode;
    this.reactions.step(this.elapsed, this.x, this.z, this.speed);
  }
}

// A reproducible pass from the same starting point for contact sheets and
// timings. It only supplies the reins and pace commands used by the player.
export function pass(gait: Gait, seconds: number, obstacles: readonly Obstacle[]) {
  const ride = new Ride(obstacles);
  for (let i = 0; i < 124; i++) ride.step(0, 1);
  const target = headings[gait];
  for (let i = 0; i < 165 + Math.round(seconds / tick); i++) ride.step(target, 0);
  return ride;
}

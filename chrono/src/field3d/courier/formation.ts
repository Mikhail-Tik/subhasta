import { dice } from './air';
import type { Obstacle, Ride } from './ride';

const rnd = dice(2708);
export const order = Array.from({ length: 53 }, (_, i) => ({
  x: (i % 28) * 1.75 - 23 + rnd() * .65,
  z: (i < 28 ? 0 : 1.2) + rnd() * .4, h: .91 + .14 * rnd(), turn: (rnd() - .5) * .35,
}));
export const loop = (p: number, eye = 0) => p - 52 * Math.floor((p - eye + 26) / 52);
export const roadOffset = (x: number, z: number) => z + 16.28 + .19 * x;

const file = order.length;
const step = .83;
const offsets = [-.63, .63, 1.96, 2.99];
type Disc = [number, number, number, true];
export type Motion = { lag: number; side: number; angle: number; pace: number; signal: number };
const straight = { lag: 0, side: 0, angle: 0, pace: 1, signal: 0 };
const index = (i: number) => i < file ? i : file + 4 * (i - file);
const along = (i: number) => i < file ? order[i].x : -.32 + (i - file) * 13;
const lane = (i: number) => i < file ? -3.24 + order[i].z : 0;
const ramp = (d: number) => {
  const t = Math.max(0, Math.min(1, d));
  return t * t * (3 - 2 * t);
};
const clamp = (v: number, max: number) => Math.min(max, Math.max(-max, v));

// The horse, the shafts and the wheels turn together. These two basis
// components apply to the collision discs and the drawn axles alike.
export const forwardX = (a: number) => Math.cos(a) - .19 * Math.sin(a);
export const forwardZ = (a: number) => -Math.sin(a) - .19 * Math.cos(a);
function place(items: Disc[], i: number, x: number, side: number, angle: number) {
  const z = -16.28 - .19 * x + lane(i) + side;
  if (i < file) {
    items[i][0] = x;
    items[i][1] = z;
  } else {
    const dx = forwardX(angle), dz = forwardZ(angle);
    for (let k = 0; k < 4; k++) {
      const d = items[index(i) + k];
      d[0] = x + offsets[k] * dx;
      d[1] = z + offsets[k] * dz;
    }
  }
}

export function column() {
  const items: Disc[] = [];
  for (const _ of order) items.push([0, 0, .34, true]);
  for (let i = 0; i < 4; i++) for (const radius of [.86, .86, .54, .54]) items.push([0, 0, radius, true]);
  return (seconds: number, eye = 0, motion?: Motion[]) => {
    for (let i = 0; i < file + 4; i++) {
      const m = motion?.[i] ?? straight;
      place(items, i, loop(along(i) + step * (seconds + m.lag), eye), m.side, m.angle);
    }
    return items;
  };
}

function hits(x: number, z: number, radius: number, o: Obstacle) {
  const dx = x - o[0], r = radius + o[2];
  return Math.abs(dx) < r && dx * dx + (z - o[1]) ** 2 < r * r;
}

// Each file makes room on its own side of the rider. The rear closes
// up until a clear step is available. No part of this depends on the
// frustum, frame rate or which direction the player is looking.
export class Passage {
  readonly motion = Array.from({ length: file + 4 }, () => ({ ...straight }));
  private readonly positions = column();
  private readonly roadside: Obstacle[];
  private active = false;
  private sx = 0;
  private sz = 0;
  constructor(objects: readonly Obstacle[], trees: readonly Obstacle[]) {
    const near = (o: Obstacle) => Math.abs(roadOffset(o[0], o[1]) + 1.5) < 8;
    this.roadside = objects.filter(near).concat(trees.filter(near));
  }

  private clear(r: Ride, items: Disc[], i: number) {
    const a = index(i), b = index(i + 1);
    for (let k = a; k < b; k++) {
      const [x, z, radius] = items[k];
      const dx = r.x - x, dz = r.z - z;
      const t = Math.max(-.685, Math.min(1.245, dx * this.sx + dz * this.sz));
      if ((dx - t * this.sx) ** 2 + (dz - t * this.sz) ** 2 < (.347 + radius) ** 2) return false;
      if (r.beside.side && (r.beside.x - x) ** 2 + (r.beside.z - z) ** 2 < (.335 + radius) ** 2) return false;
      for (let j = 0; j < items.length; j++)
        if ((j < a || j >= b) && hits(x, z, radius, items[j])) return false;
      for (const o of this.roadside) if (hits(x, z, radius, o)) return false;
    }
    return true;
  }

  advance(r: Ride, dt: number): readonly Obstacle[] {
    const centre = roadOffset(r.x, r.z);
    if (!this.active && Math.abs(centre + 1.5) > 6) return empty;
    this.sx = Math.sin(r.yaw); this.sz = Math.cos(r.yaw);
    const across = this.sz + .19 * this.sx;
    const companion = r.beside.side ? roadOffset(r.beside.x, r.beside.z) : centre;
    const low = Math.min(companion, centre - 1.245 * across, centre + .685 * across) - .38;
    const high = Math.max(companion, centre - 1.245 * across, centre + .685 * across) + .38;
    const items = this.positions(r.columnTime, r.x, this.motion);
    this.active = false;
    for (let i = 0; i < this.motion.length; i++) {
      const m = this.motion[i], cart = i >= file;
      const x = loop(along(i) + step * (r.columnTime + m.lag), r.x);
      const ahead = r.x - x;
      // The outside file opens first and straightens last. A gradual
      // bend leaves the second file a corridor even between close ranks.
      const span = cart ? 10.5 : i < 28 ? 8.7 : 6.7;
      const near = ahead > -span && ahead < span;
      // At a gallop there is no time to step aside before contact.
      // Hold the line and let the horse brake, then open a way through.
      const conflict = r.speed < 4.12 && (cart ? low < .78 && high > -.98 : low < -1.14 && high > -3.75);
      const blend = cart ? ramp((span - ahead) / 5.4) * ramp((6.9 + ahead) / 4.7)
        : ramp((span - Math.abs(ahead)) / (span - 2));
      let target = conflict ? blend * (cart ? high + 1.03 : Math.min(0, low + 1.13)) : 0;
      if (cart && target > 0) {
        // Do not swing the shafts into a tree or fire before the bend.
        // Wait until the rear axle has also cleared the narrow point.
        for (const o of this.roadside) {
          const bank = roadOffset(o[0], o[1]);
          if (bank <= 0 || bank > 6) continue;
          const distance = Math.max(o[0] - x - 3.72, x - o[0] - 1.12);
          target = Math.min(target, Math.max(0, bank - o[2] - 1.13) + .65 * Math.max(0, distance));
        }
      }
      const drift = clamp(target - m.side, (cart ? .45 : .97) * dt);
      const steering = cart ? .43 : .71;
      const turn = clamp(-Math.atan2(drift, step * dt), steering);
      const angle = m.angle + clamp(turn - m.angle, (cart ? .58 : 2.8) * dt);
      const speed = near && conflict && Math.abs(drift) > 0
        ? (cart ? .68 : .72 + .12 * Math.sin(i)) : 1 + Math.min(.24, -m.lag / dt);
      // Test the proposed whole footprint, including the far end of
      // the shafts. A pedestrian can sidestep even when unable to advance.
      let pace = speed, side = m.side + drift, bearing = angle;
      place(items, i, x + step * dt * pace, side, bearing);
      if (!this.clear(r, items, i)) {
        // If a turn would clip the verge, straighten first. This allows
        // the wagon to roll past the last trunk before turning out.
        bearing = m.angle + clamp(-m.angle, .58 * dt);
        side = m.side;
        place(items, i, x + step * dt * pace, side, bearing);
        if (!this.clear(r, items, i)) {
          // The back axle can be the last point touching the horse's
          // clearance. Creep forward at full lock until it is past.
          pace = cart ? .42 : 0;
          bearing = m.angle;
          side += cart ? (conflict && Math.abs(ahead) < 2.2 ? 1 : -1) * .22 * dt : drift;
          place(items, i, x + step * dt * pace, side, bearing);
          if (!this.clear(r, items, i)) {
            pace = 0;
            side = m.side;
            place(items, i, x, side, bearing);
          }
        }
      }
      const warn = !cart && i >= 28 && conflict && ahead > 1.05 && ahead < 2.16;
      m.signal += clamp((warn ? 1 : 0) - m.signal, dt * (warn ? 3.6 : 2.3));
      m.angle = bearing;
      m.side = side;
      m.lag = Math.min(0, m.lag + (pace - 1) * dt);
      if (m.lag > -1e-9) m.lag = 0;
      m.pace += clamp(pace - m.pace, 5 * dt);
      if (m.side || m.lag || m.angle || m.signal) this.active = true;
    }
    return items;
  }
}
const empty: readonly Obstacle[] = [];

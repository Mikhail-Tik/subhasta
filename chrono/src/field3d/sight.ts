/* field3d/sight.ts — what a man standing here could see, and what the land hid from him.

   A line of sight is walked over the measured relief in steps of a few metres: it is blocked where the ground rises above it,
   or where it passes low through a wood of the 1812 cover (a stand of trees taken 18 m tall — our assumption, said so on the
   card). The ground's heights already carry the earth's curve, so a far village sinks behind the horizon as it should.
   Nothing here depends on the frame before: the answer is a function of the two places and the minute. */
import type { Ground } from './ground';

export interface Sight {
  visible: boolean;
  /** what stopped it: the relief or a wood, and how far from the eye */
  blocker: 'relief' | 'wood' | null;
  at: number;
  /** metres from the eye, and the bearing from north, degrees */
  distance: number;
  bearing: number;
}

const TREE = 18;

export function sight(g: Ground, wood: ((x: number, z: number) => number) | null, ex: number, ez: number, eyeAbove: number, tx: number, tz: number, targetAbove: number): Sight {
  const dx = tx - ex, dz = tz - ez, d = Math.hypot(dx, dz);
  const bearing = ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360;
  const y0 = g.heightAt(ex, ez) + eyeAbove, y1 = g.heightAt(tx, tz) + targetAbove;
  if (d < 1) return { visible: true, blocker: null, at: 0, distance: d, bearing };
  const steps = Math.min(600, Math.max(8, Math.ceil(d / 8)));
  for (let i = 1; i < steps; i++) {
    const f = i / steps, x = ex + dx * f, z = ez + dz * f, ray = y0 + (y1 - y0) * f, ground = g.heightAt(x, z);
    if (ground > ray) return { visible: false, blocker: 'relief', at: d * f, distance: d, bearing };
    /* trees close to the eye or the target do not hide it: a man stands at a wood's edge, not in it */
    if (wood && d * f > 60 && d * (1 - f) > 60 && wood(x, z) > 0.5 && ground + TREE > ray) return { visible: false, blocker: 'wood', at: d * f, distance: d, bearing };
  }
  return { visible: true, blocker: null, at: d, distance: d, bearing };
}

const POINTS = ['С', 'СВ', 'В', 'ЮВ', 'Ю', 'ЮЗ', 'З', 'СЗ'];
/** «1,2 км на СЗ» */
export function where(s: Sight): string {
  const km = s.distance >= 1000 ? `${(s.distance / 1000).toFixed(1).replace('.', ',')} км` : `${Math.round(s.distance / 10) * 10} м`;
  return `${km}, ${POINTS[Math.round(s.bearing / 45) % 8]}`;
}

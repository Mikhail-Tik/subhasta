import { clamp, EARTH_KM as R, lerp } from '../core/math';

// Kilometres, seconds. The two axes are the radius through the garden and the tangent due south.
export const GM = 398600.435507, TOP = R + 100;
export const speeds = [3, 5, 7, 7.5, 7.8, 7.85, 11.2] as const;
export const destinations = ['Север Франции', 'Под Бордо', 'Марокко', 'Сахара', 'Южная Атлантика'];
export const g = 9.80665;
export const fall = (seconds: number) => g * seconds ** 2 / 2;
export const dropTime = Math.sqrt(2 * (4 - .04) / g);
export const moonDrop = (seconds: number) => 384400000 * 2 * Math.sin(Math.PI * seconds / (27.32 * 86400)) ** 2;

export interface State { t: number; x: number; y: number; vx: number; vy: number }
export interface Flight {
  speed: number; path: State[]; result: 'land' | 'orbit' | 'escape';
  duration: number; range: number | null;
}
function derivative({ x, y, vx, vy }: State) {
  const a = -GM / (x * x + y * y) ** 1.5;
  return { t: 1, x: vx, y: vy, vx: a * x, vy: a * y };
}
function plus(s: State, d: State, h: number): State {
  return { t: s.t + h, x: s.x + d.x * h, y: s.y + d.y * h, vx: s.vx + d.vx * h, vy: s.vy + d.vy * h };
}
function step(s: State, h: number): State {
  const a = derivative(s), b = derivative(plus(s, a, h / 2));
  const c = derivative(plus(s, b, h / 2)), d = derivative(plus(s, c, h));
  const total = (k: keyof State) => (a[k] + 2 * b[k] + 2 * c[k] + d[k]) / 6;
  return plus(s, { t: 1, x: total('x'), y: total('y'), vx: total('vx'), vy: total('vy') }, h);
}
const hit = (s: State) => Math.hypot(s.x, s.y) <= R;

/** The first contact or the first crossing of the starting ray after a turn.
 * Unbound trajectories are shown out to three Earth radii. No endpoint is fitted to the table. */
export function launch(speed: typeof speeds[number]): Flight {
  let s: State = { t: 0, x: TOP, y: 0, vx: 0, vy: speed };
  const path = [s], unbound = speed * speed / 2 >= GM / TOP;
  while (s.t < 10000) {
    const next = step(s, 2);
    const result = hit(next) ? 'land' : s.y < 0 && next.y >= 0 ? 'orbit'
      : unbound && Math.hypot(next.x, next.y) >= 3 * R ? 'escape' : null;
    if (result) {
      let lo = 0, hi = 2;
      for (let i = 0; i < 28; i++) {
        const mid = (lo + hi) / 2, p = step(s, mid);
        if (result === 'land' ? hit(p) : result === 'orbit' ? p.y >= 0 : Math.hypot(p.x, p.y) >= 3 * R) hi = mid;
        else lo = mid;
      }
      const end = step(s, hi);
      path.push(end);
      return { speed, path, result, duration: end.t, range: result === 'land' ? R * Math.atan2(end.y, end.x) : null };
    }
    path.push(next);
    s = next;
  }
  throw new Error('Полёт вышел за расчётное время');
}

/** Index of the last complete step and the exact remaining fraction, including the shortened final step. */
export function at(f: Flight, fraction: number) {
  const t = f.duration * clamp(fraction), i = Math.min(f.path.length - 2, Math.floor(t / 2));
  const a = f.path[i], b = f.path[i + 1], u = (t - a.t) / (b.t - a.t);
  return { i, x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) };
}

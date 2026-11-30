/* core/math.ts — numbers, angles and the sphere. No renderer here: everything in core/ runs in Node for the tests. */

export type Vec3 = [number, number, number];
export interface LatLng { lat: number; lng: number }

export const D2R = Math.PI / 180;
export const R2D = 180 / Math.PI;
export const EARTH_KM = 6371;

export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smoothstep = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Zero speed and zero acceleration at both ends: a camera that leaves and arrives without a jolt. */
export const smoother = (x: number): number => { const t = clamp(x); return t * t * t * (t * (6 * t - 15) + 10); };
/** Degrees, by the shorter way round. */
export const lerpAngle = (a: number, b: number, t: number): number => a + ((((b - a) % 360) + 540) % 360 - 180) * t;

/** Latitude and longitude to a unit vector. The axes match three.js's sphere: +y is the north pole, longitude 0 looks along +x. */
export function llToVec(lat: number, lng: number): Vec3 {
  const la = lat * D2R, lo = lng * D2R, c = Math.cos(la);
  return [c * Math.cos(lo), Math.sin(la), -c * Math.sin(lo)];
}
export function vecToLl(v: Vec3): LatLng {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return { lat: Math.asin(clamp(v[1] / n, -1, 1)) * R2D, lng: Math.atan2(-v[2], v[0]) * R2D };
}
export const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function normalize(v: Vec3): Vec3 { const n = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / n, v[1] / n, v[2] / n]; }
export const angleBetween = (a: Vec3, b: Vec3): number => Math.atan2(Math.hypot(...cross(a, b)), dot(a, b));
/** Along the great circle from a to b. */
export function slerp(a: Vec3, b: Vec3, t: number): Vec3 {
  const w = angleBetween(a, b);
  if (w < 1e-9) return [a[0], a[1], a[2]];
  const s = Math.sin(w), ka = Math.sin((1 - t) * w) / s, kb = Math.sin(t * w) / s;
  return normalize([a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb]);
}
export const distanceKm = (a: LatLng, b: LatLng): number => angleBetween(llToVec(a.lat, a.lng), llToVec(b.lat, b.lng)) * EARTH_KM;

/** "#D4AF37" to three numbers from 0 to 1. */
export function hexToRgb(hex: string): Vec3 {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
export const mix3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

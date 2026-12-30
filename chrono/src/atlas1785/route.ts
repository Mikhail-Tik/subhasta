import { descentAt, descentTo, type Descent, type P3 } from '../field3d/shared/descent';

// Coordinates of the copperplate, measured from the top left of the whole scan, margins included.
export const W = 17340, H = 8423, unit = 1.46 / W;
export type Point = [number, number];
export const onSheet = (u: number, v: number): Point => [(u - W / 2) * unit, (v - H / 2) * unit];
export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
export const mix = (a: number, b: number, t: number) => a + t * (b - a);
export function ease(n: number) { const t = clamp(n); return t * t * (3 - 2 * t); }
export const selo = onSheet(3797, 2036);
export const peaks = onSheet(13570, 2330);
export const volga = [
  [3541,2463],[3520,2490],[3507,2510],[3485,2520],[3480,2546],[3462,2564],
  [3482,2579],[3504,2578],[3533,2591],[3545,2602],[3579,2605],[3585,2639],
  [3586,2664],[3607,2689],[3615,2725],[3625,2741],[3637,2766],[3641,2794],
  [3640,2825],[3652,2845],[3690,2855],[3721,2852],[3743,2859],[3754,2873],
  [3772,2888],[3786,2875],[3817,2867],[3832,2863],[3858,2841],[3877,2830],
  [3894,2844],[3895,2861],[3914,2883],[3937,2889],[3937,2916],[3934,2932],
  [3943,2952],[3940,2972],[3927,2984],[3929,3000],[3914,3020],[3923,3036],
  [3950,3043],[3968,3049],[3973,3063],[3957,3085],[3958,3103],[3943,3122],
  [3936,3134],[3955,3140],[3957,3160],[3946,3174],[3946,3191],[3965,3208],
  [3996,3228],[4014,3258],[4037,3282],[4032,3303],[4002,3314],[3980,3350],
].map(([u,v]) => onSheet(u,v));
export const bend = volga[35];

export function riverDistance(x: number, z: number) {
  let d = Infinity;
  for (let i = 1; i < volga.length; i++) {
    const [a,b] = volga[i - 1], dx = volga[i][0] - a, dz = volga[i][1] - b;
    const k = clamp(((x - a)*dx + (z - b)*dz) / (dx*dx + dz*dz));
    d = Math.min(d, (x - a - k*dx)**2 + (z - b - k*dz)**2);
  }
  return Math.sqrt(d);
}

export interface View { x: number; z: number; distance: number; yaw: number; pitch: number }
export const desk: View = { x: 0, z: -.036, distance: 1.76, yaw: -.055, pitch: .91 };
export const read: View = { x: selo[0] - .002, z: selo[1] + .006, distance: .071, yaw: -1.17, pitch: 1.45 };
export const source: View = { x: bend[0] - .013, z: bend[1] - .01, distance: .161, yaw: .06, pitch: 1.15 };
export const ridge: View = { x: peaks[0], z: peaks[1], distance: .213, yaw: -.29, pitch: .56 };
// A narrow screen looks lengthwise along the paper. A turn on a phone can
// crop the sides, so we let the reader pan instead of leaving the cabinet.
export const homeView = (aspect:number): View => aspect<.92
  ? {...desk, yaw:Math.PI/2, pitch:1.09, z:0, distance:1.79} : {...desk};
export function framing(v:View,aspect:number) {
  const a=Math.abs(Math.cos(v.yaw)), b=Math.abs(Math.sin(v.yaw));
  const span=Math.max(1,(a*1.72+b*.825)/aspect,(a*.74+b*1.46)*.95);
  const fit=mix(1,span,ease(v.distance));
  const max=3.23/v.distance;
  return {fit:Math.min(fit,max), cropped:fit>max};
}
export function eye(v: View, fit: number): P3 {
  // Lean farther over the table on the window side. Keep the same
  // azimuth, distance to paper and point under the eye, including on return.
  const d = v.distance * fit;
  const windowLimit=(.52+v.z)/Math.max(.001,-Math.cos(v.yaw));
  const r = Math.min(1.36,windowLimit,d * Math.cos(v.pitch));
  return [v.x + r*Math.sin(v.yaw), Math.sqrt(Math.max(0,d*d-r*r)), v.z + r*Math.cos(v.yaw)];
}

// The first part is a lean over the original point. The last few centimetres have
// their own scale (one millimetre = ten metres), so use the common arrival there.
export const water = .00045;
const arrival = descentTo([0,3.7,0], [0,5,-60], () => 0);
const local = ([x,y,z]: P3): P3 => [bend[0] + x*.0001, water + y*.0001, bend[1] + z*.0001];
export const flightMs = arrival.ms + 2300;
export function flight(v: View, fit: number, ratio: number, glance: number) {
  const t = ease(ratio), home = eye(v,fit), a = local(arrival.path[0]);
  const approach: Descent = { ...arrival, path: [home, [home[0],home[1]*.6,home[2]], [a[0], a[1]*3, a[2]*2-bend[1]], a] };
  const u = clamp((t-.69)/.31);
  const position = t < .69 ? descentAt(approach,t/.69) : local(descentAt(arrival,u));
  // Look along the bend, with a free turn of the head all the way down.
  const k = ease(t/.69);
  const aim: P3 = [mix(v.x,bend[0],k), k*(water+.0005*u), mix(v.z,bend[1]-.006,k)];
  return { position, aim, glance: glance * ease(ratio*5), landscape: ease((t-.22)/.63) };
}

// Local solar time, no time zones. A west longitude on the far side of the
// antimeridian is reached by going east. This is a calculation, not a clock in the scene.
export function eastMinutes(from: number, to: number) {
  return (((to - from) % 360 + 360) % 360) * 4;
}

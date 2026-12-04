/* field3d/crowd.ts — every soldier on the field, drawn and moved by the GPU.

   A unit (a battalion, a squadron, a battery) is one row of a small float texture: where it stands, which way it faces, its
   formation (and the one it is changing into), its gait, how far it has walked, how many of its men still stand, when it last
   fired. Each figure on the screen is an instance that knows only its unit and its place in the ranks; the vertex shader reads
   the unit's row and works out the rest: its spot in the line, the column or the square, the height of the ground under its
   feet, the swing of its legs in step with the others, the musket on the shoulder, levelled for the charge or raised to fire.
   So the CPU writes a few numbers per unit per frame, and a hundred thousand men walk in a handful of draw calls.

   Detail by distance: near units get the full figure, farther ones a simpler figure, the farthest a block in the unit's colour
   — the plan's block, at last on the ground. Colours come from the unit's palette row; a colour the source does not name is
   drawn as an uncoloured engraving, hatched, never guessed. */
import * as THREE from 'three';
import { AIR_GLSL, airUniforms } from './common';
import { B, type Headgear, P, PARTS, gun, horseAndRider, infantryman } from './geometry';

export type Formation = 'line' | 'column' | 'square' | 'open' | 'march' | 'crew';
export type Gait = 'halt' | 'march' | 'quick' | 'charge' | 'fire' | 'crew' | 'order';
export const FORM: Record<Formation, number> = { line: 0, column: 1, square: 2, open: 3, march: 4, crew: 5 };
export const GAIT: Record<Gait, number> = { halt: 0, march: 1, quick: 2, charge: 3, fire: 4, crew: 5, order: 6 };

export interface UnitSpec {
  id: string;
  name: string;
  kind: 'foot' | 'horse' | 'gun';
  /** men (or horses, or guns) drawn — the unit's strength, one figure a man */
  men: number;
  /** the line: files across and ranks deep, the spacing of files and ranks in metres (by the army's regulation) */
  files: number;
  ranks: number;
  fileSpacing: number;
  rankSpacing: number;
  /** the attack column's frontage in files */
  columnFiles: number;
  /** crew per gun (a crew unit: its `files` is the number of guns) */
  crewPerGun?: number;
  palette: number;
  headgear: Headgear;
  cuirass?: boolean;
  lance?: boolean;
  calibre?: 'heavy' | 'light';
  /** step length in metres (the regulation's pace) */
  stride: number;
}

export interface UnitPose {
  x: number;
  z: number;
  /** facing, radians clockwise from north */
  yaw: number;
  form: Formation;
  formTo?: Formation;
  /** 0 = `form`, 1 = `formTo` */
  blend?: number;
  gait: Gait;
  /** metres walked so far: the legs keep step with it */
  odometer: number;
  /** the share of the men still standing, 0..1 */
  alive: number;
  /** the time (s) the last volley or shot began */
  volley?: number;
  /** the length of a step at this gait, when it is not the unit's usual pace (a horse at the trot, at the gallop) */
  stride?: number;
}

const COLS = 8;
/* four kinds of detail by distance: the full figure, the simplified one, a flat figure turned to the eye (a sprite: one quad,
   drawn in the fragment shader, never smaller than about a pixel and a half), and the unit's block. Each has a budget of figures
   a frame, nearest units first; a unit over budget drops to the next kind. */
const NEAR = 110, MID = 320, FAR = 2800;
/* the defaults: a computer with a graphics card (the page lowers them for lighter devices, see Crowd.budget) */

/* ───────── the shared GLSL: a unit's row, a man's place in it, the ground under him ───────── */
const COMMON = /* glsl */ `
uniform sampler2D uUnits;
uniform sampler2D uHeight;
uniform vec4 uHRect;
uniform float uCurve;
uniform float uTime;
vec4 U(int col, int row) { return texelFetch(uUnits, ivec2(col, row), 0); }
float hash11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
vec3 rx(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z); }
vec3 ry(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x - s * v.z, v.y, s * v.x + c * v.z); }
vec3 rz(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x - s * v.y, s * v.x + c * v.y, v.z); }
/* the ground under a point: the heights stand on a grid (uHRect: the first point, the spacing), and between four points the
   ground is the same two triangles the terrain's mesh is cut into, so a man's feet rest exactly on the surface drawn; the
   earth's curve drops it by d²/2R from the field's centre */
float hAt(ivec2 c) { return texelFetch(uHeight, c, 0).r; }
float ground(vec2 xz) {
  vec2 size = vec2(textureSize(uHeight, 0));
  vec2 g = clamp((xz - uHRect.xy) / uHRect.zw, vec2(0.0), size - 1.001);
  vec2 i = floor(g), f = g - i;
  ivec2 c = ivec2(i);
  float h00 = hAt(c), h10 = hAt(c + ivec2(1, 0)), h01 = hAt(c + ivec2(0, 1)), h11 = hAt(c + ivec2(1, 1));
  float h = f.x + f.y < 1.0 ? h00 + (h10 - h00) * f.x + (h01 - h00) * f.y : h11 + (h01 - h11) * (1.0 - f.x) + (h10 - h11) * (1.0 - f.y);
  return h - uCurve * dot(xz, xz);
}

/* a man's place in his unit: x to the right of the unit's centre, z behind its front; w = his own turn (a square faces out) */
vec4 slot(float form, float n, float seed, vec4 g, vec4 h) {
  float files = max(g.x, 1.0), ranks = max(g.y, 1.0), sf = g.z, sr = g.w;
  float j1 = hash11(seed * 91.7) - 0.5, j2 = hash11(seed * 37.3) - 0.5;
  if (form < 0.5) {
    float f = mod(n, files), r = floor(n / files);
    return vec4((f - (files - 1.0) * 0.5) * sf + j1 * 0.12, r * sr + j2 * 0.1, 0.0, r);
  }
  if (form < 1.5 || (form > 3.5 && form < 4.5)) {
    float cf = form < 1.5 ? max(h.x, 1.0) : 4.0;
    float f = mod(n, cf), r = floor(n / cf);
    float rows = ceil(h.z / cf);
    return vec4((f - (cf - 1.0) * 0.5) * sf + j1 * 0.15, (r - (rows - 1.0) * 0.5) * sr + j2 * 0.15, 0.0, r);
  }
  if (form < 2.5) {
    float per = ceil(h.z / 4.0);
    float face = floor(n / per), k = n - face * per;
    float deep = max(ranks, 2.0), along = ceil(per / deep);
    float a = mod(k, along), r = floor(k / along);
    float half_ = along * sf * 0.5;
    vec3 p = vec3(a * sf - half_ + sf * 0.5 + j1 * 0.05, 0.0, -half_ - sf * 0.5 + r * sr + j2 * 0.05);
    p = ry(p, face * 1.5707963);
    return vec4(p.x, p.z, face * 1.5707963, r);
  }
  if (form < 3.5) {
    float f = mod(n, files), r = floor(n / files);
    return vec4((f - (files - 1.0) * 0.5) * sf * 4.0 + j1 * 3.0, r * 9.0 + j2 * 4.0, (j1 + j2) * 0.6, r);
  }
  /* a gun's crew: the guns stand on a line, each crew round its gun */
  float crew = max(h.y, 1.0);
  float gi = floor(n / crew), m = mod(n, crew);
  float gx = (gi - (files - 1.0) * 0.5) * sf;
  vec2 o = m < 0.5 ? vec2(-0.85, -2.3) : m < 1.5 ? vec2(0.85, -2.3) : m < 2.5 ? vec2(-1.15, 0.3) : m < 3.5 ? vec2(1.15, 0.3)
         : m < 4.5 ? vec2(0.0, 3.3) : m < 5.5 ? vec2(-1.3, 3.1) : m < 6.5 ? vec2(1.3, 3.1) : vec2((m - 7.0) * 1.2 - 0.6, 6.5 + m * 0.4);
  return vec4(gx + o.x + j1 * 0.2, o.y + j2 * 0.2, m < 1.5 ? 0.0 : 0.0, 0.0);
}

/* the man's place on the ground and his facing, read from his unit; returns false when he has fallen out */
bool place(vec4 aSlot, out vec3 at, out float yaw, out float rank) {
  int row = int(aSlot.x + 0.5);
  vec4 u0 = U(0, row), u1 = U(1, row), u3 = U(3, row), u4 = U(4, row);
  if (aSlot.z > u3.z) return false;
  vec4 a = slot(u0.w, aSlot.y, aSlot.z, u1, u4);
  vec4 b = slot(u3.x, aSlot.y, aSlot.z, u1, u4);
  vec4 s = mix(a, b, u3.y);
  vec3 off = ry(vec3(s.x, 0.0, s.y), u0.z);
  vec2 xz = u0.xy + off.xz;
  at = vec3(xz.x, ground(xz), xz.y);
  yaw = u0.z + s.z + (hash11(aSlot.z * 13.1) - 0.5) * 0.05;
  rank = s.w;
  return true;
}
`;

/* ───────── the foot soldier and the gunner ───────── */
const FOOT_VS = /* glsl */ `
${COMMON}
attribute float bone;
attribute float part;
attribute vec4 aSlot;
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;

void limb(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rx(p - pivot, a) + pivot; n = rx(n, a); }
void limbZ(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rz(p - pivot, a) + pivot; n = rz(n, a); }

void main() {
  vec3 at; float yaw; float rank;
  if (!place(aSlot, at, yaw, rank)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  int row = int(aSlot.x + 0.5);
  vec4 u2 = U(2, row), u3 = U(3, row);
  float gait = u2.x, seed = aSlot.z;
  int b = int(bone + 0.5);
  /* men are not of one height */
  vec3 p = position * (0.95 + 0.09 * hash11(seed * 23.7)), n = normal;

  /* the legs keep step: the phase is the unit's distance walked over the pace, the same for every man */
  float amp = gait < 0.5 ? 0.0 : gait < 1.5 ? 0.36 : gait < 2.5 ? 0.46 : gait < 3.5 ? 0.8 : 0.0;
  float ph = u2.y / max(u2.z, 0.3) + (gait > 2.5 && gait < 3.5 ? hash11(seed * 5.3) * 0.35 : hash11(seed * 5.3) * 0.04);
  float sw = sin(6.2831853 * ph), cw = cos(6.2831853 * ph);
  float lean = gait > 2.5 && gait < 3.5 ? 0.3 : gait > 0.5 && gait < 2.5 ? 0.04 * gait : 0.0;
  float bob = amp * 0.05 * abs(cw);

  /* what the musket does: 0 shoulder, 1 levelled for the charge, 2 raised to fire, 3 loading, 4 ordered (butt on the ground), 5 none */
  float mp = gait > 2.5 && gait < 3.5 ? 1.0 : gait > 5.5 ? 4.0 : gait > 4.5 ? 5.0 : 0.0;
  float flash = 0.0, ram = 0.0;
  if (gait > 3.5 && gait < 4.5) {
    float tau = uTime - u3.w - hash11(seed * 3.1) * 0.35 - rank * 0.08;
    if (tau < 0.0 || tau > 17.0) mp = 0.0;
    else if (tau < 2.4) { mp = 2.0; flash = smoothstep(1.2, 1.24, tau) * (1.0 - smoothstep(1.24, 1.36, tau)); }
    else { mp = 3.0; ram = sin(tau * 3.4); }
  }
  /* a gunner at work: arms forward, swinging with the loading */
  float work = gait > 4.5 && gait < 5.5 ? sin((uTime - u3.w) * 2.2 + seed * 6.0) : 0.0;

  /* legs */
  if (b == ${B.thighL} || b == ${B.shinL}) {
    if (b == ${B.shinL}) limb(p, n, vec3(-0.09, 0.5, 0.0), -amp * 1.4 * max(0.0, cw) - 0.05 * amp);
    limb(p, n, vec3(-0.09, 0.92, 0.0), amp * sw);
  } else if (b == ${B.thighR} || b == ${B.shinR}) {
    if (b == ${B.shinR}) limb(p, n, vec3(0.09, 0.5, 0.0), -amp * 1.4 * max(0.0, -cw) - 0.05 * amp);
    limb(p, n, vec3(0.09, 0.92, 0.0), -amp * sw);
  }
  /* arms, by what the hands are doing */
  float uL = 0.0, fL = 0.15, uR = -amp * sw * 0.7, fR = 0.25 + amp * 0.3, abR = 0.0;
  if (mp > 0.5 && mp < 1.5) { uL = 0.8; fL = 0.45; uR = -0.3; fR = 0.6; }
  else if (mp > 1.5 && mp < 2.5) { uL = 1.32; fL = 0.2; uR = 1.05; fR = 0.85; abR = 0.5; }
  else if (mp > 2.5 && mp < 3.5) { uL = 0.55; fL = 0.65; uR = 0.75; fR = 0.95 + 0.45 * ram; }
  else if (mp > 3.5 && mp < 4.5) { uL = 0.0; fL = 0.1; uR = 0.05; fR = 0.15; }
  else if (mp > 4.5) { uL = 0.75 + work * 0.25; fL = 0.6; uR = 0.75 - work * 0.25; fR = 0.6; }
  if (b == ${B.foreArmL}) limb(p, n, vec3(-0.2, 1.11, 0.0), fL);
  if (b == ${B.upperArmL} || b == ${B.foreArmL}) limb(p, n, vec3(-0.2, 1.4, 0.0), uL);
  if (b == ${B.foreArmR}) limb(p, n, vec3(0.2, 1.11, 0.0), fR);
  if (b == ${B.upperArmR} || b == ${B.foreArmR}) { limb(p, n, vec3(0.2, 1.4, 0.0), uR); if (abR > 0.0) limbZ(p, n, vec3(0.2, 1.4, 0.0), abR); }
  /* the musket: modelled upright, butt at its origin; carried by the hands */
  if (b == ${B.musket}) {
    if (mp > 4.5) { p *= 0.0; }
    else {
      bool fl = part > ${P.flash - 0.5} && part < ${P.flash + 0.5};
      if (fl) p = vec3(0.0, 1.5, -0.035) + (p - vec3(0.0, 1.5, -0.035)) * vec3(1.4, 2.6, 1.4) * flash;
      vec3 t; float a;
      if (mp < 0.5) { a = 0.16; t = vec3(-0.25, 0.82, -0.06); }
      else if (mp < 1.5) { a = -1.33; t = vec3(0.15, 1.0, 0.28); }
      else if (mp < 2.5) { a = -1.53; t = vec3(0.17, 1.43, 0.17); }
      else if (mp < 3.5) { a = -0.12; t = vec3(0.03, 0.02, -0.42); }
      else { a = 0.0; t = vec3(0.27, 0.02, -0.05); }
      p = rx(p, a) + t; n = rx(n, a);
    }
  }
  /* the upper body leans over the hips: forward at the run */
  if (b == ${B.torso} || b == ${B.head} || (b >= ${B.upperArmL} && b <= ${B.musket})) { p = rx(p - vec3(0.0, 0.95, 0.0), -lean) + vec3(0.0, 0.95, 0.0); n = rx(n, -lean); }
  p.y += bob;
  vec3 w = ry(p, yaw) + at;
  vN = ry(n, yaw);
  vW = w;
  vPart = part;
  vRow = U(2, row).w;
  vFlash = flash;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;

/* ───────── the horse and its rider ───────── */
const HORSE_VS = /* glsl */ `
${COMMON}
attribute float bone;
attribute float part;
attribute vec4 aSlot;
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
void limb(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rx(p - pivot, a) + pivot; n = rx(n, a); }
void main() {
  vec3 at; float yaw; float rank;
  if (!place(aSlot, at, yaw, rank)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  int row = int(aSlot.x + 0.5);
  vec4 u2 = U(2, row);
  float gait = u2.x, seed = aSlot.z;
  int b = int(bone + 0.5);
  vec3 p = position, n = normal;
  /* walk (four beats), trot (diagonal pairs), gallop (the hind pair, then the fore pair) */
  float amp = gait < 0.5 ? 0.0 : gait < 1.5 ? 0.3 : gait < 2.5 ? 0.42 : 0.72;
  vec4 off = gait < 1.5 ? vec4(0.25, 0.75, 0.0, 0.5) : gait < 2.5 ? vec4(0.0, 0.5, 0.5, 0.0) : vec4(0.55, 0.65, 0.0, 0.1);
  float ph = u2.y / max(u2.z, 0.5) + hash11(seed * 7.7) * (gait > 2.5 ? 0.25 : 0.06);
  float pitch = gait > 2.5 ? 0.07 * sin(6.2831853 * ph) : 0.0;
  float bob = gait > 1.5 ? 0.06 * abs(sin(6.2831853 * ph * (gait > 2.5 ? 1.0 : 2.0))) : 0.0;
  if (b >= ${B.legFL} && b <= ${B.legHRlow}) {
    int leg = (b - ${B.legFL}) / 2;
    bool low = ((b - ${B.legFL}) - leg * 2) == 1;
    float o = leg == 0 ? off.x : leg == 1 ? off.y : leg == 2 ? off.z : off.w;
    float s = sin(6.2831853 * (ph - o)), c = cos(6.2831853 * (ph - o));
    float zj = leg < 2 ? -0.55 : 0.6;
    if (low) limb(p, n, vec3(0.0, 0.5, zj), (leg < 2 ? -1.0 : 0.7) * amp * 1.6 * max(0.0, c));
    limb(p, n, vec3(0.0, 1.0, zj), amp * s);
  }
  if (b == ${B.neck}) { limb(p, n, vec3(0.0, 1.55, -0.6), 0.08 * sin(6.2831853 * ph * 2.0) * amp); }
  if (b == ${B.tail}) { limb(p, n, vec3(0.0, 1.45, 0.82), -0.3 * amp); }
  /* the rider: the sabre at the shoulder, or forward at the charge */
  float charge = gait > 2.5 ? 1.0 : 0.0;
  if (b == ${B.foreArmR}) limb(p, n, vec3(0.21, 1.92, 0.05), 0.9 + charge * 0.3);
  if (b == ${B.upperArmR} || b == ${B.foreArmR}) limb(p, n, vec3(0.21, 2.2, 0.05), 0.3 + charge * 1.1);
  if (b == ${B.foreArmL}) limb(p, n, vec3(-0.21, 1.92, 0.05), 1.1);
  if (b == ${B.upperArmL} || b == ${B.foreArmL}) limb(p, n, vec3(-0.21, 2.2, 0.05), 0.35);
  if (b == ${B.musket}) {
    float a = charge > 0.5 ? -1.45 : -0.15;
    vec3 t = charge > 0.5 ? vec3(0.27, 2.0, -0.45) : vec3(0.27, 1.72, -0.3);
    p = rx(p, a) + t; n = rx(n, a);
  }
  if (b == ${B.torso} || b == ${B.head} || (b >= ${B.upperArmL} && b <= ${B.musket})) { p = rx(p - vec3(0.0, 1.7, 0.05), -0.12 * charge) + vec3(0.0, 1.7, 0.05); n = rx(n, -0.12 * charge); }
  if (b != ${B.legFL} && b != ${B.legFR} && b != ${B.legHL} && b != ${B.legHR} && b != ${B.legFLlow} && b != ${B.legFRlow} && b != ${B.legHLlow} && b != ${B.legHRlow}) {
    p = rx(p - vec3(0.0, 1.2, 0.0), pitch) + vec3(0.0, 1.2, 0.0); n = rx(n, pitch);
    p.y += bob;
  }
  vec3 w = ry(p, yaw) + at;
  vN = ry(n, yaw);
  vW = w;
  vPart = part;
  vRow = u2.w;
  vFlash = 0.0;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;

/* ───────── the gun ───────── */
const GUN_VS = /* glsl */ `
${COMMON}
attribute float bone;
attribute float part;
attribute vec4 aSlot;
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
void main() {
  vec3 at; float yaw; float rank;
  if (!place(aSlot, at, yaw, rank)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  int row = int(aSlot.x + 0.5);
  vec4 u2 = U(2, row), u3 = U(3, row);
  int b = int(bone + 0.5);
  vec3 p = position, n = normal;
  /* the shot: a flash, the recoil back along the trail, then the crew runs the gun up again */
  float tau = uTime - u3.w - hash11(aSlot.z * 2.3) * 3.0;
  float firing = u2.x > 3.5 && u2.x < 4.5 && tau >= 0.0 ? 1.0 : 0.0;
  float flash = firing * (1.0 - smoothstep(0.0, 0.16, tau));
  float back = firing * (tau < 0.5 ? 1.15 * (1.0 - exp(-tau * 14.0)) : 1.15 * (1.0 - smoothstep(6.0, 11.0, tau)));
  if (part > ${P.flash - 0.5} && part < ${P.flash + 0.5}) p = vec3(0.0, 1.05, -1.55) + (p - vec3(0.0, 1.05, -1.55)) * flash * 1.6;
  if (b == ${B.wheel}) { float a = back / 0.7; vec3 c = vec3(p.x < 0.0 ? -0.72 : 0.72, 0.7, 0.0); vec3 q = p - c; p = c + vec3(q.x, cos(a) * q.y - sin(a) * q.z, sin(a) * q.y + cos(a) * q.z); n = vec3(n.x, cos(a) * n.y - sin(a) * n.z, sin(a) * n.y + cos(a) * n.z); }
  p.z += back;
  vec3 w = ry(p, yaw) + at;
  vN = ry(n, yaw);
  vW = w;
  vPart = part;
  vRow = u2.w;
  vFlash = flash;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;

/* ───────── one surface for all of them ───────── */
const FIGURE_FS = /* glsl */ `
uniform sampler2D uPalette;
uniform vec3 uSun;
uniform vec3 uSunColour;
uniform vec3 uSky;
uniform vec3 uGround;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
${AIR_GLSL}
uniform sampler2D uShade;
uniform vec4 uHRect;
uniform float uShadeOn;
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
/* the sun on this spot: 1 in the open, 0 where the land between it and the sun hides it (the terrain's shadow map) */
float sunlit(vec2 xz) {
  if (uShadeOn < 0.5) return 1.0;
  vec2 size = vec2(textureSize(uShade, 0));
  return texture(uShade, ((xz - uHRect.xy) / uHRect.zw + 0.5) / size).r;
}
void main() {
  vec4 pc = texelFetch(uPalette, ivec2(int(vPart + 0.5), int(vRow + 0.5)), 0);
  vec3 base = pc.rgb;
  if (pc.a < 0.5) {
    /* a colour the source does not name: an uncoloured engraving, its hatching fading to an even grey with distance */
    float s = (vW.x + vW.z) * 16.0 + vW.y * 22.0;
    float w = fwidth(s);
    float line = smoothstep(0.4 - w, 0.4 + w, abs(fract(s) - 0.5));
    float far_ = smoothstep(0.2, 0.6, w);
    base = mix(vec3(0.7, 0.68, 0.64), vec3(0.42, 0.4, 0.37), line * (1.0 - far_) * 0.8 + far_ * 0.12);
  }
  vec3 n = normalize(vN);
  float sun = max(dot(n, uSun), 0.0);
  vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5);
  /* sky light all round, the low sun on one side, a little light back from the ground on the shaded side */
  vec3 col = base * (amb * 1.05 + uSunColour * sun * 0.95 * sunlit(vW.xz));
  if (vPart > ${P.flash - 0.5} && vPart < ${P.flash + 0.5}) col = vec3(1.0, 0.78, 0.38) * 1.6;
  float d = length(vW - uEye);
  col = inAir(col, vW, d);
  gl_FragColor = vec4(col, 1.0);
}`;

/* ───────── a soft shadow under each figure ───────── */
const BLOB_VS = /* glsl */ `
${COMMON}
attribute vec4 aSlot;
uniform float uSize;
varying vec2 vUv;
varying vec3 vW;
void main() {
  vec3 at; float yaw; float rank;
  if (!place(aSlot, at, yaw, rank)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec3 p = vec3(position.x * uSize, 0.0, position.y * uSize * 1.4);
  vec3 w = ry(p, yaw) + at + vec3(0.0, 0.04, 0.0);
  vUv = position.xy;
  vW = w;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const BLOB_FS = /* glsl */ `
varying vec2 vUv;
varying vec3 vW;
uniform float uOpacity;
uniform sampler2D uShade;
uniform vec4 uHRect;
uniform float uShadeOn;
void main() {
  float lit = 1.0;
  if (uShadeOn > 0.5) { vec2 size = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / size).r; }
  float r = length(vUv);
  gl_FragColor = vec4(0.05, 0.05, 0.04, uOpacity * (0.35 + 0.65 * lit) * (1.0 - smoothstep(0.35, 1.0, r)));
}`;

/* ───────── the far figure: one quad turned to the eye, the man (horse, gun) drawn by the fragment shader ───────── */
const SPRITE_VS = /* glsl */ `
${COMMON}
attribute vec4 aSlot;
uniform vec3 uEye;
uniform vec4 uView;          // x: pixels per unit of tan (the screen's height over 2·tan(fov/2))
varying vec2 vUv; varying float vKind; varying float vRow; varying vec3 vW; varying float vCov; varying float vSide; varying float vPhase; varying float vGait; varying float vFlash;
void main() {
  vec3 at; float yaw; float rank;
  if (!place(aSlot, at, yaw, rank)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  int row = int(aSlot.x + 0.5);
  vec4 u2 = U(2, row), u3 = U(3, row);
  float kind = aSlot.w;
  vec2 size = kind < 0.5 ? vec2(0.72, 1.98) : kind < 1.5 ? vec2(2.6, 2.6) : vec2(3.2, 1.5);
  size *= 0.96 + 0.08 * hash11(aSlot.z * 17.0);
  vec3 to = uEye - at; float d = max(length(to), 1.0);
  vec3 f = to / d;
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), f) + vec3(1e-5, 0.0, 0.0));
  /* never under ~1.5 pixels tall: the quad grows, and covers less of itself in step */
  float px = size.y * uView.x / d;
  float grow = max(1.0, 1.5 / max(px, 1e-3));
  vec3 p = at + right * position.x * size.x * grow + vec3(0.0, 1.0, 0.0) * position.y * size.y * grow;
  vCov = 1.0 / grow;
  vSide = abs(sin(atan(-f.x, f.z) - yaw));
  vGait = u2.x;
  vPhase = u2.y / max(u2.z, 0.3) + hash11(aSlot.z * 5.3) * 0.04;
  float tau = uTime - u3.w - hash11(aSlot.z * 3.1) * 0.35;
  vFlash = u2.x > 3.5 && u2.x < 4.5 ? smoothstep(1.2, 1.24, tau) * (1.0 - smoothstep(1.24, 1.5, tau)) : 0.0;
  vUv = position.xy; vKind = kind; vRow = u2.w; vW = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const SPRITE_FS = /* glsl */ `
uniform sampler2D uPalette;
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
${AIR_GLSL}
uniform sampler2D uShade; uniform vec4 uHRect; uniform float uShadeOn;
varying vec2 vUv; varying float vKind; varying float vRow; varying vec3 vW; varying float vCov; varying float vSide; varying float vPhase; varying float vGait; varying float vFlash;
vec3 pal(int part, vec3 none) { vec4 c = texelFetch(uPalette, ivec2(part, int(vRow + 0.5)), 0); return c.a < 0.5 ? none : c.rgb; }
float box(vec2 p, vec2 c, vec2 h) { vec2 q = abs(p - c) - h; return max(q.x, q.y); }
void main() {
  vec2 p = vec2(vUv.x, vUv.y);
  float d = 1.0; vec3 col = vec3(0.0);
  vec3 grey = vec3(0.62, 0.6, 0.57);
  if (vKind < 0.5) {
    /* a man, 1.98 m to the top of his headgear: legs (in step when he walks), coat, arms, head, headgear, musket */
    float walk = vGait > 0.5 && vGait < 3.5 ? sin(6.2831853 * vPhase) * 0.05 : 0.0;
    float legL = box(p, vec2(-0.08 - walk, 0.22), vec2(0.06, 0.22)), legR = box(p, vec2(0.08 + walk, 0.22), vec2(0.06, 0.22));
    float body = box(p, vec2(0.0, 0.6), vec2(0.17, 0.17));
    float arms = box(p, vec2(0.0, 0.6), vec2(0.23, 0.14));
    float head = length((p - vec2(0.0, 0.835)) * vec2(1.0, 1.25)) - 0.075;
    float hat = box(p, vec2(0.0, 0.92), vec2(0.085, 0.055));
    float musket = box(p, vec2(-0.21, 0.72), vec2(0.018, 0.33));
    d = min(min(min(legL, legR), min(body, arms)), min(min(head, hat), musket));
    col = pal(4, grey);                                     /* trousers */
    if (p.y < 0.07) col = pal(10, vec3(0.1));               /* boots */
    if (min(body, arms) < 0.0) col = pal(0, grey * 0.8);    /* coat */
    if (abs(abs(p.x) - (0.62 - p.y) * 0.45) < 0.03 && body < 0.0) col = pal(8, vec3(0.85, 0.83, 0.78)); /* crossbelts */
    if (head < 0.0) col = pal(7, vec3(0.78, 0.62, 0.51));
    if (hat < 0.0) col = pal(5, vec3(0.12));
    if (musket < 0.0) col = p.y > 0.95 ? pal(13, vec3(0.6)) : pal(12, vec3(0.4, 0.29, 0.18));
    if (vFlash > 0.0 && length(p - vec2(-0.21, 1.05)) < 0.15) col = vec3(1.0, 0.8, 0.4) * 2.0;
  } else if (vKind < 1.5) {
    /* a horse and its rider: the horse long when seen from the side, narrow from the front */
    float w = mix(0.12, 0.42, vSide);
    float gallop = vGait > 2.5 ? 0.04 * sin(6.2831853 * vPhase) : 0.0;
    float horse = length((p - vec2(0.0, 0.5 + gallop)) / vec2(w, 0.11)) - 1.0;
    float neck = box(p, vec2(w * 0.85, 0.62 + gallop), vec2(0.06, 0.11));
    float legs = min(box(p, vec2(-w * 0.7, 0.2), vec2(0.03, 0.2)), box(p, vec2(w * 0.7, 0.2), vec2(0.03, 0.2)));
    float rider = box(p, vec2(0.0, 0.72 + gallop), vec2(0.07, 0.13));
    float rhead = length(p - vec2(0.0, 0.9 + gallop)) - 0.045;
    d = min(min(horse * 0.1, neck), min(min(legs, rider), rhead));
    col = vec3(0.24, 0.17, 0.12);                           /* a bay: horses' colours are not in the sources here */
    if (rider < 0.0) col = pal(0, grey * 0.8);
    if (rhead < 0.0) col = pal(5, vec3(0.15));
  } else {
    /* a gun: the barrel on its carriage, two wheels */
    float wheel = length(p - vec2(0.0, 0.42)) - 0.38 * mix(0.3, 1.0, vSide) - 0.02;
    float barrel = box(p, vec2(0.0, 0.55), vec2(mix(0.06, 0.45, vSide), 0.07));
    d = min(wheel * 0.5, barrel);
    col = barrel < 0.0 ? vec3(0.42, 0.36, 0.22) : pal(12, vec3(0.38, 0.32, 0.22));
    if (vFlash > 0.0 && length(p - vec2(0.5 * vSide, 0.55)) < 0.3) col = vec3(1.0, 0.8, 0.4) * 2.2;
  }
  if (d > 0.0) discard;
  float lit = 1.0;
  if (uShadeOn > 0.5) { vec2 size = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / size).r; }
  vec3 amb = mix(uGround, uSky, 0.6);
  vec3 n = normalize(uEye - vW);
  float sun = 0.45 + 0.55 * max(dot(n, uSun), 0.0);
  vec3 c = col * (amb * 0.95 + uSunColour * sun * 0.8 * lit);
  c = inAir(c, vW, length(vW - uEye));
  gl_FragColor = vec4(c, clamp(vCov, 0.0, 1.0));
}`;

/* ───────── the far block: the unit as one shape on the ground, rows of men as stripes ───────── */
const BLOCK_VS = /* glsl */ `
${COMMON}
attribute float aRow;
varying vec2 vLocal;
varying vec4 vDims;
varying float vRowId;
varying vec3 vW;
void main() {
  int row = int(aRow + 0.5);
  vec4 u0 = U(0, row), u1 = U(1, row), u3 = U(3, row), u4 = U(4, row);
  float form = u3.y > 0.5 ? u3.x : u0.w;
  float files = form > 0.5 && form < 1.5 ? max(u4.x, 1.0) : form > 3.5 && form < 4.5 ? 4.0 : max(u1.x, 1.0);
  float rows = ceil(u4.z * u3.z / files);
  float w = files * u1.z, d = max(rows * u1.w, 1.0);
  if (form > 1.5 && form < 2.5) { w = ceil(ceil(u4.z / 4.0) / max(u1.y, 2.0)) * u1.z + u1.z; d = w; }
  vec3 p = vec3(position.x * w, 0.0, position.y * d + (form < 0.5 ? d * 0.5 : 0.0));
  vec3 q = ry(p, u0.z) + vec3(u0.x, 0.0, u0.y);
  q.y = ground(q.xz) + 0.6;
  vLocal = vec2(p.x, p.z);
  vDims = vec4(w, d, u1.z, u1.w);
  vRowId = U(2, row).w;
  vW = q;
  gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0);
}`;
const BLOCK_FS = /* glsl */ `
uniform sampler2D uPalette;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
${AIR_GLSL}
varying vec2 vLocal;
varying vec4 vDims;
varying float vRowId;
varying vec3 vW;
void main() {
  vec4 pc = texelFetch(uPalette, ivec2(${P.coat}, int(vRowId + 0.5)), 0);
  vec3 c = pc.a < 0.5 ? vec3(0.5, 0.48, 0.45) : pc.rgb;
  float r = fract(vLocal.y / max(vDims.w, 0.5));
  float lines = 0.75 + 0.25 * step(0.5, r);
  vec3 col = c * lines;
  float dd = length(vW - uEye);
  col = inAir(col, vW, dd);
  gl_FragColor = vec4(col, 0.92);
}`;

type Model = 'foot' | 'horse' | 'gun' | 'sprite';
interface Bucket { key: string; model: Model; lod: 0 | 1 | 2; geometry: THREE.InstancedBufferGeometry; slots: THREE.InstancedBufferAttribute; mesh: THREE.Mesh; blob?: THREE.Mesh; blobSlots?: THREE.InstancedBufferAttribute }

const hex = (c: string): [number, number, number] => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

export class Crowd {
  readonly group = new THREE.Group();
  readonly units: UnitSpec[] = [];
  private readonly poses: UnitPose[] = [];
  private readonly data: Float32Array;
  private readonly tex: THREE.DataTexture;
  private readonly pal: Uint8Array;
  private readonly palTex: THREE.DataTexture;
  private readonly buckets = new Map<string, Bucket>();
  private readonly lodOf: (0 | 1 | 2 | 3)[] = [];
  private readonly shown: boolean[] = [];
  private readonly dist: number[] = [];
  private readonly materials: Record<Model, THREE.ShaderMaterial>;
  private readonly spriteGeometry: THREE.InstancedBufferGeometry;
  private readonly blobMaterial: THREE.ShaderMaterial;
  private readonly blockMesh: THREE.Mesh;
  private readonly blockRows: THREE.InstancedBufferAttribute;
  private dirty = true;
  readonly uniforms: Record<string, THREE.IUniform>;
  /** figures drawn in the last frame, by detail: near, simplified, as blocks */
  readonly drawn = { near: 0, mid: 0, far: 0, blocks: 0 };
  /** the most figures a frame in full, simplified and flat detail */
  readonly budget = { near: 2500, mid: 8000, far: 160000 };

  /** `height`: a float texture of heights (red), read point by point; `heightRect`: x, z of its first point and the spacing of
   *  its points in metres (columns run east, rows south). */
  constructor(height: THREE.Texture, heightRect: THREE.Vector4, readonly capacity = 512, paletteRows = 64) {
    this.data = new Float32Array(capacity * COLS * 4);
    this.tex = new THREE.DataTexture(this.data, COLS, capacity, THREE.RGBAFormat, THREE.FloatType);
    this.tex.needsUpdate = true;
    this.pal = new Uint8Array(PARTS * paletteRows * 4);
    this.palTex = new THREE.DataTexture(this.pal, PARTS, paletteRows, THREE.RGBAFormat, THREE.UnsignedByteType);
    this.palTex.needsUpdate = true;
    this.uniforms = {
      uUnits: { value: this.tex }, uHeight: { value: height }, uHRect: { value: heightRect }, uCurve: { value: 0 }, uTime: { value: 0 },
      uShade: { value: null }, uShadeOn: { value: 0 },
      uPalette: { value: this.palTex }, uSun: { value: new THREE.Vector3(0.6, 0.4, 0.5).normalize() }, uSunColour: { value: new THREE.Color(1.0, 0.93, 0.82) },
      uSky: { value: new THREE.Color(0.62, 0.68, 0.78) }, uGround: { value: new THREE.Color(0.36, 0.32, 0.25) }, uFog: { value: new THREE.Color(0.72, 0.75, 0.78) },
      uFogDensity: { value: 0.00022 }, uEye: { value: new THREE.Vector3() }, uSize: { value: 0.55 }, uOpacity: { value: 0.32 }, uView: { value: new THREE.Vector4(800, 0, 0, 0) },
      ...airUniforms(),
    };
    const mat = (vs: string): THREE.ShaderMaterial => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: FIGURE_FS, uniforms: this.uniforms, side: THREE.DoubleSide });
    this.materials = { foot: mat(FOOT_VS), horse: mat(HORSE_VS), gun: mat(GUN_VS),
      sprite: new THREE.ShaderMaterial({ vertexShader: SPRITE_VS, fragmentShader: SPRITE_FS, uniforms: this.uniforms, side: THREE.DoubleSide, alphaToCoverage: true }) };
    this.spriteGeometry = new THREE.InstancedBufferGeometry();
    this.spriteGeometry.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    this.spriteGeometry.setIndex([0, 1, 2, 0, 2, 3]);
    this.blobMaterial = new THREE.ShaderMaterial({ vertexShader: BLOB_VS, fragmentShader: BLOB_FS, uniforms: this.uniforms, transparent: true, depthWrite: false });
    /* the far blocks */
    const quad = new THREE.InstancedBufferGeometry();
    quad.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
    quad.setIndex([0, 2, 1, 0, 3, 2]);
    this.blockRows = new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1);
    quad.setAttribute('aRow', this.blockRows);
    quad.instanceCount = 0;
    this.blockMesh = new THREE.Mesh(quad, new THREE.ShaderMaterial({ vertexShader: BLOCK_VS, fragmentShader: BLOCK_FS, uniforms: this.uniforms, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    this.blockMesh.frustumCulled = false;
    this.group.add(this.blockMesh);
  }

  /** A palette row: one colour a part (P), or null where the source names no colour. */
  palette(row: number, colours: Partial<Record<keyof typeof P, string | null>>): void {
    for (const [name, at] of Object.entries(P)) {
      const c = colours[name as keyof typeof P];
      const i = (row * PARTS + at) * 4;
      if (c) { const [r, g, b] = hex(c); this.pal.set([r, g, b, 255], i); }
      else this.pal.set([0, 0, 0, 0], i);
    }
    this.palTex.needsUpdate = true;
  }

  add(spec: UnitSpec): number {
    const row = this.units.length;
    if (row >= this.capacity) throw new Error('crowd: no room for another unit');
    this.units.push(spec);
    this.poses.push({ x: 0, z: 0, yaw: 0, form: spec.kind === 'gun' ? 'line' : 'line', gait: 'halt', odometer: 0, alive: 1 });
    this.lodOf.push(3);
    this.shown.push(true);
    this.dist.push(0);
    this.dirty = true;
    return row;
  }

  set(row: number, pose: UnitPose): void { this.poses[row] = pose; }
  pose(row: number): UnitPose { return this.poses[row]!; }

  private model(spec: UnitSpec): string {
    return spec.kind === 'gun' ? `gun:${spec.calibre ?? 'heavy'}` : spec.kind === 'horse' ? `horse:${spec.headgear}:${spec.cuirass ? 1 : 0}:${spec.lance ? 1 : 0}` : `foot:${spec.headgear}`;
  }

  private bucket(key: string, lod: 0 | 1 | 2, spec: UnitSpec): Bucket {
    const k = lod === 2 ? 'sprite' : `${key}|${lod}`;
    let bk = this.buckets.get(k);
    if (bk) return bk;
    const model: Model = lod === 2 ? 'sprite' : spec.kind === 'gun' ? 'gun' : spec.kind === 'horse' ? 'horse' : 'foot';
    const geometry = model === 'sprite' ? this.spriteGeometry.clone() as THREE.InstancedBufferGeometry
      : model === 'gun' ? gun(spec.calibre ?? 'heavy') : model === 'horse' ? horseAndRider(lod as 0 | 1, spec.headgear, { cuirass: spec.cuirass, lance: spec.lance }) : infantryman(lod as 0 | 1, spec.headgear);
    const slots = new THREE.InstancedBufferAttribute(new Float32Array(4 * 1024), 4);
    slots.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('aSlot', slots);
    geometry.instanceCount = 0;
    const mesh = new THREE.Mesh(geometry, this.materials[model]);
    mesh.frustumCulled = false;
    this.group.add(mesh);
    bk = { key: k, model, lod, geometry, slots, mesh };
    if (model === 'foot' || model === 'horse') {
      const g = new THREE.InstancedBufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
      g.setIndex([0, 2, 1, 0, 3, 2]);
      const bs = new THREE.InstancedBufferAttribute(new Float32Array(4 * 1024), 4);
      g.setAttribute('aSlot', bs);
      g.instanceCount = 0;
      const blob = new THREE.Mesh(g, this.blobMaterial);
      blob.frustumCulled = false;
      blob.renderOrder = -1;
      this.group.add(blob);
      bk.blob = blob; bk.blobSlots = bs;
    }
    this.buckets.set(k, bk);
    return bk;
  }

  /** The frame: writes every unit's row, sorts units by distance into the three kinds of detail, refills what changed. */
  update(camera: THREE.Camera, time: number): void {
    this.uniforms.uTime!.value = time;
    (this.uniforms.uEye!.value as THREE.Vector3).copy(camera.position);
    const d = this.data;
    for (let r = 0; r < this.units.length; r++) {
      const s = this.units[r]!, p = this.poses[r]!, o = r * COLS * 4;
      d[o] = p.x; d[o + 1] = p.z; d[o + 2] = p.yaw; d[o + 3] = FORM[p.form];
      d[o + 4] = s.files; d[o + 5] = s.ranks; d[o + 6] = s.fileSpacing; d[o + 7] = s.rankSpacing;
      d[o + 8] = GAIT[p.gait]; d[o + 9] = p.odometer; d[o + 10] = p.stride ?? s.stride; d[o + 11] = s.palette;
      d[o + 12] = FORM[p.formTo ?? p.form]; d[o + 13] = p.blend ?? 0; d[o + 14] = p.alive; d[o + 15] = p.volley ?? -1e6;
      d[o + 16] = s.columnFiles; d[o + 17] = s.crewPerGun ?? 8; d[o + 18] = s.men; d[o + 19] = 0;
      this.dist[r] = Math.hypot(camera.position.x - p.x, camera.position.y, camera.position.z - p.z);
      const on = p.alive > 0;
      if (on !== this.shown[r]) { this.shown[r] = on; this.dirty = true; }
    }
    /* detail by distance, with a margin so a unit at the edge does not flicker between two, within the budgets: nearest first */
    const order = this.units.map((_, r) => r).filter((r) => this.shown[r]).sort((a, b) => this.dist[a]! - this.dist[b]!);
    let near = 0, mid = 0, far = 0;
    for (const r of order) {
      const was = this.lodOf[r]!, dist = this.dist[r]!, men = this.units[r]!.men;
      let lod: 0 | 1 | 2 | 3 = dist < NEAR + (was === 0 ? 15 : -15) ? 0 : dist < MID + (was <= 1 ? 30 : -30) ? 1 : dist < FAR + (was <= 2 ? 80 : -80) ? 2 : 3;
      if (lod === 0 && near + men > this.budget.near) lod = 1;
      if (lod === 1 && mid + men > this.budget.mid) lod = 2;
      if (lod === 2 && far + men > this.budget.far) lod = 3;
      if (lod === 0) near += men; else if (lod === 1) mid += men; else if (lod === 2) far += men;
      if (lod !== was) { this.lodOf[r] = lod; this.dirty = true; }
    }
    this.tex.needsUpdate = true;
    if (this.dirty) this.refill();
  }

  private refill(): void {
    this.dirty = false;
    const lists = new Map<string, { spec: UnitSpec; rows: number[] }>();
    for (const bk of this.buckets.values()) lists.set(bk.key, { spec: this.units[0]!, rows: [] });
    const blocks: number[] = [];
    for (let r = 0; r < this.units.length; r++) {
      const s = this.units[r]!, lod = this.lodOf[r]!;
      if (!this.shown[r]) continue;
      if (lod === 3) { blocks.push(r); continue; }
      const useLod: 0 | 1 | 2 = s.kind === 'gun' && lod < 2 ? 0 : lod;
      const bk = this.bucket(this.model(s), useLod, s);
      const l = lists.get(bk.key) ?? { spec: s, rows: [] };
      l.spec = s; l.rows.push(r);
      lists.set(bk.key, l);
    }
    this.drawn.near = 0; this.drawn.mid = 0; this.drawn.far = 0;
    for (const bk of this.buckets.values()) {
      const rows = lists.get(bk.key)?.rows ?? [];
      const total = rows.reduce((n, r) => n + this.units[r]!.men, 0);
      let arr = bk.slots.array as Float32Array;
      if (arr.length < total * 4) {
        arr = new Float32Array(Math.ceil(total * 1.5) * 4);
        bk.slots = new THREE.InstancedBufferAttribute(arr, 4);
        bk.slots.setUsage(THREE.DynamicDrawUsage);
        bk.geometry.setAttribute('aSlot', bk.slots);
        if (bk.blob) { bk.blobSlots = new THREE.InstancedBufferAttribute(new Float32Array(arr.length), 4); (bk.blob.geometry as THREE.InstancedBufferGeometry).setAttribute('aSlot', bk.blobSlots); }
      }
      let i = 0;
      for (const r of rows) {
        const sp = this.units[r]!, men = sp.men, kind = sp.kind === 'horse' ? 1 : sp.kind === 'gun' ? 2 : 0;
        for (let m = 0; m < men; m++) {
          /* each man's seed: also the order in which a unit's men fall out as it loses strength */
          const seed = seedOf(r, m);
          arr[i * 4] = r; arr[i * 4 + 1] = m; arr[i * 4 + 2] = seed; arr[i * 4 + 3] = kind;
          i++;
        }
      }
      bk.geometry.instanceCount = i;
      bk.slots.needsUpdate = true;
      if (bk.blob && bk.blobSlots) {
        (bk.blobSlots.array as Float32Array).set(arr.subarray(0, i * 4));
        bk.blobSlots.needsUpdate = true;
        (bk.blob.geometry as THREE.InstancedBufferGeometry).instanceCount = bk.lod === 0 ? i : 0;
      }
      if (bk.lod === 0) this.drawn.near += i; else if (bk.lod === 1) this.drawn.mid += i; else this.drawn.far += i;
    }
    const br = this.blockRows.array as Float32Array;
    blocks.forEach((r, k) => { br[k] = r; });
    this.blockRows.needsUpdate = true;
    (this.blockMesh.geometry as THREE.InstancedBufferGeometry).instanceCount = blocks.length;
    this.drawn.blocks = blocks.reduce((n, r) => n + this.units[r]!.men, 0);
  }

  /** The terrain's shadow map (one texel per height point; red = sunlit), and the earth's curve (1 / 2R; 0 on a flat ground). */
  terrain(shade: THREE.Texture | null, curve: number): void {
    this.uniforms.uShade!.value = shade;
    this.uniforms.uShadeOn!.value = shade ? 1 : 0;
    this.uniforms.uCurve!.value = curve;
  }

  /** Sun and sky for the figures' light, and the haze over distance. */
  light(sun: THREE.Vector3, sky: THREE.Color, ground: THREE.Color, fog: THREE.Color, density: number): void {
    (this.uniforms.uSun!.value as THREE.Vector3).copy(sun).normalize();
    (this.uniforms.uSky!.value as THREE.Color).copy(sky);
    (this.uniforms.uGround!.value as THREE.Color).copy(ground);
    (this.uniforms.uFog!.value as THREE.Color).copy(fog);
    this.uniforms.uFogDensity!.value = density;
  }

  dispose(): void {
    for (const bk of this.buckets.values()) { bk.geometry.dispose(); bk.blob?.geometry.dispose(); }
    for (const m of Object.values(this.materials)) m.dispose();
    this.blobMaterial.dispose(); this.blockMesh.geometry.dispose(); this.spriteGeometry.dispose(); (this.blockMesh.material as THREE.Material).dispose();
    this.tex.dispose(); this.palTex.dispose();
  }
}

const frac = (x: number): number => x - Math.floor(x);
/** A man's seed, as the crowd gives it (the shader's own random numbers start from it). */
export const seedOf = (row: number, man: number): number => frac(Math.sin((row * 7919 + man * 104729) * 0.0001) * 43758.5453);
/** The shader's hash, on the CPU: so the smoke of a gun leaves its muzzle at the instant the shader fires it. */
export const hash11 = (q: number): number => { let p = frac(q * 0.1031); p *= p + 33.33; p *= p + p; return frac(p); };

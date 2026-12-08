/* field3d/common.ts — what the drill ground and the battlefield share: the sun of the hour, the sky, the colours of the plates. */
import * as THREE from 'three';
import { D2R } from '../core/math';
import { sunDirection } from '../core/sun';
import type { UniformDrawing } from '../types/chronoglobe';
import type { P } from './geometry';

/** The sun at a place and an hour (local solar time), in the field's own frame: x east, y up, z south. */
export function localSun(lat: number, lng: number, day: number, hour: number): THREE.Vector3 {
  const s = sunDirection(day, hour, lng), la = lat * D2R, lo = lng * D2R;
  const east = [-Math.sin(lo), 0, -Math.cos(lo)], north = [-Math.sin(la) * Math.cos(lo), Math.cos(la), Math.sin(la) * Math.sin(lo)];
  const up = [Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)];
  const d = (a: number[]): number => s[0] * a[0]! + s[1] * a[1]! + s[2] * a[2]!;
  return new THREE.Vector3(d(east), d(up), -d(north)).normalize();
}

/** Day of the year of an ISO date (Gregorian), 1 for the first of January. */
export function dayOfYear(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000) + 1;
}

/* ───────── the colours of the plates ───────── */
export type Palette = Partial<Record<keyof typeof P, string | null>>;
/* the colours that are not the dress's: skin, leather, wood, steel, the flash; and a horse's coat — a bay, each horse a shade
   darker or lighter (field3d/crowd.ts): the plates do not give horses' colours, and a horse is not a uniform */
export const MATERIAL: Palette = { skin: '#c79f82', boots: '#1d1b19', wood: '#6b4a2e', steel: '#8b9096', flash: '#ffd27a', hide: '#5e3f29' };
const first = (c?: string): string | null => (!c || c === 'unknown' ? null : c.split('/')[0] ?? null);
/** A unit's palette from its uniform plate: only the colours the plate's source names; the rest stay unknown (hatched). */
export function fromPlate(d: UniformDrawing | undefined): Palette {
  if (!d) return { ...MATERIAL };
  return {
    ...MATERIAL,
    /* the breast: the lapels' colour where the coat has lapels; a coat without them shows its own cloth there */
    coat: first(d.coat), collar: first(d.collar ?? d.facing), cuffs: first(d.cuffs ?? d.facing), lapels: d.body === 'lapelled-coat' ? first(d.lapels) : first(d.coat),
    trousers: first(d.trousers), headgear: first(d.headgearColour), plume: first(d.plume), belts: first(d.belts),
    metal: d.metal === 'silver' ? '#c9ccd0' : '#c9a227', epaulettes: d.epaulettes ? first(d.epaulettesColour) : null,
    armour: d.armour === 'cuirass-black' ? '#1f1f22' : d.armour === 'cuirass-brass' ? '#b8923a' : d.armour === 'cuirass-steel' ? '#9ea4aa' : null,
  };
}

/* ───────── the air of the hour ───────── */
/** Light by the sun's height. The numbers are the screen's own (the field's shaders light in display values, as the figures'
 *  palettes are): `sky` and `bounce` are the light from above and from the ground, `top` and `horizon` the sky drawn. */
export interface Air { sun: THREE.Vector3; sunColour: THREE.Color; sky: THREE.Color; bounce: THREE.Color; top: THREE.Color; horizon: THREE.Color; fog: THREE.Color }
const step = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rgb = (r: number, g: number, b: number): THREE.Color => new THREE.Color(r, g, b);
/** A clear day, warm and low at sunrise, white by mid-morning, dark after sunset. A clear sky is the engine's default, not a
 *  record of the weather: where the cartridge has no weather for the day, the page says so. */
export function airOf(sun: THREE.Vector3): Air {
  const elev = Math.asin(Math.max(-1, Math.min(1, sun.y))) / D2R;
  const day = step(-1, 25, elev), lit = step(-3, 2, elev), dark = 1 - step(-9, 0, elev);
  const night = (c: THREE.Color, to: THREE.Color): THREE.Color => c.lerp(to, dark);
  const sunColour = rgb(1.0, 0.7, 0.45).lerp(rgb(1.0, 0.95, 0.88), step(0, 25, elev)).multiplyScalar(lit);
  const sky = night(rgb(0.44, 0.47, 0.56).lerp(rgb(0.6, 0.66, 0.74), day), rgb(0.08, 0.09, 0.13));
  const bounce = night(rgb(0.33, 0.28, 0.23).lerp(rgb(0.45, 0.41, 0.34), day), rgb(0.05, 0.05, 0.06));
  const top = night(rgb(0.33, 0.4, 0.53).lerp(rgb(0.42, 0.57, 0.76), day), rgb(0.03, 0.04, 0.07));
  const horizon = night(rgb(0.93, 0.75, 0.57).lerp(rgb(0.82, 0.84, 0.84), step(2, 20, elev)), rgb(0.1, 0.11, 0.15));
  return { sun, sunColour, sky, bounce, top, horizon, fog: horizon.clone() };
}

/** The sky: deeper overhead, pale at the horizon, a glow round the sun. */
export function skyDome(): { mesh: THREE.Mesh; set(air: Air): void; veil(k: number, colour: THREE.Color): void; dispose(): void } {
  const uniforms = {
    uSun: { value: new THREE.Vector3(0, 1, 0) }, uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() },
    uVeil: { value: 0 }, uVeilColour: { value: new THREE.Color() },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }',
    /* uVeil: how far the eye stands inside the morning fog — the sky goes to the fog's own white, most at the horizon, and the
       sun's disc dims to a pale glow through it */
    fragmentShader: `varying vec3 vD; uniform vec3 uSun; uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uGlow; uniform float uVeil; uniform vec3 uVeilColour;
      void main(){ vec3 d = normalize(vD); float k = pow(max(d.y, 0.0), 0.55); vec3 c = mix(uHor, uTop, k);
        float g = max(dot(d, uSun), 0.0);
        c = mix(c, uVeilColour, uVeil * (1.0 - 0.55 * k));
        c += uGlow * (pow(g, 10.0) * 0.32 * (1.0 + uVeil) + pow(g, 1400.0) * 1.4 * (1.0 - 0.85 * uVeil));
        gl_FragColor = vec4(c, 1.0); }`,
    side: THREE.BackSide, depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(30000, 32, 16), material);
  mesh.renderOrder = -1;
  return {
    mesh,
    set(air) { uniforms.uSun.value.copy(air.sun); uniforms.uTop.value.copy(air.top); uniforms.uHor.value.copy(air.horizon); uniforms.uGlow.value.copy(air.sunColour); },
    veil(k, colour) { uniforms.uVeil.value = k; uniforms.uVeilColour.value.copy(colour); },
    dispose() { mesh.geometry.dispose(); material.dispose(); },
  };
}

/* ───────── the air over the field: the morning fog in the valleys, the haze and the smoke over all ─────────
   One chunk for every shader that draws on the field (the land, the figures, the far blocks, the lines), so a man, the ground he
   stands on and the brook beside him sink into the same fog. It needs uFog, uFogDensity and uEye declared before it.

   The valley fog is even up to its top over the floor and thins above it in a few metres; the haze and the smoke thin
   exponentially with height. Between the eye and a point the height over the floor changes about linearly (the fog's floor may
   change too: it is the lowest ground near each end), and the optical depth of such layers has a closed form — no marching, no
   texture read beyond one for the floor. */
export const AIR_GLSL = /* glsl */ `
uniform sampler2D uPool; uniform vec4 uPoolGrid;
uniform vec4 uMist;        // x density inside the fog (1/m), y its depth above the floor (m), z strength 0..1, w the floor under the eye
uniform vec4 uHaze;        // x density at the base (1/m), y scale height (m), z strength 0..1, w the base height
uniform vec3 uMistColour; uniform vec3 uHazeColour; uniform vec3 uMistGlow; uniform vec3 uSunAir; uniform float uCurveAir;
float airFloor(vec2 xz) {
  vec2 s = vec2(textureSize(uPool, 0));
  return texture(uPool, ((xz - uPoolGrid.xy) / uPoolGrid.zw + 0.5) / s).r;
}
/* an exponential layer: density d0·exp(−u/H) at height u over its base; u0 at the eye, u1 at the point, L between them */
float airExp(float d0, float H, float u0, float u1, float L) {
  float a = max(u0 / H, -3.0), b = max(u1 / H, -3.0), ea = exp(-a), eb = exp(-b);
  return d0 * L * (abs(b - a) < 1e-3 ? 0.5 * (ea + eb) : (ea - eb) / (b - a));
}
/* the valley fog: even density up to its top T over the floor, and above the top it thins in a few metres (a radiation fog has a
   sharp top: a man on a kurgan stands in the sun above it) */
const float FOG_EDGE = 3.0;
float airFog(float d0, float T, float u0, float u1, float L) {
  float lo = min(u0, u1), hi = max(u0, u1);
  if (hi <= T) return d0 * L;
  if (lo >= T) return airExp(d0, FOG_EDGE, u0 - T, u1 - T, L);
  float f = (T - lo) / max(hi - lo, 1e-4);          // the share of the way spent under the top
  return d0 * L * f + airExp(d0, FOG_EDGE, 0.0, hi - T, L * (1.0 - f));
}
vec3 inAir(vec3 col, vec3 p, float d) {
  col = mix(col, uFog, clamp(1.0 - exp(-uFogDensity * uFogDensity * d * d), 0.0, 1.0));
  if (uMist.z + uHaze.z <= 0.0) return col;
  float hp = p.y + uCurveAir * dot(p.xz, p.xz), he = uEye.y + uCurveAir * dot(uEye.xz, uEye.xz);
  vec3 v = (p - uEye) / max(d, 1e-3);
  float glow = pow(max(dot(v, uSunAir), 0.0), 6.0);
  if (uHaze.z > 0.0) {
    float t = uHaze.z * airExp(uHaze.x, uHaze.y, he - uHaze.w, hp - uHaze.w, d);
    col = mix(col, uHazeColour + uMistGlow * glow * 0.5, 1.0 - exp(-t));
  }
  if (uMist.z > 0.0) {
    float t = uMist.z * airFog(uMist.x, uMist.y, he - uMist.w, hp - airFloor(p.xz), d);
    col = mix(col, uMistColour + uMistGlow * glow, 1.0 - exp(-t));
  }
  return col;
}`;

/** The air's uniforms, with nothing in the air: a 1×1 floor far below and both layers at strength 0. */
export function airUniforms(): Record<string, THREE.IUniform> {
  const none = new THREE.DataTexture(new Uint16Array([THREE.DataUtils.toHalfFloat(-1000)]), 1, 1, THREE.RedFormat, THREE.HalfFloatType);
  none.needsUpdate = true;
  return {
    uPool: { value: none }, uPoolGrid: { value: new THREE.Vector4(0, 0, 1, 1) },
    uMist: { value: new THREE.Vector4(0.045, 12, 0, -1000) }, uHaze: { value: new THREE.Vector4(0.002, 60, 0, -1000) },
    uMistColour: { value: new THREE.Color(0.8, 0.82, 0.84) }, uHazeColour: { value: new THREE.Color(0.6, 0.58, 0.55) },
    uMistGlow: { value: new THREE.Color(0, 0, 0) }, uSunAir: { value: new THREE.Vector3(0, 1, 0) }, uCurveAir: { value: 0 },
  };
}

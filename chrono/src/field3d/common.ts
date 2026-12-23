/* field3d/common.ts — what the drill ground and the battlefield share: the sun of the hour, the sky, the colours of the plates. */
import * as THREE from 'three';
import { NOISE_GLSL, SUN_GLSL } from './shared/finish';
import { CLOUDS_GLSL } from './shared/clouds';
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
/** The tones of what a plate does not colour (a reconstruction, said on the card): a neutral cloth, leather and metal of the
 *  time — never a guessed facing. A knapsack, a saddle cloth, a sash, the cords, a headdress whose plate gives no colour. */
export const NEUTRAL: Palette = {
  coat: '#5a5751', collar: '#5a5751', cuffs: '#5a5751', lapels: '#5a5751', trousers: '#c2bcae', headgear: '#2a2927', plume: '#4a4743',
  belts: '#d3ccbc', metal: '#a89f86', boots: '#1d1b19', pack: '#5b4d3f', cloth: '#504a43', armour: '#8f9398', epaulettes: '#7b776e',
  sash: '#7e796f', cords: '#cdc6b6',
};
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
 *  palettes are): `sky` and `bounce` are the light from above and from the ground, `top` and `horizon` the sky drawn — `horizon`
 *  on the sun's side, `anti` opposite it; `fog` the near air on the sun's side and `far` the far air away from it (the far
 *  planes go colder and lighter, the air towards a low sun warm); `night` 0 by day to 1 in the dark. */
export interface Air {
  sun: THREE.Vector3; sunColour: THREE.Color; sky: THREE.Color; bounce: THREE.Color; top: THREE.Color; horizon: THREE.Color; anti: THREE.Color;
  fog: THREE.Color; far: THREE.Color; night: number;
}
/** What the cartridge's air of the hour does to the light (core/air.ts, the town's fire records): all 0..1. */
export interface Weather { smoke: number; haze: number; rain: number; fire: number }
const step = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rgb = (r: number, g: number, b: number): THREE.Color => new THREE.Color(r, g, b);
/** a colour by the sun's height: keys in degrees, colours between them eased */
function ramp(elev: number, keys: [number, THREE.Color][]): THREE.Color {
  if (elev <= keys[0]![0]) return keys[0]![1].clone();
  for (let i = 1; i < keys.length; i++) {
    const [e1, c1] = keys[i]!, [e0, c0] = keys[i - 1]!;
    if (elev <= e1) return c0.clone().lerp(c1, step(e0, e1, elev));
  }
  return keys[keys.length - 1]![1].clone();
}
/* the day's light by the sun's height: the night (obsidian, #07090D in the print), the blue hour, the golden hour, the day */
const SUN_KEYS: [number, THREE.Color][] = [[-2, rgb(0.9, 0.34, 0.14)], [0.5, rgb(1.0, 0.46, 0.2)], [4, rgb(1.0, 0.62, 0.34)], [10, rgb(1.0, 0.8, 0.58)], [22, rgb(1.0, 0.92, 0.8)], [40, rgb(1.0, 0.96, 0.9)]];
const SKY_KEYS: [number, THREE.Color][] = [[-14, rgb(0.085, 0.1, 0.16)], [-6, rgb(0.12, 0.14, 0.24)], [0, rgb(0.3, 0.33, 0.46)], [6, rgb(0.42, 0.47, 0.6)], [20, rgb(0.56, 0.63, 0.73)], [40, rgb(0.6, 0.66, 0.74)]];
const BOUNCE_KEYS: [number, THREE.Color][] = [[-14, rgb(0.04, 0.045, 0.06)], [-4, rgb(0.08, 0.07, 0.08)], [2, rgb(0.3, 0.24, 0.19)], [20, rgb(0.44, 0.4, 0.33)], [40, rgb(0.46, 0.42, 0.35)]];
const TOP_KEYS: [number, THREE.Color][] = [[-14, rgb(0.018, 0.024, 0.04)], [-7, rgb(0.05, 0.07, 0.14)], [-2, rgb(0.14, 0.19, 0.33)], [5, rgb(0.27, 0.37, 0.55)], [20, rgb(0.38, 0.53, 0.74)], [40, rgb(0.42, 0.57, 0.76)]];
/* the horizon towards the sun: an ember band at dusk, gold at the golden hour, a pale haze by day */
const HOR_KEYS: [number, THREE.Color][] = [[-14, rgb(0.05, 0.055, 0.08)], [-7, rgb(0.26, 0.15, 0.14)], [-2, rgb(0.78, 0.38, 0.2)], [2, rgb(0.98, 0.6, 0.32)], [8, rgb(0.96, 0.78, 0.55)], [20, rgb(0.84, 0.84, 0.82)], [40, rgb(0.8, 0.84, 0.86)]];
/* the horizon away from the sun: the earth's shadow, blue-violet at dusk, lazurite by day */
const ANTI_KEYS: [number, THREE.Color][] = [[-14, rgb(0.04, 0.05, 0.075)], [-6, rgb(0.11, 0.12, 0.2)], [-1, rgb(0.3, 0.3, 0.42)], [4, rgb(0.52, 0.55, 0.66)], [20, rgb(0.7, 0.76, 0.84)], [40, rgb(0.74, 0.8, 0.87)]];
const GREY = rgb(0.6, 0.61, 0.62);
const SMOKE_SKY = rgb(0.42, 0.37, 0.33);
const FIRE_SKY = rgb(0.62, 0.2, 0.06);
/** The light of the hour. A clear sky is the engine's default, not a record of the weather: where the cartridge's air of the hour
 *  has smoke, haze or rain, the sun dims and reddens through the smoke and the sky greys under the rain; a town on fire lights
 *  the smoke over it from below, and the night takes that glow. Without the cartridge's air the page says the sky is a default. */
export function airOf(sun: THREE.Vector3, w: Weather = { smoke: 0, haze: 0, rain: 0, fire: 0 }): Air {
  const elev = Math.asin(Math.max(-1, Math.min(1, sun.y))) / D2R;
  const lit = step(-2.5, 1.5, elev), night = 1 - step(-12, -1, elev), day = step(0, 20, elev);
  const sunColour = ramp(elev, SUN_KEYS).multiplyScalar(lit);
  const sky = ramp(elev, SKY_KEYS), bounce = ramp(elev, BOUNCE_KEYS), top = ramp(elev, TOP_KEYS);
  const horizon = ramp(elev, HOR_KEYS), anti = ramp(elev, ANTI_KEYS);
  // Skylight scattered out of the direct beam reaches the shadow side.
  // The distinction is strongest near sunrise, when the sun is amber.
  const clear = (1 - Math.min(1, w.rain)) * (1 - .68 * w.smoke);
  sky.multiply(rgb(.96, 1.01, 1.09)).multiplyScalar(1 + .11 * lit * (1 - day));
  bounce.lerp(sky, .12 * clear);
  top.multiply(rgb(.82, .95, 1.06));
  sunColour.multiplyScalar(1 + .075 * clear);
  /* the smoke of the day: the sun through it goes red and dim, the sky brown-grey; the rain: an overcast, grey and soft */
  const smoke = Math.min(1, w.smoke * 0.9 + w.haze * 0.35), rain = Math.min(1, w.rain);
  sunColour.multiply(rgb(1, 1 - 0.38 * smoke, 1 - 0.62 * smoke)).multiplyScalar((1 - 0.5 * smoke) * Math.max(0.06, 1 - 1.7 * rain));
  const grey = GREY.clone().multiplyScalar(0.25 + 0.75 * step(-6, 15, elev));
  for (const c of [sky, top, horizon, anti]) c.lerp(grey, Math.min(0.92, rain * 1.5)).lerp(SMOKE_SKY.clone().multiplyScalar(0.2 + 0.8 * day), smoke * 0.25);
  /* a town on fire at night: the smoke over it glows, and that glow comes down as light from above */
  if (w.fire > 0) {
    const f = w.fire * (0.25 + 0.75 * night);
    sky.add(FIRE_SKY.clone().multiplyScalar(0.14 * f)); bounce.add(FIRE_SKY.clone().multiplyScalar(0.07 * f));
    horizon.lerp(FIRE_SKY, 0.1 * f);
  }
  const fog = horizon.clone().lerp(anti, 0.25);
  const far = anti.clone().lerp(top, 0.18).lerp(rgb(0.8, 0.84, 0.9), 0.12 * day);
  return { sun, sunColour, sky, bounce, top, horizon, anti, fog, far, night };
}

/** The sky: deeper overhead, the horizon warm on the sun's side and cool opposite (the earth's shadow at dusk), a glow round the
 *  sun, and a town's fire on the low sky in its direction. */
/** The share of the sky clouded on a fair day (ours, as in the 1:1 scenes: field3d/room/atmosphere.ts FAIR), and under rain:
 *  the clouds close over as the rain of the hour grows, to an overcast at a steady rain. */
export const FAIR_SKY = 0.34;
export const cloudCover = (rain: number): number => Math.min(1, FAIR_SKY + 1.4 * Math.max(0, rain));

export function skyDome(): { mesh: THREE.Mesh; u: Record<string, THREE.IUniform>; set(air: Air): void; veil(k: number, colour: THREE.Color): void; fire(dir: THREE.Vector3, k: number): void;
  /** the clouds at the scene's second (they drift and change by it alone) and the share of the sky they cover, 0..1 */
  clouds(seconds: number, cover: number): void; dispose(): void } {
  const uniforms = {
    uSun: { value: new THREE.Vector3(0, 1, 0) }, uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uAnti: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() },
    uVeil: { value: 0 }, uVeilColour: { value: new THREE.Color() }, uFireDir: { value: new THREE.Vector4(1, 0, 0, 0) }, uFireSky: { value: FIRE_SKY.clone() },
    uCloudT: { value: 0 }, uCloud: { value: FAIR_SKY },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }',
    /* uVeil: how far the eye stands inside the morning fog — the sky goes to the fog's own white, most at the horizon, and the
       sun's disc dims to a pale glow through it */
    fragmentShader: `varying vec3 vD; uniform vec3 uSun; uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uAnti; uniform vec3 uGlow; uniform float uVeil; uniform vec3 uVeilColour;
      ${SUN_GLSL}
      ${NOISE_GLSL}
      /* the clouds: one sky for every engine (field3d/shared/clouds.ts) — where a cloud is and how the sun falls on it; the
         colours are the field's own: the shade of the air under it, the sun's colour of the hour on its crown */
      uniform float uCloudT; uniform float uCloud;
      ${CLOUDS_GLSL}
      uniform vec4 uFireDir; uniform vec3 uFireSky;
      void main(){ vec3 d = normalize(vD); float up = max(d.y, 0.0), k = pow(up, 0.55);
        vec2 dh = normalize(d.xz + vec2(1e-5)), sh = normalize(uSun.xz + vec2(1e-5));
        float low = 1.0 - smoothstep(0.1, 0.6, uSun.y), side = dot(dh, sh) * 0.5 + 0.5;
        /* the horizon's colour by the azimuth: the band towards a low sun is narrow and warm, away from it the cool shadow */
        vec3 hor = mix(uAnti, uHor, mix(0.55 + 0.25 * side, side * side * (3.0 - 2.0 * side), low));
        vec3 c = mix(hor, uTop, pow(up, mix(0.42, 0.32, low * (1.0 - side))));
        float g = max(dot(d, uSun), 0.0);
        vec3 cl = clouds(d, normalize(uSun), uCloudT, uCloud);
        float hide = cl.x * (1.0 - 0.8 * uVeil);
        c = mix(c, mix(c, hor * 0.85, 0.62) + uGlow * (0.21 + 0.32 * g * g) * cl.y, hide * 0.89);
        c = mix(c, uVeilColour, uVeil * (1.0 - 0.55 * k));
        c += sunlitHaze(d, uSun, uGlow, uSun.y) * (1.0 - 0.7 * uVeil);
        c += uGlow * (pow(g, 10.0) * 0.20 * (1.0 + uVeil) + pow(g, 3.0) * 0.16 * low * (1.0 - up) + pow(g, 1400.0) * 1.4 * (1.0 - 0.85 * uVeil) * (1.0 - 0.9 * hide));
        if (uFireDir.w > 0.0) { float t = dot(dh, normalize(uFireDir.xz + vec2(1e-5))) * 0.5 + 0.5; c += uFireSky * uFireDir.w * pow(t, 4.0) * exp(-up * 5.0); }
        gl_FragColor = vec4(c, 1.0); }`,
    side: THREE.BackSide, depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(30000, 32, 16), material);
  mesh.renderOrder = -1;
  return {
    mesh, u: uniforms,
    set(air) { uniforms.uSun.value.copy(air.sun); uniforms.uTop.value.copy(air.top); uniforms.uHor.value.copy(air.horizon); uniforms.uAnti.value.copy(air.anti); uniforms.uGlow.value.copy(air.sunColour); },
    veil(k, colour) { uniforms.uVeil.value = k; uniforms.uVeilColour.value.copy(colour); },
    fire(dir, k) { uniforms.uFireDir.value.set(dir.x, 0, dir.z, k); },
    clouds(seconds, cover) { uniforms.uCloudT.value = seconds; uniforms.uCloud.value = cover; },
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
${SUN_GLSL}
uniform sampler2D uPool; uniform vec4 uPoolGrid;
uniform vec4 uMist;        // x density inside the fog (1/m), y its depth above the floor (m), z strength 0..1, w the floor under the eye
uniform vec4 uHaze;        // x density at the base (1/m), y scale height (m), z strength 0..1, w the base height
uniform vec3 uMistColour; uniform vec3 uHazeColour; uniform vec3 uMistGlow; uniform vec3 uSunAir; uniform float uCurveAir;
uniform vec3 uFarAir;      // the far air away from the sun: colder and lighter than uFog, the air on the sun's side
uniform vec4 uFire;        // a town on fire: xy its glow's centre (x, z), z the glow's radius (m), w how strong (0: no fire)
uniform vec3 uFireAir;     // the colour the fire gives the smoke and the haze over it
uniform vec4 uBlazeAt[4];  // the burning quarters nearest the eye (blaze.ts shine): where the light stands, w how strong
uniform vec3 uBlazeLight;  // the fire's colour against the light of the hour (black: no fire)
uniform highp sampler2DShadow uSunShadow; uniform mat4 uSunShadowMat;
uniform vec4 uSunShadowK;  // x how dark a full shadow is (0: no map), y the depth bias, z a texel (uv), w penumbra scale
/* the share of the sun's direct light that reaches a point past what casts (field3d/sunshadow.ts): 1 in the sun, 1 − x in a
   building's or a tree's shadow; five taps, soft towards the edge of the mapped square */
float shadeAt(vec2 uv, float z) {
  return 1. - texture(uSunShadow, vec3(uv,z));
}
float sunShadow(vec3 p) {
  if (uSunShadowK.x <= 0.0) return 1.0;
  vec4 q = uSunShadowMat * vec4(p, 1.0);
  vec3 s = q.xyz / q.w * 0.5 + 0.5;
  if (s.x <= 0.0 || s.y <= 0.0 || s.x >= 1.0 || s.y >= 1.0 || s.z >= 1.0) return 1.0;
  float z = s.z - uSunShadowK.y;
  // Each comparison sample filters the four surrounding depths. Rotate the
  // footprint away from texel axes to soften diagonal edges at low sun.
  vec2 v = uSunShadowK.z * uSunShadowK.w * vec2(.94,.47), w = vec2(-v.y,v.x);
  float o = shadeAt(s.xy,z) + shadeAt(s.xy + v,z) + shadeAt(s.xy - v,z)
          + shadeAt(s.xy + w,z) + shadeAt(s.xy - w,z);
  float edge = 1.0 - smoothstep(0.4, 0.49, max(abs(s.x - 0.5), abs(s.y - 0.5)));
  return 1.0 - uSunShadowK.x * (o / 5.0) * edge;
}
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
/* the glow of a town on fire seen along the way from the eye to a point: the smoke over the fire lit from below, most where the
   way passes nearest the fire's centre and the more air it crosses */
vec3 fireAir(vec3 p, float d) {
  vec2 a = uEye.xz, ab = p.xz - a;
  float t = clamp(dot(uFire.xy - a, ab) / max(dot(ab, ab), 1.0), 0.0, 1.0);
  float r = length(a + ab * t - uFire.xy) / uFire.z, rp = length(p.xz - uFire.xy) / uFire.z;
  return uFireAir * uFire.w * (exp(-r * r * 2.0) * (1.0 - exp(-d / 900.0)) * 0.16 + exp(-rp * rp * 3.0) * 0.045);
}
// Warm light on backlit edges, cooler broad sky light on the opposite
// edge. Use the existing atmospheric light colours, attenuated at night.
vec3 edgeLight(vec3 n, vec3 p) {
  vec3 v = normalize(uEye-p);
  float edge = 1.-clamp(dot(v,n),0.,1.);
  float back = max(0.,-dot(v,uSunAir));
  float wrap = clamp(.3 + dot(n,uSunAir),0.,1.);
  return edge*edge*edge*(uMistGlow*(.18+.82*back)*wrap
      + uFarAir * (.035+.055*max(n.y,0.)));
}
/* the light of a burning quarter on what stands about it: a wall that faces the fire takes the most, and the light goes with the
   distance. The surface's own colour is read from how it stands in the light of the hour */
vec3 blazeLit(vec3 col, vec3 p) {
  vec3 n = cross(dFdx(p), dFdy(p)); n = n / max(length(n), 1e-9); if (dot(n, uEye - p) < 0.) n = -n;
  float s = 0.;
  for (int i = 0; i < 4; i++) {
    vec3 l = uBlazeAt[i].xyz - p; float q = length(l), far = max(0., q - 40.);
    s += uBlazeAt[i].w * clamp(.3 + .7 * dot(n, l) / max(q, 1.), 0., 1.) / (1. + far * far / 4900.);
  }
  return col + (col + .012) * uBlazeLight * s;
}
vec3 inAir(vec3 col, vec3 p, float d) {
  if (uBlazeLight.r > 0.) col = blazeLit(col, p);
  vec3 v = (p - uEye) / max(d, 1e-3);
  /* the distance's own air (aerial perspective): towards the sun it takes the warm horizon, away from it the cold, lighter far
     air — the far planes go cool and pale, the near keep their colour */
  float x = uFogDensity * d, side = dot(normalize(v.xz + vec2(1e-5)), normalize(uSunAir.xz + vec2(1e-5))) * 0.5 + 0.5;
  // FogExp2 with a thin, forward-scattering aerosol component close to
  // street level. Converge on the dome colour before geometry cuts off.
  float forward = max(0., dot(v,uSunAir));
  vec3 sky = mix(uFarAir, uFog, side * side);
  sky += uMistGlow * (.14*forward*forward*forward);
  float haze = x * (.32 + .36 * forward);
  col = mix(col, sky, 1. - exp(-x*x - haze));
  if (uFire.w > 0.0) col += fireAir(p, d);
  if (uMist.z + uHaze.z <= 0.0) return col;
  float hp = p.y + uCurveAir * dot(p.xz, p.xz), he = uEye.y + uCurveAir * dot(uEye.xz, uEye.xz);
  vec3 glow = uMistGlow * pow(max(dot(v, uSunAir), 0.0), 6.0) * 0.82
            + sunlitHaze(v, uSunAir, uMistGlow, uSunAir.y);
  if (uHaze.z > 0.0) {
    float t = uHaze.z * airExp(uHaze.x, uHaze.y, he - uHaze.w, hp - uHaze.w, d);
    col = mix(col, uHazeColour + glow * 0.5, 1.0 - exp(-t));
  }
  if (uMist.z > 0.0) {
    float t = uMist.z * airFog(uMist.x, uMist.y, he - uMist.w, hp - airFloor(p.xz), d);
    col = mix(col, uMistColour + glow, 1.0 - exp(-t));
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
    uFarAir: { value: new THREE.Color(0.74, 0.8, 0.87) }, uFire: { value: new THREE.Vector4(0, 0, 1000, 0) }, uFireAir: { value: new THREE.Color(1.0, 0.42, 0.14) },
    uBlazeAt: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uBlazeLight: { value: new THREE.Color(0, 0, 0) },
    uSunShadow: { value: null }, uSunShadowMat: { value: new THREE.Matrix4() }, uSunShadowK: { value: new THREE.Vector4(0, 0, 0, 0) },
  };
}

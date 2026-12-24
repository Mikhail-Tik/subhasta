/* field3d/room/weather.ts — the weather of a 1:1 scene (board task L-3, schema 2.18): the scene's `weather` read into what the sky, the
   light, the distance, the wind and the ground take from it, and what falls — rain, snow, the glitter of hard frost.

   A scene without a record keeps what the engine always gave it: a fair sky, a light wind and, in a northern winter, snow lying and
   falling; the sheet of sources then says that this is our assumption (`said`). What falls stands in the world, not on the lens: each
   drop has its place in a box that tiles the scene, so the eye moves through it; its fall is a function of the scene's second. One
   draw, and none on a dry day. */
import * as THREE from 'three';
import type { RoomScene, Sourced } from '../../types/sandbox';
import { FAIR } from './atmosphere';
import { windOf } from './wind';

const D2R = Math.PI / 180;

export interface DayWeather {
  /** the share of the sky under cloud, 0..1 */
  cover: number;
  /** how grey the day is beyond a fair one, 0..0.6 (field3d/common.ts airOf reads it as the fields' rain) */
  grey: number;
  /** how much of the sun comes through, 1 on a fair day */
  sun: number;
  /** how much of a fair day's light a window has */
  window: number;
  /** how much nearer the haze of distance stands, 0..1 */
  haze: number;
  falls: { kind: 'rain' | 'snow' | 'rime'; k: number } | null;
  /** how wet the ground and the roofs are, 0..1 */
  wet: number;
  /** the wind over the scene: the way it blows [x east, z south], its length its strength (1 a light wind) */
  wind: [number, number];
  /** snow lies on the ground, on the roofs beyond the panes, and throws the light back */
  snow: boolean;
  /** a clear day over snow, 0..1: the shade is lit by the blue of the sky alone, and is blue */
  blue: number;
}

/** a light wind in the record's measure (0 still … 1 storm): what a scene without a record has */
export const LIGHT_WIND = 0.4;

/** The engine's own guess for a scene that says nothing: snow from November to March north of 45°. */
export const northernWinter = (data: Pick<RoomScene, 'date' | 'lat'>): boolean => { const month = Number(/^[+-]?\d+-(\d\d)/.exec(data.date)?.[1] ?? 6); return (month <= 3 || month >= 11) && data.lat > 45; };

const blueOf = (cover: number): number => Math.min(1, Math.max(0, (0.55 - cover) / 0.4));
/** The light of the shade on such a day: as bright as it was, turned towards the sky overhead. */
export function frostShade(sky: THREE.Color, top: THREE.Color, blue: number): THREE.Color {
  if (blue <= 0) return sky;
  const lum = (c: THREE.Color): number => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, was = lum(sky), to = top.clone().multiplyScalar(was / Math.max(1e-6, lum(top)));
  return sky.lerp(to, 0.42 * blue);
}

/** The weather of a scene: its record, or what the engine gives a scene without one. */
export function weatherOf(data: Pick<RoomScene, 'id' | 'weather' | 'north' | 'date' | 'lat'>): DayWeather {
  const winter = northernWinter(data), w = data.weather, seeded = windOf(data.id);
  if (!w) return { cover: FAIR, grey: 0, sun: 1, window: 1, haze: 0, falls: winter ? { kind: 'snow', k: 0.6 } : null, wet: 0, wind: seeded, snow: winter, blue: winter ? blueOf(FAIR) : 0 };
  const lies = w.snow ?? winter;
  const falls = w.falls && w.falls.k > 0 ? { ...w.falls } : null, rain = falls?.kind === 'rain' ? falls.k : 0;
  const grey = Math.min(0.6, Math.max(0, (w.cover - FAIR) / 1.4) + 0.12 * rain);
  const force = Math.min(2.2, Math.max(0.2, (w.wind?.k ?? LIGHT_WIND) / LIGHT_WIND));
  /* a wind is named by where it blows from; the scene's −z stands at the bearing `north` */
  const to = w.wind?.from === undefined ? null : (w.wind.from + 180 - (data.north ?? 0)) * D2R;
  const way: [number, number] = to === null ? seeded : [Math.sin(to), -Math.cos(to)];
  return {
    cover: w.cover, grey, sun: Math.max(0.06, 1 - 1.7 * grey), window: 1 - 0.55 * grey, haze: Math.min(1, (w.haze ?? 0) + 0.3 * rain),
    falls, wet: rain > 0 ? Math.min(1, 0.55 + 0.45 * rain) : 0, wind: [way[0] * force, way[1] * force], snow: lies, blue: lies && rain === 0 ? blueOf(w.cover) : 0,
  };
}

/** The line the sheet of sources gives the weather: the scene's own, or that no record stands behind it. */
export function weatherLine(data: Pick<RoomScene, 'weather' | 'date' | 'lat'>): Sourced {
  const winter = northernWinter(data);
  return data.weather?.note ?? {
    text: winter ? 'Лёгкие облака, снег на земле и в воздухе.' : 'Лёгкие облака и слабый ветер.', provenance: [], evidence: 'reconstruction',
    basis: 'Записи о погоде этого дня у сцены нет: небо, ветер' + (winter ? ' и снег даны' : ' даны') + ' по времени года и широте.',
  };
}

/* ———— what falls ———— */

/** the box of the drops about the eye: its side and its height, metres; how far it reaches under the eye */
const SIDE = 72, HIGH = 26, UNDER = 8;
const KIND = {
  /** how many at the thickest, how fast they fall (metres a second), how far the wind carries them, metres a second at a light wind */
  rain: { most: 9000, fall: 8.5, drift: 1.1 }, snow: { most: 3400, fall: 1.1, drift: 0.55 }, rime: { most: 6000, fall: 0.22, drift: 0.12 },
} as const;

export interface Falls {
  readonly mesh: THREE.Object3D;
  /** the eye, the scene's second, and how light the hour is (0 night … 1 day) */
  update(eye: THREE.Vector3, t: number, day: number): void;
  /** the way to the sun (unit) */
  sun(dir: THREE.Vector3): void;
  dispose(): void;
}

export function buildFalls(day: DayWeather, spaces: RoomScene['spaces']): Falls | null {
  if (!day.falls) return null;
  const { kind, k } = day.falls, of = KIND[kind], n = Math.max(1, Math.round(of.most * Math.min(1, k))), ends = kind === 'rain' ? 2 : 1;
  const place = new Float32Array(n * ends * 3), own = new Float32Array(n * ends * 2);
  const h = (i: number, j: number): number => { const x = Math.sin((i * 7.13 + j * 91.7) * 12.9898) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < n; i++) for (let e = 0; e < ends; e++) { place.set([h(i, 1) * SIDE, h(i, 2) * HIGH, h(i, 3) * SIDE], (i * ends + e) * 3); own.set([h(i, 4), e], (i * ends + e) * 2); }
  /* nothing falls under a roof: what is inside an interior's rectangle and below its ceiling is not drawn */
  const rooms = Array.from({ length: 8 }, () => new THREE.Vector4(1e5, -1e5, 1e5, -1e5)), ceilings = new Array<number>(8).fill(0);
  spaces.filter((sp) => sp.kind === 'interior').slice(0, 8).forEach((sp, i) => { rooms[i]!.set(...sp.bounds); ceilings[i] = sp.ceiling; });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(place, 3));
  geometry.setAttribute('aOwn', new THREE.BufferAttribute(own, 2));
  const uniforms = {
    uT: { value: 0 }, uEye: { value: new THREE.Vector3() }, uDay: { value: 1 }, uK: { value: k }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uRooms: { value: rooms }, uCeil: { value: ceilings },
    uDrift: { value: new THREE.Vector3(day.wind[0] * of.drift, -of.fall, day.wind[1] * of.drift) },
  };
  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, fog: false,
    defines: { [kind.toUpperCase()]: '' },
    vertexShader: /* glsl */ `
      attribute vec2 aOwn; uniform float uT, uK, uDay; uniform vec3 uEye, uDrift, uSun; uniform vec4 uRooms[8]; uniform float uCeil[8];
      varying float vA, vGold;
      void main() {
        vGold = 0.;
        const vec3 B = vec3(${SIDE.toFixed(1)}, ${HIGH.toFixed(1)}, ${SIDE.toFixed(1)});
        vec3 low = uEye - vec3(B.x * .5, ${UNDER.toFixed(1)}, B.z * .5);
        /* each at its own pace; the box is tiled in the world, so nothing moves with the eye */
        vec3 at = position + uDrift * uT * (.8 + .4 * aOwn.x);
        #ifdef SNOW
          at.xz += .7 * vec2(sin(uT * .6 + aOwn.x * 40.), cos(uT * .5 + aOwn.x * 31.));
        #endif
        vec3 p = low + mod(at - low, B);
        float r = length(p.xz - uEye.xz), roofed = 0.;
        for (int i = 0; i < 8; i++) { vec4 q = uRooms[i]; if (p.x > q.x && p.x < q.y && p.z > q.z && p.z < q.w && p.y < uCeil[i]) roofed = 1.; }
        vA = 1. - smoothstep(B.x * .3, B.x * .5, r);
        #ifdef RAIN
          /* a streak a metre long, down the way it falls */
          p -= normalize(uDrift) * aOwn.y * (.7 + .6 * aOwn.x);
          vA *= (.5 + .3 * uK) * (.45 + .55 * aOwn.y);
        #endif
        #ifdef RIME
          /* needles of ice in hard frost: seen only as they turn to the light, and by day */
          vA *= pow(max(0., sin(uT * (1.4 + aOwn.x) + aOwn.x * 911.)), 9.) * uDay;
          /* ice throws the light on ahead: against the low sun the air is full of gold sparks, away from it there are few */
          float against = pow(max(dot(normalize(p - uEye), uSun), 0.), 5.) * smoothstep(-.02, .05, uSun.y);
          vGold = against; vA *= .45 + 1.6 * against;
        #endif
        vec4 v = viewMatrix * vec4(p, 1.);
        gl_Position = roofed > .5 ? vec4(2., 2., 2., 1.) : projectionMatrix * v;
        #ifndef RAIN
          gl_PointSize = clamp(${kind === 'rime' ? '(26. + 22. * aOwn.x)' : '(38. + 34. * aOwn.x)'} / max(.6, -v.z), ${kind === 'rime' ? '1.6, 4.5' : '1., 9.'});
        #endif
      }`,
    fragmentShader: /* glsl */ `
      uniform float uDay; varying float vA, vGold;
      void main() {
        #ifdef RAIN
          gl_FragColor = vec4(mix(vec3(.2, .23, .29), vec3(.74, .78, .82), uDay), vA);
        #else
          vec2 c = gl_PointCoord - .5; float a = 1. - smoothstep(.12, .25, dot(c, c));
          gl_FragColor = vec4(mix(mix(vec3(.36, .4, .5), vec3(.95, .97, 1.), uDay), vec3(1., .86, .6), .8 * vGold), min(1., vA * a * .85));
        #endif
      }`,
  });
  const mesh = kind === 'rain' ? new THREE.LineSegments(geometry, material) : new THREE.Points(geometry, material);
  mesh.name = kind === 'rain' ? 'Дождь' : kind === 'snow' ? 'Снег' : 'Иней в воздухе';
  mesh.frustumCulled = false;
  mesh.renderOrder = 110;          // over the sky, which is drawn after everything solid (atmosphere.ts)
  return {
    mesh,
    update(eye, t, light) { uniforms.uEye.value.copy(eye); uniforms.uT.value = t; uniforms.uDay.value = light; },
    sun(dir) { uniforms.uSun.value.copy(dir); },
    dispose() { mesh.removeFromParent(); geometry.dispose(); material.dispose(); },
  };
}

/* ———— the wet ground ———— */

/** What rain does to the ground, the roads and the roofs, laid into their shaders for a scene with rain only: everything that looks up
 *  is darker and smoother; on earth, sand and paving the hollows stand under water, with the sky in it and the rings of the drops.
 *  The shader gives vWetP (metres of the scene), uWet, uTime and uSkyLow. */
export const wetSurface = (puddles: boolean): string => /* glsl */ `
{ float wUp = smoothstep(.55, .95, inverseTransformDirection(normalize(vNormal), viewMatrix).y);
  float wPool = 0.;
  ${puddles ? 'wPool = uWet * wUp * smoothstep(.63, .72, .65 * wetNoise(vWetP.xz * .31) + .35 * wetNoise(vWetP.xz * 1.13 + 4.7));' : ''}
  diffuseColor.rgb *= 1. - .4 * uWet * wUp - .3 * wPool;
  gWet = uWet * wUp; gPool = wPool; }`;
export const WET_NOISE = /* glsl */ `
float gWet = 0., gPool = 0.;
float wetHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wetNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(wetHash(i), wetHash(i + vec2(1., 0.)), f.x), mix(wetHash(i + vec2(0., 1.)), wetHash(i + vec2(1., 1.)), f.x), f.y); }
/* the ring a drop leaves on standing water: one in each cell of a third of a metre, at its own moment */
float wetRing(vec2 p, float t) { vec2 c = floor(p * 3.), f = fract(p * 3.) - .5; float s = wetHash(c), age = fract(t * 1.3 + s * 7.), r = length(f - .4 * (vec2(wetHash(c + floor(t * 1.3 + s * 7.) + 3.1), wetHash(c + floor(t * 1.3 + s * 7.) + 9.2)) - .5));
  return (1. - age) * smoothstep(.06, 0., abs(r - .42 * age)); }`;
/** after the roughness is read: wet stone and earth shine, standing water is a mirror */
export const WET_ROUGH = 'roughnessFactor = mix(roughnessFactor * (1. - .45 * gWet), .06, gPool);';
/** the sky in the pools, more of it the lower the look */
export const WET_SHINE = /* glsl */ `
{ float wFres = .06 + .94 * pow(1. - clamp(dot(normalize(vViewPosition), normalize(vNormal)), 0., 1.), 4.), wFar = length(vWetP - cameraPosition);
  normal = normalize(mix(normal, normalize(vNormal), .9 * gPool));
  totalEmissiveRadiance += uSkyLow * (gPool * wFres * .42 + gWet * (1. - gPool) * wFres * .12 + gPool * .3 * wetRing(vWetP.xz, uTime) * smoothstep(22., 6., wFar)); }`;

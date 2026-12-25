/* field3d/room/lamplight.ts — what the lamps of a 1:1 scene light at night (task L-58). A street lantern was a white box: the snow, the wall and the
   people under it stood in the same even grey as the rest, and a hall under its chandeliers was lit from everywhere alike. Here every lantern, lamp
   on a wall and chandelier the scene already has throws its own light on what is near it: a term every solid material reads once a pixel (nooks.ts
   lays it in), from the SHOWN lamps nearest to the eye, and a soft halo about the glass (one draw for all of them). No shadow of its own, no light of
   three's: their number would change every shader. By day nothing: the loop is not entered.
   A room's lamps light their room and a step beyond its doors, the street's only the street. A function of the hour and of where the eye is, nothing
   kept between frames; how strong a lamp of its time was in lumens no source of the package says — the strength is ours. */
import * as THREE from 'three';
import type { Clutter, RoomScene, RoomSpace } from '../../types/sandbox';

/** the lamps a pixel reads at once */
export const SHOWN = 6;
interface Kind { /** the flame above the thing's foot, metres */ y: number; hue: [number, number, number]; /** the light at the flame */ power: number; /** how far off it is halved: metres, and a share of the lamp's height over the floor */ half: [number, number]; reach: number; /** the glass, metres across */ size: number }
const KINDS: Partial<Record<Clutter, Kind>> = {
  lantern: { y: 3.07, hue: [1, 0.66, 0.34], power: 4.3, half: [1.1, 0], reach: 17, size: 0.5 },
  'wall-lamp': { y: 0, hue: [1, 0.64, 0.32], power: 1.2, half: [0.9, 0], reach: 8, size: 0.25 },
  /* a chandelier is made for the height of its hall: the floor under it is lit alike in a carriage and under a vault */
  chandelier: { y: 0.4, hue: [1, 0.78, 0.52], power: 0.75, half: [0, 0.62], reach: 26, size: 1.1 },
};
export interface Lamp { x: number; y: number; z: number; kind: Kind; /** over the floor */ high: number; /** the room it hangs in; null — under the sky */ space: RoomSpace | null }

const holds = (s: RoomSpace, x: number, y: number, z: number): boolean => {
  const [x0, x1, z0, z1] = s.bounds, f = s.floor ?? 0;
  /* the walls stand a step outside the bounds one walks in */
  return s.kind === 'interior' && x > x0 - 0.6 && x < x1 + 0.6 && z > z0 - 0.6 && z < z1 + 0.6 && y > f - 0.3 && y < f + s.ceiling + 0.6;
};
/** The lamps of a scene that burn after dark. A room with lamplight of its own in the record (RoomSpace.lamps) keeps to that, and so does a lantern of a platform. */
export function lampsOf(data: Pick<RoomScene, 'spaces' | 'clutter'>): Lamp[] {
  const out: Lamp[] = [], told = data.spaces.flatMap((s) => (s.kind === 'interior' ? [] : s.lamps?.at ?? []));
  for (const c of data.clutter ?? []) {
    const kind = KINDS[c.kind];
    if (kind) for (const at of c.at) {
      const x = at[0], z = at[1], up = (at[3] ?? 0) + kind.y * (c.scale ?? 1), space = data.spaces.find((s) => holds(s, x, up, z)) ?? null;
      /* the light is under the ceiling, however high the lamp was hung */
      const y = space ? Math.min(up, (space.floor ?? 0) + space.ceiling - 0.4) : up;
      if (!space?.lamps && !told.some((p) => Math.hypot(p[0] - x, p[1] - y, p[2] - z) < 1.2)) out.push({ x, y, z, kind, high: Math.max(0.5, y - (space?.floor ?? 0)), space });
    }
  }
  return out;
}
/** Which lamps the eye's place is lit by, and how much of each: the nearest whole, the last of them fading out before another takes its turn. */
export function shownAt(lamps: readonly Lamp[], eye: { x: number; y: number; z: number }, indoors: boolean, n = SHOWN): { lamp: Lamp; k: number }[] {
  const near = lamps.filter((l) => !!l.space === indoors).map((lamp) => ({ lamp, d: Math.hypot(lamp.x - eye.x, lamp.y - eye.y, lamp.z - eye.z) })).sort((a, b) => a.d - b.d), next = near[n]?.d ?? Infinity;
  return near.slice(0, n).map(({ lamp, d }) => ({ lamp, k: Math.min(1, Math.max(0, (next - d) / (0.12 * d + 0.5))) }));
}

export const LAMP_PARS = /* glsl */ `
uniform vec4 uLampAt[${SHOWN}], uLampHue[${SHOWN}], uLampRoom[${SHOWN}]; uniform float uLampOn; uniform int uLampN;
`;
/** after the light of the scene is gathered: the lamps' own, wrapped a little round what they light, dying out at their reach and beyond their room */
export const LAMP_LIGHT = /* glsl */ `
if (uLampOn > 0.) {
  vec3 lpN = (vec4(normal, 0.) * viewMatrix).xyz, lpP = cameraPosition + (vec4(-vViewPosition, 0.) * viewMatrix).xyz, lpE = vec3(0.);
  for (int i = 0; i < ${SHOWN}; i++) {
    if (i >= uLampN) break;
    vec3 d = uLampAt[i].xyz - lpP; float r = length(d), k = r / uLampAt[i].w;
    if (k < 1.) { float w = 1. - k * k * k * k; vec2 b = abs(lpP.xz - uLampRoom[i].xy) - uLampRoom[i].zw;
      lpE += uLampHue[i].rgb * w * w * max(0., (dot(lpN, d) / max(r, .01) + .22) / 1.22) / (1. + uLampHue[i].w * r * r) * (1. - smoothstep(.6, 3., max(b.x, b.y))); }
  }
  reflectedLight.directDiffuse += lpE * uLampOn * diffuseColor.rgb;
}`;

export interface Lamplight {
  uniforms: Record<string, THREE.IUniform>;
  halo: THREE.Points | null;
  /** how many lamps burn in a room */
  count(space: string): number;
  update(eye: THREE.Vector3, indoors: boolean, night: number): void;
  /** a thing in the hand is lit by its own studio */
  on(on: boolean): void;
  dispose(): void;
}
export function buildLamplight(data: Pick<RoomScene, 'spaces' | 'clutter'>): Lamplight {
  const lamps = lampsOf(data), at = Array.from({ length: SHOWN }, () => new THREE.Vector4(0, 0, 0, 1)), hue = at.map(() => new THREE.Vector4(0, 0, 0, 0)), box = at.map(() => new THREE.Vector4(0, 0, 0, 0));
  const uniforms = { uLampAt: { value: at }, uLampHue: { value: hue }, uLampRoom: { value: box }, uLampOn: { value: 0 }, uLampN: { value: 0 } }, haze = { uNight: { value: 0 }, uPx: { value: 800 }, uIn: { value: 0 } };
  let halo: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial> | null = null, lit = 0;
  if (lamps.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(lamps.flatMap((l) => [l.x, l.y, l.z]), 3));
    g.setAttribute('aHalo', new THREE.Float32BufferAttribute(lamps.flatMap((l) => [...l.kind.hue, l.kind.size]), 4));
    g.setAttribute('aRoom', new THREE.Float32BufferAttribute(lamps.map((l) => (l.space ? 1 : 0)), 1));
    halo = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: haze, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `attribute vec4 aHalo; attribute float aRoom; uniform float uNight, uPx, uIn; varying vec3 vHue;
        void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); float d = max(.3, -mv.z), size = aHalo.w * 7. * uPx / d;
          mv.xyz *= 1. - min(.5, (aHalo.w * .6 + .1) / d);   /* before the glass, not in it */
          vHue = abs(aRoom - uIn) < .5 ? aHalo.rgb * uNight * (1. - smoothstep(120., 260., d)) * smoothstep(1., 4., d) : vec3(0.);
          gl_Position = projectionMatrix * mv; gl_PointSize = vHue.r > .002 ? min(size, 420.) : 0.; }`,
      fragmentShader: /* glsl */ `varying vec3 vHue; void main() { float r = length(gl_PointCoord * 2. - 1.); if (r > 1.) discard; float k = 1. - r; gl_FragColor = vec4(vHue * (.2 * k * k * k + .5 * exp(-r * r * 40.)), 1.); }` }));
    halo.name = 'Свет фонарей'; halo.frustumCulled = false; halo.renderOrder = 7; halo.visible = false;
  }
  return {
    uniforms, halo,
    count: (space) => lamps.filter((l) => l.space?.id === space).length,
    update(eye, indoors, night) {
      lit = lamps.length && night > 0.01 ? night : 0;
      const shown = lit ? shownAt(lamps, eye, indoors).filter((s) => s.k > 0) : [];
      for (let i = 0; i < SHOWN; i++) {
        const s = shown[i];
        if (!s) { at[i]!.set(0, 0, 0, 1e-3); hue[i]!.set(0, 0, 0, 0); continue; }
        const { x, y, z, kind, high, space } = s.lamp, k = kind.power * s.k, half = kind.half[0] + kind.half[1] * high, b = space?.bounds;
        at[i]!.set(x, y, z, Math.max(kind.reach, high * 3)); hue[i]!.set(kind.hue[0] * k, kind.hue[1] * k, kind.hue[2] * k, 1 / (half * half));
        if (b) box[i]!.set((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[1] - b[0]) / 2, (b[3] - b[2]) / 2); else box[i]!.set(x, z, 1e4, 1e4);
      }
      uniforms.uLampN.value = shown.length; uniforms.uLampOn.value = shown.length ? lit : 0;
      haze.uNight.value = lit; haze.uIn.value = indoors ? 1 : 0;
      if (halo) halo.visible = shown.length > 0;
    },
    on(on) { uniforms.uLampOn.value = on ? lit : 0; },
    dispose() { halo?.geometry.dispose(); halo?.material.dispose(); },
  };
}
/** the height of the picture in pixels for a halo's size, by the lens */
export const pixels = (l: Lamplight, height: number, fov: number): void => { if (l.halo) (l.halo.material as THREE.ShaderMaterial).uniforms.uPx!.value = height / (2 * Math.tan((fov * Math.PI) / 360)); };

/** The light a room has from everywhere after dark, by its daylight (0…1) and the lamps that burn in it: with lamps it steps back and takes their
 *  warmth from the walls; a room without any keeps what it had, so that it can be read. `sky` — the share of the light of three's own surroundings. */
export function roomNight(day: number, lamps: number): { night: number; ambient: number; warm: number; around: number } {
  const night = lamps ? 1 - THREE.MathUtils.smoothstep(day, 0.2, 0.8) : 0;
  return { night, ambient: 1 - 0.2 * night, warm: 0.6 * night, around: 1 - 0.5 * night };
}

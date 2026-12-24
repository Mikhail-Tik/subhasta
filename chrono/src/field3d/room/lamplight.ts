/* field3d/room/lamplight.ts — what the lamps of a 1:1 scene light at night (task L-58). A street lantern was a white box: the snow, the wall and the
   people under it stood in the same even grey as the rest, and a hall under its chandeliers was lit from everywhere alike. Here every lantern, lamp
   on a wall and chandelier the scene already has throws its own light on what is near it: a term every solid material reads once a pixel (nooks.ts
   lays it in), from the SHOWN lamps nearest to the eye, and a soft halo about the glass (one draw for all of them). No shadow of its own, no light of
   three's: their number would change every shader. By day nothing: the loop is not entered.
   A room gives light only to the room, the street only to the street. A function of the hour and of where the eye is, nothing kept between frames;
   how strong a lamp of its time was in lumens no source of the package says — the strength is ours. */
import * as THREE from 'three';
import type { Clutter, RoomScene, RoomSpace } from '../../types/sandbox';

/** the lamps a pixel reads at once */
export const SHOWN = 6;
interface Kind { /** the flame above the thing's foot, metres */ y: number; hue: [number, number, number]; /** the light a metre and a half away */ power: number; reach: number; /** the glass, metres across */ size: number }
const KINDS: Partial<Record<Clutter, Kind>> = {
  lantern: { y: 3.07, hue: [1, 0.66, 0.34], power: 1.5, reach: 17, size: 0.5 },
  'wall-lamp': { y: 0, hue: [1, 0.64, 0.32], power: 0.7, reach: 8, size: 0.25 },
  chandelier: { y: 0.4, hue: [1, 0.76, 0.48], power: 1.3, reach: 24, size: 1.1 },
};
export interface Lamp { x: number; y: number; z: number; kind: Kind; /** the room it hangs in; null — under the sky */ space: string | null }

const holds = (s: RoomSpace, x: number, y: number, z: number): boolean => {
  const [x0, x1, z0, z1] = s.bounds, f = s.floor ?? 0;
  /* the walls stand a step outside the bounds one walks in */
  return s.kind === 'interior' && x > x0 - 0.6 && x < x1 + 0.6 && z > z0 - 0.6 && z < z1 + 0.6 && y > f - 0.3 && y < f + s.ceiling + 0.6;
};
/** The lamps of a scene that burn after dark. A room with lamplight of its own in the record (RoomSpace.lamps) keeps to that. */
export function lampsOf(data: Pick<RoomScene, 'spaces' | 'clutter'>): Lamp[] {
  const out: Lamp[] = [];
  for (const c of data.clutter ?? []) {
    const kind = KINDS[c.kind];
    if (kind) for (const at of c.at) {
      const x = at[0], y = (at[3] ?? 0) + kind.y * (c.scale ?? 1), z = at[1], room = data.spaces.find((s) => holds(s, x, y, z));
      if (!room?.lamps) out.push({ x, y, z, kind, space: room?.id ?? null });
    }
  }
  return out;
}
/** Which lamps the eye's place is lit by, and how much of each: the nearest whole, the last of them fading out before another takes its turn. */
export function shownAt(lamps: readonly Lamp[], eye: { x: number; y: number; z: number }, space: string | null, n = SHOWN): { lamp: Lamp; k: number }[] {
  const near = lamps.filter((l) => l.space === space).map((lamp) => ({ lamp, d: Math.hypot(lamp.x - eye.x, lamp.y - eye.y, lamp.z - eye.z) })).sort((a, b) => a.d - b.d), next = near[n]?.d ?? Infinity;
  return near.slice(0, n).map(({ lamp, d }) => ({ lamp, k: Math.min(1, Math.max(0, (next - d) / (0.12 * d + 0.5))) }));
}

export const LAMP_PARS = /* glsl */ `
uniform vec4 uLampAt[${SHOWN}]; uniform vec3 uLampHue[${SHOWN}]; uniform float uLampOn;
`;
/** after the light of the scene is gathered: the lamps' own, wrapped a little round what they light, dying out at their reach */
export const LAMP_LIGHT = /* glsl */ `
if (uLampOn > 0.) {
  vec3 lpN = (vec4(normal, 0.) * viewMatrix).xyz, lpP = cameraPosition + (vec4(-vViewPosition, 0.) * viewMatrix).xyz, lpE = vec3(0.);
  for (int i = 0; i < ${SHOWN}; i++) {
    vec3 d = uLampAt[i].xyz - lpP; float r = length(d), k = r / uLampAt[i].w;
    if (k < 1.) { float w = 1. - k * k * k * k; lpE += uLampHue[i] * w * w * max(0., (dot(lpN, d) / max(r, .01) + .22) / 1.22) / (.35 + .29 * r * r); }
  }
  reflectedLight.directDiffuse += lpE * uLampOn * diffuseColor.rgb;
}`;

export interface Lamplight {
  uniforms: Record<string, THREE.IUniform>;
  halo: THREE.Points | null;
  /** how many lamps burn in a room (null — under the sky) */
  count(space: string | null): number;
  update(eye: THREE.Vector3, space: string | null, night: number): void;
  /** a thing in the hand is lit by its own studio */
  on(on: boolean): void;
  dispose(): void;
}
export function buildLamplight(data: Pick<RoomScene, 'spaces' | 'clutter'>): Lamplight {
  const lamps = lampsOf(data), at = Array.from({ length: SHOWN }, () => new THREE.Vector4(0, 0, 0, 1)), hue = Array.from({ length: SHOWN }, () => new THREE.Color(0, 0, 0));
  const uniforms = { uLampAt: { value: at }, uLampHue: { value: hue }, uLampOn: { value: 0 } }, haze = { uNight: { value: 0 }, uPx: { value: 800 }, uIn: { value: -1 } };
  let halo: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial> | null = null, lit = 0;
  const rooms = [...new Set(lamps.map((l) => l.space))], room = (s: string | null): number => rooms.indexOf(s);
  if (lamps.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(lamps.flatMap((l) => [l.x, l.y, l.z]), 3));
    g.setAttribute('aHalo', new THREE.Float32BufferAttribute(lamps.flatMap((l) => [...l.kind.hue, l.kind.size]), 4));
    g.setAttribute('aRoom', new THREE.Float32BufferAttribute(lamps.map((l) => room(l.space)), 1));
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
    count: (space) => lamps.filter((l) => l.space === space).length,
    update(eye, space, night) {
      lit = lamps.length && night > 0.01 ? night : 0;
      const shown = lit ? shownAt(lamps, eye, space) : [];
      for (let i = 0; i < SHOWN; i++) {
        const s = shown[i];
        if (s) { at[i]!.set(s.lamp.x, s.lamp.y, s.lamp.z, s.lamp.kind.reach); hue[i]!.setRGB(...s.lamp.kind.hue).multiplyScalar(s.lamp.kind.power * s.k); } else { at[i]!.set(0, 0, 0, 1e-3); hue[i]!.setRGB(0, 0, 0); }
      }
      uniforms.uLampOn.value = shown.length ? lit : 0;
      haze.uNight.value = lit; haze.uIn.value = room(space);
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
  return { night, ambient: 1 - 0.35 * night, warm: 0.6 * night, around: 1 - 0.62 * night };
}

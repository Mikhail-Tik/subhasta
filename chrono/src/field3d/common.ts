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
export const MATERIAL: Palette = { skin: '#c79f82', boots: '#1d1b19', wood: '#6b4a2e', steel: '#8b9096', flash: '#ffd27a' };
const first = (c?: string): string | null => (!c || c === 'unknown' ? null : c.split('/')[0] ?? null);
/** A unit's palette from its uniform plate: only the colours the plate's source names; the rest stay unknown (hatched). */
export function fromPlate(d: UniformDrawing | undefined): Palette {
  if (!d) return { ...MATERIAL };
  return {
    ...MATERIAL,
    coat: first(d.coat), collar: first(d.collar ?? d.facing), cuffs: first(d.cuffs ?? d.facing), lapels: first(d.lapels),
    trousers: first(d.trousers), headgear: first(d.headgearColour), plume: first(d.plume), belts: first(d.belts),
    metal: d.metal === 'silver' ? '#c9ccd0' : '#c9a227',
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
export function skyDome(): { mesh: THREE.Mesh; set(air: Air): void; dispose(): void } {
  const uniforms = { uSun: { value: new THREE.Vector3(0, 1, 0) }, uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }',
    fragmentShader: `varying vec3 vD; uniform vec3 uSun; uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uGlow;
      void main(){ vec3 d = normalize(vD); float k = pow(max(d.y, 0.0), 0.55); vec3 c = mix(uHor, uTop, k);
        float g = max(dot(d, uSun), 0.0); c += uGlow * (pow(g, 10.0) * 0.32 + pow(g, 1400.0) * 1.4);
        gl_FragColor = vec4(c, 1.0); }`,
    side: THREE.BackSide, depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(30000, 32, 16), material);
  mesh.renderOrder = -1;
  return {
    mesh,
    set(air) { uniforms.uSun.value.copy(air.sun); uniforms.uTop.value.copy(air.top); uniforms.uHor.value.copy(air.horizon); uniforms.uGlow.value.copy(air.sunColour); },
    dispose() { mesh.geometry.dispose(); material.dispose(); },
  };
}

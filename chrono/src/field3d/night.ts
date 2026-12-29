/* field3d/night.ts — the night on the field: the armies' camp fires, the stars and the moon.

   What is known and what is ours. The sky is a calculation for the battle's date, hour and place (field3d/shared/stars.ts). That an
   army in the field lay by its fires is the common use of the time; where each fire burnt no record says: they are laid here behind
   the places the plan's records give the units — a fire to about a hundred men, in rows behind the line — and a unit first seen
   attacking is set back out of the enemy's sight. A reconstruction, and the field's card says so (army.ts, ARMY_NOTES).

   Nothing is simulated: a fire is lit after sunset and dies towards sunrise by the battle's clock. Five draws by night, none by day. */
import * as THREE from 'three';
import { airAt } from '../core/air';
import { battleClock, unitsAt } from '../core/battle';
import { isoToJdn } from '../core/calendar';
import { sunriseSunset } from '../core/sun';
import type { TacticalBattle } from '../types/chronoglobe';
import { dayOfYear, localSun } from './common';
import type { Ground } from './ground';
import { NOISE_GLSL } from './shared/finish';
import { SCREEN_CLOCK } from './rain';
import { within } from './shared/rampart';
import { buildStars, type Stars } from './shared/stars';
import { GROUND_GLSL } from './trees';

/** a fire: the night it burns (0 the one before the battle's first day), its place, the seconds of the battle's clock it burns between, a number of its own */
export interface CampFire { night: number; x: number; y: number; z: number; from: number; to: number; seed: number }
interface Land { toLocal(lat: number, lng: number): { x: number; z: number }; heightAt(x: number, z: number): number; bounds: [number, number, number, number] }

const MEN = 110, ALONG = 15, DEEP = 24, BEHIND = 60, SIGHT = 1500, MAX_FIRES = 3000;
const own = (n: number): number => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** (ours) how near to a town's wall a fire of a bivouac is laid, m */
const WALL_FOOT = 60;
/** The fires of every night the battle touches, by the units' records. `men`: how many a unit had. `walls`: the town's own walls, where the field has them.
 *  L-119: near a town no fires are laid, for its houses; but who lay before its walls had his: at Smolensk «the ground, which rose in a gentle slope to the town, was
 *  covered with the fires of bivouacs, set in lines about parallel; then the walls made a dark zone» — within them there are none (G. de Chambray. Histoire de l'expédition de Russie. 2e éd. T. 1.
 *  Paris, 1825, p. 317; the editors' translation). */
export function campFires(b: TacticalBattle, land: Land, men: ReadonlyMap<string, number>, walls: readonly { pts: { x: number; z: number }[] }[] = []): CampFire[] {
  const inTown = (x: number, z: number): boolean => walls.some((w) => within(w.pts, x, z)), byWall = (x: number, z: number): boolean => inTown(x, z) || walls.some((w) => w.pts.some((a, i) => {
    const c = w.pts[i + 1]; if (!c) return false;
    const dx = c.x - a.x, dz = c.z - a.z, f = Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(a.x + dx * f - x, a.z + dz * f - z) < WALL_FOOT;
  }));
  const at = battleClock(b), out: CampFire[] = [], taken = new Set<string>(), [w, n, e, s] = land.bounds;
  const towns = b.features.filter((f) => f.kind === 'town' && f.point).map((f) => land.toLocal(f.point!.lat, f.point!.lng));
  const end = Math.max(0, ...b.units.flatMap((u) => u.positions.map((q) => Math.floor(at(q.time, q.date) / 1440)))), day0 = dayOfYear(b.date.start);
  for (let night = 0; night <= end + 1; night++) {
    const before = out.length;
    const set = sunriseSunset(day0 + night - 1, b.centre.lat).set * 60 + (night - 1) * 1440, rise = sunriseSunset(day0 + night, b.centre.lat).rise * 60 + night * 1440;
    const deep = night * 1440 + 30, there = new Map(unitsAt(b, deep).map((x) => [x.u.id, x]));
    const camps = b.units.flatMap((u) => {
      const now = there.get(u.id), first = [...u.positions].sort((p, q) => at(p.time, p.date) - at(q.time, q.date))[0];
      /* a unit whose first record is of the next day slept near where it is first seen */
      const p = now ? { lat: now.lat, lng: now.lng, state: now.state } : first && at(first.time, first.date) - deep < 14 * 60 ? { ...first.coord, state: first.state } : null;
      return p && !now?.moving ? [{ u, ...land.toLocal(p.lat, p.lng), attacking: p.state === 'attacking', stands: !!now || p.state !== 'attacking', before: walls.length > 0 && !!now && p.state === 'reserve' && !inTown(land.toLocal(p.lat, p.lng).x, land.toLocal(p.lat, p.lng).z) }] : [];
    });
    camps.forEach((c, i) => {
      if (inTown(c.x, c.z) || (!c.before && towns.some((t) => Math.hypot(t.x - c.x, t.z - c.z) < 1200))) return;
      const foes = camps.filter((o) => o.u.side !== c.u.side);
      let dx = 0, dz = -1;
      if (foes.length) {
        const fx = foes.reduce((q, f) => q + f.x, 0) / foes.length - c.x, fz = foes.reduce((q, f) => q + f.z, 0) / foes.length - c.z, l = Math.hypot(fx, fz) || 1;
        dx = fx / l; dz = fz / l;
      }
      let back = 0;
      if (c.attacking) while (back < 2600 && foes.some((f) => Math.hypot(f.x - c.x + dx * back, f.z - c.z + dz * back) < SIGHT)) back += 100;
      const count = Math.max(4, Math.min(130, Math.round((men.get(c.u.id) ?? 1000) / MEN))), rows = count > 60 ? 4 : count > 12 ? 3 : 2, per = Math.ceil(count / rows);
      for (let k = 0; k < count && out.length - before < MAX_FIRES; k++) {
        const seed = own(i * 977 + k * 31 + night * 7919), q = k % per, row = Math.floor(k / per);
        /* rows along the line, a wider gap after every eighth fire, each a little out of place */
        const along = (q - (per - 1) / 2) * ALONG + (Math.floor(q / 8) - Math.floor((per - 1) / 8) / 2) * 22 + (own(seed * 91) - 0.5) * 9, deepness = back + BEHIND + row * DEEP + (own(seed * 57) - 0.5) * 10;
        const x = c.x - dx * deepness - dz * along, z = c.z - dz * deepness + dx * along, key = `${night}:${Math.round(x / 9)}:${Math.round(z / 9)}`;
        if (x < w + 60 || x > e - 60 || z < n + 60 || z > s - 60 || taken.has(key)) continue;
        /* no fire where the enemy stands: two records a few hundred metres apart are of the two armies' pickets, not of their camps */
        if (foes.some((f) => f.stands && !(c.before && inTown(f.x, f.z)) && Math.hypot(f.x - x, f.z - z) < 450) || byWall(x, z)) continue;
        const y = land.heightAt(x, z);
        if (Math.hypot(land.heightAt(x + 6, z) - y, land.heightAt(x, z + 6) - y) > 1.8) continue;
        taken.add(key);
        out.push({ night, x, y, z, from: (set + 25 + 50 * own(seed * 13)) * 60, to: (rise - 25 + 45 * own(seed * 29)) * 60, seed });
      }
    });
  }
  return out;
}

/** what army.ts knows of the battle on a ground: the night is built from it where the field's fire is (fire.ts) */
export const NIGHTS = new WeakMap<Ground, { b: TacticalBattle; men: ReadonlyMap<string, number>; walls?: readonly { pts: { x: number; z: number }[] }[] }>();

/* the clouds of the field's sky (common.ts, skyDome): where they stand before the stars */
const VEIL = `${NOISE_GLSL}
  float veiled(vec3 ray) {
    vec2 st = ray.xz / (max(ray.y, 0.) + .16) * vec2(2.28, 2.45); st += .37 * vec2(surfNoise(st.yx * 1.7), surfNoise(st * 2.3));
    float broad = surfNoise(st); vec2 curl = vec2(st.x * .86 - st.y * .51, st.x * .51 + st.y * .86) * 2.4;
    return smoothstep(.012, .15, ray.y) * .89 * smoothstep(.41, .69, broad * .615 + surfNoise(curl + broad) * .245 + surfNoise(st * 7. + broad) * .14);
  }`;
const MOONLIGHT = new THREE.Color(0.075, 0.095, 0.13);

export class Night {
  readonly group = new THREE.Group();
  readonly fires: CampFire[];
  readonly stars: Stars;
  private readonly glow: THREE.Mesh;
  private readonly flames: THREE.Mesh;
  private readonly u: Record<string, THREE.IUniform>;
  private readonly base = new THREE.InstancedBufferGeometry();
  private readonly quad = new THREE.InstancedBufferGeometry();
  private readonly at: THREE.InstancedBufferAttribute;
  private readonly span: THREE.InstancedBufferAttribute;
  private night = NaN;

  constructor(private readonly g: Ground, private readonly shared: Record<string, THREE.IUniform>, private readonly b: TacticalBattle, men: ReadonlyMap<string, number>, walls: readonly { pts: { x: number; z: number }[] }[] = []) {
    this.fires = campFires(b, g, men, walls);
    this.group.name = 'Ночь';
    /* one night's fires at a time are in the buffers */
    const per = new Map<number, number>(); for (const f of this.fires) per.set(f.night, (per.get(f.night) ?? 0) + 1);
    const n = Math.max(1, ...per.values()), aAt = (this.at = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)), aSpan = (this.span = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2));
    /* the light on the ground: a disc laid on the relief; the flame: a card turned to the eye */
    const disc: number[] = [], S = 12, ring = (r: number, i: number): number[] => [Math.cos((i / S) * 2 * Math.PI) * r, 0, Math.sin((i / S) * 2 * Math.PI) * r];
    for (let i = 0; i < S; i++) disc.push(0, 0, 0, ...ring(0.42, i + 1), ...ring(0.42, i), ...ring(0.42, i), ...ring(0.42, i + 1), ...ring(1, i), ...ring(0.42, i + 1), ...ring(1, i + 1), ...ring(1, i));
    this.base.setAttribute('position', new THREE.Float32BufferAttribute(disc, 3));
    this.quad.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    for (const q of [this.base, this.quad]) { q.setAttribute('aAt', aAt); q.setAttribute('aSpan', aSpan); q.instanceCount = 0; }
    this.u = { uSec: { value: 0 }, uAnim: SCREEN_CLOCK, uPx: { value: 800 }, uHeight: shared.uHeight!, uHRect: shared.uHRect!, uCurve: shared.uCurve!, uFogDensity: shared.uFogDensity!, uEye: shared.uEye! };
    const LIFE = `attribute vec4 aAt; attribute vec2 aSpan; uniform float uSec, uAnim, uFogDensity; uniform vec3 uEye; varying float vOn; varying vec2 vQ; varying float vSeed;
      float burning() { float s = aAt.w; return smoothstep(aSpan.x, aSpan.x + 1500., uSec) * (1. - smoothstep(aSpan.y - 3000., aSpan.y, uSec)) * (.72 + .28 * s) * exp(-.6 * dot(aAt.xyz - uEye, aAt.xyz - uEye) * uFogDensity * uFogDensity); }`;
    this.glow = new THREE.Mesh(this.base, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      /* the light multiplies what the ground already shows, so the grass and the earth keep their own look in it */
      blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor,
      vertexShader: `precision highp sampler2D; ${GROUND_GLSL}\n${LIFE}
        void main() { vOn = burning(); vSeed = aAt.w; vQ = position.xz; float r = 9. + 4. * aAt.w; vec2 xz = aAt.xz + position.xz * r;
          gl_Position = vOn < .004 ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(xz.x, ground(xz) + .06, xz.y, 1.); }`,
      fragmentShader: `uniform float uAnim; varying float vOn; varying vec2 vQ; varying float vSeed;
        void main() { float r = length(vQ), f = 1. - r; if (f <= 0.) discard;
          float k = vOn * f * f * (1. + .12 * sin(uAnim * 7.3 + vSeed * 60.)) * mix(.6, 1., smoothstep(.03, .09, r));
          gl_FragColor = vec4(vec3(9., 4.1, 1.35) * k, 0.); }`,
    }));
    this.flames = new THREE.Mesh(this.quad, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      vertexShader: `${LIFE}\nuniform float uPx; varying float vFar;
        void main() { vOn = burning(); vSeed = aAt.w; vQ = position.xy;
          /* a fire is a metre high; the card holds the shine round it too, and never falls under a few pixels */
          vec3 to = uEye - aAt.xyz; float d = length(to), h = .75 + .4 * aAt.w, grow = max(1., 2.1 * d / (uPx * h)); vFar = smoothstep(1., 3., grow);
          vec3 right = normalize(vec3(to.z, 0., -to.x) + 1e-5), up = normalize(mix(vec3(0., 1., 0.), cross(to / d, right), smoothstep(.35, .9, to.y / d)));
          vec3 p = aAt.xyz + vec3(0., h * .55, 0.) + (right * position.x + up * position.y) * h * 3. * grow;
          vOn *= pow(1. / grow, .22) * smoothstep(1., 4., d);
          gl_Position = vOn < .004 ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(p, 1.); gl_Position.z -= .0004 * gl_Position.w; }`,
      fragmentShader: `${NOISE_GLSL}\nuniform float uAnim; varying float vOn; varying vec2 vQ; varying float vSeed; varying float vFar;
        void main() { float r = length(vQ); if (r > 1.) discard;
          /* three tongues, each with its own height and lean, over a bed of embers */
          vec2 q = vQ * 3. + vec2(0., .55); float t = uAnim * 1.5 + vSeed * 31., f = 0., hot = 0.;
          for (int i = 0; i < 3; i++) {
            float k = float(i), high = (i == 1 ? 1.25 : .8) * (.7 + .6 * surfNoise(vec2(t * 1.3 + k * 7., vSeed * 19. + k))), y = q.y / high;
            float lean = (surfNoise(vec2(q.y * 1.9 - t * 2.1 + k * 3., vSeed * 17. + k * 5.)) - .5) * .5 * max(y, 0.) + (k - 1.) * .2;
            float w = .24 * sqrt(max(0., 1. - y)) * (1. - .4 * y) * smoothstep(-.12, .22, q.y), in_ = smoothstep(0., .13, w - abs(q.x - lean));
            f = max(f, in_); hot = max(hot, in_ * smoothstep(.02, .2, w - abs(q.x - lean)) * (1. - .7 * clamp(y, 0., 1.)));
          }
          float bed = (1. - smoothstep(.2, 1., length(vec2(q.x / .5, (q.y - .04) / .13)))) * (.6 + .6 * surfNoise(vec2(q.x * 9., vSeed * 40. + t * .2)));
          vec3 near = mix(vec3(.9, .24, .03), vec3(1.5, .98, .4), hot) * f + vec3(.8, .2, .03) * bed;
          float core = exp(-r * r * 26.), halo = pow(1. - r, 3.);
          gl_FragColor = vec4((mix(near, vec3(1.8, .98, .36) * core * 2.4, vFar) + vec3(1., .42, .13) * halo * mix(.13, .3, vFar)) * vOn, 0.); }`,
    }));
    for (const [m, o] of [[this.glow, 3], [this.flames, 5]] as const) { m.frustumCulled = false; m.renderOrder = o; this.group.add(m); }
    this.stars = buildStars({ glsl: VEIL, uniforms: {} }, -0.5, SCREEN_CLOCK, 0);
    this.group.add(this.stars.group);
  }

  /** The night at a second of the battle (what flickers goes by rain.ts, SCREEN_CLOCK). */
  update(sec: number, pxPerUnit: number): void {
    const m = sec / 60, day = Math.floor(m / 1440), hour = (((m % 1440) + 1440) % 1440) / 60, { lat, lng } = this.g.m.origin;
    const sun = localSun(lat, lng, dayOfYear(this.b.date.start) + day, hour), air = airAt(this.b, m);
    this.u.uSec!.value = sec; this.u.uPx!.value = pxPerUnit;
    const night = Math.floor(m / 1440 + 0.5);
    if (night !== this.night) {
      this.night = night; let i = 0;
      for (const f of this.fires) if (f.night === night) { this.at.setXYZW(i, f.x, f.y, f.z, f.seed); this.span.setXY(i++, f.from, f.to); }
      this.at.needsUpdate = this.span.needsUpdate = true; this.base.instanceCount = this.quad.instanceCount = i;
    }
    this.glow.visible = this.flames.visible = this.base.instanceCount > 0 && sun.y < 0.1;
    const clear = (1 - Math.min(1, 2 * air.rain)) * (1 - 0.7 * air.smoke) * (1 - 0.75 * air.haze) * (1 - 0.6 * air.fog);
    this.stars.set(isoToJdn(this.b.date.start) + day, hour, lat, lng, sun.y, clear);
    this.stars.size(Math.min(2.2, Math.max(0.8, pxPerUnit / 1150)));
    /* the moon's light over the land: added afresh to the light of the hour (crowd.ts keeps it), so a frame is the same however reached */
    const sky = this.shared.uSkyHour?.value as THREE.Color | undefined, low = this.shared.uGroundHour?.value as THREE.Color | undefined, k = this.stars.light;
    if (sky && low) {
      const s = this.shared.uSky!.value as THREE.Color, l = this.shared.uGround!.value as THREE.Color;
      s.copy(sky); s.r += MOONLIGHT.r * 1.6 * k; s.g += MOONLIGHT.g * 1.6 * k; s.b += MOONLIGHT.b * 1.6 * k;
      l.copy(low); l.r += MOONLIGHT.r * 0.7 * k; l.g += MOONLIGHT.g * 0.7 * k; l.b += MOONLIGHT.b * 0.7 * k;
    }
  }

  dispose(): void {
    this.base.dispose(); this.quad.dispose(); this.stars.dispose();
    (this.glow.material as THREE.Material).dispose(); (this.flames.material as THREE.Material).dispose();
  }
}

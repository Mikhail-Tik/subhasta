/* field3d/blaze.ts — a town on fire, as the cartridge's fire records place it: flames, the smoke the wind carries, the glow at night.

   A seat of fire is a record's place and no closer than the record says (a point, a quarter; a record that names only «the town»
   becomes seats spread over the built ground by the plan's tool, and the card says so). Each seat burns between its record's hours,
   rising and falling over half an hour (an assumption). Everything is a function of the battle's time: a puff's phase is its own
   number and the clock, so a moment sought by the scale shows the same frame as the moment played.
   Where the town is drawn house by house (city.ts), the flames stand on the roofs of the houses that have caught, by each house's own
   minute, and sink with them; a building of the plan inside a seat (the trading rows) burns all the hours of its record. The seats
   nearest the eye light the walls and the ground about them (common.ts blazeLit).
   One draw call: cards sized in metres. The tongues and the smoke are those of every fire of the globe (shared/puffs.ts); the smoke
   covers, the glow only adds its light (premultiplied alpha), sits wide over each seat and grows as the sun goes down.
   Budget: at most 96 seats × 30 cards, and ROOF_CARDS on the roofs; a card that does not burn costs its four corners. */
import * as THREE from 'three';
import type { Ground } from './ground';
import type { BlazeSeat } from './plan1812';
import { PUFF_GLSL, puffTile } from './shared/puffs';

/** A roof that burns: its middle, the floor it stands on and its height over it (m), the way it runs, its length and depth, and its
 *  own hours (minutes): `burn` the minute it catches; `long` — a building that burns as long as its seat's record says, its roof
 *  gathered to a middle that stands `rise` over its eaves; `quad` its four corners, when the plan gives them. */
export interface Roof { x: number; z: number; y: number; top: number; ux: number; uz: number; w: number; d: number; wood: boolean; burn: number; seat: BlazeSeat; long?: boolean; shops?: boolean; rise?: number; quad?: readonly { x: number; z: number }[] }
// Shared with arcadeBlock. The sill is measured down from the wall top.
export const shopBays = (length: number) => Math.max(1, Math.floor(length / 3.8));
export const SHOP_SILL = 3.3;
const ROOF_CARDS = 9000;
/** the lights a frame carries (common.ts AIR_GLSL, uBlazeAt) */
export const LIGHTS = 4;
/** a seat's strength at a second, 0..1: between its record's hours, rising and falling over half an hour */
export function seatAt(q: BlazeSeat, sec: number): number {
  return THREE.MathUtils.smoothstep(sec, q.from * 60 - 900, q.from * 60 + 900) * (1 - THREE.MathUtils.smoothstep(sec, q.to * 60 - 900, q.to * 60 + 900)) * q.strength;
}

/** the cards of a seat: one glow, then the tongues, then the smoke */
const TONGUES = 11, PUFFS = 18, PER = 1 + TONGUES + PUFFS;
const of = (n: number): number => { const v = Math.sin(n) * 43758.5453; return v - Math.floor(v); };

export class Blaze {
  readonly mesh: THREE.Mesh;
  private readonly u: Record<string, THREE.IUniform>;

  private readonly seats: BlazeSeat[];
  private readonly floors: number[];
  private roofs: readonly Roof[] = [];
  private built = 0;

  constructor(private readonly g: Pick<Ground, 'heightAt'>, seats: BlazeSeat[]) {
    this.seats = seats.slice(0, 96);
    this.floors = this.seats.map((s) => g.heightAt(s.x, s.z));
    const geo = this.cards();
    this.u = {
      uSec: { value: 0 }, uAnim: { value: 0 }, uNight: { value: 0 }, uPuffs: { value: puffTile() },
      uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunColour: { value: new THREE.Color(1, 0.95, 0.88) }, uSky: { value: new THREE.Color(0.5, 0.58, 0.68) },
      uFog: { value: new THREE.Color(0.6, 0.65, 0.7) }, uFogDensity: { value: 0 },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: /* glsl */ `
        attribute vec4 aPlace; attribute vec4 aOwn; attribute vec4 aWhen; uniform float uSec, uAnim, uNight; uniform vec3 uSun;
        varying vec2 vQ; varying float vKind, vAge, vOn, vSeed, vFar, vFoot; varying vec3 vSunV;
        void main() {
          float kind = aPlace.w, seed = fract(aOwn.x), wood = step(1.5, aOwn.x), r = aOwn.z;
          float on = (1. - smoothstep(aWhen.y - 900., aWhen.y + 900., uSec)) * aOwn.w;
          if (kind < 2.5 || kind > 3.5) on *= smoothstep(aWhen.x - 900., aWhen.x + 900., uSec);
          vKind = kind > 4.5 ? 2. : kind > 2.5 ? 1. : kind; vSeed = seed; vQ = position.xy; vAge = 0.; vFoot = 1.; vSunV = normalize((viewMatrix * vec4(uSun, 0.)).xyz);
          vec3 p = aPlace.xyz, side = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          vec2 size;
          if (kind < .5) { p.y += 30. + r * .3; size = vec2(r * (1.2 + 1.3 * uNight)); }
          else if (kind > 5.5) {
            // 6: smoke rising from a burning bay, 7: light on the wall,
            // 8: a tongue rooted at the sill. Each follows the same fire.
            float pulse = .82 + .12*sin(uAnim*3.7+seed*53.) + .06*sin(uAnim*7.+seed*13.);
            if (kind < 6.5) {
              float t = fract(uAnim / (7. + 4.*seed) + aOwn.y);
              vKind = 2.; vAge = .08 + .19*t;
              size = vec2(2.5 + 8.*t);
              p.y += r + 1.3 + 16.*t;
              p.xz += aWhen.zw * (4.*t*t);
              on *= .78 * smoothstep(0.,.21,t) * (1.-smoothstep(.48,1.,t));
            } else {
              side = vec3(aWhen.z,0.,aWhen.w); up = vec3(0.,1.,0.);
              vKind = kind < 7.5 ? 3. : 1.;
              float h = (1.65 + 2.4*seed) * pulse;
              size = kind < 7.5 ? vec2(2.45,2.25) : vec2(.62+.3*seed,h*.5);
              p.y += r + (kind < 7.5 ? 1. : size.y-.22);
              if (kind > 7.5) vQ.x += .28*(vQ.y+1.)*sin(seed*77.+uAnim*2.3+vQ.y*2.);
              on *= pulse;
            }
          }
          else if (kind < 1.5) {
            /* a tongue stands on the roofs, breathing; the fire's own strength and the seat's spread give its height */
            float h = (9. + 19. * seed) * (.5 + .7 * aOwn.w) * (.88 + .12 * sin(uAnim * 1.9 + seed * 40.));
            size = vec2(h * (.42 + .3 * aOwn.y), h * .5); p.y += 1.5 + size.y; up = vec3(0., 1., 0.);
          } else if (kind > 2.5) {
            /* on a roof: a house burns for an hour and a half from its own minute (city.ts cityMaterial: its roof falls in, a wooden one
               sinks to a heap of logs), and over some of the ruins low flames go on while the record's fire lasts; a great building
               burns through its record's hours, the flames wandering over it */
            float b = (uSec - aWhen.x) / 5400., s, fall = 1.;
            if (kind > 3.5 && kind < 4.5) s = smoothstep(.22, .8, .5 + .5 * sin(uSec * .0021 + seed * 40.));
            else {
              s = smoothstep(.02, .16, b) * (1. - smoothstep(.62, 1.02, b));
              if (kind < 3.5) s = max(s, step(.6, seed) * .34 * smoothstep(.7, 1., b));
              fall = wood > .5 ? 1. - .66 * smoothstep(.3, 1., b) : 1. - .4 * smoothstep(.5, .62, b);
            }
            if (kind > 4.5) {
              float life = 13. + 6. * seed, t = fract(uAnim / life + aOwn.y);
              vAge = .07 + .13 * t; size = vec2(4.5 + 13. * t); on *= s * .75 * smoothstep(0., .2, t) * (1. - smoothstep(.5, 1., t));
              p.y += r * fall + 2. + 44. * t; p.xz += aWhen.zw * life * t * .7;
            } else {
            float h = (6. + 9. * seed) * (.35 + .65 * s) * (.9 + .1 * sin(uAnim * 1.9 + seed * 40.));
            if (kind > 3.5) h *= aWhen.z > .5 ? .71 : 1.3;
            // The rows lose their roofs (cityMaterial). Let the flame emerge
            // from below the parapet, including its transparent lower skirt.
            if (kind > 3.5 && aWhen.z > .5) {
              // Face along the eaves, so a wide tongue cannot cross the
              // facade when the viewer looks obliquely down a row.
              side = vec3(aWhen.z-2.,0.,aWhen.w);
              r -= 2.6;
              h *= 1. + .16*sin(seed*39. + 4.2*uAnim);
              vKind = 4.;
            }
            size = vec2(aOwn.y * (.7 + .3 * s), h * .5); p.y += r * fall - (kind > 3.5 ? -.5 : .9) + size.y; up = vec3(0., 1., 0.);
            on *= min(1., s * 1.7);
            }
          } else {
            float life = 62. + 44. * seed, t = fract(uAnim / life + aOwn.y), high = 210. + 190. * seed + r * .5;
            vAge = t;
            /* lifted fast over the fire, slower as it cools; the wind takes it more the higher it stands */
            p.y += 9. + high * (1. - exp(-1.3 * t)) / .7275;
            p.xz += aWhen.zw * life * t * (.55 + .6 * t) + vec2(sin(seed * 50. + t * 4.), cos(seed * 31. + t * 3.4)) * (6. + 42. * t);
            size = vec2((14. + r * .16 + 118. * t) * (.75 + .5 * seed)); size.y *= .86;
            vFoot = (p.y - aPlace.y + position.y * size.y) / (size.y * .5);
          }
          vec3 w = p + side * position.x * size.x + up * position.y * size.y;
          vec4 mv = viewMatrix * vec4(w, 1.); float far = -(viewMatrix * vec4(p, 1.)).z;
          vFar = length(mv.xyz);
          /* the seat's wide glow is a light seen from outside: it fades as the eye walks into the burning quarter; a flame or a puff
             at the lens would fill the frame: they fade within a few tens of metres of the eye */
          vOn = on * (kind < .5 ? smoothstep(r * .8, r * 3., far) : kind < 1.5 || (kind > 2.5 && kind < 4.5) ? smoothstep(3., 14., far) : smoothstep(size.x * .5, size.x * 1.6, far));
          gl_Position = vOn <= .001 ? vec4(2., 2., 2., 1.) : projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        ${PUFF_GLSL}
        uniform float uAnim, uNight, uFogDensity; uniform vec3 uSunColour, uSky, uFog;
        varying vec2 vQ; varying float vKind, vAge, vOn, vSeed, vFar, vFoot; varying vec3 vSunV;
        void main() {
          float air = clamp(1. - exp(-uFogDensity * uFogDensity * vFar * vFar), 0., 1.);
          if (vKind < .5) { float d = max(0., 1. - dot(vQ, vQ)); gl_FragColor = vec4(vec3(1., .36, .1) * d * d * vOn * (.03 + .11 * uNight), 0.); return; }
          if (vKind > 2.5 && vKind < 3.5) {
            float rim = max(0.,1.-dot(vQ,vQ));
            gl_FragColor = vec4(vec3(1.,.265,.038) * rim*rim * vOn * (.44+.28*uNight) * (1.-air),0.);
            return;
          }
          if (vKind < 1.5 || vKind > 3.5) {
            vec2 q = vec2(vQ.x,vQ.y*.5+.5);
            if (vKind > 3.5) {
              // Several narrow, unequal tongues share a roof card.
              float lane = floor((q.x+1.)*1.5);
              q.x = fract((q.x+1.)*1.5)*2.-1.;
              q.y *= 1.26 + .26*sin(lane*9.+vSeed*47.+uAnim*2.);
              q.x += .24*q.y*sin(q.y*5.-uAnim*3.+lane);
            }
            vec4 f = flameTongue(q, vSeed, uAnim);
            float a = f.a * min(1., vOn * 1.5) * .95;
            gl_FragColor = vec4(mix(f.rgb * (1.15 + .5 * uNight), uFog, air * .5) * a, a); return;
          }
          vec4 b = puffBody(vQ, vSeed, vAge, uAnim * .02 * (vSeed - .5), uAnim * .12);
          float a = b.w * min(1., vOn * 1.4) * smoothstep(0., .1, vAge) * (1. - smoothstep(.32, 1., vAge)) * .85 * clamp(vFoot, 0., 1.);
          if (a < .006) discard;
          /* soot over the flames, ash above; the fire lights the bellies of the billows from below, far up when it is night, and never
             the whole puff: smoke red through and through reads as cotton, not as smoke */
          vec3 own = mix(vec3(.15, .125, .105), vec3(.46, .43, .395), smoothstep(0., .62, vAge)), sky = uSky * .62 + .1 * (1. - uNight);
          vec3 col = puffLight(own, b, vSunV, uSunColour * .8 * (1. - uNight), sky, sky * .6);
          float belly = clamp(.42 - .85 * b.y, 0., 1.); belly *= belly;
          col += vec3(1., .4, .1) * (exp(-vAge * 15.) * (.05 + .75 * belly) + uNight * exp(-vAge * 3.6) * (.03 + .45 * belly));
          /* the column stands over the haze that lies on the ground */
          gl_FragColor = vec4(mix(col, uFog, air * .42) * a, a);
        }`,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.name = 'Пожар';
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 6;
    /* the light of the hour is the field's own: the powder smoke in the same scene has it (smoke.ts) */
    this.mesh.onBeforeRender = (_r, scene) => {
      const from = ((scene.getObjectByName('Пороховой дым') as THREE.Mesh | undefined)?.material as THREE.ShaderMaterial | undefined)?.uniforms;
      if (!from) return;
      for (const key of ['uSun', 'uSunColour', 'uSky', 'uFog', 'uFogDensity']) if (from[key]) this.u[key]!.value = from[key]!.value;
      mat.uniformsNeedUpdate = true;
    };
  }
  /** The roofs of the town that burn (city.ts): the list may grow as its quarters are built, and the cards follow it. */
  on(roofs: readonly Roof[]): void { this.roofs = roofs; }
  /** every card: the glows, then the smoke, and the flames last — a flame is seen through the smoke that rises from it */
  private cards(): THREE.InstancedBufferGeometry {
    const place: number[] = [], own: number[] = [], when: number[] = [], g = this.g;
    const under = new Map<BlazeSeat, Roof[]>();
    for (const r of this.roofs) { const l = under.get(r.seat); if (l) l.push(r); else under.set(r.seat, [r]); }
    const card = (p: number[], o: number[], w: number[]): void => { place.push(...p); own.push(...o); when.push(...w); };
    for (const [si, s] of this.seats.entries()) card([s.x, this.floors[si]!, s.z, 0], [of((si * 57) * 39.425), 0, s.r, s.strength], [s.from * 60, s.to * 60, 0, 0]);
    const loose = (si: number, s: BlazeSeat, i: number, kind: number): void => {
      /* the smoke gathers over the middle of the quarter, the tongues stand all over it */
      const r1 = of((si * 131 + i) * 12.9898), r2 = of((si * 131 + i) * 78.233), ang = r1 * Math.PI * 2, rad = Math.sqrt(r2) * s.r * (kind === 1 ? 1 : 0.6);
      let x = s.x + Math.cos(ang) * rad, z = s.z + Math.sin(ang) * rad, y = g.heightAt(x, z);
      const list = under.get(s), roof = kind === 2 && list ? list[Math.floor(of(si * 7.31 + (i % 2) * 3.7) * list.length)]! : null;
      /* over a town the smoke of a quarter stands in two columns, each from the roofs about one house: puffs from every house at once are
         a flock of balls, not smoke */
      if (roof) { const a = (r1 - 0.5) * 26, b = (r2 - 0.5) * 26; x = roof.x + a; z = roof.z + b; y = roof.y + roof.top * 0.6; }
      /* a puff's place in the round of its seat: even, so the column has no gaps */
      card([x, y, z, kind], [of((si * 57 + i) * 39.425), kind === 2 ? (i - 1 - TONGUES + 0.7 * r2) / PUFFS : r2, s.r, s.strength], [s.from * 60, s.to * 60, s.drift[0], s.drift[1]]);
    };
    for (const [si, s] of this.seats.entries()) for (let i = 1 + TONGUES; i < PER; i++) loose(si, s, i, 2);
    for (const [si, s] of this.seats.entries()) if (!under.has(s)) for (let i = 1; i <= TONGUES; i++) loose(si, s, i, 1);
    const first = place.length / 4;
    /* the low smoke of each burning house, that the quarter's columns grow out of: two puffs a house, by turns */
    for (const [k, r] of this.roofs.entries()) for (let i = 0; !r.long && i < 2 && k * 2 < ROOF_CARDS / 3; i++) {
      const c = of((k * 41 + i) * 39.425);
      card([r.x + r.ux * (c - 0.5) * r.w * 0.6, r.y, r.z + r.uz * (c - 0.5) * r.w * 0.6, 5], [c + (r.wood ? 2 : 0), of(k * 5.17) + i * 0.5, r.top, r.seat.strength], [r.burn * 60, r.seat.to * 60, r.seat.drift[0], r.seat.drift[1]]);
    }
    // B-71. Допущение — какие именно лавки в горящих рядах занялись.
    // Keep the original roof allocation, filling only spare cards with smoke,
    // reflected light and flames at the real second-storey openings.
    const count = (r: Roof) => r.long ? Math.max(3, Math.min(72, Math.round((r.w * r.d) / 210))) : Math.max(2, Math.min(4, Math.round(r.w / 4.5)));
    let spare = ROOF_CARDS - (place.length / 4 - first) - this.roofs.reduce((n, r) => n + count(r), 0);
    for (const [k, r] of this.roofs.entries()) {
      if (!r.shops || !r.quad) continue;
      const [a, b, , d] = r.quad, dx = d!.x-a!.x, dz = d!.z-a!.z;
      const length = Math.hypot(b!.x-a!.x,b!.z-a!.z), depth = Math.hypot(dx,dz);
      const bays = shopBays(length), sill = r.top - .6 - SHOP_SILL;
      const when = [r.burn*60,r.seat.to*60];
      for (let i = 0; i < bays && spare >= 6; i++) {
        const seed = of((k*89+i+7)*38.623);
        if (seed < .54 && i !== Math.floor(bays/2)) continue;
        const t = (i+.5)/bays, x = a!.x + t*(b!.x-a!.x), z = a!.z + t*(b!.z-a!.z);
        for (const phase of [0,.5]) {
          card([x+dx*.5,r.y,z+dz*.5,6],[seed,seed+phase,r.top-.6,r.seat.strength],
            [...when,r.seat.drift[0],r.seat.drift[1]]);
        }
        for (const side of [-.09/depth,1+.09/depth]) {
          for (const kind of [7,8]) card([x+dx*side,r.y,z+dz*side,kind],
            [seed,0,sill,r.seat.strength],[...when,r.ux,r.uz]);
        }
        spare -= 6;
      }
    }
    for (const [k, r] of this.roofs.entries()) {
      const n = count(r);
      if (place.length / 4 - first + n > ROOF_CARDS) break;
      for (let i = 0; i < n; i++) {
        const a = of((k * 37 + i) * 12.9898), b = of((k * 37 + i) * 78.233), c = of((k * 37 + i) * 39.425);
        const u = (r.long ? a : (i + 0.25 + 0.5 * a) / n) - 0.5, v = (b - 0.5) * (r.shops ? .68 : r.long ? 1 : .55);
        const q = r.quad, s = 0.5 + u * 0.92, t = 0.5 + v * 0.92, at = (e: 'x' | 'z'): number => (q![0]![e] * (1 - s) + q![1]![e] * s) * (1 - t) + (q![3]![e] * (1 - s) + q![2]![e] * s) * t;
        card([q ? at('x') : r.x + r.ux * u * r.w - r.uz * v * r.d, r.y, q ? at('z') : r.z + r.uz * u * r.w + r.ux * v * r.d, r.long ? 4 : 3],
          [c + (r.wood ? 2 : 0), r.shops ? 2.2 + 2.8 * b : r.long ? 5 + 6 * b : (r.w / n) * (0.7 + 0.5 * b), r.shops ? r.top : r.top + (r.rise ?? 0) * (1 - 2 * Math.max(Math.abs(u), Math.abs(v))), r.seat.strength], [r.burn * 60, r.seat.to * 60, r.shops ? 2 + r.ux : 0, r.shops ? r.uz : 0]);
      }
    }
    this.built = this.roofs.length;
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    geo.setAttribute('aPlace', new THREE.InstancedBufferAttribute(new Float32Array(place), 4));
    geo.setAttribute('aOwn', new THREE.InstancedBufferAttribute(new Float32Array(own), 4));
    geo.setAttribute('aWhen', new THREE.InstancedBufferAttribute(new Float32Array(when), 4));
    geo.instanceCount = place.length / 4;
    return geo;
  }
  /** The light the fire throws on what stands about it: the seats that burn strongest and nearest to `look`, into the air's uniforms
   *  (common.ts blazeLit). A seat's share fades to nothing before another takes its place, so nothing jumps as the eye moves. `ambient`:
   *  the light of the hour itself, against which the fire's is read. */
  shine(look: THREE.Vector3, sec: number, anim: number, ambient: number, at: THREE.Vector4[], light: THREE.Color): void {
    const near = this.seats.map((s, i) => { const k = seatAt(s, sec); return { s, i, k, w: k / (1 + ((s.x - look.x) ** 2 + (s.z - look.z) ** 2) / 360000) }; })
      .filter((q) => q.k > 0.01).sort((a, b) => b.w - a.w || a.i - b.i);
    const next = near[LIGHTS]?.w ?? 0;
    for (let i = 0; i < LIGHTS; i++) {
      const q = near[i];
      if (!q) { at[i]!.set(0, 0, 0, 0); continue; }
      const flicker = 0.9 + 0.06 * Math.sin(anim * 2.3 + q.i * 5) + 0.04 * Math.sin(anim * 5.9 + q.i * 3);
      at[i]!.set(q.s.x, this.floors[q.i]! + 13, q.s.z, q.k * flicker * Math.min(1, (q.w - next) / (0.35 * q.w)));
    }
    if (near.length) light.setRGB(1, 0.46, 0.15).multiplyScalar(0.55 / Math.max(0.12, ambient)); else light.setRGB(0, 0, 0);
  }
  /** the battle's second, the sun's height (its direction's y); `anim` the clock the flames flicker and the smoke rises by — the
   *  battle's own seconds, or in a film the film's seconds on the screen (a pure function of the minute too), so the fire does not
   *  boil into noise when the film runs the clock three hundred times over */
  update(sec: number, _pxPerUnit: number, sunY: number, anim = sec): void {
    if (this.built !== this.roofs.length) { this.mesh.geometry.dispose(); this.mesh.geometry = this.cards(); }
    this.u.uSec!.value = sec; this.u.uAnim!.value = anim;
    this.u.uNight!.value = Math.min(1, Math.max(0, (0.1 - sunY) / 0.25));
  }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); puffTile().dispose(); }
}

/* field3d/blaze.ts — a town on fire, as the cartridge's fire records place it: flames, the smoke the wind carries, the glow at night.

   A seat of fire is a record's place and no closer than the record says (a point, a quarter; a record that names only «the town»
   becomes seats spread over the built ground by the plan's tool, and the card says so). Each seat burns between its record's hours,
   rising and falling over half an hour (an assumption). Everything is a function of the battle's time: a puff's phase is its own
   number and the clock, so a moment sought by the scale shows the same frame as the moment played.
   One draw call: cards sized in metres. The tongues and the smoke are those of every fire of the globe (shared/puffs.ts); the smoke
   covers, the glow only adds its light (premultiplied alpha), sits wide over each seat and grows as the sun goes down.
   Budget: at most 96 seats × 30 cards. */
import * as THREE from 'three';
import type { Ground } from './ground';
import type { BlazeSeat } from './plan1812';
import { PUFF_GLSL, puffTile } from './shared/puffs';

/** the cards of a seat: one glow, then the tongues, then the smoke */
const TONGUES = 11, PUFFS = 18, PER = 1 + TONGUES + PUFFS;
const of = (n: number): number => { const v = Math.sin(n) * 43758.5453; return v - Math.floor(v); };

export class Blaze {
  readonly mesh: THREE.Mesh;
  private readonly u: Record<string, THREE.IUniform>;

  constructor(g: Ground, seats: BlazeSeat[]) {
    const list = seats.slice(0, 96), n = list.length * PER;
    const place = new Float32Array(n * 4), own = new Float32Array(n * 4), when = new Float32Array(n * 4);
    let k = 0;
    for (const [si, s] of list.entries()) for (let i = 0; i < PER; i++, k++) {
      const r1 = of((si * 131 + i) * 12.9898), r2 = of((si * 131 + i) * 78.233), kind = i === 0 ? 0 : i <= TONGUES ? 1 : 2;
      /* the smoke gathers over the middle of the quarter, the tongues stand all over it */
      const ang = r1 * Math.PI * 2, rad = kind === 0 ? 0 : Math.sqrt(r2) * s.r * (kind === 1 ? 1 : 0.6), x = s.x + Math.cos(ang) * rad, z = s.z + Math.sin(ang) * rad;
      place.set([x, g.heightAt(x, z), z, kind], k * 4);
      /* a puff's place in the round of its seat: even, so the column has no gaps */
      own.set([of((si * 57 + i) * 39.425), kind === 2 ? (i - 1 - TONGUES + 0.7 * r2) / PUFFS : r2, s.r, s.strength], k * 4);
      when.set([s.from * 60, s.to * 60, s.drift[0], s.drift[1]], k * 4);
    }
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    geo.setAttribute('aPlace', new THREE.InstancedBufferAttribute(place, 4));
    geo.setAttribute('aOwn', new THREE.InstancedBufferAttribute(own, 4));
    geo.setAttribute('aWhen', new THREE.InstancedBufferAttribute(when, 4));
    geo.instanceCount = n;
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
          float on = smoothstep(aWhen.x - 900., aWhen.x + 900., uSec) * (1. - smoothstep(aWhen.y - 900., aWhen.y + 900., uSec)) * aOwn.w;
          float kind = aPlace.w, seed = aOwn.x, r = aOwn.z;
          vKind = kind; vSeed = seed; vQ = position.xy; vAge = 0.; vFoot = 1.; vSunV = normalize((viewMatrix * vec4(uSun, 0.)).xyz);
          vec3 p = aPlace.xyz, side = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          vec2 size;
          if (kind < .5) { p.y += 30. + r * .3; size = vec2(r * (1.2 + 1.3 * uNight)); }
          else if (kind < 1.5) {
            /* a tongue stands on the roofs, breathing; the fire's own strength and the seat's spread give its height */
            float h = (9. + 19. * seed) * (.5 + .7 * aOwn.w) * (.88 + .12 * sin(uAnim * 1.9 + seed * 40.));
            size = vec2(h * (.42 + .3 * aOwn.y), h * .5); p.y += 1.5 + size.y; up = vec3(0., 1., 0.);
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
          vOn = on * (kind < .5 ? smoothstep(r * .8, r * 3., far) : kind < 1.5 ? smoothstep(3., 14., far) : smoothstep(size.x * .5, size.x * 1.6, far));
          gl_Position = vOn <= .001 ? vec4(2., 2., 2., 1.) : projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        ${PUFF_GLSL}
        uniform float uAnim, uNight, uFogDensity; uniform vec3 uSunColour, uSky, uFog;
        varying vec2 vQ; varying float vKind, vAge, vOn, vSeed, vFar, vFoot; varying vec3 vSunV;
        void main() {
          float air = clamp(1. - exp(-uFogDensity * uFogDensity * vFar * vFar), 0., 1.);
          if (vKind < .5) { float d = max(0., 1. - dot(vQ, vQ)); gl_FragColor = vec4(vec3(1., .36, .1) * d * d * vOn * (.03 + .11 * uNight), 0.); return; }
          if (vKind < 1.5) {
            vec4 f = flameTongue(vec2(vQ.x, vQ.y * .5 + .5), vSeed, uAnim);
            float a = f.a * min(1., vOn * 1.5) * .95;
            gl_FragColor = vec4(mix(f.rgb * (1.15 + .5 * uNight), uFog, air * .5) * a, a); return;
          }
          vec4 b = puffBody(vQ, vSeed, vAge, uAnim * .02 * (vSeed - .5), uAnim * .12);
          float a = b.w * min(1., vOn * 1.4) * smoothstep(0., .05, vAge) * (1. - smoothstep(.32, 1., vAge)) * .85 * clamp(vFoot, 0., 1.);
          if (a < .006) discard;
          /* soot over the flames, ash above; the fire reddens the bellies of the billows, far up when it is night */
          vec3 own = mix(vec3(.1, .082, .068), vec3(.46, .43, .395), smoothstep(0., .75, vAge)), sky = uSky * .62 + .1 * (1. - uNight);
          vec3 col = puffLight(own, b, vSunV, uSunColour * .8 * (1. - uNight), sky, sky * .6);
          float belly = clamp(.55 - .75 * b.y, 0., 1.);
          col += vec3(1., .3, .07) * (exp(-vAge * 13.) * .8 + uNight * exp(-vAge * 3.2) * .42) * (.25 + .75 * belly);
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
  /** the battle's second, the sun's height (its direction's y); `anim` the clock the flames flicker and the smoke rises by — the
   *  battle's own seconds, or in a film the film's seconds on the screen (a pure function of the minute too), so the fire does not
   *  boil into noise when the film runs the clock three hundred times over */
  update(sec: number, _pxPerUnit: number, sunY: number, anim = sec): void {
    this.u.uSec!.value = sec; this.u.uAnim!.value = anim;
    this.u.uNight!.value = Math.min(1, Math.max(0, (0.1 - sunY) / 0.25));
  }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); puffTile().dispose(); }
}

/* field3d/routine/embers.ts — B-61 (24 Dec 2026): burning brands and sparks carried over the square by the wind of the fire of
   Moscow. The record: «огонь „на четырёх концах города“, ветер несёт горящие головни» (the field's phase «Ветер», dawn of 4 (16)
   September) and «головни падают во двор» of the Kremlin at noon (phase «Огонь у Кремля»). They rise over the fire's own seats (lane
   L's blaze.ts and the plan's records: where and when a quarter burns), the nearest burning ones to the square, each as strong as its
   seat at the minute, and they go with that seat's own wind, the one its smoke goes with: «с севера на юг» from the dawn of the 16th
   (Labaume, p. 210, the plan's `drift`), none over the rows on the calm evening of the 15th («le temps était fort calme»). How many,
   how big and how fast are ours (a reconstruction, U). The flames and the smoke stay lane L's; these are the sparks only.
   One draw of points, each a function of the clock: born over a burning seat, lifted, carried, cooling from yellow to red, gone. */
import * as THREE from 'three';
import type { BlazeSeat } from '../plan1812';
import { seatAt } from '../blaze';

const COUNT = 560, SEATS = 6;
/** how fast the sparks drift for the plan's strongest wind (its `drift` of 6 m/s carries the smoke): ours */
const CARRY = 4.3 / 6;

export function embers() {
  const geo = new THREE.BufferGeometry();
  const seed = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT; i++) {
    const r = (k: number) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
    seed.set([r(1), r(2), r(3), r(4)], i * 4);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(COUNT * 3), 3));
  geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 4));
  const seats = Array.from({ length: SEATS }, () => new THREE.Vector4(0, 0, 0, 0));
  const material = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uSeats: { value: seats }, uFloor: { value: 0 }, uWind: { value: new THREE.Vector2() }, uPx: { value: 1 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec4 aSeed;
      uniform float uTime, uPx, uFloor; uniform vec4 uSeats[${SEATS}]; uniform vec2 uWind;
      varying float vHeat, vOn;
      void main() {
        vec4 s = uSeats[int(min(${SEATS - 1}., floor(aSeed.z * ${SEATS}.)))];   /* its seat: x, z, radius, strength */
        float life = 4.5 + 6. * aSeed.x, t = fract(uTime / life + aSeed.y), age = t * life;
        float a = aSeed.w * 6.2831853, d = s.z * sqrt(fract(aSeed.w * 7.31));
        vec3 p = vec3(s.x + sin(a) * d, uFloor + 7. + 8. * fract(aSeed.w * 3.7), s.y + cos(a) * d);
        /* lifted fast, slower as it cools; the wind carries it more the longer it flies; a brand turns and flutters */
        p.y += 9. * (1. - exp(-.5 * age)) + 1.2 * sin(age * 1.3 + aSeed.x * 30.);
        p.xz += uWind * age * (.8 + .4 * aSeed.y) + vec2(sin(age * 2.1 + aSeed.z * 40.), cos(age * 1.7 + aSeed.w * 30.)) * .9;
        vHeat = 1. - t;
        /* only a share of them by the seat's strength */
        vOn = step(aSeed.x, s.w) * smoothstep(0., .08, t) * (1. - smoothstep(.75, 1., t));
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        float big = aSeed.w > .9 ? 2.6 : 1.;   /* one in ten a burning brand, the rest sparks */
        gl_PointSize = vOn <= 0. ? 0. : clamp(uPx * big * (.16 + .1 * aSeed.z) * 900. / -mv.z, 1., 22.);
      }`,
    fragmentShader: /* glsl */ `
      varying float vHeat, vOn;
      void main() {
        vec2 q = gl_PointCoord - .5; float r = dot(q, q) * 4.;
        if (r > 1. || vOn <= 0.) discard;
        vec3 hot = vec3(1., .86, .5), cool = vec3(.95, .32, .08);
        gl_FragColor = vec4(mix(cool, hot, vHeat) * (1. - r) * vOn * (.55 + .45 * vHeat), 1.);
      }`,
  });
  const points = new THREE.Points(geo, material);
  points.name = 'Головни над площадью (реконструкция)';
  points.frustumCulled = false;
  let chosenAt = Number.NaN, chosenOf: readonly BlazeSeat[] | null = null, near: BlazeSeat[] | null = null, nearOf: readonly BlazeSeat[] | null = null;
  return {
    points,
    /** The nearest burning seats to `at` within `reach` metres at the minute (since the field's first day); hidden when none burns. */
    update(seconds: number, minute: number, all: readonly BlazeSeat[], at: { x: number; z: number }, floor: number, px = 1, reach = 320) {
      material.uniforms.uTime!.value = seconds; material.uniforms.uFloor!.value = floor; material.uniforms.uPx!.value = px;
      /* the seats are chosen again only when the field's minute has moved (a seat's strength changes over its half hour) */
      if (Math.abs(minute - chosenAt) < 1 && chosenOf === all) return;
      chosenAt = minute; chosenOf = all;
      if (!near || nearOf !== all) { nearOf = all; near = all.filter((q) => Math.hypot(q.x - at.x, q.z - at.z) < reach).sort((a, b) => Math.hypot(a.x - at.x, a.z - at.z) - Math.hypot(b.x - at.x, b.z - at.z)); }
      const burning: { q: BlazeSeat; k: number }[] = [];
      for (const q of near) { const k = seatAt(q, minute * 60); if (k > 0.02) burning.push({ q, k }); if (burning.length === SEATS) break; }
      points.visible = burning.length > 0;
      if (!points.visible) return;
      let wx = 0, wz = 0, wk = 0;
      for (let i = 0; i < SEATS; i++) { const o = burning[i % burning.length]!; seats[i]!.set(o.q.x, o.q.z, Math.min(o.q.r, 90), Math.min(1, o.k)); }
      for (const o of burning) { wx += o.q.drift[0] * o.k; wz += o.q.drift[1] * o.k; wk += o.k; }
      (material.uniforms.uWind!.value as THREE.Vector2).set(wx / wk * CARRY, wz / wk * CARRY);
    },
    dispose() { geo.dispose(); material.dispose(); },
  };
}

/** The first minute a fire seat near `at` caught (minutes since the field's first day), or Infinity: from then on the square is
 *  the burning town's, not the day before it. */
export function fireFrom(all: readonly BlazeSeat[], at: { x: number; z: number }, reach = 400): number {
  return all.filter((q) => Math.hypot(q.x - at.x, q.z - at.z) < reach + q.r).reduce((m, q) => Math.min(m, q.from), Infinity);
}

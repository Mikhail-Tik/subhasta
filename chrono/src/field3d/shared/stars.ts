/* field3d/shared/stars.ts — the night sky over a place at its date and hour: the stars to magnitude 5 where they stood, turned with
   the hour and shifted by the precession, and the moon where it stood, lit from the side the sun was on. A calculation
   (core/moon.ts), not a record: the clouds and the air that hide it are the scene's own. Three draws at most (the air's own glow
   and the clouds the moon lights, the stars, the moon), none by day. */

import * as THREE from 'three';
import { julianDate, nightSky, sunLongitude } from '../../core/moon';
import { STARS } from './stars.data';

const smooth = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** the table of stars.data.ts: unit vectors of J2000, brightness and colour */
export function starTable(): { dir: Float32Array; mag: Float32Array; colour: Float32Array } {
  const s = atob(STARS), n = s.length / 6, b = new Uint8Array(s.length), v = new DataView(b.buffer);
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  const dir = new Float32Array(n * 3), mag = new Float32Array(n), colour = new Float32Array(n * 3);
  /* the colour by B−V: from the blue-white of Rigel to the amber of Betelgeuse, paler than the eye would have it by the number */
  const hot = new THREE.Color(0.7, 0.8, 1), white = new THREE.Color(1, 0.98, 0.94), red = new THREE.Color(1, 0.72, 0.46), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const ra = (v.getUint16(i * 6, true) / 65536) * 2 * Math.PI, de = ((v.getInt16(i * 6 + 2, true) / 32767) * Math.PI) / 2, bv = b[i * 6 + 5]! / 100 - 0.4;
    dir.set([Math.cos(de) * Math.cos(ra), Math.cos(de) * Math.sin(ra), Math.sin(de)], i * 3);
    mag[i] = b[i * 6 + 4]! / 32 - 1.5;
    if (bv < 0.4) c.copy(hot).lerp(white, smooth(-0.2, 0.4, bv)); else c.copy(white).lerp(red, smooth(0.4, 1.8, bv));
    colour.set([c.r, c.g, c.b], i * 3);
  }
  return { dir, mag, colour };
}

/** the clouds before the sky, as each engine draws them: GLSL giving 0..1 hidden along a ray (`float veiled(vec3 ray)`) */
export interface Veil { glsl: string; uniforms: Record<string, THREE.IUniform> }

export interface Stars {
  group: THREE.Group;
  /** the moon of the last `set`: the way to it, the lit share of its disc, how much light it gives (0..1) */
  moon: THREE.Vector3; lit: number; light: number;
  /** the day (its Julian number) and hour (local solar), the place, the sun's height (its direction's y); `clear` 0 hidden to 1 a
   *  clear night; `north`: the scene's axes turned from the true north, degrees */
  set(jdn: number, hour: number, lat: number, lng: number, sunY: number, clear: number, north?: number): void;
  /** the height of the picture in pixels over that of a 1080-line screen */
  size(scale: number): void;
  dispose(): void;
}

/** `clock`: the seconds the stars tremble by; `glow`: how much of the night air's own light the engine's sky still lacks, 0..1 */
export function buildStars(veil: Veil, order: number, clock: THREE.IUniform<number>, glow: number): Stars {
  const group = new THREE.Group(), table = starTable(), geometry = new THREE.BufferGeometry();
  group.name = 'Ночное небо';
  geometry.setAttribute('position', new THREE.BufferAttribute(table.dir, 3));
  geometry.setAttribute('aMag', new THREE.BufferAttribute(table.mag, 1));
  geometry.setAttribute('aColour', new THREE.BufferAttribute(table.colour, 3));
  const u = {
    ...veil.uniforms, uTurn: { value: new THREE.Matrix3() }, uNight: { value: 0 }, uT: clock, uScale: { value: 1 },
    uMoon: { value: new THREE.Vector3(0, 1, 0) }, uSunWay: { value: new THREE.Vector3(0, -1, 0) }, uMoonK: { value: 0 }, uAir: { value: new THREE.Vector2() },
  };
  /* added to the sky behind them, at the farthest depth: whatever stands on the land covers them */
  const add = { uniforms: u, transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const;
  const stars = new THREE.Points(geometry, new THREE.ShaderMaterial({
    ...add,
    vertexShader: `attribute float aMag; attribute vec3 aColour; uniform mat3 uTurn; uniform float uNight, uT, uScale; varying vec3 vC;
      ${veil.glsl}
      void main() {
        vec3 d = uTurn * position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * d, 1.); p.z = p.w; gl_Position = p;
        /* the air near the horizon takes the light and makes it tremble */
        float up = max(d.y, 0.), air = exp(-.15 * (1. / (up + .06) - .94)), flux = pow(10., -.4 * aMag);
        float shake = 1. + .22 * (1. - smoothstep(.1, .8, up)) * sin(uT * (5. + 3. * fract(aMag * 91.7)) + position.x * 300.);
        float k = uNight * air * shake * (1. - .96 * veiled(d)) * smoothstep(0., .03, d.y);
        gl_PointSize = k < .004 ? 0. : uScale * (2.1 + 3.1 * pow(flux, .38));
        vC = aColour * k * min(3.4, .8 + 3. * pow(flux, .5));
      }`,
    fragmentShader: `varying vec3 vC; void main() { vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1.) discard; gl_FragColor = vec4(vC * (1. - r) * (1. - .5 * r), 0.); }`,
  }));
  stars.name = 'Звёзды'; stars.frustumCulled = false; stars.renderOrder = order;
  /* the moon: its true breadth (half a degree), a sphere lit by the sun; round it the glow of the air */
  const moon = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    ...add,
    vertexShader: `uniform vec3 uMoon; varying vec2 vQ;
      void main() { vQ = position.xy * 24.; vec3 r = normalize(cross(uMoon, vec3(0., 1., 0.))), up = cross(r, uMoon);
        vec3 d = uMoon + (r * position.x + up * position.y) * .0046 * 24.; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * d, 1.); p.z = p.w; gl_Position = p; }`,
    fragmentShader: `uniform vec3 uMoon, uSunWay; uniform float uMoonK; varying vec2 vQ;
      ${veil.glsl}
      float mh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float mn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mh(i), mh(i + vec2(1., 0.)), f.x), mix(mh(i + vec2(0., 1.)), mh(i + 1.), f.x), f.y); }
      void main() {
        float r = length(vQ), hid = veiled(uMoon); if (r > 24.) discard;
        float low = 1. - smoothstep(.02, .35, uMoon.y); vec3 tint = mix(vec3(.93, .95, 1.), vec3(1., .72, .42), low * low);
        float edge = 1. - smoothstep(.94, 1.06, r), z = sqrt(max(0., 1. - r * r));
        vec3 rt = normalize(cross(uMoon, vec3(0., 1., 0.))), up = cross(rt, uMoon), n = rt * vQ.x + up * vQ.y - uMoon * z;
        float day = smoothstep(-.03, .12, dot(n, uSunWay)), full = .5 - .5 * dot(uMoon, uSunWay);
        float seas = smoothstep(.42, .66, .65 * mn(vQ * 1.7 + 4.2) + .35 * mn(vQ * 4.1 + 1.3));
        vec3 disc = tint * (day * (1.15 - .38 * seas) + .015);
        float halo = full * (.2 * exp(-r * .55) + .055 * exp(-r * .16)) * (1. - r / 24.);
        gl_FragColor = vec4((disc * edge * (1. - .85 * hid) + tint * halo * (1. - .5 * hid)) * uMoonK, edge * uMoonK * (1. - hid));
      }`,
  }));
  moon.name = 'Луна'; moon.frustumCulled = false; moon.renderOrder = order + 0.1;
  /* the air of the night: starlit, and paler and bluer under the moon; the clouds before it catch the moon most */
  const air = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    ...add,
    vertexShader: `varying vec3 vRay; void main() { gl_Position = vec4(position.xy, 1., 1.);
      vec3 v = vec3((position.x + projectionMatrix[2][0]) / projectionMatrix[0][0], (position.y + projectionMatrix[2][1]) / projectionMatrix[1][1], -1.); vRay = v * mat3(viewMatrix); }`,
    fragmentShader: `uniform vec3 uMoon; uniform vec2 uAir; varying vec3 vRay;
      ${veil.glsl}
      void main() {
        vec3 d = normalize(vRay); if (d.y < -.02) discard;
        float low = exp(-max(d.y, 0.) * 3.2), hid = veiled(d), near = max(0., dot(d, uMoon));
        vec3 c = mix(vec3(.018, .027, .047), vec3(.034, .041, .054), low) * (1. - .45 * hid) * uAir.x;
        c += (mix(vec3(.045, .075, .14), vec3(.085, .11, .15), low) * (1. - .3 * hid) + vec3(.13, .15, .19) * hid * (.5 + 1.1 * pow(near, 6.)) + vec3(.09, .1, .12) * pow(near, 10.)) * uAir.y;
        gl_FragColor = vec4(c, 0.);
      }`,
  }));
  air.name = 'Свечение ночного неба'; air.frustumCulled = false; air.renderOrder = order - 0.1;
  group.add(air, stars, moon);
  const out: Stars = {
    group, moon: new THREE.Vector3(0, 1, 0), lit: 0, light: 0,
    set(jdn, hour, lat, lng, sunY, clear, north = 0) {
      const s = nightSky(jdn, hour, lat, lng), scene = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationY((north * Math.PI) / 180));
      u.uTurn.value.set(...(s.stars as [number, number, number, number, number, number, number, number, number])).premultiply(scene);
      out.moon.fromArray(s.moon).applyMatrix3(scene); out.lit = s.lit; u.uMoon.value.copy(out.moon);
      /* the way from the moon to the sun is the way from us to the sun: it is four hundred times as far */
      const turn = ((hour - 12) * Math.PI) / 12, la = (lat * Math.PI) / 180, dec = Math.asin(0.3978 * Math.sin((sunLongitude(julianDate(jdn, hour, lng)) * Math.PI) / 180));
      const m = Math.cos(dec) * Math.cos(turn);
      u.uSunWay.value.set(-Math.cos(dec) * Math.sin(turn), Math.cos(la) * m + Math.sin(la) * Math.sin(dec), Math.sin(la) * m - Math.cos(la) * Math.sin(dec)).applyMatrix3(scene);
      const night = 1 - smooth(-0.21, -0.07, sunY), up = smooth(-0.01, 0.03, out.moon.y);
      u.uNight.value = night * clear * (1 - 0.45 * s.lit * up); u.uMoonK.value = up * clear * (0.25 + 0.75 * (1 - smooth(-0.1, 0.05, sunY)));
      /* its light falls off steeply from the full: the quarter gives about a tenth of it */
      out.light = Math.pow(s.lit, 2.6) * smooth(0, 0.35, out.moon.y) * (1 - smooth(-0.16, -0.03, sunY)) * clear;
      u.uAir.value.set(glow * night, out.light); air.visible = u.uAir.value.x + u.uAir.value.y > 0.01;
      stars.visible = u.uNight.value > 0.01; moon.visible = u.uMoonK.value > 0.01 && sunY < 0.03;
    },
    size(scale) { u.uScale.value = scale; },
    dispose() { air.geometry.dispose(); air.material.dispose(); geometry.dispose(); stars.material.dispose(); moon.geometry.dispose(); moon.material.dispose(); group.removeFromParent(); },
  };
  return out;
}

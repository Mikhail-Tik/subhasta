/* field3d/room/atmosphere.ts — the air of a 1:1 scene: the sky with its sun, the slanting shafts of sunlight through the windows with
   the dust turning in them, the clouds, and the far mountains at their true bearing and height (Ararat from Erebuni).

   All of it is a function of the scene's date, hour and clock: the shafts are rebuilt when the hour changes (the sun of the date,
   index.ts sunLocal), the dust and the clouds drift by the clock, the sky is the hour's. Four draws at most: sky, shafts, dust, skyline. */

import * as THREE from 'three';
import type { FabricPart, Skyline } from '../../types/sandbox';
import { CLOUDS_GLSL } from '../shared/clouds';

const D2R = Math.PI / 180;
/** the scene's second, set with the dust (shafts.tick) and read by the clouds: one scene is open at a time */
export const clock = { value: 0 };
/** the clouds of a scene whose weather is not in its data: a fair day with a third of the sky clouded (ours) */
export const FAIR = 0.34;
/** a skyline on fire, set by skyfire.ts and read by the sky: x, y the way to its middle over the ground (x, z), z how wide it spreads
 *  (radians), w how strongly it lights the night now (0: none) */
export const burn = { value: new THREE.Vector4(0, -1, 1, 0) };

/* ———— the sky: a dome with the hour's gradient, its clouds and a glow about the sun ———— */

export function buildSky() {
  const uniforms = {
    uTop: { value: new THREE.Color(0x5d7fa6) }, uHorizon: { value: new THREE.Color(0xc9d2d8) }, uAnti: { value: new THREE.Color(0xc9d2d8) }, uGround: { value: new THREE.Color(0x6a655e) },
    uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunColor: { value: new THREE.Color(0xfff1dc) }, uTime: clock, uCover: { value: FAIR }, uBurn: burn,
    uFog: { value: new THREE.Color(0x9aa9b4) }, uFogOn: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w; }',
    fragmentShader: `uniform vec3 uTop, uHorizon, uAnti, uGround, uSun, uSunColor, uFog; uniform float uTime, uCover, uFogOn; uniform vec4 uBurn; varying vec3 vDir;
      ${CLOUDS_GLSL}
      void main(){
        vec3 d = normalize(vDir); float h = d.y;
        /* the horizon: gold or haze on the sun's side, the earth's cool shadow on the other */
        vec3 hor = mix(uAnti, uHorizon, smoothstep(-.6, .9, dot(normalize(d.xz + 1e-5), normalize(uSun.xz + 1e-5))));
        /* the sun gone under, its light sinks to a band on the horizon and the blue of the night comes down after it (L-59) */
        float gone = 1. - smoothstep(-.13, -.03, uSun.y);
        vec3 c = h > 0. ? mix(hor, uTop, pow(smoothstep(0., mix(.7, .4, gone), h), mix(.6, .42, gone))) : mix(hor, uGround, smoothstep(0., .08, -h));
        float s = max(0., dot(d, normalize(uSun)));
        float up = smoothstep(-.05, .05, uSun.y + .02), low = 1. - smoothstep(.04, .38, uSun.y);
        /* the clouds: their crowns take the sun, golden when it is low, on whichever side of the sky they stand, their bases the colour of the air under them */
        vec3 cl = clouds(d, normalize(uSun), uTime, uCover), warm = mix(uSunColor, vec3(1., .58, .32), low * .8);
        vec3 base = mix(mix(hor, uTop, .34), c * 1.1, gone) * .66, crown = mix(hor, uHorizon, .6 * up) * .98 + warm * up * mix(.27, .2, low);
        crown = mix(crown, c * 1.3, .75 * gone);
        c = mix(c, mix(base, crown, cl.y), cl.x);
        c += uSunColor * (pow(s, 900.) * 6. * (1. - .97 * cl.x) + (pow(s, 24.) * .35 + pow(s, 4.) * .08) * (1. - .6 * cl.x) + pow(s, 14.) * .5 * cl.z) * up;
        if (uBurn.w > 0.) {
          /* the glare of a burning city: red over the roofs, fading up and to the sides; the clouds over it are lit from below */
          float off = acos(clamp(dot(normalize(d.xz + 1e-5), uBurn.xy), -1., 1.)) / uBurn.z, lobe = exp(-.5 * off * off), up2 = max(h, 0.);
          c += vec3(1., .27, .055) * uBurn.w * (lobe * (.27 * exp(-up2 * 9.) + .075 * exp(-up2 * 2.6)) + cl.x * (.3 + .7 * lobe) * .15 * exp(-up2 * 2.2));
        }
        /* the low sky goes into the air's own haze, the colour the far ground is fogged to: where the ground ends the two meet with no
           line, and the haze thins upwards over a few degrees (a grey band with a hard top was the ground's edge against the sky) — below */
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        /* mixed where three mixes the scene's own fog (after the tone and the colour space), so at the line the two are one colour */
        /* the sun's own glow, the afterglow band once it is under, and a burning city's glare keep their low sky */
        float keep = smoothstep(.96, .999, s) + .6 * gone + min(1., uBurn.w * 3.);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uFog, uFogOn * (1. - smoothstep(-.01, .12, h)) * (1. - min(1., keep)));
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(850, 32, 16), material);
  mesh.name = 'Небо';
  mesh.frustumCulled = false;
  /* drawn after everything solid, at the farthest depth: only where the sky is seen (the glass, the smoke and the snow follow) */
  mesh.renderOrder = 100;
  return {
    mesh,
    set(top: THREE.Color, horizon: THREE.Color, ground: THREE.Color, sun: THREE.Vector3, anti: THREE.Color = horizon) {
      uniforms.uAnti.value.copy(anti);
      uniforms.uTop.value.copy(top); uniforms.uHorizon.value.copy(horizon); uniforms.uGround.value.copy(ground); uniforms.uSun.value.copy(sun);
    },
    /** the air's haze the far ground is fogged to, and how far the low sky goes into it (0: not at all) */
    haze(fog: THREE.Color, on: number) { uniforms.uFog.value.copy(fog).convertLinearToSRGB(); uniforms.uFogOn.value = on; },
    /** the share of the sky under cloud (weather.ts) */
    cover(k: number) { uniforms.uCover.value = k; },
    follow(camera: THREE.Camera) { mesh.position.copy(camera.position); },
    dispose() { mesh.geometry.dispose(); material.dispose(); },
  };
}

/* ———— the windows: which panes face the sun, and the shaft each throws into the room ———— */

export interface Pane { centre: THREE.Vector3; out: THREE.Vector3; along: THREE.Vector3; width: number; height: number }

/** The panes of the fabric (glass with glow), each with the direction it faces outwards, judged from the middle of the building. */
export function panesOf(parts: FabricPart[]): Pane[] {
  const glass = parts.filter((p) => p.material === 'glass' && (p.glow ?? 0) > 0);
  if (!glass.length) return [];
  const mid = new THREE.Vector3();
  for (const p of glass) mid.add(new THREE.Vector3(p.at[0], 0, p.at[2]));
  mid.divideScalar(glass.length);
  return glass.map((p) => {
    const [w, h, d] = p.size, turn = (p.turn ?? 0) * D2R;
    const thinX = w < d;
    const along = new THREE.Vector3(thinX ? 0 : 1, 0, thinX ? 1 : 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn);
    const centre = new THREE.Vector3(p.at[0], p.at[1] + h / 2, p.at[2]);
    const out = new THREE.Vector3(thinX ? 1 : 0, 0, thinX ? 0 : 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn);
    if (out.dot(new THREE.Vector3().subVectors(centre, mid).setY(0)) < 0) out.negate();
    return { centre, out, along, width: thinX ? d : w, height: h };
  });
}

/** The shafts: each sunlit pane extruded along the sun's rays into the room until they meet the floor. Pure (tested): returns the
 *  quads' corners, the distance along the shaft (0 at the pane) and the direction of the light. */
export function shaftsOf(panes: Pane[], sun: THREE.Vector3, maxLength = 11): { corners: THREE.Vector3[][]; light: THREE.Vector3 } {
  const light = sun.clone().normalize().negate();
  const corners: THREE.Vector3[][] = [];
  if (sun.y < 0.03) return { corners, light };
  for (const p of panes) {
    if (p.out.dot(sun) < 0.06) continue;
    const top = p.centre.y + p.height / 2, len = Math.min(maxLength, (top + 0.05) / Math.max(0.05, -light.y));
    const a = p.along.clone().multiplyScalar(p.width / 2), u = new THREE.Vector3(0, p.height / 2, 0);
    const rect = [p.centre.clone().sub(a).sub(u), p.centre.clone().add(a).sub(u), p.centre.clone().add(a).add(u), p.centre.clone().sub(a).add(u)];
    corners.push([...rect, ...rect.map((c) => c.clone().addScaledVector(light, len))]);
  }
  return { corners, light };
}

export function buildShafts() {
  const uniforms = { uT: { value: 0 }, uStrength: { value: 0 }, uColor: { value: new THREE.Color(0xffe2b0) } };
  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: `attribute float aAlong; varying float vAlong; varying vec3 vWorld; varying vec3 vN;
      void main(){ vAlong = aAlong; vec4 w = modelMatrix * vec4(position, 1.); vWorld = w.xyz; vN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT, uStrength; uniform vec3 uColor; varying float vAlong; varying vec3 vWorld; varying vec3 vN;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x), mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x), f.y),
                   mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x), mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x), f.y), f.z); }
      void main(){
        vec3 v = normalize(cameraPosition - vWorld);
        float side = 1. - abs(dot(vN, v));
        float fade = pow(1. - vAlong, 1.4) * smoothstep(0., .06, vAlong);
        float air = .65 + .35 * n3(vWorld * 1.7 + vec3(0., uT * .05, uT * .03));
        gl_FragColor = vec4(uColor * uStrength * fade * air * (.35 + .65 * side), 1.);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
  mesh.name = 'Лучи';
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  /* the dust: motes drifting along each shaft, lit only inside it */
  const dustUniforms = { uT: { value: 0 }, uStrength: { value: 0 } };
  const dustMaterial = new THREE.ShaderMaterial({
    uniforms: dustUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: `uniform float uT; attribute vec3 aStart; attribute vec3 aRay; attribute vec3 aAcross; attribute float aSeed; varying float vA;
      void main(){
        float k = fract(aSeed * 7.13 + uT * (.006 + .004 * fract(aSeed * 3.1)));
        vec3 p = aStart + aRay * k + aAcross * (.04 * sin(uT * .7 + aSeed * 40.));
        p.y += .05 * sin(uT * .5 + aSeed * 23.);
        vA = sin(3.1416 * k) * (.4 + .6 * fract(aSeed * 17.3)) * (.6 + .4 * sin(uT * 2. + aSeed * 50.));
        vec4 mv = viewMatrix * vec4(p, 1.);
        gl_PointSize = clamp(18. / -mv.z, 1., 3.5);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uStrength; varying float vA;
      void main(){ vec2 c = gl_PointCoord - .5; float r = dot(c, c); if (r > .25) discard;
        gl_FragColor = vec4(vec3(1., .93, .8) * vA * uStrength * (1. - 4. * r), 1.); }`,
  });
  const dust = new THREE.Points(new THREE.BufferGeometry(), dustMaterial);
  dust.name = 'Пылинки';
  dust.frustumCulled = false;
  return {
    mesh, dust,
    /** a new sun: the shafts and the dust are built again (a function of the hour) */
    set(panes: Pane[], sun: THREE.Vector3, strength: number) {
      const { corners, light } = shaftsOf(panes, sun);
      const pos: number[] = [], along: number[] = [];
      const sides = [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
      for (const c of corners) for (const [a, b, e, d] of sides) {
        for (const i of [a!, b!, e!, a!, e!, d!]) { pos.push(c[i]!.x, c[i]!.y, c[i]!.z); along.push(i >= 4 ? 1 : 0); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('aAlong', new THREE.Float32BufferAttribute(along, 1));
      g.computeVertexNormals();
      mesh.geometry.dispose();
      mesh.geometry = g;
      /* the motes: 90 a shaft, from a point of its pane along its ray */
      const start: number[] = [], ray: number[] = [], across: number[] = [], seed: number[] = [];
      corners.forEach((c, n) => {
        const len = c[4]!.distanceTo(c[0]!);
        for (let i = 0; i < 90; i++) {
          const s = Math.abs(Math.sin((n * 90 + i) * 12.9898) * 43758.5453) % 1, t = Math.abs(Math.sin((n * 90 + i) * 78.233) * 12543.1) % 1;
          const p = c[0]!.clone().lerp(c[1]!, s).lerp(c[3]!.clone().lerp(c[2]!, s), t);
          start.push(p.x, p.y, p.z);
          ray.push(light.x * len, light.y * len, light.z * len);
          across.push(c[1]!.x - c[0]!.x, 0, c[1]!.z - c[0]!.z);
          seed.push(s * 0.7 + t * 0.3);
        }
      });
      const d = new THREE.BufferGeometry();
      d.setAttribute('position', new THREE.Float32BufferAttribute(start, 3));
      d.setAttribute('aStart', new THREE.Float32BufferAttribute(start, 3));
      d.setAttribute('aRay', new THREE.Float32BufferAttribute(ray, 3));
      d.setAttribute('aAcross', new THREE.Float32BufferAttribute(across, 3));
      d.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));
      dust.geometry.dispose();
      dust.geometry = d;
      uniforms.uStrength.value = strength;
      dustUniforms.uStrength.value = strength * 3;
      mesh.visible = dust.visible = corners.length > 0 && strength > 0.001;
      return corners.length;
    },
    tick(t: number) { clock.value = t; uniforms.uT.value = t; dustUniforms.uT.value = t; },
    dispose() { mesh.geometry.dispose(); material.dispose(); dust.geometry.dispose(); dustMaterial.dispose(); },
  };
}

/* ———— the skyline: mountains at their bearing and angular height, on a ring beyond the fog ———— */

/** The angular height of a summit (degrees) seen from `distanceKm` away, `heightM` above the eye, with the earth's curvature and the
 *  usual refraction (k = 0.13). */
export function summitAngle(heightM: number, distanceKm: number): number {
  const d = distanceKm * 1000, drop = (d * d * (1 - 0.13)) / (2 * 6371000);
  return Math.atan2(heightM - drop, d) / D2R;
}

export function buildSkyline(peaks: Skyline[], radius = 800) {
  if (!peaks.length) return null;
  const pos: number[] = [], col: number[] = [];
  const haze = new THREE.Color(0x8e9db0), rock = new THREE.Color(0x6f7486), snow = new THREE.Color(0xf2f4f6);
  for (const p of peaks) {
    const top = summitAngle(p.heightM, p.distanceKm), steps = 64;
    const ridge = (k: number) => {
      /* a massif: a peak and its shoulders, the profile broken by a deterministic roughness */
      const x = (k / steps) * 2 - 1, a = Math.pow(Math.max(0, 1 - Math.abs(x)), 1.35);
      const rough = 0.04 * Math.sin(k * 1.7 + p.bearing) + 0.03 * Math.sin(k * 4.3);
      return Math.max(0, top * (a + rough * a));
    };
    /* B-36: a column from the foot to the ridge was two long thin triangles, and the snow's white at the ridge's vertex ran down the
       whole of them — a slope in white streaks. Now a snowy massif is cut at its snowline (at 0.62 of the summit's height, broken
       by a deterministic wobble): below it the rock in its haze, one colour; above it the snow, white from a little over the line */
    const base = rock.clone().lerp(haze, 0.55), white = base.clone().lerp(snow, 0.85);
    const line = (k: number) => top * (0.62 + 0.05 * Math.sin(k * 2.3 + p.bearing * 0.7) + 0.035 * Math.sin(k * 5.9 + 1.3));
    for (let k = 0; k < steps; k++) {
      const b0 = (p.bearing + (k / steps * 2 - 1) * p.spread) * D2R, b1 = (p.bearing + ((k + 1) / steps * 2 - 1) * p.spread) * D2R;
      const r0 = ridge(k), r1 = ridge(k + 1);
      const P = (b: number, e: number) => [Math.sin(b) * radius, Math.tan(e * D2R) * radius - 2, -Math.cos(b) * radius];
      const band = (lo0: number, lo1: number, hi0: number, hi1: number, cLo: THREE.Color, cHi: THREE.Color) => {
        const v = [[P(b0, lo0), cLo], [P(b1, lo1), cLo], [P(b1, hi1), cHi], [P(b0, lo0), cLo], [P(b1, hi1), cHi], [P(b0, hi0), cHi]] as const;
        for (const [q, c] of v) { pos.push(q[0]!, q[1]!, q[2]!); col.push(c.r, c.g, c.b); }
      };
      const s0 = Math.min(r0, line(k)), s1 = Math.min(r1, line(k + 1));
      if (!p.snow || (r0 <= s0 + 1e-4 && r1 <= s1 + 1e-4)) { band(-0.6, -0.6, r0, r1, base, base); continue; }
      band(-0.6, -0.6, s0, s1, base, base);
      /* the snow: its own band over the line, white a little above it (the line's edge soft over a tenth of a degree) */
      const w0 = Math.min(r0, s0 + 0.1), w1 = Math.min(r1, s1 + 0.1);
      band(s0, s1, w0, w1, base, white);
      if (r0 > w0 + 1e-4 || r1 > w1 + 1e-4) band(w0, w1, r0, r1, white, white);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(g, material);
  mesh.name = 'Горизонт';
  mesh.renderOrder = -5;
  return {
    mesh,
    /** the light of the hour on the far mountains: dimmer at dusk */
    light(k: number) { material.color.setScalar(0.35 + 0.75 * k); },
    dispose() { g.dispose(); material.dispose(); },
  };
}

import * as T from 'three';
import { AIR, LIGHT, NOISE } from './light';
import { DISH, SLIDE, type Set3 } from './plates';
import { N, Pool } from './pool';

/* The skin of the water over the painted dish. The painting under it is what the light brings from below, the second painting is the
   room as the water sees it; a ripple leans both, the first by the law of refraction and the second by that of the mirror. */
export function water(set: Set3, shared: Record<string, T.IUniform>, spill = '') {
  const pool = new Pool(DISH.r - DISH.wall);
  const data = new Uint16Array(N * N * 4), map = new T.DataTexture(data, N, N, T.RGBAFormat, T.HalfFloatType);
  map.minFilter = map.magFilter = T.LinearFilter; map.needsUpdate = true;
  const half = T.DataUtils.toHalfFloat, one = half(1);
  const material = new T.ShaderMaterial({
    uniforms: { ...set.uniforms('dish'), mirror: { value: set.mirror.map }, mirrorView: { value: set.mirror.view }, heights: { value: map }, span: { value: pool.cell * N } },
    transparent: true, blending: T.NoBlending, depthTest: true, depthWrite: false, stencilWrite: true, stencilRef: 2, stencilZPass: T.ReplaceStencilOp,
    vertexShader: 'varying vec3 P; void main() { vec4 w = modelMatrix * vec4(position, 1.); P = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */ `${LIGHT}
varying vec3 P;
${SLIDE}
${AIR}
${NOISE}
${spill}
uniform sampler2D mirror, heights; uniform mat4 mirrorView; uniform float span, time;
/* smooth between the points of the grid: a wave has no corners */
vec2 cubic(vec2 x) {
  x = (x / span + .5) * ${N}. - .5; vec2 i = floor(x), f = x - i;
  vec2 w0 = (1. - f) * (1. - f) * (1. - f) / 6., w1 = (4. - 6. * f * f + 3. * f * f * f) / 6., w2 = (1. + 3. * f + 3. * f * f - 3. * f * f * f) / 6., w3 = f * f * f / 6.;
  vec2 a = w0 + w1, b = w2 + w3, p = (i - .5 + w1 / a + 0.) / ${N}., q = (i + 1.5 + w3 / b) / ${N}.;
  return (texture2D(heights, vec2(p.x, p.y)).rg * a.x * a.y + texture2D(heights, vec2(q.x, p.y)).rg * b.x * a.y + texture2D(heights, vec2(p.x, q.y)).rg * a.x * b.y + texture2D(heights, vec2(q.x, q.y)).rg * b.x * b.y);
}
void main() {
  const float e = .0011;
  vec2 x = P.xy, l = cubic(x - vec2(e, 0.)), r = cubic(x + vec2(e, 0.)), d = cubic(x - vec2(0., e)), u = cubic(x + vec2(0., e)), c = cubic(x);
  vec2 g = vec2(r.x - l.x, u.x - d.x) / (2. * e);
  /* where the ball has run the water still shivers */
  float stir = c.y; vec3 s = vec3(x * 520., time * 1.7);
  g += stir * .11 * vec2(noise(s) - .5, noise(s + 31.) - .5) + stir * .05 * vec2(noise(s * 2.3) - .5, noise(s * 2.3 + 17.) - .5);
  ${spill ? 'g += surfaceSlope(x);' : ''}
  vec3 n = unit(vec3(-g, 1.)), i = unit(P - cameraPosition);
  vec3 r0 = refract(i, vec3(0., 0., 1.), .75), r1 = refract(i, n, .75);
  float deep = ${(DISH.water - .0052).toFixed(4)};
  vec2 floor0 = r0.xy / max(-r0.z, .2) * deep, floor1 = r1.xy / max(-r1.z, .2) * deep;
  vec3 Q = P + vec3((floor1 - floor0) * .8, 0.);
  Q.xy *= min(1., ${(DISH.r - DISH.wall - .0004).toFixed(4)} / max(length(Q.xy), 1e-4));
  ${spill ? `/* The still plate contains a second waterline. With the live meniscus,
     bend the bottom inward where the far wall would be seen through it. */
  float rad = length(Q.xy), upturn = max(0., rad - .059);
  Q.xy *= mix(1., min(1., (.059 + upturn / (1. + 29. * upturn)) / max(rad, .001)), smoothstep(-.2, .5, dot(i.xy, unit(P).xy)));` : ''}
  vec3 under = both(Q, forward).rgb;
  /* a swell gathers the lamp on the floor, a hollow spreads it */
  vec2 b = x + floor1, t = b + unit(vec3(FLAME.xy - b, 0.)).xy * deep * .95;
  float w = .0026, lap = (cubic(t + vec2(w, 0.)).x + cubic(t - vec2(w, 0.)).x + cubic(t + vec2(0., w)).x + cubic(t - vec2(0., w)).x - 4. * cubic(t).x) / (w * w);
  float on = smoothstep(.092, .07, length(b)) * smoothstep(.092, .08, length(t));
  float bright = clamp(-lap * .035, -.55, 2.6) * on;
  under *= 1. + .8 * bright; under += vec3(.20, .095, .035) * max(bright, 0.) * .55 * flick;
  under = mix(under, under * .82 + vec3(.030, .026, .022), stir * .55);
  vec3 m = reflect(i, n); m.z = abs(m.z) + .002; m = unit(m);
  float far = m.y > .02 ? clamp((.245 - P.y) / m.y, .1, .7) : .5;
  vec4 q = mirrorView * vec4(P + m * far, 1.); vec2 k = q.xy / max(q.w, 1e-4) * .5 + .5;
  vec2 edge = smoothstep(vec2(0.), vec2(.04), k) * smoothstep(vec2(0.), vec2(.04), 1. - k);
  vec3 room = mix(airAt(m, 1.), undo(texture2D(mirror, clamp(k, .002, .998)).rgb), edge.x * edge.y);
  float f = .02 + .98 * pow(1. - max(dot(-i, n), 0.), 5.);
  vec3 col = under * (1. - f) + room * f * mix(1., flick, .6);
  ${spill ? 'col = litWater(col, P, m, bright);' : ''}
  gl_FragColor = vec4(col, 1.);
}` });
  const disc = new T.Mesh(new T.CircleGeometry(DISH.r - DISH.wall, 160), material);
  disc.position.z = DISH.water; disc.renderOrder = 7; disc.frustumCulled = false; set.group.add(disc); set.paint.push(material);
  void shared;
  return {
    pool,
    upload(): void {
      for (let c = 0; c < N * N; c++) { data[4 * c] = half(pool.h[c]!); data[4 * c + 1] = half(pool.stir[c]!); data[4 * c + 3] = one; }
      map.needsUpdate = true;
    },
  };
}

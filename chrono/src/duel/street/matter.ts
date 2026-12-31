import * as T from 'three';
import { SHADED, type Shade } from './light';
import type { Files } from './load';

/** how the horse lives: 1 goes with its head, -1 with its tail, in place of a skeleton; its pivot is where the neck leaves the breast */
export const MOVED = /* glsl */ `
  uniform vec3 gait;                                                      /* x: 0 a thing of the place, 1 one who walks, 2 a bird, 3 the horse that trots before the sleigh; y: his step in radians; z: how wide. Legs apart are not so high as legs together: he comes down with each step, or he would hang over the snow */
  void bent(inout vec3 p, float y, float z, float a, float k) { a *= k; float c = cos(a), s = sin(a), u = p.y - y, v = p.z - z; p.y = y + u * c - v * s; p.z = z + v * c + u * s; }
  vec3 trot(vec3 p, float w) {                                            /* the legs go by twos crosswise; the knee folds as the leg comes forward */
    bool fore = p.z < 5.45, left = p.x < (fore ? 1.535 : 1.585); float f = gait.y + (fore == left ? 0. : 3.14159), z = fore ? (left ? 4.90 : 4.81) : (left ? 5.97 : 6.15);
    float leg = abs(w) > .004 ? 0. : smoothstep(1.02, .74, p.y) * (1. - smoothstep(.17, .32, abs(p.z - z)) * smoothstep(.55, .72, p.y)), up = max(0., cos(f)) * gait.z;
    float knee = fore ? .47 : .60; bent(p, knee, fore ? z : z + .10, fore ? -1.25 * up : -.75 * up, leg * smoothstep(knee + .08, knee - .08, p.y));
    bent(p, .98, z, gait.z * .40 * sin(f) + (fore ? .10 : .22) * up, leg); p.y += .020 * gait.z * cos(2. * gait.y + .6); return p;
  }
  vec3 moved(vec3 p, float w) {
    if (gait.x > 2.5) p = trot(p, w);
    else if (gait.x > .5) {
      if (gait.x < 1.5) { float f = gait.y + (w > 0. ? 0. : 3.14159), a = gait.z * sin(f) * abs(w); vec2 q = p.zy - vec2(0., .88); q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q; if (abs(w) > .004) { p.z = q.x; p.y = q.y + .88 + .22 * gait.z * max(0., cos(f)) * abs(w); } p.y -= .86 * (1. - cos(gait.z * sin(gait.y))); p.x += .012 * sin(gait.y) * step(.02, gait.z); return p; }
      float a = gait.z * sin(gait.y) * abs(w); p.y += sin(a) * abs(p.x); p.x *= mix(1., cos(a), abs(w)); return p;
    }
    if (abs(w) < .004) return p;
    if (w > 0.) {
      const vec3 at = vec3(1.53, 1.30, 4.72);
      float nod = .045 * sin(time * .71) + .030 * sin(time * 1.63 + 1.) + .16 * pow(max(0., sin(time * .23 + .6)), 12.) * sin(time * 7.);
      float turn = .10 * sin(time * .37 + 2.) + .05 * sin(time * .93);
      vec3 q = p - at; float a = nod * w, b = turn * w;
      q.yz = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.yz; q.xz = mat2(cos(b), -sin(b), sin(b), cos(b)) * q.xz;
      return at + q;
    }
    float k = -w; p.x += k * k * (.10 * sin(time * 1.1 + p.y) + .22 * pow(max(0., sin(time * .41)), 6.) * sin(time * 5.)); p.z -= k * k * .10 * (1. + .4 * sin(time * 2.3)); return p;
  }`;

/** the grain of all things: one small picture of noise, four of them in its four numbers */
function grain(): T.DataTexture {
  const n = 256, d = new Uint8Array(n * n * 4); let k = 1837;
  const rnd = (): number => { k = Math.imul(k ^ (k >>> 15), 2246822519) + 0x9e3779b9 | 0; return ((k ^ (k >>> 13)) >>> 0) / 4294967296; };
  for (let c = 0; c < 4; c++) {
    const v = new Float32Array(n * n); let amp = 1, sum = 0;
    for (let cells = 8 << c % 2; cells <= n; cells *= 2) {
      const L = new Float32Array(cells * cells).map(() => rnd()); sum += amp;
      for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) {
        const u = x / n * cells, w = y / n * cells, a = Math.floor(u), b = Math.floor(w), s = u - a, t = w - b, p = s * s * (3 - 2 * s), q = t * t * (3 - 2 * t), g = (X: number, Y: number): number => L[(Y % cells) * cells + X % cells]!;
        v[i]! += amp * ((g(a, b) * (1 - p) + g(a + 1, b) * p) * (1 - q) + (g(a, b + 1) * (1 - p) + g(a + 1, b + 1) * p) * q);
      }
      amp *= c < 2 ? .55 : .8;
    }
    for (let i = 0; i < n * n; i++) d[i * 4 + c] = Math.round(v[i]! / sum * 255);
  }
  const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

export const SKYLIT = /* glsl */ `
  uniform sampler2D sky; uniform float skyTop; uniform vec3 sun;
  /* the noon over the river: the same picture lit the snow in Blender (tools/duel/street/heaven.py) */
  vec3 heaven(vec3 d, float lod) {
    float up = asin(clamp(d.y, -1., 1.)) / 3.14159265, u = .5 - atan(-d.z, d.x) / 6.2831853;
    float v = clamp((up + .0234375) / .5234375, .003, .997);
    vec3 c = pow(textureLod(sky, vec2(u, v), lod).rgb, vec3(2.4)) * skyTop;
    return mix(vec3(.42, .47, .58), c, smoothstep(-.035, .0, d.y));
  }
  vec3 aired(vec3 c, vec3 to, float far) {
    vec3 d = normalize(to); float k = 1. - exp(-far / 1500.);
    return mix(c, heaven(normalize(vec3(d.x, .035, d.z)), 4.), k);
  }`;
export const SUNLIGHT = new T.Vector3(1, .80, .58).multiplyScalar(4.6 / Math.PI);

export function matter(f: Files, shade: Shade, time: T.IUniform<number>) {
  const noise = grain();
  const uniforms: Record<string, T.IUniform> = { ...shade.uniforms, time, gait: { value: new T.Vector3() }, sky: { value: f.sky }, skyTop: { value: f.place.sky.range }, sun: { value: new T.Vector3(...(f.place.sun as [number, number, number])) }, top: { value: f.place.light }, noise: { value: noise }, beam: { value: SUNLIGHT } };
  const vertexShader = /* glsl */ `
    attribute float kind; attribute vec4 facing, tint, lit; uniform float time;
    varying vec3 P, N, C, L, R; flat varying int K;
    ${MOVED}
    void main() { R = position; P = (modelMatrix * vec4(moved(position, facing.w), 1.)).xyz; N = mat3(modelMatrix) * facing.xyz; C = pow(tint.rgb, vec3(2.4)); L = pow(lit.rgb, vec3(2.4)); K = int(kind + .5); gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }`;
  const HEAD = /* glsl */ `
    varying vec3 P, N, C, L, R; flat varying int K; uniform float top, time; uniform vec3 beam; uniform sampler2D noise;
    ${SKYLIT} ${SHADED}
    vec4 tri(vec3 p, vec3 w) { return texture2D(noise, p.zy) * w.x + texture2D(noise, p.xz) * w.y + texture2D(noise, p.xy) * w.z; }
    float ggx(float nh, float a) { float q = nh * nh * (a * a - 1.) + 1.; return a * a / (3.14159265 * q * q); }`;
  const solid = new T.ShaderMaterial({ side: T.DoubleSide, uniforms, vertexShader, fragmentShader: /* glsl */ `
    ${HEAD}
    void main() {
      vec3 n = normalize(N), to = P - cameraPosition; float far = length(to); vec3 v = -to / far; if (!gl_FrontFacing) n = dot(n, v) < 0. ? -n : n;
      vec3 w = pow(abs(n), vec3(4.)); w /= w.x + w.y + w.z;
      /*            rough  F0   grain a metre, depth, bump      snow, iron, gilt, granite, wood, plaster, cloth, hide, hair, leather, paint, straw, pane, glass, ice, skin */
      float rough = .7, f0 = .04, scale = 1., deep = .2, bump = 0.; vec3 metal = vec3(0.);
      if (K == 0) { rough = .62; f0 = .02; scale = .9; deep = .05; bump = .42; }
      else if (K == 1) { rough = .42; f0 = .05; scale = .55; deep = .30; bump = .10; }
      else if (K == 2) { rough = .34; metal = vec3(.92, .55, .13); scale = .7; deep = .34; bump = .10; }
      else if (K == 3) { rough = .8; scale = 1.1; deep = .50; bump = .16; }
      else if (K == 4) { rough = .65; scale = .5; deep = .42; bump = .20; }
      else if (K == 5) { rough = .92; f0 = .02; scale = .09; deep = .20; bump = .03; }
      else if (K == 6) { rough = .95; f0 = .02; scale = 3.1; deep = .30; bump = .30; }
      else if (K == 7) { rough = .66; f0 = .02; scale = 1.3; deep = .26; bump = .10; }
      else if (K == 9) { rough = .45; scale = 1.7; deep = .30; bump = .12; }
      else if (K == 10) { rough = .30; scale = .4; deep = .16; bump = .02; }
      else if (K == 12) { rough = .06; f0 = .07; deep = 0.; }
      else if (K == 15) { rough = .5; scale = 2.; deep = .10; }
      vec4 g = tri(R * scale, w), h = tri(R * scale * 5.3 + .37, w);
      float near = exp(-far * far / 900.), fine = exp(-far * far / 60.);
      float a = (g.r - .5) * 1.5 + (h.g - .5) * .9 * near;
      vec3 c = C * (1. + deep * a * 1.6);
      if (K == 7) {                                                                                  /* a winter coat: short hairs that lie back and down, dull, ruffled in places */
        vec2 lay = vec2(R.z + R.y * .55, R.y * 1.0 - R.z * .35 + R.x * .6); float hair1 = texture2D(noise, lay * vec2(1.6, 26.) + h.r * .12).a, hair2 = texture2D(noise, lay * vec2(.7, 9.) + .3).b;
        c = mix(vec3(dot(c, vec3(.4, .45, .15))), c, .74) * (.60 + .50 * hair1 * mix(.5, 1., near) + .34 * hair2); n = normalize(n + (hair1 - .5) * vec3(.0, .34, .12) * near + (h.b - .5) * .22 * near);
      }
      if (K == 5) {                                                                                  /* what weather does to stucco: damp at the foot, runs under ledges, patches of a later wash */
        float along = R.x + R.z, foot = exp(-max(R.y, 0.) * .9), run = texture2D(noise, vec2(along * .23, R.y * .012)).g, patch1 = texture2D(noise, vec2(along * .021, R.y * .034)).r;
        c *= 1. - .30 * foot * (.4 + 1.1 * h.r) - .17 * smoothstep(.50, .78, run) - .16 * smoothstep(.54, .62, patch1); c = mix(c, vec3(dot(c, vec3(.33))) * vec3(.96, .98, 1.02), .22 * foot);
      }
      if (bump > 0.) {
        vec3 t1 = normalize(abs(n.y) < .9 ? cross(n, vec3(0., 1., 0.)) : cross(n, vec3(1., 0., 0.))), t2 = cross(n, t1); float e = .010 / scale;
        vec3 q = R * scale * 5.3 + .37; float h0 = h.b, h1 = tri(q + t1 * e * scale * 5.3, w).b, h2 = tri(q + t2 * e * scale * 5.3, w).b;
        n = normalize(n - (t1 * (h1 - h0) + t2 * (h2 - h0)) * bump * 2.4 * near);
        if (K == 0) { vec3 q2 = R * 21.; float s0 = tri(q2, w).a, s1 = tri(q2 + t1 * .02, w).a, s2 = tri(q2 + t2 * .02, w).a; n = normalize(n - (t1 * (s1 - s0) + t2 * (s2 - s0)) * .55 * fine); }
      }
      float nl = dot(n, sun), s = sunlit(P, normalize(N)) * smoothstep(-.02, .06, dot(normalize(N) * (gl_FrontFacing ? 1. : sign(dot(N, v))), sun) + (K == 0 || K == 8 || K == 6 ? .02 : 0.));
      vec3 sky1 = L * top; if (K == 10) sky1 = max(sky1, vec3(.19, .25, .34) * (.6 + .4 * n.y)); vec3 back = sky1 * (.86 + .28 * (h.r - .2) * near);
      vec3 lightIn = back + beam * max(nl, 0.) * s;
      if (K == 8) lightIn = back + beam * (max(nl, 0.) * .7 + .18) * s;                               /* hair lets the sun through */
      vec3 col = c * lightIn * (1. - metal * .45);
      vec3 hv = normalize(v + sun), r = reflect(-v, n); float nv = max(dot(n, v), .02), fres = pow(1. - nv, 5.);
      vec3 F = max(vec3(f0), metal * (1. + deep * a)); F += (max(vec3(1. - rough), F) - F) * fres * (K == 5 || K == 6 || K == 0 ? .25 : 1.);
      float open = clamp(dot(sky1, vec3(.33)) / .30, 0., 1.);                                       /* what sees no sky mirrors none */ if (K == 1) { open = max(open, .30); col += vec3(.0065, .0085, .0115) * (.6 + .8 * h.r); }
      vec3 env = heaven(normalize(vec3(r.x, max(r.y, -.02), r.z)), 1. + rough * 7.); if (K == 1 || K == 2) env = mix(env, vec3(dot(env, vec3(.3, .55, .15))) * vec3(1.05, 1., .92), .55) * (K == 1 ? .55 : 1.); if (K == 10 || K == 9) env *= .4; if (K == 7) env *= .5; if (K == 8) env *= .3;
      col += F * env * open * (r.y < 0. ? .8 : 1.);
      col += F * ggx(max(dot(n, hv), 0.), max(rough * rough, .02)) * beam * max(nl, 0.) * s * .8;
      if (K == 0 && far < 16.) {                                                                     /* a few crystals face the sun as he moves */
        vec2 u = R.xz * 150.; vec2 i = floor(u); vec2 q = fract(u) - .5; float id = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5), id2 = fract(id * 91.7), id3 = fract(id * 517.3);
        vec3 m = normalize(vec3(id2 - .5, .55 + .5 * id3, id - .5) * vec3(2., 1., 2.)); float on = smoothstep(.985, .998, dot(m, hv)) * smoothstep(.45, .1, length(q));
        col += on * beam * s * 2.6 * step(.6, id3) * smoothstep(16., 5., far);
      }
      gl_FragColor = vec4(aired(col, to, far), 1.);
    }` });
  const glass = new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, uniforms, vertexShader, fragmentShader: /* glsl */ `
    ${HEAD}
    void main() { vec3 n = normalize(N), v = normalize(cameraPosition - P); if (dot(n, v) < 0.) n = -n; vec3 r = reflect(-v, n); float f = .06 + .94 * pow(1. - max(dot(n, v), 0.), 5.);
      float s = ggx(max(dot(n, normalize(v + sun)), 0.), .02) * .05; gl_FragColor = vec4(heaven(vec3(r.x, abs(r.y), r.z), 1.) + beam * s, clamp(f + .10 + s, 0., 1.)); }` });
  const going = (gait: T.Vector3): T.ShaderMaterial => { const m = solid.clone(); m.uniforms = { ...uniforms, gait: { value: gait } }; return m; };
  return { solid, glass, uniforms, noise, going };
}

export function dome(uniforms: Record<string, T.IUniform>): T.Mesh {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { sky: uniforms.sky!, skyTop: uniforms.skyTop!, sun: uniforms.sun!, beam: uniforms.beam! },
    vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 beam; ${SKYLIT} void main() { vec3 v = normalize(d); float c = dot(v, sun); vec3 s = heaven(v, 0.); s += beam * (smoothstep(.99994, .99998, c) * 60. + .35 * exp((c - 1.) * 900.) + .10 * exp((c - 1.) * 60.)); s *= 1. + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) * .012; gl_FragColor = vec4(s, 1.); }` });
  const o = new T.Mesh(new T.IcosahedronGeometry(1, 5), m); o.frustumCulled = false; o.renderOrder = -50; o.name = 'sky'; return o;
}

import * as T from 'three';
import { AIR, CHANCE, NOISE, PROBE, SHADE, type finishes } from './finish';

/* A wax candle in a brass stick, alight on the hearth. Candles were asked for and bought for this laboratory (Works, vol. 9, note on p. 660);
   no lamp is named in what we could read, so there is none. That one stood just here is ours. Its light is a light in the room (finish.ts
   `candleAt`): it falls on the stone, the glass and the hands, and each thing throws its shade away from it. */
type Finishes = ReturnType<typeof finishes>;
const STICK: [number, number][] = [[0, 0], [.050, 0], [.0535, .0018], [.054, .0060], [.0515, .0088], [.0440, .0102], [.0410, .0072], [.0300, .0080], [.0180, .0128], [.0125, .0190], [.0098, .0270], [.0094, .0400], [.0106, .0480], [.0140, .0540], [.0148, .0585], [.0125, .0640], [.0102, .0720], [.0104, .0840], [.0128, .0920], [.0180, .0956], [.0196, .0968], [.0196, .0990], [.0128, .1000], [.0118, .0985], [.0116, .0930]];
const WAX: [number, number][] = [[.0114, .0930], [.0114, .1050], [.0110, .1250], [.0106, .1440], [.0104, .1540], [.0100, .1572], [.0088, .1580], [.0070, .1562], [.0040, .1548], [0, .1545]];
export const FLAME = .1690;

/** a line of radius and height turned about its axis, metres */
export const turned = (line: readonly (readonly [number, number])[], round = 56): T.BufferGeometry => new T.LatheGeometry(new T.SplineCurve(line.map(([r, y]) => new T.Vector2(r, y))).getPoints(line.length * 4).map((p) => p.set(Math.max(0, p.x), p.y)), round);
/** metal worn by hands, lit by this room: bright colour, dull colour, how rough */
export function metal(f: Finishes, bright = new T.Vector3(.80, .52, .20), dull = new T.Vector3(.34, .19, .07), rough = .22): T.ShaderMaterial {
  return new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...f.mirror, mine: { value: new T.Vector2(-1, -1) }, chance: CHANCE, bright: { value: bright }, dull: { value: dull }, coat: { value: new T.Vector4(0, 0, 0, 0) }, rough: { value: rough } },
    vertexShader: 'varying vec3 vP, vN, vL; void main() { vL = position; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */ `varying vec3 vP, vN, vL; uniform vec3 bright, dull; uniform vec4 coat; uniform float rough;
      ${PROBE}
      ${NOISE}
      ${SHADE}
      ${AIR}
      void main() { vec3 v = normalize(cameraPosition - vP), n = normalize(vN); if (dot(n, v) < 0.) n = -n;
        vec3 s = shade(vP + n * .004, n); vec4 q = airAt(vP + n * .01, n); vec3 fire = vec3(1.9, .86, .30) * q.a * flicker * s.z; fire = mix(vec3(dot(fire, vec3(.45, .45, .1))), fire, .74);
        vec3 light = (q.rgb * s.y + fire) * s.x + candleAt(vP, n) * .6;
        float worn = n3(vL * 70.) * .6 + n3(vL * 260.) * .4, r = rough + .30 * worn, on = coat.a * smoothstep(1. - coat.a - .15, 1.1 - coat.a, n3(vL * 420.) * .6 + n3(vL * 1100.) * .4); vec3 c0 = mix(mix(bright, dull, smoothstep(.38, .72, worn)), coat.rgb, on); r = mix(r, .85, on);
        n = normalize(n + (.05 + .22 * on) * (vec3(n3(vL * 190.), n3(vL * 190. + 7.), n3(vL * 190. + 13.)) - .5)); float nv = clamp(dot(n, v), 0., 1.);
        vec3 F = c0 + (1. - c0) * pow(1. - nv, 5.) * .5, c = around(vP, reflect(-v, n), 1. + r * 5.) * F * (.35 + .65 * s.x) * (1. - .6 * on) + c0 * light * (.30 + .5 * on);
        vec3 k = candle.xyz - vP, rd = reflect(-v, n); float t = max(0., dot(k, rd)), off = length(k - rd * t); if (candle.w > 0.) c += c0 * vec3(1., .62, .27) * exp(-off * off / (.0004 + r * .0011)) * 1.5;
        gl_FragColor = vec4(c, 1.); }` });
}

export function candle(f: Finishes, at: T.Vector3, power = .15) {
  const group = new T.Group(); group.position.copy(at);
  const u = { ...f.mirror, mine: { value: new T.Vector2(-1, -1) }, chance: CHANCE, time: f.time, gust: { value: new T.Vector2() } }, light = f.candle.value;
  const body = (wax: boolean): T.ShaderMaterial => new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, defines: wax ? { WAX: '' } : {},
    vertexShader: /* glsl */ `varying vec3 vP, vN, vL; ${NOISE}
      void main() { vec3 p = position; vN = normal;
        #ifdef WAX
        /* it has run down one side and stiffened */
        float a = atan(p.z, p.x), run = smoothstep(.55, .95, cos(a - .9)) * smoothstep(.098, .118, p.y) + .7 * smoothstep(.80, .97, cos(a - 3.4)) * smoothstep(.122, .135, p.y);
        p += normal * step(.0085, length(p.xz)) * (.0021 * run + .0009 * (n3(vec3(a * 1.4, p.y * 70., 1.)) - .5)); p.y += .0022 * sin(a * 2. + 1.) * smoothstep(.150, .158, p.y);
        #endif
        vL = p; vec4 w = modelMatrix * vec4(p, 1.); vP = w.xyz; vN = mat3(modelMatrix) * vN; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `varying vec3 vP, vN, vL;
      ${PROBE}
      ${NOISE}
      ${SHADE}
      ${AIR}
      void main() { vec3 v = normalize(cameraPosition - vP), n = normalize(vN); if (dot(n, v) < 0.) n = -n;
        vec3 s = shade(vP + n * .004, n); vec4 q = airAt(vP + n * .01, n); float nv = clamp(dot(n, v), 0., 1.);
        vec3 fire = vec3(1.9, .86, .30) * q.a * flicker * s.z; fire = mix(vec3(dot(fire, vec3(.45, .45, .1))), fire, .74);
        vec3 light = (q.rgb * s.y + fire) * s.x + candleAt(vP, n) * .6;
        #ifdef WAX
        /* wax lets light in: under the flame it glows, and less and less downwards */
        float deep = max(0., .158 - vL.y); vec3 c = vec3(.80, .68, .46) * (.92 + .12 * n3(vL * 300.)) * light;
        c += vec3(1., .50, .15) * (1.5 * exp(-deep * 150.) + .34 * exp(-deep * 42.)) * (.55 + .45 * nv);
        c += around(vP, reflect(-v, n), 3.4) * (.03 + .5 * pow(1. - nv, 5.));
        /* the wick */
        #else
        float worn = n3(vL * 70.) * .6 + n3(vL * 260.) * .4, r = .22 + .30 * worn; vec3 brass = mix(vec3(.80, .52, .20), vec3(.34, .19, .07), smoothstep(.38, .72, worn));
        n = normalize(n + .05 * (vec3(n3(vL * 190.), n3(vL * 190. + 7.), n3(vL * 190. + 13.)) - .5));
        vec3 F = brass + (1. - brass) * pow(1. - nv, 5.) * .5, c = around(vP, reflect(-v, n), 1. + r * 5.) * F * (.35 + .65 * s.x) + brass * light * .30;
        vec3 k = candle.xyz - vP, rd = reflect(-v, n); float t = max(0., dot(k, rd)), off = length(k - rd * t); c += brass * vec3(1., .62, .27) * exp(-off * off / (.0004 + r * .0011)) * 1.5;
        #endif
        gl_FragColor = vec4(c, 1.); }` });
  const stick = new T.Mesh(turned(STICK), body(false)), wax = new T.Mesh(turned(WAX), body(true));
  const wick = new T.Mesh(new T.CylinderGeometry(.00055, .0008, .0085, 7).translate(0, .1580, 0), new T.MeshBasicMaterial({ color: 0x0a0605 }));
  /* the flame faces the eye and stands upright; it is brighter than anything round it, and thin: the wick shows through its foot */
  const flame = new T.Mesh(new T.PlaneGeometry(.05, .07).translate(0, .0195, 0), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor,
    vertexShader: /* glsl */ `varying vec2 q; uniform vec2 gust;
      void main() { vec3 o = (modelMatrix * vec4(0., .1585, 0., 1.)).xyz, e = normalize(vec3(cameraPosition.x - o.x, 0., cameraPosition.z - o.z)), r = vec3(e.z, 0., -e.x); q = position.xy;
        float up = max(0., position.y) / .034; vec3 p = o + r * position.x + vec3(0., position.y, 0.) + vec3(gust.x, 0., gust.y) * up * up * .010; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: /* glsl */ `varying vec2 q; uniform float time; uniform vec4 candle; ${NOISE}
      void main() { float h = .031 * (1. + .10 * (n3(vec3(time * 1.7, 3., 1.)) - .5)), y = q.y / h, x = q.x / .0050;
        float w = y < 0. || y > 1. ? 0. : pow(y, .42) * pow(1. - y, .80) * 1.72, k = abs(x) / max(w, .02);
        float in1 = smoothstep(1.02, .55, k) * step(0., y) * step(y, 1.), core = smoothstep(.95, .1, k);
        /* blue and thin at the foot, dark about the wick, then the bright cone of glowing soot */
        float lit = smoothstep(.10, .42, y) * (1. - .55 * smoothstep(.34, .10, y) * core);
        vec3 c = in1 * (mix(vec3(3.2, 1.35, .34), vec3(5.2, 3.5, 1.65), core * smoothstep(.95, .35, y)) * lit + vec3(.05, .12, .42) * smoothstep(.34, .02, y));
        /* the glow of the eye itself round a bright thing */
        float d = length(vec2(q.x, q.y - .014)); c += vec3(1., .52, .20) * .16 * exp(-d * d / .00013) * smoothstep(.025, .018, abs(q.x));
        gl_FragColor = vec4(c, 0.); }` }));
  /* where the foot stands the stone is dark: no light comes under it */
  const under = new T.Mesh(new T.PlaneGeometry(.17, .17).rotateX(-Math.PI / 2).translate(0, .0007, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: {},
    vertexShader: 'varying vec2 q; void main() { q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 q; void main() { gl_FragColor = vec4(0., 0., 0., .78 * smoothstep(.078, .046, length(q))); }' }));
  under.renderOrder = 1; group.add(under);
  flame.renderOrder = 6; flame.frustumCulled = false; group.add(stick, wax, wick, flame);
  let swing = 0, way = 0, side = 0, ways = 0;
  return { group,
    /** a flame is never still and never even: long calm, then the air of the room moves it */
    step(time: number): void {
      const g = (a: number, b: number): number => Math.sin(time * a + b), breath = .5 + .5 * g(.37, 1.1) * g(.83, .4), k = breath ** 3;
      swing = .35 * g(1.13, 0) + k * (.9 * g(5.1, .7) + .5 * g(8.7, 2)); side = .30 * g(.91, 2.2) + k * (.6 * g(6.3, 1.4)); way = .5 * g(11.3, 3) + .5 * g(17.9, 1); ways = 1 + .025 * g(3.1, .6) + (.02 + .08 * k) * way;
      u.gust.value.set(swing, side); light.set(at.x + swing * .004, at.y + FLAME + .004, at.z + side * .004, power * ways);
    } };
}

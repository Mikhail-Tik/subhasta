import * as T from 'three';
import { AIR, CHANCE, EMBER, NOISE, PROBE, SHADE, SLOPE, type finishes } from './finish';
import type { Beaker, Glass } from './glass';

/* What flows: the frit in a pot and the glass it becomes, a drop on the marble, the stream between them, the solutions in their glasses.
   Its colour is not painted: glass.ts says what a millimetre of it takes out of the light, the shapes here say how many millimetres. */
type Finishes = ReturnType<typeof finishes>;
const col = (h: number): T.Vector3 => { const c = new T.Color(h); return new T.Vector3(c.r, c.g, c.b); };
/** the dried sediments: of no. 65 light green, of no. 5 grey-greenish (Works, vol. 2, p. 372, 380); Cassius's purple; white frit */
export const DUST = { fixed: col(0x7fbf96), volatile: col(0x8f9f86), purple: col(0x6a2f52), frit: col(0xe9e6de) } as const;

const DOME_V = /* glsl */ `
uniform vec2 size; uniform float high, square, seed;
varying vec3 vP; varying vec2 vD; varying float vR; varying vec3 vL;
void main() {
  float r = length(position.xz); vec2 d = r > 1e-4 ? position.xz / r : vec2(1., 0.);
  float n = mix(2., 5., square), k = pow(pow(abs(d.x), n) + pow(abs(d.y), n), -1. / n);
  k *= 1. + (1. - square * .7) * .045 * (sin(atan(d.y, d.x) * 2. + seed) + .6 * sin(atan(d.y, d.x) * 3. + seed * 2.3));
  vec2 p = d * r * k * size;
  float h = high * sqrt(max(0., 1. - pow(r, 2.8)));
  vD = d; vR = r; vL = vec3(p.x, h, p.y);
  vec4 w = modelMatrix * vec4(p.x, h, p.y, 1.);
  vP = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const DOME_F = /* glsl */ `
uniform mat4 place;
uniform vec2 size; uniform float high, heat, melt, cloud, dust, deep, time, seed;
uniform vec3 takes, dustC, body, under;
varying vec3 vP; varying vec2 vD; varying float vR; varying vec3 vL;
${PROBE}
${NOISE}
${SLOPE}
${SHADE}
${AIR}
${EMBER}
void main() {
  vec3 v = normalize(cameraPosition - vP);
  float r = min(vR, .995), s = high * 1.4 * pow(r, 1.8) / sqrt(max(1. - pow(r, 2.8), .004)) / size.x;
  vec3 up = normalize(mat3(place) * vec3(0., 1., 0.)), g = normalize(mat3(place) * vec3(vD.x * s, 1., vD.y * s));
  float a = n3(vL * 2300. + seed), b = n3(vL * 900. + 3.), c0 = n3(vL * 260. + seed);
  /* ground glass: white grains, and the pinch among them */
  float grain = 1. - melt;
  vec3 n = normalize(mix(g, sloped(g, vP, (a * .6 + b * .4) * .0016 * grain), step(.02, grain)));
  /* a skin forms on the glass as it stiffens */
  n = normalize(n + (1. - grain) * .05 * smoothstep(300., 760., heat) * smoothstep(1100., 760., heat) * vec3(n3(vL * 420.) - .5, 0., n3(vL * 420. + 9.) - .5));
  vec3 sh = shade(vP + g * .003, g);
  vec4 q = airAt(vP + up * .03, n);
  vec3 fire = vec3(1.9, .86, .30) * q.a * flicker * sh.z; fire = mix(vec3(dot(fire, vec3(.45, .45, .1))), fire, .74);
  float turned = dot(n, normalize(vec3(-.80, 2., -1.) - vP));
  vec3 light = (q.rgb * sh.y * mix(.45, 1.35, smoothstep(-.6, .95, turned)) + fire) * sh.x + candleAt(vP, n);
  vec3 powder = mix(vec3(.80, .78, .73), dustC, smoothstep(1. - dust - .06, 1. - dust + .06, a * .55 + c0 * .45)) * (.62 + .55 * a * (.5 + .5 * b)) * light;
  /* the light goes down to what lies under the glass and comes back: twice through it, longer at a slant */
  float nv = clamp(dot(n, v), 0., 1.), slant = 1. / max(.45, sqrt(1. - (1. - nv * nv) * .43));
  float thick = max(deep, vL.y * 1000.) * slant;
  /* copper glass is nearly black while it is hot; its colour comes as it cools */
  float dark = 1. + 2.6 * smoothstep(260., 620., heat) * (1. - smoothstep(900., 1100., heat) * .6);
  vec3 thru = exp(-takes * thick * 2. * dark), in1 = exp(-takes * thick * .8 * dark);
  /* the far rim gathers the window's light, as a lens does */
  vec3 w = normalize(vec3(-.80, 2., -1.) - vP);
  float lens = pow(clamp(dot(vD, -normalize((inverse(mat3(place)) * w).xz)), 0., 1.), 3.) * smoothstep(.35, .85, vR) * smoothstep(1., .93, vR) * melt;
  vec3 clear = under * light * thru * (1. + 1.4 * lens) + in1 * around(vP, refract(-v, n, .66), 3.) * .10;
  vec3 solid = body * light * (.8 + .25 * c0);
  vec3 c = mix(clear, solid, cloud);
  float F = .043 + .957 * pow(1. - max(nv, .06), 5.);
  vec3 spec = around(vP, reflect(-v, n), .7 + 1.2 * cloud) * F * 1.25;
  c = mix(powder, c + spec, smoothstep(.15, .8, melt));
  /* the skin cools first: lines of dark on the light, the middle last */
  float t = heat - 130. * pow(vR, 5.) - 150. * melt * smoothstep(.50, .75, n3(vL * 190. + vec3(0., time * .02, 0.))) * smoothstep(1080., 700., heat);
  c += ember(t) * (.75 + .5 * nv);
  gl_FragColor = vec4(c, 1.);
}`;

const FILL_V = /* glsl */ `
uniform vec2 round; uniform float level;
varying vec3 vP, vN, vL;
void main() {
  /* the side of a glass a little wider above, and the water's own top */
  float y = position.y * level, r = mix(round.x, round.y, y / .10);
  vL = vec3(position.x * r, y, position.z * r);
  vec4 w = modelMatrix * vec4(vL, 1.);
  vP = w.xyz; vN = normal;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FILL_F = /* glsl */ `
uniform float level, blue, fallen, settled, fresh, time; uniform vec3 sediment;
varying vec3 vP, vN, vL;
${PROBE}
${NOISE}
${SHADE}
${AIR}
void main() {
  vec3 v = normalize(cameraPosition - vP), n = normalize(vN);
  bool top = n.y > .5;
  vec4 q = airAt(vP + n * .02, n), o = airAt(vP - n * .03, -n);
  vec3 sh = shade(vP + n * .004, n);
  vec3 fire = vec3(1.9, .86, .30) * q.a * flicker * sh.z; fire = mix(vec3(dot(fire, vec3(.45, .45, .1))), fire, .74);
  vec3 light = (q.rgb * sh.y + fire) * sh.x * .8 + o.rgb * .35;
  /* flakes: threads of them where the alkali has just gone in, an even mist after, and then all of it at the bottom */
  float y = vL.y / max(level, 1e-3);
  vec3 w = vec3(vL.xz * 60., vL.y * 34. - time * .10); float curl = n3(w + 2. * n3(w * .7 + time * .13));
  float thread = smoothstep(.45, .75, curl) * fresh, flake = n3(vL * vec3(520., 420., 520.) + vec3(0., time * 1.2 * (1. - settled), 0.));
  float bed = .30 * fallen + .018 * (n3(vec3(vL.xz * 210., 1.)) - .5) + .02 * (curl - .5);
  float mist = fallen * (1. - settled) * (.55 + .6 * flake) + thread * .8 * fallen;
  float lies = fallen > .01 ? smoothstep(bed + .03, bed - .02, y) * settled : 0.;
  float turbid = clamp(max(mist, lies), 0., 1.);
  float path = top ? min(70., 1000. * level * .8) : 50. * (.35 + .65 * abs(dot(n, v)));
  vec3 thru = exp(-path * blue * vec3(.060, .019, .0035));
  vec3 c = (around(vP, refract(-v, n, .75), 3.2) * .80 + around(vP, -v, 3.6) * .22 + light * .16) * thru;
  vec3 mud = sediment * light * (.70 + .35 * flake) * mix(vec3(1.), exp(-9. * blue * vec3(.060, .019, .0035)), .8);
  c = mix(c, mud, turbid * .94);
  float F = .02 + .98 * pow(1. - clamp(dot(n, v), 0., 1.), 5.);
  if (top) c += around(vP, reflect(-v, n), .6) * F;
  gl_FragColor = vec4(c, 1.);
}`;

/** how high it stands in the glass, metres */
export const levelOf = (b: Beaker): number => .050 + .016 * b.poured;
export function molten(f: Finishes) {
  const base = { ...f.mirror, chance: CHANCE, time: f.time };
  /** a mound of powder, the glass in a pot, or a drop: one skin over what glass.ts knows */
  function dome(seed: number, mine: T.Vector2) {
    const u = { ...base, mine: { value: mine }, seed: { value: seed }, size: { value: new T.Vector2(.02, .02) }, high: { value: .006 }, square: { value: 0 }, heat: { value: 16 }, melt: { value: 0 }, cloud: { value: 0 }, dust: { value: 0 }, deep: { value: 0 },
      takes: { value: new T.Vector3() }, dustC: { value: DUST.fixed.clone() }, body: { value: new T.Vector3(.5, .5, .5) }, under: { value: new T.Vector3(.72, .71, .67) } };
    const mesh = new T.Mesh(f.disc, new T.ShaderMaterial({ vertexShader: DOME_V, fragmentShader: DOME_F, uniforms: { ...u, place: { value: new T.Matrix4() } } }));
    mesh.frustumCulled = false;
    mesh.onBeforeRender = () => { ((mesh.material as T.ShaderMaterial).uniforms.place!.value as T.Matrix4).copy(mesh.matrixWorld); (mesh.material as T.ShaderMaterial).uniformsNeedUpdate = true; };
    return { mesh, u,
      /** takes on the look of this glass */
      of(g: Glass): void {
        const one = g.tint(1), c = g.in, all = c.fixed + c.volatile + c.purple, lit = g.tint(3.4);
        u.takes.value.set(-Math.log(one[0]), -Math.log(one[1]), -Math.log(one[2]));
        u.heat.value = g.heat; u.melt.value = g.melt; u.cloud.value = g.melt > .98 ? Math.max(0, g.cloud) : 0;
        u.dust.value = Math.min(.8, all / 14);
        if (all > 0) u.dustC.value.set(0, 0, 0).addScaledVector(DUST.fixed, c.fixed / all).addScaledVector(DUST.volatile, c.volatile / all).addScaledVector(DUST.purple, c.purple / all);
        /* what a cloudy glass throws back: the light that has gone a millimetre or two into it */
        u.body.value.set(lit[0] * .52, lit[1] * .50, lit[2] * .50);
      } };
  }
  const water = ((): T.BufferGeometry => {
    const side = new T.CylinderGeometry(1, 1, 1, 56, 1, true).translate(0, .5, 0).toNonIndexed(), top = new T.CircleGeometry(1, 56).rotateX(-Math.PI / 2).translate(0, 1, 0).toNonIndexed(), g = new T.BufferGeometry();
    for (const k of ['position', 'normal'] as const) { const a = side.getAttribute(k).array, b = top.getAttribute(k).array, both = new Float32Array(a.length + b.length); both.set(a); both.set(b, a.length); g.setAttribute(k, new T.BufferAttribute(both, 3)); }
    side.dispose(); top.dispose(); return g;
  })();
  /** the solution in one of the glasses */
  function fill(mine: T.Vector2) {
    const u = { ...base, mine: { value: mine }, round: { value: new T.Vector2(.0274, .0322) }, level: { value: .05 }, blue: { value: 1 }, fallen: { value: 0 }, settled: { value: 0 }, fresh: { value: 0 }, sediment: { value: DUST.fixed.clone() } };
    const mesh = new T.Mesh(water, new T.ShaderMaterial({ vertexShader: FILL_V, fragmentShader: FILL_F, uniforms: u }));
    mesh.frustumCulled = false;
    return { mesh, u, of(b: Beaker): void {
      u.level.value = levelOf(b); u.blue.value = b.blue; u.fallen.value = b.mud;
      u.settled.value = b.settled; u.fresh.value = Math.max(0, 1 - b.settled * 1.4); u.sediment.value.copy(b.kind === 'volatile' ? DUST.volatile : DUST.fixed);
    } };
  }
  /** a thread of glass or of water from one point down to another */
  function stream(glow: boolean) {
    const u = { a: { value: new T.Vector3() }, b: { value: new T.Vector3() }, wide: { value: new T.Vector2(.004, .002) }, heat: { value: 1100 }, tint: { value: new T.Vector3(1, 1, 1) }, time: f.time, probe: f.mirror.probe, flicker: f.flicker };
    const mesh = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 14, 18, true).translate(0, .5, 0), new T.ShaderMaterial({ uniforms: u,
      vertexShader: /* glsl */ `uniform vec3 a, b; uniform vec2 wide; uniform float time; varying vec3 vN, vP; varying float vY;
        void main() { float y = 1. - position.y; vY = y; vec3 c = vec3(mix(a.x, b.x, sqrt(y)), mix(a.y, b.y, y), mix(a.z, b.z, sqrt(y)));
          float r = mix(wide.x, wide.y, sqrt(y)) * (1. + .10 * sin(y * 24. - time * 13.)) + wide.x * .8 * smoothstep(.90, 1., y);
          vN = vec3(position.x, 0., position.z); vP = c + vN * r; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`,
      fragmentShader: /* glsl */ `uniform float heat; uniform vec3 tint; varying vec3 vN, vP; varying float vY; ${PROBE} ${EMBER}
        void main() { vec3 v = normalize(cameraPosition - vP), n = normalize(vN); float nv = clamp(dot(n, v), 0., 1.);
          ${glow ? 'gl_FragColor = vec4(ember(heat - 60. * vY) * (.7 + .5 * nv) + around(vP, reflect(-v, n), 1.) * .06, 1.);'
        : 'vec3 c = around(vP, refract(-v, n, .75), 2.) * tint * (.35 + .6 * nv) + around(vP, reflect(-v, n), .5) * (.03 + .97 * pow(1. - nv, 5.)); gl_FragColor = vec4(c, 1.);'} }` }));
    mesh.frustumCulled = false; mesh.visible = false;
    return { mesh, u };
  }
  return { dome, fill, stream };
}
export type Molten = ReturnType<typeof molten>;

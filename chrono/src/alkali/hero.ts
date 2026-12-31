import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { AIR, LIGHT, NOISE } from './light';
import { arm, blade, haft, slice, stick, STICK } from './shapes';

/* What moves, in the light of the painted room. Every solid is drawn twice: itself, and upside down in the glaze or the water
   under it, faintly, where the stencil says there is something to mirror it. */
const vertexShader = /* glsl */ `
attribute float fresh;
uniform float level, over, bite, lean, dent, melt;
varying vec3 P, N, O, M; varying float F;
void main() {
  vec3 p = position, n = normal;
  /* the knife's shoulder presses the soft edge down, both sides of the way it has gone */
  p.z -= dent * .0011 * exp(-abs(p.x) / .0007) * smoothstep(.0002, .0042, p.z) * step(bite, p.z + .0008);
  /* what is already free of the stick leans away from the blade, about the place the edge has reached */
  float free = max(0., p.z - bite);
  if (lean > 0. && free > 0.) {
    float a = lean * smoothstep(0., .0022, free), c = cos(a), s = sin(a);
    p.x -= s * free; p.z = bite + c * free; n = vec3(c * n.x - s * n.z, n.y, s * n.x + c * n.z);
  }
  /* in the water it draws itself together: a coin, a cushion, a ball */
  if (melt > 0.) {
    vec3 c = p - vec3(-.0020, 0., 0.), d = c * inversesqrt(max(dot(c, c), 1e-12)); vec3 b = vec3(d.x * .92, d.y * 1.04, d.z * 1.04) * .0039;
    float k = smoothstep(0., 1., melt); p = vec3(-.0020, 0., 0.) + mix(c, b, k); n = normalize(mix(n, d, min(1., k * 1.5)) + 1e-6);
  }
  O = position; F = fresh; M = normal;
  vec4 w = modelMatrix * vec4(p, 1.); P = w.xyz; N = mat3(modelMatrix) * n;
  if (over > .5) w.z = 2. * level - w.z;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const HEAD = /* glsl */ `${LIGHT}
varying vec3 P, N, O, M; varying float F;
${AIR}
${NOISE}
uniform float level, over, time, ground;
vec3 toEye() { vec3 e = cameraPosition; if (over > .5) e.z = 2. * level - e.z; return unit(e - P); }
/* seen in the glaze: as much as glass gives back at this slant, and nothing of what is under it */
vec4 seen(vec3 c, vec3 v) { if (over < .5) return vec4(c, 1.); if (P.z < level) discard; float f = .03 + .97 * pow(1. - clamp(v.z * -1., 0., 1.), 5.); return vec4(c, clamp(f * 1.25, 0., .8)); }
float openTo(vec3 n) { return mix(1., .30 + .70 * smoothstep(0., .0060, P.z - ground + .0012 + .003 * max(n.z, 0.)), step(0., ground)); }`;

const METAL = /* glsl */ `${HEAD}
uniform float age, oil, melt;
void main() {
  vec3 v = toEye(), n = unit(N), f0, matter; float rough, wet = 1.;
  float px = length(fwidth(O));
  if (F > .5) {
    /* the cut: strokes of the edge from top to bottom, a slow swell where the hand hesitated */
    float y = O.y * 1000., z = O.z * 1000.;
    float fine = noise(vec3(y * 21. + .35 * sin(z * .8), z * .22, 3.)) - .5, mid = noise(vec3(y * 5.5 + .2 * z, z * .10, 8.)) - .5, wide = noise(vec3(y * .55, z * .50, 5.)) - .5, step1 = noise(vec3(y * .15, z * 2.1, 9.)) - .5;
    float keep = 1. - smoothstep(.00002, .00009, px);
    vec3 side = unit(cross(n, vec3(0., 0., 1.)) + 1e-5), up = cross(side, n);
    /* no blade is stiff: the cut is a shallow bowl, and the whole window bends in it */
    vec2 bowl = vec2(O.y / ${STICK.wide}, O.z / ${STICK.high});
    n = unit(n + side * (bowl.x * .20 + .05 * bowl.y) - up * (bowl.y * .17 + .03 * sin(bowl.x * 4.)));
    n = unit(n + side * (fine * .07 * keep + mid * .048 + wide * .05) + up * (wide * .04 + step1 * .030));
    float rim = max(0., 1. - length(vec2(O.y / ${STICK.wide}, O.z / ${STICK.high})));
    /* the air eats the shine: from the edge and from chance spots, first with a breath of colour */
    float spots = heap(vec3(O.yz * 900., 2.)) * 1.06, fall = age * 1.7 - spots * 1.1 - .55 * smoothstep(0., .22, rim) - .10;
    float dull = smoothstep(0., .85, fall), film = smoothstep(-.12, .22, fall) * (1. - smoothstep(.3, .9, fall));
    float grit = heap(vec3(O.yz * 5200., 1.)) - .47;
    n = unit(n + (side * grit + up * (heap(vec3(O.zy * 5200., 4.)) - .47)) * dull * .55);
    f0 = mix(vec3(.965, .955, .945), vec3(.40, .405, .42), dull); f0 *= mix(vec3(1.), vec3(1.02, .90, .97), film * .7);
    matter = vec3(.36, .355, .35) * dull * (.8 + .5 * grit); rough = mix(.10, .50, dull) + .05 * (mid + fine * keep);
    /* the burr the edge leaves along the foot of the cut */
    float lip = smoothstep(.09 + .10 * spots, .0, rim); rough += lip * .16; wet = 0.;
  } else {
    vec3 q = O * 1000.;
    float a = heap(q * .42 + 3.), b = heap(q * 1.25), c = heap(q * 4.6), keep = 1. - smoothstep(.00004, .00020, px);
    const float e = .05;
    vec3 g = vec3(heap((q + vec3(e, 0., 0.)) * 1.25), heap((q + vec3(0., e, 0.)) * 1.25), heap((q + vec3(0., 0., e)) * 1.25)) - b;
    vec3 k = vec3(noise(q * 9. + vec3(.3, 0., 0.)), noise(q * 9. + vec3(0., .3, 0.)), noise(q * 9. + vec3(0., 0., .3))) - noise(q * 9.);
    /* a white crust over grey metal, cracked where the stick was pressed, rubbed bright on the shoulders */
    float crack = (1. - smoothstep(.0, .022, abs(a - .46))) * smoothstep(.42, .55, b), rub = smoothstep(.56, .66, a + .10 * c + .06 * max(n.z, 0.));
    vec3 lean = g / e * .42 + k * .11 * keep; lean -= n * dot(lean, n);
    vec3 m = unit(n - lean);
    matter = mix(vec3(.40, .395, .385), vec3(.78, .77, .74), smoothstep(.38, .60, b)) * (1. - .60 * crack) * (.80 + .40 * c);
    matter = mix(matter, vec3(.09), rub * .75); f0 = mix(vec3(.10), vec3(.74, .73, .72), rub); rough = mix(.46, .24, rub);
    n = m;
  }
  if (melt > 0.) { float k = smoothstep(.05, .8, melt); n = unit(mix(n, unit(N), k)); f0 = mix(f0, vec3(.955, .945, .93), k); rough = mix(rough, .055, k); matter *= 1. - k; wet *= 1. - smoothstep(0., .3, melt); if (over < .5 && P.z < level - .0002) discard; }
  float open = openTo(n);
  vec3 col = shine(P, n, v, f0, rough, matter, open);
  /* a skin of the oil it was kept under */
  if (wet > 0. && oil > 0.) { float oily = oil * wet;
    vec3 s = unit(mix(unit(N), n, .22)); float f = .035 + .965 * pow(1. - max(dot(s, v), 0.), 5.);
    vec3 r = reflect(-v, s), l = unit(FLAME - P), k = unit(CANDLE - P);
    col = col * (1. - f * oily) * mix(vec3(1.), vec3(.96, .90, .78), oily * .6);
    col += oily * f * mirrorOf(r, .10) * mix(1., open, .5);
    col += oily * .035 * (lampOn(P) * min(ggx(max(dot(s, unit(l + v)), 0.), .010), 900.) * .10 * step(0., dot(s, l)) + candleOn(P) * ggx(max(dot(s, unit(k + v)), 0.), .03) * .30);
  }
  gl_FragColor = seen(min(col, vec3(14.)), v);
}`;

const TOOL = /* glsl */ `${HEAD}
uniform vec3 tint; uniform float rough, brushed, wood, wetEdge;
void main() {
  vec3 v = toEye(), n = unit(N); float px = length(fwidth(O));
  vec3 q = O * 1000.;
  if (wood > .5) {
    float g = heap(vec3(q.x * .10, q.yz * 2.4)), p = smoothstep(.62, .75, noise(vec3(q.x * .55, q.yz * 9.)));
    vec3 c = mix(vec3(.030, .019, .013), vec3(.095, .050, .028), g) * (1. - .5 * p);
    gl_FragColor = seen(min(shine(P, n, v, vec3(.045), .26, c, openTo(n)), vec3(14.)), v); return;
  }
  float keep = 1. - smoothstep(.00004, .00022, px);
  vec3 along = brushed > 1.5 ? vec3(q.x * 13., q.y, q.z * .5) : vec3(q.xy * 11., q.z * .16);
  float a = noise(along) - .5, b = noise(along * vec3(.31, .31, 1.) + 9.) - .5, old = heap(q * .33 + 4.);
  vec3 s = unit(cross(n, vec3(.13, .22, .96)) + 1e-5);
  n = unit(n + s * (a * .09 * keep + b * .035 + brushed * .035 * sin(q.z * .11 + 1.) ));
  float scratch = smoothstep(.80, .86, noise(vec3(q.xy * 2.3 + q.z * .21, q.z * .05 + 40.))) * keep;
  float r = rough + .05 * smoothstep(.45, .66, old) + .05 * a * keep + .14 * scratch;
  /* fingers, wax, a freckle of rust in the grooves */
  vec3 f0 = tint * (1. - .07 * smoothstep(.50, .72, old)) * (1. - .2 * scratch); vec3 c = vec3(.022, .015, .010) * smoothstep(.55, .75, old);
  vec3 col = shine(P, n, v, f0, clamp(r, .05, 1.), c, openTo(n));
  gl_FragColor = seen(min(col, vec3(14.)), v);
}`;

const DROP = /* glsl */ `${HEAD}
void main() {
  vec3 v = toEye(), n = unit(N); float nv = max(dot(n, v), 0.), f = .034 + .966 * pow(1. - nv, 5.);
  /* a lens of oil: in, across and out again; the room stands in it on its head */
  vec3 a = refract(-v, n, 1. / 1.45), m = unit(n - 2. * dot(n, a) * a), b = refract(a, m, 1.45); if (dot(b, b) < .1) b = reflect(a, m);
  float way = -dot(n, a);
  vec3 c = mirrorOf(b, .05) * pow(vec3(.90, .66, .28), vec3(1.9 * way)) * (1. - f) + mirrorOf(reflect(-v, n), .02) * f;
  vec3 l = unit(FLAME - P);
  c += vec3(.085, .046, .013) * way * flick;
  c += lampOn(P) * (.05 * min(ggx(max(dot(n, unit(l + v)), 0.), .008), 900.) + vec3(1., .72, .34) * (1.6 * pow(max(dot(unit(b), l), 0.), 26.) + .16 * pow(max(dot(unit(b), l), 0.), 3.)));
  c += candleOn(P) * .05 * ggx(max(dot(n, unit(unit(CANDLE - P) + v)), 0.), .02);
  gl_FragColor = seen(min(c, vec3(14.)), v);
}`;

const BALL = /* glsl */ `${HEAD}
uniform float heat;
void main() {
  vec3 v = toEye(), n = unit(N);
  /* molten: one skin, drawn tight, trembling with the gas under it */
  vec3 q = M * 6.; float t = time * 9.;
  n = unit(n + .028 * heat * vec3(noise(q + vec3(0., 0., t)) - .5, noise(q + vec3(7., 0., t)) - .5, noise(q + vec3(0., 9., t)) - .5));
  vec3 c = shine(P, n, v, vec3(.955, .945, .93), .055, vec3(.0), mix(.45, 1., smoothstep(-.9, .1, n.z)));
  if (over < .5 && P.z < level - .0002) discard;
  gl_FragColor = seen(min(c, vec3(14.)), v);
}`;

export type Hero = ReturnType<typeof hero>;
export function hero(shared: Record<string, T.IUniform>) {
  const own = new T.Group(), glaze = new T.Group();
  const level = { value: .0061 };
  const materials: T.ShaderMaterial[] = [];
  /** a solid and its reflection, one motion for both */
  function thing(g: T.BufferGeometry, fragmentShader: string, more: Record<string, T.IUniform>, parent: T.Object3D): T.Mesh {
    if (!g.getAttribute('fresh')) g.setAttribute('fresh', new T.BufferAttribute(new Float32Array(g.getAttribute('position').count), 1));
    const base: Record<string, T.IUniform> = { bite: { value: 1 }, lean: { value: 0 }, dent: { value: 0 }, melt: { value: 0 }, ground: { value: -1 }, ...shared, level, ...more };
    const make = (over: number): T.ShaderMaterial => {
      const m = new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...base, over: { value: over } }, side: over ? T.BackSide : T.FrontSide, transparent: true, blending: over ? T.NormalBlending : T.NoBlending, stencilWrite: !!over, stencilRef: 1, stencilFunc: over ? T.LessEqualStencilFunc : T.AlwaysStencilFunc });
      materials.push(m); return m;
    };
    const o = new T.Mesh(g, make(0)), r = new T.Mesh(g, make(1));
    o.renderOrder = 30; r.renderOrder = 20; o.frustumCulled = r.frustumCulled = false; parent.add(o); r.matrixAutoUpdate = false; r.matrixWorldAutoUpdate = false; glaze.add(r); o.userData.twin = r;
    return o;
  }
  const steel = { tint: { value: new T.Color(.47, .47, .48) }, rough: { value: .27 }, brushed: { value: 1 }, wood: { value: 0 } };
  /* what has to be alike on both sides of the cut */
  const cut = { bite: { value: 1 }, dent: { value: 0 }, age: { value: 0 }, oil: { value: 1 } };
  const rod = thing(stick(), METAL, { ...cut, ground: level }, own);
  const melt = { value: 0 }, lean = { value: 0 }, pieceGround = { value: -1 }, pieceAge = { value: 0 };
  const piece = thing(slice(), METAL, { ...cut, age: pieceAge, lean, melt, ground: pieceGround }, own);
  const jaws = new T.Group(); own.add(jaws);
  const legs = [1, -1].map((s) => { const a = new T.Group(); a.rotation.z = s > 0 ? 0 : Math.PI; const pivot = new T.Group(); pivot.add(a); jaws.add(pivot); thing(mergeGeometries(arm().map((g) => { const k = g.toNonIndexed(); return k; }))!, TOOL, steel, a); return { pivot, a, s }; });
  const knife = new T.Group(); own.add(knife);
  thing(blade(), TOOL, { ...steel, rough: { value: .15 }, brushed: { value: 2 }, tint: { value: new T.Color(.64, .645, .655) } }, knife);
  const h = haft();
  thing(h.wood, TOOL, { ...steel, wood: { value: 1 } }, knife); thing(h.brass, TOOL, { ...steel, tint: { value: new T.Color(.80, .52, .20) }, rough: { value: .28 } }, knife);
  const bead = thing(new T.SphereGeometry(1, 48, 32), DROP, {}, own);
  const beads: T.Mesh[] = [];
  const heat = { value: 1 }, ball = thing(new T.SphereGeometry(1, 72, 48), BALL, { heat }, own);
  /** small drops of oil that have gathered on the grey skin: place on the piece, size */
  const spots: [number, number, number][] = [[-.0026, 2.1, .00042], [-.0013, 2.6, .00030], [-.0031, 1.25, .00034], [-.0018, .55, .00046], [-.0008, 3.5, .00026], [-.0029, 4.2, .00036], [-.0011, 5.6, .00033]];
  for (const [x, a, r] of spots) {
    const s = thing(new T.SphereGeometry(1, 24, 16), DROP, {}, piece);
    s.position.set(x, Math.cos(a) * STICK.wide * 1.0, Math.sin(a) * STICK.high * 1.0); s.scale.set(r * 1.15, r, r); beads.push(s);
  }
  return {
    own, glaze, materials, rod, piece, jaws, legs, knife, bead, beads, ball, cut, lean, melt, pieceGround, pieceAge, heat, level,
    /** open the tweezers to this gap at the bite; the arms turn about their far end */
    grip(gap: number): void { for (const { pivot, s } of legs) { const L = .1478, a = Math.asin(Math.min(.9, gap / 2 / L)); pivot.position.set(0, 0, L); pivot.children[0]!.position.set(0, 0, -L); pivot.rotation.y = -s * a; } },
    reflect(): void {
      own.updateMatrixWorld(true);
      own.traverse((o) => { const r = o.userData.twin as T.Mesh | undefined; if (r) { r.matrix.copy(o.matrixWorld); r.matrixWorld.copy(o.matrixWorld); let on = true; for (let p: T.Object3D | null = o; p && p !== own.parent; p = p.parent) on &&= p.visible; r.visible = on; } });
    },
  };
}

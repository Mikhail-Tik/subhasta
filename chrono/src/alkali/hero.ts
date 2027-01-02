import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { AIR, LIGHT, NOISE } from './light';
import type { Look } from './metal';
import { arm, blade, haft, slice, stick, STICK } from './shapes';

/* What moves, in the light of the painted room. Every solid is drawn twice: itself, and upside down in the glaze or the water
   under it, faintly, where the stencil says there is something to mirror it. */
const vertexShader = /* glsl */ `
attribute float fresh;
uniform float level, over, bite, lean, dent, melt, eaten;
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
  /* the water eats it from all sides, here faster and there slower */
  if (eaten > 0.) p -= normal * eaten * .0011 * (1. + sin(p.y * 1900. + p.z * 900.) * sin(p.z * 2300. - p.x * 1500. + 1.));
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

const skinShader = (cool: boolean, patina: Look['patina']) => /* glsl */ `${HEAD}
${cool ? 'uniform vec4 pulse;' : ''}
uniform float age, oil, melt, wade, washed, drawn, rubbed; uniform vec2 skinRough; uniform vec3 thinC, thickC, bareC, thinF, bareF, breathC, dullC, dullF;
uniform vec4 rodA[4], rodB[4];
/* two mirrors face to face: the slice lies on its back at the foot of the stick, and in it stands the stick's own bright cut,
   with the window in that. rgb: what comes from there, a: whether the look gets there at all */
vec4 otherCut(vec3 r) {
  vec3 a = unit(rodB[0].xyz - rodA[0].xyz), c = rodA[0].xyz - a * rodA[0].w * .55, s = unit(cross(a, vec3(0., 0., 1.))); float down = dot(r, a); if (down < .02) return vec4(0.);
  float t = dot(c - P, a) / down; vec3 q = P + r * t - c; vec2 k = vec2(dot(q, s) / ${STICK.wide}, q.z / ${STICK.high}); float in1 = 1. - smoothstep(.84, 1.0, length(k)); if (t < 0. || in1 <= 0.) return vec4(0.);
  float y = k.x * 4.7, z = k.y * 4.3; vec3 m = unit(-a + s * (k.x * .24 + .16 * (noise(vec3(y * 3.6 + .2 * z, z * .10, 8.)) - .5) + .10 * (noise(vec3(y * 11., z * .2, 3.)) - .5)) - vec3(0., 0., .24 * k.y + .03 * sin(k.x * 4.)));
  vec3 w = airAt(reflect(r, m), 2.2) + .35 * airAt(reflect(r, m), 5.); return vec4(w / (1. + .55 * max(0., max(w.r, max(w.g, w.b)) - .35)), in1);
}
void main() {
  vec3 v = toEye(), n = unit(N), f0, matter; float rough, wet = 1.;
  float px = length(fwidth(O));
  float silver = 0.;
  if (F > .5) {
    /* the cut, as in films of the real metal: warm silver drawn out by the edge, in bands where the hand slowed, torn at the foot */
    float y = O.y * 1000., z = O.z * 1000.;
    float keep = 1. - smoothstep(.00002, .00009, px);
    float fine = noise(vec3(y * 17. + .3 * sin(z * .8), z * .20, 3.)) - .5, mid = noise(vec3(y * 3.6 + .2 * z, z * .10, 8.)) - .5, wide = noise(vec3(y * .55, z * .50, 5.)) - .5;
    /* a band ends in teeth: the metal clung to the steel and let go */
    float teeth = z + .8 * noise(vec3(y * 1.3, 2., 1.)) + .35 * noise(vec3(y * 6., 5., 1.)), swing = teeth * 1.15 + 1.6 * noise(vec3(y * .4, 1., 1.)), band = smoothstep(-.9, .35, sin(swing));
    vec3 side = unit(cross(n, vec3(0., 0., 1.)) + 1e-5), up = cross(side, n);
    vec2 bowl = vec2(O.y / ${STICK.wide}, O.z / ${STICK.high});
    n = unit(n + side * (bowl.x * .24 + .05 * bowl.y) - up * (bowl.y * .22 + .03 * sin(bowl.x * 4.)));
    n = unit(n + side * (fine * .13 * keep + mid * .09 + wide * .08) + up * (wide * .08 + (band - .5) * .13));
    float rim = max(0., 1. - length(bowl));
    /* the air takes the shine: from the edge and from chance spots, a breath of mauve first, then a dull white skin */
    float spots = heap(vec3(O.yz * 620., 2.)) * 1.06, fall = age * 1.7 - spots * .9 - .55 * smoothstep(0., .30, rim) - .10;
    float dull = smoothstep(0., .95, fall), film = smoothstep(-.20, .25, fall) * (1. - smoothstep(.35, 1., fall));
    float soft = heap(vec3(O.yz * 2600., 1.)) - .47;
    f0 = mix(vec3(.90, .945, .985), dullF, dull) * mix(vec3(1.), breathC, film * .75);
    matter = mix(vec3(0.), dullC * (.92 + .35 * soft), dull); rough = mix(.13 + .07 * band, .56, dull) + .05 * (mid + fine * keep);
    float lip = smoothstep(.10 + .10 * spots, .0, rim) * (1. - dull); n = unit(n + side * lip * (noise(vec3(y * 2.2, z * .7, 6.)) - .5) * .8 - up * lip * .25); rough += lip * .05; wet = 0.; silver = 1. - .75 * dull;
    ${patina ? `// Diffuse blue-grey film over a mirror, broken by the cut at its lip.
    float bevel = 1. - smoothstep(.0,.15+.09*soft,rim);
    float brushed = clamp(.53 + .32 * band + .16 * mid + .23 * wide, 0., 1.);
    float clear = bevel * ${patina[1].toFixed(4)};
    f0 = mix(f0, vec3(.84,.89,.965), dull * clear);
    rough = mix(rough, ${patina[0].toFixed(4)} + .095*brushed - .13*clear, dull);
    silver += dull * (.46 + .19 * clear);
    n = unit(n + dull * ((.06 * brushed - .025) * up + bevel * (.18 * side * bowl.x + .22 * up * bowl.y)));
    ` : ''}
  } else {
    /* the old skin: smooth as wax, cream where it is thin and ochre where it is thick, the metal showing mauve where it was rubbed */
    vec3 q = O * 1000.;
    float a = heap(q * .20 + 3.), b = heap(q * .55 + 1.), c = heap(q * 2.2), keep = 1. - smoothstep(.00004, .00020, px);
    const float e = .12;
    vec3 g = vec3(heap((q + vec3(e, 0., 0.)) * .55 + 1.), heap((q + vec3(0., e, 0.)) * .55 + 1.), heap((q + vec3(0., 0., e)) * .55 + 1.)) - b;
    vec3 k = vec3(noise(q * 5. + vec3(.3, 0., 0.)), noise(q * 5. + vec3(0., .3, 0.)), noise(q * 5. + vec3(0., 0., .3))) - noise(q * 5.);
    vec3 lean = g / e * .13 + k * .018 * keep; lean -= n * dot(lean, n);
    float low = smoothstep(.35, -.75, n.z), thick = clamp(.02 + 1.9 * (a - .44) + .62 * low, 0., 1.);
    float thin = smoothstep(.52, .60, heap(q * vec3(.34, .5, .5) + 9.) + .05 * c) * smoothstep(-.1, .5, n.z) * (.55 + .45 * smoothstep(.40, .56, c)) * rubbed;
    /* drawn through a die: fine lines along the stick */
    if (drawn > 0.) { float side1 = drawn * (1. - smoothstep(.45, .85, abs(M.x))), d1 = noise(vec3(q.x * .22, q.yz * 11.)) - .5, d2 = noise(vec3(q.x * .09 + 4., q.yz * 3.1)) - .5; lean += side1 * cross(n, vec3(1., 0., 0.)) * (d1 * .15 * keep + d2 * .035); thin = clamp(thin + side1 * .8 * smoothstep(.24, .36, noise(vec3(q.x * .5 + 9., q.yz * 7.)) - .45 + d1 * .3) * keep, 0., 1.); }
    matter = mix(thinC, thickC, thick) * (.93 + .16 * c);
    matter = mix(matter, bareC, thin * .72);
    /* light goes a little way into it and comes out warm */
    matter *= mix(vec3(1.), vec3(1.03, 1.0, .93), .5);
    f0 = mix(thinF, bareF, thin); rough = mix(skinRough.x, skinRough.y, thin);
    n = unit(n - lean);
  }
  /* on the water the old skin comes off in patches and the metal under it is silver, pitted, alive with small bubbles */
  if (wade > 0.) {
    /* turned askew, or the grid of the noise would show on the flat sides */
    vec3 q = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6) * O * 1000.; q += .5 * vec3(noise(q * 1.3 + 3.), noise(q * 1.3 + 17.), noise(q * 1.3 + 41.)); float pits = heap(q * .85 + 5.) + .22 * noise(q * 3.1), fresh1 = F > .5 ? 1. : smoothstep(-.05, .13, washed * 1.35 - .15 - pits);
    vec3 dent1 = vec3(noise(q * 2.4), noise(q * 2.4 + 9.), noise(q * 2.4 + 23.)) - .5; dent1 -= n * dot(dent1, n);
    f0 = mix(f0, vec3(.88, .90, .92), fresh1 * wade); rough = mix(rough, .24, fresh1 * wade); silver = max(silver, fresh1 * wade); n = unit(n + dent1 * .50 * fresh1 * wade);
    float beads = smoothstep(.68, .84, noise(vec3(q.xy * 4.2, q.z * 4.2 - time * 3.))) * (.5 + .5 * noise(q * 2. + time * 1.3));
    matter = mix(matter, vec3(.05) + vec3(.62, .64, .66) * beads, fresh1 * wade); wet *= 1. - fresh1 * wade;
  }
  ${cool ? `if (melt > 0.) {
    // First contact strips the grey film. A bright wavy lip grows inwards.
    float wetting = smoothstep(0., .32, melt);
    vec3 radial = unit(O + vec3(.002,0.,0.));
    float lip = (1. - smoothstep(.25,.90,abs(radial.x))) * wetting;
    f0 = mix(f0, vec3(.84,.89,.95), wetting);
    silver = max(silver, wetting);
    rough = mix(rough, .195 - .08*lip, wetting);
    matter *= 1. - .89 * wetting;
  }` : ''}
  if (melt > 0.) { float k = smoothstep(.05, .8, melt); n = unit(mix(n, unit(N), k)); f0 = mix(f0, vec3(.955, .945, .93), k); rough = mix(rough, .055, k); matter *= 1. - k; wet *= 1. - smoothstep(0., .3, melt); if (over < .5 && P.z < level - .0002) discard; }
  if (wade > .5 && over < .5 && P.z < level - .0002) discard;
  float open = openTo(n);
  vec3 col = shine(P, n, v, f0, rough, matter, open);
  /* soft metal scatters wide about its mirror: turned from the window it is still silver, never black */
  if (silver > 0.) {
    vec3 h0 = unit(unit(FLAME - P) + v), h1 = unit(unit(CANDLE - P) + v), r = reflect(-v, n);
    vec3 glow = lampOn(P) * (.10 * max(dot(n, unit(FLAME - P)), 0.) + .16 * pow(max(dot(n, h0), 0.), 10.)) + candleOn(P) * (.12 * max(dot(n, unit(CANDLE - P)), 0.) + .18 * pow(max(dot(n, h1), 0.), 8.));
    /* where the window itself stands in it, it needs no help */
    glow *= 1. - .75 * smoothstep(.10, .45, dot(col, vec3(.33))); float dim = 1. - .8 * smoothstep(.08, .40, dot(col, vec3(.33)));
    col += f0 * silver * open * (glow * vec3(.80, .98, 1.22) + dim * .50 * airAt(r, 4.6) + dim * .16 * airAt(unit(r + vec3(-.6, -.5, .3)), 6.));
    if (wade > 0.) col += f0 * wade * open * (.46 * airAt(unit(n + vec3(-.45, -1., .25)), 4.4) + .05 * candleOn(P) * max(dot(n, unit(CANDLE - P)), 0.));
    /* a mirror is known by its darks beside its lights: fresh metal has both, a dull skin has neither */
    float lum = dot(col, vec3(.30, .50, .20)); col *= mix(1., mix(1., clamp(pow(lum / .34, 1.1), .52, 1.9), smoothstep(.10, .20, lum)), silver);
  }
  if (silver > 0. && ground >= 0. && N.z > .5) { vec3 back = unit(rodB[0].xyz - rodA[0].xyz); vec4 o = otherCut(reflect(-v, unit(mix(n, unit(N), .45) + back * .10))); col += o.rgb * o.a * f0 * f0 * silver * smoothstep(.5, .9, N.z); }
  /* wax: the shade does not go quite dark */
  if (F < .5) col += matter * matter * .10 * (lampOn(P) + candleOn(P)) * open * (1. - smoothstep(0., .3, melt));
  ${patina ? `if (F > .5 && age > .28) {
    vec3 r = reflect(-v, n);
    float skim = smoothstep(.28,1.1,age) * (1. - smoothstep(.0,.42,melt));
    float side = 1. - smoothstep(.0,.13,max(0.,1.-length(O.yz / vec2(${STICK.wide},${STICK.high}))));
    vec3 pane = airAt(unit(r + vec3(-.42,.20,.68)), 2.7);
    col += skim * (.29 * pane * vec3(.73,.85,1.12) + side * vec3(.097,.115,.15)) * open;
  }` : ''}
  /* a skin of the oil it was kept under */
  if (wet > 0. && oil > 0.) { float oily = oil * wet;
    vec3 s = unit(mix(unit(N), n, .22)); float f = .035 + .965 * pow(1. - max(dot(s, v), 0.), 5.);
    vec3 r = reflect(-v, s), l = unit(FLAME - P), k = unit(CANDLE - P);
    col = col * (1. - f * oily) * mix(vec3(1.), vec3(.96, .90, .78), oily * .6);
    col += oily * f * mirrorOf(r, .10) * mix(1., open, .5);
    col += oily * .035 * (lampOn(P) * min(ggx(max(dot(s, unit(l + v)), 0.), .010), 900.) * .10 * step(0., dot(s, l)) + candleOn(P) * ggx(max(dot(s, unit(k + v)), 0.), .03) * .30);
  }
  ${cool ? 'if (pulse.z == 1.) col += vec3(.72,.36,.08) * (.18 + pow(1. - clamp(dot(n,v), 0., 1.), 2.));' : ''}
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

const ballShader = (spill: string) => /* glsl */ `${HEAD}
${spill}
uniform float heat;
void main() {
  vec3 v = toEye(), n = unit(N);
  /* molten: one skin, drawn tight, trembling with the gas under it */
  vec3 q = M * 6.; float t = time * 9.;
  n = unit(n + ${spill ? '.092' : '.028'} * heat * vec3(noise(q + vec3(0., 0., t)) - .5, noise(q + vec3(7., 0., t)) - .5, noise(q + vec3(0., 9., t)) - .5));
  vec3 c = shine(P, n, v, vec3(.955, .945, .93), .055, vec3(.0), mix(.45, 1., smoothstep(-.9, .1, n.z)));
  if (over < .5 && P.z < level - .0002) discard;
  ${spill ? 'c = litMetal(c, n, v);' : ''}
  gl_FragColor = seen(min(c, vec3(14.)), v);
}`;

export type Hero = ReturnType<typeof hero>;
export function hero(shared: Record<string, T.IUniform>, k: Look, spill = '') {
  const own = new T.Group(), glaze = new T.Group();
  const level = { value: .0061 };
  const materials: T.ShaderMaterial[] = [];
  /** a solid and its reflection, one motion for both */
  function thing(g: T.BufferGeometry, fragmentShader: string, more: Record<string, T.IUniform>, parent: T.Object3D): T.Mesh {
    if (!g.getAttribute('fresh')) g.setAttribute('fresh', new T.BufferAttribute(new Float32Array(g.getAttribute('position').count), 1));
    const base: Record<string, T.IUniform> = { bite: { value: 1 }, lean: { value: 0 }, dent: { value: 0 }, melt: { value: 0 }, eaten: { value: 0 }, wade: { value: 0 }, washed: { value: 0 }, ground: { value: -1 }, ...shared, level, ...more };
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
  const METAL = skinShader(!!spill, k.patina);
  const cut = { bite: { value: 1 }, dent: { value: 0 }, age: { value: 0 }, oil: { value: k.oily ?? 1 } };
  const C = (c: readonly [number, number, number]): T.IUniform => ({ value: new T.Vector3(...c) });
  const skin = { thinC: C(k.thin), thickC: C(k.thick), bareC: C(k.bare), thinF: C(k.thinMirror), bareF: C(k.bareMirror), breathC: C(k.breath), dullC: C(k.dull), dullF: C(k.dullMirror), skinRough: { value: new T.Vector2(...k.rough) }, drawn: { value: k.drawn }, rubbed: { value: k.rubbed } };
  const rod = thing(stick(k), METAL, { ...cut, ...skin, ground: level }, own);
  const melt = { value: 0 }, lean = { value: 0 }, pieceGround = { value: -1 }, pieceAge = { value: 0 }, eaten = { value: 0 }, wade = { value: 0 }, washed = { value: 0 };
  const piece = thing(slice(k), METAL, { ...cut, ...skin, eaten, wade, washed, age: pieceAge, lean, melt, ground: pieceGround }, own);
  const jaws = new T.Group(); own.add(jaws);
  const legs = [1, -1].map((s) => { const a = new T.Group(); a.rotation.z = s > 0 ? 0 : Math.PI; const pivot = new T.Group(); pivot.add(a); jaws.add(pivot); thing(mergeGeometries(arm().map((g) => { const k = g.toNonIndexed(); return k; }))!, TOOL, steel, a); return { pivot, a, s }; });
  const knife = new T.Group(); own.add(knife);
  thing(blade(), TOOL, { ...steel, rough: { value: .15 }, brushed: { value: 2 }, tint: { value: new T.Color(.64, .645, .655) } }, knife);
  const h = haft();
  thing(h.wood, TOOL, { ...steel, wood: { value: 1 } }, knife); thing(h.brass, TOOL, { ...steel, tint: { value: new T.Color(.80, .52, .20) }, rough: { value: .28 } }, knife);
  const bead = thing(new T.SphereGeometry(1, 48, 32), DROP, {}, own);
  const beads: T.Mesh[] = [];
  const heat = { value: 1 }, ball = thing(new T.SphereGeometry(1, 72, 48), ballShader(spill), { heat }, own);
  /** small drops of oil that have gathered on the grey skin: place on the piece, size */
  const spots: [number, number, number][] = [[-.0026, 2.1, .00042], [-.0013, 2.6, .00030], [-.0031, 1.25, .00034], [-.0018, .55, .00046], [-.0008, 3.5, .00026], [-.0029, 4.2, .00036], [-.0011, 5.6, .00033]];
  for (const [x, a, r] of spots) {
    const s = thing(new T.SphereGeometry(1, 24, 16), DROP, {}, piece);
    s.position.set(x, Math.cos(a) * STICK.wide * 1.0, Math.sin(a) * STICK.high * 1.0); s.scale.set(r * 1.15, r, r); beads.push(s);
  }
  return {
    own, glaze, materials, rod, piece, jaws, legs, knife, bead, beads, ball, cut, lean, melt, pieceGround, pieceAge, eaten, wade, washed, heat, level,
    /** open the tweezers to this gap at the bite; the arms turn about their far end */
    grip(gap: number): void { for (const { pivot, s } of legs) { const L = .1478, a = Math.asin(Math.min(.9, gap / 2 / L)); pivot.position.set(0, 0, L); pivot.children[0]!.position.set(0, 0, -L); pivot.rotation.y = -s * a; } },
    reflect(): void {
      own.updateMatrixWorld(true);
      own.traverse((o) => { const r = o.userData.twin as T.Mesh | undefined; if (r) { r.matrix.copy(o.matrixWorld); r.matrixWorld.copy(o.matrixWorld); let on = true; for (let p: T.Object3D | null = o; p && p !== own.parent; p = p.parent) on &&= p.visible; r.visible = on; } });
    },
  };
}

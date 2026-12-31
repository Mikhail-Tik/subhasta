/* field3d/living/look.ts — H-52: what the living body is made of: skin with its pores and tendons, the eye, linen and bast, hair. All of it
   MeshStandardMaterial with a little added, so that it takes any scene's light, shadow and fog. */
import * as THREE from 'three';
import { skinUniforms } from '../room/skin';
import handsUrl from './hands.webp?url';
import handsNUrl from './hands-n.webp?url';
import { own } from './q';

const waiting: Promise<void>[] = [];
export const looksReady = (): Promise<unknown> => Promise.all(waiting);
const once = <V>(make: () => V): (() => V) => { let v: V | undefined; return () => (v ??= make()); };
const picture = (url: string): THREE.Texture => { let t!: THREE.Texture; waiting.push(new Promise((done) => { t = new THREE.TextureLoader().load(url, () => done(), undefined, () => done()); })); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t; };
const hands = once(() => ({ uHand: { value: picture(handsUrl) }, uHandN: { value: picture(handsNUrl) } }));

/** linen as a cloth 12 cm square that repeats: threads over and under, thicker here and there; the height in alpha */
const linen = once(() => {
  const S = 512, N = 120, d = new Uint8Array(S * S * 4), warp = Array.from({ length: N }, (_, i) => [0.75 + 0.5 * own('warp', i), own('warpc', i)] as const), weft = Array.from({ length: N }, (_, i) => [0.75 + 0.5 * own('weft', i), own('weftc', i)] as const);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = (x / S) * N, v = (y / S) * N, i = Math.floor(u), j = Math.floor(v), fu = Math.sin(Math.PI * (u - i)), fv = Math.sin(Math.PI * (v - j)), over = (i + j) % 2 === 0, a = warp[i]!, b = weft[j]!, slub = 0.5 + 0.5 * Math.sin((j * 0.7 + i * 0.13) * 1.9 + 6 * own('s', Math.floor(j / 3))), h = over ? fu * a[0] : fv * b[0], c = over ? a[1] : b[1], o = 4 * (y * S + x);
    const t = 0.72 + 0.2 * h + 0.14 * (c - 0.5) + 0.05 * (slub - 0.5); d[o] = d[o + 1] = d[o + 2] = Math.round(255 * Math.min(1, t)); d[o + 3] = Math.round(255 * Math.min(1, 0.2 + 0.6 * h));
  }
  const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
});
/** patches of wear and dust, soft */
const wear = once(() => {
  const S = 256, d = new Uint8Array(S * S * 4), n = (x: number, y: number, g: number): number => { const i = Math.floor((x / S) * g), j = Math.floor((y / S) * g), u = (x / S) * g - i, v = (y / S) * g - j, f = (a: number): number => a * a * (3 - 2 * a), at = (p: number, q: number): number => own('wear' + g, ((p % g) + g) % g + 911 * (((q % g) + g) % g)); return (at(i, j) * (1 - f(u)) + at(i + 1, j) * f(u)) * (1 - f(v)) + (at(i, j + 1) * (1 - f(u)) + at(i + 1, j + 1) * f(u)) * f(v); };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const o = 4 * (y * S + x), a = 0.5 * n(x, y, 5) + 0.28 * n(x, y, 13) + 0.22 * n(x, y, 37); d[o] = Math.round(255 * a); d[o + 1] = Math.round(255 * n(x, y, 64)); d[o + 2] = 0; d[o + 3] = 255; }
  const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
});

/** the two thighs as the shirt's skirt feels them: from the hip to the knee, with their thickness (man.ts sets them each picture) */
export interface Thighs { uThigh: { value: THREE.Vector4[] }; uKnee: { value: THREE.Vector4[] }; /** how far the hem hangs behind him as he goes: x, z, m; the waist's height at rest; the hem's */ uSwing: { value: THREE.Vector4 } }
export const thighs = (): Thighs => ({ uThigh: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uKnee: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uSwing: { value: new THREE.Vector4(0, 0, 1, 0.5) } });
export interface Stuff { color: number; /** 0 linen, 1 felt, 2 bast plait, 3 braid */ kind: 0 | 1 | 2 | 3; stripe?: number; /** not drawn above this height (m, at rest): what the shirt covers */ hide?: number; dust?: number; seed?: number; under?: Thighs; rough?: number; /** the collar's own cloth (points marked in the file) */ collar?: number; /** a coat buttoned over: how far to his right the edge lies, m, and from which height down */ front?: [x: number, top: number, down?: number, /** the height of the seam at the waist */ seam?: number] }
export function cloth(s: Stuff): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: s.color, roughness: s.rough ?? 0.92, side: THREE.DoubleSide }), neckColor = new THREE.Color(s.collar ?? s.color), stripe = new THREE.Color(s.stripe ?? s.color);
  m.customProgramCacheKey = () => `living-cloth-${s.kind}-${s.under ? 1 : 0}-${s.stripe === undefined ? 0 : 1}-${s.hide?.toFixed(4) ?? ''}-${s.collar === undefined ? 0 : 1}-${s.front?.join() ?? ''}`;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLinen: { value: linen() }, uWear: { value: wear() }, uDust: { value: new THREE.Vector4(s.dust ?? 0.5, s.seed ?? 0, 0, 0) }, uStripe: { value: stripe }, uCollar: { value: neckColor }, ...(s.under ?? {}) });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', /* glsl */ `#include <common>
      attribute float hollow; varying float vHollow; varying vec3 vRest, vRestN; ${s.collar === undefined ? '' : 'attribute float mark; varying float vMark;'}
      ${s.under ? 'uniform vec4 uThigh[2]; uniform vec4 uKnee[2]; uniform vec4 uSwing;' : ''}`)
      .replace('#include <begin_vertex>', /* glsl */ `#include <begin_vertex>
      vHollow = hollow; vRest = position; vRestN = normal; ${s.collar === undefined ? '' : 'vMark = mark;'}`)
      .replace('#include <skinning_vertex>', /* glsl */ `#include <skinning_vertex>
      ${s.under ? /* glsl */ `if (position.y < 1.0 && abs(position.x) < .32) {
        /* the skirt lies on the thighs: what would be inside them is laid out over them */
        float lie = smoothstep(1.0, .9, position.y), sw = clamp((uSwing.z - position.y) / (uSwing.z - uSwing.w), 0., 1.2); transformed.xz += uSwing.xy * sw * sw;
        for (int k = 0; k < 2; k++) { vec3 a = uThigh[k].xyz, ab = uKnee[k].xyz - a; float t = clamp(dot(transformed - a, ab) / dot(ab, ab), 0., 1.15); vec3 c = a + ab * t, d = transformed - c; d -= ab * dot(d, ab) / dot(ab, ab); float r = mix(uThigh[k].w, uKnee[k].w, min(t, 1.))${s.collar === undefined ? '' : ' - .009 * mark'}, l = max(length(d), 1e-4); float over = r - l; float push = over > 0. ? over : 0.; push = mix(push, .5 * (over + sqrt(over * over + 9e-5)), 1.); transformed += d / l * push * lie; }
      }` : ''}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */ `#include <common>
      varying float vHollow; varying vec3 vRest, vRestN; ${s.collar === undefined ? '' : 'varying float vMark; uniform vec3 uCollar;'} uniform sampler2D uLinen, uWear; uniform vec4 uDust; uniform vec3 uStripe; float gHeight;`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
      vec3 bw = pow(abs(normalize(vRestN)), vec3(4.)); bw /= bw.x + bw.y + bw.z;
      vec2 pz = vRest.xy, px = vRest.zy, py = vRest.xz;
      float wearN = texture2D(uWear, vec2(vRest.x + vRest.z * .6, vRest.y - vRest.z * .3) * 1.7 + uDust.y).r, fineN = texture2D(uWear, vec2(vRest.x - vRest.z, vRest.y) * 6. + uDust.y).r;
      ${s.kind === 0 || s.kind === 3 ? /* glsl */ `
        vec4 w4 = texture2D(uLinen, pz / .12) * bw.z + texture2D(uLinen, px / .12) * bw.x + texture2D(uLinen, py / .12) * bw.y; gHeight = w4.a;
        diffuseColor.rgb *= .42 + .72 * w4.r;` : s.kind === 1 ? 'float w4 = texture2D(uWear, vRest.xy * 9. + vRest.z * 5.).g; gHeight = w4; diffuseColor.rgb *= .8 + .32 * w4;' : /* glsl */ `
        /* strips of bast a finger wide, plaited aslant over and under */
        vec2 q = (abs(normalize(vRestN).y) > .6 ? vRest.xz : vec2(vRest.x + vRest.z, vRest.y)) / .0135; q = mat2(.707, -.707, .707, .707) * q; vec2 c = floor(q), f = fract(q); float over = mod(c.x + c.y, 2.); float e = over > .5 ? f.x : f.y, l = over > .5 ? f.y : f.x; gHeight = sqrt(max(0., 1. - pow(2. * e - 1., 2.))) * (.65 + .35 * sin(3.1416 * l));
        diffuseColor.rgb *= (.5 + .55 * gHeight) * (.82 + .3 * fract(sin(dot(c, vec2(12.9, 78.2))) * 43758.5)) * (.92 + .1 * sin(e * 40.));`}
      ${s.hide === undefined ? '' : `if (vRest.y > ${s.hide.toFixed(4)}) discard; /* (under the shirt: never seen, and never through it) */`}
      ${s.stripe === undefined ? '' : /* glsl */ `{ float a = atan(vRest.z, abs(vRest.x) - .13) * .1, k = fract(a / .02); float in1 = smoothstep(.0, .06, k) * smoothstep(.36, .3, k); diffuseColor.rgb = mix(diffuseColor.rgb, uStripe * diffuseColor.rgb / max(vec3(.001), diffuse), .8 * in1); }`}
      ${s.collar === undefined ? '' : 'diffuseColor.rgb = mix(diffuseColor.rgb, uCollar * diffuseColor.rgb / max(vec3(.001), diffuse), smoothstep(.45, .55, vMark) * smoothstep(-.004, .004, vRest.y - 1.362 - .8 * abs(vRest.x) + step(vRest.z, .0)) * step(1.2, vRest.y));'}
      ${s.front ? /* glsl */ `if (vRest.z > .02) { float at = vRest.x - (${s.front[0].toFixed(3)}) - .003 * sin(vRest.y * 11.), on = smoothstep(${s.front[1].toFixed(3)}, ${(s.front[1] - 0.02).toFixed(3)}, vRest.y) * smoothstep(${(s.front[2] ?? -1).toFixed(3)}, ${((s.front[2] ?? -1) + 0.02).toFixed(3)}, vRest.y); diffuseColor.rgb *= 1. - on * (.7 * smoothstep(.0035, .0008, abs(at)) + .22 * smoothstep(.016, .0, at) * step(0., at)); gHeight += on * 2.2 * smoothstep(-.002, .002, -at) * smoothstep(-.03, -.004, at); }
      ${s.front[3] ? `{ float at = vRest.y - ${s.front[3].toFixed(3)}; diffuseColor.rgb *= 1. - .38 * smoothstep(.0028, .0006, abs(at)); }` : ''}` : ''}
      /* the folds hold the shade, the ridges are rubbed paler */
      float fold = clamp(vHollow * ${s.kind === 3 ? '0.' : '8.'}, -.6, 1.); fold = min(fold, mix(1., .3, smoothstep(1.12, 1.24, vRest.y))); /* (under the arm the sleeve lies on the shirt only while the arm hangs) */ diffuseColor.rgb *= 1. - .62 * max(0., fold) + .16 * max(0., -fold);
      /* the road's dust from the feet up, and what a week of wearing leaves */
      float low = smoothstep(.62, .0, vRest.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.33, .26, .185) * (.75 + .5 * fineN), uDust.x * clamp(low * (.35 + .9 * wearN) + .28 * smoothstep(.52, .72, wearN), 0., .85));
      diffuseColor.rgb *= .9 + .2 * wearN;
      ${s.under ? /* glsl */ `if (vRest.z > .03 && vRest.y > 1.24 && vRest.y < 1.54) { /* the slit of the shirt, on the left of the breast, its edges turned in and sewn down */
        float at = vRest.x - .048 - .004 * sin(vRest.y * 40.), in1 = smoothstep(1.262, 1.268, vRest.y); diffuseColor.rgb *= 1. - in1 * (.85 * smoothstep(.0016, .0005, abs(at)) + .22 * smoothstep(.0012, .0004, abs(abs(at - .001) - .011)) * step(.4, fract(vRest.y * 260.))); diffuseColor.rgb *= 1. + .07 * in1 * step(abs(at - .001), .011);
        gHeight += in1 * .9 * smoothstep(.0005, .003, abs(at)); }
      { float cuff = abs(vRest.x); vec2 hem = vec2(vRest.y - .602, 0.); diffuseColor.rgb *= 1. - .25 * smoothstep(.0012, .0004, abs(hem.x - .014)) * step(.35, fract(atan(vRest.z, vRest.x) * 90.)); }` : ''}`)
      .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
      { vec3 dpx = dFdx(vViewPosition), dpy = dFdy(vViewPosition); float hx = dFdx(gHeight), hy = dFdy(gHeight); vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1); vec3 g = sign(det) * (hx * r1 + hy * r2); float px1 = length(dpx) + length(dpy); normal = normalize(abs(det) * normal - ${s.kind === 2 ? '.0022' : s.kind === 1 ? '.0011' : '.00035'} * smoothstep(${s.kind === 2 ? '.02, .004' : '.004, .0008'}, px1) * g); }`)
      /* light comes a little through thin linen */
      .replace('#include <opaque_fragment>', /* glsl */ `${s.kind === 0 ? 'outgoingLight += diffuseColor.rgb * vec3(.035, .03, .022);' : ''}
      #include <opaque_fragment>`);
  };
  return m;
}

/** the skin: the tone is the man's own, over it the painted skin's small things, warm where the light turns away */
/** what the face shows: gladness, trouble, wonder (the brows up, the eyes open), and the brows drawn together over a doubt */
export interface Mood { uFeel: { value: THREE.Vector4 } }
export function flesh(tone: number, mood: Mood): THREE.MeshStandardMaterial {
  hands(); const m = new THREE.MeshStandardMaterial({ color: tone, roughness: 0.62 });
  m.customProgramCacheKey = () => 'living-flesh';
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, skinUniforms(), hands(), mood);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', /* glsl */ `#include <common>
      attribute vec3 tint; attribute vec4 place; attribute vec3 glad; attribute vec3 worry; attribute vec3 wonder; attribute vec3 knit; uniform vec4 uFeel; varying vec3 vTint; varying vec4 vPlace; attribute float hollow; varying float vHollow; attribute vec2 crease; varying vec2 vCrease; varying vec2 vFace;`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vTint = tint; vPlace = place; vHollow = hollow; vCrease = crease * vec2(uFeel.z + .55 * uFeel.y, uFeel.w + .5 * uFeel.y); vFace = position.xy; transformed += glad * uFeel.x + worry * uFeel.y + wonder * uFeel.z + knit * uFeel.w;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */ `#include <common>
      varying vec3 vTint; varying vec4 vPlace; varying float vHollow; varying vec2 vCrease; varying vec2 vFace; float gCrease = 0.; uniform sampler2D uSkinTone, uSkinBump, uHand, uHandN;`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
      diffuseColor.rgb *= vTint; vec2 sdx = dFdx(vPlace.xy), sdy = dFdy(vPlace.xy); vec3 bump = vec3(0., 0., 1.); float years = vPlace.w;
      if (vPlace.z > .5) { vec3 h = textureGrad(uHand, vPlace.xy, sdx, sdy).rgb * 2.; float k = min(1., vPlace.z - .5) * 2.; diffuseColor.rgb *= mix(vec3(1.), pow(h, vec3(1.35)), clamp(k, 0., 1.)); bump = textureGrad(uHandN, vPlace.xy, sdx, sdy).xyz * 2. - 1.; bump.xy *= 1.25; }
      else if (vPlace.z > -.5) { vec4 t4 = textureGrad(uSkinTone, vPlace.xy, sdx, sdy); float a4 = textureGrad(uSkinBump, vPlace.xy, sdx, sdy).a; diffuseColor.rgb *= t4.rgb * 2.; diffuseColor.rgb *= 1. + .34 * min(0., t4.a * 2. - 1.) * years; diffuseColor.rgb *= mix(vec3(1.), vec3(.8, .68, .58), clamp(1. - 2. * a4, 0., 1.) * years);
        bump = textureGrad(uSkinBump, vPlace.xy, sdx, sdy).xyz * 2. - 1.; bump.xy *= .55 + .45 * years; vec2 tx = 1. / vec2(textureSize(uSkinTone, 0)); bump.xy -= 3.2 * years * vec2(textureGrad(uSkinTone, vPlace.xy + vec2(tx.x, 0.), sdx, sdy).a - t4.a, textureGrad(uSkinTone, vPlace.xy + vec2(0., tx.y), sdx, sdy).a - t4.a); }
      diffuseColor.rgb *= 1. - .5 * clamp(vHollow * 9., 0., 1.);
      if (vCrease.x + vCrease.y > .01) { /* the forehead's folds over raised brows, the two between drawn ones: only while the feeling lasts */
        float a = pow(.5 + .5 * sin((vFace.y + .0016 * sin(vFace.x * 70.) + .0009 * sin(vFace.x * 190. + 1.)) * 860.), 5.) * clamp(vCrease.x, 0., 1.2), b = exp(-pow((abs(vFace.x + .0012) - .0048) / .0013, 2.)) * clamp(vCrease.y, 0., 1.2);
        gCrease = -(a * .0011 + b * .0016); diffuseColor.rgb *= 1. - .2 * a - .3 * b; }`)
      .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
      { vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition), q1p = cross(q1, normal), q0p = cross(normal, q0), T = q1p * sdx.x + q0p * sdy.x, B = q1p * sdx.y + q0p * sdy.y; float d = max(dot(T, T), dot(B, B)), s = d == 0. ? 0. : inversesqrt(d); normal = normalize(T * (bump.x * s) + B * (bump.y * s) + normal * bump.z);
        if (gCrease < 0.) { vec3 r1 = cross(q1, normal), r2 = cross(normal, q0); float det = dot(q0, r1); normal = normalize(abs(det) * normal - sign(det) * (dFdx(gCrease) * r1 + dFdy(gCrease) * r2)); } }`)
      .replace('#include <opaque_fragment>', /* glsl */ `{ float edge = 1. - abs(dot(normalize(vViewPosition), normal)); outgoingLight += diffuseColor.rgb * vec3(.09, .028, .014) * (.4 + edge); }
      #include <opaque_fragment>`);
  };
  return m;
}
/** the eye: a ball that knows where its own middle looks */
export function eye(iris: number): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12 }), c = new THREE.Color(iris);
  m.customProgramCacheKey = () => 'living-eye';
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uIris = { value: c };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 ahead; varying vec3 vAhead;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAhead = ahead;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAhead; uniform vec3 uIris;').replace('#include <color_fragment>', /* glsl */ `
      vec3 n0 = normalize(vAhead); float r = acos(clamp(n0.z, -1., 1.)), a = atan(n0.y, n0.x), fib = .5 + .5 * sin(a * 46. + 5. * sin(a * 7.));
      vec3 white = mix(vec3(.74, .69, .64), vec3(.62, .4, .36), smoothstep(.55, 1.25, r)); vec3 ir = uIris * (.55 + .75 * smoothstep(.12, .34, r)) * (.72 + .5 * fib) * (1. - .72 * smoothstep(.33, .4, r));
      vec3 col = mix(ir, white, smoothstep(.375, .43, r)); col = mix(vec3(.006), col, smoothstep(.13, .165, r)); col *= 1. - .55 * smoothstep(.0, .62, n0.y + .18 * r); diffuseColor.rgb = col;`);
  };
  return m;
}
/** a lock of hair is a ribbon with many hairs drawn on it, cut out between them */
const locks = once(() => {
  const W = 128, H = 256, d = new Uint8Array(W * H * 4), lines = Array.from({ length: 46 }, (_, i) => ({ x: 6 + 116 * own('lock', i), w: 1.1 + 1.7 * own('lockw', i), bend: 9 * (own('lockb', i) - 0.5), end: 0.5 + 0.54 * own('locke', i), c: 0.55 + 0.45 * own('lockc', i), ph: 6.28 * own('lockp', i), from: 0.13 * own('lockf', i) }));
  for (let y = 0; y < H; y++) { const v = y / H; for (let x = 0; x < W; x++) { let a = 0, c = 0.5; for (const l of lines) { if (v > l.end || v < l.from) continue; const cx = l.x + l.bend * Math.sin(v * 3 + l.ph) + (64 - l.x) * 0.2 * Math.max(0, v - 0.45), k = 1 - Math.abs(x - cx) / (l.w * (1 - 0.55 * (v / l.end) ** 3) * (0.35 + 0.65 * Math.min(1, (v - l.from) / 0.07))); if (k > a) { a = k; c = l.c; } } const o = 4 * (y * W + x); d[o] = d[o + 1] = d[o + 2] = Math.round(255 * c); d[o + 3] = Math.round(255 * Math.min(1, a * 1.6)); } }
  const t = new THREE.DataTexture(d, W, H); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
});
/** what a hat hides of the hair: all that stands above a slanting plane of the head at rest (y over z), while the hat is on */
export interface Under { uBand: { value: THREE.Vector4 }; /** the hair drawn after the cap and springing back: x, y, z; w the height of the crown */ uTug?: { value: THREE.Vector4 } }
/** the brows, the moustache and the beard go with the face they grow on (`mood`) */
export function hair(color: number, tips: number, under: Under, mood?: Mood): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.72, side: THREE.DoubleSide, alphaTest: 0.3 }), c = new THREE.Color(tips);
  m.customProgramCacheKey = () => (mood ? 'living-hair-face' : 'living-hair');
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLocks: { value: locks() }, uTips: { value: c }, uTug: { value: new THREE.Vector4() }, ...under, ...(mood ?? {}) });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${mood ? 'attribute vec3 glad; attribute vec3 worry; attribute vec3 wonder; attribute vec3 knit; uniform vec4 uFeel;' : ''}`+'\nattribute vec4 lock; attribute vec3 along; uniform vec4 uBand; uniform vec4 uTug; varying float vOver; varying vec4 vLock; varying vec3 vAlong;').replace('#include <begin_vertex>', `#include <begin_vertex>\n${mood ? 'transformed += glad * uFeel.x + worry * uFeel.y + wonder * uFeel.z + knit * uFeel.w;' : ''}`+'\nvLock = lock; vOver = position.y - uBand.x - (position.z - uBand.y) * uBand.z;\n{ /* the hair that the edge of the hat presses to the head */ float k = smoothstep(-.085, -.02, vOver); vec2 c = vec2(transformed.x / .0885, (transformed.z - uBand.y) / .106); float l = length(c); if (l > 1.) transformed.xz = mix(transformed.xz, vec2(c.x * .0885 / l, c.y * .106 / l + uBand.y), .85 * k); }\ntransformed += uTug.xyz * pow(lock.y, 1.4) * smoothstep(-.05, .06, position.y - uTug.w) * (.5 + lock.z);').replace('#include <skinnormal_vertex>', /* glsl */ `#include <skinnormal_vertex>
      vAlong = normalize(mat3(modelViewMatrix) * (mat3(skinMatrix) * along));`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vLock; varying vec3 vAlong; varying float vOver; uniform sampler2D uLocks; uniform vec3 uTips;').replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
      if (vOver > 0.) discard; vec4 k4 = texture2D(uLocks, vLock.xy); diffuseColor.a = k4.a * (1. + .35 * smoothstep(.0008, .004, fwidth(vLock.x) * .02)); diffuseColor.rgb = mix(diffuseColor.rgb, uTips, .55 * vLock.y * vLock.y + .25 * (vLock.z - .5)) * (.5 + .62 * k4.r) * (.45 + .55 * smoothstep(0., .4, vLock.y)) * vLock.w;`)
      .replace('#include <normal_fragment_begin>', /* glsl */ `#include <normal_fragment_begin>
      normal = normalize(vNormal);`)
      .replace('#include <opaque_fragment>', /* glsl */ `
      #if NUM_DIR_LIGHTS > 0
      { vec3 V = normalize(vViewPosition), T = normalize(vAlong + normal * .12), Hf = normalize(V + directionalLights[0].direction); float th = dot(T, Hf), s = sqrt(max(0., 1. - th * th)); float lit = smoothstep(-.1, .4, dot(normal, directionalLights[0].direction)); outgoingLight += directionalLights[0].color * lit * (pow(s, 90.) * .03 + pow(s, 22.) * .06 * diffuseColor.rgb) * k4.r; }
      #endif
      #include <opaque_fragment>`);
  };
  return m;
}

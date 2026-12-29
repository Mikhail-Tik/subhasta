/* field3d/room/skin.ts — the skin of a detailed head near by (board P-16): the small things of a painted skin over a person's own tone.
   MakeHuman's skins (Skins 02, CC0 1.0) are painted on the sheet of the mesh our detailed heads are cut from, so each point of a head
   knows its place on the painting (heads.ts, `skinUv`) and how much of it it takes (`skinW`: none off the face's island, little on the
   scalp). tools/gen_skin.py cuts the head's island out of one painting and keeps only its small things: the pores, the freckles, the
   blotches and fine lines, as a ratio about their own mean (`tone`), and their relief as a normal map (`bump`). The tone of each person,
   their cheeks, lips and years, stays the one their head is tinted with.
   In the near people's shader of people.ts; the rest of the crowd has no `skinW` (it reads 0) and samples nothing. */
import * as THREE from 'three';
import toneUrl from './skin/tone.webp?url';
import bumpUrl from './skin/bump.webp?url';

/** how much of the painted skin's small things are laid on (1: as painted) and how much its relief is felt */
const TONE = 1, RELIEF = 0.9, GLOSS = 0.64;

let loaded: Promise<void> = Promise.resolve();
/** when the skin's pictures are in (the stand waits for it before it draws) */
export const skinReady = (): Promise<void> => { skinUniforms(); return loaded; };
let maps: { uSkinTone: { value: THREE.Texture }; uSkinBump: { value: THREE.Texture }; uSkinK: { value: THREE.Vector4 } } | null = null;
/** the uniforms of the skin's pictures, loaded once for all scenes; until they are in, a grey that changes nothing */
export function skinUniforms(): NonNullable<typeof maps> {
  if (maps) return maps;
  const still = (r: number, g: number, b: number): THREE.DataTexture => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.needsUpdate = true; return t; };
  const m = { uSkinTone: { value: still(128, 128, 128) as THREE.Texture }, uSkinBump: { value: still(128, 128, 255) as THREE.Texture }, uSkinK: { value: new THREE.Vector4(TONE, RELIEF, GLOSS, 1) } };
  maps = m;
  if (typeof document !== 'undefined') {
    /* (P-16: decoded off the page's thread where the browser can, as a bitmap flipped as a picture's texture is, its alpha kept as it is
       (the marks of age are there); a picture decoded at its upload held the frame it was sent in: 24 and 42 ms on the software stand) */
    const own = (t: THREE.Texture): THREE.Texture => { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
    const bitmaps = typeof createImageBitmap === 'function' ? new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }) : null;
    const pictures = new THREE.TextureLoader();
    const take = (url: string, key: 'uSkinTone' | 'uSkinBump'): Promise<void> => new Promise((done) => {
      if (bitmaps) bitmaps.load(url, (b) => { const t = own(new THREE.Texture(b as ImageBitmap)); t.flipY = false; t.needsUpdate = true; m[key].value = t; done(); }, undefined, () => done());
      else pictures.load(url, (t) => { m[key].value = own(t); done(); }, undefined, () => done());
    });
    loaded = Promise.all([take(toneUrl, 'uSkinTone'), take(bumpUrl, 'uSkinBump')]).then(() => undefined);
  }
  return m;
}

/** P-16: the skin's pictures sent to the GPU while the page is on the globe, as soon as they are in, each in a task of its own, before any
    scene needs them: sent in the frame a scene's first near head was drawn in, they held its way in (Fili: 138 ms of uploads against 4
    on the software stand); sent at the next rest after they came in, they came 10 s after the page, and a scene entered at once still
    sent them */
export function warmSkin(renderer: THREE.WebGLRenderer): void {
  const m = skinUniforms();
  void loaded.then(() => { renderer.initTexture(m.uSkinTone.value); setTimeout(() => renderer.initTexture(m.uSkinBump.value), 0); });
}

export const SKIN_VERTEX = {
  /* (skinW: how much of the painting a point takes, and the person's years, 0 … 1, by which the marks of age are laid on) */
  pars: 'attribute vec2 skinUv; attribute vec2 skinW; varying vec2 vSkinUv; varying vec2 vSkinW;',
  main: 'vSkinUv = skinUv; vSkinW = skinW;',
  /* (uSkinK.w: 1 on, 0 off, the stand's skin=0 to show the head without the painting beside it) */
};

export const SKIN_FRAGMENT = {
  pars: 'uniform sampler2D uSkinTone; uniform sampler2D uSkinBump; uniform vec4 uSkinK; varying vec2 vSkinUv; varying vec2 vSkinW;',
  /* the slopes of the sheet are taken before the branch: inside it they are not the same for the four points of a pixel's block */
  /* P-16: the years (tools/gen_skin.py, `years`): the lines and folds are a relief in the tone's alpha, a little darker in their furrows;
     the brown spots and the temple's vein are in the relief's alpha (below a half a spot, above it a vein); none on a young face, and
     only the faint first lines at forty */
  color: `float skW = vSkinW.x * uSkinK.w, skPox = step(1.5, vSkinW.y), skAge = smoothstep(.3, .95, vSkinW.y - 2. * skPox); vec2 skDx = dFdx(vSkinUv), skDy = dFdy(vSkinUv); vec3 skQ0 = dFdx(-vViewPosition), skQ1 = dFdy(-vViewPosition);
  if (skW > .001) {
    vec4 skT4 = textureGrad(uSkinTone, vSkinUv, skDx, skDy); float skA = textureGrad(uSkinBump, vSkinUv, skDx, skDy).a;
    diffuseColor.rgb *= mix(vec3(1.), skT4.rgb * 2., skW * uSkinK.x);
    float skE = skW * skAge, skSpot = clamp(1. - 2. * skA, 0., 1.), skVein = clamp(2. * skA - 1., 0., 1.);
    diffuseColor.rgb *= mix(vec3(1.), vec3(.8, .68, .58), skSpot * skE) * mix(vec3(1.), vec3(.84, .87, .98), .8 * skVein * skE) * (1. + .3 * min(0., skT4.a * 2. - 1.) * skE);
    /* P-17: the pocks of the smallpox on a pockmarked face (skinW.y over 2, heads.ts): shallow pits of 1.5 to 3 mm, scattered over a grid of
       4 mm, darker in their hollow and with a paler rim, thickest on the cheeks and the nose; the painting's freckles alone, made stronger,
       read as a rash or as dirt, not as scars */
    if (skPox > .5 && vRest.z < -.04) {
      float skPk = min(1., skW) * (.55 + .45 * exp(-pow((abs(vRest.x) - .03) / .03, 2.))), skBest = 9.;
      vec2 skP = vRest.xy / .0042, skC = floor(skP), skF = fract(skP);
      for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
        vec2 d = vec2(float(i), float(j)), h = fract(sin(vec2(dot(skC + d, vec2(127.1, 311.7)), dot(skC + d, vec2(269.5, 183.3)))) * 43758.5453);
        if (h.x < .35) continue;
        skBest = min(skBest, length(d + h - skF) / (.55 + .5 * h.y));
      }
      float skPit = 1. - smoothstep(.2, .34, skBest), skRim = smoothstep(.24, .34, skBest) - smoothstep(.34, .48, skBest);
      diffuseColor.rgb *= 1. - skPk * (.16 * skPit - .05 * skRim);
    }
  }`,
  /* skin has a soft sheen where it is drawn tight (the brow, the nose, the cheekbones): a little less rough than the matt cloth (P-17: skW
     goes over 1 on a rough skin, whose freckles and pocks are drawn the stronger: heads.ts) */
  rough: 'if (skW > .001) roughnessFactor = mix(roughnessFactor, uSkinK.z, min(skW, 1.));',
  /* the relief on the sheet's own directions, found from how the sheet runs across the pixel (as three.js does without tangents); P-16: half
     as deep on a young face, whose skin is smooth (the painting's freckles, taken as a relief, read as pits and scars on a soldier's jaw) */
  normal: `if (skW > .001) {
    /* (and a third as deep down the neck and over the jaw at the sides: the painting is drawn out there, and its pores, taken as a relief,
       read under a light from the side as notches; the lines of the years across the neck stay as they are) */
    float skNeck = max(1. - smoothstep(1.488, 1.528, vRest.y), smoothstep(.034, .056, abs(vRest.x)) * (1. - smoothstep(1.53, 1.562, vRest.y)));
    vec3 skN = textureGrad(uSkinBump, vSkinUv, skDx, skDy).xyz * 2. - 1.; skN.xy *= uSkinK.y * skW * (.5 + .5 * skAge) * (1. - .67 * skNeck);
    /* (the lines of the years: their relief's slope on the sheet, a texel each way) */
    if (skAge > .001) {
      vec2 skPx = 1. / vec2(textureSize(uSkinTone, 0)); float skH = textureGrad(uSkinTone, vSkinUv, skDx, skDy).a;
      vec2 skG = vec2(textureGrad(uSkinTone, vSkinUv + vec2(skPx.x, 0.), skDx, skDy).a - skH, textureGrad(uSkinTone, vSkinUv + vec2(0., skPx.y), skDx, skDy).a - skH);
      skN.xy -= skG * 3.5 * skW * skAge;
    }
    vec3 q1p = cross(skQ1, normal), q0p = cross(normal, skQ0);
    vec3 skT = q1p * skDx.x + q0p * skDy.x, skB = q1p * skDx.y + q0p * skDy.y;
    float skDet = max(dot(skT, skT), dot(skB, skB)), skS = skDet == 0. ? 0. : inversesqrt(skDet);
    normal = normalize(skT * (skN.x * skS) + skB * (skN.y * skS) + normal * skN.z);
  }`,
};

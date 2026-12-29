/* field3d/battery-floor.ts — the ground about a gun at work, seen from a man's height (board A-37, the descent's last stop): the floor the crew
   has trodden bare, its clods and the prints of boots, the two ruts the wheels cut in recoil, the ragged edge where the trampled earth meets the
   grass, and what the enemy's shot did to it — a pit with its rim and the clods it threw, and the furrow of a ball that grazed and went on.

   Laid over the land as the roads are (works.ts `buildRoads`: `aSide` across a strip from −1 to 1, `aWear` along it), but only a couple of
   centimetres over it and drawn a little before it along the eye's ray, so that the land's coarser grid does not cover it; the shades under
   the feet, the wheels and the trail (vignettes.ts) are drawn after it and lie on it. The relief is in the
   light only: a height field of a few centimetres whose slope, taken in metres, turns the normal, so a clod is lit on its sunward face and a
   pit is dark on the side away from the sun, as the works' earth is (works.ts `worksMaterial`). Nothing of this is a record's: the place is
   Любенков's battery, the marks on its ground are the common marks of such a ground (reconstruction).

   `aWear`: 0..1 the floor and the paths, 2..3 a pit, 4..5 a ball's furrow, 6..7 a wheel's rut. */
import * as THREE from 'three';
import { AIR_GLSL } from './common';

export function batteryFloorMaterial(shared: Record<string, THREE.IUniform>): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: shared, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    vertexShader: /* glsl */ `attribute float aSide; attribute float aWear; varying float vWear; varying float vS; varying vec3 vW;
      void main() { vWear = aWear; vS = aSide; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
        /* drawn a little before the land along the eye's own ray (the picture does not move): the land's grid is coarser than this one and
           stands a few centimetres over it on every rise, where a lift would show as a sheet floating at the eye's feet */
        vec4 v = viewMatrix * w; v.xyz *= max(.2, 1. - .16 / max(length(v.xyz), .5)); gl_Position = projectionMatrix * v; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
      uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect; uniform float uRainFilm;
      ${AIR_GLSL}
      varying float vWear; varying float vS; varying vec3 vW;
      float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
      /* one boot's print in a cell of a turned grid: a sole and a heel, dented; a cell of three holds one, those of the busy middle more */
      float boot(vec2 p, float busy) {
        vec2 cell = floor(p / .42), f = p / .42 - cell - .5;
        float r = h1(cell + 3.1);
        if (r > busy) return 0.;
        float a = 6.2832 * h1(cell + 7.7), c = cos(a), s = sin(a);
        vec2 q = mat2(c, -s, s, c) * (f + (vec2(h1(cell + 1.3), h1(cell + 5.9)) - .5) * .5) * .42;
        /* a print in wet earth has no cut edge: its wall slopes over most of its width, and its outline is torn by the clay pushed
           out of it (near, the coordinator's look of 28 Dec: «щепки с резким краем»); far off the pixel's own size softens it more */
        float e = .62 + 18. * length(fwidth(p)), torn = 1. + .22 * (n2(q * 55. + cell * 3.7) - .5);
        float sole = 1. - smoothstep(1. - e, 1., length(vec2(q.x / .05, (q.y - .035) / .1)) * torn);
        float heel = 1. - smoothstep(1. - e, 1., length(vec2(q.x / .042, (q.y + .1) / .045)) * torn);
        return max(sole, heel) * (.55 + .45 * h1(cell + 9.2));
      }
      void main() {
        float s = abs(vS), d = length(vW - uEye), near_ = 1. - smoothstep(6., 60., d);
        vec2 p = mat2(.8, .6, -.6, .8) * vW.xz;
        float fine = 1. - smoothstep(.01, .06, length(fwidth(vW.xz)));
        float clay = n2(p * 1.3), lump = n2(p * 4.6 + n2(p * 2.1)) - .5, rough = n2(p * 11.3 + clay * 1.7) - .5, grain = n2(p * 27.) - .5;
        /* the trodden floor: bare earth with the grass crushed into it, damp and dark where it is beaten hardest */
        vec3 c = mix(vec3(.37, .31, .23), vec3(.31, .29, .19), smoothstep(.3, .8, clay)) * (.86 + .26 * clay);
        float h = .022 * lump + .009 * rough * fine + .003 * grain * fine, a = 1.;
        /* the prints' slope is taken in the world, not from the screen's 2×2 differences: those are one value over four pixels, and
           a dent of a few pixels came out as a square chip with a hard dark edge (the coordinator's look, 28 Dec) */
        vec2 printSlope = vec2(0.);
        float w = vWear;
        if (w < 1.5) {
          /* the edge where the floor meets the grass is torn, not drawn: three scales of it, and tufts of grass standing into the bare */
          float edge = s + .2 * (n2(p * .7) - .5) + .12 * (n2(p * 3.3) - .5) + .07 * (n2(p * 11.) - .5);
          a = 1. - smoothstep(.74, .9, edge);
          float tuft = smoothstep(.62, .75, n2(p * 2.6 + 4.)) * smoothstep(.35, .8, edge) + smoothstep(.8, .9, n2(p * 6.1 + 1.)) * .55;
          c = mix(c, vec3(.33, .37, .18) * (.8 + .5 * n2(p * 9.)), clamp(tuft, 0., 1.) * .85);
          a *= 1. - .55 * clamp(tuft, 0., 1.) * smoothstep(.55, .85, edge);
          /* the ends of a strip go out as its sides do, torn and slow: a strip is a trodden place, never a cut rectangle */
          float ends = .2 * (n2(p * .8 + 3.) - .5) + .08 * (n2(p * 4.2) - .5);
          a *= smoothstep(.0, .24, w + ends) * (1. - smoothstep(.76, 1., w - ends));
          /* the prints of the boots: many where the crew works (the middle of the floor), few out towards the grass */
          float trod = (.85 - .6 * smoothstep(.15, .75, s)) * (.3 + .7 * smoothstep(.3, .7, n2(p * .33 + 7.)));
          float k = near_ * fine, b0 = boot(vW.xz, trod), prints = b0 * k;
          printSlope = -.02 * k * vec2(boot(vW.xz + vec2(.008, 0.), trod) - b0, boot(vW.xz + vec2(0., .008), trod) - b0) / .008;
          c *= 1. - .2 * prints;
          /* clods kicked loose, a little lighter on top where they dry */
          /* (a round lump: its edge eased over most of its width, its slope taken in the world as the prints' is) */
          float c0 = n2(p * 7.4 + 11.), clod = smoothstep(.7, .93, c0) * near_;
          vec2 pe = mat2(.8, .6, -.6, .8) * vec2(.008, 0.), pn = mat2(.8, .6, -.6, .8) * vec2(0., .008);
          printSlope += .03 * near_ * vec2(smoothstep(.7, .93, n2((p + pe) * 7.4 + 11.)) - smoothstep(.7, .93, c0), smoothstep(.7, .93, n2((p + pn) * 7.4 + 11.)) - smoothstep(.7, .93, c0)) / .008;
          c *= 1. + .2 * clod;
        } else if (w > 5.5) {
          /* a wheel's rut: an iron tyre cut it, the earth pressed up and dried pale at its lips, the groove polished dark by the tyre */
          float t = w - 6., x = vS + .1 * (n2(p * 2.) - .5);
          float bottom = 1. - smoothstep(.0, .45, abs(x)), lip = smoothstep(.4, .62, abs(x)) * (1. - smoothstep(.7, .95, abs(x)));
          h = -.07 * bottom + .03 * lip + .006 * rough;
          c = mix(c, vec3(.16, .12, .085), bottom * .85);
          c = mix(c, vec3(.56, .47, .34) * (.9 + .2 * clay), lip * .75);
          a = (1. - smoothstep(.85, 1., abs(x))) * smoothstep(0., .06, t) * (1. - smoothstep(.9, 1., t)) * (.55 + .45 * smoothstep(.25, .6, n2(p * 1.1 + 5.)));
        } else {
          /* a pit (2..3) or a ball's furrow (4..5): a bowl, its rim of earth thrown up, and outside the rim the clods it threw, fewer outwards */
          bool furrow = w > 3.5;
          float t = w - (furrow ? 4. : 2.), chip = n2(p * 3.7) - .5;
          float along = furrow ? 2. * t - 1. : 2. * t - 1., across = vS * (furrow ? 1. : 1.);
          float r = furrow ? length(vec2(across * 1.25 / (.45 + .55 * (1. - t)), along * .25)) : length(vec2(across, along));
          r += .12 * chip + .05 * rough;
          float bowl = 1. - smoothstep(.0, .5, r), rim = smoothstep(.36, .52, r) * (1. - smoothstep(.55, .74, r)), out_ = smoothstep(.6, .75, r) * (1. - smoothstep(.85, 1., r));
          float thrown = out_ * smoothstep(.62, .8, n2(p * 5.3 + 2.)) + rim * .4;
          h = -.32 * bowl * bowl * (furrow ? 1. - .7 * t : 1.) + .07 * rim + .04 * thrown + .01 * rough;
          /* the earth inside is the fresh subsoil, darker and wet; the rim and the clods are the dry top earth turned over, paler than the floor */
          c = mix(vec3(.5, .41, .28), vec3(.15, .11, .075), bowl) * (1. + .3 * chip);
          c = mix(c, vec3(.66, .55, .38), thrown * .85);
          a = 1. - smoothstep(.82, 1., r);
          a *= max(1. - out_ * .8, thrown);
          if (furrow) a *= smoothstep(0., .05, t) * (1. - smoothstep(.9, 1., t));
        }
        /* the relief in metres: its slope turns the normal (the works' way) */
        vec3 n = vec3(0., 1., 0.), dx = dFdx(vW), dy = dFdy(vW);
        vec3 rx = cross(dy, n), ry = cross(n, dx);
        float area = dot(dx, rx);
        vec3 grad = (rx * dFdx(h) + ry * dFdy(h)) * sign(area) / max(1e-8, abs(area));
        grad.xz += printSlope;
        n = normalize(n - clamp(grad, vec3(-.9), vec3(.9)));
        float lit = 1.;
        if (uShadeOn > .5) { vec2 sz = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + .5) / sz).r; }
        lit *= sunShadow(vW + vec3(0., .15, 0.));
        float sun = max(dot(n, uSun), 0.) / max(uSun.y, .08), sky = .62 + .38 * n.y;
        /* in a pit the wall that faces the eye takes the sky's light and the near one is in its own shade: the bowl reads as a bowl under a grey sky too */
        if (w > 1.5 && w < 5.5) { vec3 v = normalize(uEye - vW); sky *= .7 + 1.6 * max(dot(n, v) - dot(vec3(0., 1., 0.), v) * .8, 0.); }
        vec3 col = c * (mix(uGround, uSky, .75) * .85 * sky + uSunColour * max(uSun.y, 0.) * .6 * lit * sun / max(uSun.y, .08) * .55);
        col *= 1. - .1 * uRainFilm;
        gl_FragColor = vec4(inAir(col, vW, d), clamp(a, 0., 1.) * .96);
      }`,
  });
}

/** The strips as a fine grid over the land (a vertex every `step` metres along and across, each set on the land's own height, works'
 *  floors and ramparts included), not as the roads' long quads: a floor 26 m wide laid on its four corners would pass under the work it
 *  stands in. `kind`: 0 the floor and the paths, 'shot' pits (2) and furrows (4, under a metre wide), 'rut' a wheel's rut (6). */
export function batteryStrips(g: { heightAt(x: number, z: number): number }, strips: readonly { pts: { x: number; z: number }[]; width: number }[], kind: 0 | 'shot' | 'rut', lift = 0.02, step = 0.6): THREE.BufferGeometry {
  const pos: number[] = [], side: number[] = [], wear: number[] = [], idx: number[] = [];
  for (const r of strips) {
    const offset = kind === 'rut' ? 6 : kind === 'shot' ? (r.width < 1.3 ? 4 : 2) : 0;
    const total = r.pts.slice(1).reduce((a, b, k) => a + Math.hypot(b.x - r.pts[k]!.x, b.z - r.pts[k]!.z), 0) || 1;
    let run = 0;
    for (let k = 0; k < r.pts.length - 1; k++) {
      const a = r.pts[k]!, b = r.pts[k + 1]!, len = Math.hypot(b.x - a.x, b.z - a.z) || 1, nx = -(b.z - a.z) / len, nz = (b.x - a.x) / len, w = r.width / 2;
      const along = Math.max(1, Math.ceil(len / step)), across = Math.max(2, Math.ceil(r.width / step)), base = pos.length / 3;
      for (let i = 0; i <= along; i++) for (let j = 0; j <= across; j++) {
        const u = i / along, s = (j / across) * 2 - 1, x = a.x + (b.x - a.x) * u + nx * w * s, z = a.z + (b.z - a.z) * u + nz * w * s;
        pos.push(x, g.heightAt(x, z) + lift, z); side.push(s); wear.push(offset + (run + len * u) / total);
      }
      for (let i = 0; i < along; i++) for (let j = 0; j < across; j++) {
        const q = base + i * (across + 1) + j;
        /* wound to face up (seen from above, counter-clockwise), as the land is */
        idx.push(q, q + 1, q + across + 1, q + 1, q + across + 2, q + across + 1);
      }
      run += len;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1));
  geo.setAttribute('aWear', new THREE.Float32BufferAttribute(wear, 1));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  return geo;
}

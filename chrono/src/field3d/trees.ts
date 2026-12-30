/* field3d/trees.ts — the woods near the eye, tree by tree; and the grass and stubble at a man's feet.

   Trees. Where the cover (field3d/cover.ts) has wood, each grid cell gets its trees at places and of kinds drawn from the cell's
   own number, so a tree stands in the same place whichever way the eye came. Spruce, birch, pine, aspen and oak in the shares
   of a mixed wood of the Moscow–Smolensk border; bushes on the ravines' sides, willows and birches by yards and brooks; heights
   by kind. All of it «реконструкция»: no forest survey of 1812 is used. Each tree is one quad turned to the eye, its shape and
   its light made in the fragment shader (crown by kind, clumps of leaves, a birch's white bark, the low sun through the edge).
   Only trees within `radius` of the eye are listed; beyond it the land raises the wood's canopy (TERRAIN_VS). One draw call.
   Round a man on foot the same trees stand in the round (field3d/neartrees.ts) and the quads give way to them dot by dot.

   Grass. A square of tufts round the eye, snapped to a fixed grid of the land, so a tuft does not swim as the eye moves. What a
   tuft is depends on the ground under it: stubble on the reaped rye, standing oats to the knee, aftergrass in the meadows, a few
   shoots on the ploughed field, long grass on the balks. It sways with the battle's time. One draw call. */
import * as THREE from 'three';
import { AIR_GLSL } from './common';
import { BrookWindow, type Near } from './brook';
import { STRIP_GLSL, type Cover } from './cover';
import type { Ground } from './ground';
import { NOISE, OPEN_TONE_GLSL } from './materials';
import { bushOf, bushTall, type Bush, clearOf, clumpsAt, type Dead, deadOf, LEAN_GLSL, LOW, type Place, standOf, underOf } from './shared/stand';
import { type Block, block } from './shared/elbowroom';

export const GROUND_GLSL = /* glsl */ `
uniform sampler2D uHeight; uniform vec4 uHRect; uniform float uCurve;
float hAt(ivec2 c) { return texelFetch(uHeight, c, 0).r; }
float ground(vec2 xz) {
  vec2 size = vec2(textureSize(uHeight, 0));
  vec2 g = clamp((xz - uHRect.xy) / uHRect.zw, vec2(0.0), size - 1.001);
  vec2 i = floor(g), f = g - i;
  ivec2 c = ivec2(i);
  float h00 = hAt(c), h10 = hAt(c + ivec2(1, 0)), h01 = hAt(c + ivec2(0, 1)), h11 = hAt(c + ivec2(1, 1));
  float h = f.x + f.y < 1.0 ? h00 + (h10 - h00) * f.x + (h01 - h00) * f.y : h11 + (h01 - h11) * (1.0 - f.x) + (h10 - h11) * (1.0 - f.y);
  return h - uCurve * dot(xz, xz);
}`;

const SPRUCE_FOOT = /* glsl */ `/* the share of a spruce's height that has no boughs, in a wood */
float spruceFoot(float seed) { return 0.05 + 0.13 * fract(seed * 7.31); }`;

/** which share of a tree is drawn in the round at its distance from the eye (0: the quad alone), and the grain by which one gives way
 *  to the other: the same numbers in both shaders, so every dot of the screen belongs to one of the two */
export const NEAR_GLSL = /* glsl */ `
uniform vec2 uNear;
float nearShare(vec2 at, float seed, vec3 eye) {
  if (uNear.y <= 0.0) return 0.0;
  float turns = mix(uNear.x, uNear.y - 4.0, fract(seed * 53.7));
  return 1.0 - smoothstep(turns, turns + 4.0, length(vec3(at.x, ground(at) + 1.7, at.y) - eye));
}
${SPRUCE_FOOT}`;
export const GRAIN_GLSL = /* glsl */ `float grain(vec2 px) { return fract(52.9829189 * fract(dot(px, vec2(0.06711056, 0.00583715)))); }`;
export const LIGHT_GLSL = /* glsl */ `
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
uniform sampler2D uShade; uniform float uShadeOn;
${AIR_GLSL}
float sunlit(vec2 xz) {
  if (uShadeOn < 0.5) return 1.0;
  vec2 size = vec2(textureSize(uShade, 0));
  return texture(uShade, ((xz - uHRect.xy) / uHRect.zw + 0.5) / size).r;
}`;

/* kinds: 0 spruce, 1 pine, 2 birch, 3 aspen, 4 oak, 5 bush/willow */
const TREE_VS = /* glsl */ `
${GROUND_GLSL}
uniform vec3 uEye; uniform float uTreeR;
${NEAR_GLSL}
attribute vec4 aTree;
${LEAN_GLSL}
varying float vYoung; varying float vBole; varying float vNear; varying vec2 vUv; varying float vKind; varying float vSeed; varying vec3 vW; varying vec3 vRight; varying vec3 vUp; varying vec3 vTo;
void main() {
  float kind = floor(aTree.w), seed = fract(aTree.w);
  vec2 xz = aTree.xy;
  /* a young tree under the canopy: listed with its height below nought, there only round the eye */
  vYoung = aTree.z < 0.0 ? 1.0 : 0.0;
  float low = vYoung > 0.5 ? lowStands(length(vec3(xz.x, ground(xz), xz.y) - uEye)) : 1.0;
  if (low <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float H = abs(aTree.z) * low * (1.0 - smoothstep(uTreeR * 0.86, uTreeR, length(xz - uEye.xz)));
  float W = H * (kind < 0.5 ? 0.36 : kind < 1.5 ? 0.46 : kind < 2.5 ? 0.52 : kind < 3.5 ? 0.42 : kind < 4.5 ? 0.78 : 1.15) * broadOf(seed);
  vBole = girthOf(kind, H) * stoutOf(kind, seed) * H / max(W, 0.01);   /* the trunk's half-breadth, a share of the quad's: the near tree's */
  vec3 base = vec3(xz.x, ground(xz) - 0.25, xz.y);
  vec3 to = uEye - base;
  float L = max(length(to), 1.0);
  vec3 f = to / L;
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), f) + vec3(1e-5, 0.0, 0.0));
  vec3 upB = normalize(cross(f, right));
  /* turned round its trunk to the eye; seen from high above, leaning back so it still shows its crown */
  vec3 up = normalize(mix(vec3(0.0, 1.0, 0.0), upB, smoothstep(0.35, 0.9, f.y)));
  vec3 p = base + right * position.x * W + up * position.y * H;
  /* it leans the way it leans in the round (shared/stand.ts), from whichever side it is seen */
  p.xz += leanOf(kind, seed) * position.y * H;
  vUv = vec2(position.x, position.y);
  vNear = nearShare(xz, seed, uEye);
  if (vNear >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vKind = kind; vSeed = seed; vW = p; vRight = right; vUp = up; vTo = f;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;

const TREE_FS = /* glsl */ `
uniform vec4 uHRect; uniform vec2 uFoliage;   /* how far the autumn has come; 1 the leaves are down (core/season.ts) */
${LIGHT_GLSL}
${GRAIN_GLSL}
${SPRUCE_FOOT}
varying float vYoung; varying float vBole; varying float vNear; varying vec2 vUv; varying float vKind; varying float vSeed; varying vec3 vW; varying vec3 vRight; varying vec3 vUp; varying vec3 vTo;
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
void main() {
  if (vNear > 0.0 && grain(gl_FragCoord.xy) <= vNear) discard;
#ifdef WINTER_SQUARE
  float bare = 1.0;
#else
  float bare = uFoliage.y;
#endif
  float x = vUv.x, y = vUv.y, k = vKind, s = vSeed;
  /* the crown: its half-width at this height, as a share of the quad's half-width, by kind */
  float lo, hw, cy;
  if (k < 0.5) {            /* spruce: a cone of drooping tiers down to the ground */
    lo = spruceFoot(s); if (vYoung > 0.5) lo = 0.01; float t = clamp((y - lo) / (1.0 - lo), 0.0, 1.0);
    hw = pow(1.0 - t, 0.95) * (0.78 + 0.22 * fract(y * (11.0 + s * 4.0) + s)); cy = 0.4;
  } else if (k < 1.5) {     /* pine: a tall bare trunk, a flat, broken crown */
    lo = 0.55 + s * 0.1; float t = clamp((y - lo) / (1.0 - lo), 0.0, 1.0);
    /* plates of needles one above another, each side its own */
    float plate = fract(t * (2.6 + 1.2 * s) + s * 5.0 + (x > 0.0 ? 0.45 : 0.0));
    hw = pow(max(0.0, 1.0 - pow(abs(1.7 * t - 0.75), 2.2)), 0.6) * (0.75 + 0.25 * n2(vec2(y * 9.0, s * 9.0))) * (0.42 + 0.62 * smoothstep(0.0, 0.35, plate) * (1.0 - smoothstep(0.7, 1.0, plate))); cy = 0.8;
  } else if (k < 2.5) {     /* birch: an ovoid crown, narrow at the top, drooping twigs */
    lo = 0.28 + s * 0.1; float t = clamp((y - lo) / (1.0 - lo), 0.0, 1.0);
    hw = sqrt(max(0.0, 1.0 - pow(2.0 * t - 1.0, 2.0))) * (1.0 - t * 0.35) * (1.0 - 0.4 * smoothstep(0.6, 1.0, t)); cy = 0.65;
  } else if (k < 3.5) {     /* aspen: a narrow crown */
    lo = 0.35; float t = clamp((y - lo) / (1.0 - lo), 0.0, 1.0);
    hw = sqrt(max(0.0, 1.0 - pow(2.0 * t - 1.0, 2.0))) * 0.8 * (1.0 - 0.45 * smoothstep(0.5, 1.0, t)); cy = 0.68;
  } else if (k < 4.5) {     /* oak: broad and round */
    lo = 0.22; float t = clamp((y - lo) / (0.97 - lo), 0.0, 1.0);
    hw = sqrt(max(0.0, 1.0 - pow(2.0 * t - 1.0, 2.0))); cy = 0.6;
  } else {                  /* a bush */
    lo = 0.0; float t = clamp(y / 0.95, 0.0, 1.0);
    hw = sqrt(max(0.0, 1.0 - pow(1.6 * t - 0.6, 2.0))); cy = 0.45;
  }
  // The tree leans in the world (TREE_VS), not on the screen. Break the outline
  // into lobes at two scales, retaining the species' underlying shape.
  x -= .018*sin(y*9.+s*21.)*y;
  float r = abs(x) / 0.5;
  /* no two crowns alike: lobes along the height, clumps of leaves that fray the outline, gaps where the sky shows through */
  hw *= 0.8 + 0.34 * n2(vec2(y * 5.0 + s * 13.0, s * 7.0 + (x > 0.0 ? 3.0 : 0.0)));
  if (k > 1.5) {
    /* L-106: a crown is a few great boughs of leaf, not an egg: lobes round its middle, each tree its own */
    float round_ = atan(x * 1.6, y - cy) + s * 6.2832;
    hw *= .74 + .34 * n2(vec2(round_ * 1.9 + s * 43., s * 17.)) + .2 * n2(vec2(round_ * 4.7 + s * 71., s * 29.));
  }
  vec2 q = vec2(x * 7.0, y * (k < 0.5 ? 14.0 : 9.0)) + s * 31.0;
  float clump = n2(q) * 0.5 + n2(q * 2.3) * 0.3 + n2(q * 5.1) * 0.2;
  float detail = 1.-smoothstep(.15,.89,length(fwidth(q)));
  float tuft = mix(.5,n2(q*6.7 + clump*3.1),detail);
  float edge = hw * (.37 + .78*clump + .16*tuft);
  float crown = 1.-smoothstep(edge-.062,edge+.042,r);
  if (k < 1.5) {
    /* L-91. The same lowest whorl as the near spruce. Its tips hang lower
       than the limbs at the trunk. Break each side up in tree coordinates:
       the windows stay with their branches as the eye passes the tree. */
    float sweep = k < .5 ? .093 : .047;
    float reach = r / max(.18,hw);
    float lift = y - lo + sweep*(r-.68) + .062*(clump-.46) + .026*(tuft-.5);
    float whorl = fract(lift*(9.+4.*s) + .20*step(0.,x));
    float spray = 1. - abs(2.*whorl-1.);
    float gap = .13 + .33*smoothstep(.14,1.,reach) + .07*(1.-smoothstep(.0,.16,lift));
    float needles = .5 + .61*(clump-.5) + .29*(tuft-.5) + .54*(spray-.49);
    crown *= smoothstep(-.023,.024,lift);
    crown *= mix(1.,smoothstep(gap-.11,gap+.11,needles),detail);
    crown *= 1.-smoothstep(.90,1.,abs(vUv.x)*2.);
  } else {
    /* the lowest boughs hang each at its own height: no ruled edge under a crown */
    crown *= smoothstep(-.012,.02, y - lo + .02 + .2*(clump-.56) + .05*(tuft-.5) - .05*n2(vec2(x*16. + s*37., s*7.)));
  }
  if (k > 1.5 && k < 4.5 && r < hw*.8)
    crown *= smoothstep(.08,.23,n2(q*1.6+7.) + .26*(tuft-.4));
  /* the leaves are down: boughs going up and out of the trunk, finer and finer, the twigs a brown haze round them */
  if (k > 1.5 && bare > 0.5) {
    /* a leader through the crown, limbs leaving it one above another to either side, each with two forks; then the fine twigs */
    float side = x > 0. ? 1. : 0., out_ = abs(x) * 2.0, px = fwidth(y), wood = 1e3, first = k > 4.5 ? .02 : lo * .85;
    for (int i = 0; i < 7; i++) {
      float f = float(i), r1 = h1(vec2(f + s*57., side)), r2 = h1(vec2(f*3.1 + side, s*83.));
      float y0 = first + (f + .15 + .7*r1) / 7. * (.86 - first), rise = mix(.34, .85, r2) * (k > 4.5 ? 1.3 : 1.), reach = max(.12, hw * (.75 + .3*r1));
      float at_ = y0 + out_*rise*(.62 + .38*out_/reach), thick = .0085*(1. - .78*min(out_/reach, 1.))*(1.2 - .6*y0);
      if (out_ < reach) wood = min(wood, abs(y - at_)*.8 - thick);
      float o1 = reach*(.28 + .2*r2), o2 = reach*(.5 + .2*r1), b1 = out_ - o1, b2 = out_ - o2;
      if (b1 > 0. && b1 < reach*.5) wood = min(wood, abs(y - (y0 + o1*rise*.75 + b1*(rise + .75)))*.65 - thick*.55);
      if (b2 > 0. && b2 < reach*.45) wood = min(wood, abs(y - (y0 + o2*rise*.85 + b2*max(rise - .42, .02)))*.95 - thick*.5);
    }
    float bough = 1. - smoothstep(px*.2, px*1.3 + .0012, wood);
    /* the twigs: a haze of fine strokes running out and up, thinner towards the crown's edge, melting into its mean afar */
    vec2 dir = vec2(out_*.6 - y, out_ + y*.45);
    float strokes = n2(vec2(dir.x*95. + side*13. + s*41., dir.y*11.)) * .6 + n2(vec2((y + out_*.2)*120. + s*17., (out_ - y*.3)*14.)) * .4;
    float inside = y > lo*.9 ? 1.-smoothstep(hw*.7, hw*1.08, r + .16*(n2(vec2(y*31., side*7. + s*9.)) - .5)) : 0.;
    float fine = mix(.47, smoothstep(.5, .66, strokes), detail);
    float leader = 1. - smoothstep(.5, 1., abs(x) / max(.02*(1.02 - y), px));
    crown = max(max(bough * step(first, y), leader * step(y, .95)), inside * fine);
  }
  /* the trunk */
  float tw = max(vBole * (1.-.74*y), .5*fwidth(x));
  float trunk = k < 4.5 ? (1.-smoothstep(tw*.8,tw*1.05,abs(x)))*step(y,k < .5 ? .25 : k < 1.5 ? .95 : cy) : 0.;
  float a = max(crown, trunk);
  if (a < 0.4) discard;
  /* the crown's own shape for its light: a sphere-ish normal from the quad */
  float nx = clamp(x / max(hw * 0.5, 0.05), -1.0, 1.0);
  float ny = clamp((y - cy) / 0.45, -1.0, 1.0);
  vec3 n = normalize(vRight * nx * 0.9 + vUp * ny * 0.55 + vTo * sqrt(max(0.05, 1.0 - nx * nx * 0.8)));
  vec3 leaf = k < 0.5 ? vec3(0.11, 0.18, 0.12) : k < 1.5 ? vec3(0.19, 0.26, 0.15) : k < 2.5 ? vec3(0.32, 0.41, 0.18)
            : k < 3.5 ? vec3(0.29, 0.37, 0.17) : k < 4.5 ? vec3(0.22, 0.30, 0.14) : vec3(0.26, 0.33, 0.17);
  /* some birches and aspens turning in early September, all by the end of the autumn, the oaks later and browner */
  if (k > 1.5 && k < 3.5) leaf = mix(leaf, vec3(0.62, 0.55, 0.20), step(1.0 - max(0.06, 1.1 * uFoliage.x), h1(vec2(s, 3.0))) * (0.5 + 0.5 * n2(q * 0.7)));
  else if (k > 3.5) leaf = mix(leaf, vec3(0.45, 0.34, 0.16), smoothstep(0.35, 1.0, uFoliage.x));
  leaf *= (.7+.91*clump*clump)*(.79+.42*tuft);
  n = normalize(n + vRight*(tuft-.5)*.61 + vUp*(clump-.4)*.74);
  /* L-106: every bunch of leaves has its lit side and its shaded one: the same relief read a step towards the sun */
  vec2 toSun = vec2(dot(vRight, uSun), dot(vUp, uSun)); toSun /= max(length(toSun), .35);
  vec2 at_ = q + (tuft - .5) * vec2(1.1, .7), far_ = at_ + toSun * .2;   /* frayed by the leaves, so that no round lump shows */
  float relief = (n2(at_*2.3+5.)*.5 + n2(at_*5.7+9.)*.5) - (n2(far_*2.3+5.)*.5 + n2(far_*5.7+9.)*.5);
  leaf *= 1. + clamp(relief*1.1, -.3, .36) * (1.-smoothstep(.1,.42,length(fwidth(q)))) * (k < 1.5 ? .5 : 1.);
  if (crown <= .5) { float rx = clamp(x/tw, -1., 1.); n = normalize(vRight*rx + vTo*sqrt(max(.04, 1.-rx*rx))); }   /* a trunk is round */
  vec3 bark = k > 1.5 && k < 2.5 ? mix(vec3(0.86, 0.85, 0.80), vec3(0.12, 0.11, 0.10), mix(.24, max(smoothstep(.66, .74, n2(vec2(x / tw * 1.3 + s * 19., y * 95.0 + s * 9.0))), 1. - smoothstep(.02, .075, y + .03*n2(vec2(x / tw * 2., s * 5.)))), detail))
            : k > 0.5 && k < 1.5 ? mix(vec3(0.33, 0.24, 0.17), vec3(0.62, 0.38, 0.22), smoothstep(0.3, 0.55, y)) : vec3(0.27, 0.24, 0.21);
  if (k > 1.5 && bare > 0.5) leaf = vec3(.27,.225,.19)*(.8+.4*tuft);
#ifdef WINTER_SQUARE
  /* wood and twigs, a line of snow on their upper side; the fir keeps its needles under snow */
  if (k > 1.5) { leaf = mix(leaf, vec3(.8,.86,.93), .34*smoothstep(.5,.8,n2(q*3.3+11.))); }
  else leaf = mix(leaf, vec3(.8,.86,.93), smoothstep(.38,.66,clump+.25*tuft-.1));
#endif
  vec3 base = crown > 0.5 ? leaf : bark;
  float lit = sunlit(vW.xz) * sunShadow(vW + uSun * 2.5);
  float sun = max(dot(n, uSun), 0.0);
  /* the low sun through the crown's edge, when the eye looks towards it */
  float through = pow(max(dot(-vTo, uSun), 0.0), 4.0) * (1.0 - clump) * crown * 0.8;
  float inner = mix(.77, 1., smoothstep(.08, .85, r));
  vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5) * (1.0 + 0.4 * (1.0 - smoothstep(20.0, 90.0, length(vW - uEye))));
  float fringe = smoothstep(.26,.85,r+.45*clump) * crown;
  vec3 col = base * (amb * inner + uSunColour * (sun*.89 + through) * lit);
  col += leaf * uSunColour * fringe * (.18+.43*max(0.,dot(vRight*nx,uSun))) * lit;
  col = inAir(col, vW, length(vW - uEye));
  gl_FragColor = vec4(col, smoothstep(0.4, 0.7, a));
}`;

/** A deterministic hash of two integers to 0..1 */
const hash = (a: number, b: number): number => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };

/** how many trees a cell of the ground has, by the share of wood on it: about one in six metres and a half each way */
const treesOn = (w: number, cell: number): number => (w > 0.3 ? Math.round(Math.min(1, (w - 0.3) / 0.5) * (cell / 42)) : 0);

export class Trees {
  readonly mesh: THREE.Mesh;
  private readonly geometry = new THREE.InstancedBufferGeometry();
  private attr: THREE.InstancedBufferAttribute;
  // Keep the previous disc readable in aTree while building its successor.
  // Reuse the staging space on subsequent crossings, including rewinds.
  private staging = new Float32Array(4 * 4096);
  private spareSpans?: Int32Array;
  private readonly places: Place[] = [];
  private grow(min: number): Float32Array<ArrayBuffer> {
    const next = new Float32Array(Math.max(min, 2 * this.staging.length));
    next.set(this.staging);
    return this.staging = next;
  }
  private readonly at = new THREE.Vector2(1e9, 1e9);
  // Offsets in the current instance attribute, including the cells that yielded
  // no trees. Only the last window is retained, regardless of the trip length.
  private cells?: { i0: number; j0: number; i1: number; j1: number; spans: Int32Array };
  readonly uniforms: Record<string, THREE.IUniform>;
  count = 0;
  /** the trees listed now, four numbers each — x, z, height (a young tree's under the canopy below nought), kind + its own number — and how many times they were listed */
  get list(): Float32Array { return this.attr.array as Float32Array; }
  listed = 0;

  constructor(private readonly g: Ground, private readonly cover: Cover, shared: Record<string, THREE.IUniform>, public radius = 1100) {
    this.geometry.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    this.geometry.setIndex([0, 1, 2, 0, 2, 3]);
    this.attr = new THREE.InstancedBufferAttribute(new Float32Array(4 * 4096), 4);
    this.geometry.setAttribute('aTree', this.attr);
    this.geometry.instanceCount = 0;
    this.uniforms = { ...shared, uTreeR: { value: radius }, uNear: { value: new THREE.Vector2() }, uFoliage: shared.uFoliage ?? { value: new THREE.Vector2() } };
    this.mesh = new THREE.Mesh(this.geometry, new THREE.ShaderMaterial({
      vertexShader: TREE_VS, fragmentShader: TREE_FS, uniforms: this.uniforms, side: THREE.DoubleSide, alphaToCoverage: true,
    }));
    this.mesh.frustumCulled = false;
  }

  /** L-107: ground where troops stand or pass at some hour (crowd.ts underTrees): no fallen trunk lies there */
  trodden: ((b: Block) => boolean) | null = null;
  /** L-135: ground where a body of troops stands: no bush grows among its ranks */
  taken: ((b: Block) => boolean) | null = null;
  /** what has fallen in the woods within `R` metres of a place: cell by cell, so it lies there at every coming */
  fallenRound(x: number, z: number, R: number): Dead[] {
    const g = this.g, c = this.cover, out: Dead[] = [], cell = g.dx * g.dz;
    for (let j = Math.max(1, Math.floor((z - R - g.z0) / g.dz)); j <= Math.min(g.rows - 2, Math.ceil((z + R - g.z0) / g.dz)); j++)
      for (let i = Math.max(1, Math.floor((x - R - g.x0) / g.dx)); i <= Math.min(g.cols - 2, Math.ceil((x + R - g.x0) / g.dx)); i++) {
        const k = j * g.cols + i, n = treesOn(c.wood[k]!, cell); if (!n) continue;
        const cx = g.x0 + i * g.dx, cz = g.z0 + j * g.dz;
        standOf(k, n, cx, cz, g.dx, g.dz, this.places);
        for (const d of deadOf(k, n, this.places, cx, cz, g.dx, g.dz)) {
          const s = Math.sin(d.yaw), e = -Math.cos(d.yaw), clear = (u: number): boolean => { const X = d.x + s * u, Z = d.z + e * u; return !(g.waterAt(X, Z) > 0.4) && !(g.brooks && g.brooks.near(X, Z) < 1.5) && !(g.lanes && g.lanes.near(X, Z) < 1.5); };
          if (Math.hypot(d.x - x, d.z - z) > R || !clear(0) || !clear(d.long * 0.5) || !clear(d.long)) continue;
          if (this.trodden?.(block(d.x + (s * d.long) / 2, d.z + (e * d.long) / 2, d.yaw, 0.9, d.long / 2 + 0.9))) continue;
          out.push(d);
        }
      }
    return out;
  }

  /** Sets how far from the eye trees stand as trees (the land raises the canopy beyond); lists them again. */
  setRadius(r: number): void { this.radius = r; this.uniforms.uTreeR!.value = r; this.at.set(1e9, 1e9); this.cells = undefined; }

  /** Lists the trees round the eye again when it crosses into another square of 140 m: the list is the square's, so the same
   *  place of the eye always stands among the same trees, however the camera came there (a film rewound shows the same frame). */
  update(eye: THREE.Vector3): void {
    const g = this.g, c = this.cover, R = this.radius + 120;
    const ax = Math.round(eye.x / 140) * 140, az = Math.round(eye.z / 140) * 140;
    if (ax === this.at.x && az === this.at.y) return;
    this.at.set(ax, az);
    const at = { x: ax, z: az };
    let out = this.staging, used = 0;
    const i0 = Math.max(1, Math.floor((at.x - R - g.x0) / g.dx)), i1 = Math.min(g.cols - 2, Math.ceil((at.x + R - g.x0) / g.dx));
    const j0 = Math.max(1, Math.floor((at.z - R - g.z0) / g.dz)), j1 = Math.min(g.rows - 2, Math.ceil((at.z + R - g.z0) / g.dz));
    const old = this.cells, list = this.list;
    const width = Math.max(0, i1 - i0 + 1);
    const need = 3 * width * Math.max(0, j1 - j0 + 1);
    const spans = this.spareSpans && this.spareSpans.length >= need ? this.spareSpans.fill(0, 0, need) : new Int32Array(need);
    this.spareSpans = old?.spans;
    const cell = g.dx * g.dz, wet = (x: number, z: number, off: number): boolean => g.waterAt(x, z) > 0.4 || !!(g.brooks && g.brooks.near(x, z) < 0.8) || !!(g.lanes && g.lanes.near(x, z) < off);
    const among = (b: Bush, r: number): boolean => !!this.taken?.(block(b.x, b.z, 0, r, r));
    const slope = (b: Bush): boolean => c.at(c.shrub, b.x, b.z) > 0.3 && c.at(c.wood, b.x, b.z) < 0.3 && !wet(b.x, b.z, 2.2);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * g.cols + i, cx = g.x0 + i * g.dx, cz = g.z0 + j * g.dz;
      if (Math.hypot(cx - at.x, cz - at.z) > R) continue;
      // Reuse the intersection of the two discs in exactly the original
      // row and cell order. Zero means outside the disc, hence start + 1.
      const slot = 3 * ((j - j0) * width + i - i0), low = Math.hypot(cx - at.x, cz - at.z) <= LOW.cells ? 1 : 0;
      spans[slot] = used + 1; spans[slot + 2] = low;
      if (old && i >= old.i0 && i <= old.i1 && j >= old.j0 && j <= old.j1) {
        const prev = 3 * ((j - old.j0) * (old.i1 - old.i0 + 1) + i - old.i0);
        const start = old.spans[prev]! - 1;
        // The undergrowth is listed near the eye alone: a cell that gains or loses it is listed afresh.
        if (start >= 0 && old.spans[prev + 2] === low) {
          const length = old.spans[prev + 1]!;
          if (used + length > out.length) out = this.grow(used + length);
          for (let p = start; p < start + length; p++) out[used++] = list[p]!;
          spans[slot + 1] = length;
          continue;
        }
      }
      const w = c.wood[k]!, sh = c.shrub[k]! * (1 - w), y = c.yard[k]!, m = c.meadow[k]! * (1 - w);
      /* trees in a wood about 6.5 m apart; bushes on the slopes; a few trees by the yards and the brooks */
      const nWood = treesOn(w, cell);
      const nBush = Math.round(sh * sh * (3 + 4 * (0.5 + 0.5 * Math.sin(cx * 0.017 + cz * 0.009))));
      /* young birch and aspen in the shrub (the 1812 survey's «other wood»): a couple a cell */
      const thicket = 0.5 + 0.5 * Math.sin(cx * 0.011 + Math.sin(cz * 0.007) * 2.1) * Math.sin(cz * 0.013 + Math.sin(cx * 0.005) * 1.7);
      const nYoung = sh > 0.55 && thicket > 0.78 && y < 0.3 ? Math.round((thicket - 0.7) * 14 * sh) : 0;
      const nYard = hash(i, j * 3.1) < y * 0.45 ? 1 : 0;
      const nBrook = hash(i * 1.7, j) < m * 0.06 ? 1 : 0;
      /* a town's orchard behind its houses (City.yardMask): two to four fruit trees a cell, low and round */
      const gd = c.garden ? c.garden[k]! : 0, nGarden = gd > 0.5 ? 2 + Math.floor(hash(i * 2.3, j * 1.13) * 3) : 0;
      const total = nWood + nBush + nYoung + nYard + nBrook + nGarden;
      if (!total) continue;
      let bush: Bush = { x: cx, z: cz, out: 0 }, broken = false;
      if (nBush + nYoung) clumpsAt(cx, cz, g.dx, g.dz);
      standOf(k, nWood, cx, cz, g.dx, g.dz, this.places);
      for (let t = 0; t < total; t++) {
        const r1 = t < nWood ? 0 : hash(k, t * 1.31), r2 = t < nWood ? 0 : hash(t * 2.17, k), r3 = t < nWood ? this.places[t]!.lot : hash(k * 0.37, t + 7.7);
        let x: number, z: number;
        if (t < nWood) { x = this.places[t]!.x; z = this.places[t]!.z; }
        else {
          x = cx + (r1 - 0.5) * g.dx; z = cz + (r2 - 0.5) * g.dz;
          /* L-107: bushes and what rises out of them stand in thickets; where the thicket's place is no slope of bushes, a road or water, the bush stays */
          if (t < nWood + nBush + nYoung) { bush = bushOf(k, t - nWood, x, z); if (slope(bush)) { x = bush.x; z = bush.z; } else bush.out = 0.7;
            broken = false;
            if (among({ x, z, out: 0 }, 1.6)) { const to = clearOf(k, t - nWood, { x, z, out: bush.out }, (b) => slope(b) && !among(b, 1.6)); if (to) { bush = to; x = to.x; z = to.z; } else broken = true; } }
        }
        let kind: number, height: number;
        if (t < nWood) {
          kind = r3 < 0.34 ? 0 : r3 < 0.46 ? 1 : r3 < 0.8 ? 2 : r3 < 0.9 ? 3 : 4;
          height = [22, 24, 19, 21, 17][kind]! * (0.72 + 0.5 * hash(t, k * 0.11));
        } else if (t < nWood + nBush) { kind = 5; height = broken ? 0.5 : bushTall(bush, r3); }
        else if (t < nWood + nBush + nYoung) { kind = r3 < 0.65 ? 2 : 3; height = 6 + 5 * r3; }
        else if (t >= total - nGarden) { if (!c.inOrchard(x, z)) continue; kind = 4; height = 5 + 3 * r3; }
        else { kind = r3 < 0.6 ? 2 : 5; height = kind === 2 ? 12 + 8 * r3 : 5 + 4 * r3; }
        if (wet(x, z, 1.2)) continue;   /* a town's river (field3d/river.ts), a field's brook (field3d/brook.ts), a road */
        if (used + 4 > out.length) out = this.grow(used + 4);
        out[used++] = x; out[used++] = z; out[used++] = height;
        out[used++] = kind + 0.01 + hash(k * 3.3, t) * 0.98;
      }
      /* L-106: what grows under the canopy, its height below nought */
      if (low && nWood) for (const [t, u] of underOf(k, nWood, cx, cz, g.dx, g.dz).entries()) {
        if (wet(u.x, u.z, 2.2)) continue;
        if (used + 4 > out.length) out = this.grow(used + 4);
        out[used++] = u.x; out[used++] = u.z; out[used++] = -u.height; out[used++] = u.kind + 0.01 + hash(k * 2.7, t + 0.5) * 0.98;
      }
      /* L-107: seedlings and shoots round the clumps, lower than a man's belt to his shoulder */
      if (low && nBush) for (let t = 0, many = Math.round(nBush * 2.2); t < many; t++) {
        let b = bushOf(k, nBush + nYoung + t, cx + (hash(k * 5.3, t) - 0.5) * g.dx, cz + (hash(k * 0.71, t + 3.1) - 0.5) * g.dz), u = hash(k * 1.9, t + 0.7);
        if (!slope(b)) continue;
        const crushed = among(b, 0.7), to = crushed ? clearOf(k, nBush + nYoung + t, b, (q) => slope(q) && !among(q, 0.7)) : undefined;
        if (to) b = to;
        if (used + 4 > out.length) out = this.grow(used + 4);
        out[used++] = b.x; out[used++] = b.z; out[used++] = crushed && !to ? -0.4 : -(0.55 + 1.15 * u * (1.1 - 0.5 * b.out)); out[used++] = 5.01 + hash(k * 4.1, t) * 0.98;
      }
      spans[slot + 1] = used - (spans[slot]! - 1);
    }
    this.cells = { i0, j0, i1, j1, spans };
    const n = used / 4;
    if (this.attr.array.length < used) {
      // Retire the old GPU buffer and instance limit before replacing the attribute.
      this.geometry.dispose();
      this.attr = new THREE.InstancedBufferAttribute(new Float32Array(Math.ceil(n * 1.3) * 4), 4);
      this.geometry.setAttribute('aTree', this.attr);
    }
    this.attr.clearUpdateRanges();
    if (used) {
      this.list.set(out.subarray(0, used));
      this.attr.addUpdateRange(0, used);
      this.attr.needsUpdate = true;
    }
    this.geometry.instanceCount = n;
    this.count = n; this.listed++;
  }

  dispose(): void { this.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}

/* ───────── grass ───────── */
/** A city may draw its own bend in the approach to a gate, measured from the straight centreline. */
export const grassVertexShader = (laneOffset = ''): string => /* glsl */ `
${GROUND_GLSL}
uniform vec2 uFoliage;   /* the leaves of the day (core/season.ts): y 1 when they are down, and the corn is in long since */
uniform vec3 uEye; uniform float uTime; uniform float uSpacing; uniform float uN; uniform float uFineN; uniform vec4 uWide; uniform vec4 uFine; uniform vec4 uGrid;
/* a town's plan, as the ground's paint reads it (field3d/ground.ts), the rivers' marks, and a road to its gate: x, from z, to z, half its breadth */
uniform sampler2D uCity; uniform vec4 uCityRect; uniform float uCityOn; uniform sampler2D uCover; uniform vec4 uLane;
/* the brooks round the eye (field3d/brook.ts BrookWindow): metres from the water's edge, −4…+4 as 0…1 */
uniform sampler2D uBrook; uniform vec4 uBrookRect;
attribute float aBlade;
varying vec3 vW; varying vec3 vC; varying float vT;
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
${STRIP_GLSL}
${NOISE}
${OPEN_TONE_GLSL}
void main() {
  /* two lattices, both fixed to the land: a fine one at the feet and a wide one round it (L-121) */
  float id = float(gl_InstanceID), few = uFine.z * uFine.w;
  bool fine = id < few;
  float nn = fine ? uFineN : uN, sp = fine ? uSpacing * 0.5 : uSpacing;
  if (!fine) id -= few;
  /* only the cells the picture can hold (cellsSeen below): the first of them, how many across */
  vec4 box = fine ? uFine : uWide;
  vec2 cellW = box.xy + vec2(mod(id, box.z), floor(id / box.z)) + (fine ? 0.5 : 0.0);
  vec2 xz = (cellW + 0.15 + 0.7 * vec2(h1(cellW), h1(cellW + 3.7))) * sp;
  float dist = length(xz - uEye.xz);
  /* farther off three stalks of a cell do for five, by and by and each cell in its turn */
  float thins = fine ? 1e4 : nn * sp * mix(0.14, 0.24, h1(cellW + 5.1)), thin = smoothstep(thins * 0.75, thins, dist);
  if ((thin >= 1.0 && aBlade > 2.5) || dist > nn * sp * 0.48) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  /* what is out of the picture is not reckoned: no stalk is taller than 1.9 m */
  vec4 foot = projectionMatrix * viewMatrix * vec4(xz.x, ground(xz), xz.y, 1.0);
  vec2 edge = vec2(foot.w) + 1.9 * vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
  if ( foot.w < -1.9 || abs(foot.x) > edge.x || abs(foot.y) > edge.y) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec2 size = vec2(textureSize(uLand, 0));
  vec4 lu = landUse(xz, ((xz - uGrid.xy) / uGrid.zw + 0.5) / size);
  Strip st = stripAt(xz);
  bool balk = st.cut < 0.45 || st.edge < 1.7;
  /* what grows here: height (m), stiffness, colour */
  float h; vec3 c; float stiff;
  if (balk) { h = 0.38; c = vec3(0.45, 0.50, 0.30); stiff = 0.3; }
  else if (st.use < 0.5) { h = 0.19; c = vec3(0.80, 0.71, 0.47); stiff = 1.0; }
  else if (st.use < 1.5) { h = st.hs > 0.55 ? 0.07 : 0.0; c = vec3(0.45, 0.58, 0.27); stiff = 0.5; }   /* the young rye: a fresh light green on the dark earth */
  else if (st.use > 2.5) { h = 0.13; c = mix(vec3(0.50, 0.53, 0.33), vec3(0.58, 0.57, 0.38), st.hs); stiff = 0.35; }   /* left to grass and grazed: short, in the colour of the ground's paint */
  else { bool stands = st.hs < 0.55 && uFoliage.y < 0.5; h = stands ? 0.85 : 0.18; c = vec3(0.78, 0.69, 0.42); stiff = stands ? 0.15 : 1.0; }
  h = mix(h, 0.3, lu.y); c = mix(c, mix(vec3(0.47, 0.52, 0.31), vec3(0.38, 0.48, 0.29), n2(xz * 0.03)), lu.y); stiff = mix(stiff, 0.3, lu.y);
  h = mix(h, 0.32, lu.x); c = mix(c, vec3(0.33, 0.42, 0.21), lu.x);
  h = mix(h, 0.08, lu.w); c = mix(c, vec3(0.42, 0.45, 0.28), lu.w);
  /* after the leaves: the grass lies faded, the stubble grey from the rains */
  c = mix(c, vec3(0.52, 0.47, 0.34), 0.62 * uFoliage.y); h *= 1.0 - 0.3 * uFoliage.y * (1.0 - stiff);
  /* a town: its commons and banks only, in the ground's own colour there — nothing through the paving, in the yards, on a path */
  if (uCityOn > 0.5) {
    vec2 cuv = (xz - uCityRect.xy) / (uCityRect.zw - uCityRect.xy);
    /* beyond the plan's sheet the same common runs out to its ragged line */
    float green = townCommon(xz, uCityRect);
    if (green > h1(cellW + 9.1)) {
      vec3 m = cuv.x > 0.0 && cuv.y > 0.0 && cuv.x < 1.0 && cuv.y < 1.0 ? textureLod(uCity, cuv, 0.0).rgb : vec3(0.0);
      float clump = mn2(xz * .083 - 2.), mid = mn2(xz * .31 + 9.);
      h = (1.0 - smoothstep(.12, .4, max(m.r, max(m.g, m.b)))) * mix(.07, .4, smoothstep(.3, .72, clump * .6 + mid * .4)) * (1.0 - .95 * min(openPath(xz), 1.0));
      c = mix(openTone(xz, clump, mid), vec3(.38, .49, .23), .12); stiff = .3;
      if (abs(xz.x - uLane.x${laneOffset ? ` + ${laneOffset}` : ''}) < uLane.w && xz.y > uLane.y && xz.y < uLane.z) h = 0.0;
    }
    h *= 1.0 - smoothstep(.004, .02, textureLod(uCover, ((xz - uGrid.xy) / uGrid.zw + 0.5) / vec2(textureSize(uCover, 0)), 0.0).g);
  }
  vec2 buv = (xz - uBrookRect.xy) / uBrookRect.zw;
  if (buv.x > 0.0 && buv.y > 0.0 && buv.x < 1.0 && buv.y < 1.0) {
    vec2 by = textureLod(uBrook, buv, 0.0).rg * 8.0 - 4.0;
    h *= smoothstep(-1.2, .3, by.y);   /* a road of the plan: a fringe of grass at its edge, none in the ruts */
    float shore = by.x, sedge = (1.0 - smoothstep(.7, 2.7, shore)) * smoothstep(.3, .6, n2(xz * .7) * .65 + h1(cellW * 1.9) * .35);
    h = shore < -0.1 ? 0.0 : mix(h * smoothstep(-.1, .5, shore), .95, sedge); c = mix(c, vec3(.33, .43, .19), sedge); stiff = mix(stiff, .45, sedge);
  }
  h *= (0.7 + 0.6 * h1(cellW * 1.3)) * (1.0 - smoothstep(nn * sp * 0.28, nn * sp * 0.48, dist));
  /* the cell's stalks: each at its own place in the cell, a little bent; the wind bends them with the battle's time */
  float b = aBlade;
  /* cut by the sickle a handful at a time: what is left stands in tufts; grass grows in tufts too, its blades leaning out of the middle, thick here and thin there */
  bool cut = stiff > 0.8, soft = stiff < 0.45 && h < 0.6;   /* standing corn and the sedge of a brook are no turf */
  if (soft) h *= mix(0.6, 1.35, smoothstep(0.25, 0.75, n2(xz * 0.8 + 3.0) * 0.6 + n2(xz * 2.3) * 0.4)) * (fine ? 0.7 : 1.0);
  vec2 o = vec2(h1(cellW + b * 1.7), h1(cellW * 1.3 + b)) - 0.5;
  vec2 at = xz + o * sp * (cut ? 0.34 : 0.85);
  float ang = h1(cellW * 2.1 + b) * 6.2831;
  vec2 dir = vec2(cos(ang), sin(ang));
  if (soft) dir = normalize(dir * 0.45 + o * 2.4 + vec2(1e-3));
  vec3 p = position;                                   /* x across the blade, y up 0..1 */
  float hb = h * (.48 + 1.03 * h1(at)) * (b > 2.5 ? 1.0 - thin : 1.0);
  float wide = (cut ? 0.0034 : soft ? 0.0058 : 0.0042) * (1.0 + 0.06 * dist) * (1.0 + 0.45 * thin);
  float sway = (sin(uTime * 1.6 + dot(at, vec2(0.21, 0.13))) * 0.6 + n2(at * 0.15 + uTime * 0.3) * 0.8 - 0.4) * (1.0 - stiff * 0.85);
  vec3 off = vec3(dir.x, 0.0, dir.y) * p.y * p.y * hb * (soft ? mix(0.25, 0.95, h1(at + 2.3)) : mix(.11, .58, h1(at + 2.3)));
  off.x += sway * p.y * p.y * hb * 0.3;
  vec3 w = vec3(at.x, ground(at), at.y) + vec3(-dir.y * p.x * wide, p.y * hb, dir.x * p.x * wide) + off;
  /* one blade in five of the late summer's grass is dry already: straw beside its neighbours, as far as they are faded themselves */
  float tall = smoothstep(0.05, 0.22, h);   /* a short turf is one cloth: its blades differ less, or they lie on it like chaff */
  if (soft && h1(cellW * 3.3 + b) > 0.8) c *= mix(vec3(1.05, 1.01, 1.0), vec3(1.26, 1.06, 1.04), tall);
  vW = w; vC = c * (1.0 + (h1(cellW + b) - 0.5) * mix(0.1, 0.32, tall)); vT = p.y;
  gl_Position = h < 0.02 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const GRASS_FS = /* glsl */ `
uniform vec4 uHRect;
${LIGHT_GLSL}
varying vec3 vW; varying vec3 vC; varying float vT;
void main() {
  float lit = sunlit(vW.xz) * sunShadow(vW + vec3(0.0, 0.2, 0.0));
  /* no two tufts one paint: a little of each blade's own hue and value */
  float hb = fract(sin(dot(floor(vW.xz * 2.7), vec2(41.3, 289.1))) * 43758.5453);
  vec3 c = vC * mix(vec3(0.92, 0.97, 0.88), vec3(1.07, 1.02, 0.9), hb) * (0.9 + 0.2 * fract(hb * 7.1));
  /* the light the ground under them has (ground.ts), a little less at the root and more at the tip: a blade is no dark spike on a light field (L-121) */
  vec3 col = c * (mix(uGround, uSky, 0.86) * (0.70 + 0.25 * vT) + uSunColour * (0.42 + 0.34 * vT) * lit);
  /* against a low sun the blades' tips glow: light through the leaf */
  float back = pow(max(dot(normalize(vW - uEye), uSun), 0.0), 4.0) * vT * vT;
  col += c * uSunColour * back * 0.9 * lit;
  col = inAir(col, vW, length(vW - uEye));
  gl_FragColor = vec4(col, 1.0);
}`;

const RAY = new THREE.Vector3(), LEAN = 1.5;
/** The box of a lattice's cells that a picture can hold: those within `reach` m of the eye and between the picture's sides, and as far beyond them as a stalk leans.
 *  `out`: the first cell across and along, how many across and along. Exact for any lens and any tilt: a cone's shadow on the ground lies between those of its edges. */
export function cellsSeen(camera: THREE.Camera, reach: number, spacing: number, out: THREE.Vector4): void {
  const e = camera.matrixWorld.elements, x = e[12]!, z = e[14]!, fx = -e[8]!, fz = -e[10]!, look = Math.atan2(fz, fx);
  let from = 0, to = 0, all = Math.hypot(fx, fz) < 0.05;
  for (const up of [-1, 1]) { RAY.set(x, e[13]! + up * 20, z).project(camera); if (RAY.z > -1 && RAY.z < 1 && Math.abs(RAY.x) <= 1 && Math.abs(RAY.y) <= 1) all = true; }
  if (!all) for (let k = 0; k < 4; k++) {
    RAY.set(k & 1 ? 1 : -1, k & 2 ? 1 : -1, 0.5).unproject(camera); let a = Math.atan2(RAY.z - z, RAY.x - x) - look; a -= Math.round(a / (2 * Math.PI)) * 2 * Math.PI;
    from = Math.min(from, a); to = Math.max(to, a);
  }
  let x0 = 0, x1 = 0, z0 = 0, z1 = 0; const take = (a: number): void => { const u = Math.cos(a) * reach, v = Math.sin(a) * reach; x0 = Math.min(x0, u); x1 = Math.max(x1, u); z0 = Math.min(z0, v); z1 = Math.max(z1, v); };
  if (all) { x0 = z0 = -reach; x1 = z1 = reach; } else { take(look + from); take(look + to); for (let k = Math.ceil((look + from) / (Math.PI / 2)); k * (Math.PI / 2) <= look + to; k++) take(k * (Math.PI / 2)); }
  /* nothing grows beyond the reach, so the lean never carries the box out of it */
  const low = (v: number): number => Math.max(v - LEAN, -reach), high = (v: number): number => Math.min(v + LEAN, reach);
  const i0 = Math.floor((x + low(x0)) / spacing) - 1, j0 = Math.floor((z + low(z0)) / spacing) - 1;
  out.set(i0, j0, Math.ceil((x + high(x1)) / spacing) - i0 + 1, Math.ceil((z + high(z1)) / spacing) - j0 + 1);
}
/** how many blades grow in a cell */
const BLADES = 5;
export class Grass {
  readonly mesh: THREE.Mesh;
  private readonly geometry = new THREE.InstancedBufferGeometry();
  readonly uniforms: Record<string, THREE.IUniform>;

  /** `town`: the ground's own uniforms of a town's plan and of its rivers (the same objects, so the plan arrives here as it loads there) */
  constructor(shared: Record<string, THREE.IUniform>, land: THREE.Texture, grid: THREE.Vector4, town: Record<'uCity' | 'uCityRect' | 'uCityOn' | 'uCover', THREE.IUniform>, readonly n = 190, readonly spacing = 0.36, brooks: Near | null = null, lanes: Near | null = null) {
    this.brook = new BrookWindow(brooks ?? { near: () => 4 }, lanes);
    /* a blade: its foot, a bend a little over half its height, its tip */
    const pos: number[] = [], blade: number[] = [], ix: number[] = [];
    for (let b = 0; b < BLADES; b++) { pos.push(-1, 0, 0, 1, 0, 0, -0.72, 0.55, 0, 0.72, 0.55, 0, 0, 1, 0); blade.push(b, b, b, b, b); const q = b * 5; ix.push(q, q + 1, q + 3, q, q + 3, q + 2, q + 2, q + 3, q + 4); }
    this.geometry.setIndex(ix);
    this.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    this.geometry.setAttribute('aBlade', new THREE.Float32BufferAttribute(blade, 1));
    this.uniforms = { ...shared, uLand: { value: land }, uGrid: { value: grid }, uSpacing: { value: spacing }, uN: { value: n }, uFineN: { value: 0 }, uWide: { value: new THREE.Vector4() }, uFine: { value: new THREE.Vector4() },
      uCity: town.uCity, uCityRect: town.uCityRect, uCityOn: town.uCityOn, uCover: town.uCover, uLane: { value: new THREE.Vector4() },
      uBrook: { value: this.brook.tex }, uBrookRect: { value: this.brook.rect } };
    this.mesh = new THREE.Mesh(this.geometry, new THREE.ShaderMaterial({ vertexShader: grassVertexShader(), fragmentShader: GRASS_FS, uniforms: this.uniforms, side: THREE.DoubleSide }));
    this.mesh.frustumCulled = false;
    this.mesh.onBeforeRender = (_r, _s, camera) => this.sees(camera);
    this.setShare(1);
  }

  private readonly brook: BrookWindow;
  /** the share of the square drawn (1 all, 0 none): lighter devices draw a smaller square */
  share = 1;
  setShare(k: number): void {
    this.share = k;
    const s = Math.sqrt(Math.max(0, k)), u = this.uniforms;
    u.uN!.value = Math.max(2, Math.round(this.n * s)); u.uFineN!.value = Math.round((this.n / 2) * Math.min(1, s * 1.2));
  }
  /** what of the two lattices this camera sees */
  sees(camera: THREE.Camera): void {
    const u = this.uniforms, wide = u.uWide!.value as THREE.Vector4, fine = u.uFine!.value as THREE.Vector4;
    cellsSeen(camera, u.uN!.value * this.spacing * 0.48, this.spacing, wide); cellsSeen(camera, u.uFineN!.value * this.spacing * 0.24, this.spacing / 2, fine);
    this.geometry.instanceCount = wide.z * wide.w + fine.z * fine.w;
    (this.mesh.material as THREE.ShaderMaterial).uniformsNeedUpdate = true;
  }

  /** Follows the eye; drawn only near the ground (above ~60 m the tufts are smaller than a pixel). */
  update(eye: THREE.Vector3, above: number): void {
    this.mesh.visible = above < 60 && this.share > 0;
    if (this.mesh.visible) this.brook.follow(eye.x, eye.z);
  }

  dispose(): void { this.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.brook.dispose(); }
}

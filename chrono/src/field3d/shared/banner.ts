/* field3d/shared/banner.ts — BOARD L-99: a colour and the man who carries it, as they are drawn. The man is the ranks' own figure (geometry.ts) with a pole in place
   of the musket, on the musket's bone, so that he walks, breathes and bends as the others do; the cloth is hung from the pole in the figures' shader, in the air of
   the field: where the day's record names no wind it hangs in folds and stirs, and opens when its bearer goes. What is painted on it is painted here, once, on one
   small sheet: the round with the eagle, the laurels, the ciphers, the French letters; the cross and the corners are dyed by the shader.
   What of it the sources say, and what is ours, is told in shared/colours.ts. */
import * as THREE from 'three';
import { B, Builder, type Cut, infantryman, P, type Headgear, PLAIN } from '../geometry';
import { CLOTH, DYES, HOLDS, SIZE } from './colours';

/** `far` — the man in his simple figure; `mark` — the pole and its cloth alone, for where a man is a point of his rank */
type Detail = 'hero' | 'near' | 'far' | 'mark';
const KITS = [SIZE.russia, SIZE.eagle, SIZE.ensign] as const;
const GRID = { hero: [20, 14], near: [12, 8], far: [5, 4], mark: [4, 3] } as const;

/* the pole with what is on its end; the cloth: x — from the pole, y — up it (the shader hangs it) */
function pole(kit: number, detail: Detail): THREE.InstancedBufferGeometry {
  const b = new Builder(), { side, pole: top, under } = KITS[kit]!, hero = detail === 'hero', far = detail === 'far' || detail === 'mark', n = hero ? 8 : far ? 3 : 5, M = B.musket;
  const r = kit === 0 ? 0.0175 : kit === 1 ? 0.017 : 0.013;
  /* from a hundred metres on, a rod of three sides and a glint of gilt on its end */
  const rod = (y0: number, r0: number, y1: number, r1: number, part: number): void => { b.sheet([[y0, r0], [y1, r1]].map(([y, q]) => [0, 1, 2].map((i) => { const a = (i * Math.PI * 2) / 3, c = Math.cos(a), d = Math.sin(a); return { p: [c * q!, y!, d * q!] as const, n: [c, 0, d] as const }; })), M, part); };
  if (far) rod(0, r, top, r, P.wood); else b.cap([0, 0, 0], [0, top, 0], r, r * 0.86, M, P.wood, n, 0);
  if (far) {
    if (kit === 0) rod(top, 0.045, top + 0.25, 0.002, P.metal);
    else if (kit === 1) { rod(top, 0.045, top + 0.2, 0.03, P.metal); b.sheet([[0.1, 0.09], [0.22, 0.14]].map(([y, x]) => [-1, 1].map((q) => ({ p: [q * x!, top + y!, 0] as const, n: [0, 0, 1] as const }))), M, P.metal, { closed: false }); }
  } else if (kit === 0) {
    /* the spearhead with the eagle cut through it (the hero's: two openings), the socket, the silver cord with its two tassels */
    b.cap([0, top - 0.01, 0], [0, top + 0.05, 0], 0.02, 0.016, M, P.metal, n, 0);
    b.cap([0, top + 0.04, 0], [0, top + 0.11, 0], 0.012, 0.05, M, P.metal, 8, 0, [1, 0.22]).cap([0, top + 0.11, 0], [0, top + 0.25, 0], 0.05, 0.002, M, P.metal, 8, 0, [1, 0.22]);
    for (const [x, l] of [[0.03, 0.5], [0.045, 0.42]] as const) {
      b.cap([0, top + 0.02, -0.012], [x * 0.7, top - l * 0.5, -0.03], 0.005, 0.005, M, P.steel, 4, 0).cap([x * 0.7, top - l * 0.5, -0.03], [x, top - l, -0.026], 0.005, 0.005, M, P.steel, 4, 0);
      b.ell([x, top - l - 0.015, -0.026], [0.014, 0.018, 0.014], M, P.steel, 6, 4).cap([x, top - l - 0.03, -0.026], [x, top - l - 0.1, -0.026], 0.013, 0.018, M, P.steel, 6, 0);
    }
  } else if (kit === 1) {
    /* the eagle on its little plinth, gilt: the wings raised, the head to its right */
    const y = top;
    b.box(0.11, 0.045, 0.045, [0, y + 0.022, 0], M, P.metal);
    b.ell([0, y + 0.125, 0], [0.034, 0.062, 0.03], M, P.metal, 8, 6).ell([0.022, y + 0.205, -0.004], [0.018, 0.022, 0.018], M, P.metal, 6, 3).cap([0.03, y + 0.203, -0.004], [0.056, y + 0.196, -0.004], 0.008, 0.002, M, P.metal, 4, 0);
    b.cap([0, y + 0.1, 0.012], [0, y + 0.05, 0.03], 0.024, 0.03, M, P.metal, 6, 0, [1, 0.3]);
    for (const s of [-1, 1]) {
      b.cap([s * 0.022, y + 0.155, 0.006], [s * 0.085, y + 0.19, 0.01], 0.026, 0.024, M, P.metal, 6, 0, [1, 0.3]);
      for (let i = 0; i < 4; i++) b.cap([s * (0.06 + i * 0.012), y + 0.17 + i * 0.006, 0.01], [s * (0.07 + i * 0.022), y + 0.07 + i * 0.012, 0.014], 0.014, 0.005, M, P.metal, 4, 0, [1, 0.4]);
      b.cap([s * 0.018, y + 0.075, 0], [s * 0.02, y + 0.045, -0.004], 0.01, 0.012, M, P.metal, 4, 0);
    }
  } else b.cap([0, top, 0], [0, top + 0.1, 0], 0.016, 0.001, M, P.steel, n, 0);
  const at = b.bone.length, [nx, ny] = GRID[detail];
  b.sheet(Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => ({ p: [(i / nx) * side, top - under - side + (j / ny) * side, 0] as const, n: [0, 0, 1] as const }))), M, P.cloth, { closed: false });
  const g = b.geometry(), tint = g.getAttribute('tint'), cloth = new Float32Array(b.bone.length);
  for (let i = 0; i < b.bone.length; i++) { cloth[i] = kit + 1 + (i >= at ? 10 : 0); if (i >= at) tint.setXY(i, 1, 0); }
  g.setAttribute('kit', new THREE.Float32BufferAttribute(cloth, 1));
  return g;
}

/** The man with the colour, all three kinds of pole in one figure: `kit` tells a vertex which it belongs to (1 Russian, 2 the eagle, 3 an ensign; ten more on the cloth), and the
 *  shader drops the other two. */
export function bearer(detail: Detail, hat: Headgear, cut: Cut = PLAIN): THREE.InstancedBufferGeometry {
  const alone = detail === 'mark', man = infantryman(alone ? 'far' : detail, hat, { cut }), bone = man.getAttribute('bone'), keep: number[] = [], ix = man.getIndex()!;
  if (!alone) for (let i = 0; i < ix.count; i += 3) if (bone.getX(ix.getX(i)) !== B.musket) keep.push(ix.getX(i), ix.getX(i + 1), ix.getX(i + 2));
  const all: THREE.BufferGeometry[] = [...(alone ? [] : [man]), ...KITS.map((_, k) => pole(k, detail))], out = new THREE.InstancedBufferGeometry(), idx = keep;
  for (const [name, size] of [['position', 3], ['normal', 3], ['bone', 1], ['part', 1], ['tint', 2], ['worn', 1], ['kit', 1]] as const) {
    const v = new Float32Array(all.reduce((n, g) => n + g.getAttribute('position').count, 0) * size);
    let o = 0;
    for (const g of all) { const a = g.getAttribute(name) as THREE.BufferAttribute | undefined, n = g.getAttribute('position').count * size; if (a) v.set((a.array as Float32Array).subarray(0, n), o); o += n; }
    out.setAttribute(name, new THREE.Float32BufferAttribute(v, size));
  }
  let from = 0;
  for (const g of all) { if (g !== man) { const q = g.getIndex()!; for (let i = 0; i < q.count; i++) idx.push(q.getX(i) + from); } from += g.getAttribute('position').count; }
  out.setIndex(idx);
  man.dispose(); for (const g of all) g.dispose();
  return out;
}

const f = (x: number): string => (Number.isInteger(x) ? x.toFixed(1) : String(+x.toFixed(5)));
const byKit = (of: (q: (typeof KITS)[number]) => number): string => `(k < 1.5 ? ${f(of(KITS[0]))} : k < 2.5 ? ${f(of(KITS[1]))} : ${f(of(KITS[2]))})`;
/** The figures' shader, for the bucket of the colours alone (COLOURS): `own` before its main, the rest inside it at their places. */
export const BEARER_VS = {
  own: /* glsl */ `
#ifdef COLOURS
attribute float kit;
varying vec3 vCloth;   // along the cloth, up it, and what it is: one and the number of the colour (nought: no cloth)
/* the number of the colour this man carries (colours.ts packColours) */
float colourOf(vec4 s) {
  int row = int(s.x + 0.5);
  float K = U(6, row).y, party = K - 6.0 * floor(K / 6.0 + 0.01), j = -s.y - 1.0 - (K - party), all = U(8, row).z;
  return j < 0.5 ? mod(all, 1000.0) : floor(all / 1000.0 + 1e-4);
}
/* Where a point of the cloth hangs from the upper nail: s — along it, v — up it, in its sides. Silk does not stretch: every point keeps its distance from the nail, and the
   quarter of a circle between the pole and the upper edge is gathered into folds that run down from there, the closer the less the air opens it. up — along the pole; to —
   where the air carries it; wide — how much of the quarter is open; live — how it flutters; near — far off, where its folds are finer than a point of the screen, one broad one stands for them: seen from any side it is not a line */
vec3 hangs(float s, float v, float side, vec3 up, vec2 to, float wide, float live, float seed, float near) {
  float far_ = length(vec2(s, 1.0 - v)), turn = atan(s, max(1.0 - v, 1e-4)), many = mix(3.0, 7.0 + 3.0 * seed, near), t = uTime;
  float fold = sqrt(max(0.0, 2.0 * (1.0 - wide * wide))) / many * 0.92 * smoothstep(0.0, 0.35, turn);
  float a = turn * wide + 0.35 * fold * sin(2.0 * many * turn + seed * 9.0);
  float aside = fold * sin(many * turn * (1.0 + 0.12 * far_) + 6.28 * seed + 0.5 * sin(t * 0.6 + seed * 9.0)) + (0.012 + 0.07 * live) * s * sin(6.6 * far_ + 2.1 * turn - t * 4.1 + seed * 40.0) + (0.004 + 0.03 * live) * s * sin(14.0 * far_ - 3.7 * turn - t * 7.3 + seed * 17.0);
  vec3 down = normalize(mix(-up, vec3(0.0, -1.0, 0.0), smoothstep(0.0, 0.7, turn))), out_ = vec3(to.x, 0.0, to.y);
  return side * ((1.0 - v) * up + far_ * normalize(down * cos(a) + out_ * sin(a) + cross(down, out_) * aside));
}
#endif
`,
  /** the pole's own points: a cloth's is first the point of the pole it is nailed to */
  start: /* glsl */ `
#ifdef COLOURS
  float mine = colourOf(aSlot) - 1.0, k = mine < ${f(CLOTH.eagle * 100 - 0.5)} ? 1.0 : mine < ${f(CLOTH.ensign * 100 - 0.5)} ? 2.0 : 3.0, off_ = distance(at, uEye);
  bool silk = kit > 9.5;
  if (kit > 0.5 && abs(mod(kit, 10.0) - k) > 0.5 || off_ > 3000.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vCloth = vec3(0.0);
  if (silk) p.xz = vec2(0.0);
  /* a pole as thick as a thumb is long is thinner than a point of the screen from some way off: it is drawn no thinner than half of one */
  else if (kit > 0.5 && part > ${f(P.wood - 0.5)} && part < ${f(P.wood + 0.5)}) p.xz *= max(1.0, off_ * 0.0125);
#endif
`,
  /** the hands on the pole, its heel at the hip (1791, p. 245) */
  hold: /* glsl */ `
#ifdef COLOURS
  {
    float on = smoothstep(0.0, 3.0, -U(9, row).z);
    mq.z = 0.0; mt = vec3(${HOLDS.heel.map(f).join(', ')});
    ma = mix(${f(HOLDS.lean)}, ${f(HOLDS.onward)}, on) + 0.012 * sin(uTime * 0.8 + seed * 50.0) + (goes ? 0.014 * sin(ph * 12.566) : 0.0);
    mr = ${f(HOLDS.aside)} + 0.03 * (hash11(seed * 15.1) - 0.5) + 0.008 * sin(uTime * 0.57 + seed * 23.0);
    twist = 0.0; toL = sL; toR = sR; lowL = lowR = false;
    aR = armTo(rz(rx(vec3(0.0, ${f(HOLDS.right)}, 0.0), ma), mr) + mt + vec3(0.02, 0.0, 0.012) - toR, 1.0, false);
    aL = armTo(rz(rx(vec3(0.0, ${f(HOLDS.left)}, 0.0), ma), mr) + mt + vec3(-0.026, 0.0, 0.0) - toL, -1.0, false);
    flash = 0.0;
  }
#endif
`,
  /** the cloth, once the pole is where it is on the field */
  hang: /* glsl */ `
#ifdef COLOURS
  if (silk) {
    float side = ${byKit((q) => q.side)}, foot_ = ${byKit((q) => q.pole - q.under - q.side)}, s = position.x / side, v = (position.y - foot_) / side, go = U(8, row).w;
    /* the air: still by the day's record, but for a breath that wanders over the field; and what the bearer's own way makes */
    float puff = (0.5 + 0.5 * sin(uTime * 0.23 + at.x * 0.011 + at.z * 0.007)) * (0.6 + 0.4 * sin(uTime * 0.61 + seed * 20.0)), whence = 2.1 + 0.8 * sin(uTime * 0.05 + at.x * 0.002);
    vec2 fwd = vec2(sin(yaw), -cos(yaw)), air = vec2(cos(whence), sin(whence)) * (0.15 + 0.85 * puff) - fwd * go + r2(-fwd, 0.6) * 0.35;
    float blows = length(air), wide = 0.15 + 0.8 * (1.0 - exp(-pow(blows / 3.0, 1.5))), live = min(1.0, blows / 3.5), near = 1.0 - smoothstep(70.0, 140.0, off_);
    /* as with the pole: far off it is drawn no narrower than a point or two of the screen */
    wide = max(wide, min(0.62, off_ * 0.0007));
    vec2 to = air / max(blows, 1e-3);
    vec3 pole = ry(rx(rz(rx(vec3(0.0, 1.0, 0.0), ma), mr), -lean), yaw), o = hangs(s, v, side, pole, to, wide, live, seed, near);
    vec3 along = hangs(s + 0.02, v, side, pole, to, wide, live, seed, near) - o, up = hangs(s, v - 0.02, side, pole, to, wide, live, seed, near) - o - pole * 0.02 * side;
    w += o; vN = normalize(cross(up, along)); vW = w; vOpen = 0.72 + 0.28 * wide;
    vCloth = vec3(s, v, 1.0 + mine); vNap = vec4(0.0, 0.0, 0.0, -1.0); vWorn = vec4(0.0); vOwn = vec4(0.0); vTone = 0.94 + 0.1 * hash11(seed * 31.7);
  }
#endif
`,
} as const;

/** The surface: `own` before the fragment's main; `dye` where its colour and normal are known; `glow` where its light is */
export const CLOTH_FS = {
  own: /* glsl */ `
#ifdef COLOURS
varying vec3 vCloth;
uniform sampler2D uCloths;
vec3 dyeOf(float i) { return ${DYES.slice(0, -1).map((c, i) => `i < ${f(i + 0.5)} ? ${rgb(c)} : `).join('')}${rgb(DYES.at(-1)!)}; }
#endif
`,
  dye: /* glsl */ `
#ifdef COLOURS
  if (vCloth.z > 0.5) {
    float id = floor(vCloth.z - 0.5), kind = floor(id / 100.0 + 0.001), cross_ = floor((id - 100.0 * kind) / 10.0 + 0.01), corner = id - 100.0 * kind - 10.0 * cross_;
    vec2 uv = clamp(vCloth.xy, 0.0, 1.0), q = uv * 2.0 - 1.0, e = abs(q);
    bool face = gl_FrontFacing;
    if (dot(n, uEye - vW) < 0.0) n = -n;
    vec2 px = fwidth(uv) * 2.0;
    if (kind < 1.5) {
      /* sewn of the ends of the cross and the corners, the seams running to the middle */
      float seam = min(e.x, e.y) / max(max(e.x, e.y), 1e-3) - 0.43, wide = max(fwidth(seam), 0.004);
      base = mix(dyeOf(cross_), dyeOf(corner), smoothstep(-wide, wide, seam)) * (1.0 - 0.16 * exp(-seam * seam * 3000.0));
      vec4 on = texture2D(uCloths, vec2(uv.x * 0.5 + (kind > 0.5 ? 0.5 : 0.0), 0.5 + uv.y * 0.5));
      base = base * (1.0 - on.a) + on.rgb;
    } else if (kind < 2.5) {
      /* three upright stripes, the letters to be read from either side */
      base = uv.x < 0.3333 ? vec3(0.16, 0.2, 0.36) : uv.x < 0.6667 ? vec3(0.87, 0.85, 0.8) : vec3(0.6, 0.15, 0.14);
      vec4 on = texture2D(uCloths, vec2((face ? uv.x : 1.0 - uv.x) * 0.5 + (face ? 0.0 : 0.5), uv.y * 0.5));
      base = base * (1.0 - on.a) + on.rgb;
    } else base = dyeOf(cross_);
    /* silk, some years old; the weave shows close by */
    base *= vTone * (0.93 + 0.07 * sin(uv.x * 900.0) * sin(uv.y * 900.0) * (1.0 - smoothstep(0.001, 0.004, max(px.x, px.y))));
  }
#endif
`,
  glow: /* glsl */ `
#ifdef COLOURS
  /* the sun through the silk, and its sheen */
  if (vCloth.z > 0.5) col += base * light * 0.5 * max(-dot(n, uSun), 0.0) + light * 0.07 * pow(max(dot(n, normalize(v + uSun)), 0.0), 22.0);
#endif
`,
} as const;
function rgb(c: string): string { const v = parseInt(c.slice(1), 16); return `vec3(${[v >> 16, (v >> 8) & 255, v & 255].map((q) => (q / 255).toFixed(3)).join(', ')})`; }

/* ───────── what is painted ───────── */
const GOLD = '#d9ab45', GOLD_DARK = '#8f6a22', GREEN = '#33583a', BLACK = '#1d1a18', ORANGE = '#c9732b';
type C2 = CanvasRenderingContext2D;
const blot = (c: C2, x: number, y: number, a: number, b: number, turn = 0): void => { c.beginPath(); c.ellipse(x, y, a, b, turn, 0, Math.PI * 2); c.fill(); };
/* two boughs of laurel from below up either side of a round of radius r */
function laurel(c: C2, r: number, size: number, colour: string, open = 0.32): void {
  c.fillStyle = colour; c.strokeStyle = colour; c.lineWidth = size * 0.22;
  for (const s of [-1, 1]) {
    c.beginPath(); c.arc(0, 0, r, Math.PI / 2, s > 0 ? -Math.PI / 2 + open : Math.PI * 1.5 - open, s > 0); c.stroke();
    const n = Math.round((Math.PI - open) * r / (size * 0.95));
    for (let i = 1; i <= n; i++) { const a = Math.PI / 2 - s * ((Math.PI - open) * i) / n; for (const o of [-1, 1]) blot(c, Math.cos(a) * (r + o * size * 0.42), Math.sin(a) * (r + o * size * 0.42), size * 0.62, size * 0.24, a - s * (Math.PI / 2) + o * s * 0.62); }
  }
}
function crown(c: C2, x: number, y: number, r: number): void {
  c.fillStyle = GOLD;
  blot(c, x - r * 0.42, y, r * 0.42, r * 0.6, -0.35); blot(c, x + r * 0.42, y, r * 0.42, r * 0.6, 0.35); c.fillRect(x - r * 0.72, y + r * 0.34, r * 1.44, r * 0.3); blot(c, x, y - r * 0.72, r * 0.17, r * 0.17);
  c.fillStyle = GOLD_DARK; c.fillRect(x - r * 0.05, y - r * 0.5, r * 0.1, r * 0.82);
}
/* the black two-headed eagle; `shield` — the arms of Moscow on its breast (the pattern of 1797) */
function eagle(c: C2, R: number, shield: boolean): void {
  c.fillStyle = BLACK; c.strokeStyle = BLACK; c.lineCap = 'round';
  for (const s of [-1, 1]) {
    /* the wing: raised, its feathers spread */
    for (let i = 0; i < 8; i++) { const a = (-18 + i * 14.5) * (Math.PI / 180), l = R * (0.5 + 0.17 * Math.sin((i / 7) * Math.PI)); const x = s * (R * 0.13 + Math.cos(a) * l * 0.55), y = -R * 0.06 - Math.sin(a) * l * 0.55; blot(c, x, y, l * 0.52, R * 0.055, s > 0 ? -a : a); }
    blot(c, s * R * 0.24, -R * 0.2, R * 0.2, R * 0.13, s * -0.9);
    /* the neck, the head, the beak */
    c.lineWidth = R * 0.115; c.beginPath(); c.moveTo(0, -R * 0.05); c.quadraticCurveTo(s * R * 0.02, -R * 0.32, s * R * 0.14, -R * 0.45); c.stroke();
    blot(c, s * R * 0.165, -R * 0.475, R * 0.075, R * 0.06, s * -0.3);
    c.beginPath(); c.moveTo(s * R * 0.2, -R * 0.52); c.lineTo(s * R * 0.32, -R * 0.45); c.lineTo(s * R * 0.2, -R * 0.44); c.fill();
    /* the leg */
    c.lineWidth = R * 0.06; c.beginPath(); c.moveTo(s * R * 0.08, R * 0.22); c.lineTo(s * R * 0.27, R * 0.36); c.stroke();
    for (const o of [-0.5, 0, 0.5]) { c.lineWidth = R * 0.025; c.beginPath(); c.moveTo(s * R * 0.27, R * 0.36); c.lineTo(s * R * (0.35 - 0.03 * Math.abs(o)), R * (0.38 + o * 0.14)); c.stroke(); }
  }
  blot(c, 0, R * 0.08, R * 0.15, R * 0.28);
  for (let i = -2; i <= 2; i++) blot(c, Math.sin(i * 0.3) * R * 0.24, R * 0.28 + Math.cos(i * 0.3) * R * 0.17, R * 0.045, R * 0.17, -i * 0.3);
  /* the sceptre and the orb */
  c.strokeStyle = GOLD; c.lineWidth = R * 0.03; c.beginPath(); c.moveTo(-R * 0.26, R * 0.47); c.lineTo(-R * 0.42, R * 0.14); c.stroke(); c.fillStyle = GOLD; blot(c, -R * 0.43, R * 0.12, R * 0.035, R * 0.035); blot(c, R * 0.36, R * 0.38, R * 0.06, R * 0.06);
  for (const s of [-1, 1]) crown(c, s * R * 0.16, -R * 0.61, R * 0.075);
  crown(c, 0, -R * 0.77, R * 0.12);
  if (shield) {
    c.fillStyle = '#9c2b26'; c.beginPath(); c.moveTo(-R * 0.11, -R * 0.07); c.lineTo(R * 0.11, -R * 0.07); c.lineTo(R * 0.11, R * 0.12); c.quadraticCurveTo(0, R * 0.26, -R * 0.11, R * 0.12); c.fill();
    c.fillStyle = '#e9e2d2'; blot(c, R * 0.005, R * 0.07, R * 0.065, R * 0.026); blot(c, -R * 0.02, 0, R * 0.018, R * 0.045); blot(c, -R * 0.065, R * 0.035, R * 0.02, R * 0.03, 0.5);
    c.strokeStyle = GOLD; c.lineWidth = R * 0.012; c.beginPath(); c.moveTo(R * 0.03, -R * 0.03); c.lineTo(-R * 0.07, R * 0.15); c.stroke();
  }
}
const letters = (c: C2, text: string, y: number, size: number, wide: number): void => {
  c.font = `600 ${size}px "Playfair Display", Georgia, "Times New Roman", serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(text).width, k = Math.min(1, wide / Math.max(1, w));
  c.save(); c.translate(0, y); c.scale(k, 1); c.fillText(text, 0, 0); c.restore();
};
/** the sheet: above — the pattern of 1797 and that of Alexander I; below — the two faces of the eagle's cloth */
export function clothSheet(side = 1024): THREE.Texture {
  const T = side / 2, canvas = typeof document === 'undefined' ? null : document.createElement('canvas');
  if (canvas) canvas.width = canvas.height = side;
  const c = canvas?.getContext('2d');
  if (!canvas || !c) return blankSheet();
  const tile = (i: number, j: number, draw: (h: number) => void): void => { c.save(); c.beginPath(); c.rect(i * T, j * T, T, T); c.clip(); c.translate((i + 0.5) * T, (j + 0.5) * T); draw(T / 2); c.restore(); };
  for (const alexander of [false, true]) tile(alexander ? 1 : 0, 0, (h) => {
    const r = h * 0.4;
    c.fillStyle = ORANGE; blot(c, 0, 0, r, r);
    if (alexander) laurel(c, r * 1.05, h * 0.052, GOLD); else laurel(c, r * 0.86, h * 0.05, GREEN);
    eagle(c, r * (alexander ? 0.98 : 0.86), !alexander);
    /* the Emperor's cipher under his crown in every corner, its foot to the middle */
    if (alexander) for (let q = 0; q < 4; q++) {
      c.save(); c.rotate(Math.PI / 4 + (q * Math.PI) / 2); c.translate(0, -h * 1.08);
      laurel(c, h * 0.15, h * 0.036, GOLD, 0.7); crown(c, 0, -h * 0.17, h * 0.05); c.fillStyle = GOLD; letters(c, 'A', h * 0.012, h * 0.2, h * 0.2); c.font = `600 ${h * 0.1}px Georgia, serif`; c.fillText('I', 0, h * 0.045); c.restore();
    }
  });
  const gold = (h: number): void => { c.strokeStyle = GOLD; c.lineWidth = h * 0.05; c.strokeRect(-h * 0.975, -h * 0.975, h * 1.95, h * 1.95); c.fillStyle = GOLD; };
  /* «d'un côté : L'empereur Napoléon, à tel régiment ; et de l'autre, les noms des batailles» — which regiment, we do not write */
  tile(0, 1, (h) => { gold(h); ['L’EMPEREUR', 'NAPOLÉON', 'AU', 'RÉGIMENT'].forEach((t, i) => letters(c, t, h * (-0.5 + i * 0.32), h * (i === 2 ? 0.13 : 0.17), h * 0.6)); });
  tile(1, 1, (h) => { gold(h); ['ULM', 'AUSTERLITZ', 'JÉNA', 'EYLAU', 'FRIEDLAND', 'ECKMÜHL', 'ESSLING', 'WAGRAM'].forEach((t, i) => letters(c, t, h * (-0.72 + i * 0.205), h * 0.135, h * 0.58)); });
  const t = new THREE.CanvasTexture(canvas);
  t.premultiplyAlpha = true; t.anisotropy = 4;
  return t;
}
/** nothing painted: the sheet of a field where nobody carries a colour */
export function blankSheet(): THREE.Texture { const t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; }

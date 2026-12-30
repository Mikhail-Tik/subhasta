/* tools/living/tailor1837.mjs — H-54: the frock coat of 1837 made as a tailor makes it, not let down over the body's own muscles: a padded
   breast and shoulder, a waist cut across, full skirts, sleeves set into the armhole, lapels that turn from a roll line, a collar that stands and
   falls. Every shell is a net of its own with the cloth's thickness at the edges, drawn to the plates of Journal des Tailleurs (1 May 1838,
   no 392) and Journal des Marchands-Tailleurs (December 1838, no 19), Rijksmuseum, public domain.
     node tools/living/tailor1837.mjs <folder with MakeHuman's files>   →  <folder>/made/redingote*.json */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { M, J, stand, made, fine, bT, nB, bi, sst, wei, bodyAt } from './body.mjs';
const { cross, unit, sub, dot } = M, add = (a, b, k = 1) => a.map((x, i) => x + k * b[i]), mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), PI = Math.PI;
/** a smooth line through the given places (monotone, so that a waist does not swing over) */
const line = (xs, ys) => { const n = xs.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i])); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]); return (x) => { let i = 0; while (i < n - 2 && x > xs[i + 1]) i++; const h = xs[i + 1] - xs[i], t = Math.max(0, Math.min(1, (x - xs[i]) / h)), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1]; }; };
const table = (rows) => { const s = rows.slice().sort((a, b) => a[0] - b[0]), xs = s.map((r) => r[0]); return s[0].slice(1).map((_, k) => line(xs, s.map((r) => r[k + 1]))); };
const nz = (n) => { const q = Math.sin(n * 127.1 + 3.7) * 43758.5; return q - Math.floor(q); };

/* ---- the coat's body: at every height how wide it is, how far before and behind, how square ---- */
export const WAIST = 1.075, HEM = 0.57;
const [Wa, Wf, Wb, Wn] = table([
  [1.505, 0.078, 0.062, -0.052, 2], [1.49, 0.098, 0.07, -0.062, 2], [1.47, 0.136, 0.084, -0.074, 2.1], [1.453, 0.164, 0.097, -0.084, 2.2], [1.44, 0.177, 0.107, -0.09, 2.25], [1.425, 0.185, 0.117, -0.095, 2.3], [1.40, 0.193, 0.132, -0.102, 2.4],
  [1.36, 0.196, 0.152, -0.107, 2.45], [1.31, 0.194, 0.17, -0.107, 2.45], [1.26, 0.187, 0.177, -0.1, 2.4], [1.21, 0.175, 0.174, -0.09, 2.3], [1.15, 0.1525, 0.16, -0.075, 2.2], [1.10, 0.1385, 0.149, -0.063, 2.1], [WAIST, 0.1345, 0.1455, -0.06, 2.05]]);
const [Sa, Sf, Sb] = table([[WAIST, 0.136, 0.147, -0.062], [1.055, 0.149, 0.154, -0.077], [1.02, 0.1685, 0.163, -0.1], [0.97, 0.187, 0.172, -0.127], [0.9, 0.21, 0.184, -0.155], [0.8, 0.24, 0.2, -0.184], [0.7, 0.268, 0.215, -0.205], [HEM, 0.302, 0.233, -0.228]]);
/** a place of the shell at height y, a: the angle from the middle of the breast, to his left */
const round = (a, w, f, b, n) => { const s = Math.sin(a), c = Math.cos(a), k = 2 / n, zc = f * 0.28 + b * 0.72 * 1, q = (v) => Math.sign(v) * Math.abs(v) ** k; return [w * q(s), zc + (c > 0 ? f - zc : zc - b) * q(c)]; };
/* the edges before: his left goes over his right as far as the second row of buttons; from the break upwards they turn back as lapels */
const BREAK = 1.2, NECK = 1.485, roll = line([BREAK, 1.27, 1.34, 1.41, 1.45, NECK], [-0.1, -0.048, 0.004, 0.047, 0.066, 0.079]);
const edge = (y) => (y > BREAK ? roll(Math.min(y, NECK)) : y > WAIST ? -0.1 + 0.03 * sst(BREAK, WAIST, y) : -0.07 + 0.012 * ((WAIST - y) / (WAIST - HEM)));
const angOf = (x, w, n) => Math.asin(Math.sign(x) * Math.min(0.999, Math.abs(x) / w) ** (n / 2));

const parts = []; /* every shell: { name, R rows, C columns, P(r,c), W(p, r, c), closed, rims: {r0, r1, c0, c1}, mark } */
/** a net from its places; at the edges asked for the cloth turns in, `thick` deep, and goes back underneath */
function shell({ name, rows, cols, at, weigh, closed = false, rim = {}, thick = 0.0042, back = 0.022, mark = 0, flip = false }) {
  const G = rows.map((r) => cols.map((c) => at(r, c))), R = G.length, C = G[0].length, nrm = (i, j) => { const a = G[Math.min(R - 1, i + 1)][j], b = G[Math.max(0, i - 1)][j], c = closed ? G[i][(j + 1) % C] : G[i][Math.min(C - 1, j + 1)], d = closed ? G[i][(j + C - 1) % C] : G[i][Math.max(0, j - 1)]; return unit(cross(sub(c, d), sub(a, b))).map((x) => (flip ? -x : x)); };
  const N = G.map((l, i) => l.map((_, j) => nrm(i, j)));
  /* rows and columns are given their turned-in edges */
  const inn = (p, n, q) => { /* p the edge, q a place of the shell further in */ const d = sub(p, q), l = Math.hypot(...d) || 1, u = d.map((x) => x / l); return [add(p, u, 0.0012).map((x, k) => x - n[k] * thick * 0.5), add(add(p, u, -0.001), n, -thick), add(add(p, u, -back), n, -thick * 1.15)]; };
  const ext = (list, side) => list; void ext; let g = G.map((l) => l.slice()), nn = N.map((l) => l.slice());
  if (rim.c0) g = g.map((l, i) => { const e = inn(l[0], nn[i][0], l[1]); nn[i] = [...e.map(() => nn[i][0]), ...nn[i]]; return [e[2], e[1], e[0], ...l]; });
  if (rim.c1) g = g.map((l, i) => { const k = l.length - 1, e = inn(l[k], nn[i][k], l[k - 1]); nn[i] = [...nn[i], ...e.map(() => nn[i][k])]; return [...l, ...e]; });
  if (rim.r0) { const e = g[0].map((p, j) => inn(p, nn[0][j], g[1][j])); g = [e.map((x) => x[2]), e.map((x) => x[1]), e.map((x) => x[0]), ...g]; nn = [nn[0], nn[0], nn[0], ...nn]; }
  if (rim.r1) { const k = g.length - 1, e = g[k].map((p, j) => inn(p, nn[k][j], g[k - 1][j])); g = [...g, e.map((x) => x[0]), e.map((x) => x[1]), e.map((x) => x[2])]; }
  const RR = g.length, CC = g[0].length, X = g.flat(2), quads = []; for (let i = 0; i < RR - 1; i++) for (let j = 0; j < (closed ? CC : CC - 1); j++) { const a = i * CC + j, b = i * CC + ((j + 1) % CC), c = b + CC, d = a + CC; quads.push(flip ? [a, d, c, b] : [a, b, c, d]); }
  const lag = rim.c0 ? 3 : 0, top = rim.r0 ? 3 : 0; parts.push({ name, n: RR * CC, X, quads, weigh, mark, place: (v) => [cols[Math.max(0, Math.min(cols.length - 1, (v % CC) - lag))], rows[Math.max(0, Math.min(rows.length - 1, Math.floor(v / CC) - top))]] });
}
const seq = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * (i / n));
/** rows closer to an edge: a support line two millimetres in keeps the turn of the edge crisp */
const near = (l, a, b, d = 0.002) => [l[0], ...(a ? [l[0] + Math.sign(l[1] - l[0]) * d] : []), ...l.slice(1, -1), ...(b ? [l.at(-1) - Math.sign(l.at(-1) - l.at(-2)) * d] : []), l.at(-1)];

/* the weights: of the body under it, softly; the arm draws only a little of the armhole with it */
const skinP = bodyAt(1).P, skinW = wei(fine), cell = 0.05, map = new Map(), key = (a, b, c) => `${a},${b},${c}`; for (let v = 0; v < fine.n; v++) { const k = key(...[0, 1, 2].map((c) => Math.floor(skinP[3 * v + c] / cell))); (map.get(k) ?? map.set(k, []).get(k)).push(v); }
const zero = () => new Float64Array(nB), put = (o) => { const w = zero(); let s = 0; for (const [k, v] of Object.entries(o)) if (v > 0) { w[bi[k]] += v; s += v; } for (let i = 0; i < nB; i++) w[i] /= s || 1; return w; };
const under = (p) => { const q = p.map((x) => Math.floor(x / cell)), l = []; for (let r = 1; r < 5 && l.length < 6; r++) { l.length = 0; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) for (const v of map.get(key(q[0] + a, q[1] + b, q[2] + c)) ?? []) l.push([(skinP[3 * v] - p[0]) ** 2 + (skinP[3 * v + 1] - p[1]) ** 2 + (skinP[3 * v + 2] - p[2]) ** 2, v]); } const dm = Math.min(...l.map((x) => x[0])), w = zero(); let s = 0; for (const [d, v] of l) { const k = Math.exp(-(d - dm) / 0.0022); if (k < 0.02) continue; s += k; for (let b = 0; b < nB; b++) w[b] += k * skinW[v * nB + b]; } for (let b = 0; b < nB; b++) w[b] /= s; return w; };
const bodice = (p) => { const w = under(p); for (const s of ['L', 'R']) { let mv = 0; for (const b of ['arm', 'armT', 'fore', 'foreT']) { const i = bi[b + s], k = w[i] * 0.7; w[i] -= k; mv += k; } w[bi['shou' + s]] += 0.5 * mv; w[bi.sp4] += 0.5 * mv; } return w; };
const skirt = (p) => { const h = sst(1.09, 1.0, p[1]); return put({ sp1: (1 - h) * 0.7, sp2: (1 - h) * 0.3, hips: h }); }; /* (below the hips it hangs from the ribs of src/field3d/living/skirt.ts) */

/* ==== the body of the coat ==== */
const over = (x, y) => 0.0052 * sst(0.13, 0.09, x) * sst(1.47, 1.4, y); /* (the left lies on the right) */
const crease = (a, y) => { /* what the cloth does at the waist and under the arm */ const s = Math.abs(Math.sin(a)), g = Math.exp(-(((y - 1.118) / 0.03) ** 2)); return -0.0022 * g * s * (0.5 + 0.5 * Math.sin(y * 330 + 3 * Math.cos(a * 2) + 1.3 * a)) - 0.0016 * Math.exp(-(((y - 1.3) / 0.05) ** 2)) * s ** 4 * (0.5 + 0.5 * Math.sin((y + 0.5 * Math.cos(a)) * 210)); };
const torso = (u, y) => { const w = Wa(y), f = Wf(y), b = Wb(y), n = Wn(y), a0 = angOf(edge(y), w, n), a1 = 2 * PI + angOf(-edge(y), w, n), a = a0 + (a1 - a0) * u, lefty = u < 0.5, [x, z] = round(a, w, f, b, n), d = (lefty && Math.cos(a) > 0 ? over(x, y) : 0) + crease(a, y) + (Math.cos(a) < 0 ? -0.006 * Math.exp(-((Math.sin(a) / 0.16) ** 2)) * sst(1.1, 1.3, y) * sst(1.47, 1.4, y) : 0); const l = Math.hypot(x, z - 0.03) || 1; return [x + (d * x) / l, y, z + (d * (z - 0.03)) / l]; };
const dense = (n, e = 0.012) => near(seq(0, 1, n).map((u) => u), true, true, e / 8);
shell({ name: 'body', rows: near([...seq(1.505, 1.4, 16), ...seq(1.4, WAIST, 34).slice(1)], false, false), cols: dense(150), at: (y, u) => torso(u, y), weigh: bodice, rim: { c0: true, c1: true }, flip: true });

/* ==== the skirts: sewn on at the waist, plain before, folds at the hips and behind ==== */
const flute = (a, y) => { const k = sst(WAIST, HEM, y), s = Math.abs(a) / PI, w = sst(0.2, 0.55, s); return w * k * (0.013 * Math.sin(a * 7 + 0.9 * Math.sin(a * 2.3 + 0.7)) + 0.007 * Math.sin(a * 13 + 1.1)) + 0.004 * k * Math.sin(a * 4 + 0.5); };
const skirtAt = (u, y) => { const w = Sa(y), f = Sf(y), b = Sb(y), a0 = angOf(edge(y), w, 2), a1 = 2 * PI + angOf(-edge(y), w, 2), a = a0 + (a1 - a0) * u, aa = a > PI ? a - 2 * PI : a, [x, z] = round(a, w, f, b, 2.05), lefty = u < 0.5;
  /* (behind, at either side of the middle, a deep fold falls from the button at the hip) */
  const pl = (c) => { const e = (aa - c) / 0.11; return Math.abs(e) < 2.5 ? -0.02 * Math.exp(-e * e * 2.2) * sst(1.06, 0.92, y) : 0; }, d = (lefty && Math.cos(a) > 0 ? 0.0055 * sst(0.13, 0.09, x) : 0) + flute(aa, y) + pl(2.72) + pl(-2.72); const l = Math.hypot(x, z) || 1; return [x + (d * x) / l, y - 0.004 * Math.cos(a * 3) * sst(WAIST, HEM, y), z + (d * z) / l]; };
shell({ name: 'skirt', rows: near([...seq(WAIST + 0.004, 1.0, 10), ...seq(1.0, HEM, 26).slice(1)], false, true), cols: dense(190), at: (y, u) => skirtAt(u, y), weigh: skirt, rim: { c0: true, c1: true, r1: true }, flip: true });

/* ==== the sleeves: cut in two pieces with the elbow's bend in them, set into the armhole a little full ==== */
const K = [ /* where, x y z; which way it goes on, x y z; half as high, half as deep */
  [0.14, 1.373, 0.008, 0.95, -0.3, 0, 0.0675, 0.066], [0.166, 1.359, 0.01, 0.86, -0.51, 0, 0.0685, 0.069], [0.187, 1.33, 0.013, 0.62, -0.785, 0, 0.0665, 0.07], [0.204, 1.285, 0.017, 0.33, -0.94, 0.02, 0.0625, 0.069], [0.213, 1.225, 0.021, 0.17, -0.985, 0.03, 0.061, 0.066],
  [0.222, 1.17, 0.022, 0.13, -0.99, 0.02, 0.059, 0.062], [0.228, 1.125, 0.022, 0.08, -0.99, 0.14, 0.056, 0.059], [0.232, 1.08, 0.032, 0.05, -0.97, 0.25, 0.053, 0.056], [0.235, 1.01, 0.05, 0.03, -0.965, 0.26, 0.048, 0.051], [0.237, 0.94, 0.069, 0.02, -0.965, 0.26, 0.043, 0.046], [0.237, 0.875, 0.087, 0, -0.965, 0.26, 0.0395, 0.0425], [0.237, 0.852, 0.093, 0, -0.965, 0.26, 0.0405, 0.0435]];
{ const s = [0]; for (let i = 1; i < K.length; i++) s.push(s[i - 1] + Math.hypot(...sub(K[i].slice(0, 3), K[i - 1].slice(0, 3)))); const F = K[0].map((_, k) => line(s, K.map((r) => r[k]))), L = s.at(-1), elbow = s[6];
  /* folds of the elbow: from its inner side they run round and up, each its own length; a drag from the armpit; two that sit on the cuff */
  const folds = [[-0.052, 0.0032, 0.03, 0.9], [-0.028, 0.0046, 0.05, 1.25], [-0.006, 0.0058, 0.02, 1.5], [0.017, 0.005, -0.03, 1.3], [0.04, 0.0036, -0.05, 1.05], [0.066, 0.0022, -0.04, 0.8]];
  for (const g of [1, -1]) { const own = g > 0 ? 0 : 7;
    const at = (t, a) => { const l = t * L, c = [F[0](l), F[1](l), F[2](l)], n = unit([F[3](l), F[4](l), F[5](l)]), ax = unit(sub([0, 0, 1], n.map((x) => x * n[2]))), out = unit(cross(ax, n)).map((x) => -x), [h, d] = [F[6](l), F[7](l)], e = l - elbow;
      /* a: 0 outwards, a quarter before */ let q = 0; const inner = Math.PI * 0.62; let da = a - inner; da = Math.atan2(Math.sin(da), Math.cos(da));
      folds.forEach(([at0, deep, slope, wide], k) => { const j = nz(k + own), dd = e - at0 - 0.008 * (j - 0.5) + slope * (Math.sqrt(da * da + 0.05) - 0.22) * (da > 0 ? 1.2 : 0.8), w = 0.0068 + 0.002 * j; q -= deep * 1.5 * Math.exp(-((dd / w) ** 2)) * Math.exp(-((da / wide) ** 2)); q += deep * 0.8 * Math.exp(-(((dd - 0.0125) / 0.009) ** 2)) * Math.exp(-((da / wide) ** 2)); });
      const cu = L - l; q += 0.0022 * Math.exp(-(((cu - 0.05) / 0.012) ** 2)) * (0.6 + 0.4 * Math.sin(a + own)) - 0.0018 * Math.exp(-(((cu - 0.072) / 0.01) ** 2)) + 0.0015 * Math.exp(-(((cu - 0.1) / 0.014) ** 2)) * Math.sin(a * 2 + own);
      /* long soft drags down the upper arm, and the head of the sleeve eased in */ q += 0.0016 * sst(0.03, 0.09, l) * sst(elbow - 0.03, elbow - 0.12, l) * Math.sin(a * 3 + l * 26 + own) + 0.0016 * Math.exp(-(((l - 0.028) / 0.02) ** 2)) * Math.sin(a * 11 + own) * sst(-0.2, 0.6, Math.cos(a));
      /* the point of the elbow stands out behind */ const el = 0.006 * Math.exp(-((e / 0.035) ** 2)) * Math.max(0, Math.cos(a - Math.PI * 1.55)) ** 2;
      const r = [Math.cos(a) * (h + q + el), Math.sin(a) * (d + q + el)], p = add(add(c, out, r[0]), ax, r[1]); return [g * p[0], p[1], p[2]]; };
    const S = g > 0 ? 'L' : 'R', weigh = (p, r) => { const l = r * L, e = l - elbow, f = sst(-0.045, 0.045, e), c = sst(0.075, 0.0, l); return put({ ['shou' + S]: 0.55 * c * (1 - f), sp4: 0.2 * c * (1 - f), ['arm' + S]: (1 - 0.75 * c) * (1 - f), ['fore' + S]: f }); };
    shell({ name: 'sleeve' + S, rows: near(seq(0, 1, 118), false, true, 0.004), cols: seq(0, 2 * PI, 72).slice(0, -1), at, weigh, closed: true, rim: { r1: true }, flip: g > 0 });
  } }

/* ==== the lapels: turned back from the roll line, a breast's width broad, with a peak ==== */
const front = (x, y, h) => { const w = Wa(y), f = Wf(y), b = Wb(y), n = Wn(y), zc = f * 0.28 + b * 0.72, k = (1 - Math.min(0.995, Math.abs(x) / w) ** n) ** (1 / n), z = zc + (f - zc) * k; /* out along the breast's own slope */ const nx = (x / w) * 0.9, l = Math.hypot(nx, 1); return [x + (h * nx) / l, y, z + h / l]; };
const lapelOut = [line([0, 0.12, 0.3, 0.5, 0.7, 0.88, 1], [-0.1, -0.078, -0.026, 0.034, 0.088, 0.127, 0.147]), line([0, 0.12, 0.3, 0.5, 0.7, 0.88, 1], [BREAK, 1.202, 1.222, 1.256, 1.298, 1.338, 1.372])], GORGE = 1.425;
for (const g of [1, -1]) shell({ name: 'lapel' + g, rows: near(seq(0, 1, 40), false, true, 0.006), cols: near([0, 0.02, 0.05, 0.09, ...seq(0.14, 1, 16)], false, true, 0.02), rim: { c1: true, r1: true }, thick: 0.0036, back: 0.012, flip: g < 0,
  at: (t, s) => { const y0 = BREAK + (GORGE - BREAK) * t, x0 = roll(y0), x1 = lapelOut[0](t), y1 = lapelOut[1](t), k = s, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k + 0.006 * Math.sin(PI * k) * t, wide = Math.min(1, Math.hypot(x1 - x0, y1 - y0) / 0.05);
    const h = (g > 0 ? 0.0052 : 0) * sst(0.13, 0.09, x) + 0.0045 * sst(0, 0.05, s) + wide * (0.0062 * Math.sin(PI * Math.min(1, s * 1.15) ** 0.55) + 0.0018 * Math.sin(s * 3 + t * 5)) + 0.0016, hid = g < 0 ? sst(0.004, -0.004, x + edge(y)) : 0, q = front(x, y, h * (1 - hid) - 0.005 * hid); if (s === 0) { const e = torso(0, y0); return [g * e[0], e[1], e[2]]; } return [g * q[0], q[1], q[2]]; }, weigh: bodice });

/* ==== the collar: it stands to the hair behind, turns, and lies on the shoulders ==== */
{ const col = (v, s) => { /* v: -1 his right end … 0 behind … 1 his left end; s: from where it is sewn, up, over, to its edge */
    const a = Math.abs(v), g = Math.sign(v) || 1, th = PI * (1 - a), t = th; void t;
    /* the neck's line, seen from above: from the gorge round behind */
    const ang = PI - a * 2.62, nx = Math.sin(ang) * 0.079, nzz = 0.008 + (Math.cos(ang) > 0 ? 0.074 : 0.062) * Math.cos(ang), fr = sst(0.55, 1, a);
    const base = [nx, 1.492 - 0.055 * fr - 0.0 * a, nzz], top = [nx * (1.02 + 0.03 * fr), 1.545 - 0.028 * sst(0.2, 0.62, a) - 0.085 * sst(0.55, 1, a), nzz * 1.03 + 0.004 * fr];
    const o = [Math.sin(ang) * (0.128 + 0.012 * sst(0.3, 0.6, a)), 1.462 + 0.012 * sst(0.1, 0.45, a) - 0.082 * sst(0.55, 1, a), 0.004 + (Math.cos(ang) > 0 ? 0.118 : 0.092) * Math.cos(ang)];
    let p; if (s < 0.35) p = mix(base, top, s / 0.35); else { const k = (s - 0.35) / 0.65, up = 0.011 * Math.sin(PI * Math.min(1, k * 1.05) ** 0.6); p = mix(top, o, k); const dir = unit([Math.sin(ang), 0.55, Math.cos(ang)]); p = add(p, dir, up + 0.0055 * sst(0, 0.12, k)); }
    /* it does not go into the coat it lies on */
    if (s > 0.36 && a > 0.62) { const q = front(p[0], p[1], 0.0075 + 0.005 * Math.sin(PI * Math.min(1, (s - 0.35) / 0.65)) * sst(1, 0.8, a) + (g > 0 ? over(p[0], p[1]) : 0)), k = sst(0.62, 0.78, a); if (p[2] < q[2]) p = mix(p, [p[0], p[1], q[2]], k); }
    if (s > 0.4 && a < 0.78) { const inside = (y) => { const w = Wa(y), f = Wf(y), b = Wb(y), zc = f * 0.28 + b * 0.72, n = Wn(y); return (Math.abs(p[0]) / w) ** n + (Math.abs(p[2] - zc) / (p[2] > zc ? f - zc : zc - b)) ** n < 1; }; let y = 1.502; while (y > 1.3 && !inside(y)) y -= 0.0015; const lie = y + 0.0065 + 0.004 * Math.sin(PI * Math.min(1, (s - 0.35) / 0.65)); if (p[1] < lie) p = [p[0], p[1] + (lie - p[1]) * sst(0.78, 0.6, a), p[2]]; }
    return [g * p[0], p[1], p[2]]; };
  shell({ name: 'collar', rows: near([0, 0.12, 0.24, 0.33, 0.37, 0.41, 0.47, ...seq(0.54, 1, 9)], false, true, 0.02), cols: near(seq(-1, 1, 88), true, true, 0.006), at: (s, v) => col(v, s), weigh: bodice, rim: { r1: true, c0: true, c1: true }, thick: 0.0036, back: 0.012, mark: 1, flip: false }); }

/* ==== the buttons: two rows that come together at the waist, two at the hips behind, two at each cuff ==== */
const dot3 = (name, c, n, r, weigh, mark = 3) => { const u = unit(cross([0, 1, 0], n)), w = cross(n, u); shell({ name, rows: [[1, -0.002], [1, 0.0016], [0.86, 0.0036], [0.5, 0.005], [0.02, 0.0054]], cols: seq(0, 2 * PI, 16).slice(0, -1), closed: true, mark, weigh: () => weigh(c), flip: true, at: ([k, h], a) => add(add(add(c, u, r * k * Math.cos(a)), w, r * k * Math.sin(a)), n, h) }); };
for (const [y, x] of [[1.243, 0.1], [1.188, 0.083], [1.135, 0.063], [1.093, 0.05]]) for (const g of [1, -1]) { const h = g < 0 || x < 0.1 ? over(g * x, y) : 0, c = front(g * x, y, h), n = unit(cross(sub(front(g * x + 0.01, y, h), c), sub(front(g * x, y + 0.01, h), c))); dot3('button', c, n, 0.0105, bodice); }
for (const g of [1, -1]) { const [x, z] = round(PI - g * 0.42, Wa(1.082), Wf(1.082), Wb(1.082), 2.05); dot3('button', [x, 1.082, z], unit([x, 0, z - 0.03]), 0.0105, bodice); }

/* ==== what is seen between the lapels: a waistcoat of black silk, the shirt's edge, the black neckcloth wound twice and tied ==== */
shell({ name: 'waistcoat', rows: seq(1.475, 1.12, 24), cols: seq(-1.15, 1.15, 40), mark: 4, weigh: bodice, flip: true, at: (y, a) => { const [x, z] = round(a, Wa(y), Wf(y), Wb(y), Wn(y)), l = Math.hypot(x, z) || 1; return [x - (0.011 * x) / l, y, z - (0.011 * z) / l]; } });
{ const cy = 0.012, neckW = (p) => { const k = sst(1.42, 1.52, p[1]), u = sst(1.47, 1.54, p[1]); return put({ sp4: 1 - k, nk1: k * (0.85 - 0.45 * u), nk2: k * (0.15 + 0.45 * u) }); };
  const [Na, Nf, Nb] = table([[1.38, 0.09, 0.118, -0.06], [1.41, 0.084, 0.106, -0.058], [1.44, 0.079, 0.097, -0.058], [1.47, 0.0755, 0.089, -0.059], [1.5, 0.0735, 0.086, -0.06], [1.525, 0.0725, 0.086, -0.061], [1.55, 0.072, 0.086, -0.062]]);
  const flesh = new Map(), wideAt = (y, a) => { const k = `${Math.round(y * 250)},${Math.round(a * 12)}`; let r = flesh.get(k); if (r === undefined) { r = 0; const y0 = Math.round(y * 250) / 250, a0 = Math.round(a * 12) / 12; for (let i = 0; i < fine.n; i++) { if (Math.abs(skinP[3 * i + 1] - y0) > 0.009 || Math.abs(skinP[3 * i]) > 0.11) continue; const x = skinP[3 * i], z = skinP[3 * i + 2] - 0.012, e = Math.atan2(x, z) - a0; if (Math.abs(Math.atan2(Math.sin(e), Math.cos(e))) < 0.3) r = Math.max(r, Math.hypot(x, z)); } flesh.set(k, r); } return r; };
  void wideAt; const band = (y, a, o) => { const yy = y - 0.02 * Math.cos(a), [x, z] = round(a, Na(y) + o, Nf(y) + o - 0.0, Nb(y) - o, 2.1); return [x, yy, z + 0.0 * cy]; };
  shell({ name: 'neckcloth', rows: near(seq(0, 1, 40), true, true, 0.004), cols: seq(0, 2 * PI, 72).slice(0, -1), closed: true, mark: 5, weigh: neckW, flip: true, at: (t, a) => { const y = 1.532 - 0.128 * t, w = a + 0.5 * Math.sin(a), fold = 0.0021 * Math.sin(t * 24 + 1.6 * Math.sin(a) + 0.5 * Math.sin(a * 3)) + 0.0014 * Math.sin(t * 41 - 2.2 * Math.cos(a) + 1); void w; return band(y, a, 0.005 + fold - 0.0015 * sst(0.1, 0, t)); } });
  shell({ name: 'shirt', rows: seq(0, 1, 5), cols: seq(0.55, 2 * PI - 0.55, 60), mark: 6, weigh: neckW, rim: { r0: true, c0: true, c1: true }, thick: 0.0015, flip: true, at: (t, a) => band(1.551 - 0.034 * t + 0.006 * Math.cos(a), a, -0.0008) });
  const kn = [0, 1.462, 0.108], bw = () => put({ sp4: 0.35, nk1: 0.65 });
  shell({ name: 'knot', rows: seq(-1, 1, 10), cols: seq(0, 2 * PI, 20).slice(0, -1), closed: true, mark: 5, weigh: bw, at: (t, a) => [kn[0] + 0.012 * t, kn[1] + Math.cos(a) * 0.0135 * (0.75 + 0.25 * t * t) + 0.0012 * Math.sin(a * 5), kn[2] + Math.sin(a) * 0.0105 * (0.8 + 0.2 * t * t)] });
  for (const g of [1, -1]) for (const [len, drop, wide, tw] of [[0.052, 0.012, 0.0165, 0.3], [0.043, 0.04, 0.012, 0.9]]) shell({ name: 'bow', rows: seq(0, 1, 16), cols: seq(0, 2 * PI, 18).slice(0, -1), closed: true, mark: 5, weigh: bw, flip: g < 0, at: (t, a) => { const w = wide * (0.42 + 0.58 * sst(0, 0.7, t)) * (1 - 0.35 * sst(0.86, 1, t)), th = 0.0065 * (0.5 + 0.5 * Math.sin(PI * Math.min(1, t * 0.9 + 0.1))) * (1 - 0.75 * sst(0.8, 1, t)), pl = 0.0016 * Math.sin(Math.cos(a) * 7 + g) * (1 - 0.5 * t), y = Math.cos(a) * w, z = Math.sin(a) * th + pl; return [kn[0] + g * (0.008 + len * t), kn[1] - drop * t * (0.5 + 0.5 * t) + y * Math.cos(tw * t), kn[2] - 0.001 - 0.028 * t * t + z + y * Math.sin(tw * t) * 0.3]; } }); }

/* ==== long trousers, straight, held by a strap under the boot ==== */
const T = [ /* y; the middle x, z; half as wide, half as deep */ [0.82, 0.112, 0.012, 0.08, 0.088], [0.7, 0.115, 0.013, 0.081, 0.087], [0.6, 0.119, 0.013, 0.078, 0.084], [0.5, 0.123, 0.011, 0.0725, 0.08], [0.4, 0.127, -0.002, 0.066, 0.075], [0.3, 0.131, -0.01, 0.061, 0.071], [0.2, 0.134, -0.012, 0.0545, 0.067], [0.12, 0.138, -0.004, 0.0495, 0.074], [0.06, 0.142, 0.009, 0.049, 0.088]], [Tx, Tz, Tw, Td] = table(T);
for (const g of [1, -1]) shell({ name: 'leg', rows: near(seq(0.82, 0.062, 70), false, true), cols: seq(0, 2 * PI, 60).slice(0, -1), closed: true, mark: 7, rim: { r1: true }, thick: 0.0025, back: 0.012, flip: g < 0,
  weigh: (p) => { const y = p[1], k = sst(0.55, 0.455, y), f = 0.55 * sst(0.14, 0.05, y); return put({ [g > 0 ? 'thighL' : 'thighR']: 1 - k, [g > 0 ? 'shinL' : 'shinR']: k * (1 - f), [g > 0 ? 'footL' : 'footR']: k * f }); },
  at: (y, a) => { const s = Math.sin(a), c = Math.cos(a), own = g > 0 ? 0 : 5, hem = sst(0.2, 0.06, y), yy = y + hem * (0.034 * sst(-0.3, 1, s) - 0.026 * sst(0.2, -0.9, s));
    let q = -0.0035 * Math.exp(-(((y - 0.505 + 0.02 * s) / 0.011) ** 2)) * sst(0.3, -0.7, s) - 0.003 * Math.exp(-(((y - 0.47 - 0.03 * s) / 0.012) ** 2)) * sst(0.5, -0.5, s) + 0.003 * Math.exp(-(((y - 0.165 - 0.018 * c) / 0.016) ** 2)) * (0.5 + 0.5 * s) - 0.0035 * Math.exp(-(((y - 0.135 + 0.014 * c) / 0.011) ** 2)) * (0.5 + 0.5 * s) + 0.0024 * Math.sin(a * 3 + y * 17 + own) * sst(0.1, 0.35, y); q += 0.0012 * Math.sin(y * 60 + a * 2 + own) * sst(0.45, 0.2, y);
    return [g * (Tx(y) + c * (Tw(y) + q)), yy, Tz(y) + s * (Td(y) + q)]; } });

/* ==== the boots: narrow, a low heel, a toe cut nearly square ==== */
{ const H = [0.127, -0.056], E = [0.206, 0.232], L = Math.hypot(E[0] - H[0], E[1] - H[1]), d = [(E[0] - H[0]) / L, (E[1] - H[1]) / L], [bw, bh, bs] = table([ /* along the foot; half as wide, how high its back is, how high the sole stands */ [0, 0.0004, 0.06, 0.0], [0.004, 0.014, 0.08, -0.004], [0.03, 0.028, 0.115, -0.006], [0.12, 0.0335, 0.13, -0.006], [0.27, 0.032, 0.125, -0.004], [0.4, 0.033, 0.098, 0.008], [0.55, 0.039, 0.07, 0.0], [0.7, 0.0435, 0.052, -0.008], [0.84, 0.039, 0.039, -0.008], [0.94, 0.031, 0.031, -0.006], [0.985, 0.022, 0.024, -0.002], [1, 0.0004, 0.012, 0.006]]);
  for (const g of [1, -1]) shell({ name: 'boot', rows: [0, 0.002, 0.004, 0.008, 0.015, 0.03, ...seq(0.06, 0.92, 26), 0.94, 0.955, 0.968, 0.978, 0.986, 0.992, 0.997, 1], cols: seq(0, 2 * PI, 36).slice(0, -1), closed: true, mark: 3, flip: g < 0, weigh: (p) => { const t = ((p[0] * g - H[0]) * d[0] + (p[2] - H[1]) * d[1]) / L, k = sst(0.62, 0.78, t); return put({ [g > 0 ? 'footL' : 'footR']: 1 - k, [g > 0 ? 'toeL' : 'toeR']: k }); },
    at: (t, a) => { const w = bw(t), top = bh(t), lo = bs(t), c = Math.cos(a), s = Math.sin(a), up = s > 0, h = (top - lo) * (up ? 0.72 : 0.28), y0 = lo + (top - lo) * 0.28, x = Math.sign(c) * Math.abs(c) ** (up ? 1 : 0.45) * w * (up ? 1 - 0.18 * s * s : 1), y = y0 + Math.sign(s) * Math.abs(s) ** (up ? 0.95 : 0.4) * h, bend = 0.006 * Math.sin(PI * t); return [g * (H[0] + d[0] * L * t + d[1] * (x - bend)), y, H[1] + d[1] * L * t - d[0] * (x - bend)]; } }); }

/** how much of the sky a place sees: the whole is drawn from many sides into maps of depth, and each place asks every map whether it is seen */
export function openness(X, N, tris, dirs = 96, S = 420) {
  const n = X.length / 3, sum = new Float64Array(n), all = new Float64Array(n), c = [0, 1.02, 0], R = 0.62;
  for (let d = 0; d < dirs; d++) { const y = 1 - (d + 0.5) / dirs * 1.55, r = Math.sqrt(Math.max(0, 1 - y * y)), a = d * 2.399963, D = [Math.cos(a) * r, y, Math.sin(a) * r], U = unit(cross(Math.abs(y) > 0.95 ? [1, 0, 0] : [0, 1, 0], D)), V = cross(D, U), Z = new Float32Array(S * S).fill(-9), u = new Float32Array(n), v = new Float32Array(n), w = new Float32Array(n), much = y > 0 ? 1 : 0.45;
    for (let i = 0; i < n; i++) { const p = [X[3 * i] - c[0], X[3 * i + 1] - c[1], X[3 * i + 2] - c[2]]; u[i] = (dot(p, U) / R + 1) * S / 2; v[i] = (dot(p, V) / R + 1) * S / 2; w[i] = dot(p, D); }
    for (let t = 0; t < tris.length; t += 3) { const [i, j, k] = [tris[t], tris[t + 1], tris[t + 2]], x0 = Math.max(0, Math.floor(Math.min(u[i], u[j], u[k]))), x1 = Math.min(S - 1, Math.ceil(Math.max(u[i], u[j], u[k]))), y0 = Math.max(0, Math.floor(Math.min(v[i], v[j], v[k]))), y1 = Math.min(S - 1, Math.ceil(Math.max(v[i], v[j], v[k]))), q = (u[j] - u[i]) * (v[k] - v[i]) - (u[k] - u[i]) * (v[j] - v[i]); if (Math.abs(q) < 1e-9) continue;
      for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) { const a1 = ((xx - u[i]) * (v[k] - v[i]) - (u[k] - u[i]) * (yy - v[i])) / q, a2 = ((u[j] - u[i]) * (yy - v[i]) - (xx - u[i]) * (v[j] - v[i])) / q; if (a1 < -0.02 || a2 < -0.02 || a1 + a2 > 1.02) continue; const z = w[i] + a1 * (w[j] - w[i]) + a2 * (w[k] - w[i]); if (z > Z[yy * S + xx]) Z[yy * S + xx] = z; } }
    for (let i = 0; i < n; i++) { const co = N[3 * i] * D[0] + N[3 * i + 1] * D[1] + N[3 * i + 2] * D[2]; if (co <= 0.02) continue; const xx = Math.round(u[i]), yy = Math.round(v[i]); all[i] += co * much; if (xx < 0 || yy < 0 || xx >= S || yy >= S || w[i] > Z[yy * S + xx] - 0.0045 - 0.004 * (1 - co)) sum[i] += co * much; } }
  return sum.map((x, i) => (all[i] ? x / all[i] : 0));
}

/* ==== all into one part; how much of the sky each place sees is reckoned once, on the standing man ==== */
{ const n = parts.reduce((s, p) => s + p.n, 0), X = new Float64Array(3 * n), W = new Float64Array(n * nB), mark = new Uint8Array(n), rib = new Float32Array(2 * n).fill(-1), quads = []; let o = 0;
  for (const p of parts) { X.set(p.X, 3 * o); if (p.name === 'skirt') for (let v = 0; v < p.n; v++) { const [u, y] = p.place(v); rib[2 * (o + v)] = u; rib[2 * (o + v) + 1] = (WAIST - y) / (WAIST - HEM); } mark.fill(p.mark, o, o + p.n); for (const q of p.quads) quads.push(q.map((v) => v + o)); const RC = p; void RC; for (let v = 0; v < p.n; v++) { const q = [p.X[3 * v], p.X[3 * v + 1], p.X[3 * v + 2]]; let w; if (p.name.startsWith('sleeve')) { /* the row it stands in */ const cols = 72, row = Math.floor(v / cols), rows = p.n / cols - 3; w = p.weigh(q, Math.min(1, row / (rows - 1))); } else w = p.weigh(q); W.set(w, (o + v) * nB); } o += p.n; }
  const tris = M.trisOf(quads), N = M.normalsOf(X, tris);
  const shade = openness(X, N, tris);
  /* the ribs the skirts hang from: places round the waist and down to the hem, at rest */
  const RIBS = 32, ROWS = 7, flat = (u, y) => { const w = Sa(y), f = Sf(y), b = Sb(y), a0 = angOf(edge(y), w, 2), a1 = 2 * PI + angOf(-edge(y), w, 2), a = a0 + (a1 - a0) * u, [x, z] = round(a, w, f, b, 2.05); return [x, y, z]; }, hang = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < RIBS; c++) hang.push(...flat(c / (RIBS - 1), WAIST - (WAIST - HEM) * (r / (ROWS - 1))));
  const hw = new Float64Array(RIBS * ROWS * nB); for (let i = 0; i < RIBS * ROWS; i++) hw[i * nB + bi.hips] = 1; const ribs = { n: RIBS, rows: ROWS, rest: Array.from(M.unskin(Float64Array.from(hang), M.blend(J, stand(1), hw, RIBS * ROWS)), (x) => +x.toFixed(5)) };
  writeFileSync(join(made, 'redingote.json'), JSON.stringify({ n, X: Array.from(M.unskin(X, M.blend(J, stand(1), W, n)), (x) => +x.toFixed(5)), W: Array.from(W, (x) => +x.toFixed(4)), levels: [quads], hang: Array.from(X, (x) => +x.toFixed(5)), collar: Array.from(mark), shade: Array.from(shade, (x) => +x.toFixed(3)), rib: Array.from(rib, (x) => +x.toFixed(4)), ribs, names: parts.map((p) => [p.name, p.n]) })); void dot; void bT;
  console.log('redingote', n, 'points', tris.length / 3, 'triangles'); }

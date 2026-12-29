/* tools/living/body.mjs — H-52: one whole man for all scenes. MakeHuman's man (CC0) with his bones and weights; the clothes cut as they
   were cut (straight and wide), let hang on him by sim.mjs, and taken back to the bind pose with their folds; each part in one piece from
   the collar to the cuff and the hem. The years, the weight, the build and the height are changes of the same net.
     node tools/living/body.mjs <folder with MakeHuman's files> [part …]   →  src/field3d/living/body.bin
   The folder holds, of makehumancommunity/makehuman at a8bc2d54 (makehuman/data): 3dobjs/base.obj, rigs/default.mhskel,
   rigs/default_weights.mhw and the targets named in SHAPES. Parts already made are kept in <folder>/made. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as M from './mh.mjs';
import { drape } from './sim.mjs';

const dir = process.argv[2], only = process.argv.slice(3), made = join(dir, 'made'), out = new URL('../../src/field3d/living/', import.meta.url).pathname;
mkdirSync(made, { recursive: true }); mkdirSync(out, { recursive: true });
const nB = M.BONES.length, bi = M.boneIndex, D = 3 + nB;
const o = M.readObj(dir), N = o.V.length, nv = N / 3;
const T = (n) => M.readTarget(dir, n, N), sum = (...l) => l.reduce((a, b) => M.add(a, b));
const young = sum(o.V, T('caucasian-male-young'), T('universal-male-young-averagemuscle-averageweight'));
export const SHAPES = {
  old: sum(o.V, T('caucasian-male-old'), T('universal-male-old-averagemuscle-averageweight')),
  fat: M.add(young, M.add(T('universal-male-young-averagemuscle-maxweight'), T('universal-male-young-averagemuscle-averageweight'), -1)),
  thin: M.add(young, M.add(T('universal-male-young-averagemuscle-minweight'), T('universal-male-young-averagemuscle-averageweight'), -1)),
  strong: M.add(young, M.add(T('universal-male-young-maxmuscle-averageweight'), T('universal-male-young-averagemuscle-averageweight'), -1)),
  tall: M.add(young, T('male-young-averagemuscle-averageweight-maxheight')), short: M.add(young, T('male-young-averagemuscle-averageweight-minheight')),
};
const bodyV = [...new Set(o.faces.body.flat().map(([v]) => v))];
const ground = (P) => { let y = Infinity; for (const v of bodyV) y = Math.min(y, P[3 * v + 1]); const Q = Float64Array.from(P); for (let i = 1; i < N; i += 3) Q[i] -= y; return Q; };
const P = ground(young), names = Object.keys(SHAPES), shapes = names.map((n) => ground(SHAPES[n]));
const rig = M.readRig(dir, nv), J = rig.groups.map((g) => M.meanOf(P, g)), jd = shapes.map((S) => rig.groups.map((g, b) => M.sub(M.meanOf(S, g), J[b])));
const quadsOf = (g) => o.faces[g].map((f) => f.map((t) => t[0]));

const all = { n: nv, D, A: new Float64Array(nv * D), quads: quadsOf('helper-tights') };
for (let v = 0; v < nv; v++) { for (let k = 0; k < 3; k++) all.A[v * D + k] = P[3 * v + k]; for (let b = 0; b < nB; b++) all.A[v * D + 3 + b] = rig.W[v * nB + b]; }
const tights = M.cut(all, () => true);
const pos = (m) => { const p = new Float64Array(m.n * 3); for (let v = 0; v < m.n; v++) for (let k = 0; k < 3; k++) p[3 * v + k] = m.A[v * m.D + k]; return p; };
const wei = (m) => { const p = new Float64Array(m.n * nB); for (let v = 0; v < m.n; v++) for (let b = 0; b < nB; b++) p[nB * v + b] = m.A[v * m.D + 3 + b]; return p; };
const putWei = (m, w) => { for (let v = 0; v < m.n; v++) for (let b = 0; b < nB; b++) m.A[v * D + 3 + b] = w[v * nB + b]; };
const sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const partW = (re) => { const l = M.BONES.map((b, i) => (re.test(b[0]) ? i : -1)).filter((i) => i >= 0); return (m, v) => { let s = 0; for (const b of l) s += m.A[v * D + 3 + b]; return s; }; };
const armW = partW(/^(arm|fore|hand|f\d)/), legW = partW(/^(thigh|shin|foot|toe)/);
const mid = (m, f, k) => f.reduce((s, v) => s + m.A[v * D + k] / f.length, 0), avg = (m, f, w) => f.reduce((s, v) => s + w(m, v) / f.length, 0);

/* the pose the clothes hang in: at ease, the arms down, the legs near one another */
const I = [0, 0, 0, 1], d = (a, b) => M.sub(J[bi[b]], J[bi[a]]);
const stand = (k) => {
  const t = {}, S = (q) => M.slerp(I, q, k);
  for (const [s, g] of [['L', 1], ['R', -1]]) {
    let a = M.qaim(d('arm' + s, 'fore' + s), [g * 0.2, -1, 0.02]);
    { /* the arm turned about its own line so that the elbow bends the way it bends at rest */ const ax = M.unit(d('arm' + s, 'fore' + s)), flat = (v) => M.unit(M.sub(v, ax.map((x) => x * M.dot(v, ax)))), rest = flat(d('fore' + s, 'hand' + s)), now = flat(M.qrot(M.qinv(a), [g * 0.02, -1, 0.25])); a = M.qmul(a, M.qaxis(ax, Math.atan2(M.dot(M.cross(rest, now), ax), M.dot(rest, now)))); }
    const f = M.qmul(M.qaim(M.qrot(a, d('fore' + s, 'hand' + s)), [g * 0.02, -1, 0.25]), a);
    t['clav' + s] = S(M.qaxis([0, 0, 1], -g * 0.1)); t['shou' + s] = t['clav' + s]; t['arm' + s] = S(a); t['fore' + s] = S(f);
    t['thigh' + s] = S(M.qaim(d('thigh' + s, 'shin' + s), [g * 0.03, -1, 0.02])); t['shin' + s] = S(M.qaim(d('shin' + s, 'foot' + s), [g * 0.03, -1, -0.03])); t['foot' + s] = I;
  }
  const q = M.posed(J, t);
  /* (the turn about the arm's own line shared out as the rig shares it: field3d/living/rig.ts) */
  for (const s of ['L', 'R']) { const a = bi['arm' + s], f = bi['fore' + s], wa = q.Q[a], wf = q.Q[f], tw = M.qtwist(M.qmul(M.qinv(q.Q[bi['clav' + s]]), wa), M.unit(d('arm' + s, 'fore' + s))), roll = M.qtwist(M.qmul(M.qinv(wa), wf), M.unit(d('fore' + s, 'hand' + s))); q.Q[a] = M.qmul(wa, M.qpart(tw, -0.62)); q.Q[bi['shou' + s]] = M.slerp(q.Q[bi['clav' + s]], q.Q[a], 0.22); q.Q[f] = M.qmul(wf, M.qpart(roll, -0.8)); }
  return q;
};
const fine = M.subdivide(tights), bP = pos(fine), bW = wei(fine), bT = M.trisOf(fine.quads);
const bodyAt = (k) => ({ P: M.skin(bP, M.blend(J, stand(k), bW, fine.n)), tris: bT });
/** the body with a garment already on it, for the next one to lie over */
function overAt(name) {
  const g = JSON.parse(readFileSync(join(made, name + '.json'), 'utf8')), n = g.n, X = Float64Array.from(g.X), W = Float64Array.from(g.W), tris = [...bT, ...M.trisOf(g.levels[0]).map((v) => v + fine.n)];
  return (k) => { const a = bodyAt(k).P, b = M.skin(X, M.blend(J, stand(k), W, n)), Q = new Float64Array(a.length + b.length); Q.set(a); Q.set(b, a.length); return { P: Q, tris }; };
}

/* rings of net let down from an open edge */
function letDown(m, loop, rings, place) {
  const L = loop.length, A = new Float64Array((m.n + rings * L) * D), quads = m.quads.slice(); A.set(m.A);
  const at = (r, j) => (r === 0 ? loop[(j + L) % L] : m.n + (r - 1) * L + ((j + L) % L));
  for (let r = 1; r <= rings; r++) loop.forEach((v, i) => { place(A.subarray(at(r, i) * D, (at(r, i) + 1) * D), m.A.subarray(v * D, (v + 1) * D), r / rings, i / L); quads.push([at(r - 1, i), at(r - 1, i + 1), at(r, i + 1), at(r, i)]); });
  return { n: m.n + rings * L, D, A, quads };
}
const loopAt = (m, test) => M.loopsOf(m.quads).find((l) => test(M.meanOf(pos(m), l)));
/** the girth of the standing body at a height: its radius by the angle */
function girth(y, within = 0.2, eps = 0.02) {
  const r = new Float64Array(72), b = bodyAt(1).P;
  for (let v = 0; v < fine.n; v++) if (Math.abs(b[3 * v + 1] - y) < eps && Math.abs(b[3 * v]) < within && armW(fine, v) < 0.1) { const t = Math.floor((Math.atan2(b[3 * v + 2], b[3 * v]) / (2 * Math.PI) + 1) * 72) % 72; r[t] = Math.max(r[t], Math.hypot(b[3 * v], b[3 * v + 2])); }
  for (let pass = 0; pass < 6; pass++) for (let k = 0; k < 72; k++) if (!r[k]) r[k] = Math.max(r[(k + 71) % 72], r[(k + 1) % 72]);
  const s = Array.from(r, (_, k) => (r[(k + 71) % 72] + 2 * r[k] + r[(k + 1) % 72]) / 4);
  return (x, z) => { const a = ((Math.atan2(z, x) / (2 * Math.PI) + 1) * 72) % 72, f = Math.floor(a); return s[f % 72] * (1 - a + f) + s[(f + 1) % 72] * (a - f); };
}
const save = (name, m, X, extra = {}) => writeFileSync(join(made, name + '.json'), JSON.stringify({ n: m.n, X: Array.from(X, (x) => +x.toFixed(5)), W: Array.from(wei(m), (x) => +x.toFixed(4)), levels: m.levels ?? [m.quads], ...extra }));
const refine = (m, times) => { const levels = [m.quads]; for (let i = 0; i < times; i++) { m = M.subdivide(m); levels.unshift(m.quads); } m.levels = levels; return m; };

const BELT = 1.035;
const PARTS = {
  /* the linen shirt, cut of straight widths: 1.2 m round the chest, wider at the hem, to the middle of the thigh; belted low; the sleeves
     narrowing to the wrist; a low standing collar */
  shirt() {
    let m = M.cut(tights, (f) => { const y = mid(tights, f, 1), z = mid(tights, f, 2); return avg(tights, f, armW) > 0.5 || (y > 1.0 && y < 1.515 - (z - 0.02) * 0.42); });
    /* the edge of the neck made even */
    const neck = loopAt(m, (c) => Math.abs(c[0]) < 0.05 && c[1] > 1.4), c = [0, 0, 0.012];
    const wide = (x, z, y) => { const t = Math.atan2(z, x); let R = 0.066; for (let i = 0; i < fine.n; i++) if (Math.abs(bP[3 * i + 1] - y) < 0.014 && Math.abs(bP[3 * i]) < 0.1) { const e = Math.atan2(bP[3 * i + 2] - c[2], bP[3 * i]) - t; if (Math.abs(Math.atan2(Math.sin(e), Math.cos(e))) < 0.3) R = Math.max(R, Math.hypot(bP[3 * i], bP[3 * i + 2] - c[2])); } return Math.min(0.088, R + 0.005); };
    neck.forEach((v) => { const a = v * D, z = m.A[a + 2] - c[2]; m.A[a + 1] = 1.497 - 0.36 * z; const r = Math.hypot(m.A[a], z), R = wide(m.A[a], z, m.A[a + 1]); m.A[a] *= R / r; m.A[a + 2] = c[2] + z * R / r; });
    m = letDown(m, neck.slice(), 2, (q, v, k) => { q.set(v); q[1] += 0.03 * k; q[0] *= 1 - 0.05 * k; q[2] = c[2] + (q[2] - c[2]) * (1 - 0.05 * k); });
    const waist = loopAt(m, (e) => Math.abs(e[0]) < 0.05 && e[1] < 1.2), HEM = 0.6;
    m = letDown(m, waist, 11, (q, v, k) => {
      const y = v[1] + (HEM - v[1]) * k, s = 0.8 * sst(0.97, 0.68, y), l = sst(-0.13, 0.13, v[0]), h = sst(1.0, 0.93, y);
      q[0] = v[0]; q[1] = y; q[2] = v[2]; for (let b = 0; b < nB; b++) q[3 + b] = v[3 + b] * (1 - h) * (1 - s);
      q[3 + bi.hips] += h * (1 - s); q[3 + bi.thighL] += s * l; q[3 + bi.thighR] += s * (1 - l);
    });
    m = refine(m, 2); const w = wei(m); M.smooth(w, nB, m.quads, 24, 0.6);
    /* (a sleeve does not roll with the hand) */
    for (const s of ['L', 'R']) for (let v = 0; v < m.n; v++) { const a = v * nB, r = 0.8 * w[a + bi['foreT' + s]], q = 0.5 * w[a + bi['armT' + s]]; w[a + bi['foreT' + s]] -= r; w[a + bi['fore' + s]] += r; w[a + bi['armT' + s]] -= q; w[a + bi['arm' + s]] += q; }
    putWei(m, w);
    const p = pos(m), nr = M.normalsOf(p, M.trisOf(m.quads)), rest = Float64Array.from(p);
    for (let v = 0; v < m.n; v++) {
      const a = Math.min(1, armW(m, v) * 1.2), [x, y, z] = p.subarray(3 * v, 3 * v + 3), e = 0.008 + 0.012 * a * sst(1.42, 1.3, y);
      if (y < 1.485 || a > 0.1) for (let k = 0; k < 3; k++) rest[3 * v + k] += e * nr[3 * v + k];
      if (a > 0.9) { /* the sleeve: a tube about the arm's own line, narrowing to the wrist */
        const s = x > 0 ? 'L' : 'R', E = J[bi['fore' + s]], H = J[bi['hand' + s]], A0 = J[bi['arm' + s]], q = [x, y, z], ln = (p0, p1) => { const u = M.sub(p1, p0), t = Math.max(0, Math.min(1, M.dot(M.sub(q, p0), u) / M.dot(u, u))); return [p0.map((c0, k) => c0 + u[k] * t), t]; };
        const [f1, t1] = ln(A0, E), [f2, t2] = ln(E, H), low = t1 >= 0.999 || Math.hypot(...M.sub(q, f2)) < Math.hypot(...M.sub(q, f1)), f = low ? f2 : f1, along = low ? 1 + t2 : t1, R = along < 1 ? 0.078 - 0.012 * along : 0.066 - 0.022 * (along - 1), g = M.sub(q, f), l = Math.hypot(...g), k = sst(0.35, 0.8, along);
        for (let c0 = 0; c0 < 3; c0++) rest[3 * v + c0] += k * (f[c0] + g[c0] / l * R - rest[3 * v + c0]);
      }
      if (y < 1.4) { const k = sst(1.4, 1.28, y) * (1 - a), th = Math.atan2(z, x), h = sst(1.3, 0.6, y); rest[3 * v] += k * (Math.cos(th) * (0.225 + 0.085 * h) - rest[3 * v]); rest[3 * v + 2] += k * (Math.sin(th) * (0.15 + 0.085 * h) - rest[3 * v + 2]); }
    }
    M.smooth(rest, 3, m.quads, 3, 0.4); M.smooth(rest, 3, m.quads, 30, 0.6, (v) => armW(m, v) < 0.93);
    const R = girth(BELT), pins = new Uint8Array(m.n), on = [];
    for (let v = 0; v < m.n; v++) { if (rest[3 * v + 1] > 1.485 - 0.36 * (rest[3 * v + 2] - 0.012) && armW(m, v) < 0.1) pins[v] = 2; if (Math.abs(rest[3 * v + 1] - BELT) < 0.012 && armW(m, v) < 0.1) on.push(v); }
    const hold = [...pins.keys()].filter((v) => pins[v] === 2), y0 = on.map((v) => rest[3 * v + 1]), ang = on.map((v) => Math.atan2(rest[3 * v + 2], rest[3 * v]));
    const belt = (X, O, t) => {
      for (const v of hold) for (let k = 0; k < 3; k++) X[3 * v + k] = rest[3 * v + k];
      const k = Math.min(1, Math.max(0, (t - 0.25) / 0.25)); if (!k) return;
      on.forEach((v, j) => { const i = 3 * v, r = Math.hypot(X[i], X[i + 2]), far = R(X[i], X[i + 2]) + 0.008 + (1 - k) * 0.12; const pl = far + 0.004 + 0.0045 * Math.sin(ang[j] * 21 + 1.7 * Math.sin(ang[j] * 3)); if (r > far || k === 1) { const a = Math.atan2(X[i + 2], X[i]), da = Math.atan2(Math.sin(ang[j] - a), Math.cos(ang[j] - a)), b = a + 0.3 * da, q = k === 1 ? pl : Math.min(r, far); X[i] = Math.cos(b) * q; X[i + 2] = Math.sin(b) * q; } X[i + 1] = y0[j] + 0.022 * k; });
    };
    const X = drape({ n: m.n, quads: m.quads, rest, start: rest, bodyAt: overAt('trousers'), belt, pins, seconds: 4, friction: 0.15, thick: 0.005, hull: { on: Uint8Array.from({ length: m.n }, (_, v) => (rest[3 * v + 1] < 1.0 && armW(m, v) < 0.1 ? 1 : 0)), arm: (v) => v < fine.n && armW(fine, v) > 0.05 }, log: 'shirt' });
    save('shirt', m, M.unskin(X, M.blend(J, stand(1), wei(m), m.n)), { hang: Array.from(X, (x) => +x.toFixed(4)) });
  },
  /* the linen trousers, wide, gathered under the knee into the foot-cloths */
  trousers() {
    let m = M.cut(tights, (f) => { const y = mid(tights, f, 1); return avg(tights, f, armW) < 0.3 && y < 1.03 && y > 0.36; });
    m = refine(m, 2); const w = wei(m); M.smooth(w, nB, m.quads, 16, 0.6); putWei(m, w);
    const p = pos(m), rest = Float64Array.from(p), nr = M.normalsOf(p, M.trisOf(m.quads));
    for (let v = 0; v < m.n; v++) {
      const [x, y, z] = p.subarray(3 * v, 3 * v + 3), s = x > 0 ? 'L' : 'R', a = J[bi['thigh' + s]], b = J[bi['shin' + s]], t = (y - a[1]) / (b[1] - a[1]), cx = a[0] + (b[0] - a[0]) * t, cz = a[2] + (b[2] - a[2]) * t;
      const k = sst(0.9, 0.7, y), R = 0.094, r = Math.hypot(x - cx, z - cz); for (let c = 0; c < 3; c++) rest[3 * v + c] += 0.012 * nr[3 * v + c];
      rest[3 * v] += k * (cx + ((x - cx) / r) * R - rest[3 * v]); rest[3 * v + 2] += k * (cz + ((z - cz) / r) * R - rest[3 * v + 2]);
      if (y < 0.75) rest[3 * v + 1] = 0.75 - (0.75 - y) * 1.14;
    }
    M.smooth(rest, 3, m.quads, 2, 0.4);
    const tie = [], top = []; for (let v = 0; v < m.n; v++) { if (p[3 * v + 1] < 0.415) tie.push(v); if (p[3 * v + 1] > 1.0) top.push(v); }
    const Bk = M.blend(J, stand(1), wei(m), m.n), end = M.skin(M.add(p, nr, 0.006), Bk), start = M.add(p, nr, 0.012);
    const belt = (X, O, t) => { const k = Math.min(1, t / 0.35); for (const v of tie) for (let c = 0; c < 3; c++) X[3 * v + c] = start[3 * v + c] + (end[3 * v + c] - start[3 * v + c]) * k * k * (3 - 2 * k); for (const v of top) for (let c = 0; c < 3; c++) X[3 * v + c] = start[3 * v + c] + (end[3 * v + c] - start[3 * v + c]) * k; };
    const X = drape({ n: m.n, quads: m.quads, rest, start, bodyAt, belt, seconds: 3, friction: 0.3, log: 'trousers' });
    save('trousers', m, M.unskin(X, Bk), { hang: Array.from(X, (x) => +x.toFixed(4)) });
  },
  /* the foot-cloths wound about the shin and the foot, and the shoes of bast over them */
  wraps() {
    let m = M.cut(tights, (f) => { const y = mid(tights, f, 1); return y < 0.44 && avg(tights, f, armW) < 0.3; }); m = refine(m, 2);
    const p = pos(m), nr = M.normalsOf(p, M.trisOf(m.quads)), X = Float64Array.from(p);
    for (let v = 0; v < m.n; v++) { const y = p[3 * v + 1], wind = Math.sin((y * 46 + Math.atan2(p[3 * v + 2], Math.abs(p[3 * v]) - 0.18) / 6.283) * 6.283), e = 0.013 + 0.0022 * wind * sst(0.1, 0.16, y); for (let k = 0; k < 3; k++) X[3 * v + k] += e * nr[3 * v + k]; }
    save('wraps', m, X);
  },
  shoes() {
    let m = M.cut(tights, (f) => { const y = mid(tights, f, 1), z = mid(tights, f, 2); return y < 0.055 + 0.03 * sst(0.0, -0.04, z) + 0.02 * sst(0.08, 0.16, z) && avg(tights, f, armW) < 0.3; }); m = refine(m, 2);
    const p = pos(m), nr = M.normalsOf(p, M.trisOf(m.quads)), X = Float64Array.from(p); M.smooth(X, 3, m.quads, 4, 0.5);
    for (let v = 0; v < m.n; v++) for (let k = 0; k < 3; k++) X[3 * v + k] += 0.02 * nr[3 * v + k];
    for (let v = 0; v < m.n; v++) X[3 * v + 1] = Math.max(-0.012, X[3 * v + 1]);
    save('shoes', m, X);
  },
  /* the woven belt over the shirt, its ends let down at the left; the cords of the bast shoes wound crosswise up the foot-cloths */
  belt() {
    const g = JSON.parse(readFileSync(join(made, 'shirt.json'), 'utf8')), H = g.hang, y = BELT + 0.035, r = new Float64Array(72);
    for (let v = 0; v < g.n; v++) if (Math.abs(H[3 * v + 1] - y) < 0.016 && Math.abs(H[3 * v]) < 0.2) { const t = Math.floor((Math.atan2(H[3 * v + 2], H[3 * v]) / (2 * Math.PI) + 1) * 72) % 72, l = Math.hypot(H[3 * v], H[3 * v + 2]); if (l < 0.19) r[t] = Math.max(r[t], l); }
    const base = girth(BELT); for (let k = 0; k < 72; k++) { const a = ((k + 0.5) / 72) * 2 * Math.PI, b = base(Math.cos(a), Math.sin(a)) + 0.01; r[k] = Math.min(Math.max(r[k], b), b + 0.012); }
    const s = Array.from(r, (_, k) => (r[(k + 71) % 72] + 2 * r[k] + r[(k + 1) % 72]) / 4), X = [], W = [], quads = [], wt = (w) => { const a = new Array(nB).fill(0); for (const [n, k] of w) a[bi[n]] = k; W.push(...a); };
    const tube = (pts, ry, rn, wOf, closed) => { /* pts: [point, outward, along] */ const S = 8, o0 = X.length / 3; pts.forEach(([p, out, t], i) => { const u = M.unit(M.cross(t, out)); for (let j = 0; j < S; j++) { const a = (j / S) * 2 * Math.PI, c = Math.cos(a), q = Math.sin(a), f = (x) => Math.sign(x) * Math.abs(x) ** 0.6; X.push(...p.map((c0, k) => c0 + u[k] * ry * f(q) + out[k] * rn * f(c))); wt(wOf(p, i)); } }); const L = pts.length; for (let i = 0; i < (closed ? L : L - 1); i++) for (let j = 0; j < S; j++) { const a = o0 + i * S, b = o0 + ((i + 1) % L) * S; quads.push([a + j, b + j, b + ((j + 1) % S), a + ((j + 1) % S)]); } };
    const at = (a) => { const f = ((a / (2 * Math.PI)) * 72 + 720 - 0.5) % 72, i = Math.floor(f), R = s[i] * (1 - f + i) + s[(i + 1) % 72] * (f - i) + 0.004; return [Math.cos(a) * R, y + 0.004 * Math.sin(a * 2 + 1), Math.sin(a) * R]; };
    const waistW = () => [['hips', 0.35], ['sp1', 0.65]];
    tube(Array.from({ length: 72 }, (_, k) => { const a = (k / 72) * 2 * Math.PI, p = at(a), t = M.unit(M.sub(at(a + 0.05), at(a - 0.05))); return [p, M.unit(M.cross(t, [0, -1, 0])), t]; }), 0.0195, 0.0045, waistW, true);
    const a0 = 1.02, k0 = at(a0), n0 = M.unit([k0[0], 0, k0[2]]);
    tube(Array.from({ length: 7 }, (_, i) => { const t = (i / 6) * Math.PI * 2; return [M.sub(k0, [-n0[0] * 0.009 - 0.007 * Math.cos(t) * n0[2], -0.009 * Math.sin(t), -n0[2] * 0.009 + 0.007 * Math.cos(t) * n0[0]]), n0, M.unit([Math.sin(t) * n0[2], Math.cos(t), -Math.sin(t) * n0[0]])]; }), 0.008, 0.006, waistW, false);
    for (const [dx, len] of [[-0.008, 0.2], [0.012, 0.165]]) tube(Array.from({ length: 12 }, (_, i) => { const t = i / 11, w = 0.012 * Math.sin(t * 3) * t; return [[k0[0] + n0[0] * (0.01 + 0.012 * t) + dx * (1 + 1.2 * t) + w, k0[1] - 0.006 - len * t, k0[2] + n0[2] * (0.01 + 0.012 * t)], n0, [0, -1, 0]]; }), 0.0095, 0.0025, (_, i) => { const t = Math.min(0.55, i * 0.06); return [['hips', 1 - t], ['thighL', t]]; }, false);
    const m = { n: X.length / 3, quads }, Wd = Float64Array.from(W), B = M.unskin(Float64Array.from(X), M.blend(J, stand(1), Wd, m.n));
    writeFileSync(join(made, 'belt.json'), JSON.stringify({ n: m.n, X: Array.from(B), W, levels: [quads], hang: X }));
  },
  cords() {
    const g = JSON.parse(readFileSync(join(made, 'wraps.json'), 'utf8')), look = M.grid(Float64Array.from(g.X), 0.02), nr = M.normalsOf(Float64Array.from(g.X), M.trisOf(g.levels[0])), X = [], W = [], quads = [];
    for (const [s, sg] of [['L', 1], ['R', -1]]) for (const way of [1, -1]) {
      const A0 = J[bi['shin' + s]], F = J[bi['foot' + s]], pts = [];
      for (let i = 0; i <= 64; i++) {
        const t = i / 64, yy = 0.09 + 0.325 * t, c = (yy - F[1]) / (A0[1] - F[1]), cx = F[0] + (A0[0] - F[0]) * c, cz = F[2] + (A0[2] - F[2]) * c + (yy < 0.2 ? 0.0 : -0.01), a = Math.PI / 2 + way * (0.5 + t * 2 * Math.PI * 2);
        let p = [cx + Math.cos(a) * 0.07, yy, cz + Math.sin(a) * 0.07]; for (let k = 0; k < 14; k++) { const [v, d0] = look(...p, 6); if (v < 0) break; const n = nr.subarray(3 * v, 3 * v + 3), q = [g.X[3 * v], g.X[3 * v + 1], g.X[3 * v + 2]], h = M.dot(M.sub(p, q), n) - 0.0022; if (Math.abs(h) < 1e-4 && d0 < 0.01) break; const dir = M.unit([cx - p[0], 0, cz - p[2]]), st = Math.max(0.0006, Math.min(0.02, Math.abs(h))) * Math.sign(h); p = [p[0] + dir[0] * st, yy, p[2] + dir[2] * st]; }
        pts.push(p);
      }
      const S = 5, o0 = X.length / 3;
      pts.forEach((p, i) => { const t = M.unit(M.sub(pts[Math.min(64, i + 1)], pts[Math.max(0, i - 1)])), [v] = look(...p, 6), out = v < 0 ? [0, 0, 1] : [...nr.subarray(3 * v, 3 * v + 3)], u = M.unit(M.cross(t, out)); for (let j = 0; j < S; j++) { const a = (j / S) * 2 * Math.PI; X.push(...p.map((c0, k) => c0 + 0.0032 * (u[k] * Math.sin(a) + 0.7 * out[k] * Math.cos(a)))); for (let b = 0; b < nB; b++) W.push(v < 0 ? (b === bi['shin' + s] ? 1 : 0) : g.W[v * nB + b]); } });
      for (let i = 0; i < 64; i++) for (let j = 0; j < S; j++) quads.push([o0 + i * S + j, o0 + (i + 1) * S + j, o0 + (i + 1) * S + ((j + 1) % S), o0 + i * S + ((j + 1) % S)]);
    }
    writeFileSync(join(made, 'cords.json'), JSON.stringify({ n: X.length / 3, X, W, levels: [quads] }));
  },
};
if (process.env.CHECK) { const S = M.blend(J, stand(1), rig.W, nv); writeFileSync('/tmp/liv/bodyP.json', JSON.stringify({ P: Array.from(M.skin(P, S)), T: M.trisOf(quadsOf('body')) })); }
for (const [n, f] of Object.entries(PARTS)) if (only.length ? only.includes(n) : !existsSync(join(made, n + '.json'))) { console.time(n); f(); console.timeEnd(n); }
export { M, o, P, J, jd, names, shapes, rig, nv, stand, made, out, bodyV, tights, fine, bP, bT, nB, bi, D, sst, armW, legW, mid, avg, pos, wei, putWei, letDown, loopAt, girth, save, refine, overAt, bodyAt, only };

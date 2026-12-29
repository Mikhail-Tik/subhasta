/* tools/living/dress1837.mjs — H-52: clothes of the winter of 1837 for the living body, cut and let hang as body.mjs does it: a civil frock coat
   drawn in at the waist with a rolled collar, an officer's coat buttoned to the chin, the grey greatcoat with its cape, long trousers over the
   boots, the black neckcloth, gloves. The cut is what the duel's own tailoring was made to (tools/duel/cloth.py, dress.py in lane DP).
     node tools/living/dress1837.mjs <folder with MakeHuman's files> [part …]   →  <folder>/made/<part>.json, then pack.mjs <folder> 1837 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { M, J, stand, made, tights, fine, bP, bT, nB, bi, D, sst, armW, mid, avg, pos, wei, putWei, letDown, loopAt, girth, save, refine, overAt, bodyAt } from './body.mjs';
import { drape } from './sim.mjs';
const only = process.argv.slice(3), load = (n) => JSON.parse(readFileSync(join(made, n + '.json'), 'utf8'));
const cc = [0, 0, 0.012], wide = (x, z, y) => { const t = Math.atan2(z, x); let R = 0.066; for (let i = 0; i < fine.n; i++) if (Math.abs(bP[3 * i + 1] - y) < 0.014 && Math.abs(bP[3 * i]) < 0.1) { const e = Math.atan2(bP[3 * i + 2] - cc[2], bP[3 * i]) - t; if (Math.abs(Math.atan2(Math.sin(e), Math.cos(e))) < 0.3) R = Math.max(R, Math.hypot(bP[3 * i], bP[3 * i + 2] - cc[2])); } return R + 0.007; };

/** the skirts are open before from the waist down, the left edge over the right, and behind from below the seat: each edge goes with its own leg */
function slitIn(m, waist, [front, back, over], HEM, WAIST) {
  const D0 = m.D, L = waist.length, first = m.n - (m.rings) * L, at = (r, j) => (r === 0 ? waist[(j + L) % L] : first + (r - 1) * L + ((j + L) % L)); let A = Array.from(m.A), n = m.n; const under = []; const quads = m.quads.map((f) => f.slice()), X = (v, k) => A[v * D0 + k];
  for (const [z, from, lap] of [[1, front, over], [-1, back, over * 0.6]]) {
    let j0 = 0, best = 9; waist.forEach((v, j) => { const d = Math.abs(X(v, 0)) + (X(v, 2) * z > 0 ? 0 : 9); if (d < best) { best = d; j0 = j; } });
    const r0 = Math.max(0, Math.round((WAIST - from) / (WAIST - HEM) * m.rings)), twin = new Map(); for (let r = r0 + 1; r <= m.rings; r++) { const v = at(r, j0); A.push(...A.slice(v * D0, (v + 1) * D0)); twin.set(v, n++); }
    const ahead = X(at(m.rings, j0 + 1), 0) > X(at(m.rings, j0), 0) ? 1 : -1; /* (which way round the loop his left lies) */
    const mine = new Set(); for (let r = r0; r < m.rings; r++) { const a = at(r, j0), b = at(r, j0 + 1), c = at(r + 1, j0 + 1), d = at(r + 1, j0); mine.add([a, b, c, d].sort((p, q) => p - q).join()); }
    for (const f of quads) if (mine.has(f.slice().sort((p, q) => p - q).join())) f.forEach((v, k) => { if (twin.has(v)) f[k] = twin.get(v); });
    for (let r = r0; r <= m.rings; r++) { const v = at(r, j0), t = twin.get(v) ?? v; under.push(ahead > 0 ? v : t, at(r, j0 - ahead)); }
    for (const [v, t] of twin) for (const [q, left] of [[t, ahead > 0], [v, ahead < 0]]) { const k = sst(WAIST, HEM, A[q * D0 + 1]); A[q * D0] += (left ? -1 : 1) * lap; A[q * D0 + 2] += z * (left ? 0.012 : -0.002); const w = q * D0 + 3, s = A[w + bi.thighL] + A[w + bi.thighR], u = A[w + bi.shinL] + A[w + bi.shinR], l = 0.5 + (left ? 0.5 : -0.5) * k; A[w + bi.thighL] = s * l; A[w + bi.thighR] = s * (1 - l); A[w + bi.shinL] = u * l; A[w + bi.shinR] = u * (1 - l); }
  }
  return { ...m, n, A: Float64Array.from(A), quads, under };
}
/** a coat: bodice, sleeves, skirt sewn on at the waist, a collar that stands and falls over */
function coat(name, { WAIST = 1.075, HEM, ease, gap, hemR, sleeve, open = 0, rise = 0.04, fall = 0.045, roll = 0.007, over, seconds = 4, bend = 4e-4, half = false, rings = 14, slit = null, pleat = 0 }) {
  let m = M.cut(tights, (f) => { const y = mid(tights, f, 1), z = mid(tights, f, 2); return avg(tights, f, armW) > 0.5 || (y > WAIST - 0.03 && y < 1.515 - (z - 0.02) * 0.42); });
  const neck = loopAt(m, (c) => Math.abs(c[0]) < 0.05 && c[1] > 1.4);
  neck.forEach((v) => { const a = v * D, z = m.A[a + 2] - cc[2], r = Math.hypot(m.A[a], z); m.A[a + 1] = 1.497 - 0.36 * z; const R = wide(m.A[a], z, m.A[a + 1]) + 0.004; m.A[a] *= R / r; m.A[a + 2] = cc[2] + z * R / r; });
  /* the opening goes down between the lapels */
  if (open) { const p0 = pos(m); for (let v = 0; v < m.n; v++) { const x = p0[3 * v], y = p0[3 * v + 1], z = p0[3 * v + 2]; if (z < 0.02 || y < 1.05 || Math.abs(x) > 0.16) continue; const k = Math.exp(-((x / 0.062) ** 2)) * sst(1.47 - open * 2.1, 1.47, y); m.A[v * D + 1] -= open * k; m.A[v * D + 2] += 0.35 * open * k * sst(1.5, 1.38, y - 0.0) * 0.6; } }
  const c0 = neck.slice(), up = 5; const n0 = m.n;
  m = letDown(m, c0, up * 2 + 1, (q, v, k, u) => {
    q.set(v); const z = v[2] - cc[2], r = Math.hypot(v[0], z) || 1, ox = v[0] / r, oz = z / r, front = Math.max(0, oz), h = rise * (1 - (open ? 0.55 : 0.1) * front * front), a = k * 2, s = Math.min(1, a), d = Math.max(0, a - 1);
    /* (on the shoulder it lies out, before and behind it hangs down) */ const flat = ox * ox * (oz > 0 && open ? 1 - 0.6 * oz : 1); q[1] += h * s - (h + fall * (1 + (open ? 0.5 : 0) * front) * (1 - 0.7 * flat) - 0.004) * d; const o = (open ? 0.006 : 0.003) * s + (roll * Math.sin(Math.min(1, d * 1.8) * Math.PI / 2) + ((open ? 0.01 : 0.026) + (open ? 0.02 : 0.036) * flat + (open ? 0.012 * front : 0)) * d); q[0] += ox * o; q[2] += oz * o;
  });
  const waist = loopAt(m, (e) => Math.abs(e[0]) < 0.05 && e[1] < 1.2);
  m = letDown(m, waist, rings, (q, v, k) => {
    const y = v[1] + (HEM - v[1]) * k, s = 0.7 * sst(0.95, 0.6, y), low = 0.35 * sst(0.5, 0.25, y), l = sst(-0.14, 0.14, v[0]), h = sst(1.05, 0.97, y);
    q[0] = v[0]; q[1] = y; q[2] = v[2]; for (let b = 0; b < nB; b++) q[3 + b] = v[3 + b] * (1 - h) * (1 - s);
    q[3 + bi.hips] += h * (1 - s); q[3 + bi.thighL] += s * l * (1 - low); q[3 + bi.thighR] += s * (1 - l) * (1 - low); q[3 + bi.shinL] += s * l * low; q[3 + bi.shinR] += s * (1 - l) * low;
  }); m.rings = rings;
  if (slit) m = slitIn(m, waist, slit, HEM, WAIST); const under = m.under ?? [];
  m = refine(m, 2); const w = wei(m); M.smooth(w, nB, m.quads, 20, 0.6);
  for (const s of ['L', 'R']) for (let v = 0; v < m.n; v++) { const a = v * nB, r = 0.8 * w[a + bi['foreT' + s]], q = 0.5 * w[a + bi['armT' + s]]; w[a + bi['foreT' + s]] -= r; w[a + bi['fore' + s]] += r; w[a + bi['armT' + s]] -= q; w[a + bi['arm' + s]] += q; }
  putWei(m, w);
  const p = pos(m), nr = M.normalsOf(p, M.trisOf(m.quads)), rest = Float64Array.from(p), collar = new Uint8Array(m.n), lower = new Uint8Array(m.n); /* (what lies under at the openings of the skirts) */
  /* (the collar is what lies higher than the line of the neck, or before the breast between the lapels: it keeps its cut) */
  const spread = (base) => { const g = new Uint8Array(m.levels.at(-1).flat().reduce((a, b) => Math.max(a, b), 0) + 1); for (const v of base) g[v] = 1; let has = new Float64Array(m.n); for (let v = 0; v < g.length; v++) has[v] = g[v]; M.smooth(has, 1, m.quads, 0, 0.5); const lv = m.levels; for (let q = lv.length - 2; q >= 0; q--) { const old = lv[q + 1]; let f = 0; for (const c of old) { const L = c.length, inC = c.every((x) => has[x] > 0.5); for (let k = 0; k < L; k++, f++) if (inC) for (const x of lv[q][f]) has[x] = 1; } } return has; };
  { const has = spread([...c0, ...Array.from({ length: (up * 2 + 1) * c0.length }, (_, i) => n0 + i)]), low = spread(under); for (let v = 0; v < m.n; v++) { collar[v] = has[v] > 0.5 ? 1 : 0; lower[v] = low[v] > 0.5 ? 1 : 0; } }
  const [R0, R1, R2] = sleeve;
  for (let v = 0; v < m.n; v++) {
    if (collar[v]) continue;
    const a = Math.min(1, armW(m, v) * 1.2), [x, y, z] = p.subarray(3 * v, 3 * v + 3), e = ease + 0.006 * a * sst(1.42, 1.3, y);
    for (let k = 0; k < 3; k++) rest[3 * v + k] += e * nr[3 * v + k];
    if (a > 0.9) {
      const s = x > 0 ? 'L' : 'R', E = J[bi['fore' + s]], H = J[bi['hand' + s]], A0 = J[bi['arm' + s]], q = [x, y, z], ln = (p0, p1) => { const u = M.sub(p1, p0), t = Math.max(0, Math.min(1, M.dot(M.sub(q, p0), u) / M.dot(u, u))); return [p0.map((c, k) => c + u[k] * t), t]; };
      const [f1, t1] = ln(A0, E), [f2, t2] = ln(E, H), low = t1 >= 0.999 || Math.hypot(...M.sub(q, f2)) < Math.hypot(...M.sub(q, f1)), f = low ? f2 : f1, along = low ? 1 + t2 : t1, R = along < 1 ? R0 + (R1 - R0) * along : R1 + (R2 - R1) * (along - 1), g = M.sub(q, f), l = Math.hypot(...g), k = sst(0.3, 0.75, along);
      for (let c = 0; c < 3; c++) rest[3 * v + c] += k * (f[c] + g[c] / l * R - rest[3 * v + c]);
    }
    if (y < WAIST + 0.02) { const th = Math.atan2(z, x), h = sst(WAIST, HEM, y), k = sst(WAIST + 0.02, WAIST - 0.06, y) * (1 - a), W = girth.at ??= {}; void W; const pl = pleat ? 1 + pleat * h * Math.max(0, -Math.sin(th)) ** 2 : 1; rest[3 * v] += k * (Math.cos(th) * (0.178 + (hemR[0] - 0.178) * h) * pl - rest[3 * v]); rest[3 * v + 2] += k * (Math.sin(th) * (0.142 + (hemR[1] - 0.142) * h) - rest[3 * v + 2]); }
  }
  M.smooth(rest, 3, m.quads, 3, 0.4, (v) => !!collar[v]); M.smooth(rest, 3, m.quads, 24, 0.6, (v) => !!collar[v] || armW(m, v) < 0.93);
  const R = girth(WAIST), pins = new Uint8Array(m.n), on = []; for (let v = 0; v < m.n; v++) { if (collar[v]) pins[v] = 2; if (!collar[v] && Math.abs(rest[3 * v + 1] - WAIST) < 0.014 && armW(m, v) < 0.1 && (!half || rest[3 * v + 2] < 0)) on.push(v); }
  const hold = [...pins.keys()].filter((v) => pins[v] === 2), y0 = on.map((v) => rest[3 * v + 1]);
  const belt = (X, O, t) => { for (const v of hold) for (let k = 0; k < 3; k++) X[3 * v + k] = rest[3 * v + k]; const k = Math.min(1, Math.max(0, (t - 0.1) / 0.3)); if (!k) return; on.forEach((v, j) => { const i = 3 * v, r = Math.hypot(X[i], X[i + 2]), far = R(X[i], X[i + 2]) + gap + (1 - k) * 0.08; if (r > far) { X[i] *= far / r; X[i + 2] *= far / r; } X[i + 1] += 0.3 * (y0[j] - X[i + 1]); }); };
  const start = Float64Array.from(rest); 
  const X = drape({ n: m.n, quads: m.quads, rest, start, bodyAt: overAt(over), belt, pins, seconds, bend, friction: 0.25, thick: 0.006, hull: { on: Uint8Array.from({ length: m.n }, (_, v) => (rest[3 * v + 1] < 1.0 && armW(m, v) < 0.1 ? 1 : 0)), arm: (v) => v < fine.n && armW(fine, v) > 0.05 }, log: name });
  /* (at the seam of the waist the bodice is pressed flat into the skirt: wide and lightly at first, then close to the seam, so that no roll is left lying on it) */
  if (!half) { const rim = new Map(), edge = new Uint8Array(m.n); for (const f of m.quads) for (let k = 0; k < 4; k++) { const a = f[k], b = f[(k + 1) % 4], q = Math.min(a, b) * 1e6 + Math.max(a, b); rim.set(q, (rim.get(q) ?? 0) + 1); } for (const [q, c] of rim) if (c === 1) { edge[Math.floor(q / 1e6)] = 1; edge[q % 1e6] = 1; }
    for (const [d, u, n] of [[0.03, 0.17, 12], [0.045, 0.13, 25], [0.045, 0.1, 40], [0.045, 0.075, 40]]) { const on2 = new Uint8Array(m.n); for (let v = 0; v < m.n; v++) on2[v] = !edge[v] && X[3 * v + 1] > WAIST - d && X[3 * v + 1] < WAIST + u && armW(m, v) < 0.1 ? 1 : 0; M.smooth(X, 3, m.quads, n, 0.6, (v) => !on2[v]); } }
  /* (thick cloth lies in few soft folds about the elbow) */
  else { const S = Float64Array.from(X); M.smooth(S, 3, m.quads, 60, 0.6, (v) => armW(m, v) < 0.5); for (let v = 0; v < m.n; v++) { const k = 0.8 * sst(0.5, 0.95, armW(m, v)); for (let c = 0; c < 3; c++) X[3 * v + c] += k * (S[3 * v + c] - X[3 * v + c]); } }
  for (let v = 0; v < m.n; v++) if (lower[v]) { const r = Math.hypot(X[3 * v], X[3 * v + 2]), k = 1 - (0.007 * sst(WAIST, WAIST - 0.1, X[3 * v + 1])) / r; X[3 * v] *= k; X[3 * v + 2] *= k; }
  save(name, m, M.unskin(X, M.blend(J, stand(1), wei(m), m.n)), { hang: Array.from(X, (x) => +x.toFixed(4)), collar: Array.from(collar, (c, v) => c || lower[v]) });
}

/** the weights of a thing laid on the coat: those of the coat's points about it */
function borrowed(from, X, soft) { const W = new Float64Array((X.length / 3) * nB), H = from.hang, n = from.n, cell = 0.06, map = new Map(), key = (a, b, c) => `${a},${b},${c}`; for (let v = 0; v < n; v++) { const k = key(...[0, 1, 2].map((c) => Math.floor(H[3 * v + c] / cell))); (map.get(k) ?? map.set(k, []).get(k)).push(v); }
  for (let i = 0; i < X.length / 3; i++) { const q = [0, 1, 2].map((c) => Math.floor(X[3 * i + c] / cell)), l = []; for (let r = 1; r < 5 && !l.length; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) for (const v of map.get(key(q[0] + a, q[1] + b, q[2] + c)) ?? []) l.push([(H[3 * v] - X[3 * i]) ** 2 + (H[3 * v + 1] - X[3 * i + 1]) ** 2 + (H[3 * v + 2] - X[3 * i + 2]) ** 2, v]); const dm = Math.min(...l.map((x) => x[0])); let s = 0; for (const [d, v] of l) { const w = Math.exp(-(d - dm) / (soft * soft)); if (w < 0.02) continue; s += w; for (let b = 0; b < nB; b++) W[i * nB + b] += w * from.W[v * nB + b]; } for (let b = 0; b < nB; b++) W[i * nB + b] /= s; } return W; }

function neckcloth(name, more) {
    const X = [], W = [], quads = [], C = 72, prof = [...(more.length ? [...more, [-0.002, 1.43], [0.004, 1.45]] : [[-0.02, 1.462], [-0.006, 1.468]]), [0.0075, 1.476], [0.0105, 1.49], [0.0085, 1.503], [0.0105, 1.515], [0.0065, 1.526], [0.001, 1.524]], nk = [J[bi.nk1], J[bi.nk2]];
    for (let c = 0; c < C; c++) { const a = (c / C) * 2 * Math.PI, x = Math.cos(a), z = Math.sin(a); for (const [o, y00] of prof) { const y0 = z > 0.35 ? y00 : Math.max(y00, 1.445 - 0.07 * sst(-0.1, 0.35, z)), y = y0 - 0.012 * z + 0.0015 * Math.sin(a * 5 + y0 * 90), R = wide(x, z, y - 0.02 * Math.max(0, z)) - 0.004 + o; X.push(x * R, y - 0.012 * Math.max(0, z), cc[2] + z * R + 0.004); const k = sst(1.44, 1.51, y0), low = sst(1.476, 1.45, y0), w = new Array(nB).fill(0); w[bi.nk1] = 0.75 - 0.45 * k; w[bi.nk2] = 0.1 + 0.45 * k; w[bi.sp4] = 0.15; w[bi.nk1] *= 1 - low; w[bi.nk2] *= 1 - low; w[bi.sp4] = 1 - w[bi.nk1] - w[bi.nk2]; W.push(...w); } }
    const S = prof.length; for (let c = 0; c < C; c++) for (let j = 0; j < S - 1; j++) quads.push([c * S + j, c * S + j + 1, ((c + 1) % C) * S + j + 1, ((c + 1) % C) * S + j]); void nk;
    writeFileSync(join(made, name + '.json'), JSON.stringify({ n: X.length / 3, X, W, levels: [quads] }));
  }
const PARTS = {
  /* long trousers, close, over the boots */
  trousers37() {
    let m = M.cut(tights, (f) => { const y = mid(tights, f, 1); return avg(tights, f, armW) < 0.3 && y < 1.09 && y > 0.075; }); m = refine(m, 2); const w = wei(m); M.smooth(w, nB, m.quads, 14, 0.6); putWei(m, w);
    const p = pos(m), rest = Float64Array.from(p), nr = M.normalsOf(p, M.trisOf(m.quads));
    for (let v = 0; v < m.n; v++) {
      const [x, y, z] = p.subarray(3 * v, 3 * v + 3), s = x > 0 ? 'L' : 'R', a = J[bi['thigh' + s]], b = J[bi['shin' + s]], f = J[bi['foot' + s]], up = y > b[1], t = up ? (y - a[1]) / (b[1] - a[1]) : (y - b[1]) / (f[1] - b[1]), A = up ? a : b, B = up ? b : f, cx = A[0] + (B[0] - A[0]) * t, cz = A[2] + (B[2] - A[2]) * t + (y < 0.14 ? 0.02 : 0), k = sst(0.84, 0.66, y), R = 0.082 - 0.006 * sst(0.6, 0.2, y), r = Math.hypot(x - cx, z - cz);
      for (let c = 0; c < 3; c++) rest[3 * v + c] += 0.009 * nr[3 * v + c]; rest[3 * v] += k * (cx + ((x - cx) / r) * (R + 0.008 * sst(0.2, 0.08, y)) - rest[3 * v]); rest[3 * v + 2] += k * (cz + ((z - cz) / r) * (R + 0.02 * sst(0.2, 0.08, y)) - rest[3 * v + 2]); if (y < 0.7) rest[3 * v + 1] = 0.7 - (0.7 - y) * 1.035;
    }
    M.smooth(rest, 3, m.quads, 2, 0.4); const top = [], low = [], edge = Float64Array.from(rest);
    /* (the hem breaks on the instep and hangs lower at the heel: it is held so, the rest falls to it) */
    for (let v = 0; v < m.n; v++) { const [x, y0, z] = p.subarray(3 * v, 3 * v + 3); if (y0 > 0.13) continue; const s = x > 0 ? 'L' : 'R', f = J[bi['foot' + s]], a = Math.atan2(z - f[2] - 0.004, x - f[0]), fr = Math.max(0, Math.sin(a)), k = (0.13 - y0) / 0.055; edge[3 * v] = f[0] + Math.cos(a) * (0.066 + 0.004 * k + 0.003 * Math.sin(a * 4 + 1)); edge[3 * v + 2] = f[2] + 0.008 + Math.sin(a) * (0.07 + 0.012 * k + 0.018 * fr * k); edge[3 * v + 1] = 0.125 - k * (0.095 - 0.055 * fr * fr); low.push(v); }
    const start = M.add(p, nr, 0.012), Bk = M.blend(J, stand(1), wei(m), m.n), hung = M.skin(M.add(p, nr, 0.007), Bk), edgeS = M.skin(edge, Bk); for (let v = 0; v < m.n; v++) { if (p[3 * v + 1] > 1.05) top.push(v); }
    const belt = (X, O, t) => { const k = Math.min(1, t / 0.35); for (const v of top) for (let c = 0; c < 3; c++) X[3 * v + c] = start[3 * v + c] + (hung[3 * v + c] - start[3 * v + c]) * k; for (const v of low) for (let c = 0; c < 3; c++) X[3 * v + c] = O[3 * v + c] = rest[3 * v + c] + (edgeS[3 * v + c] - rest[3 * v + c]) * k; };
    const X = drape({ n: m.n, quads: m.quads, rest, start: rest, bodyAt, belt, seconds: 3, friction: 0.3, bend: 8e-4, log: 'trousers37' });
    save('trousers37', m, M.unskin(X, Bk), { hang: Array.from(X, (x) => +x.toFixed(4)) });
  },
  boots() {
    let m = M.cut(tights, (f) => mid(tights, f, 1) < 0.34 && avg(tights, f, armW) < 0.3); m = refine(m, 2);
    const p = pos(m), nr = M.normalsOf(p, M.trisOf(m.quads)), X = Float64Array.from(p); M.smooth(X, 3, m.quads, 14, 0.5);
    for (let v = 0; v < m.n; v++) { const y = p[3 * v + 1], sole = sst(0.03, 0.006, y); for (let k = 0; k < 3; k++) X[3 * v + k] += (0.011 + 0.003 * sole) * nr[3 * v + k]; }
    for (let v = 0; v < m.n; v++) { const z = X[3 * v + 2]; X[3 * v + 1] = Math.max(z < -0.005 ? -0.02 : -0.012, X[3 * v + 1]); }
    save('boots', m, X);
  },
  gloves() {
    /* (the tights end at the wrist: the gloves are cut from the skin's own net when it is packed) */
  },
  /* the black neckcloth wound high, a line of the shirt's collar over it */
  stock() { neckcloth('stock', []); }, cravat() { neckcloth('cravat', [[-0.016, 1.385], [-0.006, 1.41]]); },
  frock() { coat('frock', { HEM: 0.47, ease: 0.009, gap: 0.017, hemR: [0.4, 0.37], slit: [1.04, 0.92, 0.03], pleat: 0.25, seconds: 5, bend: 9e-4, sleeve: [0.068, 0.053, 0.037], open: 0.02, rise: 0.045, fall: 0.05, over: 'trousers37' }); },
  officer() { coat('officer', { HEM: 0.47, ease: 0.01, gap: 0.014, hemR: [0.275, 0.24], sleeve: [0.068, 0.056, 0.043], rise: 0.05, fall: 0.0, roll: 0.001, over: 'trousers37' }); },
  greatcoat() { coat('greatcoat', { WAIST: 1.06, HEM: 0.24, ease: 0.024, gap: 0.04, hemR: [0.45, 0.43], half: true, slit: [0.68, 0.74, 0.05], pleat: 0.2, sleeve: [0.08, 0.064, 0.041], rise: 0.05, fall: 0.05, roll: 0.008, over: 'trousers37', bend: 2e-4, rings: 18 }); },
  /* the cape: sewn on under the collar, it lies over the shoulders and hangs from whatever stands out most above it, drawn straight between
     (so it is found, not simulated: at every height the outline about all of the coat that is higher), with folds that open towards its edge */
  cape() {
    const g = load('greatcoat'), H = g.hang, C = 96, L = 15, len = 0.4, TH = 180, Y1 = 1.56, dy = 0.004, S = 150, sup = [], pts = []; for (let v = 0; v < g.n; v++) if (!g.collar[v] && H[3 * v + 1] > 1.1) pts.push(v); pts.sort((a, c) => H[3 * c + 1] - H[3 * a + 1]);
    { const h = new Float64Array(TH).fill(0.05); let k = 0; for (let i = 0; i < S; i++) { const y = Y1 - i * dy; for (; k < pts.length && H[3 * pts[k] + 1] >= y; k++) { const x = H[3 * pts[k]], z = H[3 * pts[k] + 2] - cc[2]; for (let t = 0; t < TH; t++) { const a = (t / TH) * 2 * Math.PI, d = x * Math.cos(a) + z * Math.sin(a); if (d > h[t]) h[t] = d; } } sup.push(Float64Array.from(h)); } }
    const X = [], quads = [], nz = (n) => { const q = Math.sin(n * 127.1 + 3.7) * 43758.5; return q - Math.floor(q); };
    const lines = []; for (let c = 0; c < C; c++) { const a = Math.PI / 2 - 0.17 + (c / (C - 1)) * 2 * Math.PI, R0 = wide(Math.cos(a), Math.sin(a), 1.47) + 0.007, line = []; let far = R0, y0 = 1.498 - 0.03 * Math.sin(a); line.push([far, y0]);
      for (let i = 0; i < S; i++) { const y = Y1 - i * dy; if (y > y0) continue; let r = 9; for (let t = 0; t < TH; t++) { const k = Math.cos((t / TH) * 2 * Math.PI - a); if (k > 0.2) r = Math.min(r, sup[i][t] / k); } far = Math.max(far, r + 0.008); line.push([far, y]); } lines.push(line); }
    const at = (line, s) => { let l = 0; for (let i = 1; i < line.length; i++) { const d = Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]); if (d > 1e-7 && l + d >= s) { const k = (s - l) / d; return [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * k, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * k]; } l += d; } return line.at(-1); };
    /* (open before: its two edges stand apart, and the coat's buttons are seen between them) */ const A0 = Math.PI / 2 - 0.17, col = (c) => A0 + (c / (C - 1)) * 2 * Math.PI, part = (c, u) => { const t = c / (C - 1), g = 0.08 + 0.1 * u; return g * Math.exp(-(t * 6.283) / 0.35) - g * Math.exp(-((1 - t) * 6.283) / 0.35); };
    for (let l = 0; l <= L; l++) for (let c = 0; c < C; c++) { const u = l / L, a = col(c) + part(c, u), [r, y] = at(lines[c], len * u), f = sst(0.35, 1, u), w = a * 9 + 1.3 * Math.sin(a * 2 + 0.7) + 0.8 * Math.sin(a * 5 + 2.1), o = f * (0.011 * (1 + Math.sin(w)) * (0.6 + 0.8 * nz(Math.floor(w / 6.283)))); X.push(Math.cos(a) * (r + o), y + 0.004 * f * Math.sin(w + 1), cc[2] + Math.sin(a) * (r + o)); }
    for (let l = 0; l < L; l++) for (let c = 0; c < C - 1; c++) quads.push([l * C + c, l * C + c + 1, (l + 1) * C + c + 1, (l + 1) * C + c]);
    let m = refine({ n: X.length / 3, D: 3, A: Float64Array.from(X), quads }, 1); const W = borrowed(g, m.A, 0.05); M.smooth(W, nB, m.quads, 30, 0.6);
    /* (it swings from the shoulder, and does not go with the arm like a sleeve) */
    for (let v = 0; v < m.n; v++) { let mv = 0; for (const s of ['L', 'R']) for (const b of ['arm', 'armT', 'fore', 'foreT']) { const i = v * nB + bi[b + s], k = W[i] * 0.45; W[i] -= k; mv += k; } W[v * nB + bi.sp4] += mv; }
    writeFileSync(join(made, 'cape.json'), JSON.stringify({ n: m.n, X: Array.from(M.unskin(m.A, M.blend(J, stand(1), W, m.n)), (x) => +x.toFixed(5)), W: Array.from(W, (x) => +x.toFixed(4)), levels: m.levels, hang: Array.from(m.A, (x) => +x.toFixed(4)) }));
  },
  /* buttons, each sewn where the coat lies under it */
  buttons() {
    for (const [name, on, rows, col, r] of [['frockButtons', 'frock', [1.29, 1.225, 1.16, 1.095], [0.052, -0.052], 0.0125], ['officerButtons', 'officer', [1.4, 1.345, 1.285, 1.22, 1.155, 1.09], [0.055, -0.055], 0.0095], ['greatButtons', 'greatcoat', [1.39, 1.3, 1.21, 1.12, 1.02, 0.9], [0.03], 0.0115]]) {
      if (!existsSync(join(made, on + '.json'))) continue; const g = load(on), H = Float64Array.from(g.hang), nr = M.normalsOf(H, M.trisOf(g.levels[0])), X = [], W = [], quads = [];
      for (const y of rows) for (const cx of col) { const x = cx * (1 + (col.length > 1 ? 0.9 * sst(1.1, 1.4, y) : 0)); let b = -1, best = -1; for (let v = 0; v < g.n; v++) if (!(g.collar?.[v] && H[3 * v + 1] > 1.2) && Math.abs(H[3 * v] - x) < 0.012 && Math.abs(H[3 * v + 1] - y) < 0.012 && H[3 * v + 2] > best) { best = H[3 * v + 2]; b = v; } if (b < 0) continue;
        const n = [...nr.subarray(3 * b, 3 * b + 3)], u = M.unit(M.cross([0, 1, 0], n)), w = M.cross(n, u), o = X.length / 3, S = 12, rings = [[1, -0.002], [1, 0.0035], [0.75, 0.0055], [0.0, 0.0065]]; for (const [k, h] of rings) for (let j = 0; j < S; j++) { const a = (j / S) * 2 * Math.PI; for (let c = 0; c < 3; c++) X.push(H[3 * b + c] + r * k * (Math.cos(a) * u[c] + Math.sin(a) * w[c]) + (h + 0.001) * n[c]); W.push(...g.W.slice(b * nB, (b + 1) * nB)); }
        for (let q = 0; q < rings.length - 1; q++) for (let j = 0; j < S; j++) quads.push([o + q * S + j, o + q * S + ((j + 1) % S), o + (q + 1) * S + ((j + 1) % S), o + (q + 1) * S + j]); }
      const n = X.length / 3, Wd = Float64Array.from(W); writeFileSync(join(made, name + '.json'), JSON.stringify({ n, X: Array.from(M.unskin(Float64Array.from(X), M.blend(J, stand(1), Wd, n))), W, levels: [quads] }));
    }
  },
};
void bT; for (const [n, f] of Object.entries(PARTS)) if (only.length ? only.includes(n) : true) { console.time(n); f(); console.timeEnd(n); }

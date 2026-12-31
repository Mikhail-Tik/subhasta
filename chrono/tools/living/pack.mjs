/* tools/living/pack.mjs — H-52: the parts body.mjs has made, with the skin that shows, into one file for the page (src/field3d/living/
   body.bin): a line of JSON, then the numbers. Positions int16 (metres × 17000), the changes of years, weight, build and height int8,
   four bones a point. The clothes' far views are the same points with fewer faces (each refinement of the net keeps the points it began
   from); the skin's are found by folding edges into their ends.
     node tools/living/pack.mjs <folder with MakeHuman's files> [1837]
   With 1837 the clothes of dress1837.mjs go into <folder>/made/dress1837.bin instead (crush.mjs takes from it what a scene needs), with the gloves cut from the skin's own net and the two faces the
   duel's lane weighed against the portraits (tools/duel/faces.py there), as changes of the same skin. */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { M, o, P, J, jd, names, shapes, stand, rig, nv, made, out, tights } from './body.mjs';
const nB = M.BONES.length, bi = M.boneIndex, K = names.length, chunks = [], head = { about: 'tools/living/pack.mjs; MakeHuman, CC0 1.0', bones: M.BONES.map((b) => [b[0], b[1]]), joints: J.map((j) => j.map((x) => +x.toFixed(5))), shapes: names, hang: stand(1).Q.map((q) => q.map((x) => +x.toFixed(5))), jointsBy: jd.map((l) => l.map((j) => j.map((x) => +x.toFixed(5)))), parts: {} };
let at = 0; const put = (arr) => { const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength), from = at; chunks.push(b); at += b.length; const pad = (4 - (at % 4)) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); at += pad; } return [from, arr.length]; };
const four = (W, n) => { const I = new Uint8Array(4 * n), Q = new Uint8Array(4 * n); for (let v = 0; v < n; v++) { const l = []; for (let b = 0; b < nB; b++) { const w = W[v * nB + b]; if (w > 0.004) l.push([w, b]); } l.sort((a, b) => b[0] - a[0]); l.length = Math.min(4, l.length); const s = l.reduce((a, [w]) => a + w, 0) || 1; let left = 255; l.forEach(([w, b], k) => { const q = k === l.length - 1 ? left : Math.min(left, Math.round((255 * w) / s)); left -= q; I[4 * v + k] = b; Q[4 * v + k] = q; }); } return [I, Q]; };
const deltas = (n, by) => { const scale = [], d = new Int8Array(3 * n * K); names.forEach((_, k) => { let m = 1e-6; const l = new Float64Array(3 * n); for (let v = 0; v < n; v++) { const x = by(v, k); for (let c = 0; c < 3; c++) { l[3 * v + c] = x[c]; m = Math.max(m, Math.abs(x[c])); } } scale.push(m / 127); for (let i = 0; i < 3 * n; i++) d[k * 3 * n + i] = Math.round((l[i] / m) * 127); }); return [scale.map((x) => +x.toExponential(5)), d]; };
const add = (name, n, X, W, lods, by, extra = {}) => {
  const pos = Int16Array.from(X, (x) => Math.round(x * 17000)), [I, Q] = four(W, n), [scale, d] = deltas(n, by), big = n > 65535;
  head.parts[name] = { n, pos: put(pos), bone: put(I), weight: put(Q), by: put(d), scale, lods: lods.map((t) => put(big ? Uint32Array.from(t) : Uint16Array.from(t))), ...Object.fromEntries(Object.entries(extra).map(([k, a]) => [k, put(a)])) };
  console.log(name, n, 'points,', lods.map((t) => t.length / 3).join(' / '), 'triangles');
};
/* the clothes: they follow the body under them */
const cloud = new Float64Array(tights.n * 3); for (let v = 0; v < tights.n; v++) for (let k = 0; k < 3; k++) cloud[3 * v + k] = tights.A[v * tights.D + k];
const near = (X, v) => { const l = []; for (let i = 0; i < tights.n; i++) { const d2 = (X[3 * v] - cloud[3 * i]) ** 2 + (X[3 * v + 1] - cloud[3 * i + 1]) ** 2 + (X[3 * v + 2] - cloud[3 * i + 2]) ** 2; l.push([d2, i]); } const dm = Math.min(...l.map((x) => x[0])), s = 0.0008 + 0.35 * dm; return l.filter((x) => x[0] < dm + 5 * s).map(([d2, i]) => [Math.exp(-(d2 - dm) / s), tights.from[i]]); };
const late = process.argv[3] === '1837';
for (const [name, levels] of late ? [['trousers37', 3], ['boots', 3], ['stock', 1], ['cravat', 1], ['frock', 3], ['officer', 3], ['greatcoat', 3], ['cape', 2], ['frockButtons', 1], ['officerButtons', 1], ['greatButtons', 1]] : [['shirt', 3], ['trousers', 3], ['wraps', 3], ['shoes', 3], ['belt', 1], ['cords', 1]]) {
  const g = JSON.parse(readFileSync(join(made, name + '.json'), 'utf8')), X = g.X;
  /* (what the shirt always covers of the trousers is not kept) */
  const shown = name === 'trousers' ? (f) => f.some((v) => X[3 * v + 1] < 0.74) : name === 'trousers37' ? (f) => f.some((v) => X[3 * v + 1] < 0.72) : name === 'boots' ? (f) => f.some((v) => X[3 * v + 1] < 0.2) : () => true;
  /* the points of the coarse net are enough: the finer ones lie between them, but the belt has no coarse net */
  const got = new Map(), of = (v) => { let r = got.get(v); if (!r) { const l = near(X, v), s = l.reduce((a, b) => a + b[0], 0); r = names.map((_, k) => { const c = [0, 0, 0]; for (const [w, i] of l) for (let q = 0; q < 3; q++) c[q] += (w / s) * (shapes[k][3 * i + q] - P[3 * i + q]); return c; }); got.set(v, r); } return r; };
  /* (a finer point takes the mean of its face's corners, walked down the levels) */
  const lv = g.levels.slice(0, levels), deep = lv.length;
  if (deep > 1) for (let q = deep - 2; q >= 0; q--) { const old = lv[q + 1], prev = old.length, fin = lv[q]; let f = 0; for (let i = 0; i < prev; i++) { const c = old[i], L = c.length; for (let k = 0; k < L; k++, f++) { const [a, e1, m, e0] = fin[f], b = c[(k + 1) % L], z = c[(k + L - 1) % L]; const mean = (vs) => names.map((_, s) => [0, 1, 2].map((x) => vs.reduce((t, v) => t + of(v)[s][x], 0) / vs.length)); if (!got.has(e1)) got.set(e1, mean([a, b])); if (!got.has(e0)) got.set(e0, mean([a, z])); if (!got.has(m)) got.set(m, mean(c)); } } }
  add(name, g.n, X, g.W, lv.map((q) => M.trisOf(q.filter(shown))), (v, k) => of(v)[k], g.collar ? { mark: Uint8Array.from(g.collar) } : {});
}
/* the skin that shows: the head and the neck down to the shirt, the hands and half the forearm; the eyes apart */
{
  const F = o.faces.body, W = rig.W, headB = ['head', 'jaw', 'nk1', 'nk2', 'lidL', 'lidR', 'bagL', 'bagR', 'eyeL', 'eyeR'].map((n) => bi[n]), handB = M.BONES.map((b, i) => (/^(hand|f\d)/.test(b[0]) ? i : -1)).filter((i) => i >= 0), foreB = ['foreTL', 'foreTR'].map((n) => bi[n]), w = (v, l) => l.reduce((s, b) => s + W[v * nB + b], 0);
  const keep = F.filter((f) => f.every(([v]) => { const y = P[3 * v + 1], x = Math.abs(P[3 * v]); return w(v, headB) > 0.5 || (y > 1.4 - 0.15 * P[3 * v + 2] && x < 0.105) || w(v, handB) + w(v, foreB) > 0.7; }));
  const key = new Map(), vs = [], uv = [], q = keep.map((f) => f.map(([v, t]) => { const k = v * 1e5 + t; let i = key.get(k); if (i === undefined) { key.set(k, (i = vs.length)); vs.push(v); uv.push(o.VT[2 * t], o.VT[2 * t + 1]); } return i; }));
  const n = vs.length, X = new Float64Array(3 * n), Wn = new Float32Array(n * nB); vs.forEach((v, i) => { for (let k = 0; k < 3; k++) X[3 * i + k] = P[3 * v + k]; Wn.set(W.subarray(v * nB, (v + 1) * nB), i * nB); });
  /* the point's place in the faces of field3d/room/faces.ts (the same MakeHuman head): any face laid there can be worn here */
  const face = late ? null : readFaces(vs);
  const base = M.trisOf(q), lods = [base, fold(base, X, vs, Math.round(base.length / 3 / 4)), fold(base, X, vs, 420)];
  const UV = Uint16Array.from(uv, (x) => Math.round(Math.max(0, Math.min(1, x)) * 65535));
  if (late) {
    /* the gloves: the skin of the hand and the wrist, a leather's thickness out */
    const isHand = (v) => w(vs[v], handB) + w(vs[v], foreB) > 0.7 && Math.abs(X[3 * v]) > 0.3, T0 = base.filter((_, i) => { const t = i - (i % 3); return isHand(base[t]) && isHand(base[t + 1]) && isHand(base[t + 2]); }), used = [...new Set(T0)], to = new Map(used.map((v, i) => [v, i])), tri = T0.map((v) => to.get(v)), un = used.length, all = M.normalsOf(X, base), sum = new Map();
    for (const v of used) { const q = sum.get(vs[v]) ?? sum.set(vs[v], [0, 0, 0]).get(vs[v]); for (let k = 0; k < 3; k++) q[k] += all[3 * v + k]; }
    const Xg = new Float64Array(3 * un), Wg = new Float32Array(un * nB); used.forEach((v, i) => { const q = M.unit(sum.get(vs[v])); for (let k = 0; k < 3; k++) Xg[3 * i + k] = X[3 * v + k] + 0.0016 * q[k]; Wg.set(Wn.subarray(v * nB, (v + 1) * nB), i * nB); });
    const wd = used.map((v) => vs[v]); add('gloves', un, Xg, Wg, [tri, fold(tri, Xg, wd, Math.round(tri.length / 3 / 4)), fold(tri, Xg, wd, 160)], (v, k) => [0, 1, 2].map((c) => shapes[k][3 * wd[v] + c] - P[3 * wd[v] + c]), { weld: Uint16Array.from(wd) });
    head.faces = {}; const ask = JSON.parse(readFileSync(new URL('./faces1837.json', import.meta.url))), eyeV = ['helper-l-eye', 'helper-r-eye'].map((g) => [...new Set(o.faces[g].flat().map(([v]) => v))]);
    for (const [who, by] of Object.entries(ask)) { if (who === 'about') continue;
      let d = new Float64Array(3 * nv); for (const [t, k] of Object.entries(by)) for (const f of t.startsWith('*/') ? ['l', 'r'].map((q) => t.slice(2).replace('/', `/${q}-`)) : [t]) d = M.add(d, M.readTarget(join(process.argv[2], 'face'), f.replace('/', '__'), 3 * nv), k);
      let m = 0; vs.forEach((v) => { for (let k = 0; k < 3; k++) m = Math.max(m, Math.abs(d[3 * v + k])); }); const q = new Int8Array(3 * n); vs.forEach((v, i) => { for (let k = 0; k < 3; k++) q[3 * i + k] = Math.round((d[3 * v + k] / m) * 127); });
      head.faces[who] = { by: put(q), scale: +(m / 127).toExponential(5), eyes: eyeV.map((l) => { const c = [0, 1, 2].map((k) => l.reduce((a, v) => a + P[3 * v + k] + d[3 * v + k], 0) / l.length); return { at: c.map((x) => +x.toFixed(5)), r: +(l.reduce((a, v) => a + Math.hypot(...c.map((x, k) => P[3 * v + k] + d[3 * v + k] - x)), 0) / l.length).toFixed(5) }; }) }; }
  } else add('skin', n, X, Wn, lods, (v, k) => [0, 1, 2].map((c) => shapes[k][3 * vs[v] + c] - P[3 * vs[v] + c]), { uv: UV, face, weld: Uint16Array.from(vs) });
}
function readFaces(vs) {
  const d = JSON.parse(readFileSync(new URL('../../src/field3d/room/faces.generated.json', import.meta.url))), b = Buffer.from(d.pos, 'base64'), p = new Int16Array(b.buffer, b.byteOffset, b.length / 2);
  const T = (n) => M.readTarget(process.argv[2], n, nv * 3), a = 20 / 65, u = 0.3, mix = [['caucasian-male-young', 1 - a], ['caucasian-male-old', a], ['universal-male-young-averagemuscle-maxweight', (1 - a) * u], ['universal-male-old-averagemuscle-maxweight', a * u], ['universal-male-young-averagemuscle-averageweight', (1 - a) * (1 - u)], ['universal-male-old-averagemuscle-averageweight', a * (1 - u)]];
  let V = o.V; for (const [n, k] of mix) V = M.add(V, T(n), k);
  const eye = [...o.faces['helper-l-eye'], ...o.faces['helper-r-eye']].flat().map(([v]) => v), c = M.meanOf(V, [...new Set(eye)]), Q = new Float64Array(p.length); for (let i = 0; i < p.length / 3; i++) { Q[3 * i] = -p[3 * i] / 20000 + c[0]; Q[3 * i + 1] = p[3 * i + 1] / 20000 + c[1]; Q[3 * i + 2] = -p[3 * i + 2] / 20000 + c[2]; }
  const look = M.grid(Q, 0.01), taken = new Map(), D = []; const r = Uint16Array.from(vs, (v) => { const [i, dist] = look(V[3 * v], V[3 * v + 1], V[3 * v + 2], 1); if (i < 0 || dist > 0.004) return 65535; D.push(dist); taken.set(i, v); return i; });
  D.sort((x, y) => x - y); console.log('faces: matched', D.length, 'of', vs.length, 'points to', taken.size, 'of', p.length / 3, '; median', (D[D.length >> 1] * 1000).toFixed(3), 'mm, 99 %', (D[Math.floor(D.length * 0.99)] * 1000).toFixed(3), 'mm'); return r;
}
/** edges folded into one of their ends, the flattest first (Garland's quadrics); the seams of the sheet and the rims keep their points */
function fold(tris, X, weld, want) {
  const n = X.length / 3, Q = new Float64Array(10 * n), T = Int32Array.from(tris), nt = T.length / 3, alive = new Uint8Array(nt).fill(1), of = Array.from({ length: n }, () => []), locked = new Uint8Array(n);
  const count = new Map(); for (const v of new Set(tris)) count.set(weld[v], (count.get(weld[v]) ?? 0) + 1); for (const v of new Set(tris)) if (count.get(weld[v]) > 1) locked[v] = 1;
  const once = new Map(); for (let t = 0; t < nt; t++) for (let e = 0; e < 3; e++) { const a = weld[T[3 * t + e]], b = weld[T[3 * t + ((e + 1) % 3)]], k = Math.min(a, b) * 1e6 + Math.max(a, b); once.set(k, (once.get(k) ?? 0) + 1); }
  const rim = new Set(); for (const [k, c] of once) if (c === 1) { rim.add(Math.floor(k / 1e6)); rim.add(k % 1e6); } for (let v = 0; v < n; v++) if (rim.has(weld[v])) locked[v] = 1;
  const nrm = (a, b, c) => { const u = [X[3 * b] - X[3 * a], X[3 * b + 1] - X[3 * a + 1], X[3 * b + 2] - X[3 * a + 2]], w = [X[3 * c] - X[3 * a], X[3 * c + 1] - X[3 * a + 1], X[3 * c + 2] - X[3 * a + 2]]; return M.cross(u, w); };
  for (let t = 0; t < nt; t++) { const [a, b, c] = T.subarray(3 * t, 3 * t + 3), N = nrm(a, b, c), l = Math.hypot(...N) || 1e-12, [x, y, z] = N.map((v) => v / l), d = -(x * X[3 * a] + y * X[3 * a + 1] + z * X[3 * a + 2]), q = [x * x, x * y, x * z, x * d, y * y, y * z, y * d, z * z, z * d, d * d]; for (const v of [a, b, c]) { of[v].push(t); for (let k = 0; k < 10; k++) Q[10 * v + k] += q[k] * l; } }
  const cost = (a, b) => { const q = (k) => Q[10 * a + k] + Q[10 * b + k], x = X[3 * b], y = X[3 * b + 1], z = X[3 * b + 2]; return q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9); };
  let left = nt;
  for (let round = 0; round < 60 && left > want; round++) {
    const E = []; for (let v = 0; v < n; v++) { if (locked[v] || !of[v].length) continue; let best = null; const seen = new Set(); for (const t of of[v]) if (alive[t]) for (let e = 0; e < 3; e++) { const u = T[3 * t + e]; if (u !== v && !seen.has(u)) { seen.add(u); const c = cost(v, u) + 1e-12 * ((X[3 * v] - X[3 * u]) ** 2); if (!best || c < best[0]) best = [c, v, u]; } } if (best) E.push(best); }
    E.sort((a, b) => a[0] - b[0]); const busy = new Uint8Array(n); let did = 0;
    for (const [, v, u] of E.slice(0, Math.max(20, E.length >> 2))) {
      if (left <= want) break; if (busy[v] || busy[u]) continue;
      const ts = of[v].filter((t) => alive[t]); if (ts.some((t) => { const c = [0, 1, 2].map((e) => T[3 * t + e]); if (c.includes(u)) return false; const a = nrm(...c), b = nrm(...c.map((x) => (x === v ? u : x))); return M.dot(a, b) < 0.2 * Math.hypot(...a) * Math.hypot(...b); })) continue;
      for (const t of ts) { const c = [0, 1, 2].map((e) => T[3 * t + e]); c.forEach((x) => (busy[x] = 1)); if (c.includes(u)) { alive[t] = 0; left--; } else { T[3 * t + c.indexOf(v)] = u; of[u].push(t); } } of[v] = []; for (let k = 0; k < 10; k++) Q[10 * u + k] += Q[10 * v + k]; did++;
    }
    if (!did) break;
  }
  const r = []; for (let t = 0; t < nt; t++) if (alive[t]) r.push(T[3 * t], T[3 * t + 1], T[3 * t + 2]); return r;
}
let text = JSON.stringify(head); while ((text.length + 8) % 4) text += ' ';
const len = Buffer.alloc(8); len.writeUInt32LE(0x564c4731, 0); len.writeUInt32LE(text.length, 4); const file = Buffer.concat([len, Buffer.from(text), ...chunks]);
const named = late ? 'dress1837.bin' : 'body.bin'; writeFileSync(join(late ? made : out, named), file); console.log(named, (file.length / 1024).toFixed(0), 'KB');

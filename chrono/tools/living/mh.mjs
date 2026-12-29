/* tools/living/mh.mjs — H-52: reading MakeHuman's own files (CC0): the base mesh, the targets, the skeleton and its weights; and the
   small geometry the rest of tools/living stands on. Metres, Y up, the man faces +Z, his left hand at +X. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function readObj(dir) {
  const V = [], VT = [], faces = {};
  let g = '';
  for (const l of readFileSync(join(dir, 'base.obj'), 'utf8').split('\n')) {
    if (l.startsWith('v ')) V.push(...l.slice(2).trim().split(/\s+/).map((x) => +x * 0.1));
    else if (l.startsWith('vt ')) VT.push(...l.slice(3).trim().split(/\s+/).slice(0, 2).map(Number));
    else if (l.startsWith('g ')) g = l.slice(2).trim();
    else if (l.startsWith('f ')) (faces[g] ??= []).push(l.slice(2).trim().split(/\s+/).map((t) => t.split('/').map((x) => +x - 1)));
  }
  return { V: Float64Array.from(V), VT: Float64Array.from(VT), faces };
}
export function readTarget(dir, name, n) {
  const d = new Float64Array(n);
  for (const l of readFileSync(join(dir, name + '.target'), 'utf8').split('\n')) {
    if (!l || l[0] === '#') continue;
    const [i, x, y, z] = l.trim().split(/\s+/).map(Number);
    d[3 * i] = x * 0.1; d[3 * i + 1] = y * 0.1; d[3 * i + 2] = z * 0.1;
  }
  return d;
}
export const add = (a, b, k = 1) => { const c = Float64Array.from(a); for (let i = 0; i < c.length; i++) c[i] += k * b[i]; return c; };

/** our bones out of MakeHuman's 163: [name, parent, the MakeHuman bone whose head is the joint, all the MakeHuman bones that go into it] */
const side = (s) => [
  ['clav' + s, 'sp4', 'clavicle.' + s, ['clavicle']], ['shou' + s, 'clav' + s, 'shoulder01.' + s, ['shoulder01']],
  ['arm' + s, 'shou' + s, 'upperarm01.' + s, ['upperarm01']], ['armT' + s, 'arm' + s, 'upperarm02.' + s, ['upperarm02']],
  ['fore' + s, 'arm' + s, 'lowerarm01.' + s, ['lowerarm01']], ['foreT' + s, 'fore' + s, 'lowerarm02.' + s, ['lowerarm02']],
  ['hand' + s, 'fore' + s, 'wrist.' + s, ['wrist', 'metacarpal1', 'metacarpal2', 'metacarpal3', 'metacarpal4']],
  ...[1, 2, 3, 4, 5].flatMap((f) => [1, 2, 3].map((k) => [`f${f}${k}${s}`, k === 1 ? 'hand' + s : `f${f}${k - 1}${s}`, `finger${f}-${k}.${s}`, [`finger${f}-${k}`]])),
  ['thigh' + s, 'hips', 'upperleg01.' + s, ['upperleg01', 'upperleg02']], ['shin' + s, 'thigh' + s, 'lowerleg01.' + s, ['lowerleg01', 'lowerleg02']],
  ['foot' + s, 'shin' + s, 'foot.' + s, ['foot']], ['toe' + s, 'foot' + s, 'toe3-1.' + s, ['toe']],
];
export const BONES = [
  ['hips', null, 'root', ['root', 'pelvis']], ['sp1', 'hips', 'spine05', ['spine05', 'spine04']], ['sp2', 'sp1', 'spine03', ['spine03']],
  ['sp3', 'sp2', 'spine02', ['spine02', 'breast']], ['sp4', 'sp3', 'spine01', ['spine01']],
  ['nk1', 'sp4', 'neck01', ['neck01']], ['nk2', 'nk1', 'neck02', ['neck02', 'neck03']], ['head', 'nk2', 'head', ['*']],
  ['jaw', 'head', 'jaw', ['jaw', 'special04', 'oris01', 'oris02', 'oris06.L', 'oris06.R', 'oris07', 'tongue']],
  ['eyeL', 'head', 'eye.L', ['eye.L']], ['eyeR', 'head', 'eye.R', ['eye.R']],
  ['lidL', 'head', 'eye.L', ['orbicularis03.L']], ['lidR', 'head', 'eye.R', ['orbicularis03.R']],
  ['bagL', 'head', 'eye.L', ['orbicularis04.L']], ['bagR', 'head', 'eye.R', ['orbicularis04.R']],
  ...side('L'), ...side('R'),
];
export const boneIndex = Object.fromEntries(BONES.map((b, i) => [b[0], i]));
const SIDED = new Set(side('L').flatMap((b) => b[3]));
export function boneOfMh(name) {
  const [stem, s] = name.split('.');
  for (const [n, , , from] of BONES) {
    if (from.includes(name)) return boneIndex[n];
    if (from.some((f) => !f.includes('.') && f !== '*' && (stem === f || (f === 'toe' && stem.startsWith('toe')) || (f === 'tongue' && stem.startsWith('tongue'))))) {
      if (!SIDED.has(from[0]) || n.endsWith(s)) return boneIndex[n];
    }
  }
  return boneIndex.head;
}
export function readRig(dir, nv) {
  const rig = JSON.parse(readFileSync(join(dir, 'default.mhskel'), 'utf8')), weights = JSON.parse(readFileSync(join(dir, 'default_weights.mhw'), 'utf8')).weights;
  const B = BONES.length, W = new Float32Array(nv * B);
  for (const [name, list] of Object.entries(weights)) { const b = boneOfMh(name); for (const [v, w] of list) W[v * B + b] += w; }
  for (let v = 0; v < nv; v++) { let s = 0; for (let b = 0; b < B; b++) s += W[v * B + b]; if (s > 0) for (let b = 0; b < B; b++) W[v * B + b] /= s; }
  const groups = BONES.map(([, , mh]) => rig.joints[rig.bones[mh].head]);
  const tails = Object.fromEntries(BONES.map(([n, , mh]) => [n, rig.joints[rig.bones[mh].tail]]));
  return { W, groups, tails };
}
export const meanOf = (P, list) => { const c = [0, 0, 0]; for (const v of list) for (let k = 0; k < 3; k++) c[k] += P[3 * v + k] / list.length; return c; };

/* ---- small geometry ---- */
export function normalsOf(P, tris) {
  const N = new Float64Array(P.length);
  for (let t = 0; t < tris.length; t += 3) {
    const a = 3 * tris[t], b = 3 * tris[t + 1], c = 3 * tris[t + 2];
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const i of [a, b, c]) { N[i] += nx; N[i + 1] += ny; N[i + 2] += nz; }
  }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
  return N;
}
export const trisOf = (quads) => quads.flatMap((f) => (f.length === 4 ? [f[0], f[1], f[2], f[0], f[2], f[3]] : f));
export function edgesOf(quads) {
  const E = new Map();
  quads.forEach((f, fi) => f.forEach((a, k) => { const b = f[(k + 1) % f.length], key = a < b ? a * 1e6 + b : b * 1e6 + a; let e = E.get(key); if (!e) E.set(key, (e = { a: Math.min(a, b), b: Math.max(a, b), f: [] })); e.f.push(fi); }));
  return [...E.values()];
}
/** boundary loops of a mesh of quads, each as a list of vertices in order */
export function loopsOf(quads) {
  const next = new Map(), seen = new Set();
  quads.forEach((f) => f.forEach((a, k) => seen.add(a * 1e6 + f[(k + 1) % f.length])));
  quads.forEach((f) => f.forEach((a, k) => { const b = f[(k + 1) % f.length]; if (!seen.has(b * 1e6 + a)) next.set(b, a); }));
  const loops = [], done = new Set();
  for (const s of next.keys()) { if (done.has(s)) continue; const l = []; let v = s; while (v !== undefined && !done.has(v)) { done.add(v); l.push(v); v = next.get(v); } loops.push(l); }
  return loops;
}
/** a mesh is { n, D, A (n×D attributes: position first), quads }: one step of Catmull and Clark over all its attributes */
export function subdivide(m, crease = false) {
  const { n, D, A, quads } = m, edges = edgesOf(quads), nf = quads.length, ne = edges.length, N = n + ne + nf, R = new Float64Array(N * D);
  const eid = new Map(edges.map((e, i) => [e.a * 1e6 + e.b, i])), F0 = (n + ne) * D, E0 = n * D;
  quads.forEach((f, i) => { for (const v of f) for (let d = 0; d < D; d++) R[F0 + i * D + d] += A[v * D + d] / f.length; });
  edges.forEach((e, i) => { const o = E0 + i * D, inner = e.f.length === 2 && !crease; for (let d = 0; d < D; d++) R[o + d] = inner ? (A[e.a * D + d] + A[e.b * D + d] + R[F0 + e.f[0] * D + d] + R[F0 + e.f[1] * D + d]) / 4 : (A[e.a * D + d] + A[e.b * D + d]) / 2; });
  const val = new Float64Array(n), rim = new Uint8Array(n), Q = new Float64Array(n * D), S = new Float64Array(n * D), rimS = new Float64Array(n * D), vf = new Float64Array(n);
  for (const e of edges) { const b = e.f.length < 2; for (const [p, q] of [[e.a, e.b], [e.b, e.a]]) { val[p]++; if (b) rim[p]++; for (let d = 0; d < D; d++) { S[p * D + d] += A[q * D + d]; if (b) rimS[p * D + d] += A[q * D + d]; } } }
  quads.forEach((f, i) => { for (const v of f) { vf[v]++; for (let d = 0; d < D; d++) Q[v * D + d] += R[F0 + i * D + d]; } });
  for (let v = 0; v < n; v++) for (let d = 0; d < D; d++) {
    const o = v * D + d, k = val[v];
    R[o] = crease ? A[o] : rim[v] ? (rim[v] === 2 ? 0.75 * A[o] + rimS[o] / 8 : A[o]) : (Q[o] / vf[v] + S[o] / k + (k - 2) * A[o]) / k;
  }
  const out = [];
  quads.forEach((f, i) => { const c = n + ne + i, L = f.length, em = f.map((a, k) => { const b = f[(k + 1) % L]; return n + eid.get(a < b ? a * 1e6 + b : b * 1e6 + a); }); f.forEach((a, k) => out.push([a, em[k], c, em[(k + L - 1) % L]])); });
  return { n: N, D, A: R, quads: out };
}
/** part of a mesh: the faces that pass, with the vertices renumbered; `from` gives the old numbers */
export function cut(m, keep) {
  const quads = m.quads.filter(keep), map = new Map(), from = [];
  const q = quads.map((f) => f.map((v) => { let i = map.get(v); if (i === undefined) { map.set(v, (i = from.length)); from.push(v); } return i; }));
  const A = new Float64Array(from.length * m.D); from.forEach((v, i) => A.set(m.A.subarray(v * m.D, (v + 1) * m.D), i * m.D));
  return { n: from.length, D: m.D, A, quads: q, from };
}
export function smooth(P, D, quads, times, k = 0.5, pin = () => false) {
  const n = P.length / D, edges = edgesOf(quads), c = new Float64Array(n);
  for (const e of edges) { c[e.a]++; c[e.b]++; }
  for (let t = 0; t < times; t++) {
    const S = new Float64Array(P.length);
    for (const { a, b } of edges) for (let d = 0; d < D; d++) { S[a * D + d] += P[b * D + d]; S[b * D + d] += P[a * D + d]; }
    for (let v = 0; v < n; v++) if (c[v] && !pin(v)) for (let d = 0; d < D; d++) P[v * D + d] += k * (S[v * D + d] / c[v] - P[v * D + d]);
  }
}
/** nearest points of a cloud by a grid of cells */
export function grid(P, size) {
  const cells = new Map(), key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512), n = P.length / 3;
  for (let i = 0; i < n; i++) { const k = key(Math.floor(P[3 * i] / size), Math.floor(P[3 * i + 1] / size), Math.floor(P[3 * i + 2] / size)); const c = cells.get(k); if (c) c.push(i); else cells.set(k, [i]); }
  return (x, y, z, rings = 2) => {
    const cx = Math.floor(x / size), cy = Math.floor(y / size), cz = Math.floor(z / size); let best = -1, bd = Infinity;
    for (let r = 1; r <= rings; r++) {
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) {
        if (r > 1 && Math.max(Math.abs(i), Math.abs(j), Math.abs(k)) < r) continue;
        const c = cells.get(key(cx + i, cy + j, cz + k)); if (!c) continue;
        for (const v of c) { const d = (P[3 * v] - x) ** 2 + (P[3 * v + 1] - y) ** 2 + (P[3 * v + 2] - z) ** 2; if (d < bd) { bd = d; best = v; } }
      }
      if (best >= 0) break;
    }
    return [best, Math.sqrt(bd)];
  };
}

/* ---- rotations and the rig in a pose: every bone rests unturned, so its turn is a world one over the bind pose ---- */
export const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qrot = (q, v) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
export const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const qaim = (a, b) => { a = unit(a); b = unit(b); const c = cross(a, b); return unit([...c, 1 + dot(a, b)]); };
export const qaxis = (ax, ang) => { const s = Math.sin(ang / 2); ax = unit(ax); return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(ang / 2)]; };
export const qinv = (q) => [-q[0], -q[1], -q[2], q[3]];
/** the part of a turn about a line, and a share of a turn (as field3d/living/q.ts has them) */
export const qtwist = (q, ax) => { const d = q[0] * ax[0] + q[1] * ax[1] + q[2] * ax[2], l = Math.hypot(d, q[3]); return l < 1e-9 ? [0, 0, 0, 1] : [(ax[0] * d) / l, (ax[1] * d) / l, (ax[2] * d) / l, q[3] / l]; };
export const qpart = (q, k) => { const s = q[3] < 0 ? -1 : 1, a = 2 * Math.acos(Math.min(1, q[3] * s)), l = Math.hypot(q[0], q[1], q[2]); if (l < 1e-9) return [0, 0, 0, 1]; const h = (a * k) / 2, m = (Math.sin(h) * s) / l; return [q[0] * m, q[1] * m, q[2] * m, Math.cos(h)]; };
export const slerp = (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; const s = d < 0 ? -1 : 1; return unit(a.map((x, i) => x * (1 - t) + s * b[i] * t)); };
/** pose: bone → world turn (missing: as the parent). Gives the turn and the joint of each bone. */
export function posed(J, turns) {
  const Q = [], P = [];
  BONES.forEach(([n, p], i) => { const pi = p === null ? -1 : boneIndex[p]; Q[i] = turns[n] ?? (pi < 0 ? [0, 0, 0, 1] : Q[pi]); if (pi < 0) P[i] = turns.at ?? J[i]; else { const o = qrot(Q[pi], sub(J[i], J[pi])); P[i] = [P[pi][0] + o[0], P[pi][1] + o[1], P[pi][2] + o[2]]; } });
  return { Q, P };
}
const mat = (q) => { const x = qrot(q, [1, 0, 0]), y = qrot(q, [0, 1, 0]), z = qrot(q, [0, 0, 1]); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
/** the blended matrix of each vertex (12 numbers), for skinning and for its inverse */
export function blend(J, pose, W, n) {
  const B = BONES.length, M = pose.Q.map((q, b) => { const m = mat(q), j = J[b], p = pose.P[b]; return [...m, p[0] - m[0] * j[0] - m[1] * j[1] - m[2] * j[2], p[1] - m[3] * j[0] - m[4] * j[1] - m[5] * j[2], p[2] - m[6] * j[0] - m[7] * j[1] - m[8] * j[2]]; });
  const R = new Float64Array(n * 12);
  for (let v = 0; v < n; v++) for (let b = 0; b < B; b++) { const w = W[v * B + b]; if (w > 0) for (let k = 0; k < 12; k++) R[v * 12 + k] += w * M[b][k]; }
  return R;
}
export function skin(P, R) { const O = new Float64Array(P.length); for (let v = 0; v < P.length / 3; v++) { const x = P[3 * v], y = P[3 * v + 1], z = P[3 * v + 2], r = v * 12; for (let k = 0; k < 3; k++) O[3 * v + k] = R[r + 3 * k] * x + R[r + 3 * k + 1] * y + R[r + 3 * k + 2] * z + R[r + 9 + k]; } return O; }
export function unskin(P, R) {
  const O = new Float64Array(P.length);
  for (let v = 0; v < P.length / 3; v++) {
    const r = v * 12, [a, b, c, d, e, f, g, h, i] = R.subarray(r, r + 9), x = P[3 * v] - R[r + 9], y = P[3 * v + 1] - R[r + 10], z = P[3 * v + 2] - R[r + 11], det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
    O[3 * v] = ((e * i - f * h) * x + (c * h - b * i) * y + (b * f - c * e) * z) / det;
    O[3 * v + 1] = ((f * g - d * i) * x + (a * i - c * g) * y + (c * d - a * f) * z) / det;
    O[3 * v + 2] = ((d * h - e * g) * x + (b * g - a * h) * y + (a * e - b * d) * z) / det;
  }
  return O;
}

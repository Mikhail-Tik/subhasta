/* tools/living/sim.mjs — H-52: cloth that falls. A sheet of the cut of the garment, larger than the body as the real one is, is let hang
   on the standing man: what is over goes into folds by itself, under the belt, in the elbow, at the crotch. Position based (XPBD),
   one pass a small step; the body pushes the cloth out. The folds are then taken back to the bind pose. */
import { edgesOf, grid, normalsOf, trisOf } from './mh.mjs';

/** m: { n, quads }, rest: positions of the cut, start: where the cloth begins, bodyAt(t 0…1): { P, tris } the body on its way into the pose */
export function drape({ n, quads, rest, start, bodyAt, belt, pins, seconds = 4, thick = 0.004, bend = 2e-3, stretch = 1e-7, shear = 4e-5, gravity = 9.8, friction = 0.35, sub = 10, log = '', hull = null }) {
  const X = Float64Array.from(start), V = new Float64Array(X.length), O = new Float64Array(X.length), dt = 1 / 60 / sub;
  const C = [], len = (a, b) => Math.hypot(rest[3 * a] - rest[3 * b], rest[3 * a + 1] - rest[3 * b + 1], rest[3 * a + 2] - rest[3 * b + 2]);
  const edges = edgesOf(quads);
  for (const e of edges) C.push([e.a, e.b, len(e.a, e.b), stretch]);
  for (const f of quads) { C.push([f[0], f[2], len(f[0], f[2]), shear]); C.push([f[1], f[3], len(f[1], f[3]), shear]); }
  /* bending: a vertex and the one after next along the lines of the net */
  const nb = Array.from({ length: n }, () => []); for (const e of edges) { nb[e.a].push(e.b); nb[e.b].push(e.a); }
  const faceOf = new Map(); quads.forEach((f) => f.forEach((a, k) => { const b = f[(k + 1) % 4]; const key = Math.min(a, b) * 1e6 + Math.max(a, b); (faceOf.get(key) ?? faceOf.set(key, []).get(key)).push(f); }));
  for (let v = 0; v < n; v++) if (nb[v].length === 4) { const [a, ...r] = nb[v], fa = new Set((faceOf.get(Math.min(v, a) * 1e6 + Math.max(v, a)) ?? []).flat()); const op = r.find((x) => !fa.has(x)); const pairs = op === undefined ? [] : [[a, op], r.filter((x) => x !== op)]; for (const p of pairs) if (p.length === 2) C.push([p[0], p[1], len(p[0], p[1]), bend]); }
  /* a fixed shuffle, so that no side of the cloth is always served first */
  let s = 12345; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let i = C.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [C[i], C[j]] = [C[j], C[i]]; }
  const nc = C.length, ca = new Int32Array(nc), cb = new Int32Array(nc), cl = new Float64Array(nc), cc = new Float64Array(nc); C.forEach((c, i) => { ca[i] = c[0]; cb[i] = c[1]; cl[i] = c[2]; cc[i] = c[3] / (dt * dt * 2500); });
  const frames = Math.round(seconds * 60), move = Math.round(frames * 0.4), near = new Int32Array(n);
  const pinned = pins ?? new Uint8Array(n);
  let B, Bn, B0;
  /* a skirt spans the two legs: it lies on the outline round both of them at its height, not on each one's own skin */
  const DIR = 48, cos = Float64Array.from({ length: DIR }, (_, k) => Math.cos((k / DIR) * 2 * Math.PI)), sin = Float64Array.from({ length: DIR }, (_, k) => Math.sin((k / DIR) * 2 * Math.PI)), LAY = 0.02, NL = 60, far = new Float64Array(DIR * NL);
  const outline = (P) => { far.fill(-1); for (let v = 0; v < P.length / 3; v++) { const x = P[3 * v], y = P[3 * v + 1], z = P[3 * v + 2]; if (y > 1.08 || Math.abs(x) > 0.24 || (y > 0.75 && hull.arm?.(v))) continue; const l = Math.floor(y / LAY); if (l < 0 || l >= NL) continue; for (let q = l; q <= Math.min(NL - 1, l + 1); q++) for (let k = 0; k < DIR; k++) { const s = x * cos[k] + z * sin[k]; if (s > far[q * DIR + k]) far[q * DIR + k] = s; } } };
  for (let fr = 0; fr < frames; fr++) {
    const t = Math.min(1, fr / move);
    if (!B || t < 1 || fr === move) { B0 = B?.P; B = bodyAt(t * t * (3 - 2 * t)); Bn = normalsOf(B.P, B.tris); }
    else B0 = B.P;
    if (hull && (t < 1 || fr === move)) outline(B.P);
    const look = grid(B.P, 0.03); for (let v = 0; v < n; v++) near[v] = look(X[3 * v], X[3 * v + 1], X[3 * v + 2], 3)[0];
    const P = B.P;
    for (let k = 0; k < sub; k++) {
      for (let i = 0; i < X.length; i++) { O[i] = X[i]; X[i] += V[i] * dt; }
      for (let v = 0; v < n; v++) X[3 * v + 1] -= gravity * dt * dt;
      for (let i = 0; i < nc; i++) {
        const a = 3 * ca[i], b = 3 * cb[i], dx = X[a] - X[b], dy = X[a + 1] - X[b + 1], dz = X[a + 2] - X[b + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-12, g = (cl[i] - l) / (2 + cc[i]) / l;
        X[a] += dx * g; X[a + 1] += dy * g; X[a + 2] += dz * g; X[b] -= dx * g; X[b + 1] -= dy * g; X[b + 2] -= dz * g;
      }
      for (let v = 0; v < n; v++) {
        const i = 3 * v;
        if (pinned[v] && near[v] >= 0) { /* held to the body: the collar, the cuff */ const b = 3 * near[v]; if (pinned[v] === 1) { const d = (X[i] - P[b]) * Bn[b] + (X[i + 1] - P[b + 1]) * Bn[b + 1] + (X[i + 2] - P[b + 2]) * Bn[b + 2]; if (d > 0.012) for (let c = 0; c < 3; c++) X[i + c] -= (d - 0.012) * Bn[b + c]; X[i + 1] = O[i + 1] + 0.1 * (X[i + 1] - O[i + 1]); } }
        if (hull?.on[v]) {
          const l = Math.max(0, Math.min(NL - 2, Math.floor(X[i + 1] / LAY - 0.5))), u = Math.max(0, Math.min(1, X[i + 1] / LAY - 0.5 - l)); let best = 1, bk = 0;
          for (let c = 0; c < DIR; c++) { const h = far[l * DIR + c] * (1 - u) + far[(l + 1) * DIR + c] * u, g = h + thick - X[i] * cos[c] - X[i + 2] * sin[c]; if (g < best) { best = g; bk = c; } if (g <= 0) break; }
          if (best > 0 && best < 0.2) { X[i] += best * cos[bk]; X[i + 2] += best * sin[bk]; X[i + 1] -= friction * 0.5 * (X[i + 1] - O[i + 1]); }
          continue;
        }
        const b = near[v]; if (b < 0) continue;
        const q = 3 * b, d = (X[i] - P[q]) * Bn[q] + (X[i + 1] - P[q + 1]) * Bn[q + 1] + (X[i + 2] - P[q + 2]) * Bn[q + 2];
        if (d < thick && d > -0.05) {
          const g = thick - d; X[i] += g * Bn[q]; X[i + 1] += g * Bn[q + 1]; X[i + 2] += g * Bn[q + 2];
          for (let c = 0; c < 3; c++) X[i + c] -= friction * (X[i + c] - O[i + c]) * (1 - Math.abs(Bn[q + c]));
        }
      }
      if (belt) belt(X, O, fr / frames);
      const damp = fr > frames * 0.8 ? 0.97 : 0.992;
      for (let i = 0; i < X.length; i++) V[i] = Math.max(-3, Math.min(3, (X[i] - O[i]) / dt)) * damp;
    }
  }
  if (log) { let sp = 0; for (let i = 0; i < V.length; i++) sp += Math.abs(V[i]); console.log(log, 'constraints', nc, 'speed at rest', (sp / V.length).toFixed(4)); }
  return X;
}
export { trisOf };

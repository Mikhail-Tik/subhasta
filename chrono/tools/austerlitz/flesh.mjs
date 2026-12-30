/* tools/austerlitz/flesh.mjs — BOARD AU-3: living men near him, and his own arms on the staff. The body, its bones and the way its arms and fingers are led are lane H's living body
   (field3d/living, branch claude/H-53-duel-people; MakeHuman, CC0); all that moves are recordings of living people: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu, NSF EIA-0196217),
   in B. Hahne's BVH form. Nothing of a body is built here: only cap, hat, belts, musket and sponge-staff are ours. What comes out is small: two dressed bodies, and for every picture of
   every movement where each bone stands.
     node --experimental-transform-types --import ./tools/austerlitz/ts.mjs tools/austerlitz/flesh.mjs <field3d/living> <folder of .bvh>  →  src/austerlitz/field/flesh.bin */
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { resolve } from 'node:path';
import { gone, held, head as nodding, pace, SPEED, strides } from '../../src/austerlitz/field/run.ts';
const [living, bvh] = process.argv.slice(2), Q = await import(resolve(living, 'q.ts')), { Rig } = await import(resolve(living, 'rig.ts'));
const { about, aim, cross, frame, inv, len, lerp, minus, mix, mul, plus, rot, times, unit } = Q, D = Math.PI / 180;

/* ---- the body ---- */
const plain = (f) => { let b = readFileSync(resolve(living, f)); if (b.readUInt32LE(0) !== 0x564c4731) {
  const all = gunzipSync(b.subarray(8)), n = all.readUInt32LE(0), { size, plan, head } = JSON.parse(all.subarray(4, 4 + n)), out = Buffer.alloc(size); let o = 4 + n;
  for (const [at, bytes, w, row, diff] of plan) { const N = bytes / w, rows = N / row; let k = o; for (let c = 0; c < row; c++) { let was = 0; for (let r = 0; r < rows; r++, k++) { const i = at + (r * row + c) * w; if (w === 4) { for (let q = 0; q < 4; q++) out[i + q] = all[k + q * N]; continue; } const d = w === 2 ? all[k] | (all[k + N] << 8) : all[k], v = diff ? (d + was) & (w === 2 ? 0xffff : 0xff) : d; was = v; out[i] = v & 255; if (w === 2) out[i + 1] = v >> 8; } } o += bytes; }
  return { head, data: out }; }
  const n = b.readUInt32LE(4); return { head: JSON.parse(b.subarray(8, 8 + n)), data: b.subarray(8 + n) }; };
const A = plain('body.bin'), O = plain('officer1837.bin'), T = plain('duel1837.bin'), BONES = A.head.bones.map((x) => x[0]), I = Object.fromEntries(BONES.map((n, i) => [n, i])), J = A.head.joints;
const NAMES = ['hips', 'sp1', 'sp2', 'sp4', 'nk1', 'nk2', 'head', ...['L', 'R'].flatMap((s) => ['clav', 'arm', 'fore', 'hand', 'thigh', 'shin', 'foot', 'toe'].map((n) => n + s))], PARENT = { hips: null, sp1: 'hips', sp2: 'sp1', sp4: 'sp2', nk1: 'sp4', nk2: 'nk1', head: 'nk2' };
for (const s of ['L', 'R']) Object.assign(PARENT, { ['clav' + s]: 'sp4', ['arm' + s]: 'clav' + s, ['fore' + s]: 'arm' + s, ['hand' + s]: 'fore' + s, ['thigh' + s]: 'hips', ['shin' + s]: 'thigh' + s, ['foot' + s]: 'shin' + s, ['toe' + s]: 'foot' + s });
const JOINT = { hips: 'Hips', sp1: 'LowerBack', sp2: 'Spine', sp4: 'Spine1', nk1: 'Neck', nk2: 'Neck1', head: 'Head' };
for (const [s, S] of [['L', 'Left'], ['R', 'Right']]) Object.assign(JOINT, { ['clav' + s]: S + 'Shoulder', ['arm' + s]: S + 'Arm', ['fore' + s]: S + 'ForeArm', ['hand' + s]: S + 'Hand', ['thigh' + s]: S + 'UpLeg', ['shin' + s]: S + 'Leg', ['foot' + s]: S + 'Foot', ['toe' + s]: S + 'ToeBase' });
const motion = { bones: NAMES, parents: NAMES.map((n) => (PARENT[n] ? NAMES.indexOf(PARENT[n]) : -1)) }, rig = new Rig({ bones: A.head.bones, index: I, joints: J, jointsBy: A.head.shapes.map(() => J.map(() => [0, 0, 0])) }, motion, A.head.shapes.map(() => 0));

/* ---- a recording: joints and turns at a second (after tools/living/motion.mjs) ---- */
const U = ((1 / 0.45) * 2.54) / 100, R = Object.fromEntries(BONES.map((n, i) => [n, J[i]])), tapes = {};
function tape(name) {
  if (tapes[name]) return tapes[name]; const L = readFileSync(`${bvh}/${name}.bvh`, 'latin1').split('\n'), Js = [], st = []; let i = 0, end = false, dt = 1 / 120;
  for (; i < L.length; i++) { const a = L[i].trim().split(/\s+/); if (a[0] === 'ROOT' || a[0] === 'JOINT') { Js.push({ name: a[1], p: st.length ? st[st.length - 1] : -1, off: null, ch: [] }); st.push(Js.length - 1); end = false; } else if (a[0] === 'End') { end = true; st.push(st[st.length - 1]); } else if (a[0] === 'OFFSET') { if (!end) Js[st[st.length - 1]].off = a.slice(1, 4).map(Number); } else if (a[0] === 'CHANNELS') Js[st[st.length - 1]].ch = a.slice(2); else if (a[0] === '}') { st.pop(); end = false; } else if (a[0] === 'Frame') { dt = +a[2]; i++; break; } }
  const F = L.slice(i).filter((l) => l.trim()).map((l) => l.trim().split(/\s+/).map(Number)), AX = { X: [1, 0, 0], Y: [0, 1, 0], Z: [0, 0, 1] };
  const at = (f) => { let k = 0; const q = {}, P = {}, row = F[Math.max(0, Math.min(F.length - 1, Math.round(f)))]; for (const j of Js) { let w = [0, 0, 0, 1], t = j.off.slice(); for (const c of j.ch) { const v = row[k++]; if (c.endsWith('position')) { if (j.p < 0) t['XYZ'.indexOf(c[0])] = v; } else w = mul(w, about(AX[c[0]], v * D)); } if (j.p < 0) { P[j.name] = times(t, U); q[j.name] = w; } else { const pn = Js[j.p].name; P[j.name] = plus(P[pn], rot(q[pn], times(t, U))); q[j.name] = mul(q[pn], w); } } return { P, Q: q }; };
  const G0 = at(0), C = Object.fromEntries(NAMES.map((n) => [n, [0, 0, 0, 1]])), dir = (P, a, c) => unit(minus(P[c], P[a]));
  for (const [s, S, g] of [['L', 'Left', 1], ['R', 'Right', -1]]) {
    const step = (n, child, tn, tc, up) => { const q0 = up ? C[up] : [0, 0, 0, 1]; C[n] = mul(aim(rot(q0, dir(R, n, child)), dir(G0.P, tn, tc)), q0); };
    step('arm' + s, 'fore' + s, S + 'Arm', S + 'ForeArm'); C['arm' + s] = mul(C['arm' + s], about(minus(R['fore' + s], R['arm' + s]), -g * 25 * D)); step('fore' + s, 'hand' + s, S + 'ForeArm', S + 'Hand', 'arm' + s);
    const h = 'hand' + s, q0 = C['fore' + s], q1 = mul(aim(rot(q0, dir(R, h, 'f31' + s)), [g, 0, 0]), q0), palm = rot(q1, times(rig.palm[s].out, 1)); C[h] = mul(about([1, 0, 0], Math.atan2(palm[2], -palm[1])), q1); if (rot(C[h], rig.palm[s].out)[1] > -0.9) C[h] = mul(about([1, 0, 0], -Math.atan2(palm[2], -palm[1])), q1);
    step('thigh' + s, 'shin' + s, S + 'UpLeg', S + 'Leg'); step('shin' + s, 'foot' + s, S + 'Leg', S + 'Foot', 'thigh' + s);
  }
  const leg = len(minus(R.thighL, R.shinL)) + len(minus(R.shinL, R.footL)), k = leg / (len(minus(G0.P.LeftUpLeg, G0.P.LeftLeg)) + len(minus(G0.P.LeftLeg, G0.P.LeftFoot)));
  return (tapes[name] = { at: (t) => at(t / dt), long: (F.length - 1) * dt, G0, C, k });
}
/** one whole stride: the two moments, a stride apart, at which the body is most nearly in one posture */
function stride(b) { const K = ['LeftFoot', 'RightFoot', 'LeftLeg', 'RightLeg', 'LeftHand', 'RightHand', 'Head'], ts = [], G = []; for (let t = 0.02; t < b.long - 0.02; t += 1 / 60) { const s = b.at(t); ts.push(t); G.push(K.flatMap((k) => minus(s.P[k], s.P.Hips))); } let best = [9e9, 0, 1]; for (let i = 0; i < ts.length; i++) for (let j = i + 33; j < Math.min(i + 80, ts.length); j++) { let d = 0; for (let k = 0; k < 21; k++) d += Math.abs(G[i][k] - G[j][k]) / 21; d += 0.0004 * (j - i); if (d < best[0]) best = [d, i, j]; } return [ts[best[1]], ts[best[2]]]; }
/** the pose of a second: `yaw` turns his way to straight ahead, `from` is the spot taken off, `floor` the height of the ankles when he stands */
function pose(b, t, yaw, from, floor) {
  const S = b.at(t), y = about([0, 1, 0], yaw), W = {}, w = (n) => rot(y, minus(S.P[n], from)); for (const m of NAMES) W[m] = mul(y, mul(mul(S.Q[JOINT[m]], inv(b.G0.Q[JOINT[m]])), b.C[m]));
  const h = times(w('Hips'), b.k), feet = ['L', 'R'].flatMap((s) => { const S1 = s === 'L' ? 'Left' : 'Right', a = times(w(S1 + 'Foot'), b.k), f = rot(W['foot' + s], [0, 0, 1]); return [a[0], Math.max(0, a[1] - floor), a[2], Math.atan2(f[0], f[2])]; });
  return { at: [h[0], h[1] - floor + R.footL[1] , h[2]], loc: NAMES.map((m) => (PARENT[m] ? mul(inv(W[PARENT[m]]), W[m]) : W[m])), feet };
}

/* ---- what the hands hold ---- */
const FIST = { f: [0.63, 0.70, 0.70, 0.60], tip: 0.8, thumb: [0.8, 0.45], apart: 0.35 }, FACE = { lids: 0.05, squint: 0.3, brow: 0, jaw: 0, eyes: [0, 0] }, calm = (o = {}) => ({ led: {}, grip: { L: FIST, R: FIST }, add: {}, face: FACE, breath: 0, ...o });
rig.solve({ at: [0, R.hips[1], 0], loc: NAMES.map(() => [0, 0, 0, 1]), feet: [R.footL[0], 0, R.footL[2], 0, R.footR[0], 0, R.footR[2], 0] }, calm());
/** a closed hand in its own axes: the line that a round thing takes in it, toward the thumb, and where that line runs, from the wrist */
const ROUND = Object.fromEntries(['L', 'R'].map((s) => {
  const h = I['hand' + s], own = (n) => rot(inv(rig.W[h]), minus(rig.X[I[n + s]], rig.X[h])), line = unit(minus(own('f21'), own('f51')));
  /* the middle of the hollow: as far from the palm's knuckles as from the finger's second and third joint */
  const mids = [2, 3, 4, 5].map((f) => { const a = own(`f${f}1`), b = own(`f${f}2`), c = own(`f${f}3`), n = unit(cross(minus(b, a), minus(c, a))), ab = minus(b, a), ac = minus(c, a), d = 2 * len(cross(ab, ac)) ** 2, m = plus(times(cross(cross(ab, ac), ab), len(ac) ** 2 / d), times(cross(ac, cross(ab, ac)), len(ab) ** 2 / d)); return [plus(a, m), len(m)]; });
  console.log('hollow of the hand', s, mids.map((m) => (m[1] * 1000).toFixed(0)).join(' '), 'mm'); const mid = times(mids.reduce((q, m) => plus(q, m[0]), [0, 0, 0]), 1 / 4), along = unit(minus(rig.palm[s].along, times(line, Q.dot(rig.palm[s].along, line)))); return [s, { line, mid, along }];
}));
/** the wrist's place and turn so that a round thing through `at` along `up` (toward the thumb) lies in that fist, the back of the hand going on from the forearm that comes along `from` */
const grasp = (s, at, up, from) => { const g = ROUND[s], turn = frame(g.line, g.along, unit(up), from); return { at: minus(at, rot(turn, g.mid)), turn, k: 1 }; };
/** the arms are led in twice: first to learn from where the forearm comes, then for good */
function lead(p, ask, takes) { for (let i = 0; i < 4; i++) { for (const [s, at, up, more] of takes) { const from = i ? unit(minus(rig.X[I['hand' + s]], rig.X[I['fore' + s]])) : [0, 0.2, 1], aimed = more.come ? unit(lerp(from, more.come, more.by)) : from, w = ask.led[s]?.from ? unit(lerp(ask.led[s].from, aimed, 0.6)) : aimed; ask.led[s] = { ...grasp(s, at, up, w), from: w, ...more }; } rig.solve(p, ask); } }

/* ---- the bones that are kept: the fingers go with the closed hand; one more for what is in the hands ---- */
const KEPT = BONES.filter((n) => !/^f\d\d|^eye|^lid|^bag/.test(n)), slot = BONES.map((n) => KEPT.indexOf(/^f\d\d/.test(n) ? 'hand' + n.slice(-1) : /^eye|^lid|^bag/.test(n) ? 'head' : n)), GUN = KEPT.length, WIDE = GUN + 1, rows = [];
function keep(gun) { const r = []; for (const n of KEPT) { const b = I[n], q = rig.W[b]; r.push(...q, ...minus(rig.X[b], rot(q, J[b]))); } r.push(...(gun?.q ?? [0, 0, 0, 1]), ...(gun?.p ?? [0, -9, 0])); rows.push(r); }
const fistM = (() => { const p = { at: [0, R.hips[1], 0], loc: NAMES.map(() => [0, 0, 0, 1]), feet: [R.footL[0], 0, R.footL[2], 0, R.footR[0], 0, R.footR[2], 0] }; rig.solve(p, calm()); return BONES.map((n, i) => { if (!/^f\d\d/.test(n)) return null; const h = I['hand' + n.slice(-1)]; return { q: mul(inv(rig.W[h]), rig.W[i]), p: plus(J[h], rot(inv(rig.W[h]), minus(rig.X[i], rig.X[h]))), j: J[i] }; }); })();

/* ---- the movements ---- */
const yawOf = (a) => -Math.atan2(a[0], a[2]), GAITS = {}, flat = (v) => [v[0], 0, v[2]];
const flip = (p) => { const tw = (n) => (/L$/.test(n) ? n.slice(0, -1) + 'R' : /R$/.test(n) ? n.slice(0, -1) + 'L' : n), F = p.feet; return { at: [-p.at[0], p.at[1], p.at[2]], loc: NAMES.map((n) => { const q = p.loc[NAMES.indexOf(tw(n))]; return [q[0], -q[1], -q[2], q[3]]; }), feet: [-F[4], F[5], F[6], -F[7], -F[0], F[1], F[2], -F[3]] }; };
const floorOf = (b) => { let y = 9; for (let t = 0; t < b.long; t += 0.05) { const s = b.at(t); y = Math.min(y, s.P.LeftFoot[1], s.P.RightFoot[1]); } return y * 1; };
/* the musket in its own axes: its length along z, the muzzle forward, the lock up; the hand's place on it at 0 */
const gunAt = (at, way, up = [0, 1, 0]) => ({ q: frame([0, 0, 1], [0, 1, 0], unit(way), up), p: at });
function run(name, file, how, o = {}) {
  const b = tape(file), [a, z] = stride(b), n = o.n ?? 20, p0 = b.at(a).P.Hips, p1 = b.at(z).P.Hips, way = flat(minus(p1, p0)), yaw = yawOf(way), floor = floorOf(b), first = rows.length;
  for (let i = 0; i < n; i++) {
    const u = i / n, spot = plus(flat(p0), way, u); spot[1] = 0; let p = pose(b, a + (z - a) * u, yaw, spot, floor * 1); p.at[1] -= 0; if (o.mirror) p = flip(p);
    /* he shouts, he looks where he runs; the back is bent a little under what he carries */
    const ask = calm({ face: { ...FACE, jaw: o.jaw ?? 0 }, add: { ...(o.add ?? {}) } }); rig.solve(p, ask); const beat = 4 * Math.PI * u, breast = rig.X[I.sp4], hip = rig.X[I.hips];
    if (how === 'trail') { /* at the balance, in the right hand, low by the thigh: the arm swings less than an empty one */
      const w = rig.X[I.handR], at = lerp([breast[0] - 0.29, hip[1] + 0.02, hip[2] + 0.10], plus(w, [-0.03, -0.05, 0.03]), 0.45), dir = unit([0.10, 0.16 + 0.05 * Math.sin(beat), 1]); lead(p, ask, [['R', at, dir, { low: 0.4 }]]); keep(gunAt(at, dir)); }
    else if (how === 'charge') { /* "на руку": the butt at the right hip, the left hand under the barrel */
      const at = [breast[0] - 0.20, hip[1] + 0.13 + 0.012 * Math.sin(beat), hip[2] + 0.06], dir = unit([0.20, 0.23 + 0.03 * Math.sin(beat + 1), 1]), fore = plus(at, dir, 0.47); lead(p, ask, [['R', at, dir, { low: 0.5, elbow: [-0.2, 0, -0.5] }], ['L', fore, dir, { low: 0.6 }]]); keep(gunAt(plus(at, dir, 0.30), dir)); }
    else if (how === 'high') { /* up over his head */
      const at = [breast[0] - 0.30 + 0.02 * Math.sin(beat / 2), breast[1] + 0.50 + 0.03 * Math.sin(beat), breast[2] + 0.22], dir = unit([0.35, 0.62 + 0.06 * Math.sin(beat), 0.72]); lead(p, ask, [['R', at, dir, { wide: 0.5 }]]); keep(gunAt(at, dir)); }
    else keep();
  }
  GAITS[name] = { from: first, n, long: +(z - a).toFixed(3), pace: +(len(way) * b.k / (z - a)).toFixed(3), loop: 1 }; console.log(name, file, how, GAITS[name].long, 's', GAITS[name].pace, 'm/s');
}
run('a', '09_06', 'trail', { jaw: 0.9 }); run('b', '16_35', 'charge', { jaw: 1.6 }); run('c', '35_17', 'high', { jaw: 2.0 }); run('d', '02_03', 'trail', { jaw: 0.3, mirror: true }); run('e', '09_01', 'charge', { jaw: 1.2 }); run('f', '16_35', 'trail', { jaw: 1.8, mirror: true }); run('g', '09_03', 'high', { jaw: 1.4 });
run('flee', '09_01', 'none', { jaw: 0.8 }); run('fled', '02_03', 'none', { jaw: 0.2 }); run('fr', '35_17', 'charge', { jaw: 1.0, mirror: true });
/* two men and one sponge-staff: «A pulls B; B resists», both of them recorded at once */
{ const x = tape('18_04'), y = tape('19_04'), L = Math.min(x.long, y.long) - 0.15, n = Math.round(L * 15), mid = flat(times(plus(x.at(L / 2).P.Hips, y.at(L / 2).P.Hips), 0.5)), way = minus(y.at(1).P.Hips, x.at(1).P.Hips), yaw = yawOf(way), fl = [floorOf(x), floorOf(y)];
  for (const [w, name] of [[0, 'pull'], [1, 'keep']]) { const first = rows.length; for (let i = 0; i < n; i++) {
    const t = 0.05 + (L * i) / (n - 1), P = [pose(x, t, yaw, mid, fl[0]), pose(y, t, yaw, mid, fl[1])], hands = P.map((p) => { rig.solve(p, calm()); return ['L', 'R'].map((s) => rig.X[I['hand' + s]]); }), m = hands.map((h) => lerp(h[0], h[1], 0.5));
    /* the staff lies between the four hands, each hand on it where the living man's was */
    const o = lerp(m[0], m[1], 0.5), dir = unit(plus(minus(m[1], m[0]), [0, 0.10, 0])), on = (h) => Q.dot(minus(h, o), dir), h = hands[w].map(on), c = (h[0] + h[1]) / 2, g = Math.max(0.30, Math.abs(h[0] - h[1])) / 2, sign = h[0] > h[1] ? 1 : -1, ask = calm({ face: { ...FACE, jaw: 0.5 + 0.4 * Math.sin(t * 5), squint: 0.8 } });
    lead(P[w], ask, [['L', plus(o, dir, c + sign * g), w ? times(dir, -1) : dir, { low: 0.3 }], ['R', plus(o, dir, c - sign * g), w ? times(dir, -1) : dir, { low: 0.3 }]]); keep(w ? { q: frame([0, 0, 1], [0, 1, 0], dir, [0, 1, 0]), p: o } : undefined); }
    GAITS[name] = { from: first, n, long: +L.toFixed(3), pace: 0, loop: 0 }; } }
/* himself: thirty pictures a second of the whole run, for his hands go by the staff and not by the stride alone */
const OWN = { from: rows.length, fps: 30, n: Math.round(13.4 * 30) + 1 };
{ const b = tape('09_06'), [a, z] = stride(b), p0 = b.at(a).P.Hips, way = flat(minus(b.at(z).P.Hips, p0)), yaw = yawOf(way), floor = floorOf(b), eyes = lerp(R.eyeL, R.eyeR, 0.5), look = (u) => { u = ((u % 1) + 1) % 1; const s = plus(flat(p0), way, u); s[1] = 0; return pose(b, a + (z - a) * u, yaw, s, floor); }, eyeAt = () => plus(rig.X[I.head], rot(rig.W[I.head], minus(eyes, R.head)));
  /* where in the stride the numbers of men.json (his head's way) begin: found by the rise and fall of the head */
  const N = 48, own = [], his = []; for (let i = 0; i < N; i++) { rig.solve(look(i / N), calm()); own.push(eyeAt()); } const T0 = 6; for (let i = 0; i < N; i++) { let lo = T0, hi = T0 + 2; for (let q = 0; q < 40; q++) { const m = (lo + hi) / 2; if (strides(m) < Math.ceil(strides(T0)) + i / N) lo = m; else hi = m; } his.push(nodding(lo).at); }
  const mean = own.reduce((s, v) => s + v[1] / N, 0), hm = his.reduce((s, v) => s + v[1] / N, 0); let best = [-9, 0]; for (let k = 0; k < N; k++) { let s = 0; for (let i = 0; i < N; i++) s += (own[(i + k) % N][1] - mean) * (his[i][1] - hm) - own[(i + k) % N][0] * his[i][0] * 1; if (s > best[0]) best = [s, k]; } const phase = best[1] / N; console.log('his stride begins at', phase);
  const stand = { at: [0, R.hips[1], 0], loc: NAMES.map(() => [0, 0, 0, 1]), feet: [R.footL[0], 0, R.footL[2], 0, R.footR[0], 0, R.footR[2], 0] }; stand.loc[NAMES.indexOf('sp1')] = about([1, 0, 0], 0.10); let far = 0; const off = {};
  for (let i = 0; i < OWN.n; i++) {
    const t = i / OWN.fps, k = pace(t) / SPEED, r = look(strides(t) + phase), p = { at: lerp(stand.at, r.at, k), feet: r.feet.map((v, q) => stand.feet[q] * (1 - k) + v * k), loc: r.loc.map((q, m) => mix(stand.loc[m], q, k)) }, ask = calm(); rig.solve(p, ask);
    /* his own axes begin at the eye: the body is hung so that the eyes are where the picture is seen from */
    const go = nodding(t).at, zero = plus(eyeAt(), [go[0], -go[1], -go[2]]), to = (v) => plus(zero, [-v[0], v[1], v[2]]), { grip, way: w } = held(t), dir = unit([-w[0], w[1], w[2]]), up = to(grip), low = plus(up, dir, -0.42);
    lead(p, ask, [['R', up, dir, { low: 0.5, elbow: [-0.34, -0.02, -0.02], come: [0.93, -0.20, 0.30], by: 0.42 }], ['L', low, dir, { low: 0.4, elbow: [0.25, -0.1, 0] }]]); for (const [s, at] of [['R', up], ['L', low]]) { const g = ROUND[s], h = I['hand' + s]; { const o = len(minus(plus(rig.X[h], rot(rig.W[h], g.mid)), at)); if (o > (off[s]?.[0] ?? 0)) off[s] = [o, t]; far = Math.max(far, o); } }
    for (let q = 0; q < rig.n; q++) rig.X[q] = minus(rig.X[q], zero); keep();
  }
  console.log('his fists leave the staff by at most', (far * 1000).toFixed(1), 'mm', JSON.stringify(off)); }

/* ---- the clothes: 0 coat, 1 trousers, 2 boots, 3 skin, 4 black felt, 5 wood, 6 iron, 7 white leather, 8 brass, 9 hair, 10 red ---- */
const mesh = { pos: [], nor: [], bone: [], weight: [], kind: [], uv: [] }, sets = {};
const open = (F, name) => { const p = F.head.parts[name], g = (k, A1) => new A1(F.data.buffer.slice(F.data.byteOffset + p[k][0], F.data.byteOffset + p[k][0] + p[k][1] * A1.BYTES_PER_ELEMENT)); return { p, pos: g('pos', Int16Array), bone: g('bone', Uint8Array), weight: g('weight', Uint8Array), lod: (l) => { const [o, n] = p.lods[Math.min(l, p.lods.length - 1)]; return new Uint16Array(F.data.buffer.slice(F.data.byteOffset + o, F.data.byteOffset + o + 2 * n)); } }; };
const p0uv = (F, p) => (p.uv ? new Uint16Array(F.data.buffer.slice(F.data.byteOffset + p.uv[0], F.data.byteOffset + p.uv[0] + 2 * p.uv[1])) : null);
/** The coat as it was cut in 1805: a sleeve close to the arm, with a round cuff that stands off it a little; a high collar close to the neck; the tails lie outside the trousers. (The coat of the living body is cut for 1837.) */
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function cut(kind, v) {
  if (kind === 0) { const g = v[0] < 0 ? -1 : 1, e = [g * 0.355, 1.208, 0.019], w = [g * 0.488, 1.082, 0.207], d = minus(w, e), l2 = Q.dot(d, d), u = Q.dot(minus(v, e), d) / l2;
    if (Math.abs(v[0]) > 0.30 && u > -0.2) {
      /* wool on a bent arm: it is drawn into slanting folds from the elbow and sits in rings above the cuff; the cuff itself is stiff, open by a finger's breadth, and lets the wrist be seen */
      const c0 = plus(e, d, u), r = minus(v, c0), l = len(r), k = sm(0.0, 0.5, u), f = unit(d), x = unit(minus([0, 1, 0], times(f, f[1]))), y = cross(f, x), a = Math.atan2(Q.dot(r, y), Q.dot(r, x)), stiff = sm(0.655, 0.675, u);
      const folds = (0.0062 * Math.sin(26 * u + 1.7 * Math.sin(a + 0.6) + 2.2 * a * g) * sm(-0.1, 0.15, u) * (0.55 + 0.45 * Math.sin(a - 1.1)) + 0.0044 * Math.sin(47 * u + 2.6 * Math.sin(a * 1 + 2.0)) * sm(0.30, 0.62, u) * (0.6 + 0.4 * Math.sin(2 * a + 0.4)) + 0.0020 * Math.sin(71 * u - 3 * a)) * (1 - stiff);
      const want = 0.0555 - 0.0125 * sm(0, 0.66, u) + 0.0060 * stiff + 0.0032 * sm(0.70, 0.90, u) + 0.0010 * Math.sin(2 * a + 1) * stiff, n = l + (want - l) * k * (l > want ? 0.80 + 0.2 * stiff : 0.6 + 0.4 * stiff) + folds, u1 = u > 0.70 ? 0.70 + (u - 0.70) * 0.62 : u; return plus(plus(e, d, u1), times(r, n / l)); }
    if (v[1] > 1.445 && Math.abs(v[0]) < 0.17) { const c = [0, v[1], 0.018 + 0.35 * (v[1] - 1.46)], r = [v[0], 0, v[2] - c[2]], l = Math.hypot(r[0], r[2]), want = 0.076, k = sm(1.445, 1.475, v[1]); return l > want ? [c[0] + r[0] / l * (l + (want - l) * k * 0.92), v[1], c[2] + r[2] / l * (l + (want - l) * k * 0.92)] : v; }
    if (v[1] < 0.99) { const l = Math.hypot(v[0], v[2] + 0.03) || 1, o = 0.016 * sm(0.99, 0.93, v[1]); return [v[0] + v[0] / l * o, v[1], v[2] + (v[2] + 0.03) / l * o]; } }
  return v;
}
function wear(F, name, kind, lod, only = () => true, long = 1) {
  const m = open(F, name), full = m.lod(0), n = m.p.n, N = new Float64Array(3 * n), P = Array.from({ length: n }, (_, i) => [m.pos[3 * i] / 17000, m.pos[3 * i + 1] / 17000, m.pos[3 * i + 2] / 17000]);
  /* a closed hand */
  const uv = p0uv(F, m.p); const V = P.map((v, i) => { let o = [0, 0, 0], w = 0; for (let k = 0; k < 4; k++) { const f = fistM[m.bone[4 * i + k]], a = m.weight[4 * i + k] / 255; w += a; o = plus(o, f && a ? plus(f.p, rot(f.q, minus(v, f.j))) : v, a); } return cut(kind, times(o, 1 / w)); });
  const weld = new Map(), same = V.map((v) => { const k = v.map((x) => Math.round(x * 8000)).join(); if (!weld.has(k)) weld.set(k, weld.size); return weld.get(k); }), S = new Float64Array(3 * weld.size);
  for (let i = 0; i < full.length; i += 3) { const [a, b, c] = [full[i], full[i + 1], full[i + 2]], f = cross(minus(V[b], V[a]), minus(V[c], V[a])); for (const q of [a, b, c]) for (let k = 0; k < 3; k++) S[3 * same[q] + k] += f[k]; }
  for (let i = 0; i < n; i++) { const u = unit([S[3 * same[i]], S[3 * same[i] + 1], S[3 * same[i] + 2]]); N.set(u, 3 * i); }
  const T0 = m.lod(lod), map = new Map(), out = []; for (let i = 0; i < T0.length; i += 3) { const t = [T0[i], T0[i + 1], T0[i + 2]]; if (!t.some((q) => only(P[q], m.bone[4 * q]))) continue; for (const q of t) { if (!map.has(q)) { map.set(q, mesh.pos.length / 3); mesh.pos.push(...V[q]); mesh.nor.push(N[3 * q], N[3 * q + 1], N[3 * q + 2]); const w = new Map(); for (let k = 0; k < 4; k++) if (m.weight[4 * q + k]) { const s = slot[m.bone[4 * q + k]]; w.set(s, (w.get(s) ?? 0) + m.weight[4 * q + k]); } const e = [...w].sort((x, y) => y[1] - x[1]).slice(0, 4), sum = e.reduce((s, x) => s + x[1], 0); let left = 255; const ws = e.map(([, x]) => { const v = Math.round((x / sum) * 255); left -= v; return v; }); ws[0] += left; mesh.bone.push(...[0, 1, 2, 3].map((k) => e[k]?.[0] ?? 0)); mesh.weight.push(...[0, 1, 2, 3].map((k) => ws[k] ?? 0)); mesh.kind.push(kind); mesh.uv.push(uv ? uv[2 * q] : 0, uv ? uv[2 * q + 1] : 0); } out.push(map.get(q)); } }
  return out;
}
const vert = (p, n, bone, kind) => { mesh.pos.push(...p); mesh.nor.push(...n); mesh.bone.push(bone, 0, 0, 0); mesh.weight.push(255, 0, 0, 0); mesh.kind.push(kind); mesh.uv.push(0, 0); return mesh.pos.length / 3 - 1; };
/** a round body along a line: rings [how far along, radius, and how flat]; hung on one bone */
function turned(bone, kind, from, to, rings, S = 14, side = null, flatten = 1) { const z = unit(minus(to, from)), x = side ? unit(minus(side, times(z, Q.dot(side, z)))) : unit(cross(z, Math.abs(z[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), y = cross(z, x), id = [], out = [];
  rings.forEach(([u, r], i) => { const q = rings[Math.min(i + 1, rings.length - 1)], b = rings[Math.max(i - 1, 0)], slope = (b[1] - q[1]) / Math.max(1e-4, (q[0] - b[0]) * len(minus(to, from))); id.push(Array.from({ length: S }, (_, j) => { const a = (j / S) * 2 * Math.PI, n = unit(plus(plus(times(x, Math.cos(a)), y, Math.sin(a) / flatten), z, slope)); return vert(plus(plus(lerp(from, to, u), x, Math.cos(a) * r), y, Math.sin(a) * r * flatten), n, bone, kind); })); });
  for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < S; j++) { const k = (j + 1) % S; out.push(id[i][j], id[i + 1][k], id[i + 1][j], id[i][j], id[i][k], id[i + 1][k]); }
  [[0, -1], [rings.length - 1, 1]].forEach(([i, g]) => { if (rings[i][1] < 0.004) return; const c = vert(lerp(from, to, rings[i][0]), times(z, g), bone, kind), e = id[i].map((v) => vert(mesh.pos.slice(3 * v, 3 * v + 3), times(z, g), bone, kind)); for (let j = 0; j < S; j++) out.push(...(g > 0 ? [c, e[j], e[(j + 1) % S]] : [c, e[(j + 1) % S], e[j]])); }); return out; }
const HEAD = KEPT.indexOf('head'), HIPS = KEPT.indexOf('hips');
/* the coat of a foot soldier is short before and has two tails behind: what is cut away is cut in the shader, by the place on the coat */
const notHead = (v) => v[1] < 1.52, headOnly = (v) => v[1] > 1.40, hands = (v) => Math.abs(v[0]) > 0.42;
const dress = (lod, skin) => [...wear(O, 'officer', 0, lod), ...wear(T, 'trousers37', 1, 2), ...wear(T, 'boots', 2, 2), ...wear(A, 'skin', 3, skin)];
sets.man = dress(1, 0); sets.mean = dress(2, 1);
sets.own = [...wear(O, 'officer', 0, 0, (v) => Math.abs(v[0]) > 0.30), ...wear(O, 'officer', 0, 2, (v) => Math.abs(v[0]) <= 0.36), ...wear(T, 'trousers37', 1, 2), ...wear(T, 'boots', 2, 2), ...wear(A, 'skin', 3, 0, hands)]; sets.crown = wear(A, 'skin', 3, 1, headOnly);
/* the cap of 1805: cloth, a little wider above, a peak; its plume for the grenadiers only, a pompon for the rest. The French hat of the same autumn, worn across. */
sets.cap = [...turned(HEAD, 4, [0, 1.690, 0.028], [0, 1.875, 0.012], [[0, 0.096], [0.02, 0.100], [0.5, 0.102], [0.96, 0.108], [1, 0.102]], 22, [0, 0, 1], 0.87), ...turned(HEAD, 4, [0, 1.700, 0.105], [0, 1.672, 0.185], [[0, 0.082], [0.5, 0.074], [0.85, 0.050], [1, 0.022]], 14, [1, 0, 0], 0.10), ...turned(HEAD, 7, [0, 1.86, 0.108], [0, 1.930, 0.108], [[0, 0.010], [0.3, 0.020], [0.7, 0.021], [1, 0.008]], 8), ...turned(HEAD, 8, [0, 1.80, 0.108], [0, 1.80, 0.122], [[0, 0.022], [1, 0.016]], 8)];
sets.hat = [...turned(HEAD, 4, [0, 1.70, 0.03], [0, 1.835, 0.02], [[0, 0.103], [0.6, 0.100], [0.9, 0.080], [1, 0.05]], 16, [0, 0, 1], 0.85), ...turned(HEAD, 4, [-0.235, 1.715, 0.02], [0.235, 1.715, 0.02], [[0, 0.012], [0.15, 0.060], [0.5, 0.105], [0.85, 0.060], [1, 0.012]], 14, [0, 1, 0], 1.18), ...turned(HEAD, 10, [0.06, 1.80, 0.13], [0.06, 1.90, 0.125], [[0, 0.012], [0.5, 0.020], [1, 0.010]], 8)];
/* hair cut to the collar, whiskers; the queue of 1805 down the back */
sets.queue = turned(KEPT.indexOf('nk2'), 9, [0, 1.585, -0.060], [0, 1.40, -0.110], [[0, 0.016], [0.2, 0.014], [0.9, 0.010], [1, 0.004]], 8);
/* pouch behind on the right, short sword on the left */
sets.pouch = [...turned(HIPS, 4, [-0.17, 0.93, -0.13], [-0.03, 0.90, -0.185], [[0, 0.075], [0.03, 0.082], [0.97, 0.082], [1, 0.075]], 4, [0, 1, 0], 0.42), ...turned(HIPS, 4, [0.175, 0.98, -0.03], [0.215, 0.36, -0.20], [[0, 0.020], [0.9, 0.017], [1, 0.006]], 8, null, 0.5), ...turned(HIPS, 8, [0.172, 1.09, -0.01], [0.176, 0.98, -0.03], [[0, 0.022], [0.15, 0.013], [0.85, 0.013], [1, 0.030]], 8)];
sets.musket = [...turned(GUN, 5, [0, 0, -0.25], [0, 0.012, 0.86], [[0, 0.024], [0.2, 0.025], [0.42, 0.021], [1, 0.013]], 10, [0, 1, 0]), ...turned(GUN, 5, [0, 0, -0.24], [0, -0.085, -0.62], [[0, 0.022], [0.25, 0.021], [0.6, 0.038], [1, 0.055]], 10, [0, 1, 0], 0.45), ...turned(GUN, 6, [0, 0.020, -0.20], [0, 0.026, 0.92], [[0, 0.014], [1, 0.010]], 10), ...turned(GUN, 6, [0.014, 0.026, 0.88], [0.014, 0.026, 1.30], [[0, 0.004], [0.12, 0.012], [0.3, 0.010], [1, 0.001]], 6), ...[0.05, 0.42, 0.82].flatMap((z) => turned(GUN, 8, [0, 0.012, z], [0, 0.012, z + 0.022], [[0, 0.026], [1, 0.026]], 10)), ...turned(GUN, 6, [0.022, 0.030, -0.20], [0.022, 0.030, -0.06], [[0, 0.012], [0.5, 0.020], [1, 0.012]], 8)];
sets.sponge = [...turned(GUN, 5, [0, 0, -1.15], [0, 0, 1.10], [[0, 0.021], [1, 0.021]], 10), ...turned(GUN, 7, [0, 0, 1.02], [0, 0, 1.30], [[0, 0.050], [0.1, 0.068], [0.9, 0.068], [1, 0.050]], 14), ...turned(GUN, 5, [0, 0, -1.30], [0, 0, -1.13], [[0, 0.064], [1, 0.064]], 14)];

/* ---- one file ---- */
const count = mesh.kind.length, parts = [], meta = { about: 'tools/austerlitz/flesh.mjs; lane H’s living body (MakeHuman, CC0 1.0); movement: CMU Graphics Lab Motion Capture Database', bones: WIDE, gaits: GAITS, own: OWN, rows: rows.length, count, sets: {} }; let at = 0;
const put = (name, a) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - (b.length % 4)) % 4; meta[name] = [at, a.length]; parts.push(b, Buffer.alloc(pad)); at += b.length + pad; };
put('pos', Int16Array.from(mesh.pos, (v) => Math.round(v * 16000))); put('nor', Int8Array.from(mesh.nor.flatMap((v, i) => (i % 3 === 2 ? [v, 0] : [v])), (v) => Math.round(v * 127))); put('bone', Uint8Array.from(mesh.bone)); put('weight', Uint8Array.from(mesh.weight)); put('kind', Uint8Array.from(mesh.kind)); put('uv', Uint16Array.from(mesh.uv));
const all = []; for (const [n, s] of Object.entries(sets)) { meta.sets[n] = [all.length, s.length]; for (const v of s) all.push(v); } put('index', count < 65536 ? Uint16Array.from(all) : Uint32Array.from(all));
put('rowsAt', Int16Array.from(rows.flatMap((r) => r.map((v, i) => { if (i % 7 > 3 && Math.abs(v) > 4) v = Math.sign(v) * 4; return Math.round(i % 7 > 3 ? v * 8000 : v * 32767); }))));
const text = Buffer.from(JSON.stringify(meta)), lead4 = Buffer.alloc(4 + text.length + ((4 - (text.length % 4)) % 4), 32); lead4.writeUInt32LE(lead4.length - 4, 0); text.copy(lead4, 4);
const out = Buffer.concat([lead4, ...parts]); writeFileSync(new URL('../../src/austerlitz/field/flesh.bin', import.meta.url), out); console.log(count, 'points', all.length / 3, 'triangles', rows.length, 'pictures', KEPT.length, 'bones', (out.length / 1024).toFixed(0), 'KB'); for (const [n, s] of Object.entries(sets)) console.log(' ', n, s.length / 3);

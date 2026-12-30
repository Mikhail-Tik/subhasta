/* tools/living/motion.mjs — H-52: the movements of living people, out of the recordings of the Carnegie Mellon Graphics Lab (mocap.cs.cmu.edu,
   funded by NSF EIA-0196217) in B. Hahne's BVH conversion (cgspeed), as kept at una-dinosauria/cmu-mocap: the pieces we need, turned onto our
   man's bones, 30 pictures a second.
     node tools/living/motion.mjs <folder with .bvh files> <folder with MakeHuman's files>  →  src/field3d/living/motion.bin
   Each of our bones takes the turn its joint has made from the T-pose of the recording's first frame, after the bone itself has been laid
   along that joint in the T-pose; so the lengths are ours and the turns are the living man's. */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as M from './mh.mjs';

const [bvhDir, mhDir] = process.argv.slice(2), U = ((1 / 0.45) * 2.54) / 100, FPS = 30;
/* name: file, from, to (seconds), what is there, when he stands quietly (seconds of the piece) */
export const CLIPS = {
  wait: ['137_28', 0.6, 16.6, 'an ordinary wait: weight from one leg to the other', [0, 16]],
  bus: ['40_11', 0.5, 16.5, 'waiting for a bus: shifting, looking about', [0, 16]],
  oldWait: ['40_10', 0.3, 18.3, 'another wait for a bus', [0, 18]],
  hat: ['80_22', 0.4, 8.6, 'putting a hat on: takes it, both hands to the head, the head bows into it', [7.9, 8.2]],
  cap: ['79_28', 0.2, 3.0, 'putting a ball cap on', [0, 0.4]],
  fix: ['81_01', 0.3, 4.0, 'one hand goes up to put the hair right: the head leans to meet it, the weight goes over', [0, 0.3]],
  lower: ['81_18', 4.5, 6.2, 'the hand comes down from the hair', [1.3, 1.6]],
  snow: ['36_11', 4.3, 7.4, 'over uneven ground: high steps, the arms out for the balance', [0, 3.1]],
  knead: ['80_17', 1.6, 11.4, 'mixing dough by hand', [0, 9.8]],
  dough: ['79_14', 0.5, 5.5, 'making dough', [0, 5]],
  sew: ['80_04', 0.5, 9.5, 'sewing', [0, 9]],
  /* (with a last pair, the seconds when he looks straight on as he walks: the pelvis goes up and down exactly as it was recorded, not as our legs would hold it) */
  stroll: ['82_08', 4.0, 14.15, 'he stands and looks about, walks off at his ease, slows, looks aside', [0, 3.4], [6.6, 8.3]],
  bow: ['113_02', 0.2, 4.4, 'a bow', [3.4, 4.2]],
};
const JOINT = { hips: 'Hips', sp1: 'LowerBack', sp2: 'Spine', sp4: 'Spine1', nk1: 'Neck', nk2: 'Neck1', head: 'Head' };
for (const [s, S] of [['L', 'Left'], ['R', 'Right']]) Object.assign(JOINT, { ['clav' + s]: S + 'Shoulder', ['arm' + s]: S + 'Arm', ['fore' + s]: S + 'ForeArm', ['hand' + s]: S + 'Hand', ['thigh' + s]: S + 'UpLeg', ['shin' + s]: S + 'Leg', ['foot' + s]: S + 'Foot', ['toe' + s]: S + 'ToeBase' });
const NAMES = ['hips', 'sp1', 'sp2', 'sp4', 'nk1', 'nk2', 'head', ...['L', 'R'].flatMap((s) => ['clav', 'arm', 'fore', 'hand', 'thigh', 'shin', 'foot', 'toe'].map((n) => n + s))];
const PARENT = { hips: null, sp1: 'hips', sp2: 'sp1', sp4: 'sp2', nk1: 'sp4', nk2: 'nk1', head: 'nk2' };
for (const s of ['L', 'R']) Object.assign(PARENT, { ['clav' + s]: 'sp4', ['arm' + s]: 'clav' + s, ['fore' + s]: 'arm' + s, ['hand' + s]: 'fore' + s, ['thigh' + s]: 'hips', ['shin' + s]: 'thigh' + s, ['foot' + s]: 'shin' + s, ['toe' + s]: 'foot' + s });

/* The cameras saw each mark to a millimetre or so, a hundred and twenty times a second, and now and then lost one for three pictures: the
   recorded man trembles, as no living one does (standing, a joint of his jumped by a centimetre and back). What a body can do itself ends at
   some six swings a second for the trunk and ten for the foot that meets the ground; the lost marks are passed over, and all that is faster
   than that is taken away, evenly forwards and backwards, so that nothing comes late. */
const SHAKY = process.env.SHAKY === '1', SWINGS = (name) => (/Foot|Toe/.test(name) ? 10 : /Leg/.test(name) ? 8 : /Arm|Hand|Finger|Thumb|Index/.test(name) ? 7 : 5.5);
function calm(x, hz, dt) { /* one row of numbers */
  const n = x.length, m = Float64Array.from(x, (_, i) => { const w = []; for (let k = -3; k <= 3; k++) w.push(x[Math.max(0, Math.min(n - 1, i + k))]); return w.sort((a, b) => a - b)[3]; });
  const c = 1 / Math.tan((Math.PI * hz * dt) / 0.802), a0 = 1 + Math.SQRT2 * c + c * c, b0 = 1 / a0, a1 = (2 * (1 - c * c)) / a0, a2 = (1 - Math.SQRT2 * c + c * c) / a0;
  const pass = (y) => { const o = new Float64Array(n); let x1 = y[0], x2 = y[0], y1 = y[0], y2 = y[0]; for (let i = 0; i < n; i++) { const v = b0 * (y[i] + 2 * x1 + x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = y[i]; y2 = y1; y1 = v; o[i] = v; } return o; };
  return pass(pass(m).reverse()).reverse();
}
function still(at, J, n, dt) { /* (the first picture is the T-pose by which the skeleton was laid: it stands as it is) */
  const all = Array.from({ length: n - 1 }, (_, f) => at(f + 1)), W = {}, root = J[0].name, way = [0, 1, 2].map((k) => calm(all.map((S) => S.P[root][k]), 6, dt));
  for (const j of J) { const q = all.map((S) => S.Q[j.name].slice()); for (let f = 1; f < q.length; f++) if (q[f].reduce((t, v, k) => t + v * q[f - 1][k], 0) < 0) q[f] = q[f].map((v) => -v); const c = [0, 1, 2, 3].map((k) => calm(q.map((v) => v[k]), SWINGS(j.name), dt)); W[j.name] = q.map((_, f) => { const v = c.map((r) => r[f]), l = Math.hypot(...v); return v.map((u) => u / l); }); }
  return (f) => { if (f <= 0) return at(0); const g = Math.min(n - 2, f - 1), Q = {}, P = {}; for (const j of J) { Q[j.name] = W[j.name][g]; if (j.p < 0) P[j.name] = way.map((r) => r[g]); else { const pn = J[j.p].name, o = M.qrot(Q[pn], j.off); P[j.name] = P[pn].map((x, a) => x + o[a] * U); } } return { Q, P }; };
}
function read(path) {
  const L = readFileSync(path, 'latin1').split('\n'), J = [], st = []; let i = 0, end = false, n = 0, dt = 1 / 120;
  for (; i < L.length; i++) {
    const a = L[i].trim().split(/\s+/);
    if (a[0] === 'ROOT' || a[0] === 'JOINT') { J.push({ name: a[1], p: st.length ? st[st.length - 1] : -1, off: null, ch: [] }); st.push(J.length - 1); end = false; }
    else if (a[0] === 'End') { end = true; st.push(st[st.length - 1]); }
    else if (a[0] === 'OFFSET') { if (!end) J[st[st.length - 1]].off = a.slice(1, 4).map(Number); }
    else if (a[0] === 'CHANNELS') J[st[st.length - 1]].ch = a.slice(2);
    else if (a[0] === '}') { st.pop(); end = false; } else if (a[0] === 'Frames:') n = +a[1]; else if (a[0] === 'Frame') { dt = +a[2]; i++; break; }
  }
  const F = L.slice(i, i + n).filter((l) => l.trim()).map((l) => l.trim().split(/\s+/).map(Number)), AX = { X: [1, 0, 0], Y: [0, 1, 0], Z: [0, 0, 1] };
  const at = (f) => { let k = 0; const Q = {}, P = {}, row = F[Math.max(0, Math.min(F.length - 1, f))]; for (const j of J) { let q = [0, 0, 0, 1], t = j.off.slice(); for (const c of j.ch) { const v = row[k++]; if (c.endsWith('position')) { if (j.p < 0) t['XYZ'.indexOf(c[0])] = v; } else q = M.qmul(q, M.qaxis(AX[c[0]], (v * Math.PI) / 180)); } const pn = j.p < 0 ? null : J[j.p].name; if (pn) { Q[j.name] = M.qmul(Q[pn], q); const o = M.qrot(Q[pn], t); P[j.name] = P[pn].map((x, a) => x + o[a] * U); } else { Q[j.name] = q; P[j.name] = t.map((x) => x * U); } } return { Q, P }; };
  return SHAKY ? { at, n: F.length, dt } : { at: still(at, J, F.length, dt), n: F.length, dt };
}
const inv = (q) => [-q[0], -q[1], -q[2], q[3]];
/* our man's bones at rest */
const o = M.readObj(mhDir), N = o.V.length, V = M.add(M.add(o.V, M.readTarget(mhDir, 'caucasian-male-young', N)), M.readTarget(mhDir, 'universal-male-young-averagemuscle-averageweight', N)), rig = M.readRig(mhDir, N / 3), R = Object.fromEntries(M.BONES.map((b, i) => [b[0], M.meanOf(V, rig.groups[i])]));
let floor = Infinity; for (const f of o.faces.body) for (const [v] of f) floor = Math.min(floor, V[3 * v + 1]);
function lay(b) { /* how each of our bones is turned to lie as its joint does in the T-pose */
  const T = b.at(0).P, C = Object.fromEntries(NAMES.map((n) => [n, [0, 0, 0, 1]])), dir = (P, a, c) => M.unit(M.sub(P[c], P[a]));
  for (const [s, S, g] of [['L', 'Left', 1], ['R', 'Right', -1]]) {
    const step = (n, child, tn, tc, up) => { const q0 = up ? C[up] : [0, 0, 0, 1], ours = M.qrot(q0, dir(R, n, child)), theirs = dir(T, tn, tc); C[n] = M.qmul(M.qaim(ours, theirs), q0); };
    step('arm' + s, 'fore' + s, S + 'Arm', S + 'ForeArm');
    /* (their elbow's hinge lies 25° round the arm from ours: measured over every piece, the same to a degree) */
    C['arm' + s] = M.qmul(C['arm' + s], M.qaxis(M.sub(R['fore' + s], R['arm' + s]), (-g * 25 * Math.PI) / 180)); step('fore' + s, 'hand' + s, S + 'ForeArm', S + 'Hand', 'arm' + s);
    /* the hand: along the fingers, the palm down in the T-pose */
    const h = 'hand' + s, q0 = C['fore' + s], q1 = M.qmul(M.qaim(M.qrot(q0, dir(R, h, 'f31' + s)), [g, 0, 0]), q0), palm = M.qrot(q1, M.unit(M.cross(M.sub(R['f51' + s], R[h]), M.sub(R['f21' + s], R[h]))).map((x) => x * g)), a = Math.atan2(palm[2], -palm[1]);
    C[h] = M.qmul(M.qaxis([1, 0, 0], a * 1), q1); const t = M.qrot(C[h], M.unit(M.cross(M.sub(R['f51' + s], R[h]), M.sub(R['f21' + s], R[h]))).map((x) => x * g)); if (t[1] > -0.9) C[h] = M.qmul(M.qaxis([1, 0, 0], -a), q1);
    /* the forearm lies between the arm's turn and the hand's about its own line */
    step('thigh' + s, 'shin' + s, S + 'UpLeg', S + 'Leg'); step('shin' + s, 'foot' + s, S + 'Leg', S + 'Foot', 'thigh' + s);
  }
  return C;
}
/** where each foot stands: while the living man's foot was still, ours stays on one spot, flat; between two such spots it goes the recorded
    way. For each picture and foot: the ankle's x, its height over standing, z, and the foot's turn about the upright. */
function plant(n, p, Wf, feet, walks) {
  const lifts = [];
  ['L', 'R'].forEach((s, side) => {
    const A = [], T = [], yaw = [];
    for (let f = 0; f < n; f++) { const W = Wf[f], h = [p[3 * f], p[3 * f + 1], p[3 * f + 2]], go = (from, a, b, w) => { const o0 = M.qrot(W[w], M.sub(R[b], R[a])); return from.map((x, k) => x + o0[k]); }; const th = go(h, 'hips', 'thigh' + s, 'hips'), kn = go(th, 'thigh' + s, 'shin' + s, 'thigh' + s), an = walks ? th.map((x, k) => x + walks[f][s][k]) : go(kn, 'shin' + s, 'foot' + s, 'shin' + s); A.push(an); T.push(go(an, 'foot' + s, 'toe' + s, 'foot' + s)); const d = M.qrot(W['foot' + s], [0, 0, 1]); yaw.push(Math.atan2(d[0], d[2])); }
    const sp = (Q, f) => { const a = Q[Math.max(0, f - 1)], b = Q[Math.min(n - 1, f + 1)]; return (Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * FPS) / 2; }, mid = (Q, f) => [-2, -1, 0, 1, 2].map((k) => sp(Q, Math.max(0, Math.min(n - 1, f + k)))).sort((x, y) => x - y)[2], still = Array.from({ length: n }, (_, f) => walks ? mid(T, f) < 0.34 : sp(A, f) < 0.1 && sp(T, f) < 0.12);
    const runs = []; for (let f = 0; f < n; ) { if (!still[f]) { f++; continue; } let e = f; while (e < n && still[e]) e++; if (e - f >= (walks ? 6 : 5)) runs.push([f, e - 1]); f = e; }
    if (!runs.length) runs.push([0, n - 1]);
    if (walks) { /* one who walks turns over the ball of the foot, his heel comes up: the ball stays on its spot, and the ankle goes over it as it was recorded */
      const ball = R['toe' + s][1] - floor, rest = R['foot' + s][1] - floor, mean = (a, b, k) => { let t = 0; for (let f = a; f <= b; f++) t += T[f][k]; return t / (b - a + 1); }, spot = runs.map(([a, b]) => ({ a, b, x: mean(a, b, 0), y: mean(a, b, 1), z: mean(a, b, 2) }));
      lifts.push(...spot.map((q) => ball - q.y)); const off = (q, f) => [q.x - T[f][0], ball - T[f][1], q.z - T[f][2]];
      for (let f = 0; f < n; f++) { let i = 0; while (i < spot.length - 1 && spot[i + 1].a <= f) i++; const c = spot[i], q = spot[i + 1]; let d; if (f < c.a) d = off(c, c.a); else if (f <= c.b) d = off(c, f); else if (!q) d = off(c, c.b); else { const u = (f - c.b) / (q.a - c.b), e = u * u * (3 - 2 * u), g = off(c, c.b), h = off(q, q.a); d = g.map((x, k) => x + (h[k] - x) * e); }
        feet[8 * f + 4 * side] = A[f][0] + d[0]; feet[8 * f + 4 * side + 1] = Math.max(-0.012, A[f][1] + d[1] - rest); feet[8 * f + 4 * side + 2] = A[f][2] + d[2]; feet[8 * f + 4 * side + 3] = yaw[f]; }
      console.log('  ball', s, spot.map((x) => `${(x.a / FPS).toFixed(1)}–${(x.b / FPS).toFixed(1)}:${((ball - x.y) * 100).toFixed(1)}`).join(' ')); return;
    }
    const mean = (a, b, g) => { let t = 0; for (let f = a; f <= b; f++) t += g(f); return t / (b - a + 1); }, spots = runs.map(([a, b]) => ({ a, b, x: mean(a, b, (f) => A[f][0]), y: mean(a, b, (f) => A[f][1]), z: mean(a, b, (f) => A[f][2]), w: mean(a, b, (f) => yaw[f]) }));
    /* (two spots nearer than 1.5 cm are one: the foot did not go anywhere) */
    for (let i = 1; i < spots.length; i++) if (Math.hypot(spots[i].x - spots[i - 1].x, spots[i].z - spots[i - 1].z) < 0.015 && spots[i].a - spots[i - 1].b < 12) { spots[i].x = spots[i - 1].x; spots[i].z = spots[i - 1].z; spots[i].w = spots[i - 1].w; spots[i - 1].b = spots[i].a; }
    for (let f = 0; f < n; f++) {
      let i = 0; while (i < spots.length - 1 && spots[i + 1].a <= f) i++; const c = spots[i], q = spots[i + 1] ?? c; let r;
      if (f <= c.b || !spots[i + 1]) r = f < c.a ? [c.x, 0, c.z, c.w, 0] : [c.x, 0, c.z, c.w, 0];
      else { const u = (f - c.b) / (q.a - c.b), e = u * u * (3 - 2 * u), at = (g, k0, k1) => g + k0 * (1 - e) + k1 * e; r = [at(A[f][0], c.x - A[c.b][0], q.x - A[q.a][0]), Math.max(0, at(A[f][1], -A[c.b][1], -A[q.a][1])), at(A[f][2], c.z - A[c.b][2], q.z - A[q.a][2]), at(yaw[f], c.w - yaw[c.b], q.w - yaw[q.a]), 1]; /* (a foot that goes to another spot is off the ground on the way: what the makers' markers show as a shuffle) */ r[1] += 0.014 * Math.sin(Math.PI * u) * Math.min(1, Math.hypot(q.x - c.x, q.z - c.z) / 0.04); }
      for (let k = 0; k < 4; k++) feet[8 * f + 4 * side + k] = r[k];
    }
    console.log('  foot', s, spots.map((x) => `${(x.a / FPS).toFixed(1)}–${(x.b / FPS).toFixed(1)}`).join(' '));
  });
  return lifts.sort((a, b) => a - b)[lifts.length >> 1] ?? 0;
}
const head = { about: 'tools/living/motion.mjs; CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu', fps: FPS, bones: NAMES, parents: NAMES.map((n) => PARENT[n]), clips: {} }, chunks = []; let at = 0;
for (const [name, [file, a, z, what, quiet, own]] of Object.entries(CLIPS)) {
  const b = read(join(bvhDir, file + '.bvh')), C = lay(b), G0 = b.at(0), n = Math.round((z - a) * FPS) + 1, q = new Int16Array(n * NAMES.length * 4), p = new Float32Array(n * 3), feet = new Float32Array(n * 8), Wf = [], last = NAMES.map(() => null);
  const leg = Math.hypot(...M.sub(R.thighL, R.shinL)) + Math.hypot(...M.sub(R.shinL, R.footL)), theirs = Math.hypot(...M.sub(G0.P.LeftUpLeg, G0.P.LeftLeg)) + Math.hypot(...M.sub(G0.P.LeftLeg, G0.P.LeftFoot)), legs = []; let k = leg / theirs, level = (P) => P;
  let yaw = null, x0 = 0, z0 = 0;
  /* each living man's skeleton was fitted to the marks on his suit, and stands a few degrees off the plumb line in its own way: standing
     quietly, he is set upright as a man stands — the trunk over the feet, the knees a little soft — and moves from there */
  const LINE = { hips: [0, 1, 0], sp1: [0, 1, 0], sp2: [0, 1, 0], sp4: [0, 1, 0], nk1: [0, 1, 0], nk2: [0, 1, 0], head: [0, 1, 0], thigh: M.sub(R.shinL, R.thighL), shin: M.sub(R.footL, R.shinL) }, WANT = { hips: 1, sp1: 0, sp2: 1, sp4: 4, nk1: 6, nk2: 4, head: 1.5, thigh: 3, shin: -5 }, off = {};
  for (const [m, line] of Object.entries(LINE)) { let t = 0, c = 0; const [q0, q1] = own && /^(nk|head)/.test(m) ? own : quiet; for (let x = q0; x <= q1; x += 0.1) { const S = b.at(Math.round((a + x) / b.dt)), fw = M.qrot(S.Q.Hips, [0, 0, 1]), h = Math.atan2(fw[0], fw[2]); for (const n1 of m in PARENT ? [m] : [m + 'L', m + 'R']) { const l = [n1.endsWith('R') ? -line[0] : line[0], line[1], line[2]], d = M.qrot(M.qmul(M.qmul(S.Q[JOINT[n1]], inv(G0.Q[JOINT[n1]])), C[n1]), l); t += Math.atan2(d[0] * Math.sin(h) + d[2] * Math.cos(h), Math.abs(d[1])); c++; } } const up = line[1] > 0 ? 1 : -1; off[m] = up * ((WANT[m] * Math.PI) / 180 - t / c); }
  if (own) { /* his foot is flat on the floor as he stands; and the leg is as long as he stands on it (the skeleton that was fitted to the marks stands with its knees bent, he did not) */
    const v = M.sub(R.toeL, R.footL), want = Math.atan2(v[1], v[2]); let t = 0, c = 0; for (let x = quiet[0]; x <= quiet[1]; x += 0.1) { const S = b.at(Math.round((a + x) / b.dt)); for (const [n1, N1] of [['L', 'Left'], ['R', 'Right']]) { const d = M.qrot(M.qmul(M.qmul(S.Q[N1 + 'Foot'], inv(G0.Q[N1 + 'Foot'])), C['foot' + n1]), n1 === 'R' ? [-v[0], v[1], v[2]] : v); t += Math.atan2(d[1], Math.hypot(d[0], d[2])); c++; } } off.foot = t / c - want;
    /* the floor of the room as the cameras saw it: it leans a little, and each foot's marks sit at a height of their own. Both are read from
       where his toes stood still, and taken away; then his leg at its longest is ours at its longest */
    const Pf = Array.from({ length: n }, (_, f) => b.at(Math.round((a + f / FPS) / b.dt)).P), A4 = Array.from({ length: 4 }, () => new Float64Array(5));
    for (const [side, N1] of [[1, 'Left'], [-1, 'Right']]) { const q = (f) => Pf[Math.max(0, Math.min(n - 1, f))][N1 + 'ToeBase'], sp = (f) => Math.hypot(...M.sub(q(f + 1), q(f - 1))) * U * FPS / 2; for (let f = 2; f < n - 2; f++) if ([-2, -1, 0, 1, 2].every((d) => sp(f + d) < 0.25)) { const r = [1, q(f)[0], q(f)[2], side], y = q(f)[1]; for (let i = 0; i < 4; i++) { for (let j = 0; j < 4; j++) A4[i][j] += r[i] * r[j]; A4[i][4] += r[i] * y; } } }
    for (let i = 0; i < 4; i++) { let m = i; for (let r = i; r < 4; r++) if (Math.abs(A4[r][i]) > Math.abs(A4[m][i])) m = r; [A4[i], A4[m]] = [A4[m], A4[i]]; for (let r = 0; r < 4; r++) if (r !== i) { const g = A4[r][i] / A4[i][i]; for (let j = i; j < 5; j++) A4[r][j] -= g * A4[i][j]; } } const [g0, gx, gz, gs] = A4.map((r, i) => r[4] / r[i]);
    level = (P) => { const o = { ...P }, y = (q) => gx * q[0] + gz * q[2] + g0; o.Hips = [P.Hips[0], P.Hips[1] - y(P.Hips), P.Hips[2]]; for (const [side, N1] of [[1, 'Left'], [-1, 'Right']]) { o[N1 + 'UpLeg'] = [P[N1 + 'UpLeg'][0], P[N1 + 'UpLeg'][1] - y(P.Hips), P[N1 + 'UpLeg'][2]]; const q = P[N1 + 'Foot']; o[N1 + 'Foot'] = [q[0], q[1] - y(q) - side * gs, q[2]]; } return o; };
    const far = ['Left', 'Right'].map((N1) => { const l = Pf.map((P) => { const o = level(P); return Math.hypot(...M.sub(o[N1 + 'UpLeg'], o[N1 + 'Foot'])); }).sort((x, y) => x - y); return l[Math.floor(0.985 * n)]; }); k = (leg * 0.99) / ((far[0] + far[1]) / 2); console.log('  the floor leans', (Math.hypot(gx, gz) * 100).toFixed(2), 'cm in a metre, the feet differ by', (2 * gs * U * 100).toFixed(1), 'cm; the longest legs', far.map((x) => (x * U * 100).toFixed(1)).join(' ')); }
  const fix = (m) => { const k = m in off ? m : m.slice(0, -1); return k in off ? M.qaxis([1, 0, 0], off[k]) : [0, 0, 0, 1]; };
  console.log('  off the plumb line:', Object.entries(off).map(([m, x]) => `${m} ${((x * 180) / Math.PI).toFixed(0)}`).join(' '));
  for (let f = 0; f < n; f++) {
    const S = b.at(Math.round((a + f / FPS) / b.dt)), W = {};
    if (!yaw) { const fw = M.qrot(S.Q.Hips, [0, 0, 1]); yaw = M.qaxis([0, 1, 0], -Math.atan2(fw[0], fw[2])); x0 = S.P.Hips[0]; z0 = S.P.Hips[2]; }
    for (const m of NAMES) W[m] = M.qmul(yaw, M.qmul(M.qmul(M.qmul(S.Q[JOINT[m]], inv(G0.Q[JOINT[m]])), C[m]), fix(m)));
    Wf.push(W); NAMES.forEach((m, i) => { let l = PARENT[m] ? M.qmul(inv(W[PARENT[m]]), W[m]) : W[m]; if (last[i] && l[0] * last[i][0] + l[1] * last[i][1] + l[2] * last[i][2] + l[3] * last[i][3] < 0) l = l.map((x) => -x); last[i] = l; for (let c = 0; c < 4; c++) q[(f * NAMES.length + i) * 4 + c] = Math.round(l[c] * 32767); });
    const F = level(S.P); legs.push({ L: M.qrot(yaw, M.sub(F.LeftFoot, F.LeftUpLeg)).map((x) => x * k), R: M.qrot(yaw, M.sub(F.RightFoot, F.RightUpLeg)).map((x) => x * k) });
    const h = M.qrot(yaw, [S.P.Hips[0] - x0, 0, S.P.Hips[2] - z0]); p[3 * f] = h[0] * k; p[3 * f + 1] = F.Hips[1] * k; p[3 * f + 2] = h[2] * k;
  }
  if (own) { /* and the legs stand under him, as the trunk does: but for the lean of a man about to go */
    const [f0, f1] = quiet.map((x) => Math.round(x * FPS)); let t = 0; for (let f = f0; f <= f1; f++) t += (legs[f].L[2] + legs[f].R[2]) / 2 / (f1 - f0 + 1); const d = -0.1 - t; for (const l of legs) { l.L[2] += d; l.R[2] += d; } console.log('  the legs set under him by', (d * 100).toFixed(1), 'cm'); }
  const lift = plant(n, p, Wf, feet, own ? legs : null) + 0.016; /* (the fitted skeleton stands with its knees bent by a quarter of a right angle, a man standing quietly does not: he is that much taller, and where a stride is too long for it the hips come down, as they do in walking) */
  /* the hips as high as the straighter of the standing legs holds them, the knees bent as the living man's were */
  const high = []; for (let f = 0; f < n; f++) { let y = 0; for (const s of ['L', 'R']) { const W = Wf[f], go = (w, c, d) => M.qrot(W[w], M.sub(R[d], R[c]))[1]; y = Math.max(y, R['foot' + s][1] - floor - go('hips', 'hips', 'thigh' + s) - go('thigh' + s, 'thigh' + s, 'shin' + s) - go('shin' + s, 'shin' + s, 'foot' + s)); } high.push(y); }
  if (own) { /* where a stride is longer than his legs the hips come down for it, and they do so in one even wave, beginning before the foot is down
    and ending after it: found picture by picture, they sprang up by a centimetre in a thirtieth of a second at every step, and shook the whole man */
    const need = Array.from({ length: n }, (_, f) => { let d = 0; for (const [side, s] of [[0, 'L'], [1, 'R']]) { const th = M.qrot(Wf[f].hips, M.sub(R['thigh' + s], R.hips)), full = 0.99 * leg, dx = Math.hypot(p[3 * f] + th[0] - feet[8 * f + 4 * side], p[3 * f + 2] + th[2] - feet[8 * f + 4 * side + 2]); d = Math.max(d, p[3 * f + 1] + lift + th[1] - (R['foot' + s][1] - floor) - feet[8 * f + 4 * side + 1] - Math.sqrt(Math.max(0.01, full * full - dx * dx))); } return d; });
    const g = (x, w) => x.map((_, f) => { let t = 0, c = 0; for (let k = -12; k <= 12; k++) { const e = Math.exp((-k * k) / (2 * w * w)); t += e * x[Math.max(0, Math.min(n - 1, f + k))]; c += e; } return t / c; }), wave = g(need.map((_, f) => Math.max(...need.slice(Math.max(0, f - 3), f + 4))), 2.6); for (let f = 0; f < n; f++) p[3 * f + 1] -= wave[f]; console.log('  the hips come down for a stride by', (Math.max(...wave) * 100).toFixed(1), 'cm at most'); }
  if (own) { for (let f = 0; f < n; f++) p[3 * f + 1] += lift; console.log('  the pelvis as recorded,', (lift * 100).toFixed(1), 'cm over'); }
  else for (let f = 0; f < n; f++) { let t = 0, w = 0; for (let k = -9; k <= 9; k++) { const g = Math.exp(-k * k / 24), q = Math.max(0, Math.min(n - 1, f + k)); t += g * high[q]; w += g; } p[3 * f + 1] = t / w; }
  head.clips[name] = { from: `${file} ${a}–${z} s`, what, n, q: at, p: at + q.byteLength, feet: at + q.byteLength + p.byteLength }; chunks.push(Buffer.from(q.buffer), Buffer.from(p.buffer), Buffer.from(feet.buffer)); at += q.byteLength + p.byteLength + feet.byteLength;
  console.log(name, file, n, 'pictures; legs ours / theirs', k.toFixed(3));
}
let text = JSON.stringify(head); while ((Buffer.byteLength(text) + 8) % 4) text += ' ';
const tb = Buffer.from(text), len = Buffer.alloc(8); len.writeUInt32LE(0x564c4731, 0); len.writeUInt32LE(tb.length, 4);
const out = new URL('../../src/field3d/living/motion.bin', import.meta.url).pathname, all = Buffer.concat([len, tb, ...chunks]); writeFileSync(out, all); console.log('motion.bin', (all.length / 1024).toFixed(0), 'KB');

"""tools/austerlitz/men.py — the far people of the height above Pratzen, seen through fog and smoke: small lit pictures, a row for each piece of movement.
Nobody here is built by us: the body is lane H's living body (branch claude/H-52-living-body, src/field3d/living/body.bin; MakeHuman, CC0), and every movement is a recording of living
people: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu, NSF EIA-0196217; free for any use) in B. Hahne's BVH form (una-dinosauria/cmu-mocap). Only for a man lower than
some seventy points of the picture; nearer ones wait for the living body itself. What they wear is told by a few plain shapes: cap or hat, coat tails, pack, musket.
And the way a running man's own head goes, for the eyes of him who runs.
python3 men.py <body.bin> <folder of .bvh> <men.webp> <men.json>      (moderngl, numpy, Pillow)"""
import json, math, struct, sys
import moderngl, numpy as np
from PIL import Image
body, folder, out, meta = sys.argv[1:5]; U = 1 / .45 * 2.54 / 100
B = open(body, 'rb').read(); ln = struct.unpack_from('<I', B, 4)[0]; H = json.loads(B[8:8 + ln]); AT = 8 + ln
BONES = [b[0] for b in H['bones']]; PAR = [None if b[1] is None else BONES.index(b[1]) for b in H['bones']]; J = np.array(H['joints'], 'f8'); I = {n: i for i, n in enumerate(BONES)}
def rot(axis, a): x, y, z = axis; c, s = math.cos(a), math.sin(a); C = 1 - c; return np.array([[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]])
unit = lambda v: v / (np.linalg.norm(v) + 1e-12)
def aim(a, b):
    a, b = unit(a), unit(b); v = np.cross(a, b); c = a @ b
    if c < -.9999: return rot(unit(np.cross(a, [1., .1, 0])), math.pi)
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def bvh(name):
    L = open(f'{folder}/{name}.bvh', encoding='latin1').read().split('\n'); js, st, i, end = [], [], 0, False
    while True:
        a = L[i].split(); i += 1
        if not a: continue
        if a[0] in ('ROOT', 'JOINT'): js.append([a[1], st[-1] if st else -1, None, []]); st.append(len(js) - 1); end = False
        elif a[0] == 'End': end = True; st.append(st[-1])
        elif a[0] == 'OFFSET':
            if not end: js[st[-1]][2] = np.array(a[1:4], 'f8')
        elif a[0] == 'CHANNELS': js[st[-1]][3] = a[2:]
        elif a[0] == '}': st.pop(); end = False
        elif a[0] == 'Frame': dt = float(a[2]); break
    F = np.array([l.split() for l in L[i:] if l.strip()], 'f8')
    def at(t):
        f = min(max(t / dt, 0), len(F) - 1.001); row = F[int(round(f))]; k, P, Q = 0, {}, []
        for n, p, off, ch in js:
            m, o = np.eye(3), off.copy()
            for c in ch:
                v = row[k]; k += 1
                if c.endswith('position'):
                    if p < 0: o['XYZ'.index(c[0])] = v
                else: m = m @ rot(np.eye(3)['XYZ'.index(c[0])], math.radians(v))
            if p < 0: P[n] = o; Q.append(m)
            else: P[n] = P[js[p][0]] + Q[p] @ o; Q.append(Q[p] @ m)
        return {n: v * U for n, v in P.items()}, Q[[j[0] for j in js].index('Head')]
    return at, len(F) * dt
MAP = {'hips': 'Hips', 'sp1': 'LowerBack', 'sp2': 'Spine', 'sp4': 'Spine1', 'nk1': 'Neck', 'nk2': 'Neck1', 'head': 'Head'}
for s, S in (('L', 'Left'), ('R', 'Right')): MAP |= {'clav' + s: S + 'Shoulder', 'arm' + s: S + 'Arm', 'fore' + s: S + 'ForeArm', 'hand' + s: S + 'Hand', 'thigh' + s: S + 'UpLeg', 'shin' + s: S + 'Leg', 'foot' + s: S + 'Foot', 'toe' + s: S + 'ToeBase'}
NEXT = {'sp1': 'sp2', 'sp2': 'sp4', 'sp4': 'nk1', 'nk1': 'head', **{a + s: b + s for s in 'LR' for a, b in (('clav', 'arm'), ('arm', 'fore'), ('fore', 'hand'), ('thigh', 'shin'), ('shin', 'foot'), ('foot', 'toe'))}}
def pose(P, head, yaw):
    """our bones laid along the living man's, joint by joint; the lengths are ours"""
    Y = rot([0, 1, 0], yaw); G = {b: Y @ P[n] for b, n in MAP.items()}; W, X = [None] * len(J), [None] * len(J)
    side0, side1 = J[I['thighL']] - J[I['thighR']], G['thighL'] - G['thighR']; q = aim(side0, side1); u0, u1 = q @ (J[I['sp4']] - J[I['hips']]), G['sp4'] - G['hips']; ax = unit(side1)
    p0, p1 = u0 - ax * (u0 @ ax), u1 - ax * (u1 @ ax); q = rot(ax, math.atan2(np.cross(p0, p1) @ ax, p0 @ p1)) @ q; X[0], W[0] = G['hips'].copy(), q
    for i in range(1, len(J)):
        p = PAR[i]; X[i] = X[p] + W[p] @ (J[i] - J[p]); W[i] = W[p]; n = BONES[i]
        if n in NEXT: W[i] = aim(W[p] @ (J[I[NEXT[n]]] - J[i]), G[NEXT[n]] - G[n]) @ W[p]
        if n == 'head': W[i] = Y @ head
    low = min(X[I['footL']][1] - .075, X[I['footR']][1] - .075); return W, X, low
PART = {}
for n, p in H['parts'].items():
    g = lambda k, t: np.frombuffer(B, t, p[k][1], AT + p[k][0]); lod = p['lods'][min(1, len(p['lods']) - 1)]
    PART[n] = (g('pos', '<i2').reshape(-1, 3) / 17000., g('bone', 'u1').reshape(-1, 4), g('weight', 'u1').reshape(-1, 4) / 255., np.frombuffer(B, '<u2', lod[1], AT + lod[0]).reshape(-1, 3))
def tri(P, T, c): return P[T].reshape(-1, 3), np.tile(np.asarray(c, 'f8'), (len(T) * 3, 1))
def tube(a, b, r0, r1, c, S=12, squash=None):
    a, b = np.asarray(a, 'f8'), np.asarray(b, 'f8'); z = unit(b - a); x = unit(np.cross(z, [.13, .97, .2])); y = np.cross(z, x); x, y = (x, y) if squash is None else (x, y * squash); t = np.linspace(0, 2 * np.pi, S + 1)
    ring = lambda o, r: o + r * (np.cos(t)[:, None] * x + np.sin(t)[:, None] * y); A, C = ring(a, r0), ring(b, r1); o = []
    for i in range(S): o += [A[i], A[i + 1], C[i], C[i], A[i + 1], C[i + 1], a, A[i + 1], A[i], b, C[i], C[i + 1]]
    return np.array(o), np.tile(np.asarray(c, 'f8'), (len(o), 1))
def dressed(W, X, wear):
    """the man in his clothes: `ru` a cap of cloth and a dark green coat; `fr` a hat set across, a blue coat over white; `gun` a gunner without his pack"""
    o = []; coat, legs = ((.030, .048, .034), (.40, .385, .34)) if wear['kind'] != 'fr' else ((.028, .040, .085), (.52, .50, .46))
    M = np.array([np.column_stack([w, x - w @ j]) for w, x, j in zip(W, X, J)])
    for n, c in (('shirt', coat), ('trousers', legs), ('wraps', (.05, .045, .042)), ('shoes', (.03, .026, .024)), ('skin', (.34, .20, .14))):
        P, b, w, T = PART[n]; h = np.c_[P, np.ones(len(P))]; o.append(tri(np.einsum('vk,vkij,vj->vi', w, M[b], h), T, c))
    on = lambda b, v: X[I[b]] + W[I[b]] @ (np.asarray(v, 'f8') - J[I[b]]); cr = [0, 1.79, .035]
    if wear['kind'] == 'fr': o += [tube(on('head', [-.21, 1.75, .04]), on('head', [.21, 1.75, .04]), .05, .05, (.018, .017, .018)), tube(on('head', [0, 1.72, .04]), on('head', [0, 1.86, .03]), .155, .10, (.018, .017, .018)), tube(on('head', [.05, 1.84, .10]), on('head', [.05, 1.92, .10]), .022, .012, (.45, .05, .04))]
    else: o += [tube(on('head', [0, 1.70, .035]), on('head', [0, 1.90, .03]), .098, .108, (.022, .024, .024)), tube(on('head', [0, 1.71, .13]), on('head', [0, 1.70, .19]), .07, .06, (.012, .012, .012), 12, .25)]
    for s in (1, -1): o.append(tube(on('sp4', [.13 * s, 1.40, .125]), on('hips', [-.15 * s, .95, .135]), .028, .028, (.55, .53, .48), 6))
    if wear.get('pack', True): o.append(tube(on('sp4', [-.20, 1.26, -.24]), on('sp4', [.20, 1.26, -.24]), .115, .115, (.17, .115, .07)))
    for s in (1, -1): o.append(tube(on('hips', [.07 * s, 1.0, -.13]), on('hips', [.10 * s, .60, -.20]), .10, .05, coat, 8, .4))
    if wear.get('arm') == 'hand':
        h = on('handR', J[I['f31R']]); d = unit(W[I['foreR']] @ (J[I['handR']] - J[I['foreR']]) * .35 + np.array([.15, .28, .0]) + W[I['hips']] @ np.array([0, .1, .9])); o += [tube(h - d * .55, h + d * .15, .035, .022, (.12, .065, .035), 8), tube(h + d * .1, h + d * .95, .016, .011, (.20, .20, .21), 6), tube(h + d * .95, h + d * 1.32, .008, .003, (.30, .30, .31), 4)]
    if wear.get('arm') == 'back': a, b = on('sp4', [-.16, .92, -.20]), on('sp4', [.24, 1.98, -.18]); o += [tube(a, a + (b - a) * .45, .034, .022, (.12, .065, .035), 8), tube(a + (b - a) * .4, b, .016, .011, (.20, .20, .21), 6)]
    return o
GL = moderngl.create_context(standalone=True, backend='egl', libgl='libGL.so.1', libegl='libEGL.so.1'); C, COLS = 128, 16
VS = '#version 300 es\nprecision highp float; in vec3 p, n, c; out vec3 N, K; void main() { N = n; K = c; gl_Position = vec4(p.x / 1.25, (p.y - 1.1) / 1.25, p.z / 4., 1.); }'
# the light as it falls about nine: the sun behind him who looks, on his left, low; in his axes: right, up, ahead
FS = '''#version 300 es
precision highp float; in vec3 N, K; out vec4 o; uniform vec3 sun;
void main() { vec3 n = normalize(N); if (n.z > 0.) n = -n; vec3 l = vec3(.72, .60, .44) * vec3(2.9, 2.55, 2.1) * max(dot(n, sun), 0.) + mix(vec3(.085, .070, .046), vec3(.135, .175, .240) * .55 + vec3(.345, .378, .425) * .62, smoothstep(-.35, .55, n.y)); o = vec4(sqrt(K * l), 1.); }'''
pr = GL.program(vertex_shader=VS, fragment_shader=FS); az = math.radians(141.5 - 287); h = math.radians(10.1); pr['sun'].value = (math.cos(h) * math.sin(az), math.sin(h), math.cos(h) * math.cos(az))
def cell(parts):
    P = np.concatenate([p for p, _ in parts]); K = np.concatenate([k for _, k in parts]); t = P.reshape(-1, 3, 3); n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12; key = np.round(P, 3); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel()
    S = np.zeros((inv.max() + 1, 3)); np.add.at(S, inv, np.repeat(n, 3, 0)); Nn = S[inv]; flat = np.repeat(n, 3, 0); bad = np.einsum('ij,ij->i', Nn, flat) < .2; Nn[bad] = flat[bad]
    b = GL.buffer(np.c_[P, Nn, K].astype('f4').tobytes()); a = GL.vertex_array(pr, [(b, '3f 3f 3f', 'p', 'n', 'c')]); S4 = 4 * C; f = GL.framebuffer([GL.renderbuffer((S4, S4), 4)], GL.depth_renderbuffer((S4, S4))); f.use(); f.clear(0, 0, 0, 0, depth=1.); GL.enable(moderngl.DEPTH_TEST); a.render(moderngl.TRIANGLES)
    x = np.frombuffer(f.read(components=4), 'u1').reshape(S4, S4, 4)[::-1].astype('f4') / 255; x = x.reshape(C, 4, C, 4, 4).mean((1, 3)); a_ = x[..., 3:]; x[..., :3] = np.where(a_ > 0, x[..., :3] / np.maximum(a_, 1e-3), 0); return x
# his own axes: a man's left is to the looker's right when he comes on
def seen(P, turn): c, s = math.cos(turn), math.sin(turn); return np.c_[P[:, 0] * c + P[:, 2] * s, P[:, 1], P[:, 0] * s - P[:, 2] * c]
def cycle(at, long_):
    """one whole stride of a run: the two moments a stride apart at which the body is most nearly in the same posture"""
    ts = np.arange(.02, long_ - .02, 1 / 60); G = np.array([np.concatenate([(p := at(t)[0])[k] - p['Hips'] for k in ('LeftFoot', 'RightFoot', 'LeftLeg', 'RightLeg', 'LeftHand', 'RightHand', 'Head')]) for t in ts]); best = (9e9, 0, 1)
    for i in range(len(ts)):
        for j in range(i + 33, min(i + 80, len(ts))): best = min(best, (np.abs(G[i] - G[j]).mean() + .0004 * (j - i), i, j))
    print('stride', round(ts[best[2]] - ts[best[1]], 3), 'of', round(long_, 2), 'apart, m', round(np.abs(G[best[1]] - G[best[2]]).mean(), 3)); return ts[best[1]], ts[best[2]]
cells, rows = [], {}
def run(name, file, turn, wear, n=16):
    at, long_ = bvh(file); a, b = cycle(at, long_); p0, p1 = at(a)[0]['Hips'], at(b)[0]['Hips']; way = p1 - p0; yaw = -math.atan2(way[0], way[2]); rows[name] = {'from': len(cells), 'n': n, 'long': round(float(b - a), 3), 'pace': round(float(math.hypot(way[0], way[2]) / (b - a)), 2), 'loop': 1, 'turn': turn, 'file': file}
    for i in range(n):
        P, h = at(a + (b - a) * i / n); c = p0 + way * i / n; P = {k: v - np.array([c[0], 0, c[2]]) for k, v in P.items()}; W, X, low = pose(P, h, yaw)
        floor = min(at(a + (b - a) * j / 24)[0][f][1] for j in range(24) for f in ('LeftToeBase', 'RightToeBase')) if i == 0 else floor; cells.append(cell([(seen(p - [0, floor - .03, 0], turn), k) for p, k in dressed(W, X, wear)]))
run('a', '09_01', 1.0, {'kind': 'gun', 'pack': False}); run('b', '09_06', -.85, {'kind': 'ru', 'arm': 'hand'}); run('c', '16_35', .8, {'kind': 'ru', 'arm': 'back'}); run('d', '02_03', -.95, {'kind': 'gun', 'pack': False}); run('e', '35_17', -1.15, {'kind': 'fr', 'arm': 'hand'}); run('f', '09_03', .8, {'kind': 'fr', 'arm': 'hand'})
# two men and one sponge-staff: «A pulls B; B resists», both of them recorded at once
A, long_ = bvh('18_04'); Bm, _ = bvh('19_04'); TUG = round(long_ - .15, 2); t0, n = .05, 32; mid = np.mean([(A(t)[0]['Hips'] + Bm(t)[0]['Hips']) / 2 for t in np.linspace(t0, t0 + TUG, 9)], 0); g = A(t0 + 1)[0]['Hips'] - Bm(t0 + 1)[0]['Hips']; Y = -math.atan2(g[0], g[2]); rows['tug'] = {'from': len(cells), 'n': n, 'long': TUG, 'pace': 0, 'loop': 0, 'turn': 1.25, 'file': '18_04, 19_04'}
for i in range(n):
    t = t0 + TUG * i / n; parts = []; hands = []
    for at, wear in ((A, {'kind': 'fr', 'pack': True}), (Bm, {'kind': 'gun', 'pack': False})):
        P, h = at(t); P = {k: v - np.array([mid[0], 0, mid[2]]) for k, v in P.items()}; W, X, low = pose(P, h, Y); parts += [(seen(p, 1.25), k) for p, k in dressed(W, X, wear)]; hands.append((X[I['f31L']] + X[I['f31R']]) / 2)
    a, b = hands; d = unit(b - a + [0, .02, 0]); m = (a + b) / 2; parts += [(seen(p, 1.25), k) for p, k in (tube(m - d * 1.15, m + d * 1.05, .018, .018, (.20, .14, .08), 8), tube(m + d * 1.0, m + d * 1.25, .062, .062, (.30, .28, .24), 10))]; cells.append(cell(parts))
R = -(-len(cells) // COLS); sheet = np.zeros((R * C, COLS * C, 4), 'f4')
for i, x in enumerate(cells): sheet[i // COLS * C:(i // COLS + 1) * C, i % COLS * C:(i % COLS + 1) * C] = x
Image.fromarray((np.clip(sheet, 0, 1) * 255 + .5).astype('u1'), 'RGBA').save(out, quality=86, method=6)
# the head of a man who runs, one whole stride: how far it goes from its even way (his right, up, ahead, metres) and how it turns (nod, sway of the view, degrees)
at, long_ = bvh('09_06'); a, b = cycle(at, long_); p0, p1 = at(a)[0]['Hips'], at(b)[0]['Hips']; way = p1 - p0; yaw = rot([0, 1, 0], -math.atan2(way[0], way[2])); T, E, N_ = [], [], 24
for i in range(N_):
    P, h = at(a + (b - a) * i / N_); q = yaw @ (P['Head'] + h @ np.array([0, .10, .08]) - p0 - way * i / N_); T.append([-q[0], q[1], q[2]]); f = yaw @ h @ np.array([0, 0, 1.]); r = yaw @ h @ np.array([1., 0, 0]); E.append([math.degrees(math.asin(f[1])), math.degrees(math.atan2(-f[0], f[2])), math.degrees(math.asin(r[1]))])
T, E = np.array(T), np.array(E); json.dump({'cell': C, 'cols': COLS, 'rows': R, 'high': 2.5, 'foot': .15, 'clips': rows, 'head': {'long': round(float(b - a), 3), 'pace': round(float(math.hypot(way[0], way[2]) / (b - a)), 2), 'at': np.round(T - T.mean(0), 4).tolist(), 'turn': np.round(E - E.mean(0), 3).tolist()}}, open(meta, 'w')); print(rows, len(cells), 'stride', b - a, 'head', np.ptp(T, 0), np.ptp(E, 0))

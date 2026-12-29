"""tools/fit_portraits.py — a key person's head fitted to several portraits at once (board P-20, the coordinator's way of 29 Dec).

    python3 tools/fit_portraits.py kutuzov                   # cameras and shape, numbers to the screen and the generated file
    python3 tools/fit_portraits.py kutuzov --sheet out.jpg   # and grey clay beside each portrait, in its own camera

The points are put by hand on each portrait (data/research/heads/<id>/portraits.json, pixels of the files in ref/). For each portrait the
camera is found: its turn, nod and tilt, its place and scale, and its perspective (the distance it was drawn from, so its field of view).
Then the head's forms (MakeHuman's own targets, the same that tools/gen_heads.py bakes) are weighed so that its points fall where the
portraits have them in all of them at once, the main portrait weighed most. The cameras are found again on the new head, and so on, a
few rounds. The miss is told in per cent of the distance between the eyes, before (the head as it is baked now) and after.

Writes data/research/heads/<id>/portrait-fit.generated.json (the targets' new weights, the cameras, the misses). Numpy and Pillow only.
"""
import json, math, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gen_heads as G
import sculpt_head as S

ROOT = os.path.join(HERE, '..', 'data', 'research', 'heads')

# the forms the fit may weigh: MakeHuman's own targets, the ones of a side tied to the other's (both sides together)
BASIS = [
    'head/head-oval', 'head/head-round', 'head/head-square', 'head/head-rectangular', 'head/head-triangular', 'head/head-invertedtriangular',
    'head/head-diamond', 'head/head-scale-vert-incr', 'head/head-scale-vert-decr', 'head/head-scale-depth-incr', 'head/head-scale-depth-decr',
    'head/head-scale-horiz-incr', 'head/head-scale-horiz-decr', 'head/head-back-scale-depth-incr', 'head/head-back-scale-depth-decr',
    'head/head-angle-in', 'head/head-angle-out', 'head/head-fat-incr', 'head/head-fat-decr',
    'forehead/forehead-scale-vert-incr', 'forehead/forehead-scale-vert-decr', 'forehead/forehead-trans-backward', 'forehead/forehead-trans-forward',
    'forehead/forehead-temple-incr', 'forehead/forehead-temple-decr', 'forehead/forehead-nubian-incr', 'forehead/forehead-nubian-decr',
    'eyebrows/eyebrows-trans-up', 'eyebrows/eyebrows-trans-down', 'eyebrows/eyebrows-trans-forward', 'eyebrows/eyebrows-trans-backward',
    'nose/nose-trans-up', 'nose/nose-trans-down', 'nose/nose-trans-forward', 'nose/nose-scale-vert-incr', 'nose/nose-scale-vert-decr',
    'nose/nose-scale-horiz-incr', 'nose/nose-scale-depth-incr', 'nose/nose-scale-depth-decr', 'nose/nose-hump-incr', 'nose/nose-hump-decr',
    'nose/nose-point-width-incr', 'nose/nose-point-width-decr', 'nose/nose-volume-incr', 'nose/nose-volume-decr', 'nose/nose-width1-incr',
    'nose/nose-width1-decr', 'nose/nose-nostrils-width-incr', 'nose/nose-nostrils-width-decr', 'nose/nose-base-up', 'nose/nose-base-down',
    'nose/nose-curve-convex', 'nose/nose-curve-concave', 'nose/nose-point-up', 'nose/nose-point-down', 'nose/nose-flaring-incr',
    'mouth/mouth-trans-up', 'mouth/mouth-trans-down', 'mouth/mouth-trans-forward', 'mouth/mouth-trans-backward', 'mouth/mouth-scale-horiz-incr',
    'mouth/mouth-scale-horiz-decr', 'mouth/mouth-upperlip-volume-incr', 'mouth/mouth-upperlip-volume-decr', 'mouth/mouth-lowerlip-volume-incr',
    'mouth/mouth-lowerlip-volume-decr', 'mouth/mouth-upperlip-height-incr', 'mouth/mouth-lowerlip-height-incr', 'mouth/mouth-scale-depth-incr',
    'chin/chin-height-incr', 'chin/chin-height-decr', 'chin/chin-width-incr', 'chin/chin-width-decr', 'chin/chin-prominent-incr',
    'chin/chin-prominent-decr', 'chin/chin-prognathism-incr', 'chin/chin-prognathism-decr', 'chin/chin-jaw-drop-incr', 'chin/chin-jaw-drop-decr',
    'chin/chin-bones-incr', 'chin/chin-bones-decr',
    ('cheek/l-cheek-bones-incr', 'cheek/r-cheek-bones-incr'), ('cheek/l-cheek-bones-decr', 'cheek/r-cheek-bones-decr'),
    ('cheek/l-cheek-volume-incr', 'cheek/r-cheek-volume-incr'), ('cheek/l-cheek-volume-decr', 'cheek/r-cheek-volume-decr'),
    ('cheek/l-cheek-inner-incr', 'cheek/r-cheek-inner-incr'), ('cheek/l-cheek-inner-decr', 'cheek/r-cheek-inner-decr'),
    ('cheek/l-cheek-trans-up', 'cheek/r-cheek-trans-up'), ('cheek/l-cheek-trans-down', 'cheek/r-cheek-trans-down'),
    ('eyes/l-eye-trans-in', 'eyes/r-eye-trans-in'), ('eyes/l-eye-trans-out', 'eyes/r-eye-trans-out'),
    ('eyes/l-eye-trans-up', 'eyes/r-eye-trans-up'), ('eyes/l-eye-trans-down', 'eyes/r-eye-trans-down'),
    ('eyes/l-eye-scale-incr', 'eyes/r-eye-scale-incr'), ('eyes/l-eye-scale-decr', 'eyes/r-eye-scale-decr'),
    ('ears/l-ear-scale-incr', 'ears/r-ear-scale-incr'), ('ears/l-ear-scale-decr', 'ears/r-ear-scale-decr'),
]

# ---------- the head's points ---------------------------------------------------------------------------------------------------------
def extra_marks(R0, eyes, er):
    """points the shared landmarks lack, found once on the cut's own head by rules: the eyes' corners (where the lids' rims meet), three
    points of the brow's ridge over each eye, the cheekbone's widest point"""
    out = {}
    for s, side in (('l', -1), ('r', 1)):
        e = eyes[s]; P = R0 - e; d = np.linalg.norm(P, axis=1) / er
        ring = (d > 0.85) & (d < 1.02) & (np.abs(P[:, 1]) < 0.0025) & (P[:, 2] < -0.003)
        nose = -side   # the nose lies toward the middle: +x for the left eye (at -x)
        out['endocanthion_' + s] = list(map(int, np.nonzero(ring & (nose * P[:, 0] > 0.011))[0]))
        out['exocanthion_' + s] = list(map(int, np.nonzero(ring & (nose * P[:, 0] < -0.012))[0]))
        for name, dx, dy in (('brow_in_', 0.013, 0.014), ('brow_mid_', 0.0, 0.017), ('brow_out_', -0.017, 0.012)):
            c = np.nonzero((P[:, 2] < 0) & (P[:, 1] > 0.006))[0]   # the cage is coarse there: the front point nearest, seen from in front
            out[name + s] = int(c[np.argmin(np.hypot(P[c, 0] - nose * dx, P[c, 1] - dy))])
        c = np.nonzero((R0[:, 1] > -0.032) & (R0[:, 1] < -0.015) & (R0[:, 2] < 0.035) & (side * R0[:, 0] > 0))[0]
        out['zygion_' + s] = int(c[np.argmax(side * R0[c, 0])])
    return out

def marks_all(R0, eyes, er):
    m = {n: i for n, i in json.load(open(S.LANDMARKS))['marks'].items() if n != 'lips_seam'}
    m.update(extra_marks(R0, eyes, er))
    return m

def points(Q, marks, eyes, er):
    """the named points of a head Q; an eye is the front of its ball (the iris as drawn)"""
    out = {n: (Q[i] if isinstance(i, int) else Q[i].mean(0)) for n, i in marks.items()}
    for s in 'lr': out['eye_' + s] = np.asarray(eyes[s]) + np.array([0, 0, -S.BALL * er])
    return out

# ---------- a portrait's camera -------------------------------------------------------------------------------------------------------
def R3(yaw, pitch, roll):
    a, b, g = map(math.radians, (yaw, pitch, roll))
    Ry = np.array([[math.cos(a), 0, -math.sin(a)], [0, 1, 0], [math.sin(a), 0, math.cos(a)]])
    Rx = np.array([[1, 0, 0], [0, math.cos(b), -math.sin(b)], [0, math.sin(b), math.cos(b)]])
    Rz = np.array([[math.cos(g), -math.sin(g), 0], [math.sin(g), math.cos(g), 0], [0, 0, 1]])
    return Rz @ Rx @ Ry

def project(th, X):
    """image pixels of points X (n×3, metres, our frame: left at -x, up +y, the face toward -z). th = (turn°, nod°, tilt°, cx, cy, scale px/m,
    perspective 1/distance m⁻¹): the camera looks at the face from in front; a turn of 90 shows the profile looking to the image's left"""
    yaw, pitch, roll, cx, cy, s, rho = th
    C = (R3(yaw, pitch, roll) @ np.atleast_2d(X).T).T
    k = 1.0 / (1.0 + rho * C[:, 2])
    return np.stack([cx - s * C[:, 0] * k, cy - s * C[:, 1] * k], -1)

def jac_point(th, X, e=1e-5):
    """d(image)/d(point) at X, 2×3"""
    J = np.zeros((2, 3))
    for k in range(3):
        d = np.zeros(3); d[k] = e
        J[:, k] = (project(th, X + d)[0] - project(th, X - d)[0]) / (2 * e)
    return J

MID = None
SKIP = []
HOLD = 0.0
def skipped(n): return any(n.startswith(k) for k in SKIP)
WEIGH = {}
def weigh(n): return next((w for k, w in WEIGH.items() if n.startswith(k)), 1.0)
def front_rows(th, Q, rows):
    """for each traced row of the profile's front edge, the head's own front edge there: the midline's points projected, the frontmost
    (least x in the image) near that row; returns (indices, model x, target x)"""
    P = project(th, Q[MID]); out = []
    for y, x in rows:
        near = np.nonzero(np.abs(P[:, 1] - y) < 2.5)[0]
        if not len(near): continue
        j = near[np.argmin(P[near, 0])]
        out.append((MID[j], P[j, 0], x))
    return out

FACE = None
def side_rows(th, Q, view):
    """for each traced row of a cheek's edge (`sides`: left or right in the image), the head's own edge there: the outermost point of its
    front half projected near that row; returns (index, target x)"""
    out = []
    if 'sides' not in view: return out
    P = project(th, Q[FACE])
    for side, rows in view['sides'].items():
        for y, x in rows:
            near = np.nonzero(np.abs(P[:, 1] - y) < 2.0)[0]
            if not len(near): continue
            j = near[np.argmin(P[near, 0])] if side == 'left' else near[np.argmax(P[near, 0])]
            out.append((FACE[j], x))
    return out

def residuals(th, pts, view, Q, wb, fr):
    """the misses (pixels) of the points and of the profile's front edge (fr: its rows matched to head points), and their weights"""
    r, w = [], []
    for n, uv in view['points'].items():
        if n not in pts or skipped(n): continue
        p = project(th, pts[n])[0]
        r += list(p - np.array(uv)); w += [weigh(n)] * 2
    for j, tx in fr: r.append(project(th, Q[j])[0][0] - tx); w.append(0.5)
    return np.array(r), np.array(w)

def fit_camera(view, pts, Q, wb, th=None):
    names = [n for n in view['points'] if n in pts and not skipped(n)]
    if th is None:
        # a start: the turn as told, the scale and place from the points' spread
        th = np.array([view['turn0'], 0.0, 0.0, 0, 0, 1000.0, 0.5])
        P0 = project(np.array([view['turn0'], 0, 0, 0, 0, 1.0, 0.0]), np.array([pts[n] for n in names]))
        U = np.array([view['points'][n] for n in names], float)
        sc = np.sqrt(((U - U.mean(0)) ** 2).sum() / max(1e-9, ((P0 - P0.mean(0)) ** 2).sum()))
        th[5] = sc; th[3:5] = U.mean(0) - sc * P0.mean(0)
    lo = np.array([-180, -30, -25, -1e5, -1e5, 10, 0.2]); hi = np.array([180, 30, 25, 1e5, 1e5, 1e6, 0.8])   # drawn from 1.25 … 5 m
    lam = 1e-2
    for it in range(80):
        fr = [(j, tx) for j, _, tx in front_rows(th, Q, view.get('front', []))] + side_rows(th, Q, view)
        r, w = residuals(th, pts, view, Q, wb, fr); f0 = (w * r * r).sum()
        J = np.zeros((len(r), 7)); steps = [0.05, 0.05, 0.05, 0.1, 0.1, th[5] * 1e-4, 1e-3]
        for k in range(7):
            t2 = th.copy(); t2[k] += steps[k]; J[:, k] = (residuals(t2, pts, view, Q, wb, fr)[0] - r) / steps[k]
        A = J.T @ (w[:, None] * J); g = J.T @ (w * r)
        improved = False
        for _ in range(10):
            dth = -np.linalg.solve(A + lam * np.diag(np.diag(A) + 1e-9), g)
            t2 = np.clip(th + dth, lo, hi); r2, w2 = residuals(t2, pts, view, Q, wb, fr)
            if (w2 * r2 * r2).sum() < f0: th, lam, improved = t2, lam * 0.3, True; break
            lam *= 10
        if not improved or np.abs(dth).max() < 1e-7: break
    return th

def edge_miss(th, Q, view, iod):
    """the mean miss of the traced edges (the profile's front, the cheeks), in per cent of the distance between the eyes"""
    d = [abs(project(th, Q[j])[0][0] - tx) for j, _, tx in front_rows(th, Q, view.get('front', []))] + [abs(project(th, Q[j])[0][0] - tx) for j, tx in side_rows(th, Q, view)]
    return round(float(np.mean(d)) * 100.0 / (th[5] * iod), 1) if d else None

def miss(th, pts, view, iod):
    """the mean and the largest miss of the points, in per cent of the distance between the eyes as this camera draws it"""
    d = [float(np.hypot(*(project(th, pts[n])[0] - np.array(uv)))) for n, uv in view['points'].items() if n in pts and not skipped(n)]
    k = 100.0 / (th[5] * iod)
    return round(float(np.mean(d)) * k, 1), round(float(np.max(d)) * k, 1)

# ---------- the forms ----------------------------------------------------------------------------------------------------------------
def basis_deltas(pid, used, eyes_of, src):
    """each form's move of every kept point in our frame (metres), the eyes' middle carried along"""
    out = []
    for item in BASIS:
        names = item if isinstance(item, tuple) else (item,)
        D = np.zeros((len(used), 3)); E = {s: np.zeros(3) for s in 'lr'}; ok = True
        for name in names:
            try: t = G.target(src['targets'], name)
            except Exception as ex: print('  (no target %s: %s)' % (name, ex)); ok = False; break
            idx = np.array(list(t.keys())); dv = np.array(list(t.values()))
            full = np.zeros((max(int(idx.max()) + 1, int(used.max()) + 1, max(max(eyes_of['l']), max(eyes_of['r'])) + 1), 3)); full[idx] = dv
            D += full[used]
            for s in 'lr': E[s] += full[eyes_of[s]].mean(0)
        if not ok: continue
        mid = (E['l'] + E['r']) / 2
        ours = np.stack([-(D[:, 0] - mid[0]) * 0.1, (D[:, 1] - mid[1]) * 0.1, -(D[:, 2] - mid[2]) * 0.1], -1)
        eo = {s: np.array([-(E[s][0] - mid[0]) * 0.1, (E[s][1] - mid[1]) * 0.1, -(E[s][2] - mid[2]) * 0.1]) for s in 'lr'}
        out.append((item, ours, eo))
    return out

def weights_now(spec, pid, item):
    t = spec['people'][pid]['targets']; names = item if isinstance(item, tuple) else (item,)
    return float(np.mean([t.get(n, 0.0) for n in names]))

def main():
    global MID
    pid = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else 'kutuzov'
    sheet = sys.argv[sys.argv.index('--sheet') + 1] if '--sheet' in sys.argv else None
    global HOLD; HOLD = float(sys.argv[sys.argv.index('--hold-cheeks') + 1]) if '--hold-cheeks' in sys.argv else 0.0
    tag = '' if not HOLD else '-hold%d' % round(HOLD * 1000)
    P = json.load(open(os.path.join(ROOT, pid, 'portraits.json'))); wb = 0; SKIP[:] = P.get('skip', []); WEIGH.update(P.get('weigh', {}))
    spec = json.load(open(G.SPEC)); src = spec['source']
    R0, T = S.neutral(); Qp, _, eyes_p, er = S.person(pid)
    MID = np.nonzero((np.abs(R0[:, 0]) < 0.0008) & (R0[:, 2] < 0.02) & (R0[:, 1] > -0.13))[0]
    global FACE; FACE = np.nonzero((R0[:, 2] < 0.03) & (R0[:, 1] > -0.12))[0]
    marks = marks_all(R0, eyes_p, er)
    # the head as it is baked now (its sculpt), and as MakeHuman's forms alone make it (the start of the fit)
    got = S.load(pid, spec); Qnow = np.array(got[0]); eyes_now = {s: np.array(got[1][i]) for i, s in enumerate('lr')}
    heads = {'now': (Qnow, eyes_now), 'forms': (Qp, eyes_p)}
    iod = float(np.linalg.norm(eyes_p['l'] - eyes_p['r']))
    report = {'main': P['main'], 'iod_m': round(iod, 4), 'views': {}}
    cams = {}
    for key, (Q, E) in heads.items():
        pts = points(Q, marks, E, er); cams[key] = {}
        for v, view in P['views'].items():
            th = fit_camera(view, pts, Q, wb); cams[key][v] = th
            report['views'].setdefault(v, {})[key] = {'miss_pct': miss(th, pts, view, iod), 'edge_pct': edge_miss(th, Q, view, iod), 'camera': cam_text(th, view)}
    print_report(report, P, ['now', 'forms'])
    # the fit of the forms: rounds of (cameras on the head as it stands) and (the forms' weights by least squares on all portraits)
    used, _ = S.topo(); _, V, faces_, eyes_of = S.base()
    B = basis_deltas(pid, used, eyes_of, src); print('forms in the fit:', len(B))
    w0 = np.array([weights_now(spec, pid, it) for it, _, _ in B]); dw = np.zeros(len(B))
    lam = 0.02
    def head_of(dw):
        Q = Qp + sum(dw[k] * B[k][1] for k in range(len(B)) if dw[k])
        E = {s: eyes_p[s] + sum(dw[k] * B[k][2][s] for k in range(len(B)) if dw[k]) for s in 'lr'}
        return Q, E
    th = {v: cams['forms'][v].copy() for v in P['views']}
    for rnd in range(6):
        Q, E = head_of(dw); pts = points(Q, marks, E, er)
        for v, view in P['views'].items(): th[v] = fit_camera(view, pts, Q, wb, th[v])
        rows, rhs, ww = [], [], []
        for v, view in P['views'].items():
            vw = view['weight']
            for n, uv in view['points'].items():
                if n not in pts or skipped(n): continue
                J = jac_point(th[v], pts[n]); r = project(th[v], pts[n])[0] - np.array(uv)
                g = np.array([bmove(B[k], n, marks) for k in range(len(B))])   # forms × 3
                wn = vw * weigh(n) / (th[v][5] * iod) ** 2
                for c in range(2): rows.append(g @ J[c]); rhs.append(-r[c]); ww.append(wn)
            for j, tx in side_rows(th[v], Q, view):
                J = jac_point(th[v], Q[j]); g = np.array([B[k][1][j] for k in range(len(B))])
                rows.append(g @ J[0]); rhs.append(-(project(th[v], Q[j])[0][0] - tx)); ww.append(0.5 * vw / (th[v][5] * iod) ** 2)
            if 'front' in view:
                for j, mx, tx in front_rows(th[v], Q, view['front']):
                    J = jac_point(th[v], Q[j]); g = np.array([B[k][1][j] for k in range(len(B))])
                    rows.append(g @ J[0]); rhs.append(-(mx - tx)); ww.append(0.5 * vw / (th[v][5] * iod) ** 2)
        A = np.array(rows); b = np.array(rhs); W = np.array(ww)
        # least squares with each form's weight held in 0 … 1 (its weight now plus its change) and a pull toward the weights it had
        lo, hi = -(w0 + dw), 1 - (w0 + dw); free = np.ones(len(B), bool); x = np.zeros(len(B))
        for _ in range(40):
            Af = A[:, free]
            H = Af.T @ (W[:, None] * Af) + lam * np.eye(int(free.sum()))
            g = Af.T @ (W * (b - A[:, ~free] @ x[~free])) - lam * dw[free]
            x[free] = np.linalg.solve(H, g)
            viol = free & ((x < lo - 1e-9) | (x > hi + 1e-9))
            if not viol.any(): break
            x = np.clip(x, lo, hi); free = free & ~viol
        dw = dw + x
        Q, E = head_of(dw); pts = points(Q, marks, E, er)
        tot = []
        for v, view in P['views'].items():
            t2 = fit_camera(view, pts, Q, wb, th[v]); th[v] = t2; tot.append(miss(t2, pts, view, iod)[0])
        print('round', rnd + 1, 'miss % per portrait', dict(zip(P['views'], tot)))
    Q, E = head_of(dw); pts = points(Q, marks, E, er)
    for v, view in P['views'].items():
        report['views'][v]['forms_fit'] = {'miss_pct': miss(th[v], pts, view, iod), 'camera': cam_text(th[v], view)}
    # then the rest by a smooth move of every point (as tools/sculpt_head.py's fit, its bending, mirror and the neck's rim held), in the
    # portraits' own cameras, the cameras found again on the moved head
    Qf = Q.copy()
    for rnd in range(3):
        D = deform(Qf, T, R0, P, th, marks, E, er, iod)
        Qm = Qf + D; pts = points(Qm, marks, E, er)
        for v, view in P['views'].items(): th[v] = fit_camera(view, pts, Qm, wb, th[v])
        print('move round', rnd + 1, {v: miss(th[v], pts, view, iod)[0] for v, view in P['views'].items()}, 'largest move %.1f mm' % (np.abs(D).max() * 1000))
    Q = Qm; pts = points(Q, marks, E, er)
    for v, view in P['views'].items():
        report['views'][v]['fit'] = {'miss_pct': miss(th[v], pts, view, iod), 'edge_pct': edge_miss(th[v], Q, view, iod), 'camera': cam_text(th[v], view)}
    report['largest_move_mm'] = round(float(np.abs(Q - head_of(dw)[0]).max()) * 1000, 1)
    print_report(report, P, ['now', 'forms', 'forms_fit', 'fit'])
    targets = {}
    for k, (it, _, _) in enumerate(B):
        if abs(dw[k]) < 0.01: continue
        for n in (it if isinstance(it, tuple) else (it,)):
            targets[n] = round(float(np.clip(spec['people'][pid]['targets'].get(n, 0.0) + dw[k], 0, 1)), 3)
    doc = {'about': 'Сгенерировано tools/fit_portraits.py из data/research/heads/%s/portraits.json; руками не править.' % pid,
           'main': P['main'], 'targets': targets, 'report': report,
           'cameras': {v: [round(float(x), 4) for x in th[v]] for v in P['views']}}
    out = os.path.join(ROOT, pid, 'portrait-fit%s.generated.json' % tag)
    json.dump(doc, open(out, 'w'), ensure_ascii=False, indent=1); print('wrote', os.path.relpath(out))
    if sheet:
        import clay
        P['_report'] = report; P['_titles'] = {'cardelli': 'Кардели, профиль', 'vendramini': 'Вендрамини по Сент-Обену, 1813', 'hopwood': 'Гопвуд, 1813'}
        clay.sheet(sheet, P, ROOT, pid, T, {'now': (Qnow, cams['now'], heads['now'][1]), 'fit': (Q, th, E)}, marks, er, points, project, R3, skipped)
    np.save(os.path.join('/tmp', 'p20fit', pid + '-fit%s.npy' % tag), Q)

def deform(Q, T, R0, P, th, marks, E, er, iod, K=6):
    """the smooth move D that brings the points (and the profile's front edge) onto the portraits, linearised about Q in each camera"""
    nb = S.neighbours(T, len(Q)); mirror = S.mirror_pairs(R0); rim = S.boundary_loops(T)[0]
    lam = np.full(len(Q), 2.0); D = np.zeros_like(Q); pts0 = points(Q, marks, E, er)
    for it in range(K):
        Qd = Q + D; rows = []
        if it >= 2:
            f = S.visible_folds(Qd, T, R0, E, er)
            if len(f):
                bad = set(T[f].ravel().tolist())
                for _ in range(2): bad |= set(j for i in list(bad) for j in nb[i])
                lam[list(bad)] *= 6
        for v, view in P['views'].items():
            s = th[v][5]; vw = view['weight']
            for n, uv in view['points'].items():
                if n not in pts0 or skipped(n) or n.startswith('eye_'): continue
                mi = marks[n]; verts = np.array([mi] if isinstance(mi, int) else mi); al = np.full(len(verts), 1.0 / len(verts))
                J = jac_point(th[v], pts0[n]); img0 = project(th[v], pts0[n])[0]
                for k in range(2): rows.append((verts, al, J[k] / s, (uv[k] - img0[k]) / s, 4.0 * vw * weigh(n)))
            for j, tx in [(j, tx) for j, _, tx in front_rows(th[v], Qd, view.get('front', []))] + side_rows(th[v], Qd, view):
                J = jac_point(th[v], Q[j]); img0 = project(th[v], Q[j])[0]
                rows.append((np.array([j]), np.array([1.0]), J[0] / s, (tx - img0[0]) / s, 2.0 * vw))
        if HOLD:
            # (--hold-cheeks W: the cheekbones held W metres apart, for a living heavy man, against portraits that draw the eyes large)
            for n, sgn in (('zygion_l', -1), ('zygion_r', 1)):
                i = marks[n]; rows.append((np.array([i]), np.array([1.0]), np.array([1.0, 0, 0]), sgn * HOLD / 2 - Q[i][0], 200.0))
        D = S.solve(len(Q), rows, nb, mirror, lam=lam, beta=0.5, fixed=rim, x0=D, stiff=0.05, mu=0.005, iters=1500)
    return D

def bmove(b, n, marks):
    """a form's move of a named point"""
    item, D, eo = b
    if n.startswith('eye_'): return eo[n[-1]]
    i = marks[n]
    return D[i] if isinstance(i, int) else D[i].mean(0)

def cam_text(th, view):
    yaw, pitch, roll, cx, cy, s, rho = th
    W = 700.0
    fov = math.degrees(2 * math.atan(W * rho / (2 * s))) if rho > 1e-6 else 0.0
    return {'turn': round(float(yaw), 1), 'nod': round(float(pitch), 1), 'tilt': round(float(roll), 1),
            'distance_m': round(1 / rho, 2) if rho > 1e-6 else None, 'fov_deg_over_700px': round(fov, 1)}

def print_report(report, P, keys):
    for v in P['views']:
        print(v, ' · '.join('%s: %s%% (most %s%%), turn %s, nod %s, tilt %s, from %s m' % (k, *report['views'][v][k]['miss_pct'],
              report['views'][v][k]['camera']['turn'], report['views'][v][k]['camera']['nod'], report['views'][v][k]['camera']['tilt'],
              report['views'][v][k]['camera']['distance_m']) for k in keys if k in report['views'][v]))

if __name__ == '__main__':
    main()

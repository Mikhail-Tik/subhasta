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
    'head/head-angle-in', 'head/head-angle-out', 'head/head-fat-incr',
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
    ('cheek/l-cheek-volume-incr', 'cheek/r-cheek-volume-incr'),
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
LINING = np.zeros(0, int)
SKIP = []
HOLD = 0.0
# (variant C) the fullness the portraits all show, which the points do not hold: the fit may add to it, never take it away
FLOOR = ['head/head-fat-incr', ('cheek/l-cheek-volume-incr', 'cheek/r-cheek-volume-incr')]
# the cheekbones' breadth as a soft condition (m): a grown man's face at the cheekbones, a heavy one's soft flesh over it wider
WIDTH = (0.140, 0.158)
# (variant C) the skull's own size as soft conditions (m), from portraits.json's "skull" (a survey of living men's heads): else the fit,
# free in scale and led by the hair's outline, made the skull tall, long and narrow (the "long narrow man" seen in front)
SKULL = {}
_EDGES = None
def _edges(T, ear):
    global _EDGES
    if _EDGES is None:
        E = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0)
        _EDGES = E[[a not in ear and b not in ear for a, b in E]]
    return _EDGES

def _slice(Q, E, c, n):
    """where the mesh's edges cross the plane through c with the normal n"""
    d = (Q - c) @ n; a, b = E[:, 0], E[:, 1]; m = (d[a] * d[b]) < 0
    t = d[a[m]] / (d[a[m]] - d[b[m]])
    return Q[a[m]] + t[:, None] * (Q[b[m]] - Q[a[m]])

def _hull_len(X):
    """the perimeter of a 2-D convex hull: a tape measure goes round the hull, not into the hollows"""
    X = X[np.lexsort((X[:, 1], X[:, 0]))]
    def half(pts):
        h = []
        for p in pts:
            while len(h) >= 2 and ((h[-1][0] - h[-2][0]) * (p[1] - h[-2][1]) - (h[-1][1] - h[-2][1]) * (p[0] - h[-2][0])) <= 0: h.pop()
            h.append(p)
        return h
    H = np.array(half(X)[:-1] + half(X[::-1])[:-1])
    return float(np.linalg.norm(np.roll(H, -1, 0) - H, axis=1).sum())

def skull_marks(Q, marks):
    """the survey's points, found on the head as it stands: glabella; opisthocranion (the midline's hindmost); the euria (the skull's widest,
    above the ears, the ears themselves left out); the tragia (each ear's front, at its middle height)"""
    ear = set(marks['ear_l']) | set(marks['ear_r'])
    mid = np.nonzero((np.abs(Q[:, 0]) < 0.012) & (Q[:, 1] > -0.01) & (Q[:, 1] < 0.13))[0]
    band = np.array([i for i in np.nonzero((Q[:, 1] > -0.005) & (Q[:, 1] < 0.10) & (Q[:, 2] > 0.0) & (Q[:, 2] < 0.16))[0] if i not in ear])
    out = dict(gl=marks['glabella'], op=int(mid[np.argmax(Q[mid, 2])]), eu_l=int(band[np.argmin(Q[band, 0])]), eu_r=int(band[np.argmax(Q[band, 0])]))
    for s in 'lr':
        e = np.array(marks['ear_' + s]); c = e[np.abs(Q[e, 1] - Q[e, 1].mean()) < 0.006]; out['tr_' + s] = int(c[np.argmin(Q[c, 2])])
    return out, ear

def skull_size(Q, T, marks, ix=None):
    """the survey's four measures of the skull, in metres: head length (glabella to opisthocranion), head breadth (eurion to eurion), head
    circumference (round the plane through glabella and opisthocranion) and the bitragion–coronal arc (over the top, ear to ear)"""
    ix0, ear = skull_marks(Q, marks); ix = ix or ix0; E = _edges(T, ear)
    g, o = Q[ix['gl']], Q[ix['op']]; e = o - g; L = float(np.linalg.norm(e)); e = e / L
    x = np.array([1.0, 0, 0]); n = np.cross(e, x); n /= np.linalg.norm(n); P = _slice(Q, E, g, n) - g
    C = _hull_len(np.c_[P @ e, P @ x])
    tl, tr = Q[ix['tr_l']], Q[ix['tr_r']]; c = (tl + tr) / 2; e1 = tr - tl; h = float(np.linalg.norm(e1)) / 2; e1 = e1 / (2 * h)
    up = np.array([0.0, 1.0, 0.0]); up -= (up @ e1) * e1; up /= np.linalg.norm(up); P = _slice(Q, E, c, np.cross(e1, up)) - c; P = P[P @ up > 0]
    A = _hull_len(np.vstack([np.c_[P @ e1, P @ up], [[h, 0.0], [-h, 0.0]]])) - 2 * h
    return {'length': float(o[2] - g[2]), 'breadth': float(Q[ix['eu_r'], 0] - Q[ix['eu_l'], 0]), 'circumference': C, 'arc': A}, ix

MIDLINE = ('nasion', 'pronasale', 'subnasale', 'labrale_sup', 'stomion', 'labrale_inf', 'sublabiale', 'pogonion', 'gnathion')
def pw(uv): return uv[2] if len(uv) > 2 else 1.0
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
        r += list(p - np.array(uv[:2])); w += [weigh(n) * pw(uv)] * 2
    for j, tx in fr: r.append(project(th, Q[j])[0][0] - tx); w.append(0.5)
    return np.array(r), np.array(w)

def fit_camera(view, pts, Q, wb, th=None):
    names = [n for n in view['points'] if n in pts and not skipped(n)]
    if th is None:
        # a start: the turn as told, the scale and place from the points' spread
        th = np.array([view['turn0'], 0.0, 0.0, 0, 0, 1000.0, 0.5])
        P0 = project(np.array([view['turn0'], 0, 0, 0, 0, 1.0, 0.0]), np.array([pts[n] for n in names]))
        U = np.array([view['points'][n][:2] for n in names], float)
        sc = np.sqrt(((U - U.mean(0)) ** 2).sum() / max(1e-9, ((P0 - P0.mean(0)) ** 2).sum()))
        th[5] = sc; th[3:5] = U.mean(0) - sc * P0.mean(0)
    lo = np.array([-180, -30, -25, -1e5, -1e5, 10, 0.2]); hi = np.array([180, 30, 25, 1e5, 1e5, 1e6, 0.8])   # drawn from 1.25 … 5 m
    if 'turn_fix' in view: th[0] = lo[0] = hi[0] = view['turn_fix']   # (variant C: the turn held, to sweep it)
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

def midline_miss(th, pts, view, iod):
    """the mean miss of the face's middle line alone (bridge, nose, lips, chin): a turn told by them, not by the eyes' breadth"""
    d = [float(np.hypot(*(project(th, pts[n])[0] - np.array(view['points'][n][:2])))) for n in MIDLINE if n in view['points'] and n in pts]
    return round(float(np.mean(d)) * 100.0 / (th[5] * iod), 1) if d else None

def hair_rows(th, Q, view):
    """the skull under the hair: along rays from the head's middle to the traced edge of the hair, the clay's own edge; returns
    (index, ray direction in the image, the clay's reach and the hair's, in pixels)"""
    if 'hair' not in view: return []
    c = project(th, np.array([0.0, 0.03, 0.045]))[0]; P = project(th, Q) - c; out = []
    for hx, hy in view['hair']:
        h = np.array([hx, hy], float) - c; rh = float(np.linalg.norm(h)); u = h / rh
        along = P @ u; across = np.abs(P @ np.array([-u[1], u[0]]))
        near = np.nonzero((across < 2.5) & (along > 0))[0]
        if not len(near): continue
        j = near[np.argmax(along[near])]
        out.append((j, u, float(along[j]), rh))
    return out

def hair_target(rs, rh, s, band):
    """where the clay's edge should be: at least band[0] mm inside the hair's; None if it is. Only pushed in, never drawn out to the hair:
    drawn out to 1–2 cm under the engraving's high curls the skull stood 17 cm over the tragion (a grown man's stands about 13); how far
    under the hair it lies is reported, not forced"""
    hi = rh - band[0] / 1000 * s
    return hi if rs > hi else None

def edge_miss(th, Q, view, iod):
    """the mean miss of the traced edges (the profile's front, the cheeks), in per cent of the distance between the eyes"""
    d = [abs(project(th, Q[j])[0][0] - tx) for j, _, tx in front_rows(th, Q, view.get('front', []))] + [abs(project(th, Q[j])[0][0] - tx) for j, tx in side_rows(th, Q, view)]
    return round(float(np.mean(d)) * 100.0 / (th[5] * iod), 1) if d else None

def miss(th, pts, view, iod):
    """the mean and the largest miss of the points, in per cent of the distance between the eyes as this camera draws it"""
    d = [float(np.hypot(*(project(th, pts[n])[0] - np.array(uv[:2])))) for n, uv in view['points'].items() if n in pts and not skipped(n)]
    k = 100.0 / (th[5] * iod)
    return round(float(np.mean(d)) * k, 1), round(float(np.max(d)) * k, 1)

# ---------- the forms ----------------------------------------------------------------------------------------------------------------
def taubin_np(D, T, rounds):
    """tools/gen_heads.py's Taubin smoothing (λ 0.5, μ -0.53, the neck's rim held), in numpy; it is linear, so a form's move smoothed is the
    smoothed head's move: the raw targets on MakeHuman's coarse cage leave dents and lumps a few centimetres wide"""
    n = len(D); E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); E = np.sort(E, 1)
    u, cnt = np.unique(E, axis=0, return_counts=True); rim = np.unique(u[cnt == 1].ravel())
    I = np.concatenate([u[:, 0], u[:, 1]]); J = np.concatenate([u[:, 1], u[:, 0]]); deg = np.bincount(I, minlength=n).astype(float)
    hold = np.zeros(n, bool); hold[rim] = True; hold |= deg == 0
    X = D.copy()
    for _ in range(rounds):
        for lam in (0.5, -0.53):
            m = np.zeros_like(X); np.add.at(m, I, X[J]); m /= np.maximum(deg, 1)[:, None]
            X = np.where(hold[:, None], X, X + lam * (m - X))
    return X

def basis_deltas(pid, used, eyes_of, src, T=None, rounds=4):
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
        if T is not None: ours = taubin_np(ours, T, rounds)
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
    P = json.load(open(os.path.join(ROOT, pid, 'portraits.json'))); wb = 0; SKIP[:] = P.get('skip', []); WEIGH.update(P.get('weigh', {})); SKULL.update({k: (v[0] / 1000, v[1] / 1000) for k, v in P.get('skull', {}).get('range_mm', {}).items()})
    # --turn view=degrees[,view=degrees]: hold a portrait's turn (variant C sweeps it); --quick: fewer rounds; --summary out.json: the numbers
    # alone, nothing else written
    if '--turn' in sys.argv:
        for kv in sys.argv[sys.argv.index('--turn') + 1].split(','):
            k, val = kv.split('='); P['views'][k]['turn_fix'] = float(val)
    quick = '--quick' in sys.argv; summary = sys.argv[sys.argv.index('--summary') + 1] if '--summary' in sys.argv else None
    spec = json.load(open(G.SPEC)); src = spec['source']
    R0, T = S.neutral(); Qp, _, eyes_p, er = S.person(pid)
    # the mouth's inner lining (its normals face the mouth's hollow): left out of the profile's front, and moved with the lips as one, else
    # pulled to the engraving's chin line it came out through the skin under the lower lip
    global LINING; Nn = S.vnormals(R0, T); c0 = np.array([0.0, -0.077, 0.01])
    LINING = np.nonzero((np.abs(R0[:, 0]) < 0.035) & (R0[:, 1] > -0.105) & (R0[:, 1] < -0.055) & (R0[:, 2] > -0.012) & (R0[:, 2] < 0.08)
                        & (np.einsum('ij,ij->i', Nn, c0 - R0) > 0))[0]
    MID = np.setdiff1d(np.nonzero((np.abs(R0[:, 0]) < 0.0008) & (R0[:, 2] < 0.02) & (R0[:, 1] > -0.13))[0], LINING)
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
    B = basis_deltas(pid, used, eyes_of, src, T, spec['people'][pid].get('smooth', 4)); print('forms in the fit:', len(B))
    w0 = np.array([weights_now(spec, pid, it) for it, _, _ in B]); dw = np.zeros(len(B))
    lam = 0.02
    def head_of(dw):
        Q = Qp + sum(dw[k] * B[k][1] for k in range(len(B)) if dw[k])
        E = {s: eyes_p[s] + sum(dw[k] * B[k][2][s] for k in range(len(B)) if dw[k]) for s in 'lr'}
        return Q, E
    th = {v: cams['forms'][v].copy() for v in P['views']}
    for rnd in range(4 if quick else 6):
        Q, E = head_of(dw); pts = points(Q, marks, E, er)
        for v, view in P['views'].items(): th[v] = fit_camera(view, pts, Q, wb, th[v])
        rows, rhs, ww = [], [], []
        for v, view in P['views'].items():
            vw = view['weight']
            for n, uv in view['points'].items():
                if n not in pts or skipped(n): continue
                J = jac_point(th[v], pts[n]); r = project(th[v], pts[n])[0] - np.array(uv[:2])
                g = np.array([bmove(B[k], n, marks) for k in range(len(B))])   # forms × 3
                wn = vw * weigh(n) * pw(uv) / (th[v][5] * iod) ** 2
                for c in range(2): rows.append(g @ J[c]); rhs.append(-r[c]); ww.append(wn)
            for j, tx in side_rows(th[v], Q, view):
                J = jac_point(th[v], Q[j]); g = np.array([B[k][1][j] for k in range(len(B))])
                rows.append(g @ J[0]); rhs.append(-(project(th[v], Q[j])[0][0] - tx)); ww.append(0.5 * vw / (th[v][5] * iod) ** 2)
            if 'front' in view:
                for j, mx, tx in front_rows(th[v], Q, view['front']):
                    J = jac_point(th[v], Q[j]); g = np.array([B[k][1][j] for k in range(len(B))])
                    rows.append(g @ J[0]); rhs.append(-(mx - tx)); ww.append(0.5 * vw / (th[v][5] * iod) ** 2)
            for j, u, rs, rh in hair_rows(th[v], Q, view):
                t = hair_target(rs, rh, th[v][5], view.get('hair_mm', (10, 20)))
                if t is None: continue
                J = jac_point(th[v], Q[j]); g = np.array([B[k][1][j] for k in range(len(B))])
                rows.append(g @ (u @ J)); rhs.append(t - rs); ww.append(2.0 * vw / (th[v][5] * iod) ** 2)
        # the mouth shut: the lips' seam keeps its gap (the forms that lower the lower lip opened it)
        # (whole and toward the cut's own closed lips: held only up and down, the mouth's forms parted the lips by 3–4 mm and the mouth's
        # inside showed at the corners)
        for a, b2 in json.load(open(S.LANDMARKS))['marks'].get('lips_seam', []):
            for e in np.eye(3):
                rows.append(np.array([(B[k][1][a] - B[k][1][b2]) @ e for k in range(len(B))])); rhs.append(((R0[a] - R0[b2]) - (Q[a] - Q[b2])) @ e); ww.append(40.0 / iod ** 2)
        # the cheekbones' breadth held softly inside WIDTH
        wz = pts['zygion_r'][0] - pts['zygion_l'][0]; tz = min(max(wz, WIDTH[0]), WIDTH[1])
        if tz != wz:
            rows.append(np.array([bmove(B[k], 'zygion_r', marks)[0] - bmove(B[k], 'zygion_l', marks)[0] for k in range(len(B))])); rhs.append(tz - wz); ww.append(12.0 / iod ** 2)
        # the skull's size held softly inside the survey's ranges (each measure's change by each form found numerically)
        if SKULL:
            sz, ix = skull_size(Q, T, marks)
            for name, (lo_, hi_) in SKULL.items():
                v0 = sz[name]; tv = min(max(v0, lo_), hi_)
                if tv == v0: continue
                grad = np.array([(skull_size(Q + 0.25 * B[k][1], T, marks, ix)[0][name] - v0) / 0.25 for k in range(len(B))])
                rows.append(grad); rhs.append(tv - v0); ww.append(3.0 / iod ** 2)
        A = np.array(rows); b = np.array(rhs); W = np.array(ww)
        # least squares with each form's weight held in 0 … 1 (its weight now plus its change) and a pull toward the weights it had
        lo, hi = -(w0 + dw), 1 - (w0 + dw); free = np.ones(len(B), bool); x = np.zeros(len(B))
        for k, (it, _, _) in enumerate(B):
            if it in FLOOR: lo[k] = -dw[k]   # fullness may grow, not shrink below its weight now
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
    Qf = Q.copy(); np.save('/tmp/p20fit/forms.npy', Qf)
    report['forms_changed'] = {(B[k][0] if isinstance(B[k][0], str) else ' + '.join(B[k][0])): round(float(dw[k]), 3) for k in np.argsort(-np.abs(dw))[:20] if abs(dw[k]) > 0.02}
    for rnd in range(2 if quick else 3):
        D = deform(Qf, T, R0, P, th, marks, E, er, iod)
        Qm = Qf + D; pts = points(Qm, marks, E, er)
        for v, view in P['views'].items(): th[v] = fit_camera(view, pts, Qm, wb, th[v])
        print('move round', rnd + 1, {v: miss(th[v], pts, view, iod)[0] for v, view in P['views'].items()}, 'largest move %.1f mm' % (np.abs(D).max() * 1000))
    Q = Qm; pts = points(Q, marks, E, er)
    np.save('/tmp/p20fit/kutuzov-eyes.npy', np.array([E['l'], E['r']]))
    for v, view in P['views'].items():
        report['views'][v]['fit'] = {'miss_pct': miss(th[v], pts, view, iod), 'edge_pct': edge_miss(th[v], Q, view, iod), 'midline_pct': midline_miss(th[v], pts, view, iod),
                                     'camera': cam_text(th[v], view)}
        hr = hair_rows(th[v], Q, view)
        if hr: report['views'][v]['fit']['under_hair_mm'] = [round(min((rh - rs) / th[v][5] * 1000 for _, _, rs, rh in hr), 1), round(float(np.mean([(rh - rs) / th[v][5] * 1000 for _, _, rs, rh in hr])), 1)]
    Mv = np.linalg.norm(Q - head_of(dw)[0], axis=1); report['largest_move_mm'] = round(float(Mv.max()) * 1000, 1)
    report['largest_move_at'] = [round(float(c), 3) for c in head_of(dw)[0][int(Mv.argmax())]]
    report['moves_over_15mm'] = int((Mv > 0.015).sum())
    report['cheekbones_mm'] = round(float(pts['zygion_r'][0] - pts['zygion_l'][0]) * 1000, 1)
    report['skull_mm'] = {k: {kk: round(vv * 1000, 1) for kk, vv in skull_size(X, T, marks)[0].items()} for k, X in (('now', Qnow), ('forms', Qf), ('fit', Q))}
    ixs, _ = skull_marks(Q, marks); report['skull_mm']['fit']['vertex_over_tragion'] = round(float(Q[:, 1].max() - (Q[ixs['tr_l'], 1] + Q[ixs['tr_r'], 1]) / 2) * 1000, 1)
    report['nasion_chin_mm'] = round(float(pts['nasion'][1] - pts['gnathion'][1]) * 1000, 1)
    # the fullness apart from the bone: the sculpt's own second forms (stage post: the jowls by the mouth's corners, the cheeks' pads over the
    # folds from the nose, the fold itself, the lines between the brows), laid on the fitted bone as the bake lays them; the double chin is
    # MakeHuman's own form, in both
    Sj = json.load(open(S.sculpt_path(pid))); post = [o for o in Sj.get('ops', []) if o.get('stage') == 'post']
    Qfull = S.apply_ops(Q, T, post, json.load(open(S.LANDMARKS))['marks'], E)
    def lower_widths(X):
        out = {}
        for name, y0 in (('mouth', -0.06), ('jaw', -0.085)):
            b = np.nonzero((np.abs(X[:, 1] - y0) < 0.003) & (X[:, 2] < 0.06))[0]
            out[name] = round(float(X[b, 0].max() - X[b, 0].min()) * 1000, 1)
        return out
    report['face_width_mm'] = {'now': lower_widths(Qnow), 'fit': lower_widths(Q), 'fit_and_fullness': lower_widths(Qfull)}
    report['fullness_ops'] = len(post)
    np.save('/tmp/p20fit/kutuzov-full.npy', Qfull)
    if summary:
        json.dump(report, open(summary, 'w'), ensure_ascii=False, indent=1); np.save(summary.replace('.json', '.npy'), Q); print('summary', summary); return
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
        clay.large(sheet.replace('.jpg', '-large.jpg'), [(Qnow, 'сейчас\n(в main)'), (Q, 'форма\nпо трём\nпортретам\n(жир MakeHuman\nна пределе,\nвторой\nподбородок)'), (Qfull, 'то же\n+ складки\nлепки: брыли,\nподушки щёк,\nносогубная\nскладка')], T, project, R3)
        clay.profile_only(sheet.replace('.jpg', '-profile.jpg'), P, ROOT, pid, T, Qfull, th[P['main']], project, R3,
                          'Кардели, профиль — главный портрет · кость + полнота, как пойдёт в запекание · точки %s %%, край %s %%' % (report['views'][P['main']]['fit']['miss_pct'][0], report['views'][P['main']]['fit']['edge_pct']))
    np.save(os.path.join('/tmp', 'p20fit', pid + '-fit%s.npy' % tag), Q)

def deform(Q, T, R0, P, th, marks, E, er, iod, K=6):
    """the smooth move D that brings the points (and the profile's front edge) onto the portraits, linearised about Q in each camera"""
    nb = S.neighbours(T, len(Q)); mirror = S.mirror_pairs(R0); rim = S.boundary_loops(T)[0]
    lam = np.full(len(Q), 2.0); D = np.zeros_like(Q); pts0 = points(Q, marks, E, er)
    for it in range(K):
        Qd = Q + D; rows = []
        if it >= 1:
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
                # (the nose's wings a quarter as strong: pulled out to the engravings' wide nostrils, the crease behind them turned inside out)
                wa = 0.25 if n.startswith('alare') else 1.0
                for k in range(2): rows.append((verts, al, J[k] / s, (uv[k] - img0[k]) / s, 4.0 * vw * weigh(n) * pw(uv) * wa))
            # the skull under the hair: where the clay's edge leaves the 1–2 cm band inside the traced hair, that edge moves back into it
            # (a patch moved together overshot: rays met on the same vertices and the crown swung by 4–6 cm between rounds)
            for j, u, rs, rh in hair_rows(th[v], Qd, view):
                t = hair_target(rs, rh, s, view.get('hair_mm', (10, 20)))
                if t is None: continue
                g = u @ jac_point(th[v], Q[j])
                rows.append((np.array([j]), np.array([1.0]), g / s, (g @ D[j]) / s + (t - rs) / s, 3.0 * vw))
            for j, tx in [(j, tx) for j, _, tx in front_rows(th[v], Qd, view.get('front', []))] + side_rows(th[v], Qd, view):
                J = jac_point(th[v], Q[j]); img0 = project(th[v], Q[j])[0]
                rows.append((np.array([j]), np.array([1.0]), J[0] / s, (tx - img0[0]) / s, 2.0 * vw))
        if HOLD:
            # (--hold-cheeks W: the cheekbones held W metres apart, for a living heavy man, against portraits that draw the eyes large)
            for n, sgn in (('zygion_l', -1), ('zygion_r', 1)):
                i = marks[n]; rows.append((np.array([i]), np.array([1.0]), np.array([1.0, 0, 0]), sgn * HOLD / 2 - Q[i][0], 200.0))
        # the mouth stays shut, as in tools/sculpt_head.py's fit (its lips' seam held together)
        # (whole, in all three directions: held only up and down, the lower lip slid forward and the mouth stood open in profile)
        for a, b in json.load(open(S.LANDMARKS))['marks'].get('lips_seam', []):
            for e in np.eye(3): rows.append((np.array([a, b]), np.array([1.0, -1.0]), e, ((R0[a] - R0[b]) - (Q[a] - Q[b])) @ e, 40.0))
        # the mouth's lining moves with the lips' seam as one
        seam = np.unique(np.array(json.load(open(S.LANDMARKS))['marks'].get('lips_seam', [])).ravel())
        if len(seam) and len(LINING):
            al = np.concatenate([[1.0], np.full(len(seam), -1.0 / len(seam))])
            for i in LINING:
                for e in np.eye(3): rows.append((np.concatenate([[i], seam]), al, e, 0.0, 20.0))
        # the cheekbones' breadth held softly inside WIDTH: the cheek about each cheekbone moves out (or in) together, falling off over 3 cm
        pd = points(Qd, marks, E, er); wz = pd['zygion_r'][0] - pd['zygion_l'][0]; tz = min(max(wz, WIDTH[0]), WIDTH[1])
        if tz != wz:
            for n, sgn in (('zygion_l', -1), ('zygion_r', 1)):
                d = np.linalg.norm(R0 - R0[marks[n]], axis=1)
                for i in np.nonzero(d < 0.03)[0]:
                    rows.append((np.array([i]), np.array([1.0]), np.array([1.0, 0, 0]), D[i, 0] + sgn * (tz - wz) / 2 * (1 - d[i] / 0.03), 8.0))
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

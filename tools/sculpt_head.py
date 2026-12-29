"""tools/sculpt_head.py — a key person's own head, sculpted after their portraits (board P-20).

    python3 tools/sculpt_head.py kutuzov          # writes data/research/heads/kutuzov/sculpt.generated.json
    python3 tools/sculpt_head.py kutuzov --check  # says whether that file is up to date

The head keeps the one topology of all baked heads (tools/gen_heads.py: its points and triangles), so it plugs into heads.ts as any
other; only its points move. The steps, all in data/research/heads/<id>/sculpt.json:

  1. the mass: MakeHuman's targets for the person's build (the spec's own, with sculpt.json's `base.targets` over them);
  2. the eyes: the ball and its socket scaled together (`eye_scale`), the lids slid open over the ball by angle (`eyes`);
  3. the first forms (`ops`, stage `first` and `pre`): brushes in millimetres about landmarks (data/research/heads/landmarks.json);
  4. the fit: a smooth displacement of every point so that the landmarks and the outlines traced on each portrait (`views`) fall where
     the portrait has them; bending, membrane stiffness, mirror symmetry and the neck's rim held; where a fold appears the skin
     stiffens there and the fit goes on;
  5. the second forms (`ops`, stage `post`) and the lids' own forms (`lids`) after the fit, so that it does not smooth them away.

A portrait's lengths up and down disagree between engravings far more than its breadths and its eyes, so a view may be aligned
`across` (scale from the breadths, tilt from the eyes' line, place from the eyes' middle) and its heights weighed less (`wy`).
Numpy only; about a minute. gen_heads.py takes the result and refuses one that is older than its inputs.
"""
import base64, hashlib, json, math, os, struct, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gen_heads as G

ROOT = os.path.join(HERE, '..', 'data', 'research', 'heads')
LANDMARKS = os.path.join(ROOT, 'landmarks.json')
VERSION = 7          # raise when the method changes what it makes from the same inputs
BALL = 0.86          # the ball's radius as a share of the eye helper's mean radius (heads.ts draws it at eyeR · 0.74)

def sculpt_path(pid): return os.path.join(ROOT, pid, 'sculpt.json')
def out_path(pid): return os.path.join(ROOT, pid, 'sculpt.generated.json')

def input_hash(pid, spec=None):
    """what the sculpt is made from: its own file, the person's spec and the cut, the landmarks, the method's version"""
    spec = spec or json.load(open(G.SPEC))
    h = hashlib.sha256()
    for part in (open(sculpt_path(pid), 'rb').read(), json.dumps(spec['people'][pid], sort_keys=True).encode(),
                 json.dumps(spec.get('cut'), sort_keys=True).encode(), json.dumps(spec['source'], sort_keys=True).encode(),
                 open(LANDMARKS, 'rb').read(), str(VERSION).encode()):
        h.update(hashlib.sha256(part).digest())
    return h.hexdigest()[:16]

# ---------- the shared head ----------------------------------------------------------------------------------------------------------
_cache = {}
def base():
    if 'b' not in _cache:
        spec = json.load(open(G.SPEC)); src = spec['source']
        V, faces_ = G.load_base(src['base'])
        eyes_of = {s: sorted(set(i for f in faces_['helper-%s-eye' % s] for i in f)) for s in 'lr'}
        _cache['b'] = (spec, V, faces_, eyes_of)
    return _cache['b']

def mix(V, weights, src):
    P = np.array(V, dtype=float)
    for name, w in weights.items():
        if not w: continue
        for i, d in G.target(src['targets'], name).items(): P[i] += w * np.array(d)
    return P

def topo():
    """the cut's points and triangles, exactly as gen_heads.py keeps them"""
    if 't' in _cache: return _cache['t']
    spec, V, faces_, eyes_of = base(); src = spec['source']; body = faces_['body']
    C = mix(V, {**G.macro(spec['cut']['age'], spec['cut']['weight']), **spec['cut']['targets']}, src)
    ce = {s: C[eyes_of[s]].mean(0) for s in 'lr'}
    cut = (ce['l'][1] + ce['r'][1]) / 2 - 1.22
    keep = [f for f in body if all(C[i][1] > cut for i in f)]
    used = sorted(set(i for f in keep for i in f)); m = {i: k for k, i in enumerate(used)}
    tris = []
    for f in keep: a, b, c, d = [m[i] for i in f]; tris += [a, b, c, a, c, d]
    _cache['t'] = (np.array(used), np.array(tris).reshape(-1, 3))
    return _cache['t']

def ours(a, mid):
    """MakeHuman faces +z with its left at +x; we face -z with the left at -x, in metres from the eyes' middle"""
    return np.stack([-(a[..., 0] - mid[0]) * 0.1, (a[..., 1] - mid[1]) * 0.1, -(a[..., 2] - mid[2]) * 0.1], -1)

def person(pid, targets_over=None):
    """the person's head as gen_heads.py bakes it, before any sculpt: points, triangles, eye centres, the eye helper's radius"""
    spec, V, faces_, eyes_of = base(); src = spec['source']
    p = spec['people'][pid]; t = dict(p['targets']); t.update(targets_over or {})
    P = mix(V, {**G.macro(p['age'], p['weight']), **t}, src)
    eye = {s: P[eyes_of[s]].mean(0) for s in 'lr'}
    er = float(np.mean([np.linalg.norm(P[i] - eye['l']) for i in eyes_of['l']]))
    mid = (eye['l'] + eye['r']) / 2
    used, tris = topo()
    Q = np.array(G.taubin(ours(P[used], mid).tolist(), tris.reshape(-1).tolist(), p.get('smooth', 4)))
    return Q, tris, {s: ours(eye[s], mid) for s in 'lr'}, er * 0.1

def neutral():
    """the cut's own head (the shared topology's shape) in our frame: the reference for folds and for the mirror pairs"""
    spec, V, faces_, eyes_of = base(); src = spec['source']
    P = mix(V, {**G.macro(spec['cut']['age'], spec['cut']['weight']), **spec['cut']['targets']}, src)
    eye = {s: P[eyes_of[s]].mean(0) for s in 'lr'}; mid = (eye['l'] + eye['r']) / 2
    used, T = topo()
    return np.array(G.taubin(ours(P[used], mid).tolist(), T.reshape(-1).tolist(), 4)), T

def boundary_loops(tris):
    from collections import Counter, defaultdict
    E = Counter()
    for a, b, c in tris:
        for x, y in ((a, b), (b, c), (c, a)): E[(min(x, y), max(x, y))] += 1
    nb = defaultdict(list)
    for (x, y), k in E.items():
        if k == 1: nb[x].append(y); nb[y].append(x)
    seen, loops = set(), []
    for s in list(nb):
        if s in seen: continue
        loop = [s]; seen.add(s); prev, cur = None, s
        while True:
            nxt = [v for v in nb[cur] if v != prev and v not in seen]
            if not nxt: break
            prev, cur = cur, nxt[0]; loop.append(cur); seen.add(cur)
        loops.append(loop)
    return loops

def neighbours(tris, n):
    nb = [set() for _ in range(n)]
    for a, b, c in tris: nb[a] |= {b, c}; nb[b] |= {a, c}; nb[c] |= {a, b}
    return [sorted(s) for s in nb]

def face_normals(Q, T):
    n = np.cross(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]])
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-15)

def vnormals(Q, T):
    n = np.cross(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]])
    N = np.zeros_like(Q)
    for k in range(3): np.add.at(N, T[:, k], n)
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-15)

def visible_folds(Q, T, ref, eyes, er, cos=0.0):
    """triangles turned over against the unsculpted head that one can see: not the sockets' linings behind the lids"""
    f = np.nonzero((face_normals(Q, T) * face_normals(ref, T)).sum(1) < cos)[0]
    cen = Q[T[f]].mean(1); keep = np.ones(len(f), bool)
    for c in eyes.values(): keep &= np.linalg.norm(cen - c, axis=1) > 1.02 * er
    return f[keep]

def mirror_pairs(R):
    """each point's mirror across x = 0 on the cut's head, where both are each other's"""
    from collections import defaultdict
    key = defaultdict(list)
    for i, p in enumerate(R): key[(round(p[1] * 2000), round(p[2] * 2000))].append(i)
    mirror = np.full(len(R), -1)
    for i, p in enumerate(R):
        best, bd = -1, 1e9
        for dy in (-1, 0, 1):
            for dz in (-1, 0, 1):
                for j in key.get((round(p[1] * 2000) + dy, round(p[2] * 2000) + dz), []):
                    d = (R[j, 0] + p[0]) ** 2 + (R[j, 1] - p[1]) ** 2 + (R[j, 2] - p[2]) ** 2
                    if d < bd: best, bd = j, d
        if bd < 0.0012 ** 2: mirror[i] = best
    return np.array([m if m >= 0 and mirror[m] == i else -1 for i, m in enumerate(mirror)])

# ---------- brushes --------------------------------------------------------------------------------------------------------------------
def sm(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)
def bell(x, m, s): return np.exp(-((x - m) / s) ** 2)

def eye(Q, c, er, open_y=1.0, open_x=1.0, forward=0.0, heavy=0.0, bags=0.0, r0=1.15, r1=2.3, lift=0.0, open_up=None, open_down=None):
    """the lids slid open over the ball by angle about its middle (the radius kept; el + a·sin 2el / 2 is monotone, so the socket's
    deep points never fold over), the upper lid's fold heavier, the bags fuller; smooth falloff"""
    Q = Q.copy(); rel = Q - c; r = np.linalg.norm(rel, axis=1)
    front = rel[:, 2] < 0.35 * er
    w = (1 - sm(r0 * er, r1 * er, r)) * front
    el = np.arcsin(np.clip(rel[:, 1] / np.maximum(r, 1e-9), -1, 1)); az = np.arctan2(rel[:, 0], -rel[:, 2])
    ou = open_y if open_up is None else open_up; od = open_y if open_down is None else open_down
    oy = np.where(el > 0, ou, od)
    el2 = el + (oy - 1) * w * np.sin(2 * el) / 2 + lift * w * np.cos(el) ** 2; az2 = az + (open_x - 1) * w * np.sin(2 * az) / 2
    horiz = r * np.cos(el2)
    Q = c + np.stack([horiz * np.sin(az2), r * np.sin(el2), -horiz * np.cos(az2)], 1)
    Q[:, 2] -= forward * w
    up = rel[:, 1] / er
    fold = np.exp(-((up - 0.78) / 0.28) ** 2) * (1 - sm(1.05 * er, 2.0 * er, r)) * sm(0.9 * er, 1.1 * er, r) * front
    Q[:, 2] -= heavy * fold; Q[:, 1] -= 0.45 * heavy * fold
    bag = np.exp(-((up + 0.85) / 0.3) ** 2) * np.exp(-((rel[:, 0] / er) / 1.1) ** 2) * (1 - sm(1.1 * er, 2.1 * er, r)) * sm(0.9 * er, 1.1 * er, r) * front
    Q[:, 2] -= bags * bag
    return Q

def ball_forward(Q, c, er, k=BALL, gap=0.0003, lining=0.98, most=0.008):
    """how far the ball (radius k·er) may come forward before it meets the lids; the socket's lining behind the lids is left out"""
    rel = Q - c; r = np.linalg.norm(rel, axis=1)
    skin = (r > lining * er) & (r < 2.2 * er) & (rel[:, 2] < 0.2 * er)
    lo, hi = 0.0, most
    for _ in range(30):
        f = (lo + hi) / 2; d = np.linalg.norm(Q[skin] - (c + np.array([0, 0, -f])), axis=1)
        if d.min() > k * er + gap: lo = f
        else: hi = f
    return lo

def region(Q, c, radii, scale=(1, 1, 1), move=(0, 0, 0), inner=0.45):
    """an ellipsoid of influence about c (full inside inner, none outside 1): scaled about c and moved, smoothly"""
    rel = Q - c; q = np.sqrt(((rel / np.array(radii)) ** 2).sum(1)); w = 1 - sm(inner, 1.0, q)
    return Q + w[:, None] * (rel * (np.array(scale) - 1) + np.array(move))

def push(Q, T, c, radii, amount, inner=0.3):
    """a soft swelling (amount > 0) or hollow (< 0) along the skin's own normal"""
    rel = Q - c; q = np.sqrt(((rel / np.array(radii)) ** 2).sum(1)); w = 1 - sm(inner, 1.0, q)
    return Q + (amount * w)[:, None] * vnormals(Q, T)

def lids(Q, T, c, er, kball, roll=0.0012, crease=0.0007, low_roll=0.0005, bag=0.0016, trough=0.0007, corner=0.0009, side=1):
    """the lids' own forms about the ball: a thick upper lid's roll, the crease above it, a thin lower lid, the bag under it and the
    trough under the bag, the tear corner a little pit; the lids' margins found per azimuth where the skin meets the ball; side: +1 if
    the nose lies at +x"""
    rel = Q - c; r = np.linalg.norm(rel, axis=1)
    el = np.degrees(np.arcsin(np.clip(rel[:, 1] / np.maximum(r, 1e-9), -1, 1))); az = np.degrees(np.arctan2(rel[:, 0], -rel[:, 2]))
    skin = (r > kball * er + 0.0002) & (r < 2.4 * er) & (rel[:, 2] < 0.3 * er)
    touch = skin & (r < kball * er + 0.0022)
    bins = np.arange(-70, 71, 5.0); eu = np.full(len(bins), np.nan); elo = np.full(len(bins), np.nan)
    for k, a in enumerate(bins):
        s = touch & (np.abs(az - a) < 4)
        up = s & (el > -2); dn = s & (el < 2)
        if up.any(): eu[k] = el[up].min()
        if dn.any(): elo[k] = el[dn].max()
    ok = ~np.isnan(eu) & ~np.isnan(elo) & (eu > elo)
    a0, a1 = bins[ok].min(), bins[ok].max()
    EU = np.interp(az, bins[ok], eu[ok]); EL = np.interp(az, bins[ok], elo[ok])
    du = el - EU; dl = EL - el
    across = sm(a1 + 14, a1 + 2, az) * sm(a0 - 14, a0 - 2, az)
    n = rel / np.maximum(r, 1e-9)[:, None]
    d = roll * bell(du, 7, 5) * across - crease * bell(du, 19, 3.5) * across
    d += low_roll * bell(dl, 5, 4) * across
    lat = 0.6 + 0.4 * sm(-20, 30, -side * az)
    d += bag * bell(dl, 21, 9) * lat * across - trough * bell(dl, 40, 7) * sm(-10, 20, side * az) * across
    inner = a1 if side > 0 else a0
    d -= corner * bell(az, inner - side * 2, 5) * bell(el, (np.interp(inner, bins[ok], eu[ok]) + np.interp(inner, bins[ok], elo[ok])) / 2, 6)
    d *= skin
    return Q + d[:, None] * n

def margins(Q, c, er, k=BALL):
    """the lids' margins about a ball: for each azimuth (5° bins) the lowest elevation of the upper lid's skin that meets the ball and the
    highest of the lower lid's; None where none meets it"""
    rel = Q - c; r = np.linalg.norm(rel, axis=1)
    el = np.degrees(np.arcsin(np.clip(rel[:, 1] / np.maximum(r, 1e-9), -1, 1))); az = np.degrees(np.arctan2(rel[:, 0], -rel[:, 2]))
    skin = (r > k * er + 0.0002) & (r < 2.4 * er) & (rel[:, 2] < 0.3 * er)
    touch = skin & (r < k * er + 0.0022)
    bins = np.arange(-70, 71, 5.0); eu = np.full(len(bins), np.nan); elo = np.full(len(bins), np.nan)
    for j, a in enumerate(bins):
        sl = touch & (np.abs(az - a) < 4); up = sl & (el > -2); dn = sl & (el < 2)
        if up.any(): eu[j] = el[up].min()
        if dn.any(): elo[j] = el[dn].max()
    ok = ~np.isnan(eu) & ~np.isnan(elo) & (eu > elo)
    return (bins[ok], eu[ok], elo[ok]) if ok.any() else None

def clear_ball(Q, c, er, M, k=BALL, gap=0.0013, nb=None):
    """the skin outside the eye's opening kept a little off the ball: where the crease over the upper lid or the brow's underside went in
    deeper than the ball's own radius, the ball's white came out through the skin there as a flat lens (P-20, seen on the stand); the
    socket's lining inside the opening, behind the ball, is left where it is; the gap keeps it over a narrowed eye's hanging lid too, which
    heads.ts lays 3.5 % outside the ball. M: the lids' margins (margins()), found before the lids' own forms thickened them"""
    if M is None: print("clear_ball: the lids' margins not found about", np.round(c * 1000, 1)); return Q
    rel = Q - c; r = np.linalg.norm(rel, axis=1)
    el = np.degrees(np.arcsin(np.clip(rel[:, 1] / np.maximum(r, 1e-9), -1, 1))); az = np.degrees(np.arctan2(rel[:, 0], -rel[:, 2]))
    skin = (r > 0.5 * k * er) & (r < 2.4 * er) & (rel[:, 2] < 0.6 * er)
    b, eu, elo = M; a0, a1 = b.min(), b.max()
    EU = np.interp(az, b, eu); EL = np.interp(az, b, elo)
    # (past the corners only away from the eye's line: pushed out there, the corners folded)
    corner = (az > a1 + 3) | (az < a0 - 3)
    out = skin & ((el > EU + 1.5) | (el < EL - 1.5) | (corner & (np.abs(el) > 15)))
    # how far each point must come out, spread softly over its neighbours (a hard stop on the sphere left a lens of its own with a crease
    # round it), and never into the opening
    R = k * er + gap; need = np.where(out & (r < R), R - r, 0.0)
    if nb is not None:
        for _ in range(8):
            spread = np.array([need[x].mean() if len(x) else 0.0 for x in nb])
            need = np.where(out, np.maximum(need, 0.8 * spread), 0.0)
    Q = Q.copy(); Q += (need / np.maximum(r, 1e-9))[:, None] * rel
    return Q

def at_of(name, Q, marks, eyes):
    if name in ('eye_l', 'eye_r'): return eyes[name[-1]]
    i = marks[name]; return Q[i] if isinstance(i, int) else Q[i].mean(0)

def apply_ops(Q, T, ops, marks, eyes):
    """brushes in millimetres about landmarks or the eyes' balls: region (scale, move) and push (along the skin's normal); `mirror`
    does both sides (the landmark's other side, x flipped)"""
    for o in ops:
        for sg in ([1, -1] if o.get('mirror') else [1]):
            name = o['at']
            if sg < 0 and name[-2:] in ('_l', '_r'): name = name[:-1] + ('r' if name.endswith('l') else 'l')
            flip = np.array([sg if o.get('mirror') else 1, 1, 1])
            c = at_of(name, Q, marks, eyes) + np.array(o.get('off', (0, 0, 0)), float) / 1000 * flip
            radii = np.array(o['radii'], float) / 1000
            if o['op'] == 'push': Q = push(Q, T, c, radii, o['amount'] / 1000, o.get('inner', 0.3))
            else: Q = region(Q, c, radii, o.get('scale', (1, 1, 1)), np.array(o.get('move', (0, 0, 0)), float) / 1000 * flip, o.get('inner', 0.45))
    return Q

# ---------- the fit --------------------------------------------------------------------------------------------------------------------
def rot(turn):
    a = math.radians(turn); c, s = math.cos(a), math.sin(a)
    return np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]])

def umeyama(a, b, w=None, scale=True):
    """the 2D similarity (σ, rotation, τ) taking points a onto b"""
    w = np.ones(len(a)) if w is None else np.asarray(w, float); w = w / w.sum()
    ma, mb = (w[:, None] * a).sum(0), (w[:, None] * b).sum(0)
    A, B = a - ma, b - mb
    C = (w[:, None, None] * B[:, :, None] * A[:, None, :]).sum(0)
    U, S, Vt = np.linalg.svd(C); d = np.sign(np.linalg.det(U @ Vt)); Dm = np.diag([1, d])
    Rm = U @ Dm @ Vt
    s = (S * np.diag(Dm)).sum() / (w * (A ** 2).sum(1)).sum() if scale else 1.0
    return s, Rm, mb - s * Rm @ ma

class View:
    """a portrait: the head's turn, its landmarks [x, y, weight, (weight of y)] and outlines in the image's pixels"""
    def __init__(self, turn, marks, sil):
        self.turn, self.marks, self.sil = turn, marks, sil
        self.M = -rot(turn)[:2]; self.wy = 1.0
    def image(self, X): return (self.s * (self.Rm @ (self.M @ X.T))).T + self.t
    def align(self, pts, scale=True):
        names = [k for k in self.marks if k in pts]
        a = np.array([self.M @ pts[k] for k in names]); b = np.array([self.marks[k][:2] for k in names])
        w = [self.marks[k][2] if len(self.marks[k]) > 2 else 1 for k in names]
        self.s, self.Rm, self.t = umeyama(a, b, w, scale)
        return self
    def align_across(self, pts, wy):
        """the scale from the spread across, the tilt from the eyes' line, the place from the eyes' middle"""
        self.align({n: p for n, p in pts.items() if n.startswith('eye_')}, scale=False)
        names = [n for n in self.marks if n in pts]
        a = np.array([(self.Rm @ (self.M @ pts[n]))[0] for n in names]); b = np.array([self.marks[n][0] for n in names])
        self.s = float(np.dot(a - a.mean(), b - b.mean()) / np.dot(a - a.mean(), a - a.mean()))
        em = (pts['eye_l'] + pts['eye_r']) / 2; tm = (np.array(self.marks['eye_l'][:2]) + np.array(self.marks['eye_r'][:2])) / 2
        self.t = tm - self.s * (self.Rm @ (self.M @ em)); self.wy = wy
        return self

def solve(n, rows, nb, mirror, lam=2.0, beta=0.5, mu=1e-3, fixed=(), x0=None, iters=600, stiff=0.0):
    """the displacement D (n×3) by conjugate gradients on: bending λ‖LD‖² (λ per point), membrane stiffness, mirror symmetry β, a
    small anchor μ, the rim held, and the rows Σ α g·D_v = r weighed w"""
    deg = np.array([len(x) for x in nb], float)
    I = np.concatenate([[i] * len(x) for i, x in enumerate(nb)]).astype(int); J = np.concatenate([x for x in nb]).astype(int)
    def L(D): m = np.zeros_like(D); np.add.at(m, I, D[J]); return D - m / deg[:, None]
    def LT(Y): m = np.zeros_like(Y); np.add.at(m, J, Y[I] / deg[I][:, None]); return Y - m
    RV = np.concatenate([np.full(len(v), k) for k, (v, a, g, r, w) in enumerate(rows)]).astype(int)
    VV = np.concatenate([v for v, a, g, r, w in rows]).astype(int); AA = np.concatenate([a for v, a, g, r, w in rows])
    Gm = np.array([g for v, a, g, r, w in rows]); Rr = np.array([r for v, a, g, r, w in rows]); W = np.array([w for v, a, g, r, w in rows])
    Ms = np.array([-1.0, 1.0, 1.0]); has = mirror >= 0
    fix = np.zeros(n); fix[list(fixed)] = 1e4
    lamv = lam if np.ndim(lam) == 0 else lam[:, None]
    def Av(D):
        out = LT(lamv * L(D)) + mu * D + fix[:, None] * D
        if stiff: m = np.zeros_like(D); np.add.at(m, I, D[J]); out += stiff * (deg[:, None] * D - m)
        P = np.zeros_like(D); P[has] = D[mirror[has]] * Ms
        out += 2 * beta * np.where(has[:, None], D - P, 0)
        s = np.zeros(len(rows)); np.add.at(s, RV, AA * (Gm[RV] * D[VV]).sum(1))
        np.add.at(out, VV, (W[RV] * s[RV] * AA)[:, None] * Gm[RV])
        return out
    b = np.zeros((n, 3)); np.add.at(b, VV, (W[RV] * Rr[RV] * AA)[:, None] * Gm[RV])
    x = np.zeros((n, 3)) if x0 is None else x0.copy()
    r = b - Av(x); p = r.copy(); rs = (r * r).sum()
    for _ in range(iters):
        Ap = Av(p); a = rs / (p * Ap).sum(); x += a * p; r -= a * Ap; rn = (r * r).sum()
        if rn < 1e-24: break
        p = r + rn / rs * p; rs = rn
    return x

def sil_rows(view, Qd, Q0, w, cand, T, band=1.2, trim=0.01):
    """an outline traced on the portrait: in each image row the head's outermost point that faces outward goes to the outline's x
    there (`left`, `right`), or in each column its lowest to the outline's y (`bottom`); misses over trim (m) are left out"""
    rows = []; A = view.Rm @ view.M
    N2 = (A @ vnormals(Qd, T).T).T; N2 /= np.linalg.norm(N2, axis=1, keepdims=True) + 1e-12
    img = view.image(Qd[cand])
    for sil in view.sil:
        kind, pts = sil['kind'], np.array(sil['pts'], float)
        if kind in ('left', 'right'):
            ys = pts[:, 1]; lo, hi = ys.min(), ys.max(); bins = {}
            for j, (x, y) in enumerate(img):
                if y < lo or y > hi: continue
                if N2[cand[j], 0] > -0.35 if kind == 'left' else N2[cand[j], 0] < 0.35: continue
                b = int(math.floor(y / band))
                if b not in bins or (x < img[bins[b], 0] if kind == 'left' else x > img[bins[b], 0]): bins[b] = j
            order = np.argsort(ys)
            for b, j in bins.items():
                tx = np.interp(img[j, 1], ys[order], pts[order, 0]); i = cand[j]
                if abs(tx - img[j, 0]) / view.s > trim: continue
                rows.append((np.array([i]), np.array([1.0]), A[0], (tx - img[j, 0]) / view.s + A[0] @ (Qd[i] - Q0[i]), w * sil.get('w', 1)))
        elif kind == 'bottom':
            xs = pts[:, 0]; lo, hi = xs.min(), xs.max(); bins = {}
            for j, (x, y) in enumerate(img):
                if x < lo or x > hi or N2[cand[j], 1] < 0.35: continue
                b = int(math.floor(x / band))
                if b not in bins or y > img[bins[b], 1]: bins[b] = j
            order = np.argsort(xs)
            for b, j in bins.items():
                ty = np.interp(img[j, 0], xs[order], pts[order, 1]); i = cand[j]
                if abs(ty - img[j, 1]) / view.s > trim: continue
                rows.append((np.array([i]), np.array([1.0]), A[1], (ty - img[j, 1]) / view.s + A[1] @ (Qd[i] - Q0[i]), w * sil.get('w', 1)))
    return rows

def landmarks(Q, Q0, marks, eyes, er, sockets):
    out = {n: (Q[i] if isinstance(i, int) else Q[i].mean(0)) for n, i in marks.items() if n != 'lips_seam'}
    for s in 'lr':
        S = sockets[s]; out['eye_' + s] = eyes[s] + (Q[S] - Q0[S]).mean(0) + np.array([0, 0, -BALL * er])
    return out

def mark_rows(view, name, marks, sockets, eyes, er, Q0, w):
    """two rows (image x, image y) for one landmark; an eye is the mean of its socket's points carried to the ball's front"""
    if name.startswith('eye_'):
        S = sockets[name[-1]]; verts = np.array(S); al = np.full(len(S), 1.0 / len(S)); at = eyes[name[-1]] + np.array([0, 0, -BALL * er])
    else:
        mi = marks[name]; verts = np.array([mi] if isinstance(mi, int) else mi); al = np.full(len(verts), 1.0 / len(verts)); at = Q0[verts].mean(0)
    A = view.Rm @ view.M; tgt = np.array(view.marks[name][:2]); img0 = view.s * (A @ at) + view.t
    ww = w * (view.marks[name][2] if len(view.marks[name]) > 2 else 1)
    wy = 1.0 if name.startswith('eye_') else (view.marks[name][3] if len(view.marks[name]) > 3 else view.wy)
    return [(verts, al, A[k], (tgt[k] - img0[k]) / view.s, ww * (wy if k == 1 else 1.0)) for k in range(2)]

def build(pid, S=None, verbose=True):
    """the whole sculpt of one person from sculpt.json (S): returns the points, triangles, ball centres, eye radius and the fit's
    residuals (mm) and folds"""
    S = S or json.load(open(sculpt_path(pid))); marks = json.load(open(LANDMARKS))['marks']
    fit = S.get('fit', {}); K = fit.get('rounds', 8); lam = fit.get('bending', 2.0); beta = fit.get('mirror', 0.5)
    wl = fit.get('marks', 4.0); ws = fit.get('outlines', 0.6); stiff = fit.get('membrane', 0.05); mu = fit.get('anchor', 0.005)
    Q0, T, eyes, er = person(pid, S.get('base', {}).get('targets'))
    R0, _ = neutral()
    Qb = Q0.copy()
    es = S.get('eye_scale', 1.0)
    if es != 1.0:
        for s in 'lr': Qb = region(Qb, eyes[s], (2.0 * er, 1.75 * er, 1.6 * er), (es,) * 3, (0, 0, 0), 0.55)
        er = er * es
    for s, p in S.get('eyes', {}).items(): Qb = eye(Qb, eyes[s], er, **p)
    ops = S.get('ops', [])
    Qb = apply_ops(Qb, T, [o for o in ops if o.get('stage') == 'first'], marks, eyes)
    Qb = apply_ops(Qb, T, [o for o in ops if o.get('stage', 'pre') == 'pre'], marks, eyes)
    E = {s: eyes[s] + np.array([0, 0, -ball_forward(Qb, eyes[s], er)]) for s in 'lr'}
    nb = neighbours(T, len(Qb)); mirror = mirror_pairs(R0); rim = boundary_loops(T)[0]
    sockets = {s: list(np.nonzero(np.linalg.norm(Qb - eyes[s], axis=1) < 1.5 * er)[0]) for s in 'lr'}
    views = {}
    pts0 = landmarks(Qb, Qb, marks, E, er, sockets)
    for k, v in S['views'].items():
        if not v.get('fit', True): continue
        vw = View(v['turn'], {m: tuple(x) for m, x in v['marks'].items()}, v.get('outlines', []))
        if v.get('align', 'all') == 'across': vw.align_across(pts0, v.get('wy', 0.3))
        else: vw.align(pts0)
        views[k] = vw
    cand = np.nonzero(Qb[:, 1] > -0.13)[0]
    D = np.zeros_like(Qb); lamv = np.full(len(Qb), lam)
    for it in range(K):
        Qd = Qb + D; rows = []
        if it >= 2:
            f = visible_folds(Qd, T, Q0, eyes, er)
            if len(f):
                bad = set(T[f].ravel().tolist())
                for _ in range(2): bad |= set(j for i in list(bad) for j in nb[i])
                lamv[list(bad)] *= 6
        for k, vw in views.items():
            for m in vw.marks: rows += mark_rows(vw, m, marks, sockets, E, er, Qb, wl)
            rows += sil_rows(vw, Qd, Qb, ws, cand, T)
        for a, b in marks.get('lips_seam', []): rows.append((np.array([a, b]), np.array([1.0, -1.0]), np.array([0.0, 1.0, 0.3]), 0.0, 40.0))
        D = solve(len(Qb), rows, nb, mirror, lam=lamv, beta=beta, fixed=rim, x0=D, stiff=stiff, mu=mu, iters=1500)
    Qd = Qb + D
    E2 = {s: E[s] + (Qd[sockets[s]] - Qb[sockets[s]]).mean(0) for s in 'lr'}
    E2 = {s: E2[s] + np.array([0, 0, -ball_forward(Qd, E2[s], er, gap=0.0007)]) for s in 'lr'}
    Qd = apply_ops(Qd, T, [o for o in ops if o.get('stage') == 'post'], marks, E2)
    M = {s: margins(Qd, E2[s], er) for s in 'lr'}
    for s, p in S.get('lids', {}).items(): Qd = lids(Qd, T, E2[s], er, BALL, side=(1 if s == 'l' else -1), **p)
    for s in 'lr': Qd = clear_ball(Qd, E2[s], er, M[s], nb=nb)
    pts = landmarks(Qd, Qb, marks, E, er, sockets); res = {}
    for k, vw in views.items():
        for m, t in vw.marks.items(): res[k + ':' + m] = round(float(np.hypot(*(vw.image(pts[m][None])[0] - t[:2]))) / vw.s * 1000, 1)
    folds = visible_folds(Qd, T, Q0, eyes, er)
    if verbose: print('residuals (mm):', res); print('visible folds:', len(folds), '· largest move', round(float(np.abs(Qd - Qb).max()) * 1000, 1), 'mm')
    return dict(Q0=Q0, Qb=Qb, Qd=Qd, T=T, eyes=E2, er=er, views=views, res=res, folds=folds)

def write(pid, r, spec=None):
    enc = lambda xs: base64.b64encode(struct.pack('<%dh' % len(xs), *[int(round(x * 20000)) for x in xs])).decode()
    doc = {'about': 'Сгенерировано tools/sculpt_head.py из data/research/heads/%s/sculpt.json; руками не править.' % pid,
           'input': input_hash(pid, spec), 'scale': "pos: int16, metres × 20000, from the eyes' middle, facing -z",
           'points': len(r['Qd']), 'pos': enc([float(x) for q in r['Qd'] for x in q]),
           'eyes': [[round(float(x), 5) for x in r['eyes'][s]] for s in 'lr'],
           # heads.ts draws the ball at eyeR · 0.74: this eyeR makes it BALL · the eye's radius, as the sculpt was made
           'eyeR': round(float(r['er']) * BALL / 0.74, 5),
           'fit': {'residuals_mm': r['res'], 'folds': int(len(r['folds']))}}
    json.dump(doc, open(out_path(pid), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('wrote', os.path.relpath(out_path(pid)), os.path.getsize(out_path(pid)) // 1024, 'KB')

def load(pid, spec):
    """the sculpted head for gen_heads.py, or None if the person has no sculpt; a stale one stops the bake"""
    if not os.path.exists(sculpt_path(pid)): return None
    if not os.path.exists(out_path(pid)): raise SystemExit('%s has a sculpt.json but no sculpt.generated.json: run python3 tools/sculpt_head.py %s' % (pid, pid))
    doc = json.load(open(out_path(pid)))
    if doc['input'] != input_hash(pid, spec):
        raise SystemExit('%s: sculpt.generated.json is older than its inputs: run python3 tools/sculpt_head.py %s' % (pid, pid))
    raw = base64.b64decode(doc['pos']); xs = struct.unpack('<%dh' % (len(raw) // 2), raw)
    Q = [[xs[i] / 20000, xs[i + 1] / 20000, xs[i + 2] / 20000] for i in range(0, len(xs), 3)]
    return Q, doc['eyes'], doc['eyeR']

if __name__ == '__main__':
    pid = sys.argv[1] if len(sys.argv) > 1 else 'kutuzov'
    if '--check' in sys.argv:
        ok = os.path.exists(out_path(pid)) and json.load(open(out_path(pid)))['input'] == input_hash(pid)
        print(pid, 'up to date' if ok else 'stale'); sys.exit(0 if ok else 1)
    r = build(pid); write(pid, r)

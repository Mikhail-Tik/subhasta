"""A heap of simple forms of one material: numpy in, one mesh out. x to the right (south), y ahead (east, over the bridge), z up, metres."""
import math
import numpy as np

lin = lambda h: np.array([(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (((h >> s) & 255) / 255 for s in (16, 8, 0))])


def rot(a, axis='z'):
    c, s = math.cos(a), math.sin(a)
    return np.array({'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]], 'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]]}[axis])


class Web:
    def __init__(self, mat, colour=0xffffff, smooth=True):
        self.mat, self.c, self.smooth = mat, lin(colour) if isinstance(colour, int) else np.asarray(colour, float), smooth
        self.V, self.F, self.C, self.n = [], [], [], 0

    def add(self, V, F, c=None):
        V, F = np.asarray(V, float).reshape(-1, 3), np.asarray(F, int)
        if F.shape[1] == 3:
            F = np.concatenate([F, F[:, 2:]], 1)
        c = self.c if c is None else lin(c) if isinstance(c, int) else np.asarray(c, float)
        self.V.append(V), self.F.append(F + self.n), self.C.append(np.broadcast_to(c, V.shape).copy())
        self.n += len(V)
        return self

    def grid(self, P, closed=(False, False), c=None):
        """P: (rows, cols, 3)"""
        r, k = P.shape[:2]
        i, j = np.meshgrid(np.arange(r - (not closed[0])), np.arange(k - (not closed[1])), indexing='ij')
        i2, j2 = (i + 1) % r, (j + 1) % k
        F = np.stack([i * k + j, i * k + j2, i2 * k + j2, i2 * k + j], -1).reshape(-1, 4)
        return self.add(P.reshape(-1, 3), F, c)

    def box(self, lo, hi, c=None, R=None, at=None, top=None):
        """corners lo…hi; `top` narrows the upper face about its middle (x, y shares)"""
        lo, hi = np.array(lo, float), np.array(hi, float)
        q = np.array([[a, b, d] for d in (0, 1) for a, b in ((0, 0), (1, 0), (1, 1), (0, 1))], float)
        P = lo + q * (hi - lo)
        if top is not None:
            m = (lo + hi) / 2
            P[4:, :2] = m[:2] + (P[4:, :2] - m[:2]) * top
        if R is not None:
            P = P @ np.asarray(R).T
        if at is not None:
            P = P + at
        f = np.array([[3, 2, 1, 0], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]])
        return self.add(P[f.ravel()], np.arange(24).reshape(6, 4), c)              # sharp edges: each face has its own points

    def tube(self, path, r, n=8, closed=False, c=None, flat=1., up=(0, 0, 1)):
        p = np.asarray(path, float)
        r = np.broadcast_to(np.asarray(r, float), (len(p),))
        t = np.roll(p, -1, 0) - np.roll(p, 1, 0) if closed else np.gradient(p, axis=0)
        t = t / (np.linalg.norm(t, axis=1)[:, None] + 1e-12)
        u = np.cross(t, np.asarray(up, float))
        weak = np.linalg.norm(u, axis=1) < .05
        u[weak] = np.cross(t[weak], [0, 1, .01])
        u /= np.linalg.norm(u, axis=1)[:, None]
        w = np.cross(u, t)
        a = np.arange(n) / n * math.tau
        P = p[:, None] + r[:, None, None] * (np.cos(a)[None, :, None] * u[:, None] + flat * np.sin(a)[None, :, None] * w[:, None])
        self.grid(P, (closed, True), c)
        if not closed:                                                             # caps
            for k in (0, len(p) - 1):
                self.add(np.concatenate([P[k], p[k:k + 1]]), [[i, (i + 1) % n, n] for i in range(n)], c)
        return self

    def rod(self, a, b, r, n=6, c=None):
        return self.tube([a, b], r, n, c=c)

    def ring(self, at, R, r, axis='y', n=20, m=6, c=None, squash=1.):
        a = np.arange(n) / n * math.tau
        o, x, y = np.zeros(n), np.cos(a) * R, np.sin(a) * R * squash
        p = {'y': np.stack([x, o, y], 1), 'x': np.stack([o, x, y], 1), 'z': np.stack([x, y, o], 1)}[axis]
        return self.tube(p + np.asarray(at, float), r, m, True, c, up={'y': (0, 1, 0), 'x': (1, 0, 0), 'z': (0, 0, 1)}[axis])

    def lathe(self, at, prof, n=16, c=None, R=None):
        """prof: (radius, height) from below"""
        prof = np.asarray(prof, float)
        a = np.arange(n) / n * math.tau
        P = np.stack([prof[:, :1] * np.cos(a), prof[:, :1] * np.sin(a), np.repeat(prof[:, 1:], n, 1)], -1)
        if R is not None:
            P = P @ np.asarray(R).T
        return self.grid(P + np.asarray(at, float), (False, True), c)

    def ball(self, at, r, n=12, c=None, R=None):
        t = np.linspace(-math.pi / 2, math.pi / 2, n // 2 + 2)
        a = np.arange(n) / n * math.tau
        P = np.stack([np.outer(np.cos(t), np.cos(a)), np.outer(np.cos(t), np.sin(a)), np.outer(np.sin(t), np.ones(n))], -1) * np.broadcast_to(np.asarray(r, float), (3,))
        if R is not None:
            P = P @ np.asarray(R).T
        return self.grid(P + np.asarray(at, float), (False, True), c)

    def take(self, other, R=None, at=(0, 0, 0), scale=1.):
        for V, F, C in [other.data()]:
            self.V.append((V * scale) @ (np.eye(3) if R is None else np.asarray(R)).T + at), self.F.append(F + self.n), self.C.append(C)
            self.n += len(V)
        return self

    def data(self):
        return np.concatenate(self.V), np.concatenate(self.F), np.concatenate(self.C)


_rng = np.random.default_rng(1837)
_L = {}


def noise(x, y, seed=0):
    """smooth value noise -1…1"""
    if seed not in _L:
        _L[seed] = np.random.default_rng(seed + 90).uniform(-1, 1, (256, 256))
    L = _L[seed]
    x, y = np.asarray(x, float), np.asarray(y, float)
    i, j = np.floor(x).astype(int), np.floor(y).astype(int)
    u, v = x - i, y - j
    u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    g = lambda a, b: L[a & 255, b & 255]
    return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v


def fbm(x, y, seed=0, n=4):
    s, a = 0., 1.
    for k in range(n):
        s = s + a * noise(np.asarray(x) * 2 ** k + 7.3 * k, np.asarray(y) * 2 ** k - 3.1 * k, seed + k)
        a *= .5
    return s / 1.9


sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))


def cap(w, x0, x1, y0, y1, z, h, seed=0, cell=.05, c=None):
    """snow that lies on something: thick in the middle, thin and uneven at the edge"""
    nx, ny = max(3, min(400, int((x1 - x0) / cell) + 2)), max(3, min(200, int((y1 - y0) / cell) + 2))
    X, Y = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny))
    e = np.minimum(np.minimum(X - x0, x1 - X) / max(h * 1.1, 1e-3), np.minimum(Y - y0, y1 - Y) / max(h * 1.1, 1e-3))
    Z = np.sqrt(np.clip(1 - (1 - np.clip(e, 0, 1)) ** 2, 0, 1)) * h * (.78 + .34 * fbm(X * 2.3 + seed * 9.7, Y * 2.3, 5))
    return w.grid(np.stack([X, Y, z + np.maximum(Z, -.004)], -1), c=c)

"""Everything set down in its place: the men in their snow, the coats, the wood, the far road with two sleighs."""
import math
import os
import sys
import numpy as np
from scipy.spatial import cKDTree
import ground as G
import wood
from ground import sm, noise

EYE = np.array([.02, -.18, 1.52])
turn = lambda a: np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1.]])
#        where he is, and how far he is turned from facing the viewer's side (-y); degrees, against the clock from above
STAND = {'pushkin': ((2.72, 5.45), -31.), 'dantes': (tuple(G.WAY[0] + G.D * 7.1 + G.N * -.03), 16.), 'darchiac': (tuple(G.WAY[0] + G.D * 10.9 + G.N * -1.02), 44.)}


def seat_of(p, at, a):
    """the pressed drift in the scene's own metres: dress.py's seat() under him"""
    z0 = p.under - .015
    def f(x, y):
        c, s = math.cos(-a), math.sin(-a)
        u, v = (x - at[0]) * c - (y - at[1]) * s, (x - at[0]) * s + (y - at[1]) * c
        h = z0 - .20 * sm(-.16, -.60, v) - .05 * np.exp(-((u / .24) ** 2 + ((v - .02) / .22) ** 2)) + .10 * sm(.12, .5, v) + .02 * noise(u * 4, v * 4, 5)
        return h, np.hypot(u, v * .9), u, v
    return f


class Snow:
    """the ground's height with all that lies, sits and stands in it"""
    def __init__(self, people, coats, way=True):
        self.people, self.coats, self.way = people, coats, way
        self.at = {}
        for who, p in people.items():
            (x, y), a = STAND[who]
            a = math.radians(a)
            g = float(G.height(np.array([[x]]), np.array([[y]]), False)[0, 0])
            boots = next(s for s in p.solid if s['name'].endswith('boots'))['V']
            if who == 'pushkin':
                z = float(G.drifts(np.array([x]), np.array([y]))[0]) - (p.under - .015) + .0
            else:
                near = G.height(*np.meshgrid(x + np.linspace(-.2, .2, 9), y + np.linspace(-.2, .2, 9)), False)
                z = float(np.quantile(near, .35)) - boots[:, 2].min() - .012
                if who == 'darchiac':                                # off the way: he stands to the shins in whole snow
                    z -= .27
            self.at[who] = (np.array([x, y, z]), turn(a), a)
        self.boots = []
        for who, p in people.items():
            if who in ('dantes', 'darchiac'):                                       # he walks: the page presses his feet in
                continue
            t, R, a = self.at[who]
            b = next(s for s in p.solid if s['name'].endswith('boots'))['V'] @ R.T + t
            mid = np.median(b @ R[:, 0])
            for side in (b[b @ R[:, 0] < mid], b[b @ R[:, 0] >= mid]):
                self.boots.append((who, side))
        self.trees = [(cKDTree(c[:, :2]), c) for c in coats]

    def world(self, who, V):
        t, R, a = self.at[who]
        return np.asarray(V) @ R.T + t

    def __call__(self, x, y):
        x, y = np.asarray(x, float), np.asarray(y, float)
        h = G.height(x, y, way=self.way)
        if 'pushkin' in self.people:
            t, R, a = self.at['pushkin']
            f = seat_of(self.people['pushkin'], t[:2], a)
            k = np.hypot(x - t[0], y - t[1]) < 1.7
            s, r, u, v = f(x[k], y[k])
            w = sm(1.35, .62, r + .10 * noise(x[k] * 3, y[k] * 3, 7))
            h[k] = h[k] * (1 - w) + (s + t[2]) * w
        for who, b in self.boots:
            c = b[:, :2].mean(0)
            k = np.hypot(x - c[0], y - c[1]) < .5
            if not k.any():
                continue
            d, i = cKDTree(b[:, :2]).query(np.stack([x[k], y[k]], -1))
            low = b[:, 2].min()
            wall = .035 + .02 * noise(x[k] * 15, y[k] * 15, 8)
            hole = np.where(d < .012, low + .004, low + .004 + (d - .012) * (9 if who == 'dantes' else 3.4))
            rim = .02 * np.exp(-((d - .10 - wall) / .04) ** 2) * (who != 'dantes') * (1 + noise(x[k] * 20, y[k] * 20, 9))
            h[k] = np.minimum(h[k] + rim, np.maximum(hole, low + .004))
        for tree, c in self.trees:
            lo, hi = c.min(0) - .3, c.max(0) + .3
            k = (x > lo[0]) & (x < hi[0]) & (y > lo[1]) & (y < hi[1])
            if not k.any():
                continue
            q = np.stack([x[k], y[k]], -1)
            d, i = tree.query(q, k=12)
            under = np.where(d < np.maximum(.024, d[:, :1] + .008), c[i, 2], 9).min(1)
            d0 = d[:, 0]
            g = h[k]
            in_ = sm(.062, .014, d0)                                  # the wall by the cloth slumps, it does not stand like a cut
            pressed = np.minimum(g, under - .006)
            hug = g + (.016 + .012 * noise(q[:, 0] * 9, q[:, 1] * 9, 12)) * np.exp(-((d0 - .040) / .030) ** 2)       # the snow it pushed up along its edge
            h[k] = hug * (1 - in_) + pressed * in_
        return h


def grids(snow):
    """the ground as three sheets of one web: fine by the viewer and the coat, then wider and wider. -> list of (X, Y, Z)"""
    def axis(near, step, far, g, most=9.):
        a, s = [0.], step
        while a[-1] < far:
            if a[-1] > near:
                s = min(s * g, most)
            a.append(a[-1] + s)
        return np.array(a)
    yy = axis(9.0, .020, 420, 1.050)
    yb = axis(1.2, .03, 60, 1.12)
    ys = np.concatenate([-yb[:0:-1], yy]) - .9
    xp, xb = axis(4.1, .020, 330, 1.055), axis(2.2, .020, 330, 1.055)
    xs = np.concatenate([-xb[:0:-1], xp]) + .45
    X, Y = np.meshgrid(xs, ys)
    return X, Y, snow(X, Y)


# ---- the far road: two one-horse sledges and a man on the first
def loft(rings, n=12):
    from people import grid
    t = np.arange(n) * math.tau / n
    P = np.array([np.array(c) + np.cos(t)[:, None] * np.array(a) + np.sin(t)[:, None] * np.array(b) for c, a, b in rings])
    return grid(P, True)


def tube(P, r, n=6):
    P = np.asarray(P, float)
    d = np.gradient(P, axis=0)
    d /= np.linalg.norm(d, axis=1)[:, None]
    a = np.cross(d, [.2, .3, .93])
    a /= np.linalg.norm(a, axis=1)[:, None]
    r = np.broadcast_to(r, len(P))
    return loft([(p, x * k, y * k) for p, x, y, k in zip(P, a, np.cross(d, a), r)], n)


def horse(seed):
    """stands in the shafts, x ahead: seen from fifty metres"""
    r = np.random.default_rng(seed)
    out = []
    body = [(-.80, 1.17, .06, .08), (-.74, 1.18, .19, .23), (-.55, 1.19, .26, .30), (-.25, 1.14, .28, .31), (.05, 1.11, .28, .32), (.35, 1.13, .26, .33), (.55, 1.18, .21, .29), (.68, 1.22, .10, .16)]
    out.append(('hide', loft([((x, 0, z), (0, w, 0), (0, 0, h)) for x, z, w, h in body], 16)))
    down = r.uniform(-.05, .2)
    neck = [(.48, 1.28, .17, .24), (.70, 1.50, .11, .19), (.90, 1.72 - down * .4, .085, .15), (1.02, 1.86 - down * .7, .075, .12)]
    out.append(('hide', loft([((x, 0, z), (0, w, 0), (-h * .75, 0, h * .66)) for x, z, w, h in neck], 12)))
    hx, hz = 1.02, 1.88 - down * .7
    head = [(0, 0, .07, .10), (.12, -.06, .085, .125), (.28, -.17, .065, .095), (.44, -.29, .05, .07), (.52, -.35, .035, .045)]
    out.append(('hide', loft([((hx + x, 0, hz + z), (0, w, 0), (h * .6, 0, h * .8)) for x, z, w, h in head], 10)))
    for s in (-1, 1):
        out.append(('hide', loft([((hx + .0, s * .05, hz + .08), (.03, 0, 0), (0, .02, 0)), ((hx - .02, s * .065, hz + .22), (.004, 0, 0), (0, .004, 0))], 6)))
        k = r.uniform(-.10, .10)
        out.append(('hide', tube([(.42, s * .14, 1.05), (.43 + k * .3, s * .14, .80), (.43 + k, s * .14, .55), (.42 + k, s * .14, .30), (.41 + k, s * .14, .10), (.46 + k, s * .14, -.03)], [.13, .085, .058, .040, .036, .06], 8)))
        k = r.uniform(-.12, .06)
        out.append(('hide', tube([(-.60, s * .15, 1.12), (-.58, s * .16, .85), (-.68 + k, s * .15, .58), (-.72 + k, s * .15, .34), (-.68 + k, s * .15, .10), (-.62 + k, s * .15, -.03)], [.19, .13, .065, .043, .038, .06], 8)))
    out.append(('hair', tube([(-.80, 0, 1.26), (-.95, .02, 1.12), (-1.0, .05, .80), (-.98, .07, .45)], [.035, .06, .075, .02], 7)))
    for k in range(9):
        t = k / 8
        out.append(('hair', tube([(.42 + .60 * t, .02, 1.52 + .40 * t - down * .7 * t), (.36 + .58 * t, .10, 1.42 + .38 * t - down * .6 * t), (.40 + .56 * t, .13, 1.24 + .38 * t - down * .5 * t)], [.05, .05, .01], 5)))
    # collar, shafts, the bow over the withers
    out.append(('wood', loft([((.56 + .09 * math.sin(a), .20 * math.cos(a), 1.30 + .33 * math.sin(a)), (.05, 0, .02), (0, .05 * math.cos(a), .05 * math.sin(a))) for a in np.linspace(0, math.tau, 20)], 7)))
    bow = np.linspace(0, math.pi, 22)
    out.append(('wood', tube(np.stack([np.full(22, .66), .43 * np.cos(bow), 1.08 + 1.02 * np.sin(bow) ** .8], 1), .024, 6)))
    for s in (-1, 1):
        out.append(('wood', tube([(-1.75, s * .38, .42), (-.8, s * .43, .80), (.70, s * .43, 1.08)], .026, 6)))
    return out


def sledge(man):
    out = []
    for s in (-1, 1):
        q = np.linspace(0, 1, 14)
        x = -3.35 + 1.95 * q
        out.append(('wood', tube(np.stack([x, np.full(14, s * .36), .05 + .62 * np.maximum(0, (q - .62) / .38) ** 2.2], 1), .030, 6)))
        for k in (-3.1, -2.5, -1.95):
            out.append(('wood', tube([(k, s * .36, .05), (k, s * .31, .34)], .022, 5)))
    from people import grid
    n = 12
    rows = []
    for z, k in ((.32, .72), (.36, .80), (.62, .95), (.70, 1.), (.69, .95), (.44, .78)):
        a = np.linspace(-2.6, 2.6, 26)
        rows.append(np.stack([-2.62 + .78 * k * np.cos(a) * -1 + .0 * a, .44 * k * np.sin(a) * 1.05, np.full(26, z) + .16 * sm(.2, 1., -(-np.cos(a))) * (z > .5)], 1))
    out.append(('body', grid(np.array(rows))))
    out.append(('hair', loft([((-2.9 + .2 * k, 0, .52 + .03 * math.sin(k * 3)), (0, .34 - .02 * abs(k - 2), 0), (0, 0, .10)) for k in range(6)], 10)))       # the rug of fur over the hay
    if man:
        out.append(('coat', loft([((-1.86, 0, .50), (.30, 0, 0), (0, .30, 0)), ((-1.88, 0, .72), (.27, 0, 0), (0, .30, 0)), ((-1.92, 0, 1.0), (.18, 0, 0), (0, .24, 0)), ((-1.93, .01, 1.25), (.15, 0, 0), (0, .25, 0)), ((-1.90, .01, 1.36), (.10, 0, 0), (0, .13, 0)), ((-1.88, .01, 1.40), (.09, 0, 0), (0, .10, 0))], 14)))
        for s in (-1, 1):
            out.append(('coat', tube([(-1.92, s * .23, 1.28), (-1.80, s * .30, 1.04), (-1.52, s * .13, .96)], [.085, .075, .055], 8)))
        out.append(('face', loft([((-1.86, .02, 1.40), (.07, 0, 0), (0, .06, 0)), ((-1.85, .02, 1.50), (.10, 0, 0), (0, .08, 0)), ((-1.86, .02, 1.60), (.09, 0, 0), (0, .075, 0))], 10)))
        out.append(('hair', loft([((-1.79, .02, 1.36), (.05, 0, 0), (0, .05, 0)), ((-1.77, .02, 1.43), (.055, 0, 0), (0, .065, 0)), ((-1.78, .02, 1.50), (.03, 0, 0), (0, .06, 0))], 8)))
        out.append(('hair', loft([((-1.87, .02, 1.58), (.13, 0, 0), (0, .12, 0)), ((-1.87, .02, 1.62), (.125, 0, 0), (0, .115, 0)), ((-1.88, .02, 1.74), (.09, 0, 0), (0, .085, 0)), ((-1.88, .02, 1.75), (.01, 0, 0), (0, .01, 0))], 12)))
    return out


SHADES = {'hide': (.055, .034, .022), 'hair': (.020, .015, .013), 'wood': (.075, .052, .036), 'body': (.040, .026, .022), 'coat': (.060, .058, .062), 'face': (.30, .19, .15), 'pole': (.085, .072, .062)}


def road(snow):
    """-> parts (shade, V, F) in the scene"""
    out = []
    def put(items, x, y, a, k=1.):
        z = float(snow(np.array([[x]]), np.array([[y]]))[0, 0]) - .04
        R = turn(math.radians(a))
        for s, (V, F) in items:
            v = V * k
            v[:, 2] += (snow_line(v @ R.T + [x, y, 0]) - z) * .0
            out.append((s, v @ R.T + [x, y, z], F))
    snow_line = lambda v: 0
    put(horse(3) + sledge(True), 22.5, 41.0, 196)
    put(horse(8) + sledge(False), 30.5, 43.5, 189, .97)
    r = np.random.default_rng(6)
    pts = [(9.5 + 2.9 * k + r.normal() * .25, 35.5 + .62 * k + r.normal() * .25) for k in range(17)]
    for (x, y), (u, v) in zip(pts, pts[1:]):
        z = float(snow(np.array([[x]]), np.array([[y]]))[0, 0])
        out.append(('pole', *tube([(x, y, z - .3), (x + r.normal() * .05, y, z + .5), (x + r.normal() * .10, y, z + 1.05 + r.normal() * .1)], .035, 5)))
        for h in (.42, .84):
            if r.random() < .13:
                continue
            q = np.linspace(-.06, 1.06, 5)
            z2 = float(snow(np.array([[u]]), np.array([[v]]))[0, 0])
            out.append(('pole', *tube(np.stack([x + (u - x) * q, y + (v - y) * q + .04, z + (z2 - z) * q + h + r.normal() * .07 - .05 * np.sin(np.pi * np.clip(q, 0, 1)) + (q - .5) * r.normal() * .12], 1), .022, 5)))
    return out

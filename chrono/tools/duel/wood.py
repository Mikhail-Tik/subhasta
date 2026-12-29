"""The small wood by the Black River: spruces and a few pines from a man's height to three men's, thick bushes, one birch (Shchegolev p. 143:
the bushes hid the place from the road). Every tree near by is grown apart; snow lies where a branch is wide enough to carry it."""
import math
import numpy as np
from scipy.interpolate import CubicSpline

sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
unit = lambda v: v / (np.linalg.norm(v) + 1e-12)
UP = np.array([0, 0, 1.])


class Grow:
    """tubes (bark, twigs) and fronds (flat cards that carry the needle sheet)"""
    def __init__(self):
        self.V, self.F, self.C, self.N, self.UV, self.S, self.K, self.n = [], [], [], [], [], [], [], 0

    def add(self, V, F, N, UV, snow, core, card):
        k = len(V)
        self.V.append(V), self.N.append(N), self.UV.append(UV)
        self.S.append(np.broadcast_to(snow, k).astype(float)), self.K.append(np.broadcast_to(core, k).astype(float))
        self.C.append(np.full(k, card, float))
        self.F.append(np.asarray(F) + self.n)
        self.n += k

    def tube(self, P, r, sides=4, snow=0., core=1.):
        P = np.asarray(P, float)
        n = len(P)
        r = np.broadcast_to(r, n)
        d = np.gradient(P, axis=0)
        d /= np.linalg.norm(d, axis=1)[:, None] + 1e-12
        a = np.cross(d, [.31, .87, .12])
        a /= np.linalg.norm(a, axis=1)[:, None] + 1e-12
        b = np.cross(d, a)
        t = np.arange(sides) * math.tau / sides
        N = (a[:, None] * np.cos(t)[None, :, None] + b[:, None] * np.sin(t)[None, :, None])
        V = P[:, None] + N * r[:, None, None]
        i, j = np.meshgrid(np.arange(n - 1), np.arange(sides), indexing='ij')
        q, i = (j + 1) % sides, i * sides
        F = np.stack([i + j, i + q, i + q + sides, i + j + sides], -1).reshape(-1, 4)
        uv = np.stack(np.meshgrid(np.arange(sides) / sides, np.linspace(0, 1, n)), -1)
        flat = 1 - np.abs(d[:, 2])
        s = snow * sm(.35, .8, N[..., 2]) * sm(.25, .7, flat)[:, None]
        self.add(V.reshape(-1, 3), F, N.reshape(-1, 3), uv.reshape(-1, 2), s.ravel(), core, 0)

    def fronds(self, base, tip, wide, up, snow, core, bend=.12):
        """many cards at once: from base to tip, `wide` across, two lengths so that they droop"""
        n = len(base)
        d = tip - base
        L = np.linalg.norm(d, axis=1)[:, None]
        w = np.cross(d, up)
        w /= np.linalg.norm(w, axis=1)[:, None] + 1e-12
        N = np.cross(w, d)
        N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
        N *= np.sign(N[:, 2:3] + 1e-9)
        w = w * wide[:, None] * .5
        mid = base + d * .55 + N * L * bend
        V = np.stack([base - w * .7, base + w * .7, mid - w, mid + w, tip - w * .8, tip + w * .8], 1).reshape(-1, 3)
        uv = np.tile([[0, 0], [1, 0], [0, .55], [1, .55], [0, 1], [1, 1]], (n, 1)).astype(float)
        k = np.arange(n)[:, None] * 6
        F = np.concatenate([k + [0, 1, 3, 2], k + [2, 3, 5, 4]])
        self.add(V, F, np.repeat(N, 6, 0), uv, np.repeat(snow, 6), np.repeat(core, 6), 1)

    def done(self):
        c = np.concatenate
        return dict(V=c(self.V), F=c(self.F), N=c(self.N), UV=c(self.UV), snow=c(self.S), core=c(self.K), card=c(self.C))


def spruce(seed, H, near=1., lean=None, thin=0.):
    r = np.random.default_rng(seed)
    g = Grow()
    lean = r.normal(size=2) * .03 if lean is None else np.array(lean)
    z = np.linspace(-.3, H, 14)
    wob = np.stack([np.sin(z * r.uniform(.5, 1) + r.uniform(0, 6)), np.sin(z * r.uniform(.5, 1) + r.uniform(0, 6))], 1) * .018 * z[:, None]
    axis = np.concatenate([z[:, None] * lean + wob, z[:, None]], 1)
    at = lambda h: np.array([np.interp(h, z, axis[:, k]) for k in range(3)])
    R = H * r.uniform(.19, .27) + .12
    g.tube(axis, (.010 + .0118 * H * (1 - np.clip(z, 0, H) / H) ** .9), 7, .1, .25)
    h = r.uniform(.10, .3) + .04 * H * r.uniform(0, 1.6)
    ph = r.uniform(0, 6)
    sector = r.uniform(.72, 1.15, 7)                          # one side grew in the shade of a neighbour
    B, T, WD, UPS, SN, CO = [], [], [], [], [], []
    while h < H * .985:
        t = h / H
        full = (1 - t) ** .86 * (1 if t > .16 else .72 + 1.7 * t)
        n = int(r.integers(5, 8))
        step = (.085 + .021 * H * (1 - t * .6))
        ph += 2.4 + r.normal() * .3
        for k in range(n):
            if r.random() < .10 + thin:
                continue                                       # broken or never grown
            a = ph + math.tau * k / n + r.normal() * .22
            L = R * full * r.uniform(.62, 1.14) * np.interp(a % math.tau, np.linspace(0, math.tau, 7), sector) + .05
            d = np.array([math.cos(a), math.sin(a), 0])
            rise = .75 * t - .16 + r.normal() * .09              # young shoots go up, old boughs hang and lift their tips
            hh = h + r.uniform(0, 1) * step
            hang = (.42 * (1 - t) + .08) * r.uniform(.7, 1.3)
            s = np.linspace(0, 1, 6)
            P = at(min(hh, H * .985)) + np.outer(s * L, d) + np.outer(L * (rise * s - hang * s ** 1.6 + .28 * (1 - t) * s ** 4), UP)
            P[1:] += r.normal(size=(5, 3)) * .012 * L
            g.tube(P[[0, 2, 5]], np.array([.004 + .010 * L, .0025 + .006 * L, .0015]), 3, .8, .35)
            carry = r.uniform(.35, 1.) * (.55 + .5 * (1 - t))      # how much snow the last wind left here
            m = max(3, int(L * (15 if near > .6 else 7) + 2))
            u = np.sort(r.uniform(.16, 1, m))
            for x in u:
                c = np.array([np.interp(x, s, P[:, k]) for k in range(3)])
                for sd in ((1, -1) if r.random() < .8 else (r.choice([-1, 1]),)):
                    ang = sd * r.uniform(.65, 1.15)
                    q = np.array([d[0] * math.cos(ang) - d[1] * math.sin(ang), d[0] * math.sin(ang) + d[1] * math.cos(ang), 0])
                    ln = (.10 + .42 * L * (1 - x) ** .7 + .06) * r.uniform(.6, 1.15)
                    ln = min(ln, .52)
                    tip = c + q * ln + UP * (-ln * r.uniform(.25, 1.0) * (1.2 - t))
                    B.append(c), T.append(tip), WD.append((ln * r.uniform(.5, .74) + .05) * (1 if near > .6 else 1.35)), UPS.append(UP + r.normal(size=3) * .28)
                    SN.append(carry * r.uniform(.3, 1.15)), CO.append(.30 + .70 * min(1, np.hypot(*(tip - at(h))[:2]) / (R * full + .05)))
            tip = P[-1] + unit(P[-1] - P[-2]) * .10
            B.append(P[-2]), T.append(tip), WD.append(.11 + .03 * L), UPS.append(UP.copy()), SN.append(carry), CO.append(1.)
        h += step * r.uniform(.75, 1.25)
    for k in range(5):
        a = k * 1.26 + ph
        c = at(H - .10)
        B.append(c), T.append(c + np.array([math.cos(a) * .05, math.sin(a) * .05, .14 + .05 * (k == 0)])), WD.append(.045), UPS.append(np.array([math.cos(a), math.sin(a), .3])), SN.append(.3), CO.append(1.)
    g.fronds(np.array(B), np.array(T), np.array(WD), np.array(UPS), np.array(SN), np.array(CO))
    o = g.done()
    o['H'] = H
    return o


def bush(seed, H, stems=14, spread=.55, birch=False):
    """bare twigs: alder and willow; or the birch, one or two white stems with hanging ends"""
    r = np.random.default_rng(seed)
    g = Grow()
    def limb(p, d, L, rad, depth, snow):
        n = (10 if birch else 6) if depth < 2 else 4 if depth < 3 else 3
        s = np.linspace(0, 1, n)
        P, q, dd = [p], p, d
        for k in range(n - 1):
            pull = np.array([0, 0, (.16 if not birch else (.05 if depth < 1 else -.085 if depth < 2 else -.17 * depth))])
            dd = unit(dd + r.normal(size=3) * ((.05 if depth < 1 else .12 if depth < 2 else .24) if birch else .24) + pull)
            q = q + dd * L / (n - 1)
            P.append(q)
        P = np.array(P)
        if birch and depth < 2:                                        # a living limb has no corners; the stem has room for its black marks
            fine = np.linspace(0, 1, 170 if depth == 0 else 14)
            g.tube(CubicSpline(s, P)(fine), rad * (1 - fine * .72), 10 if depth == 0 else 4, snow, .3 + .2 * depth + (2 if depth == 0 else 0))
        else:
            g.tube(P, rad * (1 - s * .72), 5 if depth == 0 else 3 if depth < 3 else 2, snow, .3 + .2 * min(depth, 3) + (2 if birch and depth == 0 else 0))
        if depth >= (4 if birch else 3) or L < .09:
            return
        kids = int(r.integers(4, 7) + (6 if birch and depth == 0 else 0) + (2 if birch and depth in (1, 2) else 0))
        for _ in range(kids):
            x = r.uniform(.30 if depth or not birch else .28, .98)
            c = np.array([np.interp(x, s, P[:, k]) for k in range(3)])
            k = min(n - 2, int(x * (n - 1)))
            base = unit(P[k + 1] - P[k])
            side = unit(np.cross(base, r.normal(size=3)))
            limb(c, unit(base * r.uniform(.6, 1.1) + side * r.uniform(.35, .8)), L * r.uniform(.34, .62) * (1.15 - .4 * x), max(.0011, rad * (1 - x * .72) * r.uniform(.4, .62)), depth + 1, snow)
    if birch:
        limb(np.array([0, 0, -.3]), unit(np.array([.05, .02, 1])), H, .062, 0, .3)
        limb(np.array([.09, -.05, -.3]), unit(np.array([.20, -.10, 1])), H * .72, .040, 0, .3)
    else:
        for k in range(stems):
            a = r.uniform(0, math.tau)
            limb(np.array([math.cos(a), math.sin(a), 0]) * r.uniform(0, .28) + [0, 0, -.25], unit(np.array([math.cos(a) * spread * r.uniform(.2, 1.2), math.sin(a) * spread * r.uniform(.2, 1.2), 1])), H * r.uniform(.45, 1.), r.uniform(.006, .014), 0, .4)
    o = g.done()
    o['H'] = H
    return o


def needle_sheet(size=(256, 512), seed=4):
    """R how light the needle, G where snow can lie, A the needles themselves"""
    from PIL import Image, ImageDraw, ImageFilter
    k = 4
    w, h = size[0] * k, size[1] * k
    r = np.random.default_rng(seed)
    A, L = Image.new('L', (w, h)), Image.new('L', (w, h), 90)
    da, dl = ImageDraw.Draw(A), ImageDraw.Draw(L)
    def twig(x0, y0, x1, y1, ln):
        n = int(math.hypot(x1 - x0, y1 - y0) / 5.2)
        d = np.array([x1 - x0, y1 - y0]) / math.hypot(x1 - x0, y1 - y0)
        q = np.array([-d[1], d[0]])
        da.line([x0, y0, x1, y1], fill=255, width=9)
        dl.line([x0, y0, x1, y1], fill=60, width=9)
        for i in range(n):
            t = (i + r.random()) / n
            for s in (-1, 1):
                a = r.uniform(.55, .95)
                l = ln * r.uniform(.7, 1.1) * (1 - .55 * max(0, t - .75) * 4 * .6)
                p = np.array([x0, y0]) + (np.array([x1, y1]) - [x0, y0]) * t
                e = p + (d * math.cos(a) + q * s * math.sin(a)) * l
                da.line([*p, *e], fill=255, width=7)
                dl.line([*p, *e], fill=int(r.uniform(80, 200)), width=7)
    cx = w / 2
    twig(cx, h, cx + 12, h * .02, w * .115)
    for i in range(9):
        y = h * (.94 - .095 * i)
        L_ = w * (.40 - .030 * i) * r.uniform(.8, 1.08)
        for s in (-1, 1):
            yy = y + r.uniform(-.02, .02) * h
            twig(cx, yy, cx + s * L_, yy - L_ * r.uniform(.75, 1.15), w * .085)
    A, L = A.resize(size, Image.LANCZOS), L.resize(size, Image.LANCZOS)
    a = np.asarray(A) / 255.
    s = np.asarray(Image.fromarray((np.random.default_rng(9).random((32, 16)) * 255).astype('u1')).resize(size, Image.BICUBIC)) / 255.
    s = np.clip(a * .25 + np.asarray(A.filter(ImageFilter.GaussianBlur(5))) / 255. * .9 * (.45 + s), 0, 1)
    return np.stack([np.asarray(L) / 255., s, np.zeros_like(a), a], -1)[::-1]      # row 0 at v = 0


def layout():
    """where things stand: (kind, seed, x, y, height, extra)"""
    r = np.random.default_rng(27)
    out = []
    near = [(-4.9, 9.2, 2.3), (-6.6, 12.4, 4.6), (-3.9, 15.8, 3.4), (-9.4, 10.6, 3.6), (-8.2, 16.4, 6.4), (-5.6, 19.5, 5.2), (-12.2, 14.6, 5.4), (-2.1, 21.5, 2.2),
            (-11.0, 20.8, 7.6), (6.9, 14.6, 1.7), (-15.2, 18.2, 6.6), (-7.0, 25.5, 6.9), (-13.0, 9.0, 4.4), (10.8, 12.6, 3.7), (12.9, 15.4, 5.0), (-3.2, 27.5, 3.9),
            (5.6, -3.8, 4.2), (8.6, -6.5, 5.4), (-6.4, -2.6, 3.9), (-9.0, 2.4, 5.2), (-3.4, -7.8, 5.0), (2.6, -9.8, 4.5), (13.4, 4.2, 4.4), (-12.4, -5.6, 6.0)]
    for i, (x, y, h) in enumerate(near):
        out.append(('spruce', 100 + i, x, y, h, 1. if math.hypot(x, y) < 19 else .5))
    # beyond some twenty-four metres the page stands pictures of our own trees (src/duel/matter.ts skyline)
    for i, (x, y, h) in enumerate([(4.35, 7.7, 1.9), (5.3, 6.5, 1.55), (5.9, 8.9, 2.3), (3.2, 9.4, 1.25), (7.6, 7.9, 2.0), (-3.2, 7.4, 1.0), (8.9, 10.6, 2.4), (1.9, 17.2, 1.4), (-5.4, 6.3, 1.5), (6.8, 2.2, 1.8)]):
        out.append(('bush', 300 + i, x, y, h, 0))
    out.append(('birch', 400, 6.7, 10.9, 6.6, 0))
    return out


def grow(kind, seed, h, q):
    return spruce(seed, h, q) if kind == 'spruce' else bush(seed, h, birch=kind == 'birch', stems=9 + seed % 8)

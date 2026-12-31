"""Both banks of the Fontanka by the chain bridge, 27 January 1837, a quarter to one: the ground under the snow, the river, the houses."""
import math
import numpy as np
from web import Web, cap, fbm, lin, noise, rot, sm
from bridge import SPAN, deck

SNOW, TRODDEN, DIRT = lin(0xe9edf3), lin(0xd6d4d0), lin(0xa89a86)
YARD = 14.                                                                          # the embankment street on the far side
ICE = -2.7
MOIKA = (-63., -43.)                                                               # where the Moika leaves the Fontanka, north of the bridge


def ruts(x, y):
    """how the way is cut by runners: -1 in a rut … and where it is trodden (0…1)"""
    d, t = 0., 0.
    for k, (x0, w, a, p) in enumerate(((1.75, .37, .22, 0.), (2.35, .37, .30, 2.1), (-1.85, .37, .25, 4.), (-2.5, .38, .18, 1.2), (1.2, .39, .5, 3.3))):
        c = x0 + a * np.sin(y * .11 + p) + .06 * noise(y * .35 + k * 9, 0 * y, 3)
        c = c + (sm(-7., -26., y) * (k - 1.6) * 2.4)                                 # on the open place they part
        for s in (-1, 1):
            e = np.abs(x - c - s * w)
            d = d - np.exp(-(e / .055) ** 2) * (.05 + .014 * noise(y * 1.7 + k, x, 4)) + np.exp(-((e - .10) / .05) ** 2) * .013
        t = np.maximum(t, np.exp(-((x - c) / .52) ** 2))
    return d, t


def threads(lo, hi, fine_lo, fine_hi, step, wide):
    """places of threads: `step` apart where he stands, growing to `wide` at the edges"""
    out = list(np.arange(fine_lo, fine_hi + 1e-6, step))
    for s, edge in ((-1, lo), (1, hi)):
        p, d = (out[0], step) if s < 0 else (out[-1], step)
        more = []
        while (p - edge) * s < 0:
            d = min(wide, d * 1.035)
            p += s * d
            more.append(p)
        out = more[::-1] + out if s < 0 else out + more
    return np.array(out)


def holes(X, Y, Z, at, turn, size, deep, kind):
    """prints pressed into a web of heights: feet and hoofs"""
    gx, gy, w = X[0], Y[:, 0], .22
    for (px, py), a, s, h in zip(at, turn, size, deep):
        b0, b1 = np.searchsorted(gx, (px - w, px + w))
        a0, a1 = np.searchsorted(gy, (py - w, py + w))
        if a1 - a0 < 2 or b1 - b0 < 2:
            continue
        x, y = X[a0:a1, b0:b1] - px, Y[a0:a1, b0:b1] - py
        u, v = x * math.cos(a) + y * math.sin(a), -x * math.sin(a) + y * math.cos(a)
        if kind == 'foot':
            r = np.minimum(np.hypot(u / .052, (v - .062) / .085), np.hypot(u / .037, (v + .098) / .044)) / s
        else:
            r = np.hypot(u / .066, v / .072) / s
        Z[a0:a1, b0:b1] += -h * (1 - sm(.75, 1.12, r)) + h * .30 * np.exp(-((r - 1.32) / .22) ** 2)


def ground(add):
    rng = np.random.default_rng(271)
    # the near place: a web fine enough for a print
    x, y = threads(-9, 10, .2, 6.6, .025, .09), threads(-19, 1.5, -14, -5.5, .025, .08)
    X, Y = np.meshgrid(x, y)
    d, t = ruts(X, Y)
    walk = np.maximum(sm(3.2, 4.1, np.abs(X)) * sm(-8.5, -6., Y), sm(5.2, 6.2, np.abs(X)))   # where people walk, not sledges
    t = t * (1 - walk)
    Z = .035 + .030 * fbm(X * .55, Y * .55, 11) + .012 * fbm(X * 2.3, Y * 2.3, 14) + .006 * fbm(X * 8, Y * 8, 17)
    bank = np.exp(-((np.abs(X) - 3.55 - .22 * noise(Y * .5, X * 0 + np.sign(X) * 3, 21)) / .33) ** 2) * sm(-11.5, -8., Y) * sm(-.6, -2.6, Y)
    Z = Z + bank * (.17 + .13 * noise(Y * .9, X * .9, 22) + .05 * noise(Y * 3.1, X * 3.1, 23)) + d * (1 - .7 * walk) - t * .022
    # stones that come out where runners and hoofs have worn the snow away
    from scipy.spatial import cKDTree
    gx_, gy_ = np.meshgrid(np.arange(-9.4, 10.6, .185), np.arange(-19.4, 2, .165))
    seeds = np.stack([gx_ + .09 * (np.arange(gx_.shape[0])[:, None] % 2) + rng.normal(0, .034, gx_.shape), gy_ + rng.normal(0, .030, gx_.shape)], -1).reshape(-1, 2)
    seeds = seeds[rng.random(len(seeds)) > .05]                                      # here and there a big one took two places
    dist, who = cKDTree(seeds).query(np.stack([X, Y], -1).reshape(-1, 2), k=2)
    near_ = (dist[:, 1] - dist[:, 0]).reshape(X.shape)
    who = who[:, 0].reshape(X.shape)
    high, sunk = rng.uniform(.55, 1.25, len(seeds))[who], rng.random(len(seeds))[who] < .10
    stone = sm(.012, .075, near_) * np.where(sunk, .25, high)
    bare = sm(.34, .62, fbm(X * .42 + 3, Y * .30, 33) + .45 * t - .1 - .5 * walk) * sm(-1.2, -3.2, Y) * (1 - bank)
    bare = np.clip(bare + .9 * sm(.22, .5, fbm(X * 1.1, Y * .7, 36)) * np.exp(-((Y + 3.0) / .8) ** 2) * (np.abs(X) < 3.6), 0, 1)
    Z = Z * (1 - bare) + bare * (.004 + .022 * stone + .008 * fbm(X * 3, Y * 3, 38))
    # prints: hoofs down the middle of a track, feet along the walk and across
    edge = np.minimum(np.minimum(X + 9, 10 - X), Y + 19)                              # it goes out into the wide web without a step
    out = sm(.9, .05, edge)
    Z = Z * (1 - out) + .045 * out
    P, A, S, H = [], [], [], []
    for x0, a, p in ((1.75, .22, 0.), (2.35, .30, 2.1), (-1.85, .25, 4.), (-2.5, .18, 1.2)):
        for yy in np.arange(-19, 1.3, .42):
            for q in (0, 1):
                P.append((x0 + a * math.sin(yy * .11 + p) + (yy < -7) * 0 + rng.normal(0, .07) + (q - .5) * .20, yy + q * .19 + rng.normal(0, .05)))
                A.append(rng.normal(0, .15)), S.append(rng.uniform(.85, 1.15)), H.append(rng.uniform(.010, .034))
    holes(X, Y, Z, P, A, S, H, 'hoof')
    Z += (.022 * np.abs(fbm(X * 1.7, Y * 1.7, 24)) + .010 * fbm(X * 6.5, Y * 6.5, 26)) * walk * (1 - bare)      # trodden and frozen, trodden again
    P, A, S, H = [], [], [], []
    for _ in range(110):                                                             # some thirty people since the snow was last swept
        side = rng.choice((-1, 1))
        px, py, a = side * rng.uniform(4.2, 5.0), rng.uniform(-19, -8), rng.choice((0, math.pi))
        if rng.random() < .55:
            px, py, a = rng.uniform(-8, 9), rng.uniform(-18, -8.5), rng.uniform(0, math.tau)
        foot, size, pace = 1, rng.uniform(.8, 1.12), rng.uniform(.58, .74)
        for k in range(44):
            u = np.array([-math.sin(a), math.cos(a)])
            v = np.array([math.cos(a), math.sin(a)])
            q = np.array([px, py]) + v * foot * rng.normal(.085, .02)
            P.append(q), A.append(a - foot * rng.normal(.16, .06)), S.append(size), H.append(rng.uniform(.006, .034))
            px, py = np.array([px, py]) + u * pace * rng.normal(1, .05)
            a += rng.normal(0, .045) - (.10 * (px - side * 4.65) * math.cos(a) * -1 if rng.random() < .5 else 0) * (py > -8)
            foot = -foot
    keep = [i for i, q in enumerate(P) if abs(q[0]) > 3.2 or q[1] < -7]
    holes(X, Y, Z, [P[i] for i in keep], [A[i] for i in keep], [S[i] for i in keep], [H[i] for i in keep], 'foot')
    dirty = np.clip(.55 * t * (.55 + .6 * fbm(X * 1.2, Y * .35, 41)) + .25 * sm(.1, .7, fbm(X * 2, Y * 2, 43)) * t, 0, 1)
    C = SNOW + (TRODDEN - SNOW) * np.clip(t + .55 * walk, 0, 1)[..., None] + (DIRT - TRODDEN) * dirty[..., None] * .75
    pebble = (rng.normal(0, 1, (len(seeds), 1)) * .22 + rng.normal(0, .07, (len(seeds), 3)))[who]
    G = lin(0x6d6660) * np.clip(1 + pebble, .5, 1.6) * (1 + .12 * fbm(X * 14, Y * 14, 55))[..., None]
    stone = np.clip(stone, 0, 1)
    C = C * (1 - (bare * stone)[..., None]) + G * (bare * stone)[..., None]
    C = C * (1 - .28 * (bare * (1 - stone))[..., None] * np.array([1, 1.05, 1.15]))
    w = Web('snow')
    w.grid(np.stack([X, Y, Z], -1), c=C.reshape(-1, 3))
    add('ground-near', w)
    near = (X, Y, Z)
    gx, gy = x, y
    f = lambda px, py: float(near[2][min(len(gy) - 1, np.searchsorted(gy, py)), min(len(gx) - 1, np.searchsorted(gx, px))])
    # the way over the bridge and both banks further off
    w = Web('snow')
    x, y = np.arange(-5.2, 5.21, .08), np.concatenate([np.arange(1.4, 14, .10), np.arange(14, SPAN + 1, .22)])
    X, Y = np.meshgrid(x, y)
    d, t = ruts(X, Y)
    side = sm(3.6, 4.0, np.abs(X))
    Z = deck(Y) + .035 + .022 * fbm(X * .8, Y * .5, 11) + .010 * fbm(X * 3, Y * 2, 14) + d * .8 * (1 - side) - t * .02 + .05 * np.exp(-((np.abs(X) - 3.6) / .25) ** 2) * (1 + noise(Y, X, 5)) + .05 * np.exp(-(X / .3) ** 2)
    dirty = np.clip(.5 * t * (.6 + .6 * fbm(X * 1.2, Y * .3, 41)), 0, 1)
    C = SNOW + (TRODDEN - SNOW) * np.clip(t + .5 * side, 0, 1)[..., None] + (DIRT - TRODDEN) * dirty[..., None] * .7
    w.grid(np.stack([X, Y, Z], -1), c=C.reshape(-1, 3))
    def sheet(x0, x1, y0, y1, step, h, seed, shade=0., track=False, road=False):
        X, Y = np.meshgrid(np.linspace(x0, x1, int((x1 - x0) / (.11 if road else step)) + 2), np.linspace(y0, y1, int((y1 - y0) / step) + 2))
        Z = h + .05 * fbm(X * .22, Y * .22, seed) + .02 * fbm(X * .9, Y * .9, seed + 3)
        C = np.broadcast_to(SNOW + (TRODDEN - SNOW) * shade, X.shape + (3,)).copy()
        if road:                                                                    # the ruts go on to the west
            d, t = ruts(X, Y)
            Z, C = Z * .5 + h * .5 + d * .8 - t * .015, C + (TRODDEN - C) * t[..., None] + (DIRT - TRODDEN) * (.32 * t * (.6 + .6 * fbm(X * 1.2, Y * .3, 41)))[..., None]
        for lo_, q in ((x0, X - x0), (x1, x1 - X), (y0, Y - y0), (y1, y1 - Y)):       # the edges dive a little, so that no seam is seen
            Z = Z - .05 * sm(step * 1.2, 0, q) * (h > -1)
        if track:
            r = np.zeros_like(X)
            for k in range(6):                                                     # paths over the ice and the street: people cut corners
                a, b = rng.uniform(y0, y1), rng.uniform(y0, y1)
                c = a + (b - a) * (X - x0) / (x1 - x0) + 1.3 * noise(X * .12, X * 0 + k, 60)
                r = np.maximum(r, np.exp(-((Y - c) / .35) ** 2))
            Z, C = Z - r * .05, C + (TRODDEN - C) * r[..., None] + (DIRT - TRODDEN) * r[..., None] * .18
        w.grid(np.stack([X, Y, Z], -1), c=C.reshape(-1, 3))
    sheet(MOIKA[1], -8.1, -30, .0, .6, .05, 71, .3, True), sheet(9.1, 60, -30, .0, .6, .05, 73, .3, True), sheet(-9.4, 10.4, -60, -18.2, .45, .040, 74, .4, True, True)
    sheet(MOIKA[1], -8.2, -300, -28.6, 1.8, .045, 81, .5), sheet(-9.4, 10.4, -300, -59.0, 1.2, .040, 88, .4, False, True), sheet(-9.3, 230, -300, -58.6, 2.6, .045, 82, .4), sheet(9.0, 230, -60, -28.6, 1.8, .045, 83, .4), sheet(58.6, 230, -30, .0, 1.8, .045, 84, .3)
    sheet(-230, MOIKA[0], -300, .0, 2.4, .12, 85, .0), sheet(MOIKA[0], MOIKA[1], -300, 1.4, 1.2, ICE + .05, 86, .0, True)
    sheet(-190, 190, 1.2, SPAN - 1.2, .8, ICE + .05, 75, .0, True)
    sheet(-190, 190, SPAN + .3, SPAN + YARD + 3, 1.0, .05, 77, .45, True), sheet(-19, 13.8, SPAN + YARD, 330, 1.6, .05, 79, .55)
    add('ground-far', w)
    g = Web('granite', 0x9a8c84, False)
    for y0, s in ((.95, -1), (SPAN - .95, 1)):                                      # the walls of the river, course over course
        for k in range(5):
            z1, z0 = .02 - k * .55, .02 - (k + 1) * .55
            for i, x0 in enumerate(np.arange(-150 - .6 * (k % 2), 150, 1.7)):
                if s < 0 and MOIKA[0] - 1 < x0 < MOIKA[1] - .5:
                    continue
                q = float(noise(x0 * 3.1, k * 5.3 + y0, 80))
                g.box((x0 + .008, min(y0, y0 + s * .5), z0 + .008), (x0 + 1.69, max(y0, y0 + s * .5) + 0 * q, z1), c=lin(0x93867f) * (1 + .22 * q))
    add('ground-walls', g)
    lumps = Web('snow', 0xe6eaf1)                                                    # what the shovels threw up breaks into clods
    for _ in range(620):
        side = rng.choice((-1, 1))
        px, py = (side * (3.55 + rng.normal(0, .42)), rng.uniform(-11, -.8)) if rng.random() < .7 else (rng.uniform(-8.5, 9.5), rng.uniform(-18, -.8))
        r = .010 + .036 * rng.random() ** 4
        lumps.ball((px, py, f(px, py) + r * .2), r * rng.uniform(.6, 1.35, 3) * [1, 1, .7], 6, R=rot(rng.uniform(0, 3)))
    add('ground-lumps', lumps)
    bits = Web('straw', 0x9c7f3e)                                                   # what horses leave behind and what falls off a cart
    for cx, cy, n, sp in ((1.9, -13.2, 80, .5), (-1.6, -4.6, 60, .6), (2.9, -2.1, 40, .45), (-3.4, -10.5, 70, .7)):
        for _ in range(n):
            px, py, a, l = cx + rng.normal(0, sp), cy + rng.normal(0, sp * 1.5), rng.uniform(0, math.pi), rng.uniform(.03, .15)
            z = f(px, py) + .006
            bits.rod((px, py, z), (px + math.cos(a) * l, py + math.sin(a) * l, z + rng.uniform(-.002, .012)), .0018, 4, c=lin(0x9c7f3e) * rng.uniform(.6, 1.2))
    add('ground-straw', bits)
    dung = Web('straw', 0x4a3a22)
    for cx, cy, n in ((-2.1, -7.4, 15), (2.1, -15.0, 11), (-1.4, -13.1, 6)):          # dropped by a horse on the move, then run over
        for i in range(n):
            q = i / n
            px, py = cx + rng.normal(0, .10) + .05 * q, cy + (q - .5) * .75 + rng.normal(0, .07)
            r = rng.uniform(.020, .040) * np.array([1, rng.uniform(.8, 1.4), rng.uniform(.45, .85)])
            if rng.random() < .30:
                r = r * [1.7, 1.6, .28]                                              # flattened by a runner
            u, v = np.meshgrid(np.linspace(0, math.tau, 13), np.linspace(-1.45, 1.45, 8))
            k = 1 + .30 * fbm(np.cos(u) * 1.7 + i * 3.1, np.sin(u) * 1.7 + v * 1.4 + cx, 44)
            P = np.stack([np.cos(v) * np.cos(u) * r[0] * k, np.cos(v) * np.sin(u) * r[1] * k, np.sin(v) * r[2] * k], -1) @ rot(rng.uniform(0, 3)).T
            dung.grid(P + [px, py, f(px, py) + r[2] * .55], c=lin(0x4a3a22) * rng.uniform(.6, 1.25) * [1, rng.uniform(.92, 1.05), .9])
            for _ in range(5):
                a = rng.uniform(0, math.pi)
                x_, y_ = px + rng.normal(0, .06), py + rng.normal(0, .06)
                dung.rod((x_, y_, f(x_, y_) + .005), (x_ + math.cos(a) * .04, y_ + math.sin(a) * .04, f(x_, y_) + .012), .0014, 3, c=lin(0x86703c) * rng.uniform(.6, 1.1))
    add('ground-dung', dung)
    return f


def house(add, name, at, turn, w, d, floors, colour, trim=0xe8e4d8, roof=0x5a3f36, axes=None, ground_h=3.4, h=3.3, attic=0., arch=(), gable=False, seed=0, fine=True, portico=False, sign=0):
    """a house of Alexander's and Nicholas's Petersburg, its face along local x (0…w) looking to -y; at: its left near corner"""
    R = rot(turn)
    at = np.array([at[0], at[1], 0.])
    wall, white, pane, snow, tin, iron = Web('plaster', colour, False), Web('plaster', trim, False), Web('pane', 0x27303a, False), Web('snow', 0xe9edf3), Web('iron', roof, False), Web('iron', 0x23262a)
    H = ground_h + h * (floors - 1) + attic
    n = axes or max(3, int(w / 2.7))
    cell = w / n
    rng = np.random.default_rng(seed + 400)
    ww = 1.12
    for side, L in ((0, w), (1, d), (2, d)):                                        # the face and both ends
        S = {0: np.eye(3), 1: rot(math.pi / 2), 2: rot(-math.pi / 2)}[side]
        o = {0: np.zeros(3), 1: np.array([w, 0, 0]), 2: np.array([0, d, 0])}[side]
        m = max(2, int(round(L / cell)))
        c = L / m
        b = lambda web, lo, hi, col=None: web.box(lo, hi, col, R=R @ S, at=at + R @ o)
        for f in range(floors):
            z0 = 0 if f == 0 else ground_h + (f - 1) * h
            z1 = ground_h + f * h if f < floors - 1 else H
            wh = {0: 1.65}.get(f, 2.05 if f == 1 and floors > 2 else 1.55)
            s0 = z0 + (1.15 if f == 0 else .85)
            for i in range(m):
                x = i * c
                door = f == 0 and side == 0 and i in arch
                a0, a1, t0, t1 = x + (c - ww) / 2, x + (c + ww) / 2, s0, s0 + wh
                if door:
                    a0, a1, t0, t1 = x + c / 2 - 1.45, x + c / 2 + 1.45, 0, min(ground_h - .35, 3.3)
                b(wall, (x, 0, z0), (a0, .3, z1)), b(wall, (a1, 0, z0), (x + c, .3, z1)), b(wall, (a0, 0, t1), (a1, .3, z1))
                if t0 > z0:
                    b(wall, (a0, 0, z0), (a1, .3, t0))
                dark = 1 + .5 * rng.uniform(-1, 1)
                if door:
                    b(pane, (a0, .26, 0), (a1, .30, t1), lin(0x3b2c1e))
                    for q in (.0, .5):
                        b(white, (a0 + .12 + q * 2.8, .22, .15), (a0 + 1.28 + q * 2.8, .27, t1 - .2), lin(0x4a3826))
                    continue
                b(pane, (a0, .20, t0), (a1, .22, t1), lin(0x27303a) * dark)
                q = rng.random()                                                    # nobody's windows are alike: curtains, a blind half down, a vent left open
                if q < .34:
                    for u in (0, 1):
                        k = rng.uniform(.16, .36)
                        b(white, (a0 + u * (ww - k), .185, t0 + .05), (a0 + u * (ww - k) + k, .199, t1), lin(0xc9c2b0) * rng.uniform(.6, 1))
                elif q < .50:
                    b(white, (a0, .185, t1 - wh * rng.uniform(.2, .7)), (a1, .199, t1), lin(rng.choice((0xd9d2bd, 0x8f9d86, 0xb98f6d))))
                elif q < .56:
                    b(white, (a0 - .55, -.03, t0), (a0 - .02, .0, t1), lin(0x5d6b58)), b(white, (a1 + .02, -.03, t0), (a1 + .55, .0, t1), lin(0x5d6b58))
                if fine and f == 1 and floors > 2 and i % 2 == 0 and side == 0:      # every other window of the best floor under a little gable
                    m_ = (a0 + a1) / 2
                    for q_ in range(5):
                        b(white, (m_ - .72 + q_ * .144, -.14, t1 + .26 + q_ * .055), (m_ + .72 - q_ * .144, .05, t1 + .26 + (q_ + 1) * .055))
                if fine:
                    b(white, ((a0 + a1) / 2 - .09, -.05, t1 - .02), ((a0 + a1) / 2 + .09, .05, t1 + .20))
                    fr = lin(0xd8d3c4)
                    for u in (a0, a1 - .07, (a0 + a1) / 2 - .025):
                        b(white, (u, .13, t0), (u + (.07 if u != (a0 + a1) / 2 - .025 else .05), .20, t1), fr)
                    for v in (t0, t1 - .07, t0 + wh * .62):
                        b(white, (a0, .13, v), (a1, .20, v + .06), fr)
                    b(white, (a0 - .08, -.10, t0 - .10), (a1 + .08, .1, t0))
                    b(snow, (a0 - .06, -.09, t0), (a1 + .06, .12, t0 + .05 + .03 * rng.random()))
                    if f == 1 and floors > 1:                                       # the best floor has shelves over its windows
                        b(white, (a0 - .16, -.16, t1 + .16), (a1 + .16, .05, t1 + .26)), b(snow, (a0 - .14, -.15, t1 + .26), (a1 + .14, .05, t1 + .32))
        b(white, (-.05, -.06, ground_h - .16), (L + .05, .02, ground_h - .02)) if floors > 1 else None
        b(wall, (0, -.05, 0), (L, .0, .62), lin(0x8e867c))
        if fine:
            for z in np.arange(.95, ground_h - .3, .42):                            # the ground floor laid in courses
                b(white, (0, -.018, z), (L, .006, z + .34), lin(colour) * 1.04) if False else b(wall, (0, -.004, z), (L, .012, z + .035), lin(colour) * .52)
            for x in (0, L - .5):                                                   # corner stones
                for k_, z in enumerate(np.arange(.62, H - .5, .46)):
                    b(white, (x if x else 0, -.045, z), (x + (.5 if k_ % 2 else .34) if x == 0 else L, .02, z + .42)) if x == 0 else b(white, (L - (.5 if k_ % 2 else .34), -.045, z), (L, .02, z + .42))
            for i in range(int(L / .42)):                                           # teeth under the cornice
                b(white, (i * .42 + .1, -.20, H - .02), (i * .42 + .30, .0, H + .10))
        for z, o_ in ((H - .16, .10), (H, .24), (H + .12, .40)):
            b(white, (-o_, -o_, z), (L + o_, .05, z + .13))
        for x in np.linspace(.3, L - .3, 2 if portico and side == 0 else max(2, int(L / 9) + 1)):                   # spouts
            e = at + R @ (o + S @ np.array([x, -.12, 0]))
            iron.tube([e + [0, 0, H - .05], e + [0, 0, .35]], .055, 7)
            iron.tube([e + [0, 0, .35], e + (R @ S) @ np.array([0, -.22, .12])], .06, 7)
    b = lambda web, lo, hi, col=None: web.box(lo, hi, col, R=R, at=at)
    if portico:                                                                     # four pilasters and a gable in the middle of the face
        c0 = (n // 2 - 1) * cell - .0
        for i in range(4):
            x = c0 + i * cell
            b(white, (x - .24, -.16, ground_h), (x + .24, .02, H - .1)), b(white, (x - .32, -.22, ground_h), (x + .32, .02, ground_h + .22)), b(white, (x - .32, -.22, H - .42), (x + .32, .02, H - .1))
        a_, b_, t_ = (c0 - .6, H + .25), (c0 + 3 * cell + .6, H + .25), (c0 + 1.5 * cell, H + 2.0)
        for y0_, k_ in ((-.22, .82), (-.36, 1.)):                                    # its field, and the frame that stands out round it
            g = lambda q: np.array([(t_[0] + (q[0] - t_[0]) * k_, y_, H + .25 + (q[1] - H - .25) * k_) for y_ in (y0_, .6)])
            A_, B_, C_ = g(a_), g(b_), g(t_)
            (wall if k_ < 1 else white).add(np.concatenate([A_, B_, C_]) @ R.T + at, [[0, 2, 4, 4], [0, 1, 5, 4], [3, 2, 4, 5]] if k_ < 1 else [[0, 1, 5, 4], [3, 2, 4, 5], [1, 0, 2, 3]])
        for u_, v_ in ((a_, t_), (t_, b_), (a_, b_)):
            white.tube(np.array([(u_[0], -.36, u_[1]), (v_[0], -.36, v_[1])]) @ R.T + at, .13, 6)
        snow.tube(np.array([(a_[0], -.1, a_[1] + .16), (t_[0], -.1, t_[1] + .16), (b_[0], -.1, b_[1] + .16)]) @ R.T + at, [.10, .16, .10], 7)
    for i in arch if fine else ():                                                  # a porch: steps, an iron roof on brackets, a lamp
        m_ = (i + .5) * cell
        for k_ in range(2):
            b(white, (m_ - 1.5 + .12 * k_, -1.1 + .4 * k_, 0), (m_ + 1.5 - .12 * k_, 0, .14 * (k_ + 1)), lin(0x9a8f86))
        b(tin, (m_ - 1.75, -1.35, ground_h - .02), (m_ + 1.75, .0, ground_h + .05)), b(snow, (m_ - 1.72, -1.32, ground_h + .05), (m_ + 1.72, -.02, ground_h + .15))
        for sx in (-1, 1):
            P_ = np.array([(m_ + sx * 1.6, 0, ground_h - .9), (m_ + sx * 1.6, -.5, ground_h - .35), (m_ + sx * 1.6, -1.2, ground_h - .04)])
            iron.tube(P_ @ R.T + at, .028, 6)
    if sign:                                                                        # a baker lives here: a gilt pretzel, as bakers hung it, and a board under the window
        x, z = (sign + .5) * cell - cell / 2, ground_h - .55
        gold = Web('gilt', 0xc08a30)
        t_ = np.linspace(0, math.tau, 60)
        P_ = np.stack([x + .30 * np.sin(t_) * (1 + .0 * t_), np.full(60, -.75), z - .42 + .30 * np.cos(t_)], 1)
        gold.tube(P_ @ R.T + at, .045, 8, True)
        for sx in (-1, 1):
            q_ = np.array([(x + sx * .27, -.75, z - .30), (x + sx * .02, -.71, z - .50), (x - sx * .16, -.75, z - .67)])
            gold.tube(q_ @ R.T + at, .038, 8)
        iron.tube(np.array([(x, 0, z + .12), (x, -.75, z + .12), (x, -.75, z - .12)]) @ R.T + at, .018, 6)
        b(white, (x - 1.25, -.06, ground_h - .52), (x + 1.25 - .0, -.01, ground_h - .20), lin(0x2f4a3c))
        add(f'house-{name}-sign', gold)
    b(wall, (.31, .31, 0), (w - .31, d - .31, H))
    e, rise = .42, min(w, d) * .24
    ridge = [(d / 2 + .0, d / 2), (w - d / 2, d / 2)] if w > d else [(w / 2, w / 2), (w / 2, d - w / 2)]
    if gable:
        ridge = [(-.2, d / 2), (w + .2, d / 2)]
    z = H + .25
    P = np.array([(-e, -e, z), (w + e, -e, z), (w + e, d + e, z), (-e, d + e, z), (*ridge[0], z + rise), (*ridge[1], z + rise)])
    f = [[0, 1, 5, 4], [2, 3, 4, 5], [1, 2, 5, 5], [3, 0, 4, 4]] if w > d else [[0, 1, 4, 4], [1, 2, 5, 4], [2, 3, 5, 5], [3, 0, 4, 5]]
    for q in f:                                                                     # snow on the roof, thin near the ridge and over the warm garret
        a, b1, c1, d1 = P[q]
        u, v = np.meshgrid(np.linspace(0, 1, 40), np.linspace(0, 1, 14))
        S = ((a * (1 - u[..., None]) + b1 * u[..., None]) * (1 - v[..., None]) + (d1 * (1 - u[..., None]) + c1 * u[..., None]) * v[..., None])
        t = .13 + .05 * fbm(u * 9 + seed, v * 4, 91)
        slid = sm(.35, .6, fbm(u * 5 + seed * 3, v * 1.6, 95))                       # where it has slid off the iron is seen
        S[..., 2] += t * (1 - slid) - .02
        C = lin(0xe9edf3) * (1 - slid[..., None]) + lin(roof) * slid[..., None]
        snow.grid(S @ R.T + at, c=C.reshape(-1, 3))
    for k in range(max(2, int(w / 9))):                                             # chimneys, most of them smoking on such a day
        x, y = (k + .5 + rng.uniform(-.25, .25)) * w / max(2, int(w / 9)), d * rng.uniform(.4, .62)
        zz = H + rise * .72
        b(wall, (x - .38, y - .28, H), (x + .38, y + .28, zz + 1.0 + rng.uniform(0, .5)), lin(0xb8aa98))
        b(snow, (x - .42, y - .32, zz + 1.25), (x + .42, y + .32, zz + 1.36))
    for q in (wall, white, pane, snow, tin, iron):
        if q.n:
            add(f'house-{name}-{q.mat}{"" if q is not white else "-trim"}', q)


def church(add, x, y):
    """St Panteleimon's, 1735–39: seen over the roofs as the sheet shows it, a bell tower with a spire and a domed drum"""
    wall, white, tin, gilt, pane = Web('plaster', 0xd9b778, False), Web('plaster', 0xe9e4d6, False), Web('iron', 0x4f5a58), Web('gilt', 0xb8842c), Web('pane', 0x1d242b, False)
    for z0, z1, r in ((0, 11, 3.3), (11, 17.5, 2.9), (17.5, 22, 2.3)):
        wall.box((x - r, y - r, z0), (x + r, y + r, z1))
        for sx in (-1, 1):
            for sy in (-1, 1):
                white.box((x + sx * r - .32, y + sy * r - .32, z0), (x + sx * r + .32, y + sy * r + .32, z1))
        white.box((x - r - .45, y - r - .45, z1 - .35), (x + r + .45, y + r + .45, z1 + .1))
        pane.box((x - .75, y - r - .03, z0 + (z1 - z0) * .28), (x + .75, y - r + .1, z0 + (z1 - z0) * .75))
    tin.lathe((x, y, 0), [(2.6, 22), (2.5, 22.8), (1.5, 24), (.95, 24.6), (.95, 25.6), (1.1, 25.8), (.5, 27), (.12, 33), (.05, 34)], 8)
    gilt.ball((x, y, 34.2), .3, 10), gilt.box((x - .05, y - .05, 34.4), (x + .05, y + .05, 36)), gilt.box((x - .5, y - .05, 35.3), (x + .5, y + .05, 35.42))
    X, Y = x - 1, y + 21
    wall.box((X - 7, Y - 13, 0), (X + 7, Y + 9, 10.5)), white.box((X - 7.5, Y - 13.5, 10.2), (X + 7.5, Y + 9.5, 10.8))
    wall.lathe((X, Y, 0), [(4.4, 10), (4.4, 16.5)], 8), white.lathe((X, Y, 0), [(4.9, 16.3), (4.9, 16.9), (4.4, 17)], 8)
    tin.lathe((X, Y, 0), [(4.8, 16.9), (4.9, 18.2), (4.2, 20.4), (2.4, 22.2), (1.0, 22.9), (.8, 25.2), (1.1, 25.6), (.75, 26.6), (.1, 27.3)], 16)
    gilt.box((X - .06, Y - .06, 27.2), (X + .06, Y + .06, 29.3)), gilt.box((X - .55, Y - .06, 28.4), (X + .55, Y + .06, 28.54))
    for i in range(8):
        a = (i + .5) / 8 * math.tau
        pane.box((-.5, 4.0, 12), (.5, 4.12, 15.2), R=rot(a), at=(X, Y, 0))
    for q in (wall, white, tin, gilt, pane):
        add('church-' + q.mat + ('-trim' if q is white else ''), q)


def lamp(iron, glass, snow, x, y):
    """an oil lamp on a wooden post"""
    n = 26
    iron.box((x - .085, y - .085, 0), (x + .085, y + .085, n * .13), c=lin(0x4c4a40), top=(.86, .86))
    iron.box((x - .13, y - .13, 0), (x + .13, y + .13, .25), c=lin(0x23262a))
    z = n * .13
    q = [(x + sx * r, y + sy * r, z + h) for r, h in ((.12, .02), (.20, .42)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    for i in range(4):
        j = (i + 1) % 4
        iron.rod(q[i], q[i + 4], .011, 5, c=lin(0x23262a)), iron.rod(q[i + 4], q[j + 4], .013, 5, c=lin(0x23262a))
        glass.add([q[i], q[j], q[j + 4], q[i + 4]], [[0, 1, 2, 3]])
    iron.lathe((x, y, z), [(.30, .42), (.10, .60), (.10, .66), (.05, .72), (0, .74)], 8, c=lin(0x23262a))
    snow.lathe((x, y, z), [(.31, .44), (.20, .57), (.07, .67)], 8)


import far
from west import west


def build(add):
    west(add, house, MOIKA, ICE)
    f = ground(add)
    Y0 = SPAN + YARD
    house(add, 'salt', (-19 - 62, Y0), 0, 62, 17, 2, 0xd8b45f, ground_h=3.2, h=2.9, axes=23, seed=1, arch=(6, 17))        # the Salt Town's stores: long, low, yellow
    house(add, 'salt-b', (-19, Y0 + 17), math.pi / 2, 74, 16, 2, 0xd2ae5c, ground_h=3.2, h=2.9, axes=27, seed=2)
    house(add, 'blue', (13.8, Y0), 0, 21, 14, 3, 0xa9b9bd, axes=7, seed=3, arch=(3,), portico=True)
    house(add, 'yellow', (36.5, Y0 + .4), 0, 24, 13, 2, 0xd9c07a, axes=8, seed=4, arch=(5,), sign=2)
    house(add, 'grey', (62.5, Y0), 0, 30, 14, 3, 0xc7bba4, axes=10, seed=5, arch=(4,))
    k = Y0 + 14
    for i, (w, fl, c) in enumerate(((22, 3, 0xcdbb93), (17, 2, 0xc99f8a), (26, 3, 0xd6cdb4), (20, 3, 0xb9b89a), (30, 3, 0xd3bd85))):
        house(add, f'right{i}', (13.8, k + w), -math.pi / 2, w, 13, fl, c, seed=10 + i, arch=(1,), fine=i < 2)
        k += w + (.0 if i % 2 else 3.4)
    right, k = k + 2, Y0 + 17 + 74 + 40
    for i, (w, fl, c) in enumerate(((24, 3, 0xcfc3a6), (28, 3, 0xc7a878))):
        house(add, f'left{i}', (-19, k), math.pi / 2, w, 13, fl, c, seed=20 + i, fine=False)
        k += w
    house(add, 'end', (-19, k), math.pi / 2, 26, 14, 3, 0xd8cfb8, seed=30, fine=False)                              # (it stood across the street, where the cathedral is seen)
    far.build(add, (right, k + 26))
    for i, (x, w, fl, c) in enumerate(((-112, 29, 3, 0xcfbf9c), (-146, 32, 3, 0xb7b9a8), (-190, 42, 2, 0xd3b06a), (96, 26, 3, 0xd8c79a), (124, 34, 3, 0xc4a68c), (160, 30, 2, 0xd9ccb0))):
        house(add, f'bank{i}', (x, Y0 + (i % 3) * .5), 0, w, 14, fl, c, seed=40 + i, arch=(2,), fine=False)
    church(add, -25.5, Y0 + 17 + 74 + 9)
    iron, glass, snow = Web('paint', 0x23262a, False), Web('glass', 0xaebfc4, False), Web('snow', 0xe9edf3)
    for x, y in ((-8.6, -2.6), (9.3, -2.2), (-8.4, SPAN + 2.6), (8.8, SPAN + 2.4), (-17, SPAN + 34), (12.4, SPAN + 40), (-17, SPAN + 66), (12.4, SPAN + 74), (30, SPAN + 2.4), (-33, SPAN + 2.6)):
        lamp(iron, glass, snow, x, y)
    add('lamp-posts', iron), add('lamp-glass', glass), add('lamp-snow', snow)
    return f

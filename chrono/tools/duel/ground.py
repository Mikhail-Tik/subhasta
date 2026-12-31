"""The snow: one height for every place (metres, z up, the viewer's feet near the origin, +y ahead). Knee-deep, wind-packed in long low
drifts; the trodden way twenty steps by an arshin with torn lips, thrown clods and prints of four men; what lies or sits there presses it."""
import math
import numpy as np

DEEP = .47
WAY = (np.array([.62, -.35]), np.array([-1.62, 13.55]))          # the trodden strip, end to end: 14 m
COAT = np.array([.90, 3.42])
D = (WAY[1] - WAY[0]) / np.linalg.norm(WAY[1] - WAY[0])
N = np.array([D[1], -D[0]])


def _hash(ix, iy, s):
    h = (ix * 374761393 + iy * 668265263 + s * 1274126177) & 0xffffffff
    h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff
    return ((h ^ (h >> 16)) & 0xffffff) / 0xffffff


def noise(x, y, s=0):
    """value noise, -1…1, smooth"""
    ix, iy = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64)
    fx, fy = x - ix, y - iy
    fx, fy = fx ** 3 * (fx * (fx * 6 - 15) + 10), fy ** 3 * (fy * (fy * 6 - 15) + 10)
    a, b, c, d = _hash(ix, iy, s), _hash(ix + 1, iy, s), _hash(ix, iy + 1, s), _hash(ix + 1, iy + 1, s)
    return ((a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy) * 2 - 1


def fbm(x, y, s=0, n=4, g=.5):
    r, a, t = 0, 1, 0
    for k in range(n):
        ca, sa = math.cos(.6 * k + 1), math.sin(.6 * k + 1)
        r = r + a * noise((x * ca - y * sa) * 2 ** k + 17 * k, (x * sa + y * ca) * 2 ** k - 9 * k, s + k)
        t += a
        a *= g
    return r / t


sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def along(x, y):
    px, py = x - WAY[0][0], y - WAY[0][1]
    return px * D[0] + py * D[1], px * N[0] + py * N[1]


def drifts(x, y):
    """the lie of the snow before anyone came. The wind is from the left and ahead (north-west): long low waves, scoured backs, small ripples"""
    wx, wy = x * .80 + y * .60, -x * .60 + y * .80            # wx along the wind
    bend = 1.4 * noise(wx * .11, wy * .16, 3)
    h = .17 * fbm(wx * .10 + 3, wy * .19 + bend, 11, 3)
    w = fbm(wx * .34, wy * .62 + bend, 21, 3)
    h = h + .085 * (1 - np.abs(w)) ** 2.2 - .03                    # crests sharper than the hollows
    far = np.hypot(x, y)
    z = noise(wx * 1.9 + 2.2 * noise(wx * .7, wy * .5, 41), wy * .75, 42)        # sastrugi across the wind, in patches only
    patch = sm(-.1, .55, noise(x * .23 + 5, y * .27, 43))
    h = h + .013 * z * patch * np.exp(-far / 40)
    h = h + .0045 * fbm(x * 5.1, y * 4.7, 51, 3) * np.exp(-far / 18)
    # the great drift by the bushes, where he sits
    d = np.hypot((x - 2.75) * .62 + (y - 5.35) * .30, (y - 5.35) * .95 - (x - 2.75) * .22)
    h = h + .40 * np.exp(-(d / .82) ** 2) * (1 + .14 * noise(x * 1.3, y * 1.7, 61))
    # the land beyond: a field that falls a little and rises to the far wood
    return h - .35 * sm(16, 60, y) + .9 * sm(70, 190, far)


rng = np.random.default_rng(1837)


LATER = set()                                                     # the prints made while the coat was laid down


def _prints():
    """(x, y, way, depth, long, wide, drag, whose): walking to and fro on the strip, stepping off it, the ways to the coats and to the drift"""
    P = []
    L = 14.
    for who, (size, n) in enumerate(((.295, 4), (.285, 3), (.30, 3))):
        for k in range(n):
            s, up, side = rng.uniform(0, .5), 1 if k % 2 else -1, rng.choice([-1, 1])
            s = s if up > 0 else L - s
            lane = rng.uniform(-.17, .17)
            while 0 <= s <= L:
                P.append((s, lane + side * rng.uniform(.06, .13), up, rng.uniform(.2, 1), size * rng.uniform(.96, 1.05), rng.uniform(.10, .115), rng.uniform(0, .7), rng.normal() * 11))
                side = -side
                s += up * rng.uniform(.46, .72)
    out = []
    for s, l, up, dep, lo, wi, dr, tw in P:
        p = WAY[0] + D * s + N * l
        out.append((p[0], p[1], math.atan2(D[1] * up, D[0] * up) + math.radians(tw), .018 + .03 * dep, lo, wi, dr, 0))
    # deep holes in the whole snow: each foot goes down to the ground nearly, the heel drags on the way in, the toe throws on the way out
    def trail(pts, size, depth, gait=.62, seed=0):
        r = np.random.default_rng(seed)
        pts = [np.array(p, float) for p in pts]
        seg = [np.linalg.norm(b - a) for a, b in zip(pts, pts[1:])]
        s, side, tot = .1, 1, sum(seg)
        while s < tot:
            q, k = s, 0
            while k < len(seg) - 1 and q > seg[k]:
                q -= seg[k]
                k += 1
            d = (pts[k + 1] - pts[k]) / seg[k]
            n = np.array([-d[1], d[0]])
            p = pts[k] + d * q + n * side * r.uniform(.09, .16)
            out.append((p[0], p[1], math.atan2(d[1], d[0]) + r.normal() * .14 - side * .1, depth * r.uniform(.72, 1.08), size * r.uniform(.95, 1.08), r.uniform(.115, .14), r.uniform(.5, 1.6), 1))
            side = -side
            s += gait * r.uniform(.82, 1.15)
    trail([(3.9, -1.8), (3.0, .6), (2.75, 2.5), (2.62, 4.15)], .285, .30, .58, 5)                                 # to the drift, he alone
    trail([(1.9, -2.6), (1.05, -.9), (.75, -.2)], .30, .27, .62, 6)
    trail([(7.8, 9.4), (4.6, 10.6), (1.6, 11.7), (-1.0, 12.2)], .30, .31, .66, 7)                                  # from the road to the far end: two men in one track, nearly
    trail([(8.0, 9.9), (4.4, 10.9), (1.4, 12.2), (-1.25, 12.9)], .295, .29, .70, 8)
    LATER.update(range(len(out), len(out) + 9))
    n = len(out)
    trail([(.42, 1.0), (.98, 1.65), (1.75, 2.15)], .30, .25, .5, 9)                                   # round the coat
    LATER.intersection_update(range(n, len(out)))
    trail([(-1.5, 9.9), (-2.2, 10.7), (-1.9, 11.6)], .29, .28, .55, 10)
    return out


PRINTS = _prints()
# lumps thrown out of the way and crumbled in it: (place, half its size); the page sets them on the snow
CLODS = [(WAY[0] + D * rng.uniform(-.1, 14.1) + N * rng.choice([-1, 1]) * (.36 + abs(rng.normal()) * .17), rng.uniform(.006, .022) * (1 if rng.random() < .9 else 1.8)) for _ in range(1300)]
CLODS += [(WAY[0] + D * rng.uniform(0, 14) + N * rng.normal() * .16, rng.uniform(.004, .013)) for _ in range(900)]


def height(x, y, fine=True, way=True):
    """way=False: as they found it. Only the far end is begun and nobody has gone round the coat yet"""
    x, y = np.asarray(x, float), np.asarray(y, float)
    h0 = drifts(x, y)
    h = h0.copy()
    s, l = along(x, y)
    # the strip: its edges wander, its ends are ragged; the walls stand steep where the crust broke and slump where it was loose
    edge = .355 + .055 * noise(s * 1.3, 0 * s + np.sign(l) * 3, 71) + .035 * noise(s * 4.1, np.sign(l) * 5 + 0 * s, 72) + .014 * noise(s * 8.5, l * 7, 73)
    begun = 1. if way else sm(11.0, 11.7, s + .25 * noise(l * 5, 0 * l, 77))
    ends = begun * sm(-.22, .10, s + .12 * noise(l * 6, 0 * l, 74)) * sm(14.22, 13.9, s + .12 * noise(l * 6, 0 * l + 9, 75))
    soft = .035 + .055 * (noise(s * 1.9, np.sign(l) * 7 + 0 * s, 76) * .5 + .5)
    inn = sm(edge + soft, edge - soft, np.abs(l)) * ends
    # trodden snow is pressed, not torn: broad soft humps; the crumbs on it are the page's own (src/duel/snow.ts)
    bottom = .15 + .026 * fbm(s * 1.7, l * 3.1, 81, 2) + .009 * fbm(x * 5, y * 5, 82, 2) + .10 * np.exp(-((np.abs(l) - .30) / .10) ** 2) * (noise(s * 3.3, np.sign(l) * 2 + 0 * s, 83) > .1) * .35
    floor = np.minimum(h0, h0 - DEEP + bottom + .5 * (drifts(WAY[0][0] + D[0] * s, WAY[0][1] + D[1] * s) - h0))
    berm = .055 * np.exp(-((np.abs(l) - edge - .10) / .085) ** 2) * ends * (.45 + .8 * (noise(s * 2.3, np.sign(l) * 4 + 0 * s, 84) * .5 + .5)) * (1 + .4 * noise(x * 8, y * 8, 85))
    h = h * (1 - inn) + floor * inn + berm * (1 - inn)
    hole = np.zeros_like(h)
    for k, (px, py, a, dep, lo, wi, drag, deep) in enumerate(PRINTS):
        if not way and (along(px, py)[0] < 11.4 if not deep else k in LATER):
            continue
        near = np.hypot(x - px, y - py) < .62
        if not near.any():
            continue
        dx, dy = x[near] - px, y[near] - py
        u, v = dx * math.cos(a) + dy * math.sin(a), -dx * math.sin(a) + dy * math.cos(a)
        uu = u / (lo * .5)
        wide = wi * .5 * (1 - .22 * np.exp(-((uu + .15) / .3) ** 2) + .06 * uu)            # a waist between the sole and the heel
        r = np.sqrt((np.abs(uu) ** 3.2) ** 1 + (np.abs(v) / wide) ** 2.6)
        if deep:
            jag = 1 + .11 * noise(dx * 9 + px * 9, dy * 9, 91)
            back = np.where(uu < 0, uu / (1 + drag * .55), uu)                       # the drag of the leg
            r = np.sqrt(np.abs(back) ** 2.6 + (np.abs(v) / (wide * 1.28)) ** 2.4) * jag
            cut = dep * (1 - .32 * np.clip(-uu - .8, 0, 1)) * sm(1.95, .50, r)
            rim = .032 * np.exp(-((r - 1.42) / .24) ** 2) * (1 + .8 * noise(dx * 10, dy * 10 + px, 92))
            hole[near] = np.maximum(hole[near], cut)
            h[near] += rim * sm(.02, .0, hole[near]) * (1 - inn[near])
        else:
            tread = sm(1.34, .66, r)
            heel = 1 + .35 * sm(-.15, -.5, uu)
            hole[near] = np.maximum(hole[near], dep * tread * heel)
            h[near] += .007 * np.exp(-((r - 1.38) / .22) ** 2)
    h = h - np.where(inn > .5, hole, np.minimum(hole, np.maximum(0, h - h0 + DEEP - .07)))
    return h

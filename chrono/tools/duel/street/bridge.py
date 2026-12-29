"""The chain bridge by the church of St Panteleimon, 1823–24, G. Traitteur: after the sheet drawn on stone by K. Beggrov from Traitteur's own
drawing («Vue perspective du pont en chaînes de Panteleimon»). Read off the sheet: five columns, two round arches and two pointed ones, a
frieze of gilded rosettes, five pairs of chains with blocks at the joints, trusses filled with rings, a lantern in each round arch.
Reckoned: length 43 m and width 10.7 m are of a reference book; the heights follow from the sheet by that width (~6.6 m)."""
import math
import numpy as np
from web import Web, cap, rot, sm

SPAN, COL = 43., (-5.35, -3.96, 0., 3.96, 5.35)
TOP, SPRING = 5.92, 4.0
IRON, GILT, GLASS = 0x1c2226, 0xb8842c, 0xaebfc4
deck = lambda y: .62 * np.clip(1 - ((np.asarray(y, float) - SPAN / 2) / (SPAN / 2)) ** 2, 0, 1)
chain = lambda y: deck(SPAN / 2) + 1.02 + (5.35 - deck(SPAN / 2) - 1.02) * (np.abs(np.asarray(y, float) - SPAN / 2) / (SPAN / 2)) ** 2


def rosette(gilt, iron, at, r, face, wreath=True, n=8, turn=0.):
    """a flower on the plane of the portal: petals, a heart, a wreath of leaves round it"""
    at = np.asarray(at, float)
    for k in range(n):
        a = k / n * math.tau + turn
        d = np.array([math.cos(a), 0, math.sin(a)])
        gilt.ball(at + d * r * .42 + [0, face * .012, 0], (r * .33, .016, r * .19), 8, R=rot(-a, 'y'))
    gilt.ball(at + [0, face * .024, 0], (r * .2, .022, r * .2), 8)
    if wreath:
        iron.ring(at, r * 1.0, .010, 'y', 22, 5)
        m = 13
        for k in range(m):
            a = k / m * math.tau + turn
            q = np.linspace(0, 1, 5)
            R = r * (1.02 + .42 * q)
            b = a + .62 * q ** 1.4
            iron.tube(at + np.stack([np.cos(b) * R, 0 * q, np.sin(b) * R], 1), .017 * (1 - q * .85) * (r / .2) ** .5, 5, up=(0, 1, 0))


def scroll(iron, at, r, side, turns=1.35, start=0., w=.012):
    q = np.linspace(0, 1, 26)
    a = start + side * q * turns * math.tau
    R = r * (1 - .86 * q)
    iron.tube(np.asarray(at, float) + np.stack([np.cos(a) * R, 0 * q, np.sin(a) * R], 1), w * (1 - .4 * q), 5, up=(0, 1, 0))


def portal(iron, gilt, glass, snow, y, face, near=True):
    n = 1 if near else 0
    for i, x in enumerate(COL):
        w = .21
        iron.box((x - w * .80, y - w * .80, 0), (x + w * .80, y + w * .80, TOP), top=(.86, .86))
        for sx in (-1, 1):
            for sy in (-1, 1):                                                      # the ribs at the corners stand out of the shaft
                iron.box((-.034, -.034, .10), (.034, .034, TOP), at=(x + sx * w * .84, y + sy * w * .84, 0))
        for z, h, k in ((0, .16, 1.42), (.16, .09, 1.22), (SPRING - .05, .10, 1.24), (TOP - .16, .16, 1.18)):
            iron.box((x - w * k, y - w * k, z), (x + w * k, y + w * k, z + h))
        for z in (1.72, 3.32, 5.42):                                               # gilded drops down the face
            for s in (-1, 1):
                q = y + s * w * .84
                gilt.ball((x, q, z + .10), (.030, .020, .030), 8)
                for d in (-1, 0, 1):
                    gilt.tube([(x, q, z + .08), (x + d * .022, q, z - .02), (x + d * .034, q, z - (.15 if d == 0 else .10))], [.012, .013, .003], 5)
    # the arches: a band that runs round the opening, and flowers in the corners over it
    def band(P):
        P = np.asarray(P)
        t = np.gradient(P, axis=0)
        t /= np.linalg.norm(t, axis=1)[:, None]
        N = np.stack([-t[:, 1], t[:, 0]], 1)
        o = P + N * .062
        d = .085
        row = lambda q, dy: np.stack([q[:, 0], np.full(len(q), y + dy), q[:, 1]], 1)
        iron.grid(np.stack([row(P, -d), row(P, d), row(o, d), row(o, -d)], 1), (False, True))
    for a, b in ((COL[1], COL[2]), (COL[2], COL[3])):
        m, R = (a + b) / 2, (b - a) / 2 - .19
        t = np.linspace(math.pi, 0, 41)
        band(np.stack([m + np.cos(t) * R, SPRING + np.sin(t) * (TOP - .10 - SPRING)], 1))
        for s in (-1, 1):
            e = m - s * (R + .0)
            for dx, dz, r in ((.27, .33, .175), (.80, .155, .098), (.105, .86, .088)):
                rosette(gilt, iron, (e + s * dx, y + face * .02, TOP - dz), r, face, turn=dx * 9)
            for dx, dz, r, st in ((.56, .30, .10, .3), (1.10, .10, .062, 1.), (.14, .60, .075, 2.), (.50, .10, .065, 3.), (.055, 1.12, .05, 1.), (.04, 1.32, .035, 2.), (.08, .13, .07, .4), (1.30, .07, .04, 2.2)):
                scroll(iron, (e + s * dx, y, TOP - dz), r, s, start=st)
    for a, b in ((COL[0], COL[1]), (COL[3], COL[4])):
        m, R = (a + b) / 2, (b - a) / 2 - .19
        q = np.linspace(0, 1, 18)
        z = SPRING + (TOP - .08 - SPRING) * np.sin(q * math.pi / 2)
        x = R * np.cos(q * math.pi / 2) ** .92
        band(np.concatenate([np.stack([m - x, z], 1), np.stack([m + x, z], 1)[::-1][1:]]))
        for s in (-1, 1):
            e = m - s * R
            rosette(gilt, iron, (e + s * .145, y + face * .02, TOP - .19), .092, face)
            for dx, dz, r, st in ((.085, .43, .055, 1.), (.05, .62, .040, 2.), (.30, .075, .045, 0.), (.035, .80, .030, 1.)):
                scroll(iron, (e + s * dx, y, TOP - dz), r, s, start=st)
    # the frieze and the cornice
    L = 5.66
    iron.box((-L - .05, y - .20, TOP - .02), (L + .05, y + .20, TOP + .06))
    iron.box((-L, y - .145, TOP + .06), (L, y + .145, TOP + .50))
    for z, h, o in ((TOP + .50, .055, .05), (TOP + .555, .06, .13), (TOP + .615, .05, .21)):
        iron.box((-L - o, y - .145 - o, z), (L + o, y + .145 + o, z + h))
    k = int(round(2 * L / .47))
    for s in (-1, 1):
        q = y + s * .150
        for zz in (TOP + .085, TOP + .475):
            gilt.box((-L + .02, min(q, q + s * .006), zz - .007), (L - .02, max(q, q + s * .006), zz + .007))
        for i in range(k):
            x = -L + (i + .5) * 2 * L / k
            z = TOP + .28
            gilt.ring((x, q, z), .150, .011, 'y', 22, 5)
            for j in range(8):
                a = j / 8 * math.tau + .3
                gilt.ball((x + math.cos(a) * .046, q + s * .008, z + math.sin(a) * .046), (.036, .012, .020), 6, R=rot(-a, 'y'))
            gilt.ball((x, q + s * .014, z), (.022, .014, .022), 6)
            for j in range(12):
                a = j / 12 * math.tau
                gilt.tube([(x + math.cos(a) * .086, q, z + math.sin(a) * .086), (x + math.cos(a + .25) * .118, q, z + math.sin(a + .25) * .118), (x + math.cos(a + .62) * .140, q, z + math.sin(a + .62) * .140)], [.004, .010, .003], 4, up=(0, 1, 0))
            x2 = x + L / k
            if i < k - 1:
                for u in (-1, 1):
                    for v in (-1, 1):
                        w = np.linspace(0, 1, 7)
                        gilt.tube(np.stack([x2 + u * .075 * np.sin(w * 2.6), np.full(7, q), z + v * (.02 + .155 * w)], 1), .012 * (1 - .75 * w), 4, up=(0, 1, 0))
    o = .215
    cap(snow, -L - o, L + o, y - .145 - o, y + .145 + o, TOP + .665, .075 if near else .06, seed=int(y), cell=.05 if near else .12)
    # lanterns on wires
    for m in ((COL[1] + COL[2]) / 2, (COL[2] + COL[3]) / 2):
        z1 = 4.98
        for s in (-1, 1):
            iron.rod((m + s * 1.02, y, SPRING + (TOP - .1 - SPRING) * math.sqrt(1 - (1.02 / 1.79) ** 2)), (m, y, z1), .007, 5)
        lantern(iron, gilt, glass, snow, (m, y, z1 - .86))


def lantern(iron, gilt, glass, snow, at):
    x, y, z = at
    iron.ring((x, y, z + .84), .035, .008, 'y', 12, 5)
    for s in (-1, 1):
        iron.rod((x, y, z + .81), (x + s * .20, y, z + .60), .007, 5)
        iron.rod((x + s * .20, y, z + .60), (x + s * .235, y, z + .42), .007, 5)
    R4 = lambda r, h: [(x + sx * r, y + sy * r, z + h) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    a, b = R4(.145, .02), R4(.225, .42)
    for i in range(4):
        j = (i + 1) % 4
        iron.rod(a[i], b[i], .010, 5), iron.rod(a[i], a[j], .012, 5), iron.rod(b[i], b[j], .014, 5)
        glass.add([a[i], a[j], b[j], b[i]], [[0, 1, 2, 3]])
    iron.box((x - .15, y - .15, z), (x + .15, y + .15, z + .02))
    P = np.array([R4(r, h) for r, h in ((.255, .42), (.20, .475), (.115, .52), (.09, .56))])
    gilt.grid(P, (False, True))
    gilt.lathe((x, y, z), [(.09, .55), (.055, .575), (.03, .60), (.062, .635), (.05, .665), (.0, .685)], 10)
    for i in range(4):
        for t in (.2, .5, .8):
            q = np.array(b[i]) * (1 - t) + np.array(b[(i + 1) % 4]) * t
            gilt.ball(q + [0, 0, .035], (.028, .028, .032), 6)
    iron.lathe((x, y, z), [(.0, .10), (.03, .10), (.022, .20), (.0, .21)], 8)          # the oil burner inside


def truss(iron, x, y, s, high, foot, top2=None, foot2=None):
    """rings held between two bars in the plane of a chain; bars from (y, high) to (y + s*foot, 0) and the column (or a second bar)"""
    a0, a1 = np.array([y + s * .16, high]), np.array([y + s * foot, .06])
    b0, b1 = np.array([y + s * .16, high]) if top2 is None else np.array([y + s * .16, top2]), np.array([y + s * (.20 if foot2 is None else foot2), .06])
    P = lambda q, e=0: (x + e, q[0], q[1])
    for a, b in ((a0, a1), (b0, b1)):
        for e in (-.05, .05):
            iron.rod(P(a, e), P(b, e), .020, 6)
    z = .30
    while z < high - .35:                                                           # each ring touches both bars and the ring under it
        at = lambda p, q: q[0] + (p[0] - q[0]) * (z - q[1]) / (p[1] - q[1]) if z < p[1] else p[0]
        ya, yb = at(a0, a1), at(b0, b1)
        r = abs(ya - yb) / 2 - .012
        if r < .045:
            break
        r = min(r, .42)
        iron.ring(P(((ya + yb) / 2, z)), r, .017, 'x', 20 if r > .1 else 12, 5, squash=1.)
        z += r * 1.93
    iron.box((x - .10, min(y, y + s * foot) - .1, 0), (x + .10, max(y, y + s * foot) + .1, .07))


def chains(iron, gilt, snow):
    for x in COL:
        for y0, s in ((0, -1), (SPAN, 1)):                                          # back to the land
            a, b = np.array([x, y0 + s * .15, 5.60]), np.array([x, y0 + s * 4.75, .28])
            t = (b - a) / np.linalg.norm(b - a)
            u = np.cross(t, [1, 0, 0])
            for e in (-1, 1):
                iron.rod(a + u * e * .062, b + u * e * .062, .024, 7)
            for q in (.16, .36, .56, .76, .93):
                p = a + (b - a) * q
                R = np.stack([[1, 0, 0], u, t], 1)
                iron.box((-.050, -.092, -.070), (.050, .092, .070), R=R, at=p)
                for f in (-1, 1):                                                   # a gilded plate on either cheek of the joint
                    gilt.box((f * .050 - .004, -.066, -.050), (f * .050 + .004, .066, .050), R=R, at=p)
                    gilt.ball(p + np.array([f * .060, 0, 0]), (.010, .030, .030), 8)
            iron.box((x - .17, b[1] - .30, 0), (x + .17, b[1] + .26, .20), top=(.8, .72))
            for e in (-1, 1):
                c = (x + e * .36, y0 + s * 5.05, 0)
                iron.lathe(c, [(.17, 0), (.17, .07), (.135, .10), (.125, .52), (.155, .56), (.155, .62), (.11, .68), (0, .71)], 14)
                cap(snow, c[0] - .13, c[0] + .13, c[1] - .13, c[1] + .13, .655, .10, seed=int(x * 7 + e), cell=.03)
        ys = np.linspace(.22, SPAN - .22, 45)
        z = chain(ys)
        for e in (-.055, .055):
            iron.tube(np.stack([np.full(45, x + e), ys, z], 1), .021, 6)
        for k in range(1, 44):
            d = np.array([0, ys[k + 1] - ys[k - 1], z[k + 1] - z[k - 1]])
            d /= np.linalg.norm(d)
            R = np.stack([[1, 0, 0], np.cross(d, [1, 0, 0]), d], 1)
            iron.box((-.085, -.040, -.075), (.085, .040, .075), R=R, at=(x, ys[k], z[k]))
            iron.rod((x, ys[k], z[k]), (x, ys[k], float(deck(ys[k]))), .0095, 5)


def rail(iron, a, b, zf, h=1.05, step=.36, lod=1):
    """the railing of the bridge: rings under the hand-rail, pointed loops below them"""
    a, b = np.asarray(a, float), np.asarray(b, float)
    L = np.linalg.norm(b - a)
    d = (b - a) / L
    n = int(L / step)
    P = lambda s, z: np.array([a[0] + d[0] * s, a[1] + d[1] * s, float(zf(a[1] + d[1] * s)) + z])
    q = np.linspace(0, L, max(2, int(L / 1.4)))
    for z, r in ((h, .032), (h - .20, .014), (.12, .018)):
        iron.tube([P(s, z) for s in q], r, 7)
    ax = np.array([d[0], d[1], 0])
    for i in range(n):
        s = (i + .5) * L / n
        c = P(s, h - .11)
        t = np.arange(14) / 14 * math.tau
        iron.tube(c + np.outer(np.cos(t) * .078, ax) + np.outer(np.sin(t) * .078, [0, 0, 1]), .0095, 5, True, up=np.cross(ax, [0, 0, 1]))
        w = np.linspace(-1, 1, 9)
        z = .12 + (h - .34) * (1 - np.abs(w) ** 1.7)
        iron.tube([P(s + v * step * .5, k) for v, k in zip(w, z)], .0095, 5, up=np.cross(ax, [0, 0, 1]))
        iron.rod(P(i * L / n, .02), P(i * L / n, h), .013 if i % 6 else .03, 6)


def quay_rail(iron, granite, snow, x0, x1, y, seed=0):
    """the embankment: granite posts and plain iron between them, as on the sheet"""
    n = max(1, int(round(abs(x1 - x0) / 7.6)))
    X = np.linspace(x0, x1, n + 1)
    for i, x in enumerate(X):
        granite.box((x - .36, y - .30, 0), (x + .36, y + .30, 1.02)), granite.box((x - .41, y - .35, 1.02), (x + .41, y + .35, 1.16))
        cap(snow, x - .41, x + .41, y - .35, y + .35, 1.16, .11 + .03 * math.sin(i * 5 + seed), seed=i + seed)
    for a, b in zip(X[:-1], X[1:]):
        a, b = min(a, b) + .36, max(a, b) - .36
        for z, r in ((.98, .034), (.80, .013), (.16, .020)):
            iron.rod((a, y, z), (b, y, z), r, 7)
        off = max(0, min(abs(a), abs(b)) - 22)                                       # far along the quay fewer rods will do
        k = int((b - a) / (.17 if off <= 0 else .34))
        for j in range(1, k):
            x = a + j * (b - a) / k
            iron.rod((x, y, .16), (x, y, .80), .0105, 5)
            if j % 2 and off <= 0:
                iron.ring((x + (b - a) / k / 2, y, .89), .075, .009, 'y', 12, 5)
        cap(snow, a, b, y - .035, y + .035, .995, .035, seed=int(a * 3), cell=.03 if off <= 0 and y < 5 else .12)


def build(add):
    iron, gilt, glass = Web('iron', IRON), Web('gilt', GILT), Web('glass', GLASS, False)
    snow, granite, wood = Web('snow', 0xe9edf3), Web('granite', 0x8d8078, False), Web('wood', 0x5d5348, False)
    portal(iron, gilt, glass, snow, 0., -1)
    portal(iron, gilt, glass, snow, SPAN, 1, False)
    for y0, s in ((0., -1), (SPAN, 1)):
        for i, x in enumerate(COL):
            out = i in (0, 4)
            if out:
                truss(iron, x, y0, s, 5.55, 3.5, 4.9, 1.45)
            truss(iron, x, y0, s, 4.9, 1.45)
            truss(iron, x, y0, -s, 3.95, .75)
    chains(iron, gilt, snow)
    for x in (COL[0], COL[4]):
        rail(iron, (x, .5), (x, SPAN - .5), deck)
    # the deck: beams at its edges, kerbs under the chains; what lies on it is snow, made with the ground
    ys = np.linspace(.0, SPAN, 44)
    z = deck(ys)
    for x, w in ((COL[0], .18), (COL[4], .18), (COL[1], .16), (COL[3], .16), (0, .15)):
        P = np.stack([np.stack([np.full(44, x + a * w), ys, z + b], 1) for a, b in ((-1, -.45), (-1, .13), (1, .13), (1, -.45))], 1)
        wood.grid(P, (False, True))
    for w in (iron, gilt, glass, snow, granite, wood):
        if w.n:
            add('bridge-' + w.mat, w)
    more, stone, white = Web('iron', IRON), Web('granite', 0x9a8c84, False), Web('snow', 0xe9edf3)
    for y, x0, x1, s in ((.35, -5.95, -42.6, 0), (.35, -63.4, -150, 5), (.35, 5.95, 60, 3), (SPAN - .35, -5.95, -120, 7), (SPAN - .35, 5.95, 120, 11)):
        quay_rail(more, stone, white, x0, x1, y, s)
    add('quay-iron', more), add('quay-granite', stone), add('quay-snow', white)

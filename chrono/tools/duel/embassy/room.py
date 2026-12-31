"""D'Archiac's study in the house of the French embassy, 27 January 1837. «Г. д'Аршиаку, жившему в доме Французского посольства» (the court's
file, 1900, Danzas's testimony). No picture of this room is known: the walls, the windows and the furniture are of the 1830s as Petersburg houses had them.
From sources: two copies of the terms, one for each second (Shchegolev, p. 143); the copy of Pushkin's letter, given to Danzas (the same page); the hour."""
import math
import os
import sys
import numpy as np
sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'street')]
from web import Web, fbm, lin, noise, rot, sm
from axes import D, DESK, H, HEAD, SILL, W, WIN, X0, X1, Y0, Y1

WALL, TRIM, RED, BRONZE, GREEN = 0x6f8378, 0xe6e0d0, 0x5a2a18, 0xa9782c, 0x24473a


def slab(w, o, u, v, nu, nv, c=None, f=None):
    """a flat piece cut fine, so that light can lie on it: from o along u and v; f(a, b) gives colours"""
    a, b = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv))
    P = np.asarray(o, float) + a[..., None] * np.asarray(u, float) + b[..., None] * np.asarray(v, float)
    return w.grid(P, c=f(P).reshape(-1, 3) if f else c)


def profile(w, path, shape, c=None, inward=(0, 0)):
    """a moulding: shape (out, up) carried round the closed path of the room's corners"""
    p = np.asarray(path, float)
    s = np.asarray(shape, float)
    for i in range(len(p)):
        a, b = p[i], p[(i + 1) % len(p)]
        d = (b - a) / np.linalg.norm(b - a)
        n = np.array([-d[1], d[0]])                                                 # the path runs counter-clockwise: this looks in
        k = max(2, int(np.linalg.norm(b - a) / .12))
        t = np.linspace(0, 1, k)
        Q = []
        for o, z in s:
            A, B = a + (d + n) * o, b + (-d + n) * o
            Q.append(np.stack([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, np.full(k, z)], 1))
        w.grid(np.stack(Q, 1), c=c)


def turned(w, a, prof, c=None, n=20):
    w.lathe(a, prof, n, c=c)


def rounded(w, lo, hi, r=.006, c=None):
    """a board with its edges taken off"""
    lo, hi = np.asarray(lo, float), np.asarray(hi, float)
    x0, y0, z0 = lo
    x1, y1, z1 = hi
    ring = lambda e, z: [(x0 + e, y0 + e, z), (x1 - e, y0 + e, z), (x1 - e, y1 - e, z), (x0 + e, y1 - e, z)]
    P = np.array([ring(r, z0), ring(0, z0 + r), ring(0, z1 - r), ring(r, z1)])
    for i in range(4):                                                              # each side has its own points: the edges stay sharp
        j = (i + 1) % 4
        k = max(2, int(np.linalg.norm(P[1][j] - P[1][i]) / .06))
        t = np.linspace(0, 1, k)[None, :, None]
        w.grid(P[:, i][:, None] * (1 - t) + P[:, j][:, None] * t, c=c)
    nx, ny = max(2, int((x1 - x0) / .05)), max(2, int((y1 - y0) / .05))
    slab(w, (x0 + r, y0 + r, z1), (x1 - x0 - 2 * r, 0, 0), (0, y1 - y0 - 2 * r, 0), nx, ny, c)
    slab(w, (x0 + r, y1 - r, z0), (x1 - x0 - 2 * r, 0, 0), (0, -(y1 - y0 - 2 * r), 0), 2, 2, c)


def shell(add):
    rng = np.random.default_rng(143)
    # the floor: oak in a herring-bone, every board of its own tone and a hair higher or lower than the next
    f = Web('floor', 0x8a5f38, False)
    L, B = .46, .085
    # laid row by row: columns of slanting boards, leaning left and right by turns
    col = L * math.sqrt(.5)
    for k in range(int((X1 - X0) / col) + 3):
        s = 1 if k % 2 else -1
        x = X0 - col + k * col
        e, g = np.array([math.sqrt(.5), s * math.sqrt(.5)]), np.array([0, B * math.sqrt(2)])
        for j in range(int((Y1 - Y0 + 1.4) / g[1]) + 2):
            y = Y0 - .9 + j * g[1]
            q = np.array([[x, y], [x + col, y + s * col], [x + col, y + s * col + g[1]], [x, y + g[1]]])
            if q[:, 0].min() < X0 - .02 or q[:, 0].max() > X1 + .30 or q[:, 1].min() > Y1 + .02 or q[:, 1].max() < Y0 - .02:
                if q[:, 0].max() < X0 or q[:, 0].min() > X1 or q[:, 1].min() > Y1 or q[:, 1].max() < Y0:
                    continue
            t = rng.normal(0, 1)
            c = lin(0x8a5f38) * np.exp(.20 * t) * [1, 1 - .02 * t, 1 - .05 * t]
            m = np.linspace(0, 1, 7)[:, None]
            z = rng.uniform(-.0012, .0012)
            gap = .0011
            A, C = q[0] + (q[1] - q[0]) * m, q[3] + (q[2] - q[3]) * m
            A, C = A + [0, gap], C - [0, gap]
            P = np.stack([np.concatenate([A, np.full((7, 1), z)], 1), np.concatenate([(A + C) / 2, np.full((7, 1), z)], 1), np.concatenate([C, np.full((7, 1), z)], 1)], 1)
            P[..., 0], P[..., 1] = np.clip(P[..., 0], X0, X1), np.clip(P[..., 1], Y0, Y1)
            f.grid(P, c=c)
    slab(f, (X0, Y0, -.004), (X1 - X0, 0, 0), (0, Y1 - Y0, 0), 60, 60, lin(0x1c130c))
    add('floor', f)
    # walls: distemper, a cool green, with an hundred winters of nothing: only where chairs rubbed and the stove warmed it the tone goes
    wall, trim = Web('plaster', WALL, True), Web('plaster', TRIM, True)
    tone = lambda P: lin(WALL) * (1 + .06 * fbm(P[..., 0] * .9 + P[..., 1] * 1.1, P[..., 2] * .8, 61) - .10 * sm(3.0, 3.6, P[..., 2]))[..., None]
    n = lambda l: max(2, int(l / .07))
    z0, z1 = .92, H - .30
    # back (y1), left (x0) with a door, behind (y0)
    door = (Y0 + .55, Y0 + 1.60, 2.55)
    slab(wall, (X0, Y1, z0), (W, 0, 0), (0, 0, z1 - z0), n(W), n(z1 - z0), f=tone)
    slab(wall, (X1, Y0, z0), (-W, 0, 0), (0, 0, z1 - z0), n(W), n(z1 - z0), f=tone)
    for a, b, lo in ((Y1, door[1], z0), (door[1], door[0], door[2]), (door[0], Y0, z0)):
        slab(wall, (X0, b, lo), (0, a - b, 0), (0, 0, z1 - lo), n(abs(a - b)), n(z1 - lo), f=tone)
    # the window wall, with deep reveals
    ys = [Y0, WIN[0][0], WIN[0][1], WIN[1][0], WIN[1][1], Y1]
    for i in range(5):
        a, b = ys[i], ys[i + 1]
        if i % 2 == 0:
            slab(wall, (X1, b, z0), (0, a - b, 0), (0, 0, z1 - z0), n(b - a), n(z1 - z0), f=tone)
        else:
            slab(wall, (X1, b, HEAD), (0, a - b, 0), (0, 0, z1 - HEAD), n(b - a), n(z1 - HEAD), f=tone)
            for y, s in ((a, 1), (b, -1)):
                slab(trim, (X1, y, SILL - .05), (.46, 0, 0), (0, 0, HEAD - SILL + .05), 9, 40)
            slab(trim, (X1, a, HEAD), (.46, 0, 0), (0, b - a, 0), 9, 20)
            rounded(trim, (X1 - .05, a - .04, SILL - .06), (X1 + .46, b + .04, SILL), .01)
            slab(trim, (X1 + .001, b, .0), (0, a - b, 0), (0, 0, SILL - .05), 20, 9)
    # the dado, painted white, with sunk panels
    def dado(o, d, L, back):
        o, d, back = np.array(o, float), np.array(d, float), np.array(back, float)
        slab(trim, o, d * L, (0, 0, .92), max(2, int(L / .07)), 14)
        k = max(1, int(round(L / .85)))
        for i in range(k):
            a, b = L * (i + .12) / k, L * (i + .88) / k
            p = [o + d * a + [0, 0, .24], o + d * b + [0, 0, .24], o + d * b + [0, 0, .78], o + d * a + [0, 0, .78]]
            q = [v - back * .008 for v in p]
            trim.tube(np.array([q[0], q[1], q[1], q[2], q[2], q[3], q[3], q[0]]), .009, 6)
    dado((X0, Y1, 0), (1, 0, 0), W, (0, 1, 0)), dado((X1, Y0, 0), (-1, 0, 0), W, (0, -1, 0))
    dado((X0, door[1], 0), (0, 1, 0), Y1 - door[1], (-1, 0, 0)), dado((X0, Y0, 0), (0, 1, 0), door[0] - Y0, (-1, 0, 0))
    for i in (0, 2, 4):
        dado((X1, ys[i + 1], 0), (0, -1, 0), ys[i + 1] - ys[i], (1, 0, 0))
    corners = [(X0, Y0), (X1, Y0), (X1, Y1), (X0, Y1)]
    profile(trim, corners, [(0, 0), (.028, 0), (.028, .11), (.018, .13), (.018, .155), (0, .17)])
    profile(trim, corners, [(0, H - .32), (.02, H - .32), (.022, H - .28), (.05, H - .26), (.06, H - .20), (.10, H - .15), (.17, H - .09), (.18, H - .055), (.22, H - .05), (.22, H - .02), (.26, H)])
    # the chair rail runs round but for the windows and the door
    for a, b, inn in (((X0, Y1), (X1, Y1), (0, -1)), ((X1, Y0), (X0, Y0), (0, 1)), ((X0, door[1]), (X0, Y1), (1, 0)), ((X0, Y0), (X0, door[0]), (1, 0)), *[((X1, ys[i + 1]), (X1, ys[i]), (-1, 0)) for i in (0, 2, 4)]):
        a, b, inn = np.array(a), np.array(b), np.array(inn)
        lo, hi = np.minimum(a, b) + np.minimum(inn * .035, 0), np.maximum(a, b) + np.maximum(inn * .035, 0)
        rounded(trim, (*lo, .905), (*hi, .955), .012)
    ceil = Web('plaster', 0xe9e5da)
    slab(ceil, (X0, Y0, H), (0, D, 0), (W, 0, 0), 60, 60)
    m = ((X0 + X1) / 2, (Y0 + Y1) / 2)
    for r, t in ((.62, .018), (.56, .010), (.24, .016)):
        trim.ring((m[0], m[1], H - .01), r, t, 'z', 60, 8)
    for i in range(16):
        a = i / 16 * math.tau
        trim.ball((m[0] + math.cos(a) * .40, m[1] + math.sin(a) * .40, H - .006), (.115, .035, .018), 10, R=rot(a))
    add('walls', wall), add('trim', trim), add('ceiling', ceil)
    # the door, left ajar by the one who has just gone out
    case, leaf, br, dark = Web('paint', TRIM), Web('paint', 0xe2dccb), Web('gilt', BRONZE), Web('plaster', 0x3a352c)
    a, b, h = door
    for y0, y1 in ((a - .13, a), (b, b + .13)):
        rounded(case, (X0 - .02, y0, 0), (X0 + .035, y1, h + .02), .008)
    rounded(case, (X0 - .02, a - .17, h + .02), (X0 + .05, b + .17, h + .20), .01), rounded(case, (X0 - .02, a - .20, h + .20), (X0 + .09, b + .20, h + .24), .01)
    slab(dark, (X0 - 1.3, a - .6, 0), (0, 2.4, 0), (0, 0, 3.0), 20, 20), slab(dark, (X0 - 1.3, a - .6, 0), (1.3, 0, 0), (0, 0, 3.0), 12, 20), slab(dark, (X0, b + 1.1, 0), (-1.3, 0, 0), (0, 0, 3), 12, 20)
    slab(dark, (X0 - 1.3, a - .6, .0), (1.3, 0, 0), (0, 2.4, 0), 16, 16, lin(0x5e4128)), slab(dark, (X0 - 1.3, a - .6, 2.95), (0, 2.4, 0), (1.3, 0, 0), 8, 8)
    one = Web('paint', 0xe2dccb)
    rounded(one, (-.02, 0, .01), (.02, b - a, h), .004)
    for z0_, z1_ in ((.18, .92), (1.06, 2.36)):
        for sx in (-1, 1):
            p = [(sx * .024, .14, z0_), (sx * .024, b - a - .14, z0_), (sx * .024, b - a - .14, z1_), (sx * .024, .14, z1_)]
            one.tube([p[0], p[1], p[1], p[2], p[2], p[3], p[3], p[0]], .010, 6)
    hand = Web('gilt', BRONZE)
    for sx in (-1, 1):
        hand.lathe((sx * .02, b - a - .075, 1.02), [(.022, 0), (.012, .012), (.010, .04), (.024, .055), (.028, .07), (.018, .088), (0, .092)], 14, R=rot(sx * math.pi / 2, 'y'))
    R = rot(.72)                                                                    # hinged at a, open into the passage
    leaf.take(one, R, (X0 - .03, a, 0)), br.take(hand, R, (X0 - .03, a, 0))
    add('door-case', case), add('door-leaf', leaf), add('door-bronze', br), add('passage', dark)


def windows(add):
    fr, glass, snow, br, wad = Web('paint', 0xe9e4d6), Web('glass', 0xaebfc4, False), Web('snow', 0xe9edf3), Web('gilt', BRONZE), Web('cloth', 0xe6e4de)
    rng = np.random.default_rng(5)
    for a, b in WIN:
        for x, inner in ((X1 + .24, True), (X1 + .43, False)):                       # winter frames: two, with the air between them
            t = .045
            for y0, y1 in ((a, a + .07), (b - .07, b), ((a + b) / 2 - .045, (a + b) / 2 + .045)):
                rounded(fr, (x, y0, SILL), (x + t, y1, HEAD), .006)
            for z0, z1 in ((SILL, SILL + .09), (HEAD - .07, HEAD), (2.36, 2.43)):
                rounded(fr, (x, a, z0), (x + t, b, z1), .006)
            for z in (1.22, 1.79):
                for y0, y1 in ((a + .07, (a + b) / 2 - .045), ((a + b) / 2 + .045, b - .07)):
                    rounded(fr, (x + .008, y0, z - .012), (x + t - .008, y1, z + .012), .004)
            rows = (SILL + .09, 1.208, 1.232, 1.778, 1.802, 2.36, 2.43, HEAD - .07)
            for y0, y1 in ((a + .07, (a + b) / 2 - .045), ((a + b) / 2 + .045, b - .07)):
                for z0, z1 in zip(rows[::2], rows[1::2]):
                    q = rng.normal(0, .0016, 4)                                      # old panes: none stands quite true
                    glass.add([(x + .02 + q[0], y0, z0), (x + .02 + q[1], y1, z0), (x + .02 + q[2], y1, z1), (x + .02 + q[3], y0, z1)], [[0, 1, 2, 3]])
            if inner:
                br.tube([(x - .012, (a + b) / 2 + .01, 1.30), (x - .012, (a + b) / 2 + .01, 2.20)], .007, 8), br.ball((x - .035, (a + b) / 2 + .01, 1.62), (.03, .013, .05), 12)
        u, v = np.meshgrid(np.linspace(0, 1, 60), np.linspace(-1, 1, 9))             # cotton wool between the frames, and a glass of salt to drink the damp
        y = a + .02 + u * (b - a - .04)
        z = SILL + .085 * (1 - v ** 2) ** .6 * (.8 + .5 * fbm(u * 14, v * 2 + a, 71)) + .012
        wad.grid(np.stack([X1 + .357 + v * .070, y, z], -1))
        glass.lathe((X1 + .357, a + .42, SILL + .06), [(.026, 0), (.030, .02), (.034, .09)], 14)
        wad.lathe((X1 + .357, a + .42, SILL + .06), [(.026, .01), (.030, .045), (0, .05)], 12, c=0xf2f2f0)
        slab(snow, (X1 + .48, a - .02, SILL + .02), (.26, 0, -.02), (0, b - a + .04, 0), 7, 24)
        snow.tube([(X1 + .52 + .02 * math.sin(k), a + k * (b - a) / 12, SILL + .05 + .015 * math.sin(k * 2.3)) for k in range(13)], .06, 9)
    # curtains: thin white ones gathered to the sides, a green one over each with a fringe, on gilt poles
    mus, green = Web('muslin', 0xe9e6dd), Web('cloth', GREEN)
    for w, (a, b) in enumerate(WIN):
        for s, y in ((1, a - .10), (-1, b + .10)):
            u, v = np.meshgrid(np.linspace(0, 1, 110), np.linspace(0, 1, 50))
            tie = np.exp(-((v - .64) / .20) ** 2)
            wide = (.50 - .30 * tie) * (1 + .12 * math.sin(w * 3 + s))
            f = .040 * np.sin(u * 46 + s + 2.2 * noise(v * 2, u * 3 + s + w, 81)) * (.4 + .6 * (1 - tie)) + .010 * np.sin(u * 101 + v * 5)
            P = np.stack([X1 - .115 + f, y + s * (u * wide + .02 * np.sin(v * 5 + w)), 3.27 - v * (3.27 - .03 - .02 * np.sin(u * 9))], -1)
            green.grid(P)
            green.tube([(X1 - .115 + .05 * math.cos(k / 14 * math.tau), y + s * (.10 + .115 * math.sin(k / 14 * math.tau)), 1.20 + .02 * math.sin(k)) for k in range(14)], .016, 7, True, c=0xb08a3c)
            wide = .62 * (1 - .55 * sm(.3, .75, v) * (1 - .3 * sm(.8, 1, v)))
            f = .022 * np.sin(u * 70 + s * 2 + w) + .008 * np.sin(u * 31 + v * 7)
            mus.grid(np.stack([X1 - .02 + f, y + s * (.10 + u * wide), 3.22 - v * 3.12], -1))
        green.grid(np.stack([X1 - .16 + .03 * np.sin(np.linspace(0, 60, 160))[None, :].repeat(9, 0) + .02 * np.linspace(0, 1, 9)[:, None], np.linspace(a - .16, b + .16, 160)[None, :].repeat(9, 0),
                             3.30 - np.linspace(0, 1, 9)[:, None] * (.26 + .11 * np.abs(np.cos(np.linspace(0, 3 * math.pi, 160)))[None, :])], -1))
        br.tube([(X1 - .13, a - .26, 3.31), (X1 - .13, b + .26, 3.31)], .020, 12)
        for y in (a - .28, b + .28):
            br.lathe((X1 - .13, y, 3.31), [(.02, -.03), (.036, -.02), (.044, 0), (.036, .02), (.02, .03)], 14, R=rot(math.pi / 2, 'x'))
    for n, w in (('window-frames', fr), ('window-glass', glass), ('window-snow', snow), ('window-bronze', br), ('window-wadding', wad), ('window-muslin', mus), ('window-curtain', green)):
        add(n, w)


def quill(w, at, turn, up, L=.27, c=0xe9e4d8, seed=0):
    """a goose quill, its beard cut away near the hand, bent as it grew"""
    q = np.linspace(0, 1, 26)
    d, n = np.array([math.cos(turn) * math.cos(up), math.sin(turn) * math.cos(up), math.sin(up)]), np.array([-math.sin(turn), math.cos(turn), 0])
    P = np.asarray(at, float) + q[:, None] * d * L + np.outer(np.sin(q * math.pi) * .018, np.cross(d, n)) * -1
    w.tube(P, np.interp(q, [0, .02, .06, .5, 1], [.0004, .0016, .0023, .0019, .0005]), 7, c=c)
    m = q > .34
    for s, wide in ((1, .021), (-1, .012)):
        e = np.sin(np.clip((q[m] - .34) / .66, 0, 1) * math.pi) ** .6 * wide * (1 + .12 * np.sin(q[m] * 60 + seed))
        w.grid(np.stack([P[m], P[m] + n * (s * e)[:, None] + d * (e * .8)[:, None]], 1), c=c)


def desk(add):
    """a writing table in mahogany with bronze at its corners, a green leather let into the top"""
    x, y = DESK
    wood, br, lea = Web('mahogany', RED), Web('gilt', BRONZE), Web('leather', 0x24432f)
    l, d, h = 1.62, .84, .765
    a, b = (x - l / 2, y - d / 2), (x + l / 2, y + d / 2)
    rounded(wood, (a[0], a[1], h - .032), (b[0], b[1], h), .008)
    slab(lea, (a[0] + .10, a[1] + .09, h + .0012), (l - .20, 0, 0), (0, d - .18, 0), 150, 74, f=lambda P: lin(0x24432f) * (1 + .20 * fbm(P[..., 0] * 5, P[..., 1] * 5, 51) + .25 * np.exp(-((P[..., 0] - x + .1) ** 2 / .09 + (P[..., 1] - a[1] - .16) ** 2 / .012)))[..., None])
    for e, t in ((.094, .0016), (.112, .0010)):
        br.tube([(a[0] + e, a[1] + e - .01, h + .002), (b[0] - e, a[1] + e - .01, h + .002), (b[0] - e, b[1] - e + .01, h + .002), (a[0] + e, b[1] - e + .01, h + .002)], t, 4, True)
    rounded(wood, (a[0] + .05, a[1] + .05, h - .155), (b[0] - .05, b[1] - .05, h - .032), .004)
    for i, (p, q) in enumerate(((.09, .50), (.54, 1.08), (1.12, 1.53))):            # three drawers on the viewer's side; the middle one is not quite shut
        o = -.018 if i == 1 else 0
        rounded(wood, (a[0] + p, a[1] + .036 + o, h - .143), (a[0] + q, a[1] + .06, h - .044), .004, lin(RED) * 1.18)
        m = a[0] + (p + q) / 2
        br.ring((m, a[1] + .026 + o, h - .108), .024, .0035, 'y', 20, 6), br.ball((m, a[1] + .034 + o, h - .083), (.012, .008, .012), 10)
        br.tube([(a[0] + p + .012, a[1] + .034 + o, h - .13), (a[0] + q - .012, a[1] + .034 + o, h - .13), (a[0] + q - .012, a[1] + .034 + o, h - .056), (a[0] + p + .012, a[1] + .034 + o, h - .056)], .0018, 4, True)
    for sx in (0, 1):
        for sy in (0, 1):
            c = (a[0] + .10 if not sx else b[0] - .10, a[1] + .10 if not sy else b[1] - .10, 0)
            wood.lathe(c, [(.016, .05), (.020, .09), (.027, .30), (.034, .52), (.036, .585)], 18)
            br.lathe(c, [(.0, 0), (.018, .004), (.024, .02), (.017, .045), (.019, .065)], 14), br.lathe(c, [(.036, .56), (.043, .575), (.040, .60), (.044, .612)], 16)
    add('desk-wood', wood), add('desk-bronze', br), add('desk-leather', lea)
    return h + .002


def paper(w, at, turn, size=(.205, .27), c=0xece5d2, curl=.012, seed=0, fold=False, n=26):
    u, v = np.meshgrid(np.linspace(-.5, .5, n), np.linspace(-.5, .5, n))
    z = curl * (np.abs(u * 2) ** 3 * (v + .5) * 1.2 + (v - .1).clip(0) ** 2 * 1.6) + .0016 * fbm(u * 5 + seed, v * 5, 41)
    if fold:                                                                        # it was carried folded in three
        z = z + .010 * (np.abs(((v + .5) * 3 + .5) % 1 - .5) * 2 - .5) + .006
    P = np.stack([u * size[0], v * size[1], np.zeros_like(u)], -1) @ rot(turn).T
    P[..., 2] = np.maximum(z, 0)
    w.grid(P + np.asarray(at, float), c=c)
    return lambda s, t: (np.array([(s - .5) * size[0], (t - .5) * size[1], 0]) @ rot(turn).T) + np.asarray(at, float) + [0, 0, float(max(0, curl * (abs((s - .5) * 2) ** 3 * t * 1.2 + max(t - .6, 0) ** 2 * 1.6))) + .0012]


def written(ink, at, lines, x0=.10, x1=.92, y0=.90, step=.042, seed=0, size=.0042, short=()):
    """lines of a running hand: not words, since the French text of the sheet is not at hand; from where he stands it reads as writing"""
    rng = np.random.default_rng(seed + 900)
    for i in range(lines):
        t = y0 - i * step
        s, end = x0 + (.05 if i in short else 0), x1 - rng.uniform(0, .06) - (.45 * rng.random() if i in short else 0)
        while s < end:
            L = rng.uniform(.04, .15)
            k = max(5, int(L / .0085))
            q = np.arange(k * 4) / 4
            amp = np.where(rng.random(k) < .22, 2.2, 1.)[np.minimum(q.astype(int), k - 1)]
            X = s + q / k * L
            Y = np.sin(q * math.tau) * amp * .5 + .3 * np.cos(q * math.tau * .5)
            P = np.array([at(a + b * .010, t + b * size / .27) for a, b in zip(X, Y)])
            ink.tube(P, .00042 * (1 + .5 * np.sin(q * math.tau + .8)), 3, c=0x2a1c12)
            s += L + rng.uniform(.018, .03)


def things(add, z):
    x, y = DESK
    pap, ink, br, wax, por, gl, fe = Web('paper', 0xece5d2), Web('ink', 0x2a1c12), Web('gilt', BRONZE), Web('wax', 0xe9dfc2), Web('porcelain', 0xe8e6de), Web('glass', 0xaebfc4), Web('feather', 0xe9e4d8)
    # the two copies: his own before him, half dry; the other in front of d'Archiac's place
    a = paper(pap, (x - .30, y - .20, z), .16, seed=1)
    written(ink, a, 19, seed=1, short=(2, 5, 8, 12, 14, 17))
    b = paper(pap, (x + .20, y + .16, z), math.pi - .32, seed=2, curl=.018)
    written(ink, b, 19, seed=2, short=(2, 4, 8, 11, 14, 17))
    c = paper(pap, (x - .60, y - .02, z), -.38, (.20, .25), 0xe4dcc6, seed=3, fold=True)       # the copy of Pushkin's letter, handed to him an hour ago
    written(ink, c, 15, seed=3, step=.052, short=(0, 7, 14))
    for i in range(7):                                                              # blank paper, squared up by nobody
        paper(pap, (x + .56 + .006 * math.sin(i * 2.1), y + .20 + .005 * math.cos(i * 3.3), z + .0012 * i), .08 + .03 * math.sin(i * 1.7), curl=.002, seed=10 + i, n=10)
    # an inkstand of bronze: a tray, the ink, the sand, a bell between; a quill in it, two beside
    s = np.array([x + .02, y - .02 + .02, z])
    br.lathe(s, [(.0, .004), (.125, .004), (.135, .010), (.138, .020), (.128, .017), (.0, .012)], 40)
    for dx, lid in ((-.075, False), (.075, True)):
        gl.lathe(s + [dx, .01, .012], [(.024, 0), (.030, .008), (.030, .04), (.020, .05), (.018, .058)], 18), ink.lathe(s + [dx, .01, .012], [(0, .002), (.027, .004), (.027, .030 if lid else .034), (0, .031 if lid else .035)], 14, c=0x0c0a10 if not lid else 0xb9a47c)
        br.ring(s + [dx, .01, .070], .020, .004, 'z', 18, 6)
    br.lathe(s + [0, .015, .014], [(.034, 0), (.031, .012), (.022, .034), (.012, .044), (.006, .05), (.011, .066), (.006, .078), (0, .08)], 18)
    quill(fe, s + [-.075, .01, .030], 1.9, 1.12, .27, seed=1), quill(fe, (x - .13, y - .235, z + .002), .62, .035, .26, 0xd9d2c2, 2), quill(fe, (x + .33, y + .02, z + .002), 2.5, .03, .24, 0xcfc8bb, 3)
    # sealing-wax, a seal, a penknife, a candle that was lit in the morning and put out
    wax.box((x + .40, y - .16, z), (x + .49, y - .148, z + .011), 0x7a1d18, R=None)
    br.lathe((x + .455, y - .08, z), [(.011, 0), (.012, .008), (.006, .014), (.008, .03), (.012, .05), (.008, .062), (0, .064)], 14)
    k = np.array([x - .66, y + .27, z])
    br.lathe(k, [(0, .002), (.062, .002), (.066, .008), (.050, .015), (.018, .026), (.013, .05), (.018, .07), (.012, .10), (.013, .17), (.022, .185), (.030, .19), (.030, .196), (.013, .198)], 26)
    wax.lathe(k, [(.0105, .19), (.0105, .295), (.0095, .302), (.006, .300), (0, .297)], 16), wax.tube([k + [.010, 0, .30], k + [.0125, .002, .27], k + [.0128, .002, .235]], [.002, .0035, .0045], 7)
    ink.tube([k + [0, 0, .297], k + [.001, .001, .304], k + [.004, .002, .310]], .0009, 5, c=0x14100d)
    # a cup of coffee gone cold on d'Archiac's side
    t = np.array([x + .50, y - .02 + .02, z])
    por.lathe(t, [(0, .004), (.040, .004), (.062, .013), (.071, .019), (.070, .021), (.060, .016), (0, .009)], 30), por.lathe(t, [(.020, .010), (.026, .014), (.037, .032), (.041, .058), (.0415, .062), (.039, .060), (.034, .034), (.0, .018)], 26)
    por.tube([t + [.040, 0, .05], t + [.058, 0, .052], t + [.061, 0, .038], t + [.044, 0, .026]], .0032, 7), ink.lathe(t, [(0, .046), (.0372, .046)], 22, c=0x1c0f08)
    br.tube([t + [-.05, .02, .021], t + [.01, .055, .023]], [.0045, .0018], 7), br.ball(t + [-.056, .017, .021], (.010, .007, .002), 10)
    # his cap and his gloves: white crown, red band; laid down as one lays them who means to stay a minute
    cap = Web('cloth', 0xd9d6cd)
    q = np.array([x - .665, y - .32, z])
    Rr = rot(.5) @ rot(-.10, 'x')
    cap.lathe(q, [(.088, .002), (.090, .045), (.0905, .047)], 34, c=0x8e211c, R=Rr), cap.lathe(q, [(.0905, .047), (.105, .066), (.122, .080), (.120, .092), (.095, .097), (0, .094)], 34, R=Rr), cap.lathe(q, [(.086, .004), (.086, .06), (0, .07)], 24, c=0x3a2c22, R=Rr)
    vis = Web('patent', 0x131214)
    u, v = np.meshgrid(np.linspace(-1.05, 1.05, 24), np.linspace(0, 1, 7))
    r = .089 + v * .052 * np.cos(u * 1.3)
    vis.grid(np.stack([np.sin(u) * r, -np.cos(u) * r, .010 - v * .012 + .006 * np.cos(u)], -1) @ Rr.T + q)
    add('desk-paper', pap), add('desk-ink', ink), add('desk-bronzes', br), add('desk-wax', wax), add('desk-porcelain', por), add('desk-glass', gl), add('desk-quills', fe), add('his-cap', cap), add('his-peak', vis)
    return a


def chair(wood, seat, at, turn, c=RED, cloth=0x365446, arms=False):
    """a chair with a back like a trough, as in the 1830s"""
    w, s = Web('mahogany', c), Web('cloth', cloth)
    hw, d, h = .235, .44, .43
    for sx in (-1, 1):
        q = np.linspace(0, 1, 12)
        w.tube(np.stack([sx * (hw - .02 + .03 * (1 - q) ** 2), .015 - .05 * (1 - q) ** 2, h * q], 1), .017 + .008 * q, 10)
        w.tube(np.stack([sx * (hw - .03 + .02 * (1 - q)), d + .10 * (1 - q) ** 1.6, h * q], 1), .017 + .007 * q, 10)
        k = np.linspace(0, 1, 16)
        w.tube(np.stack([sx * (hw - .025 + .008 * np.sin(k * 3)), d + .02 + .15 * k ** 1.5, h - .02 + .47 * k], 1), .020 - .004 * k, 9)
    rounded(w, (-hw, -.01, h - .06), (hw, d + .02, h), .008)
    u = np.linspace(-1, 1, 18)
    for z, t, th in ((.885, .055, .013), (.64, .030, .010)):
        k = (z - h + .02) / .47
        y = d + .02 + .15 * k ** 1.5 + .045 * (1 - u ** 2)
        w.grid(np.stack([np.stack([u * (hw - .02), y + a, np.full(18, z + b) + .012 * (1 - u ** 2)], 1) for a, b in ((-th, -t), (th, -t), (th, t), (-th, t))], 1), (False, True))
    a, b = np.meshgrid(np.linspace(-1, 1, 24), np.linspace(-1, 1, 24))
    e = np.clip((1 - np.maximum(np.abs(a), np.abs(b))) / .22, 0, 1)
    s.grid(np.stack([a * (hw - .02), .215 + b * (d / 2 - .012), h + .046 * np.sin(e * math.pi / 2) ** .7 + .006 * fbm(a * 2, b * 2, 33)], -1))
    if arms:
        for sx in (-1, 1):
            w.tube(np.array([(sx * hw, d + .06, .68), (sx * (hw + .03), .30, .67), (sx * (hw + .035), .10, .655), (sx * (hw + .02), .03, .62), (sx * hw, .04, .43)]), [.016, .018, .021, .019, .017], 10)
    R = rot(turn)
    wood.take(w, R, (*at, 0)), seat.take(s, R, (*at, 0))


def furniture(add):
    wood, seat = Web('mahogany', RED), Web('cloth', 0x365446)
    x, y = DESK
    chair(wood, seat, (x + .22, y + .62), .22, arms=True)                            # d'Archiac's, pushed back as he rose
    chair(wood, seat, (x - .40, y - 1.02), math.pi - .55)                            # his own, turned aside: he has not sat down
    chair(wood, seat, (-2.55, 3.18), .05)
    add('chairs-wood', wood), add('chairs-cloth', seat)
    # the stove in the far left corner: white tiles, a brass door, warm since the morning
    tile, br, fire = Web('porcelain', 0xe9e7df), Web('gilt', BRONZE), Web('iron', 0x15110f)
    sx0, sx1, sy0, sy1 = X0 + .02, X0 + 1.02, Y1 - .72, Y1 - .02
    rng = np.random.default_rng(9)
    rounded(tile, (sx0, sy0 - .05, 0), (sx1 + .05, sy1, .20), .012)
    for face in (0, 1):
        L = sx1 - sx0 if face == 0 else sy1 - sy0
        nx = int(round(L / .21))
        for i in range(nx):
            for j in range(11):
                a, b, z0, z1 = i * L / nx + .002, (i + 1) * L / nx - .002, .20 + j * .245 + .002, .20 + (j + 1) * .245 - .002
                if face == 0 and 1 <= i <= 2 and j == 1:
                    continue
                c = lin(0xe9e7df) * (1 + .05 * rng.normal())
                u, v = np.meshgrid(np.linspace(0, 1, 7), np.linspace(0, 1, 7))
                e = np.clip(np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)) / .06, 0, 1) ** .5 * .006
                if face == 0:
                    P = np.stack([sx0 + a + u * (b - a), sy0 - e, z0 + v * (z1 - z0)], -1)
                else:
                    P = np.stack([sx1 + e, sy0 + a + u * (b - a), z0 + v * (z1 - z0)], -1)
                tile.grid(P, c=c)
    top = .20 + 11 * .245
    rounded(tile, (sx0, sy0 - .03, top), (sx1 + .03, sy1, top + .06), .012), rounded(tile, (sx0, sy0 - .07, top + .06), (sx1 + .07, sy1, top + .12), .014)
    fire.box((sx0 + .01, sy0 + .005, .21), (sx1 - .01, sy1, top))
    m, mz = sx0 + .5, .20 + 1.5 * .245
    rounded(br, (m - .175, sy0 - .022, mz - .10), (m + .175, sy0 + .004, mz + .105), .006)
    for s in (-1, 1):
        br.tube([(m + s * .085 - .07, sy0 - .026, mz - .082), (m + s * .085 + .07, sy0 - .026, mz - .082), (m + s * .085 + .07, sy0 - .026, mz + .085), (m + s * .085 - .07, sy0 - .026, mz + .085)], .004, 6, True)
    br.ball((m + .02, sy0 - .038, mz), .012, 10)
    add('stove-tile', tile), add('stove-brass', br), add('stove-dark', fire)
    # a case of papers and books against the far wall
    case, pages, books = Web('mahogany', 0x4f2413), Web('paper', 0xd8cdb2), Web('leather', 0x5a3a24)
    cx0, cx1, cy = -.95, .75, Y1 - .40
    rounded(case, (cx0 - .04, cy - .03, 0), (cx1 + .04, Y1, .10), .008), rounded(case, (cx0 - .05, cy - .05, 2.30), (cx1 + .05, Y1, 2.36), .012), rounded(case, (cx0 - .02, cy - .02, 2.22), (cx1 + .02, Y1, 2.30), .006)
    slab(case, (cx0, Y1 - .02, .1), (cx1 - cx0, 0, 0), (0, 0, 2.15), 30, 40)
    for x_ in (cx0, (cx0 + cx1) / 2 - .012, cx1 - .025):
        rounded(case, (x_, cy, .10), (x_ + .025, Y1, 2.24), .004)
    levels = (.10, .52, .88, 1.24, 1.60, 1.92)
    for z in levels:
        rounded(case, (cx0, cy + .02, z), (cx1, Y1, z + .022), .004)
    tones = (0x5a2f1c, 0x3b2417, 0x6c4a2b, 0x2d3a30, 0x6a1f1c, 0x8a7350, 0x33291f, 0x4a4b3c)
    for q, (a, b) in enumerate(((cx0 + .03, (cx0 + cx1) / 2 - .016), ((cx0 + cx1) / 2 + .018, cx1 - .03))):
        for r, z in enumerate(levels):
            room = (levels[r + 1] if r < 5 else 2.22) - z - .03
            u = a
            if (r, q) in ((0, 0), (0, 1), (1, 1)):                                   # boxes for papers, tied with tape
                while u < b - .10:
                    w_ = rng.uniform(.075, .10)
                    c = lin(int(rng.choice((0x5d6d58, 0x7a6a4c, 0x51606a)))) * rng.uniform(.8, 1.15)
                    rounded(books, (u, cy + .05 + rng.uniform(0, .02), z + .022), (u + w_ - .004, Y1 - .04, z + .022 + min(room - .03, .31)), .004, c)
                    pages.box((u + .015, cy + .043, z + .10), (u + w_ - .02, cy + .052, z + .17), 0xe6dec6)
                    u += w_
                continue
            while u < b - .02:
                w_, hh = rng.uniform(.018, .046), min(room - .015, rng.uniform(.19, .29))
                if u + w_ > b or rng.random() < .025:
                    u += .05
                    continue
                c = lin(int(rng.choice(tones))) * rng.uniform(.7, 1.3)
                y0 = cy + .04 + rng.uniform(0, .035)
                lean = rng.normal(0, .015) + (.16 if rng.random() < .05 else 0)
                Rl = rot(lean, 'y')
                o = (u + w_ / 2, 0, z + .022)
                t = np.linspace(-1, 1, 7)
                S = np.stack([np.stack([t * w_ / 2, np.full(7, y0) + .006 * t ** 2, np.full(7, k)], 1) for k in np.linspace(0, hh, 9)], 0)
                books.grid(S @ Rl.T + o, c=c)
                books.box((-w_ / 2, y0 + .006, 0), (-w_ / 2 + .002, y0 + .17, hh), c, R=Rl, at=o), books.box((w_ / 2 - .002, y0 + .006, 0), (w_ / 2, y0 + .17, hh), c, R=Rl, at=o)
                pages.box((-w_ / 2 + .002, y0 + .010, .003), (w_ / 2 - .002, y0 + .165, hh - .005), R=Rl, at=o)
                for k in (.16, .30, .70, .84):                                       # bands and a little gold on the back
                    br_ = lin(0xa9812f)
                    books.tube(np.stack([t * w_ * .5, np.full(7, y0 - .0008) + .006 * t ** 2, np.full(7, hh * k)], 1) @ Rl.T + o, .0011, 4, c=br_ if rng.random() < .8 else c * .7)
                u += w_ + .0015
    add('case-wood', case), add('case-books', books), add('case-pages', pages)
    # a clock on the case: it is twenty-five minutes past two
    cl, face, hands = Web('gilt', BRONZE), Web('porcelain', 0xf0ede2), Web('iron', 0x17130f)
    o = np.array([-.10, cy + .17, 2.36])
    for lo, hi in (((-.13, -.07, 0), (.13, .07, .03)), ((-.105, -.055, .03), (.105, .055, .05))):
        rounded(cl, np.array(lo) + o, np.array(hi) + o, .006)
    for sx in (-1, 1):
        cl.lathe(o + [sx * .075, 0, .05], [(.014, 0), (.010, .01), (.0095, .14), (.014, .15)], 12)
    cl.lathe(o + [0, -.045, .225], [(.0, 0), (.072, 0), (.078, .015), (.078, .075), (.07, .085), (0, .088)], 34, R=rot(math.pi / 2, 'x') @ rot(math.pi, 'x'))
    f_ = o + [0, -.050, .225]
    face.lathe(f_, [(0, .0), (.062, .0), (.064, -.004)], 34, R=rot(math.pi / 2, 'x')), cl.ring(f_ + [0, -.002, 0], .067, .006, 'y', 36, 8)
    cl.lathe(o + [0, 0, .30], [(.03, 0), (.022, .02), (.012, .035), (.024, .06), (.018, .085), (0, .10)], 16)
    at = lambda a_, r: f_ + np.array([math.sin(a_) * r, -.004, math.cos(a_) * r])
    for i in range(12):
        hands.rod(at(i / 12 * math.tau, .046), at(i / 12 * math.tau, .055), .0014 if i % 3 else .0022, 4)
    hands.rod(at(0, -.006), at((2 + 25 / 60) / 12 * math.tau, .031), .0019, 5), hands.rod(at(0, 0) + [0, -.0015, 0], at(25 / 60 * math.tau, .049), .0013, 5)
    add('clock-bronze', cl), add('clock-face', face), add('clock-hands', hands)
    # between the windows a glass in a gilt frame over a small table; behind him a sofa
    fr, gl_ = Web('gilt', BRONZE), Web('mirror', 0xb9c2c0, False)
    ym = (WIN[0][1] + WIN[1][0]) / 2
    slab(gl_, (X1 - .022, ym + .155, 1.10), (0, -.31, 0), (0, 0, 1.50), 2, 2)
    for a, b in (((ym - .155, 1.10), (ym + .155, 1.10)), ((ym + .155, 1.10), (ym + .155, 2.60)), ((ym + .155, 2.60), (ym - .155, 2.60)), ((ym - .155, 2.60), (ym - .155, 1.10))):
        fr.tube([(X1 - .024, *a), (X1 - .024, *b)], .024, 10), fr.tube([(X1 - .036, *a), (X1 - .036, *b)], .008, 8)
    add('mirror-frame', fr), add('mirror', gl_)
    sofa, sc = Web('mahogany', RED), Web('cloth', 0x365446)
    rounded(sofa, (-1.1, Y0 + .10, .12), (1.0, Y0 + .78, .26), .015)
    for x_ in (-1.1, .92):
        rounded(sofa, (x_, Y0 + .10, .0), (x_ + .08, Y0 + .80, .62), .015)
    a, b = np.meshgrid(np.linspace(-1, 1, 60), np.linspace(-1, 1, 24))
    e = np.clip((1 - np.maximum(np.abs(a) ** 6, np.abs(b))) / .3, 0, 1)
    sc.grid(np.stack([-.05 + a * .97, Y0 + .46 + b * .32, .26 + .17 * np.sin(e * math.pi / 2) ** .5 + .008 * fbm(a * 6, b * 2, 36)], -1))
    sc.grid(np.stack([-.05 + a * .99, Y0 + .16 - .05 * np.sin(e * math.pi / 2) * -1, .62 + b * .30 + .02 * np.cos(a * 1.5)], -1))
    sofa.tube([(-1.10, Y0 + .14, .90), (-.5, Y0 + .13, .95), (-.05, Y0 + .13, .965), (.4, Y0 + .13, .95), (1.0, Y0 + .14, .90)], .028, 10)
    add('sofa-wood', sofa), add('sofa-cloth', sc)


def outside(add):
    """what is seen through the panes: a low house over the way with snow on it, a wall of a yard, a lime"""
    import town, west
    from web import Web
    pieces = {}
    def put(n, w):
        pieces.setdefault((w.mat, w.smooth), Web(w.mat, 0xffffff, w.smooth)).take(w, rot(-math.pi / 2), (0, 0, -5.2))
    # in the town's own axes the house looks to -y; the room's windows look to +x
    town.house(put, 'over', (-16, 30), 0, 24, 11, 2, 0xd3b06a, axes=9, seed=77, arch=(3,), ground_h=3.0, h=2.9)
    town.house(put, 'over2', (9, 31.5), 0, 20, 11, 2, 0xb9b8a4, axes=7, seed=78, ground_h=2.9, h=2.7)
    b, s = Web('wood', 0x3a332c), Web('snow', 0xdfe4ec)
    west.lime(b, s, (-4.4, 13.5), 9.0, 41, 4), west.lime(b, s, (3.2, 17.0), 10.5, 42, 4)
    put('t', b), put('s', s)
    g = Web('snow', 0xe9edf3)
    X, Y = np.meshgrid(np.linspace(-40, 40, 90), np.linspace(1, 30, 50))
    g.grid(np.stack([X, Y, .06 * fbm(X * .4, Y * .4, 3)], -1))
    put('g', g)
    for (m, sm_), w in pieces.items():
        add(f'out-{m}{"" if sm_ else "-edge"}', w)


def build(add):
    shell(add), windows(add)
    z = desk(add)
    things(add, z), furniture(add), outside(add)

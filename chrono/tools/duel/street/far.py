"""What closes the street: the cathedral of the Transfiguration of all the Guard, V. Stasov, 1825-29 (a cube with a portico of four Ionic columns,
a great drum with its dome, four small belfries at the corners: culture.ru, object 706), and the houses that lead the eye to it. The way it stands in the
line of the street and how far, some 700 m from the river, is of the town's plan; heights by the usual reference books; its colours of 1837 are reckoned."""
import math
import numpy as np
from web import Web, lin, rot

AT, WAY = 742., (-19., 13.8)


def cathedral(add, x=-2.6, y=AT):
    wall, white, tin, gilt, pane, snow = Web('plaster', 0xd8bd7c, False), Web('plaster', 0xece7da, False), Web('iron', 0x55616a), Web('gilt', 0xc08a30), Web('pane', 0x20272e, False), Web('snow', 0xe9edf3)
    R, H = 15.5, 14.6
    wall.box((x - R, y - R, 0), (x + R, y + R, H))
    for z0, z1, o in ((0, 1.1, .5), (H - 2.3, H - 1.9, .25), (H - .5, H, .8), (H, H + .5, 1.1)):
        white.box((x - R - o, y - R - o, z0), (x + R + o, y + R + o, z1))
    snow.box((x - R - .9, y - R - .9, H + .5), (x + R + .9, y + R + .9, H + .75))
    for s in (-1, 1):                                                               # tall round-headed windows beside the portico
        pane.box((x + s * 11.6 - 1.1, y - R - .06, 3.6), (x + s * 11.6 + 1.1, y - R + .1, 9.6))
        white.box((x + s * 11.6 - 1.5, y - R - .12, 3.1), (x + s * 11.6 + 1.5, y - R + .05, 3.6))
    for k in range(3):
        white.box((x - 9.4 + k * .4, y - R - 6.2 + k * .5, k * .32), (x + 9.4 - k * .4, y - R, (k + 1) * .32))
    for i in range(4):                                                              # the portico: twelve metres high
        X = x - 7.2 + i * 4.8
        white.lathe((X, y - R - 4.4, .96), [(.86, 0), (.80, .4), (.72, .5), (.70, 4), (.60, 9.6), (.78, 9.9), (.86, 10.3), (.86, 10.6)], 14)
        pane.box((X + 1.3, y - R - .06, 1.0), (X + 3.5, y - R + .1, 6.4)) if i < 3 else None
    white.box((x - 8.7, y - R - 5.4, 11.5), (x + 8.7, y - R, 13.1))
    V = np.array([(x + a, y - R - b, z) for b in (5.6, 0) for a, z in ((-9.1, 13.1), (9.1, 13.1), (0, 16.6))])
    wall.add(V, [[0, 1, 2, 2], [0, 2, 5, 3], [1, 4, 5, 2]])
    snow.tube([(x - 9.1, y - R - 2.6, 13.35), (x, y - R - 2.6, 16.85), (x + 9.1, y - R - 2.6, 13.35)], [.25, .3, .25], 6)
    white.lathe((x, y, 0), [(8.4, H), (8.4, H + 1.2), (7.8, H + 1.3)], 40), wall.lathe((x, y, 0), [(7.7, H + 1), (7.7, 24.2)], 40), white.lathe((x, y, 0), [(7.9, 23.6), (8.5, 24.0), (8.5, 24.6), (7.9, 24.8)], 40)
    t = np.linspace(0, math.pi / 2, 12)
    tin.lathe((x, y, 0), [*[(8.0 * math.cos(a) ** .9 if a < 1.5 else .9, 24.8 + 8.2 * math.sin(a)) for a in t[:-1]], (1.0, 33.2)], 40)
    snow.lathe((x, y, 0), [(8.05 * math.cos(a), 24.95 + 8.2 * math.sin(a)) for a in t[:3]], 40)
    wall.lathe((x, y, 0), [(1.1, 32.9), (1.1, 35.4)], 12), tin.lathe((x, y, 0), [(1.4, 35.4), (1.25, 36.4), (.5, 37.4), (.08, 38.2)], 12)
    gilt.ball((x, y, 38.4), .42, 10), gilt.box((x - .11, y - .11, 38.6), (x + .11, y + .11, 41.5)), gilt.box((x - .95, y - .1, 40.2), (x + .95, y + .1, 40.42))
    for k in range(12):
        a = (k + .5) / 12 * math.tau
        pane.box((-.75, 7.62, 17.2), (.75, 7.80, 22.6), R=rot(a), at=(x, y, 0)), white.box((-.22, 7.6, 16.2), (.22, 8.05, 23.8), R=rot(a + math.pi / 12), at=(x, y, 0))
    for sx in (-1, 1):
        for sy in (-1, 1):                                                          # the four belfries at the corners
            X, Y = x + sx * 11.6, y + sy * 11.6
            white.box((X - 2.9, Y - 2.9, H + .5), (X + 2.9, Y + 2.9, H + 1.5)), wall.lathe((X, Y, 0), [(2.5, H + 1.4), (2.5, 20.6)], 16), white.lathe((X, Y, 0), [(2.9, 20.4), (2.9, 21.0), (2.5, 21.1)], 16)
            tin.lathe((X, Y, 0), [*[(2.6 * math.cos(a), 21.0 + 2.7 * math.sin(a)) for a in t[:-2]], (.35, 23.9), (.35, 24.7), (.05, 25.4)], 16)
            gilt.box((X - .06, Y - .06, 25.2), (X + .06, Y + .06, 27.6)), gilt.box((X - .5, Y - .05, 26.6), (X + .5, Y + .05, 26.74))
            for q in range(4):
                pane.box((-.7, 2.42, 16.6), (.7, 2.58, 19.6), R=rot(q * math.pi / 2), at=(X, Y, 0))
    for n, w in (('plaster', wall), ('trim', white), ('iron', tin), ('gilt', gilt), ('pane', pane), ('snow', snow)):
        add('church-far-' + n, w)


def houses(add, begin):
    """both sides of the street up to the square: whole blocks with their gates and gaps, no two of a height; Liteiny crosses at some 430 m"""
    rng = np.random.default_rng(1837)
    wall, white, pane, snow = Web('plaster', 0xd0c09c, False), Web('plaster', 0xe4dfd0, False), Web('pane', 0x27303a, False), Web('snow', 0xe9edf3)
    paints = (0xd6c69a, 0xc9a68c, 0xcfc8b4, 0xb9b99c, 0xd9b877, 0xbfb0a2, 0xd8cdb0, 0xc3b48e)
    for side, y in zip((1, -1), begin):
        x0 = WAY[1] if side > 0 else WAY[0]
        while y < 676:
            w, floors = rng.uniform(17, 38), int(rng.choice((2, 3, 3, 3, 4)))
            if 455 < y + w and y < 488:                                             # the prospect
                y = 489.
                continue
            H, c = 3.5 + 3.2 * (floors - 1) + rng.uniform(0, .7), lin(int(rng.choice(paints))) * rng.uniform(.88, 1.05)
            b = lambda web, d0, d1, y0, y1, z0, z1, col=None: web.box((min(x0 + side * d0, x0 + side * d1), y0, z0), (max(x0 + side * d0, x0 + side * d1), y1, z1), col)
            b(wall, 0, 13, y, y + w, 0, H, c), b(white, -.3, 13.2, y - .1, y + w + .1, H, H + .4), b(white, -.06, .2, y, y + w, 3.35, 3.6), b(wall, -.05, .2, y, y + w, 0, .6, lin(0x8e867c))
            m = int(w / 2.8)
            for f in range(floors):
                for i in range(m):
                    q, z = y + (i + .5) * w / m, 1.2 if f == 0 else 3.5 + 3.2 * (f - 1) + .85
                    b(pane, -.03, .1, q - .55, q + .55, z, z + (1.6 if f != 1 else 2.0), lin(0x27303a) * rng.uniform(.6, 1.6))
            V = np.array([(x0 - side * .35, y - .3, H + .4), (x0 + side * 13.3, y - .3, H + .4), (x0 + side * 13.3, y + w + .3, H + .4), (x0 - side * .35, y + w + .3, H + .4), (x0 + side * 6.5, y + 4, H + 3.4), (x0 + side * 6.5, y + w - 4, H + 3.4)])
            F = np.array([[0, 3, 5, 4], [2, 1, 4, 5], [1, 0, 4, 4], [3, 2, 5, 5]])
            snow.add(V, F if side < 0 else F[:, ::-1], lin(0xe9edf3) * rng.uniform(.9, 1))
            for _ in range(int(rng.integers(1, 4))):
                q = rng.uniform(y + 4, y + w - 4)
                b(wall, 5.2, 6.2, q, q + .8, H + 2, H + 4.6 + rng.uniform(0, .8), lin(0xb8aa98))
            y += w + (0 if rng.random() < .6 else rng.uniform(3, 6))
    for n, w in (('plaster', wall), ('trim', white), ('pane', pane), ('snow', snow)):
        add('house-far-' + n, w)


def street(add, bed):
    """the trodden snow of the street on to the square, in the houses' shadow for the most part, with the ruts of runners"""
    from web import noise
    w = Web('snow', 0xe6eaf1)
    X, Y = np.meshgrid(np.concatenate([np.linspace(*WAY, 26)]), np.arange(329., 744., 2.4))
    r = sum(np.exp(-((X - a - .5 * noise(Y * .03 + a, Y * 0, 9)) / .45) ** 2) for a in (-6.2, -4.6, -1.2, .4))
    Z = bed + .05 * noise(X * .4, Y * .3, 7) - .05 * np.clip(r, 0, 1) - .10 * (Y < 330)
    C = lin(0xe6eaf1) * (1 - .30 * np.clip(r, 0, 1)[..., None])
    w.grid(np.stack([X, Y, Z], -1), c=C.reshape(-1, 3))
    q = Web('snow', 0xe6eaf1)
    X, Y = np.meshgrid(np.linspace(-70, 60, 20), np.linspace(676, 800, 20))
    q.grid(np.stack([X, Y, X * 0 + bed - .03], -1))
    add('ground-street', w), add('ground-square', q)


def build(add, begin):
    cathedral(add), houses(add, begin), street(add, .05)

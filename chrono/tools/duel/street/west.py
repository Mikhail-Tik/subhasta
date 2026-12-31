"""What stands behind him and at his sides on the near bank: the mouth of the Moika with the first Engineers' bridge, the bare limes of the Summer
Garden beyond it, the Mikhailovsky Castle (since 1823 the Engineers' School) to the south, the gardens to the west. Far things: masses and light, no counting of windows."""
import math
import numpy as np
from web import Web, cap, fbm, lin, noise, rot, sm


def lime(w, snow, at, h, seed, level=4):
    """a bare lime of the garden, cut once and grown out again: a trunk, boughs that part and part again"""
    rng = np.random.default_rng(seed)
    c = lin(0x3a332c) * rng.uniform(.8, 1.2)

    def grow(p, d, l, r, k):
        n = 3
        P = [np.array(p, float)]
        for i in range(n):
            d = d + rng.normal(0, .13 if k else .03, 3) + [0, 0, .10 if k > 1 else 0]
            d = d / np.linalg.norm(d)
            P.append(P[-1] + d * l / n)
        w.tube(P, np.linspace(r, r * .62, n + 1), 5 if k < 2 else 3, c=c)
        if k and abs(d[2]) < .75 and r > .03:                                       # snow along the upper side of a bough
            snow.tube(np.array(P) + [0, 0, r * .75], np.linspace(r * .7, r * .3, n + 1), 3)
        if k >= level:                                                              # twigs: flat slivers, wide enough to be seen from where he stands
            m = 7
            wide = .004 + .00016 * math.hypot(at[0], at[1])
            b0 = P[1] + (P[-1] - P[1]) * rng.uniform(0, 1, (m, 1))
            e = d + rng.normal(0, .55, (m, 3)) + [0, 0, .18]
            e = e / np.linalg.norm(e, axis=1)[:, None] * l * rng.uniform(.6, 1.5, (m, 1))
            u = np.cross(e, rng.normal(0, 1, (m, 3)))
            u = u / (np.linalg.norm(u, axis=1)[:, None] + 1e-9) * wide
            b1 = b0 + e * .55 + rng.normal(0, .06 * l, (m, 3))
            Q = np.stack([b0 - u, b0 + u, b1 + u * .7, b1 - u * .7, b0 + e], 1).reshape(-1, 3)
            i = np.arange(m)[:, None] * 5
            w.add(Q, np.concatenate([i + [0, 1, 2, 3], i + [3, 2, 4, 4]]), c * 1.25)
            return
        for j in range(rng.integers(3, 5) if k < 2 else 3 if k < 3 else 2):
            a, t = rng.uniform(0, math.tau), rng.uniform(.35, .75) if k else rng.uniform(.30, .62)
            u = np.cross(d, [0, 0, 1.]) if abs(d[2]) < .95 else np.array([1., 0, 0])
            u /= np.linalg.norm(u)
            v = np.cross(d, u)
            e = d * math.cos(t) + (u * math.cos(a) + v * math.sin(a)) * math.sin(t)
            q = P[-1] if j < 2 else P[rng.integers(1, n + 1)]
            grow(q, e, l * rng.uniform(.55, .78), r * rng.uniform(.42, .60), k + 1)
    grow((at[0], at[1], 0), np.array([rng.normal(0, .03), rng.normal(0, .03), 1.]), h * .30, h * .021, 0)


def west(add, house, moika, ICE):
    from bridge import quay_rail, rail
    x0, x1 = moika
    iron, stone, white, gilt = Web('iron', 0x1c2226), Web('granite', 0x9a8c84, False), Web('snow', 0xe9edf3), Web('gilt', 0xb8842c)
    for x, s in ((x1, -1), (x0, 1)):                                                # the Moika's walls
        for k in range(5):
            for i, y in enumerate(np.arange(-120 - .8 * (k % 2), .2, 2.6)):
                q = float(noise(y * 2.1, k * 5.3 + x, 80))
                stone.box((min(x, x - s * .5), y, .02 - (k + 1) * .55), (max(x, x - s * .5), y + 2.58, .02 - k * .55), c=lin(0x93867f) * (1 + .22 * q))
        for i, y in enumerate(np.arange(-6., -118, -7.6)):                          # the same rail along it
            if -19 < y < -5.5:
                continue
            u = x - s * .55
            stone.box((u - .36, y - .36, 0), (u + .36, y + .36, 1.12)), cap(white, u - .4, u + .4, y - .4, y + .4, 1.12, .12, seed=i, cell=.12)
            for z, r in ((.98, .034), (.16, .020)):
                iron.rod((u, y, z), (u, y - 7.6, z), r, 5)
            for j in range(1, 20):
                iron.rod((u, y - j * .38, .16), (u, y - j * .38, .98), .011, 4)
    # the first Engineers' bridge, cast iron, 1824–25: one flat arch, the rail made of short spears with gilded points
    ya, yb = -17.5, -7.
    t = np.linspace(0, 1, 26)
    X, Z = x0 - 1 + t * (x1 - x0 + 2), .02 + .95 * np.sin(t * math.pi)
    for y in (ya, yb):
        iron.grid(np.stack([np.stack([X, np.full(26, y + e), Z + d - (0 if d > -.2 else .9 * (1 - np.sin(t * math.pi) ** .5))], 1) for e, d in ((-.12, .12), (.12, .12), (.12, -.55), (-.12, -.55))], 1), (False, True))
        for i in range(74):
            s = (i + .5) / 74
            x, z = x0 - 1 + s * (x1 - x0 + 2), .02 + .95 * math.sin(s * math.pi)
            iron.rod((x, y, z), (x, y, z + (1.15 if i % 6 else 1.55)), .016 if i % 6 else .05, 5)
            gilt.lathe((x, y, z + (1.15 if i % 6 else 1.55)), [(.0, 0), (.034, .04), (.0, .19)], 5)
        for h in (.25, .85):
            iron.tube(np.stack([X, np.full(26, y), Z + h], 1), .018, 5)
    Y = np.linspace(ya, yb, 6)
    g = np.stack([np.broadcast_to(X[:, None], (26, 6)), np.broadcast_to(Y, (26, 6)), Z[:, None] + .10 + .03 * fbm(X[:, None] * .7, Y * .9, 5)], -1)
    white.grid(g)
    # the Summer Garden: limes in rows that a hundred and twenty winters have broken
    bark, high = Web('wood', 0x3a332c), Web('snow', 0xdfe4ec)
    rng = np.random.default_rng(1704)
    k = 0
    for i, x in enumerate(np.arange(-68, -150, -6.2)):
        for j, y in enumerate(np.arange(-5, -118, -6.8)):
            if rng.random() < .13:
                continue
            far = math.hypot(x, y)
            lime(bark, high, (x + rng.normal(0, .8), y + rng.normal(0, .9)), rng.uniform(14, 22), 1000 + k, 3 if far < 84 else 2)
            k += 1
    for x, y, h in ((-14.5, -9.5, 9.5), (-24, -11.2, 11), (-35.5, -10.3, 8.2)):       # a few by the road, younger
        lime(bark, high, (x, y), h, int(-x * 10), 4)
    # south of the road the garden of the Mikhailovsky palace, behind it and before the castle: closed ranks, so that no bare field shows between them
    n = 0
    for x in np.arange(17.5, 150, 6.6):
        for y in np.arange(-33, -186, -8.2):
            if rng.random() < .22 or (x > 118 and y > -128):
                continue
            far = math.hypot(x, y)
            lime(bark, high, (x + rng.normal(0, 1.4), y + rng.normal(0, 1.7)), rng.uniform(11, 20), 3000 + n, 3 if far < 62 else 2)
            n += 1
    for i in range(34):                                                             # single trees by the road and before the castle
        x, y = (rng.uniform(44, 122), rng.uniform(-32, -12)) if i < 24 else (rng.uniform(-40, -14), rng.uniform(-190, -40))
        lime(bark, high, (x, y), rng.uniform(9, 16), 4000 + i, 3 if math.hypot(x, y) < 60 else 2)
    fence = Web('iron', 0x1c2226)                                                   # its railing along the road
    for i, y in enumerate(np.arange(-28, -188, -6.)):
        fence.box((13.8, y - .2, 0), (14.2, y + .2, 2.1), c=0x8d8078), cap(white, 13.75, 14.25, y - .25, y + .25, 2.1, .14, seed=i, cell=.12)
        for z in (.35, 1.75):
            fence.rod((14, y, z), (14, y - 6, z), .022, 4)
        for j in range(1, 20):
            fence.rod((14, y - j * .3, .2), (14, y - j * .3, 1.95), .013, 3)
    add('quay-garden-rail', fence)
    # the road to the Field of Mars: low posts on both sides, lamps, heaps of shovelled snow
    post = Web('wood', 0x55504a)
    for sx in (-1, 1):
        for i, y in enumerate(np.arange(-21, -178, -5.2)):
            x = sx * (7.4 + .05 * math.sin(i * 3.1))
            post.lathe((x, y, 0), [(.15, 0), (.135, .82), (.10, .90), (0, .92)], 9)
            white.lathe((x, y, 0), [(.13, .88), (.10, .97 + .03 * math.sin(i)), (0, 1.0)], 9)
        for i, y in enumerate(np.arange(-34, -178, -29)):
            x = sx * 8.2
            post.box((x - .08, y - .08, 0), (x + .08, y + .08, 3.4), top=(.86, .86)), iron.lathe((x, y, 0), [(.10, 3.4), (.19, 3.82), (.28, 3.84), (.09, 4.02), (0, 4.14)], 6)
    heaps = Web('snow', 0xe6eaf1)
    for i in range(30):
        x, y = rng.choice((-1, 1)) * rng.uniform(8.8, 13), rng.uniform(-170, -20)
        r = rng.uniform(.7, 1.9)
        X, Y = np.meshgrid(np.linspace(-1.3, 1.3, 15), np.linspace(-1.3, 1.3, 15))
        heaps.grid(np.stack([x + X * r, y + Y * r * 1.3, .05 + r * .42 * np.exp(-(X ** 2 + Y ** 2) * 1.9) * (1 + .5 * fbm(X * 2 + i, Y * 2, 7)) - .03], -1))
    add('quay-posts', post), add('ground-heaps', heaps)
    # the castle: a square of brick-red walls over a granite foot, a green roof, the flag tower's spire of its church
    house(add, 'castle', (134, -30), -math.pi / 2, 92, 26, 3, 0xb27a66, trim=0xc9b7a2, roof=0x56645a, axes=21, ground_h=6.4, h=5.6, attic=2.6, seed=60, fine=False)
    house(add, 'castle-n', (134, -122), 0, .1 + 26, 30, 3, 0xb27a66, trim=0xc9b7a2, roof=0x56645a, axes=6, ground_h=6.4, h=5.6, attic=2.6, seed=61, fine=False)
    wall = Web('plaster', 0xb27a66, False)
    spire = Web('gilt', 0xb8842c)
    wall.lathe((190, -78, 0), [(4.5, 18), (4.5, 27), (3, 28)], 8), spire.lathe((190, -78, 0), [(3.1, 28), (1.6, 32), (.6, 38), (.12, 49), (0, 50)], 8)
    add('house-castle-tower', wall), add('house-castle-spire', spire)
    # what closes the view: across the Field of Mars the long barracks of the Pavlovsky regiment (V. Stasov, 1817-19), roofs over the garden to the north and west
    house(add, 'barracks', (62, -262), math.pi, 118, 18, 3, 0xd8b667, axes=39, ground_h=4.2, h=4.2, attic=1.2, seed=70, fine=False, portico=True)
    for i, (x, y, w, fl, c, t) in enumerate(((-66, -222, 44, 3, 0xcfc09d, math.pi), (-112, -176, 40, 3, 0xc9b48c, math.pi - .5), (-160, -112, 46, 4, 0xbfb8a6, math.pi / 2), (-168, -56, 44, 3, 0xd7c7a0, math.pi / 2), (-172, -4, 40, 3, 0xc9a98d, math.pi / 2),
                                             (112, -238, 40, 3, 0xd3c39b, math.pi), (160, -214, 40, 3, 0xc7b092, math.pi))):
        house(add, f'west{i}', (x, y), t, w, 14, fl, c, seed=80 + i, fine=False)
    for name_, w in (('quay-moika-iron', iron), ('ground-moika', stone), ('quay-moika-snow', white), ('quay-moika-gilt', gilt), ('trees-bark', bark), ('trees-snow', high)):
        add(name_, w)
    print('limes', k + n + 34, bark.n, high.n)

"""Одежда 1837 года поверх тела: шинель с пелериной, фуражка, перевязь, глаза. Всё строится формулами в позе покоя.
Реконструкция: общий покрой офицерской шинели николаевского времени; по изданию не сверено (см. README шага)."""
import numpy as np

SECT = 36
TOP, WAIST, HEM = 1.47, 0.98, 0.34
CHAINS = 10
KNEE = 0.66   # где юбка шинели ломается, когда он сидит

COAT = (88, 92, 96); CAPE = (92, 96, 100); COLLAR = (22, 22, 24); CAP = (38, 52, 44); BAND = (20, 20, 22); PIPING = (150, 40, 34)
SLING = (24, 24, 28); SKIN = (205, 168, 150); TROUSERS = (40, 52, 46); BOOT = (18, 18, 20); GLOVE = (170, 150, 120)


def grid(rings, close=True):
    """Сетка из колец одинаковой длины: вершины (R*S, 3) и треугольники."""
    R, S = len(rings), len(rings[0]); f = []
    for i in range(R - 1):
        for j in range(S if close else S - 1):
            a, b = i * S + j, i * S + (j + 1) % S; c, d = a + S, b + S
            f += [[a, b, c], [b, d, c]]
    return np.concatenate(rings), np.array(f)


def outline(v, y, band, centre, pad, fill=None):
    """Наибольший радиус тела по секторам вокруг centre на высоте y."""
    s = v[np.abs(v[:, 1] - y) < band]
    r = np.zeros(SECT)
    if len(s):
        ang = np.arctan2(s[:, 0] - centre[0], s[:, 2] - centre[1]); rad = np.hypot(s[:, 0] - centre[0], s[:, 2] - centre[1])
        k = np.round(ang / (2 * np.pi) * SECT).astype(int) % SECT
        np.maximum.at(r, k, rad)
    if fill is not None: r = np.where(r > 0, r, fill)
    for _ in range(3):
        m = r > 0
        r = np.where(m, r, (np.roll(r, 1) + np.roll(r, -1)) / np.maximum(1, (np.roll(m, 1).astype(int) + np.roll(m, -1))))
    for _ in range(4): r = np.maximum(r, (np.roll(r, 1) + 2 * r + np.roll(r, -1)) / 4)   # выпуклее: ткань не затекает в ямы
    return r + pad


def ring(centre, y, r):
    a = np.arange(SECT) / SECT * 2 * np.pi
    return np.stack([centre[0] + r * np.sin(a), np.full(SECT, y), centre[1] + r * np.cos(a)], 1)


def dress(body):
    """Возвращает части одежды: [(вершины, треугольники, цвет, чем привязаны)] и опорные точки юбки."""
    ix = body.ix; v = body.v
    main = body.si[:, 0]
    arm = np.isin(main, [ix(f'{n}.{s}') for n in ('upperarm01', 'lowerarm01', 'wrist') for s in 'LR'])
    torso = v[~arm]
    zc = lambda y: np.array([0.0, np.interp(y, [0.9, 1.2, 1.5], [0.0, 0.01, 0.0])])
    parts = []

    # корпус шинели и юбка
    ys = np.concatenate([np.linspace(TOP, WAIST, 14), np.linspace(WAIST, HEM, 17)[1:]])
    hip = outline(torso, 0.93, 0.05, zc(0.93), 0.035)
    rings = []
    for y in ys:
        if y >= WAIST - 1e-6:
            r = outline(torso[np.abs(torso[:, 0]) < 0.215], y, 0.035, zc(y), 0.032)
            if y < 1.08: r = np.maximum(r, hip * (0.9 + 0.1 * (1.08 - y) / 0.1))
        else:
            u = (WAIST - y) / (WAIST - HEM)
            r = np.maximum(hip, hip.mean() * 0.95) + 0.115 * u ** 0.9
        rings.append(ring(zc(y), y, r))
    cv, cf = grid(rings); parts.append((cv, cf, COAT, 'coat'))
    hem = ring(zc(HEM), HEM, np.linalg.norm((rings[-1] - [0, HEM, 0])[:, [0, 2]], axis=1) - 0.012)   # подгиб: край не бумажный
    hv, hf = grid([rings[-1], hem]); parts.append((hv, hf[:, ::-1], (60, 62, 66), 'coat'))

    # рукава
    for s in 'LR':
        a, b, c = body.head[ix(f'upperarm01.{s}')], body.head[ix(f'lowerarm01.{s}')], body.head[ix(f'wrist.{s}')]
        rr = []
        for p, q, r0, r1, t0 in ((a, b, 0.078, 0.066, 0.12), (b, c, 0.066, 0.052, 0.0)):
            d = (q - p) / np.linalg.norm(q - p); e1 = np.cross(d, [0, 0, 1.0]); e1 /= np.linalg.norm(e1); e2 = np.cross(d, e1)
            for t in np.linspace(t0, 1.0, 7)[: (6 if t0 else 7)]:
                o = p + (q - p) * t; rad = r0 + (r1 - r0) * t
                ang = np.arange(16) / 16 * 2 * np.pi
                rr.append(o + rad * (np.cos(ang)[:, None] * e1 + np.sin(ang)[:, None] * e2))
        sv, sf = grid(rr); parts.append((sv, sf if s == 'L' else sf[:, ::-1], COAT, 'near'))
        cu = rr[-1].mean(0) + (rr[-1] - rr[-1].mean(0)) * 0.7
        uv, uf = grid([rr[-1], cu]); parts.append((uv, uf if s == 'L' else uf[:, ::-1], (60, 62, 66), 'near'))

    # пелерина: от ворота до локтей, поверх плеч и перевязи
    rings = []
    neck = np.array([0.0, -0.015])
    for k, y in enumerate(np.linspace(1.505, 1.13, 11)):
        u = k / 10
        wide = outline(v, y, 0.03, neck, 0.03)
        cone = 0.085 + 0.36 * u ** 0.8
        r = np.minimum(np.maximum(wide, 0.085 + 0.16 * u), cone) if k else np.full(SECT, 0.085)
        a = np.arange(SECT) / SECT * 2 * np.pi
        r = r + 0.035 * u * np.abs(np.sin(a)) ** 2      # над плечами и рукой пелерина лежит свободнее
        rings.append(ring(neck, y, r))
    pv, pf = grid(rings); parts.append((pv, pf, CAPE, 'near'))
    inner = ring(neck, 1.13, np.linalg.norm((rings[-1] - [0, 1.13, neck[1]])[:, [0, 2]], axis=1) - 0.012)
    iv, i_f = grid([rings[-1], inner]); parts.append((iv, i_f[:, ::-1], (60, 62, 66), 'near'))

    # стоячий воротник
    r = outline(v, 1.52, 0.025, neck, 0.012)
    kv, kf = grid([ring(neck, 1.495, r + 0.012), ring(neck, 1.535, r + 0.004), ring(neck, 1.535, r - 0.004), ring(neck, 1.50, r - 0.004)])
    parts.append((kv, kf[:, ::-1], COLLAR, 'neck01'))

    # фуражка: околыш, тулья, козырёк
    hc = np.array([0.0, body.head[ix('head')][2] + 0.035]); top = v[:, 1].max()
    yb = top - 0.10
    r = outline(v, yb, 0.02, hc, 0.006)
    for rr, c in (([ring(hc, yb, r), ring(hc, yb + 0.04, r + 0.002)], BAND), ([ring(hc, yb + 0.04, r + 0.003), ring(hc, yb + 0.046, r + 0.005)], PIPING),
                  ([ring(hc, yb + 0.046, r + 0.005), ring(hc, yb + 0.082, r + 0.02), ring(hc, yb + 0.09, r + 0.012), ring(hc, yb + 0.093, r * 0.55), ring(hc, yb + 0.093, r * 0.02)], CAP)):
        fv, ff = grid(rr); parts.append((fv, ff[:, ::-1], c, 'head'))
    a = np.linspace(-0.85, 0.85, 13)
    rf = np.interp(a, np.arange(-SECT, SECT) / SECT * 2 * np.pi, np.tile(r, 2))
    edge = lambda add, y: np.stack([hc[0] + (rf + add) * np.sin(a), np.full(13, y) - 0.4 * add, hc[1] + (rf + add) * np.cos(a)], 1)
    vv, vf = grid([edge(0.0, yb + 0.006), edge(0.05 * np.cos(a / 0.85 * np.pi / 2) ** 0.7, yb + 0.006)], close=False)
    parts.append((vv, vf, (14, 14, 15), 'head'))

    # перевязь: чёрный платок от шеи к предплечью; рука прижата к груди, поэтому платок привязан к груди целиком
    return parts


def skirt_rest(body):
    """Опорные точки цепочек юбки в позе покоя: (CHAINS, 3 точки, 3)."""
    a = np.arange(CHAINS) / CHAINS * 2 * np.pi
    pts = []
    for y, rad in ((WAIST, 0.19), (KNEE, 0.255), (HEM, 0.31)):
        pts.append(np.stack([rad * np.sin(a), np.full(CHAINS, y), rad * 0.85 * np.cos(a)], 1))
    return np.stack(pts, 1)


def skirt_weights(vert, nbones):
    """Веса вершин юбки: две соседние цепочки, верхнее и нижнее звено. Кости юбки идут после костей тела."""
    ang = np.arctan2(vert[:, 0], vert[:, 2]) / (2 * np.pi) * CHAINS
    k0 = np.floor(ang).astype(int); u = ang - k0; k0 %= CHAINS; k1 = (k0 + 1) % CHAINS
    low = np.clip((KNEE + 0.07 - vert[:, 1]) / 0.14, 0, 1); low = low * low * (3 - 2 * low)
    si = np.stack([nbones + k0 * 2, nbones + k1 * 2, nbones + k0 * 2 + 1, nbones + k1 * 2 + 1], 1)
    sw = np.stack([(1 - u) * (1 - low), u * (1 - low), (1 - u) * low, u * low], 1)
    return si, sw


def smooth_weights(si, sw, faces, nbones, rounds=28):
    """Сгладить веса по сетке: ткань гнётся плавно, без граней."""
    n = len(si); D = np.zeros((n, nbones)); np.put_along_axis(D, si, sw, 1) if False else None
    for k in range(4): np.add.at(D, (np.arange(n), si[:, k]), sw[:, k])
    e = np.concatenate([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]])
    deg = np.bincount(e[:, 0], minlength=n)[:, None].clip(1)
    for _ in range(rounds):
        acc = np.zeros_like(D); np.add.at(acc, e[:, 0], D[e[:, 1]]); D = 0.5 * D + 0.5 * acc / deg
    top = np.argsort(-D, 1)[:, :4]; tw = np.take_along_axis(D, top, 1)
    return top, tw / tw.sum(1, keepdims=True)


def paint_hair(body, col, hair=(52, 40, 30)):
    """Волосы, виски и брови цветом по коже: коротко стриженный офицер под фуражкой. Реконструкция, не портрет."""
    ix = body.ix; v = body.v; head = body.si[:, 0] == ix('head')
    eye = body.head[ix('eye.L')]; top = v[:, 1].max()
    zc = body.head[ix('head')][2] + 0.035
    back = head & (v[:, 1] > eye[1] - 0.085 + 0.9 * np.maximum(0, v[:, 2] - zc + 0.01)) & (v[:, 2] < zc + 0.045) & (v[:, 1] > eye[1] - 0.09)
    scalp = head & (v[:, 1] > eye[1] + 0.055)
    side = head & (np.abs(v[:, 0]) > 0.062) & (v[:, 2] < zc + 0.055) & (v[:, 2] > zc - 0.0) & (v[:, 1] > eye[1] - 0.075) & (v[:, 1] < eye[1] + 0.06)
    ear = head & (np.abs(v[:, 0]) > 0.078) & (v[:, 2] < zc + 0.02) & (v[:, 1] < eye[1] + 0.02)
    brow = head & (np.abs(v[:, 0]) > 0.010) & (np.abs(v[:, 0]) < 0.056) & (v[:, 1] > eye[1] + 0.016) & (v[:, 1] < eye[1] + 0.027) & (v[:, 2] > eye[2] - 0.03)
    m = (back | scalp | side) & ~ear
    col[m] = hair; col[brow] = np.array(hair) * 0.5 + col[brow] * 0.5
    lips = head & (np.abs(v[:, 0]) < 0.026) & (v[:, 1] > eye[1] - 0.078) & (v[:, 1] < eye[1] - 0.064) & (v[:, 2] > eye[2] - 0.012)
    col[lips] = col[lips] * 0.6 + np.array((150, 84, 80)) * 0.4
    return col

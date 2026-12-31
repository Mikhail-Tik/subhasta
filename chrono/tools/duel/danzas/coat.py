"""Одежда 1837 года поверх тела: шинель с пелериной, фуражка, перевязь, глаза. Всё строится формулами в позе покоя.
Реконструкция: общий покрой офицерской шинели николаевского времени; по изданию не сверено (см. README шага)."""
import numpy as np

SECT = 36
TOP, WAIST, HEM = 1.445, 0.98, 0.34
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


def dress(body, sling):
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
        for p, q, r0, r1, t0 in ((a, b, 0.076, 0.066, 0.36), (b, c, 0.066, 0.052, 0.0)):
            d = (q - p) / np.linalg.norm(q - p); e1 = np.cross(d, [0, 0, 1.0]); e1 /= np.linalg.norm(e1); e2 = np.cross(d, e1)
            for t in np.linspace(t0, 1.0, 7)[: (6 if t0 else 7)]:
                o = p + (q - p) * t; rad = r0 + (r1 - r0) * t
                ang = np.arange(16) / 16 * 2 * np.pi
                rr.append(o + rad * (np.cos(ang)[:, None] * e1 + np.sin(ang)[:, None] * e2))
        sv, sf = grid(rr); parts.append((sv, sf if s == 'L' else sf[:, ::-1], COAT, 'near'))
        cu = rr[-1].mean(0) + (rr[-1] - rr[-1].mean(0)) * 0.7
        uv, uf = grid([rr[-1], cu]); parts.append((uv, uf if s == 'L' else uf[:, ::-1], (60, 62, 66), 'near'))

    # пелерина: один конус, висит на плечах и груди; руки ходят под ней. Веса меняются плавно, ткань не рвётся.
    neck = np.array([0.0, torso[np.abs(torso[:, 1] - 1.50) < 0.02][:, 2].mean()])
    ang = np.arange(SECT) / SECT * 2 * np.pi
    CH = 1.24                                              # низ пелерины: предплечье на перевязи видно под ней
    rings = []; U = np.linspace(0, 1, 12)
    for u in U:
        y = 1.505 + (CH - 1.505) * u
        hw = 0.088 + 0.235 * u ** 0.42; d = np.where(np.cos(ang) > 0, 0.088 + 0.14 * u ** 0.7, 0.088 + 0.13 * u ** 0.7)
        r = 1 / np.sqrt((np.sin(ang) / hw) ** 2 + (np.cos(ang) / d) ** 2)
        rings.append(ring(neck, y, r))
    last = np.linalg.norm((rings[-1] - [neck[0], CH, neck[1]])[:, [0, 2]], axis=1)
    rings.append(ring(neck, CH + 0.004, last - 0.014))     # подгиб
    pv, pf = grid(rings)
    u_of = np.repeat(np.append(U, 1.0), SECT); side = np.abs(np.sin(np.tile(ang, len(rings)))) ** 2
    arm_w = 0.16 * u_of * side
    left = np.tile(np.sin(ang), len(rings)) > 0
    si = np.zeros((len(pv), 4), int); sw = np.zeros((len(pv), 4))
    si[:, 0] = ix('spine01'); si[:, 1] = ix('spine02'); si[:, 2] = np.where(left, ix('upperarm01.L'), ix('upperarm01.R'))
    sw[:, 0] = 0.6 * (1 - arm_w); sw[:, 1] = 0.4 * (1 - arm_w); sw[:, 2] = arm_w
    parts.append((pv, pf, CAPE, (si, sw)))

    # стоячий воротник: ровное кольцо на шинели
    col = lambda y, k: ring(neck + [0, 0.004], y, 1 / np.sqrt((np.sin(ang) / (0.066 * k)) ** 2 + (np.cos(ang) / (0.074 * k)) ** 2))
    kv, kf = grid([col(1.485, 1.2), col(1.538, 1.0), col(1.538, 0.94), col(1.495, 0.96)])
    parts.append((kv, kf[:, ::-1], COLLAR, 'spine01'))

    # фуражка: околыш, кант, тулья, козырёк. Сидит на голове, козырёк короткий и не закрывает глаз.
    hc = np.array([0.0, body.head[ix('head')][2] + 0.035]); top = v[:, 1].max()
    yb = top - 0.082
    r = outline(v[v[:, 1] > yb - 0.01], yb + 0.02, 0.03, hc, 0.004)
    for rr, c in (([ring(hc, yb, r), ring(hc, yb + 0.036, r + 0.001)], BAND), ([ring(hc, yb + 0.036, r + 0.002), ring(hc, yb + 0.041, r + 0.003)], PIPING),
                  ([ring(hc, yb + 0.041, r + 0.003), ring(hc, top + 0.004, r + 0.013), ring(hc, top + 0.011, r + 0.006), ring(hc, top + 0.013, r * 0.55), ring(hc, top + 0.013, r * 0.02)], CAP)):
        fv, ff = grid(rr); parts.append((fv, ff[:, ::-1], c, 'head'))
    a = np.linspace(-0.8, 0.8, 13)
    rf = np.interp(a, np.arange(-SECT, SECT) / SECT * 2 * np.pi, np.tile(r, 2))
    edge = lambda add, y: np.stack([hc[0] + (rf + add) * np.sin(a), np.full(13, y) - 0.22 * add, hc[1] + (rf + add) * np.cos(a)], 1)
    vv, vf = grid([edge(0.0, yb + 0.012), edge(0.034 * np.cos(a / 0.8 * np.pi / 2) ** 0.7, yb + 0.012)], close=False)
    parts.append((vv, vf, (14, 14, 15), 'head'))

    # перевязь: чёрный платок держит предплечье от локтя до пясти, концы уходят под пелерину к шее
    E, Wr = sling
    d = (Wr - E) / np.linalg.norm(Wr - E); e1 = np.cross(d, [0, 1.0, 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(d, e1)
    rr = []
    for t, rad in ((-0.04, 0.060), (0.0, 0.074), (0.3, 0.072), (0.7, 0.066), (1.0, 0.060), (1.22, 0.052), (1.3, 0.04)):
        o = E + (Wr - E) * t; c16 = np.arange(16) / 16 * 2 * np.pi
        rr.append(o + rad * (np.cos(c16)[:, None] * e1 + np.sin(c16)[:, None] * e2 * (1.0 + 0.12 * (np.sin(c16) < 0)[:, None])))
    sv, sf = grid(rr); parts.append((sv, sf, SLING, 'spine02')); parts.append((sv.copy(), sf[:, ::-1], SLING, 'spine02'))
    for t, to in ((1.05, np.array([-0.075, CH + 0.03, neck[1] + 0.135])), (0.05, np.array([0.17, CH + 0.03, neck[1] + 0.10]))):
        o = E + (Wr - E) * t + [0, 0.06, 0.0]; w2 = d * 0.035
        strip = [np.stack([o + (to - o) * k - w2, o + (to - o) * k + w2]) + [0, 0, 0.012 * np.sin(np.pi * k)] for k in np.linspace(0, 1, 5)]
        tv, tf = grid(strip, close=False); parts.append((tv, tf, SLING, 'spine02'))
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


def face(body, col, hair=(46, 36, 28)):
    """Лицо без портрета: реконструкция. Тени впадин, усталость у глаз, мороз на носу и щеках, тень щетины;
    волосы, виски и брови — отдельным слоем над кожей. Возвращает цвет кожи и части (вершины, треугольники, цвет)."""
    ix = body.ix; v = body.v; f = body.f; head = np.isin(body.si[:, 0], [ix('head'), ix('orbicularis03.L'), ix('orbicularis03.R')])
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    nrm = np.zeros_like(v)
    for k in range(3): np.add.at(nrm, f[:, k], fn)
    nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-12
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]])
    acc = np.zeros_like(v); np.add.at(acc, e[:, 0], v[e[:, 1]]); deg = np.bincount(e[:, 0], minlength=len(v))[:, None].clip(1)
    cav = np.sum((acc / deg - v) * nrm, 1)
    for _ in range(2):
        a2 = np.zeros(len(v)); np.add.at(a2, e[:, 0], cav[e[:, 1]]); cav = 0.5 * cav + 0.5 * a2 / deg[:, 0]
    c = np.clip(cav / 0.0009, -1, 1)
    rng = np.random.default_rng(1837)
    eye = body.head[ix('eye.L')]; ax = np.abs(v[:, 0]); dy = v[:, 1] - eye[1]; dz = v[:, 2] - eye[2]
    g = lambda cx, cy, sx, sy: np.exp(-((ax - cx) / sx) ** 2 - ((dy - cy) / sy) ** 2)
    front = np.clip((dz + 0.05) / 0.03, 0, 1)
    skin = col.copy()
    def tint(w, to): 
        w = (w * head)[:, None]; skin[:] = skin * (1 - w) + np.array(to, float) * w
    tint(0.30 * np.maximum(c, 0), (120, 78, 70))                    # впадины темнее и теплее
    skin[head] *= (1 + 0.05 * np.maximum(-c[head], 0))[:, None]
    tint(0.42 * g(0.031, -0.015, 0.016, 0.007) * front, (146, 112, 122))   # усталость под глазами
    tint(0.22 * g(0.031, 0.010, 0.017, 0.007) * front, (150, 110, 100))    # верхнее веко и глазница
    tint(0.34 * np.exp(-(ax / 0.014) ** 2 - ((dy + 0.036) / 0.012) ** 2) * np.clip((dz - 0.01) / 0.01, 0, 1), (196, 112, 104))   # нос на морозе
    tint(0.24 * g(0.052, -0.045, 0.02, 0.018) * front, (198, 120, 112))   # щёки
    tint(0.3 * (ax > 0.074) * (dz < -0.06), (200, 122, 114))               # уши
    jaw = np.clip((-0.052 - dy) / 0.012, 0, 1) * np.clip((dy + 0.135) / 0.02, 0, 1) * np.clip((dz + 0.085) / 0.03, 0, 1)
    lips = (ax < 0.027) & (dy > -0.079) & (dy < -0.064) & (dz > -0.012)
    tint(0.26 * jaw * ~lips, (112, 108, 112))                              # тень щетины
    tint(0.4 * lips, (150, 88, 84))
    skin[head] *= (1 + 0.035 * rng.standard_normal(head.sum()))[:, None]
    # волосы и брови: слой над кожей
    zc = body.head[ix('head')][2] + 0.035
    back = (dy > -0.085 + 0.9 * np.maximum(0, v[:, 2] - zc + 0.01)) & (v[:, 2] < zc + 0.045) & (dy > -0.09)
    scalp = dy > 0.058
    side = (ax > 0.060) & (v[:, 2] < zc + 0.058) & (v[:, 2] > zc - 0.0) & (dy > -0.082) & (dy < 0.06)
    ear = (ax > 0.078) & (v[:, 2] < zc + 0.02) & (dy < 0.02)
    hm = head & (back | scalp | side) & ~ear
    brow = head & (ax > 0.012) & (ax < 0.055) & (dy > 0.0165 + 0.06 * (ax - 0.03) ** 2 / 0.03) & (dy < 0.0245) & (dz > -0.03)
    parts = []
    for mask, lift, jit, tone in ((hm, 0.007, 0.004, 1.0), (brow, 0.0015, 0.001, 1.25)):
        fm = f[mask[f].all(1)]
        used = np.unique(fm); re = -np.ones(len(v), int); re[used] = np.arange(len(used))
        hv = v[used] + nrm[used] * (lift + jit * rng.random(len(used)))[:, None]
        hc = np.array(hair) * tone * (1 + 0.18 * rng.standard_normal(len(used)))[:, None]
        parts.append((hv, re[fm], hc.clip(0, 255)))
    return skin, parts


def paint_hair_old(body, col, hair=(52, 40, 30)):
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

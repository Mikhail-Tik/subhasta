"""Данзас: запекание хода и тела в один файл. Запуск: python3 bake.py <папка CMU> <папка MakeHuman> <куда>."""
import sys, json, struct, numpy as np
from body import Body
from stitch import warp
from hod import hod
from retarget import retarget, leg_ik
from rot import m2q, roty, smooth, between, axis_angle

CMU, MH, OUT = sys.argv[1:4]
FPS = 60
SEAT = np.array([0.28, 0.0, 0.0])     # середина его места на сиденье, над снегом
VIEW = np.array([-0.28, 1.38, 0.05])  # глаза зрителя: Пушкин сидит справа
FLOOR = 0.20                          # пол саней над снегом
EDGE = 0.62                           # левый край саней по X: что ближе — уже в санях
CALL = 0.15                           # секунда оклика

body = Body(MH, [('caucasian-male-young', 0.72), ('caucasian-male-old', 0.28)], groups=('body', 'helper-l-eye', 'helper-r-eye'))   # 36 лет
ix = body.ix
hip = body.head[ix('upperleg01.L')][1] - body.head[ix('foot.L')][1]

# 1. Отрезки записей и швы между ними (hod.py), потом экранное время (marks.json: экранная секунда, секунда записи).
bv, t = hod(CMU, hip)
t = warp(t, json.load(open('marks.json')))
n = t.n; sec = np.arange(n) / FPS

# 2. Перенос на тело. Сани смотрят в +Z; он подходит слева и садится слева от зрителя.
Wc, _ = bv.fk(t.local, t.root)
W = retarget(bv, body, Wc)
f = W[-1, 0] @ np.array([0, 0, 1.0]); R = roty(-np.arctan2(f[0], f[2]))
W = R @ W
root = (t.root - t.root[-1]) @ R.T; root[:, 1] = t.root[:, 1]; root += SEAT
P = body.fk(W, root)
ank = body.head[ix('foot.L')][1]
feet = {'L': ix('foot.L'), 'R': ix('foot.R')}
walk = slice(0, int(n * 0.6))
root[:, 1] += ank - np.percentile(np.minimum(P[walk, feet['L'], 1], P[walk, feet['R'], 1]), 20)
P = body.fk(W, root)


def yaw_of(M):
    d = M @ np.array([0, 0, 1.0]); return np.arctan2(d[:, 0], d[:, 2])


def ramp(a, b):
    return smooth((sec - a) / (b - a))


# 3. Посадка. В записи человек садится на низкий ящик и ложится грудью на колени; в санях за спиной спинка.
# Наклон корпуса мягко ограничен, а усевшись, он откидывается назад.
UP = np.array([0, 1.0, 0])
seated = int(np.argmax((root[:, 1] < root[-1, 1] + 0.03) & (sec > 6))) / FPS
print(f'  сел на {seated:.2f} с')
spine = ['spine05', 'spine04', 'spine03', 'spine02', 'spine01']
above = [b for b in body.names if b.startswith(('neck', 'head', 'eye', 'clavicle', 'upperarm', 'lowerarm', 'wrist'))]
u = W[:, ix('spine02')] @ UP
tilt = np.arccos(np.clip(u[:, 1], -1, 1))
LIM = np.radians(22)
soft = LIM * np.tanh(tilt / LIM)
back = ramp(seated - 0.15, seated + 0.75)
goal = soft * (1 - back) + np.radians(-7) * back          # в конце — на спинку
axis = np.cross(u, UP); axis /= np.linalg.norm(axis, axis=1, keepdims=True) + 1e-9
k = ramp(5.2, 5.9)                                         # до саней запись не трогаем
fix = axis_angle(axis, (tilt - goal) * k)
for i, b in enumerate(spine):
    part = axis_angle(axis, (tilt - goal) * k * (i + 1) / len(spine))
    W[:, ix(b)] = part @ W[:, ix(b)]
for b in above: W[:, ix(b)] = fix @ W[:, ix(b)]

# 3а. Оклик и взгляд: сначала голова, за ней плечи; ступни идут по записи и приходят последними.
P = body.fk(W, root)
chest = yaw_of(W[:, ix('spine01')])
hp = P[:, ix('head')] + [0, 0.09, 0]
to = VIEW - hp
bearing = np.arctan2(to[:, 0], to[:, 2]); pitch = np.arctan2(to[:, 1], np.linalg.norm(to[:, [0, 2]], axis=1))
c0 = int(CALL * FPS); turn = np.unwrap(chest)[int(1.8 * FPS)] - np.unwrap(chest)[c0]
delta = np.unwrap(bearing - chest); delta -= np.round(delta[-1] / (2 * np.pi)) * 2 * np.pi
if np.sign(delta[c0]) != np.sign(turn): delta[: int(1.0 * FPS)] = np.abs(delta[: int(1.0 * FPS)]) * np.sign(turn)
want = chest + np.clip(delta, -np.radians(62), np.radians(62))
look = roty(want) @ axis_angle(np.broadcast_to([1.0, 0, 0], (n, 3)), -np.clip(pitch, -0.5, 0.45) * 0.8)
# смотрит на зрителя от оклика до саней; садясь, смотрит, куда ставит ногу и руку; усевшись — снова на него
g = ramp(CALL + 0.07, CALL + 0.42) * (1 - 0.6 * ramp(5.6, 6.0)) + 0.55 * ramp(seated - 0.85, seated - 0.3)
from rot import slerp, q2m
for name, share in (('head', 1.0), ('eye.L', 1.0), ('eye.R', 1.0), ('neck03', 0.75), ('neck02', 0.5), ('neck01', 0.28)):
    W[:, ix(name)] = q2m(slerp(m2q(W[:, ix(name)]), m2q(look), (g * share)[:, None]))
turnto = np.unwrap(want - chest) * ramp(CALL + 0.2, CALL + 0.6) * (1 - ramp(1.4, 2.0))   # плечи отстают от головы и доворачивают
for name in body.names:
    if name.startswith(('spine01', 'spine02', 'clavicle', 'upperarm', 'lowerarm', 'wrist')):
        W[:, ix(name)] = roty(turnto * (0.16 if name != 'spine02' else 0.09)) @ W[:, ix(name)]

# 4. Левая рука на перевязи: прижата к груди и идёт вместе с ней.
C = W[:, ix('spine02')]
r = lambda a: body.head[ix(a)]
du = np.array([0.25, -0.93, 0.27]); df = np.array([-0.80, -0.02, 0.60])
W[:, ix('clavicle.L')] = C @ axis_angle([0, 0, 1.0], np.array(0.10))
W[:, ix('upperarm01.L')] = C @ between(r('lowerarm01.L') - r('upperarm01.L'), du)
fore = between(r('wrist.L') - r('lowerarm01.L'), df)
W[:, ix('lowerarm01.L')] = C @ fore
W[:, ix('wrist.L')] = C @ axis_angle(df, np.array(-0.35)) @ axis_angle([0, 1.0, 0], np.array(-0.25)) @ fore   # кисть висит в платке

# 5. Опоры стоп. Стопа стоит там, где поставлена; опоры в санях подняты на высоту пола.
P = body.fk(W, root)
plan = {}
for side, fi in feet.items():
    a = P[:, fi]
    sp = np.linalg.norm(np.gradient(a[:, [0, 2]], axis=0), axis=1) * FPS
    on = (sp < 0.45) & (a[:, 1] < ank + 0.07)
    spans = []; i = 0
    while i < n:
        if on[i]:
            j = i
            while j < n and on[j]: j += 1
            if j - i >= 6:
                core = slice(i + (j - i) // 4, j - (j - i) // 4) if j - i > 12 else slice(i, j)
                spans.append((i, j, a[core].mean(0)))
            i = j
        else:
            i += 1
    plan[side] = spans
inside = sorted((i, side) for side, spans in plan.items() for i, j, p in spans if p[0] < EDGE and i > n // 2)
t1, s1 = inside[0]                                   # первая стопа встала в сани
t2 = next(i for i, s in inside if s != s1 and i > t1)  # за ней вторая
print(f'  в сани: стопа {s1} на {t1 / FPS:.2f} с, вторая на {t2 / FPS:.2f} с')
rise = FLOOR * smooth((np.arange(n) - (t1 + 4)) / (t2 - t1 - 4))
root[:, 1] += rise
P = body.fk(W, root)
for side, fi in feet.items():
    a = P[:, fi]; spans = plan[side]
    tgt = a.copy(); tgt[:, 1] -= rise; wt = np.zeros(n); up = np.zeros(n)
    land = t1 if side == s1 else t2
    for i, j, pin in spans:
        tgt[i:j, [0, 2]] = pin[[0, 2]]; wt[i:j] = 1
        tgt[max(0, i - 5):i, [0, 2]] = pin[[0, 2]]; tgt[j:j + 5, [0, 2]] = pin[[0, 2]]
    prev = max([j for i, j, _ in spans if j <= land], default=land - 20)
    u = np.clip((np.arange(n) - prev) / max(1, land - prev), 0, 1)
    up = FLOOR * smooth(u * 1.25) + 0.05 * np.sin(np.pi * u) ** 2   # нога поднимается над бортом раньше, чем садится на пол
    wt = np.convolve(np.pad(wt, 3, mode='edge'), np.ones(7), 'valid').clip(0, 1)   # опора держит до самых краёв
    wt = np.convolve(np.pad(wt, 4, mode='edge'), np.ones(9) / 9, 'valid')
    tgt[:, 1] = np.maximum(tgt[:, 1], ank) + up
    low = np.clip((ank + up - (a[:, 1])) / 0.01, 0, 1)
    differ = np.clip(np.abs(up - rise) / 0.01, 0, 1)
    leg_ik(body, W, P, side, tgt, np.maximum.reduce([wt, low, differ]))
    P = body.fk(W, root)
    fwd = np.einsum('nij,j->ni', W[:, 0], [0.22 if side == 'L' else -0.22, 0.25, 1.0])
    kn = P[:, ix(f'lowerleg01.{side}')] - P[:, ix(f'upperleg01.{side}')]
    sit = ramp(seated - 0.55, seated + 0.25)
    tuck = ramp(seated - 0.1, seated + 0.6)
    place = root + np.einsum('nij,j->ni', roty(yaw_of(W[:, 0])), [0.13 if side == 'L' else -0.13, 0, 0.40]); place[:, 1] = P[:, fi, 1] + 0.03 * np.sin(np.pi * tuck)
    goal = P[:, fi] * (1 - tuck[:, None]) + place * tuck[:, None]
    leg_ik(body, W, P, side, goal, np.maximum(sit, tuck), hint=kn * (1 - sit[:, None]) + fwd * 0.45 * sit[:, None])
P = body.fk(W, root)
for side, fi in feet.items():
    slide = [np.linalg.norm(np.diff(P[i:j, fi][:, [0, 2]], axis=0), axis=1).sum() for i, j, _ in plan[side]]
    print(f'  стопа {side}: опор {len(plan[side])}, уход стопы за опору, мм, не больше: {max(slide) * 1000:.0f}')
# 5а. Правая рука находит край передка саней, держит его, пока он опускается, и ложится на колено.
P = body.fk(W, root)
GRIP = np.array([0.20, FLOOR + 0.62, 0.60])
knee = P[:, ix('lowerleg01.R')] + np.einsum('nij,j->ni', W[:, 0], [0.02, 0.09, -0.05])
k2 = ramp(seated + 0.15, seated + 0.8)
tgt = GRIP * (1 - k2[:, None]) + knee * k2[:, None]
tgt[:, 1] += 0.07 * np.sin(np.pi * k2)                    # перенос руки дугой, не по прямой
hint = np.einsum('nij,j->ni', W[:, ix('spine02')], [-0.55, -0.6, -0.55])
sh = P[:, ix('upperarm01.R')]
near = smooth((1.0 - np.linalg.norm(GRIP - sh, axis=1)) / 0.4)   # тянется, когда край уже близко
for _ in range(8): near[1:-1] = (near[:-2] + 2 * near[1:-1] + near[2:]) / 4
reach = np.maximum(near, k2) * ramp(5.2, 5.9)
leg_ik(body, W, P, 'R', tgt, reach, chain=('upperarm01', 'lowerarm01', 'wrist'), hint=hint)
palm = reach
W[:, ix('wrist.R')] = q2m(slerp(m2q(W[:, ix('wrist.R')]), m2q(W[:, ix('lowerarm01.R')]), palm[:, None]))
P = body.fk(W, root)
dist = np.linalg.norm((P[:, ix('head')] - VIEW)[:, [0, 2]], axis=1)
print('до зрителя, м, по секундам:', dist[::FPS].round(2).tolist())
print('ближе трёх метров, с:', round(float((dist < 3).sum() / FPS), 2), '· таз сидя, м:', round(float(root[-1, 1]), 2))

# 6. Глаза: уходят к зрителю раньше головы и дальше неё, пока шея не довернула.
from rot import slerp, q2m
for sname in ('eye.L', 'eye.R'):
    e = ix(sname); H = W[:, ix('head')]
    fwd = H @ np.array([0, 0, 1.0])
    to = VIEW - P[:, e]; to /= np.linalg.norm(to, axis=1, keepdims=True)
    full = between(fwd, to)
    ang = np.arccos(np.clip(np.sum(fwd * to, 1), -1, 1))
    part = np.minimum(1, np.radians(27) / np.maximum(ang, 1e-6))
    behind = ang > np.radians(150)                      # зритель за спиной: глаза идут в сторону будущего поворота
    side = roty(np.sign(turn) * np.radians(27) * np.ones(n))
    q = slerp(m2q(np.broadcast_to(np.eye(3), (n, 3, 3))), m2q(full), part[:, None])
    R_eye = np.where(behind[:, None, None], side, q2m(q))
    live = ramp(CALL, CALL + 0.08) * (1 - ramp(5.5, 5.8)) + ramp(seated - 0.95, seated - 0.7)
    W[:, e] = q2m(slerp(m2q(H), m2q(R_eye @ H), np.clip(live, 0, 1)[:, None]))

# 6а. Веки: моргает, когда переводит взгляд; между морганиями чуть прикрыты.
BLINKS = [CALL + 0.1, 2.45, 4.2, 5.65, seated - 0.75, seated + 0.55]
shut = np.zeros(n)
for b0 in BLINKS: shut = np.maximum(shut, ramp(b0, b0 + 0.06) * (1 - ramp(b0 + 0.08, b0 + 0.2)))
lid = axis_angle(np.broadcast_to([1.0, 0, 0], (n, 3)), 0.05 + 0.5 * shut)
for sname in ('orbicularis03.L', 'orbicularis03.R'): W[:, ix(sname)] = W[:, ix('head')] @ lid
P = body.fk(W, root)

# 7. Юбка шинели: цепочки из двух звеньев. Тяжёлое сукно догоняет тело, огибает ноги и сиденье и оседает.
from coat import dress, skirt_rest, skirt_weights, smooth_weights, face, CHAINS, WAIST, SKIN, TROUSERS, BOOT, GLOVE
rest = skirt_rest(body)                                  # (CHAINS, 3, 3)
Wr = W[:, 0]; r0 = body.head[0]
pivot = root[:, None, :] + np.einsum('nij,kj->nki', Wr, rest[:, 0] - r0)
home = lambda i, j: root[i] + (rest[:, j] - r0) @ Wr[i].T
L1 = np.linalg.norm(rest[:, 1] - rest[:, 0], axis=1); L2 = np.linalg.norm(rest[:, 2] - rest[:, 1], axis=1)
ringd = [np.linalg.norm(rest[:, j] - np.roll(rest[:, j], -1, 0), axis=1) for j in (1, 2)]
caps = [(ix(f'upperleg01.{s}'), ix(f'lowerleg01.{s}'), 0.115) for s in 'LR'] + [(ix(f'lowerleg01.{s}'), ix(f'foot.{s}'), 0.085) for s in 'LR']
seat_top = root[-1, 1] - 0.10
def collide(p, i):
    for a, b, rad in caps:
        A, B = P[i, a], P[i, b]; d = B - A
        u = np.clip(((p - A) @ d) / (d @ d), 0, 1); c = A + u[:, None] * d
        off = p - c; dist = np.linalg.norm(off, axis=1); m = dist < rad
        p[m] = c[m] + off[m] / np.maximum(dist[m, None], 1e-6) * rad
    p[:, 1] = np.maximum(p[:, 1], 0.03)
    if sec[i] > seated - 0.5:                            # в санях: сиденье и спинка
        m = p[:, 2] < root[-1, 2] + 0.30
        p[m, 1] = np.maximum(p[m, 1], seat_top + 0.02)
        p[:, 2] = np.maximum(p[:, 2], root[-1, 2] - 0.26)
    return p
SUB = 4; h = 1 / FPS / SUB
p1 = home(0, 1).copy(); p2 = home(0, 2).copy(); q1, q2 = p1.copy(), p2.copy()
S1 = np.zeros((n, CHAINS, 3)); S2 = np.zeros((n, CHAINS, 3))
for i in list(np.zeros(90, int)) + list(range(n)):      # сначала дать ткани повиснуть
    for _ in range(SUB):
        for p, q, j in ((p1, q1, 1), (p2, q2, 2)):
            vel = (p - q) * 0.965; q[:] = p
            p += vel + np.array([0, -9.8, 0]) * h * h
            p += (home(i, j) - p) * (0.035 if j == 1 else 0.012)   # крой держит колокол
        for _ in range(5):
            d = p1 - pivot[i]; p1[:] = pivot[i] + d / np.linalg.norm(d, axis=1, keepdims=True) * L1[:, None]
            d = p2 - p1; p2[:] = p1 + d / np.linalg.norm(d, axis=1, keepdims=True) * L2[:, None]
            for p, rd in ((p1, ringd[0]), (p2, ringd[1])):
                d = np.roll(p, -1, 0) - p; l = np.linalg.norm(d, axis=1, keepdims=True)
                want = np.clip(l, rd[:, None] * 0.55, rd[:, None] * 1.04)
                c = d * (1 - want / l) * 0.5; p += c; p -= np.roll(c, 1, 0)
            collide(p1, i); collide(p2, i)
    S1[i], S2[i] = p1, p2
down = rest[:, 1] - rest[:, 0], rest[:, 2] - rest[:, 1]
nb = len(body.names)
names = list(body.names); Wall = [W]; Pall = [P]
SW = np.zeros((n, CHAINS * 2, 3, 3)); SP = np.zeros((n, CHAINS * 2, 3)); srest = np.zeros((CHAINS * 2, 3))
for k in range(CHAINS):
    SW[:, 2 * k] = between(np.einsum('nij,j->ni', Wr, down[0][k]), S1[:, k] - pivot[:, k]) @ Wr
    SW[:, 2 * k + 1] = between(np.einsum('nij,j->ni', Wr, down[1][k]), S2[:, k] - S1[:, k]) @ Wr
    SP[:, 2 * k] = pivot[:, k]; SP[:, 2 * k + 1] = S1[:, k]
    srest[2 * k] = rest[k, 0]; srest[2 * k + 1] = rest[k, 1]
    names += [f'skirt{k}.a', f'skirt{k}.b']
W = np.concatenate([W, SW], 1); P = np.concatenate([P, SP], 1); bone_rest = np.concatenate([body.head, srest])

# 8. Одежда и то, что из-под неё видно. Тело под шинелью не рисуется.
main = body.si[:, 0]
hidden = np.isin(main, [ix(b) for b in body.names if b.startswith(('spine', 'clavicle', 'upperarm', 'lowerarm'))])
eyev = np.isin(main, [ix('eye.L'), ix('eye.R')])
neckcut = (body.v[:, 1] < 1.475) & (body.v[:, 1] > 1.3)  # шея ниже верха воротника не рисуется: край кожи прячется в воротнике
keep = ~(hidden[body.f].all(1) | eyev[body.f].any(1) | neckcut[body.f].all(1))
col = np.tile(np.array(SKIN, float), (len(body.v), 1))
for b, c in (('root', TROUSERS), ('upperleg01', TROUSERS), ('lowerleg01', TROUSERS), ('foot', BOOT), ('toe1-1', BOOT), ('wrist', GLOVE)):
    col[np.isin(main, [i for i, nme in enumerate(body.names) if nme.split('.')[0] == b])] = c
col, hairparts = face(body, col)
MV, MF, MC, MI, MWt = [body.v], [body.f[keep]], [col], [body.si], [body.sw]
count = len(body.v)
torso = ~np.isin(main, [ix(f'{b}.{s2}') for b in ('upperarm01', 'lowerarm01', 'wrist') for s2 in 'LR'])
def nearest(v, pool):
    idx = np.where(pool)[0]; out = np.zeros(len(v), int)
    for a0 in range(0, len(v), 500):
        d = ((v[a0:a0 + 500, None, :] - body.v[None, idx, :]) ** 2).sum(-1); out[a0:a0 + 500] = idx[d.argmin(1)]
    return out
# предплечье на перевязи в осях груди: пелерина и борт шинели его огибают
sh, el, wr = body.head[ix('upperarm01.L')], body.head[ix('lowerarm01.L')], body.head[ix('wrist.L')]
E = sh + np.linalg.norm(el - sh) * du / np.linalg.norm(du); Wp = E + np.linalg.norm(wr - el) * df / np.linalg.norm(df)
for pv, pf, pc, how in dress(body, (E, Wp)):
    if isinstance(how, tuple):
        si, sw = how
    elif how == 'coat':
        up = pv[:, 1] >= WAIST - 1e-6
        nn = nearest(pv, torso); si = body.si[nn].copy(); sw = body.sw[nn].copy()
        ki, kw = skirt_weights(pv, nb); si[~up] = ki[~up]; sw[~up] = kw[~up]
    elif how == 'near':
        nn = nearest(pv, np.ones(len(body.v), bool)); si = body.si[nn]; sw = body.sw[nn]
    else:
        si = np.zeros((len(pv), 4), int); si[:, 0] = ix(how); sw = np.zeros((len(pv), 4)); sw[:, 0] = 1
    if isinstance(how, str) and how in ('coat', 'near'): si, sw = smooth_weights(si, sw, pf, nb + CHAINS * 2)
    MV.append(pv); MF.append(pf + count); MC.append(np.broadcast_to(np.array(pc, float), (len(pv), 3)) if np.ndim(pc) == 1 else pc); MI.append(si); MWt.append(sw)
    count += len(pv)
for pv, pf, pc in hairparts:
    si = np.zeros((len(pv), 4), int); si[:, 0] = ix('head'); sw = np.zeros((len(pv), 4)); sw[:, 0] = 1
    MV.append(pv); MF.append(pf + count); MC.append(pc); MI.append(si); MWt.append(sw); count += len(pv)
# глазные яблоки: белок, радужка, зрачок
for sname in ('eye.L', 'eye.R'):
    e = ix(sname); c = body.head[e]; rad = np.linalg.norm(body.v[main == e] - c, axis=1).max()
    th = np.concatenate([[0, 0.09, 0.17, 0.19, 0.42, 0.46, 0.5, 0.56], np.linspace(0.7, 2.2, 8)])
    rings = [c + rad * np.stack([np.sin(t) * np.cos(np.arange(20) / 20 * 2 * np.pi), np.sin(t) * np.sin(np.arange(20) / 20 * 2 * np.pi), np.cos(t) * np.ones(20)], 1) for t in th]
    ev = np.concatenate(rings); ef = []
    for i in range(len(th) - 1):
        for j in range(20):
            a0, b0 = i * 20 + j, i * 20 + (j + 1) % 20; ef += [[a0, b0, a0 + 20], [b0, b0 + 20, a0 + 20]]
    ec = np.repeat(np.array([(8, 8, 9), (8, 8, 9), (10, 9, 9), (78, 62, 46), (92, 76, 58), (52, 42, 34), (214, 208, 200), (226, 222, 216)] + [(228, 224, 220)] * 8, float), 20, 0)
    si = np.zeros((len(ev), 4), int); si[:, 0] = e; sw = np.zeros((len(ev), 4)); sw[:, 0] = 1
    MV.append(ev); MF.append(np.array(ef) + count); MC.append(ec); MI.append(si); MWt.append(sw); count += len(ev)
MV = np.concatenate(MV); MF = np.concatenate(MF); MC = np.concatenate(MC); MI = np.concatenate(MI); MWt = np.concatenate(MWt)
used = np.unique(MF); remap = -np.ones(len(MV), int); remap[used] = np.arange(len(used))
MV, MC, MI, MWt, MF = MV[used], MC[used], MI[used], MWt[used], remap[MF]
print('вершин:', len(MV), 'треугольников:', len(MF), 'костей:', len(names))

# 9. Запись в один файл: заголовок JSON, за ним числа.
blobs = []; off = 0
meta = {'grip': GRIP.tolist(), 'seatTop': float(seat_top), 'mouth': (body.head[ix('eye.L')] * [0, 1, 1] + [0, -0.072, 0.0] - body.head[ix('head')]).tolist(), 'headBone': ix('head'), 'blinks': BLINKS, 'stepIn': t1 / FPS, 'seated': seated, 'bones': names, 'frames': n, 'fps': FPS, 'view': VIEW.tolist(), 'seat': SEAT.tolist(), 'floor': FLOOR, 'call': CALL}
def put(name, arr):
    global off
    b = arr.tobytes(); pad = (-len(b)) % 4
    meta[name] = [off, arr.size]; blobs.append(b + b'\0' * pad); off += len(b) + pad
put('pos', MV.astype('<f4')); put('index', MF.astype('<u2')); put('color', np.round(MC).astype('u1'))
put('skinIndex', MI.astype('u1')); put('skinWeight', np.round(MWt / MWt.sum(1, keepdims=True) * 255).astype('u1'))
put('rest', bone_rest.astype('<f4'))
q = m2q(W)
for b in range(q.shape[1]):  # без перескока знака между кадрами
    for i in range(1, n):
        if np.dot(q[i, b], q[i - 1, b]) < 0: q[i, b] *= -1
put('quat', np.round(q[..., [1, 2, 3, 0]] * 32767).astype('<i2')); put('place', np.round(P / 8 * 32767).astype('<i2'))
head = json.dumps(meta).encode(); head += b' ' * ((-len(head)) % 4)
open(OUT, 'wb').write(b'DNZ1' + struct.pack('<I', len(head)) + head + b''.join(blobs))
print('файл, КБ:', round((8 + len(head) + off) / 1024))

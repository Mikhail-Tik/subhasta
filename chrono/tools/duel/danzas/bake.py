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

body = Body(MH, [('caucasian-male-young', 1.0)])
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
LIM = np.radians(34)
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
g = ramp(CALL + 0.07, CALL + 0.42) * (1 - ramp(5.55, 5.95)) + 0.9 * ramp(seated - 0.25, seated + 0.4)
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
du = np.array([0.27, -0.93, 0.20]); df = np.array([-0.86, 0.06, 0.50])
W[:, ix('clavicle.L')] = C @ axis_angle([0, 0, 1.0], np.array(0.10))
W[:, ix('upperarm01.L')] = C @ between(r('lowerarm01.L') - r('upperarm01.L'), du)
fore = between(r('wrist.L') - r('lowerarm01.L'), df)
W[:, ix('lowerarm01.L')] = C @ fore
W[:, ix('wrist.L')] = C @ axis_angle(df, np.array(-0.5)) @ fore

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
    leg_ik(body, W, P, side, P[:, fi].copy(), sit, hint=kn * (1 - sit[:, None]) + fwd * 0.45 * sit[:, None])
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

# 6. Запись в один файл: заголовок JSON, за ним числа.
blobs = []; off = 0
meta = {'bones': body.names, 'parent': body.parent, 'frames': n, 'fps': FPS, 'view': VIEW.tolist(), 'seat': SEAT.tolist(), 'floor': FLOOR, 'call': CALL}
def put(name, arr):
    global off
    b = arr.tobytes(); pad = (-len(b)) % 4
    meta[name] = [off, arr.size]; blobs.append(b + b'\0' * pad); off += len(b) + pad
put('pos', body.v.astype('<f4')); put('index', body.f.astype('<u2'))
put('skinIndex', body.si.astype('u1')); put('skinWeight', np.round(body.sw * 255).astype('u1'))
put('rest', body.head.astype('<f4'))
q = m2q(W)
for b in range(q.shape[1]):  # без перескока знака между кадрами
    for i in range(1, n):
        if np.dot(q[i, b], q[i - 1, b]) < 0: q[i, b] *= -1
put('quat', np.round(q[..., [1, 2, 3, 0]] * 32767).astype('<i2')); put('place', np.round(P / 8 * 32767).astype('<i2'))
head = json.dumps(meta).encode(); head += b' ' * ((-len(head)) % 4)
open(OUT, 'wb').write(b'DNZ1' + struct.pack('<I', len(head)) + head + b''.join(blobs))
print('файл, КБ:', round((8 + len(head) + off) / 1024))

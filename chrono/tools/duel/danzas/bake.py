"""Данзас, шаг 1: движение и серое тело. Запуск: python3 bake.py <папка CMU> <папка MakeHuman> <куда>."""
import sys, json, struct, numpy as np
from body import Body
from stitch import warp
from hod import hod
from retarget import retarget, leg_ik
from rot import m2q, roty, smooth

CMU, MH, OUT = sys.argv[1:4]
body = Body(MH, [('caucasian-male-young', 1.0)])
hip = body.head[body.ix('upperleg01.L')][1] - body.head[body.ix('foot.L')][1]

# 1. Отрезки записей и швы между ними: hod.py.
bv, t = hod(CMU, hip)
print('запись, с:', t.n / 120)

# 2. Экранное время: восемь секунд. Слева экранная секунда, справа секунда сшитой записи.
MARKS = json.load(open('marks.json'))
t = warp(t, MARKS)
n = t.n

# 3. Перенос на тело, место в мире: сани смотрят в +Z, зритель (Пушкин) сидит справа, Данзас садится слева от него.
Wc, _ = bv.fk(t.local, t.root)
W = retarget(bv, body, Wc)
f = W[-1, 0] @ np.array([0, 0, 1.0]); R = roty(-np.arctan2(f[0], f[2]))
W = R @ W
SEAT = np.array([0.28, 0.0, 0.0]); VIEW = np.array([-0.28, 1.22, 0.05])
root = (t.root - t.root[-1]) @ R.T; root[:, 1] = t.root[:, 1]; root += SEAT
P = body.fk(W, root)
ank = body.head[body.ix('foot.L')][1]
fl, fr = body.ix('foot.L'), body.ix('foot.R')
walk = slice(0, int(n * 0.6))
root[:, 1] += ank - np.percentile(np.minimum(P[walk, fl, 1], P[walk, fr, 1]), 20)
P = body.fk(W, root)

# 4. Стопа стоит там, где поставлена: участки опоры по высоте и скорости голеностопа.
for side, fi in (('L', fl), ('R', fr)):
    a = P[:, fi]
    sp = np.linalg.norm(np.gradient(a[:, [0, 2]], axis=0), axis=1) * 60
    on = (sp < 0.45) & (a[:, 1] < ank + 0.07)
    tgt = a.copy(); wt = np.zeros(n); i = 0; spans = []
    while i < n:
        if on[i]:
            j = i
            while j < n and on[j]: j += 1
            if j - i >= 6:
                core = slice(i + (j - i) // 4, j - (j - i) // 4) if j - i > 12 else slice(i, j)
                pin = a[core].mean(0)
                tgt[i:j, 0] = pin[0]; tgt[i:j, 2] = pin[2]; wt[i:j] = 1; spans.append((i, j))
            i = j
        else:
            i += 1
    # вход в опору и выход из неё без рывка
    k = np.ones(9) / 9
    wt = np.convolve(np.pad(wt, 4, mode='edge'), k, 'valid')
    for i, j in spans:  # цель рядом с опорой тянется к точке опоры
        tgt[max(0, i - 5):i, [0, 2]] = tgt[i, [0, 2]]; tgt[j:j + 5, [0, 2]] = tgt[j - 1, [0, 2]]
    tgt[:, 1] = np.maximum(a[:, 1], ank)
    low = np.clip((ank - a[:, 1]) / 0.01, 0, 1)
    leg_ik(body, W, P, side, tgt, np.maximum(wt, low))
    print(f'  стопа {side}: опор {len(spans)}')
P = body.fk(W, root)
for side, fi in (('L', fl), ('R', fr)):
    a = P[:, fi]; sp = np.linalg.norm(np.gradient(a[:, [0, 2]], axis=0), axis=1) * 60
    print(f'  стопа {side}: скольжение у земли, см/с (среднее):', round(float(sp[a[:, 1] < ank + 0.01].mean() * 100), 1))
dist = np.linalg.norm((P[:, body.ix('head')] - VIEW)[:, [0, 2]], axis=1)
print('до зрителя, м, по секундам:', dist[::60].round(2).tolist())
print('ближе трёх метров, с:', round(float((dist < 3).sum() / 60), 2))

# 5. Запись в один файл: заголовок JSON, за ним числа.
blobs = []; off = 0; meta = {'bones': body.names, 'parent': body.parent, 'frames': n, 'fps': 60, 'view': VIEW.tolist(), 'seat': SEAT.tolist()}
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

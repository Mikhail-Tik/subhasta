"""Сшивка отрезков записей CMU в один ход Данзаса: идёт, оборачивается, подходит, садится."""
import numpy as np
from bvh import Bvh
from rot import m2q, q2m, slerp, roty, smooth


class Take:
    """Отрезок записи: местные повороты (n, J, 3, 3), место корня (n, 3), 120 кадров в секунду."""
    def __init__(self, local, root):
        self.local, self.root = local, root

    @property
    def n(self): return len(self.root)


def load(path, t0, t1, hip):
    b = Bvh(path)
    leg = np.linalg.norm(b.offset[3]) + np.linalg.norm(b.offset[4])
    a, z = int(t0 / b.dt), int(t1 / b.dt)
    return b, Take(b.local[a:z].copy(), b.rootpos[a:z] * (hip / leg))


def yaw(local0):
    f = local0 @ np.array([0, 0, 1.0]); return np.arctan2(f[..., 0], f[..., 2])


def canon(b, t):
    """Места суставов в осях корня без курса и скорости: для поиска похожей позы."""
    L = t.local.copy(); L[:, 0] = roty(-yaw(t.local[:, 0])) @ t.local[:, 0]
    _, P = b.fk(L, np.zeros_like(t.root) + [0, 1, 0] * t.root[:, 1:2])
    V = np.gradient(P, axis=0) * 12
    return np.concatenate([P.reshape(t.n, -1), V.reshape(t.n, -1)], 1)


def join(b, A, B, span=0.9, fade=0.35):
    """Найти пару похожих поз в конце A и начале B, поставить B в след A и переплавить."""
    w = int(span * 120); h = int(fade * 60)
    ca, cb = canon(b, A)[-w:], canon(b, B)[:w]
    d = ((ca[:, None, :] - cb[None, :, :]) ** 2).sum(-1)
    d[:h + 1] = 1e9; d[:, :h + 1] = 1e9; d[-h - 1:] = 1e9
    i, j = np.unravel_index(np.argmin(d), d.shape)
    fa, fb = A.n - w + i, j
    th = yaw(A.local[fa, 0]) - yaw(B.local[fb, 0]); R = roty(th)
    Bl = B.local.copy(); Bl[:, 0] = R @ B.local[:, 0]
    Br = (B.root - B.root[fb]) @ R.T + A.root[fa]; Br[:, 1] = B.root[:, 1]
    k = np.arange(2 * h); wgt = smooth((k + 0.5) / (2 * h))
    qa, qb = m2q(A.local[fa - h:fa + h]), m2q(Bl[fb - h:fb + h])
    mid = q2m(slerp(qa, qb, wgt[:, None, None]))
    midr = A.root[fa - h:fa + h] * (1 - wgt[:, None]) + Br[fb - h:fb + h] * wgt[:, None]
    print(f'  шов: кадр {fa} из {A.n} к кадру {fb}, расхождение {np.sqrt(d[i, j]):.2f}')
    return Take(np.concatenate([A.local[:fa - h], mid, Bl[fb + h:]]), np.concatenate([A.root[:fa - h], midr, Br[fb + h:]]))


def warp(t, marks):
    """Перевод записи в экранное время: marks — [(экранная секунда, секунда записи)], между ними плавно."""
    xs, ys = zip(*marks)
    n = int(xs[-1] * 60) + 1
    src = np.interp(np.arange(n) / 60, xs, ys)
    # сгладить изломы скорости
    for _ in range(40):
        src[1:-1] = (src[:-2] + 2 * src[1:-1] + src[2:]) / 4
    f = src * 120; i = np.clip(np.floor(f).astype(int), 0, t.n - 2); u = (f - i)
    q = slerp(m2q(t.local[i]), m2q(t.local[i + 1]), u[:, None, None])
    return Take(q2m(q), t.root[i] * (1 - u[:, None]) + t.root[i + 1] * u[:, None])

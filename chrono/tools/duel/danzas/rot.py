"""Повороты: матрицы и кватернионы (w, x, y, z), numpy."""
import numpy as np


def m2q(m):
    m = np.asarray(m); t = np.trace(m, axis1=-2, axis2=-1)
    q = np.zeros(m.shape[:-2] + (4,))
    q[..., 0] = np.sqrt(np.maximum(0, 1 + t)) / 2
    q[..., 1] = np.sqrt(np.maximum(0, 1 + m[..., 0, 0] - m[..., 1, 1] - m[..., 2, 2])) / 2
    q[..., 2] = np.sqrt(np.maximum(0, 1 - m[..., 0, 0] + m[..., 1, 1] - m[..., 2, 2])) / 2
    q[..., 3] = np.sqrt(np.maximum(0, 1 - m[..., 0, 0] - m[..., 1, 1] + m[..., 2, 2])) / 2
    q[..., 1] = np.copysign(q[..., 1], m[..., 2, 1] - m[..., 1, 2])
    q[..., 2] = np.copysign(q[..., 2], m[..., 0, 2] - m[..., 2, 0])
    q[..., 3] = np.copysign(q[..., 3], m[..., 1, 0] - m[..., 0, 1])
    return q / np.linalg.norm(q, axis=-1, keepdims=True)


def q2m(q):
    q = q / np.linalg.norm(q, axis=-1, keepdims=True)
    w, x, y, z = q[..., 0], q[..., 1], q[..., 2], q[..., 3]
    m = np.empty(q.shape[:-1] + (3, 3))
    m[..., 0, 0] = 1 - 2 * (y * y + z * z); m[..., 0, 1] = 2 * (x * y - w * z); m[..., 0, 2] = 2 * (x * z + w * y)
    m[..., 1, 0] = 2 * (x * y + w * z); m[..., 1, 1] = 1 - 2 * (x * x + z * z); m[..., 1, 2] = 2 * (y * z - w * x)
    m[..., 2, 0] = 2 * (x * z - w * y); m[..., 2, 1] = 2 * (y * z + w * x); m[..., 2, 2] = 1 - 2 * (x * x + y * y)
    return m


def slerp(a, b, t):
    """a, b: (..., 4); t: скаляр или (..., 1)."""
    d = np.sum(a * b, -1, keepdims=True)
    b = np.where(d < 0, -b, b); d = np.abs(d).clip(0, 1)
    th = np.arccos(d); s = np.sin(th)
    t = np.broadcast_to(np.asarray(t, dtype=float), d.shape) if np.ndim(t) else t
    wa = np.where(s < 1e-6, 1 - t, np.sin((1 - t) * th) / np.maximum(s, 1e-9))
    wb = np.where(s < 1e-6, t, np.sin(t * th) / np.maximum(s, 1e-9))
    q = wa * a + wb * b
    return q / np.linalg.norm(q, axis=-1, keepdims=True)


def mslerp(A, B, t):
    return q2m(slerp(m2q(A), m2q(B), t))


def axis_angle(axis, ang):
    axis = np.asarray(axis, float); axis = axis / (np.linalg.norm(axis, axis=-1, keepdims=True) + 1e-12)
    h = np.asarray(ang, float)[..., None] / 2
    return q2m(np.concatenate([np.cos(h), axis * np.sin(h)], -1))


def roty(a):
    return axis_angle(np.broadcast_to([0, 1.0, 0], np.shape(a) + (3,)), a)


def between(a, b):
    """Кратчайший поворот, переводящий направление a в b."""
    a = a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-12); b = b / (np.linalg.norm(b, axis=-1, keepdims=True) + 1e-12)
    ax = np.cross(a, b); s = np.linalg.norm(ax, axis=-1); c = np.sum(a * b, -1)
    alt = np.cross(a, np.broadcast_to([1.0, 0, 0], a.shape))
    alt2 = np.cross(a, np.broadcast_to([0, 0, 1.0], a.shape))
    alt = np.where((np.linalg.norm(alt, axis=-1) < 1e-3)[..., None], alt2, alt)
    ax = np.where((s < 1e-9)[..., None], alt, ax)
    return axis_angle(ax, np.arctan2(s, c))


def smooth(x):
    x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)

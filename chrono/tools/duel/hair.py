"""Hair as ribbons: each strand a strip a fraction of a millimetre wide with its own shade, so that an edge of hair is an edge of hairs."""
import math
import numpy as np


def ribbons(paths, width, rng, flat=.0):
    """paths: list of (n,3) arrays; width: metres or list -> verts, faces (quads), t along, id"""
    V, F, T, I = [], [], [], []
    at = 0
    for k, p in enumerate(paths):
        p = np.asarray(p, float)
        n = len(p)
        d = np.gradient(p, axis=0)
        d /= np.linalg.norm(d, axis=1)[:, None] + 1e-12
        r = rng.normal(size=3)
        s = np.cross(d, r)
        s /= np.linalg.norm(s, axis=1)[:, None] + 1e-12
        w = (width[k] if hasattr(width, '__len__') else width) * .5
        t = np.linspace(0, 1, n)
        taper = np.minimum(1, (1 - t) * 3.2 + .12)
        V.append(np.stack([p - s * (w * taper)[:, None], p + s * (w * taper)[:, None]], 1).reshape(-1, 3))
        T.append(np.repeat(t, 2))
        I.append(np.full(2 * n, k))
        j = np.arange(n - 1) * 2 + at
        F.append(np.stack([j, j + 1, j + 3, j + 2], 1))
        at += 2 * n
    return np.concatenate(V), np.concatenate(F), np.concatenate(T), np.concatenate(I)


def curl(root, out, down, length, radius, turns, rng, n=16, strands=14, spread=.0035, lift=.004):
    """a lock that comes out along `out`, falls along `down` and winds; its strands keep together and fray at the tip"""
    root, out, down = (np.array(x, float) for x in (root, out, down))
    side = np.cross(out, down)
    side /= np.linalg.norm(side) + 1e-9
    hand = 1 if rng.random() < .5 else -1
    ph0 = rng.uniform(0, math.tau)
    res = []
    for _ in range(strands):
        off = rng.normal(size=3) * spread
        k, dph = rng.uniform(.78, 1.08), rng.normal() * .35
        t = np.linspace(0, 1, n)
        ax = root + off * .5 + np.outer(np.sin(np.minimum(1, t * 1.6) * math.pi / 2) * (lift + radius * .9), out) + np.outer(t * length * k, down)
        a = ph0 + dph * t + hand * t * math.tau * turns
        r = radius * np.minimum(1, t * 3.) * (1 + .25 * t)
        res.append(ax + np.outer(np.cos(a) * r, out) + np.outer(np.sin(a) * r, side) + np.outer(t, off * 1.2))
    return res

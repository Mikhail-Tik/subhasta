"""A man out of MakeHuman's base mesh and targets (CC0 1.0): his build, his own face, his pose. Metres, z up, he faces -y.
The repository is read from MH (default /tmp/mh/repo/makehuman/data; `git clone https://github.com/makehumancommunity/makehuman`)."""
import json
import math
import os
from functools import lru_cache
import numpy as np

MH = os.environ.get('MH', '/tmp/mh/repo/makehuman/data')


@lru_cache(None)
def base():
    V, VT, F, g = [], [], {}, None
    for line in open(f'{MH}/3dobjs/base.obj'):
        a = line.split()
        if not a:
            continue
        if a[0] == 'v':
            V.append([float(x) for x in a[1:4]])
        elif a[0] == 'vt':
            VT.append([float(x) for x in a[1:3]])
        elif a[0] == 'g':
            g = a[1]
        elif a[0] == 'f':
            F.setdefault(g, []).append([tuple(int(t) - 1 for t in c.split('/')[:2]) for c in a[1:]])
    return np.array(V), np.array(VT), F


@lru_cache(None)
def target(name):
    I, D = [], []
    for line in open(f'{MH}/targets/{name}.target'):
        a = line.split()
        if a and a[0][0] != '#':
            I.append(int(a[0]))
            D.append([float(x) for x in a[1:4]])
    return np.array(I, int), np.array(D).reshape(-1, 3)


@lru_cache(None)
def rig():
    r = json.load(open(f'{MH}/rigs/default.mhskel'))
    w = json.load(open(f'{MH}/rigs/default_weights.mhw'))['weights']
    order, left = [], dict(r['bones'])
    while left:
        for n in list(left):
            p = left[n]['parent']
            if p is None or p in order:
                order.append(n)
                del left[n]
    return r, w, order


def two(name):
    """a target with a left and a right half: ('cheek/cheek-bones-incr', .3) -> l- and r-"""
    d, n = name.split('/')
    return [f'{d}/l-{n}', f'{d}/r-{n}']


def rot(axis, deg):
    a = np.array(axis, float)
    a /= np.linalg.norm(a)
    t = math.radians(deg)
    K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + math.sin(t) * K + (1 - math.cos(t)) * K @ K


def between(u, v):
    u, v = u / np.linalg.norm(u), v / np.linalg.norm(v)
    c = np.cross(u, v)
    s, d = np.linalg.norm(c), float(u @ v)
    return np.eye(3) if s < 1e-8 else rot(c, math.degrees(math.atan2(s, d)))


class Man:
    def __init__(self, age=30, weight=.3, muscle=.5, height=1.7, face=None, measures=None):
        V, self.VT, self.F = base()
        P = V.copy()
        a = min(1, max(0, (age - 25) / 65))
        mix = {}
        for era, k in (('young', 1 - a), ('old', a)):
            mix[f'macrodetails/caucasian-male-{era}'] = k
            for m, km in (('averagemuscle', 1 - abs(muscle - .5) * 2), ('maxmuscle', max(0, muscle * 2 - 1)), ('minmuscle', max(0, 1 - muscle * 2))):
                lo = 'minweight' if weight < 0 else 'averageweight'
                hi = 'averageweight' if weight < 0 else 'maxweight'
                t = weight + 1 if weight < 0 else weight
                mix[f'macrodetails/universal-male-{era}-{m}-{lo}'] = k * km * (1 - t)
                mix[f'macrodetails/universal-male-{era}-{m}-{hi}'] = k * km * t
        for n, k in {**mix, **(measures or {}), **(face or {})}.items():
            for one in (two(n[2:]) if n.startswith('*/') else [n]):
                if abs(k) > 1e-4:
                    i, d = target(one)
                    P[i] += k * d
        self.P = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1) * .1
        body = np.unique([c[0] for f in self.F['body'] for c in f])
        self.body = body
        lo, hi = self.P[body, 2].min(), self.P[body, 2].max()
        self.k = height / (hi - lo)                # one scale for all: the face's own proportions stay
        self.P = (self.P - [0, 0, lo]) * self.k
        r, w, self.order = rig()
        self.bones = r['bones']
        self.J = {n: self.P[i].mean(0) for n, i in r['joints'].items()}
        n = len(self.P)
        self.W = {b: np.array(x, float).reshape(-1, 2) for b, x in w.items() if len(x)}
        tot = np.zeros(n)
        for x in self.W.values():
            np.add.at(tot, x[:, 0].astype(int), x[:, 1])
        self.tot = np.maximum(tot, 1e-6)

    def head(self, b):
        return self.J[self.bones[b]['head']]

    def tail(self, b):
        return self.J[self.bones[b]['tail']]

    def pose(self, turns=None, aims=None, t=1., root=(0, 0, 0), rest=None):
        """turns: bone -> [(axis, degrees)…] in the parent's turned frame (axes of the standing man); aims: bone -> the way it shall point,
        in the man's own frame (x his left, -y forward, z up), or (way, twist). t 0…1 goes from the standing A to the pose. -> G, all points"""
        turns, aims = turns or {}, aims or {}
        G, O = {}, {}
        for b in self.order:
            p = self.bones[b]['parent']
            Rp, h = (G[p], O[p] + G[p] @ (self.head(b) - self.head(p))) if p else (np.eye(3), self.head(b) + np.array(root) * t)
            R = np.eye(3)
            for ax, deg in turns.get(b, []):
                R = rot(ax, deg * t) @ R
            G[b] = Rp @ R
            if b in aims:
                way = aims[b]
                twist = 0
                if isinstance(way, tuple) and len(way) == 2:
                    way, twist = way
                now = G[b] @ (self.tail(b) - self.head(b))
                Q = between(now, np.array(way, float))
                ang = math.degrees(math.acos(max(-1, min(1, (np.trace(Q) - 1) / 2))))
                if ang > 1e-3:
                    ax = np.array([Q[2, 1] - Q[1, 2], Q[0, 2] - Q[2, 0], Q[1, 0] - Q[0, 1]])
                    G[b] = rot(ax, ang * t) @ G[b]
                if twist:
                    G[b] = rot(G[b] @ (self.tail(b) - self.head(b)), twist * t) @ G[b]
            O[b] = h
        X = np.zeros_like(self.P)
        for b, w in self.W.items():
            i = w[:, 0].astype(int)
            np.add.at(X, i, (w[:, 1] / self.tot[i])[:, None] * ((self.P[i] - self.head(b)) @ G[b].T + O[b]))
        self.G, self.O = G, O
        return X

    def at(self, b, p):
        """a rest-pose point carried by a bone"""
        return self.O[b] + self.G[b] @ (np.array(p) - self.head(b))


def faces(man, groups):
    return [[c[0] for c in f] for g in groups for f in man.F[g]], [[c[1] for c in f] for g in groups for f in man.F[g]]

"""Тело: основа MakeHuman HM08 (CC0), скелет default и веса. Всё в метрах, пол на нуле."""
import json, numpy as np

KEEP = ['root', 'spine05', 'spine04', 'spine03', 'spine02', 'spine01', 'neck01', 'neck02', 'neck03', 'head', 'eye.L', 'eye.R', 'orbicularis03.L', 'orbicularis03.R']
for s in 'LR':
    KEEP += [f'{n}.{s}' for n in ('clavicle', 'upperarm01', 'lowerarm01', 'wrist', 'upperleg01', 'lowerleg01', 'foot', 'toe1-1')]


class Body:
    def __init__(self, d, targets=(), groups=('body',)):
        V, F, g = [], [], ''
        for line in open(f'{d}/base.obj'):
            p = line.split()
            if not p: continue
            if p[0] == 'v': V.append([float(x) for x in p[1:4]])
            elif p[0] == 'g': g = p[1]
            elif p[0] == 'f' and g in groups:
                i = [int(x.split('/')[0]) - 1 for x in p[1:]]
                F.append(i[:3]);
                if len(i) == 4: F.append([i[0], i[2], i[3]])
        V = np.array(V)
        for name, w in targets:
            for line in open(f'{d}/{name}.target'):
                if line[0] == '#' or not line.strip(): continue
                p = line.split(); V[int(p[0])] += w * np.array([float(x) for x in p[1:4]])
        V *= 0.1
        F = np.array(F); used = np.unique(F)
        V[:, 1] -= V[used, 1].min()
        sk = json.load(open(f'{d}/default.mhskel'))
        J = {k: V[v].mean(0) for k, v in sk['joints'].items()}
        mh = sk['bones']
        raw = {b: np.array(l) for b, l in json.load(open(f'{d}/default_weights.mhw'))['weights'].items()}
        self._curl(V, J, mh, raw)
        up = {}
        for b in mh:
            k = b
            if b.startswith('toe'): k = 'toe1-1.' + b[-1]
            while k not in KEEP: k = mh[k]['parent']
            up[b] = KEEP.index(k)
        self.names = KEEP
        self.head = np.array([J[mh[b]['head']] for b in KEEP])
        self.tail = np.array([J[mh[b]['tail']] for b in KEEP])
        for sd in 'LR': self.head[KEEP.index(f'orbicularis03.{sd}')] = self.head[KEEP.index(f'eye.{sd}')]   # веко вращается вокруг середины глаза
        self.parent = []
        for b in KEEP:
            p = mh[b]['parent']
            self.parent.append(up[p] if p else -1)
        W = np.zeros((len(V), len(KEEP)))
        for b, a in raw.items():
            if len(a): np.add.at(W[:, up[b]], a[:, 0].astype(int), a[:, 1])
        remap = -np.ones(len(V), int); remap[used] = np.arange(len(used))
        self.v = V[used]; self.f = remap[F]
        W = W[used]; W /= W.sum(1, keepdims=True)
        top = np.argsort(-W, 1)[:, :4]
        tw = np.take_along_axis(W, top, 1); tw /= tw.sum(1, keepdims=True)
        self.si, self.sw = top, tw

    @staticmethod
    def _curl(V, J, mh, raw, angles=(0.32, 0.5, 0.38)):
        """Расслабленная кисть: пальцы чуть согнуты уже в позе покоя (у основы они прямые и растопырены)."""
        kids = {}
        for b, v in mh.items(): kids.setdefault(v['parent'], []).append(b)
        def below(b):
            out = [b]
            for k in kids.get(b, []): out += below(k)
            return out
        def turn(axis, ang):
            axis = axis / np.linalg.norm(axis); K = np.array([[0, -axis[2], axis[1]], [axis[2], 0, -axis[0]], [-axis[1], axis[0], 0]])
            return np.eye(3) + np.sin(ang) * K + (1 - np.cos(ang)) * K @ K
        for s in 'LR':
            base = J[mh[f'finger2-1.{s}']['head']]
            n = np.cross(J[mh[f'finger2-1.{s}']['tail']] - base, J[mh[f'finger5-1.{s}']['head']] - base)
            n = n / np.linalg.norm(n) * np.sign(n @ (J[mh[f'finger1-3.{s}']['tail']] - base))
            for f in (2, 3, 4, 5):
                for k, ang in enumerate(angles):
                    b = f'finger{f}-{k + 1}.{s}'; h = J[mh[b]['head']].copy()
                    R = turn(np.cross(J[mh[b]['tail']] - h, n), ang * (0.85 + 0.1 * (f - 2)))
                    w = np.zeros(len(V))
                    for c in below(b):
                        if c in raw and len(raw[c]): np.add.at(w, raw[c][:, 0].astype(int), raw[c][:, 1])
                    V += w[:, None] * ((V - h) @ R.T + h - V)
                    for c in below(b):
                        for end in ('head', 'tail'):
                            if c == b and end == 'head': continue
                            key = mh[c][end]; J[key] = (J[key] - h) @ R.T + h

    def ix(self, n): return self.names.index(n)

    def fk(self, W, root):
        """Места суставов по мировым поворотам костей: (n, B, 3)."""
        P = np.zeros(W.shape[:2] + (3,))
        for b in range(len(self.names)):
            p = self.parent[b]
            P[:, b] = root if p < 0 else P[:, p] + np.einsum('nij,j->ni', W[:, p], self.head[b] - self.head[p])
        return P

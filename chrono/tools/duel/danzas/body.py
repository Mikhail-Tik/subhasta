"""Тело: основа MakeHuman HM08 (CC0), скелет default и веса. Всё в метрах, пол на нуле."""
import json, numpy as np

KEEP = ['root', 'spine05', 'spine04', 'spine03', 'spine02', 'spine01', 'neck01', 'neck02', 'neck03', 'head', 'eye.L', 'eye.R']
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
        up = {}
        for b in mh:
            k = b
            if b.startswith('toe'): k = 'toe1-1.' + b[-1]
            while k not in KEEP: k = mh[k]['parent']
            up[b] = KEEP.index(k)
        self.names = KEEP
        self.head = np.array([J[mh[b]['head']] for b in KEEP])
        self.tail = np.array([J[mh[b]['tail']] for b in KEEP])
        self.parent = []
        for b in KEEP:
            p = mh[b]['parent']
            self.parent.append(up[p] if p else -1)
        W = np.zeros((len(V), len(KEEP)))
        for b, lst in json.load(open(f'{d}/default_weights.mhw'))['weights'].items():
            a = np.array(lst)
            if len(a): np.add.at(W[:, up[b]], a[:, 0].astype(int), a[:, 1])
        remap = -np.ones(len(V), int); remap[used] = np.arange(len(used))
        self.v = V[used]; self.f = remap[F]
        W = W[used]; W /= W.sum(1, keepdims=True)
        top = np.argsort(-W, 1)[:, :4]
        tw = np.take_along_axis(W, top, 1); tw /= tw.sum(1, keepdims=True)
        self.si, self.sw = top, tw

    def ix(self, n): return self.names.index(n)

    def fk(self, W, root):
        """Места суставов по мировым поворотам костей: (n, B, 3)."""
        P = np.zeros(W.shape[:2] + (3,))
        for b in range(len(self.names)):
            p = self.parent[b]
            P[:, b] = root if p < 0 else P[:, p] + np.einsum('nij,j->ni', W[:, p], self.head[b] - self.head[p])
        return P

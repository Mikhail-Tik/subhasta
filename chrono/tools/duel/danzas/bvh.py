"""Чтение записи движения BVH (база CMU, перевод Б. Хане) и прямая кинематика. Только numpy."""
import numpy as np


def _rot(axis, deg):
    a = np.radians(deg)
    c, s = np.cos(a), np.sin(a)
    o, z = np.ones_like(a), np.zeros_like(a)
    if axis == 'X':
        m = [[o, z, z], [z, c, -s], [z, s, c]]
    elif axis == 'Y':
        m = [[c, z, s], [z, o, z], [-s, z, c]]
    else:
        m = [[c, -s, z], [s, c, z], [z, z, o]]
    return np.stack([np.stack(r, -1) for r in m], -2)


class Bvh:
    def __init__(self, path):
        toks = open(path).read().split()
        self.names, self.parent, self.offset, self.chan = [], [], [], []
        stack, i, end = [], 0, False
        while toks[i] != 'MOTION':
            t = toks[i]
            if t in ('ROOT', 'JOINT'):
                self.names.append(toks[i + 1]); self.parent.append(stack[-1] if stack else -1)
                stack.append(len(self.names) - 1); i += 2
            elif t == 'End':
                end = True; i += 2
            elif t == 'OFFSET':
                v = [float(x) for x in toks[i + 1:i + 4]]
                if end:
                    self.tip = getattr(self, 'tip', {}); self.tip[stack[-1]] = v
                else:
                    self.offset.append(v)
                i += 4
            elif t == 'CHANNELS':
                n = int(toks[i + 1]); self.chan.append(toks[i + 2:i + 2 + n]); i += 2 + n
            elif t == '}':
                if end: end = False
                else: stack.pop()
                i += 1
            else:
                i += 1
        n = int(toks[i + 2]); self.dt = float(toks[i + 5])
        data = np.array(toks[i + 6:], dtype=np.float64).reshape(n, -1)
        self.offset = np.array(self.offset) * 0.056444  # единицы CMU (дюйм/0,45) в метры
        self.n = n
        J = len(self.names)
        self.local = np.zeros((n, J, 3, 3)); self.rootpos = None
        c = 0
        for j in range(J):
            R = np.broadcast_to(np.eye(3), (n, 3, 3)).copy()
            for ch in self.chan[j]:
                if ch.endswith('position'):
                    if self.rootpos is None: self.rootpos = np.zeros((n, 3))
                    self.rootpos[:, 'XYZ'.index(ch[0])] = data[:, c] * 0.056444
                else:
                    R = R @ _rot(ch[0], data[:, c])
                c += 1
            self.local[:, j] = R

    def fk(self, local=None, rootpos=None):
        """Мировые повороты и места суставов: (n, J, 3, 3), (n, J, 3)."""
        local = self.local if local is None else local
        rootpos = self.rootpos if rootpos is None else rootpos
        n, J = local.shape[:2]
        W = np.zeros_like(local); P = np.zeros((n, J, 3))
        for j in range(J):
            p = self.parent[j]
            if p < 0:
                W[:, j] = local[:, j]; P[:, j] = rootpos
            else:
                W[:, j] = W[:, p] @ local[:, j]
                P[:, j] = P[:, p] + W[:, p] @ self.offset[j]
        return W, P

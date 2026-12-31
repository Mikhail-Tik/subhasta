"""Перенос поворотов скелета CMU на скелет тела: по направлениям костей, без привязки к позе покоя."""
import numpy as np
from rot import between, mslerp

# кость тела: (сустав CMU, чей поворот берём; сустав CMU, к которому идёт кость; кость тела, к которой идёт наша)
LIMB = {
    'clavicle': ('{S}Shoulder', '{S}Arm', 'upperarm01'), 'upperarm01': ('{S}Arm', '{S}ForeArm', 'lowerarm01'),
    'lowerarm01': ('{S}ForeArm', '{S}Hand', 'wrist'), 'wrist': ('{S}Hand', None, None),
    'upperleg01': ('{S}UpLeg', '{S}Leg', 'lowerleg01'), 'lowerleg01': ('{S}Leg', '{S}Foot', 'foot'),
    'foot': ('{S}Foot', '{S}ToeBase', 'toe1-1'), 'toe1-1': ('{S}ToeBase', None, None),
}
AXIS = {'root': 'Hips', 'spine05': 'LowerBack', 'spine04': ('LowerBack', 'Spine'), 'spine03': 'Spine', 'spine02': ('Spine', 'Spine1'),
        'spine01': 'Spine1', 'neck01': 'Neck', 'neck02': 'Neck1', 'neck03': ('Neck1', 'Head'), 'head': 'Head', 'eye.L': 'Head', 'eye.R': 'Head', 'orbicularis03.L': 'Head', 'orbicularis03.R': 'Head'}


def retarget(bvh, body, Wc):
    """Wc: мировые повороты CMU (n, J, 3, 3) -> мировые повороты костей тела (n, B, 3, 3)."""
    n = len(Wc); out = np.zeros((n, len(body.names), 3, 3)); c = bvh.names.index
    for i, name in enumerate(body.names):
        if name in AXIS:
            a = AXIS[name]
            out[:, i] = Wc[:, c(a)] if isinstance(a, str) else mslerp(Wc[:, c(a[0])], Wc[:, c(a[1])], 0.5)
            continue
        base, s = name.rsplit('.', 1); S = 'Left' if s == 'L' else 'Right'
        src, to, mine = LIMB[base]
        if to is None:
            base2 = 'lowerarm01' if base == 'wrist' else 'foot'
            src2, to, mine = LIMB[base2]; name2 = f'{base2}.{s}'
        else:
            name2 = name
        d_body = body.head[body.ix(f'{mine}.{s}')] - body.head[body.ix(name2)]
        d_cmu = bvh.offset[c(to.format(S=S))]
        out[:, i] = Wc[:, c(src.format(S=S))] @ between(d_body, d_cmu)
    return out


def leg_ik(body, W, P, side, target, weight, chain=('upperleg01', 'lowerleg01', 'foot'), hint=None):
    """Нога (или рука) в точку: target (n, 3) — место голеностопа или запястья, weight (n,) — доля. Меняет W на месте.
    hint (n, 3) — куда смотрит колено или локоть; без него сгиб остаётся в плоскости записи."""
    t, s, f = (body.ix(f'{k}.{side}') for k in chain)
    h, k, a = P[:, t], P[:, s], P[:, f]
    goal = a + (target - a) * weight[:, None]
    l1 = np.linalg.norm(k - h, axis=1); l2 = np.linalg.norm(a - k, axis=1)
    v = goal - h; d = np.linalg.norm(v, axis=1)
    d2 = np.clip(d, np.abs(l1 - l2) + 1e-3, (l1 + l2) * 0.999); vn = v / d[:, None]
    bend = (k - h) if hint is None else hint
    bend = bend - vn * np.sum(bend * vn, 1, keepdims=True)
    bend /= np.linalg.norm(bend, axis=1, keepdims=True) + 1e-9
    x = (l1 ** 2 - l2 ** 2 + d2 ** 2) / (2 * d2); y = np.sqrt(np.maximum(l1 ** 2 - x ** 2, 0))
    k2 = h + vn * x[:, None] + bend * y[:, None]; a2 = h + vn * d2[:, None]
    W[:, t] = between(k - h, k2 - h) @ W[:, t]
    W[:, s] = between(a - k, a2 - k2) @ W[:, s]

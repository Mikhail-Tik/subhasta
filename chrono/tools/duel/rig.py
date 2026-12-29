"""What each point of the walking man goes with: up to four of the bones of src/duel/tread.ts, in its order."""
import numpy as np
from scipy.spatial import cKDTree
from ground import sm

BONES = ['pelvis', 'chest', 'head', 'upperL', 'foreL', 'handL', 'upperR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR', 'kneeL', 'kneeR', 'lateL', 'lateR']
B = {n: i for i, n in enumerate(BONES)}


PARTS = ['face', 'gloves', 'trousers', 'boots', 'coat', 'edge', 'b', 'band', 'cap', 'peak', 'collar', 'cape', 'hat', 'ribbon', 'cravat', 'cuff', 'sling', 'hem']


def bone(name):
    n, s = (name.split('.') + [''])[:2]
    if n in ('root', 'pelvis', 'spine05', 'spine04'):
        return 'pelvis'
    if n.startswith(('spine', 'clavicle', 'shoulder', 'breast')) or n == 'neck01':
        return 'chest'
    for k, v in (('upperarm', 'upper'), ('lowerarm', 'fore'), ('wrist', 'hand'), ('metacarpal', 'hand'), ('finger', 'hand'), ('upperleg', 'thigh'), ('lowerleg', 'shin'), ('foot', 'foot'), ('toe', 'foot')):
        if n.startswith(k):
            return v + s
    return 'head'


def of(p, world):
    """the posed body in the scene's place, its weights gathered, and the joints"""
    m = p.m
    W = np.zeros((len(m.P), len(BONES)))
    for b, w in m.W.items():
        np.add.at(W, (w[:, 0].astype(int), B[bone(b)]), w[:, 1])
    W /= np.maximum(W.sum(1), 1e-6)[:, None]
    j = dict(pelvis=(m.O['upperleg01.L'] + m.O['upperleg01.R']) / 2, chest=m.O['spine03'], neck=m.O['neck02'])
    for s in 'LR':
        j |= {f'shoulder{s}': m.O[f'upperarm01.{s}'], f'elbow{s}': m.O[f'lowerarm01.{s}'], f'wrist{s}': m.O[f'wrist.{s}'], f'hip{s}': m.O[f'upperleg01.{s}'], f'knee{s}': m.O[f'lowerleg01.{s}'], f'ankle{s}': m.O[f'foot.{s}']}
    return dict(X=world(p.X[m.body]), W=W[m.body], joints={k: world(np.array(v)[None])[0] for k, v in j.items()})


def weigh(r, V, part, a):
    """V (n,3) in the scene, part: name per point, a: his turn -> (n,4) bones, (n,4) weights 0…255"""
    n, J = len(V), r['joints']
    d, i = cKDTree(r['X']).query(V, k=6)
    k = 1 / (d + .004) ** 2
    near = (r['W'][i] * (k / k.sum(1)[:, None])[..., None]).sum(1)
    W = np.zeros((n, len(BONES)))
    left, front = np.array([np.cos(a), np.sin(a), 0]), np.array([np.sin(a), -np.cos(a), 0])
    zh, zk = J['pelvis'][2], (J['kneeL'][2] + J['kneeR'][2]) / 2
    only = lambda *names: np.array([b in names for b in BONES], float)
    arms = [f'{k}{s}' for k in ('upper', 'fore', 'hand') for s in 'LR']
    for name in np.unique(part):
        w = part == name
        if name in ('face', 'band', 'cap', 'peak', 'hat', 'ribbon', 'hair', 'brows', 'lashes') or name.startswith('eye'):
            t = np.ones(w.sum())
            if name == 'face':                                        # the jaw goes with the skull, however low he has bent it; only the throat stays with the breast
                q = V[w] - J['neck']
                t = np.maximum(sm(-.03, .05, q[:, 2]), sm(.045, .085, q @ front))
            W[w, B['head']], W[w, B['chest']] = t, 1 - t
        elif name in ('collar', 'cravat', 'sling'):
            W[w, B['chest']], W[w, B['head']] = .8, .2
        elif name == 'gloves':
            W[w] = near[w] * only(*arms)
        elif name in ('boots', 'trousers'):
            W[w] = near[w] * only('shinL', 'shinR', 'footL', 'footR', 'thighL', 'thighR')
        elif name == 'cape':
            W[w] = near[w] * only('chest', 'upperL', 'upperR')
            W[w, B['chest']] += .45
        else:                                                         # the coat, its edge and buttons
            v = V[w]
            up = near[w] * only('pelvis', 'chest', *arms)
            up[:, B['pelvis']] += 1e-4
            up /= up.sum(1)[:, None]
            u, f = (v - J['pelvis']) @ left, (v - J['pelvis']) @ front
            t = sm(zh + .03, zk + .06, v[:, 2])                       # 0 at the hip, 1 at the knee and below
            go = t * (.42 + .54 * sm(-.12, .09, f))
            l = sm(-.09, .09, u)
            late = .65 * sm(zk + .02, zk - .26, v[:, 2])
            sk = np.zeros_like(up)
            sk[:, B['pelvis']] = 1 - go
            for s, q in (('L', l), ('R', 1 - l)):
                sk[:, B[f'knee{s}']], sk[:, B[f'late{s}']] = go * q * (1 - late), go * q * late
            sleeve = up[:, [B[x] for x in arms]].sum(1)
            low = sm(zh + .10, zh - .02, v[:, 2]) * (sleeve < .5)
            W[w] = up * (1 - low)[:, None] + sk * low[:, None]
    o = np.argsort(-W, 1)[:, :4]
    q = np.take_along_axis(W, o, 1)
    q = np.round(q / np.maximum(q.sum(1), 1e-9)[:, None] * 255)
    q[:, 0] += 255 - q.sum(1)
    return o.astype('u1'), q.astype('u1')

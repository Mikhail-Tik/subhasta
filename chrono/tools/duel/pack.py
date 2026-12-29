"""python pack.py <work> <chrono/src/duel>: the shapes into place.bin / place.json, the light and the pictures into webp"""
import json
import os
import pickle
import sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scipy.spatial import cKDTree
import place
import rig
from ground import CLODS
import scene
import wood
from ground import sm

W, OUT = sys.argv[1:3]
os.makedirs(OUT, exist_ok=True)
d = pickle.load(open(f'{W}/place.pkl', 'rb'))
buf, parts, at = [], [], 0
GAMMA = 2.4


def put(a):
    global at
    b = np.ascontiguousarray(a).tobytes()
    b += b'\0' * (-len(b) % 4)
    o = at
    buf.append(b)
    at += len(b)
    return o


page = lambda V: np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1)            # Blender's z up to the page's y up


def shape(kind, name, V, F, **k):
    P = page(np.asarray(V, float))
    F = np.asarray(F)
    if F.shape[1] == 4:
        F = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
    lo, hi = P.min(0), P.max(0)
    q = np.zeros((len(P), 4), 'u2')
    q[:, :3] = np.round((P - lo) / np.maximum(hi - lo, 1e-9) * 65535)
    if 'extra' in k:                                              # a fourth number beside the place: 0…1
        q[:, 3] = np.round(np.clip(k.pop('extra'), 0, 1) * 65535)
    e = dict(kind=kind, name=name, min=lo.round(5).tolist(), size=(hi - lo).round(5).tolist(), n=len(P), position=put(q))
    if 'N' in k:
        n = np.zeros((len(P), 4), 'i1')
        n[:, :3] = np.round(page(np.asarray(k.pop('N'), float)) * 127)
        n[:, 3] = np.round(np.clip(k.pop('M', np.zeros(len(P))), -1, 1) * 127)
        e['normal'] = put(n)
    if 'UV' in k:
        e['uv'] = put(np.round(np.clip(k.pop('UV'), 0, 1) * 65535).astype('u2'))
    if 'J' in k:
        j, w = k.pop('J')
        e['bones'], e['weights'] = put(j), put(w)
    if 'C' in k:
        c = np.asarray(k.pop('C'), float)
        r = float(np.quantile(c, k.pop('top', .9995))) + 1e-6              # a stray bright ray is not kept
        q = np.zeros((len(c), 4), 'u1')
        q[:, :3] = np.round(np.clip(c / r, 0, 1) ** (1 / GAMMA) * 255)
        q[:, 3] = np.round(np.clip(k.pop('A', np.zeros(len(c))), 0, 1) * 255)
        e['colour'], e['range'] = put(q), r
    own = k.pop('strip', 0)
    if own:                                                       # ribbons of `own` rungs one after another: the page lays their triangles itself
        e['strip'], e['count'] = own, (len(P) // (2 * own)) * (own - 1) * 6
    else:
        f = F.astype('u4' if len(P) > 65535 else 'u2')
        e['index'], e['count'], e['wide'] = put(f), int(f.size), int(f.itemsize)
    e.update(k)
    parts.append(e)


def light(name):
    """the light with its grain taken out (tools/lomonosov/calm.py), a little of the weave let back"""
    a, c = np.load(f'{W}/light-{name}.npy').astype('f4'), f'{W}/light-{name}-calm.npy'
    return a * .22 + np.load(c).astype('f4') * .78 if os.path.exists(c) else a


def even(L, tint, P, k):
    """the light at points, freed of its grain: what falls on a hair is near what falls on its neighbours"""
    t = np.maximum(np.asarray(tint, float), .004)
    _, i = cKDTree(P).query(P, k=k)
    return np.median((L.astype(float) / t)[i], 1) * t


ranges = {}
def picture(name, a, q=88):
    r = float(np.quantile(a, .9997)) + 1e-6
    ranges[name] = r
    Image.fromarray((np.clip(a / r, 0, 1) ** (1 / GAMMA) * 255 + .5).astype('u1')[::-1]).save(f'{OUT}/light-{name}.webp', quality=q, method=6)


for who in ('pushkin', 'greatcoat', 'dantes', 'darchiac', 'second'):
    g = np.load(f'{W}/geo-{who}.npz')
    more = {}
    if who == 'dantes':
        names = ['face', 'gloves', 'trousers', 'boots', 'coat', 'edge', 'b', 'band', 'cap', 'peak', 'collar', 'cape']      # bake.py PARTS
        more['J'] = rig.weigh(d['rig'], g['V'].astype(float), np.array(names)[g['K']], d['neck']['dantes']['a'])
    shape('solid', who, g['V'], g['F'], N=g['N'], M=g['M'], UV=g['UV'], **more)
    picture(who, light(who), 90)
g = np.load(f'{W}/geo-ground.npz')
picture('ground', light('ground'), 90)
# the web of the snow, the same as its light was reckoned on
X, Y, Z = g['X'], g['Y'], g['Z'].astype(float)
ix, iy = np.arange(len(X)), np.arange(len(Y))
z = Z[np.ix_(iy, ix)]
lo, hi = z.min(), z.max()
ground = dict(nx=len(ix), ny=len(iy), x=put(X[ix].astype('f4')), y=put(Y[iy].astype('f4')), z=put(np.round((z - lo) / (hi - lo) * 65535).astype('u2')), lo=float(lo), span=float(hi - lo),
              u=[float(.5 / len(X)), float(1 / len(X))], v=[float(.5 / len(Y)), float(1 / len(Y))])

# hair and fur
for who in ('pushkin', 'dantes', 'darchiac'):
    L = np.load(f'{W}/points-{who}.npz')
    for s in [q for q in d['ribbon'] if q['who'] == who]:
        n = s['name'].split('-', 1)[1]
        rungs = np.diff(np.r_[np.where(s['t'][::2] == 0)[0], len(s['t']) // 2]) if not n.startswith('eye') else [0, 1]
        same = int(rungs[0]) if len(set(rungs)) == 1 else 0
        shape('eye' if n.startswith('eye') else 'hair', s['name'], s['V'], s['F'], C=L[s['name']] if n.startswith('eye') else even(L[s['name']], s['C'], s['V'], 24), A=s['t'], who=who, head=0. if n == 'bear' else 1., strip=same, top=.9995 if n.startswith('eye') else .985)
# the wood
L = np.load(f'{W}/points-wood.npz')
for t in d['trees']:
    V, F, x, y, z = t['V'], t['F'], *t['at']
    sway = np.clip((V[:, 2] - z) / 11., 0, 1)
    card = t['card'][F[:, 0]] > .5
    own = scene.bark(t)
    for part, f in (('f', F[card]), ('b', F[~card])):
        k = f"tree{t['seed']}{part}"
        if not len(f) or k not in L:
            continue
        u = np.unique(f)
        m = np.full(len(V), -1)
        m[u] = np.arange(len(u))
        lit = L[k][u].astype(float)
        if part == 'f':
            lit = lit / .55
            shape('needles', k, V[u], m[f], C=lit, A=t['snow'][u], UV=t['UV'][u], extra=sway[u], at=[x, z, -y], strip=3, top=.998)
        else:
            shape('bark', k, V[u], m[f], C=even(lit, own[u], V[u] + t['N'][u] * .02, 9), extra=sway[u], at=[x, z, -y], top=.99)
V, F, C, n = [], [], [], 0
L = np.load(f'{W}/points-wood.npz')
for k, (s, v, f) in enumerate(d['far']):
    f = np.asarray(f)
    V.append(v), F.append(f + n), C.append(L[f'far{k}'].astype(float))
    n += len(v)
shape('bark', 'road', np.concatenate(V), np.concatenate(F), C=np.concatenate(C), extra=np.zeros(n), at=[0, 0, 0])

s = wood.needle_sheet()
Image.fromarray((s[::-1] * 255 + .5).astype('u1'), 'RGBA').save(f'{OUT}/needles.webp', quality=88, method=6, exact=True)
f = np.load(f'{W}/far.npy').astype('f4')
a = np.clip(f[..., 3:], 0, 1)
r = float(np.quantile(f[..., :3], .9995))
ranges['far'] = r
c = np.clip(f[..., :3] / np.maximum(a, .05) / r, 0, 1) ** (1 / GAMMA)
Image.fromarray((np.concatenate([c, a], -1)[::-1] * 255 + .5).astype('u1'), 'RGBA').save(f'{OUT}/far.webp', quality=86, method=6, exact=True)
people = {w: dict(neck=page(np.array(k['at'])[None])[0].round(4).tolist(), eyes=page(np.array(k['eyes'])[None])[0].round(4).tolist(), way=k['a']) for w, k in d['neck'].items()}
people['dantes']['joints'] = {k: page(np.array(v)[None])[0].round(4).tolist() for k, v in d['rig']['joints'].items()}
g = np.load(f'{W}/geo-dantes.npz')
people['dantes']['sole'] = round(float((d['rig']['joints']['ankleL'][2] + d['rig']['joints']['ankleR'][2]) / 2 - g['V'][:, 2].min()), 4)
clods = np.array([[c[0], -c[1], r] for c, r in CLODS if -1.5 < c[0] < 3.5])
json.dump(dict(gamma=GAMMA, clods=dict(at=put(clods.astype('f4')), n=len(clods)), parts=parts, ground=ground, ranges=ranges, people=people, eye=page(place.EYE[None])[0].tolist()), open(f'{OUT}/place.json', 'w'), separators=(',', ':'))
open(f'{OUT}/place.bin', 'wb').write(b''.join(buf))
print('place.bin', at // 1024, 'KB', len(parts), 'parts', sum(p['count'] for p in parts) // 3 + ground['nx'] * ground['ny'] * 2, 'triangles')

"""python pack.py <work> <chrono/src/duel>: the shapes into place.bin / place.json, the light and the pictures into webp"""
import gzip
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
from ground import CLODS, COAT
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
    for key, far in (('grip', .1),):
        if key in k:
            q = np.zeros((len(P), 4), 'i2')
            h = np.asarray(k.pop(key), float)
            q[:, :h.shape[1]] = np.round(np.clip(h / far, -1, 1) * 32767)
            e[key] = put(q)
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
    low = k.pop('low', None)
    if low is not None:                                           # a second list of faces, for when it stands `lowAt` metres off
        low = np.asarray(low)
        if low.shape[1] == 4:
            low = np.concatenate([low[:, [0, 1, 2]], low[:, [0, 2, 3]]])
        f = low.astype('u4' if len(P) > 65535 else 'u2')
        e['low'], e['lowCount'], e['lowWide'] = put(f), int(f.size), int(f.itemsize)
    e.update(k)
    parts.append(e)


def fewer(V, F, N, UV, cell):
    """the faces that are left when points closer than `cell` (and alike in the picture and in how they look) become one"""
    k = np.concatenate([np.floor(V / cell), np.floor(np.asarray(UV) * 48), np.asarray(N) > 0], 1).astype(np.int64)
    _, first, inv = np.unique(k, axis=0, return_index=True, return_inverse=True)
    f = first[inv.ravel()][np.asarray(F)]
    f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    _, i = np.unique(np.sort(f, 1), axis=0, return_index=True)
    return f[np.sort(i)]


def light(name):
    """the light with its grain taken out (tools/lomonosov/calm.py), a little of the weave let back"""
    a, c = np.load(f'{W}/light-{name}.npy').astype('f4'), f'{W}/light-{name}-calm.npy'
    return a * .22 + np.load(c).astype('f4') * .78 if os.path.exists(c) else a


def even(L, tint, P, k):
    """the light at points, freed of its grain: what falls on a hair is near what falls on its neighbours"""
    t = np.maximum(np.asarray(tint, float), .004)
    _, i = cKDTree(P).query(P, k=k)
    return np.median((L.astype(float) / t)[i], 1) * t


def opened(a, g):
    """the skirts of one who walks open and show what lay folded away from all light while he stood: it gets the light of the cloth beside it"""
    from PIL import ImageDraw
    from scipy.ndimage import binary_dilation, gaussian_filter
    h, w = a.shape[:2]
    m = Image.new('1', (w, h))
    pen = ImageDraw.Draw(m)
    uv = g['UV'] * [w, h]
    for f in g['F'][(g['M'][g['F']] < -.02).all(1)]:
        pen.polygon([tuple(q) for q in uv[f]], fill=1)
    m = np.asarray(m)                                             # row 0 at v = 0, as the light is kept
    y = a.mean(-1)
    lit = np.median(y[m & (y > 1e-5)])
    dark = m & binary_dilation(m & (y < lit * .22), iterations=2)
    out, need = a.copy(), dark
    for s in (4, 12, 40, 160):
        k = gaussian_filter((m & ~dark).astype('f4'), s)
        fill = np.stack([gaussian_filter(np.where(m & ~dark, a[..., c], 0).astype('f4'), s) for c in range(3)], -1) / np.maximum(k, 1e-6)[..., None]
        now = need & (k > .06)
        out[now] = np.maximum(a[now], fill[now] * .62)
        need = need & ~now
    out[need] = np.median(a[m & ~dark & (y > lit * .5)], 0) * .55
    # an elbow that opens shows the inside of its fold, a head that turns shows the throat under the collar: neither saw light enough to be more than grain
    for part, below, share in (('coat', .38, .62), ('face', .42, .40)):
        m2 = Image.new('1', (w, h))
        pen = ImageDraw.Draw(m2)
        for f in g['F'][(g['K'][g['F']] == rig.PARTS.index(part)).all(1)]:
            pen.polygon([tuple(q) for q in uv[f]], fill=1)
        m2 = np.asarray(m2)
        lit = np.median(y[m2 & (y > 1e-5)])
        soft = gaussian_filter(np.where(m2, y, 0).astype('f4'), 3) / np.maximum(gaussian_filter(m2.astype('f4'), 3), 1e-6)
        pit = m2 & ~m & binary_dilation(m2 & (soft < lit * below), iterations=3)
        if part == 'face':                                            # eyelids and nostrils keep their dark: only the throat, lit by nothing, is wide
            pit &= gaussian_filter(pit.astype('f4'), 14) > .55
        need, ok = pit.copy(), (m2 & ~pit).astype('f4')
        for s in (8, 40):
            k = gaussian_filter(ok, s)
            fill = np.stack([gaussian_filter(a[..., c] * ok, s) for c in range(3)], -1) / np.maximum(k, 1e-6)[..., None]
            now = need & (k > .05)
            out[now] = fill[now] * share + (.25 * a[now] if part == 'coat' else 0)
            need = need & ~now
        out[need] = np.median(a[m2 & ~pit & (y > lit * .5)], 0) * share
        print(part, 'pit', round(float(pit.sum() / max(1, m2.sum())), 3), 'left', int(need.sum()))
    print('opened', round(float(dark.sum() / m.sum()), 3), 'left', int(need.sum()))
    return out


ranges = {}
def picture(name, a, q=88):
    r = float(np.quantile(a, .9997)) + 1e-6
    ranges[name] = r
    Image.fromarray((np.clip(a / r, 0, 1) ** (1 / GAMMA) * 255 + .5).astype('u1')[::-1]).save(f'{OUT}/light-{name}.webp', quality=q, method=6)


for who in ('pushkin', 'greatcoat', 'dantes', 'darchiac', 'second'):
    g = np.load(f'{W}/geo-{who}.npz')
    more = {}
    if who in d['rig']:
        more['J'] = rig.weigh(d['rig'][who], g['V'].astype(float), np.array(rig.PARTS)[g['K']], d['neck'][who]['a'])
    if who == 'greatcoat':                                        # where its collar and its hem came to lie: it is thrown so
        c, b = g['V'][g['K'] == 7].mean(0), g['V'][g['K'] == 0]
        r = np.linalg.norm(b - c, axis=1)
        lie = [page(v[None])[0].round(3).tolist() for v in (c, b[r > np.quantile(r, .85)].mean(0))]
    more |= dict(low=fewer(g['V'], g['F'], g['N'], g['UV'], .014 if who == 'second' else .009), lowAt=5. if who == 'second' else 6.)
    if who in d['neck']:                                          # what is skin: the page gives it pores and frost
        more['extra'] = (g['K'] == 0).astype(float)
    shape('solid', who, g['V'], g['F'], N=g['N'], M=g['M'], UV=g['UV'], **more)
    picture(who, opened(light(who), g) if who in d['rig'] else light(who), 90)
# the web of the snow in three states, as they found it, with the way trodden, with his coat on it; its light lies in the web's own threads
g = np.load(f'{W}/geo-ground.npz')
X, Y = g['X'], g['Y']
three = [g[k].astype(float) for k in ('bare', 'way', 'Z')]
lo, hi = min(z.min() for z in three), max(z.max() for z in three)
u2 = lambda z: np.round((z - lo) / (hi - lo) * 65535).astype('u2')
i0, i1 = np.searchsorted(X, [COAT[0] - 1.55, COAT[0] + 1.75])
j0, j1 = np.searchsorted(Y, [COAT[1] - 2.7, COAT[1] + 1.6])
nx, ny = len(X), len(Y)
ground = dict(nx=nx, ny=ny, x=put(X.astype('f4')), y=put(Y.astype('f4')), bare=put(u2(three[0])), way=put(u2(three[1])), laid=put(u2(three[2][j0:j1, i0:i1])), patch=[int(i0), int(j0), int(i1 - i0), int(j1 - j0)], lo=float(lo), span=float(hi - lo),
              u=[float(.5 / nx), float(1 / nx)], v=[float(.5 / ny), float(1 / ny)])
picture('bare', light('bare'), 88)
picture('way', light('way'), 90)
a = light('ground')
n = a.shape[0]
r = [int(i0 / nx * n), int(j0 / ny * n), int(np.ceil(i1 / nx * n)), int(np.ceil(j1 / ny * n))]
ground['rect'] = [r[0] / n, r[1] / n, (r[2] - r[0]) / n, (r[3] - r[1]) / n]
picture('laid', a[r[1]:r[3], r[0]:r[2]], 92)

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
layout = list(wood.layout())
for t, k in zip(d['trees'], layout):
    again = wood.grow(k[0], k[1], k[4], k[5])                      # the tree grows the same each time; its short list of faces is made now
    assert len(again['V']) == len(t['V'])
    short = again['L'][t['card'][again['L'][:, 0]] < .5]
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
            shape('bark', k, V[u], m[f], C=even(lit, own[u], V[u] + t['N'][u] * .02, 9), extra=sway[u], at=[x, z, -y], top=.99, low=m[short], lowAt=9.)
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
for who, r in d['rig'].items():
    J = r['joints']
    people[who]['joints'] = {k: page(np.array(v)[None])[0].round(4).tolist() for k, v in J.items()}
    people[who]['sole'] = round(float((J['ankleL'][2] + J['ankleR'][2]) / 2 - np.load(f'{W}/geo-{who}.npz')['V'][:, 2].min()), 4)
# the viewer's own body: no light, only its colour and how much of the sky each point sees (own.py)
o = np.load(f'{W}/own.npz')
own = {'joints': {k: page(v[None])[0].round(4).tolist() for k, v in zip(o['names'].tolist(), o['joints'])}, 'eye': page(o['eye'][None])[0].round(4).tolist(), 'sole': round(float(-o['sole'] + o['joints'][o['names'].tolist().index('ankleL')][2]), 4), 'buttons': [], 'lie': lie}
for i in range(int(o['n'])):                                      # the right hand hanging: where its fingers point, where its palm looks
    if str(o[f'name{i}']) == 'body-gloves':
        V, g, wrist = o[f'V{i}'], o[f'grip{i}'], o['joints'][o['names'].tolist().index('wristR')]
        w = (V[:, 0] < -.15) & (V[:, 2] < wrist[2] - .02)
        f = V[w][np.argsort(V[w][:, 2])[:400]].mean(0) - wrist
        q = g[w].mean(0)
        f /= np.linalg.norm(f)
        q -= f * (q @ f)
        own['finger'], own['palm'] = (page((v / np.linalg.norm(v))[None])[0].round(4).tolist() for v in (f, q))
group = {}
for i in range(int(o['n'])):
    name = str(o[f'name{i}'])
    if name.startswith('coat-b') and name[6:].isdigit():
        own['buttons'].append(page(o[f'V{i}'].mean(0)[None])[0].round(4).tolist())
    group.setdefault(name.split('-')[0] + ('-hands' if name.endswith('gloves') else ''), []).append(i)
for name, some in group.items():
    n, F = 0, []
    for i in some:
        F.append(o[f'F{i}'] + n)
        n += len(o[f'V{i}'])
    k = {q: np.concatenate([o[f'{q}{i}'] for i in some]) for q in ('V', 'N', 'C', 'J', 'w', 'more', 'grip', 'ao')}
    shape('own', name, k['V'], np.concatenate(F), N=k['N'], M=k['more'][:, 0] * 2 - 1, C=k['C'], A=k['more'][:, 1], top=1., extra=np.nan_to_num(k['ao'], nan=.5), J=(k['J'], k['w']), **({'grip': page(k['grip'])} if name.endswith('hands') else {}))
clods = np.array([[c[0], -c[1], r] for c, r in CLODS if -1.5 < c[0] < 3.5])
json.dump(dict(gamma=GAMMA, clods=dict(at=put(clods.astype('f4')), n=len(clods)), parts=parts, ground=ground, ranges=ranges, people=people, own=own, eye=page(place.EYE[None])[0].tolist()), open(f'{OUT}/place.json', 'w'), separators=(',', ':'))
raw = b''.join(buf)
os.makedirs(OUT, exist_ok=True)
open(f'{OUT}/place.bin', 'wb').write(gzip.compress(raw, 9, mtime=0))      # the page unpacks it itself (load.ts)
print('place.bin', os.path.getsize(f'{OUT}/place.bin') // 1024, 'KB packed', at // 1024, 'KB', len(parts), 'parts', sum(p['count'] for p in parts) // 3 + nx * ny * 2, 'triangles')

"""The body of the living Danzas (field3d/living) found again in MakeHuman's net: the mixture of shapes whose joints are his joints to a hundredth
of a millimetre, so that what is made on it hangs on his bones.        python3 net.py <work>"""
import json
import os
import sys
import numpy as np

work = sys.argv[1]
MH = os.environ.get('MH', '/tmp/mh/repo/makehuman/data') + '/targets/macrodetails/'
R, G = json.load(open(f'{work}/rig.json')), json.load(open(f'{work}/groups.json'))
V = np.fromfile(f'{work}/V.f64').reshape(-1, 3)


def T(n):
    d = np.zeros_like(V)
    for l in open(MH + n + '.target'):
        if l[0] != '#' and l.strip():
            a = l.split()
            d[int(a[0])] = [float(x) * .1 for x in a[1:4]]
    return d


q = T('universal-male-young-averagemuscle-averageweight')
young = V + T('caucasian-male-young') + q
S = [V + T('caucasian-male-old') + T('universal-male-old-averagemuscle-averageweight'), young + T('universal-male-young-averagemuscle-maxweight') - q, young + T('universal-male-young-averagemuscle-minweight') - q,
     young + T('universal-male-young-maxmuscle-averageweight') - q, young + T('height/male-young-averagemuscle-averageweight-maxheight'), young + T('height/male-young-averagemuscle-averageweight-minheight')]
body = np.unique([c[0] for f in G['faces']['body'] for c in f])
gr = lambda P: P - [0, P[body, 1].min(), 0]
m = lambda P: np.array([P[g].mean(0) for g in G['groups']])
P0, J = gr(young), np.array(R['J'])
D = [gr(s) - P0 for s in S]
w = np.linalg.lstsq(np.stack([m(P0 + d) - m(P0) for d in D], -1).reshape(-1, 6), (J - m(P0)).ravel(), rcond=None)[0]
P = P0 + sum(a * d for a, d in zip(w, D))
print('shapes', w.round(3), 'joints off by, mm', 1e3 * np.abs(m(P) - J).max())
np.save(f'{work}/P.npy', P)

"""python own.py <work dir>: the viewer's own body as he sees it looking down: the greatcoat and what is under it, one good hand, one in a
sling. No light is baked: he turns and walks, so each point carries its colour and how much of the sky it sees; the page lights it.
-> own.npz, in his own frame standing at (0,0) and facing -y"""
import math
import sys
import numpy as np
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import cloth
import people as folk
import place
import poses
import rig
from people import Person, grid, lin, normals, sm, tidy

W = sys.argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
TONE = {'greatcoat': lin(0x8d897f), 'frock': lin(0x2f4038), 'trousers': lin(0x3a3f3d), 'boot': lin(0x221d1b), 'glove': lin(0x8d7a5f), 'sling': lin(0x1d1c20), 'silver': lin(0xb4b2aa), 'velvet': lin(0x17161a), 'cravat': lin(0x15151a)}


def made(coat):
    p = Person('danzas', W, coat)
    m, X = p.m, p.X
    long = coat == 'danzas'
    p.put('coat', p.CV, p.CF, 'greatcoat' if long else 'frock')
    if long:
        p.front_edge('greatcoat', x0=-.006, x1=.052, buttons=6, bmat='silver', spacing=.115)
        p.put('cape', *folk.cape(p), 'greatcoat', smooth=1)
        p.collar([(.0, .0), (.002, .02), (.006, .040), (.014, .046), (.024, .040), (.032, .014), (.036, -.012)], 'collar', 'velvet', .22, .002)
    else:
        p.front_edge('frock', x0=-.004, x1=.044, lift=.004, z1=.60 * p.H, buttons=6, bmat='silver', spacing=.070, top=.07)
        p.collar([(.0, -.004), (.001, .014), (.003, .030), (.006, .034)], 'collar', 'velvet', .16, .001)
    skirt, p.CV = p.CV, p.CV + [0, 0, 9.]                          # the trousers whole: when the coat is off they are seen
    if not long:
        q = p.solid
        p.solid = []
        p.flesh()
        p.solid = q + [s for s in p.solid if s['name'].endswith('-trousers')]
        p.CV = skirt
    else:                                                          # hands, legs and the sling are the same under both
        p.CV = skirt
        p.flesh()
        p.solid = [s for s in p.solid if not s['name'].endswith('-face')]
        p.ribbon = []
        # a black silk stock fills the collar, or he would look down into an empty coat
        n0, th = m.O['neck01'], np.arange(28) * math.tau / 28
        p.put('cravat', *grid(np.array([n0 + np.stack([np.cos(th) * r * .92, np.sin(th) * r + y, 0 * th + z], 1) for r, z, y in ((.100, -.055, .01), (.078, -.015, 0), (.068, .020, -.006), (.066, .050, -.012), (.052, .064, -.016), (.004, .068, -.018))]), True), 'cravat')
        # the sling: a black kerchief from the right side of the neck, under the left forearm and back up
        J = {k: m.O[k] for k in ('neck01', 'lowerarm01.L', 'wrist.L', 'spine01')}
        a, b, n = J['lowerarm01.L'], J['wrist.L'], J['neck01']
        fore = (b - a) / np.linalg.norm(b - a)
        for k, (u, side) in enumerate(((.35, -1), (.80, -1))):
            low = a + (b - a) * u + [0, 0, -.062]
            C = np.array([n + [-.075, -.03, .02], n + [-.085, -.115, -.07], (n + low) / 2 + [-.03, -.155, 0], low + [-.02, -.075, .10], low + [0, -.055, .02], low, low + [.0, .05, .03]])
            t = np.linspace(0, 1, len(C))
            s = np.linspace(0, 1, 40)
            for _ in range(2):
                C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
            C = np.stack([np.interp(s, t, C[:, j]) for j in range(3)], 1)
            for _ in range(6):
                C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
            wide = .018 + .040 * sm(.35, .85, s)
            rows = np.array([C + fore * (w * wide)[:, None] + np.array([0, 0, .004]) * math.cos(w * 5) for w in np.linspace(-1, 1, 7)])
            p.put('sling', *grid(rows), 'sling')
    return p


def finer(V, F, level):
    return cloth.subdivided(V, F, level) if level else (V, F)


def quads(F):
    F = [list(f) for f in F]
    return np.array([f if len(f) == 3 else f[:3] for f in F] + [[f[0], f[2], f[3]] for f in F if len(f) == 4])


out, tree_v, tree_f, base = [], [], [], 0
for coat in ('danzas', 'danzas-frock'):
    p = made(coat)
    r = rig.of(p, lambda V: np.asarray(V))
    if coat == 'danzas':
        joints, body = r['joints'], r
        eye = p.Hd(p.mid)
        # the same hand closed on cloth
        g = {'danzas': dict(R=(70, 86, 58), L=(30, 44, 28))}
        sole = 0.
        q = Person.__new__(Person)
        q.__dict__.update(p.__dict__)
        q.pose = {k: dict(v) for k, v in poses.POSES['danzas'].items()}
        q.rng = np.random.default_rng(3)
        old = Person.fingers
        src = {'R': (72, 88, 60), 'L': (30, 44, 28)}
        t = dict(p.pose['turns'])
        for s in 'R':
            i, k = p.m.head(f'finger2-1.{s}'), p.m.head(f'finger5-1.{s}')
            for n in range(1, 6):
                for j in range(3):
                    b = f'finger{n}-{j + 1}.{s}'
                    ax, deg = t[b][0]
                    sign = 1 if deg > 0 else -1
                    t[b] = [(ax, sign * (src[s][j] if n > 1 else (22, 34, 38)[j]))]
            # the thumb comes over against the bent fingers
            h, e = p.m.head, p.m.tail
            sg = 1 if t[f'finger3-1.{s}'][0][1] > 0 else -1
            f = e(f'finger3-1.{s}') - h(f'finger3-1.{s}')
            to = h(f'finger3-1.{s}') + folk.rot(t[f'finger3-1.{s}'][0][0], sg * 90) @ (f / np.linalg.norm(f)) * .050 - h(f'finger1-1.{s}')
            d = e(f'finger1-3.{s}') - h(f'finger1-1.{s}')
            ax = np.cross(d, to)
            ax /= np.linalg.norm(ax)
            for j, deg in enumerate((26, 20, 26)):
                t[f'finger1-{j + 1}.{s}'] = [(ax, deg)]
        shut = p.m.pose(turns=t, aims=p.pose['aims'])
        p.m.pose(**p.pose)
        hand = p.hands()
        SV, SF, _ = tidy(shut + normals(shut, p.bf) * .0022, hand)
    cr = p.CR
    end = np.abs(cr[:, 0]).max()
    for s in p.solid:
        part = s['name'].split('-')[1]
        kind = 'b' if part[0] == 'b' and part[1:].isdigit() else part
        level = {'gloves': 1, 'coat': 1, 'cape': 1, 'collar': 1, 'sling': 1, 'boots': 1, 'trousers': 1}.get(kind, 0)
        V, F = finer(np.asarray(s['V'], float), [list(map(int, f)) for f in s['F']], level)
        if kind == 'coat' and coat == 'danzas':                       # it opens in front, under the edge that carries the buttons
            F = [f for f in F if not (abs(V[f, 0].mean() - .020) < .011 and V[f, 1].mean() < joints['chest'][1] - .02)]
        T = quads(F)
        N = normals(V, [list(f) for f in T])
        mat = s['mat'] if s['mat'] in TONE else {'trousers': 'trousers', 'boot': 'boot', 'glove': 'glove'}[s['mat']]
        C = np.tile(TONE[mat], (len(V), 1))
        # how far from the sleeve's end, for the black cuff with its red edge; and which way a front swings when it is undone
        cuff_ = np.ones(len(V))
        swing = np.zeros(len(V))
        if kind == 'coat':
            rest = finer(p.CR, p.CF, 1)[0]
            cuff_ = np.where(np.abs(rest[:, 0]) > .30, np.clip((end - np.abs(rest[:, 0])) / .25, 0, 1), 1)
        if kind in ('coat', 'edge', 'b', 'cape') and coat == 'danzas':
            u, f = V[:, 0], -(V[:, 1] - joints['chest'][1])
            torso = sm(.30, .22, np.abs(u))
            left = u >= .020 if kind == 'coat' else np.full(len(V), kind != 'cape') if kind != 'cape' else u > 0
            swing = np.where(left, 1, -1) * sm(.20, .02, np.abs(u)) * sm(-.02, .07, f) * torso
        J, w = rig.weigh(dict(body), V, np.full(len(V), kind), 0.)
        if kind in ('coat', 'edge', 'b'):                              # only the sleeves go with the arms: a skirt that hangs by the hand is not the hand's
            arm = np.isin(J, [rig.B[f'{k}{q}'] for k in ('upper', 'fore', 'hand') for q in 'LR'])
            keep = sm(.165, .235, np.abs(rest[:, 0])) * sm(.98, 1.04, rest[:, 2]) if kind == 'coat' else np.zeros(len(V))
            f = w / 255.
            lost = (f * arm * (1 - keep[:, None])).sum(1)
            f = np.where(arm, f * keep[:, None], f)
            hips = V[:, 2] < joints['pelvis'][2] + .02
            for i in np.where(lost > .004)[0]:                         # what they lose the breast or the hips take
                to = rig.B['pelvis' if hips[i] else 'chest']
                k = np.where(J[i] == to)[0]
                k = k[0] if len(k) else int(np.argmin(f[i]))
                if J[i][k] != to:
                    lost[i] += f[i][k]
                    J[i][k], f[i][k] = to, 0.
                f[i][k] += lost[i]
            w = np.round(f / f.sum(1)[:, None] * 255)
            w[:, 0] += 255 - w.sum(1)
            w = w.astype('u1')
        grip = np.zeros_like(V)
        if kind == 'gloves':
            grip = finer(SV, [list(map(int, f)) for f in SF], 1)[0] - V
        out.append(dict(name=('coat' if coat == 'danzas' and kind in ('coat', 'edge', 'b', 'cape', 'collar') else 'frock' if coat != 'danzas' else 'body') + '-' + part, V=V, F=T, N=N, C=C, J=J, w=w, more=np.stack([swing * .5 + .5, cuff_], 1), grip=grip))
        print(out[-1]['name'], len(V), flush=True)

# how much sky and snow each point sees, with the greatcoat on (coat, body) and with it off (frock, body)
rng = np.random.default_rng(1)
D = rng.normal(size=(56, 3))
D /= np.linalg.norm(D, axis=1)[:, None]
for skip in ('frock', 'coat'):
    use = [o for o in out if not o['name'].startswith(skip)]
    n, VV, FF = 0, [], []
    for o in use:
        VV.append(o['V']), FF.append(o['F'] + n)
        n += len(o['V'])
    tree = BVHTree.FromPolygons([tuple(v) for v in np.concatenate(VV)], np.concatenate(FF).tolist())
    for o in use:
        if o['name'].startswith('body') and skip == 'frock':
            continue
        a = np.zeros(len(o['V']))
        for i, (v, nn) in enumerate(zip(o['V'], o['N'])):
            d = D * np.sign(D @ nn)[:, None]
            c = d @ nn
            at = Vector(v + nn * .004)
            hit = np.array([tree.ray_cast(at, Vector(q), .45)[0] is None for q in d])
            a[i] = (hit * c).sum() / max(c.sum(), 1e-6) if c.sum() > 1e-6 else .5
        o['ao'] = a
    print('sky seen', skip, flush=True)
np.savez_compressed(f'{W}/own.npz', n=len(out), eye=eye, joints=np.array(list(joints.values())), names=list(joints), sole=min(o['V'][:, 2].min() for o in out),
                    **{f'{k}{i}': o[k] for i, o in enumerate(out) for k in ('name', 'V', 'F', 'N', 'C', 'J', 'w', 'more', 'grip', 'ao')})

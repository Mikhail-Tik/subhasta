"""python dress.py <who> <work dir>: his coat is cut, hung and settled on him; -> <who>-coat.npz (his own frame, not yet placed)"""
import sys
import math
import os
import numpy as np
import bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cloth
import ground
import poses
from body import Man
from faces import PEOPLE

who, W = sys.argv[1:3]
bpy.ops.wm.read_factory_settings(use_empty=True)
man = who.split('-')[0]                                               # danzas has two coats: the greatcoat, and danzas-frock under it
m = Man(**PEOPLE[man])
P = {k: dict(v) for k, v in poses.POSES[man].items()}
if who == 'darchiac':
    from people import reach
    reach(m, P)
H = m.P[m.body, 2].max()
sm = ground.sm


def seat(x, y, z):
    """the drift as he has pressed it: a hollow under him, his heels in front"""
    return z - .20 * sm(-.16, -.60, y) - .05 * np.exp(-((x / .24) ** 2 + ((y - .02) / .22) ** 2)) + .10 * sm(.12, .5, y) + .02 * ground.noise(x * 4, y * 4, 5)


CUT = {'pushkin': dict(ease=.040, waist=.60, hem=.17, flare=.20, sleeve=.9),
       'dantes': dict(ease=.024, waist=.615, hem=.185, flare=.19, sleeve=1.05),
       'danzas': dict(ease=.030, waist=.615, hem=.19, flare=.20, sleeve=1.0),
       'danzas-frock': dict(ease=.012, waist=.605, hem=.40, flare=.09, sleeve=.75, open_front=.03),
       'darchiac': dict(ease=.013, waist=.605, hem=.315, flare=.10, sleeve=.75, open_front=.045)}[who]
V, F, I = cloth.cut(m, **CUT)
V, F = cloth.subdivided(V, F, 1)
z = V[:, 2]
body = np.abs(V[:, 0]) < I['arm'] * .8
pins = np.zeros(len(V))
pins[body & (z > I['neck'] - .035)] = 1.
ends = {'pushkin': .0, 'dantes': 0., 'darchiac': 0.}
side = np.abs(V[:, 0])
pins[side > side.max() - .02] = 1.                                    # the cuffs keep to the wrists
if who != 'pushkin':
    w = np.abs(z - I['waist']) < .012
    pins[body & w] = .55 if who == 'dantes' else .8                    # the seam at the waist
extra, root = [], (0, 0, 0)
if who == 'pushkin':
    X = m.pose(**P)
    hips = X[m.body]
    under = hips[(np.abs(hips[:, 0]) < .2) & (hips[:, 1] > -.12) & (hips[:, 1] < .15)][:, 2].min()
    a = np.linspace(-1.3, 1.3, 105)
    x, y = np.meshgrid(a, a)
    s = seat(x, y, under - .015)
    i = (np.arange(104)[:, None] * 105 + np.arange(104)).ravel()
    extra = [cloth.new('drift', np.stack([x, y, s], -1).reshape(-1, 3), np.stack([i, i + 1, i + 106, i + 105], 1))]
    k = extra[0]
    k.shape_key_add(name='Basis')                                     # rises to him as he sits, so that it never cuts the standing coat
    d = k.shape_key_add(name='low')
    low = cloth.coords(k)
    low[:, 2] -= 1.4
    d.data.foreach_set('co', low.astype('f4').ravel())
    d.value = 1
    d.keyframe_insert('value', frame=1)
    d.value = 0
    d.keyframe_insert('value', frame=36)
SET = {'pushkin': dict(mass=1.5, bend=9, stiff=22, gap=.012, frames=40, settle=34), 'dantes': dict(mass=.8, bend=3.2, stiff=20, gap=.007, frames=30, settle=30, wind=(260, (math.radians(90), 0, math.radians(70)))),
       'danzas': dict(mass=.8, bend=3.4, stiff=20, gap=.009, frames=30, settle=26), 'danzas-frock': dict(mass=.5, bend=1.8, stiff=18, gap=.005, frames=30, settle=24),
       'darchiac': dict(mass=.5, bend=1.6, stiff=18, gap=.005, frames=30, settle=30, wind=(330, (math.radians(90), 0, math.radians(80))))}[who]
C, B, bf = cloth.drape(m, V, F, lambda t: m.pose(**P, t=t), pins, extra=extra, **SET)
np.savez_compressed(f'{W}/{who}-coat.npz', V=C, F=np.array(F), rest=V, under=under if who == 'pushkin' else 0.)
print(who, len(C), 'points', C.min(0).round(2), C.max(0).round(2))

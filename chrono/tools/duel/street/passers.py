"""Those who have business here at a quarter to one, in their own axes (feet at 0, looking to +y), for the page to lead along. They stand for people until the
living body comes, so they keep to the far bank, the ice and the road behind. Trades of the Petersburg street of the 1830s; none of them is named by the sources."""
import json
import math
import os
import numpy as np
from web import Web, fbm, lin, rot, sm
import figures


def person(coat, hat, h=1., skirt=False, apron=None, arms='walk', seed=0, beard=None, belt=None, skin=0xb98468):
    """parts of one figure, standing even; the page swings the legs"""
    legs = [((s * .09, 0, .86), (s * .10, .01, .46), (.088, .062)) for s in (-1, 1)] + [((s * .10, .01, .46), (s * .10, 0, .08), (.058, .046)) for s in (-1, 1)]
    A = {'walk': (((-.25, -.05, 1.12), (-.23, .10, .90)), ((.25, .04, 1.12), (.22, .17, .93))), 'head': (((-.27, .02, 1.60), (-.16, .02, 1.86)), ((.25, .04, 1.12), (.22, .17, .93))),
         'hold': (((-.25, .10, 1.12), (-.12, .33, 1.02)), ((.25, .08, 1.12), (.12, .36, 1.12))), 'hat': (((-.25, -.05, 1.12), (-.23, .10, .90)), ((.29, .12, 1.52), (.12, .12, 1.74))), 'yoke': (((-.30, .12, 1.30), (-.42, .10, 1.44)), ((.30, .12, 1.30), (.42, .10, 1.44)))}[arms]
    body = [((0, 0, .90), (0, .015, 1.32), (.17, .175)), ((0, 0, .98), (0, -.01, .30 if skirt else .52), (.175, .26 if skirt else .215)), ((0, .015, 1.38), (.20, .11, .09))]
    for s, (e, w) in zip((-1, 1), A):
        body += [((s * .20, 0, 1.38), e, (.066, .053)), (e, w, (.051, .042))]
    V, F = figures.grown(body + ([] if skirt else legs), .026, 5)
    V = figures.folds(V, .026, seed, 12)
    c = np.broadcast_to(lin(coat), V.shape) * (1 + .12 * fbm(V[:, 0] * 6, V[:, 2] * 5, seed))[:, None]
    if apron:
        k = (sm(.10, .16, V[:, 1]) * sm(1.25, 1.18, V[:, 2]) * sm(.35, .42, V[:, 2]))[:, None]
        c = c * (1 - k) + lin(apron) * k
    if belt:
        k = np.exp(-((V[:, 2] - 1.02) / .035) ** 2)[:, None] * (np.hypot(V[:, 0], V[:, 1]) < .24)[:, None]
        c = c * (1 - k) + lin(belt) * k
    out = [Web('cloth').add(V, F, c)]
    s = Web('skin', skin)
    s.ball((0, .02, 1.605), (.074, .092, .112), 14), s.rod((0, 0, 1.44), (0, .01, 1.55), .052, 9), s.ball((0, .115, 1.60), (.013, .018, .02), 8)
    for _, w in A:
        s.ball(w, (.042, .05, .042), 9)
    out.append(s)
    t = Web('cloth', 0x1a1819)
    if beard:
        t.ball((0, .075, 1.535), (.060, .05, .075), 12, c=beard), t.ball((0, -.03, 1.615), (.083, .085, .10), 12, c=beard)
    if hat == 'top':
        t.lathe((0, .01, 1.67), [(0, 0), (.13, 0), (.132, .012), (.088, .02), (.084, .16), (.094, .19), (0, .195)], 18)
    elif hat == 'cap':
        t.lathe((0, .01, 1.66), [(.088, 0), (.092, .05), (.125, .09), (.12, .11), (0, .12)], 18, c=0x39463c)
    elif hat == 'fur':
        t.lathe((0, .005, 1.62), [(.10, 0), (.118, .02), (.118, .07), (.10, .09), (.07, .15), (0, .16)], 16, c=0x4b3a2a)
    elif hat == 'felt':
        t.lathe((0, .005, 1.66), [(0, 0), (.145, .0), (.146, .012), (.098, .02), (.088, .10), (.072, .13), (0, .135)], 16, c=0x3f3932)
    else:
        t.ball((0, -.008, 1.615), (.096, .106, .132), 14, c=hat), t.ball((0, -.03, 1.43), (.20, .16, .11), 14, c=hat)
    out.append(t)
    b = Web('leather', 0x1b1613)
    for q in (-1, 1):
        b.ball((q * .10, .045, .045), (.046, .13, .048), 9)
    out.append(b)
    return out


def all_of(work):
    """name: webs"""
    go = {}
    P = person(0x3b4654, 'fur', apron=0xd8d2c2, arms='head', beard=0x5a4630, belt=0x8a3a2a, seed=1)                   # a hawker with a tray of white loaves on his head
    w, r = Web('wood', 0x8a6a44), Web('cloth', 0xc08a4a)
    w.lathe((0, .02, 1.80), [(0, 0), (.33, 0), (.36, .05), (.345, .05), (.32, .015), (0, .015)], 26)
    for i in range(17):
        a, q = i * 2.4, .055 * math.sqrt(i) * 1.12
        r.ball((math.cos(a) * q, .02 + math.sin(a) * q, 1.86), (.062, .046, .034), 9, R=rot(a), c=lin(0xc58f4e) * (.85 + .3 * ((i * 7) % 5) / 5))
    go['hawker'] = P + [w, r]
    P = person(0x6d4a3c, 0x8c3f35, .95, True, apron=0xb9b09a, arms='yoke', seed=2)                                     # a woman with a yoke and two pails from the ice-hole
    w = Web('wood', 0x86694a)
    q = np.linspace(-1, 1, 15)
    w.tube(np.stack([q * .62, np.full(15, -.03), 1.47 - .10 * np.abs(q) ** 2.2], 1), .022, 8)
    for s in (-1, 1):
        w.rod((s * .61, -.03, 1.37), (s * .61, -.03, .92), .006, 5), w.ring((s * .61, -.03, .80), .13, .006, 'y', 16, 5)
        w.lathe((s * .61, -.03, .42), [(0, 0), (.125, 0), (.15, .28), (.142, .28), (.13, .22), (0, .22)], 16)
    go['pails'] = P + [w]
    go['clerk'] = person(0x33403a, 'top', 1.02, arms='hat', seed=3)                                                   # an official late for his office, one hand on his hat in this wind
    P = person(0x59513f, 'felt', 1.03, apron=0xcfc8b6, arms='hold', beard=0x7a6a55, belt=0x5a4030, seed=4)            # a yard-man with a wooden shovel
    w = Web('wood', 0x9a7c52)
    w.tube([(-.10, .30, 1.10), (.05, .52, .70), (.16, .78, .16)], .017, 7), w.box((-.16, -.02, -.20), (.16, .02, .20), R=rot(-.55, 'x'), at=(.18, .84, .08))
    go['yardman'] = P + [w]
    P = person(0x4c5560, 'fur', .74, arms='walk', seed=5)                                                             # a boy pulling a little sledge
    w = Web('wood', 0x8a6a44)
    for s in (-1, 1):
        w.tube([(s * .14, -1.75, .03), (s * .14, -1.0, .03), (s * .14, -.85, .12)], .014, 6)
    for i in range(5):
        w.box((-.17, -1.72 + i * .17, .13), (.17, -1.60 + i * .17, .15))
    w.rod((-.23, .10, .90), (0, -.86, .13), .004, 4)
    go['boy'] = P + [w]
    go['officer'] = person(0x8d897f, 'cap', 1.04, seed=6)                                                             # an officer in a grey greatcoat
    P = person(0x51473a, 'felt', 1., arms='hold', beard=0x3c2f24, belt=0x6f6a50, seed=7)                              # a water-carrier: a barrel on a hand-sledge
    w = Web('wood', 0x7a6248)
    for s in (-1, 1):
        w.tube([(s * .30, -2.6, .04), (s * .30, -1.2, .04), (s * .29, -.95, .18), (s * .12, .30, 1.0)], .022, 7)
    t = np.linspace(-1, 1, 11)
    R = rot(math.pi / 2, 'x')
    w.lathe((0, -1.35, .52), [(0, 0)] + [(.25 + .07 * (1 - k ** 2), .55 + k * .55) for k in t] + [(0, 1.1)], 18, R=R)
    i_ = Web('iron', 0x3a3532)
    for k in (.12, .36, .74, .98):
        i_.ring((0, -1.35 - k, .52), .25 + .07 * (1 - (k / .55 - 1) ** 2) + .004, .008, 'y', 22, 5)
    go['water'] = P + [w, i_]
    go['cab'] = cab(work)
    b = Web('hair', 0x23242a)                                                                                         # a hooded crow: grey body, black head and wings; wings are led by the page
    b.ball((0, 0, 0), (.055, .13, .055), 10, c=0x6f7075), b.ball((0, .14, .035), (.036, .045, .036), 9), b.tube([(0, .175, .035), (0, .225, .022)], [.012, .002], 5)
    b.grid(np.stack([np.stack([np.linspace(-.035, .035, 4) * (1 + k * .8), np.full(4, -.12 - k * .13), np.full(4, .01)], 1) for k in (0, .5, 1)]))
    for s in (-1, 1):
        q = np.linspace(0, 1, 9)
        b.grid(np.stack([np.stack([s * (.04 + q * .42), .07 + .05 * np.sin(q * 3) - .12 * q ** 2, .03 + 0 * q], 1), np.stack([s * (.04 + q * .40), -.09 - .05 * np.sin(q * 2.6) - .10 * q ** 2 + .05 * q, .025 + 0 * q], 1)], 1))
    go['crow'] = [b]
    s = Web('hair', 0x23242a)                                                                                         # and one on foot
    s.ball((0, 0, .13), (.052, .12, .055), 10, c=0x74757a, R=rot(.35, 'x')), s.ball((0, .11, .205), (.036, .044, .036), 9), s.tube([(0, .145, .205), (0, .195, .19)], [.012, .002], 5), s.ball((0, -.13, .105), (.045, .12, .02), 8, R=rot(.3, 'x'))
    for k in (-1, 1):
        s.ball((k * .045, -.02, .135), (.018, .12, .042), 8, R=rot(.35, 'x')), s.rod((k * .02, 0, .08), (k * .022, .01, 0), .005, 4)
    go['crow-sits'] = [s]
    return go


def cab(work):
    """a sleigh with its horse and driver, far away: the same forms, fewer points"""
    import bpy
    import sleigh
    got = []
    keep = lambda n, w: got.append(w)
    R, at, H = sleigh.sleigh(keep, (0, 0), 0., None)
    sleigh.horse(work, keep, R, at, H)
    figures.driver(keep, R, at)
    out = []
    for w in got:
        if w.mat in ('straw', 'pane'):
            continue
        V, F, C = w.data()
        c = .030 if len(V) > 3000 else .012
        key = np.floor(V / c).astype(np.int64) @ np.array([73856093, 19349663, 83492791])
        _, first, inv = np.unique(key, return_index=True, return_inverse=True)
        F = inv.ravel()[F]
        F = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
        F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
        out.append(Web(w.mat).add(V[first], F, C[first] * (.55 if w.mat == 'hide' else 1)))
    fare = person(0x2d3a4d, 'top', .98, seed=9)
    for w in fare[:3]:                                                                                                # someone sits in it, muffled up
        V, F, C = w.data()
        V = V.copy()
        V[:, 2] = np.where(V[:, 2] > .55, V[:, 2] - .30, .28 + V[:, 2] * .1)
        out.append(Web(w.mat).add(V + [0, -.35, 0], F, C))
    return out


def swings(name, V):
    """the fourth number for the page: >0 the right leg, <0 the left; for a bird: the wing"""
    if name == 'crow':
        return np.sign(V[:, 0]) * np.clip((np.abs(V[:, 0]) - .045) / .42, 0, 1)
    if name in ('crow-sits', 'cab'):
        return np.zeros(len(V))
    near = sm(-.62, -.45, V[:, 1])                                                                                    # what he pulls does not step
    return np.where(V[:, 0] > 0, 1, -1) * sm(.86, .10, V[:, 2]) * (np.abs(V[:, 0]) < .30) * near

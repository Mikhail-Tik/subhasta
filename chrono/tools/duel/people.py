"""The three men dressed: skin, eyes, hair and whiskers, hats, collars, fur, buttons, boots. Each comes as solid parts (to be baked) and
ribbons (each point with its own shade), in his own frame; scene.py sets them down in the snow."""
import math
import os
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import cloth
import hair
import sculpt
import poses
from body import Man, faces, rot
from faces import PEOPLE

sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
lin = lambda h: np.array([(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (((h >> s) & 255) / 255 for s in (16, 8, 0))])


def normals(V, F):
    N = np.zeros_like(V)
    for k in (3, 4):
        q = np.array([f for f in F if len(f) == k])
        if len(q):
            n = np.cross(V[q[:, 1]] - V[q[:, 0]], V[q[:, 2]] - V[q[:, 0]]) if k == 3 else np.cross(V[q[:, 2]] - V[q[:, 0]], V[q[:, 3]] - V[q[:, 1]])
            for j in range(k):
                np.add.at(N, q[:, j], n)
    return N / (np.linalg.norm(N, axis=1)[:, None] + 1e-12)


def tidy(V, F, keep=None):
    F = [f for f in F if keep is None or keep(V[f])]
    u = sorted({k for q in F for k in q})
    m = {k: i for i, k in enumerate(u)}
    return V[u], [[m[k] for k in q] for q in F], np.array(u)


def grid(P, closed=False):
    """P (rows, cols, 3) -> V, F"""
    r, c = P.shape[:2]
    F = []
    for i in range(r - 1):
        for j in range(c if closed else c - 1):
            k = (j + 1) % c
            F.append([i * c + j, i * c + k, (i + 1) * c + k, (i + 1) * c + j])
    return P.reshape(-1, 3), F


def reach(m, P):
    """his right hand goes to the brim of the hat: two bones, the elbow out to the side"""
    for _ in range(3):
        m.pose(**P)
        at = lambda b, p: m.O[b] + m.G[b] @ (p - m.head(b))
        eye = m.P[np.unique([c[0] for s in 'lr' for q in m.F[f'helper-{s}-eye'] for c in q])].mean(0)
        goal = at('head', eye + np.array([-.122, .030, .082]))
        S, w = m.O['upperarm01.R'], m.O['wrist.R']
        tip = at('finger3-2.R', m.head('finger3-2.R'))
        goal = goal - (tip - w)
        a = np.linalg.norm(m.head('lowerarm01.R') - m.head('upperarm01.R'))
        b = np.linalg.norm(m.head('wrist.R') - m.head('lowerarm01.R'))
        v = goal - S
        d = min(np.linalg.norm(v), (a + b) * .995)
        v = v / np.linalg.norm(v)
        k = math.acos(np.clip((a * a + d * d - b * b) / (2 * a * d), -1, 1))
        h = np.array([-1., -.35, -.25])
        h -= (h @ v) * v
        h /= np.linalg.norm(h)
        up = v * math.cos(k) + h * math.sin(k)
        fore = S + v * d - (S + up * a)
        hand = np.array([.52, .05, .84])
        P['aims'].update({'upperarm01.R': up, 'upperarm02.R': up, 'lowerarm01.R': fore, 'lowerarm02.R': fore, 'wrist.R': hand})


class Carry:
    """a place on the coat as it was cut -> the same place on the coat as it hangs"""
    def __init__(self, rest, now, F):
        self.r, self.n, self.F = rest, now, F
        self.tree = BVHTree.FromPolygons([tuple(p) for p in rest], F)
        self.Nn = normals(now, F)

    def __call__(self, p, out=0.):
        q, n, i, d = self.tree.find_nearest(Vector(p))
        f = self.F[i]
        w = 1 / (np.linalg.norm(self.r[f] - np.array(q), axis=1) + 1e-5) ** 2
        w /= w.sum()
        N = w @ self.Nn[f]
        return w @ self.n[f] + N / np.linalg.norm(N) * out, N / np.linalg.norm(N)

    def many(self, P, out=0.):
        P = np.asarray(P, float)
        o = np.broadcast_to(out, P.shape[:-1]).ravel()
        r = [self(p, k)[0] for p, k in zip(P.reshape(-1, 3), o)]
        return np.array(r).reshape(P.shape)


class Person:
    def __init__(self, who, W, coat=None):
        self.who = who
        self.rng = np.random.default_rng(sum(map(ord, who)))
        self.m = m = Man(**PEOPLE[who])
        self.pose = {k: dict(v) for k, v in poses.POSES[who].items()}
        self.fingers()
        self.X = m.pose(**self.pose)
        d = np.load(f'{W}/{coat or who}-coat.npz')
        ok = lambda p: p[:, 2].min() > -.3
        self.CV, self.CF, u = tidy(d['V'], d['F'].tolist(), ok)
        self.CR = d['rest'][u]
        self.under = float(d['under'])
        self.carry = Carry(self.CR, self.CV, self.CF)
        self.H = m.P[m.body, 2].max()
        self.solid, self.ribbon = [], []
        f, uv = faces(m, ['body'])
        self.bf, self.buv = f, uv
        self.skull = BVHTree.FromPolygons([tuple(p) for p in m.P], f)
        self.eye = {s: m.P[np.unique([c[0] for q in m.F[f'helper-{s}-eye'] for c in q])] for s in 'lr'}
        self.eyes = {s: (p.mean(0), np.linalg.norm(p - p.mean(0), axis=1).mean()) for s, p in self.eye.items()}
        self.mid = (self.eyes['l'][0] + self.eyes['r'][0]) / 2
        self.Hd = lambda P: self.m.O['head'] + (np.asarray(P) - self.m.head('head')) @ self.m.G['head'].T

    # ---- what a hand does
    def fingers(self):
        P, m = self.pose, self.m
        t = dict(P['turns'])
        bend = {'pushkin': dict(R=(48, 62, 40), L=(18, 24, 16)), 'dantes': dict(R=(16, 24, 16), L=(9, 18, 12)), 'darchiac': dict(R=(30, 48, 30), L=(20, 30, 20)), 'danzas': dict(R=(16, 22, 14), L=(17, 25, 15))}[self.who]
        for s, (a, b, c) in bend.items():
            i, k = m.head(f'finger2-1.{s}'), m.head(f'finger5-1.{s}')
            ax = (k - i) / np.linalg.norm(k - i)
            palm = np.cross(m.head(f'finger3-1.{s}') - m.head(f'wrist.{s}'), ax)
            sign = 1
            tip = rot(ax, 30) @ (m.tail(f'finger3-1.{s}') - m.head(f'finger3-1.{s}'))
            sign = 1 if tip[2] < (m.tail(f'finger3-1.{s}') - m.head(f'finger3-1.{s}'))[2] else -1          # standing, the palms look down and in
            for n in range(2, 6):
                v = 1 + self.rng.normal() * .12 + (n - 3) * .06
                for j, deg in enumerate((a, b, c)):
                    t[f'finger{n}-{j + 1}.{s}'] = [(ax, sign * deg * v)]
            for j, deg in enumerate((10, 22, 26)):
                t[f'finger1-{j + 1}.{s}'] = [(ax, sign * deg * (.8 if self.who != 'dantes' else .25))]
        P['turns'] = t
        if self.who == 'darchiac':
            reach(self.m, P)

    def put(self, name, V, F, mat, uv=None, smooth=1, scale=1.):
        self.solid.append(dict(name=f'{self.who}-{name}', V=np.asarray(V, float), F=F, mat=mat, uv=uv, smooth=smooth, scale=scale))

    def strands(self, name, paths, width, colour, near=1., kind='hair'):
        """colour(t, k) -> linear rgb per point"""
        V, F, t, k = hair.ribbons(paths, width, self.rng)
        self.ribbon.append(dict(name=f'{self.who}-{name}', V=V, F=F, C=colour(t, k), t=t, kind=kind))

    # ---- the body's own parts
    def hands(self):
        """the faces beyond each wrist, reckoned along the hand itself: by the breadth of the body alone the thumbs were cut off"""
        m, out = self.m, []
        for s in 'LR':
            w = m.head(f'wrist.{s}')
            d = m.head(f'finger3-1.{s}') - w
            d /= np.linalg.norm(d)
            near = np.linalg.norm(m.P - w, axis=1) < .26
            out += [q for q in self.bf if near[q].all() and ((m.P[q] - w) @ d > -.040).all()]
        return out

    def flesh(self):
        m, X, P = self.m, self.X, self.m.P
        zn = m.head('neck01')[2] - .045
        head = [i for i, q in enumerate(self.bf) if (P[q][:, 2] > zn).all() and (np.abs(P[q][:, 0]) < .13).all()]
        if self.who == 'pushkin':                                     # the nearest face of the scene is drawn finer, with its years
            S, V, F, T = sculpt.face(m, X, [self.bf[i] for i in head], [m.VT[c] for i in head for c in self.buv[i]], self.who)
            self.skull = BVHTree.FromPolygons([tuple(p) for p in S], F.tolist())
            self.put('face', V, F.tolist(), 'skin', T, smooth=0, scale=3.4)
            stand = S
        else:
            V, F, u = tidy(X, [self.bf[i] for i in head])
            self.put('face', V, F, 'skin', [m.VT[c] for i in head for c in self.buv[i]], scale=2.2)
            stand = P[u]
        # the frost: nose, cheeks and ears redden, the shaven jaw is bluish, the lips lose colour
        q, e = stand, self.mid
        blob = lambda x, y, z, a, b, c: np.exp(-(((np.abs(q[:, 0]) - x) / a) ** 2 + ((q[:, 1] - e[1] - y) / b) ** 2 + ((q[:, 2] - e[2] - z) / c) ** 2))
        red = np.clip(.9 * blob(0, -.035, -.040, .014, .03, .014) + .62 * blob(.044, .01, -.038, .020, .04, .018) + .7 * blob(.078, .09, -.015, .02, .03, .04), 0, 1)
        jaw = np.clip(blob(0, .01, -.105, .060, .07, .030) + .6 * blob(.045, .04, -.085, .025, .05, .03), 0, 1) * {'pushkin': .8, 'dantes': .35, 'darchiac': .6}.get(self.who, 0.)
        for s in (-1, 1):                                           # and the brow's own shadow on the skin under its hairs
            c = self.eyes['l' if s > 0 else 'r'][0]
            t = ((q[:, 0] - c[0]) * s + .0165) / .047
            b = np.exp(-((q[:, 2] - c[2] - .0118 - self.brow_line(np.clip(t, 0, 1), 1.)) / .0034) ** 2) * sm(-.06, .14, t) * sm(1.06, .70, t) * (q[:, 1] < c[1] + .03)
            jaw = np.maximum(jaw, 0) + b * 1.7
        if self.who == 'pushkin':                                     # thirty-seven, and a bad winter: shadow under the eyes and beside the mouth
            line = lambda x0, z0, x1, z1, w: np.exp(-((np.abs(np.abs(q[:, 0]) - x0 - (x1 - x0) * np.clip((q[:, 2] - e[2] - z0) / (z1 - z0), 0, 1))) / w) ** 2) * sm(z1 - .006, z1 + .006, q[:, 2] - e[2]) * sm(z0 + .006, z0 - .006, q[:, 2] - e[2]) * (q[:, 1] < e[1] + .02)
            jaw = jaw + .60 * blob(.030, -.005, -.0165, .016, .03, .0060) + .35 * line(.0205, -.036, .031, -.066, .0032) + .35 * blob(.050, .02, -.052, .014, .04, .020)
        pale = {'pushkin': np.array([.90, .85, .83]), 'dantes': np.array([1.04, .98, .95]), 'darchiac': np.array([.96, .90, .84])}.get(self.who, np.ones(3))
        self.solid[-1]['tint'] = pale * (1 - red[:, None] * np.array([.02, .30, .26])) * (1 - jaw[:, None] * np.array([.26, .20, .13]))
        hand = self.hands()
        V, F, u = tidy(X + normals(X, self.bf) * .0022, hand)
        self.put('gloves', V, F, 'glove', scale=1.3)
        leg = [q for q in faces(m, ['helper-tights'])[0] if (P[q][:, 2] < .56 * self.H).all() and (np.abs(P[q][:, 0]) < .3).all()]
        shoe = .20 * self.H if self.who != 'darchiac' else .05 * self.H
        n = normals(X, faces(m, ['helper-tights'])[0])
        for name, F0, out, mat in (('trousers', [q for q in leg if (P[q][:, 2] > shoe * .72).any()], .012 if self.who == 'darchiac' else .008, 'trousers'),
                                   ('boots', [q for q in leg if (P[q][:, 2] < shoe).all()], .005, 'boot')):
            if name == 'trousers' and self.who != 'pushkin':           # what the skirts cover is not there: a knee must not come through the cloth
                top = float(self.CV[:, 2].min()) + .09
                F0 = [q for q in F0 if X[q, 2].min() < top]
                if not F0:
                    continue
            V, F, u = tidy(X + n * out, F0)
            if name == 'boots':
                # a sole and one toe out of the bare foot
                r = P[u]
                V = V + n[u] * (.004 + .010 * sm(.05, .0, r[:, 2]))[:, None]
            self.put(name, V, F, mat, smooth=2 if name == 'trousers' else 1)
        # eyes
        for s, gaze in (('l', None), ('r', None)):
            c, r = self.eyes[s]
            yaw, pitch = {'pushkin': (-6, -2), 'dantes': (3, 9), 'darchiac': (7, 1)}.get(self.who, (0, 0))
            f = rot((0, 0, 1), yaw) @ rot((1, 0, 0), pitch) @ np.array([0, -1., 0])
            a = np.cross(f, [0, 0, 1.])
            a /= np.linalg.norm(a)
            b = np.cross(a, f)
            th = np.concatenate([[0], np.radians([4, 8, 9.5, 11, 14, 18, 22, 24.5, 26.5, 29, 34, 45, 60, 80, 105])])
            ph = np.arange(28) * math.tau / 28
            r_ = r * .985 * (1 + .045 * np.maximum(0, 1 - (th / math.radians(27)) ** 2))            # the cornea stands out
            V = c + (np.cos(th)[:, None, None] * f + np.sin(th)[:, None, None] * (np.cos(ph)[None, :, None] * a + np.sin(ph)[None, :, None] * b)) * r_[:, None, None]
            V, F = grid(V, True)
            iris = {'pushkin': lin(0x47565f), 'dantes': lin(0x46566a), 'darchiac': lin(0x4d3524)}.get(self.who, lin(0x4d3524))
            d = np.degrees(np.repeat(th, 28))
            streak = 1 + .35 * np.sin(np.tile(ph, len(th)) * 9 + 1) * np.sin(np.tile(ph, len(th)) * 5)
            C = np.where((d < 9.6)[:, None], .004, np.where((d < 25)[:, None], iris * (streak * (1.15 - .7 * sm(20, 25, d)))[:, None], np.array([.40, .35, .33]) * (1 - .35 * sm(38, 70, d))[:, None]))
            self.ribbon.append(dict(name=f'{self.who}-eye-{s}', V=self.Hd(V), F=np.array(F), C=C, t=np.ones(len(V)), kind='eye'))

    def on_skin(self, x, z, front=True):
        """a place on the face, by its own standing frame"""
        q = self.skull.ray_cast(Vector((x, -1., z)), Vector((0, 1, 0)))
        return np.array(q[0]), np.array(q[1])

    @staticmethod
    def brow_line(t, arch):
        return arch * (.0058 * sm(0, .62, np.asarray(t, float)) - .0095 * np.maximum(0, np.asarray(t, float) - .60) ** 1.25 * 2)

    def brows(self, tone, thick, arch, n=230):
        r, paths = self.rng, []
        for s in (-1, 1):
            c = self.eyes['l' if s > 0 else 'r'][0]
            for _ in range(n):
                t = r.beta(1.25, 1.5)
                x = c[0] + s * (-.0165 + .047 * t)
                z = c[2] + .0118 + self.brow_line(t, arch) + r.normal() * thick * (1.05 - .70 * t)
                p, nn = self.on_skin(x, z)
                d = np.array([s * (.55 + .6 * t), .05, .75 - 1.15 * t])
                d /= np.linalg.norm(d)
                L = r.uniform(.0055, .0095)
                paths.append(self.Hd(np.stack([p - nn * .001, p + nn * .0008 + d * L * .4, p + nn * .0006 + d * L * .8, p + nn * .0002 + d * L])))
        shade = r.uniform(.6, 1.25, len(paths))
        self.strands('brows', paths, r.uniform(.00025, .00045, len(paths)), lambda t, k: tone * shade[k][:, None])
        lash = []
        for s in 'lr':
            c, R = self.eyes[s]
            for _ in range(130):
                a = r.uniform(-1.05, 1.05)
                up = r.random() < .78
                p = c + R * 1.02 * np.array([math.sin(a), -math.cos(a) * .97, (.34 if up else -.36) * math.cos(a * 1.25)])
                q = np.array(self.skull.find_nearest(Vector(p))[0])
                if np.linalg.norm(q - p) > .0045:
                    continue
                p = q
                d = np.array([math.sin(a) * .7, -1, .45 if up else -.5])
                l = r.uniform(.55, 1.) * (.0060 if up else .0034)
                lash.append(self.Hd(np.stack([p, p + d * l * .5, p + d * l * .9 + [0, 0, l * (.35 if up else -.15)]])))
        self.strands('lashes', lash, .00016, lambda t, k: np.broadcast_to(tone * .7, (len(t), 3)))

    def scalp(self, az, el, c=None):
        """from the skull's middle: az 0 ahead, + to his left; el up"""
        c = self.mid + np.array([0, .085, .012]) if c is None else c
        d = np.array([math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)])
        q = self.skull.ray_cast(Vector(c + d * .35), Vector(-d))
        return (np.array(q[0]), np.array(q[1])) if q[0] is not None else (c + d * .1, d)

    def collar_loop(self, n=96):
        """the neck of the coat as it hangs: angle 0 in front, going round by his left"""
        r = self.CR
        top = r[(np.abs(r[:, 0]) < .13) & (r[:, 2] > self.m.head('neck01')[2] - .09)]
        c = top.mean(0)
        zt = np.quantile(top[:, 2], .9)
        P = []
        for k in range(n):
            a = math.tau * k / n
            d = np.array([math.sin(a), -math.cos(a), 0])
            P.append(np.array([c[0], c[1], zt]) + d * .30)
        edge = [k for k in cloth.loops_of(self.CF) if abs(r[k][:, 0].mean()) < .05 and r[k][:, 2].mean() > .75 * self.H][0]
        E = r[edge]
        a = np.arctan2(E[:, 0] - c[0], -(E[:, 1] - c[1])) % math.tau
        o = np.argsort(a)
        w = np.arange(n) * math.tau / n
        now = self.CV[edge][o]
        L = np.stack([np.interp(w, np.concatenate([a[o] - math.tau, a[o], a[o] + math.tau]), np.tile(now[:, k], 3)) for k in range(3)], 1)
        for _ in range(6):
            L = (np.roll(L, 1, 0) + L * 2 + np.roll(L, -1, 0)) / 4
        G = self.m.G['neck01']
        mid = L.mean(0)
        up = G @ np.array([0, .12, 1.])
        up /= np.linalg.norm(up)
        out = L - mid
        out -= np.outer(out @ up, up)
        out /= np.linalg.norm(out, axis=1)[:, None]
        return L, out, up, w

    def collar(self, profile, name, mat, gap=.0, wave=.002, front=None):
        """profile: list of (out, up) from the seam; gap: how far the front corners stand apart (radians); front(t) lowers or spreads them"""
        L, out, up, w = self.collar_loop()
        use = np.where((w >= gap) & (w <= math.tau - gap))[0]
        rows = []
        for j, (o, u) in enumerate(profile):
            t = j / (len(profile) - 1)
            f = np.exp(-(np.minimum(w, math.tau - w) / .5) ** 2)
            wob = wave * np.sin(w * 5 + 1.7) * t + wave * .6 * np.sin(w * 11) * t
            ou = o + wob + (front[0] * f * t if front else 0)
            uu = u + wob * .6 + (front[1] * f * t if front else 0)
            rows.append((L + out * ou[:, None] + np.outer(uu, up))[use])
        V, F = grid(np.array(rows), gap == 0)
        V, F = cloth.solidify(V, F, .005)
        self.put(name, V, F, mat, smooth=1)

    def hat_frame(self, tilt=-7, roll=2, lift=.0):
        c = self.mid + np.array([0, .078, .058 + lift])
        R = rot((1, 0, 0), tilt) @ rot((0, 1, 0), roll)
        return lambda P: self.Hd(c + np.asarray(P) @ R.T)

    def top_hat(self, mat='felt', h=.158, brim=.046, tilt=-6, roll=3, lift=0.):
        fr = self.hat_frame(tilt, roll, lift)
        a, b = .0835, .1035
        n = 72
        t = np.arange(n) * math.tau / n
        cx, cy = np.sin(t), -np.cos(t)
        prof = [(.93, .012), (.955, -.002), (1.0, -.0035), (1 + brim * .5 / a, -.002), (1 + brim / a, .001), (1 + (brim + .003) / a, .0035), (1 + brim / a, .0062), (1 + brim * .5 / a, .0032), (1.015, .003), (1.0, .010),
                (.985, .045), (.975, .085), (.99, .125), (1.03, h - .004), (1.025, h), (.97, h + .002), (.6, h + .001), (.01, h)]
        rows = []
        for r, z in prof:
            br = sm(1.0, 1 + brim / a, r)
            zz = z + br * (.022 * np.abs(cx) ** 2.2 - .010 * np.abs(cy) ** 3) + .0012 * np.sin(t * 5 + 1) * br
            rr = r + (r > .9) * .008 * np.sin(t * 3 + z * 40)
            rows.append(np.stack([a * rr * cx * (1 if r <= 1.04 else 1 - .03), b * rr * cy, np.broadcast_to(zz, n)], 1))
        V, F = grid(np.array(rows), True)
        self.put('hat', fr(V), F, mat, smooth=2, scale=1.6)
        rows = [np.stack([a * k * cx, b * k * cy, np.full(n, z)], 1) for k, z in ((1.002, .006), (1.018, .008), (1.012, .030), (.99, .032))]
        V, F = grid(np.array(rows), True)
        self.put('ribbon', fr(V), F, 'silk', smooth=1)

    def front_edge(self, mat, x0=-.004, x1=.052, lift=.005, z1=None, buttons=0, bmat='button', bx=.024, spacing=.105, top=.0):
        z0 = self.m.head('neck01')[2] - .035 - top
        z1 = self.CR[:, 2].min() + .012 if z1 is None else z1
        zs = np.linspace(z0, z1, 90)
        xs = [x0 - .003, x0, x0 + .004, (x0 + x1) / 2, x1 - .004, x1, x1 + .003]
        os_ = [-.002, lift * .8, lift, lift, lift, lift * .8, -.002]
        P = np.array([[(x, -.5, z) for x in xs] for z in zs])
        # onto the front of the standing coat
        for i in range(len(zs)):
            for j in range(len(xs)):
                q = self.carry.tree.ray_cast(Vector(P[i, j]), Vector((0, 1, 0)))[0]
                P[i, j] = q if q is not None else (P[i - 1, j] - [0, 0, .01] if i else (xs[j], -.1, zs[i]))
        Q = self.carry.many(P, np.broadcast_to(os_, P.shape[:2]))
        for _ in range(2):
            Q[1:-1] = (Q[:-2] + 2 * Q[1:-1] + Q[2:]) / 4
        V, F = grid(Q)
        if normals(V, F)[:, 1].mean() > 0:                           # its right side is to the front
            F = [f[::-1] for f in F]
        self.put('edge', V, F, mat, smooth=1)
        for k in range(buttons):
            z = z0 - .045 - k * spacing
            q = self.carry.tree.ray_cast(Vector((bx, -.5, z)), Vector((0, 1, 0)))[0]
            p, n = self.carry(q, lift + .001)
            self.button(p, n, .0125, bmat, f'b{k}')

    def button(self, p, n, r, mat, name):
        a = np.cross(n, [.3, .2, .9])
        a /= np.linalg.norm(a)
        b = np.cross(n, a)
        t = np.arange(14) * math.tau / 14
        rows = [p + n * z + (np.cos(t)[:, None] * a + np.sin(t)[:, None] * b) * r * k for k, z in ((.7, -.002), (1., .001), (.96, .0045), (.6, .0068), (.05, .0075))]
        V, F = grid(np.array(rows), True)
        self.put(name, V, F, mat, scale=1.4)


def curls_under_hat(p, tone, warm, seed, spread=1.):
    """Wright's Pushkin: tight dark curls standing off the temples and over the ears; the hat has pressed the crown"""
    r = np.random.default_rng(seed)
    paths, col = [], []
    for s in (-1, 1):
        for k in range(104):
            az = s * (r.uniform(.74, 1.45) if k < 54 else r.uniform(1.4, 2.8))
            el = (r.uniform(.10, .46) if k < 54 else r.uniform(-.06, .42)) - .10 * max(0, abs(az) - 1.7)
            q, n = p.scalp(az, el)
            if q[2] < p.mid[2] + (.028 if abs(az) < 1.0 else -.004) and abs(az) < 1.75:
                continue
            out = n * .9 + np.array([s * .25, .10, .12])
            out /= np.linalg.norm(out)
            down = np.array([s * r.uniform(-.1, .35), r.uniform(-.15, .45), -1])
            down /= np.linalg.norm(down)
            c = hair.curl(q - n * .003, out, down, r.uniform(.028, .050) * spread, r.uniform(.0062, .0105), r.uniform(1.1, 2.1), r, n=13, strands=15, spread=.0030, lift=r.uniform(.006, .020))
            paths += c
            v = r.uniform(.65, 1.3)
            col += [tone * v * r.uniform(.7, 1.3) + warm * r.random() ** 3 for _ in c]
    # two or three that escaped over the forehead
    for az, el in ((-.62, .50), (-.80, .44), (.74, .47), (.92, .40), (-.95, .34), (1.05, .33)):
        q, n = p.scalp(az, el)
        c = hair.curl(q, n, np.array([math.copysign(.35, az), -.1, -1.]) / 1.06, r.uniform(.028, .038), .0085, 1.5, r, n=15, strands=13, spread=.0026, lift=.006)
        paths += c
        col += [tone * r.uniform(.7, 1.3) for _ in c]
    return paths, np.array(col)


def whiskers(p, seed, tone, warm, n=2300, low=-.088, width=1., length=(.010, .021)):
    """from the temple down before the ear to the jaw's corner and a little along it, thick and curling"""
    r = np.random.default_rng(seed)
    paths, col = [], []
    ear = p.mid + np.array([0, .080, 0])
    for s in (-1, 1):
        got = 0
        while got < n // 2:
            t = r.random() ** .85
            z = p.mid[2] + .022 + (low - .022) * t
            fwd = (.017 + .047 * sm(.30, 1., t) ** .9) * width
            y = ear[1] - .012 - r.random() ** .8 * fwd - .022 * sm(.45, 1, t) - .006
            q = p.skull.ray_cast(Vector((s * .4, y, z)), Vector((-s, 0, 0)))
            if q[0] is None:
                got += 1
                continue
            q, nn = np.array(q[0]), np.array(q[1])
            L = r.uniform(*length) * (.75 + .5 * t)
            d = np.array([s * .35, -.35 + r.normal() * .5, -1 + r.normal() * .35])
            d /= np.linalg.norm(d)
            curl_ = r.normal(size=3) * .55
            u = np.linspace(0, 1, 6)
            a = u * r.uniform(2.2, 4.6)
            pth = q - nn * .001 + np.outer(np.sin(u * 1.4) * L * .42, nn) + np.outer(u * L, d) + np.outer(np.sin(a), np.cross(nn, curl_)) * L * .22
            paths.append(p.Hd(pth))
            col.append(tone * r.uniform(.6, 1.35) + warm * r.random() ** 3)
            got += 1
    return paths, np.array(col)


def fur_on(P, N, D, rng, n, L, w, tones, wild=.35):
    """bear: hairs from points P (normals N) lying along D; long guard hairs over a dull undercoat"""
    i = rng.integers(0, len(P), n)
    q, nn, d = P[i], N[i], D[i]
    paths, col = [], []
    for k in range(n):
        l = L * rng.uniform(.55, 1.25)
        dd = d[k] + rng.normal(size=3) * wild
        dd /= np.linalg.norm(dd)
        u = np.linspace(0, 1, 4)[:, None]
        paths.append(q[k] - nn[k] * .004 + nn[k] * l * .62 * np.sin(u * 1.35) + dd * l * u ** 1.25 * .8 + np.array([0, 0, -.18 * l]) * u ** 2)
        col.append(tones[rng.integers(0, len(tones))] * rng.uniform(.6, 1.3))
    return paths, np.full(n, w) * rng.uniform(.6, 1.3, n), np.array(col)


def tube_round(C, R, n=20, flat=.7, up=None):
    """a roll along the curve C: radius R (per point), flattened towards `up`"""
    d = np.gradient(C, axis=0)
    d /= np.linalg.norm(d, axis=1)[:, None]
    a = up - (up * d).sum(1)[:, None] * d
    a /= np.linalg.norm(a, axis=1)[:, None]
    b = np.cross(d, a)
    t = np.arange(n) * math.tau / n
    P = C[:, None] + (a[:, None] * np.cos(t)[None, :, None] * flat + b[:, None] * np.sin(t)[None, :, None]) * R[:, None, None]
    V, F = grid(P, True)
    N = (a[:, None] * np.cos(t)[None, :, None] / flat + b[:, None] * np.sin(t)[None, :, None]).reshape(-1, 3)
    return V, F, N / np.linalg.norm(N, axis=1)[:, None], np.repeat(d, n, 0)


def pushkin(W):
    p = Person('pushkin', W)
    r = p.rng
    p.flesh()
    V, F = p.CV, p.CF                                            # one skin: nobody sees the inside of a coat that is worn
    p.put('coat', V, F, 'shuba', smooth=1)
    dark, warm = lin(0x2a1d16), lin(0x5b3c27)
    p.brows(lin(0x4b3726), .0015, 1.05, 270)
    c, col = curls_under_hat(p, dark, warm, 37, 1.22)
    p.strands('curls', [p.Hd(q) for q in c], .00075, lambda t, k: col[k] * (.45 + .75 * t)[:, None])
    c2, col2 = whiskers(p, 12, lin(0x34211a), lin(0x8a5230), n=2700, low=-.096, width=1.08, length=(.011, .023))      # «рыжеватые» beside the dark hair
    p.strands('whiskers', c2, .00055, lambda t, k: col2[k] * (.5 + .7 * t)[:, None])
    p.top_hat(h=.150, tilt=-5, roll=4, lift=-.009)
    # cravat and shirt points under the chin
    p.collar([(-.030, .0), (-.036, .02), (-.040, .045), (-.043, .062)], 'cravat', 'silk', 0)
    # the bearskin: a shawl collar round the neck and down both fronts, cuffs, and the edge of the skirts
    L, out, up, w = p.collar_loop()
    z0 = p.m.head('neck01')[2]
    bear = [lin(0x4a3425), lin(0x5b4130), lin(0x33241a), lin(0x77573f)]
    pts, rad, ups = [], [], []
    for x in np.linspace(0, 1, 22):                                      # his right front, from the lap up
        q = p.carry.tree.ray_cast(Vector((-.055 - .02 * (1 - x), -.6, z0 - .52 + .44 * x)), Vector((0, 1, 0)))[0]
        a, n = p.carry(q, .018)
        pts.append(a), rad.append(.030 + .030 * x), ups.append(n)
    for k in range(10, 87, 3):
        a = L[-k] + out[-k] * .036 + up * (-.006 + .026 * math.sin(w[-k] / 2))                 # turned down off the jaw, higher at the nape
        pts.append(a), rad.append(.050), ups.append(out[-k] * .5 + up)
    for x in np.linspace(1, 0, 22):
        q = p.carry.tree.ray_cast(Vector((.045 + .02 * (1 - x), -.6, z0 - .52 + .44 * x)), Vector((0, 1, 0)))[0]
        a, n = p.carry(q, .024)
        pts.append(a), rad.append(.030 + .030 * x), ups.append(n)
    C = np.array(pts)
    U = np.array(ups)
    R = np.array(rad)
    for _ in range(5):
        C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
        U[1:-1] = (U[:-2] + 2 * U[1:-1] + U[2:]) / 4
    s = np.linspace(0, 1, 150)
    k = np.linspace(0, 1, len(C))
    C, U, R = (np.stack([np.interp(s, k, a[:, j]) for j in range(3)], 1) for a in (C, U, np.stack([R] * 3, 1)))
    R = R[:, 0] * (1 + .07 * np.sin(s * 47) + .05 * np.sin(s * 113))
    V, F, N, D = tube_round(C, R * .80, 20, .62, U)
    p.put('fur', V, F, 'undercoat', smooth=0, scale=.6)
    outer = (N * np.repeat(U / np.linalg.norm(U, axis=1)[:, None], 20, 0)).sum(1) > -.35
    fall = N * .3 + np.array([0, 0, -.8]) + D * .25
    P1, W1, C1 = fur_on(V[outer], N[outer], fall[outer], r, 17000, .046, .0010, bear, .24)
    # cuffs: the ends of the sleeves
    for side in (-1, 1):
        ring = [e for e in cloth.loops_of(p.CF) if side * p.CR[e][:, 0].mean() > .3]
        E = p.CV[ring[0]]
        g = p.m.G['lowerarm02.' + ('L' if side > 0 else 'R')] @ (p.m.tail('lowerarm02.' + ('L' if side > 0 else 'R')) - p.m.head('lowerarm02.' + ('L' if side > 0 else 'R')))
        g /= np.linalg.norm(g)
        c0 = E.mean(0)
        E = np.concatenate([E, E[:1]])
        o = E - c0
        o -= np.outer(o @ g, g)
        o /= np.linalg.norm(o, axis=1)[:, None]
        V2, F2, N2, D2 = tube_round(E - g * .030 + o * .006, np.full(len(E), .036), 14, .55, o)
        p.put(f'cuff{side}', V2, F2, 'undercoat', smooth=0, scale=.6)
        a, b, c_ = fur_on(V2, N2, N2 * .4 + g * .8, r, 3400, .034, .0010, bear, .24)
        P1 += a
        W1, C1 = np.concatenate([W1, b]), np.concatenate([C1, c_])
    hem = max(cloth.loops_of(p.CF), key=len)
    E = p.CV[hem + hem[:1]]
    V2, F2, N2, D2 = tube_round(E, np.full(len(E), .020), 8, .8, np.broadcast_to([0, 0, 1.], E.shape) + (E - E.mean(0)))
    p.put('hem', V2, F2, 'undercoat', smooth=0, scale=.5)
    a, b, c_ = fur_on(V2, N2, N2 * .4 + [0, 0, -.7], r, 3400, .030, .0012, bear, .3)
    P1 += a
    W1, C1 = np.concatenate([W1, b]), np.concatenate([C1, c_])
    p.strands('bear', P1, W1, lambda t, k: C1[k] * (.25 + .95 * t ** .8)[:, None] + lin(0x6b5140) * (.5 * np.maximum(0, t - .72))[:, None], kind='fur')
    return p


def cape(p):
    """to the elbow, open in front, over whatever the coat does under it"""
    cape_rows = []
    zt = p.CR[(np.abs(p.CR[:, 0]) < .13)][:, 2].max()
    c = p.CR[(np.abs(p.CR[:, 0]) < .13) & (p.CR[:, 2] > zt - .05)].mean(0)
    w = np.linspace(.10, math.tau - .10, 84)
    for j in range(18):
        u = j / 17
        R_ = .07 + .235 * u
        g = np.stack([c[0] + np.sin(w) * R_ * 1.12, c[1] - np.cos(w) * R_ * (.72 + .1 * np.cos(w)), np.full(len(w), zt + .02 - .40 * u ** 1.55)], 1)
        cape_rows.append(p.carry.many(g, .009 + .012 * u + .007 * u * np.sin(w * 6 + 1) + .004 * u * np.sin(w * 13)))
    Q = np.array(cape_rows)
    for _ in range(5):
        Q[1:-1] = (Q[:-2] + 2 * Q[1:-1] + Q[2:]) / 4
        Q[:, 1:-1] = (Q[:, :-2] + 2 * Q[:, 1:-1] + Q[:, 2:]) / 4
    V, F = grid(Q)
    V, F = cloth.solidify(V, F, .004)
    return V, F


def dantes(W):
    p = Person('dantes', W)
    r = p.rng
    p.flesh()
    V, F = p.CV, p.CF
    p.put('coat', V, F, 'greycoat', smooth=1)
    p.front_edge('greycoat', x0=-.006, x1=.050, buttons=6, bmat='silver')
    fair, warm = lin(0x4b3826), lin(0x7d5c3a)
    p.brows(lin(0x4b3726), .0014, 1.1, 300)
    paths, col = [], []
    for _ in range(3000):                                                # wavy, longer over the ears
        s = r.choice([-1, 1])
        az, el = s * r.uniform(1.15, 3.14), r.uniform(-.30, .40)
        q, n = p.scalp(az, el)
        if abs(az) < 1.9 and q[2] < p.mid[2] - .02:
            continue
        u = np.linspace(0, 1, 7)[:, None]
        L = r.uniform(.03, .055)
        d = np.array([s * .1, .55, -.85])
        paths.append(p.Hd(q + n * (.003 + .009 * np.sin(u * 2.4)) + d * L * u + n * np.sin(u * 7 + r.uniform(0, 2)) * .002))
        col.append(fair * r.uniform(.6, 1.3) + warm * r.random() ** 3 * .8)
    for s in (-1, 1):                                                    # the moustache, waxed a little up at the ends
        for _ in range(260):
            t = r.random()
            x = s * (.0015 + .024 * t)
            lip = p.mid[2] - .0665 * p.m.k ** 0
            q, n = p.on_skin(x, lip + .004 - .004 * t + r.normal() * .0022)
            u = np.linspace(0, 1, 6)[:, None]
            L = r.uniform(.011, .019)
            paths.append(p.Hd(q + n * (.0004 + .0035 * np.sin(u * 2)) + np.array([s * 1., .25, -.42]) * L * u + np.array([0, 0, .55]) * L * u ** 2.6 * (.4 + t)))
            col.append(fair * 1.1 * r.uniform(.7, 1.3) + warm * r.random() ** 2 * .6)
    col = np.array(col)
    p.strands('hair', paths, .00055, lambda t, k: col[k] * (.55 + .6 * t)[:, None])
    # the forage cap of his regiment: white, a red band, a small black peak
    fr = p.hat_frame(-4, -5, .004)
    n = 72
    t = np.arange(n) * math.tau / n
    cx, cy = np.sin(t), -np.cos(t)
    a, b = .0835, .1035
    ring = lambda k, z, dx=0, w=0: np.stack([a * k * cx + dx, b * k * cy, np.full(n, z) + w * np.sin(t * 3 + 1) + w * .7 * np.sin(t * 7)], 1)
    V, F = grid(np.array([ring(.97, -.004), ring(1.02, -.004), ring(1.03, .0), ring(1.035, .020), ring(1.03, .042), ring(1.0, .044)]), True)
    p.put('band', fr(V), F, 'redcloth', smooth=1)
    V, F = grid(np.array([ring(1.0, .042), ring(1.05, .046, .002), ring(1.22, .062, .004, .003), ring(1.30, .073, .006, .004), ring(1.27, .081, .006, .003), ring(1.0, .084, .004, .002), ring(.5, .083), ring(.01, .083)]), True)
    p.put('cap', fr(V), F, 'whitecloth', smooth=2)
    q = np.linspace(-1.05, 1.05, 30)
    rows = []
    for k, z in ((1.0, .004), (1.03, .001), (1.18, -.008), (1.36, -.020), (1.40, -.023), (1.36, -.024), (1.0, -.002)):
        e = np.sqrt(np.clip(1 - (q / 1.1) ** 2, 0, 1)) ** .8
        kk = 1.02 + (k - 1) * e
        rows.append(np.stack([a * kk * np.sin(q), -b * kk * np.cos(q), z - .010 * np.abs(np.sin(q)) ** 2 * 1.], 1))
    V, F = grid(np.array(rows))
    p.put('peak', fr(V), F, 'patent', smooth=1)
    # collar and cape
    p.collar([(.0, .0), (.002, .03), (.006, .062), (.012, .070), (.022, .064), (.030, .034), (.034, .006)], 'collar', 'greycoat', .18, .002)
    p.put('cape', *cape(p), 'greycoat', smooth=1)
    return p


def darchiac(W):
    p = Person('darchiac', W)
    r = p.rng
    p.flesh()
    V, F = p.CV, p.CF
    p.put('coat', V, F, 'blackcloth', smooth=1)
    p.front_edge('blackcloth', x0=-.004, x1=.042, lift=.004, z1=.60 * p.H, buttons=4, bmat='silkbutton', spacing=.082, top=.085)
    dark, warm = lin(0x2a1d14), lin(0x5b3d26)
    p.brows(lin(0x33241a), .0013, .7, 280)
    paths, col = [], []
    for _ in range(3000):
        s = r.choice([-1, 1])
        az, el = s * r.uniform(1.1, 3.14), r.uniform(-.34, .42)
        q, n = p.scalp(az, el)
        if abs(az) < 1.9 and q[2] < p.mid[2] - .02:
            continue
        u = np.linspace(0, 1, 6)[:, None]
        L = r.uniform(.028, .045)
        paths.append(p.Hd(q + n * (.003 + .007 * np.sin(u * 2.4)) + np.array([s * .05, .7, -.7]) * L * u))
        col.append(dark * r.uniform(.6, 1.3) + warm * r.random() ** 3)
    c2, col2 = whiskers(p, 5, dark, warm, 900, -.050, .7, (.006, .012))
    paths += c2
    col = np.concatenate([np.array(col), col2])
    p.strands('hair', paths, .00055, lambda t, k: col[k] * (.55 + .6 * t)[:, None])
    p.top_hat(h=.165, tilt=-1, roll=-4, lift=-.010)
    p.collar([(-.012, -.004), (-.018, .02), (-.022, .046), (-.026, .060)], 'cravat', 'whitesilk', 0, .003)
    p.collar([(.0, -.004), (.002, .018), (.006, .034), (.012, .038), (.022, .030), (.034, -.002), (.042, -.040)], 'collar', 'velvet', .30, .001, front=(.004, -.03))
    return p


ALL = dict(pushkin=pushkin, dantes=dantes, darchiac=darchiac)

"""Danzas's head, by the pencil portrait of 1836 (an unknown artist; the All-Russian Pushkin Museum): a man of about 35, a high broad brow, a
long straight nose, deep narrow eyes under straight brows, full cheeks, a round firm chin, a clipped moustache over the whole upper lip, light
brown hair brushed back from the temples. The net: MakeHuman (CC0) with its own targets; the skin: MakeHuman Skins 02, «Light Skin Male Freckles»
by MargaretToigo (CC0), out of the courier's model; the frost on the nose, the ears and the cheeks, the shaven shadow and the brows are laid on here.
    python3 head.py <work>      → <work>/head.npz (at rest), <work>/skin.png"""
import json
import os
import sys
import numpy as np
from PIL import Image, ImageFilter

work = sys.argv[1]
MH = os.environ.get('MH', '/tmp/mh/repo/makehuman/data')
G = json.load(open(f'{work}/groups.json'))
z = np.load(f'{work}/pose.npz')
P, W, names = z['P'].copy(), z['W'], [str(n) for n in z['names']]
vt = np.array(G['vt']).reshape(-1, 2)
ix = names.index
part = lambda *n: W[:, [ix(b) for b in n]].sum(1)
hd = part('nk1', 'nk2', 'head', 'jaw', 'eyeL', 'eyeR', 'lidL', 'lidR', 'bagL', 'bagR')
sm = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))


def T(name):
    d = np.zeros_like(P)
    for l in open(f'{MH}/targets/{name}.target'):
        if l[0] != '#' and l.strip():
            a = l.split()
            d[int(a[0])] = [float(x) * .1 for x in a[1:4]]
    return d


TWO = lambda n, k: {n.replace('/', '/l-'): k, n.replace('/', '/r-'): k}
LOOKS = {
    'forehead/forehead-scale-vert-incr': .30, 'forehead/forehead-temple-incr': .45, 'head/head-square': .22, 'head/head-fat-incr': .16, 'head/head-age-incr': .22,
    'nose/nose-scale-vert-incr': .38, 'nose/nose-hump-incr': .14, 'nose/nose-scale-depth-incr': .22, 'nose/nose-width1-incr': .2, 'nose/nose-point-down': .12,
    'chin/chin-width-incr': .42, 'chin/chin-prominent-incr': .32, 'chin/chin-height-incr': .12, 'chin/chin-cleft-incr': .12, 'mouth/mouth-scale-horiz-incr': .15, 'mouth/mouth-laugh-lines-in': .35, 'mouth/mouth-angles-down': .10,
    'eyebrows/eyebrows-trans-down': .42, 'eyebrows/eyebrows-trans-forward': .45, 'eyebrows/eyebrows-angle-down': .1,
    **TWO('cheek/cheek-volume-incr', .34), **TWO('cheek/cheek-bones-incr', .42), **TWO('eyes/eye-height2-decr', .42), **TWO('eyes/eye-eyefold-down', .35), **TWO('eyes/eye-bag-incr', .30),
    'asym/asym-brown-1-l': .30, 'asym/asym-eye-2-r': .22, 'asym/asym-cheek-1-l': .25, 'asym/asym-jaw-1-r': .25, 'asym/asym-mouth-1-l': .22,
}
Q = P.copy()
for n, k in LOOKS.items():
    Q += k * T(n)
old = T('macrodetails/caucasian-male-old') + T('macrodetails/universal-male-old-averagemuscle-averageweight') - T('macrodetails/caucasian-male-young') - T('macrodetails/universal-male-young-averagemuscle-averageweight')
eyeP = {s: P[np.unique([c[0] for f in G['faces'][f'helper-{s}-eye'] for c in f])].mean(0) for s in 'lr'}
Q += .30 * (old - old[np.unique([c[0] for s in 'lr' for f in G['faces'][f'helper-{s}-eye'] for c in f])].mean(0))
up = sm(1.50, 1.60, P[:, 1])[:, None]                                                  # the neck goes over into his own
V = P + (Q - P) * up
# the eyes stay where their bones are
for s in 'lr':
    e = np.unique([c[0] for f in G['faces'][f'helper-{s}-eye'] for c in f])
    d = V[e].mean(0) - eyeP[s]
    near = np.exp(-(np.linalg.norm(V - V[e].mean(0), axis=1) / .034) ** 2)[:, None]
    V = V - d * near
    V[e] = P[e]
F = [f for f in G['faces']['body'] if all(hd[c[0]] > .35 for c in f)]
used = np.unique([c[0] for f in F for c in f])
# ---- the skin's sheet: where on the head each of its points is
S = 1024
U0, U1, V0, V1 = .632, 1., .14, .825                                                     # the head's own island
sheet = lambda uv: np.stack([(uv[:, 0] - U0) / (U1 - U0), (uv[:, 1] - V0) / (V1 - V0)], 1)
island = [f for f in F if all(U0 <= vt[c[1]][0] <= U1 and V0 <= vt[c[1]][1] <= V1 for c in f)]
print('faces', len(F), 'on the island', len(island))
im = Image.open(f'{work}/light.png')
w, h = im.size
col = np.asarray(im.crop((int(U0 * w), int((1 - V1) * h), int(U1 * w), int((1 - V0) * h))).resize((S, S), Image.LANCZOS), 'f4') / 255
pos = np.full((S, S, 3), np.nan, 'f4')
for f in island:
    for tri in ((0, 1, 2), (0, 2, 3)) if len(f) == 4 else ((0, 1, 2),):
        c = [f[i] for i in tri]
        uv = sheet(np.array([vt[a[1]] for a in c])) * [S, -S] + [0, S]
        q = np.array([V[a[0]] for a in c])
        x0, y0 = np.floor(uv.min(0)).astype(int).clip(0, S - 1)
        x1, y1 = np.ceil(uv.max(0)).astype(int).clip(0, S - 1)
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
        (ax, ay), (bx, by), (cx, cy) = uv
        D = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(D) < 1e-9:
            continue
        a = ((by - cy) * (gx - cx) + (cx - bx) * (gy - cy)) / D
        b = ((cy - ay) * (gx - cx) + (ax - cx) * (gy - cy)) / D
        g = 1 - a - b
        k = (a > -.03) & (b > -.03) & (g > -.03)
        pos[y0:y1 + 1, x0:x1 + 1][k] = (a[..., None] * q[0] + b[..., None] * q[1] + g[..., None] * q[2])[k]
ok = ~np.isnan(pos[..., 0])
p = np.nan_to_num(pos)
x, y, zz = p[..., 0], p[..., 1], p[..., 2]
E = {s: eyeP[s] for s in 'lr'}
ey, ex = (E['l'][1] + E['r'][1]) / 2, abs(E['l'][0] - E['r'][0]) / 2
cx = (E['l'][0] + E['r'][0]) / 2
X, Y = x - cx, y - ey
head = V[used]
face = head[(np.abs(head[:, 0] - cx) < .012)]
tip = face[np.argmax(face[:, 2] + 0 * face[:, 1])]                                         # the tip of the nose
ear = {s: V[[v for v in used if (V[v, 0] - cx) * s > .068 and abs(V[v, 1] - ey + .015) < .045]].mean(0) for s in (1, -1)}
print('eyes', E, 'tip', tip - [cx, ey, 0], 'ears', ear)
bump = lambda d, r: np.exp(-(d / r) ** 2)
rng = np.random.default_rng(7)
noise = np.asarray(Image.fromarray((rng.random((S // 6, S // 6)) * 255).astype('u1')).resize((S, S), Image.BICUBIC), 'f4') / 255
fine = np.asarray(Image.fromarray((rng.random((S, S)) * 255).astype('u1')).filter(ImageFilter.GaussianBlur(.6)), 'f4') / 255
lin = col ** 2.2
strokes = np.asarray(Image.fromarray((rng.random((S, S // 9)) * 255).astype('u1')).resize((S, S), Image.BICUBIC).rotate(25), 'f4') / 255
# he is paler than that man and less yellow; the frost comes after
grey = lin.mean(-1, keepdims=True)
lin = lin * np.array([.90, .86, .92])
red = np.zeros((S, S), 'f4')
red += 1.00 * bump(np.linalg.norm(p - tip - [0, .004, -.012], axis=-1), .020)
red += .45 * bump(np.hypot(X, Y + .030), .016)
for s in (1, -1):
    red += .85 * bump(np.linalg.norm(p - ear[s], axis=-1), .030)
    red += (.62 if s > 0 else .74) * bump(np.hypot((X - s * .043), (Y + .034) * 1.15), .024) * (.75 + .5 * noise)
    red += .28 * bump(np.hypot(X - s * ex, (Y + .016) * 1.8), .018)
red += .25 * bump(np.hypot(X * .8, Y + .125), .02)
red = np.clip(red, 0, 1.1)[..., None]
lin = lin * (1 - red * np.array([.10, .46, .40]))
# shaven this morning, and it is light brown
jaw = sm(-.050, -.085, Y) * sm(-.02, .03, zz - (E['l'][2] - .075)) * (1 - sm(-.16, -.19, Y))
jaw = np.maximum(jaw, sm(.050, .060, np.abs(X)) * sm(-.012, -.05, Y) * sm(-.075, -.045, zz - E['l'][2]) * .8)[..., None]
lin = lin * (1 - jaw * (np.array([.26, .22, .15]) + .22 * (fine[..., None] - .5)))
# the brows: straight, thick at the nose, hairs across
for s in (1, -1):
    u = (s * X - .012) / .046
    line = .0205 + .0035 * np.sin(np.clip(u, 0, 1) * np.pi * .8) - .003 * np.clip(u, 0, 1) ** 2 + (.0016 if s > 0 else 0)
    half = .0052 * (1 - .55 * np.clip(u, 0, 1) ** 2)
    b = (zz > .09) * (1 - sm(.55, 1.15, np.abs(Y - line) / half)) * sm(-.10, .08, u) * (1 - sm(.85, 1.05, u))
    hair = .55 + 1.1 * (strokes - .5)
    k = (b * np.clip(hair + .25, 0, 1))[..., None]
    lin = lin * (1 - k) + np.array([.072, .046, .029]) * k
    # the edge of the lids, the lashes; the hollow by the nose
    d = np.linalg.norm(p - E['l' if s > 0 else 'r'], axis=-1)
    rim = (1 - sm(.0152, .0172, d))[..., None]
    lin = lin * (1 - .62 * rim)
    hollow = (bump(np.hypot(X - s * (ex - .016), Y - .004), .011) * .30 + bump(np.hypot((X - s * ex) * .7, Y - .0125), .007) * .26)[..., None]
    lin = lin * (1 - hollow * np.array([.8, 1, .95]))
lin = lin * (.94 + .12 * noise[..., None])
# under the cap and behind: his hair
mask = np.where(ok, 255, 0).astype('u1')
out = np.clip(lin, 0, 1) ** (1 / 2.2) * 255
img = Image.fromarray(out.astype('u1'))
fill = img
for r in (2, 4, 8, 16):                                                                   # the skin runs on past the seam
    m = Image.fromarray(mask).filter(ImageFilter.GaussianBlur(r))
    b = Image.fromarray((np.asarray(img, 'f4') * (mask[..., None] / 255)).astype('u1')).filter(ImageFilter.GaussianBlur(r))
    a = np.clip(np.asarray(b, 'f4') / (np.asarray(m, 'f4')[..., None] / 255 + 1e-3), 0, 255)
    fill = Image.fromarray(np.where((mask > 0)[..., None], np.asarray(img), np.where(np.asarray(m)[..., None] > 8, a, np.asarray(fill))).astype('u1')) if r == 2 else Image.fromarray(np.where(np.asarray(Image.fromarray(mask).filter(ImageFilter.MaxFilter(3)))[..., None] > 0, np.asarray(fill), np.where(np.asarray(m)[..., None] > 2, a, np.asarray(fill))).astype('u1'))
fill.save(f'{work}/skin.png')
np.savez(f'{work}/head.npz', V=V, tip=tip, eyeL=E['l'], eyeR=E['r'], earL=ear[1], earR=ear[-1], U=[U0, U1, V0, V1])

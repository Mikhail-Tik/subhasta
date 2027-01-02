"""EXR pictures of room.py into what the page reads: webp, light under a cube root (12 is white), and plates.json.  python3 pack.py FROM TO"""
import glob
import json
import os
import sys
import numpy as np
import bpy
from PIL import Image
src, to = sys.argv[1:3]; os.makedirs(to, exist_ok=True); book = {}; total = 0; SOLID = ('hand', 'beam', 'pan', 'hook', 'twee')
def read(f):
    im = bpy.data.images.load(f); im.colorspace_settings.name = 'Linear Rec.709'; w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(h, w, 4)[::-1].copy()
none = read(src + '/dark-none.exr')[..., :3] if os.path.exists(src + '/dark-none.exr') else None
for f in sorted(glob.glob(src + '/*.exr')):
    key = os.path.basename(f)[:-4]; e = json.load(open(f[:-4] + '.json'))
    if key in ('dark-none', 'window'): continue
    a = read(f); h, w = a.shape[:2]
    if key == 'back' and os.path.exists(src + '/window.exr'):        # the pane with him in it, drawn again by itself
        p = read(src + '/window.exr'); r = json.load(open(src + '/window.json'))['rect']; y = round((1 - r[3]) * h); x = round(r[0] * w); p = p[:h - y, :w - x]; near = lambda n: np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / 24, 0, 1); k = (near(p.shape[0])[:, None] * near(p.shape[1])[None])[..., None]; q = a[y:y + p.shape[0], x:x + p.shape[1]]; q[:] = q + (p - q) * k      # no seam at its edge
    if key.startswith('dark'):                 # how much of the light is left when the arm is there
        k = np.clip((a[..., :3].mean(-1) + .004) / ((none if none is not None else a[..., :3]).mean(-1) + .004), 0, 1); Image.fromarray((k * 255 + .5).astype(np.uint8)).save(f'{to}/{key}.webp', quality=80, method=6)
    else:
        see = a[..., 3].min() < .999 and key not in ('back', 'fire', 'corner'); al = np.clip(a[..., 3:], 0, 1)
        if key[:4] in SOLID:                   # a solid thing keeps its own colour up to the edge and past it: no light rim round the sleeve
            rgb0, w0 = a[..., :3].copy(), al.copy(); col, got = rgb0 / np.maximum(w0, 1e-3), w0[..., 0] > .6; col[~got] = 0; wt = got.astype(np.float32)
            for _ in range(7):
                sc = sum(np.roll(col * wt[..., None], s_, (0, 1)) for s_ in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1))); sw = sum(np.roll(wt, s_, (0, 1)) for s_ in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1))); new = (wt == 0) & (sw > 0); col[new] = sc[new] / sw[new][:, None]; wt[new] = 1
            a[..., :3] = col
        c = np.clip(a[..., :3] / 12, 0, 1) ** (1 / 3); c += (np.random.default_rng(1).random((h, w, 1)) - .5) / 255 * ((al > 0) | (key[:4] in SOLID)); rgb = (np.clip(c, 0, 1) * 255 + .5).astype(np.uint8)
        if see: rgb = np.dstack([rgb, (al * 255 + .5).astype(np.uint8)])
        q = 90 if key[:4] in ('hand', 'seal') else 93 if key == 'back' else 88 if key == 'fire' else 92
        Image.fromarray(rgb).save(f'{to}/{key}.webp', quality=q, method=6, use_sharp_yuv=True, alpha_quality=100, exact=key[:4] in SOLID)
    n = os.path.getsize(f'{to}/{key}.webp'); total += n; print(key, w, h, n // 1024, 'KB'); book[key] = {k: ([round(x, 5) for x in v] if isinstance(v, list) else round(v, 5)) for k, v in e.items()}
W = json.load(open(src + '/_world.json')); r = lambda v: [r(x) for x in v] if isinstance(v, list) else round(v, 6)
json.dump(dict(world={k: r(v) for k, v in W.items()}, cards=book), open(to + '/plates.json', 'w'), separators=(',', ':')); print('all', total // 1024, 'KB')

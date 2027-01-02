"""EXR plates of room.py into what the page reads: webp, light under a cube root (12 is white), and plates.json.
   python3 pack.py FROM TO [quality]"""
import glob
import json
import os
import shutil
import sys
import numpy as np
import bpy
from PIL import Image

src, to = sys.argv[1:3]
q = int(sys.argv[3]) if len(sys.argv) > 3 else 88
os.makedirs(to, exist_ok=True)
book = json.load(open(src + '/plates.json'))
for f in sorted(glob.glob(src + '/*.exr')):
    key = os.path.basename(f)[:-4]
    im = bpy.data.images.load(f); im.colorspace_settings.name = 'Linear Rec.709'
    w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4)[::-1]
    c = np.clip(a[..., :3] / 12, 0, 1) ** (1 / 3)
    c = c + (np.random.default_rng(1).random(c.shape[:2] + (1,)) - .5) / 255      # against bands in the dark
    rgb = (np.clip(c, 0, 1) * 255 + .5).astype(np.uint8)
    see = a[..., 3].min() < .999 and any(k in key for k in ('lamp', 'jar', 'dish-dish', 'cut-dish'))
    if see:
        rgb = np.dstack([rgb, (np.clip(a[..., 3], 0, 1) * 255 + .5).astype(np.uint8)])
    Image.fromarray(rgb).save('%s/%s.webp' % (to, key), quality=q, method=6, use_sharp_yuv=True, alpha_quality=100)
    book[key]['size'] = [w, h]
    print(key, w, h, os.path.getsize('%s/%s.webp' % (to, key)) // 1024, 'KB')
json.dump({k: {a: ([round(x, 5) for x in b] if isinstance(b, (list, tuple)) else round(b, 6)) for a, b in v.items()} for k, v in book.items() if 'size' in v}, open(to + '/plates.json', 'w'), indent=1)

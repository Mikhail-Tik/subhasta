"""The pictures of case.py into what the page reads.  python3 pack.py FROM TO"""
import os
import sys
from PIL import Image
src, to = sys.argv[1:3]; os.makedirs(to, exist_ok=True)
for name, q in (('l-dark', 82), ('l-lit', 84), ('p-dark', 82), ('p-lit', 84), ('tile', 80), ('tray', 82)):
    f = '%s/%s.png' % (src, name)
    if not os.path.exists(f): print('no', f); continue
    im = Image.open(f).convert('RGB')
    if 'lit' in name:        # the film turns bright brass to peach: a little of the blue goes back out
        r, g, b = im.split(); im = Image.merge('RGB', (r, g.point(lambda v: min(255, round(v * 1.03))), b.point(lambda v: round(v * .84))))
    if name == 'tile': im = im.resize((360, 360), Image.LANCZOS)
    if name == 'tray': im = im.point(lambda v: round(v * .66))      # as dark as the tiles the page lays in it
    im.save('%s/%s.webp' % (to, name), quality=q, method=6, use_sharp_yuv=True); print(name, im.size, os.path.getsize('%s/%s.webp' % (to, name)) // 1024, 'KB')

"""The pictures of case.py into what the page reads.  python3 pack.py FROM TO"""
import os
import sys
from PIL import Image
src, to = sys.argv[1:3]; os.makedirs(to, exist_ok=True)
for name, q in (('l-dark', 82), ('l-lit', 84), ('p-dark', 82), ('p-lit', 84), ('tile', 80)):
    f = '%s/%s.png' % (src, name)
    if not os.path.exists(f): print('no', f); continue
    im = Image.open(f).convert('RGB')
    if name == 'tile': im = im.resize((360, 360), Image.LANCZOS)
    im.save('%s/%s.webp' % (to, name), quality=q, method=6, use_sharp_yuv=True); print(name, im.size, os.path.getsize('%s/%s.webp' % (to, name)) // 1024, 'KB')

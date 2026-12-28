"""The baked maps as WebP beside the page's code. python pack.py <work dir> <chrono/src/lomonosov>"""
import sys
import numpy as np
from PIL import Image
W, OUT = sys.argv[1:3]
RANGE = {'day': 8, 'fire': 8, 'probe': 24}


def save(a, name, q):
    Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1')).save(f'{OUT}/lab-{name}.webp', quality=q, method=6)


c = np.load(f'{W}/colour.npy').astype('f4')
save(np.clip(c, 0, 1), 'colour', 84)          # already sRGB: Blender writes a colour image so
r = np.load(f'{W}/rough.npy').astype('f4')[:, :, :1]
save(np.repeat(r, 3, 2), 'rough', 70)
for n in ('day', 'fire'):
    a = np.load(f'{W}/{n}-calm.npy').astype('f4')
    a = np.sqrt(np.clip(a / RANGE[n], 0, 1))
    save(a, n, 88)
p = np.load(f'{W}/probe.npy').astype('f4')
save(np.sqrt(np.clip(p / RANGE['probe'], 0, 1)), 'probe', 90)
Image.open(f'{W}/yard.png').convert('RGB').save(f'{OUT}/lab-yard.webp', quality=82)
for n in ('bench.bin', 'bench.json'):
    open(f'{OUT}/{n}', 'wb').write(open(f'{W}/{n}', 'rb').read())

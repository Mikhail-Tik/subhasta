"""The baked maps as WebP and the shapes beside the page's code. python pack.py <work dir> <chrono/src/lomonosov>"""
import json
import sys
import numpy as np
from PIL import Image
W, OUT = sys.argv[1:3]
RANGE = {'day': 8, 'fire': 8, 'probe': 24}
load = lambda n: np.load(f'{W}/{n}.npy').astype('f4')


def save(a, name, q):
    Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1')).save(f'{OUT}/lab-{name}.webp', quality=q, method=6)


def light(a, r):
    return np.sqrt(np.clip(a / r, 0, 1))


for s in 'ab':
    save(load(f'colour-{s}'), f'colour-{s}', 82)          # already sRGB: Blender writes a colour image so
    save(np.repeat(load(f'rough-{s}')[:, :, :1], 3, 2), f'rough-{s}', 66)
    for n in ('day', 'fire'):
        save(light(load(f'{n}-{s}-calm'), RANGE[n]), f'{n}-{s}', 88)
save(load('colour-own'), 'colour-own', 84)
r, ao = load('rough-own')[:, :, :1], load('ao-own')[:, :, :1]
save(np.concatenate([r, ao, r], 2), 'rough-own', 76)
save(load('normal-own'), 'normal-own', 90)
save(light(load('probe'), RANGE['probe']), 'probe', 90)
# lab-yard.webp is not made here: it is a picture of our own winter yard (scene lomonosov-1752) seen from this window, 1.6 m up, looking over the garden
for n in ('bench.bin', 'bench.json', 'live.bin', 'live.json'):
    open(f'{OUT}/{n}', 'wb').write(open(f'{W}/{n}', 'rb').read())
grids = json.load(open(f'{W}/air.json'))
json.dump(grids, open(f'{OUT}/air.json', 'w'))
open(f'{OUT}/air.bin', 'wb').write(b''.join(np.load(f'{W}/air{i}.npy').astype('f2').tobytes() for i in range(len(grids))))

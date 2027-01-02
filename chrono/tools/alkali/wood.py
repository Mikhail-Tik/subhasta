"""The table top: old walnut, cut along the grain, oiled by hands. 48 by 24 cm, tiles in both directions.
Colour in RGB (sRGB), height in alpha's own file. python3 wood.py OUT"""
import sys
import numpy as np
from PIL import Image

out = sys.argv[1]
W, H = 4096, 2048
rng = np.random.default_rng(1869)


def smooth(shape, seed):
    """periodic value noise by filtered white noise; shape = (cycles in y, cycles in x)"""
    r = np.random.default_rng(seed)
    fy, fx = np.fft.fftfreq(H)[:, None] * H, np.fft.rfftfreq(W)[None] * W
    n = np.fft.rfft2(r.standard_normal((H, W)))
    n *= np.exp(-.5 * ((fy / shape[0]) ** 2 + (fx / shape[1]) ** 2))
    n = np.fft.irfft2(n, (H, W))
    return (n - n.mean()) / n.std()


y, x = np.mgrid[0:H, 0:W].astype(np.float32)
u, v = x / W, y / H
# the figure: rings cut at a slant, a flat cathedral in the middle, bent by the tree's own growth
bend = .035 * np.sin(2 * np.pi * u + .6) + .016 * np.sin(4 * np.pi * u + 2.) + .012 * smooth((2.5, 1.6), 3) + .0022 * smooth((14, 5), 4)
d = np.sin(np.pi * (v + bend))
ring = 21 * np.sqrt(d * d + (.10 + .045 * np.cos(2 * np.pi * u)) ** 2) + .16 * smooth((5, 1.3), 5)
phase = ring % 1.
late = np.exp(-((1 - phase) / .13) ** 2) + .55 * np.exp(-(phase / .035) ** 2)      # the dark, narrow end of each year
broad = smooth((3, 1.2), 6)
fibre = smooth((640, 7), 7) * .6 + smooth((260, 3.5), 8) * .5 + smooth((1000, 20), 9) * .45
# pores: short dark dashes, thick in the spring wood, thin in the autumn wood
pores = np.zeros((H, W), np.float32)
n = 52000
px, py = rng.integers(0, W, n), rng.integers(0, H, n)
keep = rng.random(n) < (.28 + .72 * np.exp(-((phase[py, px] - .2) / .22) ** 2))
for a, b in zip(px[keep], py[keep]):
    L = int(18 + rng.gamma(2., 17)); w = rng.choice([1, 1, 2, 2, 3]); dark = rng.uniform(.35, 1.)
    xs = (a + np.arange(L)) % W
    t = np.linspace(-1, 1, L); body = dark * (1 - np.abs(t) ** 3)
    # the dash follows the ring
    drift = np.cumsum((bend[b, (xs + 6) % W] - bend[b, xs]) / 6 * -H)
    for k in range(w):
        ys = (b + k + np.round(drift).astype(int)) % H
        pores[ys, xs] = np.maximum(pores[ys, xs], body * (1. if 0 < k < w - 1 or w < 3 else .6))
fleck = np.clip(smooth((120, 38), 10) - 1.7, 0, 1)
light, mid, dark = (np.array(c, np.float32) / 255 for c in ((150, 92, 56), (112, 62, 37), (52, 26, 16)))
m = np.clip(.46 + .16 * broad + .10 * fibre, 0, 1)[..., None]
c = mid * (1 - m) + light * m
k = np.clip(.62 * late + .07 * fibre, 0, 1)[..., None]
c = c * (1 - k) + dark * k
c *= 1 + .05 * fleck[..., None]
c *= (1 - .66 * pores)[..., None]
c *= 1 + .022 * rng.standard_normal((H, W, 1))
Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).save(out + '/wood.png')
h = .5 + .035 * fibre - .42 * pores - .05 * late
Image.fromarray((np.clip(h, 0, 1) * 255).astype(np.uint8)).save(out + '/wood-h.png')

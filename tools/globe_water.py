#!/usr/bin/env python3
"""tools/globe_water.py — a measured water mask laid over the close tiles of the globe (levels 3 to 6, tools/globe_fine.py), where
Natural Earth and the elevations do not draw the water a close view needs: a delta of channels a few hundred metres wide, a river
through a low town, a lake cut by a tile's edge (board A-39: the descent's rung «Петербург»).

    python3 -I tools/globe_water.py --mask data/globe/water/petersburg.json --build /tmp/wc    the mask from ESA WorldCover tiles
    python3 -I tools/globe_water.py                                                           every tile under every mask

A mask is data/globe/water/<name>.png, the share of water 0..255 in a plate carrée box, with its <name>.json: the box, the source,
the licence and what was taken out of it. Within the box the mask decides, faded out over its last 10 km so no edge shows: its water
takes the colour of the sea round it in the tile, its land the colour of the land round it (a strip of sea that the tile drew where
the mask has land goes back to land). Run after globe_fine.py for the same tiles; a tile run twice comes out the same. numpy and
PIL only."""
import argparse
import json
import math
import os
import sys

import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FINE = os.path.join(ROOT, 'docs', 'img', 'relief', 'globe', 'fine')
WATER = os.path.join(ROOT, 'data', 'globe', 'water')
N, M = 512, 16
S = N + 2 * M
Q = 82


def deg(k):
    return 45.0 / 2 ** k


def grid(k, c, r):
    d = deg(k)
    step = d / N
    x = -180.0 + c * d + (np.arange(S) - M + 0.5) * step
    y = 90.0 - r * d - (np.arange(S) - M + 0.5) * step
    return np.meshgrid(x, y)


def tiles_over(k, w, s, e, n):
    d = deg(k)
    c0, c1 = int(math.floor((w + 180) / d)), int(math.ceil((e + 180) / d)) - 1
    r0, r1 = int(math.floor((90 - n) / d)), int(math.ceil((90 - s) / d)) - 1
    return [(c, r) for c in range(c0, c1 + 1) for r in range(max(0, r0), r1 + 1)]


def water_of(rgb):
    """the page's own test (globe_fine.py): blue over red and green"""
    return np.clip((rgb[..., 2] - np.maximum(rgb[..., 0], rgb[..., 1]) - 0.012) / (0.075 - 0.012), 0, 1)


def blur(a, r):
    """a box blur twice (near a gaussian) by running sums: numpy alone"""
    r = max(1, int(round(r)))
    for _ in range(2):
        for ax in (0, 1):
            p = np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in range(a.ndim)], mode='edge')
            c = np.cumsum(p, axis=ax)
            a = (np.take(c, range(2 * r + 1, c.shape[ax]), axis=ax) - np.take(c, range(0, c.shape[ax] - 2 * r - 1), axis=ax)) / (2 * r + 1)
    return a


def close(b, r):
    """a binary closing by a square of 2r + 1: what is narrower than that between two of `b` becomes `b`"""
    def grow(x, op):
        out = x.copy()
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                out = op(out, np.roll(np.roll(x, dy, 0), dx, 1))
        return out
    return grow(grow(b, np.logical_or), np.logical_and)


def load_masks():
    out = []
    for f in sorted(os.listdir(WATER)) if os.path.isdir(WATER) else []:
        if f.endswith('.json'):
            meta = json.load(open(os.path.join(WATER, f), encoding='utf-8'))
            out.append((meta, np.asarray(Image.open(os.path.join(WATER, meta['mask'])), np.float32) / 255.0))
    return out


def share_at(masks, lon, lat):
    share = np.zeros(lon.shape, np.float32)
    weight = np.zeros(lon.shape, np.float32)
    for meta, img in masks:
        w, s, e, n = meta['box']
        rows, cols = img.shape
        x = (lon - w) / (e - w) * cols - 0.5
        y = (n - lat) / (n - s) * rows - 0.5
        inside = (x >= 0) & (x <= cols - 1) & (y >= 0) & (y <= rows - 1)
        if not inside.any():
            continue
        xi, yi = np.clip(x, 0, cols - 1.001), np.clip(y, 0, rows - 1.001)
        x0, y0 = xi.astype(int), yi.astype(int)
        fx, fy = xi - x0, yi - y0
        v = img[y0, x0] * (1 - fx) * (1 - fy) + img[y0, x0 + 1] * fx * (1 - fy) + img[y0 + 1, x0] * (1 - fx) * fy + img[y0 + 1, x0 + 1] * fx * fy
        km = np.minimum(np.minimum(lon - w, e - lon) * 111.32 * np.cos(np.radians(lat)), np.minimum(lat - s, n - lat) * 111.32)
        fade = np.clip(km / 10.0, 0, 1) * inside
        fade = fade * fade * (3 - 2 * fade)
        share = np.where(fade > weight, v, share)
        weight = np.maximum(weight, fade)
    return share, weight


def lay(k, c, r, masks):
    path = os.path.join(FINE, str(k), f'{c}_{r}.jpg')
    if not os.path.exists(path):
        return False
    img = np.asarray(Image.open(path).convert('RGB'), np.float32) / 255.0
    rgb, shade = img[:S], img[S:, :, 0]
    lon, lat = grid(k, c, r)
    step = deg(k) / N
    # the share of water over each pixel's own area (4×4 looks inside it), not at its centre: a river narrower than a pixel is then
    # a pale line and not a row of dots
    share, wgt = np.zeros(lon.shape, np.float32), np.zeros(lon.shape, np.float32)
    for i in range(4):
        for j in range(4):
            s1, w1 = share_at(masks, lon + (i - 1.5) / 4 * step, lat + (j - 1.5) / 4 * step)
            share += s1 / 16
            wgt += w1 / 16
    if not (wgt > 0).any():
        return False
    # a river or a channel no wider than a pixel or two is drawn a pixel and a half wide, as a map draws it (the Neva at 70 km up);
    # a sea or a lake keeps its own shore
    near = share.copy()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            near = np.maximum(near, np.roll(np.roll(share, dy, 0), dx, 1))
    wide = blur(share, 2.5)
    # only what runs on: a pond of a pixel or four keeps its own size (seven wet pixels at least in the 7×7 about it)
    wet7 = (share > 0.3).astype(np.float32)
    for ax in (0, 1):
        p = np.pad(wet7, [(4, 3) if i == ax else (0, 0) for i in range(2)], mode='constant')
        c = np.cumsum(p, axis=ax)
        wet7 = np.take(c, range(7, c.shape[ax]), axis=ax) - np.take(c, range(0, c.shape[ax] - 7), axis=ax)
    runs = np.zeros_like(wet7)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            runs = np.maximum(runs, np.roll(np.roll(wet7, dy, 0), dx, 1))
    share = np.maximum(share, 0.75 * near * np.clip((0.55 - wide) / 0.25, 0, 1) * (near > 0.3) * (runs >= 7))
    big = max(3.0, 6.0 / (step * 111.0))
    wet = water_of(rgb) > 0.5
    kw = np.clip((share - 0.35) / 0.3, 0, 1)
    # the colours round about: the sea where the tile and the mask both have water, the land where both have land
    sw = (wet & (kw > 0.5)).astype(np.float32)
    if sw.sum() < 20:
        sw = wet.astype(np.float32)
    ssum = blur(sw, big) + 1e-4
    sea = np.stack([blur(rgb[..., i] * sw, big) for i in range(3)], -1) / ssum[..., None]
    far_sea = rgb[sw > 0].mean(axis=0) if sw.sum() >= 20 else np.array([0.30, 0.47, 0.66], np.float32)
    reach = np.clip(ssum / 0.02, 0, 1)[..., None]
    sea = sea * reach + far_sea * (1 - reach)
    lw = (~wet & (kw < 0.05)).astype(np.float32)
    lsum = blur(lw, big) + 1e-4
    land = np.stack([blur(rgb[..., i] * lw, big) for i in range(3)], -1) / lsum[..., None]
    far_land = rgb[lw > 0].mean(axis=0) if lw.sum() >= 20 else rgb.reshape(-1, 3).mean(axis=0)
    lreach = np.clip(lsum / 0.02, 0, 1)[..., None]
    land = land * lreach + far_land * (1 - lreach)
    want = rgb.copy()
    to_sea = kw > 0
    want[to_sea] = (rgb * (1 - kw[..., None]) + sea * kw[..., None])[to_sea]
    to_land = wet & (kw < 0.5)
    want[to_land] = land[to_land]
    out = rgb * (1 - wgt[..., None]) + want * wgt[..., None]
    sh = np.where(kw * wgt > 0.5, blur(shade, big), shade)
    pic = np.zeros((2 * S, S, 3), np.uint8)
    pic[:S] = (np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)
    pic[S:] = (np.repeat(np.clip(sh, 0, 1)[..., None], 3, -1) * 255 + 0.5).astype(np.uint8)
    Image.fromarray(pic).save(path, 'JPEG', quality=Q, optimize=True, progressive=True, subsampling=0)
    return True


def build(meta_path, tiles_dir):
    """the mask of a box from ESA WorldCover 2021 (class 80, permanent water), averaged to 1/2000°"""
    meta = json.load(open(meta_path, encoding='utf-8'))
    w, s, e, n = meta['box']
    K = 6
    cols, rows = int(round((e - w) * 12000 / K)), int(round((n - s) * 12000 / K))
    out = np.zeros((rows, cols), np.float32)
    for lat0 in range(int(math.floor(s / 3) * 3), int(math.ceil(n / 3) * 3), 3):
        for lon0 in range(int(math.floor(w / 3) * 3), int(math.ceil(e / 3) * 3), 3):
            name = f'N{lat0:02d}E{lon0:03d}'
            f = os.path.join(tiles_dir, f'{name}.tif')
            if not os.path.exists(f):
                sys.exit(f'missing {f}: ESA_WorldCover_10m_2021_v200_{name}_Map.tif')
            x0, x1, y0, y1 = max(w, lon0), min(e, lon0 + 3), max(s, lat0), min(n, lat0 + 3)
            if x0 >= x1 or y0 >= y1:
                continue
            im = np.asarray(Image.open(f)) == 80
            c0, c1 = int(round((x0 - lon0) * 12000)), int(round((x1 - lon0) * 12000))
            r0, r1 = int(round((lat0 + 3 - y1) * 12000)), int(round((lat0 + 3 - y0) * 12000))
            part = im[r0:r1, c0:c1].astype(np.float32)
            h, ww = part.shape[0] // K, part.shape[1] // K
            part = part[:h * K, :ww * K].reshape(h, K, ww, K).mean(axis=(1, 3))
            oc, orow = int(round((x0 - w) * 12000 / K)), int(round((n - y1) * 12000 / K))
            out[orow:orow + h, oc:oc + ww] = part[: rows - orow, : cols - oc]
    # what is taken out (the json says it in words): land narrower than the closing, in the boxes it names
    for (bw, bs, be, bn), r in meta.get('close', []):
        x0, x1 = int((bw - w) * cols / (e - w)), int((be - w) * cols / (e - w))
        y0, y1 = int((n - bn) * rows / (n - s)), int((n - bs) * rows / (n - s))
        sub = out[y0:y1, x0:x1] > 0.5
        filled = close(sub, r) & ~sub
        out[y0:y1, x0:x1][filled] = 1.0
    Image.fromarray((out * 255 + 0.5).astype(np.uint8)).save(os.path.join(WATER, meta['mask']), optimize=True)
    print(meta['mask'], cols, rows)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--mask', help='a mask\'s json, with --build: make its picture')
    ap.add_argument('--build', help='the folder of the ESA WorldCover tiles')
    ap.add_argument('--levels', default='3,4,5,6')
    a = ap.parse_args()
    if a.build:
        build(a.mask, a.build)
        return
    masks = load_masks()
    for k in [int(x) for x in a.levels.split(',')]:
        done = sum(lay(k, c, r, masks) for meta, _ in masks for c, r in tiles_over(k, *meta['box']))
        print(f'level {k}: {done} tiles', flush=True)


if __name__ == '__main__':
    main()

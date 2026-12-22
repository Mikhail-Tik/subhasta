#!/usr/bin/env python3
"""tools/globe_fine.py — the close relief of ChronoGlobe's globe: levels 2 to 6 of its pyramid, read by the page as the camera
comes down (chrono/src/globe/earth.ts).

    python3 -I tools/globe_fine.py                 every level
    python3 -I tools/globe_fine.py --levels 2,3     some
    python3 -I tools/globe_fine.py --check          only the manifest against the files
    python3 -I tools/globe_fine.py --levels 5,6 --missing   a new place: only its tiles, the others untouched

A tile of level k covers 45° / 2^k of longitude and of latitude (columns from 180° W, rows from the north pole) in 512 × 512 px,
with a margin of 16 px taken from its neighbours (so the page bakes each tile alone and gets the pixels a bake of the whole would):

    level 2   11.25°   ≈ 2.4 km a pixel   the whole earth's land: Natural Earth's relief (docs/img/relief/hd, 16384 px the earth)
                                         and its hillshade (ink-8k.jpg), as the atlas has them
    level 3    5.6°    ≈ 1.2 km           Europe and the Mediterranean, where the epoch 1789–1815 happens
    level 4    2.8°    ≈ 610 m            the same
    level 5    1.4°    ≈ 305 m            round every place of the epoch's film (5 × 5 tiles)
    level 6    0.7°    ≈ 150 m            round every place (3 × 3 tiles)

From level 3 down the hillshade is computed from elevations (AWS Terrain Tiles, «Terrarium» encoding: SRTM, GMTED2010, ETOPO1,
EU-DEM and others; see chrono/LICENSES.md), scaled to the atlas's hillshade by a fit over each tile, so a close tile is as light
or as dark as the level above it and only sharper; the relief's colour is Natural Earth's, its light and shade carried down from
the elevations (detail transfer), and the coast is drawn where the elevations put it. The elevations are kept in a cache outside
the repository (data/raw_dem/, ignored by git); the tiles are written to docs/img/relief/globe/fine/<k>/<c>_<r>.jpg with
docs/img/relief/globe/fine.json, the list of tiles the page may ask for.

Each picture is the relief's 544 × 544 on top and the hillshade's 544 × 544 under it (as level 1's tiles). PIL, numpy, scipy;
the same elevations give the same files.
"""
import argparse
import io
import json
import math
import os
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image
from scipy import ndimage

Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REL = os.path.join(ROOT, 'docs', 'img', 'relief')
OUT = os.path.join(REL, 'globe', 'fine')
CACHE = os.path.join(ROOT, 'data', 'raw_dem')
PLACES = os.path.join(ROOT, 'data', 'globe', 'places-epoch.json')
N, M = 512, 16
S = N + 2 * M
Q = 82
DEM_URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
DEM_ZOOM = {3: 7, 4: 8, 5: 8, 6: 9}
EUROPE = (-11.25, 33.75, 45.0, 64.6875)   # west, south, east, north (whole tiles of level 3)


def deg(k):
    return 45.0 / 2 ** k


def tile_box(k, c, r):
    d = deg(k)
    return -180 + c * d, 90 - (r + 1) * d, -180 + (c + 1) * d, 90 - r * d   # west, south, east, north


def grid(k, c, r):
    """the longitudes and latitudes of the tile's pixel centres, margins included"""
    w, s, e, n = tile_box(k, c, r)
    step = deg(k) / N
    lon = w + (np.arange(S) - M + 0.5) * step
    lat = n - (np.arange(S) - M + 0.5) * step
    return np.meshgrid(lon, lat)


# ───── Natural Earth: the relief at 16384 px the earth (128 pictures of 1024) and the hillshade at 8192 ─────
_hd = {}


def hd_tile(col, row):
    col %= 16
    row = min(7, max(0, row))
    key = (col, row)
    if key not in _hd:
        _hd[key] = np.asarray(Image.open(os.path.join(REL, 'hd', f'{col}_{row}.jpg')).convert('RGB')).astype(np.float32) / 255
    return _hd[key]


def sample_hd(lon, lat):
    """bilinear: the relief's colour at each point"""
    x = (lon + 180) / 360 * 16384 - 0.5
    y = (90 - lat) / 180 * 8192 - 0.5
    x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = (x - x0)[..., None], (y - y0)[..., None]
    cols = sorted(set((np.concatenate([x0.ravel(), x0.ravel() + 1]) % 16384 // 1024).tolist()))
    rows = sorted(set((np.clip(np.concatenate([y0.ravel(), y0.ravel() + 1]), 0, 8191) // 1024).tolist()))
    out = np.zeros(lon.shape + (3,), np.float32)

    def px(xx, yy):
        xx = xx % 16384
        yy = np.clip(yy, 0, 8191)
        res = np.zeros(xx.shape + (3,), np.float32)
        for cc in cols:
            for rr in rows:
                m = (xx // 1024 == cc) & (yy // 1024 == rr)
                if m.any():
                    t = hd_tile(cc, rr)
                    res[m] = t[yy[m] - rr * 1024, xx[m] - cc * 1024]
        return res
    out = (px(x0, y0) * (1 - fx) * (1 - fy) + px(x0 + 1, y0) * fx * (1 - fy) + px(x0, y0 + 1) * (1 - fx) * fy + px(x0 + 1, y0 + 1) * fx * fy)
    return out


_ink = None


def sample_ink(lon, lat):
    global _ink
    if _ink is None:
        _ink = np.asarray(Image.open(os.path.join(REL, 'ink-8k.jpg')).convert('L')).astype(np.float32) / 255
    H, W = _ink.shape
    x = (lon + 180) / 360 * W - 0.5
    y = np.clip((90 - lat) / 180 * H - 0.5, 0, H - 1.001)
    return ndimage.map_coordinates(_ink, [y, x % W], order=1, mode='wrap')


# ───── elevations: AWS Terrain Tiles, web Mercator, «Terrarium» (R·256 + G + B/256 − 32768 metres) ─────
def dem_tile(z, x, y):
    path = os.path.join(CACHE, str(z), str(x), f'{y}.png')
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        for attempt in range(4):
            try:
                with urllib.request.urlopen(urllib.request.Request(DEM_URL.format(z=z, x=x, y=y), headers={'User-Agent': 'chronoglobe-relief'}), timeout=60) as r:
                    data = r.read()
                with open(path + '.part', 'wb') as f:
                    f.write(data)
                os.replace(path + '.part', path)
                break
            except Exception as e:   # a dropped connection: wait and ask again
                if attempt == 3:
                    raise RuntimeError(f'elevations {z}/{x}/{y}: {e}')
                time.sleep(2 * (attempt + 1))
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768


def merc(lon, lat, z):
    n = 2 ** z * 256
    lat = np.clip(lat, -85.05, 85.05)
    x = (lon + 180) / 360 * n
    y = (1 - np.log(np.tan(np.radians(lat)) + 1 / np.cos(np.radians(lat))) / math.pi) / 2 * n
    return x, y


def fetch_dem(boxes, z, workers=6):
    """the elevation tiles that cover the boxes, read into the cache"""
    need = set()
    for w, s, e, n in boxes:
        x0, y0 = merc(np.array(w), np.array(n), z)
        x1, y1 = merc(np.array(e), np.array(s), z)
        for x in range(int(x0 // 256) - 1, int(x1 // 256) + 2):
            for y in range(max(0, int(y0 // 256) - 1), min(2 ** z, int(y1 // 256) + 2)):
                need.add((z, x % 2 ** z, y))
    todo = [t for t in sorted(need) if not os.path.exists(os.path.join(CACHE, str(t[0]), str(t[1]), f'{t[2]}.png'))]
    print(f'  elevations at zoom {z}: {len(need)} tiles, {len(todo)} to read', flush=True)
    with ThreadPoolExecutor(workers) as ex:
        for i, _ in enumerate(ex.map(lambda t: dem_tile(*t), todo)):
            if i % 200 == 199:
                print(f'    {i + 1} of {len(todo)}', flush=True)


def sample_dem(lon, lat, z):
    x, y = merc(lon, lat, z)
    x, y = x - 0.5, y - 0.5
    tx0, tx1 = int(np.floor(x.min() / 256)), int(np.floor(x.max() / 256)) + 1
    ty0, ty1 = int(np.floor(y.min() / 256)), int(np.floor(y.max() / 256)) + 1
    mosaic = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), np.float32)
    for tx in range(tx0, tx1 + 1):
        for ty in range(ty0, ty1 + 1):
            if 0 <= ty < 2 ** z:
                mosaic[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = dem_tile(z, tx % 2 ** z, ty)
    return ndimage.map_coordinates(mosaic, [y - ty0 * 256, x - tx0 * 256], order=1, mode='nearest')


def hillshade(elev, lat, step_deg, az=315.0, alt=45.0):
    dx = step_deg * 111320.0 * np.cos(np.radians(lat))
    dy = step_deg * 110574.0
    gy, gx = np.gradient(elev)
    sx, sy = gx / dx, -gy / dy          # east and north slopes
    slope = np.arctan(np.hypot(sx, sy))
    aspect = np.arctan2(-sx, -sy)       # the direction the slope faces, from the north
    a, z = np.radians(az), np.radians(90 - alt)
    return np.clip(np.cos(z) * np.cos(slope) + np.sin(z) * np.sin(slope) * np.cos(a - aspect), 0, 1)


def water_of(rgb):
    return np.clip((rgb[..., 2] - np.maximum(rgb[..., 0], rgb[..., 1]) - 0.012) / (0.075 - 0.012), 0, 1)


def unpaint_rivers(rgb, scale):
    """the rivers painted into Natural Earth's relief, a thread a few of its pixels wide, darker and bluer than the land round it, take
    that land's colour: the globe draws its rivers as lines (globe/linework.ts), and a close tile would show the painted copy as a
    broad blurred valley beside them (the bake does the same at the atlas's own scale). `scale`: this tile's pixels to one of the
    atlas's."""
    sig = max(1.0, 2.2 * scale)
    avg = np.stack([ndimage.gaussian_filter(rgb[..., i], sig) for i in range(3)], -1)
    dark = np.clip((avg[..., 0] - rgb[..., 0] - 0.012) / 0.045, 0, 1)
    blue = np.clip(((rgb[..., 2] - rgb[..., 0]) - (avg[..., 2] - avg[..., 0])) / 0.025, 0, 1)
    thread = dark * blue * (water_of(avg) < 0.3)
    thread = np.clip(ndimage.gaussian_filter(ndimage.maximum_filter(thread, size=max(3, int(1.5 * scale))), 0.5 * scale) * 1.6, 0, 1)
    keep = (1 - thread)
    ksum = ndimage.gaussian_filter(keep, 2 * sig) + 1e-4
    land = np.stack([ndimage.gaussian_filter(rgb[..., i] * keep, 2 * sig) for i in range(3)], -1) / ksum[..., None]
    return rgb * (1 - thread[..., None]) + land * thread[..., None]


def make_tile(k, c, r):
    lon, lat = grid(k, c, r)
    rgb = sample_hd(lon, lat)
    ink = sample_ink(lon, lat)
    if k == 2:
        return rgb, ink
    step = deg(k) / N
    rgb = unpaint_rivers(rgb, 2.446 / (step * 111.32))
    elev = ndimage.median_filter(sample_dem(lon, lat, DEM_ZOOM[k]), 3)   # single-pixel spikes of the elevations (masts, voids) out
    hs = hillshade(elev, lat, step)
    # the atlas's hillshade is ≈ 4.9 km a pixel: the fit is made at that scale, then laid on the sharp one
    sigma = max(1.0, 4.9 / (step * 111.0)) / 2
    hs_c = ndimage.gaussian_filter(hs, sigma)
    land = water_of(rgb) < 0.5
    sel = land if land.mean() > 0.05 else np.ones_like(land)
    A = np.vstack([np.ones(sel.sum()), hs_c[sel]]).T
    (a, b), *_ = np.linalg.lstsq(A, ink[sel], rcond=None)
    if not (0.2 < b < 3.0):          # a flat tile: no slope to fit by; the atlas's mean, and the usual contrast
        a, b = float(ink[sel].mean()) - 1.1 * float(hs_c[sel].mean()), 1.1
    # the light and dark at the atlas's scale are the atlas's own (its hillshade, blurred to that scale), so a tile meets its
    # neighbours and the level under it with no step of brightness; the fit only sets how strong the sharp detail is
    shade_c = np.clip(ndimage.gaussian_filter(ink, sigma), 0.05, 1)
    # the sharp hillshade adds its own detail at 0.6 of its strength: at full strength the close tiles read as polished lumps
    hp = 0.6 * b * (hs - hs_c)
    # and no more contrast than the atlas's own, a little over: a sharper picture has more of it, and the bake's light reads
    # every bit of it as polish
    room = (1.15 * float(ink[sel].std())) ** 2 - float(shade_c[sel].var())
    hs_sd = float(hp[sel].std())
    if hs_sd > 0:
        hp = hp * min(1.0, max(0.7, np.sqrt(max(room, 0.0)) / hs_sd))
    shade = np.clip(shade_c + hp, 0, 1)
    # the relief's light and shade, carried down to the sharp pixels
    lr = 0.3 * np.log(np.maximum(shade, 0.02) / shade_c)
    detail = np.exp(0.26 * np.tanh(lr / 0.26))      # a soft limit (≈ 0.77–1.30): no flat bands where the slope is steep
    out = np.clip(rgb * detail[..., None], 0, 1)
    # the coast where the elevations draw it. Natural Earth's coast is soft at this scale (a blend of sea and land a few kilometres
    # wide); within 8 km of it the elevations decide: a pixel is water if it lies no higher than the surface of the water body
    # nearest to it (the sea at 0 m, a lake at its own level, which the elevations keep flat: Ladoga 5 m, Geneva 372 m).
    wm = water_of(rgb)
    wet = wm > 0.5
    if wet.any() and (~wet).any():
        km = step * 111.0
        R = max(4.0, 8.0 / km)
        d_out, (iy, ix) = ndimage.distance_transform_edt(~wet, return_indices=True)
        d_in = ndimage.distance_transform_edt(wet)
        lab, nlab = ndimage.label(wet)
        level = np.zeros(nlab + 1, np.float32)
        for i in range(1, nlab + 1):
            comp = lab == i
            core = comp & (wm > 0.85)
            h = float(np.median(elev[core if core.any() else comp]))
            level[i] = h if h > 0.5 else 0.0     # the sea (its floor below 0 m in the elevations) has its surface at 0 m
        near_level = level[lab[iy, ix]]
        corridor = (d_out < R) & (d_in < R) | ((d_out < R) & ~wet) | ((d_in < R) & wet)
        water = np.where(corridor, elev <= near_level + 0.6, wet)
        big = max(3.0, R)
        sw = (wm > 0.9).astype(np.float32)
        ssum = ndimage.gaussian_filter(sw, big) + 1e-4
        sea_col = np.stack([ndimage.gaussian_filter(rgb[..., i] * sw, big) for i in range(3)], -1) / ssum[..., None]
        lw = ((wm < 0.02) & (d_out >= R)).astype(np.float32)
        if lw.sum() < 50:
            lw = (wm < 0.02).astype(np.float32)
        near = max(3.0, R / 3)       # the land just inland, not the tile's whole land
        lsum = ndimage.gaussian_filter(lw, near) + 1e-4
        land_col = np.stack([ndimage.gaussian_filter(rgb[..., i] * lw, near) for i in range(3)], -1) / lsum[..., None]
        far = ndimage.gaussian_filter(lw, big) + 1e-4
        far_col = np.stack([ndimage.gaussian_filter(rgb[..., i] * lw, big) for i in range(3)], -1) / far[..., None]
        wl = np.clip(lsum / 0.05, 0, 1)[..., None]     # where no land lies within reach of the near blur, the wider one
        land_col = land_col * wl + far_col * (1 - wl)
        fix_sea = corridor & water & (wm < 0.9)     # where Natural Earth already paints clear sea, its own colour stays
        fix_land = corridor & ~water
        out[fix_sea] = sea_col[fix_sea]
        # land the elevations put where Natural Earth paints a blend of sea and land takes the nearby land's colour only as far as
        # the blend is blue; a pixel already painted as land keeps its own colour and its own light (no flat band along the coast)
        blue = np.maximum(np.clip(wm / 0.15, 0, 1), np.clip(1 - d_out / (0.6 * R), 0, 1))[..., None]   # and Natural Earth's pale halo along its coast
        out[fix_land] = (out * (1 - blue) + land_col * detail[..., None] * blue)[fix_land]
        shade[water] = ink[water]
    return np.clip(out, 0, 1), shade


def save_tile(k, c, r, rgb, shade):
    img = np.zeros((2 * S, S, 3), np.uint8)
    img[:S] = (rgb * 255 + 0.5).astype(np.uint8)
    img[S:] = (np.repeat(shade[..., None], 3, -1) * 255 + 0.5).astype(np.uint8)
    path = os.path.join(OUT, str(k), f'{c}_{r}.jpg')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    Image.fromarray(img).save(path, 'JPEG', quality=Q, optimize=True, progressive=True, subsampling=0)
    return os.path.getsize(path)


def tiles_over(k, w, s, e, n):
    d = deg(k)
    c0, c1 = int(math.floor((w + 180) / d)), int(math.ceil((e + 180) / d)) - 1
    r0, r1 = int(math.floor((90 - n) / d)), int(math.ceil((90 - s) / d)) - 1
    return [(c % int(360 / d), r) for c in range(c0, c1 + 1) for r in range(max(0, r0), min(int(180 / d) - 1, r1) + 1)]


def tiles_round(k, places, half):
    d, out = deg(k), set()
    for lat, lng in places:
        c, r = int((lng + 180) // d), int((90 - lat) // d)
        for dc in range(-half, half + 1):
            for dr in range(-half, half + 1):
                if 0 <= r + dr < int(180 / d):
                    out.add(((c + dc) % int(360 / d), r + dr))
    return sorted(out)


def land_tiles_l2():
    out = []
    for c in range(32):
        for r in range(16):
            lon, lat = grid(2, c, r)
            lon, lat = lon[::32, ::32], lat[::32, ::32]
            if (water_of(sample_hd(lon, lat)) < 0.5).mean() > 0.002:
                out.append((c, r))
    return out


def plan():
    places = [(p['lat'], p['lng']) for p in json.load(open(PLACES, encoding='utf-8'))['places']]
    return {
        2: land_tiles_l2(),
        3: tiles_over(3, *EUROPE),
        4: tiles_over(4, *EUROPE),
        5: tiles_round(5, places, 2),
        6: tiles_round(6, places, 1),
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--levels', default='2,3,4,5,6')
    ap.add_argument('--check', action='store_true')
    ap.add_argument('--missing', action='store_true', help='only the tiles of the plan not yet on disk (a new place); the rest untouched')
    a = ap.parse_args()
    manifest_path = os.path.join(REL, 'globe', 'fine.json')
    if a.check:
        m = json.load(open(manifest_path))
        missing = [f'{k}/{t}' for k, ts in m['tiles'].items() for t in ts if not os.path.exists(os.path.join(OUT, k, f'{t}.jpg'))]
        print('missing:', len(missing), missing[:10])
        sys.exit(1 if missing else 0)
    want = plan()
    levels = [int(x) for x in a.levels.split(',')]
    for k in levels:
        tiles = want[k]
        if a.missing:
            tiles = [(c, r) for c, r in tiles if not os.path.exists(os.path.join(OUT, str(k), f'{c}_{r}.jpg'))]
        print(f'level {k}: {len(tiles)} tiles', flush=True)
        if not tiles:
            continue
        if k in DEM_ZOOM:
            fetch_dem([tile_box(k, c, r) for c, r in tiles], DEM_ZOOM[k])
        total = 0
        for i, (c, r) in enumerate(tiles):
            rgb, shade = make_tile(k, c, r)
            total += save_tile(k, c, r, rgb, shade)
            if i % 50 == 49:
                print(f'  {i + 1} of {len(tiles)}, {total / 1e6:.1f} MB', flush=True)
        print(f'  level {k}: {total / 1e6:.1f} MB', flush=True)
    # the manifest: every tile on disk that the plan names
    tiles = {str(k): [f'{c}_{r}' for c, r in want[k] if os.path.exists(os.path.join(OUT, str(k), f'{c}_{r}.jpg'))] for k in want}
    with open(manifest_path, 'w') as f:
        json.dump({'size': N, 'margin': M, 'degrees': {str(k): deg(k) for k in want}, 'tiles': tiles}, f, separators=(',', ':'))
    print('manifest:', {k: len(v) for k, v in tiles.items()})


if __name__ == '__main__':
    main()

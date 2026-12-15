#!/usr/bin/env python3
"""tools/terrain_borodino.py — the ground of the Borodino field, from the Copernicus surface model.

The input is one tile of the Copernicus DEM GLO-30, the one that holds the field:
    https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N55_00_E035_00_DEM/Copernicus_DSM_COG_10_N55_00_E035_00_DEM.tif
(1° × 1°, 2400 × 3600 points 1.5″ × 1″ apart, heights in metres; sha256 below). The tile is not kept in the repository:
download it and run
    python3 tools/terrain_borodino.py path/to/Copernicus_DSM_COG_10_N55_00_E035_00_DEM.tif [--debug DIR]

What the tile is, and what is done to it, step by step:
  1. It is a SURFACE model: radar heights of whatever the radar saw in 2010–2015 — the ground in open fields, but the
     crowns in forests and gardens, and roofs in villages. The field of 1812 is the ground, so the modern cover is taken off:
     a. the cover is found where the surface is both rough (crowns) and raised over its surroundings; its edge is snapped
        to the middle of the step at the forest's edge;
     b. at the edge, the height of the step is measured: the open ground outside is carried in a straight line across the
        edge, and the step is the crown height over it; the step is spread inside the cover, smoothly;
     c. ground = surface − step, with the crowns' roughness smoothed away; the narrow band of the edge itself is filled
        from both sides.
     Under the cover the ground is therefore an ESTIMATE (the shape of the land is kept, the height may be off by a few
     metres in the middle of a big forest); every such point is flagged, and the page can show where.
  2. The Mozhaysk reservoir (filled in 1960) lies in the north-east of the square: its flat water is flagged; the valley
     under it is not known from this model.
  3. Watercourses are found from the ground itself (the flow of water over it: depressions filled, each point drains to
     its steepest neighbour, the catchment counted). They are lines where water gathers, not the streams of an 1812 map.
  4. Nothing else is changed. Modern embankments and cuttings (the railway of 1870, roads) stay in the heights.

Output:
  docs/img/relief/field/borodino-ground.png   the grid file (tools/gridfile.py) of the heights (uint16, centimetres above BASE,
                                              rows from north to south) and of the marks (one byte per point: 1 cover taken off,
                                              2 edge band filled, 4 water (1960), 8 watercourse, bits 4–7 its size class)
  docs/img/relief/field/borodino-streams.json the watercourses as lines in grid units, with their size class
  chrono/src/data/eras/1812/grounds.generated.json   what the files are, where they lie, how they were made, the notice
Only numpy is used, so the same tile always gives the same bytes.
"""
import hashlib, heapq, importlib.util, json, pathlib, struct, sys, zlib
from collections import deque
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT_BIN = ROOT / 'docs' / 'img' / 'relief' / 'field'
OUT_JSON = ROOT / 'chrono' / 'src' / 'data' / 'eras' / '1812' / 'grounds.generated.json'
TILE_SHA256 = 'a2ee39667c757bebfb24bee5409e7ca438f1e88c77afe5b130d595ed22be9cc1'
TILE_URL = ('https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N55_00_E035_00_DEM/'
            'Copernicus_DSM_COG_10_N55_00_E035_00_DEM.tif')
LICENCE_URL = 'https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf'
NOTICE = ('produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 '
          'provided under COPERNICUS by the European Union and ESA; all rights reserved')
DISCLAIMER = ('The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability '
              'for any use of the Copernicus WorldDEM-30')

CENTRE = (55.508, 35.808)       # the middle of the battle sheet (battles.generated.json, «borodino».centre)
HALF_KM = 7.0                   # the square is 14 × 14 km
TILE_N, TILE_W = 56.0, 35.0     # the tile's first point (pixel is point)
STEP_LAT, STEP_LNG = 1 / 3600, 1 / 2400
R_EARTH = 6371008.8
BASE = 150.0                    # metres; heights are stored in centimetres above it
STREAM_KM2 = 0.4                # a watercourse is drawn where at least this much land drains through a point


# ───────── reading the tile: deflate and the floating-point predictor, no library ─────────
def read_tile(path):
    b = pathlib.Path(path).read_bytes()
    sha = hashlib.sha256(b).hexdigest()
    if b[:4] != b'II*\x00':
        raise SystemExit('not a little-endian TIFF')
    off = struct.unpack_from('<I', b, 4)[0]
    tags = {}
    for i in range(struct.unpack_from('<H', b, off)[0]):
        code, typ, cnt, val = struct.unpack_from('<HHII', b, off + 2 + 12 * i)
        unit, fmt = {1: (1, 'B'), 2: (1, 's'), 3: (2, 'H'), 4: (4, 'I'), 12: (8, 'd'), 16: (8, 'Q')}[typ]
        at = off + 2 + 12 * i + 8 if unit * cnt <= 4 else val
        raw = b[at:at + unit * cnt]
        tags[code] = raw if typ == 2 else struct.unpack('<' + fmt * cnt, raw)
    if (tags[259][0], tags[317][0], tags[339][0], tags[258][0]) != (8, 3, 3, 32):
        raise SystemExit('expected deflate, floating-point predictor, float32')
    if tags[33922][3:5] != (TILE_W, TILE_N) or not np.allclose(tags[33550][:2], (STEP_LNG, STEP_LAT), rtol=1e-12, atol=0):
        raise SystemExit('this is not the N55 E035 tile')
    W, H, tw, th = tags[256][0], tags[257][0], tags[322][0], tags[323][0]
    out = np.empty((H, W), np.float32)
    across = -(-W // tw)
    for k, (o, c) in enumerate(zip(tags[324], tags[325])):
        raw = np.cumsum(np.frombuffer(zlib.decompress(b[o:o + c]), np.uint8).reshape(th, tw * 4), axis=1, dtype=np.uint8)
        f = raw.reshape(th, 4, tw).transpose(0, 2, 1).copy().view('>f4').reshape(th, tw)
        r0, c0 = (k // across) * th, (k % across) * tw
        out[r0:r0 + th, c0:c0 + tw] = f[:min(th, H - r0), :min(tw, W - c0)]
    return out, sha


# ───────── small tools on grids ─────────
def blur(a, s):
    r = max(1, int(3 * s + 0.5))
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2)
    k /= k.sum()
    p = np.pad(a, r, mode='reflect')
    p = np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 0, p)
    return np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 1, p)


def spread(v, w, s):
    """normalized convolution: the weighted mean of v around each point (w = 0 where v is not known), and its support"""
    num, den = blur(v * w, s), blur(w.astype(np.float64), s)
    return np.where(den > 1e-9, num / np.maximum(den, 1e-9), 0.0), den


def shift_or(m, offsets):
    r = max(max(abs(dy), abs(dx)) for dy, dx in offsets)
    p = np.pad(m, r, mode='edge')
    out = np.zeros_like(m)
    for dy, dx in offsets:
        out |= p[r + dy:r + dy + m.shape[0], r + dx:r + dx + m.shape[1]]
    return out


def disk(r):
    return [(dy, dx) for dy in range(-r, r + 1) for dx in range(-r, r + 1) if dy * dy + dx * dx <= r * r + r]


def dilate(m, r): return shift_or(m, disk(r))
def erode(m, r): return ~shift_or(~m, disk(r))


def components(m):
    """labels of 8-connected parts of a mask, and their sizes"""
    lab = np.zeros(m.shape, np.int32)
    sizes = [0]
    H, W = m.shape
    for y0, x0 in zip(*np.nonzero(m)):
        if lab[y0, x0]:
            continue
        n = len(sizes)
        lab[y0, x0] = n
        q, size = deque([(y0, x0)]), 0
        while q:
            y, x = q.popleft()
            size += 1
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not lab[yy, xx]:
                        lab[yy, xx] = n
                        q.append((yy, xx))
        sizes.append(size)
    return lab, np.array(sizes)


def drop_small(m, min_px):
    lab, sizes = components(m)
    return (sizes >= min_px)[lab] & m


def layers(m, k):
    """signed distance in points from the edge of a mask, by layers: +1, +2… inside, −1, −2… outside, ±k beyond"""
    d = np.zeros(m.shape, np.float64)
    inner, outer = m.copy(), ~m
    for i in range(1, k + 1):
        step = [(0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)] if i % 2 else disk(1)
        e = ~shift_or(~inner, step)
        d[inner & ~e] = i
        inner = e
        f = ~shift_or(~outer, step)
        d[outer & ~f] = -i
        outer = f
    d[inner] = k
    d[outer] = -k
    return d


def bilinear(a, y, x):
    H, W = a.shape
    y = np.clip(y, 0, H - 1.001)
    x = np.clip(x, 0, W - 1.001)
    y0, x0 = np.floor(y).astype(int), np.floor(x).astype(int)
    fy, fx = y - y0, x - x0
    return (a[y0, x0] * (1 - fy) * (1 - fx) + a[y0, x0 + 1] * (1 - fy) * fx
            + a[y0 + 1, x0] * fy * (1 - fx) + a[y0 + 1, x0 + 1] * fy * fx)


# ───────── the steps ─────────
def cut(tile):
    lat0, lng0 = CENTRE
    dlat = HALF_KM * 1000 / (R_EARTH * np.pi / 180)
    dlng = dlat / np.cos(np.radians(lat0))
    r0 = int(np.floor((TILE_N - (lat0 + dlat)) / STEP_LAT))
    r1 = int(np.ceil((TILE_N - (lat0 - dlat)) / STEP_LAT))
    c0 = int(np.floor((lng0 - dlng - TILE_W) / STEP_LNG))
    c1 = int(np.ceil((lng0 + dlng - TILE_W) / STEP_LNG))
    return tile[r0:r1 + 1, c0:c1 + 1].astype(np.float64), r0, c0


def water(dsm):
    """the reservoir: large, dead-flat water (the radar model is levelled over water), with its one-point rim"""
    p = np.pad(dsm, 1, mode='edge')
    H, W = dsm.shape
    win = np.stack([p[1 + dy:1 + dy + H, 1 + dx:1 + dx + W] for dy in (-1, 0, 1) for dx in (-1, 0, 1)])
    flat = (win.max(0) - win.min(0)) < 0.02
    lab, sizes = components(flat)
    wet = np.zeros(dsm.shape, bool)
    for n in np.nonzero(sizes >= 300)[0]:
        body = lab == n
        level = float(np.median(dsm[body]))
        wet |= dilate(body, 1) & (np.abs(dsm - level) < 0.3)
    return wet


def texture(dsm):
    """how much the surface jumps from point to point: the spread of its curvature over ~100 m. A valley or a hill bends
    the surface the same way across its width and scores low; crowns and roofs bend it every which way and score high."""
    p = np.pad(dsm, 1, mode='edge')
    lap = p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:] - 4 * dsm
    mu = blur(lap, 1.5)
    return np.sqrt(np.maximum(blur(lap * lap, 1.5) - mu * mu, 0))


def open_surface(dsm, open_):
    """a surface through the open ground only: near open points their mean (~120 m around), farther out wider means"""
    w = open_.astype(float)
    f4, w4 = spread(dsm, w, 4.0)
    f12, w12 = spread(dsm, w, 12.0)
    f40, _ = spread(dsm, w, 40.0)
    a = np.clip(w4 / 0.2, 0, 1)
    b = np.clip(w12 / 0.05, 0, 1)
    return a * f4 + (1 - a) * (b * f12 + (1 - b) * f40)


def cover(dsm, wet):
    """the modern cover — forest, gardens, buildings, embankments: whatever stands more than 4.5 m over a surface fitted to
    the open ground around it. Open ground is first taken where the surface is smooth, then everything away from the first
    guess of the cover. Narrow rows of trees in a ravine stand less over that surface (the ravine is lower), so a second
    test catches them: textured, and 5 m over the lowest point within ~60 m."""
    tex = texture(dsm)
    sm = blur(dsm, 1.0)
    first = open_surface(dsm, (tex < 1.5) & ~wet)
    guess = (sm - first > 5.0) & (tex > 2.0)
    raised = sm - open_surface(dsm, ~dilate(guess, 1) & (tex < 2.5) & ~wet)
    rise = sm + shift_or_max(-sm, 2)
    m = ((raised > 4.5) | ((rise > 5.0) & (tex > 3.0))) & ~wet
    m = erode(dilate(m, 1), 1) & ~wet                  # one-point gaps between crowns closed
    m = ~drop_small(~m, 4)                              # and gaps of a few points inside the cover
    return m & ~wet, raised


def shift_or_max(a, r):
    p = np.pad(a, r, mode='edge')
    out = np.full(a.shape, -np.inf)
    for dy, dx in disk(r):
        out = np.maximum(out, p[r + dy:r + dy + a.shape[0], r + dx:r + dx + a.shape[1]])
    return out


def take_off(dsm, m, wet, dx, dy):
    """ground = surface − the crown step, measured at the edges of every wide patch of cover and spread inside it; narrow
    strips (a row of trees along a stream, a village street) and the edge band itself are filled from the ground around"""
    d = layers(m, 12)
    lab, sizes = components(m)
    deep = np.zeros(len(sizes), bool)
    deep[np.unique(lab[d >= 4])] = True
    deep[0] = False
    wide = deep[lab] & m
    ds = blur(d, 1.5)
    gy, gx = np.gradient(ds)
    norm = np.hypot(gx, gy) + 1e-9
    ny, nx = -gy / norm, -gx / norm                   # pointing out of the cover
    crowns, _ = spread(dsm, (wide & (d >= 2)).astype(float), 1.5)
    ys, xs = np.nonzero(wide & (d >= 2) & (d <= 4))
    k = d[ys, xs]
    y1, x1 = ys + ny[ys, xs] * (k + 2), xs + nx[ys, xs] * (k + 2)
    y2, x2 = ys + ny[ys, xs] * (k + 6), xs + nx[ys, xs] * (k + 6)
    ok = (bilinear(d, y1, x1) <= -1.5) & (bilinear(d, y2, x2) <= -4.5)   # the water's edge is ground at the water level
    h1, h2 = bilinear(dsm, y1, x1), bilinear(dsm, y2, x2)
    metres = np.hypot((y1 - y2) * dy, (x1 - x2) * dx)
    ok &= np.abs((h1 - h2) / np.maximum(metres, 1)) < 0.12
    step = crowns[ys, xs] - (h1 + (h1 - h2) * (k + 2) / 4.0)
    ok &= (step > -2) & (step < 40)
    sw = np.zeros(dsm.shape)
    sv = np.zeros(dsm.shape)
    np.add.at(sw, (ys[ok], xs[ok]), 1.0)
    np.add.at(sv, (ys[ok], xs[ok]), step[ok])
    mean = sv / np.maximum(sw, 1)
    near, wn = spread(mean, sw, 5.0)
    far, wf = spread(mean, sw, 25.0)
    typical = float(np.median(step[ok])) if ok.any() else 15.0
    a = np.clip(wn / 0.05, 0, 1)
    b = np.clip(wf / 0.002, 0, 1)
    c = np.clip(a * near + (1 - a) * (b * far + (1 - b) * typical), 0, 35) * wide
    g = dsm - c
    sm, _ = spread(g, wide.astype(float), 2.5)       # the crowns' own ups and downs (stands of other age) smoothed away
    g[wide] = sm[wide]
    if wet.any():                                     # no land under the reservoir's level
        g[~wet] = np.maximum(g[~wet], float(np.min(dsm[wet])) + 0.3)
    fill = ((m & ~wide) | ((d >= -2) & (d <= 1))) & ~wet
    keep = (~fill).astype(float)
    f2, w2 = spread(g, keep, 2.0)
    f6, _ = spread(g, keep, 6.0)
    a = np.clip(w2 / 0.15, 0, 1)
    g[fill] = (a * f2 + (1 - a) * f6)[fill]
    seam = (np.abs(d) <= 3) & ~wet                    # no seam left where the cover met the open ground
    soft, _ = spread(g, (~wet).astype(float), 1.5)
    g[seam] = soft[seam]
    return g, c, fill, step[ok], (ys[ok], xs[ok])


def streams(g, wet, cell_m2):
    """priority flood (depressions filled), steepest descent to one of 8 neighbours, catchment counted"""
    H, W = g.shape
    filled = np.full(g.shape, np.inf)
    done = np.zeros(g.shape, bool)
    heap = []
    for y in range(H):
        for x in range(W):
            if y in (0, H - 1) or x in (0, W - 1) or wet[y, x]:
                filled[y, x] = g[y, x]
                done[y, x] = True
                heapq.heappush(heap, (g[y, x], y, x))
    order = []
    nb = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
    while heap:
        h, y, x = heapq.heappop(heap)
        order.append((y, x))
        for dy, dx in nb:
            yy, xx = y + dy, x + dx
            if 0 <= yy < H and 0 <= xx < W and not done[yy, xx]:
                done[yy, xx] = True
                filled[yy, xx] = max(g[yy, xx], h + 1e-4)
                heapq.heappush(heap, (filled[yy, xx], yy, xx))
    acc = np.ones(g.shape)
    down = np.full(g.shape + (2,), -1, np.int32)
    for y, x in reversed(order):               # from the highest point down
        if wet[y, x]:
            continue
        best, by, bx = 0.0, -1, -1
        for dy, dx in nb:
            yy, xx = y + dy, x + dx
            if 0 <= yy < H and 0 <= xx < W:
                drop = (filled[y, x] - filled[yy, xx]) / (1.4142 if dy and dx else 1.0)
                if drop > best:
                    best, by, bx = drop, yy, xx
        if by >= 0:
            acc[by, bx] += acc[y, x]
            down[y, x] = (by, bx)
    km2 = acc * cell_m2 / 1e6
    line = (km2 >= STREAM_KM2) & ~wet
    size = np.where(line, np.clip(np.floor(np.log2(km2 / STREAM_KM2)) + 1, 1, 15), 0).astype(np.uint8)
    return line, size, km2, down


def trace(line, size, down, wet):
    """the watercourses as lines: from each source (a point no watercourse drains into) or junction down to the next junction,
    the water or the edge; points in grid units (column, row), with the size class of the line's lower end"""
    H, W = line.shape
    inflow = np.zeros(line.shape, np.int32)
    for y, x in zip(*np.nonzero(line)):
        by, bx = down[y, x]
        if by >= 0 and (line[by, bx] or wet[by, bx]):
            inflow[by, bx] += 1
    starts = [(y, x) for y, x in zip(*np.nonzero(line)) if inflow[y, x] != 1]
    lines = []
    for y, x in sorted(starts):
        pts = [(int(x), int(y))]
        cy, cx, cls = y, x, int(size[y, x])
        while True:
            by, bx = down[cy, cx]
            if by < 0:
                break
            pts.append((int(bx), int(by)))
            if wet[by, bx] or not line[by, bx] or inflow[by, bx] != 1:
                break
            cy, cx = by, bx
            cls = int(size[cy, cx])
        if len(pts) >= 2:
            lines.append({'c': cls, 'p': [v for pt in pts for v in pt]})
    return lines


def main():
    args = sys.argv[1:]
    if not args:
        raise SystemExit(__doc__)
    debug = pathlib.Path(args[args.index('--debug') + 1]) if '--debug' in args else None
    tile, sha = read_tile(args[0])
    if sha != TILE_SHA256:
        print(f'warning: the tile differs from the one this was made with ({sha})')
    dsm, r0, c0 = cut(tile)
    lat0 = CENTRE[0]
    dy = R_EARTH * np.pi / 180 * STEP_LAT
    dx = R_EARTH * np.pi / 180 * STEP_LNG * np.cos(np.radians(lat0))
    wet = water(dsm)
    m, rough = cover(dsm, wet)
    g, c, band, steps, where = take_off(dsm, m, wet, dx, dy)
    line, size, km2, down = streams(g, wet, dx * dy)
    courses = trace(line, size, down, wet)

    H, W = g.shape
    cm = np.round((g - BASE) * 100)
    if cm.min() < 0 or cm.max() > 65535:
        raise SystemExit('heights out of range')
    ground = cm.astype('<u2')
    marks = (m.astype(np.uint8) * 1) | (band.astype(np.uint8) * 2) | (wet.astype(np.uint8) * 4) | (line.astype(np.uint8) * 8) | (size << 4)
    OUT_BIN.mkdir(parents=True, exist_ok=True)
    for old in ('borodino-ground.bin', 'borodino-marks.bin', 'borodino-ground.json'):
        (OUT_BIN / old).unlink(missing_ok=True)
    # the bytes go out in a grid file (tools/gridfile.py): a PNG, a type every host serves (an artifact will not serve a .bin),
    # exact, the heights as their planar differences — about a quarter of the older base64 in JSON
    spec = importlib.util.spec_from_file_location('gridfile', pathlib.Path(__file__).with_name('gridfile.py'))
    GF = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(GF)
    ground_png = GF.write(OUT_BIN / 'borodino-ground.png', [('heights', ground.astype(np.uint16)), ('marks', marks.astype(np.uint8))],
                          {'what': 'heights: centimetres above base (uint16), rows north to south; marks: one byte a point (see the manifest)'})
    streams_json = json.dumps({'unit': 'grid points (column, row)', 'lines': courses}, separators=(',', ':'))
    (OUT_BIN / 'borodino-streams.json').write_text(streams_json + '\n')

    north = TILE_N - r0 * STEP_LAT
    west = TILE_W + c0 * STEP_LNG
    land = ~wet
    manifest = {
        '_generated': 'by tools/terrain_borodino.py from the Copernicus DEM GLO-30 tile; do not edit',
        'grounds': [{
            'battleId': 'borodino',
            'name': 'Бородинское поле',
            'files': {'ground': 'field/borodino-ground.png', 'streams': 'field/borodino-streams.json'},
            'grid': {'cols': W, 'rows': H, 'north': round(north, 9), 'west': round(west, 9),
                     'stepLat': STEP_LAT, 'stepLng': STEP_LNG, 'pixel': 'point',
                     'cellMetres': [round(dx, 3), round(dy, 3)]},
            'origin': {'lat': CENTRE[0], 'lng': CENTRE[1]},
            'heights': {'base': BASE, 'unit': 0.01, 'encoding': 'uint16, centimetres above base, rows from north to south; in a grid file (tools/gridfile.py): planar differences, zig-zag, two byte planes, deflate',
                        'min': round(float(g.min()), 2), 'max': round(float(g.max()), 2),
                        'datum': 'над уровнем моря, по геоиду модели Copernicus DEM'},
            'marks': {'1': 'современный покров снят оценкой (лес, сады, постройки)', '2': 'полоса опушки, заполнена с обеих сторон',
                      '4': 'вода Можайского водохранилища (с 1960 г.); долина под ней этой моделью не видна',
                      '8': 'водоток по рельефу (расчёт стока), не по карте 1812 г.', '16-240': 'класс водотока: log2 площади водосбора'},
            'stats': {
                'coverShare': round(float(m[land].mean()), 3),
                'waterShare': round(float(wet.mean()), 3),
                'stepMedian': round(float(np.median(steps)), 1) if len(steps) else None,
                'stepIQR': [round(float(np.percentile(steps, 25)), 1), round(float(np.percentile(steps, 75)), 1)] if len(steps) else None,
                'stepSamples': int(len(steps)),
                'streamKm2': STREAM_KM2,
            },
            'source': {
                'title': 'Copernicus DEM GLO-30 (Copernicus WorldDEM-30), тайл N55 E035',
                'author': 'DLR e.V., Airbus Defence and Space GmbH; Европейский союз и ЕКА (программа Copernicus)',
                'kind': 'набор картографических данных',
                'url': TILE_URL, 'licence': LICENCE_URL, 'sha256': sha,
                'notice': NOTICE, 'disclaimer': DISCLAIMER,
                'what': 'цифровая модель поверхности (радар TanDEM-X, съёмка 2010–2015 гг.): в лесах и посёлках — верх крон и крыш',
            },
            'method': [
                'Квадрат 14 × 14 км вокруг середины листа сражения, точки модели через 1,5″ по долготе и 1″ по широте (≈26 × 31 м).',
                'Современный лес, сады и постройки найдены по шероховатости и подъёму поверхности; край снят по середине ступени.',
                'Высота крон измерена на опушках (открытая земля продолжена через край по прямой) и разнесена внутрь плавно; '
                'земля = поверхность − кроны; внутри большого леса высота земли — оценка, точность — несколько метров.',
                'Вода Можайского водохранилища (1960) отмечена; долина реки под ней неизвестна.',
                'Водотоки — по стоку с рельефа (понижения залиты, сток к круче из 8 соседей, водосбор от 0,4 км²).',
                'Насыпи и выемки железной дороги (1870) и дорог остались в высотах.',
            ],
            'sha256': {'heights': hashlib.sha256(ground.tobytes()).hexdigest(), 'marks': hashlib.sha256(marks.astype(np.uint8).tobytes()).hexdigest(),
                       'ground': hashlib.sha256(ground_png).hexdigest(),
                       'streams': hashlib.sha256((streams_json + '\n').encode()).hexdigest()},
        }],
    }
    # the manifest holds every measured ground (tools/terrain_dem.py writes the others): Borodino's entry is replaced in its
    # place and the rest are kept
    if OUT_JSON.exists():
        old = json.loads(OUT_JSON.read_text(encoding='utf-8')).get('grounds', [])
        k = next((i for i, x in enumerate(old) if x.get('battleId') == 'borodino'), None)
        manifest['grounds'] = old[:k] + manifest['grounds'] + old[k + 1:] if k is not None else manifest['grounds'] + old
    manifest['_generated'] = 'by tools/terrain_borodino.py and tools/terrain_<ground>.py from the Copernicus DEM GLO-30; do not edit'
    OUT_JSON.write_text(json.dumps(manifest, ensure_ascii=False, indent=1) + '\n')
    print(f'ground {W}×{H}, {g.min():.1f}–{g.max():.1f} m; cover {m[land].mean():.1%} of land, water {wet.mean():.1%}; '
          f'crown step median {np.median(steps):.1f} m from {len(steps)} edge samples; '
          f'watercourse points {int(line.sum())} in {len(courses)} lines')
    if debug:
        dump(debug, dsm, g, m, c, wet, band, line, km2, rough, where, dx, dy)


def dump(out, dsm, g, m, c, wet, band, line, km2, rough, where, dx, dy):
    from PIL import Image
    out.mkdir(parents=True, exist_ok=True)

    def hill(z):
        gy, gx = np.gradient(z * 3.0, dy, dx)
        slope = np.arctan(np.hypot(gx, gy))
        aspect = np.arctan2(-gx, gy)
        hs = np.sin(np.radians(35)) * np.cos(slope) + np.cos(np.radians(35)) * np.sin(slope) * np.cos(np.radians(315) - aspect)
        return np.clip(hs, 0, 1)

    def save(name, rgb):
        Image.fromarray(np.clip(rgb * 255, 0, 255).astype(np.uint8)).resize((rgb.shape[1] * 2, rgb.shape[0] * 2), Image.NEAREST).save(out / name)

    for name, z in (('surface.png', dsm), ('ground.png', g)):
        hs = hill(z)
        save(name, np.dstack([hs, hs, hs]))
    hs = hill(g)
    rgb = np.dstack([hs, hs, hs]) * 0.85
    rgb[m] = rgb[m] * np.array([0.7, 1.0, 0.7])
    rgb[band] = rgb[band] * np.array([1.0, 0.8, 0.5])
    rgb[wet] = np.array([0.35, 0.5, 0.7])
    rgb[line] = np.array([0.1, 0.3, 0.9])
    save('marks.png', rgb)
    cc = np.clip(c / 30, 0, 1) * m
    save('step.png', np.dstack([cc, cc * 0.6, 1 - cc]) * 0.9)
    diff = np.clip((dsm - g) / 30, 0, 1)
    save('removed.png', np.dstack([diff, diff, diff]))


if __name__ == '__main__':
    main()

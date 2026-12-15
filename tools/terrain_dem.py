#!/usr/bin/env python3
"""tools/terrain_dem.py — what every measured ground shares: the Copernicus DEM GLO-30 read from a file, cut to the ground's box,
the modern cover taken off, water and watercourses found, the files written and the manifest kept.

It is a library for tools/terrain_<ground>.py (Smolensk, Moscow, Austerlitz). The steps on the heights are the very functions of
tools/terrain_borodino.py — loaded from that file, not copied — so every ground is made by the same method as Borodino; only the
reading of the file and the cut are new:

  * the file may be a whole Copernicus tile or a cut-out of one (the same grid, not resampled): its georeference is read from the
    file itself — ModelPixelScale (33550), ModelTiepoint (33922) and the raster type of the GeoKey directory (34735, key 1025:
    1 = pixel is area, 2 = pixel is point). The ground's grid is the points of the file, as the survey gave them;
  * TIFF or BigTIFF, either byte order, tiled or in strips; no compression, LZW or deflate; predictor 1, 2 or 3; float32/64 or
    16/32-bit integers; GDAL's no-data value (42113) is refused inside the box;
  * the cut is a box in degrees, BBOX = (lat_min, lat_max, lon_min, lon_max): every point of the file inside it;
  * a river that crosses the box (the Dnieper, the Moskva) is found as the lowest way through the ground from where it enters to
    where it leaves (a least-cost path over the heights); its surface is the band along that way within a few decimetres of its
    level. Inside the box nothing drains into it from upstream, so the watercourse tracing alone would not find it.

The ground's own script names the box, the frame's origin, the river's way in and out, the texts of the marks and the method, and
calls build(). Only numpy; the same file and the same box give the same bytes.

The heights and the marks go out in one grid file a ground (tools/gridfile.py: a PNG the page reads itself, the heights as their
planar differences — lossless, about a quarter of the older JSON). `python3 -I tools/terrain_dem.py --repack [id …]` writes the
grid file again from a ground's older JSON (base64 in JSON), checks it against the manifest's hashes and puts it in the manifest.
"""
import base64, hashlib, heapq, importlib.util, json, math, pathlib, struct, zlib
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
_gf = importlib.util.spec_from_file_location('gridfile', pathlib.Path(__file__).with_name('gridfile.py'))
GF = importlib.util.module_from_spec(_gf)
_gf.loader.exec_module(GF)
GROUND_ENCODING = ('uint16, centimetres above base, rows from north to south; in a grid file (tools/gridfile.py): '
                   'planar differences, zig-zag, two byte planes, deflate')
GROUND_WHAT = 'heights: centimetres above base (uint16), rows north to south; marks: one byte a point (see the manifest)'
OUT_BIN = ROOT / 'docs' / 'img' / 'relief' / 'field'
MANIFEST = ROOT / 'chrono' / 'src' / 'data' / 'eras' / '1812' / 'grounds.generated.json'
R_EARTH = 6371008.8
STREAM_KM2 = 0.4
LICENCE_URL = 'https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf'
NOTICE = ('produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 '
          'provided under COPERNICUS by the European Union and ESA; all rights reserved')
DISCLAIMER = ('The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability '
              'for any use of the Copernicus WorldDEM-30')


def borodino_tools():
    """the steps of tools/terrain_borodino.py, as a module (its main() is not run)"""
    spec = importlib.util.spec_from_file_location('terrain_borodino', pathlib.Path(__file__).with_name('terrain_borodino.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def tile_name(lat, lng):
    """the Copernicus tile that holds a point, and its address on the programme's open bucket"""
    ns, ew = ('N' if lat >= 0 else 'S'), ('E' if lng >= 0 else 'W')
    name = 'Copernicus_DSM_COG_10_%s%02d_00_%s%03d_00_DEM' % (ns, abs(math.floor(lat)), ew, abs(math.floor(lng)))
    return name, 'https://copernicus-dem-30m.s3.amazonaws.com/%s/%s.tif' % (name, name)


# ───────── reading a GeoTIFF: whole tile or cut-out, no library ─────────
def _lzw(data, expected):
    """TIFF LZW (MSB-first codes, early change)"""
    out = bytearray()
    table = [bytes([i]) for i in range(256)] + [b'', b'']
    bits, pos, nbits, prev = 9, 0, len(data) * 8, None
    while pos + bits <= nbits:
        byte = pos >> 3
        chunk = int.from_bytes(data[byte:byte + 4].ljust(4, b'\0'), 'big')
        code = (chunk >> (32 - (pos & 7) - bits)) & ((1 << bits) - 1)
        pos += bits
        if code == 256:
            table = table[:258]
            bits, prev = 9, None
            continue
        if code == 257:
            break
        if prev is None:
            entry = table[code]
        elif code < len(table):
            entry = table[code]
            table.append(prev + entry[:1])
        else:
            entry = prev + prev[:1]
            table.append(entry)
        out += entry
        prev = entry
        if len(table) + 1 >= (1 << bits) and bits < 12:
            bits += 1
        if len(out) >= expected:
            break
    return bytes(out[:expected])


def read_geotiff(path):
    """(heights as float64 rows north to south, the georeference, sha256). The georeference is that of the POINTS of the grid:
    lat0/lng0 the first point (north-west), dlat/dlng the spacing; a pixel-is-area file is moved half a step to its points."""
    b = pathlib.Path(path).read_bytes()
    sha = hashlib.sha256(b).hexdigest()
    end = {b'II': '<', b'MM': '>'}.get(b[:2])
    if not end:
        raise SystemExit('not a TIFF')
    magic = struct.unpack_from(end + 'H', b, 2)[0]
    big = magic == 43
    if magic not in (42, 43):
        raise SystemExit('not a TIFF')
    off = struct.unpack_from(end + 'Q', b, 8)[0] if big else struct.unpack_from(end + 'I', b, 4)[0]
    types = {1: (1, 'B'), 2: (1, 's'), 3: (2, 'H'), 4: (4, 'I'), 5: (8, 'II'), 6: (1, 'b'), 7: (1, 'B'), 8: (2, 'h'), 9: (4, 'i'),
             11: (4, 'f'), 12: (8, 'd'), 16: (8, 'Q'), 17: (8, 'q')}
    n = struct.unpack_from(end + ('Q' if big else 'H'), b, off)[0]
    tags = {}
    size, inline = (20, 8) if big else (12, 4)
    for i in range(n):
        at0 = off + (8 if big else 2) + size * i
        code, typ = struct.unpack_from(end + 'HH', b, at0)
        cnt = struct.unpack_from(end + ('Q' if big else 'I'), b, at0 + 4)[0]
        if typ not in types:
            continue
        unit, fmt = types[typ]
        valoff = at0 + (12 if big else 8)
        at = valoff if unit * cnt <= inline else struct.unpack_from(end + ('Q' if big else 'I'), b, valoff)[0]
        raw = b[at:at + unit * cnt]
        if typ == 2:
            tags[code] = raw.rstrip(b'\0').decode('latin-1')
        elif typ == 5:
            v = struct.unpack(end + 'I' * (2 * cnt), raw)
            tags[code] = tuple(v[k] / v[k + 1] for k in range(0, len(v), 2))
        else:
            tags[code] = struct.unpack(end + fmt * cnt, raw)
    W, H = tags[256][0], tags[257][0]
    bps, spp = tags.get(258, (1,))[0], tags.get(277, (1,))[0]
    comp, pred, sfmt = tags.get(259, (1,))[0], tags.get(317, (1,))[0], tags.get(339, (1,))[0]
    if spp != 1:
        raise SystemExit('expected one band')
    dtype = {(3, 32): 'f4', (3, 64): 'f8', (2, 16): 'i2', (1, 16): 'u2', (2, 32): 'i4', (1, 32): 'u4'}.get((sfmt, bps))
    if not dtype:
        raise SystemExit('unsupported sample format %s/%s bits' % (sfmt, bps))
    nb = bps // 8
    tiled = 322 in tags
    if tiled:
        tw, th = tags[322][0], tags[323][0]
        offs, counts = tags[324], tags[325]
    else:
        tw, th = W, tags.get(278, (H,))[0]
        offs, counts = tags[273], tags[279]
    out = np.empty((H, W), np.float64)
    across = -(-W // tw)
    for k, (o, c) in enumerate(zip(offs, counts)):
        raw = b[o:o + c]
        rows = th if tiled else min(th, H - k * th)
        need = tw * rows * nb
        if comp == 1:
            data = raw
        elif comp in (8, 32946):
            data = zlib.decompress(raw)
        elif comp == 5:
            data = _lzw(raw, need)
        else:
            raise SystemExit('unsupported compression %d' % comp)
        a = np.frombuffer(data[:need], np.uint8).reshape(rows, tw * nb)
        if pred == 3:
            a = np.cumsum(a, axis=1, dtype=np.uint8)
            # bytes come out most significant first, a plane per byte
            f = a.reshape(rows, nb, tw).transpose(0, 2, 1).copy().view('>' + dtype).reshape(rows, tw)
        else:
            f = a.copy().view(end + dtype).reshape(rows, tw)
            if pred == 2:
                f = np.cumsum(f, axis=1, dtype=f.dtype)
        r0, c0 = ((k // across) * th, (k % across) * tw) if tiled else (k * th, 0)
        out[r0:r0 + rows, c0:c0 + tw] = f[:min(rows, H - r0), :min(tw, W - c0)]
    scale, tie = tags.get(33550), tags.get(33922)
    if not scale or not tie:
        raise SystemExit('no georeference in the file (ModelPixelScale and ModelTiepoint)')
    keys = tags.get(34735, ())
    raster = 1
    for k in range(4, len(keys), 4):
        if keys[k] == 1025:
            raster = keys[k + 3]
    dlng, dlat = float(scale[0]), float(scale[1])
    i0, j0, x0, y0 = tie[0], tie[1], float(tie[3]), float(tie[4])
    lng0, lat0 = x0 - i0 * dlng, y0 + j0 * dlat
    if raster == 1:                                    # pixel is area: the tiepoint is the corner, the point is half a step in
        lng0, lat0 = lng0 + dlng / 2, lat0 - dlat / 2
    nodata = tags.get(42113)
    nd = float(nodata) if isinstance(nodata, str) and nodata.strip() else None
    return out, {'lat0': lat0, 'lng0': lng0, 'dlat': dlat, 'dlng': dlng, 'cols': W, 'rows': H, 'nodata': nd,
                 'pixel': 'point' if raster == 2 else 'area'}, sha


def cut_box(z, geo, bbox):
    """every point of the file inside BBOX = (lat_min, lat_max, lon_min, lon_max); refuses a box the file does not cover"""
    lat_min, lat_max, lon_min, lon_max = bbox
    r0 = int(math.ceil((geo['lat0'] - lat_max) / geo['dlat'] - 1e-9))
    r1 = int(math.floor((geo['lat0'] - lat_min) / geo['dlat'] + 1e-9))
    c0 = int(math.ceil((lon_min - geo['lng0']) / geo['dlng'] - 1e-9))
    c1 = int(math.floor((lon_max - geo['lng0']) / geo['dlng'] + 1e-9))
    if r0 < 0 or c0 < 0 or r1 >= geo['rows'] or c1 >= geo['cols']:
        raise SystemExit('the file does not cover the box %s (it covers %.5f–%.5f N, %.5f–%.5f E)' % (
            bbox, geo['lat0'] - (geo['rows'] - 1) * geo['dlat'], geo['lat0'], geo['lng0'], geo['lng0'] + (geo['cols'] - 1) * geo['dlng']))
    part = z[r0:r1 + 1, c0:c1 + 1].astype(np.float64)
    if geo['nodata'] is not None and np.any(part == geo['nodata']):
        raise SystemExit('the box holds no-data points')
    return part, geo['lat0'] - r0 * geo['dlat'], geo['lng0'] + c0 * geo['dlng']


def mosaic(paths, min_valid):
    """several files of one grid (neighbouring tiles or their cut-outs) as one: (heights, georeference, valid mask, sha256 list).
    A point is valid where a file has it and it reads above `min_valid` metres (a cut-out made past its tile's edge reads 0 there)."""
    parts = [read_geotiff(p) for p in paths]
    g0 = parts[0][1]
    mosaic.tiles = sorted({tile_name(g['lat0'] - (g['rows'] - 1) * g['dlat'] / 2, g['lng0'] + (g['cols'] - 1) * g['dlng'] / 2 - 1e-9)[1]
                           for _, g, _ in parts})
    for _, g, _ in parts[1:]:
        if abs(g['dlat'] - g0['dlat']) > 1e-12 or abs(g['dlng'] - g0['dlng']) > 1e-12:
            raise SystemExit('the files are not on one grid')
    north = max(g['lat0'] for _, g, _ in parts)
    west = min(g['lng0'] for _, g, _ in parts)
    south = min(g['lat0'] - (g['rows'] - 1) * g['dlat'] for _, g, _ in parts)
    east = max(g['lng0'] + (g['cols'] - 1) * g['dlng'] for _, g, _ in parts)
    H = int(round((north - south) / g0['dlat'])) + 1
    W = int(round((east - west) / g0['dlng'])) + 1
    z = np.zeros((H, W)); ok = np.zeros((H, W), bool)
    for zz, g, _ in parts:
        r0 = int(round((north - g['lat0']) / g0['dlat'])); c0 = int(round((g['lng0'] - west) / g0['dlng']))
        good = zz > min_valid
        if g['nodata'] is not None:
            good &= zz != g['nodata']
        blk_z, blk_ok = z[r0:r0 + g['rows'], c0:c0 + g['cols']], ok[r0:r0 + g['rows'], c0:c0 + g['cols']]
        take = good & ~blk_ok
        blk_z[take] = zz[take]; blk_ok |= take
    geo = {'lat0': north, 'lng0': west, 'dlat': g0['dlat'], 'dlng': g0['dlng'], 'cols': W, 'rows': H, 'nodata': None, 'pixel': g0['pixel']}
    return z, geo, ok, [sha for _, _, sha in parts]


def covered_box(ok, geo, bbox):
    """the wanted box, less whole edge rows and columns that hold no data (a strip of a neighbouring tile not supplied)"""
    lat_min, lat_max, lon_min, lon_max = bbox
    r0 = int(math.ceil((geo['lat0'] - lat_max) / geo['dlat'] - 1e-9)); r1 = int(math.floor((geo['lat0'] - lat_min) / geo['dlat'] + 1e-9))
    c0 = int(math.ceil((lon_min - geo['lng0']) / geo['dlng'] - 1e-9)); c1 = int(math.floor((lon_max - geo['lng0']) / geo['dlng'] + 1e-9))
    r0, c0 = max(r0, 0), max(c0, 0); r1, c1 = min(r1, geo['rows'] - 1), min(c1, geo['cols'] - 1)
    while c0 < c1 and not ok[r0:r1 + 1, c0].all(): c0 += 1
    while c1 > c0 and not ok[r0:r1 + 1, c1].all(): c1 -= 1
    while r0 < r1 and not ok[r0, c0:c1 + 1].all(): r0 += 1
    while r1 > r0 and not ok[r1, c0:c1 + 1].all(): r1 -= 1
    if not ok[r0:r1 + 1, c0:c1 + 1].all():
        raise SystemExit('the box holds points without data inside it')
    eps = 1e-9
    return (geo['lat0'] - r1 * geo['dlat'] - eps, geo['lat0'] - r0 * geo['dlat'] + eps, geo['lng0'] + c0 * geo['dlng'] - eps, geo['lng0'] + c1 * geo['dlng'] + eps)


def urban_ground(g, m, wet, r):
    """a dense city: blocks of houses with no open ground between them are not caught by the forest test (the surface fitted to the
    'open' ground runs over the roofs). A morphological opening of the ground (the lowest point within r points, then the highest of
    those) takes off what is narrower than the window — houses and blocks — and keeps the hills and the valleys; where it lowers the
    ground by more than a metre the point is marked as an estimate (cover taken off)"""
    T = borodino_tools()
    opened = T.shift_or_max(-T.shift_or_max(-g, r), r)
    drop = g - opened
    hit = (drop > 1.0) & ~wet
    g2 = np.where(hit, opened, g)
    soft, _ = T.spread(g2, (~wet).astype(float), 1.0)
    g2 = np.where(hit | m, np.where(wet, g2, soft), g2)
    return g2, m | hit


# ───────── a river through the box ─────────
def river_way(g, start, stop):
    """the lowest way over the ground between two grid points (row, col): Dijkstra with the cost of a step the height of the
    point stepped on over the lowest point of the box, plus a small length term (so a flat valley floor is crossed straight)"""
    H, W = g.shape
    lo = float(g.min())
    cost = (g - lo) + 0.05
    dist = np.full(g.shape, np.inf)
    prev = np.full(g.shape, -1, np.int64)
    dist[start] = 0.0
    heap = [(0.0, start[0], start[1])]
    nb = [(-1, -1, 1.4142), (-1, 0, 1.0), (-1, 1, 1.4142), (0, -1, 1.0), (0, 1, 1.0), (1, -1, 1.4142), (1, 0, 1.0), (1, 1, 1.4142)]
    while heap:
        d, y, x = heapq.heappop(heap)
        if d > dist[y, x]:
            continue
        if (y, x) == tuple(stop):
            break
        for dy, dx, L in nb:
            yy, xx = y + dy, x + dx
            if 0 <= yy < H and 0 <= xx < W:
                nd = d + L * cost[yy, xx]
                if nd < dist[yy, xx]:
                    dist[yy, xx] = nd
                    prev[yy, xx] = y * W + x
                    heapq.heappush(heap, (nd, yy, xx))
    way, k = [], stop[0] * W + stop[1]
    while k >= 0:
        way.append(divmod(int(k), W))
        if way[-1] == tuple(start):
            break
        k = prev[way[-1]]
    return way[::-1]


def edge_low(g, edge):
    """the lowest point of one edge of the grid ('north', 'south', 'west', 'east'), the edge smoothed over ~5 points first"""
    line = {'north': g[0, :], 'south': g[-1, :], 'west': g[:, 0], 'east': g[:, -1]}[edge]
    k = np.ones(5) / 5
    i = int(np.argmin(np.convolve(np.pad(line, 2, mode='edge'), k, 'valid')))
    H, W = g.shape
    return {'north': (0, i), 'south': (H - 1, i), 'west': (i, 0), 'east': (i, W - 1)}[edge]


def river_band(dsm, way, rise=0.6, reach=6):
    """the river's surface: from its way, the points within `reach` steps whose surface stands within `rise` metres of the way's
    own level there (the level smoothed along the way)"""
    H, W = dsm.shape
    lv = np.array([dsm[p] for p in way])
    k = np.exp(-0.5 * (np.arange(-15, 16) / 6.0) ** 2)
    k /= k.sum()
    lv = np.convolve(np.pad(lv, 15, mode='edge'), k, 'valid')
    level = np.full(dsm.shape, np.nan)
    for (y, x), v in zip(way, lv):
        y0, y1, x0, x1 = max(0, y - reach), min(H, y + reach + 1), max(0, x - reach), min(W, x + reach + 1)
        blk = level[y0:y1, x0:x1]
        np.copyto(blk, v, where=np.isnan(blk))
    band = np.zeros(dsm.shape, bool)
    for y, x in way:
        band[y, x] = True
    grow = band.copy()
    for _ in range(reach):
        p = np.pad(grow, 1)
        nxt = p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
        nxt &= ~np.isnan(level) & (dsm <= np.nan_to_num(level, nan=-1e9) + rise)
        if not (nxt & ~grow).any():
            break
        grow |= nxt
    return grow


# ───────── the whole ground ─────────
def build(cfg, path, debug=None, out_bin=None, manifest=None):  # path: one file or a list of files of one grid
    """cfg: id, battleId, name, bbox, origin (lat, lng), tileTitle, marks (texts), method (lines), river (optional: way in and out
    as (lat, lng), and its name), base (optional: metres the heights are stored above; else ten metres under the lowest point).
    Writes the ground's two files and its entry of the manifest (out_bin and manifest only for tests)."""
    out_bin = pathlib.Path(out_bin) if out_bin else OUT_BIN
    T = borodino_tools()
    paths = [path] if isinstance(path, (str, pathlib.Path)) else list(path)
    z, geo, ok, shas = mosaic(paths, cfg.get('min_valid', -1e9))
    sha = shas[0] if len(shas) == 1 else ','.join(shas)
    box = covered_box(ok, geo, cfg['bbox'])
    short = [round(a - b, 4) for a, b in zip(box, cfg['bbox'])]
    if any(abs(v) > 0.0005 for v in short):
        print('warning: the files cover only %s of the wanted box %s' % (tuple(round(v, 5) for v in box), cfg['bbox']))
    dsm, north, west = cut_box(z, geo, box)
    lat0 = cfg['origin'][0]
    dy = R_EARTH * math.pi / 180 * geo['dlat']
    dx = R_EARTH * math.pi / 180 * geo['dlng'] * math.cos(math.radians(lat0))
    wet = T.water(dsm)                                   # still water: lakes, reservoirs, ponds of 300 points and more
    if cfg.get('channel'):
        # a river between embankments: bridges and quays break the dead-flat test, so the channel is also taken by its level —
        # surface within `channel` metres of the flat water's median level, in bodies of 300 points and more (the canal comes with it)
        level = float(np.median(dsm[wet])) if wet.any() else float(dsm.min())
        low = dsm < level + cfg['channel']
        lab, sizes = T.components(low)
        wet |= (sizes >= 300)[lab] & low
    way = []
    if cfg.get('river'):
        rv = cfg['river']
        def at(end):
            if isinstance(end, str):                     # the lowest point of that edge of the box (smoothed along it)
                return edge_low(dsm, end)
            r = int(round((north - end[0]) / geo['dlat'])); c = int(round((end[1] - west) / geo['dlng']))
            return (min(max(r, 0), dsm.shape[0] - 1), min(max(c, 0), dsm.shape[1] - 1))
        way = river_way(dsm, at(rv['in']), at(rv['out']))
        wet |= river_band(dsm, way, rv.get('rise', 0.6), rv.get('reach', 6))
    m, rough = T.cover(dsm, wet)
    g, c, band, steps, where = T.take_off(dsm, m, wet, dx, dy)
    if cfg.get('urban'):
        g, m = urban_ground(g, m, wet, cfg['urban'])
    line, size, km2, down = T.streams(g, wet, dx * dy)
    courses = T.trace(line, size, down, wet)
    H, W = g.shape
    base = float(cfg['base']) if 'base' in cfg else float(10 * math.floor((g.min() - 5) / 10))
    cm = np.round((g - base) * 100)
    if cm.min() < 0 or cm.max() > 65535:
        raise SystemExit('heights out of range')
    ground = cm.astype('<u2')
    marks = (m.astype(np.uint8) * 1) | (band.astype(np.uint8) * 2) | (wet.astype(np.uint8) * 4) | (line.astype(np.uint8) * 8) | (size << 4)
    out_bin.mkdir(parents=True, exist_ok=True)
    gid = cfg['id']
    ground_png = GF.write(out_bin / ('%s-ground.png' % gid), [('heights', ground.reshape(H, W).astype(np.uint16)), ('marks', marks.astype(np.uint8))],
                          {'what': GROUND_WHAT})
    (out_bin / ('%s-ground.json' % gid)).unlink(missing_ok=True)
    streams_json = json.dumps({'unit': 'grid points (column, row)', 'lines': courses,
                               **({'river': {'name': cfg['river']['name'], 'p': [v for y, x in way for v in (int(x), int(y))]}} if way else {})},
                              separators=(',', ':'))
    (out_bin / ('%s-streams.json' % gid)).write_text(streams_json + '\n')
    land = ~wet
    tile, url = tile_name(*cfg['origin'])
    urls = getattr(mosaic, 'tiles', [url])
    entry = {
        'battleId': cfg['battleId'],
        'name': cfg['name'],
        'files': {'ground': 'field/%s-ground.png' % gid, 'streams': 'field/%s-streams.json' % gid},
        'grid': {'cols': W, 'rows': H, 'north': round(north, 9), 'west': round(west, 9), 'stepLat': geo['dlat'], 'stepLng': geo['dlng'],
                 'pixel': 'point', 'cellMetres': [round(dx, 3), round(dy, 3)]},
        'origin': {'lat': cfg['origin'][0], 'lng': cfg['origin'][1]},
        'bbox': [round(v, 6) for v in box], 'bboxWanted': list(cfg['bbox']),
        'heights': {'base': base, 'unit': 0.01, 'encoding': GROUND_ENCODING,
                    'min': round(float(g.min()), 2), 'max': round(float(g.max()), 2), 'datum': 'над уровнем моря, по геоиду модели Copernicus DEM'},
        'marks': cfg['marks'],
        'stats': {
            'coverShare': round(float(m[land].mean()), 3), 'waterShare': round(float(wet.mean()), 3),
            'stepMedian': round(float(np.median(steps)), 1) if len(steps) else None,
            'stepIQR': [round(float(np.percentile(steps, 25)), 1), round(float(np.percentile(steps, 75)), 1)] if len(steps) else None,
            'stepSamples': int(len(steps)), 'streamKm2': STREAM_KM2,
        },
        'source': {
            'title': 'Copernicus DEM GLO-30 (Copernicus WorldDEM-30), %s' % cfg['tileTitle'],
            'author': 'DLR e.V., Airbus Defence and Space GmbH; Европейский союз и ЕКА (программа Copernicus)',
            'kind': 'набор картографических данных', 'url': url, **({'urls': urls} if len(urls) > 1 else {}), 'licence': LICENCE_URL, 'sha256': sha,
            'file': ('тайл целиком' if geo['cols'] >= 1200 and geo['rows'] >= 3600 else 'вырезка тайла той же сетки (без пересчёта)')
                    + ('' if all(abs(v) <= 0.0005 for v in short) else '; часть рамки — в соседнем тайле, его данных нет: поле обрезано по краю тайла'),
            'notice': NOTICE, 'disclaimer': DISCLAIMER,
            'what': 'цифровая модель поверхности (радар TanDEM-X, съёмка 2010–2015 гг.): в лесах и городе — верх крон и крыш',
        },
        'method': cfg['method'],
        'voice': bool(cfg.get('voice', False)),   # no narrator's recordings for this ground unless its script says so
        **({'door': False} if cfg.get('door') is False else {}),   # no door from the film's titles onto this ground (it opens from its plan and by its link)
        'sha256': {'heights': hashlib.sha256(ground.tobytes()).hexdigest(), 'marks': hashlib.sha256(marks.astype(np.uint8).tobytes()).hexdigest(),
                   'ground': hashlib.sha256(ground_png).hexdigest(),
                   'streams': hashlib.sha256((streams_json + '\n').encode()).hexdigest()},
    }
    merge_manifest(entry, manifest)
    print('%s: ground %d×%d, %.1f–%.1f m (base %.0f); cover %.1f%% of land, water %.1f%%; crown step median %s m from %d samples; '
          'watercourses %d lines%s' % (gid, W, H, g.min(), g.max(), base, m[land].mean() * 100, wet.mean() * 100,
                                       entry['stats']['stepMedian'], len(steps), len(courses), '; river way %d points' % len(way) if way else ''))
    if debug:
        T.dump(pathlib.Path(debug), dsm, g, m, c, wet, band, line, km2, rough, where, dx, dy)
    return entry


GENERATED = 'by tools/terrain_borodino.py and tools/terrain_<ground>.py from the Copernicus DEM GLO-30; do not edit'


# what other tools write into a ground's entry, kept when the ground is surveyed again: the places a painter's camera is set by
# (tools/plan_paris.py) and the files beside the ground they make (files.life: tools/gen_life_1812.py)
KEPT, KEPT_FILES = ('anchors',), ('life',)


def merge_manifest(entry, path=None):
    """the ground's entry takes the place of its earlier one (or goes last), keeping what other tools wrote into it (KEPT,
    KEPT_FILES); the others stay as they were, Borodino first"""
    path = pathlib.Path(path) if path else MANIFEST
    man = json.loads(path.read_text(encoding='utf-8')) if path.exists() else {'grounds': []}
    grounds = man.get('grounds', [])
    k = next((i for i, g in enumerate(grounds) if g.get('battleId') == entry['battleId']), None)
    if k is None:
        grounds.append(entry)
    else:
        old = grounds[k]
        entry = {**entry, 'files': dict(entry['files'])}
        for key in KEPT:
            if key in old and key not in entry: entry[key] = old[key]
        for key in KEPT_FILES:
            if key in old.get('files', {}) and key not in entry['files']: entry['files'][key] = old['files'][key]
        grounds[k] = entry
    path.write_text(json.dumps({'_generated': GENERATED, 'grounds': grounds}, ensure_ascii=False, indent=1) + '\n')


def repack(gid, manifest=None, out_bin=None):
    """a ground's older JSON (heights and marks in base64) written again as its grid file; the bytes are checked against the
    manifest's hashes before the JSON goes, and the manifest's entry names the new file"""
    path = pathlib.Path(manifest) if manifest else MANIFEST
    out_bin = pathlib.Path(out_bin) if out_bin else OUT_BIN
    man = json.loads(path.read_text(encoding='utf-8'))
    entry = next(g for g in man['grounds'] if g['files']['ground'] in ('field/%s-ground.json' % gid, 'field/%s-ground.png' % gid))
    old = out_bin / ('%s-ground.json' % gid)
    if not old.exists():
        print('%s: no older JSON, nothing to repack' % gid)
        return entry
    d = json.loads(old.read_text())
    rows, cols = entry['grid']['rows'], entry['grid']['cols']
    h, m = base64.b64decode(d['heights']), base64.b64decode(d['marks'])
    if hashlib.sha256(h).hexdigest() != entry['sha256']['heights'] or hashlib.sha256(m).hexdigest() != entry['sha256']['marks']:
        raise SystemExit('%s: the JSON does not match the manifest\'s hashes' % gid)
    heights = np.frombuffer(h, '<u2').reshape(rows, cols).astype(np.uint16)
    marks = np.frombuffer(m, np.uint8).reshape(rows, cols)
    png = GF.write(out_bin / ('%s-ground.png' % gid), [('heights', heights), ('marks', marks)], {'what': GROUND_WHAT})
    _, back = GF.read(out_bin / ('%s-ground.png' % gid))
    if not (np.array_equal(back['heights'], heights) and np.array_equal(back['marks'], marks)):
        raise SystemExit('%s: the grid file does not read back' % gid)
    entry['files']['ground'] = 'field/%s-ground.png' % gid
    entry['heights']['encoding'] = GROUND_ENCODING
    entry['sha256']['ground'] = hashlib.sha256(png).hexdigest()
    old.unlink()
    merge_manifest(entry, path)
    print('%s: %d KB of JSON → %d KB grid file' % (gid, len(json.dumps(d)) // 1024, len(png) // 1024))
    return entry


def main(cfg, argv):
    if not argv or argv[0].startswith('-'):
        tile, url = tile_name(*cfg['origin'])
        raise SystemExit('usage: python3 -I tools/terrain_%s.py <%s.tif or a cut-out of it covering BBOX %s> [--debug DIR]\n'
                         'the tile: %s' % (cfg['id'], tile, cfg['bbox'], url))
    debug = argv[argv.index('--debug') + 1] if '--debug' in argv else None
    files = [a for i, a in enumerate(argv) if not a.startswith('--') and not (i and argv[i - 1] == '--debug')]
    build(cfg, files, debug)


if __name__ == '__main__':
    import sys
    args = sys.argv[1:]
    if not args or args[0] != '--repack':
        raise SystemExit('usage: python3 -I tools/terrain_dem.py --repack [id …]   (a ground is built by tools/terrain_<id>.py)')
    ids = args[1:] or [g['files']['ground'].split('/')[-1].rsplit('-ground.', 1)[0] for g in json.loads(MANIFEST.read_text(encoding='utf-8'))['grounds']]
    for gid in ids:
        repack(gid)

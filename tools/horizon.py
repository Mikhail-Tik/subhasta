#!/usr/bin/env python3
"""tools/horizon.py — the far land round a measured ground: the relief out to ≈ 40 km, so the field runs to the horizon and the
square of the 1:1 relief is not read as a square.

    python3 -I tools/horizon.py [id …]          (default: every ground whose wide file is in /home/claude/terrain-src)

Reads /home/claude/terrain-src/wide-<id>-3arcsec.tif — Copernicus DEM GLO-30 cut out and averaged to 3″ (≈ 90 m), ±0.4° of latitude
and ±0.65° of longitude round the field (made with gdal; the file's sha256 goes into the output) — and writes
docs/img/relief/field/<id>-far.png beside the page, a grid file (tools/gridfile.py): two grids of the same land, a near one at 6″
(≈ 185 m; ±0.12°, ±0.2°) and a far one at 12″ (≈ 370 m; the whole file), each a layer of heights (`near.h`, `far.h`: over `base` in
half metres, 14 bits) and a layer of classes (`near.c`, `far.c`: a byte); the other lines (where the grids stand, the source, the
note) are the file's header. `python3 -I tools/horizon.py --repack [id …]` writes it again from an older <id>-far.json (each point a
height and a class in 16 bits, base64), checks the read-back and takes the JSON away.

The classes are read off the surface model itself, there is no cover map for these distances in the package:
  2 water — where the model is flat as a mirror (3 × 3 points within 0.1 m) over at least 30 points (≈ 25 ha): today's rivers, lakes,
            reservoirs and sea;
  1 wood  — where the surface stands over 6 m above the ground under it (a grey opening of 5 × 5 points, ≈ 450 m): today's canopy;
            taken as the wood of the reconstruction, as the measured square does (field3d/cover.ts). Not on a city's ground within
            its radius (there it is today's buildings);
  3 built — the same bump within a city's radius: today's town, drawn as neutral land, not as wood;
  0 land  — the rest: fields and meadows of a neutral tone (a reconstruction; the classes of 1812 are not known there).
The height is the surface on wood (its canopy stands on the horizon), the ground under the buildings elsewhere (the opening,
smoothed), the water's own level on water. The Earth's
curve is added on the page (field3d/horizon.ts), as for the square.
"""
import base64, hashlib, importlib.util, json, math, os, sys
import numpy as np

_gf = importlib.util.spec_from_file_location('gridfile', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gridfile.py'))
GF = importlib.util.module_from_spec(_gf)
_gf.loader.exec_module(GF)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import terrain_dem as T  # noqa: E402

SRC = '/home/claude/terrain-src'
OUT = os.path.join(ROOT, 'docs', 'img', 'relief', 'field')
# a city's radius (km round the ground's origin) inside which a bump of the surface is today's town, not a wood
CITY_KM = {'moscow': 22.0, 'smolensk': 7.0, 'petersburg': 16.0, 'paris': 14.0}
ORIGIN = {'petersburg': (59.945, 30.32), 'paris': (48.86, 2.325)}       # the grounds still to be built (tools/terrain_dem.py)


def write_far(gid, out, grids):
    """the far land's grid file: `out` without its data, the grids as layers of heights (14 bits) and of classes (a byte)"""
    layers = []
    for name in ('near', 'far'):
        q = grids[name]
        layers += [('%s.h' % name, (q & 16383).astype(np.uint16)), ('%s.c' % name, (q >> 14).astype(np.uint8))]
    meta = {k: v for k, v in out.items() if k not in ('near', 'far')}
    meta.update({name: {**{k: v for k, v in out[name].items() if k not in ('data', 'sha256')},
                        'sha256': hashlib.sha256(grids[name].astype('<u2').tobytes()).hexdigest()} for name in ('near', 'far')})
    meta['format'] = 'chronoglobe far land v2 (grid file)'
    p = os.path.join(OUT, '%s-far.png' % gid)
    GF.write(p, layers, meta)
    _, back = GF.read(p)
    for name in ('near', 'far'):
        q = grids[name]
        if not (np.array_equal(back['%s.h' % name], q & 16383) and np.array_equal(back['%s.c' % name], q >> 14)):
            raise SystemExit('%s: the far grid file does not read back' % gid)
    old = os.path.join(OUT, '%s-far.json' % gid)
    if os.path.exists(old):
        os.remove(old)
    return p


def repack(ids):
    """older far files (JSON, base64) written again as grid files; a grid file already there is written again from itself
    (its header gains what a newer writer puts in it: the hash of each grid's points)"""
    for gid in ids or sorted({n.rsplit('-far.', 1)[0] for n in os.listdir(OUT) if n.endswith(('-far.json', '-far.png'))}):
        src = os.path.join(OUT, '%s-far.json' % gid)
        if not os.path.exists(src):
            png = os.path.join(OUT, '%s-far.png' % gid)
            if not os.path.exists(png):
                print('%s: no far land, nothing to repack' % gid)
                continue
            meta, lay = GF.read(png)
            grids = {name: lay['%s.h' % name] | (lay['%s.c' % name].astype(np.uint16) << 14) for name in ('near', 'far')}
            meta['format'] = 'chronoglobe far land v1'
            kb = os.path.getsize(png) // 1024
            write_far(gid, meta, grids)
            print('%s: grid file written again (%d KB → %d KB)' % (gid, kb, os.path.getsize(png) // 1024))
            continue
        out = json.load(open(src, encoding='utf-8'))
        grids = {name: np.frombuffer(base64.b64decode(out[name]['data']), '<u2').reshape(out[name]['rows'], out[name]['cols']).astype(np.uint16)
                 for name in ('near', 'far')}
        kb = os.path.getsize(src) // 1024
        p = write_far(gid, out, grids)
        print('%s: %d KB of JSON → %d KB grid file' % (gid, kb, os.path.getsize(p) // 1024))


def main() -> None:
    if sys.argv[1:2] == ['--repack']:
        repack(sys.argv[2:])
        return
    from scipy import ndimage
    man = {g['battleId']: g for g in json.load(open(os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812', 'grounds.generated.json'), encoding='utf-8'))['grounds']}
    ids = sys.argv[1:] or [n[5:-12] for n in sorted(os.listdir(SRC)) if n.startswith('wide-') and n.endswith('-3arcsec.tif')]
    for gid in ids:
        path = os.path.join(SRC, 'wide-%s-3arcsec.tif' % gid)
        z, geo, sha = T.read_geotiff(path)
        z = z.astype(np.float64)
        bad = ~np.isfinite(z) | (z < -100)
        if bad.any():                                   # a few no-data points (Moscow): the nearest good point's height
            idx = ndimage.distance_transform_edt(bad, return_distances=False, return_indices=True)
            z = z[tuple(idx)]
        # flat along a row and along a column of three points, over at least 30 points (≈ 25 ha): lakes, reservoirs, the sea, a wide river
        rx = ndimage.maximum_filter(z, (1, 3)) - ndimage.minimum_filter(z, (1, 3))
        ry = ndimage.maximum_filter(z, (3, 1)) - ndimage.minimum_filter(z, (3, 1))
        flat = (rx < 0.1) & (ry < 0.1)
        lab, n = ndimage.label(flat)
        size = ndimage.sum(flat, lab, np.arange(1, n + 1))
        water = np.isin(lab, 1 + np.nonzero(size >= 30)[0])
        under = ndimage.grey_opening(z, size=(5, 5))
        under = ndimage.gaussian_filter(under, 1.2)
        bump = z - under
        rows, cols = z.shape
        lat = geo['lat0'] - np.arange(rows) * geo['dlat']
        lng = geo['lng0'] + np.arange(cols) * geo['dlng']
        o = man[gid]['origin'] if gid in man else {'lat': ORIGIN[gid][0], 'lng': ORIGIN[gid][1]}
        kx, kz = 111.32 * math.cos(math.radians(o['lat'])), 110.57
        dist = np.hypot((lng[None, :] - o['lng']) * kx, (lat[:, None] - o['lat']) * kz)
        city = dist < CITY_KM.get(gid, 0.0)
        cls = np.zeros(z.shape, np.uint8)
        cover = (bump > 6.0) & ~water
        cls[cover & ~city] = 1
        cls[cover & city] = 3
        cls[water] = 2
        # the height: the water's level; a wood keeps its canopy (a far wood stands on the horizon as a wood); today's town and
        # lone bumps elsewhere are taken down to the ground under them
        h = np.where(water | (cls == 1), z, np.where(bump > 3.0, under, z))
        base = math.floor(float(h.min())) - 2

        def grid(step, lat_half, lng_half):
            """a grid of `step` file points a cell (block means of the height, the class most of the block has), within the half-widths"""
            r0 = max(0, int(round((geo['lat0'] - (o['lat'] + lat_half)) / geo['dlat'])))
            r1 = min(rows, int(round((geo['lat0'] - (o['lat'] - lat_half)) / geo['dlat'])) + 1)
            c0 = max(0, int(round((o['lng'] - lng_half - geo['lng0']) / geo['dlng'])))
            c1 = min(cols, int(round((o['lng'] + lng_half - geo['lng0']) / geo['dlng'])) + 1)
            r1 = r0 + (r1 - r0) // step * step; c1 = c0 + (c1 - c0) // step * step
            H = h[r0:r1, c0:c1].reshape((r1 - r0) // step, step, (c1 - c0) // step, step).mean((1, 3))
            C = cls[r0:r1, c0:c1].reshape((r1 - r0) // step, step, (c1 - c0) // step, step)
            counts = np.stack([(C == k).sum((1, 3)) for k in range(4)], -1)
            K = counts.argmax(-1).astype(np.uint16)
            K[(counts[..., 2] * 3 >= step * step) & (K != 2)] = 2          # a third of the block water: water (rivers are narrow)
            q = np.clip(np.round((H - base) / 0.5), 0, 16383).astype(np.uint16) | (K << 14)
            return {'north': round(float(geo['lat0'] - (r0 + (step - 1) / 2) * geo['dlat']), 7), 'west': round(float(geo['lng0'] + (c0 + (step - 1) / 2) * geo['dlng']), 7),
                    'stepLat': geo['dlat'] * step, 'stepLng': geo['dlng'] * step, 'rows': int(H.shape[0]), 'cols': int(H.shape[1]), 'q': q}
        near = grid(2, 0.12, 0.2)
        far = grid(4, 0.4, 0.65)
        share = {k: round(float((cls == i).mean()), 3) for i, k in enumerate(['land', 'wood', 'water', 'built'])}
        out = {
            'format': 'chronoglobe far land v1', 'id': gid, 'origin': o, 'base': base, 'unit': 0.5,
            'source': {'title': 'Copernicus DEM GLO-30 (WorldDEM-30)', 'what': 'вырезка ±0,4° широты и ±0,65° долготы, усреднение до 3″ (gdal)', 'sha256': sha,
                       'notice': 'produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.'},
            'classes': {'0': 'поля и луга — условный тон (реконструкция: покров 1812 г. здесь не известен)', '1': 'лес — сегодняшний полог по модели поверхности (реконструкция)',
                        '2': 'вода — где модель ровна, как зеркало (сегодняшние реки, озёра, водохранилища, море)', '3': 'сегодняшняя застройка — нейтральная земля'},
            'share': share,
            'note': ('За краем измеренного квадрата — рельеф Copernicus GLO-30, усреднённый до 3″ (≈ 90 м), до %d км от центра поля, с кривизной Земли. '
                     'Покров там прочитан с самой модели поверхности: вода — где она ровна, как зеркало (%d %%), лес — где поверхность на 6 м выше земли под ней '
                     '(сегодняшний полог, %d %%; реконструкция, как в квадрате), остальное — поля и луга условным тоном (реконструкция).%s')
                    % (round(min(0.4 * 110.57, 0.65 * kx)), round(share['water'] * 100), round(share['wood'] * 100),
                       ' Сегодняшний город (%d %%) нарисован нейтральной землёй.' % round(share['built'] * 100) if share['built'] > 0.001 else ''),
            'near': near, 'far': far,
        }
        os.makedirs(OUT, exist_ok=True)
        grids = {name: out[name].pop('q') for name in ('near', 'far')}
        p = write_far(gid, out, grids)
        print('%s: near %d×%d, far %d×%d; land %.0f %%, wood %.0f %%, water %.0f %%, built %.0f %%; %d KB' % (
            gid, near['cols'], near['rows'], far['cols'], far['rows'], share['land'] * 100, share['wood'] * 100, share['water'] * 100, share['built'] * 100, os.path.getsize(p) // 1024))


if __name__ == '__main__':
    main()

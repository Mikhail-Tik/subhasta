#!/usr/bin/env python3
"""tools/globe_tiles.py — the relief of ChronoGlobe's globe as a pyramid of pictures, read by the page as it needs them.

    python3 -I tools/globe_tiles.py

From the pictures already in docs/img/relief/ (relief-4k.jpg and ink-4k.jpg: Natural Earth's relief and its hillshade at 4096 × 2048,
and the atlas's hd/<col>_<row>.jpg: 1024 px for every 22.5°) it writes docs/img/relief/globe/:

  0.jpg            level 0, the whole earth for the first frame: the relief at 2048 × 1024 on top, the hillshade at 1024 × 512
                   under it (one picture, ≈ 260 KB)
  1/<c>_<r>.jpg    level 1, the whole earth at 4096 × 2048 in 32 tiles of 45° (c 0–7 from 180° W, r 0–3 from the north pole): the
                   relief's 512 × 512 on top, the hillshade's under it, each with a margin of 16 px taken from its neighbours
  2/<c>_<r>.jpg    level 2, the era's theatre at 16384 × 8192: the hd tiles of 22.5° that cover it (at most two by two, chosen as
                   globe/earth.ts chooses them), 1024 px each with a margin of 16 px from their neighbours; their hillshade is
                   their level-1 tile's

The margins let the page bake every tile alone (the bake reads a few pixels round each pixel: water, the rivers painted into the
relief, the hillshade) and still get the very pixels a bake of the whole picture would: no seam between tiles, and a tile's look
does not depend on which of its neighbours happen to be read. Each picture's stripes start on a multiple of 16 rows, so no JPEG
block straddles the relief and the hillshade. PIL and numpy; the same pictures give the same files.
"""
import json
import os

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'docs', 'img', 'relief')
OUT = os.path.join(SRC, 'globe')
ERAS = os.path.join(ROOT, 'chrono', 'src', 'data', 'eras')
M = 16               # the margin, px of the tile's own level
Q = {'0': 78, '1': 85, '2': 85}
HD_DEG = 22.5


def save(img, path, q):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, 'JPEG', quality=q, optimize=True, progressive=True)


def with_margin(src, x, y, w, h, m):
    """the box (x, y, w, h) of `src` with `m` px round it: across the date line the picture wraps, past a pole its edge row repeats"""
    W, H = src.size
    xs = np.arange(x - m, x + w + m) % W
    ys = np.clip(np.arange(y - m, y + h + m), 0, H - 1)
    return Image.fromarray(np.asarray(src)[np.ix_(ys, xs)])


def stack(top, bottom, width):
    """two pictures one under the other in one RGB picture (the lower one in grey), padded to `width`"""
    out = Image.new('RGB', (width, top.size[1] + bottom.size[1]))
    out.paste(top.convert('RGB'), (0, 0))
    out.paste(bottom.convert('RGB'), (0, top.size[1]))
    return out


def theatre_tiles():
    """the hd tiles of every cartridge's theatre: the chapters' and scenes' camera targets with 6° round them, and of the tiles they
    touch the run of at most two columns and two rows that covers most of it — closeTiles() in chrono/src/globe/earth.ts"""
    want = set()
    for era in sorted(os.listdir(ERAS)):
        chapters = os.path.join(ERAS, era, 'chapters')
        if not os.path.isdir(chapters):
            continue
        targets = []
        for f in sorted(os.listdir(chapters)):
            if f.endswith('.json'):
                c = json.load(open(os.path.join(chapters, f), encoding='utf-8'))
                targets.append(c['camera']['target'])
                targets += [b['camera']['target'] for b in c['narrativeBeats'] if b.get('camera')]
        if not targets:
            continue
        west, east = min(p['lng'] for p in targets) - 6, max(p['lng'] for p in targets) + 6
        south, north = min(p['lat'] for p in targets) - 6, max(p['lat'] for p in targets) + 6
        col = lambda v: min(15, max(0, int((v + 180) // HD_DEG)))
        row = lambda v: min(7, max(0, int((90 - v) // HD_DEG)))

        def pick(lo, hi, a, b, span):
            if hi - lo <= 1:
                return lo, hi
            cover = lambda k: max(0.0, min(span(k)[1], b) - max(span(k)[0], a))
            best = lo
            for i in range(lo + 1, hi):
                if cover(i) + cover(i + 1) > cover(best) + cover(best + 1) + 1e-9:
                    best = i
            return best, best + 1
        c0, c1 = pick(col(west), col(east), west, east, lambda k: (k * HD_DEG - 180, (k + 1) * HD_DEG - 180))
        r0, r1 = pick(row(north), row(south), south, north, lambda k: (90 - (k + 1) * HD_DEG, 90 - k * HD_DEG))
        want |= {(c, r) for c in range(c0, c1 + 1) for r in range(r0, r1 + 1)}
    return sorted(want)


def main():
    relief = Image.open(os.path.join(SRC, 'relief-4k.jpg')).convert('RGB')
    ink = Image.open(os.path.join(SRC, 'ink-4k.jpg')).convert('L')
    assert relief.size == (4096, 2048) and ink.size == (4096, 2048)
    written = []
    # level 0: the relief at 2048 × 1024 and the hillshade at 1024 × 512 under its left half
    top = relief.resize((2048, 1024), Image.LANCZOS)
    shade = ink.resize((1024, 512), Image.LANCZOS)
    p = os.path.join(OUT, '0.jpg')
    save(stack(top, shade, 2048), p, Q['0'])
    written.append(p)
    # level 1: 32 tiles of 45°, 512 px each, with their margins
    for c in range(8):
        for r in range(4):
            a = with_margin(relief, c * 512, r * 512, 512, 512, M)
            b = with_margin(ink, c * 512, r * 512, 512, 512, M)
            p = os.path.join(OUT, '1', '%d_%d.jpg' % (c, r))
            save(stack(a, b, a.size[0]), p, Q['1'])
            written.append(p)
    # level 2: the theatres' hd tiles, each from a mosaic of itself and its eight neighbours
    for c, r in theatre_tiles():
        rows = []
        for dr in (-1, 0, 1):
            cells = []
            for dc in (-1, 0, 1):
                rr = r + dr
                if 0 <= rr <= 7:
                    cells.append(np.asarray(Image.open(os.path.join(SRC, 'hd', '%d_%d.jpg' % ((c + dc) % 16, rr))).convert('RGB')))
                else:                                  # past a pole: the edge row of the tile itself, repeated
                    own = np.asarray(Image.open(os.path.join(SRC, 'hd', '%d_%d.jpg' % ((c + dc) % 16, r))).convert('RGB'))
                    cells.append(np.repeat(own[-1:] if dr > 0 else own[:1], 1024, axis=0))
            rows.append(np.concatenate(cells, axis=1))
        mosaic = np.concatenate(rows, axis=0)
        p = os.path.join(OUT, '2', '%d_%d.jpg' % (c, r))
        save(Image.fromarray(mosaic[1024 - M:2048 + M, 1024 - M:2048 + M]), p, Q['2'])
        written.append(p)
    total = sum(os.path.getsize(p) for p in written)
    print('globe tiles: level 0 %d KB; level 1 %d tiles, %d KB; level 2 %s, %d KB; %d KB in all' % (
        os.path.getsize(written[0]) // 1024, 32, sum(os.path.getsize(p) for p in written[1:33]) // 1024,
        ' '.join(os.path.basename(p)[:-4] for p in written[33:]), sum(os.path.getsize(p) for p in written[33:]) // 1024, total // 1024))


if __name__ == '__main__':
    main()

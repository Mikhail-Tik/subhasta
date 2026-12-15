"""tools/gridfile.py — a grid of a measured ground, one file a field and a level (chrono/src/field3d/gridfile.ts reads it).

The file is a PNG: 8-bit grey, its rows the layers' byte planes one under another (each plane as wide as its grid, the rest of
the row zeros), its header in an iTXt chunk named «chronoglobe» (JSON: every layer's name, type, rows and columns, and the file's
own lines — what the grid is, where it stands, on what source). A PNG because every host serves one, an artifact among them, and
its deflate is the browser's own; the page never draws it as a picture: it reads the bytes and the header itself.

A layer of 16-bit values (heights) is stored as the difference from its planar prediction (left + up - up-left), zig-zagged
(0, -1, 1, -2 → 0, 1, 2, 3), as two planes — low bytes, then high bytes; a layer of bytes (cover, water, classes) as it is.
Nothing is rounded: the values read back are the values written, so every picture drawn from them is the same picture.

    write(path, layers, meta)   layers: [(name, numpy 2-D uint16 or uint8 array)], meta: the header's other lines; returns the bytes
    read(path)                  -> (meta, {name: numpy array})
"""
import json
import pathlib
import struct
import zlib

import numpy as np

SIGNATURE = b'\x89PNG\r\n\x1a\n'
KEY = b'chronoglobe'


def _chunk(kind, data):
    return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data) & 0xFFFFFFFF)


def _residual(a):
    v = a.astype(np.int64)
    p = np.zeros_like(v)
    p[0, 1:] = v[0, :-1]
    p[1:, 0] = v[:-1, 0]
    p[1:, 1:] = v[1:, :-1] + v[:-1, 1:] - v[:-1, :-1]
    r = ((v - p + 0x8000) & 0xFFFF) - 0x8000                  # the difference as a signed 16-bit number
    return ((r << 1) ^ (r >> 63)) & 0xFFFF                     # zig-zag


def _restore(z):
    rows, cols = z.shape
    z = z.astype(np.int64)
    d = (z >> 1) ^ -(z & 1)
    v = np.zeros((rows, cols), dtype=np.int64)
    v[0] = np.cumsum(d[0]) & 0xFFFF
    for r in range(1, rows):                                   # a row from the one above: v[c] = d[c] + v[c-1] + up[c] - up[c-1]
        up = v[r - 1]
        g = d[r].copy()
        g[1:] += up[1:] - up[:-1]
        g[0] += up[0]
        v[r] = np.cumsum(g) & 0xFFFF
    return v.astype(np.uint16)


def write(path, layers, meta=None):
    head, planes = {'format': 'chronoglobe grid v1', 'layers': [], **(meta or {})}, []
    for name, a in layers:
        a = np.asarray(a)
        if a.ndim != 2:
            raise ValueError('%s: a layer is a 2-D grid' % name)
        if a.dtype == np.uint16:
            z = _residual(a)
            planes += [(z & 0xFF).astype(np.uint8), (z >> 8).astype(np.uint8)]
            head['layers'].append({'name': name, 'type': 'u16', 'rows': int(a.shape[0]), 'cols': int(a.shape[1]), 'code': 'planar-zigzag'})
        elif a.dtype == np.uint8:
            planes.append(a)
            head['layers'].append({'name': name, 'type': 'u8', 'rows': int(a.shape[0]), 'cols': int(a.shape[1])})
        else:
            raise ValueError('%s: uint16 or uint8 only, not %s' % (name, a.dtype))
    width = max(p.shape[1] for p in planes)
    canvas = np.concatenate([np.pad(p, ((0, 0), (0, width - p.shape[1]))) for p in planes])
    rows = np.concatenate([np.zeros((canvas.shape[0], 1), np.uint8), canvas], 1)   # each row: filter 0 (none), then its bytes
    text = json.dumps(head, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    data = (SIGNATURE + _chunk(b'IHDR', struct.pack('>IIBBBBB', width, canvas.shape[0], 8, 0, 0, 0, 0))
            + _chunk(b'iTXt', KEY + b'\x00\x00\x00' + b'\x00' + b'\x00' + text)
            + _chunk(b'IDAT', zlib.compress(rows.tobytes(), 9)) + _chunk(b'IEND', b''))
    pathlib.Path(path).write_bytes(data)
    return data


def read(path):
    data = pathlib.Path(path).read_bytes()
    if data[:8] != SIGNATURE:
        raise ValueError('%s: not a PNG' % path)
    at, head, idat, width, height = 8, None, [], 0, 0
    while at < len(data):
        n, kind = struct.unpack('>I4s', data[at:at + 8])
        body = data[at + 8:at + 8 + n]
        if kind == b'IHDR':
            width, height, depth, colour = struct.unpack('>IIBB', body[:10])
            if depth != 8 or colour != 0:
                raise ValueError('%s: not an 8-bit grey grid' % path)
        elif kind == b'iTXt' and body.startswith(KEY + b'\x00'):
            head = json.loads(body[len(KEY) + 5:].decode('utf-8'))
        elif kind == b'IDAT':
            idat.append(body)
        at += 12 + n
    if head is None:
        raise ValueError('%s: no chronoglobe header' % path)
    raw = np.frombuffer(zlib.decompress(b''.join(idat)), np.uint8).reshape(height, width + 1)
    if raw[:, 0].any():
        raise ValueError('%s: a row with a filter other than none' % path)
    canvas, out, row = raw[:, 1:], {}, 0
    for lay in head['layers']:
        r, c = lay['rows'], lay['cols']
        if lay['type'] == 'u16':
            lo, hi = canvas[row:row + r, :c].astype(np.uint16), canvas[row + r:row + 2 * r, :c].astype(np.uint16)
            out[lay['name']] = _restore(lo | (hi << 8))
            row += 2 * r
        else:
            out[lay['name']] = canvas[row:row + r, :c].copy()
            row += r
    return {k: v for k, v in head.items() if k != 'layers'}, out

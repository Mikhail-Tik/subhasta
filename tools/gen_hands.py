#!/usr/bin/env python3
"""tools/gen_hands.py — the viewer's own hands (BOARD F-44): one pair for the whole project.

The hands are those of the courier (branch codex/astra-g1, chrono/src/field3d/courier/camp.glb) and of the bench of Lomonosov's
laboratory (claude/lomonosov-1, tools/lomonosov/hands.py): the MakeHuman HM08 mesh with a MakeHuman «Skins 02» skin, both CC0
(chrono/LICENSES.md). This takes the right hand out of that file — the mesh with its seventeen bones (forearm, wrist, three joints
of each finger), their weights, and the part of the skin's colour and relief that lies on it — and writes
chrono/src/field3d/shared/hands.generated.json. The left hand is the right one mirrored (field3d/shared/hands.ts).

    git show origin/codex/astra-g1:chrono/src/field3d/courier/camp.glb > /tmp/camp.glb
    python3 -I tools/gen_hands.py /tmp/camp.glb

The generated file is not edited by hand. Needs numpy and Pillow with WebP.
"""
import base64
import io
import json
import struct
import sys
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'chrono' / 'src' / 'field3d' / 'shared' / 'hands.generated.json'
BONES = ['armR', 'handR'] + ['d%d%dR' % (f, k) for f in range(1, 6) for k in range(1, 4)]
PARENT = {'armR': None, 'handR': 'armR', **{'d%d1R' % f: 'handR' for f in range(1, 6)},
          **{'d%d%dR' % (f, k): 'd%d%dR' % (f, k - 1) for f in range(1, 6) for k in (2, 3)}}
CT = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
ATLAS = 512


def main(path: str) -> None:
    blob = open(path, 'rb').read()
    assert blob[:4] == b'glTF', 'not a .glb'
    clen, = struct.unpack('<I', blob[12:16])
    doc = json.loads(blob[20:20 + clen])
    bin0 = 20 + clen + 8
    views, accs = doc['bufferViews'], doc['accessors']

    def get(i: int) -> np.ndarray:
        a = accs[i]
        v = views[a['bufferView']]
        t, _ = CT[a['componentType']]
        n = NC[a['type']]
        off = bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.frombuffer(blob, dtype=np.dtype('<' + t), count=a['count'] * n, offset=off).reshape(a['count'], n)

    def picture(name: str) -> Image.Image:
        im = next(i for i in doc['images'] if i.get('name') == name)
        v = views[im['bufferView']]
        o = bin0 + v.get('byteOffset', 0)
        return Image.open(io.BytesIO(blob[o:o + v['byteLength']]))

    mesh = next(m for m in doc['meshes'] if m['name'] == 'Hands')['primitives'][0]
    att = mesh['attributes']
    pos, nor, uv = get(att['POSITION']).astype(np.float64), get(att['NORMAL']).astype(np.float64), get(att['TEXCOORD_0']).astype(np.float64)
    jo, we, idx = get(att['JOINTS_0']).astype(np.int64), get(att['WEIGHTS_0']).astype(np.float64), get(mesh['indices']).reshape(-1, 3).astype(np.int64)
    skin = doc['skins'][0]
    names = [doc['nodes'][n].get('name') for n in skin['joints']]
    ibm = get(skin['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1).astype(np.float64)

    # the right hand: the vertices whose strongest bone is one of the right side
    right = np.array([names[jo[i][int(np.argmax(we[i]))]].endswith('R') for i in range(len(pos))])
    keep = np.nonzero(right)[0]
    renum = -np.ones(len(pos), dtype=np.int64)
    renum[keep] = np.arange(len(keep))
    tris = idx[right[idx].all(axis=1)]
    assert len(tris) * 3 == right[idx].any(axis=1).sum() * 3, 'a triangle lies across both hands'
    tris = renum[tris]
    pos, nor, uv, jo, we = pos[keep], nor[keep], uv[keep], jo[keep], we[keep]

    # the bones, renumbered; every weight of a right-hand vertex must be on one of them
    slot = {names.index(b): k for k, b in enumerate(BONES)}
    for i in range(len(pos)):
        for c in range(4):
            if we[i, c] > 0:
                assert jo[i, c] in slot, 'a weight on a bone that is not of the right hand: ' + names[jo[i, c]]
                jo[i, c] = slot[jo[i, c]]
            else:
                jo[i, c] = 0
    we = we / we.sum(axis=1, keepdims=True)
    w8 = np.round(we * 255).astype(np.int64)
    w8[np.arange(len(w8)), np.argmax(w8, axis=1)] += 255 - w8.sum(axis=1)   # each row sums to 255 exactly
    rest = [np.linalg.inv(ibm[names.index(b)]) for b in BONES]             # each bone at rest, in the mesh's own space

    # the skin: the hand's island of the picture and the strip of the wrist, side by side on one small sheet
    colour, relief = picture('light').convert('RGB'), picture('skinN').convert('RGB')
    wrist = uv[:, 1] < 0.5
    regions = []
    for sel, at in ((~wrist, (0, 0)), (wrist, None)):
        u0, v0 = uv[sel].min(axis=0) - 0.004
        u1, v1 = uv[sel].max(axis=0) + 0.004
        regions.append([sel, u0, v0, u1, v1, at])
    scale = (ATLAS - 2) / max(regions[0][3] - regions[0][1], (regions[0][4] - regions[0][2]))
    scale = min(scale, (ATLAS - 2) / ((regions[0][3] - regions[0][1]) + (regions[1][3] - regions[1][1]) + 0.004))
    sheet, bump = Image.new('RGB', (ATLAS, ATLAS), (214, 168, 140)), Image.new('RGB', (ATLAS, ATLAS), (128, 128, 255))
    out_uv = np.zeros_like(uv)
    x = 0
    for sel, u0, v0, u1, v1, _ in regions:
        w, h = int(round((u1 - u0) * scale)), int(round((v1 - v0) * scale))
        for src, dst in ((colour, sheet), (relief, bump)):
            W, H = src.size
            dst.paste(src.crop((int(u0 * W), int(v0 * H), int(u1 * W), int(v1 * H))).resize((w, h), Image.LANCZOS), (x, 0))
        out_uv[sel, 0] = (x + (uv[sel, 0] - u0) / (u1 - u0) * w) / ATLAS
        out_uv[sel, 1] = ((uv[sel, 1] - v0) / (v1 - v0) * h) / ATLAS
        x += w + 2
    assert x <= ATLAS + 2

    def webp(im: Image.Image, q: int) -> str:
        f = io.BytesIO()
        im.save(f, 'WEBP', quality=q, method=6)
        return 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()

    lo, hi = pos.min(axis=0), pos.max(axis=0)
    q = np.round((pos - lo) / (hi - lo) * 65535).astype('<u2')
    n8 = np.clip(np.round(nor / np.linalg.norm(nor, axis=1, keepdims=True) * 127), -127, 127).astype('i1')
    uv16 = np.round(np.clip(out_uv, 0, 1) * 65535).astype('<u2')
    b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
    data = {
        'about': 'The right hand of the project (BOARD F-44): MakeHuman HM08 with a MakeHuman «Skins 02» skin, CC0 (chrono/LICENSES.md); taken from the courier\'s model by tools/gen_hands.py. Not edited by hand.',
        'vertices': int(len(pos)), 'triangles': int(len(tris)),
        'box': [[round(float(v), 5) for v in lo], [round(float(v), 5) for v in hi]],
        'bones': [{'name': b[:-1], 'parent': (BONES.index(PARENT[b]) if PARENT[b] else -1), 'rest': [round(float(v), 6) for v in rest[k].T.reshape(-1)]} for k, b in enumerate(BONES)],
        'position': b64(q), 'normal': b64(n8), 'uv': b64(uv16), 'bone': b64(jo.astype('u1')), 'weight': b64(w8.astype('u1')), 'index': b64(tris.astype('<u2')),
        'colour': webp(sheet, 84), 'relief': webp(bump, 80),
    }
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(f'{OUT.name}: {len(pos)} vertices, {len(tris)} triangles, {len(BONES)} bones, {OUT.stat().st_size // 1024} KB')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])

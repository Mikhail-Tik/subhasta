"""Модели гонца для быстрого входа. Источник прежний: bay.glb, camp.glb, march.glb рядом со сценой, их никто не меняет.

    python3 -I tools/courier-pack.py          нужны numpy и Pillow (webp)

riders.gz  три модели и ткани в половину стороны: всё, что нужно первому кадру.
maps.gz    ткани в полный размер, байт в байт из camp.glb. Сцена берёт их после первого кадра и только на большом экране.
Место вершины округлено до 1/16384 м, наклон до 1/511, ткань до 1/8192, вес и цвет до байта. Порядок вершин и треугольников
не меняется: на нём стоят швы и отбор кусков. Читает cavalry.ts, сверяет tests/courier-touch.test.ts."""
import gzip, io, json, struct, subprocess
from pathlib import Path
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent.parent / 'src/field3d/courier'
KIND = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
WIDTH = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
STEP = {'POSITION': 16384, 'NORMAL': 511, 'TEXCOORD_0': 8192, 'COLOR_0': 1 / 257, 'WEIGHTS_0': 255, 'JOINTS_0': 1}

def zigzag(x):
    d = np.diff(x, axis=0, prepend=np.zeros((1, x.shape[1]), np.int64)).astype(np.int32)
    return ((d << 1) ^ (d >> 31)).astype(np.uint32)

def model(name, body):
    data = (HERE / name).read_bytes()
    size = struct.unpack_from('<I', data, 12)[0]
    j = json.loads(data[20:20 + size]); start = 28 + size
    role = {}
    for m in j['meshes']:
        for p in m['primitives']:
            for k, i in p['attributes'].items(): role[i] = k
            role[p['indices']] = 'index'
    views = []
    for i, a in enumerate(j['accessors']):
        v = j['bufferViews'][a['bufferView']]
        assert 'byteStride' not in v and 'sparse' not in a
        n = WIDTH[a['type']]
        x = np.frombuffer(data, KIND[a['componentType']], a['count'] * n, start + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, n)
        k = role.get(i)
        if k is None:
            views.append([0, 0]); body.append(x.astype('<f4').tobytes()); assert a['componentType'] == 5126; continue
        step = STEP.get(k, 1)
        z = zigzag(np.round(x.astype(np.float64) * step).astype(np.int64))
        planes = max(1, (int(z.max()).bit_length() + 7) // 8)
        # one run of bytes for every byte of every component: alike beside alike
        for c in range(n):
            b = z[:, c].astype('<u4').view(np.uint8).reshape(-1, 4)
            for q in range(planes): body.append(b[:, q].tobytes())
        views.append([planes, step])
    for key in ('images', 'textures', 'samplers', 'bufferViews', 'buffers', 'extensionsUsed', 'extensionsRequired'): j.pop(key, None)
    j['materials'] = [{'name': m.get('name', '')} for m in j.get('materials', [])]
    return {'gltf': j, 'views': views}

def light(name, share, error, body):
    # the same vertices under fewer faces: telephones take these instead
    text = subprocess.run(['node', str(HERE.parents[2] / 'tools/courier-light.mjs'), str(HERE / name), str(share), str(error)],
        stdout=subprocess.PIPE, check=True, cwd=HERE.parents[2]).stdout
    out = []
    for mesh, index in json.loads(text).items():
        z = zigzag(np.array(index, np.int64).reshape(-1, 1))[:, 0]
        for q in range(3): body.append(z.astype('<u4').view(np.uint8).reshape(-1, 4)[:, q].tobytes())
        out.append([mesh, len(index)])
    return out

def pictures():
    data = (HERE / 'camp.glb').read_bytes()
    size = struct.unpack_from('<I', data, 12)[0]
    j = json.loads(data[20:20 + size]); start = 28 + size
    for im in j['images']:
        v = j['bufferViews'][im['bufferView']]; o = start + v.get('byteOffset', 0)
        yield im['name'], data[o:o + v['byteLength']]

def half(raw):
    im = Image.open(io.BytesIO(raw)); out = io.BytesIO()
    im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(out, 'webp', quality=86, method=6)
    return out.getvalue()

def write(name, head, body):
    text = json.dumps(head, separators=(',', ':'), ensure_ascii=False).encode()
    raw = b'CGR1' + struct.pack('<I', len(text)) + text + b''.join(body)
    (HERE / name).write_bytes(gzip.compress(raw, 9, mtime=0))
    print(name, len(raw), '→', (HERE / name).stat().st_size)

body = []
head = {'models': [model(n, body) for n in ('bay.glb', 'camp.glb', 'march.glb')]}
head['light'] = [light('bay.glb', .3, .0022, body), light('camp.glb', .3, .0011, body), []]
small = [(n, half(b)) for n, b in pictures()]
head['maps'] = [[n, len(b)] for n, b in small]
write('riders.gz', head, body + [b for _, b in small])
full = list(pictures())
write('maps.gz', {'models': [], 'light': [], 'maps': [[n, len(b)] for n, b in full]}, [b for _, b in full])

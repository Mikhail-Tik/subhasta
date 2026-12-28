#!/usr/bin/env python3
"""tools/gen_skin.py — the skin of the detailed heads near by (board P-16).

MakeHuman's skins (Skins 02, CC0 1.0) are painted on its base mesh's own sheet. The heads near by are cut out of that mesh, so each of
their points has its place on the sheet (tools/gen_heads.py writes it, `uv`, for the head's island `ISLAND`). This cuts that island out
of one painted skin and writes two pictures beside the code:

  chrono/src/field3d/room/skin/tone.webp  how the skin's tone goes up and down about its own mean, small things only (the pores, the
                                          freckles, the blotches, the fine lines): a person's own tone, cheeks and lips stay ours;
                                          stored as the ratio × 0.5, so 128 is no change
  chrono/src/field3d/room/skin/bump.webp  the skin's fine relief, a normal map made from the same small things of its brightness

The painted skin: "Light Skin Male Freckles" by MargaretToigo, out of the courier's model (chrono/src/field3d/courier/camp.glb, Astra's
lane G, where the pack's maps are listed in chrono/LICENSES.md). Its colour is not used as it is: only its small things, about a
person's own tone. Usage: python3 tools/gen_skin.py [camp.glb]   Do not edit the output by hand.
"""
import io, json, os, struct, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'chrono', 'src', 'field3d', 'room', 'skin')
HEADS = os.path.join(HERE, '..', 'chrono', 'src', 'field3d', 'room', 'heads.generated.json')
GLB = os.path.join(HERE, '..', 'chrono', 'src', 'field3d', 'courier', 'camp.glb')
BRANCH = 'origin/codex/astra-g1:chrono/src/field3d/courier/camp.glb'
PAINT = 'light'

def glb_bytes(path):
    if path and os.path.exists(path): return open(path, 'rb').read()
    # the courier's model is still on its own branch: read it from git
    return subprocess.run(['git', 'show', BRANCH], cwd=HERE, check=True, capture_output=True).stdout

def image_of(glb, name):
    n = struct.unpack('<I', glb[12:16])[0]; j = json.loads(glb[20:20 + n])
    off = 20 + n; m = struct.unpack('<I', glb[off:off + 4])[0]; bin_ = glb[off + 8:off + 8 + m]
    for im in j['images']:
        if im.get('name') == name:
            v = j['bufferViews'][im['bufferView']]; o = v.get('byteOffset', 0)
            return Image.open(io.BytesIO(bin_[o:o + v['byteLength']])).convert('RGB')
    raise SystemExit('no picture %r in the model' % name)

def blur(a, sigma):
    """a gaussian blur of a float picture (H, W, C) by its rows and columns"""
    r = int(3 * sigma); x = np.arange(-r, r + 1); k = np.exp(-x * x / (2 * sigma * sigma)); k /= k.sum()
    out = a
    for axis in (0, 1):
        pad = [(0, 0)] * a.ndim; pad[axis] = (r, r)
        p = np.pad(out, pad, mode='edge'); acc = np.zeros_like(out)
        for i, w in enumerate(k):
            sl = [slice(None)] * a.ndim; sl[axis] = slice(i, i + out.shape[axis]); acc += w * p[tuple(sl)]
        out = acc
    return out

def main():
    glb = glb_bytes(sys.argv[1] if len(sys.argv) > 1 else GLB)
    paint = image_of(glb, PAINT)
    W, H = paint.size
    heads = json.load(open(HEADS)); uv = heads['uv']; u0, u1, v0, v1 = uv['island']
    x0, x1, y0, y1 = round(u0 * W), round(u1 * W), round((1 - v1) * H), round((1 - v0) * H)
    crop = paint.crop((x0, y0, x1, y1)); cw, ch = crop.size
    # where the head lies on the island: its triangles, drawn as a mask, so that the blur does not take in the sheet's empty ground
    import base64
    P = struct.unpack('<%dH' % (len(base64.b64decode(uv['point'])) // 2), base64.b64decode(uv['point']))
    T = struct.unpack('<%dH' % (len(base64.b64decode(heads['tris'])) // 2), base64.b64decode(heads['tris']))
    sb = base64.b64decode(uv['seam']); S = struct.unpack('<%dH' % (len(sb) // 2), sb); seam = {S[k]: (S[k + 1], S[k + 2]) for k in range(0, len(S), 3)}
    mask = Image.new('L', (cw, ch), 0); d = ImageDraw.Draw(mask)
    for t in range(0, len(T), 3):
        pts = []
        for k in range(3):
            q = seam.get(t + k, (P[2 * T[t + k]], P[2 * T[t + k] + 1]))
            if q[0] == 65535: break
            pts.append((q[0] / 65534 * cw, (1 - q[1] / 65534) * ch))
        if len(pts) == 3: d.polygon(pts, fill=255)
    m = blur(np.asarray(mask, np.float32)[..., None] / 255, 2.0)
    a = np.asarray(crop, np.float32) / 255
    lin = a ** 2.2
    # the tone: the small things only (about 1 cm and less on a face), as a ratio to their surroundings, inside the head's mask
    # (the blotches too, up to about 2 cm on a face, and a little stronger than painted: seen at two metres a painted skin's ups and downs
    # are mostly lost, and a face of one tone reads as porcelain)
    low = blur(lin * m, 36) / np.maximum(blur(m, 36), 1e-3)
    # (a freckle of the painting is held in: no spot goes darker than 0.8 of its surroundings, so it reads as skin, not as a rash)
    dev = lin / np.maximum(low, 1e-3) - 1
    ratio = 1 + np.where(dev < 0, -0.2 * np.tanh(-dev * 1.4 / 0.2), 0.24 * np.tanh(dev * 1.4 / 0.24))
    ratio = 1 + (blur(ratio - 1, 1.2))
    ratio = 1 + (ratio - 1) * np.clip(m * 1.2, 0, 1)
    tone = Image.fromarray(np.clip(ratio * 0.5 * 255 + 0.5, 0, 255).astype(np.uint8))
    # the relief: the brightness of the smallest things as a height, darker lower (a pore, a line), its slope as the normal
    lum = (0.3 * lin[..., 0] + 0.59 * lin[..., 1] + 0.11 * lin[..., 2])[..., None]
    hgt = (lum - blur(lum, 3)) / np.maximum(blur(lum, 3), 1e-3)
    hgt = blur(hgt * m, 0.7)[..., 0]
    gx = np.zeros_like(hgt); gy = np.zeros_like(hgt)
    gx[:, 1:-1] = (hgt[:, 2:] - hgt[:, :-2]) / 2; gy[1:-1, :] = (hgt[2:, :] - hgt[:-2, :]) / 2
    k = 6.0
    nx, ny, nz = -gx * k, gy * k, np.ones_like(hgt)
    l = np.sqrt(nx * nx + ny * ny + nz * nz)
    nrm = np.stack([nx / l, ny / l, nz / l], -1)
    bump = Image.fromarray(np.clip((nrm * 0.5 + 0.5) * 255 + 0.5, 0, 255).astype(np.uint8))
    os.makedirs(OUT, exist_ok=True)
    tone.save(os.path.join(OUT, 'tone.webp'), quality=84, method=6)
    bump.save(os.path.join(OUT, 'bump.webp'), quality=88, method=6)
    print('skin: %d×%d · tone %d KB, bump %d KB' % (cw, ch, os.path.getsize(os.path.join(OUT, 'tone.webp')) // 1024, os.path.getsize(os.path.join(OUT, 'bump.webp')) // 1024))

if __name__ == '__main__':
    main()

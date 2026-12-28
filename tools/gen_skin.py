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

FACES = os.path.join(HERE, '..', 'chrono', 'src', 'field3d', 'room', 'faces.generated.json')

def places(P, T, seam, cw, ch):
    """each pixel of the island: the point of the head at rest it shows (m, from the middle between the eyes, the face towards -z), or nan"""
    import base64
    d = json.load(open(FACES)); b = base64.b64decode(d['pos'])
    Q = np.array(struct.unpack('<%dh' % (len(b) // 2), b), np.float32).reshape(-1, 3) / 20000
    out = np.full((ch, cw, 3), np.nan, np.float32)
    for t in range(0, len(T), 3):
        uv = []
        for k in range(3):
            q = seam.get(t + k, (P[2 * T[t + k]], P[2 * T[t + k] + 1]))
            if q[0] == 65535: break
            uv.append((q[0] / 65534 * cw, (1 - q[1] / 65534) * ch))
        if len(uv) < 3: continue
        (ax, ay), (bx, by), (cx, cy) = uv
        x0, x1 = int(max(0, np.floor(min(ax, bx, cx)))), int(min(cw - 1, np.ceil(max(ax, bx, cx))))
        y0, y1 = int(max(0, np.floor(min(ay, by, cy)))), int(min(ch - 1, np.ceil(max(ay, by, cy))))
        if x1 < x0 or y1 < y0: continue
        det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(det) < 1e-9: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        l0 = ((by - cy) * (X - cx) + (cx - bx) * (Y - cy)) / det; l1 = ((cy - ay) * (X - cx) + (ax - cx) * (Y - cy)) / det; l2 = 1 - l0 - l1
        inside = (l0 >= -0.02) & (l1 >= -0.02) & (l2 >= -0.02)
        A, B, C = Q[T[t]], Q[T[t + 1]], Q[T[t + 2]]
        pos = l0[..., None] * A + l1[..., None] * B + l2[..., None] * C
        sub = out[y0:y1 + 1, x0:x1 + 1]; sub[inside] = pos[inside]
    return out

def years(heads, P, T, seam, cw, ch):
    """the lines, folds, spots and veins of an old face, drawn where they are on a face at rest: the brow's lines across, the frown's two
    between the brows, the crow's feet, the folds under the eyes, from the nose to the mouth and from the mouth down, the fine lines of the
    cheeks, the neck's rings; brown spots on the temples, the brow and the cheekbones, the vein at the temple. Our own
    reconstruction from how faces age, not a painting of one man; none of it on a young face (skin.ts lays it on by age)."""
    X = places(P, T, seam, cw, ch); ok = ~np.isnan(X[..., 0])
    mx, my, mz = np.nan_to_num(X[..., 0]), np.nan_to_num(X[..., 1]), np.nan_to_num(X[..., 2]); ax = np.abs(mx)
    S = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
    rng = np.random.default_rng(1812)
    def noise1(x, f, seed):
        k = np.arange(1, 4); ph = np.random.default_rng(seed).uniform(0, 6.28, 6)
        return 0.5 + 0.5 * (np.sin(x * f + ph[0]) * 0.5 + np.sin(x * f * 2.3 + ph[1]) * 0.3 + np.sin(x * f * 5.1 + ph[2]) * 0.2)
    def groove(d, w): return np.exp(-(d / w) ** 2)
    front = 1 - S(mz, 0.0, 0.03)
    h = np.zeros_like(mx)
    # the brow's lines across: four, wavy, broken, deepest in the middle of the brow
    for k, (y, dep) in enumerate([(0.034, 0.6), (0.044, 1.0), (0.054, 0.9), (0.064, 0.6)]):
        yk = y + 0.0012 * np.sin(mx * 38 + k * 1.7) + 0.0004 * np.sin(mx * 95 + k * 3.1)
        on = S(noise1(mx, 30, 10 + k), 0.2, 0.5) * (1 - S(ax, 0.03 + 0.006 * k, 0.05 + 0.006 * k))
        h -= dep * groove(my - yk, 0.0013) * on * front
    # the frown's two lines between the brows, up and down
    h -= 0.6 * groove(ax - 0.006 - 0.0015 * (my - 0.02) / 0.01, 0.001) * np.exp(-((my - 0.02) / 0.005) ** 2) * front
    # the crow's feet: four lines fanning out from the eye's outer corner
    cx_, cy_ = 0.046, 0.002; r = np.hypot(ax - cx_, my - cy_)
    for k, a in enumerate([-0.55, -0.22, 0.08, 0.38]):
        dx, dy = np.cos(a), np.sin(a); along = (ax - cx_) * dx + (my - cy_) * dy; across = -(ax - cx_) * dy + (my - cy_) * dx
        h -= (0.7 - 0.1 * k) * groove(across, 0.0009) * S(along, 0.003, 0.006) * (1 - S(along, 0.01 + 0.002 * k, 0.017 + 0.002 * k)) * (along > 0)
    # under the eyes: the lid's fold and the bag's lower edge, two arcs
    for y, dep, w in [(-0.011, 0.5, 0.0011), (-0.019, 0.4, 0.0017)]:
        yk = y + 7 * (ax - 0.032) ** 2
        h -= dep * groove(my - yk, w) * S(ax, 0.014, 0.022) * (1 - S(ax, 0.044, 0.054)) * front
    # from the nose's wing down to the mouth's corner, and from the corner down to the chin
    def seg(px, py, qx, qy):
        vx, vy = qx - px, qy - py; t = np.clip(((ax - px) * vx + (my - py) * vy) / (vx * vx + vy * vy), 0, 1)
        return np.hypot(ax - px - t * vx, my - py - t * vy), t
    d, t = seg(0.019, -0.02, 0.031, -0.05); h -= 0.7 * groove(d, 0.002) * (0.6 + 0.4 * np.sin(np.pi * t)) * front
    d, t = seg(0.028, -0.05, 0.031, -0.07); h -= 0.45 * groove(d, 0.0016) * np.sin(np.pi * t) * front
    # the cheeks' fine lines, mostly up and down, broken
    cheek = S(ax, 0.034, 0.042) * (1 - S(ax, 0.062, 0.07)) * S(my, -0.06, -0.05) * (1 - S(my, -0.012, -0.004)) * front
    lines = groove(np.sin((ax * 2 + my * 0.35) * 1500 + 2 * np.sin(my * 120)), 0.3) * S(noise1(my * 3 + ax, 90, 21), 0.45, 0.7)
    h -= 0.25 * lines * cheek
    # the neck's rings
    for k, y in enumerate([-0.083, -0.097, -0.11]):
        yk = y + 0.002 * np.sin(mx * 60 + k)
        h -= 0.6 * groove(my - yk, 0.0012) * (1 - S(ax, 0.03, 0.05)) * (1 - S(mz, 0.03, 0.06)) * S(noise1(mx, 40, 30 + k), 0.2, 0.45)
    # (a crêpe all over is left to the painting's own relief: drawn as noise it weighed ten times the rest of the picture)
    h = blur(h[..., None], 0.6)[..., 0] * ok
    # brown spots: on the temples, the brow and the cheekbones, of a few millimetres, a few faint
    c = np.zeros_like(mx)
    zones = [(0.055, 0.03, 0.012, 0.02, 7), (0.0, 0.06, 0.035, 0.012, 6), (0.048, -0.015, 0.012, 0.012, 5), (0.062, 0.06, 0.01, 0.015, 4)]
    for zx, zy, sx, sy, count in zones:
        for _ in range(count):
            px = (zx + rng.uniform(-sx, sx)) * (1 if zx == 0 else 1); py = zy + rng.uniform(-sy, sy); rad = rng.uniform(0.0012, 0.0035); s = rng.uniform(0.35, 0.8)
            c -= s * np.exp(-(((ax - abs(px)) ** 2 + (my - py) ** 2) / (rad * rad)) ** 1.4)
    # the vein at the temple: a blue line winding up from before the ear, with a branch
    for k, (x0, y0, y1) in enumerate([(0.063, 0.0, 0.055), (0.06, 0.03, 0.06)]):
        yy = np.clip((my - y0) / (y1 - y0), 0, 1); vx = x0 + 0.003 * np.sin(yy * 5 + k) + (0.006 * yy if k else 0)
        c += 0.45 * groove(ax - vx, 0.0014) * (my > y0) * (my < y1) * np.sin(np.pi * yy) * S(mz, -0.02, 0.0)
    c = np.clip(blur(c[..., None], 0.8)[..., 0], -1, 1) * ok
    return np.clip(h, -1, 1), c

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
    # P-16: the marks of the years, laid on by a person's age (skin.ts): the relief of the lines (the alpha of `tone`: 128 none, lower a
    # furrow) and their spots and veins (the alpha of `bump`: 128 none, lower a brown spot, higher a vein's blue)
    age_h, age_c = years(heads, P, T, seam, cw, ch)
    tone = Image.fromarray(np.dstack([np.asarray(tone), np.clip(age_h * 127 + 128, 0, 255).astype(np.uint8)]), 'RGBA')
    bump = Image.fromarray(np.dstack([np.asarray(bump), np.clip(age_c * 127 + 128, 0, 255).astype(np.uint8)]), 'RGBA')
    os.makedirs(OUT, exist_ok=True)
    tone.save(os.path.join(OUT, 'tone.webp'), quality=84, alpha_quality=70, method=6)
    bump.save(os.path.join(OUT, 'bump.webp'), quality=88, alpha_quality=70, method=6)
    print('skin: %d×%d · tone %d KB, bump %d KB' % (cw, ch, os.path.getsize(os.path.join(OUT, 'tone.webp')) // 1024, os.path.getsize(os.path.join(OUT, 'bump.webp')) // 1024))

if __name__ == '__main__':
    main()

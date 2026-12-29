"""tools/clay.py — a head drawn as grey clay in a portrait's own camera, for tools/fit_portraits.py's sheet (board P-20).

A small z-buffered drawing in numpy: Lambert light from the upper left in front, the vertices' own normals smoothed between them.
`sheet` lays out each portrait beside the clay as it is baked now and after the fit, and the portrait with the fitted clay's outline over it.
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

import sculpt_head as S

def render(Q, T, th, project, R3, size, box, k=2):
    """the clay in the box (x0, y0, x1, y1) of a portrait of `size`, k times finer; returns the grey image and its mask"""
    x0, y0, x1, y1 = box; W, H = (x1 - x0) * k, (y1 - y0) * k
    uv = (project(th, Q) - np.array([x0, y0])) * k
    R = R3(*th[:3]); C = (R @ Q.T).T; depth = C[:, 2]
    N = (R @ S.vnormals(Q, T).T).T
    L = np.array([0.45, 0.55, -1.0]); L /= np.linalg.norm(L)
    # the normals face out of the head: toward the camera they have -z; light (camera frame, +x is the image's left, +y up)
    shade = 0.22 + 0.78 * np.clip(N @ L, 0, 1)
    zb = np.full((H, W), np.inf); img = np.zeros((H, W)); mask = np.zeros((H, W), bool)
    for a, b, c in T:
        P = uv[[a, b, c]]; lo = np.floor(P.min(0)).astype(int); hi = np.ceil(P.max(0)).astype(int)
        lo = np.maximum(lo, 0); hi = np.minimum(hi, [W - 1, H - 1])
        if (hi < lo).any(): continue
        xs, ys = np.meshgrid(np.arange(lo[0], hi[0] + 1) + 0.5, np.arange(lo[1], hi[1] + 1) + 0.5)
        (ax, ay), (bx, by), (cx, cy) = P
        den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(den) < 1e-12: continue
        w0 = ((by - cy) * (xs - cx) + (cx - bx) * (ys - cy)) / den; w1 = ((cy - ay) * (xs - cx) + (ax - cx) * (ys - cy)) / den; w2 = 1 - w0 - w1
        inside = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6)
        if not inside.any(): continue
        z = w0 * depth[a] + w1 * depth[b] + w2 * depth[c]; sh = w0 * shade[a] + w1 * shade[b] + w2 * shade[c]
        yy = ys[inside].astype(int); xx = xs[inside].astype(int); zz = z[inside]
        sub = zb[yy, xx]; nearer = zz < sub
        yy, xx = yy[nearer], xx[nearer]
        zb[yy, xx] = zz[nearer]; img[yy, xx] = sh[inside][nearer]; mask[yy, xx] = True
    return img, mask

def outline(mask):
    m = mask
    e = np.zeros_like(m)
    e[1:-1, 1:-1] = m[1:-1, 1:-1] & ~(m[:-2, 1:-1] & m[2:, 1:-1] & m[1:-1, :-2] & m[1:-1, 2:])
    return e

def sheet(path, P, root, pid, T, heads, marks, er, points, project, R3, skipped):
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
    rows = []
    for v, view in P['views'].items():
        im = Image.open(os.path.join(root, pid, view['file'])).convert('RGB')
        U = np.array([uv[:2] for uv in view['points'].values()], float)
        cx, cy = U.mean(0); half = 1.25 * max(np.ptp(U[:, 0]), np.ptp(U[:, 1]))
        box = (int(cx - half), int(cy - 1.15 * half), int(cx + half), int(cy + 0.95 * half))
        k = 2; Wb, Hb = (box[2] - box[0]) * k, (box[3] - box[1]) * k
        por = im.crop(box).resize((Wb, Hb), Image.LANCZOS)
        tiles = [(por, 'портрет')]
        made = {}
        for key, label in (('now', 'сейчас (в main и на ветке)'), ('fit', 'после подгонки')):
            Q, th, E = heads[key]
            g, m = render(Q, T, th[v], project, R3, im.size, box, k)
            a = np.full((Hb, Wb, 3), 40, np.uint8); a[m] = (np.clip(g[m], 0, 1)[:, None] * np.array([205, 200, 192])).astype(np.uint8)
            made[key] = (g, m); tiles.append((Image.fromarray(a), label))
        # the portrait with the fitted clay's outline over it, and the points: the portrait's (green) and the clay's (red)
        g, m = made['fit']; ov = np.asarray(por).copy(); ov[outline(m)] = (230, 40, 30)
        blend = Image.fromarray(ov); d = ImageDraw.Draw(blend)
        Q, th, E = heads['fit']; pts = points(Q, marks, E, er)
        for n, uv in view['points'].items():
            if skipped(n) or n not in pts: continue
            p = (project(th[v], pts[n])[0] - np.array(box[:2])) * k; q = (np.array(uv[:2]) - np.array(box[:2])) * k
            d.line([tuple(q), tuple(p)], fill=(255, 220, 0), width=2)
            d.ellipse([q[0] - 4, q[1] - 4, q[0] + 4, q[1] + 4], fill=(40, 220, 60)); d.ellipse([p[0] - 3, p[1] - 3, p[0] + 3, p[1] + 3], fill=(230, 40, 30))
        if 'front' in view:
            d.line([tuple((np.array(xy[::-1]) - np.array(box[:2])) * k) for xy in view['front'][:17]], fill=(40, 220, 60), width=2)
            d.line([tuple((np.array(xy[::-1]) - np.array(box[:2])) * k) for xy in view['front'][17:]], fill=(40, 220, 60), width=2)
        for side, rr in view.get('sides', {}).items():
            d.line([tuple((np.array(xy[::-1]) - np.array(box[:2])) * k) for xy in rr], fill=(40, 220, 60), width=2)
        tiles.append((blend, 'контур глины (красный) на портрете'))
        # half and half, for the forms
        hb = Image.blend(por, tiles[2][0], 0.5); tiles.append((hb, 'портрет и глина пополам'))
        hgt = 520; row = []
        for t, lab in tiles:
            t = t.resize((int(t.width * hgt / t.height), hgt)); c = Image.new('RGB', (t.width, hgt + 34), (24, 22, 20)); c.paste(t, (0, 34))
            ImageDraw.Draw(c).text((8, 4), lab, font=font, fill=(235, 228, 214)); row.append(c)
        R = Image.new('RGB', (sum(c.width for c in row) + 12 * (len(row) - 1), hgt + 34), (24, 22, 20)); x = 0
        for c in row: R.paste(c, (x, 0)); x += c.width + 12
        rows.append((v, R))
    Wm = max(r.width for _, r in rows); out = Image.new('RGB', (Wm, sum(r.height + 46 for _, r in rows)), (24, 22, 20)); y = 0
    for v, r in rows:
        rep = P['_report']['views'][v]
        txt = '%s%s · точки: сейчас %s %% → после %s %% от расстояния между глазами (наибольшее %s → %s) · края: %s → %s %% · камера: поворот %s°, наклон %s°, крен %s°, с %s м' % (
            P['_titles'].get(v, v), ' (главный)' if v == P['main'] else '', rep['now']['miss_pct'][0], rep['fit']['miss_pct'][0], rep['now']['miss_pct'][1],
            rep['fit']['miss_pct'][1], rep['now']['edge_pct'], rep['fit']['edge_pct'], rep['fit']['camera']['turn'], rep['fit']['camera']['nod'], rep['fit']['camera']['tilt'], rep['fit']['camera']['distance_m'])
        ImageDraw.Draw(out).text((10, y + 10), txt, font=font, fill=(235, 228, 214)); out.paste(r, (0, y + 46)); y += r.height + 46
    out.save(path, quality=88); print('sheet', path, out.size)

def large(path, rows, T, project, R3, turns=((0, 'анфас'), (35, 'три четверти'), (90, 'профиль'))):
    """the clay large, each head of `rows` ((Q, label)) from the front, at three quarters and in profile, in one even light"""
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 26)
    W, H = 560, 660; out = Image.new('RGB', (len(turns) * (W + 12) + 300, len(rows) * (H + 12) + 44), (24, 22, 20)); d = ImageDraw.Draw(out)
    for c, (_, lab) in enumerate(turns): d.text((300 + c * (W + 12) + 10, 8), lab, font=font, fill=(235, 228, 214))
    for r, (Q, label) in enumerate(rows):
        y = 44 + r * (H + 12)
        for i, line in enumerate(label.split('\n')): d.text((12, y + 20 + i * 34), line, font=font, fill=(235, 228, 214))
        for c, (yaw, _) in enumerate(turns):
            th = np.array([yaw, 4.0, 0.0, W / 2, H / 2 + 10, 2100.0, 0.3])
            g, m = render(Q, T, th, project, R3, (W, H), (0, 0, W, H), 1)
            a = np.full((H, W, 3), 40, np.uint8); a[m] = (np.clip(g[m], 0, 1)[:, None] * np.array([205, 200, 192])).astype(np.uint8)
            out.paste(Image.fromarray(a), (300 + c * (W + 12), y))
    out.save(path, quality=88); print('large', path, out.size)

def profile_only(path, P, root, pid, T, Q, th, project, R3, title):
    """the main profile alone and large: the portrait, the clay's red outline over it, and the two half and half"""
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 26)
    view = P['views'][P['main']]; im = Image.open(os.path.join(root, pid, view['file'])).convert('RGB')
    U = np.array([uv[:2] for uv in view['points'].values()], float)
    cx, cy = U.mean(0); half = 1.25 * max(np.ptp(U[:, 0]), np.ptp(U[:, 1]))
    box = (int(cx - half), int(cy - 1.15 * half), int(cx + 1.45 * half), int(cy + 0.95 * half)); k = 3   # (wider behind: the nape)
    Wb, Hb = (box[2] - box[0]) * k, (box[3] - box[1]) * k; por = im.crop(box).resize((Wb, Hb), Image.LANCZOS)
    g, m = render(Q, T, th, project, R3, im.size, box, k)
    ov = np.asarray(por).copy(); e = outline(m)
    for dx in (-1, 0, 1):
        ov[np.roll(e, dx, 1)] = (230, 40, 30)
    a = np.full((Hb, Wb, 3), 40, np.uint8); a[m] = (np.clip(g[m], 0, 1)[:, None] * np.array([205, 200, 192])).astype(np.uint8)
    tiles = [(Image.fromarray(ov), 'контур глины (красный) на профиле Кардели'), (Image.blend(por, Image.fromarray(a), 0.5), 'портрет и глина пополам')]
    out = Image.new('RGB', (2 * Wb + 12, Hb + 84), (24, 22, 20)); d = ImageDraw.Draw(out); d.text((10, 6), title, font=font, fill=(235, 228, 214))
    for i, (t, lab) in enumerate(tiles):
        out.paste(t, (i * (Wb + 12), 84)); d.text((i * (Wb + 12) + 10, 44), lab, font=font, fill=(235, 228, 214))
    out.save(path, quality=88); print('profile', path, out.size)

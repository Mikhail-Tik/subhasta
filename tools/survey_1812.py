"""survey_1812.py <figure.png> — the woods of the French survey of the Borodino field (1812) as A. A. Paramonova and A. L.
Aleksandrovsky map them in 2023 (fig. 90, p. 128), laid on the measured ground beside Neelov's plan of 1839.

<figure.png> is p. 129 of the book's PDF (archive.org `1812-2023`) rendered at 300 dpi (pdftoppm -f 129 -l 129 -r 300); the
picture is the authors' and stays out of the repository — only the grid cells it marks as wood are written, into
docs/img/relief/field/borodino-plan1812.json under "survey".

The figure is tied to the field's local frame by three points: Borodino (the gazetteer point), the top of the Kurgan height (the
measured relief, matched on Neelov's plan) and Utitsa (Neelov's plan); the measured streams drawn back over the figure follow its
rivers. Wood: the figure's light-green forest, and its dark tree clumps where they are dense; within 45 m of a measured stream only
the light green counts (the figure's rivers are drawn in the same dark teal as the clumps)."""
import sys, os, json, math, base64
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'docs', 'img', 'relief', 'field', 'borodino-plan1812.json')
CTRL = [((924, 1255), (55.526264, 35.819654)), ((1038, 1520), None), ((1043, 2547), (55.494204, 35.827713))]
KURGAN_LOCAL = (1070.5, -1179.9)
MAP_BOX = (90, 600, 2330, 2760)            # the figure's map, in its pixels (the legend box above it left out)
LEGEND = (0, 0, 1590, 575)


def box(a, k):
    c = np.cumsum(np.cumsum(np.pad(a.astype(np.float64), ((k + 1, k), (k + 1, k))), 0), 1)
    return (c[2 * k + 1:, 2 * k + 1:] - c[:-2 * k - 1, 2 * k + 1:] - c[2 * k + 1:, :-2 * k - 1] + c[:-2 * k - 1, :-2 * k - 1]) / ((2 * k + 1) ** 2)


def main():
    if len(sys.argv) < 2:
        print(__doc__); raise SystemExit(1)
    im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.int32)
    man = json.load(open(os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812', 'grounds.generated.json'), encoding='utf-8'))['grounds'][0]
    gr, o = man['grid'], man['origin']
    D = math.pi / 180; kz = D * 6371008.8; kx = kz * math.cos(o['lat'] * D)
    L = lambda lat, lng: np.array([(lng - o['lng']) * kx, (o['lat'] - lat) * kz])
    P = np.array([c[0] for c in CTRL], float)
    Q = np.array([L(*c[1]) if c[1] else np.array(KURGAN_LOCAL) for c in CTRL])
    ms, md = P.mean(0), Q.mean(0); a, b = P - ms, Q - md
    u, sv, vt = np.linalg.svd(b.T @ a); Dm = np.diag([1, np.sign(np.linalg.det(u @ vt))]); Rm = u @ Dm @ vt
    s = (sv * np.diag(Dm)).sum() / (a * a).sum(); t = md - s * (Rm @ ms)
    rms = math.sqrt((np.hypot(*((s * (Rm @ P.T)).T + t - Q).T) ** 2).mean())
    inv = np.linalg.inv(Rm)
    r, g, bl = im[..., 0], im[..., 1], im[..., 2]
    light = (g - r >= 18) & (g - bl >= 20) & (g >= 150)
    dark = box((g - r >= 6) & (r < 150) & ~light, 12) > 0.22
    H, W = light.shape
    cols, rows = gr['cols'], gr['rows']
    x0, z0 = (gr['west'] - o['lng']) * kx, (o['lat'] - gr['north']) * kz
    dx, dz = gr['stepLng'] * kx, gr['stepLat'] * kz
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import gridfile                                              # the ground is a grid file (PNG), not JSON
    mk = gridfile.read(os.path.join(ROOT, 'docs', 'img', 'relief', 'field', 'borodino-ground.png'))[1]['marks'].reshape(rows, cols)
    stream = ((mk & 8) > 0) & ((mk >> 4) >= 3)
    near = stream.copy()
    for _ in range(2):
        nn = near.copy(); nn[1:] |= near[:-1]; nn[:-1] |= near[1:]; nn[:, 1:] |= near[:, :-1]; nn[:, :-1] |= near[:, 1:]; near = nn
    J, I = np.mgrid[0:rows, 0:cols]
    X, Z = x0 + I * dx, z0 + J * dz
    F = (inv @ (np.stack([X.ravel(), Z.ravel()]) - t[:, None])) / s
    U, V = F[0].reshape(rows, cols), F[1].reshape(rows, cols)
    inside = (U > MAP_BOX[0] + 5) & (U < MAP_BOX[2] - 5) & (V > MAP_BOX[1] + 5) & (V < MAP_BOX[3] - 5) & ~((U < LEGEND[2]) & (V < LEGEND[3]))
    lightF, darkF = box(light, 4), box(dark, 4)          # the share in a 9-pixel square (≈ 25 m), the size of a grid cell
    ui, vi = np.clip(np.rint(U).astype(int), 0, W - 1), np.clip(np.rint(V).astype(int), 0, H - 1)
    share = np.where(near, lightF[vi, ui], np.maximum(lightF[vi, ui], darkF[vi, ui]))
    share = np.where(inside, share, 0.0)
    idx = np.flatnonzero(share.ravel() > 0.05)
    to_ll = lambda u_, v_: (lambda q: [round(o['lat'] - q[1] / kz, 6), round(o['lng'] + q[0] / kx, 6)])(s * (Rm @ np.array([u_, v_], float)) + t)
    frame = [to_ll(MAP_BOX[0], LEGEND[3]), to_ll(LEGEND[2], LEGEND[3]), to_ll(LEGEND[2], MAP_BOX[1]), to_ll(MAP_BOX[2], MAP_BOX[1]),
             to_ll(MAP_BOX[2], MAP_BOX[3]), to_ll(MAP_BOX[0], MAP_BOX[3])]
    plan = json.load(open(OUT, encoding='utf-8'))
    plan['survey'] = {
        'plan': 'Французский план Бородинского поля 1812 г. (инженеры-географы Пресс, Шеврие, Реньо) — по карте разбора 2023 г.',
        'title': 'Историко-картографический анализ французского плана Бородинского поля 1812 года', 'author': 'А. А. Парамонова, А. Л. Александровский',
        'year': 2023, 'in': 'М.: Институт Наследия, 2023; рис. 90 (с. 128)', 'read_url': 'https://archive.org/details/1812-2023',
        'tie': {'method': 'рисунок привязан к рельефу по трём точкам: Бородино (газетир), вершина Курганной высоты, Утица (план Неелова)',
                'scaleMetresPerPx': round(s, 4), 'pairs': 3, 'rmsMetres': round(rms)},
        'frame': frame,
        'woodIndex': base64.b64encode(idx.astype('<u4').tobytes()).decode(),
        'woodShareOfCell': base64.b64encode(np.round(share.ravel()[idx] * 255).astype(np.uint8).tobytes()).decode(),
        'coveredShare': round(float(inside.mean()), 4), 'woodShare': round(float((share > 0.5)[inside].mean()), 4),
    }
    json.dump(plan, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('survey: tie %.3f m/px, RMS %.0f m; covers %.1f %% of the ground, wood %.1f %% of it; %d wood cells written to %s'
          % (s, rms, inside.mean() * 100, (share > 0.5)[inside].mean() * 100, len(idx), os.path.relpath(OUT, ROOT)))


if __name__ == '__main__':
    main()

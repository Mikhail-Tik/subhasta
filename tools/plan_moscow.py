#!/usr/bin/env python3
"""tools/plan_moscow.py — the plan of Moscow of 1830 (Library of Congress, 2018759395) tied to the measured relief, and what it
lays on the ground: the walls of the Kremlin and of Kitay-gorod.

    python3 -I tools/plan_moscow.py [--write]

The tie is by the Moskva: the river's axis as read off the sheet by hand (register data/research/v52/moscow_1812.json, plan
`river_px`, ±20 px) is fitted to the measured river (the lowest way through the relief, tools/terrain_moscow.py) by a similarity —
scale, turn, shift — with iterated closest points, from the provisional tie. The error is the distance between the two rivers after
the fit. --write puts the tie into the register and writes docs/img/relief/field/moscow-plan1812.json (frame, masonry, todayCover);
run tools/gen_depth_1812.py after it. Wall heights and thicknesses are Bartenev's table (1912, p. 41); the towers are not laid:
the register has no sourced place or height for them yet.
"""
import json, math, os, sys
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(ROOT, 'data', 'research', 'v52', 'moscow_1812.json')
reg = json.load(open(REG, encoding='utf-8'))
man = next(g for g in json.load(open(os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812', 'grounds.generated.json'), encoding='utf-8'))['grounds'] if g['battleId'] == 'moscow')
gr, o = man['grid'], man['origin']
R = 6371008.8 * math.pi / 180
kx, kz = R * math.cos(math.radians(o['lat'])), R
x0, z0 = (gr['west'] - o['lng']) * kx, (o['lat'] - gr['north']) * kz
dx, dz = gr['stepLng'] * kx, gr['stepLat'] * kz
T = reg['tie'] if reg['tie'].get('kind') != 'relief' else reg['tie']['provisional']
P = reg['plans'][T['plan']]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gridfile                                                  # the ground is a grid file (PNG), not JSON
mk = gridfile.read(os.path.join(ROOT, 'docs', 'img', 'relief', man['files']['ground']))[1]['marks'].reshape(gr['rows'], gr['cols'])
wj, wi = np.nonzero((mk & 4) > 0)                                # the measured water (tools/terrain_moscow.py): flat water and the channel by its level
water = np.stack([x0 + wi * dx, z0 + wj * dz], 1)
rp = np.array(P['river_px'], float)
riv = np.array([a + (b - a) * t for a, b in zip(rp[:-1], rp[1:]) for t in np.linspace(0, 1, 6, endpoint=False)] + [rp[-1]])
u0, v0 = T['anchor_px']
A = riv - np.array([u0, v0], float)
t0 = np.array([(T['anchor_ll'][1] - o['lng']) * kx, (o['lat'] - T['anchor_ll'][0]) * kz])
S_BAR = P['scale_m_per_px']                                        # the plan's own bar: 300 sazhens = 290 px
def apply(th, t, Q=None):
    Q = A if Q is None else Q
    c, sn = math.cos(th), math.sin(th)
    return np.stack([S_BAR * (c * Q[:, 0] - sn * Q[:, 1]) + t[0], S_BAR * (sn * Q[:, 0] + c * Q[:, 1]) + t[1]], 1)
def near(Q, W=None):
    W = water if W is None else W
    return np.concatenate([np.sqrt(((Q[k:k + 16, None, :] - W[None, :, :]) ** 2).sum(2).min(1)) for k in range(0, len(Q), 16)])
# the scale is the plan's bar; the turn (±9°) and the shift (±1.8 km) are sought: the plan's river axis must lie in the measured water
wsub, best = water[::3], None
for step, span, turns in ((120.0, 1800.0, np.arange(-9, 9.1, 1.0)), (30.0, 150.0, np.arange(-1, 1.01, 0.25)), (8.0, 32.0, np.arange(-0.25, 0.251, 0.125))):
    th_c, t_c = (0.0, t0) if best is None else (best[1], best[2])
    cand = None
    for th_ in th_c + np.radians(turns):
        Q0 = apply(th_, t_c, A[::3])
        for a_ in np.arange(-span, span + 1, step):
            for b_ in np.arange(-span, span + 1, step):
                d = float(near(Q0 + np.array([a_, b_]), wsub).mean())
                if cand is None or d < cand[0]: cand = (d, float(th_), t_c + np.array([a_, b_]))
    best = cand
_, th, t = best
s = S_BAR
dist, dist0 = near(apply(th, t)), near(apply(0.0, t0))
inwater = float((dist < 20).mean())
rms, p90, rms0 = float(math.sqrt((dist ** 2).mean())), float(np.percentile(dist, 90)), float(math.sqrt((dist0 ** 2).mean()))
print('Moskva: %d points of the plan\'s axis; scale %.3f m/px (the plan\'s bar), turn %.2f°, anchor moved %.0f m; %.0f %% of the axis in the measured water; off it: RMS %.0f m, 90 %% within %.0f m, max %.0f m (provisional RMS %.0f m)'
      % (len(A), s, math.degrees(th), float(np.hypot(*(t - t0))), inwater * 100, rms, p90, float(dist.max()), rms0))
lat_a, lng_a = o['lat'] - t[1] / kz, o['lng'] + t[0] / kx
err = int(math.ceil(p90 / 10) * 10)   # nine points of the axis in ten lie within this of the measured water; the worst one is recorded beside it (max_m)
tie = {'plan': T['plan'], 'kind': 'relief', 'anchor_px': [u0, v0], 'anchor_ll': [round(float(lat_a), 6), round(float(lng_a), 6)], 'scale_m_per_px': round(s, 4), 'turn_deg': round(-math.degrees(th), 3),
       'error_m': err, 'river_fit': {'points': len(A), 'in_water_share': round(inwater, 2), 'rms_m': round(rms, 1), 'p90_m': round(p90, 1), 'max_m': round(float(dist.max()), 1), 'provisional_rms_m': round(rms0)},
       'how': 'план 1830 г. привязан к рельефу Copernicus по Москве-реке: ось русла, прочитанная с листа (±20 пикселей), положена в измеренную воду реки (масштаб — по линейке плана, искались поворот и сдвиг): %d %% точек оси в воде, остальные не дальше %d м' % (round(inwater * 100), round(float(dist.max()))),
       'placed': 'по плану Москвы 1830 г., привязанному к рельефу Copernicus по руслу Москвы-реки: ±%d м (девять точек оси из десяти; худшая — %d м)' % (err, round(float(dist.max()))),
       'provisional': {k: T[k] for k in ('plan', 'anchor_px', 'anchor_ll', 'scale_m_per_px', 'turn_deg', 'how')}}
if '--write' not in sys.argv: raise SystemExit(0)
reg['tie'] = tie
json.dump(reg, open(REG, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
gth = math.radians(tie['turn_deg'])
def ll(px):
    ex, ey = (px[0] - u0) * tie['scale_m_per_px'], (px[1] - v0) * tie['scale_m_per_px']
    e, n = ex * math.cos(gth) + ey * math.sin(gth), ex * math.sin(gth) - ey * math.cos(gth)
    return [round(tie['anchor_ll'][0] + n / R, 6), round(tie['anchor_ll'][1] + e / (R * math.cos(math.radians(tie['anchor_ll'][0]))), 6)]
F = {f['id']: f for f in reg['battle']['features']}
def inside(px, poly):
    on = False
    for i in range(len(poly)):
        a, b = poly[i], poly[i - 1]
        if (a[1] > px[1]) != (b[1] > px[1]) and px[0] < (b[0] - a[0]) * (px[1] - a[1]) / (b[1] - a[1]) + a[0]: on = not on
    return on
# the city register (data/research/v54/moscow_city.json): towers, buildings, fire seats — places in the plan's pixels
C = json.load(open(os.path.join(ROOT, 'data', 'research', 'v54', 'moscow_city.json'), encoding='utf-8'))
K, KG = F['kremlin']['line_px'], F['kitay-gorod']['line_px'] + F['kremlin']['line_px'][1:4]
SQUARE = [[3331, 2862], [3422, 2962], [3475, 3000], [3447, 2908], [3398, 2850]]      # Red Square: no houses on it
H = C['houses']
keep = [b['px'] for b in C['buildings']]
# v56: the quarters of the plan itself (tools/blocks_moscow.py), not a lattice: each quarter's outline and the edges of it that face a
# street. Left out: the Kremlin's inside, Red Square, the river and the canal (a quarter mostly on the measured water), strips too
# thin to hold a house. Each quarter's middle stays a «village» of no houses: the land's yards (field3d/cover.ts) and the fire's seats.
V56 = os.path.join(ROOT, 'data', 'research', 'v56')
BL = json.load(open(os.path.join(V56, 'moscow_blocks.json'), encoding='utf-8'))
ST = json.load(open(os.path.join(V56, 'moscow_streets.json'), encoding='utf-8'))
AR = json.load(open(os.path.join(V56, 'archive_cities.json'), encoding='utf-8'))
def loc_of(px):
    la, ln = ll(px)
    return np.array([(ln - o['lng']) * kx, (o['lat'] - la) * kz])
wtree_cell = 40.0
wgrid = {}
for q in water:
    wgrid.setdefault((int(q[0] // wtree_cell), int(q[1] // wtree_cell)), []).append(q)
def wet(pt, r=22.0):
    i, j = int(pt[0] // wtree_cell), int(pt[1] // wtree_cell)
    for a in (i - 1, i, i + 1):
        for b in (j - 1, j, j + 1):
            for q in wgrid.get((a, b), ()):
                if (q[0] - pt[0]) ** 2 + (q[1] - pt[1]) ** 2 < r * r: return True
    return False
quarters, blocks, kept_px, dropped = [], [], [], {'kremlin': 0, 'square': 0, 'water': 0, 'thin': 0}
for b in BL['blocks']:
    BP = b['px']
    cu, cv = sum(x for x, _ in BP) / len(BP), sum(y for _, y in BP) / len(BP)
    if inside((cu, cv), K): dropped['kremlin'] += 1; continue
    if inside((cu, cv), SQUARE) or sum(inside(q, SQUARE) for q in BP) > len(BP) // 2: dropped['square'] += 1; continue
    if b['rect_px'][1] < 9 or (b['rect_px'][1] < 16 and b['rect_px'][0] / b['rect_px'][1] > 6): dropped['thin'] += 1; continue
    probe = [loc_of((cu, cv))] + [loc_of(q) for q in BP[:: max(1, len(BP) // 8)]]
    if sum(wet(q) for q in probe) > 0.4 * len(probe): dropped['water'] += 1; continue
    kg = inside((cu, cv), KG)
    blocks.append({'p': [ll(q) for q in BP], 'f': b['front'], **({'kg': 1} if kg else {})})
    kept_px.append(BP)
    quarters.append({'id': 'quarter-%d' % (len(quarters) + 1), 'name': 'Квартал', 'at': ll((cu, cv)), 'church': False, 'houses': 0, 'town': True,
                     'stone': H['stone_share_kitay'] if kg else H['stone_share']})
rows = [{'p': [ll(q) for q in r_['px']]} for r_ in BL['rows'] if not inside(r_['px'][0], K)]
print('quarters of the plan: %d laid, %d rows; left out %s' % (len(blocks), len(rows), dropped))
import datetime
T0 = datetime.datetime(1812, 9, 14)
mins = lambda iso: int((datetime.datetime.fromisoformat(iso) - T0).total_seconds() // 60)
blazes = [{'at': ll(b['px']), 'r': b['r'], 'from': mins(b['from']), 'to': mins(b['to']), 'strength': b['strength'], 'drift': b['drift'], 'record': b['record']} for b in C['blazes']['seats']]
cb = C['blazes']['city']
step = max(1, len(quarters) // cb['count'])
for i, q in enumerate(quarters[step // 2::step][:cb['count']]):
    # each seat takes fire at its own hour of the first day of the wind (by its number, not by a source) and burns to the rain
    blazes.append({'at': q['at'], 'r': cb['r'], 'from': mins(cb['from']) + (i * 37) % 600, 'to': mins(cb['to']) - (i * 53) % 480, 'strength': cb['strength'], 'drift': cb['drift'], 'record': cb['record'], 'spread': True})
towers = [{'name': t['name'], 'at': ll(t['px']), 'shape': t['shape'], 'height': t['height'], 'gate': t['gate'], 'tent': t['tent'], 'evidence': t['evidence'], 'placed': t['placed'],
           'sources': ['%s, с. %s' % (x['edition'], x['page']) for x in t['sources']]} for t in C['towers']]
buildings = []
for b_ in C['buildings']:
    d = {k: b_[k] for k in ('kind', 'name', 'w', 'l', 'h', 'evidence', 'placed', 'note') if k in b_}
    d['at'] = ll(b_['px']); d['yaw'] = b_.get('yaw', 0) + tie['turn_deg']
    if 'poly_px' in b_: d['poly'] = [ll(q) for q in b_['poly_px']]
    if 'to_px' in b_: d['to'] = ll(b_['to_px'])
    d['sources'] = ['%s, с. %s' % (x['edition'], x['page']) for x in b_['sources']]
    buildings.append(d)
FT = 0.3048
f = P['frame_px']
out = {'format': 'chronoglobe plan of the time on the ground grid, v1', 'battle': 'moscow', 'plan': T['plan'], 'title': P['title'], 'author': 'Московский военный генерал-губернатор (подлинник); литография ПСЗ',
       'year': 1830, 'in': P['in'], 'scan': {'item': 'loc 2018759395', 'read_url': P['item'], 'sha256': P['scan']['sha256']},
       'tie': {'method': 'ось Москвы-реки на плане наложена на измеренное русло', 'scaleMetresPerPx': tie['scale_m_per_px'], 'turnDeg': tie['turn_deg'], 'pairs': len(A), 'rmsMetres': round(rms), 'checkMetres': p90},
       'grid': {'cols': gr['cols'], 'rows': gr['rows']}, 'woodShare': 0, 'coveredShare': 0, 'woodIndex': '', 'woodShareOfCell': '',
       'frame': [ll([f[0], f[1]]), ll([f[2], f[1]]), ll([f[2], f[3]]), ll([f[0], f[3]])], 'holes': [], 'todayCover': 'city', 'roads': [], 'villages': quarters,
       'evidence': 'documented', 'certainty': 'S',
       'note': ('Документ: «%s» — %s; экземпляр Библиотеки Конгресса (2018759395). План привязан к рельефу по Москве-реке: масштаб — по линейке плана, поворот и сдвиг — так, чтобы ось реки с листа легла в измеренную воду (%d %% точек оси в воде); ошибка привязки — ±%d м (девять точек из десяти), худшая точка — %d м. '
                'Стены Кремля и Китай-города — по следу на плане; высота и толщина — в пределах таблицы С. П. Бартенева (1912, с. 41). Башни стоят на знаках плана; имя дано только тем, чьё описание у Бартенева сверено по странице. Высоты башен, шатры и облик соборов — реконструкция: чисел в сверенных источниках пакета нет. '
                'Храмы Соборной площади названы по взаимному положению знаков: на плане они не подписаны. Кварталы — по плану 1830 г., прочитаны со скана машинно (tools/blocks_moscow.py); дома вдоль красных линий кварталов — реконструкция: их число, тип и облик, доля каменных условная (источника с долей у пакета нет). Улицы и площади — бумага плана между кварталами; мощение — реконструкция, кроме Красной площади (камень с 1804 г.: Бартенев 1912, с. 78). Лавки вдоль кремлёвской стены — по Бартеневу (с. 78), их длина и облик — реконструкция. Очаги пожара: названные источником места стоят на своих местах; «четыре конца города» разложены по застройке равномерно — это не места из источника. '
                'План составлен в 1830 г., после восстановления взорванного в октябре 1812 г.; рельеф под городом — оценка (сегодняшняя застройка снята), вода и набережные — сегодняшние.')
               % (P['title'], P['date'].split(';')[0], round(inwater * 100), err, round(float(dist.max()))),
       'blazes': blazes,
       'masonry': {'walls': [
           {'id': 'kremlin', 'name': 'Стена Кремля', 'line': [ll(q) for q in F['kremlin']['line_px']], 'height': 13.0, 'thickness': 4.0},
           {'id': 'kitay-gorod', 'name': 'Стена Китай-города', 'line': [ll(q) for q in F['kitay-gorod']['line_px']], 'height': round(21 * FT, 1), 'thickness': round(20 * FT, 1)}], 'towers': towers, 'buildings': buildings}}
# the shops along the Kremlin wall on Red Square (Bartenev 1912, p. 78): two runs, from the Nikolskaya tower to the Senate tower and
# on to the Spasskaya, 14–30 m off the wall on the filled moat, broken at the towers
SH = ST['shops_on_red_square']
TW = {t['name']: t['px'] for t in C['towers']}
a_, m_, b_ = np.array(TW['Никольская башня'], float), np.array(TW['Сенатская башня'], float), np.array(TW['Спасская башня'], float)
off0, off1 = SH['off_wall_m'][0] / tie['scale_m_per_px'], SH['off_wall_m'][1] / tie['scale_m_per_px']
sq_mid = np.mean(np.array(SQUARE, float), 0)
for p0, p1 in ((a_, m_), (m_, b_)):
    d_ = (p1 - p0) / np.linalg.norm(p1 - p0)
    nrm = np.array([-d_[1], d_[0]])
    if np.dot(sq_mid - (p0 + p1) / 2, nrm) < 0: nrm = -nrm
    gap = 12 / tie['scale_m_per_px']
    q0, q1 = p0 + d_ * gap, p1 - d_ * gap
    poly = [q0 + nrm * off0, q1 + nrm * off0, q1 + nrm * off1, q0 + nrm * off1]
    buildings.append({'kind': 'rows', 'name': SH['name'], 'h': SH['h'], 'evidence': SH['evidence'], 'placed': SH['placed'], 'at': ll(tuple((q0 + q1) / 2 + nrm * (off0 + off1) / 2)),
                      'yaw': 0, 'poly': [ll(tuple(q)) for q in poly], 'arcade': True, 'note': SH['mentioned_only'],
                      'sources': ['%s, с. %s' % (x['edition'], x['page']) for x in SH['sources']]})
for b_ in buildings:
    if b_['name'] == 'Торговые ряды': b_['arcade'] = True
# the paving: the streets' paper of the plan (moscow_blocks_streets.png), the squares, the quarters, laid on the ground's own frame
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
spx = np.asarray(Image.open(os.path.join(V56, 'moscow_blocks_streets.png')).convert('L')) > 127
# specks of paper inside a garden's or a building's hatching are not streets: a street is one wide band, kept when it is bigger than
# 400 pixels of the scan (≈ 2 000 m²)
from scipy import ndimage
lab_, nlab_ = ndimage.label(spx)
size_ = ndimage.sum(spx, lab_, np.arange(1, nlab_ + 1))
spx = np.isin(lab_, 1 + np.nonzero(size_ >= 400)[0])
ox_, oy_ = BL['anchor_px'][0] - BL['reach_px'], BL['anchor_px'][1] - BL['reach_px']
ca = loc_of((u0, v0))
N, HALF = 2048, 2400.0
rect = [round(float(ca[0] - HALF), 1), round(float(ca[1] - HALF), 1), round(float(ca[0] + HALF), 1), round(float(ca[1] + HALF), 1)]
gx = rect[0] + (np.arange(N) + 0.5) * (2 * HALF / N)
gz = rect[1] + (np.arange(N) + 0.5) * (2 * HALF / N)
XX, ZZ = np.meshgrid(gx, gz)
lat_a0, lng_a0 = tie['anchor_ll']
e_ = (XX - ((lng_a0 - o['lng']) * kx)) * math.cos(math.radians(lat_a0)) / math.cos(math.radians(o['lat']))
n_ = -(ZZ - ((o['lat'] - lat_a0) * kz))
ex_, ey_ = e_ * math.cos(gth) + n_ * math.sin(gth), e_ * math.sin(gth) - n_ * math.cos(gth)
PU, PV = u0 + ex_ / tie['scale_m_per_px'], v0 + ey_ / tie['scale_m_per_px']
iu, iv = np.round(PU - ox_).astype(int), np.round(PV - oy_).astype(int)
okp = (iu >= 0) & (iv >= 0) & (iu < spx.shape[1]) & (iv < spx.shape[0])
street = np.zeros((N, N), bool)
street[okp] = spx[iv[okp], iu[okp]]
def raster(polys_px):
    im = Image.new('L', (spx.shape[1], spx.shape[0]), 0)
    dr = ImageDraw.Draw(im)
    for PP in polys_px: dr.polygon([(x - ox_, y - oy_) for x, y in PP], fill=255)
    a = np.asarray(im) > 127
    out_ = np.zeros((N, N), bool); out_[okp] = a[iv[okp], iu[okp]]
    return out_
kremlin_in = raster([K])
square = raster([SQUARE]) | kremlin_in
inq = raster(kept_px) & ~kremlin_in & ~square
street &= ~kremlin_in
# the measured water is not paved (the river's band of paper on the plan lies under the water)
wmask = np.zeros((N, N), bool)
wi_ = np.round((water[:, 0] - rect[0]) / (2 * HALF / N)).astype(int); wj_ = np.round((water[:, 1] - rect[1]) / (2 * HALF / N)).astype(int)
ok_ = (wi_ >= 0) & (wj_ >= 0) & (wi_ < N) & (wj_ < N)
for di in range(-6, 7):
    for dj in range(-6, 7):
        a_i, a_j = np.clip(wi_[ok_] + di, 0, N - 1), np.clip(wj_[ok_] + dj, 0, N - 1)
        wmask[a_j, a_i] = True
street &= ~wmask
rgb = np.stack([street, square & ~wmask, inq & ~street], -1).astype(np.uint8) * 255
mask_path = os.path.join(ROOT, 'docs', 'img', 'relief', 'field', 'moscow-city1830.png')
def keep_png(img, path):
    """the picture written only where its pixels differ from the file's: a PNG coder of another version writes other bytes for the
    same picture, and a run on the same data changes no file"""
    if os.path.exists(path):
        old = Image.open(path)
        if old.mode == img.mode and old.size == img.size and np.array_equal(np.asarray(old), np.asarray(img)):
            return
    img.save(path, optimize=True)
keep_png(Image.fromarray(rgb, 'RGB'), mask_path)
print('paving: %d × %d texels over %.0f m; streets %.1f %%, squares %.1f %%, quarters %.1f %%; %d KB' % (N, N, 2 * HALF, street.mean() * 100, square.mean() * 100, inq.mean() * 100, os.path.getsize(mask_path) // 1024))
# the streets' axes read by eye (±15 px) are drawn to the middle of the plan's own street paper: each point and the points every
# 6 px between them go to the farthest-from-the-quarters paper within 18 px (the street's middle), so a walker on the named street
# stands on its paper, not in a quarter
from scipy import ndimage as ndi_
from skimage.graph import route_through_array
import cv2
mid_ = ndi_.distance_transform_edt(spx)
def snap(px):
    """the street's way along the plan's own paper between the two ends read by eye: the cheapest path through the streets' paper,
    cheaper in the middle of a street and near the line read by eye (so it keeps to that street), simplified to 3 px"""
    P = np.array(px, float) - [ox_, oy_]
    x0_, y0_ = int(max(0, P[:, 0].min() - 60)), int(max(0, P[:, 1].min() - 60))
    x1_, y1_ = int(min(spx.shape[1], P[:, 0].max() + 60)), int(min(spx.shape[0], P[:, 1].max() + 60))
    line_ = np.zeros((y1_ - y0_, x1_ - x0_), np.uint8)
    cv2.polylines(line_, [np.round(P - [x0_, y0_]).astype(np.int32)], False, 1, 1)
    dl = ndi_.distance_transform_edt(1 - line_)
    m_ = mid_[y0_:y1_, x0_:x1_]
    cost = np.where(m_ > 0, 1.0 + 3.0 / (1.0 + m_) + dl / 12.0, 400.0)
    def near_paper(q):
        u, v = int(round(q[0] - x0_)), int(round(q[1] - y0_))
        ys, xs = np.nonzero(m_[max(0, v - 25):v + 26, max(0, u - 25):u + 26] > 0)
        if not len(xs): return (min(max(v, 0), m_.shape[0] - 1), min(max(u, 0), m_.shape[1] - 1))
        k_ = int(np.argmin((xs + max(0, u - 25) - u) ** 2 + (ys + max(0, v - 25) - v) ** 2))
        return (int(ys[k_] + max(0, v - 25)), int(xs[k_] + max(0, u - 25)))
    path, _ = route_through_array(cost, near_paper(P[0]), near_paper(P[-1]), fully_connected=True, geometric=True)
    pts = np.array([[c + x0_ + ox_, r + y0_ + oy_] for r, c in path], np.float32)
    q = cv2.approxPolyDP(pts.reshape(-1, 1, 2), 3.0, False)[:, 0, :]
    return [[float(a), float(b)] for a, b in q]
ED = {**reg['editions_battle'], **ST['editions']}
ED_TXT = {k: '%s. %s' % (v.get('author_or_institution', ''), v['title']) for k, v in ED.items()}
def cites(lst): return [{'cite': '%s, с. %s' % (ED_TXT.get(x['edition'], x['edition']), x['page']), 'flag': x['flag'], 'says': x.get('says', '')} for x in lst]
city = {
    'blocks': blocks, 'rows': rows,
    'blocksNote': BL['what'] + ' ' + BL['limits'],
    'paving': {'file': 'field/moscow-city1830.png', 'rect': rect, 'note': ST['paving_streets']['note']},
    'streets': [{'id': t['id'], 'name': t['name'], 'line': [ll(q) for q in snap(t['px'])], 'width': t['width_m'], 'named': t['named'],
                 'label': t.get('plan_label', ''), 'in1812': cites(t.get('in_1812', [])), 'after': cites([t['after']]) if t.get('after') else []} for t in ST['streets']],
    'squares': [{'id': q['id'], 'name': q['name'], **({'poly': [ll(x) for x in q['px']]} if 'px' in q else {}), **({'at': ll(q['label_px'])} if 'label_px' in q else {}),
                 **({'kremlin': [ll(x) for x in K]} if q.get('kremlin') else {}), 'placed': q['placed'], 'evidence': q['evidence'], 'sources': cites(q['sources']),
                 'note': q.get('mentioned_only', '')} for q in ST['squares']],
    'views': [{'sheet': it['id'], 'from': ll(it['view']['from_px']), 'look': ll(it['view']['look_px']), 'eye': it['view']['eye'], 'placed': it['view']['placed']}
              for it in AR['items'] if it['ground'] == 'moscow' and it.get('flag') in ('V', 'S')],
    'editions': ED_TXT,
    'planDate': '1830',
}
out['city'] = city
out['villages'] = quarters
out['masonry']['buildings'] = buildings
path = os.path.join(ROOT, 'docs', 'img', 'relief', 'field', 'moscow-plan1812.json')
json.dump(out, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('tie written; wrote', os.path.relpath(path, ROOT), 'Kremlin at', tie['anchor_ll'], '%d KB' % (os.path.getsize(path) // 1024))

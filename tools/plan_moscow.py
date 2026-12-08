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
import base64
gj = json.load(open(os.path.join(ROOT, 'docs', 'img', 'relief', man['files']['ground']), encoding='utf-8'))
mk = np.frombuffer(base64.b64decode(gj['marks']), np.uint8).reshape(gr['rows'], gr['cols'])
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
quarters = []
for v in range(v0 - H['reach_px'], v0 + H['reach_px'] + 1, H['lattice_px']):
    for u in range(u0 - H['reach_px'], u0 + H['reach_px'] + 1, H['lattice_px']):
        if math.hypot(u - u0, v - v0) > H['reach_px'] or inside((u, v), K) or inside((u, v), SQUARE) or float(np.hypot(*(riv - np.array([u, v], float)).T).min()) < 45: continue
        if min(math.hypot(u - q[0], v - q[1]) for q in keep) < 50: continue
        kg = inside((u, v), KG)
        quarters.append({'id': 'quarter-%d' % (len(quarters) + 1), 'name': 'Квартал', 'at': ll((u, v)), 'church': False, 'houses': H['per_quarter'], 'town': True,
                         'stone': H['stone_share_kitay'] if kg else H['stone_share'], '_px': [u, v]})
import datetime
T0 = datetime.datetime(1812, 9, 14)
mins = lambda iso: int((datetime.datetime.fromisoformat(iso) - T0).total_seconds() // 60)
blazes = [{'at': ll(b['px']), 'r': b['r'], 'from': mins(b['from']), 'to': mins(b['to']), 'strength': b['strength'], 'drift': b['drift'], 'record': b['record']} for b in C['blazes']['seats']]
cb = C['blazes']['city']
step = max(1, len(quarters) // cb['count'])
for i, q in enumerate(quarters[step // 2::step][:cb['count']]):
    # each seat takes fire at its own hour of the first day of the wind (by its number, not by a source) and burns to the rain
    blazes.append({'at': q['at'], 'r': cb['r'], 'from': mins(cb['from']) + (i * 37) % 600, 'to': mins(cb['to']) - (i * 53) % 480, 'strength': cb['strength'], 'drift': cb['drift'], 'record': cb['record'], 'spread': True})
for q in quarters: del q['_px']
towers = [{'name': t['name'], 'at': ll(t['px']), 'shape': t['shape'], 'height': t['height'], 'gate': t['gate'], 'tent': t['tent'], 'evidence': t['evidence'], 'placed': t['placed'],
           'sources': ['%s, с. %s' % (x['edition'], x['page']) for x in t['sources']]} for t in C['towers']]
buildings = []
for b_ in C['buildings']:
    d = {k: b_[k] for k in ('kind', 'name', 'w', 'l', 'h', 'evidence', 'placed') if k in b_}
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
                'Храмы Соборной площади названы по взаимному положению знаков: на плане они не подписаны. Дома — схема: кварталы по сетке, доля каменных условная, улиц плана нет. Очаги пожара: названные источником места стоят на своих местах; «четыре конца города» разложены по застройке равномерно — это не места из источника. '
                'План составлен в 1830 г., после восстановления взорванного в октябре 1812 г.; рельеф под городом — оценка (сегодняшняя застройка снята), вода и набережные — сегодняшние.')
               % (P['title'], P['date'].split(';')[0], round(inwater * 100), err, round(float(dist.max()))),
       'blazes': blazes,
       'masonry': {'walls': [
           {'id': 'kremlin', 'name': 'Стена Кремля', 'line': [ll(q) for q in F['kremlin']['line_px']], 'height': 13.0, 'thickness': 4.0},
           {'id': 'kitay-gorod', 'name': 'Стена Китай-города', 'line': [ll(q) for q in F['kitay-gorod']['line_px']], 'height': round(21 * FT, 1), 'thickness': round(20 * FT, 1)}], 'towers': towers, 'buildings': buildings}}
path = os.path.join(ROOT, 'docs', 'img', 'relief', 'field', 'moscow-plan1812.json')
json.dump(out, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('tie written; wrote', os.path.relpath(path, ROOT), 'Kremlin at', tie['anchor_ll'])

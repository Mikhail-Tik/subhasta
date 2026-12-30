#!/usr/bin/env python3
"""tools/plan_smolensk.py — what the register says stood at Smolensk in 1812, laid on the measured ground.

    python3 -I tools/plan_smolensk.py

Reads data/research/v52/smolensk_1812.json (the tie of Voronovsky's plan to the relief, made by tools/tie_smolensk.py; the wall's
trace, the suburbs and the roads in the plan's pixels; Orlovsky's list of the 38 towers; the measures of the wall) and writes
docs/img/relief/field/smolensk-plan1812.json — the file field3d/plan1812.ts reads beside the ground:
  frame      where the plan's map covers the ground;
  roads, villages — the roads and the suburbs of the plan (the houses' number is a scheme);
  masonry    the wall along its trace and the towers on it. A tower's place is not surveyed: the gates the plan names (the Dnieper,
             Malakhov and Nikolsky gates) and the Royal bastion are fixed, and the towers between them are set at equal shares of the
             trace in the order of Orlovsky's list (1902) — a reconstruction, said so. Towers lost before 1812 by that list are left out.
  todayCover 'city': what the radar finds on this ground today is mostly a city, so it is not drawn as shrub or wood inside the frame.
No woods are read: the plan's base is a map of about 1912, and its woods are not those of 1812.
"""
import json, math, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
reg = json.load(open(os.path.join(ROOT, 'data', 'research', 'v52', 'smolensk_1812.json'), encoding='utf-8'))
man = next(g for g in json.load(open(os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812', 'grounds.generated.json'), encoding='utf-8'))['grounds'] if g['battleId'] == 'smolensk')
T, P = reg['tie'], reg['plans'][reg['tie']['plan']]
if T.get('kind') != 'relief':
    raise SystemExit('the plan is not tied to the relief yet: run tools/tie_smolensk.py --write')
R = 6371008.8 * math.pi / 180
lat0, lng0 = T['anchor_ll']; ax, ay = T['anchor_px']; s = T['scale_m_per_px']; th = math.radians(T['turn_deg'])
def ll(px):
    dx, dy = (px[0] - ax) * s, (px[1] - ay) * s
    e, n = dx * math.cos(th) + dy * math.sin(th), dx * math.sin(th) - dy * math.cos(th)
    return [round(lat0 + n / R, 6), round(lng0 + e / (R * math.cos(math.radians(lat0))), 6)]
F = {f['id']: f for f in reg['battle']['features']}
wall_px = F['smolensk-wall']['line_px']
ring = wall_px[:-1][::-1]                                    # Orlovsky's order: from the Dnieper gate westwards (counter-clockwise on the plan)
n = len(ring)
seg = [math.dist(ring[i], ring[(i + 1) % n]) for i in range(n)]
total = sum(seg)
def along(px):
    """the place of a point on the ring, as a length from its first vertex (the nearest point of the trace)"""
    best = None
    acc = 0.0
    for i in range(n):
        a, b = ring[i], ring[(i + 1) % n]
        vx, vy = b[0] - a[0], b[1] - a[1]
        t = max(0.0, min(1.0, ((px[0] - a[0]) * vx + (px[1] - a[1]) * vy) / (vx * vx + vy * vy)))
        d = math.dist(px, (a[0] + vx * t, a[1] + vy * t))
        if best is None or d < best[0]: best = (d, acc + seg[i] * t)
        acc += seg[i]
    return best[1]
def at(L):
    L %= total
    for i in range(n):
        if L <= seg[i]:
            a, b = ring[i], ring[(i + 1) % n]
            t = L / seg[i]
            return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
        L -= seg[i]
    return ring[0]
bastion = F['royal-bastion']['line_px']
anchors = {1: along(F['dnieper-gate']['px']), 12: along(bastion[0]), 13: along(bastion[4]), 20: along(F['malakhov-gate']['px']), 25: along(F['nikolsky-gate']['px'])}
anchors[39] = anchors[1] + total                               # the ring closes at the Dnieper gate
keys = sorted(anchors)
L0 = anchors[1]
pos = {}
for a, b in zip(keys[:-1], keys[1:]):
    la, lb = anchors[a], anchors[b]
    while lb < la: lb += total
    for k in range(a, b):
        pos[k] = la + (lb - la) * (k - a) / (b - a)
LOST = {2: 'взорвана в 1722 г.', 5: 'разобрана в 1803 г.', 11: 'взорвана в 1610 г.', 12: 'разобрана при устройстве бастиона', 13: 'разобрана при устройстве бастиона',
        22: 'взорвана в 1633 г.', 35: 'разобрана в 1782 г.'}
SAZHEN = 2.1336
towers = []
for t in reg['towers']:
    k = t['n']
    if k in LOST: continue
    shape = 'round' if 'кругл' in t['shape'] else 'square'
    gate = 'ворота' in t['name'].lower() or 'ворот' in t['shape']
    h = 13 * SAZHEN if k == 1 else 16.0
    towers.append({'n': k, 'name': t['name'], 'shape': shape, 'gate': gate, 'at': ll(at(pos[k])), 'height': round(h * (0.5 if k == 23 else 1), 1),
                   'fate': t['fate'], 'placed': 'по названным на плане воротам' if k in anchors else 'равными долями трассы между воротами, порядок по Орловскому',
                   'source': 'И. И. Орловский. Смоленск и его стены. Смоленск, 1902, с. %s' % t['source']['page']})
def inside(px, poly):
    on = False
    for i in range(len(poly)):
        a, b = poly[i], poly[i - 1]
        if (a[1] > px[1]) != (b[1] > px[1]) and px[0] < (b[0] - a[0]) * (px[1] - a[1]) / (b[1] - a[1]) + a[0]: on = not on
    return on
# the town inside the walls: quarters of houses on a 50-pixel lattice (≈ 220 m), kept 25 px off the wall — a scheme, not a survey
quarters = []
xs, ys = [q[0] for q in wall_px], [q[1] for q in wall_px]
for v in range(int(min(ys)) + 30, int(max(ys)), 50):
    for u in range(int(min(xs)) + 30, int(max(xs)), 50):
        if inside((u, v), wall_px) and all(inside((u + a, v + b), wall_px) for a, b in ((25, 0), (-25, 0), (0, 25), (0, -25))):
            quarters.append({'id': 'quarter-%d' % (len(quarters) + 1), 'name': 'Квартал в стенах', 'at': ll((u, v)), 'church': False, 'houses': 18})
# v56: the town one walks in — the quarters inside the wall and its streets as lines, read off the same scan (tools/blocks_smolensk.py);
# the lattice above stays only as the yards' places (no houses of its own)
for q in quarters: q['houses'] = 0
import numpy as np
from PIL import Image, ImageDraw
V56 = os.path.join(ROOT, 'data', 'research', 'v56')
BS = json.load(open(os.path.join(V56, 'smolensk_blocks.json'), encoding='utf-8'))
AR = json.load(open(os.path.join(V56, 'archive_cities.json'), encoding='utf-8'))
gr, o = man['grid'], man['origin']
kx, kz = R * math.cos(math.radians(o['lat'])), R
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import gridfile
hgt = gridfile.read(os.path.join(ROOT, 'docs', 'img', 'relief', man['files']['ground']))[1]['heights'] * man['heights']['unit'] + man['heights']['base']
def local(la_ln): return ((la_ln[1] - o['lng']) * kx, (o['lat'] - la_ln[0]) * kz)
x0g, z0g = (gr['west'] - o['lng']) * kx, (o['lat'] - gr['north']) * kz
dxg, dzg = gr['stepLng'] * kx, gr['stepLat'] * kz
def height(x, z):
    gx, gz = (x - x0g) / dxg, (z - z0g) / dzg
    i, j = int(gx), int(gz); fx, fz = gx - i, gz - j
    return float(hgt[j, i] * (1 - fx) * (1 - fz) + hgt[j, i + 1] * fx * (1 - fz) + hgt[j + 1, i] * (1 - fx) * fz + hgt[j + 1, i + 1] * fx * fz)
def back(x, z): return [round(o['lat'] - z / kz, 6), round(o['lng'] + x / kx, 6)]
TW = {t['name']: local(t['at']) for t in towers}
BLD = {b['name']: local(ll(b['px'])) for b in reg.get('buildings', [])}
wc = np.mean(np.array([local(ll(q)) for q in wall_px]), 0)
views = []
for it in AR['items']:
    if it['ground'] != 'smolensk' or it.get('flag') not in ('V', 'S'): continue
    v = it['view']
    if 'tower' in v:
        tx, tz = TW[v['tower']]
        d = np.array([tx - wc[0], tz - wc[1]]); d /= np.linalg.norm(d)
        fr, lk = (tx + d[0] * v['out_m'], tz + d[1] * v['out_m']), (tx, tz)
    elif 'high_ring_m' in v:
        bx, bz = BLD[v['building']]
        best = None
        for r_ in range(v['high_ring_m'][0], v['high_ring_m'][1] + 1, 25):
            for a_ in range(0, 360, 6):
                x, z = bx + r_ * math.sin(math.radians(a_)), bz - r_ * math.cos(math.radians(a_))
                hh = height(x, z)
                if best is None or hh > best[0]: best = (hh, x, z)
        fr, lk = (best[1], best[2]), (bx, bz)
    else:
        bx, bz = BLD[v['building']]
        b_ = math.radians(v['bearing'])
        fr, lk = (bx, bz), (bx + 500 * math.sin(b_), bz - 500 * math.cos(b_))
    views.append({'sheet': it['id'], 'from': back(*fr), 'look': back(*lk), 'eye': v['eye'], 'placed': v['placed']})
town_blocks = [b for b in BS['blocks'] if b.get('town')]
# the paving: the paper between the quarters inside the wall, on the ground's frame (2.0 m a texel)
spx = np.asarray(Image.open(os.path.join(V56, 'smolensk_blocks_streets.png')).convert('L')) > 127
WX0, WY0 = BS['window_px'][0], BS['window_px'][1]
N, HALF = 1024, 1024.0
rect = [round(float(wc[0] - HALF), 1), round(float(wc[1] - HALF), 1), round(float(wc[0] + HALF), 1), round(float(wc[1] + HALF), 1)]
gxs = rect[0] + (np.arange(N) + 0.5) * (2 * HALF / N); gzs = rect[1] + (np.arange(N) + 0.5) * (2 * HALF / N)
XX, ZZ = np.meshgrid(gxs, gzs)
e_ = (XX - (lng0 - o['lng']) * kx) * math.cos(math.radians(lat0)) / math.cos(math.radians(o['lat']))
n_ = -(ZZ - (o['lat'] - lat0) * kz)
PU, PV = ax + (e_ * math.cos(th) + n_ * math.sin(th)) / s, ay + (e_ * math.sin(th) - n_ * math.cos(th)) / s
iu, iv = np.round(PU - WX0).astype(int), np.round(PV - WY0).astype(int)
okp = (iu >= 0) & (iv >= 0) & (iu < spx.shape[1]) & (iv < spx.shape[0])
street = np.zeros((N, N), bool); street[okp] = spx[iv[okp], iu[okp]]
im_ = Image.new('L', (spx.shape[1], spx.shape[0]), 0); dr = ImageDraw.Draw(im_)
for b in town_blocks: dr.polygon([(x - WX0, y - WY0) for x, y in b['px']], fill=255)
qa = np.asarray(im_) > 127; inq = np.zeros((N, N), bool); inq[okp] = qa[iv[okp], iu[okp]]
mask_path = os.path.join(ROOT, 'docs', 'img', 'relief', 'field', 'smolensk-city1912.png')
Image.fromarray(np.stack([street, np.zeros_like(street), inq & ~street], -1).astype(np.uint8) * 255, 'RGB').save(mask_path, optimize=True)
city = {
    'blocks': [{'p': [ll(q) for q in b['px']], 'f': b['front']} for b in town_blocks], 'rows': [],
    'lanes': [[ll(q) for q in l] for l in BS['streets']],
    # the road the columns took from gate to gate, between our own houses (a reconstruction: data/research/v97)
    'march': [r['line'] for r in json.load(open(os.path.join(ROOT, 'data', 'research', 'v97', 'smolensk_march_road.json')))['roads']],
    'town': [ll(q) for q in wall_px],
    'blocksNote': BS['what'] + ' ' + BS['limits'],
    'paving': {'file': 'field/smolensk-city1912.png', 'rect': rect, 'note': 'Улицы внутри стены — бумага плана между кварталами; мощение — реконструкция: чем были мощены улицы Смоленска в 1812 г., источники пакета не говорят.'},
    'streets': [], 'squares': [], 'views': views, 'editions': {}, 'planDate': '1912', 'stone': [0.2, 0.2],
    'planName': 'плану Вороновского (1912, с. 125; основа — карта около 1912 г., привязка ±59 м)',
}
# the fire of the night of 5–6 (17–18) August: the seats the records place, and the town's own spread over its quarters (the register's
# `blazes` says what is read and what is assumed); minutes run from the first day of the battle
import datetime
T0 = datetime.datetime(1812, 8, 16)
mins = lambda iso: int((datetime.datetime.fromisoformat(iso) - T0).total_seconds() // 60)
FB, BB = reg['blazes'], {b['name']: b for b in reg.get('buildings', [])}
def seat_px(b):
    if 'feature' in b: return F[b['feature']]['px']
    q = BB[b['building']]; return [(q['px'][0] + q['to_px'][0]) / 2, (q['px'][1] + q['to_px'][1]) / 2]
blazes = [{'at': ll(seat_px(b)), 'r': b['r'], 'from': mins(b['from']), 'to': mins(b['to']), 'strength': b['strength'], 'drift': b['drift'], 'record': b['id']} for b in FB['seats']]
cb = FB['city']
for i, q in enumerate(quarters):
    # each quarter takes fire at its own hour, by its number and not by a source
    blazes.append({'at': q['at'], 'r': cb['r'], 'from': mins(cb['from']) + (i * 97) % cb['spreadMinutes'], 'to': mins(cb['to']) - (i * 53) % 180, 'strength': cb['strength'], 'drift': cb['drift'], 'record': cb['record'], 'spread': True})
W = reg['wall']
out = {
    'format': 'chronoglobe plan of the time on the ground grid, v1', 'battle': 'smolensk', 'plan': T['plan'],
    'title': P['title'], 'author': 'В. М. Вороновский', 'year': 1912, 'in': P['in'],
    'scan': {'item': P['scan']['item'], 'read_url': 'https://archive.org/details/' + P['scan']['item'], 'leaf': P['scan']['leaf'], 'sha256': P['scan']['sha256']},
    'tie': {'method': 'русло Днепра на плане наложено на измеренное русло (подобие: масштаб, поворот, сдвиг)', 'scaleMetresPerPx': T['scale_m_per_px'], 'turnDeg': T['turn_deg'],
            'pairs': T['river_fit']['points'], 'rmsMetres': round(T['river_fit']['rms_m']), 'checkMetres': T['river_fit']['p90_m']},
    'grid': {'cols': man['grid']['cols'], 'rows': man['grid']['rows']},
    'woodShare': 0, 'coveredShare': 0, 'woodIndex': '', 'woodShareOfCell': '',
    'frame': [ll([P['frame_px'][0], P['frame_px'][1]]), ll([P['frame_px'][2], P['frame_px'][1]]), ll([P['frame_px'][2], P['frame_px'][3]]), ll([P['frame_px'][0], P['frame_px'][3]])],
    'holes': [], 'todayCover': 'city',
    'roads': [{'id': f['id'], 'name': f['name'], 'line': [ll(q) for q in f['line_px']]} for f in reg['battle']['features'] if f['kind'] == 'road'],
    'villages': [{'id': f['id'], 'name': f['name'], 'at': ll(f['px']), 'church': False, 'houses': 26} for f in reg['battle']['features']
                 if f['kind'] == 'village' and f['id'].endswith('suburb')] + quarters,
    'blazes': blazes,
    'evidence': 'mentioned', 'certainty': 'S',
    'note': ('Документ: «%s», %s (скан archive.org, лист %d). План привязан к рельефу по руслу Днепра: %d точек, расхождение русел — СКО %d м, 90 %% точек ближе %d м; '
             'масштаб %s м в пикселе при %s по линейке плана. Проверка по штрихам склонов ничего не подтвердила и не опровергла (город сгладил склоны). '
             'С плана взяты трасса стены, Королевский бастион, ворота, предместья и дороги; леса не взяты: основа плана — карта около 1912 г. '
             'Стена нарисована высотой 12 м и толщиной 5 м: источники расходятся — до 7 саженей и до 3 в толщину (Орловский, 1902, с. 16), '
             '25–40 и 10–18 футов (Богданович, 1859, т. 1, с. 251), 49 и 14 футов (Бартенев, 1912, с. 41). Башен на земле %d из 38 перечня Орловского '
             '(утраченные до 1812 г. не стоят); место башни между названными воротами — равные доли трассы, это реконструкция. '
             'Кварталы и улицы в стенах — с того же плана, прочитаны машинно (tools/blocks_smolensk.py); дома вдоль них — реконструкция: тип, этажность, облик и число; дома в предместьях — схема (число условное): из 2250 обывательских домов после пожара уцелело 350 (Богданович, т. 1, с. 272). '
             'Пожар: записи называют Рачевку и мост, о прочем говорят «город горит» (Богданович, с. 264–268); очаги внутри стены разложены по кварталам, их места и часы — реконструкция.')
            % (P['title'], P['in'], P['scan']['leaf'], T['river_fit']['points'], round(T['river_fit']['rms_m']), round(T['river_fit']['p90_m']),
               ('%.2f' % T['scale_m_per_px']).replace('.', ','), ('%.2f' % T['scale_bar_m_per_px']).replace('.', ','), len(towers)),
    'city': city,
    'masonry': {
        'walls': [{'id': 'smolensk-wall', 'name': 'Крепостная стена 1595–1602 гг.', 'line': [ll(q) for q in wall_px], 'height': 12.0, 'thickness': 5.0,
                   'measures': [{'value': x['value'], 'source': x['sources'][0]} for x in W['height'] + W['thickness']],
                   # L-117: whose men stand behind the teeth, and who says so
                   'guard': W['guard']}],
        'towers': towers,
        # churches by the plan's cross signs and the bridge (the register's `buildings`): places from the sheet, shapes a reconstruction
        'buildings': [{**{k: b[k] for k in ('kind', 'name', 'w', 'l', 'h', 'evidence', 'placed') if k in b}, 'at': ll(b['px']), 'yaw': b.get('yaw', 0),
                       **({'to': ll(b['to_px'])} if 'to_px' in b else {})} for b in reg.get('buildings', [])],
        # L-119: the boat bridges, there from an hour to an hour (minutes from the first day of the battle)
        'floats': [{'name': b['name'], 'at': ll(b['px']), 'to': ll(b['to_px']), 'w': b['w'], 'from': mins(b['from']), 'until': mins(b['to']), 'evidence': b['evidence'], 'placed': b['placed']} for b in reg.get('floats', [])],
        # L-123: the fords, the water's depth in metres
        'fords': [{'name': b['name'], 'at': ll(b['px']), 'to': ll(b['to_px']), 'w': b['w'], 'depth': b['depth'], 'evidence': b['evidence'], 'placed': b['placed']} for b in reg.get('fords', [])],
        # L-122: the wounded who go from a gate through the town and over its bridge: who says so, which gate, whose men, the minutes
        **({'exodus': {**{k: reg['exodus'][k] for k in ('gate', 'parties', 'units', 'evidence', 'placed', 'sources')}, 'from': mins(reg['exodus']['from']), 'until': mins(reg['exodus']['to'])}} if 'exodus' in reg else {}),
    },
}
path = os.path.join(ROOT, 'docs', 'img', 'relief', 'field', 'smolensk-plan1812.json')
json.dump(out, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('town: %d quarters inside the wall, %d streets as lines, %d views; paving %d KB' % (len(town_blocks), len(BS['streets']), len(views), os.path.getsize(mask_path) // 1024))
print('wrote %s: wall %d points, %d towers standing in 1812 of 38, %d suburbs, %d roads' % (os.path.relpath(path, ROOT), len(wall_px), len(towers), len(out['villages']), len(out['roads'])))

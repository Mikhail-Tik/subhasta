#!/usr/bin/env python3
"""tools/plan_petersburg.py — St Petersburg by the plan of 1776, laid on the measured ground.

    python3 -I tools/plan_petersburg.py

Reads data/research/v57/petersburg_1812.json (the tie of Roth's plan to the relief by the Neva's water, made by
tools/tie_petersburg.py; the plan's main buildings by its legend; the fortress's trace) and data/research/v57/petersburg_blocks.json
(the quarters read off the scan by tools/blocks_petersburg.py) and writes docs/img/relief/field/petersburg-plan1812.json — the file
field3d/plan1812.ts reads beside the ground — and petersburg-city1776.png (the streets' paper and the quarters on the ground's frame,
2.3 m a texel):
  frame      where the plan's map covers the ground;
  masonry    the fortress's wall along the plan's red line; the cathedral, the Admiralty, the Winter Palace, the Senate, the churches
             of St Isaac and of Our Lady of Kazan at the plan's signs — places from the sheet, shapes and heights a reconstruction;
  city       the quarters (stone where the plan washes them red, wooden where yellow — its own explication), the edges that face a
             street, the paving;
  todayCover 'city': what the radar finds on this ground today is a city, so it is not drawn as shrub or wood inside the frame.
No woods and no roads are read. The plan is of 1776: what was built or rebuilt by 1812 it does not show, and the cards say so.
"""
import base64, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V57 = os.path.join(ROOT, 'data', 'research', 'v57')
reg = json.load(open(os.path.join(V57, 'petersburg_1812.json'), encoding='utf-8'))
BS = json.load(open(os.path.join(V57, 'petersburg_blocks.json'), encoding='utf-8'))
man = next(g for g in json.load(open(os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812', 'grounds.generated.json'), encoding='utf-8'))['grounds'] if g['battleId'] == 'petersburg')
T, P = reg['tie'], reg['plans'][reg['tie']['plan']]
if T.get('kind') != 'relief': raise SystemExit('the plan is not tied to the relief yet: run tools/tie_petersburg.py --write')
R = 6371008.8 * math.pi / 180
lat0, lng0 = T['anchor_ll']; ax, ay = T['anchor_px']; s = T['scale_m_per_px']; th = math.radians(T['turn_deg'])


def ll(px):
    dx, dy = (px[0] - ax) * s, (px[1] - ay) * s
    e, n = dx * math.cos(th) + dy * math.sin(th), dx * math.sin(th) - dy * math.cos(th)
    return [round(lat0 + n / R, 6), round(lng0 + e / (R * math.cos(math.radians(lat0))), 6)]


gr, o = man['grid'], man['origin']
kx, kz = R * math.cos(math.radians(o['lat'])), R
def local(la_ln): return ((la_ln[1] - o['lng']) * kx, (o['lat'] - la_ln[0]) * kz)
def L(px): return local(ll(px))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gridfile                                                  # the ground is a grid file (PNG), not JSON
marks = gridfile.read(os.path.join(ROOT, 'docs', 'img', 'relief', man['files']['ground']))[1]['marks'].reshape(gr['rows'], gr['cols'])
x0g, z0g = (gr['west'] - o['lng']) * kx, (o['lat'] - gr['north']) * kz
dxg, dzg = gr['stepLng'] * kx, gr['stepLat'] * kz
def wet(x, z):
    i, j = int(round((x - x0g) / dxg)), int(round((z - z0g) / dzg))
    return 0 <= i < gr['cols'] and 0 <= j < gr['rows'] and bool(marks[j, i] & 4)
def inside(p, poly):
    on = False
    for i in range(len(poly)):
        a, b = poly[i], poly[i - 1]
        if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]: on = not on
    return on

F = {f['id']: f for f in reg['battle']['features']}
fort_px = F['peter-paul-fortress']['line_px']
# the buildings: a hall from one end of its axis to the other, or a body at its sign turned along two points of the sheet
buildings, foot = [], []
for b in reg['buildings']:
    r = {k: b[k] for k in ('kind', 'name', 'w', 'h', 'evidence', 'placed', 'since', 'until', 'story', 'note', 'sources', 'what') if k in b}
    if 'poly_px' in b or 'poly_ll' in b:
        # an outline: off the sheet's pixels, or given on the ground (lat, lng) where a text places it from a point of the plan
        r['poly'] = [ll(q) for q in b['poly_px']] if 'poly_px' in b else b['poly_ll']
        r['at'] = [round(sum(q[0] for q in r['poly']) / len(r['poly']), 6), round(sum(q[1] for q in r['poly']) / len(r['poly']), 6)]
        r.setdefault('w', 0)
        cx, cz = local(r['at'])
        Q = [local(q) for q in r['poly']]
        foot.append((cx, cz, 0.0, min(x for x, _ in Q) - cx - 6, max(x for x, _ in Q) - cx + 6, cz - max(z for _, z in Q) - 6, cz - min(z for _, z in Q) + 6))
        buildings.append(r)
        continue
    if 'from_px' in b:
        (xa, za), (xb, zb) = L(b['from_px']), L(b['to_px'])
        r['at'] = ll([(b['from_px'][0] + b['to_px'][0]) / 2, (b['from_px'][1] + b['to_px'][1]) / 2])
        r['l'] = round(math.hypot(xb - xa, zb - za) + b['w'], 1)          # the wings meet at the corners
        r['yaw'] = round(math.degrees(math.atan2(zb - za, xb - xa)), 1)
    else:
        r['at'] = ll(b['px'])
        if 'l' in b: r['l'] = b['l']
        elif b['kind'] == 'spire': r['l'] = b['w']
        if 'yaw_from_px' in b:
            (xa, za), (xb, zb) = L(b['yaw_from_px'][0]), L(b['yaw_from_px'][1])
            r['yaw'] = round(math.degrees(math.atan2(zb - za, xb - xa)), 1)
    cx, cz = local(r['at'])
    # the ground it covers: [a0, a1, v0, v1] in metres along its turn and across it to its left (a cathedral with its colonnade),
    # or its length and width round its middle; 6 m round either
    a0, a1, v0, v1 = b['foot_m'] if 'foot_m' in b else (-r.get('l', r['w']) / 2, r.get('l', r['w']) / 2, -r['w'] / 2, r['w'] / 2)
    foot.append((cx, cz, r.get('yaw', 0.0), a0 - 6, a1 + 6, v0 - 6, v1 + 6))
    buildings.append(r)
def under_building(x, z):
    for cx, cz, yaw, a0, a1, v0, v1 in foot:
        c, sn = math.cos(math.radians(yaw)), math.sin(math.radians(yaw)); dx, dz = x - cx, z - cz
        a, v = c * dx + sn * dz, sn * dx - c * dz          # v: to the left of the turn (the field's b is −v)
        if a0 < a < a1 and v0 < v < v1: return True
    return False
fort_local = [L(q) for q in fort_px]
# the quarters: off the water of today, out of the fortress, off the main buildings, not thinner than ≈ 15 m
blocks, dropped = [], {'water': 0, 'fortress': 0, 'building': 0, 'thin': 0}
for b in BS['blocks']:
    if b['rect_px'][1] < 8: dropped['thin'] += 1; continue
    pts = [L(q) for q in b['px']]
    cx, cz = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
    if inside((cx, cz), fort_local): dropped['fortress'] += 1; continue
    if sum(wet(*p) for p in pts) > len(pts) / 2 or wet(cx, cz): dropped['water'] += 1; continue
    if under_building(cx, cz): dropped['building'] += 1; continue
    blocks.append({'p': [ll(q) for q in b['px']], 'f': b['front'], **({'kg': 1} if b['stone'] else {})})
# the paving: the streets' paper of the plan, laid on the ground's frame round the Admiralty (2.3 m a texel)
spx = np.asarray(Image.open(os.path.join(V57, 'petersburg_blocks_streets.png')).convert('L')) > 127
WX0, WY0 = BS['streets_png']['origin_px']; SQ = BS['streets_png']['scale']
ca = L(F['admiralty']['px'])
N, HALF = 2048, 2400.0
rect = [round(float(ca[0] - HALF), 1), round(float(ca[1] - HALF), 1), round(float(ca[0] + HALF), 1), round(float(ca[1] + HALF), 1)]
gxs = rect[0] + (np.arange(N) + 0.5) * (2 * HALF / N); gzs = rect[1] + (np.arange(N) + 0.5) * (2 * HALF / N)
XX, ZZ = np.meshgrid(gxs, gzs)
e_ = (XX - (lng0 - o['lng']) * kx) * math.cos(math.radians(lat0)) / math.cos(math.radians(o['lat']))
n_ = -(ZZ - (o['lat'] - lat0) * kz)
PU, PV = ax + (e_ * math.cos(th) + n_ * math.sin(th)) / s, ay + (e_ * math.sin(th) - n_ * math.cos(th)) / s
iu, iv = np.floor((PU - WX0) / SQ).astype(int), np.floor((PV - WY0) / SQ).astype(int)
okp = (iu >= 0) & (iv >= 0) & (iu < spx.shape[1]) & (iv < spx.shape[0])
street = np.zeros((N, N), bool); street[okp] = spx[iv[okp], iu[okp]]
im_ = Image.new('L', (spx.shape[1], spx.shape[0]), 0); dr = ImageDraw.Draw(im_)
for b in BS['blocks']: dr.polygon([((x - WX0) / SQ, (y - WY0) / SQ) for x, y in b['px']], fill=255)
qa = np.asarray(im_) > 127; inq = np.zeros((N, N), bool); inq[okp] = qa[iv[okp], iu[okp]]
# the sheet's ink — a quarter's outline, a street's written name — is paper too: a gap narrower than 30 m between the paper of a street
# and a quarter is that street, up to the houses' wall (the meadow round the Admiralty and the river are wider and stay as they are)
from PIL import ImageFilter
town = Image.fromarray((street | inq).astype(np.uint8) * 255, 'L')
by_houses = np.asarray(Image.fromarray(inq.astype(np.uint8) * 255, 'L').filter(ImageFilter.MaxFilter(17))) > 127
street |= (np.asarray(town.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.MinFilter(13))) > 127) & by_houses & ~inq
mask_path = os.path.join(ROOT, 'docs', 'img', 'relief', 'field', 'petersburg-city1776.png')
def keep_png(img, path):
    """the picture written only where its pixels differ from the file's: a PNG coder of another version writes other bytes for the
    same picture, and a run on the same data changes no file"""
    if os.path.exists(path):
        old = Image.open(path)
        if old.mode == img.mode and old.size == img.size and np.array_equal(np.asarray(old), np.asarray(img)):
            return
    img.save(path, optimize=True)
keep_png(Image.fromarray(np.stack([street, np.zeros_like(street), inq & ~street], -1).astype(np.uint8) * 255, 'RGB'), mask_path)
WF = T['water_fit']
city = {
    'blocks': blocks, 'rows': [],
    'blocksNote': BS['what'] + ' ' + BS['limits'],
    'paving': {'file': 'field/petersburg-city1776.png', 'rect': rect, 'note': 'Улицы — бумага плана 1776 г. между кварталами; мощение — реконструкция: чем были мощены улицы Петербурга в 1812 г., источники пакета не говорят.'},
    'streets': [], 'squares': [], 'views': [], 'planDate': '1776',
    # the editions the buildings' sources name ('<edition>, с. N'), as their cards print them
    'editions': {e: '%s. %s' % (reg['editions_battle'][e]['author_or_institution'], reg['editions_battle'][e]['title'])
                 for e in sorted({s.split(', с. ')[0] for b in buildings for s in b.get('sources', [])})},
    # the plan washes stone houses red and wooden ones yellow: a red quarter is mostly stone, a yellow one mostly wooden
    'stone': [0.08, 0.9],
    'planName': 'плану Петербурга 1776 г. (Х. М. Рот; привязка ±%d м)' % T['error_m'],
}
out = {
    'format': 'chronoglobe plan of the time on the ground grid, v1', 'battle': 'petersburg', 'plan': T['plan'],
    'title': P['title'], 'author': 'Х. М. Рот (Christoph Melchior Roth)', 'year': 1776, 'in': P['in'],
    'scan': {'item': '77695833', 'read_url': P['item'], 'sha256': P['scan']['sha256']},
    'tie': {'method': 'вода Невы и её рукавов на плане наложена на измеренную воду (подобие: масштаб, поворот, сдвиг)', 'scaleMetresPerPx': T['scale_m_per_px'], 'turnDeg': T['turn_deg'],
            'pairs': WF['edge_points'], 'rmsMetres': WF['edge_median_m'], 'checkMetres': WF['edge_p90_m']},
    'grid': {'cols': gr['cols'], 'rows': gr['rows']},
    'woodShare': 0, 'coveredShare': 0, 'woodIndex': '', 'woodShareOfCell': '',
    'frame': [ll([P['frame_px'][0], P['frame_px'][1]]), ll([P['frame_px'][2], P['frame_px'][1]]), ll([P['frame_px'][2], P['frame_px'][3]]), ll([P['frame_px'][0], P['frame_px'][3]])],
    'holes': [], 'todayCover': 'city', 'roads': [], 'villages': [],
    'evidence': 'documented', 'certainty': 'S',
    'note': ('Документ: «%s», %s (скан LOC, %s). План привязан к рельефу по воде: Нева, её рукава и Невки на листе наложены на сегодняшнюю воду; кромки расходятся — медиана %d м, '
             'девять точек из десяти ближе %d м (берега с 1776 г. одеты в гранит и местами сдвинуты, западный берег намыт в XX в. и в счёт не входит); масштаб %s м в пикселе при %s по линейке плана. '
             'С плана взяты главные здания по его списку (крепость, собор, Адмиралтейство, Зимний дворец, Сенат, Исаакиевская и Казанская церкви), след крепостной стены и кварталы. '
             'Облик и высота зданий — реконструкция; крепостная стена нарисована высотой 10 м и толщиной 18 м — допущение, источники пакета их не дают. '
             'Кварталы прочитаны машинно (tools/blocks_petersburg.py): красные на плане — каменные дома и места под них, жёлтые — деревянные (по «Изъяснению» плана); дома вдоль улиц — реконструкция: тип, этажность, облик и число. '
             'План 1776 г. не показывает того, что построено между 1776 и 1812 гг.')
            % (P['title'], P['in'], P['item'], WF['edge_median_m'], WF['edge_p90_m'], ('%.2f' % T['scale_m_per_px']).replace('.', ','), ('%.2f' % WF['scale_bar_m_per_px']).replace('.', ',')),
    'city': city,
    'masonry': {
        'walls': [{'id': 'peter-paul-fortress', 'name': 'Петропавловская крепость', 'line': [ll(q) for q in fort_px], 'height': 10.0, 'thickness': 18.0}],
        'towers': [],
        'buildings': buildings,
    },
}
path = os.path.join(ROOT, 'docs', 'img', 'relief', 'field', 'petersburg-plan1812.json')
json.dump(out, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('town: %d quarters (stone %d) of %d read; dropped %s; paving %d KB' % (len(blocks), sum(1 for b in blocks if b.get('kg')), len(BS['blocks']), dropped, os.path.getsize(mask_path) // 1024))
print('wrote %s: %d buildings, the fortress wall %d points' % (os.path.relpath(path, ROOT), len(buildings), len(fort_px)))

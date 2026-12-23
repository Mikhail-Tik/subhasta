#!/usr/bin/env python3
"""tools/plan_paris.py — Paris on the measured ground: the Bastille of 14 July 1789 and the Paris of 30–31 March 1814 on one ground.

    python3 -I tools/plan_paris.py

Reads data/research/v63/paris_1789.json and paris_1814.json (the plan of 1705 tied by the Seine, tools/tie_paris.py; the plan of the
castle of 1789 read off its sheet; the places of 1814) and writes docs/img/relief/field/paris-plan1812.json — the file
field3d/plan1812.ts reads beside the ground (both moments read the same file; what stood only for a while carries `since` / `until`, ISO days):
  masonry.castles  the Bastille (to 1789): eight round towers at the plan's circles, the curtains between them to the towers' height
                   («élevés à la hauteur des tours», p. 4), the great court and the court of the well open to the sky, the dry moat
                   25 feet deep (p. 3) round them inside an outer wall 60 feet high from the moat's floor (p. 19), the bastion with its
                   garden toward the faubourg, the drawbridge before the gate between towers 4 and 5 (p. 7), raised — as in the siege;
  masonry.buildings  the Hôtel du Gouvernement before the castle (1789); the Louvre's square court, its long gallery and the Tuileries,
                   Notre-Dame (both moments); the column on the Place Vendôme (1814, by Mikhailovsky-Danilevsky, p. 58);
  city             the town: the quarters of the plan of 1705 read off the scan (tools/blocks_paris.py), the edges that face a street,
                   the streets' paper as the paving (paris-city1705.png beside the file), Paris houses (style 'paris'), drawn whole
                   round the Bastille.
The castle is laid by the plan of 1705: its west face at the end of the street of Saint-Antoine, its bastion toward the faubourg. Its
size is the plan of 1789 scaled by the text (the great court «environ 120 pieds» by 80, p. 3). Heights of towers are not in the text:
24 m above the street is ours. Every element carries its place and its sources; what is ours is labelled a reconstruction.
It also writes the places a painter's camera is set by into the ground's manifest (`anchors`): in the entry `bastille` the castle's
towers, gate, bridges, courts and the street; in the entry `paris` the places of 1814 (the heights, the batteries, the palaces, the
column, the Bastille's site).
"""
import json, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V63 = os.path.join(ROOT, 'data', 'research', 'v63')
R89 = json.load(open(os.path.join(V63, 'paris_1789.json'), encoding='utf-8'))
R14 = json.load(open(os.path.join(V63, 'paris_1814.json'), encoding='utf-8'))
MAN = os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812', 'grounds.generated.json')
man_all = json.load(open(MAN, encoding='utf-8'))
man = next(g for g in man_all['grounds'] if g['battleId'] == 'paris')
T, P = R89['tie'], R89['plans']['defer-1705']
if T.get('kind') != 'relief': raise SystemExit('the plan is not tied to the relief yet: run tools/tie_paris.py --write')
R = 6371008.8 * math.pi / 180
lat0, lng0 = T['anchor_ll']; ax, ay = T['anchor_px']; s = T['scale_m_per_px']; th = math.radians(T['turn_deg'])
gr, o = man['grid'], man['origin']
kx, kz = R * math.cos(math.radians(o['lat'])), R


def ll(px):
    dx, dy = (px[0] - ax) * s, (px[1] - ay) * s
    e, n = dx * math.cos(th) + dy * math.sin(th), dx * math.sin(th) - dy * math.cos(th)
    return [round(lat0 + n / R, 6), round(lng0 + e / (R * math.cos(math.radians(lat0))), 6)]
def keep_png(img, path):
    """the picture written only where its pixels differ from the file's: a PNG coder of another version writes other bytes for the
    same picture, and a run on the same data changes no file"""
    if os.path.exists(path):
        old = Image.open(path)
        if old.mode == img.mode and old.size == img.size and np.array_equal(np.asarray(old), np.asarray(img)):
            return
    img.save(path, optimize=True)
def local(la_ln): return ((la_ln[1] - o['lng']) * kx, (o['lat'] - la_ln[0]) * kz)
def back(x, z): return [round(o['lat'] - z / kz, 6), round(o['lng'] + x / kx, 6)]


# ── the castle: the sheet of 1789 in metres, turned so that its top (the faubourg) points where the plan of 1705 sends it ──
C = R89['castle']
m_px = C['foot_m'] / C['px_per_foot']
wa, wb = local(ll(C['placed_on_defer']['west_face_mid_px'])), local(ll(C['placed_on_defer']['east_px']))
ex, ez = wb[0] - wa[0], wb[1] - wa[1]; L = math.hypot(ex, ez); ex, ez = ex / L, ez / L      # east on the ground (the sheet's up)
sx, sz = -ez, ex                                                                                  # south on the ground: the sheet's right
x0p, y0p = C['west_face_mid_px']
def cpt(px):
    """a point of the castle's sheet → [lat, lng]: the sheet's right is south, its up is east, its west face middle on the plan's"""
    a, b = (px[0] - x0p) * m_px, (y0p - px[1]) * m_px          # a: to the right (south), b: up (east)
    return back(wa[0] + sx * a + ex * b, wa[1] + sz * a + ez * b)
SRC89, SRC14 = R89['editions_battle'], R14['editions_battle']
def cite(eds, ed, page, says=''):
    e = eds[ed]
    return '%s. %s, с. %s%s' % (e['author_or_institution'], e['title'], page, (': ' + says) if says else '')
placed_castle = ('по плану замка 1789 г. (лист n54 копии Newberry Library), положенному на план Парижа 1705 г.: западный фасад — у конца улицы Сент-Антуан, '
                 'бастион с садом — к предместью; привязка плана 1705 г. по Сене ±%d м, место замка на нём — ещё ±30 м' % T['error_m'])
H = C['heights']
TCX, TCY = sum(t['px'][0] for t in C['towers']) / len(C['towers']), sum(t['px'][1] for t in C['towers']) / len(C['towers'])
def out40(p):
    dx, dy = p[0] - TCX, p[1] - TCY; d = math.hypot(dx, dy)
    return [p[0] + dx / d * 40, p[1] + dy / d * 40]
castle = {
    'id': 'bastille', 'name': 'Бастилия', 'until': '1789-07-14',
    'towers': [{'name': t['name'], 'n': t['n'], 'at': cpt(t['px']), 'r': round(C['tower_r_px'] * m_px, 2)} for t in C['towers']],
    # the curtains' outline: through the towers' middles, set out 40 px of the sheet (≈ 3.4 m) so the courts lie wholly inside it
    'body': [cpt(out40(t['px'])) for t in C['towers']],
    'courts': [[cpt(p) for p in C['courts']['great']], [cpt(p) for p in C['courts']['well']]],
    'height': H['tower_m'], 'moatDepth': round(H['moat_depth_ft'] * C['foot_m'], 2), 'outerWall': round((H['outer_wall_ft'] - H['moat_depth_ft']) * C['foot_m'], 2),
    'moat': [cpt(p) for p in C['moat_outer_px']],
    'bastion': [cpt(p) for p in C['bastion_px']], 'garden': cpt(C['garden_px']),
    'bridges': [{'a': cpt(C['gate_px']), 'b': cpt(C['bridge_outer_px']), 'width': 3.5, 'up': True}],
    'evidence': 'documented', 'placed': placed_castle,
    'sources': [cite(SRC89, 'brossais-1789-plan', '7', '«4 tours vers Paris, & 4 vers le Faux-Bourg»; вход между башнями № 4 и № 5'),
                cite(SRC89, 'brossais-1789-plan', '3', 'сухой ров глубиной 25 футов; большой двор около 120 × 80 футов; два подъёмных моста'),
                cite(SRC89, 'brossais-1789-plan', '4', 'стены толщиной 10 футов, «élevés à la hauteur des tours»'),
                cite(SRC89, 'brossais-1789-plan', '19', 'ров обнесён стеной в 60 футов высотой с деревянной галереей для часовых («les Rondes»)')],
    'note': 'Башни, их порядок и имена, дворы, ров, бастион с садом и мост — по плану и тексту 1789 г.; высота башен (24 м над улицей), зубцы и цвет камня — реконструкция. '
            'Мост поднят, как во время осады; около пяти часов его опустили (Brossais Du Perray, «Remarques et anecdotes…», 1789, с. 79).',
}
SAZ = C['foot_m']
buildings = []
def hall(name, a_px, b_px, w, h, sources, placed, frm=None, to=None, kind='hall', ev='reconstruction'):
    (xa, za), (xb, zb) = local(ll(a_px)), local(ll(b_px))
    r = {'kind': kind, 'name': name, 'at': back((xa + xb) / 2, (za + zb) / 2), 'l': round(math.hypot(xb - xa, zb - za) + w, 1), 'w': w, 'h': h,
         'yaw': round(math.degrees(math.atan2(zb - za, xb - xa)), 1), 'evidence': ev, 'placed': placed, 'sources': sources}
    if frm: r['since'] = frm
    if to: r['until'] = to
    buildings.append(r)
DF = lambda what: cite(SRC14, 'defer-1705', 'лист плана', 'надпись «%s»' % what)
PL = 'по знаку плана Парижа 1705 г. (де Фер), привязанного по Сене ±%d м; высота и облик — реконструкция' % T['error_m']
# the Hôtel du Gouvernement (1789), by the sheet of 1789 (C)
gx, gz = local(cpt(C['governor_px']))
buildings.append({'kind': 'hall', 'name': 'Дом коменданта (Hôtel du Gouvernement)', 'at': cpt(C['governor_px']), 'l': 46.0, 'w': 13.0, 'h': 10.0,
                  'yaw': round(math.degrees(math.atan2(ez, ex)), 1), 'until': '1789-07-14', 'evidence': 'documented',
                  'placed': 'по плану замка 1789 г. (буква C); облик — реконструкция', 'sources': [cite(SRC89, 'brossais-1789-plan', '8', '«C, Hôtel du Gouvernement»')]})
# the Louvre's square court (four wings), its long gallery along the river, the Tuileries
LV = [(2790, 2703), (2968, 2703), (2968, 2897), (2790, 2897)]
for i in range(4):
    hall('Лувр', LV[i], LV[(i + 1) % 4], 24, 22, [DF('Chateau du Louvre')], PL)
hall('Большая галерея Лувра', (2306, 3025), (2790, 2925), 14, 18, [DF('Quay des Galleries du Louvre')], PL)
hall('Дворец Тюильри', (2290, 2711), (2290, 3034), 26, 22, [DF('Palais des Tuilleries')], PL)
# Notre-Dame: the nave from the west front to the apse; its two towers at the west front
nd_w, nd_e = local(ll((4008, 3158))), local(ll((4142, 3150)))
yaw_nd = math.degrees(math.atan2(nd_e[1] - nd_w[1], nd_e[0] - nd_w[0]))
NDS = [DF('N. Dame'), cite(SRC14, 'fondation-napoleon-timeline', 'раздел «1804 – A year of contrasts»', 'коронация 2 декабря 1804 г. в соборе')]
buildings.append({'kind': 'gothic', 'name': 'Собор Парижской Богоматери', 'at': back((nd_w[0] + nd_e[0]) / 2, (nd_w[1] + nd_e[1]) / 2),
                  'l': round(math.hypot(nd_e[0] - nd_w[0], nd_e[1] - nd_w[1]), 1), 'w': 40.0, 'h': 33.0, 'yaw': round(yaw_nd, 1), 'evidence': 'documented',
                  'placed': 'по знаку плана 1705 г.: от западного фасада до апсиды; облик (две башни, неф, без шпиля) — реконструкция', 'sources': NDS})
# the column on the Place Vendôme (1814)
buildings.append({'kind': 'column', 'name': 'Вандомская колонна', 'at': ll((1890, 2385)), 'w': 4.0, 'l': 4.0, 'h': 44.0, 'yaw': 0, 'since': '1814-03-30', 'evidence': 'mentioned',
                  'placed': 'посреди Вандомской площади (площади Людовика Великого на плане 1705 г.); высота и облик — реконструкция',
                  'sources': [cite(SRC14, 'md-zapiski-1814-1815', '58', '«на которой воздвигнута огромная колонна со статуею Наполеона»')]})
# ── the bridges over the Seine (BOARD B-38). A guide of 1814 names sixteen: what each joins, of what it is built, and when
# (Marchant de Beaumont, «Le conducteur de l'étranger à Paris», 1814, pp. 115–119). Those the plan of 1705 already draws are
# placed by their marks on the sheet (the strip across the river between two bodies of water, the bridge's name engraved along
# it), bank to bank; the Pont des Arts (not on the sheet) on the axis the guide gives it, from the Louvre to the Palais des Arts:
# the middle of the Louvre's square court to the dome of the Collège des Quatre-Nations on the sheet. The Pont au Change is «le
# plus large de Paris», the Pont-Neuf thirteen toises broad; the other widths, the arches and the piers are a scheme.
MB = 'marchant-1814'
def bridge(name, a_px, b_px, w, stone, sheet, says, page, placed=None, frm=None, to=None, ev='documented'):
    a, b = ll(a_px), ll(b_px)
    (xa, za), (xb, zb) = local(a), local(b)
    src = ([DF(sheet)] if sheet else []) + [cite(SRC14, MB, page, says)]
    r = {'kind': 'bridge', 'name': name, 'w': w, 'h': 1 if stone else 0, 'evidence': ev,
         'placed': placed or ('по знаку плана Парижа 1705 г. (де Фер), привязанного по Сене ±%d м: от берега до берега; '
                              'ширина, пролёты и быки — схема' % T['error_m']),
         'at': a, 'yaw': round(math.degrees(math.atan2(zb - za, xb - xa)), 1), 'to': b, 'sources': src}
    if frm: r['since'] = frm
    if to: r['until'] = to
    buildings.append(r)
bridge('Королевский мост', (2290, 3088), (2290, 3204), 17, True, 'Pont Royal', '«communiquant de la rue du Bac au quai des Tuileries… cinq arches à plein cintre»', '118')
# the Pont-Neuf: one deck over both arms of the river and the island's point between them (the terre-plein, where the statue stood).
# The survey's river is read by the cell, and the island's narrow point is water in it: so the bridge is drawn bank to bank
bridge('Новый мост', (3262, 2898), (3262, 3172), 25, True, 'Pont Neuf', '«s’étend sur les deux bras de la Seine… il a douze arches; sa longueur est de cent soixante-dix toises; sa largeur de treize toises»', '117')
bridge('Мост Менял', (3641, 2870), (3641, 2963), 27, True, 'P. au Change', '«communiquant de la Cité à la place du Châtelet… C’est le plus large de Paris»', '117')
bridge('Мост Нотр-Дам', (3822, 2850), (3822, 2958), 20, True, 'P. N. Dame', '«Ce pont communique de la Cité au quai Pelletier»', '117')
bridge('Мост Сен-Мишель', (3639, 3210), (3639, 3274), 18, True, 'P.t St Michel', '«de la Cité à la rue de la Vieille-Bouclerie… Les maisons que l’on avait bâties dessus viennent d’être démolies»', '117')
bridge('Малый мост', (3860, 3220), (3860, 3274), 15, True, 'Petit Pont', '«communique de la rue S.-Jacques à la Cité»', '116–117')
bridge('Мост Мари', (4610, 2866), (4610, 2943), 22, True, 'P. Marie', '«il unit l’île S.-Louis au port S.-Paul»', '116')
bridge('Мост Турнель', (4605, 3155), (4605, 3255), 14, True, 'P.t de la Tournelle', '«pour servir de communication du quai de la Tournelle à l’île S.-Louis. Ses six arches»', '116')
# The Pont Rouge (the plan of 1705) and the Pont de la Cité that replaced it join the Cité to the île Saint-Louis across a channel
# that the survey's river, read by the cell, does not keep: on the ground there is no bank for them there, and they are not drawn.
# Nor are the bridges the plan does not show and the guide places only by streets the plan does not have (d'Austerlitz, de la
# Concorde, d'Iéna), the wooden Pont Grammont to the île Louviers, the Pont aux Doubles and the Hôtel-Dieu's own Pont Saint-Charles.
# the Pont des Arts: not on the sheet; on the guide's axis, from the middle of the Louvre's square court to the dome of the Collège
LC, DOME = (2879, 2800), (2945, 3195)
def on_axis(y): return (round(LC[0] + (DOME[0] - LC[0]) * (y - LC[1]) / (DOME[1] - LC[1])), y)
bridge('Мост Искусств', on_axis(2998), on_axis(3133), 10, False, None, '«Ce joli pont, qui joint le Louvre au Palais des Arts… ses piles sont en pierre, ses neuf arches en fer et son plancher en bois… Il ne sert qu’aux piétons»', '118',
       placed='по описанию путеводителя 1814 г.: от Лувра к Дворцу искусств — на оси от середины Квадратного двора Лувра к куполу Коллежа Четырёх наций на плане 1705 г.; '
              'на плане его ещё нет; настил — схема', frm='1805-01-01', ev='mentioned')
F89 = {f['id']: f for f in R89['battle']['features']}
# ── the town: the quarters of the plan of 1705 read off the scan (tools/blocks_paris.py), its streets' paper as the paving ──
BS = json.load(open(os.path.join(V63, 'paris_blocks.json'), encoding='utf-8'))
blocks, thin = [], 0
for b in BS['blocks']:
    if b['rect_px'][1] < 10: thin += 1; continue                      # thinner than ≈ 10 m: a strip, not a quarter
    blocks.append({'p': [ll(q) for q in b['px']], 'f': b['front'], **({'kg': 1} if b['stone'] else {})})
pts = [local(q) for b in blocks for q in b['p']]
rect = [round(min(p[0] for p in pts) - 60, 1), round(min(p[1] for p in pts) - 60, 1), round(max(p[0] for p in pts) + 60, 1), round(max(p[1] for p in pts) + 60, 1)]
N = 2048
spx = np.asarray(Image.open(os.path.join(V63, 'paris_blocks_streets.png')).convert('L')) > 127
WX0, WY0 = BS['streets_png']['origin_px']
gxs = rect[0] + (np.arange(N) + 0.5) * ((rect[2] - rect[0]) / N); gzs = rect[1] + (np.arange(N) + 0.5) * ((rect[3] - rect[1]) / N)
XX, ZZ = np.meshgrid(gxs, gzs)
e_ = (XX - (lng0 - o['lng']) * kx) * math.cos(math.radians(lat0)) / math.cos(math.radians(o['lat']))
n_ = -(ZZ - (o['lat'] - lat0) * kz)
PU, PV = ax + (e_ * math.cos(th) + n_ * math.sin(th)) / s, ay + (e_ * math.sin(th) - n_ * math.cos(th)) / s
iu, iv = np.floor(PU - WX0).astype(int), np.floor(PV - WY0).astype(int)
okp = (iu >= 0) & (iv >= 0) & (iu < spx.shape[1]) & (iv < spx.shape[0])
street = np.zeros((N, N), bool); street[okp] = spx[iv[okp], iu[okp]]
im_ = Image.new('L', (spx.shape[1], spx.shape[0]), 0); dr = ImageDraw.Draw(im_)
for b in BS['blocks']: dr.polygon([(x - WX0, y - WY0) for x, y in b['px']], fill=255)
qa = np.asarray(im_) > 127; inq = np.zeros((N, N), bool); inq[okp] = qa[iv[okp], iu[okp]]
# the Bastille's forecourts and the street round its moat (the plan of 1705 draws the castle there, not a street): paved, 40 m round
# the moat and the bastion; in 1814 the site is left open (what stood on it then, the package's sources do not say)
pc = Image.new('L', (N, N), 0); dpc = ImageDraw.Draw(pc)
for poly in (castle['moat'], castle['bastion']):
    dpc.polygon([((x - rect[0]) / (rect[2] - rect[0]) * N, (z - rect[1]) / (rect[3] - rect[1]) * N) for x, z in (local(q) for q in poly)], fill=255)
reach = int(round(40 / ((rect[2] - rect[0]) / N))) * 2 + 1
paved = np.asarray(pc.filter(ImageFilter.MaxFilter(reach))) > 127
# the two streets the register reads off the sheet to the castle (rue Saint-Antoine, the street of the faubourg): paved 20 m wide
# where a name engraved across them hid them from the reading
pr = Image.new('L', (N, N), 0); dpr = ImageDraw.Draw(pr)
tpx = N / (rect[2] - rect[0])
for f in R89['battle']['features']:
    if f['kind'] != 'road': continue
    dpr.line([((x - rect[0]) * tpx, (z - rect[1]) * tpx) for x, z in (local(ll(q)) for q in f['line_px'])], fill=255, width=max(1, int(round(20 * tpx))))
paved |= np.asarray(pr) > 127
mask_path = os.path.join(ROOT, 'docs', 'img', 'relief', 'field', 'paris-city1705.png')
# open ground within 15 m of a quarter is street too (a street whose paper a name or a sign hid from the reading, a place before the
# houses); farther from the houses — gardens and fields — it stays unpaved
band = int(round(15 * tpx)) * 2 + 1
near = np.asarray(Image.fromarray(inq.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(band))) > 127
# the castle's ring and the two streets are paved even where the reading put a quarter over them (the plan draws the castle there)
keep_png(Image.fromarray(np.stack([((street | near) & ~inq) | paved, np.zeros_like(street), inq & ~paved], -1).astype(np.uint8) * 255, 'RGB'), mask_path)
city = {
    'blocks': blocks, 'rows': [],
    'blocksNote': BS['what'] + ' ' + BS['limits'],
    'paving': {'file': 'field/paris-city1705.png', 'rect': rect,
               'note': 'Улицы — бумага плана 1705 г. между кварталами; мостовая — реконструкция: чем были мощены улицы Парижа в 1789 и 1814 гг., источники пакета не говорят.'},
    'streets': [], 'squares': [], 'views': [], 'editions': {}, 'planDate': '1705',
    'stone': [1.0, 1.0], 'style': 'paris',
    # the town is drawn whole round the Bastille (the walk of 14 July 1789); farther out its houses are plainer bodies of the same shape
    'heart': ll(F89['bastille']['px']),
    'nearRadius': 600,
    'planName': 'плану Парижа 1705 г. (Н. де Фер; привязка по Сене ±%d м)' % T['error_m'],
}
roads = []
fx0, fy0, fx1, fy1 = 260, 240, 6880, 5600
out = {
    'format': 'chronoglobe plan of the time on the ground grid, v1', 'battle': 'paris', 'plan': T['plan'],
    'title': P['title'], 'author': 'Н. де Фер (Nicolas de Fer)', 'year': 1705, 'in': P['in'],
    'scan': {'item': '2001620493', 'read_url': P['item'], 'sha256': P['scan']['sha256']},
    'tie': {'method': 'середина Сены и оконечности островов на плане сведены с измеренной водой (подобие: масштаб, поворот, сдвиг)', 'scaleMetresPerPx': T['scale_m_per_px'], 'turnDeg': T['turn_deg'],
            'pairs': len(T['river_fit']['gcp']) + T['river_fit']['axis_points'], 'rmsMetres': round(math.sqrt(sum(v * v for v in T['river_fit']['gcp_residuals_m']) / len(T['river_fit']['gcp_residuals_m']))), 'checkMetres': T['error_m']},
    'grid': {'cols': gr['cols'], 'rows': gr['rows']},
    'woodShare': 0, 'coveredShare': 0, 'woodIndex': '', 'woodShareOfCell': '',
    'frame': [ll([fx0, fy0]), ll([fx1, fy0]), ll([fx1, fy1]), ll([fx0, fy1])], 'holes': [], 'todayCover': 'city',
    'roads': roads, 'villages': [],
    'evidence': 'documented', 'certainty': 'S',
    'note': ('Документ: «%s», %s. План привязан к рельефу по Сене: оконечности островов расходятся на %s м, середина реки — в измеренной воде (до %d м в стороне); '
             'масштаб %s м в пикселе найден по реке — линейка плана (%s) с рисунком не сходится. План 1705 г. — за 84 года до 1789 г. и за 109 лет до 1814 г.: '
             'чего на нём нет, ставится только по источнику. Бастилия — по плану и тексту 1789 г. (Brossais Du Perray), положенным на план 1705 г.; высота башен, зубцы и цвет камня — реконструкция. '
             'В 1814 г. крепости нет: снос начат в 1789 г.; что стояло на площади в марте 1814 г., источники пакета не говорят. '
             'Кварталы прочитаны со скана машинно (tools/blocks_paris.py): пунктир и штриховка в обводе — квартал, чистая бумага — улица; '
             'дома, их этажность и облик, дворы и мостовая — реконструкция.')
            % (P['title'], P['in'], ', '.join(str(v) for v in T['river_fit']['gcp_residuals_m']), max(T['river_fit']['axis_off_water_m']),
               ('%.3f' % T['scale_m_per_px']).replace('.', ','), ('%.2f' % T['river_fit']['scale_bar_m_per_px']).replace('.', ',')),
    'city': city,
    'masonry': {'walls': [], 'towers': [], 'buildings': buildings, 'castles': [castle]},
}
path = os.path.join(ROOT, 'docs', 'img', 'relief', 'field', 'paris-plan1812.json')
json.dump(out, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
# ── the places a painter's camera is set by (the scene «Взятие Бастилии»): in the manifest's entry `bastille` ──
anchors = [{'id': 'tower-%d' % t['n'], 'name': t['name'], 'kind': 'tower', 'at': cpt(t['px']), 'height': H['tower_m'], 'evidence': 'documented',
            'placed': 'центр башни по плану 1789 г.; высота — реконструкция'} for t in C['towers']]
anchors += [
    {'id': 'gate', 'name': 'Ворота замка между башнями № 4 и № 5', 'kind': 'gate', 'at': cpt(C['gate_px']), 'height': 0, 'evidence': 'documented', 'placed': 'по плану 1789 г. (F) и тексту (с. 7)'},
    {'id': 'drawbridge', 'name': 'Подъёмный мост через ров (внешний конец)', 'kind': 'bridge', 'at': cpt(C['bridge_outer_px']), 'height': 0, 'evidence': 'documented', 'placed': 'по плану 1789 г. (F, E)'},
    {'id': 'first-bridge', 'name': 'Первый подъёмный мост (у двора коменданта)', 'kind': 'bridge', 'at': cpt(C['first_bridge_px']), 'height': 0, 'evidence': 'documented', 'placed': 'по плану 1789 г. (B)'},
    {'id': 'governor-court', 'name': 'Двор коменданта', 'kind': 'court', 'at': cpt([2000, 2550]), 'height': 0, 'evidence': 'documented', 'placed': 'по плану 1789 г. (D)'},
    {'id': 'great-court', 'name': 'Большой двор', 'kind': 'court', 'at': cpt([1143, 2410]), 'height': 0, 'evidence': 'documented', 'placed': 'по плану 1789 г. (H) и тексту (с. 3)'},
    {'id': 'street-end', 'name': 'Конец улицы Сент-Антуан у ворот замка', 'kind': 'street', 'at': cpt(C['street_px']), 'height': 0, 'evidence': 'documented', 'placed': 'по плану 1789 г. (A) и плану 1705 г.'},
    {'id': 'rue-saint-antoine', 'name': 'Улица Сент-Антуан, в 150 м от замка', 'kind': 'street', 'at': ll(F89['rue-saint-antoine']['line_px'][2]), 'height': 0, 'evidence': 'documented', 'placed': 'по плану 1705 г.'},
    {'id': 'arsenal', 'name': 'Арсенал', 'kind': 'building', 'at': ll(F89['arsenal']['px']), 'height': 0, 'evidence': 'documented', 'placed': 'по плану 1705 г.'},
]
# the places of 30–31 March 1814 (the heights, the batteries, the palaces, the column, the Bastille's site): in the entry `paris`
F14 = R14['battle']['features']
anchors14 = [{'id': f['id'], 'name': f['name'], 'kind': f['kind'], 'at': f['ll'] if f.get('ll') else ll(f['px']), 'height': 0,
              'evidence': f.get('evidence', 'documented'), 'placed': f.get('placed') or f.get('placed_extra') or PL} for f in F14]
for g in man_all['grounds']:
    if g['battleId'] == 'bastille':
        g['anchors'] = {'what': 'опорные точки сцены «Взятие Бастилии»: ворота, мосты, башни, дворы, улица — для камеры художника; высота — над улицей, м',
                        'points': anchors}
    if g['battleId'] == 'paris':
        g['anchors'] = {'what': 'опорные точки сцен 30–31 марта 1814 г.: высоты и батареи, дворцы, собор, колонна, место Бастилии — для камеры художника',
                        'points': anchors14}
man_all['grounds'] = man_all['grounds']
open(MAN, 'w', encoding='utf-8').write(json.dumps(man_all, ensure_ascii=False, indent=1) + '\n')
print('town: %d quarters (built close %d) of %d read, %d strips dropped; paving %d KB over %.1f × %.1f km'
      % (len(blocks), sum(1 for b in blocks if b.get('kg')), len(BS['blocks']), thin, os.path.getsize(mask_path) // 1024, (rect[2] - rect[0]) / 1000, (rect[3] - rect[1]) / 1000))
print('wrote %s: castle of %d towers, %d buildings; anchors in the manifest: bastille %d, paris %d' % (os.path.relpath(path, ROOT), len(castle['towers']), len(buildings), len(anchors), len(anchors14)))

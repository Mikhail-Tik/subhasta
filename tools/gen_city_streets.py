#!/usr/bin/env python3
"""v67: write src/data_city_streets.js — the street plans of Moscow and St Petersburg for On View's city navigator.

Run: python3 -I tools/gen_city_streets.py <downloads-dir>

Every line drawn is OpenStreetMap geometry (© OpenStreetMap contributors, ODbL); nothing is traced or invented here.
The downloads directory holds the published extracts this script reads (all fetched from raw.githubusercontent.com):
  moskva.geojson    trolleway/geodata wikipedia-river-moscow/rivers/Moskva.geojson — a BRouter track along the OSM ways
                    tagged waterway=river (the Moskva's centre line); BRouter routes on OSM data.
  n4_east.js, n4_w1.js … n4_sg.js   averkij/n4spb src/world/data/city-*.js — the OSM bake of St Petersburg's centre
                    ("OpenStreetMap data (c) OpenStreetMap contributors, ODbL"): RIVER (water polygons and centre lines of the
                    Neva, Fontanka, Moika, canals) and ROADS (named streets), local metres about 30.351279 E, 59.932421 N.
  n4_eastwater.js   averkij/n4spb src/world/data/east-water.js — OSM water polygons of the Neva, the Great Neva and the
                    Obvodny Canal further out.
  spbu.geojson      phonetics-spbu/phonetics-spbu.github.io …/export.geojson — an overpass-turbo export (OSM, ODbL): the
                    centre lines of the Great and Little Neva round Vasilyevsky Island and its western coastline.
Lines are clipped to each plan's box and simplified (Douglas–Peucker, 10 m). Units: integer metres, x east, y south of the
plan's origin. Districts are editorial groupings of OV_VENUES by the quarter each venue stands in (names only, no borders).
"""
import json, math, sys, pathlib

TOL = 10.0
root = pathlib.Path(__file__).resolve().parent.parent
dl = pathlib.Path(sys.argv[1])

def kxy(lat0):
    r = math.radians(lat0)
    ky = 111132.954 - 559.822 * math.cos(2 * r) + 1.175 * math.cos(4 * r)
    kx = 111412.84 * math.cos(r) - 93.5 * math.cos(3 * r) + 0.118 * math.cos(5 * r)
    return kx, ky

def dp(pts, tol=TOL):
    if len(pts) < 3: return pts
    keep = [False] * len(pts); keep[0] = keep[-1] = True; stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop(); (ax, ay), (bx, by) = pts[a], pts[b]; dx, dy = bx - ax, by - ay; L = math.hypot(dx, dy) or 1e-9
        best, bi = 0, -1
        for i in range(a + 1, b):
            px, py = pts[i]; d = abs(dy * (px - ax) - dx * (py - ay)) / L
            if d > best: best, bi = d, i
        if best > tol: keep[bi] = True; stack += [(a, bi), (bi, b)]
    return [p for p, k in zip(pts, keep) if k]

def clip_poly(pts, box):
    x0, y0, x1, y1 = box
    def clip(ps, inside, cut):
        out = []
        for i in range(len(ps)):
            a, b = ps[i - 1], ps[i]
            if inside(b):
                if not inside(a): out.append(cut(a, b))
                out.append(b)
            elif inside(a): out.append(cut(a, b))
        return out
    def cx(x):
        return lambda a, b: (x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]))
    def cy(y):
        return lambda a, b: (a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]), y)
    for inside, cut in ((lambda p: p[0] >= x0, cx(x0)), (lambda p: p[0] <= x1, cx(x1)), (lambda p: p[1] >= y0, cy(y0)), (lambda p: p[1] <= y1, cy(y1))):
        if not pts: break
        pts = clip(pts, inside, cut)
    return pts

def clip_line(pts, box):
    x0, y0, x1, y1 = box; inside = lambda p: x0 <= p[0] <= x1 and y0 <= p[1] <= y1
    out, cur = [], []
    for p in pts:
        if inside(p): cur.append(p)
        else:
            if len(cur) > 1: out.append(cur)
            cur = []
    if len(cur) > 1: out.append(cur)
    return out

def flat(pts): return [v for p in pts for v in (round(p[0]), round(p[1]))]

def area(pts): return 0.5 * sum(pts[i - 1][0] * pts[i][1] - pts[i][0] * pts[i - 1][1] for i in range(len(pts)))

def grab(path, name):
    for line in path.read_text(encoding='utf-8').split('\n'):
        if line.startswith('export const ' + name + ' = '):
            rest = line[len('export const ' + name + ' = '):].rstrip().rstrip(';')
            if rest.startswith('JSON.parse('): return json.loads(json.loads(rest[len('JSON.parse('):-1]))
            return json.loads(rest)
    return []

class Plan:
    def __init__(self, lat0, lon0, west, south, east, north):
        self.lat0, self.lon0 = lat0, lon0; self.kx, self.ky = kxy(lat0)
        a = self.p(lon0 if west is None else west, north); b = self.p(east, south)
        self.box = (round(a[0]), round(a[1]), round(b[0]), round(b[1]))
        m = 400; self.clipbox = (self.box[0] - m, self.box[1] - m, self.box[2] + m, self.box[3] + m)
        self.water, self.streets = [], []
    def p(self, lon, lat): return ((lon - self.lon0) * self.kx, -(lat - self.lat0) * self.ky)
    def poly(self, name, lonlat):
        pts = clip_poly([self.p(*q) for q in lonlat], self.clipbox)
        if len(pts) > 3:  # a closed ring: split at the vertex farthest from the first, simplify both halves
            k = max(range(len(pts)), key=lambda i: math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1]))
            pts = dp(pts[:k + 1]) + dp(pts[k:] + [pts[0]])[1:-1]
        else: pts = []
        if len(pts) > 2 and abs(area(pts)) > 400: self.water.append({'n': name, 'k': 'a', 'p': flat(pts)})
    def line(self, name, lonlat, kind):
        for seg in clip_line([self.p(*q) for q in lonlat], self.clipbox):
            seg = dp(seg)
            if len(seg) > 1: (self.water if kind == 'w' else self.streets).append({'n': name, 'k': kind, 'p': flat(seg)})

N4 = (59.932421, 30.351279)
n4kx, n4ky = kxy(N4[0])
def n4ll(x, z): return (N4[1] + x / n4kx, N4[0] - z / n4ky)
def pairs(f): return [n4ll(f[i], f[i + 1]) for i in range(0, len(f) - 1, 2)]

# ---- Moscow: the Moskva's centre line (OSM via BRouter)
msk = Plan(55.7520, 37.6175, 37.522, 55.716, 37.684, 55.790)
feature = json.loads((dl / 'moskva.geojson').read_text(encoding='utf-8'))['features'][0]
track = [(c[0], c[1]) for c in feature['geometry']['coordinates']]
# BRouter's messages name the OSM tag of each stretch: in the centre the track leaves the river at the Krymsky bend and takes the
# Vodootvodny Canal (waterway=canal) to the Shlyuzovaya embankment. That stretch is drawn as the canal; the river's own bend past the
# Kremlin is not in this track, so the plan leaves it out rather than guess it.
cut = [(int(r[0]) / 1e6, int(r[1]) / 1e6) for r in feature['properties']['messages'][1:] if r[9] == 'waterway=canal']
def nearest(q): return min(range(len(track)), key=lambda i: (track[i][0] - q[0]) ** 2 + (track[i][1] - q[1]) ** 2)
a = nearest((37.606410, 55.737836)); b = nearest((37.650495, 55.731276))
assert (37.650495, 55.731276) in cut and a < b, 'the Vodootvodny stretch moved in the source'
msk.line(['Москва-река', 'Moskva'], track[:a + 1], 'w')
msk.line(['Водоотводный канал', 'Vodootvodny Canal'], track[a:b + 1], 'w')
msk.line(['Москва-река', 'Moskva'], track[b:], 'w')

# ---- St Petersburg: water polygons where OSM gives banks, centre lines where only they reached us, and the main streets
spb = Plan(59.9390, 30.3160, 30.230, 59.912, 30.375, 59.958)
EN = {'Нева': 'Neva', 'Большая Нева': 'Great Neva', 'Малая Нева': 'Little Neva', 'Фонтанка': 'Fontanka', 'Мойка': 'Moika',
      'канал Грибоедова': 'Griboyedov Canal', 'Крюков канал': 'Kryukov Canal', 'Кронверкский пролив': 'Kronverksky Strait',
      'Обводный канал': 'Obvodny Canal', 'Монастырка': 'Monastyrka', 'Адмиралтейский канал': 'Admiralty Canal',
      'Зимняя канавка': 'Winter Canal', 'Лебяжья канавка': 'Swan Canal', 'Восточный канал': 'East Canal', 'Южный канал': 'South Canal',
      'Воскресенский канал': 'Voskresensky Canal'}
for w in grab(dl / 'n4_eastwater.js', 'EAST_WATER'):
    spb.poly([w['name'], EN.get(w['name'], w['name'])], pairs(w['o']))
seen = set()
for part in ('east', 'w1', 'w2a', 'w2b', 'w2c', 'w2d', 'w2e', 'n1', 'sg'):
    for r in grab(dl / f'n4_{part}.js', 'RIVER'):
        if r['id'] in seen: continue
        seen.add(r['id']); name = [r['name'], EN.get(r['name'], r.get('nameEn') or r['name'])]
        for p in r.get('polys') or []: spb.poly(name, pairs(p['o']))
        if not r.get('polys'):
            for l in r.get('line') or []: spb.line(name, pairs(l), 'w')
osm = json.loads((dl / 'spbu.geojson').read_text(encoding='utf-8'))
for f in osm['features']:
    g, pr = f['geometry'], f['properties']
    if g['type'] != 'LineString': continue
    if pr.get('waterway') == 'river':
        spb.line([pr['name'], pr.get('name:en') or EN.get(pr['name'], pr['name'])], g['coordinates'], 'w')
    elif pr.get('natural') == 'coastline':
        spb.line(['Финский залив', 'Gulf of Finland'], g['coordinates'], 'c')
MAIN = {'Невский проспект': 'Nevsky Prospekt', 'Садовая улица': 'Sadovaya Street', 'Литейный проспект': 'Liteyny Prospekt',
        'Владимирский проспект': 'Vladimirsky Prospekt', 'Гороховая улица': 'Gorokhovaya Street', 'Загородный проспект': 'Zagorodny Prospekt',
        'Вознесенский проспект': 'Voznesensky Prospekt', 'Лиговский проспект': 'Ligovsky Prospekt', 'Дворцовая набережная': 'Palace Embankment',
        'Адмиралтейская набережная': 'Admiralty Embankment', 'Английская набережная': 'English Embankment',
        'Университетская набережная': 'University Embankment', 'Адмиралтейский проспект': 'Admiralteysky Prospekt'}
for part in ('east', 'w1', 'w2a', 'w2b', 'w2c', 'w2d', 'w2e', 'n1', 'sg'):
    for r in grab(dl / f'n4_{part}.js', 'ROADS'):
        if r.get('name') in MAIN and r.get('hw') in ('primary', 'secondary', 'tertiary', 'trunk') and not r.get('tunnel'):
            spb.line([r['name'], MAIN[r['name']]], pairs(r['pts']), 's')

def merge(lines):
    """join street pieces end to end so a street is one polyline where OSM splits it"""
    out = []
    for l in lines:
        for o in out:
            if o['n'] == l['n'] and o['p'][-2:] == l['p'][:2]: o['p'] += l['p'][2:]; break
        else: out.append({**l, 'p': list(l['p'])})
    return out
spb.streets = merge(spb.streets)

SRC_MSK = [['Москва-река и Водоотводный канал — осевые линии OpenStreetMap (трек BRouter по водным путям, архив trolleway/geodata). Русла у Кремля в этой выгрузке нет, и план его не дорисовывает',
            'The Moskva and the Vodootvodny Canal — OpenStreetMap centre lines (a BRouter track along the waterways, the trolleway/geodata archive). The river’s bend past the Kremlin is not in that track, and the plan does not guess it']]
SRC_SPB = [['Вода и главные улицы центра — OpenStreetMap (выгрузка averkij/n4spb); каналы и улицы показаны в пределах этой выгрузки и обрываются на её краю', 'Water and the centre’s main streets — OpenStreetMap (the averkij/n4spb extract); canals and streets are drawn within that extract and stop at its edge'],
           ['Большая и Малая Нева у Васильевского острова — осевые линии OpenStreetMap (выгрузка overpass-turbo)', 'The Great and Little Neva round Vasilyevsky Island — OpenStreetMap centre lines (an overpass-turbo export)']]

DISTRICTS = {
 'Moscow': [
  ['volkhonka', 'Волхонка и Остоженка', 'Volkhonka & Ostozhenka', ['msk-pushkin-museum', 'msk-pushkin-gallery', 'msk-shchusev', 'msk-mamm']],
  ['arbat', 'Арбат', 'Arbat', ['msk-scriabin', 'msk-melnikov-house', 'msk-bulgakov-arbat']],
  ['lavrushinsky', 'Лаврушинский и Замоскворечье', 'Lavrushinsky Lane & Zamoskvorechye', ['msk-tretyakov-lavrushinsky', 'msk-tretyakov-engineering', 'msk-tretyakov-kadashi', 'msk-ges-2', 'msk-voznesensky']],
  ['krymsky', 'Крымский Вал', 'Krymsky Val', ['msk-tretyakov-krymsky', 'msk-garage']],
  ['teatralnaya', 'Театральная площадь и Петровка', 'Teatralnaya Square & Petrovka', ['msk-bolshoi-historic', 'msk-mhat-chekhov', 'msk-theatre-of-nations', 'msk-ekaterina']],
  ['tverskaya', 'Тверская и Патриаршие', 'Tverskaya & the Patriarch’s Ponds', ['msk-stanislavsky-electrotheatre', 'msk-tchaikovsky-hall', 'msk-pushkin-richter', 'msk-bulgakov-flat', 'msk-bulgakov-house']],
  ['kitay-gorod', 'Китай-город и Зарядье', 'Kitay-gorod & Zaryadye', ['msk-triumph', 'msk-zaryadye-hall']],
  ['meshchansky', 'Мещанская и Комсомольская площадь', 'Meshchanskaya & Komsomolskaya Square', ['msk-sovcom', 'msk-ton-centre']],
  ['winzavod', 'Винзавод у Курского вокзала', 'Winzavod by the Kursky station', ['msk-ovcharenko-winzavod', 'msk-pop-off-art-winzavod']],
  ['presnya', 'Ленинградский проспект и Ходынка', 'Leningradsky Prospekt & Khodynka', ['msk-russian-impressionism', 'msk-zotov']],
  ['khamovniki', 'Хамовники и Дорогомилово', 'Khamovniki & Dorogomilovo', ['msk-bulgakov-pirogovskaya', 'msk-fomenko-new']],
  ['peredelkino', 'Переделкино', 'Peredelkino', ['msk-peredelkino', 'msk-peredelkino-library']],
 ],
 'Saint Petersburg': [
  ['dvortsovaya', 'Дворцовая площадь и Миллионная', 'Palace Square & Millionnaya', ['spb-hermitage-winter-palace', 'spb-hermitage-general-staff', 'spb-rusmuseum-marble']],
  ['nevsky', 'Невский и площадь Искусств', 'Nevsky & Arts Square', ['spb-rusmuseum-mikhailovsky', 'spb-rusmuseum-benois', 'spb-mikhailovsky', 'spb-philharmonia', 'spb-rusmuseum-engineers-castle', 'spb-theatre-museum', 'spb-dom-radio-nevsky']],
  ['liteyny', 'Литейный и Фонтанный дом', 'Liteyny & the Fountain House', ['spb-akhmatova', 'spb-sheremetev-palace', 'spb-brodsky', 'spb-anna-nova', 'spb-myth-gallery']],
  ['fontanka', 'Фонтанка и Загородный', 'The Fontanka & Zagorodny', ['spb-bdt-fontanka', 'spb-rimsky-korsakov', 'spb-samoilov', 'spb-marina-gisich']],
  ['kolomna', 'Исаакиевская площадь и Коломна', 'St Isaac’s Square & Kolomna', ['spb-manege', 'spb-new-holland', 'spb-mariinsky', 'spb-mariinsky-2', 'spb-mariinsky-concert']],
  ['vasilyevsky', 'Васильевский остров', 'Vasilyevsky Island', ['spb-erarta', 'spb-sevcable-port']],
  ['kamenny', 'Каменный остров', 'Kamenny Island', ['spb-bdt-kamenny']],
 ],
}
KIND = {  # museum · gallery · theatre · concert · centre (a culture centre, a foundation, an auction house)
 'msk-ton-centre': 'centre', 'msk-ges-2': 'centre', 'msk-garage': 'museum', 'msk-sovcom': 'centre', 'msk-pushkin-gallery': 'museum',
 'msk-pushkin-museum': 'museum', 'msk-tretyakov-lavrushinsky': 'museum', 'msk-tretyakov-krymsky': 'museum', 'msk-russian-impressionism': 'museum',
 'msk-mamm': 'museum', 'msk-ekaterina': 'centre', 'msk-ovcharenko-winzavod': 'gallery', 'msk-triumph': 'gallery', 'msk-pop-off-art-winzavod': 'gallery',
 'msk-tchaikovsky-hall': 'concert', 'msk-mhat-chekhov': 'theatre', 'msk-theatre-of-nations': 'theatre', 'msk-stanislavsky-electrotheatre': 'theatre',
 'msk-fomenko-new': 'theatre', 'msk-zaryadye-hall': 'concert', 'msk-bolshoi-historic': 'theatre', 'msk-zotov': 'centre', 'msk-shchusev': 'museum',
 'msk-melnikov-house': 'museum', 'msk-scriabin': 'museum', 'msk-voznesensky': 'centre', 'msk-bulgakov-flat': 'museum', 'msk-bulgakov-pirogovskaya': 'museum',
 'msk-bulgakov-arbat': 'museum', 'msk-peredelkino': 'centre', 'msk-peredelkino-library': 'centre', 'msk-bulgakov-house': 'theatre',
 'msk-tretyakov-engineering': 'museum', 'msk-tretyakov-kadashi': 'museum', 'msk-pushkin-richter': 'museum',
 'spb-manege': 'museum', 'spb-hermitage-general-staff': 'museum', 'spb-hermitage-winter-palace': 'museum', 'spb-rusmuseum-mikhailovsky': 'museum',
 'spb-rusmuseum-benois': 'museum', 'spb-rusmuseum-marble': 'museum', 'spb-erarta': 'museum', 'spb-marina-gisich': 'gallery', 'spb-bdt-fontanka': 'theatre',
 'spb-bdt-kamenny': 'theatre', 'spb-sevcable-port': 'centre', 'spb-new-holland': 'centre', 'spb-theatre-museum': 'museum', 'spb-sheremetev-palace': 'museum',
 'spb-rimsky-korsakov': 'museum', 'spb-myth-gallery': 'gallery', 'spb-dom-radio-nevsky': 'centre', 'spb-mikhailovsky': 'theatre', 'spb-mariinsky': 'theatre',
 'spb-mariinsky-2': 'theatre', 'spb-mariinsky-concert': 'concert', 'spb-philharmonia': 'concert', 'spb-brodsky': 'museum', 'spb-anna-nova': 'gallery',
 'spb-rusmuseum-engineers-castle': 'museum', 'spb-akhmatova': 'museum', 'spb-samoilov': 'museum',
}

def plan(p, src):
    return {'o': [p.lat0, p.lon0], 'box': list(p.box), 'water': p.water, 'streets': p.streets, 'src': src}
data = {'Moscow': plan(msk, SRC_MSK), 'Saint Petersburg': plan(spb, SRC_SPB)}
js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
out = ('/* v67: data_city_streets — GENERATED by tools/gen_city_streets.py; do not edit by hand.\n'
       '   OVX_STREETS: the street plans of On View\'s city navigator (x east, y south, integer metres about `o` [lat, lon]).\n'
       '   Geometry © OpenStreetMap contributors, ODbL 1.0 (https://www.openstreetmap.org/copyright); sources in `src`.\n'
       '   k: a = water area (banks), w = river centre line, c = coastline, s = street.\n'
       '   OVX_DISTRICTS: the quarters each venue stands in (editorial, names only). OVX_KIND: what a venue is. */\n'
       f'const OVX_STREETS={js(data)};\nconst OVX_DISTRICTS={js(DISTRICTS)};\nconst OVX_KIND={js(KIND)};\n')
(root / 'src' / 'data_city_streets.js').write_text(out, encoding='utf-8')
for k, v in data.items():
    print(k, 'water', len(v['water']), sum(len(w['p']) // 2 for w in v['water']), 'streets', len(v['streets']), sum(len(w['p']) // 2 for w in v['streets']))
print('bytes', len(out.encode()))

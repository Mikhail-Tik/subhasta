#!/usr/bin/env python3
"""tools/gen_era_1812.py — the generated part of the 1812 era package (ChronoGlobe).

    python3 -I tools/gen_era_1812.py

Reads Minard's tables (data/research/v38/minard/*.csv, a digitisation of his chart of 1869) and the research record of 1812
(data/research/v36/war1812.json) and writes chrono/src/data/eras/1812/vectors.generated.json: the Grande Armée's three columns, going
in and coming out, each with strengths along its path (the ribbon's width) and dates at the points where Minard's temperature scale or
the research record gives one. The engine turns a date into a place on the timeline; points without a date move evenly between their
neighbours. Never edit the output by hand.

Minard's numbers are kept as he gives them. His geography is a scheme, and it is put on the globe by one rule (see PIN below): a node
he drew at a town stands on that town.
"""
import csv, datetime, json, math, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'data', 'research', 'v38', 'minard')
REC = os.path.join(ROOT, 'data', 'research', 'v36', 'war1812.json')
ERA = os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812')
OUT = os.path.join(ERA, 'vectors.generated.json')

def rows(name):
    with open(os.path.join(SRC, name), encoding='utf-8') as f:
        return list(csv.DictReader(f))

def km(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 6371 * 2 * math.asin(min(1, math.sqrt(h)))

rec = json.load(open(REC, encoding='utf-8'))
EV = {r['id']: r for r in rec['events']}
BT = {r['id']: r for r in rec['battles']}
def d_event(i): return EV[i]['date'] if isinstance(EV[i]['date'], str) else EV[i]['date'][0]
def d_battle(i, last=False):
    d = BT[i]['date']
    return d if isinstance(d, str) else d[-1 if last else 0]
def day_after(iso): return (datetime.date.fromisoformat(iso) + datetime.timedelta(days=1)).isoformat()

# The towns of the package itself (the chapters' lists of places): one list of coordinates for the labels and for the ribbons.
TOWN = {}
for name in sorted(os.listdir(os.path.join(ERA, 'chapters'))):
    if name.endswith('.json'):
        for p in json.load(open(os.path.join(ERA, 'chapters', name), encoding='utf-8')).get('places', []):
            TOWN.setdefault(p['id'], p)
def town(i): return (TOWN[i]['coord']['lng'], TOWN[i]['coord']['lat'])

# Dates at Minard's own points. Going in, the chart gives none: they come from the research record (flags as recorded there).
# Coming out, they are the dates of Minard's temperature scale, read at the same longitude.
TEMP = {float(r['long']): r['date'] for r in rows('Minard.temp.csv') if r['date']}
MON = {'Oct': 10, 'Nov': 11, 'Dec': 12}
def minard_date(lon):
    s = TEMP[lon]
    return '1812-%02d-%02d' % (MON[s[:3]], int(s[3:]))

# All the tables below name a node by its coordinates in Minard's table (longitude, latitude).
ANCHORS = {
    (1, 'A'): {(24.0, 54.9): d_event('niemen'), (25.5, 54.5): d_event('vilna'), (30.3, 55.3): d_battle('vitebsk', True),
               (32.0, 54.8): d_battle('smolensk', True), (35.5, 55.4): day_after(d_battle('borodino')), (37.6, 55.8): d_event('moscow-abandoned')},
    (1, 'R'): {(37.7, 55.7): d_event('leave-moscow'), (37.0, 55.0): d_battle('maloyaroslavets'),
               # the record has Napoleon still before the town at daybreak on 25 October and turning back after it: the head leaves on the 26th
               (36.8, 55.0): day_after(day_after(d_battle('maloyaroslavets'))),
               (34.3, 55.2): d_battle('vyazma'), (33.3, 54.8): minard_date(33.2),
               (32.0, 54.6): minard_date(32.0), (28.3, 54.3): d_battle('berezina', True), (27.5, 54.5): minard_date(27.2),
               (26.8, 54.3): minard_date(26.7), (25.0, 54.4): minard_date(25.3), (24.1, 54.4): d_event('niemen-again')},
    (2, 'A'): {(24.0, 55.1): d_event('niemen'), (28.7, 55.5): d_battle('polotsk-1', True)},
    (2, 'R'): {(28.7, 55.5): d_battle('polotsk-2', True), (28.3, 54.2): d_battle('berezina')},
    (3, 'A'): {(24.0, 55.2): d_event('niemen')},
    (3, 'R'): {(24.1, 54.4): d_event('niemen-again')},
}
# Minard gives no dates for the column towards Riga. Until v54 these two were places on the film's timeline (0.105 and 0.85): the column
# is out by the end of the first chapter and comes back with the last days of the retreat. When the frame of the cartridge widened (a
# prologue from 1805, an epilogue to 1815) a place on the timeline stopped meaning a day of 1812, so they are the days that film showed
# there (the flight out of the first chapter; the Berezina scene of 16 (28) November) — a rule of this file, not dates from a source.
AT = {(3, 'A'): {(24.6, 55.8): '1812-07-22'}, (3, 'R'): {(24.6, 55.8): '1812-11-28'}}
# A date on a point is the day the head leaves it: Minard's figure changes there. After Borodino that is the day after the battle — a
# rule of this file, not a date from a source. Where the army came some days before it left (a battle, a crossing), the day it
# came is put on a point of the same line just short of the node (nothing off the line is invented): the head stands there in
# between, as the army did.
ARRIVE = {(1, 'A'): {(32.0, 54.8): d_battle('smolensk'), (35.5, 55.4): d_battle('shevardino')},
          (1, 'R'): {(28.3, 54.3): d_battle('berezina')}}
SHORT = 0.96

# Minard's chart is a scheme: its bands run beside each other, not along the roads, and a town can stand forty kilometres from its
# place (his Gzhatsk; the foot of the retreat at Kovno is fifty-five kilometres south of the town). On the globe:
#   · a node he drew at a town stands on that town (PIN; coordinates from the package's own places);
#   · a node between two towns keeps its place between them: its shift is the two towns' shifts, shared by the distance along his line;
#   · the end of a line that names no town stays where he drew it;
#   · the corner of the band just before a town (NEAR) is put on the way in, a little short of the town: the band's foot at
#     Malo-Jaroslawetz has two points in the table (97,000 coming, 96,000 going), and both are that one place.
# The numbers are his, untouched.
PIN = {
    (1, 'A'): {(24.0, 54.9): 'kovno', (25.5, 54.5): 'vilna', (30.3, 55.3): 'vitebsk', (32.0, 54.8): 'smolensk', (33.2, 54.9): 'dorogobuzh',
               (34.4, 55.5): 'gzhatsk', (35.5, 55.4): 'borodino', (36.0, 55.5): 'mozhaisk', (37.6, 55.8): 'moscow'},
    (1, 'R'): {(37.7, 55.7): 'moscow', (36.8, 55.0): 'maloyaroslavets', (35.4, 55.3): 'mozhaisk', (34.3, 55.2): 'vyazma',
               (33.3, 54.8): 'dorogobuzh', (32.0, 54.6): 'smolensk', (30.4, 54.4): 'orsha', (28.5, 54.2): 'borisov', (28.3, 54.3): 'studyonka',
               (26.8, 54.3): 'molodechno', (26.4, 54.4): 'smorgon', (25.0, 54.4): 'vilna', (24.1, 54.4): 'kovno'},
    (2, 'A'): {(28.7, 55.5): 'polotsk'},
    (2, 'R'): {(28.7, 55.5): 'polotsk'},
    (3, 'R'): {(24.1, 54.4): 'kovno'},
}
NEAR = {(1, 'R'): {(37.0, 55.0): 'maloyaroslavets'}}
LABEL = {1: 'Великая армия: главные силы', 2: 'Великая армия: колонна на Полоцк', 3: 'Великая армия: колонна на Ригу'}

def between(a, b, w): return (round(a[0] + (b[0] - a[0]) * w, 4), round(a[1] + (b[1] - a[1]) * w, 4))

def on_the_globe(pts, pins, near):
    """Minard's nodes (longitude, latitude, men) → their places on the globe, by the rule above PIN."""
    last = len(pts) - 1
    cum = [0.0]
    for a, b in zip(pts, pts[1:]): cum.append(cum[-1] + km((a[1], a[0]), (b[1], b[0])))
    shift = {}
    for i, (lon, lat, _men) in enumerate(pts):
        t = pins.get((lon, lat)) or near.get((lon, lat))
        if t: shift[i] = (town(t)[0] - lon, town(t)[1] - lat)
    shift.setdefault(0, (0.0, 0.0)); shift.setdefault(last, (0.0, 0.0))
    fixed = sorted(shift)
    out = []
    for i, (lon, lat, _men) in enumerate(pts):
        if i in shift: d = shift[i]
        else:
            p, q = max(k for k in fixed if k < i), min(k for k in fixed if k > i)
            w = (cum[i] - cum[p]) / ((cum[q] - cum[p]) or 1.0)
            d = (shift[p][0] + (shift[q][0] - shift[p][0]) * w, shift[p][1] + (shift[q][1] - shift[p][1]) * w)
        out.append((round(lon + d[0], 4), round(lat + d[1], 4)))
    for i, (lon, lat, _men) in enumerate(pts):
        if (lon, lat) in near: out[i] = between(out[i - 1], town(near[(lon, lat)]), SHORT)
    return out

troops = rows('Minard.troops.csv')
vectors, moved = [], []
for g in (1, 2, 3):
    for d in ('A', 'R'):
        pts = [(float(r['long']), float(r['lat']), int(r['survivors'])) for r in troops if int(r['group']) == g and r['direction'] == d]
        if len(pts) < 2: continue
        pins, near, anchors = PIN.get((g, d), {}), NEAR.get((g, d), {}), ANCHORS.get((g, d), {})
        pos = on_the_globe(pts, pins, near)
        nodes = []
        for (lon, lat, men), p in zip(pts, pos):
            key = (lon, lat)
            node = {'key': key, 'pos': p, 'men': men}
            if key in anchors: node['date'] = anchors[key]
            if key in AT.get((g, d), {}): node['date'] = AT[(g, d)][key]
            if key in pins and g == 1: node['place'] = TOWN[pins[key]]['name']
            nodes.append(node)
            if key in pins or key in near: moved.append(km((lat, lon), (p[1], p[0])))
        for key, when in ARRIVE.get((g, d), {}).items():
            i = next(k for k, n in enumerate(nodes) if n['key'] == key)
            nodes.insert(i, {'key': None, 'pos': between(nodes[i - 1]['pos'], nodes[i]['pos'], SHORT), 'men': nodes[i - 1]['men'], 'date': when})
        if (g, d) == (1, 'R'):
            # Minard's chart prints 28 000 on the united column after the Berezina; the digitised table keeps 20 000 for the main
            # column there and puts the 28 000 on the last point of the Polotsk column. West of the crossing the main ribbon
            # carries Minard's united number.
            for n in nodes:
                if n['key'] in ((28.3, 54.3), (27.5, 54.5)): n['men'] = 28000
        if (g, d) == (2, 'R'):
            # The Polotsk column runs into the main one at the crossing: one more point on the main column's own node, where its
            # separate strength ends (0 — it is counted in the united column from there). The 28 000 the table puts on this column's
            # last point is that united figure, carried by the main ribbon (above): here the column keeps its own 30 000 to the river.
            for n in nodes:
                if n['key'] == (28.3, 54.2): n['men'] = 30000
            nodes.append({'key': None, 'pos': between(town('studyonka'), town('studyonka'), 1), 'men': 0, 'date': d_battle('berezina', True)})
        cum = [0.0]
        for a, b in zip(nodes, nodes[1:]): cum.append(cum[-1] + km((a['pos'][1], a['pos'][0]), (b['pos'][1], b['pos'][0])))
        total = cum[-1] or 1.0
        path = []
        for n in nodes:
            p = {'lat': n['pos'][1], 'lng': n['pos'][0]}
            for k in ('date', 'at', 'place'):
                if k in n: p[k] = n[k]
            path.append(p)
        vectors.append({
            'id': 'grande-armee-%d-%s' % (g, 'in' if d == 'A' else 'out'),
            'label': LABEL[g] + (' — наступление' if d == 'A' else ' — отступление'),
            'faction': 'coalition',
            'style': 'solid-advance' if d == 'A' else 'retreat-dashed',
            'path': path,
            'progressStart': 0, 'progressEnd': 1,
            'strength': [{'along': round(c / total, 6), 'men': n['men'],
                          'provenance': {'sourceId': 'minard-1869', 'citationDetail': 'число у точки карты (по таблице Minard.troops)', 'certainty': 'S'}} for c, n in zip(cum, nodes)],
            'provenance': {'sourceId': 'histdata-minard', 'citationDetail': 'Minard.troops: колонна %d, %s' % (g, 'наступление' if d == 'A' else 'отступление'), 'certainty': 'S'},
        })

have = {(int(r['group']), r['direction'], float(r['long']), float(r['lat'])) for r in troops}
missing = [(k, p) for table in (ANCHORS, AT, ARRIVE, PIN, NEAR) for k, v in table.items() for p in v if (k[0], k[1], p[0], p[1]) not in have]
if missing: sys.exit('a table names a point that is not in Minard.troops: %r' % missing)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, 'w', encoding='utf-8') as f:
    json.dump(vectors, f, ensure_ascii=False, indent=1)
    f.write('\n')
start = sum(v['strength'][0]['men'] for v in vectors if v['id'].endswith('-in'))
end = sum(v['strength'][-1]['men'] for v in vectors if v['id'].endswith('-out'))
print('wrote %s: %d ribbons, %d points; by Minard %d men at the Niemen going in, %d coming out' % (os.path.relpath(OUT, ROOT), len(vectors), sum(len(v['path']) for v in vectors), start, end))
print('%d nodes stand on their towns: moved %.0f km on average, %.0f km at most' % (len(moved), sum(moved) / len(moved), max(moved)))

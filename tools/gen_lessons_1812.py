"""gen_lessons_1812.py — schema 2.3 for the 1812 cartridge: lessons, fires and archive sheets.

Reads the v51 registers (data/research/v51/):
  lessons_1812.json  — a lesson on the ground (perspectives, the questions, the archive sheets it uses) and a route through a
                       witness's records (steps by synchrony node or fire record, the post-fire plan's copies and legend tasks);
  fires_moscow.json  — fire records: an observation of fire on a named day (where from, what was seen) kept apart from a damage
                       tally after the fact; a seat of fire is not placed where the source does not place it;
  ../v52/moscow_1812.json — more of them, day by day (Labaume 1814, Bogdanovich 1859), with their editions;
  archive_loc.json   — archive sheets: the item's card, its author, call number, the original's date, the terms of the digital copy;
  ../v60/scenes_1812.json — the sheets of the scenes after paintings (tools/gen_scenes_1812.py lays the scenes beside the page);
  ../v56/archive_cities.json — more sheets at the places of Moscow and Smolensk («тогда»), each named in its ground's lesson when
                       the ground has one (where it was taken from goes to the plan files: tools/plan_moscow.py, tools/plan_smolensk.py).
Writes chrono/src/data/eras/1812/lessons.generated.json and lessons.sources.generated.json. Only V and S records go in.
Run: python3 tools/gen_lessons_1812.py
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from source_kind import retype  # schema 2.6: encyclopedia and web_page

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V51 = os.path.join(ROOT, 'data', 'research', 'v51')
ERA = os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812')
load = lambda n: json.load(open(os.path.join(V51, n), encoding='utf-8'))
geo = lambda p: {'lat': p[0], 'lng': p[1]}

sources, archive = [], []
V56 = os.path.join(ROOT, 'data', 'research', 'v56', 'archive_cities.json')
cities = json.load(open(V56, encoding='utf-8'))['items'] if os.path.exists(V56) else []
for it in load('archive_loc.json')['items'] + cities:
    if it.get('flag') not in ('V', 'S'): continue
    sid = 'loc-' + it['callNumber'].lower().replace(' ', '').replace('-', '')[-8:] + '-' + it['id'].split('-')[1]
    if it in cities: sid = 'src-' + it['id']
    sources.append({'id': sid, 'sourceType': 'museum_catalog', 'authorOrInstitution': it['institution'],
                    'title': '%s. %s, %s (%s)' % (it['creator'], it['titleOriginal'], it['date'], it['callNumber']),
                    'year': int(next(w for w in it['date'].replace('–', ' ').split() if w[:4].isdigit())[:4]), 'url': it['itemUrl'], 'host': 'library'})
    rec = {'id': it['id'], 'title': it['title'], 'titleOriginal': it['titleOriginal'], 'creator': it['creator'], 'date': it['date'],
           'shot': it['shot'], 'institution': it['institution'], 'callNumber': it['callNumber'], 'itemUrl': it['itemUrl'],
           'rights': it['rights'], 'rightsUrl': it['rightsUrl'], 'file': 'archive/' + it['file'],
           'provenance': {'sourceId': sid, 'citationDetail': 'карточка предмета: %s' % it['callNumber'], 'certainty': it['flag']}}
    if it.get('featureId'): rec['featureId'] = it['featureId']
    if it.get('place'): rec['place'] = it['place']
    archive.append(rec)

# v60 (8 Dec 2026): the paintings and prints of the scenes after paintings (data/research/v60/scenes_1812.json) — sheets like the
# others: the item's card, its call number, the original's date, the terms of the copy; the scene itself is a layer beside the page
V60 = os.path.join(ROOT, 'data', 'research', 'v60', 'scenes_1812.json')
for it in (json.load(open(V60, encoding='utf-8'))['sheets'] if os.path.exists(V60) else []):
    if it.get('flag') not in ('V', 'S'): continue
    sid = 'src-' + it['id']
    sources.append({'id': sid, 'sourceType': 'museum_catalog', 'authorOrInstitution': it['institution'],
                    'title': '%s. %s, %s (%s)' % (it['creator'], it['titleOriginal'], it['date'], it['callNumber']),
                    # the library's year is the year of the copy the link opens (the 1895 reproduction of Faber's sheets, the 1804 edition
                    # of the Bastille print), the last year the date names; the original's own year stays in the title (board C-14, F-22)
                    'year': int(re.findall(r'\b1[5-9]\d\d\b', it['date'])[-1]),
                    'url': it['itemUrl'], 'host': 'facsimile' if 'archive.org' in it['itemUrl'] else 'library'})
    archive.append({'id': it['id'], 'title': it['title'], 'titleOriginal': it['titleOriginal'], 'creator': it['creator'], 'date': it['date'],
                    'shot': it['shot'], 'institution': it['institution'], 'callNumber': it['callNumber'], 'itemUrl': it['itemUrl'],
                    'rights': it['rights'], 'rightsUrl': it['rightsUrl'], 'file': 'archive/' + it['file'],
                    'provenance': {'sourceId': sid, 'citationDetail': 'карточка предмета: %s' % it['callNumber'], 'certainty': it['flag']}})

fires = []
# v52 (6 Dec 2026): the Moscow fire by the day — more observations from the same kind of register, with their editions
V52 = os.path.join(ROOT, 'data', 'research', 'v52')
extra, reg52 = [], {}
if os.path.exists(os.path.join(V52, 'moscow_1812.json')):
    reg52 = json.load(open(os.path.join(V52, 'moscow_1812.json'), encoding='utf-8'))
    have = {s['id'] for s in sources}
    sources += [e for e in reg52['editions'].values() if e['id'] not in have]
    extra = reg52['records']
for r in load('fires_moscow.json')['records'] + extra:
    if r.get('flag') not in ('V', 'S'): continue
    place = {'name': r['place']['name']}
    if r['place'].get('coord'): place['coord'] = geo(r['place']['coord'])
    f = {'id': r['id'], 'kind': r['kind'], 'place': place, 'localisation': r['localisation'],
         'when': r['when'], 'date': {'start': r['date_ns'], 'precision': 'day', **({'end': r['date_end_ns']} if r.get('date_end_ns') else {})},
         'observed': r['observed'], 'evidence': r['evidence'],
         'provenance': {'sourceId': r['sourceId'], 'citationDetail': r['detail'], 'certainty': r['flag']}}
    if r.get('observer'): f['observer'] = {'name': r['observer']['name'], 'coord': geo(r['observer']['coord']), 'placed': r['observer']['placed']}
    if r.get('note'): f['note'] = r['note']
    fires.append(f)

lessons = load('lessons_1812.json')['lessons'] + (reg52.get('lessons', []) if extra else [])
# the city sheets go into their ground's lesson, after the lesson's own
for l in lessons:
    if l.get('kind') != 'ground': continue
    mine = [it['id'] for it in cities if it.get('ground') == l.get('battleId') and it.get('flag') in ('V', 'S')]
    if mine: l['archive'] = list(l.get('archive') or []) + [a for a in mine if a not in (l.get('archive') or [])]
ids = {a['id'] for a in archive} | {f['id'] for f in fires}
for l in lessons:
    for a in l.get('archive', []):
        if a not in ids: sys.exit('lesson %s: no archive sheet %s' % (l['id'], a))
    for s in l.get('steps', []):
        if s.get('fireId') and s['fireId'] not in ids: sys.exit('lesson %s: no fire record %s' % (l['id'], s['fireId']))

# the screen's own words (data/research/v72/screen_ru.json, tools/screen_1812.py)
_spec = __import__('importlib.util').util.spec_from_file_location('screen_1812', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'screen_1812.py'))
_screen = __import__('importlib.util').util.module_from_spec(_spec); _spec.loader.exec_module(_screen)
_screen.apply('lessons', lessons); _screen.apply('fires', fires); _screen.apply('archive', archive)
with open(os.path.join(ERA, 'lessons.generated.json'), 'w', encoding='utf-8') as fh:
    json.dump({'lessons': lessons, 'fires': fires, 'archive': archive}, fh, ensure_ascii=False, indent=1); fh.write('\n')
with open(os.path.join(ERA, 'lessons.sources.generated.json'), 'w', encoding='utf-8') as fh:
    json.dump(retype(sources), fh, ensure_ascii=False, indent=1); fh.write('\n')
print('lessons %d, fires %d, archive sheets %d, sources %d' % (len(lessons), len(fires), len(archive), len(sources)))

#!/usr/bin/env python3
"""tools/gen_synchrony_1812.py — the synchrony grid of the 1812 cartridge (ChronoGlobe).

    python3 -I tools/gen_synchrony_1812.py

Reads the checked research of v39 (data/research/v39/synchrony_1812.json: one record for every document, witness and reflection,
with the page it was read on and the verdict of an independent second reading) and writes, into chrono/src/data/eras/1812/:

    synchrony.generated.json   the nodes of the grid: time × region × lens
    sources.generated.json     the library records those nodes point into
    artworks.generated.json    the museum records of the prints and paintings among them
    regions.generated.json     the regions, where each stands in each chapter, and the chapters each is active in

Only a record whose second reading confirmed its words goes in; the rest stay in the research file with the reason. A region is
active in a chapter when the grid holds at least one confirmed voice from it there — the cartridge's check then says which of the
three kinds of evidence that region still lacks. Never edit the outputs by hand.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from source_kind import retype  # schema 2.6: encyclopedia and web_page

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'data', 'research', 'v39', 'synchrony_1812.json')
ERA = os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812')

FRAME = os.path.join(ROOT, 'data', 'research', 'v54', 'frame_1812.json')
# the chapters in the film's own order: the seven of 1812 and, round them, the prologue and the epilogue (tools/gen_frame_1812.py)
import glob
CHAPTERS = [c['id'] for c in sorted((json.load(open(f, encoding='utf-8')) for f in glob.glob(os.path.join(ERA, 'chapters', '*.json'))), key=lambda c: c['order'])]
def P(name, lat, lng, modern=None):
    p = {'name': name, 'coord': {'lat': lat, 'lng': lng}}
    if modern: p['modernName'] = modern
    return p
# The regions of 1812 and where each stands. The army moves with the campaign; the provinces speak from where the people's war
# and the refugees were in that chapter. Coordinates: the cartridge's own places.
REGIONS = [
    {'id': 'army', 'name': 'Армия', 'kind': 'front', 'place': P('Бородино', 55.5258, 35.8211),
     'stands': {'neman': P('Вильна', 54.687, 25.28, 'Вильнюс'), 'smolensk': P('Смоленск', 54.7818, 32.0401), 'borodino': P('Бородино', 55.5258, 35.8211),
                'moscow': P('Фили', 55.7467, 37.5131), 'tarutino': P('Тарутино', 55.1636, 36.9686), 'maloyaroslavets': P('Малоярославец', 55.0167, 36.4667),
                'berezina': P('Студянка', 54.3264, 28.3547),
                'austerlitz': P('Аустерлиц', 49.153, 16.876, 'Славков-у-Брна'), 'tilsit': P('Тильзит', 55.081, 21.888, 'Советск'),
                'finland': P('Або', 60.4518, 22.2666, 'Турку'), 'eve': P('Бухарест', 44.4268, 26.1025), 'campaign-1813': P('Калиш', 51.762, 18.091),
                'leipzig': P('Лейпциг', 51.34, 12.375), 'paris': P('Париж', 48.8566, 2.3522)}},
    # the capitals as places of action of their own (the frame of v54): each is active only where the grid has a voice from it
    {'id': 'paris', 'name': 'Париж', 'kind': 'capital', 'place': P('Париж', 48.8566, 2.3522), 'stands': {}},
    {'id': 'vienna', 'name': 'Вена', 'kind': 'capital', 'place': P('Вена', 48.2082, 16.3738), 'stands': {}},
    {'id': 'london', 'name': 'Лондон', 'kind': 'capital', 'place': P('Лондон', 51.5074, -0.1278), 'stands': {}},
    {'id': 'washington', 'name': 'Вашингтон', 'kind': 'capital', 'place': P('Вашингтон', 38.8899, -77.009), 'stands': {}},
    {'id': 'spain', 'name': 'Испания', 'kind': 'abroad', 'place': P('Кадис', 36.5271, -6.2886), 'stands': {'smolensk': P('Саламанка', 40.9651, -5.664)}},
    {'id': 'stockholm', 'name': 'Стокгольм', 'kind': 'capital', 'place': P('Стокгольм', 59.3293, 18.0686), 'stands': {}},
    {'id': 'constantinople', 'name': 'Константинополь', 'kind': 'capital', 'place': P('Константинополь', 41.0082, 28.9784, 'Стамбул'), 'stands': {}},
    {'id': 'petersburg', 'name': 'Петербург', 'kind': 'capital', 'place': P('Петербург', 59.94, 30.31, 'Санкт-Петербург'), 'stands': {}},
    {'id': 'moscow', 'name': 'Москва', 'kind': 'city', 'place': P('Москва', 55.752, 37.6175), 'stands': {}},
    {'id': 'province', 'name': 'Провинция', 'kind': 'province', 'place': P('Калуга', 54.5138, 36.2612),
     'stands': {'smolensk': P('Смоленская губерния', 55.07, 33.25), 'moscow': P('Тамбов', 52.7213, 41.4523), 'berezina': P('Смоленская губерния', 55.07, 33.25)}},
    {'id': 'europe', 'name': 'Европа', 'kind': 'abroad', 'place': P('Париж', 48.8566, 2.3522),
     'stands': {'neman': P('Вилковишки', 54.6517, 23.0322, 'Вилкавишкис'), 'berezina': P('Молодечно', 54.31, 26.85)}},
    # Asia (asked by lane N for Raffles at Semarang, 1812): stays off the globe until it has a confirmed voice
    {'id': 'asia', 'name': 'Азия', 'kind': 'abroad', 'place': P('Калькутта', 22.5726, 88.3639), 'stands': {}},
]
FORMS = {'order', 'report', 'letter', 'diary', 'memoir', 'bulletin', 'manifesto', 'broadsheet', 'newspaper', 'record', 'poem', 'fable', 'song', 'prose',
         'print', 'painting', 'drawing', 'portrait', 'medal', 'object', 'building'}

def slug(s): return re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', s.lower())).strip('-')

if not os.path.exists(SRC): sys.exit('no %s yet' % os.path.relpath(SRC, ROOT))
data = json.load(open(SRC, encoding='utf-8'))
nodes, sources, artworks, skipped = [], {}, [], []
# a record the cartridge's own library already holds (the manifesto of 25 December, cited by a scene too) is not written twice
OWN = {s['id'] for s in json.load(open(os.path.join(ERA, 'sources.json'), encoding='utf-8'))}
# the frame's records (v54): a record names its edition by the register's id; an edition a scene already cites is not written twice
frame = json.load(open(FRAME, encoding='utf-8')) if os.path.exists(FRAME) else {'nodes': [], 'editions': {}}
FRAME_LIB = os.path.join(ERA, 'sources.frame.generated.json')
if os.path.exists(FRAME_LIB): OWN |= {s['id'] for s in json.load(open(FRAME_LIB, encoding='utf-8'))}
# the battles' depth library (the Annual Register, Bogdanovich's history of 1812): a capital's record may cite the same edition
DEPTH_LIB = os.path.join(ERA, 'depth.sources.generated.json')
if os.path.exists(DEPTH_LIB): OWN |= {s['id'] for s in json.load(open(DEPTH_LIB, encoding='utf-8'))}
for r in frame['nodes']:
    if isinstance(r['source'], str): r['source'] = dict(frame['editions'][r['source']], id=r['source'])
# the epoch's own voices (v70): the prologue and the epilogue — Karamzin in Paris, Derzhavin on Suvorov, Talleyrand at Erfurt…
EPOCH = os.path.join(ROOT, 'data', 'research', 'v70', 'epoch_1789_1815.json')
epoch = json.load(open(EPOCH, encoding='utf-8')) if os.path.exists(EPOCH) else {'nodes': [], 'editions': {}}
# the rule of three (v76, board C-10): a document, a witness and a response where a region lacked one in a chapter
THREE = os.path.join(ROOT, 'data', 'research', 'v76', 'rule_of_three_1812.json')
three = json.load(open(THREE, encoding='utf-8')) if os.path.exists(THREE) else {'nodes': [], 'editions': {}}
for r in epoch.get('nodes', []):
    # an epoch voice may cite an edition the frame's register already holds (Wellington's dispatches, vol. IX): one record, one id
    if isinstance(r['source'], str):
        sid, ed = r['source'], epoch['editions'].get(r['source'])
        # an alias (`same_as`) names a record the frame's register or the rule of three already holds (de Maistre's letters, N-110)
        if ed and 'same_as' in ed: sid = ed['same_as']; ed = frame['editions'].get(sid) or three['editions'][sid]
        r['source'] = dict(ed or frame['editions'][sid], id=sid)
for r in three['nodes']:
    if isinstance(r['source'], str): r['source'] = dict(three['editions'][r['source']], id=r['source'])
for r in data['records'] + frame['nodes'] + epoch.get('nodes', []) + three['nodes']:
    if r.get('check', {}).get('status') != 'confirmed':
        skipped.append((r['id'], r.get('check', {}).get('status', 'unchecked'))); continue
    s = r['source']
    if s['id'] not in sources and s['id'] not in OWN:
        rec = {'id': s['id'], 'sourceType': s['source_type'], 'authorOrInstitution': s['author_or_institution'], 'title': s['title']}
        for a, b in (('year', 'year'), ('url', 'url'), ('host', 'host'), ('note', 'note')):
            if s.get(a): rec[b] = s[a]
        sources[s['id']] = rec
    assert r['chapter'] in CHAPTERS, r['id']
    assert r['form'] in FORMS, (r['id'], r['form'])
    d = {'start': r['date_ns'], 'precision': r.get('date_precision', 'day')}
    # a date known to the month or to the year stands in the middle of it, where both calendar styles name the same month and year
    if d['precision'] == 'month': d['start'] = d['start'][:8] + '15'
    if d['precision'] == 'year': d['start'] = d['start'][:5] + '07-01'
    if r.get('date_ns_end'): d['end'] = r['date_ns_end']
    n = {'id': r['id'], 'chapterId': r['chapter'], 'date': d, 'regionId': r['region'], 'lens': r['lens'], 'kind': r['kind'], 'form': r['form'],
         'headline': r['headline'], 'context': r['context']}
    if r.get('excerpt'):
        x = {'text': r['excerpt']['text'], 'lang': r['excerpt'].get('lang', 'ru')}
        for k in ('speaker', 'addressee'):
            if r['excerpt'].get(k): x[k] = r['excerpt'][k]
        if r['excerpt'].get('translation'): x['translation'] = {'text': r['excerpt']['translation'], 'translator': r['excerpt'].get('translator', 'перевод редакции')}
        n['excerpt'] = x
    n['provenance'] = {'sourceId': s['id'], 'citationDetail': r['citation_detail'], 'certainty': r['flag']}
    if r.get('place'): n['place'] = P(r['place']['name'], r['place']['lat'], r['place']['lng'], r['place'].get('modern'))
    if r.get('later'): n['later'] = True
    if r.get('people'): n['people'] = r['people']
    if r.get('artwork'):
        a = r['artwork']
        label = {'maker': a['maker'], 'title': a['title'], 'dateLabel': a['date'], 'medium': a['medium'], 'collection': a['collection']}
        for k in ('dimensions', 'inventory', 'city'):
            if a.get(k): label[k] = a[k]
        artworks.append({'id': r['id'], 'kind': a.get('kind', 'print'), 'label': label, 'provenance': n['provenance']})
        n['artworkId'] = r['id']
    nodes.append(n)

active = {r['id']: [c for c in CHAPTERS if any(n['regionId'] == r['id'] and n['chapterId'] == c for n in nodes)] for r in REGIONS}
# A region with no stand named for a chapter stands at its own place — unless every voice it has there speaks from far away
# (Stendhal writes from Smolensk, not Paris): then its pin stands where its first voice speaks.
import math
def km(a, b):
    p1, p2 = math.radians(a['lat']), math.radians(b['lat']); dl = math.radians(b['lng'] - a['lng'])
    return 6371 * math.acos(min(1, math.sin(p1) * math.sin(p2) + math.cos(p1) * math.cos(p2) * math.cos(dl)))
for r in REGIONS:
    for c in active[r['id']]:
        if c in r['stands']: continue
        here = [n for n in nodes if n['regionId'] == r['id'] and n['chapterId'] == c and n.get('place')]
        if here and all(km(n['place']['coord'], r['place']['coord']) > 300 for n in here):
            first = min(here, key=lambda n: n['date']['start'])
            r['stands'][c] = first['place']
regions = []
for r in REGIONS:
    if not active[r['id']]: continue
    out = {'id': r['id'], 'name': r['name'], 'kind': r['kind'], 'place': r['place'], 'activeIn': active[r['id']]}
    stands = [{'chapterId': c, 'place': p} for c, p in r['stands'].items() if c in active[r['id']]]
    if stands: out['stands'] = stands
    regions.append(out)

def save(name, value):
    with open(os.path.join(ERA, name), 'w', encoding='utf-8') as f:
        json.dump(value, f, ensure_ascii=False, indent=1); f.write('\n')
nodes.sort(key=lambda n: (CHAPTERS.index(n['chapterId']), n['date']['start'], n['id']))
save('synchrony.generated.json', nodes)
save('sources.generated.json', retype(sorted(sources.values(), key=lambda s: s['id'])))
save('artworks.generated.json', artworks)
save('regions.generated.json', regions)
print('wrote %d nodes, %d sources, %d artworks, %d regions; left out %d (%s)' % (
    len(nodes), len(sources), len(artworks), len(regions), len(skipped), ', '.join('%s: %s' % s for s in skipped[:8]) or '—'))
for c in CHAPTERS:
    row = []
    for r in regions:
        here = [n for n in nodes if n['chapterId'] == c and n['regionId'] == r['id']]
        row.append('%s %d/%d/%d' % (r['id'], sum(n['kind'] == 'official' for n in here), sum(n['kind'] == 'witness' for n in here), sum(n['kind'] == 'reflection' for n in here)))
    print('  %-16s %s' % (c, ' · '.join(row)))

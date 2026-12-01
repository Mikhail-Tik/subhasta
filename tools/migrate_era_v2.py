#!/usr/bin/env python3
"""tools/migrate_era_v2.py — an era package of schema 1.0 into a synchrony cartridge of schema 2.0 (ChronoGlobe).

    python3 -I tools/migrate_era_v2.py chrono/src/data/eras/1812

What changes (chrono/src/types/chronoglobe.ts, the note at its end):
  · bibliography.json becomes sources.json: every record names its kind of source from the white list; the project's own research
    records are dropped as sources (they are notes, not authorities) and so is the textbook (it is checked against, not cited from);
  · every `bibliographyId(s)` + `certainty` becomes a `provenance` object: which record, which place in it, how far it is checked.
    A fact whose only support was a dropped record keeps its place with the mark U until it is checked against an authority;
  · the cartridge gains regions.json, synchrony.json and artworks.json (empty here: they are written by hand from research);
  · the chapter's `primarySources` go (their place is the synchrony grid); the last things the engine knew about 1812 move into
    era.json: the strength counter, the frost colour of a side, the notes on how to read the map, the calendar.
The script refuses to run twice. It is kept as the record of the migration.
"""
import glob, json, os, sys

if len(sys.argv) != 2: sys.exit(__doc__)
ERA = sys.argv[1]
def load(name):
    with open(os.path.join(ERA, name), encoding='utf-8') as f: return json.load(f)
def save(name, data):
    with open(os.path.join(ERA, name), 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2); f.write('\n')

era = load('era.json')
if era.get('schemaVersion') != '1.0': sys.exit('not a 1.0 package: %r' % era.get('schemaVersion'))

# the kind of each old record, by its id; a record missing here is not carried over
KIND = {
    'minard-1869': ('map_dataset', 'Ш. Ж. Минар', None),
    'histdata-minard': ('map_dataset', 'М. Френдли, пакет HistData (исходный файл — Л. Уилкинсон)', 'library'),
    'bre-1812': ('academic_monograph', 'Большая российская энциклопедия', 'academic_edition'),
    'manifest-1812-12-25': ('archival_doc', 'Александр I', 'official_site'),
    'natural-earth': ('map_dataset', 'Natural Earth', 'library'),
}
DETAIL = {
    'minard-1869': ('числа и шкала температур карты', 'S'),
    'histdata-minard': ('таблицы Minard.troops и Minard.temp', 'S'),
    'bre-1812': ('статья «Отечественная война 1812»', 'U'),
    'manifest-1812-12-25': ('текст манифеста', 'V'),
    'natural-earth': ('реки и рельеф', 'S'),
}
WAITING = {'sourceId': 'bre-1812', 'citationDetail': 'ждёт сверки с источником из белого списка', 'certainty': 'U'}

sources = []
for b in load('bibliography.json'):
    if b['id'] not in KIND: continue
    kind, who, host = KIND[b['id']]
    c = b['citation']
    title = c['title'] + ''.join('. %s' % c[k] for k in ('place', 'archive') if c.get(k)) + ('. %d' % c['year'] if c.get('year') and str(c['year']) not in c['title'] else '')
    rec = {'id': b['id'], 'sourceType': kind, 'authorOrInstitution': who, 'title': title}
    if c.get('year'): rec['year'] = c['year']
    if c.get('url'): rec['url'] = c['url']
    if host: rec['host'] = host
    if b.get('note'): rec['note'] = b['note']
    sources.append(rec)

def prov(i):
    if i not in DETAIL: return None
    return {'sourceId': i, 'citationDetail': DETAIL[i][0], 'certainty': DETAIL[i][1]}
def provs(ids):
    out = [p for p in (prov(i) for i in ids or []) if p]
    return out or [dict(WAITING)]

def line(v):
    old = v.pop('bibliographyId', None)
    v['provenance'] = prov(old) or dict(WAITING, citationDetail='опорные пункты пути; линия схематична, ждёт сверки')
    for s in v.get('strength', []):
        s['provenance'] = prov(s.pop('bibliographyId')) or dict(WAITING)
        s.pop('certainty', None)
    return v

for name in sorted(glob.glob(os.path.join(ERA, 'chapters', '*.json'))):
    rel = os.path.relpath(name, ERA)
    c = load(rel)
    c.pop('primarySources', None); c.pop('artworks', None)
    for b in c['narrativeBeats']: b['provenance'] = provs(b.pop('bibliographyIds', None))
    c['vectors'] = [line(v) for v in c['vectors']]
    s = c['sensorySummary']
    if 'weatherRecord' in s:
        w = s['weatherRecord']; w['provenance'] = prov(w.pop('bibliographyId', None)) or dict(WAITING); w.pop('certainty', None)
    for d in s.get('details', []):
        if 'bibliographyId' in d: d['provenance'] = prov(d.pop('bibliographyId')) or dict(WAITING)
    for k in c.get('capsules', []):
        for f in k['facts']: f['provenance'] = prov(f.pop('bibliographyId')) or dict(WAITING); f.pop('certainty', None)
    for q in c['quizzes']:
        q['provenance'] = provs(q.pop('bibliographyIds', None))
        if 'sourceId' in q: q['nodeId'] = q.pop('sourceId')
    c['fgosMarker'].pop('standardRef', None)
    c['fgosMarker']['provenance'] = [dict(WAITING)]
    save(rel, c)

save('vectors.json', [line(v) for v in load('vectors.json')])
save('sources.json', sources)
for name in ('regions.json', 'synchrony.json', 'artworks.json'): save(name, [])
os.remove(os.path.join(ERA, 'bibliography.json'))

era['schemaVersion'] = '2.0'
era['calendar'] = 'julian-gregorian'
for f in era['factions']:
    if f['role'] == 'enemy': f['frostColor'] = 'lazurite'
enemy = next(f for f in era['factions'] if f['role'] == 'enemy')
era['strengthCounter'] = {'factionId': enemy['id'], 'label': 'Великая армия · по Минару', 'mainLabel': 'главные силы'}
era['methodNotes'] = [
    'Ширина красной ленты — численность по Минару (1869); число на экране — всегда его собственное, у последней пройденной точки.',
    'Золотые линии — пути русских армий по опорным пунктам, без масштаба численности.',
]
save('era.json', era)
print('migrated %s to schema 2.0: %d sources carried over' % (ERA, len(sources)))

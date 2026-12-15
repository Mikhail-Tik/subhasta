#!/usr/bin/env python3
"""tools/gen_frame_1812.py — the prologue and the epilogue of the 1812 cartridge (ChronoGlobe).

    python3 -I tools/gen_frame_1812.py        then: python3 -I tools/gen_synchrony_1812.py

Reads data/research/v54/frame_1812.json (every scene with the edition and the place it was read in; excerpts after a second
reading on the page's image) and writes, into chrono/src/data/eras/1812/:

    chapters/p<n>-<id>.generated.json, chapters/e<n>-<id>.generated.json   the chapters before the Niemen and after the Berezina
    sources.frame.generated.json                                           the library records their scenes point into
    chronicle.frame.generated.json                                         one event of the chronicle a scene, with the people of
                                                                           the cartridge it names by id: the links between scenes
and, in the hand-written chapters, only what a wider frame changes: `order`, `timelineStart`, `timelineEnd` of each (the chapters
tile the timeline by the seconds of their scenes) and the scenes the register inserts (`insert`: the meeting at Åbo in the
chapter its day belongs to). Run again at will. The grid's nodes of the register are built by tools/gen_synchrony_1812.py.
"""
import glob, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(ROOT, 'data', 'research', 'v54', 'frame_1812.json')
ERA = os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812')
GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']

# the two calendars, as chrono/src/core/calendar.ts writes them: the check compares this line with its own
def jdn(iso):
    y, m, d = map(int, iso.split('-')); a = (14 - m) // 12; y2 = y + 4800 - a; m2 = m + 12 * a - 3
    return d + (153 * m2 + 2) // 5 + 365 * y2 + y2 // 4 - y2 // 100 + y2 // 400 - 32045
def julian(j):
    c = j + 32082; d = (4 * c + 3) // 1461; e = c - 1461 * d // 4; m = (5 * e + 2) // 153
    return (d - 4800 + m // 10, m + 3 - 12 * (m // 10), e - (153 * m + 2) // 5 + 1)
def ymd(iso): return tuple(map(int, iso.split('-')))
def dual_day(iso):
    n, o = ymd(iso), julian(jdn(iso))
    if o[0] != n[0]: return '%d %s %d г. (%d %s %d г.)' % (o[2], GEN[o[1] - 1], o[0], n[2], GEN[n[1] - 1], n[0])
    if o[1] != n[1]: return '%d %s (%d %s) %d г.' % (o[2], GEN[o[1] - 1], n[2], GEN[n[1] - 1], n[0])
    return '%d (%d) %s %d г.' % (o[2], n[2], GEN[o[1] - 1], n[0])
def span(a, b): return '%d–%d %s' % (a[2], b[2], GEN[a[1] - 1]) if a[1] == b[1] else '%d %s — %d %s' % (a[2], GEN[a[1] - 1], b[2], GEN[b[1] - 1])
def dual(start, end):
    if not end or end == start: return dual_day(start)
    n1, n2, o1, o2 = ymd(start), ymd(end), julian(jdn(start)), julian(jdn(end))
    if o1[0] != n2[0] or o1[0] != o2[0] or n1[0] != n2[0]: return '%s — %s' % (dual_day(start), dual_day(end))
    if o1[1] == o2[1] and n1[1] == n2[1] and o1[1] == n1[1]: return '%d–%d (%d–%d) %s %d г.' % (o1[2], o2[2], n1[2], n2[2], GEN[o1[1] - 1], n1[0])
    return '%s (%s) %d г.' % (span(o1, o2), span(n1, n2), n1[0])

reg = json.load(open(REG, encoding='utf-8'))
used = set()
def prov(sources):
    out = []
    for s in sources:
        if s['edition'] not in reg['editions'] and s['edition'] not in ('frp-history', 'iks-2014'): sys.exit('no edition %s' % s['edition'])
        used.add(s['edition'])
        out.append({'sourceId': s['edition'], 'citationDetail': s['cite'], 'certainty': s['flag']})
    return out
def scene(b, offset):
    out = {'timeOffset': offset, 'caption': b['caption'], 'what': b['what'], 'where': b['where'],
           'date': {'start': b['date'], 'precision': 'day', 'time': b['time']}, 'durationSec': b['durationSec'], 'camera': b['camera'], 'provenance': prov(b['sources'])}
    if b.get('pullQuote'): out['pullQuoteNodeId'] = b['pullQuote']
    if len(b['caption']) > 180: sys.exit('caption over 180: %s' % b['what'])
    return out
def offsets(beats):
    total = sum(b.get('durationSec', 14) for b in beats); at, out = 0, []
    for b in beats: out.append(round(at / total, 4)); at += b.get('durationSec', 14)
    return out
chronicle = []
def event(chapter, i, b):
    e = {'id': 'frame-%s-%d' % (chapter, i), 'date': {'start': b['date'], 'precision': 'day'}, 'place': b['where'], 'kind': b['kind'], 'title': b['what'],
         'text': b['caption'], 'provenance': prov(b['sources'][:1])[0]}
    if b['people']: e['personIds'] = b['people']
    chronicle.append(e)

for old in glob.glob(os.path.join(ERA, 'chapters', '*.generated.json')): os.remove(old)
made = {'prologue': [], 'epilogue': []}
for c in reg['chapters']:
    beats, offs = c['beats'], offsets(c['beats'])
    x = c['exam']
    ch = {
        'id': c['id'], 'order': 0, 'title': c['title'], 'subtitle': c['subtitle'], 'dateDisplay': dual(beats[0]['date'], beats[-1]['date']),
        'timelineStart': 0, 'timelineEnd': 0, 'mood': c['mood'],
        'sensorySummary': {'weather': '', 'smellAndSound': '', 'colorPaletteHex': ['#07090D', '#F2ECE1', '#D4AF37']},
        'camera': beats[0]['camera'], 'vectors': [], 'narrativeBeats': [scene(b, o) for b, o in zip(beats, offs)],
        'fgosMarker': {'datesToMemorize': x['dates'], 'keyFigures': x['figures'], 'terms': x['terms'], 'examTakeaway': x['takeaway'],
                       'textbookRefs': [{'textbook': reg['textbook'], 'grade': 8, 'verified': False}],
                       'provenance': prov([{'edition': e, 'cite': t, 'flag': 'S'} for e, t in x['src']]), 'curriculumRefs': x['refs']},
        'quizzes': [], 'date': {'start': beats[0]['date'], 'precision': 'day', **({'end': beats[-1]['date']} if beats[-1]['date'] != beats[0]['date'] else {})},
        'place': c['place'],
        'places': [{'id': p['id'], 'name': p['name'], 'coord': {'lat': p['lat'], 'lng': p['lng']}, 'kind': p['kind'], 'rank': p['rank'],
                    **({'modernName': p['modern']} if p.get('modern') else {}), **({'emphasis': True} if p.get('emphasis') else {})} for p in c['places']],
    }
    if not ch['places']: del ch['places']
    for i, b in enumerate(beats, 1): event(c['id'], i, b)
    made[c['part']].append(ch)

# the hand-written chapters: a scene the register inserts (by its `what`: run again, it is replaced, not doubled)
hand = sorted((p for p in glob.glob(os.path.join(ERA, 'chapters', '*.json')) if not p.endswith('.generated.json')))
middle = [(p, json.load(open(p, encoding='utf-8'))) for p in hand]
middle.sort(key=lambda pc: pc[1]['order'])
for ins in reg.get('insert', []):
    ch = next(c for _, c in middle if c['id'] == ins['chapter']); b = ins['beat']
    ch['narrativeBeats'] = [k for k in ch['narrativeBeats'] if k.get('what') != b['what']] + [scene(b, 0)]
    ch['narrativeBeats'].sort(key=lambda k: (jdn(k['date']['start']), k['date'].get('time', '12:00')))
    for k, o in zip(ch['narrativeBeats'], offsets(ch['narrativeBeats'])): k['timeOffset'] = o
    event(ins['chapter'], len(ch['narrativeBeats']), b)

# the chapters tile the timeline by the seconds of their scenes
every = [(None, c) for c in made['prologue']] + middle + [(None, c) for c in made['epilogue']]
total = sum(sum(b.get('durationSec', 14) for b in c['narrativeBeats']) for _, c in every); at = 0
for n, (path, c) in enumerate(every, 1):
    sec = sum(b.get('durationSec', 14) for b in c['narrativeBeats'])
    c['order'] = n; c['timelineStart'] = 0 if n == 1 else round(at / total, 6); at += sec; c['timelineEnd'] = 1 if n == len(every) else round(at / total, 6)
# the standard (data/research/v55/standards_1812.json): every chapter's lines of the federal programme and of the Historical-Cultural
# Standard, word for word with the page of the document, and its paragraph of the textbook by the table of contents (never verified
# here: the paragraph's own page has not been read)
STD = os.path.join(ROOT, 'data', 'research', 'v55', 'standards_1812.json')
if os.path.exists(STD):
    std = json.load(open(STD, encoding='utf-8'))
    for _, c in every:
        g = c['fgosMarker']; par = std['paragraphs'].get(c['id'])
        g['textbookRefs'] = [{'textbook': std['textbook'], 'grade': 8, **({'paragraph': par[0], 'pages': par[1]} if par else {}), 'verified': False}]
        have = g.setdefault('curriculumRefs', [])
        mine = {(r['sourceId'], r['wording']) for r in ([] if False else [dict(sourceId=x['provenance']['sourceId'], wording=x['wording']) for x in have])}
        for sid, wording, cite in std['refs'].get(c['id'], []):
            if (sid, wording) in mine: 
                for x in have:
                    if x['provenance']['sourceId'] == sid and x['wording'] == wording: x['provenance'] = {'sourceId': sid, 'citationDetail': cite, 'certainty': 'V'}
                continue
            have.append({'subject': 'история', 'wording': wording, 'provenance': {'sourceId': sid, 'citationDetail': cite, 'certainty': 'V'}})
def save(path, value, indent=2):
    with open(path, 'w', encoding='utf-8') as f: json.dump(value, f, ensure_ascii=False, indent=indent); f.write('\n')
names = []
for part, letter in (('prologue', 'p'), ('epilogue', 'e')):
    for i, c in enumerate(made[part], 0 if part == 'prologue' else 1):
        name = '%s%d-%s.generated.json' % (letter, i, c['id']); names.append(name); save(os.path.join(ERA, 'chapters', name), c)
for path, c in middle: save(path, c)
lib = []
for sid in sorted(used):
    if sid not in reg['editions']: continue
    e = reg['editions'][sid]
    rec = {'id': sid, 'sourceType': e['source_type'], 'authorOrInstitution': e['author_or_institution'], 'title': e['title']}
    for k in ('year', 'url', 'host', 'note'):
        if e.get(k): rec[k] = e[k]
    lib.append(rec)
save(os.path.join(ERA, 'sources.frame.generated.json'), lib, 1)
save(os.path.join(ERA, 'chronicle.frame.generated.json'), chronicle, 1)
print('wrote %d chapters (%s), %d library records, %d chronicle events; %d chapters tile %d s of film' % (
    len(names), ', '.join(names), len(lib), len(chronicle), len(every), total))

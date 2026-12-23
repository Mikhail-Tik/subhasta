#!/usr/bin/env python3
"""tools/gen_frame_1812.py — the prologue and the epilogue of the 1812 cartridge (ChronoGlobe).

    python3 -I tools/gen_frame_1812.py        then: python3 -I tools/gen_synchrony_1812.py

Reads data/research/v54/frame_1812.json (every scene with the edition and the place it was read in; excerpts after a second
reading on the page's image) and data/research/v70/epoch_1789_1815.json (the epoch as one whole: more scenes for the prologue, the
chapters of 1812 and the epilogue, the epoch's threads and its passages «привело к», each with the words it rests on), and writes,
into chrono/src/data/eras/1812/:

    chapters/p<n>-<id>.generated.json, chapters/e<n>-<id>.generated.json   the chapters before the Niemen and after the Berezina
    sources.frame.generated.json                                           the library records their scenes point into
    chronicle.frame.generated.json                                         one event of the chronicle a scene, with the people of
                                                                           the cartridge it names by id: the links between scenes
    epoch.generated.json                                                   the threads of the epoch and its passages: from an event or
                                                                           a chapter to the one it led to, with the passage's words and
                                                                           provenance (beside the cartridge, like its grounds: the
                                                                           schema of the cartridge is not touched)
and, in the hand-written chapters, only what a wider frame changes: `order`, `timelineStart`, `timelineEnd` of each (the chapters
tile the timeline by the seconds of their scenes) and the scenes the register inserts (`insert`: the meeting at Åbo in the
chapter its day belongs to); the epoch's scenes of 1812 the same way), and each chapter's `fgosMarker.causeEffect`:
the passages that lead into it. Run again at will. The grid's nodes of the register are built by tools/gen_synchrony_1812.py.
"""
import glob, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from source_kind import retype  # schema 2.6: encyclopedia and web_page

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
def style_of(b):
    # schema 2.6 (F-16): an end of the header keeps both styles where its scene does — the scene's caption writes Russia's
    # days in both styles and another country's (Paris 1789, Ulm, Jena, Madrid) in the new style alone; the header follows it
    if b.get('precision') == 'month': return 'dual'
    n, cap = ymd(b['date']), b['caption']
    if dual_day(b['date']).rsplit(' ', 2)[0] in cap: return 'dual'
    if re.search(r'(?<![\d(])%d %s(?!\s*\()' % (n[2], GEN[n[1] - 1]), cap): return 'gregorian'
    return 'dual'
def greg_day(iso):
    n = ymd(iso); return '%d %s %d г.' % (n[2], GEN[n[1] - 1], n[0])
def greg(start, end):
    if not end or end == start: return greg_day(start)
    a, b = ymd(start), ymd(end)
    return '%s %d г.' % (span(a, b), a[0]) if a[0] == b[0] else '%s — %s' % (greg_day(start), greg_day(end))
def header(first, last):
    s, e = style_of(first), style_of(last)
    if s == e == 'dual': return dual(first['date'], last['date']), None
    st = {'start': s, 'end': e}
    if s == e: return greg(first['date'], last['date']), st
    return '%s — %s' % (dual_day(first['date']) if s == 'dual' else greg_day(first['date']), dual_day(last['date']) if e == 'dual' else greg_day(last['date'])), st
def dual(start, end):
    if not end or end == start: return dual_day(start)
    n1, n2, o1, o2 = ymd(start), ymd(end), julian(jdn(start)), julian(jdn(end))
    if o1[0] != n2[0] or o1[0] != o2[0] or n1[0] != n2[0]: return '%s — %s' % (dual_day(start), dual_day(end))
    if o1[1] == o2[1] and n1[1] == n2[1] and o1[1] == n1[1]: return '%d–%d (%d–%d) %s %d г.' % (o1[2], o2[2], n1[2], n2[2], GEN[o1[1] - 1], n1[0])
    return '%s (%s) %d г.' % (span(o1, o2), span(n1, n2), n1[0])

reg = json.load(open(REG, encoding='utf-8'))
# the epoch (data/research/v70/epoch_1789_1815.json, 21 Dec 2026): more scenes for the prologue, the chapters of 1812 and the
# epilogue, the threads of the epoch and its passages «привело к». Its editions join the register's; an edition the cartridge's
# library already holds under another id is named `same_as` and points there.
EPOCH = os.path.join(ROOT, 'data', 'research', 'v70', 'epoch_1789_1815.json')
epoch = json.load(open(EPOCH, encoding='utf-8')) if os.path.exists(EPOCH) else {'editions': {}, 'beats': [], 'threads': [], 'causes': []}
alias = {k: v['same_as'] for k, v in epoch['editions'].items() if 'same_as' in v}
for k, v in epoch['editions'].items():
    if 'same_as' in v: continue
    if k in reg['editions']: sys.exit('edition %s is in both registers' % k)
    reg['editions'][k] = v
used = set()
def prov(sources):
    out = []
    for s in sources:
        sid = alias.get(s['edition'], s['edition'])
        if sid not in reg['editions'] and sid not in ('frp-history', 'iks-2014') and s['edition'] not in alias: sys.exit('no edition %s' % s['edition'])
        if s['edition'] not in alias: used.add(sid)
        out.append({'sourceId': sid, 'citationDetail': s['cite'], 'certainty': s['flag']})
    return out
def scene(b, offset):
    out = {'timeOffset': offset, 'caption': b['caption'], 'what': b['what'], 'where': b['where'],
           'date': {'start': b['date'], 'precision': b.get('precision', 'day'), 'time': b['time']}, 'durationSec': b['durationSec'], 'camera': b['camera'], 'provenance': prov(b['sources'])}
    if b.get('pullQuote'): out['pullQuoteNodeId'] = b['pullQuote']
    if len(b['caption']) > 180: sys.exit('caption over 180: %s' % b['what'])
    return out
def offsets(beats):
    total = sum(b.get('durationSec', 14) for b in beats); at, out = 0, []
    for b in beats: out.append(round(at / total, 4)); at += b.get('durationSec', 14)
    return out
chronicle = []
def event(chapter, i, b):
    e = {'id': b.get('id') or 'frame-%s-%d' % (chapter, i), 'date': {'start': b['date'], 'precision': b.get('precision', 'day')}, 'place': b['where'], 'kind': b['kind'], 'title': b['what'],
         'text': b['caption'], 'provenance': prov(b['sources'][:1])[0]}
    if b['people']: e['personIds'] = b['people']
    chronicle.append(e)

for old in glob.glob(os.path.join(ERA, 'chapters', '*.generated.json')): os.remove(old)
made = {'prologue': [], 'epilogue': []}
when = lambda b: (jdn(b['date']), b.get('time', '12:00'))
framed = {c['id'] for c in reg['chapters']}
for add in epoch['beats']:
    if add['chapter'] in framed: next(c for c in reg['chapters'] if c['id'] == add['chapter'])['beats'].append(add['beat'])
    else: reg.setdefault('insert', []).append(add)
for c in reg['chapters']: c['beats'].sort(key=when)
MONTH = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь']
def shown(b):
    # a scene dated by its month only is shown by its month: never a day the source did not give
    if b.get('precision') != 'month': return None
    y, m, _ = ymd(b['date']); return '%s %d г.' % (MONTH[m - 1], y)
for c in reg['chapters']:
    beats, offs = c['beats'], offsets(c['beats'])
    x = c['exam']
    ch = {
        'id': c['id'], 'order': 0, 'title': c['title'], 'subtitle': c['subtitle'], 'dateDisplay': header(beats[0], beats[-1])[0] if not shown(beats[0]) else '%s — %s' % (shown(beats[0]), shown(beats[-1]) or dual_day(beats[-1]['date'])),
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
    if not shown(beats[0]) and header(beats[0], beats[-1])[1]: ch['dateStyle'] = header(beats[0], beats[-1])[1]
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
    # a scene drawn from the campaign's own chronicle keeps that record as its event: no second event of the same day
    if not b.get('chronicle'): event(ins['chapter'], len(ch['narrativeBeats']), b)
chronicle.sort(key=lambda e: e['date']['start'])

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
# the questions «Ставка главнокомандующего» (data/research/v74/quizzes_1789_1815.json, lane N): every chapter's own, in the order
# they are asked; the right answer is what was decided, every wrong one shows the real course (CLAUDE.md §8), the provenance is the
# scenes' own. The right answer's place among the options is a function of the question's id, so the film asks the same way each time.
QUIZ = os.path.join(ROOT, 'data', 'research', 'v74', 'quizzes_1789_1815.json')
if os.path.exists(QUIZ):
    asked = {}
    for x in json.load(open(QUIZ, encoding='utf-8'))['quizzes']:
        wrong = [{'text': w, 'isCorrect': False, 'consequenceCaption': x['explanation']} for w in x['wrong']]
        at = sum(map(ord, x['id'])) % (len(wrong) + 1)
        opts = wrong[:at] + [{'text': x['right'], 'isCorrect': True}] + wrong[at:]
        asked.setdefault(x['chapter'], []).append({
            'id': x['id'], 'type': 'commander-choice', 'timeLimitSec': 25, 'question': x['question'],
            'options': [{'id': '%s-%d' % (x['id'], i + 1), **o} for i, o in enumerate(opts)],
            'explanation': x['explanation'], 'curiosityFact': x['curiosityFact'], 'provenance': x['provenance'],
            'points': 1000, 'difficulty': x.get('difficulty', 1)})
    unknown = set(asked) - {c['id'] for _, c in every}
    if unknown: sys.exit('quizzes for unknown chapters: %s' % ', '.join(sorted(unknown)))
    for _, c in every:
        c['quizzes'] = [{k: q[k] for k in ('id', 'type', 'timeLimitSec', 'question', 'options', 'explanation', 'curiosityFact', 'provenance', 'points', 'difficulty')} for q in asked.get(c['id'], [])]
def save(path, value, indent=2):
    with open(path, 'w', encoding='utf-8') as f: json.dump(value, f, ensure_ascii=False, indent=indent); f.write('\n')
names = []
for part, letter in (('prologue', 'p'), ('epilogue', 'e')):
    for i, c in enumerate(made[part], 0 if part == 'prologue' else 1):
        name = '%s%d-%s.generated.json' % (letter, i, c['id']); names.append(name); save(os.path.join(ERA, 'chapters', name), c)
for path, c in middle: save(path, c)
# the epoch: its threads and passages, each end a chapter or an event of the chronicle (the frame's or the campaign's own)
known = {('chapter', c['id']) for _, c in every} | {('event', e['id']) for e in chronicle}
known |= {('event', e['id']) for e in json.load(open(os.path.join(ERA, 'chronicle.generated.json'), encoding='utf-8'))}
# a line may run through a document of «В это же время» too: the grid written by tools/gen_synchrony_1812.py, and the epoch's own voices
SYNC = os.path.join(ERA, 'synchrony.generated.json')
known |= {('node', n['id']) for n in (json.load(open(SYNC, encoding='utf-8')) if os.path.exists(SYNC) else [])}
known |= {('node', n['id']) for n in epoch.get('nodes', []) if n.get('check', {}).get('status') == 'confirmed'}
def ref(r, where):
    if (r['kind'], r['id']) not in known: sys.exit('%s: no %s «%s»' % (where, r['kind'], r['id']))
    return {'kind': r['kind'], 'id': r['id']}
threads = [{'id': t['id'], 'title': t['title'], 'items': [ref(r, 'thread %s' % t['id']) for r in t['items']]} for t in epoch['threads']]
causes = []
for i, k in enumerate(epoch['causes']):
    if len(k['text']) > 160: sys.exit('passage %d over 160: %s' % (i, k['text']))
    causes.append({'id': 'led-%d' % (i + 1), 'from': ref(k['from'], 'passage %d' % i), 'to': ref(k['to'], 'passage %d' % i), 'text': k['text'], 'provenance': prov(k['sources'])})
# a passage also stands in the exam layer of the chapter it leads into: cause and effect, as the exam asks them
title = {('chapter', c['id']): c['title'] for _, c in every}
title.update({('event', e['id']): e['title'] for e in json.load(open(os.path.join(ERA, 'chronicle.generated.json'), encoding='utf-8'))})
title.update({('event', e['id']): e['title'] for e in chronicle})
year = {('event', e['id']): e['date']['start'][:4] for e in chronicle}
year.update({('chapter', c['id']): c['date']['start'][:4] for _, c in every})
year.update({('event', e['id']): e['date']['start'][:4] for e in json.load(open(os.path.join(ERA, 'chronicle.generated.json'), encoding='utf-8'))})
chapter_of = {('chapter', c['id']): c['id'] for _, c in every}
chapter_of.update({('event', e['id']): e['id'].split('-')[1] for e in chronicle if e['id'].startswith('frame-') and ('chapter', e['id'].split('-')[1]) in chapter_of})
for add in epoch['beats']: chapter_of[('event', add['beat']['id'])] = add['chapter']
for c in reg['chapters']:
    for b in c['beats']: chapter_of[('event', b['id'])] = c['id']
for ins in reg.get('insert', []):
    chapter_of[('event', ins['beat']['id'])] = ins['chapter']
    if ins['beat'].get('chronicle'): chapter_of[('event', ins['beat']['chronicle'])] = ins['chapter']
for _, c in every: c['fgosMarker'].pop('causeEffect', None)
for k in causes:
    cid = chapter_of.get((k['to']['kind'], k['to']['id']))
    if not cid: sys.exit('passage %s: no chapter for its end' % k['id'])
    c = next(c for _, c in every if c['id'] == cid)
    f = (k['from']['kind'], k['from']['id'])
    # the cause is the event's own name; its year is added only when the name does not say it already («Тариф 1810 года», not «… (1810)»)
    cause = title[f] if year[f] in title[f] else '%s (%s)' % (title[f], year[f])
    c['fgosMarker'].setdefault('causeEffect', []).append({'cause': cause, 'effect': k['text']})
for n, (path, c) in enumerate(every):
    if path: save(path, c)
    else: save(os.path.join(ERA, 'chapters', names[[x['id'] for x in made['prologue'] + made['epilogue']].index(c['id'])]), c)
save(os.path.join(ERA, 'epoch.generated.json'), {'threads': threads, 'causes': causes}, 1)
lib = []
for sid in sorted(used):
    if sid not in reg['editions']: continue
    e = reg['editions'][sid]
    rec = {'id': sid, 'sourceType': e['source_type'], 'authorOrInstitution': e['author_or_institution'], 'title': e['title']}
    for k in ('year', 'url', 'host', 'note'):
        if e.get(k): rec[k] = e[k]
    lib.append(rec)
save(os.path.join(ERA, 'sources.frame.generated.json'), retype(lib), 1)
save(os.path.join(ERA, 'chronicle.frame.generated.json'), chronicle, 1)
print('wrote %d chapters (%s), %d library records, %d chronicle events; %d chapters tile %d s of film' % (
    len(names), ', '.join(names), len(lib), len(chronicle), len(every), total))

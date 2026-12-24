#!/usr/bin/env python3
"""tools/gen_chapters_revolution.py — the chapters, library, chronicle, people and grid of the revolution-1917 cartridge (lane R).

    python3 -I tools/gen_chapters_revolution.py

Reads every data/research/v90/raw/*.json (data/research/v90/FORMAT.md: scenes with the edition and the place they were read in,
voices checked on the leaf's image) and writes, into chrono/src/data/eras/revolution-1917/:

    chapters/NN-<id>.generated.json   the twelve chapters of the film, tiling the timeline by the seconds of their scenes
    sources.generated.json            one library record per edition a line points into
    chronicle.generated.json          one event a scene, naming people by id: the links between scenes
    people.generated.json             everyone a scene or a voice names (the full record with stops is task R-6)
    regions.generated.json            the places «В это же время» looks from, by the voices that stand there
    synchrony.generated.json          the voices (official · witness · reflection) and each scene's detail of daily life (context)

A generated file is never edited by hand: fix the record in data/research/v90/raw/ and run again."""
import glob, json, os, re, sys, math

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'data', 'research', 'v90', 'raw')
ERA = os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', 'revolution-1917')
ORDER = ['p0-capital', 'p1-empire', '1-japan', '2-1905', '3-duma', '4-war', '5-february', '6-train', '7-october', '8-brest',
         '9-yekaterinburg', 'e1-after']
GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']
MONTH = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь']
REFORM = '1918-02-14'
# the research names places more finely than the map's labels: a palace, a building or a landmark is labelled as a city's point
KIND = {'building': 'city', 'palace': 'city', 'site': 'city', 'landmark': 'city', 'town': 'city', 'district': 'city', 'sea': 'region'}   # the first day of the new style in Russia: one style from here on

def jdn(iso):
    y, m, d = map(int, iso.split('-')); a = (14 - m) // 12; y2 = y + 4800 - a; m2 = m + 12 * a - 3
    return d + (153 * m2 + 2) // 5 + 365 * y2 + y2 // 4 - y2 // 100 + y2 // 400 - 32045
def julian(j):
    c = j + 32082; d = (4 * c + 3) // 1461; e = c - 1461 * d // 4; m = (5 * e + 2) // 153
    return (d - 4800 + m // 10, m + 3 - 12 * (m // 10), e - (153 * m + 2) // 5 + 1)
def ymd(iso): return tuple(map(int, iso.split('-')))
def one_day(iso):
    y, m, d = ymd(iso); return '%d %s %d г.' % (d, GEN[m - 1], y)
def dual_day(iso):
    if iso >= REFORM: return one_day(iso)
    n, o = ymd(iso), julian(jdn(iso))
    if o[0] != n[0]: return '%d %s %d г. (%d %s %d г.)' % (o[2], GEN[o[1] - 1], o[0], n[2], GEN[n[1] - 1], n[0])
    if o[1] != n[1]: return '%d %s (%d %s) %d г.' % (o[2], GEN[o[1] - 1], n[2], GEN[n[1] - 1], n[0])
    return '%d (%d) %s %d г.' % (o[2], n[2], GEN[o[1] - 1], n[0])
def shown(b):
    if b.get('precision') != 'month': return None
    y, m, _ = ymd(b['date']); return '%s %d г.' % (MONTH[m - 1], y)
def span_days(a, b): return '%d–%d %s' % (a[2], b[2], GEN[a[1] - 1]) if a[1] == b[1] else '%d %s — %d %s' % (a[2], GEN[a[1] - 1], b[2], GEN[b[1] - 1])
def dual(start, end):
    """the chapter's line of dates exactly as core/calendar.ts writes it (the check compares the two): both styles throughout"""
    def dd(iso):
        n, o = ymd(iso), julian(jdn(iso))
        if o[0] != n[0]: return '%d %s %d г. (%d %s %d г.)' % (o[2], GEN[o[1] - 1], o[0], n[2], GEN[n[1] - 1], n[0])
        if o[1] != n[1]: return '%d %s (%d %s) %d г.' % (o[2], GEN[o[1] - 1], n[2], GEN[n[1] - 1], n[0])
        return '%d (%d) %s %d г.' % (o[2], n[2], GEN[o[1] - 1], n[0])
    if not end or end == start: return dd(start) if start < REFORM else one_day(start)
    if end >= REFORM:   # core/calendar.ts: from 14 February 1918 one style
        if start < REFORM: return '%s — %s' % (dd(start), one_day(end))
        a, b = ymd(start), ymd(end)
        return '%s %d г.' % (span_days(a, b), a[0]) if a[0] == b[0] else '%s — %s' % (one_day(start), one_day(end))
    n1, n2, o1, o2 = ymd(start), ymd(end), julian(jdn(start)), julian(jdn(end))
    if o1[0] != n2[0] or o1[0] != o2[0] or n1[0] != n2[0]: return '%s — %s' % (dd(start), dd(end))
    if o1[1] == o2[1] and n1[1] == n2[1] and o1[1] == n1[1]: return '%d–%d (%d–%d) %s %d г.' % (o1[2], o2[2], n1[2], n2[2], GEN[o1[1] - 1], n1[0])
    return '%s (%s) %d г.' % (span_days(o1, o2), span_days(n1, n2), n1[0])
def span(first, last): return dual(first['date'], last['date'])

raw = [json.load(open(p, encoding='utf-8')) for p in sorted(glob.glob(os.path.join(RAW, '*.json')))
       if os.path.basename(p) not in ('people.json', 'quizzes.json', 'pictures.json')]
# the people of the era (R-6: role, dates and stops), the questions «Точка поворота» (R-11): their own files beside the chapters'
def side_file(name):
    path = os.path.join(RAW, name)
    return json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {}
ppl, quiz = side_file('people.json'), side_file('quizzes.json')
editions, people, chapters, voices = {}, {}, {}, []
for extra_ in (ppl, quiz):
    for k, v in extra_.get('editions', {}).items(): editions.setdefault(k, v)
for r in raw:
    for k, v in r['editions'].items():
        if k in editions and editions[k]['title'] != v['title']: print('edition %s: two records, the first kept' % k, file=sys.stderr)
        editions.setdefault(k, v)
    for k, v in r['people'].items(): people.setdefault(k, v)
    for c in r.get('chapters', []):
        if c['id'] in chapters: sys.exit('chapter %s twice' % c['id'])
        chapters[c['id']] = c
    voices += r.get('voices', [])
# a later file may add scenes to a chapter written in an earlier one: {"add": [{"chapter": "<id>", "beat": {...}}]}
for r in raw:
    for a in r.get('add', []):
        if a['chapter'] not in chapters: sys.exit('added scene %s: no chapter %s' % (a['beat'].get('id'), a['chapter']))
        if any(b['id'] == a['beat']['id'] for b in chapters[a['chapter']]['beats']): sys.exit('scene %s twice' % a['beat']['id'])
        chapters[a['chapter']]['beats'].append(a['beat'])
missing = [c for c in ORDER if c not in chapters]
if missing: print('chapters not written yet: %s' % ', '.join(missing), file=sys.stderr)
extra = set(chapters) - set(ORDER)
if extra: sys.exit('chapters outside the frame: %s' % ', '.join(sorted(extra)))

used = set()
# C-22: the screen reads Russian only — a note on how a foreign text was translated goes to the citation, not to the context
TRANSLATION_NOTE = re.compile(r'(,\s*в (англ\. )?переводе|\s*(Сокр\.\s*)?[Аа]нгл\.\s*(пер\.|текст)|\s*[Пп]еревод редакции)')
CONTEXT_WORDS = {'журнала «The Advocate of Peace»': 'журнала Американского общества мира'}
def screen_context(c):
    for a, b in CONTEXT_WORDS.items(): c = c.replace(a, b)
    m = TRANSLATION_NOTE.search(c)
    if not m: return c, ''
    note = re.sub(r':\s*«.*$', '', c[m.start():]).strip(' ,;.')
    return c[:m.start()].rstrip(' ,;:—') + '.', note
# C-22: names on screen in Russian, the original spelling in nameOriginal; a reader's note leaves the screen
NAME_RU = {'Sir George William Buchanan': 'Джордж Уильям Бьюкенен', 'Fritz Platten': 'Фриц Платтен', 'Mary Anne Walkley': 'Мэри Энн Уокли', 'John Reed': 'Джон Рид'}
READER_NOTE = re.compile(r'\s*\([^()]*(прочитан|не сверен)[^()]*\)')
def screen_name(name):
    orig = None
    for a, b in NAME_RU.items():
        if name.startswith(a): orig = a; name = b + name[len(a):]
    m = re.search(r'\s*\(([A-Za-zÀ-ÿ][^()]*)\)', name)
    if m: orig = m.group(1); name = name[:m.start()] + name[m.end():]
    return READER_NOTE.sub('', name).strip(), orig

def prov(s):
    if s['edition'] not in editions: sys.exit('no edition %s' % s['edition'])
    used.add(s['edition'])
    return {'sourceId': s['edition'], 'citationDetail': s['cite'], 'certainty': s['flag']}
def date_of(b):
    d = {'start': b['date'], 'precision': b.get('precision', 'day')}
    if b.get('time') and d['precision'] in ('day', 'hour'): d['time'] = b['time']
    return d
def when(b): return (jdn(b['date']), b.get('time') or '12:00')

made, chronicle, appears = [], [], {}
for cid in [c for c in ORDER if c in chapters]:
    c = chapters[cid]; beats = sorted(c['beats'], key=when)
    for b in beats:
        if len(b['caption']) > 180: sys.exit('caption over 180: %s' % b['id'])
    total = sum(b.get('durationSec', 15) for b in beats); at = 0; scenes = []
    for b in beats:
        s = {'timeOffset': round(at / total, 4), 'caption': b['caption'], 'what': b['what'], 'where': b['where'], 'date': date_of(b),
             'durationSec': b.get('durationSec', 15), 'camera': b['camera'], 'provenance': [prov(x) for x in b['sources']]}
        at += b.get('durationSec', 15); scenes.append(s)
        text = b['caption'] if not b.get('life') or len(b['caption']) + 1 + len(b['life']) > 400 else b['caption'] + ' ' + b['life']
        e = {'id': b['id'], 'date': date_of(b), 'place': b['where'], 'kind': b['kind'], 'title': b['what'][:90], 'text': text,
             'provenance': prov(b['sources'][0])}
        if b.get('people'): e['personIds'] = b['people']
        chronicle.append(e)
        for p in b.get('people', []): appears.setdefault(p, []).append(b)
    x = c['exam']
    ch = {
        'id': cid, 'order': 0, 'title': c['title'], 'subtitle': c['subtitle'], 'dateDisplay': span(beats[0], beats[-1]),
        'timelineStart': 0, 'timelineEnd': 0, 'mood': c['mood'],
        'sensorySummary': {'weather': '', 'smellAndSound': '', 'colorPaletteHex': ['#07090D', '#F2ECE1', '#C83E2B']},
        'camera': beats[0]['camera'], 'vectors': [], 'quizzes': [], 'narrativeBeats': scenes,
        'fgosMarker': {'datesToMemorize': x.get('dates', []), 'keyFigures': x.get('figures', []), 'terms': x.get('terms', []),
                       'examTakeaway': x['takeaway'],
                       'textbookRefs': [{'textbook': 'История России. 1914—1945 гг. 10 класс / В. Р. Мединский, А. В. Торкунов', 'grade': 10, 'verified': False}],
                       'provenance': [prov({'edition': e, 'cite': t, 'flag': 'S'}) for e, t in x.get('src', [])] or [scenes[0]['provenance'][0]],
                       **({'curriculumRefs': x['refs']} if x.get('refs') else {})},
        'date': {'start': beats[0]['date'], 'precision': 'day', **({'end': beats[-1]['date']} if beats[-1]['date'] != beats[0]['date'] else {})},
        'place': c['place'],
        'places': [{'id': p['id'], 'name': p['name'], 'coord': {'lat': p['lat'], 'lng': p['lng']}, 'kind': KIND.get(p['kind'], p['kind']), 'rank': p['rank'],
                    **({'modernName': p['modern']} if p.get('modern') else {}), **({'emphasis': True} if p.get('emphasis') else {})} for p in c.get('places', [])],
    }
    if not ch['places']: del ch['places']
    made.append(ch)
chronicle.sort(key=lambda e: (jdn(e['date']['start']), e['date'].get('time', '12:00')))

# the questions «Точка поворота» (data/research/v90/raw/quizzes.json): the right answer is what was decided, every wrong one shows
# the real course; the right answer's place among the options is a function of the question's id, so the film asks the same way each time
for x in quiz.get('quizzes', []):
    c = next((c for c in made if c['id'] == x['chapter']), None)
    if not c: sys.exit('quiz %s: no chapter %s' % (x['id'], x['chapter']))
    wrong = [{'text': w, 'isCorrect': False, 'consequenceCaption': x['explanation']} for w in x['wrong']]
    at_ = sum(map(ord, x['id'])) % (len(wrong) + 1)
    opts = wrong[:at_] + [{'text': x['right'], 'isCorrect': True}] + wrong[at_:]
    c['quizzes'].append({'id': x['id'], 'type': 'commander-choice', 'timeLimitSec': 25, 'question': x['question'],
        'options': [{'id': '%s-%d' % (x['id'], i + 1), **o} for i, o in enumerate(opts)], 'explanation': x['explanation'],
        'curiosityFact': x['curiosityFact'], 'provenance': [prov({'edition': p_['sourceId'], 'cite': p_['citationDetail'], 'flag': p_['certainty']}) for p_ in x['provenance']],
        'points': 1000, 'difficulty': x.get('difficulty', 1)})

# the chapters tile the timeline by the seconds of their scenes
total = sum(sum(b['durationSec'] for b in c['narrativeBeats']) for c in made); at = 0
for n, c in enumerate(made, 1):
    sec = sum(b['durationSec'] for b in c['narrativeBeats'])
    c['order'] = n; c['timelineStart'] = 0 if n == 1 else round(at / total, 6); at += sec
    c['timelineEnd'] = 1 if n == len(made) else round(at / total, 6)

# the regions «В это же время» looks from: the two capitals by name, every other place by the voices that stand there
CAPITALS = {'petersburg': ('Петербург', 59.9343, 30.3351), 'moscow': ('Москва', 55.7522, 37.6156)}
# the capital on the Neva changes its name on 18 (31) August 1914: its region is Петроград from the chapter of the war on
RENAMED = {'4-war', '5-february', '6-train', '7-october', '8-brest', '9-yekaterinburg', 'e1-after'}
def km(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))
regions = {}
def region_of(v):
    pl = v.get('place') or {}
    lat, lng = pl.get('lat'), pl.get('lng')
    if lat is None: sys.exit('voice %s: no place' % v['id'])
    for rid, (name, a, b) in CAPITALS.items():
        if km((lat, lng), (a, b)) < 40:
            if rid == 'petersburg' and v.get('chapter') in RENAMED: rid, name = 'petrograd', 'Петроград'
            r = regions.setdefault(rid, {'id': rid, 'name': name, 'kind': 'capital' if rid in ('petersburg', 'petrograd') else 'city',
                                         'place': {'name': name, 'coord': {'lat': a, 'lng': b}}, 'activeIn': []})
            return r
    for r in regions.values():
        if km((lat, lng), (r['place']['coord']['lat'], r['place']['coord']['lng'])) < 60: return r
    kind = {'capital': 'city', 'city': 'city', 'front': 'front', 'province': 'province', 'abroad': 'abroad'}.get(v['region'], 'city')
    rid = 'r-' + re.sub(r'[^a-z0-9]+', '-', (pl.get('id') or v['id']).lower()).strip('-') if pl.get('id') else 'r-%d' % (len(regions) + 1)
    name = re.split(r'[,(]', pl['name'])[0].strip()
    r = regions.setdefault(rid, {'id': rid, 'name': name, 'kind': kind, 'place': {'name': pl['name'], 'coord': {'lat': lat, 'lng': lng}}, 'activeIn': []})
    return r
CONTEXT = {'academic_monograph', 'state_standard', 'map_dataset', 'museum_catalog', 'archival_doc', 'fipi_codifier'}
FITS = {'official': {'archival_doc'}, 'witness': {'memoir'}, 'reflection': {'literary_work', 'museum_catalog', 'archival_doc', 'memoir'}}
LENS = {'power': 'geopolitics', 'word': 'literature', 'image': 'arts', 'life': 'everyday', 'exam': 'geopolitics'}
FORM = {'official': 'record', 'witness': 'memoir', 'reflection': 'prose'}
nodes = []
for v in voices:
    if v['chapter'] not in chapters: sys.exit('voice %s: no chapter %s' % (v['id'], v['chapter']))
    if len(v['headline']) > 70 or len(v['context']) > 260: sys.exit('voice %s: headline over 70 or context over 260' % v['id'])
    r = region_of(v)
    if v['chapter'] not in r['activeIn']: r['activeIn'].append(v['chapter'])
    ex = {'text': v['excerpt']['text'], 'lang': v['excerpt']['lang']}
    ru = v['excerpt'].get('ru')
    if not ru and ex['lang'] != 'ru':
        m = re.search(r'[Пп]еревод редакции:\s*«(.+)»', v['context']); ru = m.group(1) if m else None
    if ex['lang'] != 'ru':
        if not ru: sys.exit('voice %s: a foreign excerpt without its translation' % v['id'])
        ex['translation'] = {'text': re.sub(r'\s*\(перевод редакции\)\s*$', '', ru), 'translator': 'перевод редакции'}
    context, tnote = screen_context(v['context'])
    kind = v['kind']; st = editions[v['source']]['source_type']
    # a deposition printed in a collection of documents is a document of the inquiry: the kind follows the record it is read in
    if st not in FITS[kind]: kind = 'official' if st == 'archival_doc' else ('witness' if st == 'memoir' else kind)
    if st not in FITS[kind]: sys.exit('voice %s: kind %s does not fit a source of type %s' % (v['id'], kind, st))
    if len(ex['text']) > 360: sys.exit('voice %s: excerpt over 360' % v['id'])
    pl = v['place']
    n = {'id': v['id'], 'chapterId': v['chapter'], 'date': {'start': v['date_ns'], 'precision': v.get('precision', 'day')}, 'regionId': r['id'],
         'lens': LENS[v['lens']], 'kind': kind, 'form': v.get('form') or FORM[kind], 'headline': v['headline'], 'context': context,
         'excerpt': ex, 'provenance': prov({'edition': v['source'], 'cite': v['citation_detail'] + ('; ' + tnote if tnote else ''), 'flag': v['flag']}),
         'place': {'name': pl['name'], 'coord': {'lat': pl['lat'], 'lng': pl['lng']}}}
    if v.get('people'): n['people'] = v['people']
    if v.get('later'): n['later'] = True
    for p in v.get('people', []): appears.setdefault(p, [])
    nodes.append(n)
# each scene's detail of daily life: a note of the lens «Быт» in the region the scene stands in (kind 'context': it counts for no rule)
_LAT = dict(zip('абвгдеёжзийклмнопрстуфхцчшщъыьэюя', ['a','b','v','g','d','e','e','zh','z','i','i','k','l','m','n','o','p','r','s','t','u','f','h','c','ch','sh','sh','','y','','e','iu','ia']))
_BODY = re.compile(r'институт|министерств|управлени|комитет|съезд|присутстви|т-во|товарищест|издательств|музей|department|museum|society|united states|ленские события|анонимн|congress', re.I)
def _skel(w):
    """A name's consonants in Latin letters, so that «Тыркова» meets «Tyrkova» and «Рид» meets «Reed»."""
    w = ''.join(_LAT.get(c, c) for c in w.lower())
    w = w.replace('w', 'v').replace('ph', 'f').replace('ck', 'k').replace('x', 'ks').replace('y', 'i').replace('j', 'i')
    w = re.sub(r'[aeiou]', '', w)
    return re.sub(r'(.)\1+', r'\1', w)
def _surnames(author):
    if _BODY.search(author): return set()
    out = set()
    for w in re.findall(r'[A-ZА-ЯЁ][a-zа-яё]{2,}', author):
        out.add(_skel(w))
    return {s for s in out if len(s) >= 2}
def _pages(s):
    out = set()
    for a, b2 in re.findall(r'(\d+)(?:\s*[–—-]\s*(\d+))?', s):
        a = int(a); b2 = int(b2) if b2 else a
        if 0 <= b2 - a < 60: out.update(range(a, b2 + 1))
    return out
def _names(text):
    return {_skel(w) for w in re.findall(r'[A-Za-zА-Яа-яЁё]{3,}', text)}
def life_source(b):
    """The one source a note of daily life rests on, in this order: the book its first reference «(Кто, с. N)» names, by the author's
    name in Russian or in the original's letters, by a word of the title or by the page; failing a reference, the author the note opens
    with («Гиппиус, 24 октября: …»); failing that, an author it names in the nominative; failing that, the scene's first source."""
    t = b['life']; S = b['sources']; ed = lambda s: editions[s['edition']]
    ref = re.search(r'\(([^()]{0,60}?),?\s*(?:т\.\s*\d+,\s*)?(?<![A-Za-zА-Яа-яЁё])(?:с\.|л\.|p\.|п\.)\s*(\d[\d\s,–—-]*)', t)
    if ref:
        label, pages = ref.group(1), _pages(ref.group(2))
        named = [s for s in S if _surnames(ed(s)['author_or_institution']) & _names(label)
                 or any(w[:6] in ed(s)['title'].lower() for w in re.findall(r'[а-яё]{5,}', label.lower()))]
        paged = [s for s in (named or S) if pages & _pages(s.get('cite', '') or '')]
        if paged: return paged[0]
        if named: return named[0]
    head = re.match(r'\s*([А-ЯЁ][а-яё]+(?:-[А-ЯЁ][а-яё]+)?)\s*[:,]', t)
    if head:
        for s in S:
            if _surnames(ed(s)['author_or_institution']) & _names(head.group(1)): return s
    words = set(re.findall(r'[A-ZА-ЯЁ][a-zа-яё]+', t))
    for s in S:
        a = ed(s)['author_or_institution']
        if _BODY.search(a): continue
        own = set(re.findall(r'[А-ЯЁ][а-яё]{2,}', a)) & words                                   # «Троцкий», not «Троцкого»
        latin = {_skel(w) for w in re.findall(r'[A-Z][a-z]{2,}', a)} & {_skel(w) for w in words if len(_skel(w)) >= 3}
        if own or latin: return s
    return S[0]
def life_headline(what):
    """«Быт: …» in at most 70 characters, cut at a word and marked with «…», never in the middle of a word."""
    h = 'Быт: ' + what
    if len(h) <= 70: return h
    return h[:69].rsplit(' ', 1)[0].rstrip(' ,;:—–-') + '…'
for cid in [c for c in ORDER if c in chapters]:
    for b in chapters[cid]['beats']:
        if not b.get('life'): continue
        text = b['life'].strip()
        if len(text) > 260: continue
        src = life_source(b)
        # a detail of daily life may rest on a memoir: the provenance then names the memoir, and the note still counts for no rule
        if editions[src['edition']]['source_type'] not in CONTEXT | {'memoir'}: continue
        w = b['where']; known = set(regions)
        r = region_of({'id': b['id'], 'chapter': cid, 'region': 'city', 'place': {'name': w['name'], 'lat': w['coord']['lat'], 'lng': w['coord']['lng']}})
        # a memoir's detail joins a region the chapter's voices already hold: it opens no new region, which would owe the rule of three
        if editions[src['edition']]['source_type'] == 'memoir' and (r['id'] not in known or cid not in r['activeIn']):
            if r['id'] not in known: del regions[r['id']]
            continue
        if cid not in r['activeIn']: r['activeIn'].append(cid)
        nodes.append({'id': b['id'] + '-life', 'chapterId': cid, 'date': date_of(b), 'regionId': r['id'], 'lens': 'everyday', 'kind': 'context',
                      'form': 'record', 'headline': life_headline(b['what']), 'context': text, 'provenance': prov(src),
                      'place': w})
nodes.sort(key=lambda n: (ORDER.index(n['chapterId']), jdn(n['date']['start'])))
for r in regions.values(): r['activeIn'].sort(key=ORDER.index)

# people: everyone named (the full record — role in two or three sentences, stops, portrait — is task R-6)
persons = []
for pid in ppl.get('people', {}): appears.setdefault(pid, [])
for pid in sorted(appears):
    if pid not in people and pid not in ppl.get('people', {}): sys.exit('person %s is named but not described' % pid)
    p = people.get(pid) or ppl['people'][pid]; seen = appears[pid]
    name = p.get('full') or p['name']
    if seen:
        role = 'В фильме эпохи: ' + '; '.join('«%s»' % b['what'] for b in sorted(seen, key=when)[:4]) + '.'
        rp = prov(sorted(seen, key=when)[0]['sources'][0])
    else:
        node = next((n for n in nodes if pid in n.get('people', [])), None)
        if node: role = 'Голос эпохи: «%s».' % node['headline']; rp = node['provenance']
        else:
            full = ppl['people'][pid]; role = full['role']; rp = prov(full['role_source'])
    name, orig = screen_name(name)
    short, _ = screen_name(p['name'])
    rec = {'id': pid, 'name': name, 'short': short, 'side': 'civil', 'role': role[:450], 'roleProvenance': rp, 'provenance': [rp]}
    if orig: rec['nameOriginal'] = orig
    full = ppl.get('people', {}).get(pid)
    if full:
        if len(full['role']) > 450: sys.exit('person %s: role over 450' % pid)
        rec['role'] = full['role']; rec['roleProvenance'] = prov(full['role_source'])
        for k in ('born', 'died', 'rank'):
            if full.get(k): rec[k] = READER_NOTE.sub('', full[k]).strip()
        rec['provenance'] = [rec['roleProvenance']] + [prov(full[k]) for k in ('life_source', 'rank_source') if full.get(k)]
        stops = []
        for st in full.get('stops', []):
            if not re.match(r'^\d{4}-\d{2}-\d{2}$', st['from']): continue   # a stop dated by its month or year only: a day the source did not give is never made up
            pl = st['place']
            x = {'from': st['from'], 'place': {'name': pl['name'], 'coord': {'lat': pl['lat'], 'lng': pl['lng']}}, 'what': st['what'][:120], 'provenance': prov(st['source'])}
            if st.get('to') and re.match(r'^\d{4}-\d{2}-\d{2}$', st['to']) and st['to'] >= st['from']: x['to'] = st['to']
            stops.append(x)
        if stops: rec['stops'] = sorted(stops, key=lambda x: x['from'])
    persons.append(rec)

lib = []
for sid in sorted(used):
    e = editions[sid]
    rec = {'id': sid, 'sourceType': e['source_type'], 'authorOrInstitution': e['author_or_institution'], 'title': e['title']}
    for k in ('year', 'url', 'host', 'note'):
        if e.get(k): rec[k] = e[k]
    lib.append(rec)

def save(name, value, indent=1):
    with open(os.path.join(ERA, name), 'w', encoding='utf-8') as f: json.dump(value, f, ensure_ascii=False, indent=indent); f.write('\n')
for old in glob.glob(os.path.join(ERA, 'chapters', '*.generated.json')): os.remove(old)
for c in made: save(os.path.join('chapters', '%02d-%s.generated.json' % (c['order'], c['id'])), c, 2)
save('sources.generated.json', lib); save('chronicle.generated.json', chronicle); save('people.generated.json', persons)
save('regions.generated.json', sorted(regions.values(), key=lambda r: r['id'])); save('synchrony.generated.json', nodes)
print('wrote %d chapters (%d scenes, %d s of film), %d library records, %d people, %d regions, %d grid nodes (%d voices)' % (
    len(made), sum(len(c['narrativeBeats']) for c in made), total, len(lib), len(persons), len(regions), len(nodes), len(voices)))

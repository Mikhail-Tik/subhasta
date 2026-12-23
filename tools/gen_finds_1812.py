#!/usr/bin/env python3
"""tools/gen_finds_1812.py — «Находки» of the 1812 cartridge: small true details a viewer finds by himself.

    python3 -I tools/gen_finds_1812.py

Reads the cartridge's own files (chrono/src/data/eras/1812/*.json — themselves built from the registers of data/research/) and
writes chrono/src/data/eras/1812/finds.generated.json, which tools/pack.mjs lays beside the page as field/1812-finds.json.
The cartridge's schema is not touched: a find is not a new fact but a pointer to a record that is already there, cut to one
phrase. No record — no find. Each find names its record (`record`: a path into the cartridge), carries that record's provenance,
a place and a day (and, on a battle's clock, its minutes), an evidence label and the thing «Связи» can lead on from (`about`).

Where a find comes from, and how its evidence label is read:
  words    a grid node with a verbatim excerpt, a place and a day: the excerpt, cut (never reworded) — an act of power or the army
           is «documented»; one witness, a later memoir or a literary text is «mentioned» (CLAUDE.md, the rule of 2 Dec 2026);
  air      a battle's atmosphere span (fog, smoke, rain, by the hour) — the record's own label;
  place    a field feature whose record says how it was placed and carries a label — the record's own label;
  post     a headquarters on a battle's clock (who stood where, when) — the record's own label, or the label the ground lesson's
           perspective gives the same post;
  fire     a fire record: what was seen, from where the observer stood — the record's own label;
  weather  a chapter's weather record (Minard's scale of 1869, drawn after the events: «mentioned»);
  sheet    an archive sheet tied to a feature of a field: what the sheet shows — «documented» (the object itself);
  thing    a thing lying on a ground (`fieldThings`, schema 2.7: its place, the source of the place and of its words): the thing's
           own caption, where it lies, and its own label — most are «reconstruction», the place being the editors' choice.
Uniform details and horses' names are not here: the cartridge has no record that ties one to a place and a minute."""
import json, math, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ERA = os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812')
def load(name):
    with open(os.path.join(ERA, name), encoding='utf-8') as f: return json.load(f)

battles, nodes, lessons = load('battles.generated.json'), load('synchrony.generated.json'), load('lessons.generated.json')
things = load('things.generated.json') if os.path.exists(os.path.join(ERA, 'things.generated.json')) else []
chapters = [load(os.path.join('chapters', f)) for f in sorted(os.listdir(os.path.join(ERA, 'chapters')))]
chapters.sort(key=lambda c: c['order'])
source_ids = set()
for f in os.listdir(ERA):
    if f.startswith('sources') or f.endswith('sources.generated.json'):
        source_ids.update(s['id'] for s in load(f))

def km(a, b):
    la, lb = math.radians(a['lat']), math.radians(b['lat'])
    h = math.sin((lb - la) / 2) ** 2 + math.cos(la) * math.cos(lb) * math.sin(math.radians(b['lng'] - a['lng']) / 2) ** 2
    return 2 * 6371 * math.asin(math.sqrt(h))
def jdn(iso):
    y, m, d = map(int, iso.split('-')); k = (14 - m) // 12; y2 = y + 4800 - k; m2 = m + 12 * k - 3
    return d + (153 * m2 + 2) // 5 + 365 * y2 + y2 // 4 - y2 // 100 + y2 // 400 - 32045
def minutes(b, clock, date=None):
    return (jdn(date) - jdn(b['date']['start']) if date else 0) * 1440 + int(clock[:2]) * 60 + int(clock[3:5])
def cut(s, n):
    s = re.sub(r'\s+', ' ', s).strip()
    if len(s) <= n: return s
    c = s[:n]; sp = c.rfind(' ')
    return re.sub(r'[\s,;:—–-]+$', '', c[:sp if sp > n - 40 else n]) + '…'
def first_sentence(s, n):
    m = re.match(r'^.*?(?:[а-яёa-z]{3}|[\d»)])[.!?](?=\s+[А-ЯЁA-Z«]|\s*$)', s)
    return cut(m.group(0) if m else s, n)
def battle_at(coord, start, end=None):
    """The battle whose field holds the point on one of its days (a day's grace either side for words written on its eve or morrow)."""
    best = None
    for b in battles:
        b0, b1 = jdn(b['date']['start']), jdn(b['date'].get('end', b['date']['start']))
        if jdn(end or start) < b0 - 1 or jdn(start) > b1 + 1: continue
        d = km(coord, b['centre'])
        if d <= b['extentKm'] * 0.75 and (best is None or d < best[0]): best = (d, b)
    return best[1] if best else None

finds, seen = [], set()
def add(kind, fid, label, text, at, chapter, day, evidence, prov, about, record, battle=None, day_end=None, span=None):
    if prov['sourceId'] not in source_ids or prov.get('certainty') == 'U' or fid in seen or not text: return
    seen.add(fid)
    f = {'id': fid, 'kind': kind, 'label': label, 'text': text, 'at': {'lat': round(at['lat'], 6), 'lng': round(at['lng'], 6)}, 'chapterId': chapter, 'day': day,
         'evidence': evidence, 'provenance': prov, 'about': about, 'record': record}
    if day_end and day_end != day: f['dayEnd'] = day_end
    if battle: f['battleId'] = battle['id']
    if span: f['fromMin'], f['toMin'] = span
    finds.append(f)

LABEL = {'official': 'Документ', 'witness': 'Слово очевидца', 'reflection': 'Отклик'}
MAIN = ('borodino', 'moscow', 'smolensk')

# words: the grid's excerpts with a place and a day — six of each of the three dense chapters, one of each other chapter, and on top of
# them every find of this kind the globe has ever shown: nothing is taken away, only added (the author's word, 23 Dec 2026; AGENTS.md).
# A new voice earlier in a chapter once pushed its chapter's find off the globe; now the finds already written (this script's own last
# output) and those listed in SHOWN stay, and the limit only says how many new ones a chapter gains.
OUT = os.path.join(ERA, 'finds.generated.json')
# finds that stood on the globe and were pushed off before this rule held (D-31): back for good
SHOWN = {'w-c10-izvestiya-kulm-1813', 'w-md-paris-19-march-1814', 'w-latour-new-orleans-1815'}
if os.path.exists(OUT):
    with open(OUT, encoding='utf-8') as fh: SHOWN |= {f['id'] for f in json.load(fh)['finds'] if f['kind'] == 'words'}
per_chapter = {}
for n in sorted(nodes, key=lambda n: ('w-' + n['id'] not in SHOWN, n['date']['start'], n['id'])):
    ex = n.get('excerpt')
    if not ex or not n.get('place') or n['date']['precision'] not in ('day', 'hour') or n['kind'] not in LABEL: continue
    limit = 6 if n['chapterId'] in MAIN else 1
    if 'w-' + n['id'] not in SHOWN and per_chapter.get(n['chapterId'], 0) >= limit: continue
    per_chapter[n['chapterId']] = per_chapter.get(n['chapterId'], 0) + 1
    shown = ex['translation']['text'] if ex['lang'] != 'ru' and ex.get('translation') else ex['text']
    who = re.sub(r'\s*[,(].*$', '', ex.get('speaker') or '')
    # a speaker named in Latin letters (a periodical such as The Annual Register) is said in Russian on the screen, or not named
    who = {'The Annual Register': 'английский ежегодник'}.get(who, who)
    if re.search(r'[A-Za-z]{3,}', re.sub(r'«[^»]*»', '', who)): who = ''
    text = '«%s»%s' % (cut(shown, 170).replace('«', '„').replace('»', '“'), ' — ' + who if who else '')
    if ex['lang'] != 'ru' and ex.get('translation'):   # say from which language; who translated stays in the record the find points to
        text += ' (%s)' % {'fr': 'перевод с французского', 'en': 'перевод с английского', 'de': 'перевод с немецкого', 'pl': 'перевод с польского', 'it': 'перевод с итальянского', 'es': 'перевод с испанского', 'sv': 'перевод со шведского'}.get(ex['lang'], 'перевод')
    evidence = 'documented' if n['kind'] == 'official' and not n.get('later') else 'mentioned'
    add('words', 'w-' + n['id'], LABEL[n['kind']] + (' · записано позже' if n.get('later') else ''), text, n['place']['coord'], n['chapterId'], n['date']['start'], evidence, n['provenance'],
        {'kind': 'node', 'id': n['id']}, 'synchrony/' + n['id'], battle_at(n['place']['coord'], n['date']['start'], n['date'].get('end')), n['date'].get('end'))

MONTHS_GEN = '(?:января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)'
# a day as the sources write it: «14 сентября 1812 г. (н. ст.)», «4 (16) сентября 1812 г.», «2–6 (14–18) сентября 1812 г.», «со 2 по 8 сентября 1812 г. (ст. ст.)»
DAY_RE = r'(?:(?:со )?\d{1,2}(?:–\d{1,2})?(?: по \d{1,2})? (?:\(\d{1,2}(?:–\d{1,2})?\) )?)?%s \d{4} г\.(?: \((?:н|ст)\. ст\.\))?' % MONTHS_GEN
def sheet_line(shot):
    # C-19: the kicker gives the sheet's year and the card's line the day of the battle; the card keeps what the picture is,
    # how long after, and that it shows the place, not the day. How it is dated stays in the sheet's record and its source
    t = re.sub(r'\s*\((?:датировка|по карточке)[^)]*\)', '', shot)
    t = re.sub(r'^Снято (?:в|между|ок\.)[^,]*?г?\.?,\s*', '', t)
    t = re.sub(r'\s+' + DAY_RE, '', t)
    t = re.sub(r'\s*Что из видного на снимке[^.]*\.', '', t)
    return t[:1].upper() + t[1:]
eyes = {(l.get('battleId'), p['who']): p['evidence'] for l in lessons.get('lessons', []) for p in l.get('perspectives', []) if p.get('who')}
AIR = {'fog': 'Туман', 'haze': 'Мгла', 'smoke': 'Дым', 'rain': 'Дождь'}
for b in battles:
    main = b['id'] in MAIN
    water = next((f['point'] for f in b['features'] if f.get('point') and f['kind'] in ('river', 'stream', 'bridge')), None)
    for a in b.get('atmosphere', []):
        at = water if a['where'] == 'valleys' and water else b['centre']
        add('air', 'a-' + a['id'], AIR[a['kind']] + ' · ' + a['from'] + '–' + a['to'], cut(a['text'], 200), at, b['chapterId'], a['date'], a['evidence'], a['provenance'][0],
            {'kind': 'battle', 'id': b['id']}, 'battles/%s/atmosphere/%s' % (b['id'], a['id']), b, None, (minutes(b, a['from'], a['date']), minutes(b, a['to'], a['date'])))
    kept = 0
    for f in b['features']:
        if not f.get('point') or not f.get('evidence') or f['kind'] in ('river', 'stream', 'road', 'wood', 'ravine'): continue
        if re.match(r'^(План |Новой план |По рис|справочное)', f['placed']) or re.search(r'Library of Congress|по рельефу', f['placed']): continue   # only how a point was tied to the ground: a note for the method, not a detail to find
        if kept >= (5 if main else 1): break
        kept += 1
        add('place', 'p-%s-%s' % (b['id'], f['id']), 'Место · ' + f['name'], first_sentence(f['placed'], 200), f['point'], b['chapterId'], b['date']['start'], f['evidence'], f['provenance'],
            {'kind': 'battle', 'id': b['id']}, 'battles/%s/features/%s' % (b['id'], f['id']), b, b['date'].get('end'))
    kept = 0
    for i, h in enumerate(b['hq']):
        if not h.get('evidence'): h = dict(h, evidence=eyes.get((b['id'], h['who'])))   # the lesson's perspective labels the same post
        if not h.get('evidence'): continue
        if kept >= (4 if main else 1): break
        kept += 1
        day = h.get('date', b['date']['start']); m = minutes(b, h['time'], h.get('date'))
        about = {'kind': 'person', 'id': h['personId']} if h.get('personId') else {'kind': 'battle', 'id': b['id']}
        add('post', 'h-%s-%d' % (b['id'], i), 'Кто здесь стоял · ' + (h.get('timeLabel') or h['time']), cut('%s: %s.' % (h['who'], h['place'].rstrip('.')), 200), h['coord'], b['chapterId'], day, h['evidence'],
            h['provenance'], about, 'battles/%s/hq/%d' % (b['id'], i), b, None, (m - 30, m + 90))

def chapter_of(day):
    core = [c for c in chapters if c['date']['start'] <= day]
    return core[-1]['id'] if core else chapters[0]['id']
for f in lessons.get('fires', []):
    at = (f.get('observer') or {}).get('coord') or f['place'].get('coord')
    if not at: continue
    # C-19: the card's own line gives the day, so the kicker keeps only the hour the source names; the watcher is named after the
    # words, short (the whole of who and where stays in the record «Пожар Москвы» the find opens)
    hour = re.sub(DAY_RE, '', f['when']['label'].split(':')[0])
    hour = re.sub(r'\s+—\s+со слов .*$', '', hour).strip(' ,;—')
    hour = {'ночь на': 'ночью'}.get(hour, '' if hour in ('к', 'в', 'на', 'с', 'по') else hour)
    who = re.split(r' \(|, | — ', f['observer']['name'])[0] if f.get('observer') else ''
    words = f['observed'][:1].upper() + f['observed'][1:]
    m = re.match(r'^(.*?)\s*(\(перевод с [а-я]+\))\.?$', words, re.S)
    if who and who.split()[-1].rstrip('а') in words: who = ''   # the words already name him
    words = ('%s — %s %s' % (m.group(1).rstrip('.'), who, m.group(2))) if m and who else (words.rstrip('.') + ' — ' + who if who else words)
    add('fire', 'f-' + f['id'], ('Зарево' if f['kind'] == 'observation' else 'Учёт ущерба') + (' · ' + hour if hour else ''), cut(words, 210), at, chapter_of(f['date']['start']),
        f['date']['start'], f['evidence'], f['provenance'], {'kind': 'fire', 'id': f['id']}, 'fires/' + f['id'], battle_at(at, f['date']['start'], f['date'].get('end')), f['date'].get('end'))

for c in chapters:
    w = c['sensorySummary'].get('weatherRecord')
    if w and c['sensorySummary'].get('weather'):
        add('weather', 'c-' + c['id'], 'Погода дня', cut(c['sensorySummary']['weather'], 200), c['place']['coord'], c['id'], c['date']['start'], 'mentioned', w['provenance'],
            {'kind': 'chapter', 'id': c['id']}, 'chapters/%s/sensorySummary/weatherRecord' % c['id'])

for a in lessons.get('archive', []):
    b = next((x for x in battles if any(f['id'] == a.get('featureId') and f.get('point') for f in x['features'])), None)
    if not b: continue
    f = next(f for f in b['features'] if f['id'] == a['featureId'])
    add('sheet', 's-' + a['id'], 'Архивный лист · ' + a['date'], cut('%s. %s' % (a['title'].rstrip('.'), sheet_line(a['shot'])), 210), f['point'], b['chapterId'], b['date']['start'], 'documented', a['provenance'],
        {'kind': 'sheet', 'id': a['id']}, 'archive/' + a['id'], b, b['date'].get('end'))

# things: each thing of a ground, where it lies — its caption (the record's own words, never reworded) and the place it lies at
by_battle = {b['id']: b for b in battles}
for t in things:
    b = by_battle.get(t['battleId'])
    if not b or not t.get('provenance'): continue
    add('thing', 't-' + t['id'], 'Вещь поля · ' + t['name'], t['caption'], t['at'], b['chapterId'], b['date']['start'], t['evidence'], t['provenance'][0],
        {'kind': 'battle', 'id': b['id']}, 'fieldThings/' + t['id'], b, b['date'].get('end'))

finds.sort(key=lambda f: (f['day'], f.get('fromMin', 0), f['id']))
out = {'_generated': 'by tools/gen_finds_1812.py from the cartridge\'s own records; do not edit', 'eraId': 'war-1812', 'finds': finds}
with open(OUT, 'w', encoding='utf-8') as fh: json.dump(out, fh, ensure_ascii=False, indent=1); fh.write('\n')
by = {}
for f in finds: by[f['kind']] = by.get(f['kind'], 0) + 1
on = {}
for f in finds: on[f.get('battleId', 'globe')] = on.get(f.get('battleId', 'globe'), 0) + 1
print('finds %d · %s' % (len(finds), ' · '.join('%s %d' % kv for kv in sorted(by.items()))))
print('where: ' + ' · '.join('%s %d' % kv for kv in sorted(on.items(), key=lambda kv: -kv[1])))

#!/usr/bin/env python3
"""tools/gen_depth_1812.py — the depth of the 1812 cartridge (schemas 2.1–2.2): people, forces, arms, weapons, uniforms, battles, chronicle,
and (2.2) the air of a battle by the hour from the v43 register (data/research/v43/weather_borodino.json).

    python3 -I tools/gen_depth_1812.py

Reads the v40 research (data/research/v40/raw/*.json: what each researcher read, with the page it was read on) and the editor's
decisions (data/research/v40/editorial.py: the drawing of each uniform where the words alone do not settle it, what is left out
and why), and writes into chrono/src/data/eras/1812/:

    depth.sources.generated.json   one library record for each work or page the depth rests on
    people.generated.json          people: posts, a route by dates, a portrait's museum record
    forces.generated.json          armies, corps and divisions: commanders, composition, every strength with its own source
    arms.generated.json            arms of service of both sides
    equipment.generated.json       weapons and guns with their specifications
    uniforms.generated.json        uniforms part by part, with the colours of the drawing
    battles.generated.json         battlefields: features, phases, units by the hour, headquarters, strengths, losses
    chronicle.generated.json       the campaign's fights, day by day
    columns.generated.json         the columns of single units on the map (shown near the ground)

What the editor changes is only the form: Russian quotation marks, a researcher's working note in brackets taken out of a name
shown on the screen, a summary cut at a word to the field's length. Words, numbers and dates are the researchers', as read;
every record keeps its provenance. Never edit the outputs by hand.
"""
import glob, hashlib, json, os, re, runpy, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from source_kind import retype  # schema 2.6: encyclopedia and web_page
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'data', 'research', 'v40', 'raw')
ERA = os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812')
EDITORIAL = os.path.join(ROOT, 'data', 'research', 'v40', 'editorial.py')

SIDE = {'ru': 'russia', 'russia': 'russia', 'fr': 'coalition', 'allied': 'coalition', 'coalition': 'coalition', 'partisans': 'partisans'}
CHAPTER_OF_BATTLE = {'borodino': 'borodino', 'shevardino': 'borodino', 'smolensk': 'smolensk', 'maloyaroslavets': 'maloyaroslavets', 'tarutino': 'tarutino',
                     'krasnoe': 'berezina', 'krasny': 'berezina', 'berezina': 'berezina'}
SOURCE_TYPES = {'memoir', 'archival_doc', 'academic_monograph', 'fipi_codifier', 'museum_catalog', 'literary_work', 'state_standard', 'map_dataset'}
BANNED = ('wikipedia', 'wikimedia', 'wikisource', 'wikidata', 'wikiquote', 'wikiwand', 'ruwiki', 'fandom', 'dic.academic', 'livejournal', 'dzen')
FACSIMILE = ('archive.org', 'gallica.bnf.fr', 'hathitrust.org', 'books.google', 'runivers.ru', 'prlib.ru', 'rusneb.ru')
MUSEUM = ('tolstoy.ru', '1812panorama.ru', 'borodino.ru', 'hermitagemuseum.org', 'shm.ru', 'rusmuseum', 'artillery-museum.ru', 'musee-armee.fr', 'tretyakov', 'kreml.ru')
LIBRARY = ('militera.lib.ru', 'booksite.ru', 'imwerden.de', 'az.lib.ru', 'docs.historyrussia.org')

def load(name):
    p = os.path.join(RAW, name)
    if not os.path.exists(p): return {}
    with open(p, encoding='utf-8') as f: return json.load(f)
ed = runpy.run_path(EDITORIAL) if os.path.exists(EDITORIAL) else {}
DROP = ed.get('DROP', {})
STUBS = ed.get('UNIT_STUBS', {})
UNIFORM = ed.get('UNIFORM', {})
log = []

DATE = re.compile(r'^\d{4}-\d{2}-\d{2}$')
CLOCK = re.compile(r'^([01]\d|2[0-3]):[0-5]\d$')
HHMM = re.compile(r'(?<!\d)([01]?\d|2[0-3])[:.]([0-5]\d)(?!\d)')
# where the source names the time of day in words, a place on the battle's clock for ordering only — the screen shows the words
WORDS = [('рано утром', '05:30'), ('рассвет', '05:30'), ('начало боя', '06:00'), ('с утра', '07:00'), ('утро', '07:00'), ('утром', '07:00'),
         ('к полудню', '11:30'), ('около полудня', '12:00'), ('полдень', '12:00'), ('после полудня', '14:00'), ('весь день', '13:00'), ('днём', '13:00'),
         ('день', '13:00'), ('к вечеру', '17:30'), ('вечер', '18:00'), ('с наступлением темноты', '19:30'), ('сумерк', '19:30'), ('темнот', '19:30'),
         ('ночь', '22:00'), ('ночью', '22:00')]
def when(raw, date_hint=None):
    """(date, HH:MM, label) from a time as the source writes it: «1812-09-07, около 10:30–11:00», «рано утром», «09:00»."""
    t = str(raw or '').strip()
    date = None
    m = re.match(r'^(\d{4}-\d{2}-\d{2})\s*,?\s*(.*)$', t)
    if m: date, t = m.group(1), m.group(2).strip()
    date = date or date_hint
    if CLOCK.match(t): return date, t, None
    h = HHMM.search(t)
    if h: return date, '%02d:%s' % (int(h.group(1)), h.group(2)), quotes(t)
    low = t.lower()
    for word, hh in WORDS:
        if word in low: return date, hh, quotes(t)
    if date and t: return date, '12:00', quotes(t)      # a day named, no hour: the day's middle orders it, the words stand
    return date, None, quotes(t) if t else None
def iso(v): return v if isinstance(v, str) and DATE.match(v) else None
def quotes(s):
    """Russian quotation marks; nothing else in the words changes."""
    if not isinstance(s, str): return s
    s = re.sub(r'"([^"]*)"', '«\\1»', s.strip())
    return s
WORKING = re.compile(r'\s*\((?:[^()]*?(?:в статье|прочитан|не внесен|не подтвержд|reference|не установлен|по всей видимости|источник[а-я]* не|на странице|в выборк)[^()]*)\)', re.I)
def screen(s):
    """A name or a line for the screen: the researcher's working note in brackets stays in raw/."""
    return re.sub(r'\s{2,}', ' ', WORKING.sub('', quotes(s or ''))).strip(' ;,')
def cut(s, n):
    s = screen(s)
    if len(s) <= n: return s
    c = s[:n - 1]
    c = c[:c.rfind(' ')] if ' ' in c[n // 2:] else c
    return c.rstrip(',;: ') + '…'

# ───────── the library ─────────
library, keyed = {}, {}
def slug(s):
    t = s.lower()
    for a, b in zip('абвгдеёжзийклмнопрстуфхцчшщъыьэюя', ['a','b','v','g','d','e','e','zh','z','i','i','k','l','m','n','o','p','r','s','t','u','f','kh','ts','ch','sh','shch','','y','','e','yu','ya']): t = t.replace(a, b)
    t = re.sub(r'[^a-z0-9]+', '-', t).strip('-')
    return t[:28].strip('-') or 'src'
def host_of(url):
    try: return urlparse(url).netloc.lower().removeprefix('www.')
    except Exception: return ''
# One address, one record: an edition already in the hand library or in the libraries of the frame and the lessons keeps its id here.
KNOWN = {}
for _lib in ('sources.json', 'sources.frame.generated.json', 'lessons.sources.generated.json', 'sources.authorities.generated.json', 'sources.generated.json'):
    _p = os.path.join(ERA, _lib)
    if not os.path.exists(_p): continue
    _d = json.load(open(_p, encoding='utf-8')); _d = _d if isinstance(_d, list) else _d.get('sources', [])
    for _r in _d:
        if _r.get('url'): KNOWN.setdefault(_r['url'].rstrip('/'), _r['id'])
by_url = {}
def pub_year(title):
    """The year of the edition: the one after the imprint («СПб., 1859»), never a year inside the title («Отечественная война 1812»)."""
    t = re.sub(r'«[^»]*»', '', title)
    m = re.findall(r'[,.]\s*(1[6-9]\d\d|20[0-2]\d)(?=\s*(?:[.;)\]]|$|,))', t)
    return int(m[-1]) if m else None
def place_in(p, url, title):
    """Where in the edition, when the research gave no place: a web page has no pages; a dictionary entry is the article itself."""
    d = screen(p.get('citation_detail') or '')
    m = re.match(r'участок текста [\d\s–-]+знаков PDF(?: \(([^)]*)\))?[:,]?\s*', d)
    if m:                                                    # an offset in a PDF's characters means nothing to a reader: keep the part it names
        rest = d[m.end():]
        d = rest if rest else ('раздел «%s»' % m.group(1) if m.group(1) else '')
    if d: return d
    if url and not any(x in host_of(url) for x in FACSIMILE): return 'статья целиком (у веб-страницы нет страниц)'
    if re.search(r'словар|энциклопед', title, re.I): return 'статья словаря о самом лице'
    return ''
def cite(p, fallback=''):
    """A researcher's provenance → a record of the library and a place in it."""
    if not isinstance(p, dict) or not p.get('title'): return None
    st = p.get('source_type') if p.get('source_type') in SOURCE_TYPES else ('memoir' if p.get('source_type') == 'diary' else 'academic_monograph')
    who, title = screen(p.get('author_or_institution') or '—'), quotes(p['title'])
    key = (who, title)
    url = (p.get('read_url') or '').rstrip('.,;')            # a sentence's full stop is not part of the address
    if url and any(b in url for b in BANNED): log.append('banned address dropped: %s' % url); url = ''
    if url and any(m in host_of(url) for m in ('remotevs.com', 'azbyka.ru')): url = ''      # a reading copy on a site that is not the edition's: the edition is the address
    if key not in keyed:
        sid = '%s-%s' % (slug(who), hashlib.sha1(('%s|%s' % key).encode()).hexdigest()[:6])
        rec = {'id': sid, 'sourceType': st, 'authorOrInstitution': who, 'title': title}
        y = p.get('year') if isinstance(p.get('year'), int) else pub_year(title)
        if y: rec['year'] = y
        if url.startswith('https://'):
            rec['url'] = url
            h = host_of(url)
            rec['host'] = 'facsimile' if any(x in h for x in FACSIMILE) else 'museum' if any(x in h for x in MUSEUM) else 'library' if any(x in h for x in LIBRARY) else 'official_site' if h.endswith('bigenc.ru') or h.endswith('fipi.ru') else 'academic_edition'
        keyed[key] = sid; library[sid] = rec
    flag = p.get('flag') if p.get('flag') in ('V', 'S') else 'S'
    return {'sourceId': keyed[key], 'citationDetail': place_in(p, url, title) or fallback or 'место в издании не указано', 'certainty': flag}

def place(name, lat, lng):
    if lat is None or lng is None: return None
    try: lat, lng = float(lat), float(lng)
    except (TypeError, ValueError): return None
    if not (-90 <= lat <= 90 and -180 <= lng <= 180) or (lat == 0 and lng == 0): return None
    return {'name': cut(name, 60) or '—', 'coord': {'lat': round(lat, 5), 'lng': round(lng, 5)}}

# ───────── people ─────────
P = load('people.json')
people, ids = [], set()
for x in P.get('persons', []):
    if x.get('id') in DROP: continue
    role_p = cite(x.get('role_provenance')) or next((cite(q.get('provenance')) for q in x.get('posts', []) if cite(q.get('provenance'))), None)
    if not role_p or not x.get('role_ru'): log.append('person without a sourced role: %s' % x.get('id')); continue
    rec = {'id': x['id'], 'name': screen(x['name_ru']), 'short': screen(x.get('short_ru') or x['name_ru']), 'side': SIDE.get(x.get('side'), 'russia')}
    if x.get('name_orig'): rec['nameOriginal'] = screen(x['name_orig'])
    b, d = x.get('born') or {}, x.get('died') or {}
    if b.get('date'): rec['born'] = cut(', '.join(filter(None, [screen(b['date']), screen(b.get('place_ru'))])), 140)
    if d.get('date'): rec['died'] = cut(', '.join(filter(None, [screen(d['date']), screen(d.get('place_ru'))])), 140)
    if x.get('rank_1812_ru'): rec['rank'] = cut(x['rank_1812_ru'], 140)
    rec['role'] = cut(x['role_ru'], 450); rec['roleProvenance'] = role_p
    posts = []
    for q in x.get('posts', []):
        pv = cite(q.get('provenance'))
        if not pv or not q.get('post_ru'): continue
        post = {'post': cut(q['post_ru'], 200), 'provenance': pv}
        if iso(q.get('from_ns')): post['from'] = q['from_ns']
        if iso(q.get('to_ns')): post['to'] = q['to_ns']
        posts.append(post)
    for q in x.get('commands', []):
        pv = cite(q.get('provenance'))
        if pv and q.get('unit_ru'): posts.append({'post': cut('%s: %s' % (screen(q.get('when_ru') or 'командовал'), screen(q['unit_ru'])), 200), 'provenance': pv})
    if posts: rec['posts'] = posts
    pt = x.get('portrait')
    if isinstance(pt, dict) and pt.get('painter') and pt.get('museum'):
        pv = cite(pt.get('provenance'))
        if pv:
            r = {'maker': screen(pt['painter']), 'title': screen(pt.get('title') or 'Портрет'), 'collection': screen(pt['museum']), 'provenance': pv}
            if pt.get('date'): r['date'] = screen(str(pt['date']))
            if pt.get('inventory'): r['inventory'] = screen(str(pt['inventory']))
            if str(pt.get('record_url', '')).startswith('https://') and not any(b in pt['record_url'] for b in BANNED): r['url'] = pt['record_url']
            rec['portrait'] = r
    rec['provenance'] = [role_p]
    people.append(rec); ids.add(rec['id'])
stops_of = {}
for it in P.get('itineraries', []):
    out = []
    for s in it.get('stops', []):
        pv, pl = cite(s.get('provenance')), place(s.get('place_ru'), s.get('lat'), s.get('lng'))
        if not pv or not pl or not iso(s.get('from_ns')): continue
        st = {'from': s['from_ns'], 'place': pl, 'what': cut(s.get('what_ru') or pl['name'], 120), 'provenance': pv}
        if iso(s.get('to_ns')) and s['to_ns'] >= s['from_ns']: st['to'] = s['to_ns']
        out.append(st)
    out.sort(key=lambda s: s['from'])
    stops_of[it['person_id']] = out
# ───────── v53: sovereigns of the synchrony and where they were ─────────
# data/research/v53/persons_figures.json: people the v40 reading did not have (the heads of the other states of 1812), their
# stops by the day, and further stops of people already here. Every line keeps its edition, page and flag.
V53 = os.path.join(ROOT, 'data', 'research', 'v53', 'persons_figures.json')
R53 = json.load(open(V53, encoding='utf-8')) if os.path.exists(V53) else {}
# data/research/v71/persons_epoch.json: the people of the epoch 1789–1815 beyond the 1812 chronicle (Suvorov, Nelson, Speransky…),
# in the same form; its sources may name an edition of the epoch register v70 by its key.
V70 = os.path.join(ROOT, 'data', 'research', 'v70', 'epoch_1789_1815.json')
V71 = os.path.join(ROOT, 'data', 'research', 'v71', 'persons_epoch.json')
R71 = json.load(open(V71, encoding='utf-8')) if os.path.exists(V71) else {}
# data/research/v73/persons_1812.json: the heroes of 1812 the exam lists name (Dokhturov, Davydov, Seslavin, Figner, Vasilisa, Kurin),
# in the v71 form, read on the scans of the Russian Biographical Dictionary and Bogdanovich; its `amend` fills, for people already here,
# the life, the rank and the role that the 1812 register left thin.
V73 = os.path.join(ROOT, 'data', 'research', 'v73', 'persons_1812.json')
R73 = json.load(open(V73, encoding='utf-8')) if os.path.exists(V73) else {}
EDS = {}
if os.path.exists(V70):
    e70 = json.load(open(V70, encoding='utf-8'))['editions']
    EDS.update({k: e for k, e in e70.items() if 'same_as' not in e})   # an alias names a record of the library, not an edition
V78 = os.path.join(ROOT, 'data', 'research', 'v78', 'reigns_1789_1815.json')
R78 = json.load(open(V78, encoding='utf-8')) if os.path.exists(V78) else {}
EDS.update(R71.get('editions', {})); EDS.update(R73.get('editions', {})); EDS.update(R53.get('editions', {})); EDS.update(R78.get('editions', {}))
def at53(page):
    if not page: return ''
    return 'с. %s' % page if re.match(r'^[\d*–-]+$', page) else page
def cite53(sources):
    """the first source is the record's; the others are named in its citation"""
    first, rest = sources[0], sources[1:]
    e = EDS[first['edition']]
    q = first.get('quote')
    detail = (at53(first['page']) + (': «%s»' % q if q else '')) if first['page'] else ('«%s»' % q.strip('«»') if q else '')
    if first.get('note'): detail += '; %s' % first['note']
    if rest:
        also = []
        for r in rest:      # each other edition once, with its pages
            name = EDS[r['edition']]['author_or_institution'].split(' (')[0]
            pg = at53(r['page'])
            got = next((a for a in also if a[0] == name), None)
            if got is None: also.append([name, [pg] if pg else []])
            elif pg and pg not in got[1]: got[1].append(pg)
        detail += '; также: ' + '; '.join('%s%s' % (n, (', ' + ', '.join(ps)) if ps else '') for n, ps in also)
    return cite({'source_type': e['source_type'], 'author_or_institution': e['author_or_institution'], 'title': e['title'], 'read_url': e.get('read_url') or e.get('url', ''),
                 'citation_detail': cut(detail, 420), 'flag': first.get('flag', 'S')})
def stops53(lst):
    out = []
    for q in lst:
        pl = place(q['place_ru'], q['lat'], q['lng'])
        st = {'from': q['from_ns'], 'place': pl, 'what': cut(q['what_ru'], 120), 'provenance': cite53(q['sources'])}
        if iso(q.get('to_ns')): st['to'] = q['to_ns']
        out.append(st)
    return out
for x in R53.get('persons', []) + R71.get('persons', []) + R73.get('persons', []) + R78.get('persons', []):
    if x['id'] in ids: log.append('v53/v71 person already here: %s' % x['id']); continue
    rp = cite53(x['role_sources'])
    rec = {'id': x['id'], 'name': x['name_ru'], 'short': x['short_ru'], 'side': x['side'] if x['side'] == 'civil' else SIDE.get(x['side'], 'civil'), 'nameOriginal': x['name_orig'],
           'rank': x['rank_ru'], 'role': cut(x['role_ru'], 450), 'roleProvenance': rp, 'provenance': [rp]}
    if not rec['nameOriginal']: del rec['nameOriginal']
    if x.get('born'): rec['born'] = cut(x['born'], 140)
    if x.get('died'): rec['died'] = cut(x['died'], 140)
    if 'life_sources' in x:      # v71: every line of the role and of the life keeps its own quote, so each claim can be checked
        rec['provenance'] += [cite53([q]) for q in x['role_sources'][1:] + x['life_sources']]
    people.append(rec); ids.add(rec['id'])
    if x.get('stops'): stops_of[x['id']] = stops53(x['stops'])
for x in R73.get('amend', []) + R78.get('amend', []):
    rec = next((r for r in people if r['id'] == x['id']), None)
    if rec is None: raise SystemExit('v73/v78 amend: no person %s' % x['id'])
    for k, f, n in (('born', 'born', 140), ('died', 'died', 140), ('rank_ru', 'rank', 160)):
        if x.get(k): rec[f] = cut(x[k], n)
    if x.get('role_ru') and x.get('role_sources'):
        rp = cite53(x['role_sources'])
        rec['role'], rec['roleProvenance'] = cut(x['role_ru'], 450), rp
        rec['provenance'] = [rp] + [cite53([q]) for q in x['role_sources'][1:]] + list(rec.get('provenance') or [])
    if x.get('life_sources'): rec['provenance'] = list(rec.get('provenance') or []) + [cite53([q]) for q in x['life_sources']]
    log.append('v73 amend: %s' % x['id'])
for x in R53.get('extra_stops', []) + R71.get('extra_stops', []):
    stops_of[x['person_id']] = sorted(stops_of.get(x['person_id'], []) + stops53(x['stops']), key=lambda q: q['from'])
for rec in people:
    if stops_of.get(rec['id']): rec['stops'] = stops_of[rec['id']]
# schema 2.4 (a proposal): the look of a person and the state he heads, from the same register
def look53(f):
    out = {'basis': 'reconstruction', 'drawing': f['drawing']}
    for k in ('over', 'sash', 'stars', 'carried', 'hair', 'build', 'horse'):
        if f.get(k) is not None: out[k] = f[k]
    span = lambda q: {'battleId': q['battle'], 'from': q['frm'], 'to': q['to']}
    if f.get('postures'): out['postures'] = [{**span(q), 'pose': q['pose'], 'text': cut(q['text'], 320), 'evidence': q['evidence'], 'provenance': cite53(q['sources'])} for q in f['postures']]
    if f.get('suite'):
        out['suite'] = []
        for q in f['suite']:
            c = {**span(q), 'name': q['name'], 'text': cut(q['text'], 320), 'evidence': q['evidence'], 'provenance': cite53(q['sources'])}
            if q.get('person_id') in ids: c['personId'] = q['person_id']
            if q.get('count'): c['count'] = q['count']
            out['suite'].append(c)
    out['parts'] = [{'part': q['part'], 'text': cut(q['text'], 600), 'evidence': q['evidence'], 'provenance': cite53(q['sources'])} for q in f['parts']]
    out['provenance'] = [out['parts'][0]['provenance']]
    return out
by_id = {r['id']: r for r in people}
for f in R53.get('figures', []):
    if f['person_id'] in by_id: by_id[f['person_id']]['figure'] = look53(f)
    else: log.append('v53 figure for an unknown person: %s' % f['person_id'])
for x in R53.get('persons', []) + R53.get('realms', []):
    r, pid = (x['realm'] if isinstance(x.get('realm'), dict) else x), x.get('id') or x.get('person_id')
    if pid in by_id: by_id[pid]['realm'] = {'title': r['title'], 'realm': r['realm'], 'seat': place(r['seat']['place_ru'], r['seat']['lat'], r['seat']['lng']), 'provenance': cite53(x.get('sources') or x['role_sources'])}
# the heads of state by year (v78, board C-15): the rulers of 1789–1811 get their realm; every head gets his reign as a post of the
# realm's own title, with its days (posts[].from/to) — the globe and «В это же время» show a head only on the days he ruled
for x in R78.get('persons', []):
    r = x['realm']
    if x['id'] in by_id and 'realm' not in by_id[x['id']]:
        by_id[x['id']]['realm'] = {'title': r['title'], 'realm': r['realm'], 'seat': place(r['seat']['place_ru'], r['seat']['lat'], r['seat']['lng']), 'provenance': cite53(x['role_sources'])}
for q in R78.get('reigns', []):
    rec = by_id.get(q['id'])
    if rec is None or 'realm' not in rec: raise SystemExit('v78: no head of state %s' % q['id'])
    if rec['realm']['title'] != q['title']: raise SystemExit('v78: %s rules as «%s», the realm says «%s»' % (q['id'], q['title'], rec['realm']['title']))
    post = {'post': q['title'], 'provenance': cite53(q['sources'])}
    if q.get('from'): post['from'] = q['from']
    if q.get('to'): post['to'] = q['to']
    rec.setdefault('posts', []).append(post)
    log.append('v78 reign: %s %s – %s' % (q['id'], q.get('from'), q.get('to')))
for pid in stops_of:
    if pid not in ids: log.append('a route for an unknown person: %s' % pid)

# ───────── forces ─────────
F = load('forces.json')
LEVELS = {'army', 'corps', 'cavalry-corps', 'division', 'brigade', 'regiment', 'guard', 'detachment', 'militia'}
forces, unit_ids = [], set()
for u in F.get('units', []):
    pv = cite(u.get('provenance'))
    if not pv: log.append('unit without a source: %s' % u.get('id')); continue
    lvl = u.get('level') if u.get('level') in LEVELS else 'corps'
    rec = {'id': u['id'], 'side': SIDE.get(u.get('side'), 'russia'), 'name': screen(u['name_ru']), 'level': lvl}
    if u.get('name_orig'): rec['nameOriginal'] = screen(u['name_orig'])
    if u.get('parent'): rec['parentId'] = u['parent']
    cmds = []
    for c in u.get('commanders', []):
        cp = cite(c.get('provenance'))
        if not cp or not c.get('name_ru'): continue
        cc = {'name': screen(c['name_ru']), 'provenance': cp}
        if c.get('person_id') in ids: cc['personId'] = c['person_id']
        if iso(c.get('from_ns')): cc['from'] = c['from_ns']
        if iso(c.get('to_ns')): cc['to'] = c['to_ns']
        cmds.append(cc)
    rec['commanders'] = cmds
    if u.get('composition_ru'): rec['composition'] = cut(u['composition_ru'], 420)
    figs = []
    for f in u.get('strength', []):
        fp = cite(f.get('provenance'))
        if not fp or (f.get('men') is None and f.get('guns') is None): continue
        fg = {'what': cut(f.get('what_ru') or 'численность', 160), 'provenance': fp}
        if isinstance(f.get('men'), (int, float)) and f['men'] > 0: fg['men'] = int(f['men'])
        if isinstance(f.get('guns'), (int, float)) and f['guns'] > 0: fg['guns'] = int(f['guns'])
        if iso(f.get('date_ns')): fg['date'] = f['date_ns']
        if 'men' in fg or 'guns' in fg: figs.append(fg)
    rec['strength'] = figs; rec['provenance'] = pv
    forces.append(rec); unit_ids.add(rec['id'])
# a column whose unit has no record of its own: the unit is named from its commander's sourced command (the editor's table)
for uid, st in STUBS.items():
    if uid in unit_ids: continue
    who = next((x for x in P.get('persons', []) if x.get('id') == st['person']), None)
    cmd = next((c for c in (who or {}).get('commands', []) if st['match'] in (c.get('unit_ru') or '')), None)
    cp = cite(cmd.get('provenance')) if cmd else None
    if not cp: log.append('unit stub %s: no sourced command' % uid); continue
    forces.append({'id': uid, 'side': st['side'], 'name': st['name'], 'level': st['level'],
                   'commanders': [{'personId': st['person'], 'name': screen(who.get('short_ru') or who.get('name_ru')), 'provenance': cp}],
                   'strength': [], 'provenance': cp})
    unit_ids.add(uid)
for rec in forces:
    if rec.get('parentId') and rec['parentId'] not in unit_ids: log.append('unknown parent %s of %s' % (rec['parentId'], rec['id'])); rec.pop('parentId')
for rec in people:
    for q in rec.get('posts', []): pass

def map_label(unit):
    """A name for the map, short enough to read beside a moving column: the unit's name without its brackets and clauses, and
    its first commander's surname unless the name already holds it («Отряд Д. П. Неверовского»)."""
    nm = re.split(r';| под командованием | — ', unit['name'])[0]
    nm = re.sub(r'\s*\((?![А-яЁё]+ский\))[^()]*\)', '', nm).strip(' ,')   # «(польский)» stays: it says whose the corps is
    if not unit['commanders']: return nm
    sn = surname(unit['commanders'][0])
    stem = sn.split()[-1][:5]
    return nm if stem and stem in nm else '%s · %s' % (nm, sn)

def surname(c):
    """The commander as the screen names him: the person's own short form without initials («Барклай-де-Толли»), else the
    record's name before its comma with the initials dropped («Ожеро»). Never the rank («маршал», «генерал от инфантерии»)."""
    p = next((x for x in people if x['id'] == c.get('personId')), None) if c.get('personId') else None
    nm = (p or {}).get('short') or c['name'].split(',')[0]
    toks = [t for t in nm.split() if not re.fullmatch(r'(?:[А-ЯЁA-Z]\.-?)+', t)]
    return ' '.join(toks) or nm.strip()
# the columns of single units: a line by dates, split where the side turned (the retreat of the Grande Armée from Moscow; the
# Russian army's turn from retreat to pursuit after Tarutino)
TURN = {'coalition': '1812-10-19', 'russia': '1812-10-18'}
columns = []
for m in F.get('movements', []):
    uid = m.get('unit_id')
    unit = next((x for x in forces if x['id'] == uid), None)
    pts = []
    for q in m.get('points', []):
        pl = place(q.get('place_ru'), q.get('lat'), q.get('lng'))
        if pl and iso(q.get('date_ns')): pts.append((q['date_ns'], pl, cite(q.get('provenance'))))
    pts.sort(key=lambda x: x[0])
    if len(pts) < 2 or not unit: log.append('column %s: %s' % (uid, 'fewer than two dated places' if unit else 'no such unit')); continue
    side = unit['side']
    label = map_label(unit)
    turn = TURN[side] if side in TURN else '9999-12-31'
    parts = [[p for p in pts if p[0] < turn], [p for p in pts if p[0] >= turn]]
    if parts[0] and parts[1]: parts[1].insert(0, parts[0][-1])
    for k, part in enumerate(parts):
        if len(part) < 2: continue
        before = k == 0
        style = ('solid-advance' if before else 'retreat-dashed') if side == 'coalition' else ('retreat-dashed' if before else 'solid-advance')
        pv = next((p[2] for p in part if p[2]), None)
        if not pv: continue
        columns.append({'id': 'col-%s-%d' % (uid, k + 1), 'label': cut(label, 60), 'faction': side, 'style': style, 'scale': 'operational', 'unitId': uid,
                        'progressStart': 0, 'progressEnd': 1, 'provenance': pv,
                        'path': [{'lat': p[1]['coord']['lat'], 'lng': p[1]['coord']['lng'], 'date': p[0], 'place': p[1]['name']} for p in part]})

# the chronicle of fights
chronicle = []
for e in F.get('engagements', []):
    pv = cite(e.get('provenance'))
    start = iso(e.get('date_ns_from'))
    if not pv or not start or not e.get('name_ru'): continue
    end = iso(e.get('date_ns_to'))
    ev = {'id': e['id'], 'date': {'start': start, 'precision': 'day'}, 'kind': 'battle' if re.search(r'сражени|битв', e['name_ru'], re.I) else 'combat',
          'title': cut(e['name_ru'], 90), 'text': cut(e.get('result_ru') or e['name_ru'], 400), 'provenance': pv}
    if end and end > start: ev['date']['end'] = end
    pl = place(e.get('place_ru'), e.get('lat'), e.get('lng'))
    if pl: ev['place'] = pl
    sides = []
    for sd in e.get('sides', []):
        s = {'side': SIDE.get(sd.get('side'), 'russia')}
        names = [screen(c) for c in sd.get('commanders_ru') or [] if c and screen(c).strip()][:6]
        if names: s['commanders'] = names
        for key, out in (('forces', 'forces'), ('losses', 'losses')):
            figs = []
            for f in sd.get(key, []):
                fp = cite(f.get('provenance'))
                if fp and isinstance(f.get('men'), (int, float)) and f['men'] > 0:
                    figs.append({'men': int(f['men']), 'what': cut(f.get('what_ru') or key, 160), 'provenance': fp})
            if figs: s[out] = figs
        sides.append(s)
    if sides: ev['sides'] = sides
    chronicle.append(ev)
# v79 (board C-14, F-20): the days the exam asks for that were not in the chronicle — the armies join at Smolensk, Bagration dies
_V79 = os.path.join(ROOT, 'data', 'research', 'v79', 'chronicle_more_1812.json')
for e in (json.load(open(_V79, encoding='utf-8'))['events'] if os.path.exists(_V79) else []):
    pv = cite(e['provenance'])
    ev = {'id': e['id'], 'date': {'start': e['date_ns'], 'precision': 'day'}, 'kind': e['kind'], 'title': cut(e['title_ru'], 90),
          'text': cut(e['text_ru'], 400), 'provenance': pv}
    pl = place(e['place_ru'], e['lat'], e['lng'])
    if pl: ev['place'] = pl
    if e.get('person_ids'): ev['personIds'] = e['person_ids']
    chronicle.append(ev)

# ───────── material ─────────
M = load('material.json')
# the second reading round (Russian weapons and uniforms) has the same shape: its records join the first, never replace them
if os.path.exists(os.path.join(RAW, 'material_ru.json')):
    MR = load('material_ru.json')
    for key in ('arms', 'weapons', 'uniforms'):
        have = {x.get('id') for x in M.get(key, [])}
        M[key] = M.get(key, []) + [x for x in MR.get(key, []) if x.get('id') not in have]
# the third round (data/research/v74): the Russian army's arms of service, weapons and uniforms, read on Viskovatov, Fedorov, Nilus and
# Bogdanovich, so each shelf shows both sides
V74M = os.path.join(ROOT, 'data', 'research', 'v74', 'material_ru.json')
if os.path.exists(V74M):
    M3 = json.load(open(V74M, encoding='utf-8'))
    for key in ('arms', 'weapons', 'uniforms'):
        have = {x.get('id') for x in M.get(key, [])}
        dup = [x.get('id') for x in M3.get(key, []) if x.get('id') in have]
        if dup: raise SystemExit('v74 material: ids already read: %s' % ', '.join(dup))
        M[key] = M.get(key, []) + M3.get(key, [])
ARMS = {'infantry', 'light-infantry', 'grenadiers', 'guard', 'cavalry', 'heavy-cavalry', 'light-cavalry', 'cossacks', 'artillery', 'horse-artillery', 'engineers', 'militia', 'staff'}
def arm_of(branch, text):
    t = (text or '').lower()
    if re.search(r'кирас|карабинер|cuiras|carabin', t): return 'heavy-cavalry'
    if re.search(r'гусар|улан|лансьер|конно-?егер|шеволежер|hussar|lancer|chasseur à cheval', t): return 'light-cavalry'
    if re.search(r'драгун|dragon', t): return 'cavalry'
    if re.search(r'казак|калмык|cosaq', t): return 'cossacks'
    if re.search(r'конн[а-я]* артилл|horse art|artillerie à cheval', t): return 'horse-artillery'
    if re.search(r'артилл|artill', t): return 'artillery'
    if re.search(r'ополчен', t): return 'militia'
    if re.search(r'генерал|маршал|офицер штаба|general|maréchal', t): return 'staff'
    if re.search(r'гвард|garde', t): return 'guard'
    if re.search(r'гренадер|grenad', t): return 'grenadiers'
    if re.search(r'егер|вольтижер|лёгк[а-я]* пехот|легк[а-я]* пехот|voltig|légère', t): return 'light-infantry'
    if re.search(r'пионер|понтон|сапер|сапёр|инженер|pontonn', t): return 'engineers'
    return {'infantry': 'infantry', 'cavalry': 'cavalry', 'artillery': 'artillery', 'engineers': 'engineers', 'irregular': 'cossacks', 'militia': 'militia', 'guard': 'guard'}.get(branch, 'infantry')
arms = []
for a in M.get('arms', []):
    pv = cite(a.get('provenance'))
    if not pv or not a.get('role_ru'): continue
    r = {'id': a['id'], 'side': SIDE.get(a.get('side'), 'russia'), 'arm': arm_of(a.get('branch'), a.get('name_ru')), 'name': screen(a['name_ru']), 'role': cut(a['role_ru'], 600), 'provenance': pv}
    if a.get('name_orig'): r['nameOriginal'] = screen(a['name_orig'])
    if a.get('numbers_ru'): r['numbers'] = cut(a['numbers_ru'], 300)
    arms.append(r)

KINDS = {'musket', 'rifle', 'carbine', 'pistol', 'sabre', 'sword', 'sidearm', 'lance', 'bayonet', 'cannon', 'unicorn', 'howitzer', 'mortar'}  # sidearm (тесак) — schema 2.6
def number(v):
    m = re.search(r'(\d+(?:[.,]\d+)?)', str(v or '').replace(' ', '').replace(' ', ''))
    return float(m.group(1).replace(',', '.')) if m else None
equipment = []
for w in M.get('weapons', []):
    pv = cite(w.get('provenance'))
    if not pv or w.get('kind') not in KINDS: continue
    specs, drawing = [], {}
    for s in w.get('specs', []):
        sp = cite(s.get('provenance'))
        if not sp or not s.get('what_ru') or s.get('value') in (None, ''): continue
        sp_rec = {'what': screen(s['what_ru']), 'value': screen(str(s['value'])), 'provenance': sp}
        if s.get('unit'): sp_rec['unit'] = screen(s['unit'])
        specs.append(sp_rec)
        what, unit, val = s['what_ru'].lower(), (s.get('unit') or '').lower(), number(s['value'])
        if val is None: continue
        if 'калибр' in what and unit.startswith('мм') and 'calibreMm' not in drawing: drawing['calibreMm'] = val
        if 'длина' in what and ('ствол' in what) and unit.startswith('кал'): drawing['barrelCalibres'] = val
        if 'длина' in what and ('клинк' in what) and unit.startswith('мм'): drawing['bladeMm'] = val
        if 'длина' in what and 'ствол' not in what and 'клинк' not in what and unit.startswith('мм'): drawing['lengthMm'] = val
        if 'длина' in what and 'ствол' in what and unit.startswith('мм') and drawing.get('calibreMm'): drawing.setdefault('barrelCalibres', round(val / drawing['calibreMm'], 1))
    rec = {'id': w['id'], 'sides': sorted({SIDE.get(w.get('side'), 'russia')}), 'kind': w['kind'], 'name': screen(w['name_ru']),
           'description': cut(w.get('description_ru') or w['name_ru'], 500), 'specs': specs, 'provenance': pv}
    for a, b in (('name_orig', 'nameOriginal'), ('system_ru', 'system'), ('year', 'year'), ('used_by_ru', 'usedBy')):
        if w.get(a): rec[b] = screen(str(w[a]))
    mo = w.get('museum_object')
    if isinstance(mo, dict) and mo.get('museum') and mo.get('title'):
        o = {'museum': screen(mo['museum']), 'title': screen(mo['title'])}
        if mo.get('inventory'): o['inventory'] = screen(str(mo['inventory']))
        if str(mo.get('record_url', '')).startswith('https://'): o['url'] = mo['record_url']
        rec['museumObject'] = o
    if drawing: rec['drawing'] = drawing
    equipment.append(rec)

# uniforms: the parts in the source's words; the drawing's colours read from those words (the editor may set any of them)
COLOURS = [('тёмно-зел', '#1f3a2b'), ('темно-зел', '#1f3a2b'), ('светло-зел', '#4c7a4e'), ('зел', '#2c5a3a'), ('малинов', '#9b1d4a'), ('пунцов', '#a51f3a'),
           ('алый', '#c8262d'), ('ал', '#c8262d'), ('красн', '#b22b2b'), ('тёмно-син', '#1e2d5a'), ('темно-син', '#1e2d5a'), ('светло-син', '#6b8fc2'),
           ('голуб', '#6b8fc2'), ('васильков', '#4c6fb4'), ('син', '#26407a'), ('палев', '#e4d3a6'), ('оранж', '#cf6f2a'), ('жёлт', '#d1ae3a'), ('желт', '#d1ae3a'),
           ('серебр', '#c9cdd2'), ('сер', '#8a8883'), ('чёрн', '#1b1a18'), ('черн', '#1b1a18'), ('бел', '#ece7da'), ('кирпич', '#a5492e'), ('коричн', '#6b4a2e'),
           ('бурый', '#6b4a2e'), ('розов', '#d98ca0'), ('фиолет', '#5b3a6e'), ('мал', '#9b1d4a')]
def colour(text):
    """The first colour the words name — a colour word only at the start of a word («национальный» names no scarlet)."""
    t = (text or '').lower()
    best = None
    for word, hx in COLOURS:
        m = re.search(r'(?<![а-яёa-z])' + word, t)
        if m and (best is None or m.start() < best[0]): best = (m.start(), hx)
    return best[1] if best else None
uniforms = []
for u in M.get('uniforms', []):
    pv = cite(u.get('provenance'))
    if not pv: continue
    parts, by = [], {}
    for q in u.get('parts', []):
        qp = cite(q.get('provenance'))
        if not qp or not q.get('text_ru'): continue
        part = q.get('part') if q.get('part') in {'coat', 'collar', 'cuffs', 'lapels', 'turnbacks', 'piping', 'shoulder-straps', 'epaulettes', 'buttons', 'waistcoat', 'trousers', 'headgear', 'plume', 'cords', 'plate', 'belts', 'cartridge-box', 'footwear', 'rank-marks', 'armour', 'other'} else ('shoulder-straps' if q.get('part') == 'shoulder_straps' else 'cartridge-box' if q.get('part') == 'cartridge_box' else 'rank-marks' if q.get('part') == 'rank_marks' else 'other')
        parts.append({'part': part, 'text': cut(q['text_ru'], 400), 'provenance': qp})
        by.setdefault(part, '')
        by[part] += ' ' + q['text_ru']
    if not parts: continue
    side = SIDE.get(u.get('side'), 'russia')
    # the plate is named by its troops, with the rank only where it is not the private's; the rank stands under the name anyway
    unit_ru, rank_ru = screen(u.get('unit_ru') or u['id']), screen(u.get('rank_ru') or '')
    name = unit_ru if not rank_ru or rank_ru == 'рядовой' else '%s: %s' % (unit_ru, rank_ru)
    name = name[:1].upper() + name[1:]
    arm = arm_of(u.get('branch'), ' '.join([u.get('unit_ru') or '', u.get('rank_ru') or '', u.get('id')]))
    allt = ' '.join(by.values()).lower()
    # a colour the words do not name stays unnamed: the plate leaves that part uncoloured
    coat = colour(by.get('coat')) or 'unknown'
    facing = colour(by.get('collar')) or colour(by.get('cuffs')) or colour(by.get('lapels')) or 'unknown'
    head = (by.get('headgear') or '').lower()
    headgear = ('bearskin' if 'медвеж' in head else 'czapka' if re.search(r'чапк|конфедерат|уланск', head) else 'helmet-crest' if re.search(r'каск|шлем', head)
                else 'bicorne' if 'двуугол' in head or 'шляп' in head else 'colpack' if re.search(r'кольпак|колпак|меховая шапка', head)
                else 'cossack-cap' if arm == 'cossacks' else 'militia-cap' if arm == 'militia' else 'forage-cap' if 'фуражк' in head else 'kiver' if side == 'russia' else 'shako')
    body = ('dolman' if re.search(r'доломан|dolman', allt) else 'kaftan' if arm in ('cossacks', 'militia') or 'кафтан' in allt or 'чекмен' in allt
            else 'kolet' if 'колет' in allt else 'lapelled-coat' if by.get('lapels') and colour(by.get('lapels')) not in (None, coat) else 'coatee')
    metal = 'silver' if re.search(r'бел[а-я]* (металл|пуговиц)|серебр|олов', (by.get('buttons') or '') + ' ' + (by.get('epaulettes') or '')) else 'gold'
    weapon = {'infantry': 'musket', 'grenadiers': 'musket', 'guard': 'musket', 'light-infantry': 'musket', 'heavy-cavalry': 'sword', 'cavalry': 'sabre', 'light-cavalry': 'sabre',
              'cossacks': 'lance', 'militia': 'lance', 'artillery': 'none', 'horse-artillery': 'sabre', 'engineers': 'musket', 'staff': 'sword'}[arm]
    if re.search(r'улан|лансьер|lancer|пик', (u.get('unit_ru') or '').lower() + ' ' + u['id']): weapon = 'lance'
    d = {'basis': 'reconstruction', 'body': body, 'headgear': headgear, 'coat': coat, 'facing': facing, 'trousers': colour(by.get('trousers')) or 'unknown', 'belts': 'unknown', 'headgearColour': 'unknown',
         'metal': metal, 'weapon': weapon}
    for part, key in (('collar', 'collar'), ('cuffs', 'cuffs'), ('lapels', 'lapels'), ('piping', 'piping'), ('plume', 'plume'), ('belts', 'belts')):
        c = colour(by.get(part))
        if c: d[key] = c
    hc = colour(by.get('headgear'))
    if hc: d['headgearColour'] = hc
    if 'plume' not in d:
        # C-20: a sheet may name the plume inside the headgear's words («с … белым султаном, у корня чёрным и оранжевым»); its colour is the word before it
        pm = re.search(r'(\S+)\s+султан', by.get('headgear') or '')
        if pm and colour(pm.group(1)): d['plume'] = colour(pm.group(1))
    if by.get('armour') or re.search(r'кирас', allt):
        a = (by.get('armour') or allt).lower()
        d['armour'] = 'cuirass-black' if re.search(r'чёрн|черн', a) else 'cuirass-brass' if re.search(r'медн|латун|жёлт|желт', a) else 'cuirass-steel'
    if by.get('epaulettes') or arm == 'staff': d['epaulettes'] = True
    if body == 'dolman':
        fc = colour(by.get('cords'))
        if fc: d['frogging'] = fc
        pel = re.search(r'ментик[^.;]*', allt)
        if pel and colour(pel.group(0)): d['pelisse'] = colour(pel.group(0))
    for key, value in UNIFORM.get(u['id'], {}).items():
        if value is None: d.pop(key, None)
        else: d[key] = value
    rec = {'id': u['id'], 'side': side, 'army': screen(u.get('army_ru') or ('Русская армия' if side == 'russia' else 'Великая армия')), 'arm': arm,
           'rank': screen(u.get('rank_ru') or 'рядовой'), 'name': cut(name, 90), 'year': str(u.get('year') or '1812'), 'parts': parts, 'drawing': d, 'provenance': pv}
    uniforms.append(rec)

# ───────── battles ─────────
B = load('battles.json')
FEATURE_STEMS = ed.get('FEATURE_STEMS', {})
def placed_ru(t):
    """How a point was placed, in the reader's language."""
    for a, b_ in (('gazetteer: NGA GEOnet Names Server', 'газетир GEOnet Names Server (NGA, США)'), ('reference value, not read', 'справочное значение, не сверено с газетиром'),
                  ('placed from the description', 'поставлено по описанию'), ('not read', 'не прочитано')):
        t = t.replace(a, b_)
    return t
FEATURES = {'village', 'river', 'stream', 'road', 'wood', 'height', 'redoubt', 'fleche', 'battery', 'bridge', 'ravine', 'town'}
STATES = {'deployed', 'attacking', 'defending', 'reserve', 'withdrawing'}
ULEVELS = {'army', 'corps', 'division', 'brigade', 'regiment', 'detachment', 'battery'}
battles = []
for b in B.get('battles', []):
    cc = b.get('centre') or {}
    if not iso(b.get('date_ns')) or not isinstance(cc.get('lat'), (int, float)) or not isinstance(cc.get('lng'), (int, float)): log.append('battle %s: no date or centre yet' % b.get('id')); continue
    chapter = CHAPTER_OF_BATTLE.get(b['id'])
    if not chapter: log.append('battle %s: no chapter' % b['id']); continue
    c = b['centre']
    feats = []
    for f in b.get('features', []):
        fp = cite(f.get('provenance'))
        if not fp and isinstance(f.get('point'), list):
            # a place the sources name in the course of the battle, set on the map by a reference value: its source is the first
            # phase that names it (the editor's stem, or the first word of its name), and its placing says the point is approximate
            stem = FEATURE_STEMS.get(f['id']) or re.sub(r'[аяоеыиуюь]+$', '', (f.get('name_ru') or '').split(' ')[0].lower())
            stem = stem.replace('ё', 'е')
            ph = next((p for p in b.get('phases', []) if len(stem) >= 4 and stem in ((p.get('title_ru') or '') + ' ' + (p.get('text_ru') or '')).lower().replace('ё', 'е')), None)
            fp = cite(ph.get('provenance')) if ph else None
        if not fp or f.get('kind') not in FEATURES: continue
        rec = {'id': f['id'], 'kind': f['kind'], 'name': cut(f.get('name_ru') or f['id'], 60), 'placed': cut(placed_ru(f.get('coord_source') or 'по источнику'), 200), 'provenance': fp}
        if isinstance(f.get('point'), list) and len(f['point']) == 2: rec['point'] = {'lat': f['point'][0], 'lng': f['point'][1]}
        if isinstance(f.get('line'), list) and len(f['line']) >= 2: rec['line'] = [{'lat': q[0], 'lng': q[1]} for q in f['line'] if isinstance(q, list) and len(q) == 2]
        if f.get('evidence') in ('documented', 'mentioned', 'reconstruction'): rec['evidence'] = f['evidence']
        if rec.get('point') or len(rec.get('line', [])) >= 2: feats.append(rec)
    phases = []
    for ph in b.get('phases', []):
        pp = cite(ph.get('provenance'))
        d, hh, label = when(ph.get('time'), iso(ph.get('date_ns')))
        if not pp or not hh: log.append('battle %s: phase without an hour: %s' % (b['id'], ph.get('time'))); continue
        if label and 'ноч' in label and iso(d) and d > b['date_ns']: hh = '01:00'      # the night after the battle's day
        r = {'time': hh, 'title': cut(ph.get('title_ru') or '', 90) or 'Фаза', 'text': cut(ph.get('text_ru') or '', 320) or '—', 'provenance': pp}
        if label: r['timeLabel'] = cut(label, 80)
        if iso(d) and d != b['date_ns']: r['date'] = d
        phases.append(r)
    phases.sort(key=lambda r: (r.get('date', b['date_ns']), r['time']))
    units = []
    for u in b.get('units', []):
        pos = []
        for q in u.get('positions', []):
            qp = cite(q.get('provenance'))
            d, hh, label = when(q.get('time'), iso(q.get('date_ns')))
            if not qp or not hh or q.get('lat') is None: continue
            if label and 'ноч' in label and iso(d) and d > b['date_ns']: hh = '01:00'      # the night after the battle's day
            r = {'time': hh, 'coord': {'lat': q['lat'], 'lng': q['lng']}, 'state': q.get('state') if q.get('state') in STATES else 'deployed', 'placed': cut(placed_ru(q.get('coord_source') or 'по описанию источника'), 220), 'provenance': qp}
            if q.get('evidence') in ('documented', 'mentioned', 'reconstruction'): r['evidence'] = q['evidence']      # L-81: a place that is our own guess says so
            if label: r['timeLabel'] = cut(label, 80)
            if iso(d) and d != b['date_ns']: r['date'] = d
            pos.append(r)
        pos.sort(key=lambda r: (r.get('date', b['date_ns']), r['time']))
        if not pos: continue
        rec = {'id': u['id'], 'side': SIDE.get(u.get('side'), 'russia'), 'name': cut(u.get('name_ru') or u['id'], 100), 'level': u.get('level') if u.get('level') in ULEVELS else 'division',
               'arm': {'infantry': 'infantry', 'cavalry': 'cavalry', 'artillery': 'artillery', 'guard': 'guard', 'cossacks': 'cossacks', 'militia': 'militia'}.get(u.get('arm'), 'infantry'), 'positions': pos}
        if u.get('commander_ru'): rec['commander'] = cut(u['commander_ru'], 80)
        if u.get('unit_id') in unit_ids: rec['unitId'] = u['unit_id']
        if u.get('notes_ru'): rec['note'] = cut(u['notes_ru'], 240)
        if isinstance(u.get('guns'), int) and u['guns'] > 0: rec['guns'] = u['guns']      # B-67: an artillery unit's guns by its record
        units.append(rec)
    hq = []
    for h in b.get('hq', []):
        hp = cite(h.get('provenance'))
        d, hh, label = when(h.get('time'), iso(h.get('date_ns')))
        if not hp or not hh or h.get('lat') is None: continue
        if label and 'весь день' in label: hh = '05:00'      # «весь день»: from the day's first hour
        r = {'who': screen(h.get('person_ru') or h.get('person_id') or '—'), 'time': hh, 'coord': {'lat': h['lat'], 'lng': h['lng']}, 'place': cut(h.get('place_ru') or '—', 80), 'placed': cut(placed_ru(h.get('coord_source') or 'по описанию источника'), 200), 'provenance': hp}
        if label: r['timeLabel'] = cut(label, 80)
        if h.get('person_id') in ids: r['personId'] = h['person_id']
        if iso(d) and d != b['date_ns']: r['date'] = d
        hq.append(r)
    def figs(list_, key):
        out = []
        for f in list_ or []:
            fp = cite(f.get('provenance'))
            if fp and isinstance(f.get('men'), (int, float)) and f['men'] > 0:
                r = {'side': SIDE.get(f.get('side'), 'russia'), 'men': int(f['men']), 'what': cut(f.get('what_ru') or key, 160), 'provenance': fp}
                if isinstance(f.get('guns'), (int, float)) and f['guns'] > 0: r['guns'] = int(f['guns'])
                out.append(r)
        return out
    # the field: a square around the centre that holds every feature and unit
    import math
    # the sheet is centred on what happened, not on the village that gave the battle its name
    pts = [q['coord'] for u in units for q in u['positions']] + [f['point'] for f in feats if f.get('point')] + [h['coord'] for h in hq]
    if pts:
        c = {'lat': (min(p['lat'] for p in pts) + max(p['lat'] for p in pts)) / 2, 'lng': (min(p['lng'] for p in pts) + max(p['lng'] for p in pts)) / 2}
    k = math.cos(math.radians(c['lat']))
    reach = max([abs(p['lat'] - c['lat']) * 110.6 for p in pts] + [abs(p['lng'] - c['lng']) * 111.3 * k for p in pts] + [2.5])
    provs = [x for x in (cite(b.get('provenance')),) if x] or [p['provenance'] for p in phases[:1]] or [f['provenance'] for f in feats[:1]]
    if not provs: continue
    rec = {'id': b['id'], 'name': screen(b.get('name_ru') or b['id']), 'chapterId': chapter, 'date': {'start': b['date_ns'], 'precision': 'day'},
           'centre': {'lat': round(c['lat'], 6), 'lng': round(c['lng'], 6)}, 'extentKm': round(min(30, max(6, reach * 2 + 2.4)), 1), 'features': feats, 'phases': phases, 'units': units, 'hq': hq,
           'strengths': figs(b.get('strengths'), 'силы'), 'losses': figs(b.get('losses'), 'потери'),
           'method': 'Положения частей — по описаниям в источниках, переведённым на карту: это схема, а не топографическая съёмка. Как поставлена каждая часть, сказано в её записи.',
           'provenance': provs}
    battles.append(rec)

# ───────── the air of a battle (schema 2.2) ─────────
# The v43 register (data/research/v43/weather_borodino.json) says what the sources say of fog, haze, smoke and rain, with the
# words and the page, and how sure we are (the owner's evidence rule of 2 December 2026). The editor's part is below: the hours a
# span is at full strength as the sources give them, and how long it takes to come and to go — which the sources do not give, so
# `timing` says so on the screen.
V43 = os.path.join(ROOT, 'data', 'research', 'v43', 'weather_borodino.json')
AIR_SPANS = {
    'borodino': [
        ('fog-morning-26', dict(kind='fog', where='valleys', date='1812-09-07', frm='04:00', to='06:00', rise=60, fall=60, strength=1.0,
            text='Утренний туман в низинах и над Колочей; к шести часам он редеет и сходит.',
            timing='С рассветом, около 4 часов (рапорт Кутузова), до шести утра (Ермолов: солнце скрывалось в тумане «до шести часов утра»). Как туман набирался до рассвета и сходил после шести — допущение: за час.')),
        ('smoke-dims-sun', dict(kind='smoke', where='field', date='1812-09-07', frm='07:00', to='17:30', rise=60, fall=75, strength=0.35,
            text='Пороховой дым над полем, местами застилавший солнце.',
            timing='Днём, пока шёл бой. Густоту дыма по часам источники не дают: ровная дымка — допущение.')),
        ('haze-evening-26', dict(kind='haze', where='field', date='1812-09-07', frm='18:45', to='21:00', rise=60, fall=180, strength=0.6,
            text='Вечерняя мгла: туман и пороховой дым ложатся на поле.',
            timing='С заходом солнца (около 18:43 по расчёту) и в темноте: туман окутал поле «вскоре» после взятия курганной батареи (Левенштерн), дым лёг «тяжелым туманом» с «мраком ночи» (Радожицкий). Часы — по расчёту захода.')),
        ('rain-evening-26', dict(kind='rain', where='field', date='1812-09-07', frm='19:30', to='21:00', rise=20, fall=30, strength=0.25,
            text='Вечером накрапывает дождь — так у Толстого; очевидцев пока нет.',
            timing='Вечер после боя (гл. XXXIX); час в романе не назван — допущение.')),
        ('rain-night-24-25', dict(kind='rain', where='field', date='1812-09-06', frm='00:00', to='01:00', rise=20, fall=30, strength=0.3,
            text='Дождь в ночь после Шевардинского боя.',
            timing='«Около 12 часов» ночи после боя 24 августа (Маевский); как долго шёл — допущение.')),
    ],
}
def air_of(battle_id):
    if not os.path.exists(V43) or battle_id not in AIR_SPANS: return []
    reg = json.load(open(V43, encoding='utf-8'))
    eds, recs = reg['editions'], {r['id']: r for r in reg['records']}
    out = []
    for rid, sp in AIR_SPANS[battle_id]:
        r = recs.get(rid)
        if not r: log.append('air %s: not in the register' % rid); continue
        provs = []
        for q in r['sources']:
            e = eds[q['edition']]
            detail = '%s, с. %s: «%s»' % (q['item'], q['page'], q['quote_ru'].strip('«»'))
            pr = cite({'source_type': e['source_type'], 'author_or_institution': e['author_or_institution'], 'title': e['title'],
                       'read_url': e.get('read_url') or '', 'citation_detail': cut(detail, 300), 'flag': q.get('flag', 'S')})
            if pr: provs.append(pr)
        out.append({'id': rid, 'kind': sp['kind'], 'where': sp['where'], 'date': sp['date'], 'from': sp['frm'], 'to': sp['to'], 'rise': sp['rise'], 'fall': sp['fall'],
                    'strength': sp['strength'], 'text': cut(sp['text'], 160), 'timing': cut(sp['timing'], 320), 'evidence': r['evidence'], 'provenance': provs})
    return out
for rec in battles:
    air = air_of(rec['id'])
    if air: rec['atmosphere'] = air

# 2.2 — the literary track: lines of a poem or a novel on a battle's clock, from the v49 register. Literature is not a witness:
# the hour is the editors' choice by the course of the story in the work, and each line says why. Only V and S lines go in.
V49 = os.path.join(ROOT, 'data', 'research', 'v49', 'literature_borodino.json')
def literature_of(battle_id):
    if not os.path.exists(V49): return []
    reg = json.load(open(V49, encoding='utf-8'))
    ed, out = reg['edition'], []
    for r in reg['records']:
        if r['battle'] != battle_id: continue
        if r.get('flag') not in ('V', 'S'): log.append('literature %s: flag %s, left out' % (r['id'], r.get('flag'))); continue
        out.append({'id': r['id'], 'date': r['date'], 'from': r['from'], 'to': r['to'], 'text': r['text'], 'author': ed['author'],
                    'work': ed['work'], 'year': ed['year'], 'timing': cut(r['timing'], 320),
                    'provenance': {'sourceId': ed['sourceId'], 'citationDetail': '%s, с. %s' % (ed['item'], r['page']), 'certainty': r['flag']}})
    return out
for rec in battles:
    lit = literature_of(rec['id'])
    if lit: rec['literature'] = lit

# ───────── v52: battles read off a plan of the time (Smolensk, Moscow) ─────────
# A register in data/research/v52 holds a battle whose places are pixels of a named plan, and the tie of that plan to the ground
# (`tie`: an anchor, the plan's scale and turn). Every record keeps its sources (edition, page, flag) and its evidence label. The
# battle replaces the thinner one of the v40 reading with the same id. While the tie is provisional, every placed text says how far
# a point may be off («погрешность до ~1 км»), and the field draws that circle.
V52 = os.path.join(ROOT, 'data', 'research', 'v52')
def v52_battle(reg):
    import math
    eds, T, b = reg.get('editions_battle') or reg['editions'], reg['tie'], reg['battle']
    R = 6371008.8 * math.pi / 180
    lat0, lng0 = T['anchor_ll']; ax, ay = T['anchor_px']; s = T['scale_m_per_px']; th = math.radians(T.get('turn_deg', 0.0))
    def ll(px):
        dx, dy = (px[0] - ax) * s, (px[1] - ay) * s            # metres east and south on the plan
        e, n = dx * math.cos(th) + dy * math.sin(th), dx * math.sin(th) - dy * math.cos(th)
        return {'lat': round(lat0 + n / R, 6), 'lng': round(lng0 + e / (R * math.cos(math.radians(lat0))), 6)}
    def prov(sources):
        """the first source is the record's; the others are named in its citation"""
        first, rest = sources[0], sources[1:]
        e = eds[first['edition']]
        head = 'с. %s' % first['page'] if first.get('page') else ''          # a web article has no page: its words stand alone
        detail = head + (((': «%s»' if head else '«%s»') % first['quote']) if first.get('quote') else '') + ('; %s' % first['note'] if first.get('note') else '')
        if rest:
            detail += '; также: ' + '; '.join(eds[r['edition']]['author_or_institution'] + (', с. %s' % r['page'] if r.get('page') else '') for r in rest)
        return cite({'source_type': e['source_type'], 'author_or_institution': e['author_or_institution'], 'title': e['title'],
                     'read_url': e.get('read_url', ''), 'citation_detail': cut(detail, 300), 'flag': first.get('flag', 'S')})
    plan_of = lambda key: reg['plans'][key]
    # a record placed off the plan carries its own point (`ll`) and says how it was placed (`placed`)
    pt = lambda q: ll(q['px']) if q.get('px') else {'lat': q['ll'][0], 'lng': q['ll'][1]}
    how = lambda q, extra, read_from=None: cut(q['placed'], 220) if q.get('placed') else placed(extra, read_from)
    def placed(extra=None, read_from=None):
        p = plan_of(read_from or T['plan'])
        head = '%s (%s)' % (p['title'], p['in']) if p.get('in') else p['title']
        return cut('%s%s; %s' % (head, (': ' + extra) if extra else '', T['placed']), 220)
    feats = []
    for f in b['features']:
        r = {'id': f['id'], 'kind': f['kind'], 'name': cut(f['name'], 60), 'placed': how(f, f.get('placed_extra')), 'provenance': prov(f['sources'])}
        if f.get('px') or f.get('ll'): r['point'] = pt(f)
        if f.get('line_px'): r['line'] = [ll(q) for q in f['line_px']]
        if f.get('evidence'): r['evidence'] = f['evidence']
        # a town drawn as its plan draws it, who held it hour by hour, and what happened at the place (the card's first line)
        if f.get('what'): r['what'] = cut(f['what'], 40)
        if f.get('story'): r['told'] = {'text': cut(f['story'], 320), 'provenance': prov(f.get('story_sources') or f['sources'])}
        if f.get('quarters_px'): r['quarters'] = [[ll(q) for q in poly] for poly in f['quarters_px']]
        if f.get('close_km'): r['closeKm'] = f['close_km']
        if f.get('streets_px'): r['streets'] = [[ll(q) for q in ln] for ln in f['streets_px']]
        if f.get('held'):
            r['held'] = []
            for h in f['held']:
                hr = {'time': h['time'], 'side': 'contested' if h['side'] == 'contested' else SIDE.get(h['side'], h['side']), 'provenance': prov(h['sources'])}
                if h.get('time_label'): hr['timeLabel'] = cut(h['time_label'], 80)
                r['held'].append(hr)
        feats.append(r)
    day0 = b['date_ns']
    phases = []
    for ph in b['phases']:
        r = {'time': ph['time'], 'title': cut(ph['title'], 90), 'text': cut(ph['text'], 320), 'evidence': ph.get('evidence', 'mentioned'), 'provenance': prov(ph['sources'])}
        if ph.get('time_label'): r['timeLabel'] = cut(ph['time_label'], 80)
        if ph['date_ns'] != day0: r['date'] = ph['date_ns']
        phases.append(r)
    phases.sort(key=lambda r: (r.get('date', day0), r['time']))
    units = []
    for u in b['units']:
        pos = []
        for q in u['positions']:
            r = {'time': q['time'], 'coord': pt(q), 'state': q['state'], 'placed': how(q, q.get('note'), q.get('plan')), 'evidence': q.get('evidence', 'mentioned'), 'provenance': prov(q['sources'])}
            if q.get('time_label'): r['timeLabel'] = cut(q['time_label'], 80)
            if q['date_ns'] != day0: r['date'] = q['date_ns']
            pos.append(r)
        pos.sort(key=lambda r: (r.get('date', day0), r['time']))
        rec = {'id': u['id'], 'side': SIDE.get(u['side'], 'russia'), 'name': cut(u['name'], 100), 'level': u['level'], 'arm': u['arm'], 'positions': pos}
        if u.get('commander'): rec['commander'] = cut(u['commander'], 80)
        if u.get('unit_id') in unit_ids: rec['unitId'] = u['unit_id']
        if u.get('note'): rec['note'] = cut(u['note'], 240)
        units.append(rec)
    hq = []
    for h in b.get('hq', []):
        r = {'who': h['who'], 'time': h['time'], 'coord': pt(h), 'place': cut(h['place'], 80), 'placed': how(h, h.get('placed_note')),
             'evidence': h.get('evidence', 'mentioned'), 'provenance': prov(h['sources'])}
        if h.get('person_id') in ids: r['personId'] = h['person_id']
        if h['date_ns'] != day0: r['date'] = h['date_ns']
        hq.append(r)
    figs = lambda lst: [{'side': SIDE.get(x['side'], 'russia'), 'men': int(x['men']), 'what': cut(x['what'], 160), 'provenance': prov(x['sources'])} for x in lst]
    air = [{'id': a['id'], 'kind': a['kind'], 'where': a['where'], 'date': a['date'], 'from': a['from'], 'to': a['to'], 'rise': a['rise'], 'fall': a['fall'],
            'strength': a['strength'], 'text': cut(a['text'], 160), 'timing': cut(a['timing'], 320), 'evidence': a['evidence'],
            'provenance': [prov([q]) for q in a['sources']]} for a in b.get('air', [])]
    pts = [q['coord'] for u in units for q in u['positions']] + [f['point'] for f in feats if f.get('point')]
    # B-68: a town drawn by its quarters is on the sheet whole (Moscow's reach 2.3 km round the Kremlin, not cut at the sheet's edge)
    pts += [q for f in feats for poly in f.get('quarters', []) for q in poly]
    c = {'lat': round((min(p['lat'] for p in pts) + max(p['lat'] for p in pts)) / 2, 6), 'lng': round((min(p['lng'] for p in pts) + max(p['lng'] for p in pts)) / 2, 6)}
    k = math.cos(math.radians(c['lat']))
    reach = max([abs(p['lat'] - c['lat']) * 110.6 for p in pts] + [abs(p['lng'] - c['lng']) * 111.3 * k for p in pts] + [2.5])
    rec = {'id': b['id'], 'name': b['name'], 'chapterId': b.get('chapter', b['id']), 'date': {'start': day0, 'precision': 'day', **({'end': b['date_end_ns']} if b.get('date_end_ns') else {})},
           'centre': c, 'extentKm': round(min(30, max(6, reach * 2 + 1.2)), 1), 'features': feats, 'phases': phases, 'units': units, 'hq': hq,
           'strengths': figs(b.get('strengths', [])), 'losses': figs(b.get('losses', [])), 'method': cut(b.get('method') or reg['rules'], 600),
           'provenance': [phases[0]['provenance']]}
    if air: rec['atmosphere'] = air
    return rec
if os.path.isdir(V52):
    for name in sorted(os.listdir(V52)):
        if not name.endswith('.json'): continue
        reg = json.load(open(os.path.join(V52, name), encoding='utf-8'))
        if 'battle' not in reg or 'tie' not in reg: continue
        rec = v52_battle(reg)
        battles = [x for x in battles if x['id'] != rec['id']] + [rec]
        log.append('v52 %s: %d units, %d phases, %d features from %s' % (rec['id'], len(rec['units']), len(rec['phases']), len(rec['features']), name))

# ───────── v53: the battles read off the plans of Bogdanovich's history; the sides' plans and the outcomes ─────────
# data/research/v53/<battle>_1812.json has the v52 shape (plans, tie, battle): the places are pixels of the plan bound into the
# volume, tied for now by the package's reference point of the place (±1 km, said in every record). plans_1812.json adds to
# battles already in the package the phases «Замысел …» and «Итог …» that «Тактика сверху» (chrono/src/core/tactics.ts) reads —
# each an ordinary phase with its edition, page, flag and evidence label.
V53 = os.path.join(ROOT, 'data', 'research', 'v53')
if os.path.isdir(V53):
    for name in sorted(os.listdir(V53)):
        if not name.endswith('.json'): continue
        reg = json.load(open(os.path.join(V53, name), encoding='utf-8'))
        if 'battle' in reg and 'tie' in reg:
            rec = v52_battle(reg)
            battles = [x for x in battles if x['id'] != rec['id']] + [rec]
            log.append('v53 %s: %d units, %d phases, %d features from %s' % (rec['id'], len(rec['units']), len(rec['phases']), len(rec['features']), name))
    for name in sorted(os.listdir(V53)):
        reg = json.load(open(os.path.join(V53, name), encoding='utf-8')) if name.endswith('.json') else {}
        for ph in reg.get('phases', []):
            b = next((x for x in battles if x['id'] == ph['battle']), None)
            if not b: log.append('v53 phase for an unknown battle: %s' % ph['battle']); continue
            first, e = ph['sources'][0], reg['editions'][ph['sources'][0]['edition']]
            detail = 'с. %s' % first['page'] + (': «%s»' % first['quote'] if first.get('quote') else '') + ('; %s' % first['note'] if first.get('note') else '')
            if ph['sources'][1:]: detail += '; также: ' + '; '.join('%s, с. %s' % (reg['editions'][r['edition']]['author_or_institution'], r['page']) for r in ph['sources'][1:])
            r = {'time': ph['time'], 'title': cut(ph['title'], 90), 'text': cut(ph['text'], 320), 'evidence': ph.get('evidence', 'mentioned'),
                 'provenance': cite({'source_type': e['source_type'], 'author_or_institution': e['author_or_institution'], 'title': e['title'], 'read_url': e.get('read_url', ''), 'citation_detail': cut(detail, 300), 'flag': first.get('flag', 'S')})}
            if ph.get('time_label'): r['timeLabel'] = cut(ph['time_label'], 80)
            if ph['date_ns'] != b['date']['start']: r['date'] = ph['date_ns']
            b['phases'] = sorted([x for x in b['phases'] if x['title'] != r['title']] + [r], key=lambda x: (x.get('date', b['date']['start']), x['time']))

# ───────── v57: the capitals on the ground — Petersburg by the plan of 1776 tied to the relief (tools/tie_petersburg.py) ─────────
# data/research/v57/<city>_1812.json has the v52 shape (plans, tie, battle): a city at the eve of the war, not a battle; its places
# are the plan's legend, its phases the cartridge's sourced records of the city.
V57 = os.path.join(ROOT, 'data', 'research', 'v57')
if os.path.isdir(V57):
    for name in sorted(os.listdir(V57)):
        if not name.endswith('_1812.json'): continue
        reg = json.load(open(os.path.join(V57, name), encoding='utf-8'))
        if not reg.get('battle') or not reg.get('tie'): continue
        rec = v52_battle(reg)
        battles = [x for x in battles if x['id'] != rec['id']] + [rec]
        log.append('v57 %s: %d phases, %d features from %s' % (rec['id'], len(rec['phases']), len(rec['features']), name))

# ───────── v63: Paris on one ground at two moments — 14 July 1789 (the Bastille, the chapter «Корни») and 30–31 March 1814 (the chapter
# «Париж»): data/research/v63/paris_<year>.json, the v52 shape, one plan of 1705 tied by the Seine (tools/tie_paris.py) ─────────
V63 = os.path.join(ROOT, 'data', 'research', 'v63')
if os.path.isdir(V63):
    for name in sorted(os.listdir(V63)):
        if not name.endswith('.json'): continue
        reg = json.load(open(os.path.join(V63, name), encoding='utf-8'))
        if not reg.get('battle') or not reg.get('tie'): continue
        rec = v52_battle(reg)
        battles = [x for x in battles if x['id'] != rec['id']] + [rec]
        log.append('v63 %s: %d phases, %d features from %s' % (rec['id'], len(rec['phases']), len(rec['features']), name))

# ───────── v80: a bridge of the field and the hour it was taken up (schema 2.9, BOARD L-74) ─────────
# data/research/v80/borodino_bridges_1812.json: a bridge read with its hours (BOARD C-18) and, under `feature`, the place it makes on
# the battle's sheet. The edition is one the library already holds, named by its id.
_v80 = json.load(open(os.path.join(ROOT, 'data', 'research', 'v80', 'borodino_bridges_1812.json'), encoding='utf-8'))
for _q in _v80['bridges']:
    _f = _q.get('feature')
    if not _f: continue
    _src = _v80['edition']['id']
    if _src not in library: raise SystemExit('v80: no edition %s in the library' % _src)
    _pr = lambda c: {'sourceId': _src, 'citationDetail': cut(c, 300), 'certainty': 'S'}
    _g = _f['gone']
    _rec = next(x for x in battles if x['id'] == _f['battle'])
    _rec['features'].append({'id': _f['id'], 'kind': _f['kind'], 'name': _f['name'], 'placed': cut(_f['placed'], 200), 'provenance': _pr(_f['cite']), 'point': {'lat': _f['point'][0], 'lng': _f['point'][1]},
                             'evidence': _f['evidence'], 'told': {'text': cut(_f['story'], 320), 'provenance': _pr(_f['story_cite'])},
                             'gone': {'time': _g['time'], 'timeLabel': cut(_g['time_label'], 120), 'what': cut(_g['what'], 80), 'evidence': _g['evidence'], 'provenance': _pr(_g['cite'])}})
    log.append('v80 %s: %s, gone from %s' % (_f['battle'], _f['id'], _g['time']))

for ev in chronicle:
    if any(b['id'] == ev['id'] for b in battles): ev['battleId'] = ev['id']

# the screen's own words (data/research/v72/screen_ru.json, tools/screen_1812.py): history in Russian, the reading notes off the screen
_spec = __import__('importlib.util').util.spec_from_file_location('screen_1812', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'screen_1812.py'))
SCREEN = __import__('importlib.util').util.module_from_spec(_spec); _spec.loader.exec_module(SCREEN)
# data/research/v75: a battle's phases read anew in a Russian edition replace the phases the first rounds put together (Maloyaroslavets:
# Bogdanovich vol. 3 in place of a back-translation from an English page). Every phase keeps its page.
for _f in sorted(glob.glob(os.path.join(ROOT, 'data', 'research', 'v75', '*.json'))):
    _r = json.load(open(_f, encoding='utf-8'))
    EDS.update(_r.get('editions', {}))
    for _bid, _b in _r.get('battles', {}).items():
        _rec = next((x for x in battles if x['id'] == _bid), None)
        if _rec is None: raise SystemExit('v75: no battle %s' % _bid)
        _ph = []
        for q in _b['phases']:
            ph = {'time': q['time'], 'title': q['title'], 'text': cut(q['text'], 600), 'provenance': cite53(q['sources']), 'timeLabel': q['timeLabel']}
            if q.get('date'): ph['date'] = q['date']
            _ph.append(ph)
        _rec['phases'] = _ph
        log.append('v75 %s: %d phases from %s' % (_bid, len(_ph), os.path.basename(_f)))
for _kind, _list in (('chronicle', chronicle), ('people', people), ('equipment', equipment), ('uniforms', uniforms), ('arms', arms), ('battles', battles), ('forces', forces)):
    log.append('screen words over %s: %d' % (_kind, SCREEN.apply(_kind, _list)))
log.append('screen spelling over columns: %d' % SCREEN.spaced(columns))

def save(name, value):
    with open(os.path.join(ERA, name), 'w', encoding='utf-8') as f:
        json.dump(value, f, ensure_ascii=False, indent=1); f.write('\n')
# One address, one record (C-8). The rounds of research named the same edition in different words and so made several records for one
# address; here they become one. A record another file of the cartridge cites by id keeps its id; one of the hand, frame or lessons
# libraries is used instead of a copy here.
OWN = {'depth.sources.generated.json', 'people.generated.json', 'forces.generated.json', 'arms.generated.json', 'equipment.generated.json',
       'uniforms.generated.json', 'battles.generated.json', 'chronicle.generated.json', 'columns.generated.json', 'people.stops.generated.json',
       'finds.generated.json'}
EXT = set()
for _p in glob.glob(os.path.join(ERA, '*.json')) + glob.glob(os.path.join(ERA, 'chapters', '*.json')):
    if os.path.basename(_p) in OWN: continue
    EXT.update(re.findall(r'"sourceId":\s*"([^"]+)"', open(_p, encoding='utf-8').read()))
canon, merged = {}, {}
for sid in sorted(library):
    u = (library[sid].get('url') or '').rstrip('/')
    if not u: continue
    if u in KNOWN and sid not in EXT: merged[sid] = KNOWN[u]; continue
    first = canon.get(u)
    if first is None or (first not in EXT and sid in EXT): canon[u] = sid
for sid in sorted(library):
    u = (library[sid].get('url') or '').rstrip('/')
    if sid in merged or not u: continue
    if canon[u] != sid and sid not in EXT: merged[sid] = canon[u]
def remap(x):
    if isinstance(x, dict):
        if isinstance(x.get('sourceId'), str) and x['sourceId'] in merged: x['sourceId'] = merged[x['sourceId']]
        for v in x.values(): remap(v)
    elif isinstance(x, list):
        for v in x: remap(v)
for _v in (people, forces, arms, equipment, uniforms, battles, chronicle, columns): remap(_v)
for sid in merged:
    keep = library.get(merged[sid])
    if keep is not None and 'year' not in keep and 'year' in library[sid]: keep['year'] = library[sid]['year']
    del library[sid]
log.append('one address, one record: %d copies merged' % len(merged))
save('depth.sources.generated.json', retype(sorted(library.values(), key=lambda s: s['id'])))
save('people.generated.json', people); save('forces.generated.json', forces); save('arms.generated.json', arms)
save('equipment.generated.json', equipment); save('uniforms.generated.json', uniforms); save('battles.generated.json', battles)
save('chronicle.generated.json', chronicle); save('columns.generated.json', columns)
print('people %d (routes %d, stops %d) · forces %d · columns %d · chronicle %d · arms %d · weapons %d · uniforms %d · battles %d · sources %d' % (
    len(people), sum(1 for p in people if p.get('stops')), sum(len(p.get('stops', [])) for p in people), len(forces), len(columns), len(chronicle),
    len(arms), len(equipment), len(uniforms), len(battles), len(library)))
for line in log[:40]: print('  ·', line)
hosts = sorted({host_of(s['url']) for s in library.values() if s.get('url')})
print('hosts:', ', '.join(hosts))

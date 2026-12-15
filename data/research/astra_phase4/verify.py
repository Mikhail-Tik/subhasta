#!/usr/bin/env python3
"""Offline semantic checks across Phase 4 packages (Python 3.9+, no dependencies).

python3 verify.py            Final gate. Nonzero exit on any failure.
python3 verify.py --draft    List domains and pre-1918 NS-only dates for review.
                             Omit missing packages and postpone external links.
The URL check is structural and compares exact hosts with an editorial list.
It does not assert availability or certify the contents of a remote page.
"""
import argparse
import csv
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path
import json
import math
import re
import sys
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
MODULES = ('art', 'collectors', 'science', 'letters', 'state', 'institutions', 'sandbox_primitives',
           'exam_mappings', 'exam_quests', 'city_walks', 'painting_evidence',
           'regions',
           'regional_alignment',
           'museum_trails', 'dillon', 'source_duels', 'museum_catalogue')
KINDS = ('sources', 'actors', 'artifacts', 'places', 'events', 'institutions',
         'provenance_trails', 'walking_routes', 'mappings', 'duels', 'quest_hooks', 'catalogue')
ROLES = {'artist', 'patron', 'scientist', 'explorer', 'writer', 'composer',
         'theatre', 'statesman', 'other'}
POINTS = ('places', 'institutions')
ROUTES = ('provenance_trails', 'walking_routes', 'quest_hooks')
IDENTIFIER_TYPES = {'inventory', 'accession', 'shelfmark', 'archival-reference',
                    'museum-number', 'collection-reference', 'group'}


def reject_constant(s):
    raise ValueError(f'not a JSON number: {s}')


def unique_keys(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f'duplicate JSON key {key!r}')
        result[key] = value
    return result


def nonempty(v):
    return isinstance(v, str) and bool(v.strip())


def integer(v, hi=9999):
    return type(v) is int and 1 <= v <= hi


def iso(s):
    return isinstance(s, str) and re.fullmatch(r'[0-9]{4}-[0-9]{2}-[0-9]{2}', s)


def julian_to_ns(s):
    """Integer Julian day number -> proleptic Gregorian ordinal. Includes Julian leap days."""
    if not iso(s):
        raise ValueError('OS date must use YYYY-MM-DD')
    y, m, d = map(int, s.split('-'))
    days = [31, 28 + int(y % 4 == 0), 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    if y < 1 or m not in range(1, 13) or not 1 <= d <= days[m - 1]:
        raise ValueError('invalid Julian day')
    a = (14 - m) // 12
    yp = y + 4800 - a
    mp = m + 12 * a - 3
    jdn = d + (153 * mp + 2) // 5 + 365 * yp + yp // 4 - 32083
    return date.fromordinal(jdn - 1721425).isoformat()


def calendar_check(t):
    if not isinstance(t, dict):
        raise ValueError('date must be an object')
    if 'ns' in t:
        if set(t) - {'ns', 'os'} or not iso(t['ns']):
            raise ValueError('use ns YYYY-MM-DD with optional os')
        day = date.fromisoformat(t['ns'])
        if 'os' in t:
            converted = julian_to_ns(t['os'])
            if converted != t['ns']:
                raise ValueError('inconsistent pair, expected NS ' + converted)
        return day.year, day.year
    if set(t) - {'year', 'endYear', 'month'} or not integer(t.get('year')):
        raise ValueError('invalid year or mixed calendar fields')
    start, end = t['year'], t.get('endYear', t['year'])
    if 'month' in t and (not integer(t['month'], 12) or 'endYear' in t):
        raise ValueError('invalid month or mixed precision')
    if not integer(end) or end < start:
        raise ValueError('invalid range')
    return start, end


def hostname(url):
    if not nonempty(url) or re.search(r'[\x00-\x20\\\x7f]|%(?![a-fA-F0-9]{2})', url):
        raise ValueError('URL missing or malformed')
    parts = urlsplit(url)
    if parts.scheme != 'https' or not parts.hostname or '@' in parts.netloc or ':' in parts.netloc:
        raise ValueError('expected HTTPS without credentials or port')
    host = parts.hostname.encode('idna').decode('ascii').lower()
    labels = host.split('.')
    if (len(labels) < 2 or len(host) > 253 or labels[-1].isdigit()
            or any(not re.fullmatch(r'[a-z0-9](?:[-a-z0-9]{0,61}[a-z0-9])?', label)
                   for label in labels)):
        raise ValueError('invalid public DNS name')
    blocked = ('academic.ru', 'livejournal.com', 'dzen.ru', 'zen.yandex.ru', 'pikabu.ru',
               'otvet.mail.ru', 'znanija.com', 'studfile.net', 'studopedia.ru', 'referat.ru',
               'allbest.ru', 'infourok.ru', 'quora.com', 'reddit.com', 'citaty.info',
               'quotefancy.com', 'goodreads.com', 'brainyquote.com', 'quotepark.com',
               'fandom.com', 'localhost')
    if ('wiki' in host or 'wiktionary' in host
            or any(host == h or host.endswith('.' + h) for h in blocked)):
        raise ValueError('editorially excluded domain')
    return host


def reviewed(name):
    path = HERE / name
    if not path.is_file():
        return set()
    lines = (line.partition('#')[0].strip() for line in path.read_text('utf-8').splitlines())
    return {line for line in lines if line}


class Gate:
    def __init__(self, draft):
        self.draft = draft
        self.errors = []
        self.records = {}
        self.kinds = {}
        self.hosts = set()
        self.western = set()
        self.urls = set()
        self.inventory = {}
        self.evidence = []
        self.packs = {}
        self.trails = defaultdict(list)
        self.grades = Counter()
        self.geo_grades = Counter()
        self.counts = Counter()

    def fail(self, key, message):
        self.errors.append(f'{key}: {message}')

    def load(self):
        for module in MODULES:
            path = HERE / (module + '.json')
            if self.draft and not path.exists():
                continue
            try:
                pack = json.loads(path.read_text('utf-8'), object_pairs_hook=unique_keys,
                                  parse_constant=reject_constant)
            except (ValueError, OSError) as e:
                self.fail(module, str(e))
                continue
            if not isinstance(pack, dict) or pack.get('version') != '1.0' or pack.get('module') != module:
                self.fail(module, 'wrong module, package format or version')
                continue
            self.packs[module] = pack
            self.evidence.extend(pack.get('evidence', []))
            if 'sources' not in pack:
                self.fail(module, 'missing sources array')
            for kind in KINDS:
                rows = pack.get(kind, [])
                if not isinstance(rows, list):
                    self.fail(module, kind + ' must be an array')
                    continue
                for i, row in enumerate(rows):
                    key = row.get('id') if isinstance(row, dict) else None
                    if isinstance(row, dict) and 'verificationScope' in row:
                        self.fail(key or f'{module}.{kind}[{i}]',
                                  'use bilingual verifiedScope, not verificationScope')
                    if not nonempty(key) or not re.fullmatch(r'[a-z][a-z0-9]*(?:-[a-z0-9]+)+', key):
                        self.fail(f'{module}.{kind}[{i}]', 'invalid id')
                    elif key in self.records:
                        self.fail(key, 'duplicate id')
                    else:
                        self.records[key], self.kinds[key] = row, kind

    def ref(self, key, target, kinds):
        if not nonempty(target):
            self.fail(key, 'invalid reference')
        elif target not in self.records:
            if not self.draft:
                self.fail(key, 'unresolved reference ' + target)
        elif self.kinds[target] not in kinds:
            self.fail(key, 'wrong reference type for ' + target)

    def refs(self, key, row, field, required=False):
        ids = row.get(field)
        if not isinstance(ids, list) or (required and not ids):
            self.fail(key, 'invalid or missing ' + field)
            return
        seen = set()
        for target in ids:
            self.ref(key, target, ('sources',) if field == 'sources' else KINDS[1:])
            if nonempty(target):
                if target == key or target in seen:
                    self.fail(key, 'self-reference or duplicate in ' + field + ' ' + target)
                seen.add(target)

    def local(self, key, row, *fields):
        for field in fields:
            pair = row.get(field)
            if not isinstance(pair, dict) or not all(nonempty(pair.get(lang)) for lang in ('ru', 'en')):
                self.fail(key, 'missing RU or EN for ' + field)

    def when(self, key, row):
        if 'date' not in row:
            return None
        t = row['date']
        try:
            span = calendar_check(t)
        except ValueError as e:
            self.fail(key, f'{t}: {e}')
            return None
        if 'os' in t:
            if t['ns'] < '1582-10-15':
                self.counts['proleptic'] += 1
            self.counts['dual'] += 1
        elif 'ns' in t:
            self.counts['ns'] += 1
            if t['ns'] < '1918-02-14':
                self.western.add(key + ' ' + t['ns'])
        else:
            self.counts['partial'] += 1
        return span

    def check_source(self, key, row):
        if not all(nonempty(row.get(k)) for k in ('title', 'locator')):
            self.fail(key, 'missing bibliographic title or locator')
        try:
            note = str(row.get('title')) + ' ' + str(row.get('locator'))
            if re.search('википеди|викитек|викицитат|wikipedia|wikisource|wikiquote|wikimedia|fandom',
                         note, re.I):
                self.fail(key, 'editorially excluded source')
            self.hosts.add(hostname(row.get('url')))
            self.urls.add(row['url'])
        except ValueError as e:
            self.fail(key, str(e))

    def point(self, key, row):
        g = row.get('geo')
        if not isinstance(g, dict) or not nonempty(row.get('address')):
            self.fail(key, 'missing geo or address')
            return
        if g.get('source') is not None:
            self.ref(key, g['source'], ('sources',))
            if g['source'] not in row.get('sources', []):
                self.fail(key, 'coordinate reference missing from sources')
        for field, limit in [('lat', 90), ('lon', 180)]:
            value = g.get(field)
            if type(value) not in (float, int) or not -limit <= value <= limit:
                self.fail(key, 'invalid ' + field)
        if g.get('lat') == 0 == g.get('lon'):
            self.fail(key, 'possible null island placeholder')
        if g.get('precision') not in ('building', 'site', 'city', 'region', 'sea'):
            self.fail(key, 'invalid spatial precision')
        if g.get('grade') not in ('V', 'S', 'U'):
            self.fail(key, 'invalid spatial grade')
        else:
            self.geo_grades[g['grade']] += 1

    def card(self, key, row, step=False):
        self.local(key, row, 'title', 'text')
        grade = row.get('grade')
        if grade not in ('V', 'S', 'U'):
            self.fail(key, 'invalid grade')
        elif not step:
            self.grades[grade] += 1
        self.refs(key, row, 'sources', required=grade != 'U')
        if not step or 'links' in row:
            self.refs(key, row, 'links')
        return self.when(key, row)

    def details(self, key, row):
        if row.get('place') is not None:
            self.ref(key, row['place'], POINTS)
        if row.get('custodian') is not None:
            self.ref(key, row['custodian'], ('institutions',))
        display = row.get('display')
        if isinstance(display, dict):
            if display.get('place') is not None:
                self.ref(key, display['place'], POINTS)
            if display.get('room') or display.get('sources'):
                self.refs(key + '.display', display, 'sources', required=True)
            if display.get('live') is True:
                self.fail(key, 'catalogue room is not a live location')
            self.when(key + '.display', display)
        tx = row.get('transaction')
        if isinstance(tx, dict) and isinstance(tx.get('valuesForReview'), list):
            for i, entry in enumerate(tx['valuesForReview']):
                if not isinstance(entry, dict):
                    self.fail(key, 'invalid price record')
                    continue
                path = f'{key}.value{i}'
                self.refs(path, entry, 'sources', required=True)
                self.when(path, entry)
            if tx.get('publishAsPrice') and tx.get('settledAmount') is None:
                self.fail(key, 'unresolved price marked publishable')

    def artifact(self, key, row):
        inventory, holder, cat = (row.get(x) for x in ('inventory', 'holder', 'catalog'))
        if 'dimensionsCm' in row:
            dims = row['dimensionsCm']
            if (not isinstance(dims, dict)
                    or not {'height', 'width'} <= dims.keys() <= {'height', 'width', 'depth'}
                    or not all(type(n) in (float, int) and 0 < n < math.inf for n in dims.values())):
                self.fail(key, 'dimensionsCm needs positive numeric axes in centimetres')
            elif not nonempty(cat) or cat not in (row.get('sources') or []):
                self.fail(key, 'dimensionsCm needs a cited catalogue')
            else:
                self.counts['measured_objects'] += 1
        if 'inventoryKind' in row:
            self.fail(key, 'use identifierType instead of inventoryKind')
        if row.get('identifierType') is not None and row['identifierType'] not in IDENTIFIER_TYPES:
            self.fail(key, 'unexpected identifier type')
        if holder is not None:
            self.ref(key, holder, ('institutions',))
        if cat is not None:
            self.ref(key, cat, ('sources',))
        if row.get('creation') is not None:
            self.ref(key, row['creation'], POINTS)
        if inventory is not None:
            if not nonempty(inventory) or not re.search(r'\d', inventory):
                self.fail(key, 'inventory must be a non-placeholder string including a digit')
            elif nonempty(holder):
                sig = (holder, re.sub(r'[\s‐‑‒–—-]', '', inventory.casefold()))
                if sig in self.inventory:
                    self.fail(key, 'inventory collision with ' + self.inventory[sig])
                self.inventory[sig] = key
        if row.get('medium') not in ('painting', 'sculpture'):
            return
        if not all(nonempty(s) for s in (inventory, holder, cat)):
            self.counts['artworks_without_full_id'] += 1
            if row.get('grade') == 'V':
                self.fail(key, 'V artwork requires holder, inventory, and catalogue source')
        if not nonempty(row.get('creation')):
            self.counts['artworks_without_creation'] += 1
        if row.get('grade') == 'V' and nonempty(cat) and cat in self.records:
            try:
                link = self.records[cat].get('url')
                if not nonempty(link):
                    raise ValueError('expected catalogue URL')
                parts = urlsplit(link)
                if parts.path in ('', '/') and not parts.query:
                    self.fail(key, 'catalogue is a homepage')
            except ValueError as e:
                self.fail(key, str(e))

    def route(self, key, row, kind):
        if kind == 'provenance_trails':
            artifact = row.get('artifact')
            self.ref(key, artifact, ('artifacts',))
            if nonempty(artifact):
                self.trails[artifact].append(key)
        if kind == 'quest_hooks':
            if not integer(row.get('minutes')):
                self.fail(key, 'expected estimated duration in whole minutes')
            if row.get('grade') != 'U':
                self.fail(key, 'teacher-authored quests are U')
            if 'outcome' in row:
                self.local(key, row, 'outcome')
        if kind == 'walking_routes' and row.get('mode') not in ('walk', 'voyage', 'journey'):
            self.fail(key, 'unknown route mode')
        steps = row.get('steps')
        if not isinstance(steps, list) or len(steps) < 2:
            self.fail(key, 'expected at least two steps')
            return
        last = 0
        for i, step in enumerate(steps, 1):
            path = f'{key}.{i}'
            if not isinstance(step, dict):
                self.fail(path, 'step must be an object')
                continue
            if kind == 'quest_hooks':
                self.local(path, step, 'prompt', 'answer')
                self.ref(path, step.get('target'), KINDS[1:-1])
                self.refs(path, step, 'sources', required=True)
                self.when(path, step)
            else:
                if 'place' not in step:
                    self.fail(path, 'place must be present, null allowed')
                elif step['place'] is not None:
                    self.ref(path, step['place'], POINTS)
                span = self.card(path, step, step=True)
                if span and kind == 'provenance_trails':
                    if span[1] < last:
                        self.fail(path, 'provenance out of order')
                    last = max(last, span[0])

    def expansion(self):
        duels = self.packs.get('source_duels', {}).get('duels', [])
        if not self.draft and {d.get('decade') for d in duels} != set(range(1801, 1901, 10)):
            self.fail('duels', 'missing or invalid decade')
        if not self.draft and {d.get('decade') for d in duels if d.get('relation') == 'contradiction'} != set(range(1801, 1901, 10)):
            self.fail('duels', 'each decade must retain at least one explicit conflict')
        for d in duels:
            key = d['id']
            self.local(key, d, 'prompt', 'answer', 'limit')
            if 'date' not in d:
                self.fail(key, 'undated event')
                continue
            yr = d['date'].get('year') or int(d['date']['ns'][:4])
            if not d['decade'] <= yr < d['decade']+10:
                self.fail(key, 'event outside assigned decade')
            for role in ('official', 'witness'):
                side = d.get(role, {})
                self.local(key+'.'+role, side, 'title', 'text')
                self.refs(key+'.'+role, side, 'sources', required=True)
                self.when(key+'.'+role, side)
            if set(d['official']['sources']) == set(d['witness']['sources']):
                self.fail(key, 'separate testimony references required')
        ids = set()
        for entry in self.evidence:
            obj, trail = entry.get('artifact'), entry.get('trail')
            self.ref('evidence', obj, ('artifacts',))
            self.ref('evidence', trail, ('provenance_trails',))
            if obj in ids or (trail in self.records and self.records[trail].get('artifact') != obj):
                self.fail(obj, 'duplicate or incorrect evidence chain')
            ids.add(obj)
            self.refs(obj, entry, 'sources', required=True)
            self.local(obj, entry, 'gap', 'text')
        self.counts['painting_reviews'] = len(ids)
        paintings = {k for k, o in self.records.items() if self.kinds[k] == 'artifacts' and o.get('medium') == 'painting'}
        if not self.draft and not paintings <= ids:
            self.fail('evidence', 'missing reviews ' + str(sorted(paintings - ids)))
        subjects = self.packs.get('exam_mappings', {}).get('mappings', [])
        if not self.draft and {m.get('exam') for m in subjects} != {'ege', 'oge', 'vpr'}:
            self.fail('exam_mappings', 'missing exam authority')
        for m in subjects:
            if not m.get('links') or not m.get('sources'):
                self.fail(m['id'], 'exam mapping requires a target and a source')
        quests = self.packs.get('exam_quests', {}).get('quest_hooks', [])
        self.counts['forensics'] = len(quests)
        for lang in ['ru', 'en']:
            titles = [q['title'][lang].casefold().strip() for q in quests]
            if len(titles) != len(set(titles)):
                self.fail('exam_quests', 'duplicate investigation title in '+lang)
        for q in quests:
            k = q['id']
            if sum(s.get('minutes', 0) for s in q['steps']) != q.get('minutes'):
                self.fail(k, 'step minutes differ from duration')
            for i, step in enumerate(q['steps']):
                if i == 0 or 'choices' in step:
                    choices, correct = step.get('choices', []), step.get('correct')
                    if len(choices) != 3 or type(correct) != int or correct not in range(3):
                        self.fail(k, 'three options and a zero-based key required')
                    for lang in ['ru', 'en']:
                        if len({v.get(lang, '').strip().casefold() for v in choices}) != 3:
                            self.fail(k, 'repeated choice in '+lang)
        walks = self.packs.get('city_walks', {}).get('walking_routes', [])
        if not self.draft and Counter(x.get('city') for x in walks) != {'moscow':5, 'petersburg':5}:
            self.fail('city_walks', 'expected five routes per city')
        for w in walks:
            self.ref(w['id'], w.get('exhibit'), ('artifacts',))
            self.refs(w['id'], {'sources':w.get('pastSources')}, 'sources', required=True)
            if any(not s.get('place') for s in w['steps']):
                self.fail(w['id'], 'walking stop missing from map')
        self.counts['city_walks'] = len(walks)
        for walk in walks + self.packs.get('regions', {}).get('walking_routes', []):
            if not integer(walk.get('minutes')) or sum(s.get('minutes', 0) for s in walk['steps']) != walk.get('minutes'):
                self.fail(walk['id'], 'walk duration must equal its steps')
            for s in walk['steps']:
                self.local(walk['id'], s, 'prompt', 'answer')
                if not s.get('sources') or not s.get('place'):
                    self.fail(walk['id'], 'guided stop requires its own source and location')
        regional = self.packs.get('regional_alignment',{}).get('mappings',[])
        routes = self.packs.get('regions',{}).get('walking_routes',[])
        if not self.draft:
            for walk in routes:
                paired = {m['exam'] for m in regional if walk['id'] in m['links'] and m['skill']==walk['skill']}
                if paired != {'ege','oge'}:
                    self.fail(walk['id'], 'missing regional alignment for EGE or OGE')

    def check_inventory(self):
        seen = set()
        try:
            with (HERE / 'review-inventory.tsv').open(encoding='utf-8') as f:
                for row in csv.DictReader(f, delimiter='\t'):
                    key = row['id']
                    if key in seen or self.kinds.get(key) not in ('artifacts', 'catalogue'):
                        self.fail(key, 'duplicate or unresolved inventory review')
                    if not nonempty(row['locator']):
                        self.fail(key, 'missing review locator')
                    seen.add(key)
                    self.hosts.add(hostname(row['review_url']))
                    if self.records.get(key, {}).get('inventory') != row['inventory']:
                        self.fail(key, 'inventory differs from independent review')
                    else:
                        self.counts['inventories_reviewed'] += 1
        except (KeyError, ValueError, OSError, csv.Error) as e:
            self.fail('review-inventory.tsv', str(e))
        for key, card in self.records.items():
            if (self.kinds[key] in ('artifacts', 'catalogue') and nonempty(card.get('inventory'))
                    and key not in seen):
                self.fail(key, 'inventory not yet reviewed')

    def check_snapshot(self):
        seen_urls, seen_ids = set(), set()
        statuses = Counter()
        try:
            with (HERE / 'review-links.tsv').open(encoding='utf-8') as f:
                for row in csv.DictReader(f, delimiter='\t'):
                    link = row['url']
                    if not nonempty(link) or link in seen_urls:
                        self.fail('review-links.tsv', 'missing or duplicate URL')
                    seen_urls.add(link)
                    status = row['status']
                    if status not in ('opened', 'indexed', 'pdf', 'manual', 'variant'):
                        self.fail('review-links.tsv', 'invalid review status')
                    statuses[status] += 1
                    for key in (row['source_ids'] or '').split(','):
                        if key in seen_ids or self.kinds.get(key) != 'sources':
                            self.fail(key, 'duplicate or unknown source in review-links.tsv')
                        elif self.records[key]['url'] != link:
                            self.fail(key, 'source URL has changed since review')
                        seen_ids.add(key)
        except (KeyError, ValueError, OSError, csv.Error) as e:
            self.fail('review-links.tsv', str(e))
        for key, kind in self.kinds.items():
            if kind == 'sources' and key not in seen_ids:
                self.fail(key, 'source URL missing from review-links.tsv')
        self.counts['manual_links'] = statuses['manual']

    def run(self):
        self.load()
        kind_counts = Counter(self.kinds.values())
        for key, row in self.records.items():
            kind = self.kinds[key]
            if kind == 'sources':
                self.check_source(key, row)
                continue
            self.card(key, row)
            self.details(key, row)
            if kind == 'actors' and not (nonempty(row.get('role')) and row['role'] in ROLES):
                self.fail(key, 'unexpected role')
            if kind in POINTS:
                self.point(key, row)
            if kind in ('artifacts', 'catalogue'):
                self.artifact(key, row)
            if kind == 'catalogue':
                if not row.get('holder') or not row.get('catalog') or row['catalog'] not in row.get('sources', []):
                    self.fail(key, 'catalogue entry requires a holder and cited catalogue')
                if not row.get('inventory') and not (row.get('manufacturerNumber') and row.get('grade') == 'S'):
                    self.fail(key, 'record the unresolved factory mark separately')
            if kind in ROUTES:
                self.route(key, row, kind)
        self.expansion()
        if not self.draft:
            plans = self.packs.get('museum_catalogue', {}).get('visits', [])
            venues = {k for k, v in self.kinds.items() if v == 'institutions'}
            if len(venues) < 75 or Counter(p['institution'] for p in plans) != Counter(venues):
                self.fail('visits', 'one visit required per institution')
            for plan in plans:
                k, focus, peer = (plan[f] for f in ('institution','focus','peer'))
                self.local(k, plan, 'prompt')
                self.ref(k, peer, ('institutions',))
                self.ref(k, plan.get('start'), POINTS)
                if plan.get('start') == k:
                    self.fail(k, 'two distinct local anchors required')
                self.ref(k, focus, ('artifacts', 'catalogue'))
                holder = self.records.get(focus, {}).get('holder')
                if (k == peer or self.kinds.get(holder) != 'institutions'
                        or (holder != k and holder == peer)):
                    self.fail(k, 'incorrect visit target')
        if self.draft:
            for host in sorted(self.hosts):
                print('HOST', host)
            for item in sorted(self.western):
                print('NS', item)
        else:
            self.check_inventory()
            self.check_snapshot()
            for missing in sorted(self.hosts - reviewed('review-hosts.txt')):
                self.fail('host', 'needs review ' + missing)
            for missing in sorted(self.western - reviewed('review-calendar.txt')):
                self.fail('calendar', 'check if OS is missing for ' + missing)
            if kind_counts['institutions'] < 25:
                self.fail('institutions', 'fewer than 25')
            if kind_counts['quest_hooks'] < 10:
                self.fail('quest_hooks', 'fewer than 10')
            for key, row in self.records.items():
                if (self.kinds[key] == 'artifacts' and row.get('medium') == 'painting'
                        and key not in self.trails):
                    self.fail(key, 'painting without trail')
        for msg in self.errors:
            print('ERROR', msg, file=sys.stderr)
        print(json.dumps({
            'draft': self.draft, 'errors': len(self.errors), 'records': dict(kind_counts),
            'grades': dict(self.grades), 'coordinates': dict(self.geo_grades),
            'hosts': len(self.hosts), 'urls': len(self.urls),
            'inventories_with_holder': len(self.inventory), **self.counts,
        }, sort_keys=True))
        return int(bool(self.errors))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--draft', action='store_true', help='report-only incomplete package review')
    sys.exit(Gate(parser.parse_args().draft).run())

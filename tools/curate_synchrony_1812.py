#!/usr/bin/env python3
"""tools/curate_synchrony_1812.py — from the researchers' finds to the checked record of the 1812 grid.

    python3 -I tools/curate_synchrony_1812.py            the record for the cartridge
    python3 -I tools/curate_synchrony_1812.py --preview  a working look while the readers are still at it: finds the editor has
                                                         not placed are skipped, and what awaits its second reading is let in.
                                                         The output says so in its first line; it is not to be committed.

Reads, in data/research/v39/:

    raw/sources_*.json     what each researcher read: the words, the edition, the page it was read on
    raw/verify_*.json      the verdict of an independent second reading of every item
    editorial_1812.json    the editor's part: one library record for an edition, the lens and the form of each item, the short
                           headline and commentary shown on the card, the editors' translation of a foreign excerpt, what is left
                           out and why

and writes data/research/v39/synchrony_1812.json — the record that tools/gen_synchrony_1812.py turns into the cartridge. Nothing is
taken into the cartridge on the researcher's word alone: an item goes in as `confirmed` only if the second reading found the same
words on the page (or, for a museum record, the same record). An item the second reading could not open stays out unless the editor
has recorded why it may stand (`second`: the researcher's own repeated reading, named in the raw file's note).
"""
import glob, json, os, re, sys

PREVIEW = '--preview' in sys.argv
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V39 = os.path.join(ROOT, 'data', 'research', 'v39')
CHAPTERS = ['neman', 'smolensk', 'borodino', 'moscow', 'tarutino', 'maloyaroslavets', 'berezina']
REGIONS = {'army', 'petersburg', 'moscow', 'province', 'europe'}
LENSES = {'geopolitics', 'literature', 'arts', 'everyday'}
KINDS = {'official', 'witness', 'reflection', 'context'}
LIMITS = {'headline': 70, 'context': 260, 'excerpt': 360, 'translation': 400}

def load(path):
    with open(path, encoding='utf-8') as f: return json.load(f)

raw = {}
for path in sorted(glob.glob(os.path.join(V39, 'raw', 'sources_*.json'))):
    for n in load(path)['nodes']:
        if n['id'] in raw: sys.exit('two finds share the id %s' % n['id'])
        raw[n['id']] = dict(n, _file=os.path.basename(path))
second = {}
for path in sorted(glob.glob(os.path.join(V39, 'raw', 'verify_*.json'))):
    for c in load(path)['checks']: second[c['id']] = c
ed = load(os.path.join(V39, 'editorial_1812.json'))
sources, notes = ed['sources'], ed['nodes']
for sid, s in sources.items():
    # the address of a library record is the page one of its finds was read on
    if 'url_from' in s:
        if s['url_from'] not in raw: sys.exit('%s: no find %s to take the address from' % (sid, s['url_from']))
        s['url'] = raw[s.pop('url_from')]['provenance']['read_url']

problems, records, left = [], [], []
for nid, n in raw.items():
    e = notes.get(nid)
    if e is None:
        if not PREVIEW: problems.append('%s: the editor has not placed this find' % nid)
        continue
    if e.get('drop'): left.append((nid, e['drop'])); continue
    if e['s'] not in sources: problems.append('%s: no library record %s' % (nid, e['s'])); continue
    x, p = n.get('excerpt') or {}, n['provenance']
    rec = {'id': nid, 'chapter': e.get('chapter', n['chapter']), 'region': e.get('region', n['region']),
           'lens': e.get('lens') or n.get('lens') or ('geopolitics' if n['kind'] == 'official' else None),
           'kind': e.get('kind', n['kind']), 'form': e.get('form') or n.get('form'),
           'date_ns': e.get('date', n['date_ns']), 'date_precision': e.get('precision', n.get('date_precision', 'day')),
           'headline': e['h'], 'context': e['c']}
    if e.get('date_end'): rec['date_ns_end'] = e['date_end']
    text = e.get('x', x.get('text'))
    if text:
        ex = {'text': text, 'lang': x.get('lang', 'ru')}
        for k in ('speaker', 'addressee'):
            v = e.get(k, x.get(k))
            if v: ex[k] = v
        if ex['lang'] != 'ru':
            if not e.get('tr'): problems.append('%s: a foreign excerpt without the editors\' translation' % nid)
            ex['translation'], ex['translator'] = e.get('tr', ''), 'перевод редакции'
        rec['excerpt'] = ex
    rec['source'] = dict(sources[e['s']], id=e['s'])
    rec['citation_detail'] = e.get('cite') or p['citation_detail']
    rec['read_url'] = p.get('read_url', '')
    rec['flag'] = e.get('flag', n['flag'])
    # a thing kept in a museum is shown where its region stands, not where the museum is
    place = e.get('place', None if e.get('art') else n.get('place'))
    if place and place.get('name'):
        rec['place'] = {k: place[k] for k in ('name', 'lat', 'lng', 'modern') if place.get(k) is not None}
        # the researcher's working note in brackets stays in raw/; the card names the place only
        name = re.sub(r'\s*\(.*\)\s*$', '', place['name']).strip()
        rec['place']['name'] = {'Вильно': 'Вильна'}.get(name, name)
    if e.get('later', n.get('later')): rec['later'] = True
    if e.get('art'):
        a = n.get('artwork') or {}
        art = {'maker': a.get('artist', ''), 'title': a.get('title', ''), 'date': a.get('year', ''), 'medium': a.get('technique', ''),
               'collection': a.get('museum', ''), 'inventory': a.get('inventory', '')}
        art.update(e['art'])
        rec['artwork'] = {k: v for k, v in art.items() if v}
    c = second.get(nid)
    if c and c['status'] == 'confirmed': rec['check'] = {'status': 'confirmed', 'by': 'second reading', 'note': c.get('note', '')}
    elif e.get('second'): rec['check'] = {'status': 'confirmed', 'by': 'editor', 'note': e['second'], 'second_reading': (c or {}).get('status', 'none')}
    else: rec['check'] = {'status': (c or {}).get('status', 'unchecked'), 'by': 'second reading', 'note': (c or {}).get('note', ''), 'found_text': (c or {}).get('found_text', '')}
    if PREVIEW and rec['check']['status'] != 'confirmed': rec['check'] = {'status': 'confirmed', 'by': 'PREVIEW ONLY', 'note': 'not yet read a second time'}
    # the shape the cartridge will hold it to
    at = nid + ': '
    if rec['chapter'] not in CHAPTERS: problems.append(at + 'chapter ' + str(rec['chapter']))
    if rec['region'] not in REGIONS: problems.append(at + 'region ' + str(rec['region']))
    if rec['lens'] not in LENSES: problems.append(at + 'lens ' + str(rec['lens']))
    if rec['kind'] not in KINDS: problems.append(at + 'kind ' + str(rec['kind']))
    if not rec['form']: problems.append(at + 'no form')
    if len(rec['headline']) > LIMITS['headline']: problems.append(at + 'headline is %d characters' % len(rec['headline']))
    if len(rec['context']) > LIMITS['context']: problems.append(at + 'context is %d characters' % len(rec['context']))
    if 'excerpt' in rec:
        if len(rec['excerpt']['text']) > LIMITS['excerpt']: problems.append(at + 'excerpt is %d characters' % len(rec['excerpt']['text']))
        if len(rec['excerpt'].get('translation', '')) > LIMITS['translation']: problems.append(at + 'translation is %d characters' % len(rec['excerpt']['translation']))
        # the editor may cut a find shorter (a leading … stands for words left out at the start), never reword it
        flat = lambda t: re.sub(r'\s+', ' ', t).strip()   # a line break the editor sets between paragraphs is not a change of words
        page = flat(x.get('text', '')) + ' ¶ ' + flat((second.get(nid) or {}).get('found_text', ''))   # the researcher's reading, or the second one
        if 'x' in e and not all(flat(part) in page for part in re.split(r'\[…\]', e['x'].lstrip('…')) if part.strip()):
            problems.append(at + 'the editor\'s cut is not made of the words the researcher read')
    elif rec['kind'] in ('official', 'witness'): problems.append(at + 'a document or a witness without words')
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', rec['date_ns']): problems.append(at + 'date ' + rec['date_ns'])
    records.append(rec)
for nid in notes:
    if nid not in raw: problems.append('%s: the editor names a find that no researcher brought' % nid)

if problems:
    print('\n'.join(problems)); sys.exit('%d problem(s): nothing written' % len(problems))
records.sort(key=lambda r: (CHAPTERS.index(r['chapter']), r['date_ns'], r['id']))
with open(os.path.join(V39, 'synchrony_1812.json'), 'w', encoding='utf-8') as f:
    json.dump({'asof': ed.get('asof', ''), 'note': ('PREVIEW, NOT FOR COMMIT. ' if PREVIEW else '') + 'Written by tools/curate_synchrony_1812.py from raw/ and editorial_1812.json. Do not edit by hand.',
               'records': records, 'left_out': [{'id': i, 'why': w} for i, w in left]}, f, ensure_ascii=False, indent=1)
    f.write('\n')
by = {}
for r in records: by[r['check']['status']] = by.get(r['check']['status'], 0) + 1
print('%d records (%s); %d left out by the editor' % (len(records), ', '.join('%s %d' % kv for kv in sorted(by.items())), len(left)))
for r in records:
    if r['check']['status'] != 'confirmed': print('  not confirmed: %-40s %s — %s' % (r['id'], r['check']['status'], (r['check'].get('note') or '')[:110]))

#!/usr/bin/env python3
"""data/research/v70/build_pics_spec.py — from the candidates (candidates_1812.json, every rights line read at the institution)
to the harvest list tools/harvest_pics.py reads (spec_1812.json): for each scene the best pictures, best first.

    python3 -I data/research/v70/build_pics_spec.py            # writes spec_1812.json beside this file
Then, where the network reaches the institutions:
    python3 -I tools/harvest_pics.py data/research/v70/spec_1812.json data/research/v70/harvest_1812.json --max 2000 --quality 82

A scene is a ChronoGlobe chapter (`ch:03-borodino`), a story step (`war-and-peace-1812#8`) or a beat of the epoch
1789–1815 (`frame-waterloo-1815`). Per scene: every score-5 picture and the next best up to PER_SCENE; colour period works
before later ones is already in the score."""
import json, pathlib, re, collections
HERE = pathlib.Path(__file__).resolve().parent
PER_SCENE = 3
SKIP = ('ddb:', 'opendigi:', 'mia:')          # no downloader yet (Tübingen via the DDB image server, Minneapolis)
# seen after the harvest and left out: the Met's records of single medals of the Napoleonic series all show one photograph of a
# tray of thirty medals (the same file for Jena and Eylau), not the medal named
EXCLUDE = {'met:186786', 'met:186793', 'met:186702', 'met:186707', 'met:186738', 'met:186741'}

# the curator's corrections after looking at the pictures: where a picture fits, said more narrowly than the first search did
OVERRIDE = {
    'met:391797': {'for': ['ch:p1-austerlitz']},                       # Gillray, January 1806: the answer to Austerlitz, not 1789
    'loc:2018680022': {'for': ['war-and-peace-1812#7']},             # the Smolensk icon carried along the lines on the eve of Borodino
}

def src_of(x):
    s = x['src']
    if s.startswith('parismusees:'):
        m = re.search(r'/iiif/(\d+)/manifest', x.get('api') or '')
        return f'pm:{m.group(1)}' if m else None
    if s.startswith(SKIP) or s in EXCLUDE: return None
    return s

def key_of(x, src):
    kind, _, oid = src.partition(':')
    oid = oid.split('#')[0].replace('bdr:', '')
    slug = re.sub(r'[^a-z0-9]+', '-', (x.get('title') or '').lower())[:40].strip('-')
    return re.sub(r'-+', '-', f'{kind}-{re.sub(r"[^a-z0-9]+", "-", oid.lower())}-{slug}').strip('-')[:90]

def main():
    cands = json.load(open(HERE / 'candidates_1812.json', encoding='utf-8'))['candidates']
    extra = HERE / 'candidates_epoch.json'
    if extra.exists(): cands += json.load(open(extra, encoding='utf-8'))['candidates']
    by_scene = collections.defaultdict(list)
    rows = {}
    for x in cands:
        src = src_of(x)
        if not src or not x.get('for'): continue
        if src in OVERRIDE: x = {**x, **OVERRIDE[src]}
        r = rows.setdefault(src, {'key': key_of(x, src), 'src': src, 'for': [], 'score': x.get('score') or 0,
                                  'cap': {'en': x.get('title'), 'ru': x.get('title_ru')}, 'date': x.get('year'), 'medium': x.get('medium'),
                                  'id': x.get('id'), 'why': x.get('why'), 'rights_read': x.get('rights')})
        r['score'] = max(r['score'], x.get('score') or 0)
        for s in x['for']:
            if s not in r['for']: r['for'].append(s)
            by_scene[s].append(src)
    keep = set()
    for s, srcs in by_scene.items():
        ranked = sorted(set(srcs), key=lambda k: (-rows[k]['score'], k))
        keep.update(k for k in ranked if rows[k]['score'] >= 5)
        keep.update(ranked[:PER_SCENE])
    spec = sorted((rows[k] for k in keep), key=lambda r: (-r['score'], r['key']))
    json.dump(spec, open(HERE / 'spec_1812.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    kinds = collections.Counter(r['src'].split(':')[0] for r in spec)
    print(f'spec_1812.json: {len(spec)} pictures for {len(by_scene)} scenes ({dict(kinds)})')

if __name__ == '__main__':
    main()

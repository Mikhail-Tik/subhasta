#!/usr/bin/env python3
"""
enrich_images.py — real pictures of works from three official open museum datasets (v67).

What it does
    Reads the works the site already names (ON VIEW records, the movements' key works, the World's painters) and looks
    them up in three open-access collection datasets that their museums publish as files:

      nga  National Gallery of Art, Washington — github.com/NationalGalleryOfArt/opendata (CC0):
           data/objects.csv + data/published_images.csv (viewtype 'primary', openaccess '1').
           Image: https://api.nga.gov/iiif/<uuid>/full/!1200,1200/0/default.jpg (the IIIF template the NGA documents).
      cma  Cleveland Museum of Art — github.com/ClevelandMuseumArt/openaccess (CC0; data.csv through Git LFS):
           rows with share_license_status 'CC0' and an image_web URL.
           Image: https://openaccess-cdn.clevelandart.org/<accession>/<accession>_web.jpg (checked equal to image_web).
      aic  Art Institute of Chicago — the public data dump artic-api-data.s3.amazonaws.com/artic-api-data.tar.bz2
           (json/artworks/*.json; images released under CC0 when is_public_domain is true and image_id is set).
           Image: https://www.artic.edu/iiif/2/<image_id>/full/843,/0/default.jpg (the size the AIC recommends).

    The Met, the Rijksmuseum, the AIC API, the NGA API and Wikimedia Commons are not reachable from the build
    environment; the Met's CSV carries no image URLs; Wikimedia is not a source under CLAUDE.md §8. They are not used.

Two kinds of output
    1. Record matches ("k"): one of our records and one museum object are the same physical work.
       Rules (all must hold; the rule is written into the register):
         artist  normalised names agree (diacritics stripped, «Gogh, Vincent van» = «Vincent van Gogh»; one name's
                 words may be a subset of the other's when the surname agrees — «Auguste Renoir» = «Pierre-Auguste
                 Renoir»); attributions with a qualifier (after, follower, workshop, circle, attributed, style, school,
                 copy, imitator, manner) are never matched.
         title   equal after normalisation (case, diacritics, punctuation, a leading article), or equal to a recorded
                 variant: the title without its parenthesis, or the parenthesis alone.
         year    the two date ranges overlap within ±2 years when both sides have a year.
         holder  the museum is the work's holder on our side: an ON VIEW record's collection or exhibition venue, a
                 movement work's "where". A sold lot (privately owned) or a work held by another museum is never given
                 a museum's other version.
         unique  exactly one museum object passes; two or more are ambiguous and rejected.
    2. The painters' open galleries ("g"): for each painter of the World (ARTIST_BORN), up to four paintings that the
       three museums publish as open access, by the same artist rule and made within the painter's working life (birth
       + 8 to death + 1); for an artist of ON VIEW or of the movements who is not among them, the exact name only and
       within forty years of the dates of our own records of that artist. Only painters who died in 1951 or before
       (life + 70, with the four Russian war years as margin); without a death date of ours, the museum's, else works
       made by 1880.
       These are the museums' own records; nothing of ours is attached to them.

URL validity
    The image hosts are not reachable from the build environment either, so every URL is validated structurally: the
    object exists in the dataset's image table with its open-access flag, and the URL follows the museum's documented
    template. The register says so in "checked". In the browser a failed load falls back to the measured frame.

Outputs
    data/images_enrich.json  the full register: every match with both sides, the rule, the licence; the rejections.
    src/data_images.js       the compact runtime registry PL_IMG and the helpers plImgKey, plImageFor, plImgGallery.

Usage
    python3 -I tools/enrich_images.py --fetch --data DIR   # download the three datasets into DIR (≈ 340 MB)
    python3 -I tools/enrich_images.py --data DIR           # match and write both outputs
    DIR defaults to $SUBHASTA_IMG_DATA or /tmp/subhasta-img-data; it is never inside the repository.
Our side is read from src/*.js through node (the same files build.py ships). Standard library only; Python 3.8+.
"""

import argparse
import csv
import datetime
import json
import os
import re
import subprocess
import sys
import tarfile
import unicodedata
import urllib.request
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TODAY = datetime.date.today().isoformat()

SOURCES = {
    'nga/objects.csv': 'https://raw.githubusercontent.com/NationalGalleryOfArt/opendata/main/data/objects.csv',
    'nga/published_images.csv': 'https://raw.githubusercontent.com/NationalGalleryOfArt/opendata/main/data/published_images.csv',
    'cma/data.csv': 'https://media.githubusercontent.com/media/ClevelandMuseumArt/openaccess/master/data.csv',
    'aic/artic-api-data.tar.bz2': 'https://artic-api-data.s3.amazonaws.com/artic-api-data.tar.bz2',
}

MUSEUMS = {
    'n': {'en': 'National Gallery of Art, Washington', 'ru': 'Национальная галерея искусства, Вашингтон',
          'lic': 'CC0', 'licUrl': 'https://creativecommons.org/publicdomain/zero/1.0/',
          'img': 'https://api.nga.gov/iiif/{img}/full/!1200,1200/0/default.jpg',
          'th': 'https://api.nga.gov/iiif/{img}/full/!400,400/0/default.jpg',
          'page': 'https://www.nga.gov/collection/art-object-page.{id}.html',
          'data': 'https://github.com/NationalGalleryOfArt/opendata'},
    'c': {'en': 'Cleveland Museum of Art', 'ru': 'Кливлендский музей искусства',
          'lic': 'CC0', 'licUrl': 'https://creativecommons.org/publicdomain/zero/1.0/',
          'img': 'https://openaccess-cdn.clevelandart.org/{img}/{img}_web.jpg',
          'th': 'https://openaccess-cdn.clevelandart.org/{img}/{img}_web.jpg',
          'page': 'https://clevelandart.org/art/{id}',
          'data': 'https://github.com/ClevelandMuseumArt/openaccess'},
    'a': {'en': 'Art Institute of Chicago', 'ru': 'Чикагский институт искусств',
          'lic': 'CC0', 'licUrl': 'https://creativecommons.org/publicdomain/zero/1.0/',
          'img': 'https://www.artic.edu/iiif/2/{img}/full/843,/0/default.jpg',
          'th': 'https://www.artic.edu/iiif/2/{img}/full/843,/0/default.jpg',
          'page': 'https://www.artic.edu/artworks/{id}',
          'data': 'https://artic-api-data.s3.amazonaws.com/artic-api-data.tar.bz2'},
}
# the words by which a holder on our side names each museum
HOLDER_WORDS = {'n': ('national gallery of art', 'washington-nga', 'nga.gov'),
                'c': ('cleveland museum of art', 'cleveland', 'clevelandart.org'),
                'a': ('art institute of chicago', 'chicago-art-institute', 'artic.edu')}

QUALIFIER = re.compile(r'\b(after|follower|followers|workshop|circle|attributed|attrib|style|school|copy|copies|imitator|'
                       r'manner|studio|possibly|probably|and|or|with|signature|seal|inscribed|published|printed)\b|&', re.I)
ARTICLES = {'the', 'a', 'an', 'la', 'le', 'les', 'l', 'il', 'lo', 'der', 'die', 'das', 'de', 'het', 'el'}
PAINTING = {'Painting', 'painting'}
# CLAUDE.md §9: no work under copyright. Life + 70 years (Russia adds four for war service; the margin covers it):
# a painter in a gallery died in 1951 or before.
PD_DEATH = 1951
# recorded title variants: our artist|title (js_key) → the museum's own title, with the reason; nothing else is fuzzy
TITLE_VARIANTS = {
    'georges seurat|a sunday on la grande jatte': ('A Sunday on La Grande Jatte — 1884',
                                                   'the AIC title carries the year of the scene; same object, inv. 1926.224'),
    'dong qichang|the qingbian mountains': ('Mt. Qingbian', 'the CMA title of the scroll (1980.10); its inscription names the '
                                                            'Qingbian Mountains'),
}


def fold(s):
    s = unicodedata.normalize('NFKD', str(s or ''))
    s = ''.join(c for c in s if not unicodedata.combining(c)).lower()
    s = s.replace('’', "'").replace('‘', "'").replace('ß', 'ss').replace('æ', 'ae').replace('ø', 'o').replace('ł', 'l')
    return s


def words(s):
    return [w for w in re.split(r"[^0-9a-z\u0400-\u04ff]+", fold(s)) if w]


def name_words(s):
    s = str(s or '')
    if ',' in s and s.count(',') == 1:                      # «Gogh, Vincent van» → «Vincent van Gogh»
        last, first = [x.strip() for x in s.split(',')]
        if first and not re.search(r'\d', first):
            s = f'{first} {last}'
    return [w for w in words(s) if w not in ('jr', 'sr')]


def surname(ws):
    return ws[-1] if ws else ''


def same_artist(a, b):
    """a, b: word lists. Returns the rule name or None."""
    if not a or not b:
        return None
    if a == b:
        return 'artist-exact'
    sa, sb = set(a), set(b)
    if surname(a) == surname(b) and (sa <= sb or sb <= sa) and min(len(sa), len(sb)) >= 2:
        return 'artist-subset'
    return None


def title_forms(t):
    t = str(t or '')
    forms = {('exact', t)}
    m = re.match(r'^(.*?)\s*\((.+)\)\s*$', t)
    d = re.match(r'^(.*?)\s+[—–-]\s+\d{4}$', t)
    if d:
        forms.add(('variant-museum-date-suffix', d.group(1)))
    if m:
        forms.add(('variant-outside-parenthesis', m.group(1)))
        forms.add(('variant-parenthesis', m.group(2)))
    out = {}
    for rule, f in forms:
        ws = words(f)
        while ws and ws[0] in ARTICLES and len(ws) > 1:
            ws = ws[1:]
        k = ' '.join(ws)
        if k and (k not in out or rule == 'exact'):
            out[k] = rule
    return out


def years(s):
    """'c. 1884–86' → (1884, 1886); '1872' → (1872, 1872); BCE → negative; None when absent."""
    s = str(s if s is not None else '')
    m = re.search(r'(\d{3,4})(?:\s*[–\-/]\s*(\d{1,4}))?', s)
    if not m:
        return None
    y0 = int(m.group(1))
    y1 = y0
    if m.group(2):
        e = m.group(2)
        y1 = int(str(y0)[:len(str(y0)) - len(e)] + e) if len(e) < len(str(y0)) else int(e)
        if y1 < y0:
            y1 = y0
    if re.search(r'\bBC', s):
        y0, y1 = -y1, -y0
    return (y0, y1)


def years_agree(a, b, tol=2):
    if not a or not b:
        return True
    return a[0] - tol <= b[1] and b[0] - tol <= a[1]


# ---------------------------------------------------------------- the datasets
def fetch(data):
    for rel, url in SOURCES.items():
        p = data / rel
        if p.exists():
            print(f'{rel}: present, {p.stat().st_size:,} bytes')
            continue
        p.parent.mkdir(parents=True, exist_ok=True)
        print(f'{rel}: downloading {url}')
        urllib.request.urlretrieve(url, p)
        print(f'{rel}: {p.stat().st_size:,} bytes')


def load_nga(data):
    csv.field_size_limit(10 ** 9)
    imgs = {}
    with open(data / 'nga/published_images.csv', encoding='utf-8', newline='') as f:
        for r in csv.DictReader(f):
            if r['viewtype'] == 'primary' and r['openaccess'] == '1':
                imgs[r['depictstmsobjectid']] = r['uuid']
    out = []
    with open(data / 'nga/objects.csv', encoding='utf-8', newline='') as f:
        for r in csv.DictReader(f):
            u = imgs.get(r['objectid'])
            if not u or r['accessioned'] != '1' or r['isvirtual'] == '1':
                continue
            by, ey = r['beginyear'], r['endyear']
            yr = (int(by), int(ey or by)) if re.fullmatch(r'-?\d+', by or '') and re.fullmatch(r'-?\d*', ey or '') else None
            out.append({'ds': 'n', 'id': r['objectid'], 'img': u, 'artist': re.sub(r'\s+', ' ', r['attribution']).strip(),
                        'artistInv': r['attributioninverted'], 'title': re.sub(r'\s+', ' ', r['title']).strip(),
                        'date': r['displaydate'], 'yr': yr, 'cls': r['classification'], 'acc': r['accessionnum'],
                        'onview': bool(r['locationid'])})
    return out


def load_cma(data):
    csv.field_size_limit(10 ** 9)
    out = []
    with open(data / 'cma/data.csv', encoding='utf-8-sig', newline='') as f:
        for r in csv.DictReader(f):
            if r['share_license_status'] != 'CC0' or not r['image_web']:
                continue
            acc = r['accession_number']
            if r['image_web'] != f'https://openaccess-cdn.clevelandart.org/{acc}/{acc}_web.jpg':
                continue                                     # the documented template must reproduce the dataset's URL
            cr = [x.strip() for x in r['creators'].split(';') if x.strip()]
            artists = [re.sub(r'\s*\(.*$', '', x).strip() for x in cr if re.search(r',\s*artist\s*$', x)]
            # the creators column drops the attribution's qualifier; the tombstone keeps it («Circle of Leonardo da Vinci»)
            if len(artists) == 1:
                ts = r['tombstone']
                k = ts.find(artists[0])
                if k < 0 or QUALIFIER.search(ts[:k].split('. ')[-1]) or re.match(r'\s*\([^)]*\)\s*(and|&|with)\b',
                                                                               ts[k + len(artists[0]):]):
                    artists = []
            e, l = r['creation_date_earliest'], r['creation_date_latest']
            yr = (int(e), int(l or e)) if re.fullmatch(r'-?\d+', e or '') and re.fullmatch(r'-?\d*', l or '') else None
            out.append({'ds': 'c', 'id': acc, 'img': acc, 'artist': artists[0] if len(artists) == 1 else '',
                        'artistRaw': r['creators'], 'title': r['title'], 'date': r['creation_date'], 'yr': yr,
                        'cls': r['type'], 'acc': acc, 'onview': bool(r['current_location'])})
    return out


AIC_KEYS = ('id', 'title', 'alt_titles', 'artist_title', 'artist_display', 'date_display', 'date_start', 'date_end',
            'is_public_domain', 'image_id', 'artwork_type_title', 'is_boosted', 'main_reference_number', 'is_on_view')


def load_aic(data):
    cache = data / 'aic/index.jsonl'
    if not cache.exists():
        tmp = cache.with_suffix('.part')
        with tarfile.open(data / 'aic/artic-api-data.tar.bz2', 'r:bz2') as tf, open(tmp, 'w', encoding='utf-8') as w:
            for m in tf:
                if not m.isfile() or '/json/artworks/' not in m.name or not m.name.endswith('.json'):
                    continue
                d = json.load(tf.extractfile(m))
                if d.get('is_public_domain') and d.get('image_id'):
                    w.write(json.dumps({k: d.get(k) for k in AIC_KEYS}, ensure_ascii=False) + '\n')
        tmp.rename(cache)
    out = []
    for line in open(cache, encoding='utf-8'):
        d = json.loads(line)
        if not re.fullmatch(r'[0-9a-f-]{36}', d['image_id'] or ''):
            continue
        disp = (d.get('artist_display') or '').split('\n')[0]
        artist = d.get('artist_title') or ''
        if QUALIFIER.search(disp.split('(')[0]):
            artist = ''
        ds, de = d.get('date_start'), d.get('date_end')
        out.append({'ds': 'a', 'id': str(d['id']), 'img': d['image_id'], 'artist': artist, 'artistRaw': disp,
                    'title': d.get('title') or '', 'alt': d.get('alt_titles') or [], 'date': d.get('date_display') or '',
                    'yr': (ds, de if de is not None else ds) if isinstance(ds, int) else None,
                    'cls': d.get('artwork_type_title') or '', 'acc': d.get('main_reference_number') or '',
                    'boost': bool(d.get('is_boosted')), 'onview': bool(d.get('is_on_view'))})
    return out


# ---------------------------------------------------------------- our side
NODE = r"""
const fs=require('fs'),vm=require('vm');const R=process.argv[1]+'/src/';const ctx={};vm.createContext(ctx);
for(const f of ['data_onview.js','data_onview_museums.js','data_movements.js','data_places.js','data_market.js','data_more.js'])
  vm.runInContext(fs.readFileSync(R+f,'utf8').replace(/^(const|let) (\w+)\s*=/gm,'var $2='),ctx,{filename:f});
const venues={};for(const v of ctx.OV_VENUES||[])venues[v.venueId]=[v.venueId,(v.name||[]).join(' '),v.url||''].join(' ');
const ov=[...ctx.ON_VIEW,...ctx.OV_COLLECTION].map(w=>({id:w.id,artist:w.artist,title:w.title,titleRu:w.titleRu||'',year:w.year,
  image:!!w.image,sold:!!w.sale,holder:[w.collection?[w.collection.venueId,venues[w.collection.venueId]||'',w.collection.url||''].join(' '):'',
  w.show?[w.show.venueId||'',venues[w.show.venueId]||'',w.show.venue||'',w.show.url||''].join(' '):''].join(' ')}));
const mv=[];for(const m of ctx.MOVEMENTS)for(const w of m.works||[])if(typeof w==='object')mv.push({movement:m.id,artist:w.a||'',title:w.t||'',year:w.y||'',holder:w.where||''});
const lots=[...(ctx.RESULTS||[]),...(ctx.RESULTS_MORE||[])].map(r=>({artist:r.artist,title:r.title,year:r.year||''}));
process.stdout.write(JSON.stringify({ov,mv,lots,born:ctx.ARTIST_BORN}));
"""


def ours():
    out = subprocess.run(['node', '-e', NODE, str(ROOT)], capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


# ---------------------------------------------------------------- matching
def index_by_surname(objs):
    idx = defaultdict(list)
    for o in objs:
        if not o['artist'] or QUALIFIER.search(o['artist']):
            continue
        o['aw'] = name_words(o['artist'])
        o['tf'] = title_forms(o['title'])
        for t in o.get('alt') or []:
            for k in title_forms(t):
                o['tf'].setdefault(k, 'variant-museum-alt-title')
        if o['aw']:
            idx[surname(o['aw'])].append(o)
    return idx


def holder_ok(ds, holder):
    h = fold(holder)
    return any(w in h for w in HOLDER_WORDS[ds])


def match_record(rec, idx, need_holder=True):
    aw = name_words(rec['artist'])
    if not aw or QUALIFIER.search(rec['artist']):
        return None, 'our artist qualified or empty', []
    ours_t = title_forms(rec['title'])
    tv = TITLE_VARIANTS.get(js_key(rec['artist'], rec['title']))
    if tv:
        for k in title_forms(tv[0]):
            ours_t.setdefault(k, 'variant-recorded')
    yr = years(rec['year'])
    hits = []
    for o in idx.get(surname(aw), []):
        ar = same_artist(aw, o['aw'])
        if not ar:
            continue
        common = set(ours_t) & set(o['tf'])
        if not common:
            continue
        if not years_agree(yr, o['yr']):
            continue
        k = sorted(common)[0]
        hits.append((o, ar, ours_t[k] if ours_t[k] != 'exact' else o['tf'][k]))
    if not hits:
        return None, 'no object', []
    if need_holder:
        held = [h for h in hits if holder_ok(h[0]['ds'], rec.get('holder', ''))]
        if not held:
            return None, 'holder differs (another version or another museum)', hits
        hits = held
    if len(hits) > 1:
        return None, 'ambiguous', hits
    return hits[0], 'ok', hits


def side(o):
    return {'dataset': o['ds'], 'object': o['id'], 'artist': o.get('artistRaw') or o['artist'], 'title': o['title'],
            'date': o['date'], 'classification': o['cls']}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--data', default=os.environ.get('SUBHASTA_IMG_DATA', '/tmp/subhasta-img-data'))
    ap.add_argument('--fetch', action='store_true')
    ap.add_argument('--per-artist', type=int, default=4)
    a = ap.parse_args()
    data = Path(a.data)
    if a.fetch:
        fetch(data)
    objs = load_nga(data) + load_cma(data) + load_aic(data)
    counts = defaultdict(int)
    for o in objs:
        counts[o['ds']] += 1
    print('open-access objects with an image:', dict(counts))
    idx = index_by_surname(objs)
    O = ours()

    matches, rejected = [], []
    def record(section, key, rec, need_holder=True):
        hit, why, hits = match_record(rec, idx, need_holder)
        if hit:
            o, ar, tr = hit
            matches.append({'section': section, 'key': key, 'ours': {k: rec.get(k) for k in ('artist', 'title', 'year', 'holder')},
                            'museum': side(o), 'rule': [ar, 'title-' + tr, 'year±2', 'holder' if need_holder else 'no-holder',
                                                        'unique'],
                            'licence': MUSEUMS[o['ds']]['lic'], 'img': o['img'], 'checked': f'structural, {TODAY}', '_o': o})
        elif hits:
            rejected.append({'section': section, 'key': key, 'ours': {k: rec.get(k) for k in ('artist', 'title', 'year', 'holder')},
                             'why': why, 'candidates': [side(h[0]) for h in hits[:6]]})
        return hit

    for w in O['ov']:
        if w['image']:
            continue
        record('onview', 'ov:' + w['id'], w)
    for w in O['mv']:
        record('movement', 'k:' + js_key(w['artist'], w['title']), w)
    lot_seen = 0
    for w in O['lots']:
        hit, why, hits = match_record(dict(w, holder=''), idx, True)
        if hits:
            lot_seen += 1
            rejected.append({'section': 'hammer', 'key': 'k:' + js_key(w['artist'], w['title']), 'ours': w,
                             'why': 'sold lot, privately held: a museum object is another version', 'candidates': [side(h[0]) for h in hits[:6]]})

    # the painters' open galleries
    gallery, gal_n = {}, 0
    used = {(m['_o']['ds'], m['_o']['id']) for m in matches}
    # the World's painters with their life dates; ON VIEW's and the movements' artists by exact name, within forty
    # years of the dates of our own records of them
    names = {}
    for name, v in O['born'].items():
        if isinstance(v, list) and len(v) >= 2 and isinstance(v[1], int):
            if v[2] if len(v) > 2 else None:                 # alive painters have no gallery
                if v[2] <= PD_DEATH:
                    names[name] = (v[1] + 8, v[2] + 1, False)
    spans = defaultdict(list)
    for w in O['ov'] + O['mv']:
        y = years(w['year'])
        if y and w['artist'] and not QUALIFIER.search(w['artist']) and ' and ' not in w['artist']:
            spans[w['artist']] += list(y)
    for name, ys in spans.items():
        if name not in names and not any(same_artist(name_words(name), name_words(n2)) for n2 in names):
            names[name] = (min(ys) - 40, max(ys) + 40, True)
    for name, (lo, hi, exact) in sorted(names.items()):
        aw = name_words(name)
        if not aw:
            continue
        pool = []
        for o in idx.get(surname(aw), []):
            rule = same_artist(aw, o['aw'])
            if o['cls'] not in PAINTING or not rule or (exact and rule != 'artist-exact') or not o['yr'] or \
                    re.search(r'\[(reverse|verso)\]', o['title'], re.I):
                continue
            if not (lo <= o['yr'][0] <= hi):
                continue
            if exact:                                        # no life dates of ours: the museum's, else an early work
                dm = re.search(r'\d{3,4}\s*[–-]\s*(\d{3,4})\)', o.get('artistRaw') or '')
                if not (int(dm.group(1)) <= PD_DEATH if dm else o['yr'][1] <= 1880):
                    continue
            pool.append(o)
        # several painters may share a surname and words; a homonym of another World painter is dropped
        pool = [o for o in pool if not any(n2 != name and same_artist(name_words(n2), o['aw']) == 'artist-exact'
                                           for n2 in names)]
        pool.sort(key=lambda o: (not o.get('boost'), not o['onview'], {'a': 0, 'c': 1, 'n': 2}[o['ds']], o['yr'][0], o['id']))
        pick, per = [], defaultdict(int)
        for o in pool:
            if len(pick) >= a.per_artist:
                break
            if per[o['ds']] >= 2 and len({x['ds'] for x in pool}) > 1:
                continue
            if (o['ds'], o['id']) in used:
                continue
            per[o['ds']] += 1
            pick.append(o)
        if pick:
            gallery[name] = pick
            gal_n += len(pick)

    # ---- the register
    reg = {
        'asof': TODAY, 'tool': 'tools/enrich_images.py',
        'datasets': {k: {'museum': MUSEUMS[k]['en'], 'source': MUSEUMS[k]['data'], 'licence': MUSEUMS[k]['lic'],
                         'objects_with_open_image': counts[k], 'image_template': MUSEUMS[k]['img'],
                         'page_template': MUSEUMS[k]['page']} for k in MUSEUMS},
        'not_used': {'The Met': 'collectionapi.metmuseum.org refused by the network; MetObjects.csv has no image URLs',
                     'Rijksmuseum': 'refused by the network', 'NGA / AIC APIs': 'refused by the network; their open data files are used',
                     'Wikimedia Commons': 'not a source (CLAUDE.md §8) and refused by the network'},
        'checked': f'structural, {TODAY}: object present in the dataset with its open-access flag; the museum’s documented URL template',
        'rules': {'record': 'artist + title (or recorded variant) + year ±2 + holder + unique', 'gallery':
                  'same artist, painting, made between birth + 8 and death + 1, at most four per painter and two per museum'},
        'summary': {'record_matches': {s: sum(1 for m in matches if m['section'] == s) for s in ('onview', 'movement')},
                    'rejected': {}, 'gallery_painters': len(gallery), 'gallery_works': gal_n,
                    'hammer_lots_with_a_museum_namesake': lot_seen},
        'matches': [{k: v for k, v in m.items() if k != '_o'} for m in matches],
        'gallery': {n: [dict(side(o), img=o['img']) for o in ps] for n, ps in gallery.items()},
        'rejected': rejected,
    }
    for r in rejected:
        reg['summary']['rejected'][r['why']] = reg['summary']['rejected'].get(r['why'], 0) + 1
    (ROOT / 'data/images_enrich.json').write_text(json.dumps(reg, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    # ---- the compact runtime registry
    works, wi = [], {}
    def add(o):
        key = (o['ds'], o['id'])
        if key not in wi:
            wi[key] = len(works)
            works.append([o['ds'], o['id'], o['img'], o['title'], o['date'] or (str(o['yr'][0]) if o['yr'] else '')])
        return wi[key]
    K = {m['key']: add(m['_o']) for m in matches}
    G = {n: [add(o) for o in ps] for n, ps in gallery.items()}
    museums = {k: {x: MUSEUMS[k][x] for x in ('en', 'ru', 'lic', 'img', 'th', 'page')} for k in MUSEUMS}
    payload = json.dumps({'v': TODAY, 'm': museums, 'w': works, 'k': K, 'g': G}, ensure_ascii=False, separators=(',', ':'))
    js = JS_TEMPLATE.replace('/*__PL_IMG__*/', payload.replace('</', '<\\/'))
    (ROOT / 'src/data_images.js').write_text(js, encoding='utf-8')
    print(json.dumps(reg['summary'], ensure_ascii=False, indent=1))
    print(f'src/data_images.js: {len(js.encode()):,} bytes; works {len(works)}')


def js_key(artist, title):
    """The key plImgKey computes in the browser; the two must agree (test.js checks a sample)."""
    def n(s):
        s = unicodedata.normalize('NFKD', str(s or ''))
        s = ''.join(c for c in s if not unicodedata.combining(c)).lower()
        return ' '.join(re.split(r'[^0-9a-z\u0400-\u044f\u0451]+', s)).strip()
    return n(artist) + '|' + n(title)


JS_TEMPLATE = r"""/* v67 images: open museum pictures of the works the site names — generated by tools/enrich_images.py; do not edit by hand.
   Three official open-access datasets (CC0): the National Gallery of Art (Washington), the Cleveland Museum of Art and the
   Art Institute of Chicago. k: our record → one museum object (artist, title, year ±2, holder, unique; the evidence is in
   data/images_enrich.json). g: a World painter → up to four of their paintings in those collections (the museums' records).
   w rows: [museum, object id, image id, title, date]. URLs are built from each museum's documented template. */
const PL_IMG=/*__PL_IMG__*/;
/* the key: artist|title, diacritics stripped, lower case, anything but letters and digits a space (tools/enrich_images.py js_key) */
function plImgKey(artist,title){const n=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().split(/[^0-9a-z\u0400-\u044f\u0451]+/).join(' ').trim();return n(artist)+'|'+n(title);}
/* one work row → what a renderer needs; ru/en museum names, the licence and the museum's own page */
function plImgRow(i){const r=PL_IMG.w[i];if(!r)return null;const m=PL_IMG.m[r[0]];const f=t=>t.replace(/\{img\}/g,r[2]).replace(/\{id\}/g,r[1]);
  return {src:f(m.img),thumb:f(m.th),page:f(m.page),museum:m.en,museumRu:m.ru,licence:m.lic,title:r[3],date:r[4],ds:r[0],id:r[1]};}
/* plImageFor({id}) for an ON VIEW record (by its id only: a namesake in a museum may be another version);
   plImageFor({artist,title}) for a movement's key work. null when nothing was matched. */
function plImageFor(w){if(!w||typeof PL_IMG!=='object')return null;if(w.id){const i=PL_IMG.k['ov:'+w.id];return i==null?null:plImgRow(i);}
  const i=PL_IMG.k['k:'+plImgKey(w.artist,w.title)];return i==null?null:plImgRow(i);}
/* a painter's open gallery (the World's painters, ARTIST_BORN names) */
function plImgGallery(artist){const g=typeof PL_IMG==='object'&&PL_IMG.g[artist];return g?g.map(plImgRow).filter(Boolean):[];}
/* the credit line, bilingual: «Чикагский институт искусств · CC0» */
function plImgCredit(p,ru){return p?`${ru?p.museumRu:p.museum} · ${p.licence}`:'';}
/* the first year in a museum date: '1884–86, border added 1888–89' → 1884; 'c. 1868–73' → 1868 */
function plImgYear(d){const m=String(d||'').match(/(\d{3,4})/);return m?+m[1]:null;}
/* the data slot sits outside the app's IIFE: the language and the painters' Russian names come through window.__L10N */
const plImgL10N=()=>typeof window==='object'&&window.__L10N?window.__L10N:null;
const plImgRu=()=>{const l=plImgL10N();return !!l&&l.lang==='ru';};
const plImgEsc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plImgName=a=>{const l=plImgL10N();return l&&typeof l.name==='function'?l.name(a):a;};
const PL_IMG_CITY={n:['Вашингтон','Washington'],c:['Кливленд','Cleveland'],a:['Чикаго','Chicago']};
/* the styles, once: hairlines and the page's own type; no shadows */
function plImgStyle(){if(typeof document==='undefined'||document.getElementById('pl-img-css'))return;const s=document.createElement('style');s.id='pl-img-css';
  s.textContent=`.pl-strip{margin:14px 0 4px;padding-top:10px;border-top:1px solid rgba(127,127,127,.22)}.pl-strip h3{font:600 11px/1.3 var(--sans,inherit);letter-spacing:.08em;text-transform:uppercase;margin:0 0 8px;opacity:.75}
.pl-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px}.pl-thumb{display:block;text-decoration:none;color:inherit;min-width:0}
.pl-thumb img{display:block;width:100%;aspect-ratio:1;object-fit:cover;background:rgba(127,127,127,.12);border:1px solid rgba(127,127,127,.22)}
.pl-thumb small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:11px;line-height:1.3;margin-top:3px;opacity:.72;overflow:hidden}
.wd-sec.pl-strip .pl-row{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.pl-strip .pl-credit{display:block;font-size:11px;opacity:.6;margin-top:6px}.pl-one img{width:100%;height:auto;max-height:70vh;object-fit:contain;aspect-ratio:auto}`;document.head.appendChild(s);}
/* one thumbnail: the museum's image, its page, a caption; the whole thumbnail goes if the image fails */
function plImgThumb(p,artist,cap){const ru=plImgRu();const tip=ru?`${plImgName(artist)}, ${plImgYear(p.date)||''} — ${p.museumRu}, ${p.licence}`:`${artist}, ${p.title}, ${p.date} — ${p.museum}, ${p.licence}`;
  return `<a class="pl-thumb" data-pl-box href="${plImgEsc(p.page)}" target="_blank" rel="noopener" title="${plImgEsc(tip)}" data-l10n="no"><img data-pl-img src="${plImgEsc(p.thumb)}" alt="${plImgEsc(plImgName(artist)+', '+p.date)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">${cap?`<small>${plImgEsc(cap)}</small>`:''}</a>`;}
function plImgCredits(ps){const ru=plImgRu();const ms=[...new Set(ps.map(p=>ru?p.museumRu:p.museum))];return `<span class="pl-credit">${ms.map(m=>`<span>${plImgEsc(m)}</span>`).join('; ')} · CC0 · <span>${ru?'изображения из открытых данных музеев':'images from the museums’ open data'}</span></span>`;}   /* separate text nodes, so the page's Russian pack can translate a card drawn before it loaded */
/* ON VIEW, the work's page: the work itself when a museum's open record is the same object; otherwise the artist's
   other works in the open collections, clearly as other works (the work above keeps its measured frame) */
function plImgOvPanel(w){if(!w||typeof PL_IMG!=='object')return '';plImgStyle();const ru=plImgRu();const self=plImageFor({id:w.id});
  if(self)return `<div class="pl-strip pl-one" data-pl-strip><h3>${ru?'Эта работа в открытом собрании музея':'This work in the museum’s open collection'}</h3>${plImgThumb(self,w.artist,'')}${plImgCredits([self])}</div>`;
  const g=plImgGallery(w.artist).slice(0,4);if(!g.length)return '';const who=ru?(w.artistRu||plImgName(w.artist)):w.artist;
  return `<div class="pl-strip" data-pl-strip><h3>${plImgEsc(ru?`${who}: другие работы в открытых собраниях`:`${who}: other works in open collections`)}</h3><div class="pl-row">${g.map(p=>plImgThumb(p,w.artist,`${plImgYear(p.date)||''} · ${PL_IMG_CITY[p.ds][ru?0:1]}`)).join('')}</div>${plImgCredits(g)}</div>`;}
/* the World, the year's card: one work per painter alive that year, made by that year, from the open collections */
function plImgWorldYear(alive,y){if(typeof PL_IMG!=='object'||!Array.isArray(alive))return '';const out=[],who=[];
  const order=alive.slice().sort((p,q)=>((p.pics&&p.pics.length)?1:0)-((q.pics&&q.pics.length)?1:0));   /* painters without a Library picture first */
  for(const x of order){if(out.length>=8)break;const g=plImgGallery(x.a).filter(p=>{const py=plImgYear(p.date);return py!=null&&py<=y;});if(!g.length)continue;
    g.sort((p,q)=>plImgYear(q.date)-plImgYear(p.date));out.push(g[0]);who.push(x.a);}
  if(!out.length)return '';plImgStyle();const ru=plImgRu();
  return `<div class="wd-sec pl-strip" data-pl-strip><span class="label cap">${ru?'В открытых собраниях музеев':'In open museum collections'}</span><div class="pl-row">${out.map((p,i)=>plImgThumb(p,who[i],`${plImgName(who[i])}, ${plImgYear(p.date)}`)).join('')}</div>${plImgCredits(out)}</div>`;}
/* a movement's «Works to know»: the work itself, where one museum's open record is that object (record matches only) */
function plImgMoveWorks(works){if(!Array.isArray(works))return '';const hit=[];for(const w of works){if(!w||typeof w!=='object')continue;const p=plImageFor({artist:w.a,title:w.t});if(p)hit.push([p,w]);}
  if(!hit.length)return '';plImgStyle();const ru=plImgRu();
  return `<div class="pl-strip" data-pl-strip><div class="pl-row">${hit.map(([p,w])=>plImgThumb(p,w.a,`${plImgName(w.a)}, ${plImgYear(w.y)||''}`)).join('')}</div>${plImgCredits(hit.map(x=>x[0]))}</div>`;}
/* the Eye, the hand game: the open galleries as rounds (the museums' records; the picture on the website, not in the artifact) */
function plImgEyeHand(){if(typeof PL_IMG!=='object')return [];const out=[];const src={n:'nga',c:'cma',a:'aic'};
  for(const a of Object.keys(PL_IMG.g))for(const p of plImgGallery(a)){const y=plImgYear(p.date);if(y==null)continue;
    out.push({src:src[p.ds],id:p.id,artist:a,title:p.title,year:p.date,y0:y,y1:y,img:p.src,hi:p.ds==='c'?p.src.replace('_web.jpg','_print.jpg'):'',museum:p.museum,url:p.page,credit:`${p.museum}, ${p.licence}`});}
  return out;}
/* a picture that fails to load (a blocked host, a withdrawn image) gives way to what the renderer drew under it: the
   thumbnail is removed, and an empty strip with it; an element marked data-pl-fallback beside a single picture is shown */
function plImgFail(img){const box=img.closest('[data-pl-box]');const strip=img.closest('[data-pl-strip]');img.remove();
  if(box){const fb=box.querySelector('[data-pl-fallback]');if(fb)fb.hidden=false;if(box.matches('.pl-thumb'))box.remove();}
  if(strip&&!strip.querySelector('img[data-pl-img]'))strip.remove();}
if(typeof document!=='undefined')document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG'&&t.hasAttribute('data-pl-img'))plImgFail(t);},true);
"""

if __name__ == '__main__':
    main()

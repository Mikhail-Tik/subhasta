#!/usr/bin/env python3
"""tools/harvest_pics.py — pictures, prints, plans and book plates from museums' and libraries' open collections, with their
provenance (v68; v69 adds the Met, the Rijksmuseum, Europeana and the Internet Archive, a search across all of them and a finder
for a page inside a scanned book).

    python3 -I tools/harvest_pics.py SPEC.json [OUT.json] [--out DIR] [--max PX]
    python3 -I tools/harvest_pics.py --search "Sebastopol 1855" [--in aic,loc,met,rijks,europeana,ia] [--n 8]
    python3 -I tools/harvest_pics.py --find ia:IDENTIFIER "text on the page" [--n 5]

SPEC is a list of {"key": "crimea-fenton-valley", "src": "<source>:<id>", "cap": {"en", "ru"}, "for"?: [...], "year"?: 1855,
"by_age"?: true}. Sources:
    aic:146114                         Art Institute of Chicago (API; CC0 when is_public_domain)
    loc:2005678333                     Library of Congress (JSON API; its rights advisory)
    met:436535                         The Metropolitan Museum of Art (Open Access API; CC0 when isPublicDomain)
    rijks:200364905                    Rijksmuseum (Linked Art; the licence label on its digital object)
    europeana:/9200579/abc             Europeana (Search API, the public demo key; its rights URI: PDM, CC0, CC BY, CC BY-SA)
    ia:IDENTIFIER#n120                 Internet Archive, leaf n120 of a scanned book (its licence URL, rights or copyright
                                       status; with "by_age": true a book published before 1929 that states nothing is kept as a
                                       research reference, marked so, and never for the website)
For each row the tool reads the institution's own record, keeps the picture only when the record allows it, downloads the image,
writes a copy (longest side --max, default 1600 px, JPEG) to --out (default data/research/v35/pictures/<key>.jpg) and prints the
`pic` object (CONTRACT.md: key, page, inst, author, year, lic, u, w, h, title, cap; `use: "reference"` for by-age rows). `u` is the
institution's full-resolution original, for the 1:1 reconstruction. Every URL comes from the record. Requests are paced."""
import gzip, io, json, pathlib, re, sys, time, urllib.parse, urllib.request
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / 'data' / 'research' / 'v35' / 'pictures'
UA = 'SubhastaArchiveDesk/1.0 (https://github.com/Mikhail-Tik/subhasta)'
FREE = re.compile(r'public domain|publicdomain|\bcc0\b|no known restrictions|unaware of any copyright or other restrictions|not_in_copyright|creativecommons\.org/licenses/by(-sa)?/', re.I)
BAD = re.compile(r'\bnc\b|non-?commercial|\bnd\b|no-?deriv|/by-nc|/by-nd|in copyright|all rights reserved', re.I)
EUROPEANA_KEY = 'api2demo'   # Europeana's public demo key (documented by Europeana for trying the API)
PACE = {'loc': 4, 'europeana': 1, 'rijks': 1, 'met': 0.3, 'aic': 0.5, 'ia': 1}

def fetch(url, binary=False, tries=3, accept=None):
    for i in range(tries):
        try:
            h = {'User-Agent': UA, 'AIC-User-Agent': UA, 'Accept': accept or ('*/*' if binary else 'application/json')}
            with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=120) as f:
                data = f.read()
            if url.endswith('.gz') and not binary: data = gzip.decompress(data)
            return data if binary else json.loads(data.decode('utf-8'))
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and i < tries - 1: time.sleep(30 * (i + 1)); continue
            raise

def first_sentence(t):
    t = re.sub(r'<[^>]*>', ' ', str(t)); t = re.sub(r'\s+', ' ', t).strip()
    m = re.match(r'(.+?[.])(\s|$)', t)
    return (m.group(1) if m else t)[:200]

def year_of(t):
    m = re.search(r'1[0-9]{3}', str(t or ''))
    return int(m.group(0)) if m else None

# ---- the institutions: each returns (record, reason-if-held) ----
def aic(oid):
    j = fetch(f'https://api.artic.edu/api/v1/artworks/{oid}?fields=id,title,artist_title,artist_display,date_display,date_end,is_public_domain,image_id')
    d, cfg = j['data'], j.get('config', {})
    if not d.get('is_public_domain') or not d.get('image_id'): return None, 'not public domain or no image'
    base = (cfg.get('iiif_url') or 'https://www.artic.edu/iiif/2').rstrip('/')
    return {'title': d.get('title'), 'author': d.get('artist_title') or (d.get('artist_display') or '').split('\n')[0], 'year': d.get('date_end'),
            'page': f"https://www.artic.edu/artworks/{d['id']}", 'inst': {'en': 'Art Institute of Chicago', 'ru': 'Художественный институт Чикаго'},
            'lic': 'CC0 Public Domain Designation (Art Institute of Chicago open access)', 'img': f"{base}/{d['image_id']}/full/1686,/0/default.jpg",
            'u': f"{base}/{d['image_id']}/full/full/0/default.jpg"}, None

def loc(item):
    j = fetch(f'https://www.loc.gov/item/{item}/?fo=json')
    it = j.get('item', {})
    rights = it.get('rights_advisory') or it.get('rights') or ''
    rights = first_sentence(' '.join(rights) if isinstance(rights, list) else str(rights))
    if not FREE.search(rights) or BAD.search(rights): return None, f'rights: {rights[:80] or "none stated"}'
    files = [f for res in j.get('resources', []) for grp in res.get('files', []) for f in (grp if isinstance(grp, list) else [grp])]
    jpgs = sorted([f for f in files if f.get('mimetype') == 'image/jpeg' and f.get('url')], key=lambda f: (f.get('width') or 0) * (f.get('height') or 0))
    tif = [f for f in files if f.get('mimetype') in ('image/tiff', 'image/jp2') and f.get('url')]
    if not jpgs: return None, 'no image file'
    best = [f for f in jpgs if max(f.get('width') or 0, f.get('height') or 0) <= 4000] or jpgs
    names = it.get('contributor_names') or it.get('creator') or j.get('contributor') or []
    author = names[0] if isinstance(names, list) and names else (names if isinstance(names, str) else '')
    return {'title': it.get('title') or j.get('title'), 'author': author, 'year': year_of(it.get('date') or j.get('date')),
            'page': f'https://www.loc.gov/item/{item}/', 'inst': {'en': 'Library of Congress', 'ru': 'Библиотека Конгресса США'},
            'lic': rights, 'img': best[-1]['url'], 'u': (tif[-1]['url'] if tif else best[-1]['url'])}, None

def met(oid):
    d = fetch(f'https://collectionapi.metmuseum.org/public/collection/v1/objects/{oid}')
    if not d.get('isPublicDomain') or not d.get('primaryImage'): return None, 'not public domain or no image'
    return {'title': d.get('title'), 'author': d.get('artistDisplayName') or '', 'year': d.get('objectEndDate') or year_of(d.get('objectDate')),
            'page': d.get('objectURL') or f'https://www.metmuseum.org/art/collection/search/{oid}',
            'inst': {'en': 'The Metropolitan Museum of Art', 'ru': 'Метрополитен-музей'}, 'lic': 'CC0 (The Met Open Access)',
            'img': d['primaryImage'], 'u': d['primaryImage']}, None

def _walk(o):
    if isinstance(o, dict):
        yield o
        for v in o.values(): yield from _walk(v)
    elif isinstance(o, list):
        for v in o: yield from _walk(v)

def rijks(oid):
    d = fetch(f'https://id.rijksmuseum.nl/{oid}', accept='application/ld+json')
    names = [x.get('content') for x in d.get('identified_by', []) if x.get('type') == 'Name' and x.get('content')]
    number = next((x.get('content') for x in d.get('identified_by', []) if x.get('type') == 'Identifier' and x.get('content')), '')
    imgs, lic = [], ''
    for o in _walk(d.get('subject_of', [])):
        for ap in o.get('access_point', []) or []:
            if 'iiif' in str(ap.get('id', '')): imgs.append(ap['id'])
        for r in o.get('referred_to_by', []) or []:
            if r.get('_label') and FREE.search(r['_label'] + ' ' + json.dumps(r.get('classified_as', []))): lic = r['_label']
    if not imgs: return None, 'no image'
    if not lic or BAD.search(lic): return None, f'licence: {lic or "none stated"}'
    who = next((o.get('content') for o in _walk(d.get('produced_by', {})) if isinstance(o.get('content'), str) and ':' in o.get('content', '')), '')
    when = next((o.get('content') for o in _walk(d.get('produced_by', {}).get('timespan', {})) if isinstance(o.get('content'), str)), '')
    return {'title': names[0] if names else number, 'author': who, 'year': year_of(when), 'page': f'https://id.rijksmuseum.nl/{oid}',
            'inst': {'en': 'Rijksmuseum, Amsterdam', 'ru': 'Рейксмузеум, Амстердам'}, 'lic': f'{lic} (Rijksmuseum)',
            'img': imgs[0].replace('/full/max/', '/full/2000,/'), 'u': imgs[0]}, None

EU_LIC = [('publicdomain/mark', 'Public Domain Mark'), ('publicdomain/zero', 'CC0'), ('licenses/by-sa/', 'CC BY-SA'), ('licenses/by/', 'CC BY')]
def europeana_item(x):
    rights = (x.get('rights') or [''])[0]
    lab = next((l for k, l in EU_LIC if k in rights), None)
    if not lab or BAD.search(rights): return None, f'rights: {rights or "none"}'
    v = re.search(r'/(\d\.\d)/', rights)
    lic = f"{lab}{' ' + v.group(1) if v and lab.startswith('CC B') else ''} (Europeana: {rights})"
    img = (x.get('edmIsShownBy') or [None])[0]
    if not img: return None, 'no image'
    title = (x.get('title') or [''])[0]
    at = (x.get('edmIsShownAt') or [''])[0]
    creator = (x.get('dcCreator') or [''])[0]
    return {'title': title, 'author': '' if str(creator).startswith('http') else creator, 'year': year_of((x.get('year') or [''])[0]),
            'page': at if str(at).startswith('https://') else x.get('guid'), 'europeana': x.get('guid'),
            'inst': {'en': f"{(x.get('dataProvider') or ['?'])[0]} (via Europeana)", 'ru': f"{(x.get('dataProvider') or ['?'])[0]} (через Европеану)"},
            'lic': lic, 'img': img, 'u': img, 'preview': ((x.get('edmPreview') or [''])[0] + '&size=w400') if x.get('edmPreview') else None}, None

def europeana(rid):
    j = fetch('https://api.europeana.eu/record/v2/search.json?' + urllib.parse.urlencode({'wskey': EUROPEANA_KEY, 'query': f'europeana_id:"{rid}"', 'rows': 1, 'profile': 'standard'}))
    items = j.get('items') or []
    return europeana_item(items[0]) if items else (None, 'not found')

def ia(spec, by_age=False):
    ident, _, leaf = spec.partition('#')
    md = fetch(f'https://archive.org/metadata/{ident}').get('metadata', {})
    rights = ' '.join(str(md.get(k) or '') for k in ('licenseurl', 'rights', 'possible-copyright-status')).strip()
    yr = year_of(md.get('date'))
    use = None
    if FREE.search(rights) and not BAD.search(rights): lic = first_sentence(rights)
    elif by_age and yr and yr < 1929 and not BAD.search(rights):
        lic, use = f'Public domain in the United States (published {yr}); the item states no rights', 'reference'
    else: return None, f'rights: {rights[:80] or "none stated"}'
    n = leaf.lstrip('n') or '0'
    src = md.get('source_url') or md.get('source') or ''
    return {'title': f"{md.get('title', ident)} — leaf n{n}", 'author': md.get('creator') or '', 'year': yr,
            'page': f'https://archive.org/details/{ident}/page/n{n}/mode/1up', 'source': src if str(src).startswith('https://') else None,
            'inst': {'en': 'Internet Archive' + (f' (scan from {urllib.parse.urlparse(src).netloc})' if str(src).startswith('http') else ''),
                     'ru': 'Internet Archive' + (f' (скан: {urllib.parse.urlparse(src).netloc})' if str(src).startswith('http') else '')},
            'lic': lic, 'use': use, 'img': f'https://archive.org/download/{ident}/page/n{n}_w2000.jpg', 'u': f'https://archive.org/download/{ident}/page/n{n}.jpg'}, None

ADAPTERS = {'aic': aic, 'loc': loc, 'met': met, 'rijks': rijks, 'europeana': europeana, 'ia': ia}

# ---- search across the institutions ----
def s_aic(q, n):
    j = fetch('https://api.artic.edu/api/v1/artworks/search?' + urllib.parse.urlencode({'q': q, 'limit': n * 2, 'fields': 'id,title,artist_title,date_display,is_public_domain,image_id'}))
    return [(f"aic:{x['id']}", x['title'], x.get('artist_title'), x.get('date_display')) for x in j.get('data', []) if x.get('is_public_domain') and x.get('image_id')][:n]
def s_loc(q, n):
    j = fetch('https://www.loc.gov/search/?' + urllib.parse.urlencode({'q': q, 'fo': 'json', 'c': n, 'fa': 'online-format:image', 'at': 'results'}))
    return [(f"loc:{x['id'].rstrip('/').split('/')[-1]}", x.get('title'), '', x.get('date')) for x in j.get('results', []) if '/item/' in (x.get('id') or '')][:n]
def s_met(q, n):
    j = fetch('https://collectionapi.metmuseum.org/public/collection/v1.1/search?' + urllib.parse.urlencode({'q': q, 'hasImages': 'true', 'limit': n * 2}))
    out = []
    for oid in (j.get('objectIDs') or [])[:n * 2]:
        d = fetch(f'https://collectionapi.metmuseum.org/public/collection/v1/objects/{oid}'); time.sleep(0.2)
        if d.get('isPublicDomain') and d.get('primaryImage'): out.append((f'met:{oid}', d.get('title'), d.get('artistDisplayName'), d.get('objectDate')))
        if len(out) >= n: break
    return out
def s_rijks(q, n):
    out = []
    for field in ('title', 'description'):
        j = fetch('https://data.rijksmuseum.nl/search/collection?' + urllib.parse.urlencode({field: q, 'imageAvailable': 'true'}), accept='application/ld+json')
        for x in j.get('orderedItems', [])[:n]:
            oid = x['id'].rstrip('/').split('/')[-1]
            if any(o[0] == f'rijks:{oid}' for o in out): continue
            try:
                d = fetch(x['id'], accept='application/ld+json')
                t = next((y.get('content') for y in d.get('identified_by', []) if y.get('type') == 'Name'), '')
                out.append((f'rijks:{oid}', t, '', ''))
            except Exception: pass
            time.sleep(0.3)
    return out[:n]
def s_europeana(q, n):
    j = fetch('https://api.europeana.eu/record/v2/search.json?' + urllib.parse.urlencode({'wskey': EUROPEANA_KEY, 'query': q, 'rows': n, 'reusability': 'open', 'media': 'true', 'qf': 'TYPE:IMAGE'}))
    return [(f"europeana:{x['id']}", (x.get('title') or [''])[0], (x.get('dataProvider') or [''])[0], (x.get('year') or [''])[0]) for x in j.get('items', [])]
def s_ia(q, n):
    j = fetch('https://archive.org/advancedsearch.php?' + urllib.parse.urlencode({'q': q, 'fl[]': ['identifier', 'title', 'date', 'creator'], 'rows': n, 'output': 'json'}, doseq=True))
    return [(f"ia:{x['identifier']}", x.get('title'), x.get('creator'), str(x.get('date', ''))[:4]) for x in j['response']['docs']]
SEARCH = {'aic': s_aic, 'loc': s_loc, 'met': s_met, 'rijks': s_rijks, 'europeana': s_europeana, 'ia': s_ia}

def find_in_book(ident, text, n=5):
    """the leaves of a scanned book whose recognised text holds `text` (the Internet Archive's hOCR search text and page index)"""
    st = fetch(f'https://archive.org/download/{ident}/{ident}_hocr_searchtext.txt.gz', binary=True)
    st = gzip.decompress(st).decode('utf-8', 'replace')
    pi = json.loads(gzip.decompress(fetch(f'https://archive.org/download/{ident}/{ident}_hocr_pageindex.json.gz', binary=True)))
    norm = lambda s: re.sub(r'\s+', ' ', s).lower()
    hits, t = [], norm(text)
    for leaf, span in enumerate(pi):
        a, b = span[0], span[1]
        page = norm(st[a:b])
        if t in page:
            i = page.index(t)
            hits.append((leaf, page[max(0, i - 80): i + 120]))
    return hits[:n]

def harvest(spec_path, out_json, out_dir, max_px):
    spec = json.load(open(spec_path, encoding='utf-8'))
    out, report = [], []
    out_dir.mkdir(parents=True, exist_ok=True)
    for row in spec:
        kind, _, oid = row['src'].partition(':')
        key = re.sub(r'[^a-z0-9-]+', '-', row['key'].lower()).strip('-')
        try:
            fn = ADAPTERS[kind]
            rec, why = fn(oid, row.get('by_age', False)) if kind == 'ia' else fn(oid)
            if not rec: report.append(f'HELD {key}: {why}'); continue
            preview_only = False
            try:
                raw = fetch(rec['img'], binary=True)
            except Exception:
                if not rec.get('preview'): raise
                raw, preview_only = fetch(rec['preview'], binary=True), True   # the provider's server is gone or closed: Europeana's cached preview (400 px)
            im = Image.open(io.BytesIO(raw)); im.load()
            if im.mode not in ('RGB', 'L'): im = im.convert('RGB')
            im.thumbnail((max_px, max_px), Image.LANCZOS)
            f = out_dir / f'{key}.jpg'
            im.save(f, 'JPEG', quality=85, optimize=True, progressive=True)
            pic = {'key': key, 'page': rec['page'], 'inst': rec['inst'], 'author': re.sub(r'\s+', ' ', str(rec.get('author') or '')).strip(),
                   'year': row.get('year') or rec.get('year'), 'lic': rec['lic'], 'u': rec['u'], 'w': im.width, 'h': im.height,
                   'title': rec.get('title'), 'cap': row.get('cap'), 'use': rec.get('use') or ('reference' if preview_only else None), 'source': rec.get('source'), 'europeana': rec.get('europeana'),
                   'preview_only': preview_only or None, 'at': rec.get('page') if preview_only else None}
            out.append({'for': row.get('for'), 'pic': {k: v for k, v in pic.items() if v not in (None, '')}})
            report.append(f'{"PREV" if preview_only else "OK  "} {key}: {im.width}x{im.height} {f.stat().st_size // 1024} KB · {str(rec.get("title"))[:70]} · {rec["lic"][:50]}')
        except Exception as e:
            report.append(f'FAIL {key}: {str(e)[:140]}')
        time.sleep(PACE.get(kind, 1))
    if out_json: json.dump(out, open(out_json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\n'.join(report))

def main():
    a = sys.argv[1:]
    opt = lambda name, default: (a[a.index(name) + 1] if name in a else default)
    if '--search' in a:
        q, n = opt('--search', ''), int(opt('--n', 8))
        for src in opt('--in', 'aic,loc,met,rijks,europeana,ia').split(','):
            try: rows = SEARCH[src](q, n)
            except Exception as e: print(f'## {src}: ERROR {str(e)[:120]}'); continue
            print(f'## {src}: {len(rows)}')
            for r in rows: print('  ', r[0], '|', str(r[1] or '')[:100], '|', str(r[2] or '')[:40], '|', r[3] or '')
            time.sleep(PACE.get(src, 1))
        return
    if '--find' in a:
        i = a.index('--find'); ident, text = a[i + 1].split(':', 1)[1], a[i + 2]
        for leaf, ctx in find_in_book(ident, text, int(opt('--n', 5))): print(f'n{leaf}: …{ctx}…')
        return
    pos = [x for i, x in enumerate(a) if not x.startswith('--') and (i == 0 or not a[i - 1].startswith('--'))]
    harvest(pos[0], pos[1] if len(pos) > 1 else None, pathlib.Path(opt('--out', str(OUT_DIR))), int(opt('--max', 1600)))

if __name__ == '__main__':
    main()

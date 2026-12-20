#!/usr/bin/env python3
"""tools/harvest_pics.py — pictures from museums' and libraries' open collections, with their provenance (v68).

    python3 -I tools/harvest_pics.py SPEC.json [OUT.json]

SPEC is a list of {"key": "crimea-fenton-valley", "src": "aic:146114" | "loc:2005678333", "cap": {"en", "ru"}, "year"?: 1855}.
For each row the tool reads the institution's own record (the Art Institute of Chicago's API; the Library of Congress's JSON API),
keeps the picture only when the institution marks it public domain, CC0 or "No known restrictions on publication", downloads the
institution's image, writes a web copy (longest side 1600 px, JPEG) to data/research/v35/pictures/<key>.jpg and prints the `pic`
object for the contract (CONTRACT.md: key, page, inst, author, year, lic, u, w, h, cap). `u` is the institution's full-resolution
original (IIIF full size or the TIFF master), for the 1:1 reconstruction. Nothing is invented: every URL comes from the record.
Requests are paced (the Library of Congress allows about 20 a minute; a 429 waits and retries twice)."""
import io, json, pathlib, re, sys, time, urllib.parse, urllib.request
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / 'data' / 'research' / 'v35' / 'pictures'
UA = 'SubhastaArchiveDesk/1.0 (https://github.com/Mikhail-Tik/subhasta)'
FREE = re.compile(r'public domain|\bcc0\b|no known restrictions|unaware of any copyright or other restrictions', re.I)
def first_sentence(t):
    t = re.sub(r'<[^>]*>', ' ', str(t)); t = re.sub(r'\s+', ' ', t).strip()
    m = re.match(r'(.+?[.])(\s|$)', t)
    return (m.group(1) if m else t)[:200]
MAX_SIDE = 1600

def fetch(url, binary=False, tries=3):
    for i in range(tries):
        try:
            r = urllib.request.Request(url, headers={'User-Agent': UA, 'AIC-User-Agent': UA, 'Accept': '*/*' if binary else 'application/json'})
            with urllib.request.urlopen(r, timeout=90) as f:
                data = f.read()
            return data if binary else json.loads(data.decode('utf-8'))
        except urllib.error.HTTPError as e:
            if e.code == 429 and i < tries - 1: time.sleep(45 * (i + 1)); continue
            raise

def aic(oid):
    j = fetch(f'https://api.artic.edu/api/v1/artworks/{oid}?fields=id,title,artist_title,artist_display,date_display,date_end,is_public_domain,image_id,credit_line')
    d, cfg = j['data'], j.get('config', {})
    if not d.get('is_public_domain') or not d.get('image_id'): return None, 'not public domain or no image'
    base = (cfg.get('iiif_url') or 'https://www.artic.edu/iiif/2').rstrip('/')
    return {'title': d.get('title'), 'author': d.get('artist_title') or (d.get('artist_display') or '').split('\n')[0], 'date': d.get('date_display'),
            'year': d.get('date_end'), 'page': f"https://www.artic.edu/artworks/{d['id']}", 'inst': {'en': 'Art Institute of Chicago', 'ru': 'Художественный институт Чикаго'},
            'lic': 'CC0 Public Domain Designation (Art Institute of Chicago open access)', 'img': f"{base}/{d['image_id']}/full/1686,/0/default.jpg",
            'u': f"{base}/{d['image_id']}/full/full/0/default.jpg"}, None

def loc(item):
    j = fetch(f'https://www.loc.gov/item/{item}/?fo=json')
    it = j.get('item', {})
    rights = it.get('rights_advisory') or it.get('rights') or ''
    rights = first_sentence(' '.join(rights) if isinstance(rights, list) else str(rights))
    if not FREE.search(rights): return None, f'rights: {rights[:80] or "none stated"}'
    files = [f for res in j.get('resources', []) for grp in res.get('files', []) for f in (grp if isinstance(grp, list) else [grp])]
    jpgs = sorted([f for f in files if f.get('mimetype') == 'image/jpeg' and f.get('url')], key=lambda f: (f.get('width') or 0) * (f.get('height') or 0))
    tif = [f for f in files if f.get('mimetype') == 'image/tiff' and f.get('url')]
    if not jpgs: return None, 'no image file'
    best = [f for f in jpgs if max(f.get('width') or 0, f.get('height') or 0) <= 4000] or jpgs
    names = it.get('contributor_names') or it.get('creator') or j.get('contributor') or []
    author = names[0] if isinstance(names, list) and names else (names if isinstance(names, str) else '')
    date = it.get('date') or j.get('date') or ''
    m = re.search(r'1[0-9]{3}', str(date))
    return {'title': it.get('title') or j.get('title'), 'author': author, 'date': date, 'year': int(m.group(0)) if m else None,
            'page': f'https://www.loc.gov/item/{item}/', 'inst': {'en': 'Library of Congress', 'ru': 'Библиотека Конгресса США'},
            'lic': rights.strip(), 'img': best[-1]['url'], 'u': (tif[-1]['url'] if tif else best[-1]['url'])}, None

def main():
    spec = json.load(open(sys.argv[1], encoding='utf-8'))
    out, report = [], []
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for row in spec:
        kind, _, oid = row['src'].partition(':')
        key = re.sub(r'[^a-z0-9-]+', '-', row['key'].lower()).strip('-')
        try:
            rec, why = (aic if kind == 'aic' else loc)(oid)
            if not rec: report.append(f'HELD {key}: {why}'); continue
            raw = fetch(rec['img'], binary=True)
            im = Image.open(io.BytesIO(raw)); im.load()
            if im.mode not in ('RGB', 'L'): im = im.convert('RGB')
            im.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
            f = OUT_DIR / f'{key}.jpg'
            im.save(f, 'JPEG', quality=84, optimize=True, progressive=True)
            pic = {'key': key, 'page': rec['page'], 'inst': rec['inst'], 'author': re.sub(r'\s+', ' ', str(rec['author'] or '')).strip(),
                   'year': row.get('year') or rec['year'], 'lic': rec['lic'], 'u': rec['u'], 'w': im.width, 'h': im.height,
                   'title': rec['title'], 'cap': row.get('cap')}
            out.append({'for': row.get('for'), 'pic': {k: v for k, v in pic.items() if v not in (None, '')}})
            report.append(f'OK   {key}: {im.width}x{im.height} {f.stat().st_size // 1024} KB · {str(rec["title"])[:70]} · {rec["lic"][:40]}')
        except Exception as e:
            report.append(f'FAIL {key}: {str(e)[:120]}')
        time.sleep(4 if kind == 'loc' else 1)
    if len(sys.argv) > 2: json.dump(out, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\n'.join(report))

if __name__ == '__main__':
    main()

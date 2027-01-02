#!/usr/bin/env python3
"""tools/rights_registry.py — one register of the rights of every picture the project shows or works from (v70).

    python3 -I tools/rights_registry.py            # writes data/research/rights/registry.json and data/research/rights/REGISTRY.md

It reads the records the harvesters and editors already keep, and checks each file on disk:
  - museum and library pictures (`pic` objects with a `key`) in data/research/v35 and v36 stories and in the v70 harvests;
  - the archive sheets of ChronoGlobe (data/research/v56/archive_cities.json, data/research/v60/scenes_1812.json, v51/archive_loc.json);
  - the portraits of ChronoGlobe's reading shelf (data/research/rights/reading_portraits.json);
  - the pictures hanging in ChronoGlobe's house of Ivan Morozov (data/research/rights/house_pictures.json);
  - the project's own maps of Lomonosov's laboratory (data/research/rights/lomonosov_maps.json) and of Mendeleev's dream (mendeleev_maps.json), the light plates of sodium on water (alkali_plates.json) and of the case with the elements (setka_plates.json);
  - the pictures of the school subjects, frames of the project's own scenes (data/research/rights/subject_pictures.json);
  - the 1812 reference pack (data/research/refs/1812/manifest.json; never shown on the website).
For each picture: where it is used, the file, its size in pixels and kilobytes, the institution, the object's page, the rights line
as the institution gives it, the full-resolution original, the year, and the day it was read. A picture whose rights line is not
one of the open forms, or whose file is missing, is listed under «To check». Pictures still taken from Wikimedia Commons (the
`file` pictures of the older stories, shown through the reader's browser) are counted apart, as the list to replace."""
import hashlib, json, pathlib, re
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
R = ROOT / 'data' / 'research'
OUT = R / 'rights'
OPEN = re.compile(r'public domain|publicdomain|\bcc0\b|no known restrictions|unaware of any copyright|no copyright|not.in.copyright|free to use and reuse|creativecommons\.org/licenses/by(-sa)?/|made in this project|\bcc by(-sa)?\b', re.I)
BAD = re.compile(r'\bnc\b|non-?commercial|\bnd\b|no-?deriv|(?<!not )in copyright|all rights reserved|not evaluated', re.I)

def size(f):
    try:
        with Image.open(f) as im: return im.width, im.height
    except Exception: return None, None

def walk(o, path=''):
    if isinstance(o, dict):
        yield path, o
        for k, v in o.items(): yield from walk(v, f'{path}/{k}')
    elif isinstance(o, list):
        for i, v in enumerate(o): yield from walk(v, f'{path}[{i}]')

def text(v):
    return v.get('en') or v.get('ru') or '' if isinstance(v, dict) else str(v or '')

def main():
    rows, commons = {}, []
    def add(key, file, used, **kw):
        r = rows.setdefault(key, {'key': key, 'file': str(file.relative_to(ROOT)) if file else None, 'used': [], **kw})
        if used not in r['used']: r['used'].append(used)
    pic_dirs = [R / 'v35' / 'pictures', R / 'refs' / '1812' / 'plates', R / 'refs' / '1812' / 'borodino']
    # 1. stories and harvests: `pic` objects
    for f in sorted([*(R / 'v35').glob('stories_*.json'), *(R / 'v36').glob('stories_*.json'), *(R / 'v70').glob('harvest_*.json')]):
        d = json.load(open(f, encoding='utf-8'))
        for path, o in walk(d):
            p = o.get('pic') if isinstance(o.get('pic'), dict) else None
            for q in ([p] if p else []) + [x for x in (o.get('pics') or o.get('photos') or []) if isinstance(x, dict)]:
                if q.get('file') and not q.get('key'):
                    commons.append({'where': f'{f.relative_to(ROOT)}{path}', 'file': q['file'], 'lic': q.get('lic')}); continue
                if not q.get('key'): continue
                img = next((d0 / f'{q["key"]}.{e}' for d0 in pic_dirs for e in ('jpg', 'jpeg', 'png') if (d0 / f'{q["key"]}.{e}').exists()), None)
                used = f'{f.relative_to(ROOT)}' + (f' → {", ".join(o["for"])}' if isinstance(o.get('for'), list) else '')
                add(q['key'], img, used, inst=text(q.get('inst')), page=q.get('page'), rights=q.get('lic'), original=q.get('u'),
                    title=q.get('title') or text(q.get('cap')), author=q.get('author'), year=q.get('year'), w0=q.get('w0'), h0=q.get('h0'),
                    use=q.get('use') or 'website')
    # 2. ChronoGlobe archive sheets
    for f, key in ((R / 'v56' / 'archive_cities.json', 'items'), (R / 'v60' / 'scenes_1812.json', 'sheets'), (R / 'v51' / 'archive_loc.json', 'items')):
        if not f.exists(): continue
        for s in json.load(open(f, encoding='utf-8')).get(key, []):
            img = ROOT / 'docs' / 'img' / 'relief' / 'archive' / s['file'] if s.get('file') else None
            add(f'archive-{s.get("id") or s.get("file")}', img if img and img.exists() else None, f'{f.relative_to(ROOT)} (ChronoGlobe)',
                inst=s.get('institution'), page=s.get('itemUrl'), rights=s.get('rights'), original=s.get('src') or s.get('itemUrl'),
                title=s.get('titleOriginal') or s.get('title'), author=s.get('creator'), year=s.get('date'), use='chronoglobe')
    # 2b. the portraits of ChronoGlobe's reading shelf (files beside chrono/src/data/eras/europe/reading.ts)
    #     and the pictures that hang in a scene's house (files beside chrono/src/data/eras/timemachine/prechistenka-1919.ts)
    #     and the textures ChronoGlobe makes from open packs (files beside the code that draws them: the skin of the detailed heads)
    for rp in (OUT / 'reading_portraits.json', OUT / 'house_pictures.json', OUT / 'lomonosov_maps.json', OUT / 'mendeleev_maps.json', OUT / 'subject_pictures.json', OUT / 'textures.json',
               OUT / 'torzhok_prints.json', OUT / 'alkali_plates.json', OUT / 'setka_plates.json', OUT / 'faraday_plates.json'):
        if not rp.exists(): continue
        for q in json.load(open(rp, encoding='utf-8')).get('items', []):
            img = ROOT / q['file']
            add(q['key'], img if img.exists() else None, q['used'], inst=q.get('inst'), page=q.get('page'), rights=q.get('rights'),
                original=q.get('original'), title=q.get('title'), author=q.get('author'), year=q.get('year'), use='chronoglobe')
    # 2c. Original digital illustrations have no lending institution. Track the
    # precise outputs, not an open licence on photos of the people depicted.
    # The raster of public elevation data uses the existing open-licence check.
    flight = OUT / 'gagarin_1961.json'
    originals = set()
    if flight.exists():
        for q in json.loads(flight.read_text(encoding='utf-8'))['items']:
            img = ROOT / q['file']
            if img.is_file() and hashlib.sha256(img.read_bytes()).hexdigest() != q['sha256']:
                raise ValueError(f"Recheck rights for changed file {img}")
            if (q['origin'] == 'project-output' and q['original'] == q['file']
                    and img.parent == ROOT / 'chrono/briefs/gagarin-1961/shag-3/sketches'
                    and img.name in {'portrait.png', 'field.png'}
                    and q['key'] == 'vostok-' + img.stem
                    and q['page'] == 'https://openai.com/policies/terms-of-use/'
                    and q['rights'] == ('As between you and OpenAI, and to the extent permitted by applicable law, '
                                        'you (a) retain your ownership rights in Input and (b) own the Output.')
                    and q['author'] == 'Project illustration · OpenAI ImageGen'
                    and q['key'] not in rows):
                originals.add(q['key'])
            add(q['key'], img if img.is_file() else None, q['used'], use='reference' if q['key'] in originals else 'chronoglobe',
                **{k: q[k] for k in ('inst', 'page', 'rights', 'original', 'title', 'author', 'origin', 'sha256')})
    # 3. the 1812 reference pack
    m = R / 'refs' / '1812' / 'manifest.json'
    if m.exists():
        for q in json.load(open(m, encoding='utf-8')).get('items', []):
            img = next((d0 / f'{q["key"]}.jpg' for d0 in pic_dirs if (d0 / f'{q["key"]}.jpg').exists()), None)
            add(q['key'], img, str(m.relative_to(ROOT)), inst=text(q.get('inst')), page=q.get('page'), rights=q.get('lic'), original=q.get('u'),
                title=q.get('title'), author=q.get('author'), year=q.get('year'), use=q.get('use') or 'reference')
    out = []
    for r in rows.values():
        f = ROOT / r['file'] if r['file'] else None
        w, h = size(f) if f else (None, None)
        r.update({'w': w, 'h': h, 'kb': f.stat().st_size // 1024 if f else None})
        lic = str(r.get('rights') or '')
        if r['key'] in originals:
            r['status'] = 'open' if f and w and h else 'missing file'
        else:
            r['status'] = 'missing file' if not f else 'open' if OPEN.search(lic) and not BAD.search(lic) else 'to check'
        out.append({k: v for k, v in r.items() if v not in (None, '', [])})
    out.sort(key=lambda r: (r['status'] != 'open', r.get('use', ''), r['key']))
    OUT.mkdir(parents=True, exist_ok=True)
    summary = {'pictures': len(out), 'open': sum(r['status'] == 'open' for r in out), 'to_check': sum(r['status'] == 'to check' for r in out),
               'missing_file': sum(r['status'] == 'missing file' for r in out), 'commons_to_replace': len(commons),
               'at_least_2000px': sum(max(r.get('w') or 0, r.get('h') or 0) >= 2000 for r in out),
               'original_at_least_2000px': sum(max(r.get('w0') or r.get('w') or 0, r.get('h0') or r.get('h') or 0) >= 2000 for r in out)}
    json.dump({'what': 'Rights register of the pictures (tools/rights_registry.py). Each row: the file, the institution, the object page, '
               'the rights line as the institution gives it, the original, where the picture is used.', 'summary': summary,
               'pictures': out, 'commons_to_replace': commons}, open(OUT / 'registry.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    md = ['# Rights register of the pictures', '',
          'Written by `tools/rights_registry.py` from the harvest records; do not edit by hand. Every borrowed picture is taken only where the '
          'holding institution itself marks it free to reuse, and the line below is its own wording. "Original" is the institution\'s '
          'full-resolution file; the website shows a web copy.', '',
          'Original project illustrations are listed separately by origin and file digest in the JSON. For these files, '
          '“open” refers to the project’s right to use its own output. It does not grant a public licence to third parties.', '',
          f"**{summary['pictures']} pictures**: {summary['open']} open, {summary['to_check']} to check, {summary['missing_file']} without a file; "
          f"{summary['at_least_2000px']} web copies of 2000 px or more, {summary['original_at_least_2000px']} originals of 2000 px or more. "
          f"Older story pictures still read from Wikimedia Commons: {summary['commons_to_replace']} (to replace).", '',
          '| Picture | Institution | Rights, as the institution gives them | Web copy | Used in |', '|---|---|---|---|---|']
    esc = lambda s: str(s or '').replace('|', '/').replace('\n', ' ')
    for r in out:
        name = f"[{esc(r.get('title') or r['key'])[:80]}]({r['page']})" if r.get('page') else esc(r.get('title') or r['key'])[:80]
        px = f"{r['w']}×{r['h']}, {r['kb']} KB" if r.get('w') else '—'
        rights = esc(r.get('rights'))
        if r['key'] in originals:
            rights = rights.replace('you (a) retain your ownership rights in Input and (b)', 'you […]')
        md.append(f"| {name}{' · ' + esc(r.get('author'))[:40] if r.get('author') else ''} | {esc(r.get('inst'))[:60]} | {rights[:110]}"
                  f"{' **(' + r['status'] + ')**' if r['status'] != 'open' else ''} | {px} | {esc('; '.join(r['used']))[:90]} |")
    (OUT / 'REGISTRY.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    print(f"rights register: {summary}")

if __name__ == '__main__':
    main()

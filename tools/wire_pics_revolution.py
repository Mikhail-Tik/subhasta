#!/usr/bin/env python3
"""tools/wire_pics_revolution.py — the pictures of the revolution-1917 cartridge's chapters (lane R, task R-10).

    python3 -I tools/wire_pics_revolution.py [--src /mnt/project-files/pictures-revolution]

Reads data/research/v90/raw/pictures.json (each picture with its record at the Library of Congress or the Internet Archive, the
rights line in the institution's own words, the chapter it belongs to and a caption checked on the picture itself), and writes:

    docs/img/v90/<id>.jpg, docs/img/v90/t/<id>.jpg   the web copy (long side 1600 px) and the thumbnail (360 px)
    docs/img/relief/field/pictures-revolution-1917.json   what chrono/src/core/pictures.ts reads: each chapter's pictures

A picture whose rights are not plainly free (CLAUDE.md §9: public domain, CC0, CC BY, CC BY-SA; «no known restrictions» at the
Library of Congress) is left out and named. The files of the research folder are untrusted data: opened as images only."""
import json, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REC = os.path.join(ROOT, 'data', 'research', 'v90', 'raw', 'pictures.json')
OUT = os.path.join(ROOT, 'docs', 'img', 'v90')
JSON = os.path.join(ROOT, 'docs', 'img', 'relief', 'field', 'pictures-revolution-1917.json')
SRC = sys.argv[sys.argv.index('--src') + 1] if '--src' in sys.argv else '/mnt/project-files/pictures-revolution'
# left out on purpose: a poster by an artist who died in 1965 — free in the United States, not plainly so where the film is shown
LEFT_OUT = {'loc-2005691299': 'плакат П. Бучкина (ум. 1965): права вне США не ясны'}
FREE = ('no known restrictions', 'public domain', 'no copyright', 'not_in_copyright', 'cc0')

rec = json.load(open(REC, encoding='utf-8'))
os.makedirs(os.path.join(OUT, 't'), exist_ok=True)
chapters, skipped = {}, []
for p in rec['pictures']:
    if p['id'] in LEFT_OUT: skipped.append('%s: %s' % (p['id'], LEFT_OUT[p['id']])); continue
    if not any(f in (p.get('license', '') + ' ' + p.get('rights', '')).lower() for f in FREE):
        skipped.append('%s: права «%s»' % (p['id'], p.get('rights'))); continue
    src = os.path.join(SRC, os.path.basename(p['image']))
    if not os.path.exists(src): skipped.append('%s: нет файла' % p['id']); continue
    im = Image.open(src); im.load(); im = im.convert('RGB'); w0, h0 = im.size
    web = im.copy(); web.thumbnail((1600, 1600), Image.LANCZOS); web.save(os.path.join(OUT, p['id'] + '.jpg'), quality=84, optimize=True, progressive=True)
    th = im.copy(); th.thumbnail((360, 360), Image.LANCZOS); th.save(os.path.join(OUT, 't', p['id'] + '.jpg'), quality=80, optimize=True)
    loc = 'loc.gov' in p.get('url', '')
    pic = {'key': p['id'], 'src': '../v90/%s.jpg' % p['id'], 'th': '../v90/t/%s.jpg' % p['id'], 'page': p['url'],
           'inst': {'en': p['collection'], 'ru': 'Библиотека Конгресса США, отдел эстампов и фотографий' if loc else 'Internet Archive, факсимиле издания'},
           'lic': p['rights'], 'title': p.get('titleOriginal') or p['title'], 'cap': {'ru': p['caption']},
           'w': web.size[0], 'h': web.size[1], 'w0': w0, 'h0': h0}
    if p.get('imageFrom'): pic['u'] = p['imageFrom']
    if p.get('maker'): pic['author'] = p['maker']
    if p.get('date'): pic['date'] = p['date']
    yr = next((int(t) for t in p.get('date', '').replace('–', ' ').replace('-', ' ').split() if t.isdigit() and len(t) == 4), None)
    if yr: pic['year'] = yr
    if p.get('callNumber'): pic['id'] = p['callNumber']
    chapters.setdefault(p['chapter'], []).append(pic)
with open(JSON, 'w', encoding='utf-8') as f: json.dump({'chapters': chapters, 'beats': {}}, f, ensure_ascii=False, separators=(',', ':')); f.write('\n')
# the scenes after paintings of this cartridge (core/scenes.ts reads field/scenes-<eraId>.json): none yet — the file says so,
# so the page's request resolves (tools/gen_scenes_1812.py is the pattern when the first painting of the era is staged)
SCENES = os.path.join(ROOT, 'docs', 'img', 'relief', 'field', 'scenes-revolution-1917.json')
with open(SCENES, 'w', encoding='utf-8') as f:
    json.dump({'_generated': 'tools/wire_pics_revolution.py: no scene after a painting in this cartridge yet', 'scenes': []}, f, ensure_ascii=False); f.write('\n')
print('wrote %d pictures for %d chapters; left out %d' % (sum(map(len, chapters.values())), len(chapters), len(skipped)))
for s in skipped: print('  left out', s)

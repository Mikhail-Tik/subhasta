#!/usr/bin/env python3
"""tools/ia_pages_revolution.py — read a page of an Internet Archive facsimile by its printed number (lane R, ChronoGlobe).

    python3 -I tools/ia_pages_revolution.py ITEM find "слова из текста" [--max 8]   where the words stand: leaf, printed page, line
    python3 -I tools/ia_pages_revolution.py ITEM page N                               the recognised text of printed page N
    python3 -I tools/ia_pages_revolution.py ITEM leaf L                               the text of leaf L (scan order)
    python3 -I tools/ia_pages_revolution.py ITEM image L [OUT.jpg]                    the picture of leaf L, for the second reading

The text is the archive's own recognition (hOCR search text, split by its page index); the printed number of each leaf is the
archive's page_numbers.json. A page so found is cited by the printed number («с. 123»); where the archive gives none, by the leaf
(«л. 123 копии»). Recognition errs: a quotation is checked on the leaf's image before it is marked V. Files are cached in
/tmp/ia-cache/<ITEM>/ (untrusted data: read, never run)."""
import gzip, json, os, re, sys, urllib.request

def get(url, path):
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        req = urllib.request.Request(url, headers={'User-Agent': 'chronoglobe-research/1.0'})
        with urllib.request.urlopen(req, timeout=120) as r, open(path + '.part', 'wb') as f: f.write(r.read())
        os.replace(path + '.part', path)
    return path

def load(item):
    base = '/tmp/ia-cache/%s/' % item
    dl = 'https://archive.org/download/%s/%s' % (item, item)
    text = gzip.open(get(dl + '_hocr_searchtext.txt.gz', base + 'search.txt.gz'), 'rt', encoding='utf-8').read()
    index = json.load(gzip.open(get(dl + '_hocr_pageindex.json.gz', base + 'index.json.gz'), 'rt'))
    try: nums = json.load(open(get(dl + '_page_numbers.json', base + 'pages.json')))
    except Exception: nums = {'pages': []}
    printed = {}
    for p in nums.get('pages', []):
        if p.get('pageNumber'): printed[int(p['leafNum'])] = str(p['pageNumber'])
    pages = [text[a:b] for a, b, *_ in index]
    return pages, printed

def main():
    if len(sys.argv) < 4: sys.exit(__doc__)
    item, mode, arg = sys.argv[1], sys.argv[2], sys.argv[3]
    if mode == 'image':
        out = sys.argv[4] if len(sys.argv) > 4 else '/tmp/ia-cache/%s/leaf%s.jpg' % (item, arg)
        get('https://archive.org/download/%s/page/n%d.jpg' % (item, int(arg)), out); print(out); return
    pages, printed = load(item)
    if mode == 'leaf': print('leaf %s · printed %s\n%s' % (arg, printed.get(int(arg), '—'), pages[int(arg)])); return
    if mode == 'page':
        hits = [l for l, n in printed.items() if n == arg]
        if not hits: sys.exit('no leaf carries printed page %s' % arg)
        for l in hits: print('leaf %d · printed %s\n%s' % (l, arg, pages[l]))
        return
    if mode == 'find':
        most = int(sys.argv[sys.argv.index('--max') + 1]) if '--max' in sys.argv else 8
        words = re.sub(r'\s+', ' ', arg.lower()).strip()
        n = 0
        for l, t in enumerate(pages):
            flat = re.sub(r'\s+', ' ', t.lower())
            i = flat.find(words)
            if i < 0: continue
            print('leaf %d · printed %s · …%s…' % (l, printed.get(l, '—'), flat[max(0, i - 160): i + len(words) + 160]))
            n += 1
            if n >= most: break
        if not n: print('not found')
        return
    sys.exit(__doc__)

main()

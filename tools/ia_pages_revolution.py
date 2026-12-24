#!/usr/bin/env python3
"""tools/ia_pages_revolution.py — read a page of an Internet Archive facsimile by its printed number (lane R, ChronoGlobe).

    python3 -I tools/ia_pages_revolution.py ITEM find "слова из текста" [--max 8]   where the words stand: leaf, printed page, line
    python3 -I tools/ia_pages_revolution.py ITEM page N                               the recognised text of printed page N
    python3 -I tools/ia_pages_revolution.py ITEM leaf L                               the text of leaf L (scan order)
    python3 -I tools/ia_pages_revolution.py ITEM image L [OUT.jpg]                    the picture of leaf L, for the second reading

    python3 -I tools/ia_pages_revolution.py ITEM check                                where our numbers and the archive's differ

The text is the archive's own recognition (hOCR search text, split by its page index). The printed number of each leaf is read, not
taken on trust: the archive's page_numbers.json comes from the same recognition and misreads whole runs of headers (in part 2 of
Mikhailovsky-Danilevsky, 1840, «212»–«299» stand as 912–999 and «300»–«410» as 500–600, so a quotation on p. 323 was cited as
p. 523). `derive` walks the leaves in scan order, takes a number (the archive's, or a bare number on the first or last line of the
leaf) only where it keeps the run of pages going (the offset between leaf and page moves by a plate or two, never by a hundred), mends
a number one digit off by the digits recognition confuses (3 and 5, 2 and 9, 1 and 7, 0 and 9, 6 and 8), and fills a leaf between
two leaves of one run. Where neither fits, the leaf has no number, and the archive's is shown beside it marked as unchecked. A page so
found is cited by the printed number («с. 123»); where there is none, by the leaf («л. 123 копии»). Recognition errs: a quotation is
checked on the leaf's image before it is marked V, and the number on the image's header is the one that counts. Files are cached in
$IA_CACHE or /tmp/ia-cache/<ITEM>/ (untrusted data: read, never run)."""
import gzip, json, os, re, sys, urllib.request

def get(url, path):
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        req = urllib.request.Request(url, headers={'User-Agent': 'chronoglobe-research/1.0'})
        with urllib.request.urlopen(req, timeout=120) as r, open(path + '.part', 'wb') as f: f.write(r.read())
        os.replace(path + '.part', path)
    return path

CONFUSED = {'3': '5', '5': '3', '2': '9', '9': '20', '1': '7', '7': '1', '0': '9', '6': '8', '8': '6'}
WINDOW, AGREE = 6, 2.5
DRIFT = 3      # how far the offset between leaf and page may move from one numbered leaf to the next (plates, blank leaves)

def head(text):
    """the page header as recognised: a bare number on the first or the last line of a leaf, else a number standing at the very
    start or end of the first line (a running head «206  ДНИ СВЯЩЕННАГО КОРОНОВАНІЯ  XXVI»); or None"""
    lines = [x.strip() for x in text.split('\n') if x.strip()]
    for x in lines[:1] + lines[-1:]:
        m = re.fullmatch(r'[^\w]*(\d{1,4})[^\w]{0,3}', x)
        if m: return int(m.group(1))
    if lines:
        first = lines[0][:90]
        m = re.match(r'[^\w]{0,3}(\d{1,4})(?!\d)(?![.,]\d)', first) or re.search(r'(?<![\d.,])(\d{1,4})[^\w]{0,3}$', first)
        if m and not (len(m.group(1)) == 4 and m.group(1)[:2] in ('17', '18', '19')): return int(m.group(1))
    return None

def variants(n):
    """the number and those one confused digit away from it"""
    s, out = str(n), [n]
    for i, c in enumerate(s):
        for d in CONFUSED.get(c, ''):
            v = s[:i] + d + s[i + 1:]
            if v and v[0] != '0': out.append(int(v))
    return out

def derive(pages, archive=None):
    """leaf -> printed page, read from the headers recognised on the leaves themselves and from the run of the book.

    The archive's own numbers are not used: they come from the same recognition and then are laid out leaf by leaf, so one misread
    header shifts a whole run. Each leaf's header proposes an offset between leaf and page (as read, or with one confused digit
    mended); the offset taken is the one that the headers of the next few leaves bear out, close to the run so far (plates and maps
    move it by a leaf or two). A leaf between two leaves of one run takes its place in the run; any other leaf has no number."""
    heads = {l: h for l, t in enumerate(pages) for h in [head(t)] if h is not None}
    leaves = sorted(heads)
    offs = {l: {v - l: v == heads[l] for v in variants(heads[l])} for l in leaves}   # offset -> read as printed (not mended)
    def support(k, o):
        """how many of this and the next headers bear out offset o, within a leaf"""
        # a header read as printed counts in full, one mended by a confused digit by half: a misreading must not outvote the page
        return sum(max([1 if exact else 0.5 for q, exact in offs[x].items() if abs(o - q) <= 1] or [0]) for x in leaves[k:k + WINDOW])
    def best(k, near):
        l = leaves[k]
        cands = [o for o in offs[l] if near is None or abs(o - near) <= DRIFT]
        scored = sorted(((support(k, o), offs[l][o], -abs(o - near) if near is not None else 0, o) for o in cands), reverse=True)
        return scored[0] if scored else None
    got, off = {}, None
    for k, l in enumerate(leaves):
        pick = best(k, off)
        if pick and pick[0] >= AGREE: off = pick[3]; got[l] = l + off; continue
        # the run is lost or the numbering starts again: take only an offset that most of the next headers agree on
        pick = best(k, None)
        if pick and pick[0] >= WINDOW - 1 and (off is None or pick[3] < off + DRIFT): off = pick[3]; got[l] = l + off
    known = sorted(got)
    # a lone leaf off the run on both sides is a header read wrong, not a plate: the run of its neighbours decides
    for i in range(1, len(known) - 1):
        a, l, b = known[i - 1], known[i], known[i + 1]
        if got[a] - a == got[b] - b != got[l] - l: got[l] = l + (got[a] - a)
    for a, b in zip(known, known[1:]):
        if got[a] - a == got[b] - b:
            for l in range(a + 1, b): got[l] = l + (got[a] - a)
    return got

def load(item):
    base = os.path.join(os.environ.get('IA_CACHE', '/tmp/ia-cache'), item) + '/'
    dl = 'https://archive.org/download/%s/%s' % (item, item)
    text = gzip.open(get(dl + '_hocr_searchtext.txt.gz', base + 'search.txt.gz'), 'rt', encoding='utf-8').read()
    index = json.load(gzip.open(get(dl + '_hocr_pageindex.json.gz', base + 'index.json.gz'), 'rt'))
    try: nums = json.load(open(get(dl + '_page_numbers.json', base + 'pages.json')))
    except Exception: nums = {'pages': []}
    archive = {}
    for p in nums.get('pages', []):
        n = str(p.get('pageNumber') or '')
        if n.isdigit(): archive[int(p['leafNum'])] = int(n)
    pages = [text[a:b] for a, b, *_ in index]
    return pages, derive(pages), archive

def label(l, printed, archive):
    if l in printed: return str(printed[l]) + ('' if archive.get(l) in (None, printed[l]) else ' (у архива %s; номер сверить на изображении листа)' % archive[l])
    return '— (у архива %s, не сверено)' % archive[l] if l in archive else '—'

def main():
    if len(sys.argv) < 3 or (len(sys.argv) < 4 and sys.argv[2] != 'check'): sys.exit(__doc__)
    item, mode, arg = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else '')
    if mode == 'image':
        out = sys.argv[4] if len(sys.argv) > 4 else '/tmp/ia-cache/%s/leaf%s.jpg' % (item, arg)
        get('https://archive.org/download/%s/page/n%d.jpg' % (item, int(arg)), out); print(out); return
    pages, printed, archive = load(item)
    if mode == 'check':
        n = 0
        for l in sorted(set(printed) | set(archive)):
            if printed.get(l) != archive.get(l): print('leaf %d · printed %s' % (l, label(l, printed, archive))); n += 1
        print('%d of %d leaves differ from the archive' % (n, len(pages))); return
    if mode == 'leaf': print('leaf %s · printed %s\n%s' % (arg, label(int(arg), printed, archive), pages[int(arg)])); return
    if mode == 'page':
        hits = [l for l, n in printed.items() if str(n) == arg] or [l for l, n in archive.items() if str(n) == arg and l not in printed]
        if not hits: sys.exit('no leaf carries printed page %s' % arg)
        for l in hits: print('leaf %d · printed %s\n%s' % (l, label(l, printed, archive), pages[l]))
        return
    if mode == 'find':
        most = int(sys.argv[sys.argv.index('--max') + 1]) if '--max' in sys.argv else 8
        words = re.sub(r'\s+', ' ', arg.lower()).strip()
        n = 0
        for l, t in enumerate(pages):
            flat = re.sub(r'\s+', ' ', t.lower())
            i = flat.find(words)
            if i < 0: continue
            print('leaf %d · printed %s · …%s…' % (l, label(l, printed, archive), flat[max(0, i - 160): i + len(words) + 160]))
            n += 1
            if n >= most: break
        if not n: print('not found')
        return
    sys.exit(__doc__)

if __name__ == '__main__': main()

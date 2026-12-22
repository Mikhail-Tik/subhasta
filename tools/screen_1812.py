"""tools/screen_1812.py — the screen's own words for the 1812 cartridge (ChronoGlobe), laid over what the research wrote.

The research registers (data/research/v40 and on) keep a record's words as they were read: a quotation in its own language,
a note on how and where it was read («пересказ», «в статье не указано», «прочитано один раз»). The screen shows only the history:
one or two sentences in Russian. data/research/v72/screen_ru.json gives, for a record and a field, the words the screen shows;
a quotation moved off the screen goes into the provenance beside the field (its `citationDetail`), so nothing read is lost.

    {kind: {record id: {"path/inside/the/record": {"ru": "…", "cite": "«…»"}}}}

kind is the generated file's name without `.generated.json` (chronicle, people, equipment, uniforms, arms, battles, forces,
lessons), or a list inside the lessons file (fires, archive). `"ru": null` takes an optional field off the screen: a note that was
only about how the source was read (its words, if any, go into `cite`); on a list item («phases/7») it takes the whole
item off, after every other edit of the record, so all paths name the places as the research has them.
A path names dict keys and list positions («parts/0/text», «posts/4/post»). An entry whose record or path is gone stops the
generator: the screen never keeps words for a record that changed under it. The generators call `apply` just before they save.
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'data', 'research', 'v72', 'screen_ru.json')
_all = json.load(open(SRC, encoding='utf-8')) if os.path.exists(SRC) else {}


_GLUED = re.compile(r'(\d)\((\d)')
_KEEP = {'provenance', 'roleProvenance', 'excerpt', 'nameOriginal', 'titleOriginal', 'museumObject', 'url'}


# One spelling for one name on the screen (C-14, audit F-18): the majority's and the textbook's. Quotes keep their own spelling.
_NAMES = [
    (re.compile(r'Барклай де Толли'), 'Барклай-де-Толли'), (re.compile(r'Барклая де Толли'), 'Барклая-де-Толли'),
    (re.compile(r'Барклаю де Толли'), 'Барклаю-де-Толли'), (re.compile(r'Барклаем де Толли'), 'Барклаем-де-Толли'),
    (re.compile(r'Студёнк(а|и|е|у|ой)\b'), r'Студянк\1'),
    (re.compile(r'Фридрих-Вильгельм'), 'Фридрих Вильгельм'),
    (re.compile(r'Тарутинское сражение'), 'Тарутинский бой'), (re.compile(r'Тарутинского сражения'), 'Тарутинского боя'),
    (re.compile(r'Тарутинском сражении'), 'Тарутинском бою'), (re.compile(r'Тарутинскому сражению'), 'Тарутинскому бою'),
]
def _fix(v):
    w = _GLUED.sub(r'\1 (\2', v)
    for rx, to in _NAMES: w = rx.sub(to, w)
    return w

def spaced(x):
    """A double date is written «8 (20) октября»: put the space before the bracket wherever the research glued it («8(20)»),
    outside the citations, which keep the source's own words. Returns how many strings changed."""
    n = 0
    if isinstance(x, list):
        for i, v in enumerate(x):
            if isinstance(v, str):
                w = _fix(v)
                if w != v: x[i] = w; n += 1
            else: n += spaced(v)
    elif isinstance(x, dict):
        for k, v in list(x.items()):
            if k in _KEEP: continue
            if isinstance(v, str):
                w = _fix(v)
                if w != v: x[k] = w; n += 1
            else: n += spaced(v)
    return n


def apply(kind, records, key='id'):
    """Lay the screen's words for `kind` over `records` (a list of dicts with `key`); returns how many fields changed."""
    want = _all.get(kind, {})
    by = {r.get(key): r for r in records}
    n, drop = 0, []
    for rid, fields in want.items():
        if rid not in by: raise SystemExit('screen_ru.json: %s has no record «%s»' % (kind, rid))
        for path, w in fields.items():
            parts = path.split('/')
            node = by[rid]
            for p in parts[:-1]:
                node = node[int(p)] if isinstance(node, list) else node.get(p)
                if node is None: raise SystemExit('screen_ru.json: %s/%s has no «%s»' % (kind, rid, path))
            last = parts[-1]
            if isinstance(node, list) and last.isdigit() and w['ru'] is None:   # a whole item off the screen: a phase told twice
                if int(last) >= len(node): raise SystemExit('screen_ru.json: %s/%s has no «%s»' % (kind, rid, path))
                drop.append((node, int(last))); n += 1
                continue
            if not isinstance(node, dict) or not isinstance(node.get(last), str):
                raise SystemExit('screen_ru.json: %s/%s has no text at «%s»' % (kind, rid, path))
            if w['ru'] is None: del node[last]
            else: node[last] = w['ru']
            if w.get('cite'):
                prov = node.get('provenance') or (by[rid].get('provenance') if len(parts) == 1 else None)
                if isinstance(prov, list): prov = prov[0] if prov else None
                if isinstance(prov, dict):
                    detail = prov.get('citationDetail', '')
                    if w['cite'] not in detail: prov['citationDetail'] = '; '.join(filter(None, [detail, w['cite']]))
            n += 1
    for lst, i in sorted(drop, key=lambda d: -d[1]): del lst[i]      # after every edit: the edits name the places as read
    return n + spaced(records)

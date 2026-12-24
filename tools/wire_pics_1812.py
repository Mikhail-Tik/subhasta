#!/usr/bin/env python3
"""tools/wire_pics_1812.py — the museum pictures of 1812 into the website and ChronoGlobe (v70).

    python3 -I tools/wire_pics_1812.py

Reads what tools/harvest_pics.py kept (data/research/v70/harvest_1812.json: each picture with its institution, object page,
rights line and the scenes it fits) and the ranking of data/research/v70/spec_1812.json, then:
  1. the story steps of data/research/v36/stories_1812.json get `pic` (the picture that opens the step) and `pics` (up to five
     more, for the strip under it). A picture set by hand (no `auto` mark) is never replaced;
  2. ChronoGlobe: docs/img/relief/field/pictures-war-1812.json — for each chapter and each beat of the epoch, its pictures, best
     first (read beside the page, like the scenes);
  3. every picture used is copied to docs/img/v35/<key>.jpg with a 360 px thumbnail in docs/img/v35/t/<key>.jpg.
What may open a scene: a picture for the website (not a reference plate, not a 400 px preview), at least 1000 px on its longer
side. A scene's own picture comes first; a picture shared by many scenes is used where it fits best (its first `for`)."""
import json, pathlib, re, shutil
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
V70 = ROOT / 'data' / 'research' / 'v70'
PIC_DIR = ROOT / 'data' / 'research' / 'v35' / 'pictures'
WEB = ROOT / 'docs' / 'img' / 'v35'
STORIES = ROOT / 'data' / 'research' / 'v36' / 'stories_1812.json'
CHRONO_OUT = ROOT / 'docs' / 'img' / 'relief' / 'field' / 'pictures-war-1812.json'
MORE = 5
KEEP = ('key', 'page', 'inst', 'author', 'year', 'date', 'lic', 'u', 'w', 'h', 'w0', 'h0', 'title', 'cap', 'medium', 'id')

# The curator's word over a record (C-12): a chapbook's author is not the maker of its woodcut, a year read wrong on the record.
CURATOR = {
    'loc-2021666651-admiral-nelson-s-victory-over-the-combin': {'author': None},   # Burns wrote one song in the chapbook, d. 1796
    'brown-239364-bivuac-of-cossacks-at-champs-elys-es-at': {'year': 1814},        # the bivouac of 31 March 1814, not 1813
    'rijks-200218770-grande-parade-tuileries': {'year': 1804, 'date': '1804–1815'},  # «par l'Empereur» in its title: after May 1804; the record's 1775–1815 is wider
}
MONTHS = {'January': 'января', 'February': 'февраля', 'March': 'марта', 'April': 'апреля', 'May': 'мая', 'June': 'июня', 'July': 'июля',
          'August': 'августа', 'September': 'сентября', 'October': 'октября', 'November': 'ноября', 'December': 'декабря',
          'Jan': 'января', 'Feb': 'февраля', 'Mar': 'марта', 'Apr': 'апреля', 'Aug': 'августа', 'Sept': 'сентября', 'Sep': 'сентября',
          'Oct': 'октября', 'Nov': 'ноября', 'Dec': 'декабря'}
NOMINATIVE = {'Dec.': 'декабрь', 'Nov.': 'ноябрь'}
# Labels the records give in English, and how a Russian caption says them (the record keeps its own words)
DATE_RU = {
    '1812 (album sketch)': '1812, набросок в альбоме',
    '[182-?]': '1820-е годы (?)',
    '[1821] (atlas SPb., 1820-1827)': '1821 (атлас, СПб., 1820–1827)',
    '[no date recorded; Engelmann press active 1816–1839]': 'без даты; мастерская Энгельмана работала в 1816–1839 гг.',
    '[no date recorded; c. 1814–1816]': 'без даты; около 1814–1816',
    '1815 (depicts the 1814 occupation)': '1815 (занятие Парижа в 1814 г.)',
}
def date_ru(d):
    """An English date label of a record in Russian: «c. 1812–1815» → «около 1812–1815», «1814 (published 20 Jan 1814)» →
    «1814, издано 20 января 1814», «January 23, 1806» → «23 января 1806»."""
    if not isinstance(d, str): return d
    if d in DATE_RU: return DATE_RU[d]
    t = re.sub(r'(?<=\d)-(?=\d)', '–', d)
    t = re.sub(r'\b(?:c|ca)\.\s*', 'около ', t)
    m = re.fullmatch(r'(\d{4}) \((?:pub\.|published) (?:(\w+)\.? (\d{1,2}), (\d{4})|(\d{1,2}) (\w+)\.? (\d{4}))\)', t)
    if m:
        mon, day, year = (m.group(2), m.group(3), m.group(4)) if m.group(2) else (m.group(6), m.group(5), m.group(7))
        return f'{m.group(1)}, издано {int(day)} {MONTHS[mon]} {year}'
    m = re.fullmatch(r'(\w+) (\d{1,2}), (\d{4})', t)
    if m and m.group(1) in MONTHS: return f'{int(m.group(2))} {MONTHS[m.group(1)]} {m.group(3)}'
    m = re.fullmatch(r'(\d{4}) (\w+\.)', t)
    if m and m.group(2) in NOMINATIVE: return f'{NOMINATIVE[m.group(2)]} {m.group(1)}'
    return t

def main():
    harvest = json.load(open(V70 / 'harvest_1812.json', encoding='utf-8'))
    spec = json.load(open(V70 / 'spec_1812.json', encoding='utf-8'))
    rank = {re.sub(r'[^a-z0-9-]+', '-', r['key'].lower()).strip('-'): (i, r) for i, r in enumerate(spec)}
    by_scene = {}
    for h in harvest:
        p = h['pic']
        if p.get('use') == 'reference' or p.get('preview_only') or max(p.get('w') or 0, p.get('h') or 0) < 1000: continue
        if not (PIC_DIR / f"{p['key']}.jpg").exists(): continue
        i, row = rank.get(p['key'], (9999, {}))
        for n, s in enumerate(row.get('for') or h.get('for') or []):
            # order: the spec's score, then whether this scene is the picture's first (own) scene, then the spec's order
            by_scene.setdefault(s, []).append(((-(row.get('score') or 0), n > 0, i), p))
    for s in by_scene: by_scene[s] = [p for _, p in sorted(by_scene[s], key=lambda t: t[0])]
    used = set()
    def pic_of(p):
        used.add(p['key'])
        q = {**p, **CURATOR.get(p['key'], {})}
        if q.get('date'): q['date'] = date_ru(q['date'])
        return {k: q[k] for k in KEEP if q.get(k) not in (None, '')}

    # 1. the stories
    d = json.load(open(STORIES, encoding='utf-8'))
    n_pic = n_more = 0
    for s in d['stories']:
        for i, st in enumerate(s['steps']):
            ps = by_scene.get(f"{s['id']}#{i}") or []
            if not ps: continue
            hand = isinstance(st.get('pic'), dict) and st['pic'].get('key') and not st['pic'].get('auto')
            if not hand:
                st['pic'] = {**pic_of(ps[0]), 'auto': 'v70'}; n_pic += 1
            lead = st['pic'].get('key')
            more = [pic_of(p) for p in ps if p['key'] != lead][:MORE]
            if more: st['pics'] = [{**m, 'auto': 'v70'} for m in more]; n_more += len(more)
            elif isinstance(st.get('pics'), list) and all(x.get('auto') for x in st['pics']): st.pop('pics')
    json.dump(d, open(STORIES, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

    # 2. ChronoGlobe
    out = {'about': 'Pictures of 1812 and of the epoch 1789–1815 from museums and libraries (tools/wire_pics_1812.py): for each '
                    'chapter and beat, best first. `src` and `th` are relative to the page\'s textures folder (img/relief/).',
           'chapters': {}, 'beats': {}}
    for s, ps in sorted(by_scene.items()):
        if s.startswith('ch:'): out['chapters'][re.sub(r'^ch:[a-z]?\d*-', '', s)] = [{**pic_of(p), 'src': f"../v35/{p['key']}.jpg", 'th': f"../v35/t/{p['key']}.jpg"} for p in ps]
        elif s.startswith('frame-'): out['beats'][s] = [{**pic_of(p), 'src': f"../v35/{p['key']}.jpg", 'th': f"../v35/t/{p['key']}.jpg"} for p in ps]
    # a chapter also shows the pictures of the epoch's events it holds (data/research/v70/epoch_1789_1815.json), after its own
    ep = V70 / 'epoch_1789_1815.json'
    if ep.exists():
        for b in json.load(open(ep, encoding='utf-8')).get('beats', []):
            bid, ch = b['beat']['id'], b['chapter']
            have = {p['key'] for p in out['chapters'].get(ch, [])}
            for p in out['beats'].get(bid, []):
                if p['key'] not in have:
                    out['chapters'].setdefault(ch, []).append({**p, 'beat': bid, 'event': b['beat'].get('what')}); have.add(p['key'])
    # every scene of a chapter of 1812 gets its picture of the epoch (data/research/v77/scene_pics_1812.json, BOARD N-6): the chapter's
    # list opens with them in the order of its scenes, each marked with its scene (`beat`: chapter@day[Thh:mm], `event`: the scene's
    # name); then the chapter's other pictures. Only a picture that may open a scene (see above) is taken; a missing one stops the run.
    sp = ROOT / 'data' / 'research' / 'v77' / 'scene_pics_1812.json'
    if sp.exists():
        usable = {p['key']: p for h in harvest for p in [h['pic']]
                  if not (p.get('use') == 'reference' or p.get('preview_only') or max(p.get('w') or 0, p.get('h') or 0) < 1000)
                  and (PIC_DIR / f"{p['key']}.jpg").exists()}
        scenes = {}
        for s in json.load(open(sp, encoding='utf-8'))['scenes']:
            beat = f"{s['chapter']}@{s['date']}" + (f"T{s['time']}" if s.get('time') else '')
            for k in s['pics']:
                if k not in usable: raise SystemExit(f'wire_pics_1812: scene {beat} asks for {k}, which may not open a scene')
                p = usable[k]
                scenes.setdefault(s['chapter'], []).append({**pic_of(p), 'src': f"../v35/{k}.jpg", 'th': f"../v35/t/{k}.jpg", 'beat': beat, 'event': f"Сцена: {s['what']}"})
        for ch, own in scenes.items():
            have, first = set(), []
            for p in own:
                if p['key'] not in have: first.append(p); have.add(p['key'])
            out['chapters'][ch] = first + [p for p in out['chapters'].get(ch, []) if p['key'] not in have]
    CHRONO_OUT.parent.mkdir(parents=True, exist_ok=True)
    json.dump(out, open(CHRONO_OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

    # 3. the files beside the website
    (WEB / 't').mkdir(parents=True, exist_ok=True)
    for k in sorted(used):
        f, w, t = PIC_DIR / f'{k}.jpg', WEB / f'{k}.jpg', WEB / 't' / f'{k}.jpg'
        if not w.exists() or w.stat().st_size != f.stat().st_size: shutil.copyfile(f, w)
        if not t.exists() or t.stat().st_mtime < f.stat().st_mtime:
            with Image.open(f) as im:
                im = im.convert('RGB'); im.thumbnail((360, 360), Image.LANCZOS); im.save(t, 'JPEG', quality=78, optimize=True, progressive=True)
    print(f"wire_pics_1812: {n_pic} story steps opened by a museum picture, {n_more} more in their strips; ChronoGlobe: "
          f"{len(out['chapters'])} chapters, {len(out['beats'])} beats; {len(used)} files beside the website")

if __name__ == '__main__':
    main()

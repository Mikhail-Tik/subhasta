#!/usr/bin/env python3
"""tools/gen_scenes_1812.py — scenes after paintings: the layer beside the page.

    python3 -I tools/gen_scenes_1812.py

Reads data/research/v60/scenes_1812.json (the register: the sheets, the scenes, where the artist stood, the groups as the sheet
draws them, the people of the package, «что верно, а что — нет») and the 1812 cartridge (its battles, fires, chronicle and the
library of sources), and writes docs/img/relief/field/scenes-war-1812.json — the file the page reads when a scene is asked for, like
the streets' life (moscow-life.json). The cartridge's schema is not touched: each painting is an archive sheet of the cartridge
(tools/gen_lessons_1812.py), and this file only refers to it by id and repeats what the screen shows.

Every reference becomes two lines: what the screen shows at once (who, and in what work) and what goes into the layer of
knowledge (the edition, the place in it, the mark V/S) — the owner's decision of 8 December 2026. A reference the cartridge does
not hold stops the build; a painting's file over 300 KB too.
"""
import glob, json, math, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(ROOT, 'data', 'research', 'v60', 'scenes_1812.json')
ERA = os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812')
OUT = os.path.join(ROOT, 'docs', 'img', 'relief', 'field', 'scenes-war-1812.json')   # field/scenes-<eraId>.json: the page finds it by the era's id
ARCHIVE = os.path.join(ROOT, 'docs', 'img', 'relief', 'archive')
PLAN = os.path.join(ROOT, 'docs', 'img', 'relief', 'field', '%s-plan1812.json')

reg = json.load(open(REG, encoding='utf-8'))
load = lambda n: json.load(open(os.path.join(ERA, n), encoding='utf-8'))
battles = {b['id']: b for b in load('battles.generated.json')}
lessons = load('lessons.generated.json')
fires = {f['id']: f for f in lessons['fires']}
sheets = {a['id']: a for a in lessons['archive']}
chronicle = {}
for f in glob.glob(os.path.join(ERA, 'chronicle*.json')):
    for e in json.load(open(f, encoding='utf-8')): chronicle[e['id']] = e
library = {}
for f in glob.glob(os.path.join(ERA, '*sources*.json')):
    for s in json.load(open(f, encoding='utf-8')): library[s['id']] = s
people = {p['id']: p for p in load('people.generated.json')}
manifest = {g['battleId']: g for g in load('grounds.generated.json')['grounds']}
grounds = set(manifest)
errors = []

def short_who(s): return re.split(r' \(|, офицер|, генерал|; ', s)[0].strip()
def work_of(title):
    """the work's name for the screen: no imprint, no series, no notes in brackets (they stay in the line under «Источник»)"""
    t = re.split(r' \(| \[', title.split(' — ')[0].split(' // ')[0])[0].strip()
    head = t.split('. ')[0]
    return head if len(head) >= 12 else t
def from_pkg(ref):
    """'battle:borodino/unit:fr-3-corps' and the like → the record's provenance"""
    kind, _, rest = ref.partition(':')
    if kind == 'fire': rec = fires.get(rest); return rec and rec['provenance']
    if kind == 'chronicle': rec = chronicle.get(rest); return rec and rec['provenance']
    if kind == 'battle':
        bid, _, sub = rest.partition('/'); b = battles.get(bid)
        if not b: return None
        what, _, key = sub.partition(':')
        if what == 'unit': u = next((u for u in b['units'] if u['id'] == key), None); return u and u['positions'][0]['provenance']
        if what == 'feature': f = next((f for f in b['features'] if f['id'] == key), None); return f and f['provenance']
        if what == 'phase': p = next((p for p in b['phases'] if p['time'] == key), None); return p and p['provenance']
        if what == 'hq': h = next((h for h in b['hq'] if h['who'] == key), None); return h and h['provenance']
    return None
def resolve(ref, where):
    if 'ed' in ref:
        e = reg['editions'][ref['ed']]
        place = (ref['where'] if ref.get('where') else 'с. %s' % ref['page']) + (': «%s»' % ref['quote'] if ref.get('quote') else '')
        if ref.get('quote') and e.get('lang', 'ru') != 'ru': place += ' (перевод на экране — редакции)'
        return {'who': short_who(e['author_or_institution']), 'work': work_of(e['title']), 'place': '%s. %s' % (e['title'], place), 'mark': ref.get('flag', 'S'), 'url': e.get('read_url', '')}
    pv = from_pkg(ref['pkg'])
    if not pv: errors.append('%s: no record %s in the cartridge' % (where, ref['pkg'])); return None
    src = library.get(pv['sourceId'])
    if not src: errors.append('%s: no source %s' % (where, pv['sourceId'])); return None
    return {'who': short_who(src['authorOrInstitution']), 'work': work_of(src['title']), 'place': '%s. %s' % (src['title'], pv['citationDetail']),
            'mark': pv['certainty'], 'url': src.get('url', ''), 'record': ref['pkg']}
def refs(lst, where): return [r for r in (resolve(x, where) for x in lst) if r]

out = []
for sc in reg['scenes']:
    at = 'scene %s' % sc['id']
    sh = sheets.get(sc['sheet'])
    if not sh: errors.append('%s: no archive sheet %s (tools/gen_lessons_1812.py first)' % (at, sc['sheet'])); continue
    path = os.path.join(ARCHIVE, os.path.basename(sh['file']))
    if not os.path.exists(path): errors.append('%s: no file %s' % (at, sh['file'])); continue
    if os.path.getsize(path) > 300 * 1024: errors.append('%s: %s is over 300 KB' % (at, sh['file']))
    rec = {k: sc[k] for k in ('id', 'title', 'lead', 'date', 'time', 'place') if sc.get(k) is not None}
    rec['painting'] = {k: sh[k] for k in ('id', 'title', 'titleOriginal', 'creator', 'date', 'shot', 'institution', 'callNumber', 'itemUrl', 'rights', 'rightsUrl', 'file')}
    reg_sheet = next((x for x in reg['sheets'] if x['id'] == sc['sheet']), {})
    if reg_sheet.get('rightsShort'): rec['painting']['rightsLabel'] = reg_sheet['rightsShort']   # the caption's words for the terms
    g = sc.get('ground')
    rec['ground'] = g if g in grounds else None
    if g and g not in grounds: rec['groundWanted'] = g
    if sc.get('groundDate'): rec['groundDate'] = sc['groundDate']; rec['groundTime'] = sc['groundTime']
    if g and battles.get(g):
        b = battles[g]
        day0 = b['date']['start'], b['date'].get('end', b['date']['start'])
        d, t = sc.get('groundDate', sc['date']), sc.get('groundTime', sc.get('time') or '12:00')
        from datetime import date
        dd = (date.fromisoformat(d) - date.fromisoformat(day0[0])).days
        rec['minute'] = dd * 1440 + int(t[:2]) * 60 + int(t[3:5])
    a = sc.get('anchor')
    if a:
        anchor = {'placed': a['placed']}
        if a.get('feature'):
            f = next((f for f in battles[g]['features'] if f['id'] == a['feature']), None) if battles.get(g) else None
            if not f or not f.get('point'): errors.append('%s: no feature %s' % (at, a['feature'])); continue
            anchor.update(lat=f['point']['lat'], lng=f['point']['lng'], feature=a['feature'])
        elif a.get('ground_anchor'):
            pts = {p['id']: p for p in (manifest.get(g, {}).get('anchors') or {}).get('points', [])}
            q = pts.get(a['ground_anchor'])
            if not q: errors.append('%s: no anchor %s in the manifest of %s' % (at, a['ground_anchor'], g)); continue
            anchor.update(lat=q['at'][0], lng=q['at'][1], groundAnchor=a['ground_anchor'])
        elif a.get('street'):
            plan = json.load(open(PLAN % g, encoding='utf-8'))
            st = next((s for s in plan['city']['streets'] if s['id'] == a['street']), None)
            if not st: errors.append('%s: no street %s' % (at, a['street'])); continue
            mid = st['line'][len(st['line']) // 2]
            anchor.update(lat=mid[0], lng=mid[1], street=a['street'])
        else: anchor.update(lat=a['point'][0], lng=a['point'][1])
        rec['anchor'] = anchor
        art = dict(sc['artist'])
        fr = sc.get('frame')
        if fr:
            # the painting's eye: the sheet's own frame (its aspect), its horizon line (a share of the height from the top) and its
            # horizontal field of view give the camera's vertical lens and its tilt: the horizon falls where the sheet has it
            from PIL import Image
            w, h = Image.open(path).size
            hf = math.radians(fr['hfov']); vf = 2 * math.atan(math.tan(hf / 2) * h / w)
            art['fov'] = round(math.degrees(vf), 2)
            art['tilt'] = round(math.degrees(math.atan((2 * fr['horizon'] - 1) * math.tan(vf / 2))), 2)
            rec['frame'] = {'aspect': round(w / h, 4), 'horizon': fr['horizon'], 'hfov': fr['hfov'], 'how': fr['how']}
            if fr.get('marks'):
                # the places on the sheet the artist's eye was found by: an anchor of the ground's manifest and its x on the sheet
                pts = {p['id']: p for p in (manifest.get(g, {}).get('anchors') or {}).get('points', [])}
                for mk in fr['marks']:
                    if mk['anchor'] not in pts: errors.append('%s: frame mark %s not in the manifest' % (at, mk['anchor']))
                rec['frame']['marks'] = [{'anchor': mk['anchor'], 'name': pts.get(mk['anchor'], {}).get('name', ''), 'lat': pts.get(mk['anchor'], {}).get('at', [0, 0])[0], 'lng': pts.get(mk['anchor'], {}).get('at', [0, 0])[1], 'x': round(mk['x'] / w, 4)} for mk in fr['marks']]
        rec['artist'] = art; rec['orbit'] = sc['orbit']
        groups = []
        for gr in sc.get('groups', []):
            q = dict(gr)
            if q.get('person') and q['person'] not in people: errors.append('%s: no person %s' % (at, q['person']))
            groups.append(q)
        rec['groups'] = groups
    rec['people'] = []
    for p in sc.get('people', []):
        if p['id'] not in people: errors.append('%s: no person %s' % (at, p['id'])); continue
        rec['people'].append({'id': p['id'], 'name': people[p['id']]['short'], 'role': p['role'], 'text': p['text'], 'refs': refs(p.get('refs', []), at)})
    rec['claims'] = [{'verdict': c['verdict'], 'evidence': c['evidence'], 'text': c['text'], 'refs': refs(c['refs'], at)} for c in sc['claims']]
    for c in rec['claims']:
        if c['verdict'] != 'ours' and not c['refs'] and c['verdict'] != 'artist': errors.append('%s: a claim without a reference: %s' % (at, c['text'][:40]))
    out.append(rec)

if errors:
    for e in errors: print('  ·', e)
    sys.exit('gen_scenes_1812: %d errors' % len(errors))
with open(OUT, 'w', encoding='utf-8') as fh:
    out.sort(key=lambda r: r['date'])   # in the order of their days: «Что посмотреть» lists them so
    json.dump({'_generated': 'tools/gen_scenes_1812.py from data/research/v60/scenes_1812.json', 'scenes': out}, fh, ensure_ascii=False, separators=(',', ':')); fh.write('\n')
print('scenes %d (on a ground: %s) → %s, %d KB' % (len(out), ', '.join(s['id'] for s in out if s.get('ground')), os.path.relpath(OUT, ROOT), os.path.getsize(OUT) // 1024))

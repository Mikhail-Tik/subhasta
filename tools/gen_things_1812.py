#!/usr/bin/env python3
"""tools/gen_things_1812.py — the things of the grounds of the 1812 cartridge (schema 2.7, `fieldThings`).

    python3 -I tools/gen_things_1812.py

Reads the research records data/research/v82/field_things_*.json (one file a ground) and the cartridge's own files
(chrono/src/data/eras/1812/battles.generated.json, equipment.generated.json and its libraries) and writes
chrono/src/data/eras/1812/things.generated.json. A generated file is never edited by hand.

A thing adds no fact (the author's word of 23 Dec 2026: «Предметы бери по источникам»):
  what it is     its words cite the shelf's record of the same thing (`equipment`): the first citation must name a source that
                 record itself stands on; a further citation must be marked V in the research record. A thing the shelf does
                 not have (a soldier's kit: the shelf is of weapons) cites an edition of the cartridge's library directly, and
                 every such citation must be marked V (read on the page); a piece of dress cites the uniforms shelf's plate
                 (`uniform`) the same way as a weapon cites its record;
  where it lies  an anchor the cartridge already has — a landmark of the field (`feature`), a unit's place at an hour (`unit`,
                 `time`) or both — and an offset from it in metres east and north. The anchor's own provenance is copied here
                 (`placedBy`), never retyped; a page the research adds (`more`) follows it. A ground whose battle is put
                 together in the page's own code (Austerlitz, the Senate square) is not among the files read here: its
                 anchor is `given` in the record — the point, the name and the provenance of a landmark or of a unit's place —
                 and chrono/tests/schema-27.test.ts holds it to the cartridge (the same provenance, the thing within a few
                 hundred metres of that point);
  how sure       that the thing lay on this very spot no source says: `evidence` is «reconstruction» unless the record says
                 otherwise, and `placed` tells the ground of the choice;
  how it was     (schema 2.8, the author's word of 24 Dec 2026: «как было на самом деле?») `kept` — on a man of its unit (on his
                 head, in his hands, on his back, on a belt, at his side, at the saddle), at a gun or on the ground: `by` names
                 the unit whose man keeps it (a unit of this very ground), `where` is the card's line, `basis` says on what
                 that stands — a source's words (then with `cite`) or «реконструкция».
The generator stops on a thing whose record, anchor or source is not there, and on a caption longer than a first layer may be."""
import glob, json, math, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ERA = os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812')
RESEARCH = os.path.join(ROOT, 'data', 'research', 'v82')
def load(path):
    with open(path, encoding='utf-8') as f: return json.load(f)

battles = {b['id']: b for b in load(os.path.join(ERA, 'battles.generated.json'))}
kit = {e['id']: e for e in load(os.path.join(ERA, 'equipment.generated.json'))}
plates = {u['id']: u for u in load(os.path.join(ERA, 'uniforms.generated.json'))}
library = set()
for name in sorted(os.listdir(ERA)):
    if name.startswith('sources') or name.endswith('sources.generated.json'):
        library |= {s['id'] for s in load(os.path.join(ERA, name)) if isinstance(s, dict) and 'id' in s}

def stop(msg): sys.exit('gen_things_1812: ' + msg)
def prov(p, where):
    if p['sourceId'] not in library: stop(f"{where}: нет записи источника «{p['sourceId']}» в библиотеке картриджа")
    if p['certainty'] not in ('V', 'S'): stop(f"{where}: отметка «{p['certainty']}» в выпуск не идёт")
    return {'sourceId': p['sourceId'], 'citationDetail': p['citationDetail'], 'certainty': p['certainty']}

out, seen = [], set()
for path in sorted(glob.glob(os.path.join(RESEARCH, 'field_things_*.json'))):
    rec = load(path)
    # a ground of battles.generated.json, or one the page's code puts together (then every anchor is `given`)
    b = battles.get(rec['ground']) or {'id': rec['ground'], 'features': [], 'units': []}
    features = {f['id']: f for f in b['features']}
    units = {u['id']: u for u in b['units']}
    for t in rec['things']:
        at = f"вещь «{t['id']}»"
        if t['id'] in seen: stop(f'{at}: повторяется')
        seen.add(t['id'])
        cites = [prov(p, at) for p in t['cite']]
        if not cites: stop(f'{at}: нет ссылки')
        if 'equipment' in t:
            e = kit.get(t['equipment']) or stop(f"{at}: нет записи полки «{t['equipment']}»")
            own = {e['provenance']['sourceId']} | {s['provenance']['sourceId'] for s in e['specs']}
            if cites[0]['sourceId'] not in own: stop(f"{at}: первая ссылка не из записи полки «{t['equipment']}»")
            for p in cites[1:]:
                if p['sourceId'] not in own and p['certainty'] != 'V': stop(f'{at}: вторая ссылка вне записи полки должна быть сверена (V)')
        elif 'uniform' in t:
            # a piece of dress: the uniforms shelf's plate stands behind its words
            u = plates.get(t['uniform']) or stop(f"{at}: нет мундира «{t['uniform']}»")
            own = {u['provenance']['sourceId']} | {q['provenance']['sourceId'] for q in u['parts']}
            if cites[0]['sourceId'] not in own: stop(f"{at}: первая ссылка не из записи мундира «{t['uniform']}»")
            for p in cites[1:]:
                if p['sourceId'] not in own and p['certainty'] != 'V': stop(f'{at}: вторая ссылка вне записи мундира должна быть сверена (V)')
        else:
            # a thing the shelves do not have: every word of it stands on a page that was read
            for p in cites:
                if p['certainty'] != 'V': stop(f'{at}: вещь без записи полки ссылается только на сверенное издание (V)')
        # the anchor: a landmark, a unit's place at an hour, or both (the landmark gives the point)
        a, placed_by, near, point = t['anchor'], [], None, None
        if 'given' in a:
            g = a['given']
            point, near = g['at'], g['near']
            # its source may be one the page's code adds to the library: the cartridge's own check (core/validate.ts) finds it
            p = g['provenance']
            if p['certainty'] not in ('V', 'S'): stop(f"{at}: отметка «{p['certainty']}» в выпуск не идёт")
            placed_by.append({'sourceId': p['sourceId'], 'citationDetail': p['citationDetail'], 'certainty': p['certainty']})
        elif rec['ground'] not in battles: stop(f"{at}: земли «{rec['ground']}» нет среди файлов — привязка должна быть дана (`given`)")
        if 'feature' in a:
            f = features.get(a['feature']) or stop(f"{at}: нет ориентира «{a['feature']}»")
            if 'point' not in f: stop(f"{at}: у ориентира «{a['feature']}» нет точки")
            point, near = f['point'], f['name']
            placed_by.append(prov(f['provenance'], at))
        if 'unit' in a:
            u = units.get(a['unit']) or stop(f"{at}: нет части «{a['unit']}»")
            pos = next((p for p in u['positions'] if p['time'] == a['time']), None) or stop(f"{at}: у части «{a['unit']}» нет места на {a['time']}")
            if point is None: point, near = pos['coord'], u['name']
            placed_by.append(prov(pos['provenance'], at))
        if point is None: stop(f'{at}: нет привязки')
        placed_by += [prov(p, at) for p in t.get('more', [])]
        east, north = t.get('offset', [0, 0])
        lat = point['lat'] + north / 111320.0
        lng = point['lng'] + east / (111320.0 * math.cos(math.radians(point['lat'])))
        for key, most in (('caption', 140), ('detail', 600), ('placed', 400)):
            if key in t and len(t[key]) > most: stop(f'{at}: «{key}» длиннее {most} знаков ({len(t[key])})')
        thing = {'id': t['id'], 'battleId': b['id'], 'name': t['name'], 'shape': t['shape']}
        if 'feel' in t: thing['feel'] = t['feel']
        thing['at'] = {'lat': round(lat, 6), 'lng': round(lng, 6)}
        if t.get('turn'): thing['turn'] = t['turn']
        thing.update({'near': near, 'placed': t['placed'], 'placedBy': placed_by, 'evidence': t.get('evidence', 'reconstruction')})
        if 'equipment' in t: thing['equipmentId'] = t['equipment']
        thing['caption'] = t['caption']
        if 'detail' in t: thing['detail'] = t['detail']
        thing['provenance'] = cites
        if 'action' in t: thing['action'] = {k: t['action'][k] for k in ('label', 'undo', 'text')}
        if 'kept' in t:
            k = t['kept']
            if k['how'] not in ('head', 'hands', 'back', 'belt', 'side', 'saddle', 'gun', 'ground'): stop(f"{at}: `kept.how` «{k['how']}»")
            if 'by' in k and rec['ground'] in battles and k['by'] not in units: stop(f"{at}: части «{k['by']}» нет на земле «{rec['ground']}»")
            if k['how'] == 'ground' and 'by' in k: stop(f'{at}: вещь на земле никем не держится')
            if len(k['where']) > 80 or len(k['basis']) > 320: stop(f'{at}: `kept` длиннее положенного')
            kept = {'how': k['how']}
            if 'by' in k: kept['by'] = k['by']
            kept.update({'where': k['where'], 'basis': k['basis']})
            if k.get('cite'): kept['provenance'] = [prov(p, at) for p in k['cite']]
            thing['kept'] = kept
        out.append(thing)

with open(os.path.join(ERA, 'things.generated.json'), 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
    f.write('\n')
by = {}
for t in out: by[t['battleId']] = by.get(t['battleId'], 0) + 1
print('things.generated.json:', len(out), 'вещей —', ', '.join(f'{k}: {v}' for k, v in by.items()))

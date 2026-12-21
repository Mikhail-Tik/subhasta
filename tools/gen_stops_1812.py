#!/usr/bin/env python3
"""tools/gen_stops_1812.py — where the people of the 1812 cartridge were, for those whose road the research did not record.

    python3 -I tools/gen_stops_1812.py

A person with no stops is not on the globe and draws no arc. Many of them are named, with a place, a day and a source, in records
the cartridge already holds: a unit he commanded on a battle's field (battles.generated.json: `commander`, the unit's first
position), a headquarters he kept (`hq.who`), an event of the chronicle that names him (`personIds`, or a side's `commanders`).
This reads those records and writes chrono/src/data/eras/1812/people.stops.generated.json — {person id: stops}, each stop with the
provenance of the record it comes from. The cartridge's index gives these stops only to a person who has none of his own: a road
the research recorded is never mixed with this one. A name is matched whole, initials and surname as the person's `short`
(«Н. А. Тучков» is not «П. А. Тучков»). Nothing is invented: no record, no stop. Never edit the output by hand.
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ERA = os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812')
load = lambda name: json.load(open(os.path.join(ERA, name), encoding='utf-8'))
people = load('people.generated.json')
battles = load('battles.generated.json')
chronicle = load('chronicle.generated.json') + load('chronicle.frame.generated.json')

def names(text, short):
    """the person's short name stands whole in the text: not as the tail of another name"""
    i = (text or '').find(short)
    return i >= 0 and (i == 0 or not text[i - 1].isalpha())

out = {}
for p in people:
    if p.get('stops'): continue
    short, found = p['short'], {}
    for b in battles:
        day = b['date']['start']
        for u in b['units']:
            if names(u.get('commander', ''), short) or u.get('commanderId') == p['id']:
                q = u['positions'][0]
                key = ('b', b['id'])
                if key not in found:
                    found[key] = {'from': q.get('date') or day, 'place': {'name': b['name'], 'coord': q['coord']},
                                  'what': ('%s — %s' % (b['name'], u['name']))[:120], 'provenance': q['provenance']}
        for h in b['hq']:
            if names(h['who'], short) or h.get('personId') == p['id']:
                key = ('b', b['id'])
                if key not in found:
                    found[key] = {'from': h.get('date') or day, 'place': {'name': b['name'], 'coord': h['coord']},
                                  'what': ('%s — %s' % (b['name'], h['place']))[:120], 'provenance': h['provenance']}
    for e in chronicle:
        hit = p['id'] in (e.get('personIds') or []) or any(names(c, short) for s in e.get('sides') or [] for c in s.get('commanders') or [])
        if not hit or not e.get('place'): continue
        if e['date'].get('precision', 'day') != 'day': continue      # a stop names a day: an event known to the month gives none
        if e.get('battleId') and ('b', e['battleId']) in found: continue
        stop = {'from': e['date']['start'], 'place': {'name': e['place']['name'], 'coord': e['place']['coord']}, 'what': e['title'][:120], 'provenance': e['provenance']}
        if e['date'].get('end') and e['date']['end'] != e['date']['start']: stop['to'] = e['date']['end']
        found[('e', e['id'])] = stop
    if found:
        out[p['id']] = sorted(found.values(), key=lambda s: (s['from'], s['what']))

with open(os.path.join(ERA, 'people.stops.generated.json'), 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, indent=1); f.write('\n')
missing = [p['id'] for p in people if not p.get('stops') and p['id'] not in out]
print('stops for %d people (%d stops); still without a road: %s' % (len(out), sum(len(v) for v in out.values()), ', '.join(missing) or '—'))
for k, v in out.items(): print('  %-22s %s' % (k, ' · '.join('%s %s' % (s['from'], s['place']['name']) for s in v)))

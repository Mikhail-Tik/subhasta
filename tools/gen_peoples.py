#!/usr/bin/env python3
"""tools/gen_peoples.py — the people of the two armies of 1812 as shares for the faces near by (board P-17, Z-8).

Reads data/research/armies-1812/demography.json (Z-8: Tselorungo 2017 for the Russian privates, Bardin 1813 and the French
decrees for the French) and writes chrono/src/field3d/room/peoples.generated.json: for each side the shares of the ages, the
heights, the complexion, the eyes, the hair, the nose and the moustache, each with its source, its pages and how it was read
(page_image, page_text, research, reconstruction). chrono/src/field3d/room/peoples.ts draws one person from them by a figure's
id. Do not edit the output by hand.
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'data', 'research', 'armies-1812', 'demography.json')
OUT = os.path.join(HERE, '..', 'chrono', 'src', 'field3d', 'room', 'peoples.generated.json')


def cite(d, sources):
    s = sources.get(d.get('source', ''), {})
    return {'source': s.get('title', d.get('source', '')), 'pages': d.get('pages', ''), 'read': d.get('read', 'reconstruction')}


def bands(labels):
    out = []
    for b in labels:
        if b.endswith('+'): out.append([int(b[:-1]), int(b[:-1]) + 6])
        else:
            a, c = b.split('-'); out.append([int(a), int(c)])
    return out


def main():
    d = json.load(open(SRC, encoding='utf-8'))
    src, ru, fr = d['sources'], d['russia'], d['france']
    age = ru['age']
    out = {
        'what': 'shares of the people of the armies of 1812 for the faces near by; tools/gen_peoples.py from data/research/armies-1812/demography.json',
        'russia': {
            'age': {'bands': bands(age['bands']), 'privates': age['privates_pct'], 'recruits': age['recruits_pct'], 'nco': age['nco_pct'], **cite(age, src)},
            'height': {**{k: {'bins': [[b['from_cm'], b['to_cm'], b['pct']] for b in ru['height'][k]['value']], **cite(ru['height'][k], src)} for k in ('privates', 'recruits')},
                       'generator': ru['height']['generator']},
            'complexion': {'shares': ru['complexion_privates_pct']['value'], **cite(ru['complexion_privates_pct'], src)},
            'eyes': {'shares': ru['eyes_privates_pct']['value'], **cite(ru['eyes_privates_pct'], src)},
            'hair': {'shares': ru['hair_privates_pct']['value'], **cite(ru['hair_privates_pct'], src)},
            'nose': {'shares': ru['nose_privates_pct']['value'], **cite(ru['nose_privates_pct'], src)},
            'moustache': {k: ru['moustache_share'][k] for k in ('grenadiers_nco', 'privates_over_22', 'recruits', 'infantry_officers')} | {'read': 'reconstruction',
                'evidence': [cite(e, src) | {'value': e['value']} for e in ru['moustache_share'].get('evidence', [])]},
        },
        'france': {
            'height': {**fr['height']['generator'], 'read': 'reconstruction'},
            'age': {'privates_mean': fr['age']['privates_mean']['value'], **cite(fr['age']['privates_mean'], src)},
            'appearance': {k: fr['appearance_pct'][k] for k in ('hair', 'eyes', 'pockmarked')} | {'read': 'reconstruction'},
            'moustache': {k: fr['moustache_share'][k] for k in ('grenadiers', 'voltigeurs', 'fusiliers')} | {'read': 'reconstruction',
                'evidence': [cite(e, src) | {'value': e['value']} for e in fr['moustache_share'].get('evidence', [])]},
        },
    }
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(OUT, 'a').write('\n')
    print('peoples:', os.path.getsize(OUT) // 1024, 'KB')


if __name__ == '__main__':
    main()

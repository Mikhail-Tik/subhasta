#!/usr/bin/env python3
"""tools/gen_life_1812.py — the street life of Moscow and Petersburg for the ground at 1:1 (chrono field3d/life.ts), from the registers
data/research/v59/{moscow,petersburg}_life.json: the phases of the street by date and the types with their card's words and sources. Petersburg's
types are the same sheets; its own are the days, and what a source tells of Moscow alone is left out (`omit`).
Writes docs/img/relief/field/<town>-life.json (a file beside the page: the page itself is at its size limit) and names it in the
ground's manifest (`files.life`): the page asks for a ground's life only when its manifest names one.
Colours: where a sheet names one (a peasant's shirt white or checked) it is kept with its source; the others are the editors'
and are labelled as reconstruction on the card."""
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
reg = json.load(open(os.path.join(root, 'data/research/v59/moscow_life.json'), encoding='utf-8'))
eds = reg['editions']

# «Там же» in the register's editions is resolved against the edition before it, so the card names the book in full
full, last = {}, ''
for k, e in eds.items():
    t = e['title']
    if t.startswith('Там же') and last: t = last.split('. Vol.')[0] + t[len('Там же'):]
    else: last = t
    full[k] = t

def cite(src):
    if not src: return ''
    ed, _, rest = src.partition(', ')
    return (full[ed] + (', ' + rest if rest else '')) if ed in full else src

# the editors' colours (reconstruction unless the sheet names them) — hex. A man: his coat, his trousers, his hat; a woman: her frock, her jacket,
# her headdress. Homespun greys and browns, the blue of the vat-dyers, madder red; the page wears and washes each one differently.
COLOURS = {
    'peasant': [['#7a6a52', '#d8d2c4', '#3a3028'], ['#5d5446', '#cfc8b8', '#2e2a26'], ['#8a7a5c', '#e4ddd0', '#4a3a2a'], ['#6b6358', '#d6cfbf', '#57493a'], ['#97866a', '#cbc3b1', '#3a3028'],
                ['#4c4438', '#8a8578', '#2c2824'], ['#7f7466', '#5a6272', '#6a5a45'], ['#5b4a3a', '#d8d2c4', '#40362c']],
    'merchant': [['#2e3440', '#2a2a2a', '#1f1f22'], ['#3b3426', '#2d2a26', '#2a2622'], ['#26352f', '#26262a', '#1d1d1f'], ['#432a2a', '#2a2628', '#241f1e'], ['#22262f', '#24262c', '#1b1b1e']],
    'merchant-wife': [['#6e2a2a', '#3a2c50', '#c8b88a'], ['#2f4a45', '#7a3330', '#b99a55'], ['#5a3a5e', '#8a6a35', '#a8442f'], ['#8a3038', '#2f3f5c', '#c2a35c']],
    'baba': [['#8c3a2a', '#5a4a3a', '#d9d0bc'], ['#3a4c6e', '#6a4a3a', '#e6dccb'], ['#6a5a3a', '#7a3a30', '#b5483a'], ['#2f3d59', '#7d6a4a', '#a43c30'], ['#97483a', '#36425a', '#e2d6bd'],
             ['#4d5a40', '#6d3530', '#c9a25a'], ['#5b3b4a', '#4a4d3c', '#dccfb4'], ['#7c4a2e', '#2f3a4c', '#8c3a34'], ['#40566b', '#5c4636', '#d8c49a']],
    'dvornik': [['#6a5e4c', '#c9c2b2', '#3a332b'], ['#56503f', '#b9b2a2', '#4a3f33'], ['#7b6d57', '#8d877a', '#2f2a25']],
    'budochnik': [['#5a5b58', '#2e2e2e', '#2a2a2a'], ['#3e4a3a', '#2e2e2e', '#2a2a2a']],
    'kalachnik': [['#7e7058', '#e0dacd', '#3a3028'], ['#a39a86', '#d9d2c2', '#4a4034'], ['#5f6a72', '#d8d2c4', '#3a3028']],
    'monk': [['#151515', '#151515', '#101010'], ['#1d1a18', '#151515', '#131211']],
    'izvozchik': [['#2f3a4a', '#2a2a2a', '#1e1e1e'], ['#3d3a34', '#2a2a2a', '#211f1d'], ['#2c4038', '#2a2a2a', '#1c1c1c'], ['#4a3b30', '#3a3632', '#26221f']],
    'cart-carrier': [['#6f6350', '#d0c9b9', '#40362c'], ['#8a7d66', '#c4bcab', '#2f2a26'], ['#58503f', '#8c867a', '#5a4b3a']],
    'telega': [['#7a6a52', '#d8d2c4', '#3a3028'], ['#5d5446', '#cfc8b8', '#57493a'], ['#8f8067', '#b9b2a2', '#2e2a26']],
    'kibitka': [['#5a5042', '#8a8578', '#2e2a26'], ['#3f4650', '#4a4a4a', '#26262a']],
    'french-soldier': [['#27408b', '#e8e4dc', '#1d1d1d'], ['#2b3f80', '#d8d4cc', '#202020']],
    'dog': [['#3a2e24', '#3a2e24', '#2a2018'], ['#6a5440', '#6a5440', '#4a3a2c'], ['#8a7a68', '#8a7a68', '#5a4a3a']],
}
CARRIES = {
    'telega': ['мешки', 'сено', 'бочонки', 'дрова'], 'cart-carrier': ['тюки товара', 'мешки с мукой'],
    'kibitka': ['поклажа в дорогу'], 'carriage': ['господа с поклажей'], 'izvozchik': ['седок'],
}
types = {}
for t in reg['types']:
    types[t['type']] = {
        'name': t['name'], 'source': cite(t.get('source')), 'flag': t.get('flag', 'U'), 'evidence': t.get('evidence', 'reconstruction'),
        'dress': t.get('dress', ''), 'does': t.get('does', ''), 'sound': t.get('sound', ''), 'taste': t.get('taste', ''),
        'colour': t.get('colour', 'цвет — реконструкция'), 'when': t.get('when', []), 'note': t.get('note', ''),
        'colours': COLOURS.get(t['type'], []), 'carries': CARRIES.get(t['type'], []),
    }
    if t.get('quote'): types[t['type']]['quote'] = f"{t['quote']['ru']} ({t['quote']['translation']}; в оригинале: «{t['quote']['original']}»)"
types['carriage'] = {'name': 'Карета', 'source': cite('bakhrushin-1913, с. 13'), 'flag': 'V', 'evidence': 'documented',
                     'dress': '', 'does': '«ежедневно тысячи карет выезжают во все заставы» — в Рязань, Нижний, Ярославль', 'sound': '', 'taste': '',
                     'colour': 'облик и цвет — реконструкция', 'when': ['exodus'], 'note': '', 'colours': [['#2a2622', '#1d1b19', '#26221f'], ['#2b3444', '#1d1b19', '#1c1c1e'], ['#4a2422', '#2a2622', '#1c1a19']], 'carries': CARRIES['carriage']}
phases = [{'from': p['from'], 'to': p['to'], 'phase': p['phase'], 'says': p['says'], 'street': p.get('street', ''), 'source': cite(p['source']), 'evidence': p['evidence']} for p in reg['timeline']]
senses = [{'what': s['what'], 'source': cite(s.get('source')), 'evidence': s['evidence']} for s in reg['senses']]
out = {'what': 'Жизнь улиц Москвы 1812 г. по датам (field3d/life.ts); из data/research/v59/moscow_life.json', 'phases': phases, 'types': types, 'senses': senses,
       'smoke': {'note': 'дым из труб по времени суток: утренняя и вечерняя топка — реконструкция; где дом сгорел — дыма нет', 'evidence': 'reconstruction'}}
dst = os.path.join(root, 'docs/img/relief/field/moscow-life.json')
json.dump(out, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(dst, os.path.getsize(dst), 'bytes;', len(types), 'types;', len(phases), 'phases')
# the other towns of the same sheets
towns = ['moscow']
WINTER = {'sbitenshchik': [['#8a6f4e', '#4a3f36', '#5a4632'], ['#75664f', '#3f3a34', '#4a3a2c']]}   # the editors' colours again
for name in ('petersburg',):
    own = json.load(open(os.path.join(root, 'data/research/v59', name + '_life.json'), encoding='utf-8'))
    full.update({k: e['title'] for k, e in own['editions'].items()})
    assert all(p['flag'] in ('V', 'S') for p in own['timeline']), 'an unchecked day'
    assert all(k in types for k in own['omit']), 'an unknown type is left out'
    one = {'what': f"Жизнь улиц по датам (field3d/life.ts); из data/research/v59/{name}_life.json и moscow_life.json",
           'phases': [{'from': p['from'], 'to': p['to'], 'phase': p['phase'], 'says': p['says'], 'street': p['street'], 'source': cite(p['source']), 'evidence': p['evidence']} for p in own['timeline']],
           'types': {k: {**t, 'colours': WINTER.get(k, t['colours'])} for k, t in types.items() if k not in own['omit']},
           'senses': [], 'smoke': out['smoke']}
    to = os.path.join(root, f'docs/img/relief/field/{name}-life.json')
    json.dump(one, open(to, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(to, os.path.getsize(to), 'bytes;', len(one['types']), 'types;', len(one['phases']), 'phases')
    towns.append(name)
# the ground's manifest names the file (files.life): the page asks for a ground's life only when its manifest names one
man_path = os.path.join(root, 'chrono/src/data/eras/1812/grounds.generated.json')
man = json.load(open(man_path, encoding='utf-8'))
for g in man['grounds']:
    if g['battleId'] in towns: g['files']['life'] = f"field/{g['battleId']}-life.json"
open(man_path, 'w', encoding='utf-8').write(json.dumps(man, ensure_ascii=False, indent=1) + '\n')
print('the manifest of the grounds names the life of', ', '.join(towns))

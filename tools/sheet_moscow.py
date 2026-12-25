#!/usr/bin/env python3
"""tools/sheet_moscow.py — the plan sheet of «Пожар Москвы» drawn as its plan draws the town (B-68).

    python3 -I tools/sheet_moscow.py

Adds to data/research/v52/moscow_1812.json, keeping every place it holds:
  · one town feature, moscow-quarters-1830: the quarters of the plan of 1830 (data/research/v56/moscow_blocks.json, read off the scan
    by tools/blocks_moscow.py) and its Trading Rows, each outline simplified to ≈ 3.5 pixels (≈ 8 m), for the sheet only (the ground
    1:1 keeps its own, finer outlines);
  · the named streets of data/research/v56/moscow_streets.json that a source puts in Moscow of 1812, as roads with what that source
    says happened there (the embankments, faced with stone after 1812, are left out).
A second run puts back the same features from the same data (the ids it owns are written afresh), so the register stays its output.
Then: python3 -I tools/gen_depth_1812.py; python3 -I tools/gen_finds_1812.py.
"""
import json, math, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(ROOT, 'data', 'research', 'v52', 'moscow_1812.json')
BL = json.load(open(os.path.join(ROOT, 'data', 'research', 'v56', 'moscow_blocks.json'), encoding='utf-8'))
ST = json.load(open(os.path.join(ROOT, 'data', 'research', 'v56', 'moscow_streets.json'), encoding='utf-8'))
EPS, MIN_AREA = 3.5, 400          # pixels of the scan; a quarter under ≈ 1 900 m² is too small to read on the sheet

# what each street's source says happened on it, in the sheet's words (the quotes are the source's, as moscow_streets.json gives them)
TOLD = {
    'tverskaya': ('1 (13) сентября «на Тверской, на своём подворье, сидел, запершись, испуганный Августин», а в ночь на 4 (16) сентября '
                  'Тверская горела вместе с Моховой, Пречистенкой и Арбатом.'),
    'nikolskaya': '«На Никольской возник импровизированный рынок»: гвардия Наполеона торговала здесь медной монетой.',
    'ilyinka': 'Торговлю с Красной площади ещё в XVIII веке «перенесли на Ильинку, Варварку и иные места».',
    'varvarka': 'Торговлю с Красной площади ещё в XVIII веке «перенесли на Ильинку, Варварку и иные места».',
    'mokhovaya': 'В ночь на 4 (16) сентября, когда ветер понёс огонь на запад, горели «Моховая, Пречистенка, Арбат, Тверская».',
}


def simplify(pts, eps):
    """Douglas–Peucker on a closed outline: split at the point farthest from the first, simplify each half"""
    def rec(a, z):
        (x0, y0), (x1, y1) = pts[a], pts[z]
        dx, dy = x1 - x0, y1 - y0
        L = math.hypot(dx, dy) or 1e-9
        k, dmax = -1, 0.0
        for i in range(a + 1, z):
            d = abs(dy * (pts[i][0] - x0) - dx * (pts[i][1] - y0)) / L
            if d > dmax: k, dmax = i, d
        return rec(a, k)[:-1] + rec(k, z) if dmax > eps else [pts[a], pts[z]]
    if len(pts) <= 4: return pts
    far = max(range(len(pts)), key=lambda i: (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2)
    out = rec(0, far)[:-1] + rec(far, len(pts) - 1)
    return out if out[0] != out[-1] else out[:-1]


def main() -> None:
    reg = json.load(open(REG, encoding='utf-8'))
    b = reg['battle']
    own = {'moscow-quarters-1830'} | {'moscow-street-' + t for t in TOLD}
    b['features'] = [f for f in b['features'] if f['id'] not in own]
    eds = reg['editions_battle']
    for k, v in ST['editions'].items(): eds.setdefault(k, v)
    plan = {'edition': 'psz-moscow-1830', 'page': 'лист плана', 'flag': BL['flag']}
    quarters = []
    for q in BL['blocks'] + BL['rows']:
        if q.get('area_px', MIN_AREA) < MIN_AREA: continue
        s = simplify([tuple(p) for p in q['px']], EPS)
        if len(s) >= 3: quarters.append([[round(x), round(y)] for x, y in s])
    # the quarters' name stands ≈ 1.1 km north-west of the Kremlin, off the names of the Kremlin and Kitay-gorod; it names no place the
    # phases name before its colon (not «Москва»), so the film of the day (field3d/citycut.ts) keeps placing each phase by the places its words name
    town = {'id': 'moscow-quarters-1830', 'kind': 'town', 'name': 'Кварталы 1830 года: Москва, отстроенная после пожара', 'what': 'Город по плану 1830 г.', 'px': [2950, 2650],
            # the sheet's own words that its town is not the town of September 1812 (the film reads only the name's head, before the colon)
            'story': ('Это план 1830 года, а не 1812-го: за восемнадцать лет после пожара город отстроили, и после 1812 г. «набережные Москвы-реки, '
                      'Яузы и канала были обделаны камнем и решёткой». Какими кварталы были в сентябре 1812 г., этот план не говорит.'),
            'story_sources': [{'edition': 'bakhrushin-1913', 'page': '39', 'flag': 'S'}],
            'evidence': 'documented', 'sources': [dict(plan, note='кварталы прочитаны со скана машиной (tools/blocks_moscow.py) и сверены глазом')],
            'quarters_px': quarters,
            'placed_extra': 'подпись — к северо-западу от Кремля; кварталы в 2,3 км вокруг Кремля, упрощены до ≈ 8 м; это город после пожара и восстановления, в 1812 г. кварталы могли быть иными'}
    streets = []
    for t in ST['streets']:
        if t['id'] not in TOLD or not t.get('in_1812'): continue
        srcs = [{'edition': x['edition'], 'page': str(x['page']), 'flag': x.get('flag', 'S')} for x in t['in_1812']]
        streets.append({'id': 'moscow-street-' + t['id'], 'kind': 'road', 'name': t['name'], 'evidence': 'mentioned',
                        'sources': [dict(plan, note='ось улицы по плану 1830 г., ±15 пикселей')], 'line_px': t['px'],
                        'story': TOLD[t['id']], 'story_sources': srcs,
                        'placed_extra': 'ось улицы по плану 1830 г., ±15 пикселей (≈ 35 м); ' + t['named']})
    # the quarters first, so the walls of the Kremlin and Kitay-gorod and the river are drawn over them
    b['features'] = [town] + b['features'] + streets
    # the register keeps its layout (one value a line), the quarters one outline a line: 665 outlines, not 27 000 lines of numbers
    town['quarters_px'] = '@@quarters@@'
    text = json.dumps(reg, ensure_ascii=False, indent=1).replace('"@@quarters@@"', '[\n' + ',\n'.join(json.dumps(q, separators=(',', ':')) for q in quarters) + '\n]')
    with open(REG, 'w', encoding='utf-8') as fh:
        fh.write(text + '\n')
    print('moscow sheet: %d quarters (%d points), %d streets; %d places in all' % (len(quarters), sum(len(q) for q in quarters), len(streets), len(b['features'])))


if __name__ == '__main__':
    main()

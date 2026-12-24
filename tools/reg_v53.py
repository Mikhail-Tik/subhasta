"""tools/reg_v53.py — the small vocabulary the v53 registers are written in (tools/reg_v53_<battle>.py), so a record reads as
one line: who, when, where on the plan (pixels of the scan), in what state, on which page. Each script writes
data/research/v53/<battle>_1812.json; tools/gen_depth_1812.py turns the registers into the cartridge's battles."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EDITIONS = {
    'bogdanovich-1859-1': {'source_type': 'academic_monograph', 'author_or_institution': 'М. И. Богданович', 'title': 'История Отечественной войны 1812 года, по достоверным источникам. Т. 1. СПб., 1859', 'read_url': 'https://archive.org/details/istorijaotechestvennojvojny1812godapodo66'},
    'bogdanovich-1859-2': {'source_type': 'academic_monograph', 'author_or_institution': 'М. И. Богданович', 'title': 'История Отечественной войны 1812 года, по достоверным источникам. Т. 2. СПб., 1859', 'read_url': 'https://archive.org/details/istorijaotechestvennojvojny1812godapodo72'},
    'bogdanovich-1860-3': {'source_type': 'academic_monograph', 'author_or_institution': 'М. И. Богданович', 'title': 'История Отечественной войны 1812 года, по достоверным источникам. Т. 3. СПб., 1860', 'read_url': 'https://archive.org/details/istorijaotechestvennojvojny1812godapodo42'},
    'buturlin-1837-1': {'source_type': 'academic_monograph', 'author_or_institution': 'Д. П. Бутурлин', 'title': 'История нашествия императора Наполеона на Россию в 1812 году. Ч. 1. Изд. 2-е. СПб., 1837', 'read_url': 'https://archive.org/details/IstorijanashestvijaimperatoraNapoleonana71'},
    'buturlin-1838-2': {'source_type': 'academic_monograph', 'author_or_institution': 'Д. П. Бутурлин', 'title': 'История нашествия императора Наполеона на Россию в 1812 году. Ч. 2. Изд. 2-е. СПб., 1838', 'read_url': 'https://archive.org/details/istorijanashestvijaimperatoranapoleonana49'},
}
def src(page, edition='bogdanovich-1859-1', quote=None, note=None, flag='S'):
    r = {'edition': edition, 'page': str(page), 'flag': flag}
    if quote: r['quote'] = quote
    if note: r['note'] = note
    return r
def pos(day, time, px, state, sources, label=None, note=None, evidence='mentioned'):
    r = {'date_ns': day, 'time': time, 'px': list(px), 'state': state, 'evidence': evidence, 'sources': sources if isinstance(sources, list) else [sources]}
    if label: r['time_label'] = label
    if note: r['note'] = note
    return r
def unit(id_, side, name, level, arm, commander, positions, unit_id=None, note=None):
    r = {'id': id_, 'side': side, 'name': name, 'level': level, 'arm': arm, 'commander': commander, 'positions': positions}
    if unit_id: r['unit_id'] = unit_id
    if note: r['note'] = note
    return r
def phase(day, time, title, text, sources, label=None, evidence='mentioned'):
    return {'date_ns': day, 'time': time, 'time_label': label, 'title': title, 'text': text, 'evidence': evidence, 'sources': sources if isinstance(sources, list) else [sources]}
def feat(id_, kind, name, sources, px=None, line=None, evidence='documented', extra=None, story=None, story_sources=None, what=None, quarters=None, streets=None, held=None, close=None):
    r = {'id': id_, 'kind': kind, 'name': name, 'evidence': evidence, 'sources': sources if isinstance(sources, list) else [sources]}
    if px: r['px'] = list(px)
    if line: r['line_px'] = [list(q) for q in line]
    if extra: r['placed_extra'] = extra
    # the card's first line (what happened here), the kind's word where it would mislead, a town's quarters and streets, its holders
    if story: r['story'] = story
    if story_sources: r['story_sources'] = story_sources if isinstance(story_sources, list) else [story_sources]
    if what: r['what'] = what
    if quarters: r['quarters_px'] = [[list(q) for q in poly] for poly in quarters]
    if streets: r['streets_px'] = [[list(q) for q in ln] for ln in streets]
    if held: r['held'] = held
    if close: r['close_km'] = close          # the sheet's close view of the ground round the place, in km
    return r
def held(time, side, sources, label=None):
    r = {'time': time, 'side': side, 'sources': sources if isinstance(sources, list) else [sources]}
    if label: r['time_label'] = label
    return r
def hq(who, pid, day, time, px, place, sources, note=None, evidence='mentioned'):
    r = {'who': who, 'person_id': pid, 'date_ns': day, 'time': time, 'px': list(px), 'place': place, 'evidence': evidence, 'sources': sources if isinstance(sources, list) else [sources]}
    if note: r['placed_note'] = note
    return r
def fig(side, men, what, sources): return {'side': side, 'men': men, 'what': what, 'sources': sources if isinstance(sources, list) else [sources]}
def save(name, reg):
    used = {s['edition'] for part in ('features', 'units', 'phases', 'hq', 'strengths', 'losses') for x in reg['battle'].get(part, []) for s in (x.get('sources', []) + x.get('story_sources', []) + [q for h in x.get('held', []) for q in h['sources']] + [q for p in x.get('positions', []) for q in p['sources']])} if 'battle' in reg else {s['edition'] for x in reg['phases'] for s in x['sources']}
    used |= {p['edition'] for p in reg.get('plans', {}).values() if p.get('edition')}
    reg['editions'] = {k: EDITIONS[k] for k in sorted(used)}
    path = os.path.join(ROOT, 'data', 'research', 'v53', name)
    with open(path, 'w', encoding='utf-8') as f: json.dump(reg, f, ensure_ascii=False, indent=1); f.write('\n')
    print('wrote', path)
RULES = ('Места читаются с плана, вклеенного в том М. И. Богдановича (пиксели скана экземпляра на archive.org); часть на плане подписана или названа текстом (страница в записи). '
         'Широта и долгота — через привязку `tie`: якорь — справочная точка места в пакете (не из газетира), масштаб — линейный масштаб плана, север — вверх листа (допущение, пока нет рельефа): погрешность до ~1 км. '
         'Час, которого источник не называет, стоит на шкале только для порядка; на экране — слова источника. Текст прочитан по слою распознавания факсимиле и сверен с изображением страницы там, где запись несёт цитату.')
def tie(plan, anchor_px, anchor_ll, scale, how, error_km=1, turn=0.0):
    return {'plan': plan, 'kind': 'provisional', 'anchor_px': list(anchor_px), 'anchor_ll': list(anchor_ll), 'scale_m_per_px': scale, 'turn_deg': turn, 'error_km': error_km, 'how': how,
            'placed': 'по плану из «Истории» Богдановича; привязка к местности — по справочной точке места, погрешность до ~%d км' % error_km}

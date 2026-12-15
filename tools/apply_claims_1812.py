#!/usr/bin/env python3
"""tools/apply_claims_1812.py — the captions of the 1812 film get the authorities they were checked against.

    python3 -I tools/apply_claims_1812.py

Reads data/research/v39/raw/claims_checked.json: every statement of every caption and of every exam layer, read against an
authority of the white list (the Great Russian Encyclopedia, the Presidential Library, the Borodino Panorama museum, the Borodino
museum-reserve, the Russian Military-Historical Society's portal, the state concept of teaching history). Writes, into
chrono/src/data/eras/1812/:

    sources.authorities.generated.json   the library records of those authorities, one per work
    chapters/*.json                      only the `provenance` of each scene and of each exam layer: up to three authorities
                                         that confirmed its statements, each with the section that was read

A scene whose statements were all confirmed gets the mark S (a reliable secondary authority). A statement an authority disputed
or did not have is not on the screen any more: the captions were rewritten by hand to what the authorities do say (the list of
what changed is in chrono/AUDIT.md). The script touches nothing but `provenance`; it can be run again.
"""
import glob, json, os, re, sys
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'data', 'research', 'v39', 'raw', 'claims_checked.json')
ERA = os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812')

# One library record for a work; the section that was read goes into the citation of each scene.
LIBRARY = {
    'bre-1812': dict(sourceType='academic_monograph', authorOrInstitution='Большая российская энциклопедия',
                     title='Отечественная война 1812 (статья портала БРЭ)', url='https://bigenc.ru/c/otechestvennaia-voina-1812-30a318', host='academic_edition'),
    'bre-borodino': dict(sourceType='academic_monograph', authorOrInstitution='Большая российская энциклопедия',
                         title='Бородинское сражение 1812 (статья портала БРЭ)', url='https://bigenc.ru/c/borodinskoe-srazhenie-1812-f96ce2', host='academic_edition'),
    'bre-maloyaroslavets': dict(sourceType='academic_monograph', authorOrInstitution='Д. В. Гордиенко; Большая российская энциклопедия',
                                title='Малоярославецкое сражение 1812 // Большая российская энциклопедия. Т. 18. М., 2011', year=2011,
                                url='https://old.bigenc.ru/military_science/text/2169946', host='academic_edition'),
    'panorama-1812-map': dict(sourceType='museum_catalog', authorOrInstitution='Музей-панорама «Бородинская битва» (Москва)',
                              title='1812 год на карте Российской Империи: виртуальная выставка музея', year=2011, host='museum',
                              note='Разделы выставки — отдельные страницы сайта музея (1812panorama.ru/virtual); какой раздел прочитан, сказано в каждой ссылке.'),
    'panorama-slovar-2014': dict(sourceType='museum_catalog', authorOrInstitution='Н. В. Александров, Н. А. Костерев; издание на сайте Музея-панорамы «Бородинская битва»',
                                 title='Отечественная война 1812 года в Подмосковье. Словарь-справочник. М., 2014', year=2014,
                                 url='https://1812panorama.ru/lemus/1812_12.pdf', host='museum'),
    'prlib-day': dict(sourceType='academic_monograph', authorOrInstitution='Президентская библиотека имени Б. Н. Ельцина',
                      title='«День в истории»: справочные страницы библиотеки о событиях 1812 года', host='library',
                      note='Каждая страница посвящена одному дню (prlib.ru/history); какая прочитана, сказано в каждой ссылке.'),
    'prlib-exhibitions': dict(sourceType='academic_monograph', authorOrInstitution='Президентская библиотека имени Б. Н. Ельцина',
                              title='Электронные выставки из фондов библиотеки: «210 лет со дня Бородинской битвы»; «Кутузов М. И.: к 275-летию со дня рождения»', host='library'),
    'borodino-museum': dict(sourceType='museum_catalog', authorOrInstitution='Государственный Бородинский военно-исторический музей-заповедник',
                            title='Статьи и доклады сотрудников музея на его сайте', host='museum',
                            note='Публикации лежат на сайте музея-заповедника (borodino.ru) без выходных данных; автор и название прочитанной — в каждой ссылке.'),
    'fondation-napoleon': dict(sourceType='academic_monograph', authorOrInstitution='Fondation Napoléon (Париж)',
                               title='Napoleon’s Russian Campaign: The Retreat (хронология на сайте фонда, 2015)', year=2015,
                               url='https://www.napoleon.org/en/history-of-the-two-empires/timelines/napoleons-russian-campaign-the-retreat/', host='official_site'),
    'rvio-history-rf': dict(sourceType='academic_monograph', authorOrInstitution='Российское военно-историческое общество',
                            title='Портал «История.РФ»: статьи о войне 1812 года', host='official_site',
                            note='Статьи портала (history.ru) без подписи автора; какая прочитана, сказано в каждой ссылке.'),
    'concept-2020': dict(sourceType='state_standard', authorOrInstitution='Министерство просвещения Российской Федерации',
                         title='Концепция преподавания учебного курса «История России» с Историко-культурным стандартом (редакция 2020 г.)', year=2020,
                         url='https://historyrussia.org/images/pdf/Concepts-2020.pdf', host='official_site',
                         note='Прочитана в копии на сайте Российского исторического общества.'),
    'frp-history': dict(sourceType='state_standard', authorOrInstitution='Министерство просвещения Российской Федерации',
                        title='Федеральная рабочая программа основного общего образования. История (для 5–9 классов образовательных организаций). М., 2025', year=2025,
                        url='https://edsoo.ru/wp-content/uploads/2025/07/2025_ooo_frp_istoriya_5-9.pdf', host='official_site',
                        note='Портал «Единое содержание общего образования», редакция 2025 г.'),
    'fipi-oge-2026-history': dict(sourceType='fipi_codifier', authorOrInstitution='ФИПИ',
                                  title='Навигатор самостоятельной подготовки к ОГЭ-2026. История. Раздел «История России XIX в.»', year=2026,
                                  url='https://doc.fipi.ru/navigator-podgotovki/navigator-oge/is-9_4__istorija_19_v.pdf', host='official_site'),
    'iks-2014': dict(sourceType='state_standard', authorOrInstitution='Российское историческое общество',
                     title='Историко-культурный стандарт // Концепция нового учебно-методического комплекса по отечественной истории (2014)', year=2014,
                     url='https://historyrussia.org/images/documents/konsepsiyafinal.pdf', host='official_site',
                     note='Перечни лиц и дат есть только в редакции 2014 г.; даты в ней — по старому стилю.'),
    'fipi-uk-literature': dict(sourceType='fipi_codifier', authorOrInstitution='ФИПИ',
                               title='Универсальный кодификатор для процедур оценки качества образования. Литература, 5–9 классы',
                               url='https://doc.fipi.ru/metodicheskaya-kopilka/univers-kodifikatory-oko/osnovnoye-obshcheye-obrazovaniye/literatura_5-9_un_kodifikator.pdf', host='official_site'),
    'fipi-ege-2026-history': dict(sourceType='fipi_codifier', authorOrInstitution='ФИПИ',
                                  title='Навигатор самостоятельной подготовки к ЕГЭ-2026. История. Раздел «История России до 1914 г.»', year=2026,
                                  url='https://doc.fipi.ru/navigator-podgotovki/navigator-ege/2026/is-4-istorija-rossii-do-1914.pdf', host='official_site'),
}
ORDER = ['bre-1812', 'bre-borodino', 'bre-maloyaroslavets', 'panorama-slovar-2014', 'panorama-1812-map', 'borodino-museum', 'prlib-day', 'prlib-exhibitions',
         'concept-2020', 'rvio-history-rf', 'fondation-napoleon', 'frp-history', 'fipi-oge-2026-history', 'fipi-ege-2026-history', 'iks-2014', 'fipi-uk-literature']

def place(check):
    """The library record and the citation for one reading."""
    p = check['provenance']; u = p.get('read_url') or ''
    host = (urlparse(u).hostname or '').replace('www.', '')
    title = (p.get('title') or '').strip()
    first = re.split(r';\s*', p.get('citation_detail') or '')[0].strip()
    if host == 'bigenc.ru' and 'otechestvennaia-voina-1812' in u: return 'bre-1812', 'статья «Отечественная война 1812»'
    if host == 'bigenc.ru' and 'borodinskoe-srazhenie' in u: return 'bre-borodino', 'статья «Бородинское сражение 1812»'
    if host == 'old.bigenc.ru': return 'bre-maloyaroslavets', 'с. 670'
    if host == '1812panorama.ru' and '/virtual/' in u:
        m = re.search(r'Раздел\s+(«.+»)', title)
        return 'panorama-1812-map', 'раздел ' + (m.group(1) if m else title)
    if host == '1812panorama.ru': return 'panorama-slovar-2014', 'раздел «Хронология»'
    if host == 'prlib.ru' and u.endswith('.pdf'): return 'prlib-exhibitions', 'вводный текст выставки «%s»' % re.sub(r':.*$', '', title)
    if host == 'prlib.ru':
        m = re.search(r'к (\d+ \S+ \d{4}) г', first)
        return 'prlib-day', 'страница к %s г.%s' % (m.group(1), ' (английская версия)' if 'английская' in first else '') if m else first
    if host == 'borodino.ru': return 'borodino-museum', '%s. «%s»' % (re.split(r';\s*', p.get('author_or_institution') or '')[0], title)
    if host == 'napoleon.org': return 'fondation-napoleon', 'хронология отступления'
    if host == 'doc.histrf.ru': return None, None   # the manifesto itself: the scene already cites the document
    if host == 'history.ru': return 'rvio-history-rf', ('презентация %s' % re.sub(r'\s*\(.*$', '', title)) if '/files/' in u else 'статья «%s»' % title
    if host == 'historyrussia.org': return 'concept-2020', re.sub(r'\s*\(страницы.*$', '', first)
    if host == 'edsoo.ru': return 'frp-history', first
    if host == 'doc.fipi.ru': return ('fipi-ege-2026-history' if 'navigator-ege' in u else 'fipi-oge-2026-history'), 'элемент содержания 4.2'
    sys.exit('no library record for %s' % u)

checks = json.load(open(RAW, encoding='utf-8'))['checks']
by, used = {}, set()
for c in checks:
    if c['verdict'] != 'confirmed' or not c['provenance'].get('read_url'): continue
    sid, cite = place(c)
    if sid is None: continue
    slot = by.setdefault(c['claim_id'], {})
    slot.setdefault(sid, [])
    if cite not in slot[sid]: slot[sid].append(cite)

def provenance(claim_id, keep):
    """Up to three authorities, the weightiest first; what the scene already rests on besides the placeholder is kept."""
    found = by.get(claim_id, {})
    out = []
    for sid in ORDER:
        if sid in found and len(out) < 3:
            out.append({'sourceId': sid, 'citationDetail': '; '.join(found[sid][:2]), 'certainty': 'V' if LIBRARY[sid]['sourceType'] in ('state_standard', 'fipi_codifier') else 'S'})
            used.add(sid)
    return out + [p for p in keep if p['sourceId'] not in LIBRARY]

changed = 0
for path in sorted(glob.glob(os.path.join(ERA, 'chapters', '*.json'))):
    ch = json.load(open(path, encoding='utf-8'))
    for i, beat in enumerate(ch['narrativeBeats'], 1):
        # a scene the v39 check never read (the frame of v54: prologue, epilogue, a scene inserted by tools/gen_frame_1812.py) keeps
        # the provenance its own generator gave it
        if '%s-%d' % (ch['id'], i) not in by and beat.get('provenance') and not any(p['sourceId'] in LIBRARY for p in beat['provenance']): continue
        new = provenance('%s-%d' % (ch['id'], i), beat.get('provenance', []))
        if not any(p['sourceId'] in LIBRARY for p in new): sys.exit('%s-%d: no authority confirmed this scene' % (ch['id'], i))
        if new != beat.get('provenance'): beat['provenance'] = new; changed += 1
    new = provenance('%s-exam' % ch['id'], ch['fgosMarker'].get('provenance', []))
    if new and new != ch['fgosMarker'].get('provenance'): ch['fgosMarker']['provenance'] = new; changed += 1
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(ch, f, ensure_ascii=False, indent=2); f.write('\n')
# the programme and the exam navigators are cited by the exam layers' curriculum lines whether or not a caption used them
used.update(('frp-history', 'fipi-oge-2026-history', 'fipi-ege-2026-history', 'iks-2014', 'fipi-uk-literature'))
with open(os.path.join(ERA, 'sources.authorities.generated.json'), 'w', encoding='utf-8') as f:
    json.dump([dict(id=sid, **LIBRARY[sid]) for sid in ORDER if sid in used], f, ensure_ascii=False, indent=1); f.write('\n')
print('%d provenance lists rewritten; %d library records' % (changed, len(used)))

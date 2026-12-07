#!/usr/bin/env python3
"""tools/new_era.py — the skeleton of a new cartridge (schema 2.3), by the pattern of 1812. See chrono/ERA_TEMPLATE.md.

    python3 tools/new_era.py <era-id> "<Название>" --start 1825-12-01 --end 1826-07-31 [--place "Петербург" 59.94 30.31]
                             [--calendar julian-gregorian|gregorian] [--out chrono/src/data/eras/<era-id>] [--force]

Writes a folder that passes `checkEra(pkg, {release: false})` as a draft and can never pass as a release: it holds no fact.
Its one chapter, one scene and one library record are placeholders marked «ЗАМЕНИТЬ», and every provenance carries the mark U
(not verified) — so the draft check lists exactly what is still to be written, and the release check stops the build until each
placeholder has given way to a record read in its edition. Nothing here is a source: the script invents no title, no page, no date
but the two the author passes in. The folder is not added to chrono/src/data/eras/index.ts — that line is the author's to write,
when the first real chapter is in (the script prints it).

Files (the same pieces as chrono/src/data/eras/1812/, see its index.ts):
    era.json          the cartridge's own lines: title, calendar, sides, moods, quiz names
    sources.json      the library: one record per edition
    chapters/01-….json  chronology_spine: a chapter and its scenes
    regions.json · synchrony.json · artworks.json   regional_nodes · primary_sources · visual_artifacts (empty)
    people.json · forces.json · battles.json · chronicle.json · lessons.json   the depth and the lessons (empty)
    index.ts          puts the pieces side by side — JSON becomes a cartridge only through the loader
A file a generator will write later takes the name `<piece>.generated.json`, and is then never edited by hand."""
import argparse, json, os, re, sys

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('era_id'); ap.add_argument('title')
ap.add_argument('--start', required=True, help='first day of the era, new style: 1825-12-01')
ap.add_argument('--end', required=True, help='last day of the era, new style')
ap.add_argument('--place', nargs=3, metavar=('NAME', 'LAT', 'LNG'), default=['ЗАМЕНИТЬ: место первой главы', '55.75', '37.62'])
ap.add_argument('--calendar', choices=['julian-gregorian', 'gregorian'], default=None, help='default: two styles before 1918-02-14, one after')
ap.add_argument('--out', default=None); ap.add_argument('--force', action='store_true')
a = ap.parse_args()

ISO = re.compile(r'^\d{4}-\d{2}-\d{2}$')
if not re.match(r'^[a-z][a-z0-9-]*$', a.era_id): sys.exit('era-id: латиница, цифры, дефис — например decembrists-1825')
if not (ISO.match(a.start) and ISO.match(a.end) and a.start <= a.end): sys.exit('--start и --end: даты по новому стилю, ГГГГ-ММ-ДД, начало не позже конца')
if a.end > '2022-12-31': sys.exit('хронологическая рамка проекта заканчивается 2022 годом (CLAUDE.md, раздел 9)')
calendar = a.calendar or ('julian-gregorian' if a.start < '1918-02-14' else 'gregorian')
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = a.out or os.path.join(root, 'chrono', 'src', 'data', 'eras', a.era_id)
if os.path.exists(out) and os.listdir(out) and not a.force: sys.exit('папка %s не пуста (перезаписать: --force)' % out)
os.makedirs(os.path.join(out, 'chapters'), exist_ok=True)

MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']
def jdn(iso):
    y, m, d = map(int, iso.split('-')); k = (14 - m) // 12; y2 = y + 4800 - k; m2 = m + 12 * k - 3
    return d + (153 * m2 + 2) // 5 + 365 * y2 + y2 // 4 - y2 // 100 + y2 // 400 - 32045
def julian(j):
    c = j + 32082; d = (4 * c + 3) // 1461; e = c - 1461 * d // 4; m = (5 * e + 2) // 153
    return (d - 4800 + m // 10, m + 3 - 12 * (m // 10), e - (153 * m + 2) // 5 + 1)
def display(iso):
    """The date as the engine itself writes it (core/calendar.ts formatDualDay): the check compares the two."""
    y, m, d = map(int, iso.split('-'))
    if calendar == 'gregorian': return '%d %s %d г.' % (d, MONTHS[m - 1], y)
    oy, om, od = julian(jdn(iso))
    if oy != y: return '%d %s %d г. (%d %s %d г.)' % (od, MONTHS[om - 1], oy, d, MONTHS[m - 1], y)
    if om != m: return '%d %s (%d %s) %d г.' % (od, MONTHS[om - 1], d, MONTHS[m - 1], y)
    return '%d (%d) %s %d г.' % (od, d, MONTHS[m - 1], y)

TODO = 'ЗАМЕНИТЬ'
SRC = 'todo-first-edition'
P = {'sourceId': SRC, 'citationDetail': TODO + ': том, страница или номер документа', 'certainty': 'U'}
name, lat, lng = a.place[0], float(a.place[1]), float(a.place[2])
place = {'name': name, 'coord': {'lat': lat, 'lng': lng}}
camera = {'target': {'lat': lat, 'lng': lng}, 'distance': 900, 'pitch': 48, 'bearing': 0, 'transitionMs': 1400}

era = {
    'schemaVersion': '2.3', 'eraId': a.era_id, 'title': a.title, 'curriculumStandard': 'ФГОС ООО / СОО, Историко-культурный стандарт РФ',
    'globalTimelineRange': {'startDate': a.start, 'endDate': a.end}, 'locale': 'ru', 'calendar': calendar,
    'factions': [{'id': 'home', 'label': TODO + ': сторона', 'role': 'home', 'color': 'gold'}],
    'moods': [{'id': 'day', 'label': 'День', 'air': {'haze': '#B8A078', 'rim': '#FFD9A0', 'exposure': 1}, 'ground': {'tint': '#8F8468', 'snow': 0, 'saturation': 1},
               'particles': {'smoke': 0, 'embers': 0, 'snowfall': 0, 'rain': 0, 'dust': 0, 'windBearing': 0, 'windForce': 0}, 'audio': {}}],
    'quizLabels': {},
    'methodNotes': [TODO + ': как читать карту этой эпохи — одна строка с источником линий и чисел.'],
}
sources = [{'id': SRC, 'sourceType': 'academic_monograph', 'authorOrInstitution': TODO + ': автор или учреждение',
            'title': TODO + ': произведение или документ и издание (город, издательство, год)', 'note': 'Заглушка скелета: отметка U не даёт выпустить пакет, пока запись не заменена изданием, по которому сверен текст.'}]
chapter = {
    'id': 'chapter-1', 'order': 1, 'title': TODO, 'subtitle': TODO + ': подзаголовок по оглавлению учебника', 'dateDisplay': display(a.start),
    'timelineStart': 0, 'timelineEnd': 1, 'mood': 'day',
    'sensorySummary': {'weather': '', 'smellAndSound': '', 'colorPaletteHex': ['#07090D']},
    'camera': camera, 'vectors': [], 'quizzes': [],
    'narrativeBeats': [{'timeOffset': 0, 'caption': TODO + ': титр первой сцены — до 180 знаков, читается за 6 секунд.', 'date': {'start': a.start, 'precision': 'day'}, 'durationSec': 14, 'provenance': [P]}],
    'fgosMarker': {'datesToMemorize': [], 'keyFigures': [], 'terms': [], 'examTakeaway': TODO + ': вывод главы для ОГЭ и ЕГЭ — по ИКС и кодификатору.', 'textbookRefs': [], 'provenance': [P]},
    'date': {'start': a.start, 'precision': 'day'}, 'place': place, 'places': [],
}
INDEX = '''/* The %(id)s cartridge, assembled (the skeleton of tools/new_era.py; the pattern is ../1812/index.ts, the guide — chrono/ERA_TEMPLATE.md).
   The facts are JSON; this file only puts the pieces side by side. A file written by a generator is named *.generated.json and is
   never edited by hand. */
import era from './era.json';
import sources from './sources.json';
import regions from './regions.json';
import synchrony from './synchrony.json';
import artworks from './artworks.json';
import people from './people.json';
import forces from './forces.json';
import battles from './battles.json';
import chronicle from './chronicle.json';
import lessons from './lessons.json';
import c1 from './chapters/01-chapter-1.json';

/** Untyped on purpose: JSON becomes a SynchronyCartridge only by passing through the loader. */
export const %(name)s: unknown = {
  ...era, sources, regions, synchrony, artworks, vectors: [], chapters: [c1],
  people, forces, battles, chronicle, lessons: lessons.lessons, fires: lessons.fires, archive: lessons.archive,
};
'''
const = 'era' + ''.join(w.capitalize() for w in a.era_id.split('-'))
files = {
    'era.json': era, 'sources.json': sources, 'chapters/01-chapter-1.json': chapter, 'regions.json': [], 'synchrony.json': [], 'artworks.json': [],
    'people.json': [], 'forces.json': [], 'battles.json': [], 'chronicle.json': [], 'lessons.json': {'lessons': [], 'fires': [], 'archive': []},
}
for rel, data in files.items():
    with open(os.path.join(out, rel), 'w', encoding='utf-8') as f: json.dump(data, f, ensure_ascii=False, indent=2); f.write('\n')
with open(os.path.join(out, 'index.ts'), 'w', encoding='utf-8') as f: f.write(INDEX % {'id': a.era_id, 'name': const})

print('скелет: %s (%d файлов)' % (os.path.relpath(out, root), len(files) + 1))
print('черновик проходит проверку; выпуск остановят отметки U и строки «%s» — заменить каждую записью, сверенной по изданию' % TODO)
print('когда первая глава написана — одна строка в chrono/src/data/eras/index.ts:')
print("  import { %s } from './%s';   …   CARTRIDGES: { …, '%s': %s }" % (const, a.era_id, a.era_id, const))
print('дальше — chrono/ERA_TEMPLATE.md')

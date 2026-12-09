#!/usr/bin/env python3
"""tools/terrain_paris.py — the ground of Paris (14 July 1789: the Bastille; 30–31 March 1814: the heights, the barriers, the
entry of the Allies), from the Copernicus surface model.

    python3 -I tools/terrain_paris.py <file> [--debug DIR]

<file> is the Copernicus DEM GLO-30 tile N48 E002 or a cut-out of it covering BBOX on the same grid (gdal, not resampled); its
sha256 goes into the manifest; the file is not kept in the repository.

The box (data/research/v56/city_plans.json, `terrain.paris`): the city within the Farmers-General wall with room to spare — from
Chaillot to Vincennes' edge, from Montparnasse to Montmartre and Belleville. The same functions as for Moscow (tools/terrain_dem.py):
today's city taken off as an estimate, the Seine flat as the model gives it (today's quays and level, not those of 1789 or 1814).
One ground, two moments: the manifest has an entry for each — `paris` (the chapter «Париж», 1814) and `bastille` (the chapter
«Корни», 1789) — on the same files; field3d/plan1812.ts draws what stood on the day of the moment opened.
"""
import importlib.util, json, pathlib, sys

BBOX = (48.815, 48.905, 2.225, 2.425)     # lat_min, lat_max, lon_min, lon_max (WGS 84)
ORIGIN = (48.86, 2.325)                   # the frame's centre: by the Louvre

CFG = {
    'id': 'paris', 'battleId': 'paris', 'name': 'Париж: Сена, Лувр и Тюильри, высоты Монмартра и Бельвиля',
    'bbox': BBOX, 'origin': ORIGIN, 'channel': 1.0, 'min_valid': -50.0, 'urban': 3,
    'tileTitle': 'тайл N48 E002',
    'marks': {'1': 'современный покров снят оценкой (город, парки)', '2': 'полоса края покрова, заполнена с обеих сторон',
              '4': 'вода: Сена сегодня (набережные и уровень XIX–XX вв., не 1789 и не 1814 г.)',
              '8': 'водоток по рельефу (расчёт стока), не по плану эпохи', '16-240': 'класс водотока: log2 площади водосбора'},
    'method': [
        'Квадрат ≈ 14,6 × 10,0 км вокруг Лувра: от Шайо до Венсенского леса, от Монпарнаса до Монмартра и Бельвиля.',
        'Точки модели через 1″ по широте и долготе (≈ 31 × 20 м) — те, что дала съёмка, без пересчёта.',
        'Сегодняшний город снят оценкой: высота застройки измерена на её краях и снята; в центре высота земли — оценка с точностью до нескольких метров.',
        'Вода — сегодняшняя Сена по ровной воде модели и по её уровню (в пределах 1 м): острова и берега XVIII в. были иными (остров Лувье присоединён к берегу в XIX в.) — это не исправлено.',
        'Водотоки — по стоку с рельефа (понижения залиты, сток к круче из 8 соседей, водосбор от 0,4 км²).',
    ],
}
# the second moment on the same ground: 14 July 1789 (the chapter «Корни»)
BASTILLE = {'battleId': 'bastille', 'name': 'Париж: Бастилия и Сент-Антуанское предместье, 14 июля 1789 г.'}

if __name__ == '__main__':
    spec = importlib.util.spec_from_file_location('terrain_dem', pathlib.Path(__file__).with_name('terrain_dem.py'))
    dem = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(dem)
    dem.main(CFG, sys.argv[1:])
    entry = next(g for g in json.loads(dem.MANIFEST.read_text(encoding='utf-8'))['grounds'] if g['battleId'] == 'paris')
    dem.merge_manifest({**entry, **BASTILLE})
    print('bastille: the same ground, its own entry')

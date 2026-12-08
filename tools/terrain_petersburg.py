#!/usr/bin/env python3
"""tools/terrain_petersburg.py — the ground of St Petersburg (1812: the capital, the court and the ministries; the field of news,
not of battle), from the Copernicus surface model.

    python3 -I tools/terrain_petersburg.py <file> [--debug DIR]

<file> is the Copernicus DEM GLO-30 tile N59 E030 or a cut-out of it covering BBOX on the same grid (gdal, not resampled; the
coordinator's cut is BBOX + 0.01°); its sha256 goes into the manifest; the file is not kept in the repository.

The box (data/research/v56/city_plans.json, `terrain.petersburg`): from the Smolny to the Galley harbour and from the Obvodny canal
to the Petrograd side, round the Admiralty. The same functions as for Moscow (tools/terrain_dem.py): today's city taken off as an
estimate, the water flat as the model gives it — the Neva, its arms and the gulf of today (embankments and levels of the 19th–20th
centuries), not of 1812.
"""
import importlib.util, pathlib, sys

BBOX = (59.895, 59.995, 30.215, 30.425)   # lat_min, lat_max, lon_min, lon_max (WGS 84)
ORIGIN = (59.9375, 30.3086)               # the frame's centre: the Admiralty

CFG = {
    'id': 'petersburg', 'battleId': 'petersburg', 'name': 'Петербург: Адмиралтейство, Нева и острова',
    'bbox': BBOX, 'origin': ORIGIN, 'channel': 1.0, 'min_valid': -50.0, 'urban': 3,
    'tileTitle': 'тайл N59 E030',
    'marks': {'1': 'современный покров снят оценкой (город, парки)', '2': 'полоса края покрова, заполнена с обеих сторон',
              '4': 'вода: Нева, её рукава, каналы и залив сегодня (уровень и набережные XIX–XX вв., не 1812 г.)',
              '8': 'водоток по рельефу (расчёт стока), не по плану 1812 г.', '16-240': 'класс водотока: log2 площади водосбора'},
    'method': [
        'Квадрат ≈ 11,7 × 11,1 км вокруг Адмиралтейства: от Смольного до Галерной гавани, от Обводного канала до Петербургской стороны.',
        'Точки модели через 1,5″ по долготе и 1″ по широте (≈ 23 × 31 м) — те, что дала съёмка, без пересчёта.',
        'Сегодняшний город снят оценкой: высота застройки измерена на её краях и снята; в центре высота земли — оценка с точностью до нескольких метров.',
        'Вода — сегодняшняя: Нева, её рукава, каналы и залив по ровной воде модели и по её уровню (в пределах 1 м); намывные берега XX в. на западе в 1812 г. были водой — это не исправлено.',
        'Водотоки — по стоку с рельефа (понижения залиты, сток к круче из 8 соседей, водосбор от 0,4 км²).',
    ],
}

if __name__ == '__main__':
    spec = importlib.util.spec_from_file_location('terrain_dem', pathlib.Path(__file__).with_name('terrain_dem.py'))
    dem = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(dem)
    dem.main(CFG, sys.argv[1:])

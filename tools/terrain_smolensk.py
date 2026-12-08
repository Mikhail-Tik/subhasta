#!/usr/bin/env python3
"""tools/terrain_smolensk.py — the ground of Smolensk, 4–6 (16–18) August 1812, from the Copernicus surface model.

    python3 -I tools/terrain_smolensk.py <file> [--debug DIR]

<file>… are the Copernicus DEM GLO-30 tiles N54 E031 and N54 E032 (the box crosses the 32nd meridian), whole or as cut-outs on
the same grid (not resampled):
    https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N54_00_E032_00_DEM/Copernicus_DSM_COG_10_N54_00_E032_00_DEM.tif
    https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N54_00_E031_00_DEM/Copernicus_DSM_COG_10_N54_00_E031_00_DEM.tif
Their georeference is read from the files (tools/terrain_dem.py) and they are joined on one grid; a cut-out made past its tile's edge
reads 0 there and is not taken. The files are not kept in the repository; their sha256 go into the manifest.

The box: the walled city of 1595–1602 in the middle; the suburbs the French stormed on 5 (17) August (Krasninskoe, Mstislavskoe,
Roslavlskoe, Nikolskoe, Rachevka); the heights south of the city where their batteries stood; the right bank of the Dnieper with
the Petersburg suburb, the Russian batteries and the Moscow and Porechye roads; and a margin for the horizon from the walls.
14 × 14 km round ORIGIN.

What is done is what tools/terrain_borodino.py does for Borodino (the same functions): the modern cover — here mostly the city of
today, its roofs and its gardens — is taken off by estimate and flagged; watercourses are found from the ground. The Dnieper
crosses the box: it is traced as the lowest way through the ground from the west edge to the east edge and its surface flagged
as water. The water is today's: the bed and the banks of 1812 are the plans', not this model's.
"""
import importlib.util, pathlib, sys

BBOX = (54.715, 54.850, 31.935, 32.160)   # lat_min, lat_max, lon_min, lon_max (WGS 84)
ORIGIN = (54.782, 32.048)                 # the frame's centre: the middle of the walled city

CFG = {
    'id': 'smolensk', 'battleId': 'smolensk', 'name': 'Смоленск и его предместья',
    'bbox': BBOX, 'origin': ORIGIN, 'min_valid': 50.0, 'urban': 3,   # the city's blocks: an opening over 3 points (≈ 90 m)
      # a cut-out past its tile's edge reads 0 there: no data
    'tileTitle': 'тайлы N54 E031 и N54 E032',
    'river': {'name': 'Днепр', 'in': 'west', 'out': 'east', 'rise': 0.6, 'reach': 6},
    'marks': {'1': 'современный покров снят оценкой (город, сады, лес)', '2': 'полоса края покрова, заполнена с обеих сторон',
              '4': 'вода: Днепр и пруды сегодня (русло и берега 1812 г. — по планам, не по этой модели)',
              '8': 'водоток по рельефу (расчёт стока), не по плану 1812 г.', '16-240': 'класс водотока: log2 площади водосбора'},
    'method': [
        'Квадрат 14 × 14 км вокруг середины крепости 1595–1602 гг.: город в стенах, предместья, высоты левого и правого берега.',
        'Точки модели через 1,5″ по долготе и 1″ по широте (≈27 × 31 м) — те, что дала съёмка, без пересчёта.',
        'Современный город, сады и лес найдены по шероховатости и подъёму поверхности; высота покрова измерена на его краях и снята; '
        'в плотной застройке высота земли — оценка, точность — несколько метров.',
        'Днепр — самый низкий путь через квадрат с запада на восток; его поверхность отмечена как вода сегодняшнего русла.',
        'Водотоки — по стоку с рельефа (понижения залиты, сток к круче из 8 соседей, водосбор от 0,4 км²).',
        'Насыпи железных дорог и улиц XIX–XX вв. остались в высотах.',
        'Квадрат лежит на двух тайлах (N54 E031 и N54 E032); шов по 32-му меридиану проверен: столбцы идут подряд, перепад через шов '
        '(медиана 0,7 м, 95 % — 3,4 м) не больше, чем между соседними столбцами рядом (0,7 и 4,1 м), средней ступеньки нет (±0,3 м).',
    ],
}

if __name__ == '__main__':
    spec = importlib.util.spec_from_file_location('terrain_dem', pathlib.Path(__file__).with_name('terrain_dem.py'))
    dem = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(dem)
    dem.main(CFG, sys.argv[1:])

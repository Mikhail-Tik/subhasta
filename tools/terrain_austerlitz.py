#!/usr/bin/env python3
"""tools/terrain_austerlitz.py — the ground of Austerlitz, 20 November (2 December) 1805, from the Copernicus surface model.

    python3 -I tools/terrain_austerlitz.py <file> [--debug DIR]

<file> is the Copernicus DEM GLO-30 tile N49 E016 (3600 × 3600 points, 1″ × 1″ south of 50°):
    https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N49_00_E016_00_DEM/Copernicus_DSM_COG_10_N49_00_E016_00_DEM.tif
or a cut-out of it that covers BBOX on the same grid (not resampled); the georeference is read from the file (tools/terrain_dem.py).

The box: the Pratzen plateau in the middle; the Goldbach brook with Sokolnitz and Telnitz; the ponds' lowland in the south; the
Santon and Žuráň in the north-west, where Napoleon watched; Austerlitz itself in the east. Its ground is written under the battle
id `austerlitz`: it is opened only when the cartridge has that battle (a prologue chapter — a proposal to the project's author).
"""
import importlib.util, pathlib, sys

BBOX = (49.075, 49.195, 16.665, 16.895)   # lat_min, lat_max, lon_min, lon_max (WGS 84)
ORIGIN = (49.133, 16.775)                 # the frame's centre: the Pratzen plateau

CFG = {
    'id': 'austerlitz', 'battleId': 'austerlitz', 'name': 'Аустерлиц: Праценские высоты',
    'bbox': BBOX, 'origin': ORIGIN, 'min_valid': 50.0,   # a cut-out past its tile's edge reads 0 there: no data
    'tileTitle': 'тайл N49 E016',
    'marks': {'1': 'современный покров снят оценкой (посёлки, сады, лес)', '2': 'полоса края покрова, заполнена с обеих сторон',
              '4': 'стоячая вода сегодня (пруды 1805 г. — по плану, не по этой модели)',
              '8': 'водоток по рельефу (расчёт стока), не по плану 1805 г.', '16-240': 'класс водотока: log2 площади водосбора'},
    'method': [
        'Прямоугольник ≈ 16,8 × 13,3 км вокруг Праценских высот: ручей Гольдбах, Сокольниц и Тельниц, низина прудов, Сантон, Журань, Аустерлиц.',
        'Точки модели через 1″ по долготе и широте (≈20 × 31 м) — те, что дала съёмка, без пересчёта.',
        'Современные посёлки, сады и лес сняты оценкой; высота покрова измерена на его краях и снята.',
        'Водотоки — по стоку с рельефа (понижения залиты, сток к круче из 8 соседей, водосбор от 0,4 км²).',
        'Насыпи шоссе и железной дороги остались в высотах.',
    ],
}

if __name__ == '__main__':
    spec = importlib.util.spec_from_file_location('terrain_dem', pathlib.Path(__file__).with_name('terrain_dem.py'))
    dem = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(dem)
    dem.main(CFG, sys.argv[1:])

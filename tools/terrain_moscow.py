#!/usr/bin/env python3
"""tools/terrain_moscow.py — the ground of Moscow, 2–8 (14–20) September 1812, from the Copernicus surface model.

    python3 -I tools/terrain_moscow.py <file> [--debug DIR]

<file> is the Copernicus DEM GLO-30 tile N55 E037 (2400 × 3600 points, 1.5″ × 1″):
    https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N55_00_E037_00_DEM/Copernicus_DSM_COG_10_N55_00_E037_00_DEM.tif
or a cut-out of it that covers BBOX on the same grid (not resampled); the georeference is read from the file (tools/terrain_dem.py).
The file is not kept in the repository; its sha256 goes into the manifest.

The box: the Kremlin in the middle; Kitay-gorod, the White and the Earthen towns; Zamoskvorechye; the Kamer-Kollezhsky rampart's
gates where the Grande Armée came in (Dorogomilovo) and the Russian rearguard went out (the Ryazan road); the Petrovsky palace
where Napoleon went out of the fire on 4 (16) September; the Sparrow and the Poklonnaya hills on the horizon. 16 × 16 km round
ORIGIN.

What is done is what tools/terrain_borodino.py does for Borodino (the same functions). Here the cover taken off is a city of
today, with its towers: under dense building the height of the ground is an estimate of a few metres, and the page says so. The
Moskva is traced as the lowest way through the ground from the west edge to the south edge; its water is today's — the level and
the embanked banks of the twentieth century, not of 1812.
"""
import importlib.util, pathlib, sys

BBOX = (55.675, 55.830, 37.485, 37.750)   # lat_min, lat_max, lon_min, lon_max (WGS 84)
ORIGIN = (55.751, 37.618)                 # the frame's centre: the Kremlin

CFG = {
    'id': 'moscow', 'battleId': 'moscow', 'name': 'Москва: Кремль, Китай-город и посады',
    'bbox': BBOX, 'origin': ORIGIN, 'channel': 1.0, 'min_valid': 50.0, 'urban': 3,   # the city's blocks: an opening over 3 points (≈ 90 m)
      # a cut-out past its tile's edge reads 0 there: no data
    'tileTitle': 'тайл N55 E037',
    'river': {'name': 'Москва-река', 'in': 'west', 'out': 'south', 'rise': 0.6, 'reach': 8},
    'marks': {'1': 'современный покров снят оценкой (город, парки)', '2': 'полоса края покрова, заполнена с обеих сторон',
              '4': 'вода: Москва-река, каналы и пруды сегодня (уровень и набережные XX в., не 1812 г.)',
              '8': 'водоток по рельефу (расчёт стока), не по плану 1812 г.', '16-240': 'класс водотока: log2 площади водосбора'},
    'method': [
        'Квадрат 16 × 16 км вокруг Кремля: город в пределах Камер-Коллежского вала, Петровский дворец, Воробьёвы горы и Поклонная гора на горизонте.',
        'Точки модели через 1,5″ по долготе и 1″ по широте (≈26 × 31 м) — те, что дала съёмка, без пересчёта.',
        'Сегодняшний город снят оценкой: высота застройки измерена на её краях и снята; узкие кварталы и башни заполнены по земле вокруг; '
        'в центре высота земли — оценка с точностью до нескольких метров.',
        'Вода — сегодняшняя (уровень и набережные XX в.): ровная вода модели и русло между набережными по его уровню (в пределах 1 м), вместе с Водоотводным каналом.',
        'Водотоки — по стоку с рельефа (понижения залиты, сток к круче из 8 соседей, водосбор от 0,4 км²); убранные в трубы речки 1812 г. рельеф помнит лишь долинами.',
    ],
}

if __name__ == '__main__':
    spec = importlib.util.spec_from_file_location('terrain_dem', pathlib.Path(__file__).with_name('terrain_dem.py'))
    dem = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(dem)
    dem.main(CFG, sys.argv[1:])

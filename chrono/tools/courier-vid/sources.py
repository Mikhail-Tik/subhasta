"""Download original CC0 maps from Poly Haven. python3 sources.py WORKDIR"""
import sys
from pathlib import Path
from urllib.request import urlopen
from shutil import copyfileobj

# Each asset page: https://polyhaven.com/a/<key> · https://polyhaven.com/license
CREDITS = {
    'brown_mud_02': 'Rob Tuytel',
    'dirt': 'Charlotte Baglioni',
    'sparse_grass': 'Amal Kumar',
    'withered_grass': 'Charlotte Baglioni',
    'qwantani_dawn_puresky': 'Greg Zaal, Jarod Guest',
}
BASE = 'https://dl.polyhaven.org/file/ph-assets/'


def fetch(target, remote):
    filename = target / remote.split('/')[-1]
    if filename.is_file():
        return
    print(filename.name, flush=True)
    with urlopen(BASE + remote, timeout=90) as src, filename.with_suffix('.part').open('wb') as out:
        copyfileobj(src, out)
    filename.with_suffix('.part').rename(filename)


if __name__ == '__main__':
    folder = Path(sys.argv[1]) / 'materials'
    folder.mkdir(exist_ok=True, parents=True)
    for material in CREDITS:
        if material.endswith('_puresky'):
            fetch(folder, f'HDRIs/hdr/2k/{material}_2k.hdr')
        else:
            for channel in ['diff', 'disp']:
                fetch(folder, f'Textures/jpg/2k/{material}/{material}_{channel}_2k.jpg')

"""Regenerate surface.dat from three NASA rasters (Reto Stöckli, NASA/GSFC).
Build helper only. Run with Python, Numpy and GDAL in an empty directory.
Consult the attribution and NASA media terms in README.md before reusing.
The classes describe an artist's palette, not measured kinds of land use.
"""
from pathlib import Path
import hashlib
import gzip
import subprocess
from urllib.request import urlretrieve
import numpy as np

URL = 'https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography/august/world.topo.200408.3x'
images = {
    'large': ('21600x10800', 'b60fc9d1d87337a3ee1ef48bad5c85b076ed4f7ed0045a7f33505784d3af6fd9'),
    'B': ('21600x21600.B1', 'e3dd8a6c175cc27171d78822d2e7ea989efac04b210bf85e8128d3c1ea2f514c'),
    'C': ('21600x21600.C1', '160f8dc644d386c067b66c8735c5b8df4f4bb7e05894c4ec8765ed7ddc01a99d'),
}

def raster(source, destination, args):
    stem, digest = images[source]
    path = Path(source + '.jpg')
    if not path.exists():
        urlretrieve(URL + stem + '.jpg', path)
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError('Check the NASA file ' + str(path))
    subprocess.run(['gdal_translate', '-q', '-of', 'ENVI', *args.split(), path, destination], check=True)

# North first in the source. Turn the cells south-first, matching SphereGeometry.
def surface(name, width):
    rgb = np.fromfile(name, dtype=np.uint8).reshape((-1, width, 3))
    red, green, blue = rgb[::-1].reshape((-1, 3)).astype(np.float32).T
    y = .3*red + .6*green + .1*blue
    kind = np.where((green-red) > .1*y, 1, 2)
    kind = np.where((red-green) > .018*y, 3, kind)
    kind = np.where((red-green) > .136*y, 4, kind)
    kind = np.where((red-green) > .115*y + .5*(100-y), 5, kind)
    kind = np.where((blue > .77*green) & (blue > .6*red), 6, kind)
    kind = np.where((blue > .87*green) & (blue > .8*red) & (y > 136), 7, kind)
    kind = np.where(((green < 21) & (y < 17)) | ((blue > green+6) & (y < 40)), 0, kind)
    tone = np.rint(np.sqrt(y/255)*31.)
    return np.where(kind, kind*32 + tone, 0).astype(np.uint8)

# A band-limited scalar field on a torus. All directions have the same spectrum.
def field():
    n = 512
    k = np.fft.fftfreq(n)*n
    r2 = k[:, None]**2 + k**2
    band = (r2+4.)**(-.81)*(1.-np.exp(-r2/35.))*np.exp(-(r2/37000.)**4)
    noise = np.random.default_rng(19294).normal(size=(n,n))
    f = np.fft.ifft2(band*np.fft.fft2(noise)).real
    return np.clip(np.rint(f/f.std()*43.+127.5),0,255).astype(np.uint8).ravel()

raster('large', 'global', '-outsize 4096 2048 -r average')
raster('large', 'district', '-srcwin 10260 1920 1080 960')
raster('B', 'west', '-srcwin 20490 8520 1110 1440')
raster('C', 'east', '-srcwin 0 8520 810 1440')
np.hstack([np.fromfile(p, dtype=np.uint8).reshape(1440,-1,3) for p in ['west','east']]).tofile('home')
cells = np.concatenate([surface('global', 4096), surface('district', 1080), surface('home', 1920), field()])
Path('surface.dat').write_bytes(b'BG01' + gzip.compress(cells, mtime=0))

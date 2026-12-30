"""RG8 elevations and slope for Kamchatka. South first, on one-minute nodes.
python tools/zhizn-relief.py ETOPO1_Bed_g_gmt4.grd.gz
C. Amante, B. W. Eakins, NOAA NGDC. doi:10.7289/V5C8276M
"""
import gzip
from pathlib import Path
import sys
import numpy as np
from scipy.io import netcdf_file

with gzip.open(sys.argv[1], "rb") as source, netcdf_file(source, mmap=False) as nc:
    x = nc.variables["x"][:]
    y = nc.variables["y"][:]
    assert (x.size, y.size) == (21601, 10801)
    i, j = int(np.argmin(abs(x-150))), int(np.argmin(abs(y-47)))
    z = nc.variables["z"][j:j+1081, i:i+1201].astype(float)
    assert np.isclose(x[i+1200], 170) and np.isclose(y[j+1080], 65)
    summit = np.unravel_index(z.argmax(), z.shape)
    assert 56.0 < y[j+summit[0]] < 56.2 and 160.5 < x[i+summit[1]] < 160.8, summit
    north, east = np.gradient(z)
    # Looking towards the west-south-west sun at about 09:25 Moscow.
    slope = east / np.cos(np.radians(y[j:j+1081, None])) * .98 + north * .2
    data = np.stack((z/16, 128+.73*slope), axis=-1)
    data = np.clip(np.rint(data), 0, 255).astype("uint8")
    data.tofile(Path(__file__).resolve().parents[1]/'src/gagarin-zhizn/kamchatka.bin')

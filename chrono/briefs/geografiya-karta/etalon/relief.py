"""python3 relief.py N57E034.hgt.gz > ../../../src/atlas1785/msta/relief.json
https://s3.amazonaws.com/elevation-tiles-prod/skadi/N57/N57E034.hgt.gz
Mapzen Terrain Tiles / Skadi. A local window, rotated 180 degrees.
"""
import gzip, hashlib, json, sys
import numpy as np
from scipy.ndimage import gaussian_filter
raw = open(sys.argv[1], 'rb').read()
assert hashlib.sha256(raw).hexdigest() == '85a883b35294688fc66687647aa9c0d576f49e12b6459fac350b6ba25c1d73b2'
tile = np.frombuffer(gzip.decompress(raw), '>i2').reshape((3601, 3601))
h = tile[1528:1680, 1720:2180].astype(float)
assert h.min() > 0
# Mean slope over ~130 m. Approximately square cells (57 x 62 m).
a = gaussian_filter(h, (4, 7.5))[130:19:-2, 416:31:-4]
print(json.dumps(np.rint(a * 10).astype(int).tolist(), separators=(',', ':')))

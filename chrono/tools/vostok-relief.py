"""Encode a numerical field, not a colour map. Reproduction in shag-2/README.md."""
import sys
import numpy as np
from pathlib import Path
from osgeo import gdal, ogr, osr

gdal.UseExceptions()
src = gdal.Open(sys.argv[1])
assert (src.RasterXSize, src.RasterYSize) == (21601, 10801)
nx, ny = 2701, 1201
h = src.ReadAsArray(286*60, 22*60, nx, ny).astype(float)
dy, dx = np.gradient(h)
latitude = np.radians(np.linspace(68, 48, ny)[:, None])
# ETOPO1 nodes are one arcminute apart. Local sun approximately SW in Yakutia.
relief = dx / np.cos(latitude) * .57 - dy * .82
mem = gdal.GetDriverByName('MEM').Create('', nx, ny, 3, gdal.GDT_Byte)
srs = osr.SpatialReference()
srs.ImportFromEPSG(4326)
mem.SetProjection(srs.ExportToWkt())
mem.SetGeoTransform([106-1/120, 1/60, 0, 68+1/120, 0, -1/60])
mem.GetRasterBand(1).WriteArray(np.clip(h/10, 0, 255).astype('uint8'))
mem.GetRasterBand(2).WriteArray(np.clip(128 + relief*.72, 0, 255).astype('uint8'))
rivers = ogr.Open('/vsizip/'+str(Path(sys.argv[2]).absolute()))
layer = rivers.GetLayer()
layer.SetSpatialFilterRect(106, 48, 151, 68)
for criteria, val in [(None, 80), ("name_en='Lena'", 255)]:
    layer.SetAttributeFilter(criteria)
    assert layer.GetFeatureCount() > 0
    gdal.RasterizeLayer(mem, [3], layer, burn_values=[val], options=['ALL_TOUCHED=TRUE'])
gdal.GetDriverByName('PNG').CreateCopy(sys.argv[3], mem, options=['ZLEVEL=9'])

"""python pack.py /tmp/a src/salt. OpenEXR and oidn are for offline rendering only."""
from pathlib import Path
import sys
import numpy as np
import OpenEXR
import oidn
from PIL import Image

device = oidn.NewDevice()
oidn.CommitDevice(device)
for name in ('room', 'flash'):
    data = OpenEXR.File(str(Path(sys.argv[1]) / (name+'.exr'))).channels()['RGB'].pixels
    rgb = np.ascontiguousarray(np.cbrt(np.clip(data.astype(np.float32) / 12., 0., 1.)))
    height, width = rgb.shape[:2]
    out = np.empty_like(rgb)
    filt = oidn.NewFilter(device, 'RT')
    for k, a in [('color', rgb), ('output', out)]:
        oidn.SetSharedFilterImage(filt, k, a, oidn.FORMAT_FLOAT3, width, height)
    oidn.CommitFilter(filt)
    oidn.ExecuteFilter(filt)
    oidn.ReleaseFilter(filt)
    img = Image.fromarray(np.uint8(np.clip(out * 255 + .5, 0, 255)))
    img.save(Path(sys.argv[2]) / (name+'.webp'), quality=96, method=6, use_sharp_yuv=True)
oidn.ReleaseDevice(device)

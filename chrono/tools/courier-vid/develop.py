"""Run the Cycles denoiser on the raw multilayer film, retaining depth and IDs for projection.
python3 develop.py WORKDIR/TAKE, with OpenEXR 3, NumPy and oidn 0.2.1.
"""
import ctypes
from pathlib import Path
import subprocess
import sys
import numpy as np
import oidn
import OpenEXR as exr

src=Path(sys.argv[1]).resolve()
raw=exr.File(str(src/'scene.exr')).channels()
def read(ch):
    return raw['ViewLayer.'+ch].pixels.astype('f')
image=np.ascontiguousarray(read('Combined')[:,:,:3])
h,w=image.shape[:2]
guide=np.ascontiguousarray(read('DiffCol')[:,:,:3])
normal=np.stack([read('Normal.'+c) for c in 'XYZ'],axis=2)
dev=oidn.NewDevice()
oidn.CommitDevice(dev)
f=oidn.NewFilter(dev,'RT')
hdr=oidn.__lib_oidn.oidnSetFilter1b
hdr.argtypes=(ctypes.c_void_p,ctypes.c_char_p,ctypes.c_bool)
hdr.restype=None
hdr(f,b'hdr',True)
result=np.empty_like(image)
for key,buffer in [('color',image),('albedo',guide),('normal',normal),('output',result)]:
    oidn.SetSharedFilterImage(f,key,buffer,oidn.FORMAT_FLOAT3,w,h)
oidn.CommitFilter(f)
oidn.ExecuteFilter(f)
assert not oidn.GetDeviceError(dev)
oidn.ReleaseFilter(f)
oidn.ReleaseDevice(dev)
index=read('IndexOB.X')
print('Film size',w,h,'pixels per object group',np.unique(index,return_counts=True),flush=True)
exr.File({}, {'RGB':result}).write(str(src/'clean.exr'))
np.savez(src/'surface.npz',z=read('Depth.Z'),index=index.astype('B'))
subprocess.run(['blender','-b','-t','4','--python-exit-code','1','-P',str(Path(__file__).with_name('film.py')),'--',str(src)],check=True)

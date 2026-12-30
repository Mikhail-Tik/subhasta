"""python3 kadr.py <directory containing film/>. No interpolation or crossfade."""
from pathlib import Path
import sys
from hashlib import sha256
from shutil import copyfile

G=Path(sys.argv[1]).resolve()
folder=G/'frames'
folder.mkdir(exist_ok=True)
take=G/'film'
pause=take/'pause-71.4.jpg'
files=[(take/(f'{i:05d}.jpg')) for i in range(2100,4440)]
assert len(files)==2340 and pause.is_file() and all(f.is_file() for f in files)
assert len(set(sha256(f.read_bytes()).digest() for f in files))==2340
# The interface holds frame 2142 for six seconds. The frame after closing is 2143.
files[43:43]=[pause]*180
for i,f in enumerate(files):
    link=folder/f'{i:05d}.jpg'
    if link.is_symlink():assert link.resolve()==f
    else:link.symlink_to(f)
copyfile(pause,Path(__file__).with_name('pauza.jpg'))

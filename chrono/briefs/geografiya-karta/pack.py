"""Run from chrono with the JPEG of G7000 1776 .T7 as argument. No retouching."""
from pathlib import Path
import struct, sys, hashlib, io
from PIL import Image
Image.MAX_IMAGE_PIXELS = 150_000_000
root = Path('src/atlas1785')
scan = Path(sys.argv[1])
assert hashlib.sha256(scan.read_bytes()).hexdigest() == '5a5202e71ec094fb20498adcad5c7eb87f399e3f825bbb690972bfe809bccdd8'
sheet = Image.open(scan)
assert sheet.size == (17340, 8423)
sheet.resize((4096,1990), Image.Resampling.LANCZOS).save(root/'truscott.webp',quality=76)
# Six columns per band. A four-pixel bleed keeps filtering continuous.
for row in range(3):
    with (root/f'plate-{row}.bin').open('wb') as f:
        for col in range(6):
            x, y = col*2890, row*2808
            tile = sheet.crop((x-4,y-4,x+2894,y+2812))
            b = io.BytesIO()
            tile.save(b,format='WEBP',quality=67,method=5)
            f.write(struct.pack('<I', b.tell()))
            f.write(b.getvalue())

"""tools/austerlitz/emblem.py — the middle of the colour: black two-headed eagle in green laurel with a light blue ribbon on a light orange disc.
The drawing is Viskovatov's own (part 9, St Petersburg, 1900, drawing 1224; public domain), the colours are those his text names (pp. 42–44); it is painted over his
engraving, light for light and dark for dark, not redrawn. And the gilded head of the staff (drawing 1225): its shape as the alpha, its relief as the light.
python3 emblem.py <the scan of drawings 1224 and 1225> <eagle.webp> <leaf.webp>      (Pillow, numpy)"""
import sys
import numpy as np
from PIL import Image, ImageFilter
N = 512
scan = Image.open(sys.argv[1]).convert('L'); im = scan; cx, cy, r = 393.0, 1372.5, 100.0
im = im.resize((N, N), Image.BICUBIC, box=(cx - r, cy - r, cx + r, cy + r))
L = np.asarray(im.filter(ImageFilter.GaussianBlur(1.4)), 'f4') / 255; Y, X = np.mgrid[0:N, 0:N]; x, y = (X + .5) / N * 2 - 1, (Y + .5) / N * 2 - 1; d = np.hypot(x, y)
ground = np.median(L[(d < .93) & (np.abs(L - .55) < .12)]); print('ground', ground)
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
dark, light = sm(.03, .30, ground - L) * (1 - sm(.88, .94, d)), sm(.05, .34, L - ground) * (1 - sm(.84, .90, d))
# where the lines lie close it is a body and not lines on a ground
B = np.asarray(im.filter(ImageFilter.GaussianBlur(5)), 'f4') / 255; body = sm(.015, .11, ground - B) * (1 - sm(.88, .94, d)); dark = np.maximum(dark, .80 * body * (1 - light))
def blob(px, py, rx, ry, soft=.25): return 1 - sm(1 - soft, 1 + soft, np.hypot((x - px) / rx, (y - py) / ry))
ring = sm(.56, .62, np.hypot(x / .96, (y - .02) / 1.0)) * (1 - blob(0, -.62, .30, .26)); bow = blob(.02, .72, .26, .22) ; ring = np.maximum(ring, sm(.36, .42, y) * sm(.12, .2, np.abs(x)))
gold = np.maximum.reduce([blob(0, -.60, .28, .24), blob(-.21, -.37, .12, .13), blob(.20, -.38, .13, .13), blob(.36, .15, .17, .24), blob(-.41, .13, .09, .27)]); shield = blob(.03, .03, .125, .19, .15)
mix = lambda a, b, k: a + (np.asarray(b, 'f4') - a) * k[..., None]
def paint(shade, high):
    c = np.zeros((N, N, 3), 'f4') + np.asarray(shade['bird']); c = mix(c, shade['leaf'], ring); c = mix(c, shade['bow'], bow); c = mix(c, shade['gold'], gold * (1 - ring * .0)); return mix(c, shade['shield'], shield)
base = np.zeros((N, N, 3), 'f4') + np.asarray([.86, .545, .235], 'f4')
c = mix(base, [0, 0, 0], 0 * d); D = paint({'bird': (.035, .032, .035), 'leaf': (.075, .150, .060), 'bow': (.16, .27, .38), 'gold': (.30, .17, .05), 'shield': (.33, .05, .04)}, 0); H = paint({'bird': (.40, .30, .16), 'leaf': (.36, .47, .20), 'bow': (.62, .75, .84), 'gold': (.97, .80, .42), 'shield': (.90, .74, .55)}, 1)
c = c * (1 - dark[..., None]) + D * dark[..., None]; c = c * (1 - light[..., None]) + H * light[..., None]
a = 1 - sm(.955, .985, d)
Image.fromarray((np.dstack([np.clip(c, 0, 1), a]) * 255 + .5).astype('u1'), 'RGBA').save(sys.argv[2], quality=88, method=6, exact=True)
crop = scan.crop((262, 104, 574, 636)); leaf, relief = (np.asarray(crop.filter(ImageFilter.GaussianBlur(b)).resize((256, 436), Image.LANCZOS), 'f4') / 255 for b in (1., 2.4))
Image.fromarray((np.dstack([np.clip((relief - .25) / .5, 0, 1)] * 3 + [1 - sm(.74, .84, leaf)]) * 255 + .5).astype('u1'), 'RGBA').save(sys.argv[3], quality=88, method=6, exact=True)
# the band with its tassel (the same drawing), hanging straight: silver by the text
band = scan.crop((836, 128, 1108, 1060)); b0 = np.asarray(band.filter(ImageFilter.GaussianBlur(1.)).resize((112, 384), Image.LANCZOS), 'f4') / 255; shape = np.zeros_like(b0)
for k, row in enumerate(b0 < .82):
    on = np.flatnonzero(np.convolve(row, np.ones(5) / 5, 'same') > .5)
    if len(on): shape[k, on[0]:on[-1] + 1] = 1
shape = np.asarray(Image.fromarray((shape * 255).astype('u1')).filter(ImageFilter.GaussianBlur(.8)), 'f4') / 255
Image.fromarray((np.dstack([np.clip((b0 - .2) / .65, 0, 1)] * 3 + [shape]) * 255 + .5).astype('u1'), 'RGBA').save(sys.argv[4], quality=88, method=6, exact=True)

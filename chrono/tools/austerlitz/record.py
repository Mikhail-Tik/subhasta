"""tools/austerlitz/record.py — draws the lying man's sky with the page's own shaders, without a browser: OpenGL ES 3.0 shaders in Mesa's software renderer.
Every frame is drawn whole, whatever it costs, and the film goes at its true pace; this says nothing about the pace on a graphics card.
python3 record.py <dump folder> <out: .mp4 or folder of png> [width height] [fps]      (moderngl, numpy, Pillow, ffmpeg)
The book's lines are set by src/ui/bookface.ts, as on the page; AU_FONT names the font's file, AU_WEIGHT its weight, AU_TRACK, if another font is tried, how much its letters are let out (ems), AU_LEAD and AU_SIZE a share of the usual leading and size."""
import json, os, subprocess, sys, time
from pathlib import Path
import moderngl, numpy as np
from PIL import Image, ImageDraw, ImageFont
src, out = Path(sys.argv[1]), sys.argv[2]
W, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (1920, 1080)
fps = int(sys.argv[5]) if len(sys.argv) > 5 else 60
plan = json.loads((src / 'plan.json').read_text()); sh = plan['shaders']
gl = moderngl.create_context(standalone=True, backend='egl', libgl='libGL.so.1', libegl='libEGL.so.1')
full = lambda fs: gl.program(vertex_shader=sh['FULL_VS'], fragment_shader=fs)
tile_p, heap_p, sky_p = full(sh['TILE_FS']), full(sh['HEAP_FS']), full(sh['SKY_FS'])
near_p = gl.program(vertex_shader=sh['NEAR_VS'], fragment_shader=sh['NEAR_FS'])
va = {id(p): gl.vertex_array(p, []) for p in (tile_p, heap_p, sky_p)}
def draw(p): va[id(p)].render(moderngl.TRIANGLES, 3)
tile = gl.texture((1024, 1024), 4, dtype='f2'); gl.framebuffer([tile]).use(); draw(tile_p)
tile.build_mipmaps(); tile.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR); tile.repeat_x = tile.repeat_y = True
hw, hh = (W + 1) // 2, (H + 1) // 2
heaps = gl.texture((hw, hh), 4, dtype='f2'); heaps.filter = (moderngl.LINEAR, moderngl.LINEAR); heaps.repeat_x = heaps.repeat_y = False; hf = gl.framebuffer([heaps])
pic = gl.texture((W, H), 4); pf = gl.framebuffer([pic])
buf = gl.buffer((src / 'near.bin').read_bytes()); near = gl.vertex_array(near_p, [(buf, '3f 3f 4f 4f', 'spine', 'along', 'body', 'stuff')])
def letters(rows, em=120):
    """the rows of a line, white on black, with air round them; and their size in ems"""
    air, lead = plan['words']['air'], plan['words']['leading']; f = ImageFont.truetype(os.environ['AU_FONT'], em)
    try: f.set_variation_by_axes([float(os.environ.get('AU_WEIGHT', plan['words']['weight'])) if a['name'] in (b'Weight', 'Weight') else a['default'] for a in f.get_variation_axes()])
    except OSError: pass
    track = float(os.environ.get('AU_TRACK', plan['words']['track'])) * em; long = lambda r: f.getlength(r) + track * len(r); lead *= float(os.environ.get('AU_LEAD', 1))
    w = int(max(long(r) for r, _, _ in rows) + 2 * air * em); h = int((len(rows) * lead + 2 * air) * em); im = Image.new('L', (w, h)); d = ImageDraw.Draw(im)
    for i, (r, a, b) in enumerate(rows):
        # the words stand in the middle, their marks hang outside; pairs keep their kerning though the row is let out a little
        x = (w - long(r)) / 2 - (long(a) - long(b)) / 2
        for k in range(len(r)): d.text((x + f.getlength(r[:k + 1]) - f.getlength(r[k]) + track * k, (air + lead * i + .98) * em), r[k], font=f, fill=255, anchor='ls')
    t = gl.texture((w, h), 1, im.transpose(Image.FLIP_TOP_BOTTOM).tobytes(), alignment=1); t.build_mipmaps(); t.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR); t.repeat_x = t.repeat_y = False
    k = float(os.environ.get('AU_SIZE', 1)); return t, (w / em * k, h / em * k)
said = {}; nothing = gl.texture((1, 1), 1, b'\0')
def tell(p, u):
    for k, v in u.items():
        if k in p: p[k].value = tuple(v) if isinstance(v, list) else v
film = out.endswith('.mp4')
if film:
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-', '-vf', 'vflip,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-aq-mode', '3', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
else: Path(out).mkdir(parents=True, exist_ok=True)
t0 = time.time()
for i, u in enumerate(plan['frames']):
    page = nothing
    if (k := u.pop('line', -1)) >= 0:
        if k not in said: said[k] = letters(plan['words']['rows'][k])
        page, size = said[k]; u['word'] = [u['word'][0] * size[0] / 2, u['word'][1] * size[1] / 2]
    u = {**u, 'grain': [1 / hw, 1 / hh], 'tall': float(H)}
    for p in (heap_p, sky_p, near_p): tell(p, u)
    gl.disable(moderngl.BLEND); tile.use(0); heaps.use(1)
    heap_p['tile'].value = 0; hf.use(); draw(heap_p)
    page.use(2); sky_p['words'].value = 2; sky_p['tile'].value = 0; sky_p['heaps'].value = 1; pf.use(); draw(sky_p)
    gl.enable(moderngl.BLEND); gl.blend_func = moderngl.ONE, moderngl.ONE_MINUS_SRC_ALPHA
    tile.use(0); near_p['tile'].value = 0; near.render(moderngl.TRIANGLES)
    raw = pf.read(components=3)
    if film: ff.stdin.write(raw)
    else: Image.frombytes('RGB', (W, H), raw).transpose(Image.FLIP_TOP_BOTTOM).save(f'{out}/{i:04d}.png')
    if i in (0, 9) or i % 300 == 299: print(i + 1, f'{(time.time() - t0) / (i + 1):.2f} s a frame', flush=True)
if film: ff.stdin.close(); ff.wait()

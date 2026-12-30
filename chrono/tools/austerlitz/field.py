"""tools/austerlitz/field.py — draws the height above Pratzen with the page's own shaders, without a browser (as record.py does the sky).
python3 field.py <dump folder> <out: .mp4 or folder of png> [width height] [fps]      (moderngl, numpy, Pillow, ffmpeg)"""
import json, subprocess, sys, time
from pathlib import Path
import moderngl, numpy as np
from PIL import Image
src, out = Path(sys.argv[1]), sys.argv[2]
W, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (1920, 1080)
fps = int(sys.argv[5]) if len(sys.argv) > 5 else 60
plan = json.loads((src / 'plan.json').read_text()); sh = plan['shaders']; read = lambda n, t='f4': np.fromfile(src / f'{n}.bin', t)
gl = moderngl.create_context(standalone=True, backend='egl', libgl='libGL.so.1', libegl='libEGL.so.1')
prog = lambda vs, fs: gl.program(vertex_shader=sh[vs], fragment_shader=sh[fs])
def full(p): gl.vertex_array(p, []).render(moderngl.TRIANGLES, 3)
def tex(size, n, data=None, wrap=False, dtype='f2', mips=False):
    t = gl.texture(size, n, data, dtype=dtype); t.repeat_x = t.repeat_y = wrap
    if mips: t.build_mipmaps()
    t.filter = (moderngl.LINEAR_MIPMAP_LINEAR if mips else moderngl.LINEAR, moderngl.LINEAR); return t
def baked(fs, n):
    t = gl.texture((n, n), 4, dtype='f2'); gl.framebuffer([t]).use(); full(prog('FULL_VS', fs)); t.build_mipmaps(); t.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR); t.repeat_x = t.repeat_y = True; t.anisotropy = 8.; return t
tile, soil = baked('TILE_FS', 1024), baked('SOIL_FS', 2048)
near_, wide_ = tex(plan['near'], 1, read('near').astype('f2').tobytes()), tex(plan['wide'], 1, read('wide').astype('f2').tobytes())
held_p, dark_p = prog('HELD_VS', 'HELD_FS'), prog('DARK_VS', 'DARK_FS')
heap_p, land_p, grass_p, fog_p, whole_p = prog('FULL_VS', 'HEAP_FS'), prog('LAND_VS', 'LAND_FS'), prog('GRASS_VS', 'GRASS_FS'), prog('FULL_VS', 'FOG_FS'), prog('FULL_VS', 'WHOLE_FS')
hw, hh = (W + 1) // 2, (H + 1) // 2
heaps, mists, land, held = tex((hw, hh), 4), tex((hw, hh), 4), tex((W, H), 4), tex((W, H), 4)
many = gl.framebuffer([gl.renderbuffer((W, H), 4, samples=4, dtype='f2')], gl.depth_renderbuffer((W, H), samples=4)); one = gl.framebuffer([land])
heap_f, mist_f, held_f = gl.framebuffer([heaps]), gl.framebuffer([mists]), gl.framebuffer([held]); held_f.clear()
def picture(n): a = Image.open(Path(__file__).parent / '../../src/austerlitz/field' / n).convert('RGBA'); t = gl.texture(a.size, 4, a.tobytes()); t.build_mipmaps(); t.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR); t.repeat_x = t.repeat_y = False; t.anisotropy = 8.; return t
eagle, leaf, band, men = picture('eagle.webp'), picture('leaf.webp'), picture('band.webp'), picture('men.webp')
own = gl.framebuffer([gl.renderbuffer((W, H), 4, samples=4, dtype='f2')], gl.depth_renderbuffer((W, H), samples=4))
dark = gl.texture((1024, 1024), 4, dtype='f2'); dark.filter = (moderngl.NEAREST, moderngl.NEAREST); dark.repeat_x = dark.repeat_y = False; dark_f = gl.framebuffer([dark], gl.depth_renderbuffer((1024, 1024)))
cloths = open(src / 'silk.bin', 'rb'); weave = read('weave', 'u4'); one_ = (int(weave.max()) + 1) * 36; cloth = gl.buffer(reserve=one_, dynamic=True); two_ = 2 * 40 * 6 * 36; ends = gl.buffer(reserve=two_, dynamic=True); iw = gl.buffer(weave.tobytes()); pole = gl.buffer(read('staff').tobytes())
parts = lambda p, b, i=None: gl.vertex_array(p, [(b, ' '.join(f'3f' if n in p else '12x' for n in ('spot', 'face', 'thing')), *[n for n in ('spot', 'face', 'thing') if n in p])], i)
ends_v = parts(held_p, ends)
silk_v, silk_d, pole_v, pole_d = parts(held_p, cloth, iw), parts(dark_p, cloth, iw), parts(held_p, pole), parts(dark_p, pole)
pic = gl.texture((W, H), 4); pf = gl.framebuffer([pic])
ground = gl.vertex_array(land_p, [(gl.buffer(read('net').tobytes()), '2f', 'at')], gl.buffer(read('index', 'u4').tobytes()))
r = read('roots'); grass = gl.vertex_array(grass_p, [(gl.buffer(read('blade').tobytes()), '2f', 'blade'), (gl.buffer(r.tobytes()), '4f/i', 'root')])
thing_p, men_p = prog('THING_VS', 'THING_FS'), prog('MEN_VS', 'MEN_FS'); th = read('things'); FOLK = read('folk').reshape(len(plan['frames']), -1); folk_b = gl.buffer(reserve=FOLK.shape[1] * 4, dynamic=True)
laid = gl.vertex_array(thing_p, [(gl.buffer(th.tobytes()), '3f 3f 4f 2f', 'spot', 'face', 'paint', 'stand')]); folk_v = gl.vertex_array(men_p, [(gl.buffer(np.array([-1, 0, 1, 0, -1, 1, 1, 1], 'f4').tobytes()), '2f', 'corner'), (folk_b, '4f 3f/i', 'man', 'more')])
# living men: one dressed body, drawn for everyone who wears that part of the dress
F = plan['flesh']; limbs = gl.texture((F['bones'] * 3, F['rows']), 4, read('flesh_told').tobytes(), dtype='f4'); limbs.filter = (moderngl.NEAREST, moderngl.NEAREST)
flesh_p, fdark_p, mine_p, mdark_p = prog('FLESH_VS', 'FLESH_FS'), prog('FLESH_DARK_VS', 'FLESH_DARK_FS'), prog('MINE_VS', 'MINE_FS'), prog('MINE_DARK_VS', 'FLESH_DARK_FS')
npos = np.c_[read('flesh_pos', 'i2').reshape(-1, 3), np.zeros(len(read('flesh_kind', 'u1')), 'i2')].astype('f4') / 32767.; body = gl.buffer(np.c_[npos, read('flesh_nor', 'i1').reshape(-1, 4) / 127., read('flesh_bone', 'u1').reshape(-1, 4), read('flesh_weight', 'u1').reshape(-1, 4) / 255., read('flesh_kind', 'u1'), read('flesh_uv', 'u2').reshape(-1, 2) / 65535.].astype('f4').tobytes())
PEOPLE = read('people').reshape(-1, 12); crowd_b = gl.buffer(reserve=48 * 128, dynamic=True); order = gl.buffer(read('flesh_index', 'u4').tobytes()); B5 = ('rest', 4), ('face', 4), ('bone', 4), ('hang', 4), ('kind', 1), ('sheet_', 2); I3 = ('man', 4), ('play', 4), ('look', 4)
def hung(p, inst):
    a = [(body, ' '.join(f'{n}f' if k in p else f'{4 * n}x' for k, n in B5), *[k for k, _ in B5 if k in p])]; return gl.vertex_array(p, a + ([(crowd_b, ' '.join(f'{n}f' if k in p else f'{4 * n}x' for k, n in I3) + '/i', *[k for k, _ in I3 if k in p])] if inst else []), order)
flesh_v, fdark_v, mine_v, mdark_v = hung(flesh_p, 1), hung(fdark_p, 1), hung(mine_p, 0), hung(mdark_p, 0)
def everyone(p, v, u, f, only=None):
    tell(p, u)
    for n, (a, c) in f['crowd'].items():
        if not c or (only and n not in only): continue
        crowd_b.write(PEOPLE[a // 12:a // 12 + c].tobytes()); 
        if 'cap' in p: p['cap'].value = float(n == 'cap')
        v.render(moderngl.TRIANGLES, vertices=F['sets'][n][1], first=F['sets'][n][0], instances=c)
dark2 = gl.texture((3072, 1024), 4, dtype='f2'); dark2.filter = (moderngl.NEAREST, moderngl.NEAREST); dark2.repeat_x = dark2.repeat_y = False; dark2_f = gl.framebuffer([dark2], gl.depth_renderbuffer((3072, 1024)))
TEX = {'hand': picture('hands.webp'), 'handN': picture('hands-n.webp'), 'limbs': limbs, 'dark2': dark2, 'men': men, 'tile': tile, 'soil': soil, 'near_': near_, 'wide_': wide_, 'heaps': heaps, 'mists': mists, 'land': land, 'held': held, 'dark': dark, 'eagle': eagle, 'leaf': leaf, 'band': band}
def tell(p, u):
    i = 0
    for k in p:
        if k in TEX: TEX[k].use(i); p[k].value = i; i += 1
        elif k in u: p[k].value = [tuple(x) for x in u[k]] if isinstance(u[k], list) and isinstance(u[k][0], list) else tuple(u[k]) if isinstance(u[k], list) else u[k]
film = out.endswith('.mp4')
if film:
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-', '-vf', 'vflip,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-aq-mode', '3', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
else: Path(out).mkdir(parents=True, exist_ok=True)
t0 = time.time()
for i, f in enumerate(plan['frames']):
    u = {**f, 'nearAt': plan['nearAt'], 'wideAt': plan['wideAt'], 'staffAxis': [f['bodyRight'][k] * f['staffDown'][0] + (f['staffDown'][1] if k == 1 else 0) + f['bodyAhead'][k] * f['staffDown'][2] for k in range(3)], 'lens': plan['lens'], 'lens2': plan['lens2'], 'patch_': plan['patch'], 'tall': float(H), 'sheet': plan['sheet'], 'grain': [1 / hw, 1 / hh]}
    cloth.write(cloths.read(one_)); ends.write(cloths.read(two_)); folk_b.write(FOLK[i].tobytes()); gl.disable(moderngl.BLEND); gl.enable(moderngl.DEPTH_TEST)
    dark_f.use(); dark_f.clear(-1e3, 0, 0, 1, depth=1.); tell(dark_p, {**u, 'silk': 1.}); silk_d.render(); tell(dark_p, {**u, 'silk': 0.}); pole_d.render(); tell(mdark_p, u); [mdark_v.render(moderngl.TRIANGLES, vertices=F['sets'][n][1], first=F['sets'][n][0]) for n in ('own', 'crown', 'hat')]
    dark2_f.use(); dark2_f.clear(-1e3, 0, 0, 1, depth=1.); everyone(fdark_p, fdark_v, u, f)
    gl.enable(moderngl.BLEND); gl.blend_func = moderngl.ONE, moderngl.ONE_MINUS_SRC_ALPHA; own.use(); own.clear(0, 0, 0, 0, depth=1.); tell(held_p, {**u, 'silk': 1.}); silk_v.render(); tell(held_p, {**u, 'silk': 0.}); pole_v.render(); tell(mine_p, u); mine_v.render(moderngl.TRIANGLES, vertices=F['sets']['own'][1], first=F['sets']['own'][0]); tell(held_p, {**u, 'silk': 2.}); ends_v.render(); gl.copy_framebuffer(held_f, own)
    gl.disable(moderngl.DEPTH_TEST | moderngl.BLEND); heap_f.use(); tell(heap_p, u); full(heap_p)
    many.use(); many.clear(0, 0, 0, 15.6, depth=1.); gl.enable(moderngl.DEPTH_TEST); tell(land_p, u); ground.render(); tell(thing_p, u); laid.render(); everyone(flesh_p, flesh_v, u, f); tell(men_p, u); folk_v.render(moderngl.TRIANGLE_STRIP, instances=plan['folks'])
    for size, inner in ((plan['patch'], 0.), (plan['patch'] * 5., plan['patch'] * .8)): tell(grass_p, {**u, 'patch_': size, 'inner': inner}); grass.render(moderngl.TRIANGLE_STRIP, instances=len(r) // 4)
    gl.copy_framebuffer(one, many); gl.disable(moderngl.DEPTH_TEST)
    mist_f.use(); tell(fog_p, u); full(fog_p); pf.use(); tell(whole_p, u); full(whole_p)
    raw = pf.read(components=3)
    if film: ff.stdin.write(raw)
    else: Image.frombytes('RGB', (W, H), raw).transpose(Image.FLIP_TOP_BOTTOM).save(f'{out}/{i:04d}.png')
    if i in (0, 9) or i % 300 == 299: print(i + 1, f'{(time.time() - t0) / (i + 1):.2f} s a frame', flush=True)
if film: ff.stdin.close(); ff.wait()

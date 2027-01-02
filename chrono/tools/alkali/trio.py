"""Wide, still Cycles plate for the three metals. Run wood.py /tmp/a first, as for room.py.
Blender needs the same fonts and Python dependencies as room.py.
The second step uses numpy, Pillow and oidn==0.2.1 outside Blender.
    blender -b -t 4 --python-exit-code 1 -P trio.py -- /tmp/trio.exr 160 24
    python3 trio.py pack /tmp/trio.npy ../../src/tri-metalla/table.webp

Water centres have x = -PITCH, 0, PITCH. The projection looks down at
sin(angle) = .47, 56 mm above the water line. It spans 765 by 540 mm.
"""
from pathlib import Path
import math
import sys

SINE = .47
COS = math.sqrt(1 - SINE**2)
PITCH = .21


def title(symbol, latin, file, *args, **kwargs):
    """Reuse the room's paper, double rule and typeface; enlarge the symbol for the long shot."""
    from io import BytesIO
    from fontTools.ttLib import TTFont
    from PIL import Image, ImageDraw, ImageFont
    base_label('', '', file)
    im = Image.open(file)
    draw = ImageDraw.Draw(im)
    family = Path(room.__file__).resolve().parents[2] / 'node_modules/@fontsource/cormorant-garamond/files'
    book = TTFont(family / 'cormorant-garamond-latin-600-normal.woff2')
    book.flavor = None
    data = BytesIO()
    book.save(data)
    for text, y, size in ((symbol, 115, 185), (latin, 235, 45)):
        data.seek(0)
        draw.text((260, y), text, font=ImageFont.truetype(data, size),
                  fill=(41, 27, 20), stroke_width=1, anchor='mm')
    im.save(file)
    return file


def glint(x, y, z, width, height, color, energy, target=(0, 0, .03)):
    light = bpy.data.lights.new('reflected window', 'AREA')
    light.shape = 'RECTANGLE'
    light.size, light.size_y = width, height
    light.color = color
    light.energy = energy
    light.diffuse_factor = .15
    obj = bpy.data.objects.new('window', light)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = x, y, z
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat('-Z', 'Y').to_euler()
    return obj


def contact():
    # The room models two concentric vessels. For the wet faces that touch,
    # use the relative refractive index of glass to water only once.
    dish, water = (bpy.data.objects[n] for n in ('dish', 'water'))
    interface = room.mat('wet glass', 0xf7fbfa, .015, trans=1, ior=1.51 / 1.333)
    room.shadowless(interface)
    invisible = room.mat('contact')
    nodes = invisible.node_tree.nodes
    invisible.node_tree.links.new(nodes.new('ShaderNodeBsdfTransparent').outputs[0],
                                  nodes.get('Material Output').inputs[0])
    dish.data.materials.append(interface)
    water.data.materials.append(invisible)
    for poly in dish.data.polygons:
        if poly.normal.z > .4 and .003 < poly.center.z < .015:
            poly.material_index = 1
    for poly in water.data.polygons:
        if poly.normal.z < -.4 and poly.center.z < .015:
            poly.material_index = 1
    # The dark double image of the water line is strongest near the wall.
    # Leave the rounded, dry lip of the glass as in the room.
    for obj in (dish, water):
        for poly in obj.data.polygons:
            p = poly.center
            if abs(poly.normal.z) < .4 and math.hypot(p.x, p.y) < .093:
                if obj == water or p.z < room.DISH['water']:
                    poly.material_index = 1


def setup():
    # Park the default objects out of the render. The kit builds its own room.
    for obj in list(bpy.data.objects):
        obj.hide_render = True
    room.table()
    room.back()
    for obj in bpy.data.collections['back'].objects:
        obj.location.y -= .26
    room.light()
    room.lamp(Vector((.105, .168, 0)))
    glint(-.48, -.56, .46, .18, .58, (.65, .79, 1.), 2.2)
    glint(.35, -.50, .45, .12, .50, (1., .80, .54), 2.1)
    glint(-.122, .295, .196, .011, .20, (.68, .79, 1.), .09)
    glint(.313, .277, .19, .012, .15, (1., .68, .35), .12)
    default_metal = room.METAL
    room.label = title
    try:
        for x, metal, symbol, turn in ((-PITCH, 'litiy', 'Li', -.035), (0, 'natriy', 'Na', .043), (PITCH, 'kalij', 'K', -.05)):
            room.METAL = room.METALS[metal]
            room.jar((x, .233, 0), .046, .137, symbol, room.METAL['word'], turn=turn)
    finally:
        room.label = base_label
        room.METAL = default_metal
    for obj in bpy.data.collections['jar'].objects:
        if obj.name.startswith('label'):
            obj.scale.z = 1.10
    room.dish()
    contact()
    shapes = bpy.data.collections['dish']
    for obj in list(shapes.objects):
        for x in (-PITCH, PITCH):
            copy = obj.copy()
            copy.location.x = x
            shapes.objects.link(copy)
    target = Vector((0, 0, room.DISH['water'] + .056 / COS))
    camera = room.camera(target + Vector((0, -COS, SINE)), target, 50)
    camera.data.type = 'ORTHO'
    camera.data.ortho_scale = .540


def render(path, units, samples):
    setup()
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = samples
    s.cycles.use_denoising = False
    s.cycles.max_bounces = 16
    s.cycles.transmission_bounces = 14
    s.cycles.glossy_bounces = 5
    s.cycles.diffuse_bounces = 3
    s.cycles.sample_clamp_indirect = 4
    s.cycles.caustics_reflective = False
    s.cycles.caustics_refractive = False
    s.cycles.blur_glossy = .3
    s.cycles.adaptive_threshold = .045
    s.render.resolution_x, s.render.resolution_y = 17 * units, 12 * units
    s.render.resolution_percentage = 100
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    s.view_settings.exposure = .65
    if path.endswith('.exr'):
        s.render.image_settings.file_format = 'OPEN_EXR'
        s.render.image_settings.color_depth = '16'
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)


def pack(src, dst):
    """Denoise the linear Cycles pass before the cube-root encoding used by pack.py."""
    import ctypes
    import numpy as np
    import oidn
    from PIL import Image

    image = np.ascontiguousarray(np.load(src)[..., :3])
    height, width = image.shape[:2]
    clean = np.empty_like(image)
    device = oidn.NewDevice()
    oidn.CommitDevice(device)
    kernel = oidn.NewFilter(device, 'RT')
    try:
        oidn.SetSharedFilterImage(kernel, 'color', image, oidn.FORMAT_FLOAT3, width, height)
        oidn.SetSharedFilterImage(kernel, 'output', clean, oidn.FORMAT_FLOAT3, width, height)
        # oidn 0.2.1 exposes the HDR option only through its C interface.
        set_bool = oidn.__lib_oidn.oidnSetFilter1b
        set_bool.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_bool]
        set_bool.restype = None
        set_bool(kernel, b'hdr', True)
        oidn.CommitFilter(kernel)
        oidn.ExecuteFilter(kernel)
        if oidn.GetDeviceError(device):
            raise RuntimeError('Open Image Denoise failed')
    finally:
        oidn.ReleaseFilter(kernel)
        oidn.ReleaseDevice(device)

    # Keep the lamp bright but leave headroom for the light of burning potassium.
    color = np.clip(clean * 1.16 / 12, 0, 1) ** (1 / 3)
    color += (np.random.default_rng(1).random((height, width, 1)) - .5) / 255
    rgb = (np.clip(color, 0, 1) * 255 + .5).astype(np.uint8)
    Image.fromarray(rgb).save(dst, quality=96, method=6, use_sharp_yuv=True)


def linear_pixels(path):
    import numpy as np
    im = bpy.data.images.load(path)
    im.colorspace_settings.name = 'Linear Rec.709'
    w, h = im.size
    pixels = np.empty(w * h * 4, np.float32)
    im.pixels.foreach_get(pixels)
    np.save(Path(path).with_suffix('.npy'), pixels.reshape(h, w, 4)[::-1])


if __name__ == '__main__':
    if sys.argv[1:2] == ['pack']:
        pack(*sys.argv[2:])
    else:
        import bpy
        from mathutils import Vector
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        import room
        base_label = room.label
        out, scale, spp = sys.argv[sys.argv.index('--') + 1:]
        render(out, int(scale), int(spp))
        if out.endswith('.exr'):
            linear_pixels(out)

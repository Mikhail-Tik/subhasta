"""blender -b -t 2 --python-exit-code 1 -P grove_atlas.py -- /tmp/road

The real meshes in grove.py are also the sources for the page's thin
upright verge and birch cutouts. Each exposure uses a transparent film.
"""
from math import tau, radians
from pathlib import Path
import sys
import time
import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import grove


def scene(w, h, width):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = True
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_depth = '8'
    sc.view_settings.view_transform = 'Standard'
    sc.cycles.samples = 12
    sc.cycles.max_bounces = 2
    sc.cycles.use_denoising = False
    sc.cycles.use_adaptive_sampling = False
    bpy.ops.object.camera_add(location=(0, -30, 0))
    sc.camera = bpy.context.object
    sc.camera.data.type = 'ORTHO'
    sc.camera.data.ortho_scale = width
    sc.camera.rotation_euler = Vector((0, 1, 0)).to_track_quat('-Z', 'Y').to_euler()
    sc.world = bpy.data.worlds.new('Sky')
    sc.world.color = (.445, .531, .67)
    bpy.ops.object.light_add(type='SUN', location=(0, 0, 30))
    sun = bpy.context.object
    sun.rotation_euler = Vector((.39, -1, -.148)).to_track_quat('-Z', 'Y').to_euler()
    sun.data.energy = 5.1
    sun.data.color = (1, .68, .36)
    sun.data.angle = radians(1.7)
    return sc


def exposure(sc, folder, name):
    start = time.monotonic()
    sc.render.filepath = str(folder / (name + '.png'))
    bpy.ops.render.render(write_still=True)
    print('Atlas', name, '%.2f s' % (time.monotonic() - start), flush=True)


def camera_normals(sc):
    # Orthographic basis: +X right, +Z up, -Y towards the camera.
    # Raw bypasses the display transform for the encoded direction.
    m = bpy.data.materials.new('Atlas · camera normals')
    m.use_nodes = True
    ls, n = m.node_tree.links.new, m.node_tree.nodes
    geo = n.new('ShaderNodeNewGeometry')
    sep = n.new('ShaderNodeSeparateXYZ')
    ls(geo.outputs['Normal'], sep.inputs[0])
    rgb = n.new('ShaderNodeCombineXYZ')
    for i, (axis, gain) in enumerate((('X', .5), ('Z', .5), ('Y', -.5))):
        a = n.new('ShaderNodeMath')
        a.operation = 'MULTIPLY_ADD'
        a.inputs[1].default_value = gain
        a.inputs[2].default_value = .5
        ls(sep.outputs[axis], a.inputs[0])
        ls(a.outputs[0], rgb.inputs[i])
    emit = n.new('ShaderNodeEmission')
    ls(rgb.outputs[0], emit.inputs[0])
    ls(emit.outputs[0], n.get('Material Output').inputs[0])
    sc.view_layers[0].material_override = m
    sc.view_settings.view_transform = 'Raw'
    sc.render.dither_intensity = 0


def atlas(folder):
    folder.mkdir(parents=True, exist_ok=True)
    # 4 columns, 2 rows. Each tile is .64 m square, root at (.50, .91)
    # from its upper left corner. A rim protects texture filtering.
    sc = scene(1024, 512, 4 * .64)
    for i, m in enumerate(grove.grass()[:8]):
        root = ((i % 4 - 1.5) * .64, 0, (.09 - i // 4) * .64)
        limit = max(abs(v.co.x) for v in m.vertices)
        scale = min(1., .296 / limit)
        grove.instance(m, 'Tuft', root, scale=(scale, scale, 1.))
    exposure(sc, folder, 'verge')
    camera_normals(sc)
    exposure(sc, folder, 'verge-n')

    # 3 azimuths and 2 different trees. 10.72 x 13.40 m per tile.
    # Contact at (.50, .95), including the submerged ends of the roots.
    sc = scene(1152, 960, 3 * 10.72)
    for i, m in enumerate(grove.trees()[:2]):
        for k in range(3):
            root = ((k - 1) * 10.72, 0, (.05 - i) * 13.4)
            grove.instance(m, 'Birch', root, tau * k / 3)
    exposure(sc, folder, 'birch')


if __name__ == '__main__':
    atlas(Path(sys.argv[sys.argv.index('--') + 1]).resolve())

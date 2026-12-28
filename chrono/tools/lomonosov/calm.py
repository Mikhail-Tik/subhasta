"""Takes the grain out of a baked light map with Open Image Denoise, as Cycles calls it on any picture: the map is hung
before a flat camera and rendered. python calm.py <work dir> day-a (day-b, fire-a, fire-b)"""
import sys
import bpy
import numpy as np
W, name = sys.argv[1:3]
a = np.load(f'{W}/{name}.npy').astype('f4')[::-1]
h, w = a.shape[:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
im = bpy.data.images.new('m', w, h, float_buffer=True, is_data=True)
im.pixels.foreach_set(np.concatenate([a, np.ones((h, w, 1), 'f4')], 2).ravel())
im.filepath_raw = f'{W}/{name}-in.exr'
im.file_format = 'OPEN_EXR'
im.save()
src = bpy.data.images.load(f'{W}/{name}-in.exr')
src.colorspace_settings.name = 'Non-Color'
me = bpy.data.meshes.new('p')
me.from_pydata([(-.5, -.5, 0), (.5, -.5, 0), (.5, .5, 0), (-.5, .5, 0)], [], [(0, 1, 2, 3)])
uv = me.uv_layers.new()
for k, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
    uv.data[k].uv = q
m = bpy.data.materials.new('m')
m.use_nodes = True
t = m.node_tree
t.nodes.clear()
x, e, o = t.nodes.new('ShaderNodeTexImage'), t.nodes.new('ShaderNodeEmission'), t.nodes.new('ShaderNodeOutputMaterial')
x.image, x.interpolation = src, 'Closest'
t.links.new(x.outputs[0], e.inputs[0])
t.links.new(e.outputs[0], o.inputs[0])
me.materials.append(m)
sc.collection.objects.link(bpy.data.objects.new('p', me))
c = bpy.data.cameras.new('c')
c.type, c.ortho_scale = 'ORTHO', 1
cam = bpy.data.objects.new('c', c)
cam.location = (0, 0, 1)
sc.collection.objects.link(cam)
sc.camera = cam
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
sc.render.engine = 'CYCLES'
sc.cycles.samples, sc.cycles.use_adaptive_sampling = 1, False
sc.cycles.pixel_filter_type = 'BOX'
sc.cycles.use_denoising, sc.cycles.denoiser, sc.cycles.denoising_input_passes, sc.cycles.denoising_prefilter = True, 'OPENIMAGEDENOISE', 'RGB', 'NONE'
sc.view_settings.view_transform = 'Raw'
sc.render.image_settings.file_format = 'OPEN_EXR'
sc.render.image_settings.color_depth = '16'
sc.render.filepath = f'{W}/{name}-calm.exr'
bpy.ops.render.render(write_still=True)
r = bpy.data.images.load(f'{W}/{name}-calm.exr')
b = np.empty(w * h * 4, 'f4')
r.pixels.foreach_get(b)
b = b.reshape(h, w, 4)[::-1, :, :3]
print(name, a.mean(), b.mean())
np.save(f'{W}/{name}-calm.npy', b.astype('f2'))

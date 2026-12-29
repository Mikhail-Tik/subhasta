"""The sky of that noon: a clear winter day with a strong wind (Ammosov, p. 372; d'Archiac's letter). The blue is Blender's own reckoning of
air for a sun 14 degrees up; the high thin clouds, drawn out by the wind, are ours. One picture for Cycles and for the page."""
import math
import os
import sys
import numpy as np
from web import fbm, sm


def clear(work, sun):
    """the cloudless sky, rendered once to <work>/noon.npy (linear, row 0 at the nadir, as Blender reads an equirectangular picture)"""
    f = f'{work}/noon.npy'
    if not os.path.exists(f):
        import subprocess
        subprocess.run([sys.executable, os.path.abspath(__file__), f, *map(str, sun)], check=True)
    return np.load(f).astype(float)


def panorama(work, sun):
    p = clear(work, sun)
    h, w = p.shape[:2]
    v, u = np.meshgrid((np.arange(h) + .5) / h, (np.arange(w) + .5) / w, indexing='ij')
    th, ph = (v - .5) * math.pi, (.5 - u) * math.tau
    d = np.stack([np.cos(ph) * np.cos(th), np.sin(ph) * np.cos(th), np.sin(th)], -1)
    z = np.maximum(d[..., 2], .02)
    x, y = d[..., 0] / (z + .09), d[..., 1] / (z + .09)                             # on a flat layer high up
    a = math.radians(24)
    s, t = x * math.cos(a) + y * math.sin(a), -x * math.sin(a) + y * math.cos(a)    # the wind draws them out along s
    warp = .5 * fbm(s * .30, t * .5, 510)
    c = fbm(s * .22 + warp, t * 1.5 + warp * 1.6, 500, 6) + .35 * fbm(s * 1.3, t * 6 + warp * 3, 520, 4)
    where = sm(-.15, .55, fbm(x * .16 + 2.2, y * .16 + .7, 530, 2))
    c = sm(.06, .85, c) * where * sm(.015, .16, d[..., 2]) * (1 - .6 * sm(.55, .95, d[..., 2]))
    near = np.clip(d @ np.asarray(sun), 0, 1)
    lit = np.array([1.02, .93, .84]) * .80 + np.array([1., .80, .58]) * (.9 * near ** 6)[..., None]
    p = p * (1 - .62 * c[..., None]) + lit * (.62 * c)[..., None]
    low = sm(.0, -.05, d[..., 2])[..., None]                                        # under the skyline: the snow's own light
    return p * (1 - low) + np.array([.42, .47, .58]) * low


if __name__ == '__main__':
    import bpy
    out, S = sys.argv[1], np.array([float(v) for v in sys.argv[2:5]])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    w = bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    N = w.node_tree.nodes
    s = N.new('ShaderNodeTexSky')
    s.sky_type = 'MULTIPLE_SCATTERING'
    s.sun_disc, s.sun_elevation, s.sun_rotation = False, math.asin(S[2]), math.atan2(S[0], S[1])
    s.air_density, s.aerosol_density, s.ozone_density = 1., .6, 1.6
    w.node_tree.links.new(s.outputs[0], N['Background'].inputs[0])
    N['Background'].inputs[1].default_value = .10
    sc.render.engine, sc.cycles.samples = 'CYCLES', 4
    c = bpy.data.objects.new('c', bpy.data.cameras.new('c'))
    sc.collection.objects.link(c)
    sc.camera = c
    c.data.type, c.data.panorama_type = 'PANO', 'EQUIRECTANGULAR'
    c.rotation_euler = (math.radians(90), 0, math.radians(-90))                     # the middle of the picture looks to +x, as the environment is read
    sc.render.resolution_x, sc.render.resolution_y = 2048, 1024
    sc.view_settings.view_transform = 'Raw'
    sc.render.image_settings.file_format, sc.render.image_settings.color_mode = 'OPEN_EXR', 'RGB'
    sc.render.filepath = out + '.exr'
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(sc.render.filepath)
    im.colorspace_settings.name = 'Non-Color'
    a = np.empty(2048 * 1024 * im.channels, 'f4')
    im.pixels.foreach_get(a)
    a = a.reshape(1024, 2048, -1)[..., :3]
    print('clear sky', a.mean((0, 1)), a[600].mean(0), a[-1].mean(0))
    np.save(out, a.astype('f4'))

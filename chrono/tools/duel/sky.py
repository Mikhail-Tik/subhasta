"""The sky of 27 January 1837 over the Black River a quarter of an hour after sunset (sun 1.6 degrees under the horizon at azimuth 243, the
moon 24.5 degrees up at azimuth 210, 14 % lit: ephem, 60.00 N 30.30 E). The scene looks to azimuth 228 along +y. The same reckoning is
in src/duel/air.ts: change both."""
import math
import numpy as np

VIEW = 228.
SUN, MOON, MOON_UP = math.radians(243 - VIEW), math.radians(210 - VIEW), math.radians(24.5)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, t: a * (1 - t[..., None]) + b * t[..., None]
c = lambda *x: np.array(x)


def sky(d):
    """radiance along unit directions (…,3); x right, y ahead, z up"""
    up = np.clip(d[..., 2], -1, 1)
    h = np.degrees(np.arcsin(up))
    az = np.arctan2(d[..., 0], d[..., 1]) - SUN
    near = np.cos(az) * .5 + .5                       # 1 towards the glow, 0 away from it
    e = np.maximum(h, 0.)
    zen, mid = c(.060, .115, .270), c(.200, .285, .470)
    far = c(.235, .235, .345)                         # the earth's shadow and the belt over it, on the other side
    top = mix(np.broadcast_to(mid, d.shape), zen, sm(8, 62, e))
    low = mix(np.broadcast_to(far, d.shape), c(.44, .47, .53), near ** 2.2)
    s = mix(low, top, sm(0, 30, e))
    g = np.exp(-(az / 1.05) ** 2)
    s = mix(s, c(.92, .70, .44), g * np.exp(-((e - 5.5) / 4.6) ** 2) * .82)
    s = mix(s, c(1.30, .40, .135), np.exp(-(az / .92) ** 2) * np.exp(-(np.maximum(e - .9, 0) / 2.3) ** 2) * .95)
    s = mix(s, c(.60, .135, .085), np.exp(-(az / 1.25) ** 2) * np.exp(-(e / 1.05) ** 2) * .62)
    s = mix(s, c(.17, .20, .29), sm(0, -6, h))        # below the horizon: the snow's own light, for what looks down
    return s


def panorama(w=2048, h=1024):
    """an equirectangular picture as Blender reads it: u = 1/2 - atan2(y, x)/2pi, v = 1/2 + up/pi"""
    v, u = np.meshgrid((np.arange(h) + .5) / h, (np.arange(w) + .5) / w, indexing='ij')
    th, ph = (v - .5) * math.pi, (.5 - u) * math.tau
    d = np.stack([np.cos(ph) * np.cos(th), np.sin(ph) * np.cos(th), np.sin(th)], -1)
    return sky(d)


def world(scale=1.):
    import bpy
    p = panorama()
    im = bpy.data.images.new('sky', p.shape[1], p.shape[0], float_buffer=True)
    im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(np.concatenate([p * scale, np.ones(p.shape[:2] + (1,))], -1).astype('f4').ravel())
    w = bpy.data.worlds.new('dusk')
    bpy.context.scene.world = w
    w.use_nodes = True
    t = w.node_tree
    e = t.nodes.new('ShaderNodeTexEnvironment')
    e.image = im
    t.links.new(e.outputs[0], t.nodes['Background'].inputs[0])
    w.cycles.sampling_method = 'AUTOMATIC'
    return w

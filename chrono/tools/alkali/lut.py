"""The film the plates were looked at through: Blender's AgX, medium high contrast, as one 33-step table for the page.
Input: scene light through log2, 10 stops under and 6.5 over middle grey. python3 lut.py OUT.png"""
import os
import sys
import numpy as np
import bpy
from PIL import Image

s = bpy.context.scene
s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'; s.render.image_settings.color_depth = '16'; s.render.dither_intensity = 0
N = 33
lin = .18 * 2. ** (np.arange(N) / (N - 1) * 16.5 - 10.)
b, g, r = np.meshgrid(lin, lin, lin, indexing='ij')
a = np.stack([r, g, b, np.ones_like(r)], -1).transpose(1, 0, 2, 3).reshape(N, N * N, 4).astype(np.float32)   # row g, column b * 33 + r
im = bpy.data.images.new('lut', N * N, N, float_buffer=True, is_data=False)
im.colorspace_settings.name = 'Linear Rec.709'
im.pixels.foreach_set(a[::-1].ravel()); im.update()
im.save_render('/tmp/lut16.png', scene=s)
q = Image.open('/tmp/lut16.png').convert('RGB'); q.save(sys.argv[1]); os.remove('/tmp/lut16.png')

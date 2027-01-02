"""The same AgX transform for the Cycles goal and the page's light plates."""
import bpy,sys
from pathlib import Path
path=Path(sys.argv[-1])
s=bpy.context.scene
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=.18
im=bpy.data.images.load(str(path/'clean.exr'))
im.colorspace_settings.name='Linear Rec.709'
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGB'
im.save_render(str(path/'print.png'),scene=s)

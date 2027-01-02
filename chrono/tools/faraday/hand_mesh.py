"""The same posed right hand as plates.py. Pack positions in 1/32 mm.
The vertex shader projects a baked skin texture onto these actual surfaces.
"""
from pathlib import Path
import gzip
import struct
import bpy
import numpy as np
import plates

plates.hand()
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
vertices, faces = [], []
for ob in dg.objects:
    if ob.type != 'MESH' or ob.name.startswith(('Magnet','Scribed pole')):
        continue
    mesh = ob.to_mesh()
    start = len(vertices)
    material = ob.active_material.name
    group = (0 if ob.name=='Tripod' else 1 if ob.name.startswith('Nail') else
             2 if material=='Calico' else 3 if material=='Wool' else 4)
    for v in mesh.vertices:
        p = ob.matrix_world @ v.co
        vertices.append((*[round(x*32) for x in p],group))
    for t in mesh.loop_triangles:
        faces.append(tuple(v+start for v in t.vertices))
    ob.to_mesh_clear()
print(len(vertices),len(faces))
assert len(vertices)<65536
v=np.array(vertices,dtype='<i2')
i=np.array(faces,dtype='<u2')
root=Path(__file__).resolve().parents[2]
with gzip.GzipFile(str(root/'src/faraday/hand.dat'),'wb',mtime=0) as out:
    out.write(struct.pack('<II',len(v),len(i)))
    out.write(v.tobytes())
    out.write(i.tobytes())

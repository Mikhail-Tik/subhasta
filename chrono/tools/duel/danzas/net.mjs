/* The net he is made of, for the scripts beside: MakeHuman's points, what hangs on which bone, the faces (tools/living/mh.mjs reads them).
     node net.mjs <folder with base.obj, default.mhskel, default_weights.mhw> <work>   then net.py <work>, stance.py, cloth.py, head.py, man.py */
import { writeFileSync } from 'node:fs';
import * as M from '../../living/mh.mjs';
const [, , dir, work] = process.argv, o = M.readObj(dir), rig = M.readRig(dir, o.V.length / 3);
writeFileSync(`${work}/W.f32`, Buffer.from(rig.W.buffer)); writeFileSync(`${work}/V.f64`, Buffer.from(Float64Array.from(o.V).buffer));
writeFileSync(`${work}/groups.json`, JSON.stringify({ groups: rig.groups, bones: M.BONES.map((b) => b.slice(0, 2)), faces: o.faces, vt: [...o.VT] }));

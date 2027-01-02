// Bring the courier's own meshes and grip into Cycles. Node 24, run from steed.py.
import { readFileSync, existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Vector3 } from 'three';

registerHooks({
  resolve(spec,context,next){
    if (spec.startsWith('.') && spec.includes('?url')) return {shortCircuit:true,url:'data:text/javascript,export default ""'};
    if (spec.startsWith('.') && existsSync(new URL(spec+'.ts',context.parentURL))) spec+='.ts';
    return next(spec,context);
  }
});
const { skeleton } = await import('../../src/field3d/courier/skins.ts');
const { glove } = await import('../../src/field3d/courier/glove.ts');
const { HEAD, NECK, FACE } = await import('../../src/field3d/shared/horseform.ts');
const { rings, egg } = await import('../../src/field3d/shared/form.ts');
const loader = new GLTFLoader();
async function model(file) {
  const data=readFileSync(new URL('../../src/field3d/courier/'+file+'.glb',import.meta.url));
  return (await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')).scene;
}
const man=await model('camp'), rig=skeleton(man);
const hands=glove({man,...rig}), left=hands.left(1), right=hands.right(1);
man.updateMatrixWorld(true);
const point = new Vector3();
function surface(mesh, skin=false) {
  const p=mesh.geometry.attributes.position, points=[];
  for(let i=0;i<p.count;i++){
    point.fromBufferAttribute(p,i);
    if(skin) mesh.applyBoneTransform(i,point);
    points.push(point.toArray());
  }
  return {points,faces:Array.from(mesh.geometry.index.array)};
}
const skull=[...HEAD,egg([.042,1.665,-1.097],[.059,.11,.1],.028),
  egg([.019,1.407,-1.387],[.05,.052,.079],.028),egg([.024,1.438,-1.423],[.045,.049,.046],.023),
  egg([.013,1.37,-1.342],[.037,.042,.045],.024)];
const head=rings(skull,[...skull,...NECK],FACE,62,56,.24,[9,11]).map(row=>row.map(v=>v.p));
const bay=await model('bay');
const body=surface(bay.getObjectByName('Barrel'));
const handsMesh=surface(man.getObjectByName('Hands'),true);
process.stdout.write(JSON.stringify({hands:handsMesh, body, head, left, right}));

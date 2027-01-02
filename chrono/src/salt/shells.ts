import * as T from 'three';
import { type Bond } from './bond';
import { ramp } from './reaction';
import { radius } from './lattice';

// Independent meshes keep the outlines and the pickable beads coincident
// during a drag. Each instance uses the position returned by Bond.
export function shells(scene:T.Scene) {
  const rings=new T.InstancedMesh(new T.RingGeometry(.994,1.006,144),new T.MeshBasicMaterial({
    color:0xffffff,transparent:true,depthWrite:false
  }),9);
  const beads=new T.InstancedMesh(new T.SphereGeometry(1,16,10),new T.ShaderMaterial({
    transparent:true,
    uniforms:{opacity:{value:1}},
    vertexShader:`
      varying vec3 colorOf,n;
      void main(){
        colorOf=instanceColor;n=normal;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 colorOf,n;uniform float opacity;
      void main(){
        vec3 normal=normalize(n);
        float light=max(0.,dot(normal,normalize(vec3(.5,.72,.52))));
        float glint=pow(max(0.,dot(normal,normalize(vec3(.19,.37,.91)))),39.);
        vec3 c=colorOf*(.22+.83*light)+vec3(1.,.82,.56)*(glint*2.+.16*pow(1.-max(normal.z,0.),2.));
        gl_FragColor=vec4(c,opacity);
      }`
  }),28);
  const m=new T.Matrix4();
  const warm=new T.Color().setRGB(3.7,1.46,.12);
  const silver=new T.Color().setRGB(.78,.76,.67);
  const rim=new T.Color().setRGB(.32,.24,.15);
  const target=new T.Color().setRGB(1.08,.62,.22);
  const mark=new T.Mesh(new T.RingGeometry(.944,1,80),new T.MeshBasicMaterial({color:target,transparent:true,depthWrite:false}));
  for(const mesh of [rings,beads,mark]){mesh.frustumCulled=false;mesh.renderOrder=4;scene.add(mesh);}
  beads.setColorAt(0,warm);
  rings.setColorAt(0,rim);
  function halo(p:T.Vector2,r:number,opacity:number){
    mark.visible=true;
    mark.position.set(p.x,p.y,.08);mark.scale.setScalar(r);mark.material.opacity=opacity;
  }
  return (b:Bond,opacity:number)=>{
    rings.visible=beads.visible=b.atoms&&b.join<.96;
    mark.visible=false;
    if(b.phase==='add'){
      halo(b.target,radius(b.charge)*1.06,opacity*(.68+.22*Math.sin(b.clock*3)));return;
    }
    if(!rings.visible)return;
    const alpha=opacity*b.reveal*(1-ramp(.04,.96,b.join));
    let k=0;
    for (const sign of [1,-1] as const) {
      const center=sign===1?b.donor:b.acceptor;
      for(let i=0;i<3;i++){
        const r=b.shell(sign,i);
        m.makeScale(r,r,1).setPosition(center.x,center.y,0);
        rings.setMatrixAt(k,m);
        rings.setColorAt(k++,sign===1&&i===2?rim.clone().multiplyScalar(1-b.transfer):rim);
      }
    }
    const dots=b.electrons();
    for(const d of dots){
      const p=b.point(d);
      const lit=d.id===b.active;
      const r=(lit?.113:.062)*(1-.53*b.join);
      m.makeScale(r,r,r).setPosition(p.x,p.y,lit?.71:.26);
      beads.setMatrixAt(d.id,m);beads.setColorAt(d.id,lit?warm:silver);
    }
    if(b.phase==='give')halo(b.point(dots[b.active]!),.167+.014*Math.sin(4*b.clock),opacity*.89);
    rings.count=k;
    rings.material.opacity=alpha*.86;
    beads.material.uniforms.opacity!.value=alpha;
    for(const mesh of [rings,beads]){
      mesh.instanceMatrix.needsUpdate=true;
      mesh.instanceColor!.needsUpdate=true;
    }
  };
}

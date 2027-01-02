import * as T from 'three';

// Fit the wooden plinth with flanged rollers. Axis Y, rolling along X.
export function carriage(){
  const body=new T.Group();
  const tyre=new T.MeshPhongMaterial({color:0x291b17,specular:0x816959});
  const brass=new T.MeshPhongMaterial({color:0xb67434,specular:0xd9ae7a,shininess:44});
  const rim=new T.MeshPhongMaterial({color:0xf5bd6a,specular:0xf5e7aa,shininess:38});
  const rollers:T.Group[]=[];
  const pieces:T.Mesh[]=[];
  for(const x of [-163,1]) for(const d of [-1,1]){
    const group=new T.Group();
    group.position.set(x,48*d,12);
    body.add(group);
    rollers.push(group);
    for(const [r,w,y,m] of [[12,6,2,tyre],[10.6,1,5,brass],[8.5,1.4,5,tyre],
      [7.2,1,5.7,brass],[3,3,6,rim]] as const){
      const mesh=new T.Mesh(new T.CylinderGeometry(r,r,w,48),m);
      mesh.position.y=y*d;
      group.add(mesh); pieces.push(mesh);
    }
    const spoke=new T.Mesh(new T.BoxGeometry(12,1,1.7),rim);
    spoke.position.y=6.35*d;
    group.add(spoke);pieces.push(spoke);
  }
  return {body,move(x:number,show:boolean) {
    body.visible=show;
    body.position.x=-x;
    for(const w of rollers) w.rotation.y=-x/12;
  },dispose(){
    for(const p of pieces) p.geometry.dispose();
    tyre.dispose(); brass.dispose(); rim.dispose();
  }};
}

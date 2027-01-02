import * as T from 'three';

// A small working model of a rotating magnet, not the two-coil museum
// apparatus. The same shaft is shortened to fit its own turning circle.
export function crank() {
  const foot=new T.Group(), rotor=new T.Group();
  const brass=new T.MeshPhongMaterial({color:0xb36b2f,specular:0xb67a4c,shininess:48});
  const trim=new T.MeshPhongMaterial({color:0xbb7531,specular:0xc69b5d,shininess:75});
  const wood=new T.MeshPhongMaterial({color:0x482011,specular:0x995835,shininess:21});
  const dark=new T.MeshPhongMaterial({color:0x241916,specular:0x775441,shininess:34});
  const parts:T.Mesh[]=[];
  function part(root:T.Group,geom:T.BufferGeometry,mat:T.Material,x:number,z:number){
    const piece=new T.Mesh(geom,mat);
    piece.position.set(x,0,z);
    root.add(piece); parts.push(piece);
  }
  function cylinder(root:T.Group,m:T.Material,x:number,z:number,r:number,h:number,top=r) {
    part(root,new T.CylinderGeometry(top,r,h,52).rotateX(Math.PI/2),m,x,z);
  }
  cylinder(foot,dark,0,4,43,8,42);
  cylinder(foot,trim,0,8,42,1.8);
  cylinder(foot,wood,0,12,41,7,36);
  cylinder(foot,brass,0,17,25,4,21);
  cylinder(foot,trim,0,20,21,2);
  cylinder(foot,brass,0,24,16,7,10);
  cylinder(foot,brass,0,36,10,20);
  cylinder(foot,trim,0,47,14,4);
  cylinder(rotor,brass,0,61,13,24);
  cylinder(rotor,trim,0,74,15,3);
  cylinder(rotor,brass,0,88,5,25);
  part(rotor,new T.BoxGeometry(52,12,4),brass,26,101);
  part(rotor,new T.BoxGeometry(49,1.5,1),trim,26,103);
  cylinder(rotor,brass,0,101,8,5);
  cylinder(rotor,trim,0,104,5,3,4);
  cylinder(rotor,brass,52,103,8,9);
  cylinder(rotor,trim,52,111,4,8);
  cylinder(rotor,wood,52,128,8,31,10);
  for(const z of [115,118,141]) cylinder(rotor,trim,52,z,z===141?10.4:8.9,1.3);
  part(rotor,new T.SphereGeometry(10,36,18),wood,52,143);
  cylinder(rotor,trim,52,153,3.8,1.6);
  foot.add(rotor);
  foot.position.set(99,0,0);
  const key=new T.DirectionalLight(0xffddb0,1.45),rim=new T.DirectionalLight(0xffffea,.78);
  key.position.set(-160,80,190);
  rim.position.set(95,-138,156);
  const lights=[key,rim,new T.AmbientLight(0xffc3a2,.49)];
  return {foot,rotor,lights,dispose(){
    parts.forEach(part=>part.geometry.dispose());
    for(const m of [brass,trim,wood,dark]) m.dispose();
  }};
}

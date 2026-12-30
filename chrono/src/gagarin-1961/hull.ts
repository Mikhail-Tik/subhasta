import * as T from 'three';
import { box, cable, disc, enamel, group, painted, part, randomSequence, ring, tau, type Finishes, type XYZ } from './workshop';

// Tangent section of the padded shell around the right porthole. Dimensions
// throughout this study in mm; optical framing is reconstructed, not surveyed.
function lining(parent:T.Group) {
  const g = new T.PlaneGeometry(1360,880,408,264);
  const v = g.getAttribute('position'), uv = g.getAttribute('uv');
  const tone = new T.Color();
  const rgb = [];
  for (let i=0;i<v.count;i++) {
    const x=v.getX(i),y=v.getY(i);
    const a=(x+y+3*Math.sin(x*.03))/128, b=(x-y+4*Math.sin(y*.04))/128;
    const edge=Math.abs(Math.sin(a*Math.PI)*Math.sin(b*Math.PI));
    const fold=Math.pow(edge,.36);
    const grain=Math.sin(y*.59+x*.33+3*Math.sin(b*4)) + .53*Math.sin(x*.83-y*.4+Math.cos(a*7));
    const z=fold*22+grain*(1-fold)*2.8+(x*x+y*y)/3300;
    v.setZ(i,z);
    uv.setXY(i,a*2,b*2);
    tone.setRGB(.32+.68*fold,.32+.68*fold,.32+.68*fold);
    rgb.push(tone.r,tone.g,tone.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.computeVertexNormals();
  const weave=painted(256,256,c=>{
    c.fillStyle='#968e77';c.fillRect(0,0,256,256);
    for(let i=0;i<256;i+=3){
      c.fillStyle='#cac0a886'; c.fillRect(i,0,1,256);
      c.fillStyle='#17191b44'; c.fillRect(0,i,256,1);
    }
    for(let j=0;j<2;j++){
      c.fillStyle='#453d3499'; c.fillRect(0,0,256,4);
      for(let i=0;i<256;i+=14){
        c.fillStyle='#dbd3b8'; c.fillRect(i,1,9,2);
      }
      c.transform(0,1,1,0,0,0);
    }
  });
  weave.wrapS=weave.wrapT=T.RepeatWrapping;
  const cloth=enamel(0x91aaa3,0,.98,weave);
  cloth.vertexColors=true; cloth.bumpMap=weave; cloth.bumpScale=.33;
  part(parent,cloth,g,0,0,-1160);
}

export function hull(parent:T.Group,f:Finishes, sky:T.ShaderMaterial,seat=false,handle?:(mount:T.Group,lever:T.Mesh)=>void) {
  lining(parent);
  const {blue,black,steel,ivory,rubber,copper,red,screw}=f;
  const p=seat?group(parent,438,42,-998):group(parent,173,26,-1000);
  p.scale.setScalar(seat?.56:1.085);
  p.rotation.set(.06,seat?-.414:-.16,-.045);
  // Turned inner bore, rubber gasket, painted flange and safety glass.
  function flange(m:T.Material,z:number,r:number,outer:number) {
    part(p,m,new T.RingGeometry(r,outer,224),0,0,z);
  }
  part(p,sky,new T.CircleGeometry(215,192),0,0,-46);
  const bore=new T.CylinderGeometry(191,201,57,192,1,true).rotateX(Math.PI/2);
  const boreWall=enamel(0x1b2326,.42,.42);
  boreWall.side=T.BackSide;
  part(p,boreWall,bore,0,0,-18);
  ring(p,rubber,0,0,-37,196,7);
  ring(p,blue,0,0,-35,192,2);
  ring(p,black,0,0,-25,193,6);
  ring(p,blue,0,0,-18,194,1.25);
  ring(p,blue,0,0,-16,195,2);
  ring(p,black,0,0,8,196,7);
  ring(p,blue,0,0,13,200,3.5);
  flange(blue,11,199,218);
  ring(p,black,0,0,9,215,6);
  ring(p,rubber,0,0,2,269,13);
  ring(p,blue,0,0,-5,276,6);
  flange(ivory,8,216,264);
  ring(p,ivory,0,0,1,260,8);
  ring(p,steel,0,0,9,253,1);
  ring(p,ivory,0,0,6,220,4);
  ring(p,rubber,0,0,-45,253,50);
  for(let k=0;k<24;k++){
    const a=tau*k/24, x=Math.cos(a), y=Math.sin(a);
    const mount=group(p,237*x,237*y,9);
    mount.rotation.z=a;
    disc(mount,blue,0,0,0,11,2);
    disc(mount,steel,0,0,1.4,9.8,1.6);
    disc(mount,blue,0,0,4,8.6,5,6).rotation.z=k*2.64;
    disc(mount,steel,0,0,6.65,6,1,24);
    disc(mount,black,0,0,7.2,3.6,1,6);
    if(k%3===0)box(mount,red,10,0,2.5,9,1.7,.8);
    screw(p,207*x,207*y,12,3.4,a*11);
  }
  // Latch, hinge knuckles and two separate looms along the hull.
  for(const side of [-1,1]){
    box(p,blue,262,side*66,17,53,54,27,6);
    box(p,steel,263,side*66,32,46,49,6,3);
    for(const h of [-1,1]) screw(p,251,side*66+h*13,35,4,h*2);
    disc(p,blue,278,side*62,45,16,59).rotation.x=Math.PI/2;
    disc(p,steel,278,side*61,45,12,69).rotation.x=Math.PI/2;
    for(const k of [36,86]) disc(p,copper,278,side*k,45,16.5,5).rotation.x=Math.PI/2;
  }
  disc(p,steel,278,0,45,9,235).rotation.x=Math.PI/2;
  box(p,black,280,0,43,40,56,35,7);
  const lever=box(p,red,285,-47,67,22,123,17,8);
  lever.rotation.z=.15;
  handle?.(p,lever);
  box(p,steel,277,0,75,23,23,6,4);
  screw(p,277,0,79,6,-1);
  for(const side of [-1,1]){
    const y=side*192;
    box(parent,blue,-187,y,-1028,187,59,104,15);
    disc(parent,steel,-172,y,-978,32,42);
    disc(parent,black,-172,y,-958,26,26);
    disc(parent,blue,-172,y,-944,17,16,8);
    screw(parent,-172,y,-937,10,y);
    ring(parent,copper,-172,y,-949,23,4);
  }
  for(let i=0;i<5;i++) {
    const u=-299+13*i;
    cable(parent, i===2 ? red : black, 5, [[u,121,-984],[u-20,188,-959],[u+5,248,-925],[u+40,285,-1010]]);
  }
  const bundle:XYZ[]=[[-610,270,-935],[-385,231,-970],[-200,230,-971],[-38,265,-950],[93,326,-1020],[251,350,-1020]];
  for(let k=0;k<5;k++){
    cable(parent,[rubber,blue,black,red,rubber][k],k===3?4:8,bundle.map(([x,y,z])=>[x,y+k*14,z+k*5]));
  }
  for(const x of [-351,-146,-33]) {
    const y=x===-33?291:261;
    box(parent,steel,x,y,-930,19,92,11,3).rotation.z=.13;
    screw(parent,x-4,y+29,-923,4,x);
  }
  for(let k=0;k<3;k++){
    cable(parent,[rubber,blue,copper][k],k===2?4:13,[[660+k*12,355,-935],[631+k*21,130,-980],
      [639+k*24,-56,-955],[432+k*25,-196,-877],[220,-314-k*24,-826]]);
  }
  cable(parent,rubber,17,[[-103,331,-982],[-157,124,-961],[-90,-110,-960],[30,-239,-880],[276,-335,-903]]);
  // Flexible loop, lock wire, seal and inventory tags. No invented serial number.
  cable(parent,rubber,12,[[345,223,-912],[256,99,-891],[276,-154,-878],[373,-246,-878],[138,-277,-924],[36,-188,-946]]);
  for(const [x,y] of [[-108,213], [293,145]]) {
    cable(parent,copper,.8,[[x-16,y+26,-934],[x-18,y-16,-916],[x+2,y-29,-903],[x,y+25,-924]]);
    disc(parent,red,x,y-26,-901,9,6);
    ring(parent,steel,x,y-26,-897,5,.7);
    const tag=group(parent,x-12,y-49,-907);tag.rotation.z=-.18;
    box(tag,ivory,0,0,0,19,37,2,1);
    disc(tag,black,0,12,1,2,1);
    for(let i=0;i<4;i++)box(tag,blue,0,3-4*i,1,10-i,.65,.5);
  }
  const rng=randomSequence(8);
  const glass=painted(1024,1024,c=>{
    // Edge reflections on the second pane, faint cleaning scratches.
    const shade=c.createRadialGradient(512,512,250,512,512,480);
    shade.addColorStop(0,'#66889900');shade.addColorStop(.82,'#58849a11');shade.addColorStop(1,'#131e2b66');
    c.fillStyle=shade;c.fillRect(0,0,1024,1024);
    for(let i=0;i<1150;i++){
      c.strokeStyle='rgba(218,234,240,'+rng()*.21+')'; c.lineWidth=.8;
      const x=rng()*1024, y=rng()*1024;
      c.beginPath(); c.moveTo(x,y); c.lineTo(x+3*rng(),y+.6); c.stroke();
    }
    for(let i=0;i<180;i++){
      const a=rng()*tau;
      c.strokeStyle='rgba(188,208,222,'+rng()*.07+')'; c.lineWidth=.67;
      c.beginPath(); c.arc(543,468,240+rng()*290,a,a+rng()*.23); c.stroke();
    }
    c.filter='blur(6px)';
    for(let i=0;i<4;i++){
      c.fillStyle='#f7bc8020';c.fillRect(173,265+25*i,89,15);
    }
  });
  part(p,new T.MeshBasicMaterial({map:glass,transparent:true,depthWrite:false}),new T.CircleGeometry(195,160),0,0,-14);
  return p;
}

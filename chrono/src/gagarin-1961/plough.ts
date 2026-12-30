import * as T from 'three';
import { part, group, painted, randomSequence, tau } from './workshop';
import type { Wardrobe } from './skins';

const sm=T.MathUtils.smoothstep;
// Camera looks along -Z towards the floodplain. One continuous mesh so
// there is no z-fighting, no checkerboard and no fading square underfoot.
export function level(x:number,z:number) {
  const f=sm(-z,25,137);
  const incline=sm(22-z,0,69);
  return -3.24*incline-2.77*f+sm(-z,150,440)*4+f*(1.16*Math.cos(.027*x+.06*z)+.81*Math.cos(x*.049-z*.017))
    +sm(Math.hypot(x,z),40,180)*(.57*Math.sin(z*.112+x*.05)+.48*Math.sin(x*.085));
}
const row=(x:number,z:number)=>z*9.67+x*2.01+.63*Math.sin(.41*x+.18*z)+1.18*Math.sin(.24*z+.11*x)
  +.76*Math.sin(z*1.3+x*.49)+.55*Math.cos(x*.97+z*.67);
export function ploughland(scene:T.Scene,assets:Wardrobe,descent=false){
  const rand=randomSequence(302);
  const shade={value:new T.Vector2()};
  const soil=new T.MeshStandardMaterial({map:assets.maps.earth,roughness:.97,side:T.DoubleSide});
  soil.onBeforeCompile=shader=>{
    shader.uniforms.clothShadow=shade;
    shader.vertexShader='varying vec3 fieldPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nfieldPos=position;');
    shader.fragmentShader=`varying vec3 fieldPos;uniform vec2 clothShadow;
      float hash(vec2 s){vec3 p=fract(s.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      float plotNoise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
    `+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=fieldPos.xz;
      float g=plotNoise(.07*p),grain=plotNoise(.82*p);
      vec2 q=p+vec2(plotNoise(p*.23),plotNoise(p*.12))*.7;
      vec3 base=texture2D(map,q*.29).rgb;
      vec3 other=texture2D(map,q*mat2(.6,.8,-.8,.6)*.48).rgb;
      vec3 earth=mix(base,other,.13+.76*grain);
      float ridges=p.y*9.67+p.x*2.01+.63*sin(.41*p.x+.18*p.y)+1.18*sin(.24*p.y+.11*p.x);
      float furlong=plotNoise(vec2(.018*p.x,.041*p.y));
      ridges+=.76*sin(p.y*1.3+p.x*.49)+.55*cos(p.x*.97+p.y*.67);
      float oblique=.5+.5*sin(ridges+1.61*plotNoise(p*1.6))*(1.-smoothstep(16.,56.,length(p-cameraPosition.xz)));
      float plough=(.56+g*.58+grain*.24)*(.88+.26*oblique);
      vec3 tone=mix(vec3(.98,.78,.64),vec3(1.1,.88,.69),furlong);
      float meadow=smoothstep(.52,.70,furlong+.32*g)*smoothstep(31.,107.,length(p));
      vec3 loam=earth*mix(tone,vec3(1.27,1.32,.72),meadow)*plough;
      float grain2=plotNoise(q*7.42);
      loam*=vec3(.242,.219,.205)*(.42+.78*grain2+.39*plotNoise(14.*q));
      loam*=.48+.83*plotNoise(38.*q)+.22*plotNoise(97.*q);
      float track=abs(p.x-3.68)+abs(p.y-22.);
      loam*=.74+.26*smoothstep(.0,1.35,track);
      float distant=smoothstep(37.,98.,length(p));
      // Vary the direction of the long strips at each bend in the floodplain.
      // No floor() on the acres: their boundaries disappear into wet ground.
      vec2 bank=p+vec2(33.*plotNoise(p*.009),17.*plotNoise(p*.022+.56*g));
      float land=plotNoise(bank*mat2(.011,-.014,.005,.028));
      float fallow=smoothstep(.34,.59,land+.11*g-.08*grain);
      float strip=.5+.5*sin(bank.y*.18+bank.x*.072+3.*land);
      float plot=clamp(.08+.68*fallow+.16*strip+.18*plotNoise(p*.19),0.,1.);
      loam+=distant*mix(vec3(.04,.023,.011),vec3(.20,.205,.079),plot)*(.61+.43*g);
      float bend=p.y+102.+29.*sin(.024*p.x)+19.*sin(.039*p.x);
      float reach=abs(bend+1.7*grain);
      loam*=.62+.38*smoothstep(3.,26.,reach+6.*g);
      float water=1.-smoothstep(3.9,6.8+2.*g,reach);
      float contact=clothShadow.x*(1.-smoothstep(4.2,7.65,length(p-vec2(-15.9,-25.))))+
        clothShadow.y*(2.-smoothstep(2.,5.4,length((p-vec2(5.16,-14.44))*vec2(1.,1.32)))-
                          smoothstep(1.5,3.7,length((p-vec2(14.35,-10.8))*vec2(1.,1.35))));
      ${descent?`contact=clothShadow.y*(2.-smoothstep(2.4,4.66,length((p-vec2(-.47,-16.5))*vec2(1.,1.55)))-
                          smoothstep(1.83,3.8,length((p-vec2(8.07,-14.5))*vec2(1.,1.54))));`:''}
      diffuseColor.rgb=mix(loam*(1.-.5*contact),vec3(.118,.23,.29)*(.78+.36*g+.17*grain),water);
    `);
  };
  const terrain=new T.PlaneGeometry(1,1,486,516).rotateX(-Math.PI/2);
  const p=terrain.attributes.position;
  const extent=(u:number)=>u*59+Math.sign(u)*950*Math.pow(Math.abs(u),8);
  for(let i=0;i<p.count;i++){
    const x=extent(p.getX(i)*2),z=extent(p.getZ(i)*2)+6;
    const local=1-sm(Math.hypot(x,z),24,44);
    const y=level(x,z)+local*(.061*Math.sin(row(x,z)+rand()*1.6)+.124*rand()-.064);
    p.setXYZ(i,x,y,z);
  }
  terrain.computeVertexNormals();part(scene,soil,terrain,0,0,0).receiveShadow=true;
  const stone=new T.IcosahedronGeometry(1,1);
  const a=stone.getAttribute('position');
  for(let j=0;j<a.count;j++){
    const x=a.getX(j),z=a.getZ(j),y=a.getY(j);
    const r=.87+.19*Math.sin(42*x-27*y+54*z);
    a.setXYZ(j,x*r,y*r*.73,z*r);
  }
  stone.computeVertexNormals();
  const clods=new T.InstancedMesh(stone,
    new T.MeshStandardMaterial({roughness:.97}),4900);
  const obj=new T.Object3D(),colour=new T.Color();
  for(let i=0;i<clods.count;i++){
    const x=rand()*27-11,z=rand()*31-(descent?25:6),r=(.004+rand()**2*.048);
    obj.position.set(x,level(x,z)+.042*Math.sin(row(x,z))-.021,z);
    obj.rotation.set(rand(),rand()*tau,rand());obj.scale.set(r*1.4,r*.59,r*.81);
    obj.updateMatrix();clods.setMatrixAt(i,obj.matrix);
    clods.setColorAt(i,colour.setHex([0x503121,0x613e28,0x39281d,0x7a5336][i%4]));
  }
  clods.receiveShadow=true;clods.castShadow=false;scene.add(clods);
  const straw=new T.InstancedMesh(new T.ConeGeometry(.006,1,3), new T.MeshStandardMaterial({roughness:.9}),15300);
  for(let i=0;i<straw.count;i++){
    const near=i>6600;
    const x=near?rand()*8-.43:rand()*40-15,z=near?(descent?-15.3:17.9)+rand()*7.2:rand()*44-19;
    const banks=sm(Math.abs(x-4.1),.68,2.84);
    const h=.021+(near?.057+.31*banks:.25)*rand()**2;
    obj.position.set(x,level(x,z)+.042*Math.sin(row(x,z))+.28*h,z);
    obj.rotation.set(rand()-.5,rand()*tau,rand()**.42*1.2);
    obj.scale.set(1,h,1);obj.updateMatrix();straw.setMatrixAt(i,obj.matrix);
    straw.setColorAt(i,colour.setHex([0x877347,0x8f8641,0xcdab75,0x767330][i%4]));
  }
  scene.add(straw);

  // Each trunk has its own inclination, branch nodes and crown. Early
  // foliage is sparse. Open ground between groups keeps the river visible.
  const brush=group(scene);
  // Thin, irregular leaf clusters at the ends of branch fans. More than
  // one depth plane per crown. Holes between twigs let the sky through.
  const bud=painted(192,256,c=>{
    const rnd=randomSequence(3802);
    for(let i=0;i<36;i++){
      const u=rnd(),v=rnd(),x=96+72*(v*2-1)*(.22+Math.sin(u*2.84)*.78),y=27+181*u;
      c.strokeStyle='#45382de6';c.lineWidth=1.72;c.beginPath();
      c.moveTo(96,256);c.quadraticCurveTo(88+.4*(x-96),y+33,x,y);c.stroke();
      for(let n=0;n<25;n++){
        const a=rnd()*tau,r=Math.sqrt(rnd())*22;
        c.fillStyle=['#b8ad80','#7b835a','#859564','#6b644c'][n%4];
        c.beginPath();c.ellipse(x+r*Math.sin(a),y+r*Math.cos(a),1+rnd()*1.9,2.8+rnd()*3,a,0,tau);c.fill();
      }
    }
  });
  const twigs=new T.InstancedMesh(new T.PlaneGeometry(2,2),
    new T.MeshLambertMaterial({map:bud,alphaTest:.31,side:T.DoubleSide}),8000);
  let shoots=0;
  const tree=new T.InstancedMesh(new T.CylinderGeometry(.24,1,1,4),
    new T.MeshLambertMaterial(),26500);
  const up=new T.Vector3(0,1,0),dir=new T.Vector3();
  let count=0;
  function branch(a:T.Vector3,b:T.Vector3,r:number,c:number){
    if(count>=tree.instanceMatrix.count)return;
    dir.subVectors(b,a);
    obj.position.lerpVectors(a,b,.5);obj.scale.set(r,dir.length(),r);
    obj.quaternion.setFromUnitVectors(up,dir.normalize());obj.updateMatrix();
    tree.setMatrixAt(count,obj.matrix);tree.setColorAt(count++,colour.setHex(c));
  }
  for(const [px,pz,n,spread] of [[-42,-36,30,13],[67,-49,50,23],[-47,-109,61,43],
    [87,-156,33,53],[-128,-76,54,52],[23,-217,87,103],[-91,-254,31,72],
    [138,-45,39,40],[-58,51,27,26],[13,92,44,44]]){
    for(let i=0;i<n;i++){
      const x=px+(rand()*2-1)*spread,z=pz+rand()*13-6+Math.sin(x*.26)*4;
      const h=1.26+rand()**1.4*7.16,base=new T.Vector3(x,level(x,z)-.48,z);
      const top=base.clone().add(new T.Vector3(rand()-.5,h,rand()-.5));
      const bark=rand()<.23?0xab9580:0x433c32;
      branch(base,top,.021*h,bark);
      const width=.13+rand()*.43;
      const budding=.28+.72*rand();
      for(let j=0;j<13;j++){
        const a=rand()*tau,k=.18+.77*rand(),r=h*width*(1.16-k);
        const root=base.clone().lerp(top,k);
        const b=root.clone().add(new T.Vector3(Math.cos(a)*r,h*(1-k)*(.22+rand()*.55),Math.sin(a)*r));
        branch(root,b,h*.008,bark);
        if(shoots<twigs.instanceMatrix.count){
          const w=(.084+rand()*.124)*budding;
          obj.position.copy(b);obj.scale.set(h*w,h*(w+.068),h*w);
          obj.rotation.set(rand()-.5,a,rand()-.5);obj.updateMatrix();
          twigs.setMatrixAt(shoots,obj.matrix);
          twigs.setColorAt(shoots++,colour.setHex([0xf4d3b9,0xa6ae8b,0xdcea99,0xbaa48b,0xe0d9c3][i%5]));
        }
        for(let l=0;l<3;l++){
          const c=b.clone().add(new T.Vector3((rand()-.5)*r,h*(.02+rand()*.18),(rand()-.5)*r));
          branch(b,c,h*(.003+.006*rand()),[0x594e30,0x6a6037,0x644326,0x382e23][(i+l)%4]);
        }
      }
    }
  }
  tree.count=count;twigs.count=shoots;brush.add(tree,twigs);
  return (height:number,white:number,pair:number)=>{
    shade.value.set(sm(white,.65,1),sm(pair,.65,1));
    brush.visible=true;clods.visible=straw.visible=height<69;
  };
}

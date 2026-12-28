import * as T from 'three';
import { Batch, tint, random, paint, type Point } from './forms';

// Reverse view in coordinates of the span. The geography beyond the
// photographed approach is compressed. Ф2 № 19 supplies the shop type only.
export function approach(span:T.Group) {
  const rand=random(3957), rail=new Batch(), city=new Batch(),yard=new Batch();
  const details=random(9418);
  const granite=0x897d72,iron=0x4c4941;
  for(let u=-13;u<88;u+=2) {
    rail.box([u,.23,1.916],[1.987,.46,.568],tint(granite,.97+rand()*.34));
    rail.box([u,.49,1.905],[1.989,.08,.69],0xb9aa9c);
    rail.box([u,1.053,2.076],[2,.069,.102],iron);
    rail.box([u,.61,2.076],[2,.038,.059],iron);
    for(let i=0;i<12;i++){
      const x=u-1+i/6;
      rail.box([x,.81,2.076],[i?.023:.068,.513,i?.042:.064],iron);
      if(i%3===0)rail.box([x,.84,2.076],[.089,.089,.059],0x756955,[0,0,.785]);
    }
  }
  rail.box([-14,.524,1.91],[.88,1.048,.81],granite);
  rail.box([-14,1.086,1.91],[.93,.076,.89],0xb5a398);
  rail.mesh(span,true);
  city.box([0,-14.34,5],[1300,.4,1120],0x637a85);
  // Return of the quay beyond the far end of the rail. It meets the
  // downstream wall and blocks a gap of sky at the waterline.
  city.box([58,-7.56,235],[182,14.4,5],0x897e70);
  city.box([58,-.34,235],[182,.46,5.4],0xa59986);
  for(let j=0;j<78;j++){
    const x=-31+j*2.35;
    city.box([x,-.93,232.51],[2.29,.65,.47],tint(0xa59a8b,.72+.32*details()));
    if(j%6===0)city.box([x,-7.1,232.5],[.61,12.6,.86],0x786f64);
  }
  city.box([278,-8.05,50],[270,14.1,460],0x877769);
  city.box([281,-.76,50],[272,.83,459],0x998574);
  city.box([-273,-7.15,-92],[297,13.5,197],0x776356);
  city.box([-74,-7.29,-94],[151,13.5,116],0x736255);
  city.box([38,-1.26,-17],[259,2,37.7],0x6a6867);
  city.box([-100,-7.03,135],[171.7,13.88,268],0x8d7961);
  city.box([-211,-7.35,164],[116,13.88,371],0x827462);
  for(let j=0;j<15;j++){
    for(let k=0;k<45;k++) city.box([-14.12,-.44-j*.918,4.2+k*5.8+(j%2)*2.8],[.278,.89,5.77],tint(0x907f6d,.55+rand()*.46));
  }
  const ripple=paint(512,ctx=>{
    ctx.fillStyle='#617989';ctx.fillRect(0,0,512,512);
    for(let j=0;j<8400;j++){
      ctx.fillStyle=rand()<.51?'#d8e1e633':'#162e3c24';
      ctx.fillRect(rand()*512,rand()*512,rand()*21,rand()*2);
    }
  });
  ripple.wrapS=ripple.wrapT=T.RepeatWrapping;ripple.repeat.set(16,24);
  const water=new T.Mesh(new T.PlaneGeometry(157,263),new T.MeshBasicMaterial({map:ripple}));
  water.rotation.x=-Math.PI/2;water.position.set(64.5,-13.66,133.53);span.add(water);
  const pavement=span.children[1].clone() as T.Mesh;
  pavement.position.set(-100,-.004,50);
  pavement.scale.set(.51,2.42,1);
  span.add(pavement);
  // At a low grazing angle the broken ribbons of reflected sky pick out
  // the direction of the current below the iron rail.
  for(let j=0;j<3100;j++){
    const u=details()*85-13,v=details()**1.61*158+3;
    const sun=details();
    city.box([u,-13.62,v],[.12+details()*1.14,.012,.021+details()*.063],
      tint(sun<.41?0x485c68:0x97aebc,.51+details()*.65),[0,.32*details()-.16,0]);
  }
  for(let j=0;j<45;j++){
    const x=144.76,z=2+j*5.08;
    city.box([x,-.94,z],[.35,1.02,4.98],tint(0xaa9b88,.69+details()*.26));
    city.box([x,-7.88,z],[.59,12.63,.29],0x6a6059);
    for(let k=0;k<4;k++)city.box([x,-2.4-2.5*k,z],[.432,.069,5.07],0x645e59);
  }
  // Raked stone courses along the turn back into the street.
  for(let i=0;i<22;i++){
    const u=-15-i*1.85;
    yard.box([u,.046,1.57],[1.842,.12,.21],0xa29285);
    for(let k=0;k<8;k++){
      const x=u+rand()*1.8,z=.42+rand()*1.08;
      yard.oval([x,.008,z],[.027+rand()*.051,.004,.036],tint(0xad6d27,.52+rand()),6,[0,rand()*3,0]);
    }
  }
  function block(x:number,z:number,w:number,d:number,h:number,paint:number,close=false){
    const b=close?yard:city;
    b.box([x,h/2,z],[w,h,d],paint);
    b.box([x,h,z],[w+.81,.72,d+.81],tint(paint,1.26));
    b.box([x,h-.84,z],[w+.38,.34,d+.38],0x846e56);
    const window=(u:number,v:number,y:number,k:number,s:number)=>{
      const frame=(dx:number,dy:number,depth:number,wide:number,tall:number,r:number,c:number)=>
        b.box([u+(k?dx:depth*s),y+dy,v+(k?depth*s:dx)],k?[wide,tall,r]:[r,tall,wide],c);
      const lit=details()<.058,sun=details()>.58;
      frame(0,0,.03,1.47,2.21,.12,tint(lit?0xdbac74:sun?0x7e898d:0x4c5152,.53+rand()));
      if(close||z<42&&x> -66&&x<0){
        if(details()<.54){
          const side=details()>.5?1:-1;
          frame(side*.487,.018,.113,.46,2.146,.034,lit?0xfce9c0:0xc8bbaa);
          frame(side*.56,0,.137,.048,2.1,.019,0xb4aa96);
        }
        if(y>4&&Math.round((k?u:v)*.325)%3===0){
          frame(0,-1.11,.48,2.55,.23,1.35,0xcab398);
          frame(0,-.13,1.12,2.33,.082,.08,iron);
          frame(0,-.71,1.12,2.32,.55,.089,details()<.45?0x867568:0x626661);
          for(let j=-5;j<=5;j++)frame(j*.231,-.534,1.12,.037,.852,.046,iron);
          for(const j of [-1,1]){
            frame(j*1.153,-.118,.56,.058,.071,1.13,iron);
            frame(j*1.153,-.65,.56,.058,.71,1.13,iron);
          }
        }
      }
      if(close){
        frame(0,0,.12,.078,2.14,.1,0xa7a299);
        frame(0,.42,.12,1.43,.093,.1,0xa7a299);
        frame(0,-1.11,.14,1.69,.12,.28,0xd4c1ae);
        frame(0,1.21,.15,1.75,.19,.23,0xc2b09d);
        for(const side of [-1,1])frame(side*.794,.04,.06,.14,2.35,.16,0xbda58e);
      }
    };
    for(let y=2.6;y<h-1.32;y+=3.57){
      for(let u=-w/2+1.7;u<w/2-.72;u+=3.08)window(x+u,z+Math.sign(-z)*d/2,y,1,Math.sign(-z));
      for(let v=-d/2+1.7;v<d/2-.72;v+=3.08) {
        window(x+Math.sign(-x)*w/2,z+v,y,0,Math.sign(-x));
        if(close)window(x-w/2,z+v,y,0,-1);
      }
    }
    if(!close && x<0 && x>-170 && z<40){
      for(let y=4.5;y<h-1;y+=3.57){
        b.box([x,y,z],[w+.38,.124,d+.38],tint(paint,1.25));
        for(let v=-d/2+2;v<d/2-2;v+=9.24){
          b.box([x+w/2+.45,y-2.12,z+v],[1.11,.17,3.7],0x968878);
          b.box([x+w/2+1.018,y-1.62,z+v],[.094,.89,3.7],tint(0x887465,.58+rand()));
        }
      }
    }
    if(close){
      for(let j=0;j<=23;j++){
        b.box([x,j*.58+.26,z],[w+.024,.555,d+.035],tint(paint,.9+rand()*.13));
      }
      b.box([x,.436,z],[w+.14,.872,d+.14],0x766253);
      for(const s of [-1,1])b.rod([x+s*(w/2-.4),0,z-d/2-.185],[x+s*(w/2-.4),h,z-d/2-.185],.123,0x655c50);
    }
  }
  block(-21.7,12.95,7.2,18.9,14.6,0xbcaa91,true);
  block(-55,26,26,32,32,0xa98b70);
  block(-54,-67,73,24,34,0xb0987f);
  block(-153,-42,24,44,29,0xb6a28a);
  block(-139,20,28,37,17,0xbcab93);
  block(-196,-6,31,61,21,0xa99483);
  // Setbacks in the street beyond the parked cars.
  for(let i=0;i<5;i++)block(-222,-63-i*36,28,34,19+4*(i%3),i%2?0xae987c:0xccb69b);
  for(let i=0;i<38;i++){
    const x=-75-i*3.3,z=5.86+details()*2.12,h=4.4+details()*3.51;
    city.rod([x,0,z],[x,h,z],.14,0x44372d,.061,6);
    for(let k=0;k<6;k++){
      const p:Point=[x+3*(details()-.5),h+2*details(),z+details()*2.2-1];
      city.rod([x,h*.62,z],p,.065,0x4e4036,.024,4);
      for(let j=0;j<6;j++){
        const d=.14+details()*.66;
        city.oval([p[0]+details()*1.8-1,p[1]+details(),p[2]+details()-.5],[d,.73*d,d],
          tint(k%2?0xab7528:0x6a6b30,.41+details()*.72),4);
      }
    }
  }
  block(-76,-137,67,34,57,0xc4baa8);
  block(-23,-103,38,37,25,0xac9082);
  // The wording is visible in Ф2 № 19. The shop on the way back is
  // scenery, outside the field of view of the documented firing mark.
  const enamel=paint(512,c=>{
    c.fillStyle='#652922';c.fillRect(0,0,512,512);
    c.strokeStyle='#d6bd88';c.lineWidth=5;c.strokeRect(6,18,500,476);
    c.fillStyle='#eedcaa';c.textAlign='center';c.font='bold 306px Arial';
    c.fillText('БУЛОЧНАЯ',256,369,472);
  });
  const shop=new T.Mesh(new T.PlaneGeometry(6.42,.87),new T.MeshLambertMaterial({map:enamel}));
  shop.rotation.y=Math.PI*.5;shop.position.set(-41.68,3.99,14.15);span.add(shop);
  yard.box([-41.85,4,14.15],[.317,1.01,6.6],0x58493c);
  yard.box([-41.61,3.34,14.16],[.817,.11,6.4],0x847562);
  yard.box([-41.9,1.6,14.16],[.31,3.32,6.47],0x433a32);
  for(let i=-1;i<=1;i++){
    yard.box([-41.69,1.82,14.16+2.03*i],[.09,2.68,1.87],i?0x545758:0x3a4751);
    yard.box([-41.62,2.54,14.16+2.03*i],[.09,.082,1.87],0xa38b73);
  }
  yard.box([-41.63,.13,14.16],[1.34,.27,2.16],0x96897c);
  // Stepped central mass and pinnacles in the direction of the hotel.
  const cream=0xd4bf9f;
  block(-102,79,112,38,46,cream);
  block(-102,79,58,39,82,cream);
  block(-102,79,33,32,111,cream);
  for(let j=0;j<5;j++) {
    const w=28-j*5;
    city.box([-102,114+7*j,79],[w,7,w],cream);
    city.box([-102,117+7*j,79],[w+1,.82,w+1],0xb4a187);
    for(const s of [-1,1])city.rod([-102+s*w/2,117+7*j,79-w/2],[-102+s*w/2,127+7*j,79-w/2],1.5,cream,.16);
  }
  city.rod([-102,145,79],[-102,190,79],3.3,0xa9926a,.35);
  for(let j=0;j<12;j++) block(-337+j*63,255+rand()*49,58,34,20+rand()*34,tint(cream,.54+rand()*.39));
  for(const [x,z,w,d,h,c] of [[214,-62,41,46,28,0xccb39f],[249,-15,31,44,38,0xc4b9a8],
    [183,31,25,29,13,0xb88973],[208,58,22,19,28,0xcbba93],[224,102,48,54,36,0xb3acaa],
    [273,171,19,108,41,0xa69788],[303,61,36,96,36,0xd3c0ae]])block(x,z,w,d,h,c);
  const crowns=new Batch(),plane=new T.PlaneGeometry();
  const leaf=paint(128,ctx=>{
    for(let i=0;i<1470;i++){
      const a=rand()*6.284,r=rand()**.54*58;
      if(r>38+12*Math.sin(a*3)+9*Math.sin(a*7))continue;
      ctx.fillStyle='rgba(255,255,251,'+(1-.43*r/61)+')';
      ctx.fillRect(62+r*Math.cos(a),62+r*Math.sin(a),1.6+rand()*4.1,1.3+rand()*4);
    }
  });
  for(let j=0;j<74;j++){
    const z=rand()*263-95,h=rand()*5.7+5.2,u=155+rand()*7;
    city.rod([u,-1,z],[u,h,z],.205,iron,.078);
    const hue=[0x7c7638,0xb58633,0x99672f,0x565b2c][j%4];
    for(let i=0;i<53;i++){
      const y=h+rand()*6-2,angle=rand()*6.28,r=rand()**.6*(3.65-Math.abs(h+2-y)*.36);
      const tip:Point=[u+r*Math.cos(angle),y,z+r*Math.sin(angle)];
      if(i%8===0)city.rod([u,h-4,z],tip,.076,0x48332a,.019,4);
      const k=1.08+rand()*2.08;
      crowns.add(plane,tint(hue,.34+rand()*.77+.076*(y-h)),tip,[k,k,1],[0,-1.54+rand(),rand()*6]);
    }
  }
  const leaves=crowns.mesh(span,false,new T.MeshBasicMaterial({map:leaf,vertexColors:true,alphaTest:.6,side:T.DoubleSide}));
  const uv=new Float32Array(leaves.geometry.attributes.position.count*2);
  for(let i=0;i<uv.length;i+=8)uv.set([0,1,1,1,0,0,1,0],i);
  leaves.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
  // October crowns and bare branches beyond the parapet.
  for(const [x,z] of [[-15.5,5.2],[-15.2,12],[-35,7.2],[-39,15],[-28,24],[-40,32],[-59,-38],[-71,-42]]){
    const trunk:Point=[x,3.1,z];
    yard.rod([x,0,z],trunk,.194,0x49372b,.132);
    for(let j=0;j<15;j++){
      const a=rand()*6.28,r=.87+rand()*2.13;
      const tip:Point=[x+r*Math.sin(a),6+rand()*5,z+Math.cos(a)*r];
      const fork:Point=[x+r*.48*Math.sin(a),4.6+rand()*1.26,z+Math.cos(a)*r*.41];
      yard.rod(trunk,fork,.071,0x5d4432,.053,6);
      yard.rod(fork,tip,.053,0x5d4432,.009,6);
      for(let i=0;i<76;i++) {
        const u=(rand()-.5)*2.75,v=(rand()-.5)*2.75;
        yard.oval([tip[0]+u,tip[1]+rand()*2,tip[2]+v],[.133,.22,.17],
          tint(j%2?0xaf863f:0x887935,.32+rand()),4,[rand()*3,rand()*2,rand()*4]);
      }
    }
  }
  for(let i=0;i<8;i++){
    const x=-38-i*14,z=-36.5;
    city.rod([x,0,z],[x,9.5,z],.155,0x454849,.074,10);
    city.rod([x,9.5,z],[x,10.36,z+3],.093,0x454849,.074,9);
    city.oval([x,10.35,z+3.28],[.23,.14,.6],0x867960);
  }
  for(let i=0;i<10;i++) {
    const x=-57-i*12;
    yard.box([x,.46,-1.54],[11.6,.043,.036],0x938570);
    for(let k=0;k<4;k++)yard.box([x-4.5+3*k,.23,-1.54],[.058,.47,.058],0x4a4642);
  }
  // A small spill by the parked car. The rest of the carriageway stays dry.
  const patch=new T.Shape();
  for(let i=0;i<85;i++){
    const a=Math.PI*2*i/84,r=.81+.12*Math.sin(5*a)+.055*Math.sin(13*a)+.031*details();
    if(i===0)patch.moveTo(r,0);
    else patch.lineTo(1.39*r*Math.cos(a),.57*r*Math.sin(a));
  }
  const waterSpot=new T.Mesh(new T.ShapeGeometry(patch),
    new T.MeshStandardMaterial({color:0x62717d,roughness:.16,metalness:.24,side:T.DoubleSide}));
  waterSpot.position.set(-33.14,.004,2.33);waterSpot.rotation.x=-Math.PI/2;
  span.add(waterSpot);
  for(let i=0;i<41;i++){
    const d=details()**2*.099;
    yard.oval([-32.25+details()*1.63,.007,2.17+details()*.47],[d,.002,d*.6],0x394445,6);
  }
  // Parked saloons away from the crossing.
  for(const [u,v,c] of [[-36,3.5,0x738d91],[-43,4.1,0xb6a482],[-51,3.8,0x792f21]]){
    for(const s of [-1,1]){
      for(const side of [-1,1]){
        yard.box([u+2.18*s,.785,v+side*.51],[.066,.168,.27],s>0?0xe3dab7:0x803434);
        yard.box([u+2.19*s,.781,v+side*.71],[.056,.152,.119],0xa8642e);
        yard.box([u+.898*s,.822,v+.865*side],[.19,.048,.029],0x343534);
        yard.box([u+1.21*s,.552,v+.86*side],[.029,.48,.024],0x3e4241);
      }
      yard.box([u+1.19,1.04,v+s*.899],[.201,.119,.108],0x3c3e3e);
      yard.box([u+.004,.968,v+s*.839],[4.21,.027,.029],0xb3aba1);
    }
    yard.box([u,.027,v],[4.55,.032,1.84],0x383434);
    yard.box([u,.63,v],[4.32,.65,1.68],c);
    yard.box([u+.21,1.18,v],[2.33,.49,1.49],0x313e48);
    yard.box([u+.21,1.463,v],[2.39,.094,1.62],c);
    for(const k of [-1,1]){
      yard.box([u+k*2.171,.777,v],[.044,.205,.583],0x242527);
      for(let y=0;y<5;y++)yard.box([u+k*2.202,.708+.032*y,v],[.013,.009,.578],0x979085);
      yard.box([u+k*2.213,.557,v],[.019,.108,.432],0xafa893);
      yard.box([u+k*1.234+.216,1.184,v],[.054,.52,1.433],0x526474,[0,0,.447*k]);
    }
    for(const side of [-1,1]){
      const a=v+side*.753;
      for(const x of [-.94,.22,1.36]) yard.box([u+x,1.18,a],[.057,.53,.034],c);
      yard.box([u+.08,.68,v+side*.852],[4.03,.037,.026],0xc9c1b1);
      for(const k of [-1,1]) {
        const x=u+1.35*k;
        yard.rod([x,.346,a],[x,.346,a+side*.119],.338,0x211e1b,.338,20);
        yard.rod([x,.346,a+side*.119],[x,.346,a+side*.13],.176,0x8b8882,.167,12);
        yard.box([u+k*2.177,.79,v+side*.51],[.065,.159,.411],k>0?0xdcd6c0:0x841a14);
        yard.box([u+k*2.198,.46,v],[.13,.129,1.75],0x888680);
      }
    }
  }
  city.mesh(span);
  yard.mesh(span).receiveShadow=true;
}

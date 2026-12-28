import * as T from 'three';
import { char, openings } from './windows';
import { Batch, random, tau, paint, tint } from './forms';

// River elevation. Photo keys Ф1 (1243783, 9310041372) and Ф2 (17).
// Proportions estimated from the bays and the storeys. No survey drawing.
export const facade = { x: -14, y: -8, z: -345 };
export function house(parent: T.Object3D) {
  const b = new Batch(), rand = random(19914704);
  const stone = 0xf0efeb, recess = 0xa29f99, cool = 0xc0c0b9, dark = 0x484543;
  // Short returns of the high block, projecting piers, two lights per bay.
  b.box([0,61,-19], [119,63,36], cool);
  for (let bay = -9; bay < 9; bay++) {
    const x = (bay+.5)*6.8, z = -Math.max(0, Math.abs(x)-50)*.36;
    b.box([x,61,z-5.5],[6.8,64,10],0xded9d2);
    for (let row=0; row<12; row++) {
      const y = 33.65+row*4.38;
      const scorch=char(x,y);
      for (const sx of [-1,1]) {
        const px=x+sx*1.53, trace=char(px,y);
        const burnt=rand()<trace;
        const broken = burnt || rand() < (y>52 && Math.abs(x)<42 ? .19 : .027);
        const wall = tint(stone,(.9+.1*rand())*(1-.69*trace));
        b.box([px,y,z-.22],[3.3,4.38,.66],wall);
        b.box([px,y,z+.12],[2.86,2.97,.15],burnt ? 0x282325 : 0x747678);
        b.box([px,y,z+.21],[2.59,2.7,.1],broken ? tint(0x28262a,.3+rand()) :
          tint(rand()<.26 ? 0xc9c6b8 : 0x8b9da8,.37+.66*rand()));
        if (!broken || rand()<.34) {
          b.box([px+.32,y,z+.28],[.105,2.8,.12],wall);
          b.box([px,y+.53,z+.29],[2.76,.11,.12],wall);
        }
        b.box([px,y-1.5,z+.38],[2.97,.21,.64],tint(wall,.85));
        if (broken) {
          // A bent rail, the lining of a blind, small slivers at the sill.
          const off=rand()-.5;
          b.rod([px-1.3,y+1,z+.31],[px-1.03+off,y-.73,z+.56],.057,0x675f57);
          if(rand()<.43) for(let k=0;k<4;k++){
            b.box([px+.47+k*.166,y+.72-.38*rand(),z+.36],[.17,1.44+rand()*.66,.09],
              tint(burnt?0x564b42:0xd2b8a0,.4+rand()*.56),[.1,0,off*.33]);
          }
          for(let i=0;i<5;i++) b.box([px+rand()*2.3-1.15,y-1.25,z+.48],
            [.08+rand()*.42,.08+rand()*.23,.12],tint(0x908c83,rand()),[.18,rand(),rand()]);
        }
      }
      b.box([x,y,z+.34],[.38,4.38,.6],tint(stone,1-.93*scorch));
      b.box([x-3.24,y,z+.23],[.72,4.39,1.3],tint(stone,1-.87*scorch));
      b.box([x-3.86,y,z+.26],[.53,4.39,.44],tint(0x9b958e,1-.84*scorch));
      b.box([x-2.73,y,z+.14],[.29,4.39,.5],tint(recess,1-.84*scorch));
    }
    b.box([x,89,z],[6.8,10,1.2],0x58585b);
    for(let i=0;i<4;i++) b.box([x-3.3+1.7*i,89,z+.84],[.86,10.5,1.6],stone);
    b.box([x,94,z],[6.8,.73,2.85],stone);
    if (bay%4===1 || bay===-9 || bay===8) b.box([x,95,z-5],[2,3,3],cool);
  }
  // Clock tower, before the post-1993 emblem. No readable invented time.
  b.box([0,99,-1],[10.8,12.3,7],stone);
  b.box([0,104.7,-1],[11.4,.48,7.8],cool);
  b.rod([0,99,2.5],[0,99,2.8],4.55,0x967644,4.55,48);
  b.rod([0,99,2.81],[0,99,2.9],4,0xd5c3a1,4,48);
  for(let j=0;j<12;j++) {
    const a=j*tau/12;
    b.box([3.38*Math.sin(a),99+3.38*Math.cos(a),3],[.26,.76,.18],0x624d38,[0,0,-a]);
  }
  b.rod([0,99,3],[0,99,3.1],1.54,0xa67a39,1.54,24);
  // AP 9310041372. Suggest the visible strokes, without claiming a minute.
  b.rod([0,99,3.21],[-3.31,101.02,3.21],.25,0x342c20,.125);
  b.rod([0,99,3.2],[-2.65,98.04,3.2],.25,0x46382a,.17);
  b.rod([0,99,3.21],[0,99,3.35],.37,0xcaa66b);
  b.rod([0,104,-1],[0,125,-1],.23,0x767371,.14);
  for(let k=0;k<3;k++) for(let j=0;j<8;j++) {
    b.box([j*.79+.42,123-1.28*k-.14*j,Math.sin(j)-1],[.88,1.37,.33],[0xffffff,0x26518c,0xc04031][k]);
  }
  // Podium, glazed portico, lower wings and broad granite stairs.
  b.box([0,17,1],[216,30,45],cool);
  b.box([0,4.7,22],[218,9.4,8],0x9c8880);
  b.box([0,28.8,24],[214,5.3,5],stone);
  b.box([0,31.25,24],[215,.58,6],0xf0ebe4);
  b.box([0,16.4,24],[154,20.8,1],0x3c4446);
  for(let i=-9;i<9;i++) {
    const x = (i+.5)*8;
    for(let j=0;j<4;j++) for(let k=0;k<3;k++) {
      b.box([x-2.55+1.7*j,10+k*6.4,24.6], [1.58,5.84,.35],tint(0x758586,.43+rand()*.76));
    }
    b.box([x,13.1,25],[7,.57,.5],cool);
    b.box([x,19.55,25],[7,.33,.5],cool);
    b.box([x-4,17.9,25.5],[1.28,20,3.25],stone);
  }
  b.box([72,17.9,25.5],[1.28,20,3.25],stone);
  for (const s of [-1,1]) {
    b.box([90*s,17,25],[35,29.3,6],stone);
    b.box([89*s,16.1,28],[8,19,.5],0x717876);
    for(let i=0;i<3;i++) b.box([89*s,10+i*5.7,28.4],[8,.32,.4],cool);
    b.box([89*s,16,28.4],[.31,19,.4],cool);
    for(let i=0;i<7;i++) b.box([(96+i*1.6)*s,17.4,28.1],[.29,27,.22],cool);
  }
  for(let i=0;i<42;i++) b.box([0,7.54-i*.17,28+i*.45],[53,.24,.56],0xaca29d);
  for(let i=-11;i<=11;i++) {
    b.rod([5.9*i,31,25],[5.9*i,36.4,25],.062,dark);
    b.box([5.9*i+.91,35,25],[1.82,1.3,.18],[0xcb4c32,0x34739c,0xe9c439,0xeeeeee][(i+12)%4]);
  }
  // Vertical joints and the shadow under the eaves.
  for (let h=0;h<12;h++) b.box([0,31.66+h*4.38,.17],[103,.107,.12],0xaca79e);
  for (let i=0;i<18;i++) {
    b.box([i*8-68,26.89,25.53],[6.8,.85,1.16],0x525456);
    b.box([i*8-67.16,17.5,25.02],[.1,19,.32],cool);
    b.box([i*8-66.4,17.5,25.02],[.1,19,.32],cool);
  }
  for (let i=0;i<28;i++) b.box([i*7.5-102,28.92,26.6],[.09,4.47,.11],cool);
  for (const s of [-1,1]) {
    b.box([s*72.8,18.5,28.1],[.5,24,.26],0x908f84);
    for (let i=0;i<11;i++) b.box([s*(73.9+i*.65),17.7,28.1],[.16,24,.25],cool);
  }
  const stonework=new T.MeshLambertMaterial({vertexColors:true});
  stonework.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 local;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n local=position;');
    shader.fragmentShader='varying vec3 local;\n'+shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      vec2 tile=floor(local.xy*vec2(1.2,1.5));
      float lum=fract(sin(dot(tile,vec2(7.72, 9.61)))*451.91);
      float dirt=fract(sin(floor(local.x*5.)*8.4)*345.457);
      diffuseColor.rgb*=.895+.123*lum+.067*dirt;
      diffuseColor.rgb*=1.-.32*exp(-abs(local.y-84.)*.33);
    `);
  };
  // A separate ragged trail on the lintel over each fire. Hot gas widens
  // upwards. Darkening is evaluated on masonry, never across intact glass.
  const scarring=stonework.onBeforeCompile;
  stonework.onBeforeCompile=(shader,r)=>{
    scarring(shader,r);
    shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`
      #include <alphatest_fragment>
      if(local.y>50. && abs(local.x)<26. && local.z>0. && local.z<2.3){
        float burn=0.;
        float edge=sin(local.x*4.2+1.5*sin(local.y*.95))+sin(local.x*2.5+local.y*.71);
        ${openings.map(([x,y],i)=>`{
          float h=local.y-${(y+8).toFixed(3)};
          float w=local.x-(${(x+14).toFixed(3)})-.095*h+.39*edge;
          float width=1.72+max(h,0.)*.096;
          burn=max(burn,${i===0?'.23':'.97'}*smoothstep(-2.,1.,h)*(1.-smoothstep(.42*width,width+1.7,abs(w))));
        }`).join('\n')}
        diffuseColor.rgb*=1.-burn*(.94-.04*sin(14.*local.x));
      }
    `);
  };
  b.mesh(parent,false,stonework).position.copy(facade);
}

// Layered city silhouette. The Kudrinskaya Square tower is behind the house
// to the right from this approach. The nearer bridge hides the waterline.
export function bank(scene: T.Scene) {
  const city=new Batch(), rand=random(59), street=random(775);
  city.box([0,-10,-370],[1500,4,195],0x897d68);
  city.box([0,-11,-272],[1350,6,4],0x877971);
  city.box([0,-8,-271],[1350,.55,6],0xc9c0b1);
  city.box([0,-13.9,-167],[1300,.5,209],0x6d858e);
  function block(x:number,z:number,w:number,h:number,c:number) {
    city.box([x,h/2-8,z-12],[w,h,24],c);
    city.box([x,h-8,z],[w+1.5,1.15,1.76],c);
    for(let y=-4;y<h-10;y+=3.7) for(let dx=-w/2+2; dx<w/2-1; dx+=3.3) {
      const warm=street()<.066;
      const glass=warm?0xf2c990:street()<.35?0x838782:0x4f5a68;
      city.box([x+dx,y,z],[1.66,2.27,.54],tint(glass,.43+rand()));
      if(z> -430){
        city.box([x+dx,y-1.15,z+.27],[1.86,.17,.46],tint(c,.74));
        if(street()<.33)city.box([x+dx+.48,y,z+.285],[.54,2.1,.06],tint(0xc6bca7,.5+street()*.4));
        const column=Math.round((dx+w*.5-2)/3.3);
        if(column%5===1&&y>0){
          city.box([x+dx,y-.98,z+.54],[2.82,.29,1.66],0xd5c8b5);
          city.box([x+dx,y-.52,z+1.27],[2.67,.82,.16],street()<.31?0x61757b:0x776656);
          city.box([x+dx,y-.06,z+1.27],[2.79,.11,.18],0xc5b69e);
          for(const s of [-1,1])city.box([x+dx+s*1.3,y-.51,z+.71],[.13,.89,1.2],0x9a8d7f);
        }
      }
    }
  }
  for(let i=-6;i<=6;i++) block(i*60,-500-rand()*200,61,20+rand()*45,0xb1a79b);
  block(-179,-349,82,41,0xd9bc9b);
  for(const s of [-1,1]) {
    block(-179+s*41,-345,17,44,0xcdb396);
    for(let j=0;j<9;j++) city.box([-179+s*41,j*3.65-1,-343],[6,.63,3],0x928478);
  }
  block(154,-397,72,48,0xbe846e);
  for(let j=0;j<4;j++) block(117,-676+j,78-j*15,72+j*19,0xb8a796);
  city.rod([117,123,-684],[117,173,-684],7,0x87786a,.24,8);
  for(let i=0;i<6;i++) {
    const y=125+i*5, w=7-.66*i;
    city.rod([117,y,-684],[117,y+.88,-684],w,0xb59d7d,w,8);
  }
  for(const s of [-1,1]) {
    for(let i=0;i<4;i++) {
      const x=117+s*(14+i*6),h=110-i*6;
      // Stepped side wings under the small pinnacles.
      city.box([x,(h+43)/2,-681],[6.7,h-39,22],0xb4a492);
      city.box([x,h-7,-672],[4.3,19,7],0x968074);
      city.box([x,h+2,-672],[5.2,.92,7.6],0xc4b398);
      for(let y=54;y<h-13;y+=4) {
        for(const dx of [-1.32,1.32]) city.box([x+dx,y,-669.9],[1.26,2.43,.57],0x544e49);
      }
      city.rod([x,h,-672],[x,h+12,-672],1.26,0x9c8267,.24,5);
    }
  }
  for(let i=-7;i<=7;i++) city.box([117+2*i,104,-672],[.96,29,4],0xc6b49e);
  for(let j=0;j<3;j++) {
    city.box([117,119+6*j,-682],[26-j*6,6,22-j*5],0xb5a396);
    city.box([117,121+6*j,-682],[27-j*6,.9,23-j*5],0xc6ad8d);
    for(let k=-5+j;k<=5-j;k++) city.box([117+2.15*k,118.5+6*j,-671-j*2.5],[.98,3,.7],0x605853);
    for (const s of [-1,1]) city.rod([117+(24-j*3)*s,87+j*10,-680],[117+(24-j*3)*s,114+j*9,-680],2,0xad9982,.64,4);
  }
  // Left leaf of the old CMEA building.
  for(let i=0;i<2;i++) {
    const wing=new Batch();
    wing.box([0,44,0],[45,98,14],0x607280);
    for(let j=0;j<30;j++) {
      wing.box([0,j*3.19,7],[45,.71,.4],0x9eaaaf);
      for(let k=-9;k<=9;k++){
        const light=street();
        const pane=light<.041?0xbea68a:light<.72?0x486073:0x627886;
        wing.box([k*2.12,j*3.19+1.57,7.08],[2,2.36,.17],tint(pane,.63+street()*.61));
      }
    }
    for(let k=-10;k<=10;k++)wing.box([k*2.12+1.06,44,7.25],[.116,97,.25],0xabb4b8);
    for(const s of [-1,1]) wing.box([s*22,44,.1],[3,98,15],0xc8c9c6);
    const m=wing.mesh(scene);
    m.position.set(144+42*i,0,-304);
    m.rotation.y=i===0 ? -.48:.48;
  }
  // Crowns break up at the edge, in rusty yellows, muted green, bare tips.
  const leaves=new Batch();
  const crown=paint(128,ctx=>{
    for(let i=0;i<1470;i++) {
      const a=rand()*tau,r=Math.sqrt(rand())*58;
      const x=64+r*Math.cos(a),y=64+r*Math.sin(a);
      if(r>39+13*Math.sin(5*a)+9*Math.sin(11*a))continue;
      ctx.fillStyle='rgba(255,255,255,'+(1-r/64)+')';
      ctx.fillRect(x,y,1+rand()*5,3);
    }
  });
  for(let i=0;i<75;i++){
    const x=(rand()-.5)*345;
    if(Math.abs(x+14)<31) continue;
    const z=-276-rand()*19, y=rand()*6;
    city.rod([x,-9,z],[x,y,z],.41,0x47372c,.17);
    const c=[0x707239,0x8e762d,0xad712e,0x434b29,0x67682a][i%5];
    for(let k=0;k<7;k++){
      const side=k%2?1:-1,arm=side*(1.9+street()*2.6);
      const fork:[number,number,number]=[x+arm*.5,y+street()*5,z+street()-.5];
      city.rod([x,y-4.7,z],fork,.14,0x493626,.06,5);
      for(let g=0;g<3;g++){
        const end:[number,number,number]=[fork[0]+street()*arm*.7,fork[1]+.55+street()*3,z+street()*1.7];
        city.rod(fork,end,.06,0x4c392b,.015,4);
        if(street()<.84){
          const size=.7+street()*1.78;
          leaves.add(new T.PlaneGeometry(),tint(c,.57+street()*.79),end,[size,size*1.67,1],[0,0,street()-.5]);
        }
      }
    }
    for(let j=0;j<74;j++) {
      const a=rand()*tau, r=4*rand();
      const h=rand()*7-r*.68, w=rand()*2.12+.66;
      leaves.add(new T.PlaneGeometry(),tint(c,.45+.1*h+rand()*.6),
        [x+Math.cos(a)*r,y+h,z+Math.sin(a)*r],[w,w,1],[0,0,a]);
      if(j%10===0) city.rod([x,y-4,z],[x+Math.cos(a)*r,y+h,z+Math.sin(a)*r],.07,0x372f2a,.024,4);
    }
  }
  const trees=leaves.mesh(scene,false,new T.MeshBasicMaterial({map:crown,alphaTest:.63,vertexColors:true}));
  const uv=new Float32Array(trees.geometry.attributes.position.count*2);
  for (let i=0;i<uv.length;i+=8) uv.set([0,1,1,1,0,0,1,0],i);
  trees.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
  city.mesh(scene);
}

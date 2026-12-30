import * as T from 'three';
import { dice } from '../courier/air';
import { Batch, type Point } from './work';

// The through lane moves the original cart to 5.1, 3.35 (room/index).
// Both sides, the end board, wheel tracks and chaff use that same frame.
export function shed(outside:T.Group){
  const boards=new Batch(),rnd=dice(83);
  const dye=()=>[0x69523e,0x84715a,0x654a36,0x98795b,0x685443][Math.floor(5*rnd())];
  const tones=[0x917240,0xb0995f,0x705126,0xc9aa67,0x7b683c];
  const straw=()=>tones[Math.floor(5*rnd())];
  const y=155*Math.PI/180;
  const cart=(x:number,h:number,z:number):Point=>[5.1+Math.cos(y)*x+Math.sin(y)*z,h,3.35-Math.sin(y)*x+Math.cos(y)*z];
  for(const s of [-1,1]){
    for(const x of [.596,.528]){
      boards.box(cart(s*x,1,.1),[.017,.329,2.34],0x2a2119,[0,y,0]);
      for(let j=0;j<4;j++)boards.box(cart(s*(x+(x>.55?.017:-.017)),.88+.081*j,.103),
        [.027,.071,2.329-.018*rnd()],dye(),[.002*rnd(),y,.03*rnd()]);
    }
    for(const z of [-.966,-.49,.73,1.213]){
      boards.stick(cart(.628*s,.786,z),cart(.641*s,1.19+rnd()*.052,z+.018),.032,0x4d3925,.026,6);
      for(const h of [.891,1.12])boards.oval(cart(.657*s,h,z),[.009,.013,.012],0x291e16,[0,y,0]);
    }
    boards.box(cart(s*.564,1.175,.1),[.108,.028,2.36],dye(),[0,y,0]);
    boards.stick(cart(s*.42,.794,-.2),cart(s*.396,.096,-3.038),.044,0x604833,.037);
  }
  boards.box(cart(0,1,1.282),[1.242,.342,.015],0x221a15,[0,y,0]);
  for(let j=0;j<4;j++)boards.box(cart(0,.875+.082*j,1.303),[1.217+.034*rnd(),.074,.031],dye(),[0,y,.006]);
  for(let j=0;j<10;j++)boards.box(cart((j-4.5)*.112,.867,.106),[.104,.023,2.29],dye(),[0,y,0]);
  for(let j=0;j<4;j++){
    boards.oval(cart(.116*Math.sin(4*j),.996,-.733+.465*j),[.362,.224+.12*rnd(),.311],0x685136,[.16,y,.13]);
    boards.line([cart(-.536,1.17,-.727+.45*j),cart(.04,1.275,-.673+.45*j),cart(.563,1.17,-.601+.45*j)],.012,0x99815d,9);
  }
  // Flecks of last year's chaff, left in both cart beds and below the nave.
  for(let i=0;i<282;i++){
    const x=rnd()-.5,h=1.141+.139*rnd(),z=-.88+2*rnd();
    boards.stick(cart(x,h,z),cart(x+.162*rnd(),h-.147*rnd(),z+.174*rnd()),.007,straw(),.001,3);
    if(i%2)boards.stick([5.02+z,.762,-3.093],[4.858+z,.95+.122*rnd(),-2.92],.006,straw(),.002,3);
  }
  // Hay lies in layers. The long lower ends hang clear of the stack.
  // One geometry for thatch, bent blades and the cart, also at a distance.
  const radius=[1.6,1.75,1.62,1.15,.5,0],height=[0,.6,1.8,3,3.8,4.1];
  const at=(a:number,h:number,d:number):Point=>{
    const i=T.MathUtils.clamp(height.findIndex(k=>k>h)-1,0,4);
    const r=T.MathUtils.lerp(radius[i],radius[i+1],(h-height[i])/(height[i+1]-height[i]));
    const edge=.112+.049*Math.sin(24*a+h)+.037*Math.cos(11*a-3*h)+.054*Math.cos(9.47*h+2*Math.sin(a*4));
    return [13.2+(r+edge+d)*Math.sin(a),h,10.6+(r+edge+d)*Math.cos(a)];
  };
  const g=new T.PlaneGeometry(1,1,79,56),p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setXYZ(i,...at(2*Math.PI*(i%80)/79,4.099*(1-Math.floor(i/80)/56),rnd()*.083));
  g.computeVertexNormals();boards.add(g,0x786136);
  for(let j=0;j<1470;j++){
    const a=rnd()*6.284,h=.077+3.99*rnd();
    const from=at(a,h,-.035);
    const to=at(a+.103*rnd()-.053,Math.max(.013,h-.097-.49*rnd()),.264*rnd());
    boards.stick(from,to,j%5?.016:.063,straw(),.004,4);
    if(j%7===0)boards.stick([to[0],.019,to[2]],[to[0]-rnd(),.017,to[2]+.51*rnd()],.016,straw(),.003,3);
  }
  boards.finish(outside,new T.MeshStandardMaterial({vertexColors:true,roughness:.98,side:T.DoubleSide}),false);
}

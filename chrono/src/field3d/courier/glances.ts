import * as T from 'three';
import { STUFF } from '../room/cloth';
import { KIND } from '../room/skeleton';
import { ease } from './way';

// Work on this actor's instance of P-17. Its iris, whites, lashes, age
// relief and corneal highlight are all the original shared geometry.
export function expression(body:T.Mesh, id:string, scale:number) {
  const head=body.children.find(c=>c.name==='Лицо вблизи') as T.Mesh|undefined;
  const veteran=id==='old', helper=id==='helping', woman=id==='yard-at-dawn';
  const glance={value:new T.Vector2()};
  if(!head)return glance;
  const a=head.geometry.attributes,p=a.position,ink=a.color;
  const lid=(i:number)=>(a.aSkin.getX(i)>>8)===KIND.lid;
  let eyes=0,y=0,gap=0;
  for(let i=0;i<p.count;i++) {
    if(!lid(i))continue;
    const value=ink.getX(i);
    // The white of the eye stays in its socket. Mark only the pupil,
    // iris and glint in the otherwise unused second lid coordinate.
    if(value<.086||value>.8)a.aSkin.setY(i,1);
    y+=p.getY(i);gap+=Math.abs(p.getX(i));eyes++;
  }
  if(!eyes)return glance;
  const mid=y/eyes;
  gap/=eyes;
  const colour=new T.Color(),grey=new T.Color(.32,.285,.234),ash=new T.Color(.118,.102,.086);
  const ochre=new T.Color(.178,.14,.083);
  for(let i=0;i<p.count;i++) {
    const x=p.getX(i)/scale,dy=(p.getY(i)-mid)/scale,z=p.getZ(i);
    const fiber=a.aStuff.getX(i);
    if(lid(i))continue;
    const dx=Math.abs(x)-gap/scale;
    const socket=Math.exp(-((dx/.021)**2+(dy/.011)**2));
    if(z<0&&socket>.001&&fiber===STUFF.skin){
      p.setY(i,p.getY(i)+socket*(.0007+dy*.53));
    }
    if(!veteran)continue;
    colour.fromBufferAttribute(ink,i);
    const grit=.5+.5*Math.sin(1721*x+78*Math.cos(893*dy+z*922));
    if(fiber===STUFF.hair){
      const silver=.26+.47*ease(.035,.074,Math.abs(x))+.16*grit;
      colour.lerp(grey,silver);
    }else if(fiber===STUFF.skin && a.skinW?.getX(i)>.04){
      const age=a.skinW.getY(i);
      a.skinW.setY(i,age>1.5?2.98:.98);
      const shadow=ease(-.029,-.062,dy)*(1-ease(-.092,-.131,dy));
      const cheek=1-ease(-.031,-.009,z);
      const crease=Math.max(0,Math.cos(576*(dy+.004*Math.cos(x*53))))**5;
      const forehead=ease(.016,.032,dy)*(1-ease(.057,.069,dy));
      colour.lerp(ash,shadow*cheek*(.37+.53*grit));
      colour.multiplyScalar(1-.31*crease*forehead-.2*socket-.08*grit);
    }
    ink.setXYZ(i,colour.r,colour.g,colour.b);
  }
  const g=body.geometry.attributes;
  for(let i=0;i<g.position.count;i++) {
    const kind=g.aSkin.getX(i)>>8;
    const x=g.position.getX(i)/scale,y=g.position.getY(i)/scale,z=g.position.getZ(i)/scale;
    const texture=g.aStuff.getX(i);
    const rough=.5+.28*Math.sin(108*x+26*z+9*Math.cos(y*42))+.22*Math.sin(590*z+311*x-227*y);
    if((woman||helper)&&kind===KIND.hat){
      if(helper&&y>1.62)g.position.setY(i,g.position.getY(i)+.011*ease(1.62,1.687,y));
      if(woman){
        // A folded edge over the brow and down the cheek to the knot.
        const brow=ease(1.59,1.65,y);
        const line=1.627+.008*Math.cos(26*x)+.027*x;
        const along=z+.079-.035*ease(1.48,1.56,y)+.016*x;
        const fold=Math.sin(128*along+6.1*y-15*x);
        const stripe=(1-brow)*along+brow*(y-line);
        const border=ease(.013,.004,Math.abs(stripe-.012))*ease(.061,-.025,z);
        const knot=ease(1.46,1.424,y)*ease(-.07,-.087,z);
        const tip=knot*ease(1.399,1.375,y);
        colour.setHex(0xc8b694).lerp(ochre,.67*border+.37*tip);
        colour.multiplyScalar((.68+.39*rough)*(.91+.14*fold));
        const drape=ease(1.716,1.61,y)*ease(1.43,1.49,y);
        g.position.setX(i,scale*x*(1+drape*(.087+.034*fold)));
        g.position.setZ(i,scale*(z-.006*brow+.002*fold-.007*knot));
        g.color.setXYZ(i,colour.r,colour.g,colour.b);
      }
    }
    if(veteran && (texture===STUFF.wool||texture===STUFF.linen)){
      colour.fromBufferAttribute(g.color,i);
      const dust=.09+.24*rough+.12*ease(.9,.23,y);
      colour.lerp(ochre,dust);
      colour.multiplyScalar(.7+.31*rough);
      g.color.setXYZ(i,colour.r,colour.g,colour.b);
    }
  }
  return glance;
}

export function blink(t:number,offset:number) {
  // Stagger the closing, brief hold and the slower opening of the lids.
  const phase=(t+offset)%4.73;
  return ease(0,.073,phase)*(1-ease(.088,.217,phase));
}

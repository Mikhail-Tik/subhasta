import * as T from 'three';
import { STUFF, FOLD } from '../room/cloth';
import { KIND } from '../room/skeleton';
import { ease } from './way';

// Work on this actor's instance of P-17. Its iris, whites, lashes, age
// relief and corneal highlight are all the original shared geometry.
export function expression(body:T.Mesh, id:string, scale:number) {
  const head=body.children.find(c=>c.name==='Лицо вблизи') as T.Mesh|undefined;
  const veteran=id==='old', helper=id==='helping', woman=id==='yard-at-dawn';
  const pivot=new T.Vector4(0,0,0,0);
  const glance={value:new T.Vector2(),pivot};
  const visitor=id==='call'||helper||woman||id==='path'||id==='clear'||id==='nearWheel'||id==='farWheel';
  if(!head)return glance;
  const a=head.geometry.attributes,p=a.position,ink=a.color;
  const lid=(i:number)=>(a.aSkin.getX(i)>>8)===KIND.lid;
  // The irises are caps on the whites, separated by a few hundredths
  // of a millimetre. Rotate both about the centre of each eye. Translating
  // the cap alone used to sink half the pupil into the white.
  const extent=new T.Box3(), point=new T.Vector3();
  // On the recipient's face the aperture is below the centre of the
  // globe. Seat it under the lid, particularly for the elevated view.
  const forward=scale*(helper?.00212:visitor?.00076:0);
  const down=helper?.00228*scale:0;
  for(let i=0;i<p.count;i++) {
    if(!lid(i))continue;
    point.set(Math.abs(p.getX(i)),p.getY(i),p.getZ(i));
    extent.expandByPoint(point);
    a.aSkin.setY(i,1);
    if(visitor) {
      const light=ink.getX(i);
      const k=light>.78?1.58:light>.16?1.14:.81;
      ink.setXYZ(i,light*k,ink.getY(i)*k,ink.getZ(i)*k);
      p.setY(i,p.getY(i)-down);
      p.setZ(i,p.getZ(i)-forward);
    }
  }
  if(extent.isEmpty())return glance;
  extent.getCenter(point);
  const gap=point.x, mid=point.y, radius=(extent.max.y-extent.min.y)*.5;
  pivot.set(gap,mid-down,point.z-forward,1/Math.max(.009,radius));
  const colour=new T.Color(),grey=new T.Color(.32,.285,.234),ash=new T.Color(.118,.102,.086);
  const ochre=new T.Color(.178,.14,.083);
  for(let i=0;i<p.count;i++) {
    const x=p.getX(i)/scale,dy=(p.getY(i)-mid)/scale,z=p.getZ(i);
    const fiber=a.aStuff.getX(i);
    if(lid(i))continue;
    const dx=Math.abs(x)-gap/scale;
    if(woman&&z<-.035){
      // Relax the default raised lip corners for the woman tying her
      // bundle. Move the cheek, jaw and lip together, keeping the seam.
      const corner=Math.exp(-(((Math.abs(x)-.023)/.013)**2+((dy+.058)/.016)**2));
      const furrow=Math.exp(-(((Math.abs(x)-.016)/.012)**2+((dy-.016)/.007)**2));
      p.setY(i,p.getY(i)+scale*(.0017*furrow-.0065*corner));
    }
    const socket=Math.exp(-((dx/.021)**2+(dy/.011)**2));
    if(z<0&&socket>.001&&fiber===STUFF.skin){
      // The closed lid is tucked just inside the globe. Test its
      // radius, not UVs, so duplicated edges move by the same amount.
      const inner=(dx*scale)**2+(dy*scale)**2+(z-point.z)**2 < (.975*radius)**2;
      if(visitor&&inner) {
        p.setY(i,p.getY(i)-down);
        p.setZ(i,z-forward);
      } else {
        const open=helper?.0015+dy*.24+.0011*Math.tanh(344*(dy+.003))
          :woman?.00027+dy*.16+.00039*Math.tanh(460*dy)
          :visitor?.00088+dy*.69+.00096*Math.tanh(460*dy):.0007+dy*.53;
        p.setY(i,p.getY(i)+socket*open);
      }
    }
    if(visitor&&fiber===STUFF.skin){
      const temple=ease(.043,.077,Math.abs(x));
      const under=dy+.012-.19*dx;
      const fold=Math.exp(-((dx/.017)**2+(under/.0025)**2));
      const brow=Math.exp(-((dx/.021)**2+((dy-.012)/.005)**2));
      const cheek=Math.exp(-((dx/.025)**2+((dy+.029)/.017)**2));
      const stubble=woman?0:ease(-.032,-.067,dy)*ease(-.093,-.068,dy);
      const soot=.5+.31*Math.sin(821*x+13*Math.cos(z*385))+.19*Math.sin(782*dy+593*x);
      const tone=.958-.22*brow-.19*fold-.19*socket-.24*stubble*soot-.11*temple
        -(woman?.09*soot+.075*cheek+.12*fold:0);
      ink.setXYZ(i,ink.getX(i)*tone,ink.getY(i)*(tone-.086*cheek),ink.getZ(i)*(tone-.05*cheek));
    }
    if(visitor&&fiber===STUFF.hair&&Math.abs(dx)<.027&&dy>.004&&dy<.027&&z<0) {
      // Bright daylight picks out every separate eyebrow hair.
      colour.fromBufferAttribute(ink,i).lerp(ash,.42);
      ink.setXYZ(i,colour.r,colour.g,colour.b);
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
    if((woman||helper||id==='call')&&kind===KIND.hat){
      if((helper||id==='call')&&y>1.62)g.position.setY(i,g.position.getY(i)+.011*ease(1.62,1.687,y));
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
    const arm=g.aSkin.getX(i)&15;
    if(visitor&&!woman&&(arm===4||arm===7)&&y<.994){
      // The cuff, braid and inner sleeve share one axis at the wrist.
      // Leave leather, fingers and palm in the original hand socket.
      const snug=.31*ease(.979,.831,y);
      g.position.setX(i,scale*(x-(x-Math.sign(x)*.23)*snug));
      g.position.setZ(i,scale*(z-(z+.005)*snug));
    }
    if(visitor && !woman && texture===STUFF.wool && y>.82 && y<1.47){
      // Reduce the balloon of the sleeve cap, preserving the shoulder
      // strap and the shirt underneath. Creases taper off below the cuff.
      const shoulder=g.aStuff.getY(i)===FOLD.sleeve&&y>1.071;
      const place=ease(1.06,1.32,y)*ease(1.45,1.39,y);
      const band=shoulder?place:0;
      const crease=Math.sin(117*y+16*x-51*z+2*Math.sin(46*z+23*x));
      const gather=ease(.911,1.078,y)*ease(1.34,1.139,y);
      const fold=gather*(.57*crease+.43*Math.sin(149*y-17*x+23*z));
      if(shoulder) {
        const fit=.13*band-.033*fold;
        g.position.setX(i,scale*(x-(x-Math.sign(x)*.193)*fit));
        g.position.setZ(i,scale*z*(1-fit));
      }
      const shade=.924+.138*rough+.09*fold-.116*band;
      colour.fromBufferAttribute(g.color,i).multiplyScalar(shade);
      if(arm!==2)colour.lerp(ochre,.082*rough*rough);
      g.color.setXYZ(i,colour.r,colour.g,colour.b);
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

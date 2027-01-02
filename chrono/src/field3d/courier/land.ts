import { litter } from './litter';
import { foliage, forestAir, sprays } from './sprays';
import { pocket } from './pocket';
import { sectors } from './sectors';
import { canopy } from './shade';
import { centre, deckHeight, ease, onDeck, relief, roadOffset, spur } from './way';
import type { Wardrobe } from './skins';
import * as T from 'three';
import { atmosphere, dice, world, type Air } from './air';

export function rise(x: number, z: number) {
  if (x >= 60) return relief(x, z);
  const d = Math.hypot(x, z);
  const original = T.MathUtils.smoothstep(d, 6, 39) * (1.5 * Math.sin(.181 * x + .02 * z) + .86 * Math.sin(z * .125) - 3.4)
    + T.MathUtils.smoothstep(d, 52, 190) * (4 + 3 * Math.sin(x * .04 + z * .083));
  if (x < 26) return original;
  return T.MathUtils.lerp(original, relief(x, z), ease(26, 60, x));
}
export function surfaceHeight(x: number, z: number) {
  if (x > 60) return onDeck(x, roadOffset(x, z)) ? deckHeight : relief(x, z);
  const track = Math.abs(x - .8 - .5 * Math.sin(.64 * z) + .08 * z + .032 * Math.sin(z * 2));
  const cut = Math.exp(-(((track - .455) * 11) ** 2));
  const lip = Math.exp(-(((track - .552) * 16) ** 2));
  const y = (.009 * lip - .018 * cut) * (1 - T.MathUtils.smoothstep(Math.abs(z), 6, 21));
  return rise(x, z) + y;
}

const divisions = 244;
const ground = (v: number) => v * (.013 + .987 * (v / 250) ** 2);
const grid = Array.from({ length: divisions + 1 }, (_, i) => ground((i / divisions - .5) * 500));

// Match the two triangles of the rendered plane, even on the coarse
// downhill cells beyond the camp. Only used while placing scenery.
export function floorAt(x: number, z: number) {
  if (x > 37) return surfaceHeight(x, z);
  const cell = (v: number) => T.MathUtils.clamp(grid.findIndex(p => p >= v) - 1, 0, divisions - 1);
  const i = cell(x), j = cell(z), a = grid[i], b = grid[i + 1], c = grid[j], d = grid[j + 1];
  const u = (x - a) / (b - a), v = (z - c) / (d - c);
  const l = surfaceHeight(a, d), r = surfaceHeight(b, c);
  return u + v < 1
    ? (1 - u - v) * surfaceHeight(a, c) + u * r + v * l
    : (u + v - 1) * surfaceHeight(b, d) + (1 - u) * l + (1 - v) * r;
}

export function land(u: Air, maps: Wardrobe['maps']) {
  const groundMaterial = new T.ShaderMaterial({
    uniforms: {
      ...u, bedding: {value:litter()}, cover: { value: canopy(woodland) }, soil: { value: maps.earth }, soilNR: { value: maps['earth-NR'] }, soilHeight: { value: maps['earth-H'] },
      straw: { value: maps.thatch }, strawNR: { value: maps['thatch-NR'] }, strawHeight: { value: maps['thatch-H'] }
    }, vertexShader: world, fragmentShader: atmosphere + /* glsl */ `
    uniform sampler2D cover, bedding;
    uniform vec4 mountFrame, riderFrame;
    uniform vec3 prints[4];
    // Soft projection onto the actual ground. The four contacts stay under
    // the feet, even when the saddle rises or pivots above a planted hoof.
    float segment(vec2 p,vec2 a,vec2 b,float width){
      vec2 d=b-a;
      float h=clamp(dot(p-a,d)/max(dot(d,d),.00001),0.,1.);
      return 1.-smoothstep(.34*width,width+.115,length(p-a-d*h));
    }
    float shadow(vec2 p, vec2 at, vec2 size){
      vec2 d=(p-at)/size;
      return exp(-dot(d,d));
    }
    uniform sampler2D soil, soilNR, soilHeight, straw, strawNR, strawHeight;
    float square(float x){ return x*x; }
    float hoof(vec2 at,float offset) {
      // Alternate left and right. Hind shoes partly overprint the fore,
      // with a distinct open heel. A boot crossing the trace erases the rim.
      float row=floor(at.y/1.49+offset), r=n(vec2(row*9.1,offset*17.1));
      vec2 p=vec2(at.x-.116*sign(offset)-.044*sin(row*1.66),
                  1.49*(fract(at.y/1.49+offset)-.5)+.22*(r-.5));
      p.x+=.053*sin(row*2.8)+p.y*.48*(r-.5);
      float variance=n(vec2(71.4*row,offset*381.));
      p.x+=p.y*(variance-.5)*.56;
      p*=.86+.32*variance;
      float d=length(p/vec2(.069,.079));
      float second=length((p-vec2(.027*sign(offset),.056+.12*r))/vec2(.061,.076));
      float shoe=exp(-square((d-.88)*5.3))*(1.-smoothstep(.014,.053,p.y));
      float hind=exp(-square((second-.9)*6.2))*(1.-smoothstep(.081,.147,p.y-.12*r));
      float trampled=smoothstep(.13,.59,n(at*vec2(8.,4.)+row));
      return (.19*exp(-d*d)+.34*shoe+.29*hind-.117*exp(-square((d-1.2)*4.)))
        *trampled*smoothstep(.035,.54,r)*(.39+.73*variance);
    }
    void main(){
      float dist=distance(cameraPosition,pos);
      vec3 farCrop=vec3(0.);
      // The exposed earth, ruts and stubble must survive the view
      // back from the height. Keep the riding budget outside the glass.
      float detailRange=dist/(1.+1.02*glass);
      if(detailRange>58.){
        vec2 rolling=pos.xz*.04;
        float crops=.48*n(rolling)+.32*n(rolling*2.)+.2*n(rolling*5.);
        farCrop=mix(vec3(.105,.114,.077),vec3(.325,.282,.147),crops);
        if(detailRange>92.){paint(air(farCrop,pos));return;}
      }
      vec2 p=pos.xz;
      float a=billow(p*.97);
      float path=p.x-.8-.50*sin(p.y*.64)+.08*p.y;
      // The small track empties onto a much wider, trodden surface.
      // Use the same bearing as the axles and both files of foot.
      float crossRoad=p.y+.19*p.x+16.28;
      float way=smoothstep(23.,57.,p.x);
      float exitRoad=smoothstep(-1.,9.,p.x)*(1.-smoothstep(83.,130.,p.x));
      float drift=way*(.34*sin(p.x*.11)+.11*sin(p.x*.61));
      float branch=2.+24.15*smoothstep(67.,132.,p.x)*(1.-smoothstep(138.,203.,p.x));
      float stair=abs(crossRoad-branch)+16.*(1.-smoothstep(63.,69.,p.x)+smoothstep(202.,207.,p.x));
      float yard=2.03+9.37*smoothstep(589.,637.,p.x)*(1.-smoothstep(640.,664.,p.x));
      float dust=abs(crossRoad-yard)+16.*(1.-smoothstep(584.,589.,p.x)+smoothstep(664.,668.,p.x));
      stair=min(stair,dust);
      float merge=abs(crossRoad+2.6+.48*max(0.,965.-p.x));
      float fork=min(stair+.35,merge-1.28);
      path=mix(path,crossRoad-1.88-drift,way);
      float broad=abs(crossRoad+1.13+.32*(a-.5)) - way*(1.21+.5*billow(.39*p)+drift);
      broad=min(broad,2.09+fork);
      float crossing=1.-smoothstep(3.15,3.84,broad);
      float road=min(abs(path+.46*(a-.5)),max(0.,broad-2.54));
      float gritMask=billow(p*vec2(5.3,3.4));
      // Cart tyre centres in road.ts are ±0.66 m from the axle centre.
      // Convert the oblique z offset to the perpendicular of the road.
      float alongRoad=crossRoad*inversesqrt(1.+.19*.19);
      float axle=alongRoad-1.58+.105*sin(p.x*.42)+.16*(a-.5)+.067*(gritMask-.5);
      float groove=abs(axle)-.66;
      float runner=abs(groove);
      float secondRun=smoothstep(.43,.71,n(vec2(p.x*.28,axle)));
      float split=abs(groove-.187-.063*(a-.5))+.21*(1.-secondRun);
      runner=min(runner,split);
      float worn=billow(vec2(p.x*.95,crossRoad*2.31));
      road=mix(road,max(0.,abs(crossRoad+1.13)-3.92+.75*(a-.5)+.35*(gritMask-.5)),exitRoad);
      float rut=abs(abs(path+.032*sin(p.y*2.)+.085*(a-.5)+.047*(gritMask-.5))-.455-.021*sin(p.y*5.));
      float wheel=abs(abs(alongRoad+.062*(a-.5)+.018*sin(p.x*3.))-.66);
      rut=min(rut,wheel);
      if(way>.5){
        float other=abs(abs(crossRoad-1.99+.36*drift+.09*(a-.5))-.64);
        rut=min(rut,min(other,abs(merge-.69)));
        rut=min(rut,abs(stair-.37)*1.6);
      }
      rut=mix(rut,min(runner,wheel+.068+.19*(worn-.46)),exitRoad);
      float broken=.39+.61*smoothstep(.22,.71,billow(p*2.1));
      broken*=mix(1.,smoothstep(.17,.44,worn+.18*(gritMask-.5)),exitRoad);
      float width=mix(.068,.126+.057*(gritMask-.5)+.031*(worn-.5),exitRoad);
      float furrow=exp(-square(rut/width))*broken;
      float verge=smoothstep(.62,1.27,road+.07*billow(6.*p));
      vec2 uv=p*vec2(.56,.51)+a*.067;
      vec2 lush=p*.69-a*.041;
      vec3 field=texture2D(straw,lush).rgb;
      vec3 banked=texture2D(strawNR,lush).rgb;
      float turf=texture2D(strawHeight,lush).r;
      vec3 dirt=texture2D(soil,uv).rgb;
      float h=texture2D(soilHeight,uv).r;
      vec3 map=texture2D(soilNR,uv).rgb;
      float grit=texture2D(soilHeight,p*2.27).r;
      float dry=.8*(h-.5)+.19*(grit-.5);
      float stamp=(hoof(vec2(path,p.y),.28)+hoof(vec2(path,p.y),-.16))*(1.-verge)*(1.-exitRoad);
      if(crossing>.01)stamp+=crossing*(hoof(vec2(crossRoad,-p.x),.19)+hoof(vec2(crossRoad,-p.x),-.23));
      stamp+=exitRoad*(hoof(vec2(axle-.08,-p.x),.32)+hoof(vec2(axle-.08,-p.x),-.18));
      vec3 v=normalize(pos-cameraPosition);
      vec3 mixed=mix(map,banked,verge);
      vec3 N=normalize(vec3((mixed.x-.5)*.84,1.,(mixed.y-.5)*.84));
      vec3 c=mix((dirt*vec3(.38,.388,.405)+vec3(.04,.042,.045))*(.87+.26*h),
                 field*vec3(.25,.29,.221)*(.65+.52*turf)+vec3(.034,.044,.041),verge);
      c*=(.52+.57*a+.41*dot(N,normalize(vec3(-.1,.46,-1.))))*(1.-.26*furrow-.77*stamp);
      float edge=exp(-square((rut-width*1.36-.05*(gritMask-.5))*17.))*broken;
      float lumps=smoothstep(.48,.79,n(p*15.)+.37*dry)*edge;
      c+=.015*edge*(.7+dry);
      // Reconstruct the centimetre relief of the cut and the displaced
      // soil. Derivatives are in world metres, never in screen pixels.
      vec2 px=dFdx(p), py=dFdy(p);
      float chips=texture2D(soilHeight,p*3.43+a*.08).r;
      float lipHeight=.014*edge+.025*lumps-.023*furrow-.023*stamp+.038*dry+.021*gritMask+.006*chips;
      float det=px.x*py.y-px.y*py.x;
      vec2 slope=(vec2(py.y,-py.x)*dFdx(lipHeight)+vec2(-px.y,px.x)*dFdy(lipHeight))
        *sign(det)/max(.0000001,abs(det));
      vec3 face=normalize(N-vec3(slope.x,0.,slope.y));
      float light=max(0.,dot(face,sun()));
      float clod=smoothstep(.57,.81,gritMask+.57*dry);
      float ridges=smoothstep(.1,.62,light)*(.49+.51*gritMask);
      float pressed=broken*(1.-smoothstep(.078,.17,runner));
      vec3 loam=(vec3(.143,.116,.097)+vec3(.114,.077,.036)*a)
        *(.73+.67*dry+.72*(gritMask-.45)+.36*clod);
      loam=mix(loam,c,.51)*(.73+.41*chips+.28*(worn-.43));
      loam*=.78+.28*a+.18*gritMask;
      loam*=1.-.22*furrow-.075*pressed-.54*stamp;
      loam=mix(loam,vec3(.265,.221,.178)*(.72+.62*chips),.42*furrow);
      loam+=vec3(.078,.046,.016)*lumps*(.39+light);
      loam+=vec3(.159,.119,.064)*ridges*(.55+.85*clod)+vec3(.094,.061,.029)*edge*(.62+chips);
      loam+=vec3(.053,.064,.071)*furrow*(.42+.68*worn);
      c=mix(c,loam,(1.-verge)*exitRoad);
      // The cut banks slope into the tracks. Pool boundaries are level,
      // the clumps of soil at the waterline break up the reflected sky.
      float hollow=.605*furrow+way*(.47*smoothstep(.53,.71,billow(vec2(p.x*.17,crossRoad*.84)))+.14*furrow)+1.03*shadow(p,vec2(.618,-.28),vec2(.41,.79))+
        1.02*shadow(p,vec2(1.31,1.62),vec2(.54,.93))+.99*shadow(p,vec2(.55,-2.74),vec2(.37,.79));
      float basin=hollow-.54*dry+.47*billow(p*vec2(2.2,1.2))+.23*gritMask+.21*a-.42*stamp;
      float trench=billow(vec2(.329*p.x,.73*crossRoad));
      basin+=way*(.89*(trench-.61)+.34*(billow(p*vec2(.55,1.31))-.53));
      // Only low stretches hold water. Leave a collar of darker soil.
      float lowSpot=billow(vec2(p.x*.43,crossRoad*1.67));
      float waterLine=.067+.85*lowSpot+.18*furrow+.16*gritMask-.46*dry
        -.47*smoothstep(.04,.52,runner)+.23*smoothstep(.41,.73,trench);
      float pits=1.68*(n(vec2(p.x*.72,crossRoad*1.59))-.55)+.23*(a-.5);
      waterLine+=.138*furrow+.48*smoothstep(.25,.59,pits)*(1.-smoothstep(.03,.51,runner));
      waterLine-=.24*smoothstep(.26,.61,n(vec2(p.x*.21,axle)));
      basin=mix(basin,waterLine,exitRoad);
      float wet=smoothstep(.65,.91,basin)*(1.-verge);
      float pool=smoothstep(.977,1.036,basin)*(1.-verge);
      c*=1.-.24*wet;
      if (road<1.05){
        // Only water sees the clouds. Break the grazing reflection with
        // the upstream lip of each rut and the grains that stand above it.
        float lip=smoothstep(.16,.61,gritMask+.23*dry);
        vec3 ripple=vec3(.017*dry,0.,.025*(a-.5))*lip;
        vec3 ray=reflect(v,normalize(mix(N,vec3(0.,1.,0.),.966)+ripple));
        float fresnel=.055+.84*pow(max(0.,1.-abs(v.y)),4.);
        float openSky=smoothstep(.009,.179,ray.y+.078*lip);
        vec3 reflection=overcast(ray);
        vec3 clouds=reflection*(.48+.36*lip);
        vec3 sky=mix(vec3(.139,.138,.12),clouds,openSky);
        float sheen=pow(max(0.,dot(reflect(v,N),sun())),29.);
        c+=wet*vec3(.19,.114,.069)*sheen+.021*wet*(1.-mixed.b);
        float treeline=smoothstep(.02,.23,ray.y+.13*(n(ray.xz*48.)-.6));
        vec3 clean=mix(vec3(.106,.099,.085),reflection,treeline);
        float glare=pow(max(0.,dot(ray,sun())),48.);
        vec3 mirrored=mix(sky,clean+vec3(.81,.42,.13)*glare,exitRoad);
        c=mix(c,mirrored,pool*mix(fresnel*(.43+.45*lip),.58+.34*fresnel,exitRoad));
        c+=vec3(.43,.17,.033)*pow(max(0.,dot(normalize(vec3(2.8,.36,-2.)-pos),ray)),72.)*wet;
      }
      c+=vec3(.78,.32,.093)*(1.+(dry-.18)*.45)/(1.+1.76*dot(p-vec2(2.8,-2.),p-vec2(2.8,-2.)));
      if(p.y < -7.){
        vec2 d=p-vec2(-6.,-12.);
        vec2 e=p-vec2(5.4,-14.);
        float r2=min(dot(d,d),dot(e,e));
        c+=vec3(.697,.282,.058)*(.73+.53*h)/(1.+1.91*r2)*(1.-smoothstep(6.,20.,r2));
        c*=1.-.82*shadow(p,vec2(-5.14,-12.55),vec2(.46,.39))-.76*shadow(p,vec2(3.95,-12.94),vec2(.52,.48));
        // Three men on their feet about the lower fires. Dark under the
        // soles, and a long soft shade on the side away from the flames.
        c*=1.-.8*shadow(p,vec2(7.52,-14.81),vec2(.4,.34))-.77*shadow(p,vec2(5.48,-10.58),vec2(.38,.35));
        c*=1.-.77*shadow(p,vec2(3.08,-9.3),vec2(.38,.34));
        c*=1.-.46*segment(p,vec2(7.6,-14.84),vec2(9.35,-15.5),.2);
        c*=1.-.3*segment(p,vec2(5.48,-10.5),vec2(5.53,-8.8),.2);
      }
      c*=1.-.73*shadow(p,vec2(2.,-2.6),vec2(.55,.45))-.8*shadow(p,vec2(3.85,-2.15),vec2(.41,.3));
      c*=1.-.74*shadow(p,vec2(1.91,.57),vec2(.25,.34))-.36*shadow(p,vec2(1.88,.94),vec2(.2,.17));
      if(riderFrame.z<=0. && distance(mountFrame.xy,vec2(-1.15,.0))<.001){
        c*=1.-.71*shadow(p,vec2(-1.15,0.),vec2(1.06,.56));
        c*=1.-.73*shadow(p,vec2(-.75,.72),vec2(.45,.35));
        c*=1.-.72*shadow(p,vec2(-1.78,-.12),vec2(.19,.34))-.82*shadow(p,vec2(-.60,.14),vec2(.19,.37));
        c*=1.-.76*shadow(p,vec2(-1.92,.01),vec2(.165,.22))-.75*shadow(p,vec2(-1.55,-.22),vec2(.18,.19));
        c*=1.-.83*shadow(p,vec2(-.49,.274),vec2(.164,.164))-.82*shadow(p,vec2(-.68,-.058),vec2(.17,.17));
      }else{
        vec2 q=p-mountFrame.xy;
        if(dot(q,q)<144.){
          vec2 front=-mountFrame.zw;
          vec2 side=vec2(-front.y,front.x);
          vec2 local=vec2(dot(q,side),dot(q,front));
          c*=1.-.67*shadow(local,vec2(0.),vec2(.51,1.06));
          c*=1.-.73*(1.-riderFrame.z)*shadow(p,riderFrame.xy,vec2(.42,.34));
          vec2 projection=-sun().xz/max(.235,sun().y);
          float shade=segment(q,projection-.67*front,projection+.7*front,.43);
          shade=max(shade,segment(q,projection+.5*front,projection*1.64+1.23*front,.235));
          for(int i=0;i<4;i++){
            vec2 foot=prints[i].xy;
            c*=1.-.83*(1.-prints[i].z)*shadow(p,foot,vec2(.15,.17));
            shade=max(shade,segment(q,foot-mountFrame.xy,projection+(i<2?.53:-.62)*front,.086)*(1.-prints[i].z*.6));
          }
          vec2 seat=riderFrame.xy-mountFrame.xy;
          vec2 shoulder=seat+projection*(1.43+.61*riderFrame.z)+riderFrame.w*front;
          shade=max(shade,segment(q,seat+projection*(.7+.74*riderFrame.z),shoulder,.245));
          shade=max(shade,segment(q,shoulder,shoulder+.32*projection,.148));
          shade=max(shade,segment(q,shoulder,shoulder+.51*front-.28*projection,.095));
          c*=1.-.55*shade;
        }
      }
      if(p.y > -10.){
        float charred=shadow(p,vec2(3.27,-7.12),vec2(1.53,1.23))
          +shadow(p,vec2(-5.84,-4.),vec2(1.81,1.52))
          +shadow(p,vec2(5.91,7.9),vec2(1.58,1.29));
        c*=1.-charred*(.43+.54*gritMask);
      }
      c*=1.-.61*shadow(p,vec2(3.51,-4.6),vec2(.48,.33))-.7*shadow(p,vec2(2.39,-2.4),vec2(.38,.32));
      c*=1.-.79*shadow(p,vec2(2.46,-.43),vec2(.55,.48))-.64*shadow(p,vec2(1.78,.11),vec2(.39,.36));
      c*=1.-.74*shadow(p,vec2(1.405,.375),vec2(.27,.23))-.61*shadow(p,vec2(-.164,-1.14),vec2(.22,.23));
      if(way>0.){
        float crop=billow(p*vec2(.085,.14));
        vec3 stubble=vec3(.248,.201,.103)*(.51+.8*turf);
        float harvested=smoothstep(.31,.69,crop+sin(p.x*.017+p.y*.029)*.12);
        c=mix(c,stubble,way*verge*harvested*.74);
        float bank=abs(crossRoad+1.1);
        vec2 uvShade=(vec2(p.x,crossRoad)*3.5+vec2(.5,192.5))/vec2(4096.,384.);
        float shade=texture2D(cover,uvShade).r;
        float dapple=billow(p*vec2(.72,1.64)+vec2(time*.139,0.));
        // Near the exit the same shadow is applied once, below, after
        // roadside straw replaces the soil. Do not blacken the mud twice.
        float lit=1.-shade*(.32+.51*dapple)*(1.-exitRoad);
        c*=lit;
        float sunbreak=smoothstep(.32,.69,crop+.11*dapple);
        c*=vec3(.87,.96,1.13)+vec3(.53,.273,.051)*sunbreak;
        c+=vec3(.064,.043,.016)*sunbreak*(.44+.56*day)*lit;
        c*=1.-.19*billow(p*.039);
        float trackshade=1.-smoothstep(.19,.7,abs(crossRoad-branch));
        c*=1.-.26*trackshade*smoothstep(65.,86.,p.x)*(1.-smoothstep(182.,208.,p.x));
        vec2 coals=p-vec2(134.5,-11.45);
        c+=vec3(.71,.284,.065)*(.63+.53*h)/(1.+2.8*dot(coals,coals));
        c*=1.-way*.25*smoothstep(3.7,6.,bank)*smoothstep(.5,.76,billow(.24*p));
        c*=1.-.21*way*smoothstep(.38,.62,crop);
        vec2 v=p-vec2(133.,-13.55);
        c*=1.-.57*exp(-dot(v,v)*2.3);
        if(abs(p.x-463.)<12.) c*=.59+.41*smoothstep(3.,11.,abs(p.x-463.));
      }
      if(exitRoad>0. && verge>.0){
        vec2 farm=vec2(p.x+.36*p.y,p.y-.29*p.x);
        float parcel=farm.y+.63*sin(farm.x*.14)+.38*a;
        float hedge=smoothstep(.36,.5,abs(fract(parcel/9.)-.5));
        float cut=smoothstep(.25,.76,n(vec2(parcel*.089,.73)));
        cut*=smoothstep(4.7,12.2,abs(crossRoad+1.13));
        float rows=.5+.5*sin(19.*parcel+1.3*gritMask);
        vec3 pasture=mix(vec3(.102,.106,.064),vec3(.249,.176,.085),cut);
        pasture*=.62+.74*a+.33*dry+.12*rows-.27*hedge;
        pasture*=.48+.56*turf+.51*gritMask+.26*billow(p*2.);
        // Crushed straw against the edge, furrows in the stubble.
        float specks=n(vec2(farm.x*19.,farm.y*46.)+gritMask*3.);
        pasture+=vec3(.142,.092,.036)*smoothstep(.56,.84,specks+.11*a);
        vec2 groundUV=vec2(p.x-.14*p.y,p.y+.14*p.x);
        vec3 stems=texture2D(bedding,groundUV*.74).rgb;
        vec3 strawBits=texture2D(bedding,vec2(-p.y,p.x)*1.17).rgb;
        float trampled=1.-smoothstep(.08,.93,verge);
        vec3 bed=(.76*stems+.24*strawBits)*vec3(.37,.34,.27);
        bed=mix(bed,loam,.69*smoothstep(.42,.73,gritMask+.28*a-.42*verge));
        bed*=.68+.56*gritMask+.33*dry+.15*hedge;
        bed+=vec3(.042,.034,.023)*trampled;
        float nearBank=(1.-smoothstep(6.,17.,dist));
        pasture=mix(pasture,bed,nearBank);
        c=mix(c,pasture,exitRoad*verge*(.74+.26*nearBank));
      }
      if(exitRoad>.0){
        vec2 atlas=(vec2(p.x,crossRoad)*3.5+vec2(.5,192.5))/vec2(4096.,384.);
        float shelter=texture2D(cover,atlas).r;
        float gaps=billow(p*vec2(.72,1.64)+vec2(time*.139,0.));
        float shade=exitRoad*shelter*(.57+.21*gritMask+.23*gaps);
        c*=vec3(1.)-vec3(.93,.86,.74)*shade;
      }
      // Occlusion and cast shadows at the descent. Warm shafts reach
      // the space between the lanes, the wheels cut across them.
      if(p.x>998.){
        vec2 road=vec2(p.x,crossRoad);
        float wagons=shadow(road,vec2(1005.,4.2),vec2(2.3,1.24))
          +shadow(road,vec2(1025.48,4.24),vec2(2.72,1.36))
          +shadow(road,vec2(1033.5,4.1),vec2(2.3,1.23))
          +shadow(road,vec2(1045.4,1.5),vec2(2.41,1.21))
          +shadow(road,vec2(1047.56,4.54),vec2(2.69,1.26))
          +shadow(road,vec2(1051.62,-1.25),vec2(2.37,1.19));
        float bars=.17+.36*smoothstep(-.03,.35,sin(.527*p.x+.76*crossRoad+.1*a));
        c*=1.-.58*min(1.,wagons);
        c*=1.-bars*smoothstep(3.67,9.14,abs(crossRoad));
        c*=1.-.282*segment(road,vec2(1045.,1.38),vec2(1041.,3.12),.83);
      }
      vec2 yardSoil=vec2(p.x-638.,crossRoad-13.5);
      c*=1.-.35*exp(-dot(yardSoil,yardSoil)*.15);
      c*=1.-.69*exp(-square(yardSoil.x*.87)-square((yardSoil.y+.49)*2.1));
      if (p.x>78.&&p.x<181.) {
        float weeds=.15*billow(p*.32);
        c*=1.-weeds;
      }
      paint(air(mix(c,farCrop,smoothstep(58.,92.,detailRange)),pos));
    }`});
  const group = new T.Group();
  const strip = (xs: number[]) => {
    const g = new T.PlaneGeometry(1, 1, xs.length - 1, divisions).rotateX(-Math.PI / 2);
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = xs[i % xs.length], j = Math.floor(i / xs.length), d = 500 * (j / divisions - .5);
      const z = T.MathUtils.lerp(grid[j], centre(x) + d * (.11 + .89 * (d/250)**2), ease(38, 70, x));
      p.setXYZ(i, x, x > 38 ? rise(x, z) : surfaceHeight(x, z), z);
    }
    g.computeBoundingSphere();
    g.computeBoundingBox();
    const mesh=new T.Mesh(g,groundMaterial);
    mesh.matrixAutoUpdate=false;
    // The road winds through strips. Distant strips use the same edge
    // vertices and a coarser interior, with no cracks along their banks.
    if (xs.length===81) {
      const distant:number[]=[], local:number[]=[];
      const n=xs.length;
      for(let row=0;row<divisions;row++)for(let i=0;i<80;i+=4){
        const v=row*n+i;
        distant.push(v,v+n,v+4,v+n,v+n+4,v+4);
      }
      // Keep every row at both seams. Beyond the verge space samples
      // more widely along the road, preserving the exact hoof contacts.
      // Stitch the fine lane to the hillside by sharing every endpoint.
      // Long triangles across a skipped midpoint can open a slit of sky.
      const spacing=(row:number)=>Math.abs(row-divisions*.5)<35 ? 1 : 4;
      for(let row=0;row<divisions;row++){
        const next=spacing(row), below=spacing(row+1);
        let a=0, b=0;
        while(a<80 || b<80){
          const top=row*n+a, bottom=(row+1)*n+b;
          if(a<80 && (b===80 || a+next<=b+below)){
            local.push(top,bottom,top+next);
            a+=next;
          } else {
            local.push(top,bottom,bottom+below);
            b+=below;
          }
        }
      }
      mesh.userData={near:new T.Uint16BufferAttribute(local,1),far:new T.Uint16BufferAttribute(distant,1)};
    }
    else mesh.userData.select=sectors(g,5);
    group.add(mesh);
  };
  // Equal edge samples on neighbouring strips, including the old camp grid.
  const first = grid.filter(x => x < 38);
  strip([...first, 38]);
  for (let x = 38; x < 1438; x += 50)
    strip(Array.from({ length: 81 }, (_, i) => x + i * .625));
  return group;
}

// Staggered wood edges. Each crown is cut through by gaps of several sizes.
function forest() {
  const rnd = dice(37);
  const trees = [];
  for (let i = 0; i < 1750; i++) {
    const z = -25 - rnd() * 160, x = (rnd() - .5) * (-z * 2 + 25);
    if (Math.abs(x + z * .31) < 18 && z > -80 || Math.sin(x * .085 + z * .07) > .24) continue;
    const h = (2 + 6 * rnd()) * (1 + .28 * Math.sin(x * .5)), w = h * (.22 + rnd() * .27), y = rise(x, z) - .5;
    trees.push({ x, y, z, h, w });
  }
  for (let i = 0; i < 640; i++) {
    const a = -2.09 + 4.18 * rnd(), d = 19 + 85 * rnd() ** 1.7;
    const x = d * Math.sin(a), z = d * Math.cos(a);
    if (Math.cos(a * 11) > .41 && d < 36) continue;
    const h = 3 + 6 * rnd(), w = h * (.19 + .16 * rnd());
    trees.push({ x, y: rise(x, z) - .5, z, h, w });
  }
  for (const tree of trees) {
    if (tree.x>36 && tree.x<73 && tree.z>-20 && tree.z<-2) {
      tree.z+=25;
      tree.y=rise(tree.x,tree.z)-.5;
    }
    if (tree.x > 48 && tree.z > centre(tree.x) && tree.z - centre(tree.x) < 44 &&
        (tree.x < 166 || Math.abs(tree.z - centre(tree.x) - spur(tree.x)) < 3)) {
      tree.z += 46; tree.y = rise(tree.x,tree.z) - .5;
    }
    if (Math.abs(tree.z + .19 * tree.x + 17.5) < 4.85) {
      tree.z -= 10;
      tree.y = rise(tree.x, tree.z) - .5;
    }
  }
  return trees;
}
export const woodland = forest();
export function needsTrunk(x:number,z:number) {
  const d=z-centre(x);
  return Math.hypot(x-9,z+11)<62 ||
    x>-41 && x<355 && (Math.abs(d-2)<42 || x<215&&Math.abs(d-spur(x))<42);
}

// Solid groups of leaves around the forks, with space between them.
// Keep their noise in world space when the viewer turns in the saddle.
function crowns(u: Air) {
  const rnd = dice(271812), clumps: number[] = [];
  for (const { x, y, z, w, h } of woodland) {
    const near = Math.hypot(x - 9, z + 11) < 62;
    const count = near ? 15 : 7;
    for (let i = 0; i < count; i++) {
      const a = z + i * 2.4 + (rnd() - .5) * .53;
      const t = (i + rnd()) / count;
      const r = w * (.28 + .33 * rnd()) * (1 - .71 * t * t);
      const width = w * (.24 + .207 * rnd()) * (near ? 1 : 1.16);
      clumps.push(x + r * Math.cos(a)+.08*h*Math.sin(z*17.)*(.44+.46*t), y + h * (.44 + .46 * t), z + r * Math.sin(a),
        width, h * (.087 + .098 * rnd()), width * (.76 + rnd() * .51));
    }
  }
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', (pocket ? new T.OctahedronGeometry(1.08) : new T.IcosahedronGeometry(1)).attributes.position);
  const source=new Float32Array(clumps);
  const data = new T.InstancedInterleavedBuffer(source.slice(), 6).setUsage(T.DynamicDrawUsage);
  g.setAttribute('origin', new T.InterleavedBufferAttribute(data, 3, 0));
  g.setAttribute('spread', new T.InterleavedBufferAttribute(data, 3, 3));
  g.instanceCount = clumps.length / 6;
  const mesh = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...u, shoot: { value: sprays() } }, vertexShader: /* glsl */ `
      attribute vec3 origin, spread;
      varying vec3 pos, branch, toward;
      void main(){
        branch=position;
        pos=origin+position*spread;
        toward=(cameraPosition-pos)/max(spread,vec3(.00001));
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader: atmosphere + forestAir + foliage + /* glsl */ `
      varying vec3 branch, toward;
      void main(){
        // Use two intersecting planes for the texture of each cluster. A single
        // oblique projection smears into lines along the viewing ray.
        vec2 p=vec2(pos.z+.23*pos.x,pos.y-.17*pos.x);
        vec2 second=vec2(pos.x-.36*pos.z,pos.y+.51*pos.z);
        float leaves=.38*n(p*3.1)+.33*n(second*7.)+.29*textureLod(grain,p*31./256.,.37).g;
        vec3 outward=normalize(branch);
        float lit=dot(outward,sun());
        // Thin out twigs at a grazing angle, before the polygon edge.
        float rim=1.-smoothstep(.21,.77,dot(outward,normalize(toward)));
        float stipple=textureLod(grain,p*19./256.,.23).b;
        float gap=.24*n(second*4.)+.39*stipple+.37*textureLod(grain,(second*31.+31.)/256.,.42).r;
        float density=.45*leaves+.55*gap;
        vec3 green=mix(vec3(.046,.063,.044),vec3(.189,.205,.097),
          clamp(.23+.52*lit+.34*leaves+.17*branch.y,0.,1.));
        float translucent=smoothstep(.2,.94,dot(normalize(pos-cameraPosition),sun()));
        green*=.47+.83*leaves;
        green+=vec3(.37,.228,.042)*max(0.,lit+.27*rim+.34*translucent)*(.3+.77*stipple);
        green=spray(green,outward,pos,.0,rim,density);
        paint(throughWood(green));
      }`,
  }));
  mesh.frustumCulled = false;
  // Off-screen trees used to submit every cluster. The sphere encloses
  // an entire crown tuft including its shader-cut gaps.
  const bound=new T.Sphere();
  function select(view:T.Frustum){
    let size=0;
    for(let i=0;i<source.length;i+=6){
      bound.center.fromArray(source,i);
      bound.radius=Math.max(source[i+3],source[i+4],source[i+5]);
      if(!view.intersectsSphere(bound))continue;
      for(let j=0;j<6;j++)data.array[size++]=source[i+j];
    }
    g.instanceCount=size/6;
    mesh.visible=size>0;
    data.clearUpdateRanges();
    if(size){data.addUpdateRange(0,size);data.needsUpdate=true}
  }
  return Object.assign(mesh,{select});
}

export function wood(u: Air) {
  const vertices: number[] = [], uv: number[] = [], idx: number[] = [], radii: number[] = [];
  // Nearby silhouettes need a trunk with real thickness. A narrow strip
  // on the crown's plane disappeared edge-on, especially against the fog.
  const trunks: number[] = [], rings: number[] = [];
  for (const {x, y, z, w, h} of woodland) {
    // A radial distance from the camp alone leaves crowns suspended
    // when the rider reaches them. Include both moving viewpoints.
    if (needsTrunk(x,z)) {
      // Taper into the crown. Short forks split below it at different
      // heights, so the visible side of the trunk never ends in a cut.
      const width = .022 + .032 * w;
      const lean = .08 * h * Math.sin(z*17.);
      const offset = (t:number) => lean*t+.08*Math.sin(11*t+x);
      const ring = (t: number, radius: number, dx = 0, dz = 0, start = false) => {
        const base = trunks.length / 3;
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3;
          trunks.push(x + offset(t) + dx + radius * Math.cos(a),
            y + h * t, z + dz + radius * Math.sin(a));
          if (start) continue;
          const p = base + i, q = base + (i + 1) % 6;
          rings.push(p - 6, p, q - 6, q - 6, p, q);
        }
      };
      ring(0, width * 1.3, 0, 0, true);
      ring(.18, width);
      ring(.4, width * .63);
      ring(.58, width * .32);
      ring(.77, width*.16);
      ring(.91, .003);
      if(x>8 && x<56 && z>centre(x)-16 && z<centre(x)+20){
        for(let i=0;i<5;i++){
          const a=x*2.+i*2.39, t=.19+.055*i;
          const dx=.27*w*Math.cos(a), dz=.27*w*Math.sin(a);
          ring(t,width*.17,0,0,true);
          ring(t+.046,width*.093,dx,dz);
          ring(t+.061+.025*Math.sin(z+i),.001,dx*1.37,dz*1.47);
        }
      }
      for (let i = 0; i < 3; i++) {
        const a = z + i * 2.4, t = .32 + i * .061 + .041 * Math.sin(x + i);
        const dx = w * .45 * Math.cos(a), dz = w * .45 * Math.sin(a);
        ring(t, width * .38, 0, 0, true);
        ring(t + .106, width * .22, dx * .62, dz * .62);
        ring(t + .269, .003, dx, dz);
      }
    }
    const j = vertices.length / 3;
    vertices.push(x - w, y, z, x + w, y, z, x - w, y + h, z, x + w, y + h, z);
    uv.push(-1, 0, 1, 0, -1, 1, 1, 1);
    radii.push(w, w, w, w);
    idx.push(j, j + 1, j + 2, j + 2, j + 1, j + 3);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('extent', new T.Float32BufferAttribute(radii, 1));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const wood = new T.Mesh(geo, new T.ShaderMaterial({
    uniforms: u, side: T.DoubleSide,
    // Keep the seed in grove space. An oblique look down the road
    // must not turn the distant trees into a row of thin edge-on strips.
    vertexShader: /* glsl */ `
      attribute float extent;
      varying vec3 pos, seed;
      varying vec2 coord;
      void main(){
        coord=uv;
        seed=position;
        pos=position;
        pos.x-=extent*uv.x;
        vec2 toEye=cameraPosition.xz-pos.xz;
        vec2 right=vec2(toEye.y,-toEye.x)/max(.01,length(toEye));
        pos.xz+=right*extent*uv.x;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader: atmosphere + forestAir + /* glsl */ `
    varying vec2 coord;
    varying vec3 seed;
    void main(){
      float shade=billow(seed.xy*2.+seed.z);
      float r=length(vec2(coord.x*1.12,(coord.y-.59)*2.4));
      if(sin(seed.z*147.)>.22)r=abs(coord.x)*1.14+abs(coord.y-.25)*.93+.09*sin(coord.y*45.);
      float farTree=smoothstep(38.,62.,distance(cameraPosition,pos));
      r+=1.2*(1.-farTree);
      bool trunk=abs(coord.x)<.038*(1.-coord.y)*farTree;
      if(!trunk && (r+1.27*shade>1.12 || shade>.54 || n(seed.xy*8.+seed.z)>.81))discard;
      paint(throughWood(vec3(.048,.074,.085)+shade*.107));
    }`}));
  const stems = new T.BufferGeometry();
  stems.setAttribute('position', new T.Float32BufferAttribute(trunks, 3)); stems.setIndex(rings);
  wood.add(new T.Mesh(stems, new T.ShaderMaterial({
    uniforms: u, vertexShader: world, fragmentShader: atmosphere + /* glsl */ `
      void main(){
        float furrow=n(vec2(dot(pos.xz,vec2(25.,18.)),pos.y*2.4));
        float scale=n(vec2(dot(pos.xz,vec2(11.,18.)),pos.y*47.));
        float peel=smoothstep(.26,.43,scale*.6+furrow*.21+.19*n(pos.xy*22.));
        vec3 bark=mix(vec3(.074,.054,.039),vec3(.41,.392,.335),peel*smoothstep(.2,.68,n(pos.xz*.62)));
        vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));
        paint(air(bark*(.49+.47*furrow)*(.46+vec3(1.42,.93,.38)*max(0.,dot(N,sun()))),pos));
      }`,
  })));
  const leaves=crowns(u), trunksInFrame=sectors(stems,18);
  wood.add(leaves);
  return Object.assign(wood,{select(view:T.Frustum){
    leaves.select(view);
    wood.children[0].visible=trunksInFrame(view);
  }});
}

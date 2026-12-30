import{Ct as e,Dt as t,Ft as n,Mt as r,Nn as i,Nt as a,Ot as o,Pn as s,dt as c,ft as l,in as u,jt as d,kt as f,mt as p,un as m,vt as h}from"./timemachine-rXexwV2_.js";import{B as g,Cn as _,F as v,Gt as y,K as b,Kt as x,Mt as S,Nt as C,P as w,Pt as T,Q as E,Sn as D,St as O,U as k,Ut as A,Xt as j,_ as M,dn as ee,en as N,et as te,gt as ne,ht as re,jt as ie,kt as P,l as ae,p as oe,qt as F,rn as I,tn as L,un as se,wn as ce,xt as le,yt as ue,z as de}from"./three-D7M2QiQq.js";import{r as R}from"./timeshapes-BvDTO3cV.js";import{D as fe,l as z,t as B,y as pe}from"./geometry-D3cODCA5.js";import{n as me,t as he}from"./GLTFLoader-D0qgtgG_.js";var ge=[[`asleep`,1.98,-2.76,.76,1.69,.99,`cap`,6642512,10062192],[`warm`,3.85,-2.15,-1.39,1.725,.93,`bare`,2703411,11575169],[`watch`,3.53,-4.63,-.35,1.81,1.06,`shako`,6510667,8549989],[`mend`,3.95,-12.94,2.36,1.63,.97,`cap`,5852994,9535852],[`call`,3.08,-9.3,-1.94,1.784,1.03,`bare`,2702900,11509378],[`shoulder`,7.52,-14.81,-1.45,1.67,1.09,`shako`,5852222,9930348],[`listen`,5.48,-10.58,.28,1.742,.95,`shako`,2308912,10063223],[`stoop`,-5.14,-12.55,-1.06,1.701,1.07,`cap`,5590337,10325618]];function V(e){return()=>(e=Math.imul(e,1664525)+1013904223>>>0)/4294967296}function _e(e){let t=V(1812),n=new Uint8Array(262144);for(let e=0;e<n.length;e++)n[e]=t()*256;let r=new ue(n,256,256);return r.wrapS=r.wrapT=D,r.generateMipmaps=!0,r.minFilter=ee,r.magFilter=se,r.needsUpdate=!0,{time:e,grain:{value:r},opening:{value:-.08},mountFrame:{value:new j},riderFrame:{value:new j},prints:{value:Array.from({length:4},()=>new N)}}}var H=`
 uniform sampler2D grain;
 uniform float time, opening;
 varying vec3 pos;
 float n(vec2 p){ return texture2D(grain, (p+.5)/256.).r; }
 float billow(vec2 p){
 mat2 spin = mat2(1.67,1.21,-1.21,1.67);
 float a = n(p)*.51;
 p = spin*p; a += n(p)*.26;
 p = spin*p; a += n(p)*.13;
 p = spin*p; return a+n(p)*.07+n(spin*p)*.03;
 }
 float dawn(vec3 ray){ return exp(-length(ray.xz-vec2(opening,-.96))*3.8); }
 vec3 bank(vec3 ray){ return vec3(.47,.57,.69)+dawn(ray)*vec3(.46,.224,.095); }
 vec3 overcast(vec3 ray){
 float h=max(.001,ray.y), east=dawn(ray);
 vec2 p=ray.xz/(h+.095)*1.35-vec2(time*.009,0.);
 float cloud=billow(p+2.*billow(p*.54));
 float deck=billow(p*2.+vec2(31.,0.));
 float slit=exp(-abs(h-.083+.038*(deck-.5))*22.);
 vec3 tint=mix(bank(ray),vec3(.17,.252,.398),1.-exp(-h*4.2));
 tint+=vec3(.45,.26,.115)*slit*east;
 float heavy=smoothstep(.23,.68,cloud*.74+deck*.26+h*.35);
 vec3 lead=vec3(.093,.136,.203)+.23*deck+.073*cloud+east*slit*vec3(.47,.22,.14);
 return mix(tint,lead,heavy*smoothstep(.02,.16,h)*.92);
 }
 vec3 air(vec3 c,vec3 p){
 vec3 d = p-cameraPosition; float r=length(d);
 vec2 q = p.xz*vec2(.11,.22)-vec2(.07*time,0.);
 float top = -.6+3.2*n(q*.4)+n(q)-.4*n(q*3.);
 float low = 1.-smoothstep(-1.6,1.8,p.y-top);
 float haze = r*.010 + max(0.,r-7.)*.026*low;
 return mix(c,bank(normalize(d))*(.68+.31*smoothstep(0.,120.,r)),1.-exp(-haze));
 }
 void paint(vec3 c){
 gl_FragColor=vec4(pow(max(c,vec3(.001)),vec3(2.2)),1.);
 #include <colorspace_fragment>
 }
`,ve=`
 varying vec3 pos;
 void main(){
 pos=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }
`;function ye(e){let t=new v({uniforms:e,side:1,depthWrite:!1,vertexShader:ve,fragmentShader:H+`
 void main(){
 vec3 ray=normalize(pos-cameraPosition);
 paint(overcast(ray));
 }`}),n=new O(new g(410,32,20),t);return n.renderOrder=9,n}function U(e,t){let n=Math.hypot(e,t);return I.smoothstep(n,6,39)*(1.5*Math.sin(.181*e+.02*t)+.86*Math.sin(t*.125)-3.4)+I.smoothstep(n,52,190)*(4+3*Math.sin(e*.04+t*.083))}function W(e,t){let n=Math.abs(e-.8-.5*Math.sin(.64*t)+.08*t+.032*Math.sin(t*2)),r=Math.exp(-(((n-.455)*11)**2)),i=(.009*Math.exp(-(((n-.552)*16)**2))-.018*r)*(1-I.smoothstep(Math.abs(t),6,21));return U(e,t)+i}var be=244,xe=e=>e*(.013+.987*(e/250)**2),Se=Array.from({length:245},(e,t)=>xe((t/be-.5)*500));function Ce(e,t){let n=e=>I.clamp(Se.findIndex(t=>t>=e)-1,0,243),r=n(e),i=n(t),a=Se[r],o=Se[r+1],s=Se[i],c=Se[i+1],l=(e-a)/(o-a),u=(t-s)/(c-s),d=W(a,c),f=W(o,s);return l+u<1?(1-l-u)*W(a,s)+l*f+u*d:(l+u-1)*W(o,c)+(1-l)*d+(1-u)*f}function we(e,t){let n=new k(500,500,be,be).rotateX(-Math.PI/2),r=n.getAttribute(`position`);for(let e=0;e<r.count;e++){let t=xe(r.getX(e)),n=xe(r.getZ(e));r.setXYZ(e,t,W(t,n),n)}return new O(n,new v({uniforms:{...e,soil:{value:t.earth},soilNR:{value:t[`earth-NR`]},soilHeight:{value:t[`earth-H`]},straw:{value:t.thatch},strawNR:{value:t[`thatch-NR`]},strawHeight:{value:t[`thatch-H`]}},vertexShader:ve,fragmentShader:H+`
 uniform vec4 mountFrame, riderFrame;
 uniform vec3 prints[4];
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
 float row=floor(at.y/.86+offset);
 vec2 p=vec2(at.x-.124*sign(offset)-.055*sin(row*1.72+2.*offset),
 .86*(fract(at.y/.86+offset)-.5));
 p.x+=p.y*.18;
 float d=length(p/vec2(.059,.068));
 float shoe=exp(-square((d-.88)*5.))*(1.-smoothstep(.022,.05,p.y));
 return (.13*exp(-d*d)+.6*shoe-.19*exp(-square((d-1.18)*4.)));
 }
 void main(){
 vec2 p=pos.xz;
 float a=billow(p*.97);
 float path=p.x-.8-.50*sin(p.y*.64)+.08*p.y;
 float crossRoad=p.y+.19*p.x+16.28;
 float broad=abs(crossRoad+1.13+.32*(a-.5));
 float crossing=1.-smoothstep(3.15,3.84,broad);
 float road=min(abs(path+.46*(a-.5)),max(0.,broad-2.54));
 float gritMask=billow(p*vec2(5.3,3.4));
 float rut=abs(abs(path+.032*sin(p.y*2.)+.085*(a-.5)+.047*(gritMask-.5))-.455-.021*sin(p.y*5.));
 float wheel=abs(abs(crossRoad+.09*(a-.5)+.031*sin(p.x*3.))-.67);
 rut=min(rut,wheel);
 float broken=.39+.61*smoothstep(.22,.71,billow(p*2.1));
 float furrow=exp(-square(rut*(11.+7.*gritMask)))*broken;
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
 float stamp=(hoof(vec2(path,p.y),.28)+hoof(vec2(path,p.y),-.16))*(1.-verge);
 if(crossing>.01)stamp+=crossing*(hoof(vec2(crossRoad,-p.x),.19)+hoof(vec2(crossRoad,-p.x),-.23));
 vec3 v=normalize(pos-cameraPosition);
 vec3 mixed=mix(map,banked,verge);
 vec3 N=normalize(vec3((mixed.x-.5)*.84,1.,(mixed.y-.5)*.84));
 vec3 c=mix((dirt*vec3(.38,.388,.405)+vec3(.04,.042,.045))*(.87+.26*h),
 field*vec3(.25,.29,.221)*(.65+.52*turf)+vec3(.034,.044,.041),verge);
 c*=(.52+.57*a+.41*dot(N,normalize(vec3(-.1,.46,-1.))))*(1.-.26*furrow-.77*stamp);
 float edge=exp(-square((rut-.083)*42.));
 c+=.015*edge*(.7+dry);
 float hollow=.605*furrow+1.03*shadow(p,vec2(.618,-.28),vec2(.41,.79))+
 1.02*shadow(p,vec2(1.31,1.62),vec2(.54,.93))+.99*shadow(p,vec2(.55,-2.74),vec2(.37,.79));
 float basin=hollow-.54*dry+.47*billow(p*vec2(2.2,1.2))+.23*gritMask+.21*a-.42*stamp;
 float wet=smoothstep(.65,.91,basin)*(1.-verge);
 float pool=smoothstep(.964,1.121,basin)*(1.-verge);
 c*=1.-.32*wet;
 if (road<1.05){
 vec3 ray=reflect(v,normalize(mix(N,vec3(0.,1.,0.),.978)));
 float grazing=pow(1.-max(0.,-v.y),2.4);
 vec3 sky=overcast(ray);
 c+=vec3(.026,.043,.063)*(1.-mixed.b*.68)*(.4+wet)*max(0.,1.+v.y);
 c=mix(c,sky*(.59+grazing*.34)+vec3(.012,.004,.0),pool*.91);
 c+=vec3(.43,.17,.033)*pow(max(0.,dot(normalize(vec3(2.8,.36,-2.)-pos),ray)),72.)*wet;
 }
 c+=vec3(.78,.32,.093)*(1.+(dry-.18)*.45)/(1.+1.76*dot(p-vec2(2.8,-2.),p-vec2(2.8,-2.)));
 if(p.y < -7.){
 vec2 d=p-vec2(-6.,-12.);
 vec2 e=p-vec2(5.4,-14.);
 float r2=min(dot(d,d),dot(e,e));
 c+=vec3(.697,.282,.058)*(.73+.53*h)/(1.+1.91*r2)*(1.-smoothstep(6.,20.,r2));
 c*=1.-.82*shadow(p,vec2(-5.14,-12.55),vec2(.46,.39))-.76*shadow(p,vec2(3.95,-12.94),vec2(.52,.48));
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
 if(dot(q,q)<36.){
 vec2 front=-mountFrame.zw;
 vec2 side=vec2(-front.y,front.x);
 vec2 local=vec2(dot(q,side),dot(q,front));
 c*=1.-.67*shadow(local,vec2(0.),vec2(.51,1.06));
 c*=1.-.73*(1.-riderFrame.z)*shadow(p,riderFrame.xy,vec2(.42,.34));
 vec2 projection=vec2(.83,-1.36);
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
 paint(air(c,pos));
 }`}))}function Te(){let e=V(37),t=[];for(let n=0;n<1750;n++){let n=-25-e()*160,r=(e()-.5)*(-n*2+25);if(Math.abs(r+n*.31)<18&&n>-80||Math.sin(r*.085+n*.07)>.24)continue;let i=(2+6*e())*(1+.28*Math.sin(r*.5)),a=i*(.22+e()*.27),o=U(r,n)-.5;t.push({x:r,y:o,z:n,h:i,w:a})}for(let n=0;n<640;n++){let n=-2.09+4.18*e(),r=19+85*e()**1.7,i=r*Math.sin(n),a=r*Math.cos(n);if(Math.cos(n*11)>.41&&r<36)continue;let o=3+6*e(),s=o*(.19+.16*e());t.push({x:i,y:U(i,a)-.5,z:a,h:o,w:s})}for(let e of t)Math.abs(e.z+.19*e.x+17.5)<4.85&&(e.z-=10,e.y=U(e.x,e.z)-.5);return t}var Ee=Te();function De(e){let t=V(271812),n=[];for(let{x:e,y:r,z:i,w:a,h:o}of Ee){let s=Math.hypot(e-9,i+11)<62,c=s?13:4;for(let l=0;l<c;l++){let u=i+l*2.4+(t()-.5)*.53,d=(l+t())/c,f=a*(.28+.33*t())*(1-.71*d*d),p=a*(.24+.207*t())*(s?1:1.16);n.push(e+f*Math.cos(u),r+o*(.44+.46*d),i+f*Math.sin(u),p,o*(.087+.098*t()),p*(.76+t()*.51))}}let r=new oe;r.setAttribute(`position`,new b(1).attributes.position);let i=new ae(new Float32Array(n),6);r.setAttribute(`origin`,new P(i,3,0)),r.setAttribute(`spread`,new P(i,3,3)),r.instanceCount=n.length/6;let a=new O(r,new v({uniforms:e,vertexShader:`
 attribute vec3 origin, spread;
 varying vec3 pos, branch, toward;
 void main(){
 branch=position;
 pos=origin+position*spread;
 toward=(cameraPosition-pos)/spread;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,fragmentShader:H+`
 varying vec3 branch, toward;
 void main(){
 vec2 p=pos.xy+pos.z*vec2(.71,-.43);
 float leaves=.42*n(p*2.7)+.36*n(p*9.)+.22*textureLod(grain,p*31./256.,0.).g;
 vec3 outward=normalize(branch);
 float sun=dot(outward,vec3(-.48,.57,-.66));
 float rim=1.-smoothstep(.21,.77,dot(outward,normalize(toward)));
 if(leaves<.285+.48*rim)discard;
 vec3 green=mix(vec3(.033,.05,.063),vec3(.148,.181,.151),
 clamp(.23+.42*sun+.34*leaves+.17*branch.y,0.,1.));
 paint(air(green,pos));
 }`}));return a.frustumCulled=!1,a}function Oe(e){let t=[],n=[],r=[],i=[],a=[],o=[];for(let{x:e,y:s,z:c,w:l,h:u}of Ee){if(Math.hypot(e-9,c+11)<62){let t=.064+.051*l,n=(t,n,r=0,i=0,l=!1)=>{let d=a.length/3;for(let f=0;f<6;f++){let p=f*Math.PI/3;if(a.push(e+.145*t*Math.sin(e)+r+n*Math.cos(p),s+u*t,c+i+n*Math.sin(p)),l)continue;let m=d+f,h=d+(f+1)%6;o.push(m-6,m,h-6,h-6,m,h)}};n(0,t*1.3,0,0,!0),n(.18,t),n(.4,t*.63),n(.58,t*.32),n(.77,.003);for(let r=0;r<3;r++){let i=c+r*2.4,a=.32+r*.061+.041*Math.sin(e+r),o=l*.45*Math.cos(i),s=l*.45*Math.sin(i);n(a,t*.38,0,0,!0),n(a+.106,t*.22,o*.62,s*.62),n(a+.269,.003,o,s)}}let d=t.length/3;t.push(e-l,s,c,e+l,s,c,e-l,s+u,c,e+l,s+u,c),n.push(-1,0,1,0,-1,1,1,1),i.push(l,l,l,l),r.push(d,d+1,d+2,d+2,d+1,d+3)}let s=new ie;s.setAttribute(`position`,new T(t,3)),s.setAttribute(`extent`,new T(i,1)),s.setAttribute(`uv`,new T(n,2)),s.setIndex(r);let c=new O(s,new v({uniforms:e,side:2,vertexShader:`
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
 }`,fragmentShader:H+`
 varying vec2 coord;
 varying vec3 seed;
 void main(){
 float shade=billow(seed.xy*2.+seed.z);
 float r=length(vec2(coord.x*1.12,(coord.y-.59)*2.4));
 bool trunk=abs(coord.x)<.06*(1.-coord.y);
 if(!trunk && (r+1.19*shade>1.25 || shade>.63))discard;
 paint(air(vec3(.048,.074,.085)+shade*.107,pos));
 }`})),l=new ie;return l.setAttribute(`position`,new T(a,3)),l.setIndex(o),c.add(new O(l,new v({uniforms:e,vertexShader:ve,fragmentShader:H+`
 void main(){
 float furrow=n(vec2(dot(pos.xz,vec2(25.,18.)),pos.y*2.4));
 paint(air(vec3(.08,.069,.061)*(.57+.65*furrow),pos));
 }`}))),c.add(De(e)),c}function ke(e,t,n,r,i,a){let[,o,s]=ge.find(([e])=>e===t);return{id:e,who:t,speaker:n,when:r,delay:i,at:[o,W(o,s)+a,s]}}var Ae=[ke(`make-way`,`watch`,`Часовой у ближнего огня`,`Когда убрал ствол с пути`,.67,1.64),ke(`by-the-birch`,`stoop`,`Солдат у берёзы`,`Приподнял голову на топот`,.54,1.52),ke(`calling-out`,`call`,`Ищущий своих у дальнего огня`,`Вновь подносит ладонь ко рту после проезда`,1.35,1.63)];function je(e){let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)}function Me([e,t,n,r]){return{job:e,x:t,z:n,yaw:r,reach:{asleep:0,watch:4.05,stoop:3.37,warm:3.03,mend:2.74,call:4.5,shoulder:2.24,listen:3.67}[e],delay:{asleep:0,watch:.08,stoop:.17,warm:.26,mend:.38,call:.11,shoulder:.32,listen:.05}[e],rise:{asleep:1,watch:.57,stoop:.59,warm:.96,mend:.73,call:.41,shoulder:.59,listen:.68}[e],value:0,turn:0,since:-1,last:-1,strength:0,cue:Ae.find(t=>t.who===e),voiceAt:-1}}var Ne=class{people=ge.map(Me);step(e,t,n,r){for(let i=0;i<this.people.length;i++){let a=this.people[i];if(a.job===`asleep`)continue;let o=t-a.x,s=n-a.z,c=a.reach+.42*r,l=o*o+s*s;if(r>.62&&l<c*c){a.since<0&&(a.since=e,a.strength=0,a.cue&&(a.voiceAt=e+a.cue.delay));let t=Math.atan2(o,s)-a.yaw;a.turn+=.05*(Math.min(1.4,Math.max(-1.4,Math.atan2(Math.sin(t),Math.cos(t))))-a.turn),a.strength=Math.max(a.strength,Math.min(1,.55+r*.087+.48*(1-Math.sqrt(l)/c))),a.last=e}if(a.since<0)continue;let u=je((e-a.last-1.3)/1.58);a.value=je((e-a.since-a.delay)/(a.rise*(1.19-a.strength*.36)))*(1-u)*a.strength,u===1&&(a.since=-1,a.turn=0)}}},Pe=V(2708),G=Array.from({length:53},(e,t)=>({x:t%28*1.75-23+Pe()*.65,z:(t<28?0:1.2)+Pe()*.4,h:.91+.14*Pe(),turn:(Pe()-.5)*.35})),Fe=(e,t=0)=>e-52*Math.floor((e-t+26)/52),Ie=(e,t)=>t+16.28+.19*e,K=G.length,Le=.83,Re=[-.63,.63,1.96,2.99],ze={lag:0,side:0,angle:0,pace:1,signal:0},Be=e=>e<K?e:K+4*(e-K),Ve=e=>e<K?G[e].x:-.32+(e-K)*13,He=e=>e<K?-3.24+G[e].z:0,Ue=e=>{let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)},We=(e,t)=>Math.min(t,Math.max(-t,e)),Ge=e=>Math.cos(e)-.19*Math.sin(e),Ke=e=>-Math.sin(e)-.19*Math.cos(e);function qe(e,t,n,r,i){let a=-16.28-.19*n+He(t)+r;if(t<K)e[t][0]=n,e[t][1]=a;else{let r=Ge(i),o=Ke(i);for(let i=0;i<4;i++){let s=e[Be(t)+i];s[0]=n+Re[i]*r,s[1]=a+Re[i]*o}}}function Je(){let e=[];for(let t of G)e.push([0,0,.34,!0]);for(let t=0;t<4;t++)for(let t of[.86,.86,.54,.54])e.push([0,0,t,!0]);return(t,n=0,r)=>{for(let i=0;i<K+4;i++){let a=r?.[i]??ze;qe(e,i,Fe(Ve(i)+Le*(t+a.lag),n),a.side,a.angle)}return e}}function Ye(e,t,n,r){let i=e-r[0],a=n+r[2];return Math.abs(i)<a&&i*i+(t-r[1])**2<a*a}var Xe=class{motion=Array.from({length:K+4},()=>({...ze}));positions=Je();roadside;active=!1;sx=0;sz=0;constructor(e,t){let n=e=>Math.abs(Ie(e[0],e[1])+1.5)<8;this.roadside=e.filter(n).concat(t.filter(n))}clear(e,t,n){let r=Be(n),i=Be(n+1);for(let n=r;n<i;n++){let[a,o,s]=t[n],c=e.x-a,l=e.z-o,u=Math.max(-.685,Math.min(1.245,c*this.sx+l*this.sz));if((c-u*this.sx)**2+(l-u*this.sz)**2<(.347+s)**2||e.beside.side&&(e.beside.x-a)**2+(e.beside.z-o)**2<(.335+s)**2)return!1;for(let e=0;e<t.length;e++)if((e<r||e>=i)&&Ye(a,o,s,t[e]))return!1;for(let e of this.roadside)if(Ye(a,o,s,e))return!1}return!0}advance(e,t){let n=Ie(e.x,e.z);if(!this.active&&Math.abs(n+1.5)>6)return Ze;this.sx=Math.sin(e.yaw),this.sz=Math.cos(e.yaw);let r=this.sz+.19*this.sx,i=e.beside.side?Ie(e.beside.x,e.beside.z):n,a=Math.min(i,n-1.245*r,n+.685*r)-.38,o=Math.max(i,n-1.245*r,n+.685*r)+.38,s=this.positions(e.columnTime,e.x,this.motion);this.active=!1;for(let n=0;n<this.motion.length;n++){let r=this.motion[n],i=n>=K,c=Fe(Ve(n)+Le*(e.columnTime+r.lag),e.x),l=e.x-c,u=i?10.5:n<28?8.7:6.7,d=l>-u&&l<u,f=e.speed<4.12&&(i?a<.78&&o>-.98:a<-1.14&&o>-3.75),p=i?Ue((u-l)/5.4)*Ue((6.9+l)/4.7):Ue((u-Math.abs(l))/(u-2)),m=f?p*(i?o+1.03:Math.min(0,a+1.13)):0;if(i&&m>0)for(let e of this.roadside){let t=Ie(e[0],e[1]);if(t<=0||t>6)continue;let n=Math.max(e[0]-c-3.72,c-e[0]-1.12);m=Math.min(m,Math.max(0,t-e[2]-1.13)+.65*Math.max(0,n))}let h=We(m-r.side,(i?.45:.97)*t),g=i?.43:.71,_=We(-Math.atan2(h,Le*t),g),v=r.angle+We(_-r.angle,(i?.58:2.8)*t),y=d&&f&&Math.abs(h)>0?i?.68:.72+.12*Math.sin(n):1+Math.min(.24,-r.lag/t),b=r.side+h,x=v;qe(s,n,c+Le*t*y,b,x),this.clear(e,s,n)||(x=r.angle+We(-r.angle,.58*t),b=r.side,qe(s,n,c+Le*t*y,b,x),this.clear(e,s,n)||(y=i?.42:0,x=r.angle,b+=i?(f&&Math.abs(l)<2.2?1:-1)*.22*t:h,qe(s,n,c+Le*t*y,b,x),this.clear(e,s,n)||(y=0,b=r.side,qe(s,n,c,b,x))));let S=!i&&n>=28&&f&&l>1.05&&l<2.16;r.signal+=We(+!!S-r.signal,t*(S?3.6:2.3)),r.angle=x,r.side=b,r.lag=Math.min(0,r.lag+(y-1)*t),r.lag>-1e-9&&(r.lag=0),r.pace+=We(y-r.pace,5*t),(r.side||r.lag||r.angle||r.signal)&&(this.active=!0)}return s}},Ze=[],Qe={walk:1,trot:2,gallop:3},q={x:-1.15,z:0,yaw:-1.76},$e=2.16,J=1/120,et=Math.PI*2,tt=[0,1.42,3.18,5.84],nt=[1.04,1.04,1.54,1.91],rt=[1,.632,.455,.263],it=[[0,.5,.75,.25],[0,.5,.75,.25],[0,.5,.5,0],[.537,.326,.15,0]],at=[`ForeA`,`ForeB`,`HindA`,`HindB`],Y=e=>{let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)},X=(e,t,n)=>e+(t-e)*n,ot=(e,t,n)=>e+Math.min(n,Math.max(-n,t-e)),st=Ee.map(({x:e,z:t,w:n})=>[e,t,.13+.067*n,!0]),ct=new Map;for(let e of st){let t=Math.floor(e[0]/8),n=Math.floor(e[1]/8);for(let r=t-1;r<=t+1;r++)for(let t=n-1;t<=n+1;t++){let n=r+1024*t;ct.has(n)||ct.set(n,[]),ct.get(n).push(e)}}function lt(e,t,n,r){let i=Math.sin(n),a=Math.cos(n);for(let n=0;n<r.length;n++){let o=r[n],s=e-o[0],c=t-o[1];if(Math.abs(s)>1.7+o[2]||Math.abs(c)>1.7+o[2])continue;let l=Math.max(-.685,Math.min(o[3]?1.245:.71,s*i+c*a));if((s-l*i)**2+(c-l*a)**2<(.347+o[2])**2)return!1}return!0}function ut(e){let t=e%2?-.15:.15,n=[-.6906,-.4393,.7649,.4423][e],r=q.x+Math.cos(q.yaw)*t+Math.sin(q.yaw)*n,i=-Math.sin(q.yaw)*t+Math.cos(q.yaw)*n;return{x:r,y:W(r,i),z:i,yaw:q.yaw,side:t,rest:n,ox:r,oz:i,oy:0,oa:q.yaw,arc:0,planted:!0,lift:0}}var dt=class{obstacles;columnTime;x=q.x;z=q.z;yaw=q.yaw;speed=0;turn=0;gait=0;cycle=0;elapsed=0;blend=0;lift=0;roll=0;pitch=0;seat=0;lean=0;hands=0;blocked=!1;arrival=0;reactions=new Ne;feet=[ut(0),ut(1),ut(2),ut(3)];beside={x:0,z:0,side:0};passage;traffic=[];constructor(e,t=4.16){this.obstacles=e,this.columnTime=t,this.passage=new Xe(e,st)}clear(e,t,n){let r=ct.get(Math.floor(e/8)+1024*Math.floor(t/8));return lt(e,t,n,this.obstacles)&&lt(e,t,n,this.traffic)&&(!r||lt(e,t,n,r))}clearance(e,t,n){for(let[r,i,a]of n)if((e-r)**2+(t-i)**2<(a+.335)**2)return!1;return!0}landing(){if(this.speed||this.turn||this.feet.some(e=>!e.planted))return!1;let e=Math.cos(this.yaw),t=-Math.sin(this.yaw);for(let n of[1,-1]){let r=this.x+.73*n*e+.42*t,i=this.z+.73*n*t-.42*e;if(this.clearance(r,i,this.obstacles)&&this.clearance(r,i,this.traffic)&&this.clearance(r,i,st))return this.beside.x=r,this.beside.z=i,this.beside.side=n,!0}return!1}step(e,t){this.elapsed+=J,this.traffic=this.passage.advance(this,J),this.columnTime+=J,this.beside.side&&(e=t=0),this.speed=ot(this.speed,tt[e],(e===0?7.8:4.6)*J),this.turn=t*1.52/(1+.14*this.speed);let n=this.yaw+this.turn*J;this.clear(this.x,this.z,n)?this.yaw=n:this.turn=0;let r=-Math.sin(this.yaw),i=-Math.cos(this.yaw),a=this.x+this.speed*J*r,o=this.z+this.speed*J*i;this.blocked=!this.clear(a,o,this.yaw),this.blocked?this.speed=0:(this.x=a,this.z=o);let s=Ie(this.x,this.z),c=s<=1.91&&s>=-4.56;c&&this.speed>.1&&r-.19*i>.64?this.arrival=Math.min(1,this.arrival+J/2.8):(!c||r-.19*i<-.3)&&(this.arrival=Math.max(0,this.arrival-J/1.4));let l=this.speed>.001||this.turn!==0,u=this.speed>4.12?3:this.speed>2.15?2:+!!l,d=nt[u];this.cycle+=d*J,this.blend=ot(this.blend,+!!l,J*4.2);let f=this.cycle*et,p=Math.cos(f),m=Math.cos(2*f),h=Math.sin(f),g=u===3?.066*Math.sin(f+2.6)-.022*m:u===2?-.048*m:-.019*m;this.lift=X(this.lift,g*this.blend,.235),this.roll=X(this.roll,(.023*p+this.turn*.028)*this.blend,.14),this.pitch=X(this.pitch,(u===3?.078*h:u===2?.022*m:.019*h)*this.blend,.19),this.seat=X(this.seat,(u===3?.052*(1+h):u===2?.064*(1-p):.009*(1+m))*this.blend,.19),this.lean=X(this.lean,(u===3?.29+.102*p:u===2?.112-.067*p:.047+.028*h)*this.blend,.15),this.hands=X(this.hands,(u===3?.046*h:u===2?.027*m:.016*p)*this.blend,.17);for(let e=0;e<4;e++){let t=this.feet[e],n=e<2,r=(this.cycle+1-it[u][e])%1,i=l&&r>=rt[u];if(t.planted){if(!i)continue;t.ox=t.x,t.oy=t.y,t.oz=t.z,t.oa=t.yaw,t.arc=0,t.planted=!1}let a=i?(r-rt[u])/(1-rt[u]):1;t.arc=Math.min(a<t.arc?1:a,t.arc+J*(l?5.1:4.4));let o=Y(t.arc)+(u===3?.086*Math.sin(et*t.arc):0),s=(.5*rt[u]+(1-rt[u])*(1-t.arc))/d,c=this.yaw+this.turn*s,f=-Math.sin(c),p=-Math.cos(c),m=this.speed*s+(n?.535:-.62);t.x=X(t.ox,this.x+f*m-p*t.side,o),t.z=X(t.oz,this.z+p*m+f*t.side,o),t.yaw=X(t.oa,c,o),t.lift=Math.sin(Math.PI*t.arc)**2;let h=u===3?.258:u===2?.166:.101;t.y=X(t.oy,W(t.x,t.z),o)+h*t.lift*(n?1:.96),t.arc>=1&&(t.planted=!0,t.lift=0)}this.gait=u,this.reactions.step(this.elapsed,this.x,this.z,this.speed)}};function ft(e,t,n){let r=new dt(n);for(let e=0;e<124;e++)r.step(0,1);let i=Qe[e];for(let e=0;e<165+Math.round(t/J);e++)r.step(i,0);return r}var pt=[[3.27,-7.12,.48],[-5.84,-4.01,-1.1],[5.91,7.9,.69]],mt=[[2.51,-6.41],[2.93,-6.1],[-4.23,-4.46],[-5.012,-5.173],[5.03,-6.21]],ht=[[-8.4,-4.81,2.32],[8.47,4.6,3.46],[-6.85,9.4,4.07],[1.46,14.3,1.61]],gt=[[4.35,-6.14,-.36],[-4.68,-5.51,.4]],_t=[[3.203,-7.89,1.64],[-4.72,-3.42,-.62]],vt=[...pt.map(([e,t])=>[e,t,1.19,!0]),...mt.map(([e,t])=>[e,t,.062]),...ht.map(([e,t])=>[e,t,.236,!0]),...gt.map(([e,t])=>[e,t,.74]),..._t.map(([e,t])=>[e,t,.31])];function yt(e,t,n){let r=V(27);for(let[n,i,a]of pt){let o=new u,s=W(n,i);o.painted(t(!0).rotateZ(1.13+.85*r()).rotateX(-.73).translate(0,.432,-.39)),o.stick([0,.58,-.54],[0,.078,.88],.09,.073,5060907,9);for(let e=0;e<4;e++)o.box(1.34-r()*.41,.072,.176,e%2?5388844:4600615,[.03,.341-e*.066,.088+.167*e],[.37,-.051,-.057]);for(let e of[-1,1]){o.stick([e*.41,.045,-.8],[e*.57,.455,-.38],.056,.045,6441525,6);for(let t=0;t<7;t++)o.stick([e*.57,.43,-.39],[e*(.57+r()*.12),.505+r()*.233,-.28+r()*.11],.017,.001,9924680,5)}e.painted(o.done().rotateY(a).translate(n,s,i))}for(let[t,n]of mt)e.painted(R[`field-shot-12`](0).translate(t,W(t,n)-.016,n));for(let[t,n,i]of ht){let a=W(t,n),o=.27*Math.sin(t);e.stick([t,a-.12,n],[t+o,a+i,n],.18,.101,3418141,10);for(let s=0;s<13;s++){let c=t+o+.081*Math.cos(3.81*s),l=n+.08*Math.sin(s*3.81);e.stick([c,a+i-.03,l],[c-.17*r(),a+i+r()*.55,l],.038,.006,9857089,6)}}for(let[t,n,r]of gt)e.painted(R[`field-musket`](0).rotateY(r).translate(t,W(t,n)+.005,n));for(let[t,r,i]of _t)e.painted(n().rotateY(i).translate(t,W(t,r),r))}var bt=class extends E{lengths=[];prior=new N;sample=new N;set(e){this.points.length=e.length;for(let t=0;t<e.length;t++)(this.points[t]??=new N).fromArray(e[t]);this.lengths.length=0}getLengths(e=this.arcLengthDivisions){let t=this.lengths;if(t.length===e+1)return t;t.length=e+1,t[0]=0,this.getPoint(0,this.prior);for(let n=1;n<=e;n++)this.getPoint(n/e,this.sample),t[n]=t[n-1]+this.sample.distanceTo(this.prior),this.prior.copy(this.sample);return t}getTangent(e,t=new N){return this.getPoint(Math.max(0,e-1e-4),this.prior),this.getPoint(Math.min(1,e+1e-4),t).sub(this.prior).normalize()}};function xt(e,t){if(t<=e.length)return e;let n=new e.constructor(Math.max(t,2*e.length));return n.set(e),n}var Z=class{p=new Float32Array;rgb=new Float32Array;normal=new Float32Array;kind=new Float32Array;index=new Uint32Array;vertices=0;used=0;curve=new bt;tint=new A;space(e,t){let n=this.vertices+e;this.p=xt(this.p,3*n),this.normal=xt(this.normal,3*n),this.rgb=xt(this.rgb,3*n),this.kind=xt(this.kind,n),this.index=xt(this.index,this.used+t)}vertex(e,t,n,r,i=1){this.vertices===this.kind.length&&this.space(1,0);let a=this.vertices*3;this.p.set(e,a),this.normal.set(t,a);let o=this.tint.setHex(n);this.rgb[a]=o.r*i,this.rgb[a+1]=o.g*i,this.rgb[a+2]=o.b*i,this.kind[this.vertices++]=r}rows(e,t,n,r){let i=this.vertices;this.space(e*t,(e-1)*(n?t:t-1)*6);for(let a=0;a<e;a++)for(let o=0;o<t;o++){if(r(a,o),a===e-1||!n&&o===t-1)continue;let s=i+a*t+o,c=i+a*t+(o+1)%t;this.index[this.used++]=s,this.index[this.used++]=c,this.index[this.used++]=s+t,this.index[this.used++]=c,this.index[this.used++]=c+t,this.index[this.used++]=s+t}}add(e,t,n){let r=e.getAttribute(`position`),i=e.getAttribute(`normal`),a=this.vertices,o=e.getIndex(),s=o?.count??r.count;this.space(r.count,s);for(let e=0;e<r.count;e++)this.vertex([r.getX(e),r.getY(e),r.getZ(e)],[i.getX(e),i.getY(e),i.getZ(e)],t,n);for(let e=0;e<s;e++)this.index[this.used++]=a+(o?o.getX(e):e);e.dispose()}oval(e,t,n,r,i=0,a=0){this.add(new g(1,24,16).scale(...t).rotateX(a).rotateY(i).translate(...e),n,r)}line(e,t,n,r,i=1,a=12,o){let s=this.curve;s.set(e);let c=[0,0,0],l=[0,0,0],u=r===1?4:8,d=o?void 0:s.computeFrenetFrames(a,!1),f=new N,p=new N,m=new N,h=new N,g=new N;this.rows(a+1,u,!0,(e,_)=>{let v=e/a,y=_*2*Math.PI/u,b=t*(1+(i-1)*v);_===0&&(s.getPoint(v,f),d?(m.copy(d.normals[e]),h.copy(d.binormals[e])):o&&(s.getTangentAt(v,p),m.fromArray(o),h.crossVectors(p,m).normalize(),m.crossVectors(h,p).normalize()));let x=o?.24:1;p.copy(f).addScaledVector(m,b*Math.cos(y)).addScaledVector(h,b*Math.sin(y)*x),g.copy(m).multiplyScalar(Math.cos(y)*x).addScaledVector(h,Math.sin(y)).normalize(),p.toArray(c),g.toArray(l),this.vertex(c,l,n,r)})}finish(){let e=new ie;e.setAttribute(`position`,new C(this.p.slice(0,this.vertices*3),3)),e.setAttribute(`normal`,new C(this.normal.slice(0,this.vertices*3),3)),e.setAttribute(`color`,new C(this.rgb.slice(0,this.vertices*3),3)),e.setAttribute(`kind`,new C(this.kind.slice(0,this.vertices),1));let t=this.index.subarray(0,this.used);return e.setIndex(new C(this.vertices>65535?t.slice():new Uint16Array(t),1)),e}};function St(e,t,n){let r=t.attributes.position;for(let e=0;e<r.count;e++){let t=r.getX(e),n=r.getY(e),i=r.getZ(e),a=Math.sin(t*41+n*7+i*3)+.56*Math.cos(62*i-n*6),o=Math.exp(-(((Math.abs(t)-.274)*24)**2));r.setXYZ(e,t*(1-.12*n)+.014*a,.55*n-.06*i+(.16*t*t-.047*o+.012*a)*(n+.45),i*(1-.13*o)+.016*a)}t.computeVertexNormals(),e.put(t,8021834,[0,.995,.37]);let i=new Z,a=10584657;function o(e,t,n,r,o){let s=[[-1,.04],[-.95,.58],[-.82,.82],[-.59,.95],[-.31,1],[.06,1],[.38,.935],[.63,.8],[.83,.59],[.97,.28],[1.035,.15],[1.09,.14],[1.27,.31],[1.36,.24],[1.31,.028]];i.rows(s.length,32,!0,(a,c)=>{let l=Math.PI*c/16,[u,d]=s[a],f=Math.cos(l*7+u*2.4+o)+.65*Math.sin(11*l-u*3),p=d*(1+(.034+.112*Math.max(0,u-.41))*f),m=t[0]*p*Math.cos(l),h=t[2]*p*Math.sin(l),g=.038*(m*m*10-.53)+.019*Math.sin(l*2+o),_=[e[0]+m+n*u,e[1]+t[1]*u+g*d,e[2]+h-.04*u];i.vertex(_,[Math.cos(l),u,Math.sin(l)],r,0,(.82+.107*f)*(a===10||a===14?.55:1))});let c=e[0]+1.055*n,l=e[1]+t[1]*1.05,u=e[2]-.042;for(let e=0;e<2;e++){let n=[];for(let r=0;r<=18;r++){let i=Math.PI*r/9;n.push([c+t[0]*.17*Math.cos(i),l+.01*e+.004*Math.sin(i),u+t[2]*.17*Math.sin(i)])}i.line(n,.006,a,0,1,22)}i.line([[c,l,u],[c+.041,l+.008,u+.04],[c+.083,l-.032,u+.079],[c+.13,l-.086,u+.112]],.006,a,0,.73,10)}o([-.19,1.293,.32],[.257,.225,.366],-.074,8810835,1),o([.213,1.278,.27],[.239,.26,.34],.056,6574138,4),o([.018,1.292,.679],[.32,.164,.231],-.09,10126437,7);for(let e of[-1,1]){let t=e*.274,r=[[t,.751,-.049],[t,1.057,-.045],[t,1.317,-.021],[t,1.5,.164],[t-.047,1.491,.459],[t-.04,1.397,.674],[t,1.175,.798],[t,.798,.733],[t,.754,.354],[t,.751,-.049]];i.line(r,.019,n,0,1,36,[1,0,0]),i.line(r.map(([t,n,r])=>[t+e*.009,n+.004,r+.004]),.005,a,0,1,36);let o=[[e*.5,.86,-.76],[e*.47,1.139,-.48],[e*.454,1.3,-.07],[e*.343,1.485,.21],[e*.066,1.535,.347],[-e*.226,1.502,.495],[-e*.443,1.365,.585],[-e*.538,1.118,.694],[-e*.535,.936,.74]];i.line(o,.012,a,0,1,37),i.line([[-e*.53,.94,.74],[-e*.57,.997,.696],[-e*.541,1.033,.76],[-e*.562,1.008,.805],[-e*.592,.899,.819],[-e*.586,.814,.856]],.01,9532229,0,.68,15)}let s=i.finish().deleteAttribute(`kind`);s.computeVertexNormals(),e.painted(s)}function Ct(e){let t=e?fe(`hero`,`cap`):pe(`hero`,`kiver`),{position:n,bone:r,part:i}=t.attributes;for(let t=0;t<n.count;t++){let a=r.getX(t),o=i.getX(t),s=n.getY(t),c=e?1.89:1.13;if((a===B.upperArmL||a===B.upperArmR)&&n.setY(t,s-.073*Math.max(0,1-Math.abs(s-c)*5)),(a===B.foreArmL||a===B.foreArmR)&&n.setY(t,s+.059*Math.max(0,1-Math.abs(s-c)*5)),(a===B.thighL||a===B.thighR)&&n.setY(t,s-.065*Math.max(0,(.81-s)/.28)),(a===B.shinL||a===B.shinR)&&n.setY(t,s+.048*Math.max(0,(s-.23)/.23)),a===B.musket&&o===z.steel&&s>1.4&&(n.setX(t,n.getX(t)*1.42),n.getZ(t)<-.044&&n.setZ(t,n.getZ(t)+.011)),a>=B.legFL&&a<=B.legHRlow){let e=a<B.legHL?.455:.556;a%2==0?n.setY(t,s-.098*Math.max(0,1-Math.abs(s-e)*3.7)):n.setY(t,s+.07*(s-.31)/.2)}}return t}function wt(){let e=Ct(!0),{position:t,normal:n,bone:r,part:i,tint:a}=e.attributes,o=Array.from(t.array),s=Array.from(n.array),c=Array.from(r.array),l=Array.from(i.array),u=Array.from(a.array),d=Array(o.length).fill(0),f=new Map,p=new N,m=p.clone(),h=p.clone(),g=p.clone(),_=p.clone();function v(e,n){let r=Math.min(e,n)*t.count+Math.max(e,n),i=f.get(r);if(i!==void 0)return i;let a=c.length;return f.set(r,a),p.fromArray(o,3*e),m.fromArray(o,3*n).sub(p),h.fromArray(s,3*e).normalize(),g.fromArray(s,3*n).normalize(),p.addScaledVector(m,.5),o.push(p.x,p.y,p.z),_.copy(h).multiplyScalar(-m.dot(h)*.125).addScaledVector(g,m.dot(g)*.125),_.clampLength(0,.014),d.push(_.x,_.y,_.z),h.add(g).normalize(),s.push(h.x,h.y,h.z),c.push(c[e]),l.push(l[e]),u.push((u[2*e]+u[2*n])/2,(u[2*e+1]+u[2*n+1])/2),a}let y=[],b=e.index;for(let e=0;e<b.count;e+=3){let t=b.getX(e),n=b.getX(e+1),r=b.getX(e+2),i=v(t,n),a=v(n,r),o=v(r,t);y.push(t,i,o,i,n,a,o,a,r,i,a,o)}e.setIndex(y);for(let[t,n]of Object.entries({position:o,normal:s,bend:d,bone:c,part:l,tint:u}))e.setAttribute(t,new T(n,t===`bend`?3:e.attributes[t].itemSize));return e}var Tt=new URL(`camp-BtKDSBI8.glb`,import.meta.url).href,Et=new URL(`march-Dzx7vLZ-.glb`,import.meta.url).href,Dt=new URL(`bay-vg8zG-e6.glb`,import.meta.url).href;async function Ot(){let e={},t=new he,[n,r,i]=await Promise.all([Dt,Tt,Et].map(e=>t.loadAsync(e))),a=await r.parser.getDependencies(`texture`);for(let t of a)t.wrapS=t.wrapT=D,t.anisotropy=2,[`aksel`,`light`,`beard`].includes(t.name)&&(t.colorSpace=_),e[t.name]=t;return{maps:e,horse:n.scene,person:e=>me(e?r.scene:i.scene)}}var kt=new WeakMap;function At(e,t,n,r){function i(i){let a=i.map(t=>e.getObjectByName(t)),o=a[0],c=o.geometry,l=kt.get(c);if(!l){if(l=a.length===1?c.clone():s(a.map(e=>e.geometry)),o.name===`Coat`){let e=l.getAttribute(`position`),t=l.getAttribute(`color`),n=e.count-a[2].geometry.attributes.position.count,r=e=>Math.exp(-e*e)-.66*Math.exp(-((e+1.36)**2));for(let n=0;n<c.attributes.position.count;n++){let i=e.getX(n),a=e.getY(n),o=e.getZ(n);if(a<1.135||a>1.44||o<.018)continue;let s=Math.abs(i),c=Math.sign(i),l=a+.007*c+.017*Math.cos(26*i),u=I.smoothstep(s,.036,.092)*(1-I.smoothstep(s,.14,.189)),d=r((l-1.256-.55*s)*79)+.63*r((l-1.19-.74*s)*104)+.47*r((s+.28*a-.482)*124),f=I.smoothstep(s,.163,.195),p=r((a+.42*s-1.446-.009*c)*74)+.52*r((a-.68*s-1.153)*92),m=I.smoothstep(o,.018,.071)*I.smoothstep(a,1.135,1.2)*(1-I.smoothstep(a,1.385,1.44))*(d*u+p*f);e.setZ(n,o+.0065*m);let h=1+.19*m;t.setXYZ(n,Math.min(1,t.getX(n)*h),Math.min(1,t.getY(n)*h),Math.min(1,t.getZ(n)*h))}for(let r=0;r<e.count;r++){let i=r>=n,a=e.getX(r),o=e.getY(r),s=e.getZ(r);if(i?o<.446||o>.9:Math.abs(a)<.162||o<.878||o>1.22)continue;let c=Math.sign(a),l=Math.abs(a)-(i?.101:.232),u=s-(i?.004:.011),d=Math.atan2(l,u),f=i?(o-.45)/.43:Math.min(1,(o-.88)/.17),p=i?.074+f*.022:.055+.015*f,m=i?.088+.034*f:.062+.011*f,h=Math.hypot(l/p,u/m),g=i?.9+.062*Math.sin(3*d-15*o):.54+.25*Math.sin(2*d+17*o+c),_=I.smoothstep(o,i?.45:.88,i?.49:.93)*(1-I.smoothstep(o,i?.78:1.12,i?.89:1.22)),v=1+g*_*(1/Math.max(.62,h)-1),y=i?0:_*(.012*Math.sin(d+c*13*o)+.008*Math.cos(2*d-9*o));e.setXYZ(r,a+c*l*(v-1),o+y,s+u*(v-1));let b=(i?.8:.35)*_*((i?.7:.83)-t.getX(r));t.setXYZ(r,t.getX(r)+b,t.getY(r)+b,t.getZ(r)+b)}for(let t=0;t<n;t++){let n=e.getX(t),r=e.getY(t),i=e.getZ(t);if(r<.794||r>.94||Math.abs(n)<.17||Math.abs(i-.012)>.083)continue;let a=Math.sign(n)*.233,o=.685+.315*I.smoothstep(r,.793,.901);e.setXYZ(t,a+o*(n-a),r,.012+o*(i-.012))}l.computeVertexNormals();let i=new Map,o=l.getAttribute(`normal`),s=new N,u=new N;for(let t=n;t<e.count;t++){let n=Math.round(1e4*e.getX(t))+1e4*(Math.round(1e4*e.getZ(t))+1e4*Math.round(1e4*e.getY(t))),r=i.get(n);r===void 0?i.set(n,t):(s.fromBufferAttribute(o,r).add(u.fromBufferAttribute(o,t)).normalize(),o.setXYZ(r,s.x,s.y,s.z),o.setXYZ(t,s.x,s.y,s.z))}}let e=new Uint8Array(l.getAttribute(`position`).count),t=0;a.forEach(({geometry:n},r)=>{let i=n.getAttribute(`position`).count;e.fill(r,t,t+i),t+=i}),l.setAttribute(`panel`,new C(e,1)),kt.set(c,l)}o.geometry=l,o.userData.dyes=i.map(e=>new A(t[e][0])),o.material=jt(n,i.map(e=>t[e]),r);for(let e of a.slice(1))e.removeFromParent()}i([`Coat`,`Facing`,`Breeches`]),i([`Boots`]),t.Hands[1]===`hide`?(i([`Face`]),i([`Hands`])):i([`Face`,`Hands`])}function jt(e,t,n){let[,r,i]=t[0],a=[],o=[];for(let e=0;e<3;e++){let[r,,i,s]=t[e]??t[0];a.push(new A(r)),o.push(new N(n,i,s))}let s=![`wool`,`hide`].includes(r),c=new w({vertexColors:!s&&i<9,side:2,map:e[r],roughness:s?.79:.94,normalMap:e[s?`skinN`:r+`-NR`],roughnessMap:e[s?`skinR`:r+`-NR`]});if(c.normalScale.setScalar(s?.49:.67),c.customProgramCacheKey=()=>s?`skin`:`woven`,c.onBeforeCompile=t=>{Object.assign(t.uniforms,{dyes:{value:a},conditions:{value:o},grit:{value:e.earth},nap:{value:e[r+`-H`]??e.skinR}}),t.vertexShader=`
 uniform vec3 dyes[3], conditions[3];
 attribute float panel;
 flat varying vec3 wear, dye;
 varying vec3 vRest;
 `+t.vertexShader.replace(`#include <begin_vertex>`,`
 #include <begin_vertex>
 vRest=position;
 int chosen=int(panel+.5);
 dye=dyes[chosen];
 wear=conditions[chosen];
 `),t.fragmentShader=`
 flat varying vec3 wear, dye;
 varying vec3 vRest;
 uniform sampler2D grit, nap;
 `+t.fragmentShader.replace(`#include <map_fragment>`,`
 diffuseColor.rgb *= dye;
 vec2 tc = vMapUv * wear.y;
 if(wear.y>9.)tc=vec2(4.8*vRest.y,(vRest.z+vRest.x*.26)*4.8);
 vec3 base = texture2D(map,tc).rgb;
 vec2 rub = vec2(vRest.x+vRest.z*.57,vRest.y-vRest.z*.24) + wear.x;
 float smut = texture2D(grit,rub*2.).r*.58 + texture2D(grit,rub*4.).r*.42;
 float stain = smoothstep(.225,.46,smut)*wear.z;
 `+(s?`
 float brow = smoothstep(1.605,1.7,vRest.y);
 float cheek = exp(-pow(abs(abs(vRest.x)-.038)*31.,2.)-pow(abs(vRest.y-1.607)*47.,2.));
 float shadow = smoothstep(1.48,1.56,vRest.y);
 float soot = (1.-smoothstep(.204,.369,smut))*.32*wear.z;
 diffuseColor.rgb *= base*vec3(.76,1.21,1.36)*(1.-.49*brow)*(.38+.62*shadow);
 diffuseColor.rgb *= (1.-soot)*mix(vec3(1.),vec3(.92,.68,.62),cheek);
 `:`
 float napShade=texture2D(nap,tc).r;
 if(wear.y==3.5 && vRest.y>1.18){
 float join=abs(vRest.x)-.182+.018*cos((vRest.y-1.31)*14.)-.105*vRest.z;
 float width=max(.0017,fwidth(join));
 float seam=exp(-pow(abs(join)/width,2.));
 float lip=exp(-pow(abs(join-.0031)/width,2.));
 float edge=smoothstep(1.185,1.29,vRest.y);
 float fibre=texture2D(grit,rub*1.32).r;
 diffuseColor.rgb*=(1.+edge*(.23*lip-.47*seam))*(.75+.49*fibre);
 }
 if(wear.y>9.){
 float stress=1.-smoothstep(.0,.025,abs(vRest.y-.778));
 float creases=sin(409.*vRest.y+51.*vRest.z+1.6*sin(83.*vRest.z));
 diffuseColor.rgb*=.93+stress*(.12*creases-.22*pow(max(.0,-creases),4.));
 }
 float grime=(1.-smoothstep(.34,1.22,vRest.y))*.74+.26;
 diffuseColor.rgb *= clamp(.22+base*1.42+.33*napShade,.32,1.36);
 if(wear.y>9.) diffuseColor.rgb *= clamp(.38+.91*napShade+.7*(smut-.34),.4,1.13);
 diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.139,.092,.057)*(.52+smut),min(.84,grime*stain));
 `)).replace(`#include <opaque_fragment>`,`
 if(wear.y>9.) outgoingLight+=diffuseColor.rgb*(.073+.085*normal.y*normal.y);
 #include <opaque_fragment>
 `).replace(`#include <roughnessmap_fragment>`,`
 float roughnessFactor = clamp(roughness*(.49+.61*texture2D(roughnessMap,tc).b),.43,.99);
 `).replace(`#include <normal_fragment_maps>`,`
 vec2 slope = texture2D(normalMap,tc).xy*2.-1.;
 normal = normalize(tbn*vec3(normalScale*slope, sqrt(max(.01,1.-dot(slope,slope)))));
 `)},s){let e=c.onBeforeCompile;c.onBeforeCompile=(t,n)=>{e.call(c,t,n),t.fragmentShader=t.fragmentShader.replace(`#include <opaque_fragment>`,`
 vec2 eyeDist=vec2(abs(vRest.x)-.0294,vRest.y-1.635)*vec2(39.,62.);
 float bounce=exp(-dot(eyeDist,eyeDist))*smoothstep(.10,.14,vRest.z);
 outgoingLight+=vec3(.109,.043,.021)*bounce;
 #include <opaque_fragment>
 `)}}return c}function Mt(e){let t={},n={},r={};e.updateMatrixWorld(!0);let i;e.traverse(e=>{e instanceof le&&(i??=e.skeleton,e.skeleton=i,e.matrixAutoUpdate=!1);let a=e;a.isBone&&(t[e.name]=a,/^d[1-5][1-3][LR]$/.test(e.name)&&(e.matrixAutoUpdate=!1),n[e.name]=e.getWorldQuaternion(new L),r[e.name]=e.parent.getWorldQuaternion(new L).invert())});let a=new x,o=new L;function s(e,i,s=0,c=0){o.setFromEuler(a.set(i,s,c,`YXZ`));let l=t[e];l.quaternion.copy(r[e]).multiply(o).multiply(n[e]),l.matrixAutoUpdate||l.updateMatrix()}function c(e,n){t[e].attach(n)}return{bones:t,turn:s,attach:c}}var Nt=new w({vertexColors:!0,roughness:.86,side:2}),Pt=new w({vertexColors:!0,metalness:.26,roughness:.63});function Ft(e,t,n){let r=new Z,i=V(718+e),a=[3351323,4206371,4932670,2432024][e%4];for(let t of[-1,1]){if(r.oval([t*.0294,1.6355,.1288],[.0144,.0142,.0147],12364448,0),r.oval([t*.0296,1.634,.1425],[.0061,.0061,.0015],3681566,0),r.oval([t*.0296,1.634,.1439],[.003,.003,6e-4],1446673,0),r.oval([t*.031,1.635,.1444],[76e-5,68e-5,25e-5],13560059,3),e%3!=1&&e!==8)for(let e=0;e<(n?265:30);e++){let n=i(),a=5e-4+.025*n,o=1.584-.014*n*n-.007*i(),s=.159-.013*n*n,c=.002+(.012-.01*n*n)*i();r.line([[t*a,o,s-.003],[t*(a+.002),o-.002,s+.002],[t*(a+.004),o-c*.76,s+4e-4-.005*n],[t*(a+.004+.008*i()),o-c-.003*n,s-.003-.014*n]],25e-5+29e-5*i(),[5255969,7424307,3679775,8606520][e%4],1,.04,4)}if(e===0)for(let e=0;e<76;e++){let e=i(),n=.017+.027*e,a=1.631+.0015*Math.cos(e*6.28)-e*6e-4,o=.1447-.004*(e-.5)**2;r.line([[n*t,a,o-.002],[(n+8e-4)*t,a-8e-4,o+8e-4],[(n+.002)*t,a-.002-i()*.001,o+.002]],16e-5,6898488,1,.045,2)}let o=n?18:9;for(let e=0;e<o;e++){let s=(e+i())/o,c=.075+.033*s,l=.076-.006*s*s,u=.013+.023*(1-s)+.006*Math.sin(8*s)+i()*.016;for(let e=0;e<(n?9:4);e++){let n=(i()-.5)*.006,o=u+.017*i(),d=.009+.009*s+.011*i();r.line([[(l-.006)*t,1.684,c+n],[(l+n)*t,1.661,c+.006],[(l+.003+n)*t,1.665-o*.55,c+.002+n],[(l+n)*t,1.661-o*.86,c-d*.54+n],[(l-.006)*t,1.663-o,c-d+n]],44e-5+52e-5*i(),e%3?a:7820350,1,.035,7)}}for(let e=0;e<(n?94:26);e++){let n=i(),a=.009+n*.039,o=1.648+.004*Math.sin(3.4*n)+.004*i(),s=.1555-.018*n*n*n;r.line([[a*t,o,s-.003],[t*(a+.003),o+.001,s],[t*(a+.006),o+8e-4,s-.001]],39e-5,e%2?6636339:7951673,1,.07,3)}for(let e=0;e<(n?280:55);e++){let n=i(),a=1.09+n*2.07,o=.036+.037*n+.024*i(),s=Math.sin(a)*.081*t,c=.058+Math.cos(a)*.112;r.line([[s*.84,1.702,c],[s,1.674,c+.002],[s,1.69-.7*o,c-.009],[s*.97,1.685-o,c-.017]],78e-5+i()*.001,[2365460,3878176,2432280,5456177][e%4],1,.03,5)}}if(t===`bare`){r.rows(22,64,!0,(e,t)=>{let n=Math.PI*t/32,i=(1.86-.56*Math.cos(n)+.04*Math.sin(17*n))*(1-e/22),o=Math.sin(i)*Math.sin(n),s=Math.sin(i)*Math.cos(n),c=1+.018*Math.cos(16*n+i*3)+.02*Math.sin(23*n-i*4);r.vertex([.083*o*c,1.666+.091*Math.cos(i),.048+.107*s*c],[o,Math.cos(i),s],a,1,.62+.11*Math.sin(16*n+i*3))});for(let e=0;e<(n?690:315);e++){let t=i()*Math.PI*2,n=.019+.032*i(),o=Math.sin(t),s=Math.cos(t);r.line([[-.034*i(),1.73,.037],[.048*o,1.75+.012*i(),.052+.069*s],[.079*o,1.699+.023*i(),.054+.109*s],[.068*o+.017*s,1.7-n*(.82-.52*s),.054+.106*s]],.0011+i()*.0013,[a,3155227,4338467][e%3],1,.035,8)}}else if(t===`shako`)r.add(It().translate(0,1.666,.053),2367259,0),r.oval([0,1.739,.174],[.032,.039,.004],9663821,3);else{let e=(e,t,n)=>[Math.sin(e)*t-.017*(n-1.673),n+.006*Math.cos(2*e+.9),.053+Math.cos(e)*t*1.18],t=[[.078,1.667],[.088,1.67],[.089,1.673],[.09,1.703],[.092,1.706],[.109,1.712],[.123,1.739],[.122,1.746],[.11,1.75],[.088,1.746],[.069,1.748],[.001,1.758]];r.rows(t.length,80,!0,(n,i)=>{let a=i*Math.PI/40,[o,s]=t[n],c=n>4?Math.min(1,o*15):.22,l=e(a,o+c*(.003*Math.sin(7*a)+.002*Math.cos(11*a)),s);l[0]-=.016*c,l[1]+=c*(.009*Math.sin(a)+.002*Math.sin(9*a)),r.vertex(l,[Math.sin(a),+(n>7),Math.cos(a)],n===4?7874592:n<4?3221799:3158317,0)});for(let n of[1,4,7]){let i=[];for(let r=0;r<=88;r++){let a=r*Math.PI/44,[o,s]=t[n],c=n>4?1:.22,l=e(a,o+8e-4+c*(.003*Math.sin(7*a)+.002*Math.cos(11*a)),s);l[0]-=.016*c,l[1]+=c*(.009*Math.sin(a)+.002*Math.sin(9*a)),i.push(l)}r.line(i,n===4?.0017:.0011,n===4?8925995:4470572,0,1,88)}}let o=r.finish();return o.computeVertexNormals(),new O(o,Nt)}function It(){let e=new u;return e.cyl(.096,.122,.2,2432794,[0,.1,0],void 0,30),e.cyl(.124,.124,.016,2169624,[0,.204,0],void 0,30),e.cyl(.1,.098,.022,3286816,[0,.012,0],void 0,30),e.put(new g(1,22,9).scale(.088,.005,.063),2301209,[0,.004,.078],[.21,0,0]),e.ball(.023,8598823,[0,.219,.102],1.3),e.stick([0,.226,.1],[0,.343,.069],.019,.014,2301982,9),e.done().scale(1,1,1.1)}function Lt(e,t,n,r,i){let a=t<=3||t===8,o=t===8,s=o?`light`:[`aksel`,`light`,`beard`][t%3],c=e.person(a),l=Mt(c),{attach:u}=l,d={Face:[16771818,s,1,.78],Hands:o?[9723446,`hide`,14,.28]:[15850188,s,1,.93],Coat:[r,`wool`,3.5,.85],Facing:[o?2500642:10299680,`wool`,3,.6],Breeches:[i,`wool`,3,1.14],Boots:[3680802,`hide`,2.4,.87]};c.traverse(e=>{if(e instanceof le&&(e.boundingSphere=new S(new N(0,.92,.07),1.17),e.name===`Face`&&t!==0)){e.geometry=e.geometry.clone();let n=e.geometry.getAttribute(`position`);for(let e=0;e<n.count;e++){let r=n.getX(e),i=n.getY(e),a=n.getZ(e),o=Math.exp(-(((i-1.56)*21)**2)),s=Math.max(0,a-.149);n.setXYZ(e,r*(1+.13*o*Math.cos(3*t)),i+.005*o*Math.sin(2*t),a+s*.32*Math.sin(4*t))}e.geometry.computeVertexNormals()}}),At(c,d,e.maps,.26+t*.159),u(`skull`,Ft(t,n,a));let f=new Z;for(let e of[-1,1]){if(f.line([[.084*e,1.424,.043],[.139*e,1.423,.043],[.21*e,1.41,.04]],.0016,11623235,0,1,12),o){f.oval([.183*e,1.433,.009],[.068,.017,.057],8609842,3);for(let t=0;t<38;t++){let n=t*.109-2.05,r=e*(.183+.061*Math.cos(n)),i=.009+.056*Math.sin(n);f.line([[r,1.438,i],[r+e*.008,1.427,i],[r+e*.015,1.388+.005*Math.sin(t),i]],.0027,t%3==1?11831884:8480316,3,.88,5)}}f.oval([.096*e,1.44,.007],[.009,.004,.009],9990475,3);for(let t=0;t<4;t++){let n=1.393-t*.056,r=[.111,.129,.137,.126][t];f.oval([.052*e,n,r],[.009,.009,.0055],10319440,3)}f.line([[0,1.468,.097],[e*.036,1.476,.091],[e*.067,1.479,.072],[e*.084,1.48,.032]],.0023,8727587,0,1,22)}return u(`chest`,new O(f.finish(),Pt)),{man:c,...l}}function Rt(e,t){e.updateMatrixWorld(!0);let n=e.getObjectByName(`Boots`),r=n.geometry.getAttribute(`position`),i=new N,a={L:1/0,R:1/0};for(let e=0;e<r.count;e++){if(r.getY(e)>.08)continue;let t=r.getX(e)<0?`R`:`L`;n.getVertexPosition(e,i).applyMatrix4(n.matrixWorld),a[t]=Math.min(a[t],i.y-W(i.x,i.z))}for(let e of[`L`,`R`])for(let n of[`shin`,`foot`]){let r=t[n+e];r.getWorldPosition(i),i.y-=(a[e]+.002)*.5,r.position.copy(r.parent.worldToLocal(i))}}var zt=3483937,Q=6571313,$=4007964;function Bt(e){let t=new u,n=e?4.65:2*Math.PI;for(let n=0;n<12;n++){let r=n*Math.PI/6,i=e&&r>4.65?.26-.13*Math.sin(n):.516;t.stick([0,0,0],[i*Math.cos(r),i*Math.sin(r),0],.022,.014,n%2?Q:7952697,8)}return t.arc(.514,.04,Q,[0,0,0],void 0,n,8,58),t.arc(.55,.014,zt,[0,0,0],void 0,n,7,58),t.stick([0,0,-.11],[0,0,.125],.093,.083,Q,16),t.ring(.083,.009,zt,[0,0,.105]),t.stick([0,0,.12],[0,0,.158],.041,.044,zt,14),t.done()}function Vt(){let e=new u;e.put(new m(.338,.166,.317,4,.026),5717548,[0,.091,0]),e.put(new m(.343,.051,.301,3,.017),7098939,[0,.16,.016]),e.stick([-.218,.125,-.17],[.218,.125,-.17],.068,.069,8417370,18);for(let t of[-1,1]){let n=.11*t;e.box(.032,.008,.34,$,[n,.186,.008]),e.box(.032,.145,.008,$,[n,.113,.167]),e.stick([n-.013,.125,-.17],[n+.013,.125,-.17],.071,.071,$,20),e.box(.041,.027,.011,10188872,[n,.107,.174]),e.box(.027,.016,.013,$,[n,.107,.176]),e.arc(.097,.009,$,[n,.015,.22],[Math.PI/2,0,0],Math.PI,5,20)}return e.done()}var Ht=[[1.78,.11,-.46],[1.81,-4.02,.75],[-2.25,-.74,1.18]],Ut=[[1.405,.375,.42],[2.78,-3.85,-1.06],[-.14,-1.04,-.54]],Wt=[[2.46,-.43,.565],...Ht.map(([e,t])=>[e,t,.29]),...Ut.map(([e,t])=>[e,t,.15])];function Gt(e,t){let n=new u;yt(n,Bt,Vt);let r=Bt(!0).rotateZ(.79).rotateX(-1.24).rotateY(-.64);r.computeBoundingBox(),n.painted(r.translate(2.46,U(2.46,-.43)-r.boundingBox.min.y-.007,-.43));for(let[e,t,r]of Ht)n.painted(Vt().rotateY(r).translate(e,U(e,t),t));for(let[e,t,r]of Ut){let i=It().rotateX(-1.64).rotateY(r);i.computeBoundingBox(),n.painted(i.translate(e,U(e,t)-i.boundingBox.min.y-.01,t))}for(let e=0;e<6;e++){let t=2.55+.046*e,r=-.097+.038*e;n.stick([t,.006,r],[t+.044,.026,r+.084],.013,.002,Q,5)}let i=new w({vertexColors:!0,roughness:.83});i.onBeforeCompile=e=>{e.uniforms.mud={value:t.earth},e.vertexShader=`varying vec3 vP;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vP=position;`),e.fragmentShader=`varying vec3 vP;uniform sampler2D mud;
`+e.fragmentShader.replace(`#include <color_fragment>`,`
 #include <color_fragment>
 float soil=texture2D(mud,vP.xz*2.+vP.y).r;
 diffuseColor.rgb*=(.54+.9*soil)*(.51+.49*smoothstep(.01,.145,vP.y));`)},e.add(new O(n.done(),i))}function Kt(){let e=new u;for(let t=0;t<5;t++)e.box(.89,.028,.385,Q,[0,.668,(t-2)*.39]);for(let t of[-1,1]){e.box(.067,.072,4.42,Q,[t*.34,.65,-1.29]);for(let n=0;n<3;n++)e.box(.052,.12,1.98,Q,[t*(.451+n*.042),.721+n*.147,0]);for(let n of[-.78,.73])e.box(.072,.635,.072,$,[t*.507,.861,n],[0,0,-t*.28]);e.stick([-.688,.55,.68*t],[.688,.55,.68*t],.062,.062,zt,8),e.box(1.02,.345,.04,Q,[0,.848,t*.968])}for(let t=0;t<6;t++)e.stick([-.312,.98+t*.057,-.45],[.31,1.01+t*.037,-.35],.161,.163,6181186,8);for(let t of[-1,1])for(let n of[-.78,.73])e.ball(.024,zt,[t*.589,1.018,n]);return St(e,new m(.874,.8,.81,8,.12),$),e.done()}function qt(e,t,n,r){Gt(e,n);let i=-Math.atan2(1,.19),a={value:0};function o(n,r,i){let o=new oe;if(o.setAttribute(`position`,n.getAttribute(`position`)),i===1)for(let e of[`normal`,`bend`,`tint`])o.setAttribute(e,n.getAttribute(e));if(n.index&&o.setIndex(n.index),i===2)for(let e of[`normal`,`color`])o.setAttribute(e,n.getAttribute(e));o.setAttribute(`bone`,n.getAttribute(`bone`)??new C(new Uint8Array(o.attributes.position.count),1)),o.setAttribute(`part`,n.getAttribute(`part`)??new C(new Uint8Array(o.attributes.position.count),1));let s=new ae(new Float32Array(r*2*12),12).setUsage(ce);o.setAttribute(`anchor`,new P(s,4,0)),o.setAttribute(`bearing`,new P(s,3,4)),o.setAttribute(`grade`,new P(s,2,7)),o.setAttribute(`march`,new P(s,3,9));let c=new v({uniforms:{...t,time:a},side:2,vertexColors:i===2,vertexShader:`
        uniform float time;
        #if KIND == 1
          attribute vec3 bend;
          attribute vec2 tint;
          varying vec3 slopeNormal, local;
          varying float detail;
        #endif
        attribute float bone, part;
        attribute vec4 anchor;
        attribute vec3 bearing;
        attribute vec2 grade;
        attribute vec3 march;
        varying vec3 pos;
        varying float opacity;
        varying vec3 dye;
        #if KIND == 2
          varying vec3 canvas, yarnNormal;
        #endif
        void main(){
          int b=int(bone+.5);
          float phase=anchor.w*8.33;
          float t=(time+march.x)*4.55+phase;
          float pace=min(1.,march.y);
          vec3 p=position;
          int fabric=int(part+.5);
          dye=vec3(.138,.154,.139)*(.86+.19*sin(phase));
          if(fabric==${z.skin})dye=vec3(.32,.209,.143);
          if(fabric==${z.belts})dye=vec3(.324,.293,.234);
          if(fabric==${z.cuffs}||fabric==${z.collar})dye=vec3(.261,.081,.057);
          if(fabric==${z.trousers})dye=vec3(.207,.189,.165);
          if(fabric==${z.headgear}||fabric==${z.boots})dye=vec3(.065,.053,.047);
          if(fabric==${z.steel}||fabric==${z.metal})dye=vec3(.273,.245,.202);
          if(fabric==${z.pack}||fabric==${z.wood}||fabric==${z.hide})dye=vec3(.158,.104,.076);
          #if KIND == 0 || KIND == 1
            if(fabric==${z.skin}) dye*=vec3(.93,.89,.85)+vec3(.17,.15,.12)*cos(phase*.77);
            if(b==${B.head}){
              p.x*=1.+.087*sin(1.3*phase);
              float a=.18*sin(phase*.81+time*.36)+march.z*.54;
              p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
            }
          #endif
          #if KIND == 0
            if (fabric==${z.flash}) p=vec3(0.,1.47,-.036);
            float sway=.018*sin(t)*pace;
            if(b==${B.musket}){
              float a=.238+.074*sin(phase)+.032*cos(t);
              p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.yz;
              p+=vec3(.214,.692,-.095);
            }
            if((b>=3&&b<=6)||b==26||b==27){
              float d=(b==3||b==4||b==26)?0.:3.14159;
              float swing=pace*(1.-smoothstep(.12,.98,p.y));
              p.z+=.286*sin(t+d)*swing;
              p.y+=.107*max(0.,cos(t+d))*swing;
            }
            if(b==7||b==8){
              p.z+=(.18*sin(t)*pace+.047*sin(phase))*max(0.,1.43-p.y);
              float lift=march.z*(2.17+.18*sin(time*9.+phase));
              p.yz=mat2(cos(lift),sin(lift),-sin(lift),cos(lift))*(p.yz-vec2(1.39,0.))+vec2(1.39,0.);
              p.x-=march.z*.12*smoothstep(.12,.53,-p.z);
            }
            if(b==9||b==10) p.z-=.19*max(0.,1.19-p.y);
            p.x+=sway*smoothstep(.15,1.26,p.y);
            p.y-=.024*abs(sin(t))*smoothstep(.1,.81,p.y);
            p.z-=(.096+.053*sin(phase))*max(.0,p.y-.95);
          #elif KIND == 1
            detail=1.-smoothstep(4.8,13.,distance(cameraPosition,anchor.xyz));
            p+=detail*bend;
            local=p;
            slopeNormal=normal;
            slopeNormal.xz=mat2(bearing.x,-bearing.y,bearing.y,bearing.x)*normal.xz;
            // Dye, dark leg points and the hollows under the cloth and harness.
            dye*=mix(1.,clamp(.57+.56*tint.x,.51,1.08),detail);
            if(fabric==${z.hide}) dye*=1.-.51*tint.y;
            if(fabric==${z.coat}){
              // Draw in the waist. Keep the inset seam on each back panel.
              float cut=smoothstep(1.71,1.85,p.y)*(1.-smoothstep(2.05,2.16,p.y));
              float seam=abs(abs(p.x)-(.068+.09*(p.y-1.65)));
              p.x*=1.-.046*cut*detail;
              dye*=1.-.26*detail*cut*(1.-smoothstep(.002,.022,seam));
              float pleat=sin(73.*p.y+3.*sin(13.*p.z+7.*p.x)+6.*p.x);
              p+=normal*.003*pleat*detail;
              dye*=1.+.085*pleat*detail;
            }
            if(b==${B.tail}) p.x+=.083*sin(2.1*time+phase+3.*p.y)*max(0.,1.38-p.y);
            if((b>=14&&b<=21)||(b>=29&&b<=32)){
              float d=(p.x>0.?3.14:.0)+(p.z>.0?1.71:.0);
              float swing=pace*(1.-smoothstep(.13,.96,p.y));
              p.z+=.286*sin(t+d)*swing;
              p.y+=.12*max(.0,cos(t+d))*swing;
            }
            p.y+=.016*sin(t*2.)*smoothstep(.15,1.,p.y);
            p.z-=.17*max(0.,p.y-1.72);
            if(b>=7&&b<=10){
              float a=.95*(1.-smoothstep(1.83,1.98,p.y));
              p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*(p.yz-vec2(1.89,.05))+vec2(1.89,.05);
            }
          #elif KIND == 2
            canvas=p;
            yarnNormal=normal;
            yarnNormal.xz=mat2(bearing.x,-bearing.y,bearing.y,bearing.x)*normal.xz;
            p.x+=.037*sin(phase)*smoothstep(1.06,1.64,p.y);
            dye=pow(color,vec3(.4545))*(1.+.12*sin(phase+3.*p.x));
          #elif KIND == 3
            float a=-(time+march.x)*.83/.55;
            p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.yz;
          #endif
          p.xz=mat2(bearing.x,-bearing.y,bearing.y,bearing.x)*p.xz;
          p.y*=bearing.z;
          float slope=dot(p.xz,grade);
          #if KIND == 2 || KIND == 3
            p.y+=slope;
          #else
            p.y+=slope*(1.-smoothstep(.08,1.28,p.y));
          #endif
          pos=anchor.xyz+p;
          opacity=.46+.13*sin(phase+.44);
          gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
        }`,defines:{KIND:i},fragmentShader:H+`
        varying float opacity;
        varying vec3 dye;
        #if KIND == 2
          varying vec3 canvas, yarnNormal;
        #endif
        #if KIND == 1
          varying vec3 slopeNormal, local;
          varying float detail;
        #endif
        void main(){
          float farFog=smoothstep(4.,23.,length(pos-cameraPosition));
          vec3 normal=normalize(cross(dFdx(pos),dFdy(pos)));
          #if KIND == 1
            vec3 curved=slopeNormal/max(.001,length(slopeNormal));
            normal=normalize(mix(normal,faceforward(curved,pos-cameraPosition,curved),.96*detail));
          #elif KIND == 2
            vec3 rolled=yarnNormal/max(.001,length(yarnNormal));
            normal=normalize(mix(normal,faceforward(rolled,pos-cameraPosition,rolled),.85));
          #endif
          float edge=max(.0,dot(normal,normalize(vec3(-.3,.68,-.7))));
          vec3 cloth=dye*(.51+.74*edge);
          #if KIND == 1
            float nap=n(vec2(local.x+local.z*.47,local.y)*vec2(141.,74.));
            float rim=pow(1.-abs(dot(normal,normalize(pos-cameraPosition))),3.);
            cloth+=detail*(cloth*.35*(nap-.5)+vec3(.14,.12,.093)*rim*(.36+edge));
          #endif
          #if KIND == 2
            vec2 uv=vec2(canvas.x+canvas.z*.63,canvas.y-.75*canvas.z);
            vec2 weave=sin(uv*1170.)*(1.-smoothstep(vec2(.001),vec2(.006),fwidth(uv)));
            float thread=.10*(weave.x+weave.y)+.48*(n(uv*144.)-.5);
            cloth*=.65*(.78+.44*n(uv*26.)+thread*smoothstep(.92,1.19,canvas.y));
          #elif KIND == 3
            cloth=vec3(.104,.079,.052)+vec3(.13,.103,.081)*edge;
          #endif
          vec3 fog=air(cloth,pos);
          // A single veil across the column. Patchy *density*, not a
          // separate blue overlay on boots at the bottom of the hollow.
          float veil=.08+.19*billow(pos.xz*.12+vec2(time*.02,.0));
          float end=smoothstep(24.,48.,length(pos-cameraPosition));
          vec3 lost=bank(normalize(pos-cameraPosition))*.77;
          paint(mix(mix(fog,vec3(.358,.409,.515),veil*farFog*(1.23-opacity)),lost,end));
        }`}),l=new O(o,c);return l.frustumCulled=!1,e.add(l),{mesh:l,rows:s,count:0}}let s=o(Kt(),4,2),c=o(Bt(!1).rotateY(Math.PI/2),16,3),l=o(wt(),4,1),u=o(Ct(!1),G.length,0),d=[u,s,l,c],f=new oe;f.setIndex([0,1,2,2,1,3]),f.setAttribute(`position`,new T([-1,0,-1,1,0,-1,-1,0,1,1,0,1],3));let p=new ae(new Float32Array((G.length+8)*2*7),7).setUsage(ce);f.setAttribute(`where`,new P(p,3,0)),f.setAttribute(`floorData`,new P(p,4,3));let m=new O(f,new v({transparent:!0,depthWrite:!1,side:2,vertexShader:`
 attribute vec3 where;
 attribute vec4 floorData;
 varying vec2 uvShadow;
 varying float density;
 void main(){
 uvShadow=position.xz;
 vec2 d=uvShadow*floorData.zw;
 d.y-=d.x*.19;
 density=.61*(1.-smoothstep(6.,25.,distance(cameraPosition,where)));
 gl_Position=projectionMatrix*viewMatrix*vec4(where+vec3(d.x,.021+dot(d,floorData.xy),d.y),1.);
 }`,fragmentShader:`
 varying vec2 uvShadow;
 varying float density;
 void main(){
 gl_FragColor=vec4(.002,.001,.004,density*(1.-smoothstep(.02,1.,dot(uvShadow,uvShadow))));
 }`}));m.material.forceSinglePass=!0,m.frustumCulled=!1,m.renderOrder=-2,e.add(m);let h=new F,g=new re,_=new S;function y(e,t,n,a,o=1,d=0,m=0,h){if(Math.abs(n-r.position.x)>48||Math.abs(a-r.position.z)>48)return;let v=W(n,a)+m;if(_.center.set(n,v+(e===c?0:1),a),_.radius=e===s?3.65:e===c?.63:e===l?2.22:1.84,!g.intersectsSphere(_))return;let y=e.rows.array,b=e.count++*12;y[b]=n,y[b+1]=v,y[b+2]=a,y[b+3]=t,y[b+4]=Math.cos(i+d),y[b+5]=Math.sin(i+d),y[b+6]=o;let x=W(n+.5,a)-W(n-.5,a),S=W(n,a+.5)-W(n,a-.5);if(y[b+7]=x,y[b+8]=S,y[b+9]=h?.lag??0,y[b+10]=h?.pace??1,y[b+11]=h?.signal??0,e!==c){let t=p.array,r=7*f.instanceCount++;t[r]=n,t[r+1]=v,t[r+2]=a,t[r+3]=x,t[r+4]=S,t[r+5]=e===u?.52:1.37,t[r+6]=e===s?.95:.43}}return(e,t)=>{a.value=e,r.updateMatrixWorld(),g.setFromProjectionMatrix(h.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse));for(let e of d)e.count=0;f.instanceCount=0;let n=r.position.x;for(let r=0;r<G.length;r++){let i=G[r],a=t?.[r],o=Fe(i.x+.83*(e+(a?.lag??0)),n);for(let t=o-52;t<=o+53;t+=52){let n=i.turn+.087*Math.sin(1.15*e+r)+(a?.angle??0);y(u,r,t,-19.52-.19*t+i.z+(a?.side??0),i.h,n,0,a)}}for(let r=0;r<4;r++){let i=t?.[G.length+r],a=i?.angle??0,o=Fe(.83*(e+(i?.lag??0))-.32+r*13,n),u=Ge(a),d=Ke(a);for(let e=o-52;e<=o+53;e+=52){let t=-16.28-.19*e+(i?.side??0);y(s,r,e,t,1,a,0,i),y(l,r,e+2.46*u,t+2.46*d,1,a,0,i);for(let n=0;n<4;n++){let o=n<2?-.66:.66,s=n%2?-.66:.66;y(c,r*4+n,e+u*o-d*s,t+d*o+u*s,1,a,.55,i)}}}m.visible=f.instanceCount>0,m.visible&&(p.needsUpdate=!0);for(let e of d)e.mesh.geometry.instanceCount=e.count,e.mesh.visible=e.count>0,e.count&&(e.rows.needsUpdate=!0);return g}}function Jt(e,t){let n=new Z,r=new Z;n.oval([0,.023,0],[.013,.062,.013],7815463,2),n.line([[0,-.023,0],[0,-.041,0]],.011,13144657,3,.77),n.line([[0,-.04,0],[0,-.091,0]],.0032,13289133,3,.12);for(let e of[0,-.018,.018])r.line([[-.047,-.008,e],[0,0,e],[.101,-.008,e],[.205,0,e],[.288,-.02,e],[.317,-.112,e],[.279,-.156,e],[.226,-.109,e],[.238,-.046,e]],e?.0014:.021,e?10052675:5647895,2,1,56,e?void 0:[0,0,1]);for(let e=0;e<4;e++)r.oval([.034*e,.005-e*.0025,0],[.0033,.001,.0033],1905164,2);for(let e of[-1,1])r.line([[.265,.002,e*.027],[.285,-.005,e*.027],[.304,-.023,e*.027]],.003,11370052,3),r.line([[.285+e*.02,-.009-e*.011,-.027],[.285+e*.02,-.009-e*.011,.027]],.003,11370052,3);let i=new w({vertexColors:!0,side:2}),a=new O(n.finish(),i),o=new O(r.finish(),i);e.add(a,o);let s=new N,c=new N,l=new N,u=new N(1,0,0);function d(n,r){t[`hand`+r].updateWorldMatrix(!0,!0),n.setFromMatrixPosition(t[`d31`+r].matrixWorld),n.lerp(l.setFromMatrixPosition(t[`d23`+r].matrixWorld),.52),e.worldToLocal(n),n.z-=r===`R`?.031:.024,r===`R`&&(n.x+=.027),n.y+=r===`R`?-.006:.012}return()=>{d(s,`L`),d(c,`R`),a.position.copy(c),o.position.set(c.x,s.y,c.z),s.sub(o.position),o.scale.x=s.length()/.205,o.quaternion.setFromUnitVectors(u,s.normalize())}}function Yt(e){let t=new w({vertexColors:!0,side:2,roughness:.91});return t.onBeforeCompile=t=>{t.uniforms.clock=e.time,t.vertexShader=`uniform float clock; attribute vec2 breath;
`+t.vertexShader.replace(`#include <begin_vertex>`,`
 #include <begin_vertex>
 transformed.x += breath.x*.017*sin(clock*.73+breath.y);
 transformed.z += breath.x*.014*sin(1.72*clock+breath.y);
 `)},t}function Xt(e){let t=new ie;e.updateMatrixWorld(!0);let n=0,r=0;e.traverse(e=>{e instanceof O&&(n+=e.geometry.attributes.position.count,r+=e.geometry.index?.count??e.geometry.attributes.position.count)});let i=new Float32Array(n*3),a=new Float32Array(i.length),o=new Uint32Array(r),s=0,c=0,l=new N,u=new F,d=e.matrixWorld.clone().invert(),f=new A(12026985);e.traverse(e=>{if(!(e instanceof O))return;let t=e.geometry,n=t.attributes.panel,r=t.attributes.color;u.multiplyMatrices(d,e.matrixWorld);let p=e.userData.dyes,m=e.material.color,h=t.attributes.position.count,g=new Map,_=e.name===`Face`?170:p?78:280,v=new Uint32Array(h);for(let t=0;t<h;t++){e.getVertexPosition(t,l).applyMatrix4(u);let o=n?.getX(t)??0,c=Math.round(l.x*_)+2048*(Math.round(l.y*_)+2048*(Math.round(l.z*_)+2048*o)),d=g.get(c);if(d!==void 0){v[t]=d;continue}let h=s/3;g.set(c,h),v[t]=h;let y=e.name===`Face`?f:p?.[o]??m,b=p?.52+.22*Math.min(1,l.y):1;i[s]=l.x,i[s+1]=l.y,i[s+2]=l.z,a[s++]=y.r*b*(r?.getX(t)??1),a[s++]=y.g*b*(r?.getY(t)??.85),a[s++]=y.b*b*(r?.getZ(t)??.76)}let y=t.index?.count??h,b=e=>v[t.index?.getX(e)??e];for(let e=0;e<y;e+=3){let t=b(e),n=b(e+1),r=b(e+2);t!==n&&t!==r&&n!==r&&(o[c++]=t,o[c++]=n,o[c++]=r)}}),t.setAttribute(`position`,new C(i.slice(0,s),3)),t.setAttribute(`color`,new C(a.slice(0,s),3)),t.setIndex(new C(o.slice(0,c),1)),t.computeVertexNormals();let p=new C(new Float32Array(s/3*2),2),m=e.position.x*1.4+e.position.z*.8;for(let e=0;e<p.count;e++)p.setXY(e,Math.max(0,i[e*3+1]-.73),m);return t.setAttribute(`breath`,p),t.applyMatrix4(e.matrixWorld),t}function Zt(e,t,n){let r=s(n),i=new O(r,[Yt(t)]);r.addGroup(0,r.index.count,0);let a=n.map(e=>e.index.count),o=a.map(()=>!0);i.name=`camp-distance`,e.add(i);let c=!1;return{show(e,t){t!==o[e]&&(c=!0,o[e]=t)},update(){if(!c)return;r.clearGroups();let e=0,t=0;for(let n=0;n<a.length;n++)t+=a[n],o[n]?o[n+1]||r.addGroup(e,t-e,0):e=t;i.visible=r.groups.length>0,c=!1}}}function Qt(e,t,n){let r=t===`L`?1:-1,i=r===n,a=i?-.227:.064;e(`thigh`+t,a,r*.16,i?r*.18:-r*.06),e(`shin`+t,i?.305:.025),e(`foot`+t,-a-(i?.305:.025),.083*r,i?-r*.18:r*.06)}function $t(e,t,n,r,i){let a=[],o=ge.map(([r,o,c,l,d,f,p,m,h],g)=>{let{man:_,turn:v,bones:b,attach:x}=Lt(t,g,p,m,h),S=n[r];_.name=S?.id??r,S&&(_.userData.figure={...S,at:[o,c],height:d});let C=r===`asleep`||r===`mend`,T=r===`watch`,E=r===`shoulder`||r===`listen`,D=[.169,.41,.037,.29,.067,.15,.071,.85][g],k=d/1.745;C&&(b.pelvis.position.y-=.403);let A=new u;if(T||E){for(let e of[-1,1]){let t=new Z;t.line([[e*.147,.971,.074],[e*.086,1.08,.114],[0,1.21,.146],[-e*.087,1.358,.131],[-e*.117,1.414,.097],[-e*.122,1.451,.004],[-e*.108,1.422,-.097],[.001,1.22,-.146],[e*.147,.989,-.071]],.028,11245685,2,1,48,[1,.36*e,0]),A.painted(t.finish().deleteAttribute(`kind`))}A.painted(R[`field-pouch`](0).rotateX(-Math.PI/2).rotateZ(Math.PI).translate(0,.982,-.155)),E&&A.painted(R[`field-musket`](1).rotateZ(1.22).rotateY(.24).translate(-.25,1.24,-.098)),E&&A.bevel(.31,.334,.144,.018,5060905,[0,1.23,-.211]),x(`chest`,new O(A.done(),new w({vertexColors:!0,side:2})))}let j=new y,M=T?new O(R[`field-musket`](1).translate(.057,-.022,-.017),new w({vertexColors:!0})):void 0;M&&(j.position.set(-.214,.716,.039),x(`handR`,j),_.add(M));let ee=r===`mend`?Jt(_,b):void 0,N=g%2?-1:1;for(let e of[`L`,`R`]){let t=e===`L`?1:-1;C?(v(`thigh`+e,-1.49,t*(.16+g*.026)),v(`shin`+e,1.51+t*.094,0,t*.04),v(`foot`+e,-.02-t*.094)):Qt(v,e,N);for(let n=1;n<=5;n++)for(let i=1;i<=3;i++)v(`d`+n+i+e,0,0,-t*(n===1?.072:(r===`mend`?t<0?.79:.64:T?.61:.19)+.05*n))}_.position.set(o,U(o,c),c),_.rotation.y=l,_.scale.set(k*f,k,k),Rt(_,b);function te(e,t){let n=t?.people[g],i=n?.value??0,a=(n?.turn??0)*i,o=r===`stoop`?.73*i:r===`mend`?.15*i:0,s=r===`listen`?i:0,c=Math.sin((1.67+g*.065)*e+g*2.41),l=Math.sin(e*.52+g);v(`spine`,(D-o)*.55,.16*a,C?0:(T?.016:.064)*N),v(`chest`,(D-o)*.45+.013*c,.015+g*.007+.206*a,C?.02:(T?-.004:-.028)*N),v(`neck`,(g===1?.19:.074)-.132*i,.147*a,.03+.12*s);let u=r===`call`||T?.52*Math.sin(e*.78+g):.13*l;v(`skull`,g===0?.084+Math.sin(e*.6)*.032:[0,-.021,-.11,.195,-.22,-.065,-.17,.01][g]+.017*c-i*(T?.09:.164),g===0?.17:u*(1-i)+.54*a,g===0?.128:l*.065);let d=g===0?1:I.smoothstep(Math.sin(e*1.27+g*7),.993,1);for(let t of[`L`,`R`]){let n=t===`L`?1:-1;v(`lid`+t,.59*d),v(`rim`+t,-.18*d);let a=.1,o=-.31,s=.025,u=.07;if(C&&(a=-.37,o=-1.28,s=.055,u=.54),r===`warm`&&(a=-.47+n*.038,o=-.92+.14*c,s=.06,u=.38),T&&n===-1&&(a=-.23+.27*i,o=-.516-.86*i,s=.27-.24*i,u=.14+.3*i),r===`mend`){let t=Math.sin(4.25*e+.5*l)*(1-i);a=-.59,o=n<0?-1.595+.058*t:-1.34,u=n<0?.49:.42}r===`call`&&n===-1&&(a=-1.12,o=-1.51+l*.12,u=.54),E&&n===-1&&(a=-.08,o=-1.76,u=.34),r===`stoop`&&(a=-1.04+.94*i,o=-.56+.105*i,u=.37),r===`mend`&&(o+=.08*i),r===`warm`&&(a+=.25*i,s-=.115*i),r===`call`&&n===-1&&(a+=.67*i,o+=.61*i),r===`shoulder`&&n===1&&(o-=.59*i,s+=.16*i),v(`upper`+t,a+.025*c,n*.065,n*s),v(`arm`+t,o,-n*u),v(`hand`+t,.11,-n*.16,-n*.12)}ee?.(),M&&(j.getWorldPosition(M.position),_.worldToLocal(M.position),M.rotation.set(-.04-.16*i,.18,2.07-.55*i,`YXZ`))}te(2);let ne=Xt(_);_.matrixAutoUpdate=!1;for(let e of[`L`,`R`])for(let t of[`thigh`,`shin`,`foot`])b[t+e].matrixAutoUpdate=!1;ne.computeBoundingBox();let re=ne.boundingBox.clone().expandByScalar(E||T?.46:.2);return a.push(ne),(t,n,r,a)=>{let o=Math.min(6.65,1.55*d*i.projectionMatrix.elements[5]+(a?.people[g].value??0)*3.4),c=r||i.position.distanceToSquared(_.position)<o*o,l=r||n.intersectsBox(re);c&&l?(_.parent||e.add(_),te(t,a)):_.parent&&_.removeFromParent(),s.show(g,r||l&&!c)}}),s=Zt(e,r,a);return a.length=0,(e,t,n=!1,r)=>{for(let i of o)i(e,t,n,r);s.update()}}function en(e,t,n){let r=new u;i(r);let a=r.parts.shift(),o=V(817);for(let e=0;e<85;e++){let t=2.4*e,n=.11+.61*o()**2,i=.009+.026*o();r.put(new b(i).scale(1,.5,.81),n<.36&&o()<.6?14106636:o()<.38?7694688:2497559,[n*Math.cos(t),.022+i*.3+Math.max(0,.052-.12*n),n*Math.sin(t)],[t,e,.2])}let c=r.done();for(let r of[!0,!1]){let i=n.map(([e,t],n)=>{let i=(r?a:c).clone().rotateY(n*2.4),o=i.attributes.position,s=new Float32Array(o.count);for(let n=0;n<o.count;n++){let i=o.getX(n),a=o.getZ(n);s[n]=Math.hypot(i,a);let c=r?.006+Math.max(0,o.getY(n)-.015):o.getY(n);o.setXYZ(n,i+e,Ce(i+e,a+t)+c,a+t)}return i.setAttribute(`radius`,new C(s,1)),i}),o=new O(s(i),new v({uniforms:t,vertexColors:!0,side:2,transparent:r,depthWrite:!r,defines:{ASH:Number(r)},vertexShader:`
 attribute float radius;
 varying float r;
 varying vec3 pos, ash;
 void main(){
 pos=position;
 r=radius;
 ash=pow(color,vec3(.4545));
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,fragmentShader:H+`
 varying vec3 ash;
 varying float r;
 void main(){
 float grit=n(pos.xz*192.);
 float flake=billow(pos.xz*13.);
 float heat=(1.-smoothstep(.16,.68,r))*(.93+.07*sin(time*11.+pos.x*6.));
 #if ASH
 float depth=r+.28*(flake-.5)+.13*(grit-.5);
 vec3 dust=mix(vec3(.085,.061,.046),vec3(.43,.366,.305),smoothstep(.37,.82,.68*flake+.32*grit));
 paint(air(dust+ash*.16+vec3(.38,.104,.014)*heat,pos));
 gl_FragColor.a=1.-smoothstep(.37,1.05,depth);
 #else
 vec3 face=normalize(cross(dFdx(pos),dFdy(pos)));
 vec3 c=ash*(.37+.53*flake+.26*face.y+.24*grit);
 float live=smoothstep(.13,.48,ash.r-ash.g);
 c+=vec3(1.,.267,.021)*heat*(.16+live+.64*smoothstep(.68,.8,flake));
 paint(air(c,pos));
 #endif
 }`}));o.material.forceSinglePass=!0,o.renderOrder=r?-3:0,e.add(o)}}function tn(e,t){let n=new k(3.8,6).translate(0,3,0),r=new v({uniforms:e,transparent:!0,depthWrite:!1,vertexShader:`
 varying vec3 pos;
 varying vec2 v;
 varying float seed;
 void main(){
 vec3 p=instanceMatrix[3].xyz;
 vec3 side=normalize(cross(vec3(0.,1.,0.),cameraPosition-p));
 pos=p+position.y*vec3(0.,1.,0.)+side*position.x;
 v=position.xy;seed=p.x*2.49;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,fragmentShader:H+`
 varying vec2 v;
 varying float seed;
 void main(){
 float t=time+seed;
 float h=v.y;
 vec2 p=vec2(v.x-h*.09,h);
 float cloud=billow(p*vec2(3.7,1.7)-vec2(seed,t*.68));
 float s=abs(p.x+(cloud-.5)*(.6+h*.4));
 float smoke=(1.-smoothstep(.0,.14+h*.32,s))*(.12+.38*cloud)*smoothstep(.27,1.,h)*(1.-smoothstep(.8,5.8,h));
 float glow=exp(-3.3*length(p-vec2(0.,.31)));
 float f=0.;
 if(h<1.2 && abs(p.x)<.69){
 float w=billow(vec2(p.x*6.,h*3.-t*4.));
 vec2 a=vec2(p.x+.3*(w-.5)*h,h-.13);
 float tongues=billow(a*vec2(16.,3.9)-vec2(seed,t*5.2));
 f=smoothstep(.0,.25,.62*w+1.07*tongues-.21-length(a*vec2(2.4,1.03)));
 f*=(1.-smoothstep(.0,1.12,h))*(.39+.88*tongues);
 }
 float light=clamp(glow*.92+f*1.4,0.,1.);
 vec3 color=mix(vec3(.34,.384,.463),vec3(1.,.43,.083),light);
 color+=f*f*vec3(.94,.57,.34);
 float alpha=(light+smoke)*(.39+.61*exp(-.09*max(0.,length(cameraPosition-pos)-7.)))*smoothstep(.0,.15,h)*(1.-smoothstep(19.,85.,length(cameraPosition-pos)));
 gl_FragColor=vec4(pow(color,vec3(2.2)),min(1.,alpha));
 #include <colorspace_fragment>
 }`}),i=new ne(n,r,t.length);return t.forEach(([e,t],n)=>i.setMatrixAt(n,new F().makeTranslation(e,Ce(e,t),t))),i}var nn={text:`У костра`,evidence:`reconstruction`,provenance:[],basis:`Люди и их расположение — допущение. Образцы формы из сцен проекта указаны в карточке.`},rn=[[2.8,-2],[5.4,-14],[.5,-25],[-6,-12],[14,-28],[18,-27],[7,-40]],an={id:`courier`,at:[-.754,.724],space:`field`,dress:`guard-horse-officer-1812`,pose:`stand`,turn:-55,height:1.74,years:22,wears:{hat:`forage`,hands:`gloves`},note:nn},on={asleep:{id:`sleep`,at:[1.98,-2.76],space:`field`,dress:`grenadier-1812`,pose:`sit`,turn:-128,height:1.67,years:34,wears:{hat:`forage`,kit:`off`},does:[{act:`doze`,note:nn}],note:nn},warm:{id:`belt`,at:[3.85,-2.15],space:`field`,dress:`grenadier-coat-1812`,pose:`work`,turn:75,height:1.72,years:25,wears:{hat:`bare`,kit:`off`},does:[{act:`warm`,note:nn}],note:nn},watch:{id:`watch`,at:[3.48,-4.66],space:`field`,dress:`grenadier-1812`,pose:`stand`,turn:130,height:1.81,years:44,note:nn}};function sn(e,t,n,r){let i=$t(e,n,on,t,r),a=qt(e,t,n.maps,r),o=new u;e.add(tn(t,rn)),en(e,t,rn);let s=new M(16744742,5,6);s.position.set(2.8,.5,-2),e.add(s);let c=[rn[3],rn[1]].map(([t,n])=>{let r=new M(16746814,5,4.65);return r.position.set(t,U(t,n)+.5,n),e.add(r),r}),l=new u;l.stick([1.68,.218,-2.55],[2.2,.218,-2.94],.23,.237,5258544,40),l.stick([1.68,.218,-2.55],[1.669,.218,-2.543],.203,.203,10057045,36);let d=V(405);for(let e=0;e<27;e++){let t=e*2.4,n=.215+.008*Math.sin(e*13.5),r=.218+Math.sin(t)*n,i=Math.cos(t)*n*.6;l.stick([1.68+i,r,-2.55+1.34*i],[2.2+i,r,-2.94+1.34*i],.011,.016,e%2?3156256:4535075,7)}let f=new w({vertexColors:!0});f.onBeforeCompile=e=>{e.uniforms.wood={value:n.maps.bark},e.uniforms.woodNR={value:n.maps[`bark-NR`]},e.vertexShader=`varying vec3 logPos;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
logPos=position;`),e.fragmentShader=`varying vec3 logPos; uniform sampler2D wood,woodNR;
`+e.fragmentShader.replace(`#include <color_fragment>`,`
 #include <color_fragment>
 vec2 cut=vec2(.6*logPos.x+.8*logPos.z,logPos.y);
 float axis=.8*logPos.x-.6*logPos.z;
 vec2 st=vec2(atan(cut.y,cut.x)*.47746483,axis*1.5);
 vec3 grain=texture2D(wood,st).rgb;
 vec3 pores=texture2D(woodNR,st).rgb;
 float d=length(cut+vec2(.014,.024));
 float ring=sin(d*445.+3.*grain.r+sin(d*48.));
 float end=(1.-smoothstep(-.001,.006,min(axis,.65-axis)))*(1.-smoothstep(.185,.21,length(cut)));
 vec3 heart=vec3(.21,.119,.065)*(.89+.18*ring+.4*pores.r);
 diffuseColor.rgb=mix(diffuseColor.rgb*(.17+3.8*grain)*(.42+pores.x),heart,end);
 float fissure=smoothstep(.58,.87,pores.g+grain.r*.42);
 diffuseColor.rgb*=1.-.62*fissure*(1.-end);
 diffuseColor.rgb*=.54+.44*smoothstep(-.224,-.031,logPos.y);
 `).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor=.49+.5*pores.b;`)};let p=new O(l.done().translate(-1.68,-.218,2.55),f);p.position.set(1.68,.218,-2.55);let m=p.clone();m.position.set(3.67,W(3.67,-13.16)+.209,-13.16),m.rotation.y=-1.31,m.rotation.z=Math.atan2(W(4.23,-12.72)-W(3.67,-13.16),.54),m.scale.setScalar(1.07),e.add(p,m);for(let e=0;e<156;e++){let t=d()*5-1.5,n=d()*5-2.64,r=.011+d()**3*.049;Math.hypot(t-2.8,n+2)<1||o.put(new te(r).scale(1,.37,.93),e%2?4998199:3155747,[t,.004,n],[.1,t,.23])}for(let e=0;e<12;e++){let e=-1.14+.13*(d()-.5),t=2.99+.26*(d()-.5);o.stick([t,.048,e],[t+.62+d()*.34,.047,e+.31*(d()-.5)],.015,.008,4928033,6)}return o.painted(R[`field-musket`](0).rotateY(.91).translate(1.91,.009,.57)),o.painted(R[`field-pouch`](0).rotateY(-.72).translate(1.88,.002,.94)),e.add(new O(o.done(),new w({vertexColors:!0}))),(e,t=e,n=!1,r,o)=>{s.intensity=5.4+.62*Math.sin(11*e)+.32*Math.sin(19.8*e+.47),c[0].intensity=5.6+.65*Math.cos(9.3*e),c[1].intensity=6.6+.72*Math.sin(8.7*e),i(e,a(t,o),n,r)}}function cn(e){let t=new F,n=new F,r=new N,i=new N,a=new N,o=new N,s=new N,c=new L,l=at.map((l,u)=>{let d=[`root`,`upper`,`lower`,`pastern`,`hoof`].map(t=>e[t+l]),f=d.map(e=>e.matrixWorld.clone()),p=d[0].parent.matrixWorld.clone().invert(),m=f.map(e=>new N().setFromMatrixPosition(e)),h=m.map(e=>e.clone()),g=f.map(e=>e.clone()),_=m[0].distanceTo(m[1]),v=m[1].distanceTo(m[2]),y=m[2].distanceTo(m[3]),b=u<2;return e=>{if(!e){for(let e of d)e.matrixAutoUpdate=!0;return}let l=e.feet[u],[,x,S,C,w]=h;w.set(l.x,l.y+m[4].y-.001,l.z).applyMatrix4(t),C.copy(w),C.y+=(b?.124:.104)-l.lift*.043,C.z+=(b?.061:.066)-l.lift*(b?.166:.025);let T=h[0],E=C.z-(b?-.483:.672);T.copy(m[0]),b&&(T.z+=.128*E),a.subVectors(C,T);let D=v+y-(b?.001:.009),O=Math.max(.001,a.length());a.normalize();let k=Math.min(O,_+D-5e-4);T.addScaledVector(a,O-k);let A=(_*_+k*k-D*D)/(2*k*_),j=Math.min(Math.acos(Math.max(-1,Math.min(A,1))),b?.215+.29*l.lift:.246+.32*l.lift);o.set(0,-a.z,a.y).normalize(),x.copy(T).addScaledVector(a,_*Math.cos(j)).addScaledVector(o,(b?-1:1)*_*Math.sin(j)),a.subVectors(C,x);let M=Math.max(.001,a.length());a.normalize();let ee=(M*M+v*v-y*y)/(2*M),N=Math.sqrt(Math.max(0,v*v-ee*ee));o.set(0,-a.z,a.y).normalize(),S.copy(x).addScaledVector(a,ee).addScaledVector(o,b?N:-N);for(let e=0;e<d.length;e++){e<4?(r.subVectors(m[e+1],m[e]).normalize(),i.subVectors(h[e+1],h[e]).normalize(),c.setFromUnitVectors(r,i),n.makeRotationFromQuaternion(c)):(n.makeRotationY(l.yaw),l.lift&&n.multiply(g[e].makeRotationX(-.58*l.lift)),n.premultiply(t),n.setPosition(0,0,0)),s.copy(m[e]).applyMatrix4(n).negate().add(h[e]),g[e].multiplyMatrices(n.setPosition(s),f[e]);let a=d[e];a.matrixAutoUpdate=!1,e?a.matrix.copy(g[e-1]).invert():a.matrix.copy(p),a.matrix.multiply(g[e]),a.matrixWorldNeedsUpdate=!0}}}),u=!1;return(e,n)=>{if(n||u){u=!!n,t.copy(e).invert();for(let e of l)e(n)}}}var ln=8669749,un=2169110,dn=4269853,fn=14064206,pn=12101783,mn=[...h,o([.042,1.665,-1.097],[.059,.11,.1],.028),o([.019,1.407,-1.387],[.05,.052,.079],.028),o([.024,1.438,-1.423],[.045,.049,.046],.023),o([.013,1.37,-1.342],[.037,.042,.045],.024)];function hn(e,t,r,i,o,s,c,l){let u=a(t,r,i,o,s,c,l),d=i[0][0]>0;for(let t of d?[1,-1]:[1])e.rows(u.length,s,!0,(i,a)=>{let{p:[o,s,c],n:[l,p,m]}=u[i][a],h=(.38+.62*n(-.04,.16,f(r,o+.16*l,s+.16*p,c+.16*m)))*(d?.26+.74*n(.32,.81,s):1);e.vertex([o*t,s,c],[l*t,p,m],ln,0,h)})}function gn(e){let t=V(50);for(let n of[-1,1]){e.rows(28,36,!0,(t,r)=>{let i=t/27,a=r/36*2*Math.PI,o=Math.sin(a),s=Math.cos(a),c=Math.sin(Math.PI*i),l=4e-4+Math.sqrt(1-i)*(.026+.029*c),u=Math.max(0,-s)**3*c*.034,d=l*(.69*s-.26*o*n)+u,f=s<0&&Math.abs(o)>.72;e.vertex([n*(.052+.044*i+.012*c*(i-.62)+o*l),1.841+.15*i-.013*c*o,-1.026+.019*c-.021*i+d],[n*o,.19,s],f?8804414:s<0?9000262:5255200,5,s<0?.8-.51*c:.86)}),e.oval([n*.087,1.756,-1.172],[.017,.015,.023],2430217,4,n*.31,-.23),e.oval([n*.1,1.756,-1.176],[.005,.006,.014],591622,4,n*.31,-.23);for(let r of[-1,1]){let i=[];for(let e=0;e<=12;e++){let t=e/12,a=Math.sin(t*Math.PI);i.push([n*(.079+.018*a+.006*t),1.75+.009*t+r*(r>0?.013:.011)*a,-1.199+.051*t])}if(e.line(i,r>0?.0048:.0034,3482142,0,.69,22),r>0)for(let r=2;r<12;r++){let[a,o,s]=i[r];e.line([[a,o,s],[a+n*.006,o-.001,s-.001],[a+n*(.007+.006*t()),o+.002,s-.003]],64e-5,un,1,.09,4)}}e.oval([n*.102,1.76,-1.181],[.0024,.0021,.0052],13887220,7,n*.35),e.oval([n*.104,1.753,-1.177],[.0014,.0011,.0018],16758120,7),e.oval([n*.053,1.439,-1.449],[.014,.023,.017],1051916,2,n*.78,-.56),e.line([[n*.066,1.426,-1.425],[n*.067,1.445,-1.434],[n*.049,1.464,-1.456],[n*.035,1.451,-1.467],[n*.044,1.43,-1.464]],.006,4732978,0,.63,24),e.line([[n*.001,1.352,-1.411],[n*.041,1.361,-1.389],[n*.056,1.39,-1.351],[n*.05,1.425,-1.314]],.003,1445647,0,.6,18);for(let i=0;i<33;i++){let i=1.371+t()*.045,a=-1.436+t()*.06,o=n*r(mn,[0,i,a],1,0,0,.2);e.line([[o,i,a],[o+n*.01,i-.004,a-.007],[o+n*t()*.025,i-.014*t(),a-.02*t()]],26e-5,5782570,1,.12,4)}let i=[[n*.076,1.879,-1.036],[n*.095,1.802,-1.09],[n*.111,1.706,-1.136],[n*.094,1.626,-1.192],[n*.074,1.55,-1.26],[n*.075,1.478,-1.313]];e.line(i,.014,dn,2,.88,35,[0,1,-1]),e.line(i.map(([e,t,r])=>[e+n*.0028,t+.006,r-.007]),8e-4,10054468,2,.94,35);for(let[t,r,a]of[i[1],i[4],i[5]])e.oval([t+.004*n,r,a],[.003,.004,.004],fn,3);e.add(new de(.03,.0043,10,36).rotateY(Math.PI/2).translate(n*.078,1.45,-1.312),pn,3),e.oval([n*.078,1.45,-1.312],[.006,.009,.009],fn,3),e.line([[n*.061,1.858,-1.046],[n*.106,1.753,-1.029],[n*.113,1.652,-1.048],[n*.081,1.548,-1.094],[0,1.524,-1.104]],.011,dn,2,1,26,[0,0,1]);for(let t of[-1,1]){let r=1.69+t*.016,i=-1.146+t*.01;e.line([[n*.115,r-.008,i+.013],[n*.115,r+.008,i-.013]],.0019,fn,3,1,3),e.line([[n*.115,1.674+t*.008,-1.156-t*.013],[n*.115,1.706+t*.008,-1.136-t*.013]],.0019,fn,3,1,3)}}for(let t of[.177,.7]){let n=d(mn,p,t,64,.2),r=n.at.map((e,t)=>[e[0]+n.out[t][0]*.007,e[1]+n.out[t][1]*.007,e[2]+n.out[t][2]*.007]);r.push(r[0]),e.line(r,.014,dn,2,1,80,n.along);for(let t of[-1,1])e.line(r.map(([e,r,i])=>[1.028*e,r+t*.01*n.along[1],i+t*.01*n.along[2]]),.0013,10121805,2,1,80)}}function _n(e){let i=V(1773),a=()=>[2038039,3154203,1643541,4204319][Math.floor(i()*4)];e.rows(94,24,!1,(n,i)=>{let a=.068+.91*n/93,o=-.46+i/23*1.92,{p:s,y:u,z:d}=t(l,a),f=Math.sin(o),p=-Math.cos(o)*d,m=Math.cos(o)*u,h=r(c,s,f,p,m,.5)+.017+.005*Math.sin(37*a)-.041*((i/23-.5)*2)**4-.034*((n/93-.5)*2)**8;e.vertex([f*h,s[1]+p*h,s[2]+m*h],[f,p,m],2169107,1)});for(let o=0;o<562;o++){let s=.12+.88*i(),u=(.65+.56*i()+.13*Math.sin(s*47))*1.85,d=[];for(let e=0;e<=8;e++){let a=e/8,{p:f,y:p,z:m}=t(l,Math.max(.008,s-a*(.165+.066*Math.sin(17*s)+.041*Math.sin(47*o)))),h=-.45+.19*Math.sin(15*o)+a*u+.06*Math.sin(a*7+s*38),g=Math.sin(h),_=-Math.cos(h)*m,v=Math.cos(h)*p,y=r(c,f,g,_,v,.5)+.019+.004*i()-.041*(1-n(0,.3,a));d.push([g*y,f[1]+_*y-.043*a*a,f[2]+v*y+.009*Math.sin(6*a+33*s)])}e.line(d,.0011+i()*.00193,a(),1,.026,12,[0,.58,1])}for(let t=0;t<99;t++){let t=(i()-.5)*.095,n=i();e.line([[t,1.88,-1.005],[t-.018,1.888+n*.004,-1.09],[t*.86,1.864+n*.008,-1.155],[t*.68+.011,1.856-.099*n,-1.171-.08*n]],.0028,a(),1,.09,10),e.line([[t,1.37,.81],[t,1.35,.956],[t*1.67,1.07,1.034],[t*1.88,.73,1.028+n*.05],[t*.85,.22+.27*i(),.93+n*.18]],.012,a(),1,.16,16)}}function vn(e){let t=(e,t,i)=>{let a=Math.sin(e),o=Math.cos(e),s=[0,1.185,t],l=r(c,s,a,o,0,.58)+i+.019*n(-.52,.08,o);return[l*a,s[1]+l*o,t]};e.rows(18,108,!0,(n,r)=>{let i=r*Math.PI/54,a=-.228+.076*n/17;e.vertex(t(i,a,.008+.003*Math.sin(n*.56)),[Math.sin(i),Math.cos(i),0],n===1||n===16?9462852:4466196,2)});for(let n of[-.227,-.154])e.line(Array.from({length:97},(e,r)=>t(r*Math.PI/48,n,.008)),.0038,4992795,2,1,98);e.rows(37,41,!1,(t,i)=>{let a=(t/36-.5)*.91,o=(i/40-.5)*3.49,s=Math.sin(o),l=Math.cos(o),u=[0,1.185,a],d=r(c,u,s,l,0,.56)+.021+.057*n(.24,.455,Math.abs(a))*n(.33,.9,Math.abs(s)),f=Math.min(t,36-t,i,40-i);e.vertex([s*d,u[1]+l*d,a],[s,l,0],f===1?11369800:f===2?8594460:2371884,6)}),e.rows(49,37,!1,(t,n)=>{let r=n/18-1,i=(t/48-.5)*.58,a=i/.29,o=.167+.042*a+.028*a*a,s=1.51+.057*a*a+.018*a;e.vertex([r*o,s-.085*r*r,i],[r,.88,-.58*a],n===1||n===35?10646338:6372134,2,.89+.09*a)});for(let t of[-1,1]){let n=[];e.rows(65,26,!0,(r,i)=>{let a=r/32-1,o=i*Math.PI/13,s=Math.cos(o),c=Math.sin(o),l=.215+.021*t,u=1.585+.043*t,d=l*a,f=u-.156*a*a,p=t*(.26-.083*a*a),m=.051-.014*a*a,h=[d+.017*s*a,f+m*s,p+.047*c+t*s*.014];e.vertex(h,[1.18*a*s,s,c],4269594,2,.82+.17*s),i===0&&n.push(h)}),e.line(n,.0038,9397568,2,1,64)}for(let t of[-1,1])e.rows(33,17,!1,(n,r)=>{let i=n/16-1,a=r/16,o=-.015+.238*i,s=.146+.037*i+.103*a-.022*a*a,c=1.476+.051*i*i+.022*i-.146*a*a;e.vertex([t*s,c,o],[t*a,.79-a*.56,i*.54],n===1||n===31?8409654:4270366,2)}),e.line([[t*.173,1.48,-.24],[t*.213,1.452,-.112],[t*.243,1.442,.083],[t*.206,1.509,.264]],.0062,8541246,2,1,28);e.line([[-.31,1.485,.397],[-.19,1.537,.398],[0,1.575,.398],[.19,1.537,.398],[.31,1.485,.397]],.081,8942686,6,1,16);for(let t of[-1,1]){e.oval([t*.31,1.485,.397],[.009,.078,.079],7430477,6);for(let n=0;n<4;n++)e.add(new de(.017+n*.017,.0032,6,28).rotateY(Math.PI/2).translate(t*.32,1.485,.397),4864816,6);for(let n of[-.013,-.005,.003,.011])e.add(new de(.08,.006,8,24).rotateY(Math.PI/2).translate(t*(.21+n),1.527,.397),dn,2);let n=[];e.rows(27,80,!0,(r,i)=>{let a=i*Math.PI/40,o=r/26*Math.PI,s=Math.sin(o),c=Math.cos(a)*s,l=Math.sin(a)*s,u=.269+.034*Math.cos(o)-.045*c-.015*c*c-.009*l,d=[t*u,1.335+.177*c+.028*l,-.032+.218*l+.042*c-.044*c*c];e.vertex(d,[t*Math.cos(o),.37*Math.cos(o)+.35*c,.21*l],r===10?7753788:5649183,2,.9+.1*c),r===10&&n.push([d[0]+.002*t,d[1],d[2]])}),e.line([...n,n[0]],.0031,8606264,2,1,80);for(let n of[-.154,.114])e.oval([t*.289,1.351,n],[.013,.011,.011],fn,3);for(let n of[1.106,1.138])e.line([[t*.296,n,-.23],[t*.3,n,-.193],[t*.294,n,-.153]],.0033,fn,3,1,8);for(let n of[-.228,-.153])e.line([[t*.294,1.106,n],[t*.296,1.138,n]],.003,fn,3,1,3);e.line([[t*.216,1.45,-.06],[t*.326,1.323,-.013],[t*.334,1.14,.031],[t*.308,.988,.025]],.019,3284503,2,.82,18,[0,0,1]),e.line([[t*.309,.993,.024],[t*.321,.944,-.028],[t*.32,.86,-.041],[t*.32,.86,.092],[t*.32,.944,.073],[t*.309,.993,.024]],.006,pn,3,1,24),e.line([[t*.309,.856,-.044],[t*.309,.856,.093]],.012,pn,3,1,3)}}function yn(t,r){let i=new Z;hn(i,mn,[...mn,...e],p,62,56,.24,[9,11]),gn(i),_n(i),vn(i);let a=new F,o=new F,c=new v({uniforms:{...t,tooling:{value:r.maps.hide},toolingNR:{value:r.maps[`hide-NR`]},neck:{value:a}},vertexColors:!0,side:2,vertexShader:bn,fragmentShader:xn}),l=new O(i.finish(),c),{horse:u}=r,d=Mt(u);u.traverse(e=>{if(!(e instanceof le))return;let t=e.geometry.getAttribute(`position`).count;e.geometry.setAttribute(`kind`,new C(new Uint8Array(t).fill(e.name===`Feet`?2:0),1)),e.material=c,e.boundingSphere=new S(new N(0,1,0),1.58)});let f=u.getObjectByName(`Barrel`),m=u.getObjectByName(`Feet`);f.geometry=s([f.geometry,m.geometry]),m.removeFromParent();let h=cn(d.bones);l.add(u),l.position.set(-1.15,0,0),l.rotation.y=-1.76,l.updateMatrixWorld();let g=new F().makeTranslation(0,-1.36,.58),_=new F().makeTranslation(0,1.36,-.58),y=new x;function b(e,t){if(t){let{x:e,z:n,yaw:r,lift:i,pitch:a,roll:o}=t,s=.55*Math.sin(r),c=.55*Math.cos(r),u=Math.atan2(W(e-s,n-c)-W(e+s,n+c),1.1);l.rotation.set(a+u,r,o,`YXZ`),l.position.set(e+Math.cos(r)*o,W(e,n)+i,n-Math.sin(r)*o)}else l.position.set(q.x,0,q.z),l.rotation.set(0,q.yaw,0);l.updateWorldMatrix(!0,!1),h(l.matrixWorld,t),y.set(-.026+.054*Math.sin(.84*e)+.033*Math.sin(e*1.93),-.082-.057*Math.sin(e*.78),.013*Math.sin(1.81*e)),t&&(y.x=.45*y.x+t.hands*1.56-t.pitch*.38,y.y=.35*y.y+t.turn*.138),a.makeRotationFromEuler(y).premultiply(_).multiply(g);let r=(e+1.5)%12,i=n(5,5.65,r)-n(8.8,9.54,r),s=4*i*(1-i);return t||(d.turn(`upperForeB`,.148*i+.41*s),d.turn(`lowerForeB`,-.74*s),d.turn(`pasternForeB`,.32*s-.148*i)),o.multiplyMatrices(l.matrixWorld,a)}return{mesh:l,pose:b}}var bn=`
 uniform float time;
 #include <skinning_pars_vertex>
 uniform mat4 neck;
 attribute float kind;
 varying vec3 rest,pos,N,pigment;
 flat varying int surface;
 void main(){
 rest=position;
 pigment=color.rgb;
 surface=int(kind+.5);
 vec3 transformed=position,objectNormal=normal;
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <skinning_vertex>
 vec3 p=transformed;
 float w=(1.-smoothstep(-.91,-.49,p.z))*smoothstep(.99,1.21,p.y);
 if(surface==5) {
 float turn=smoothstep(.55,.96,sin(time*1.18+step(0.,p.x)*2.1));
 p.z+=max(0.,p.y-1.861)*turn*.55;
 p.x+=sign(p.x)*max(0.,p.y-1.873)*turn*.21;
 }
 if(surface==1){
 if(p.z>.8) p.x+=.145*max(0.,1.24-p.y)*sin(time*1.51+p.y*1.4);
 else p.x+=.004*sin(2.7*time+33.*p.z+3.*p.y);
 }
 if(p.z>-.44 && p.z<.5) p.x*=1.+.013*sin(time*1.79)*max(0.,1.-abs(p.y-1.15)*3.4);
 p=mix(p,(neck*vec4(p,1.)).xyz,w);
 pos=(modelMatrix*vec4(p,1.)).xyz;
 N=mat3(modelMatrix)*mix(objectNormal,mat3(neck)*objectNormal,w);
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,xn=`
 uniform sampler2D grain,tooling,toolingNR;
 uniform mat4 modelMatrix;
 varying vec3 rest,pos,N,pigment;
 flat varying int surface;
 float noise2(vec2 p){return texture2D(grain,p/256.).r;}
 void main(){
 vec3 eye=normalize(cameraPosition-pos),n=normalize(N);
 vec3 c=pigment;
 vec2 q=vec2(rest.z+.64*rest.x,rest.y-.31*rest.x);
 float lay=noise2((q*mat2(.76,-.65,.65,.76))*vec2(166.,1420.))-.5;
 float skin=noise2(q*737.)-.5;
 float fleck=noise2(q*34.)-.5;
 float velvet=(1.-smoothstep(1.42,1.57,rest.y))*(1.-smoothstep(-1.33,-1.21,rest.z));
 float shine=.045, polish=28.;
 if(surface==0){
 if (rest.z>-.97){
 float nap=noise2(q*vec2(93.,513.)+fleck*.4);
 float shade=1.-.47*(1.-smoothstep(.41,.533,abs(rest.z)))*smoothstep(1.026,1.25,rest.y);
 c*=shade*(.81+.14*nap+.16*noise2(q*9.));
 c*=1.-.24*(1.-smoothstep(.22,.52,rest.y));
 }
 if(rest.z<-1.08){
 c=mix(c,vec3(.055,.045,.042),velvet);
 float stripe=abs(rest.x-.008*sin(rest.y*33.)+.008*fleck);
 float blaze=(1.-smoothstep(.006,.012,stripe+.007*skin-.017*exp(-pow(abs(rest.y-1.802)*23.,2.))));
 c=mix(c,vec3(.54,.436,.32),blaze*(1.-smoothstep(-1.19,-1.08,rest.z))*smoothstep(1.495,1.66,rest.y)*(1.-smoothstep(1.812,1.865,rest.y)));
 }
 c*=.8+.27*lay+.11*skin+.19*fleck;
 float crest=smoothstep(1.16,1.52,rest.y)*(1.-smoothstep(-.79,-.32,rest.z));
 float nap=noise2(vec2(rest.z-.41*rest.y,rest.x+.32*rest.y)*vec2(64.,782.));
 c=mix(c,c*vec3(.63,.425,.245)*(.69+.58*nap),crest);
 shine=mix(.055+.031*lay,.009+.013*nap,crest);
 polish+=57.*crest;
 n=normalize(n+.052*vec3(lay,skin,fleck));
 }else if(surface==1){
 if(rest.z<-.35) n=normalize(.19*n+mat3(modelMatrix)*vec3(.6*rest.x,.66,-.21));
 c*=.79+.24*lay+.13*fleck;
 shine=.009;polish=12.;
 }else if(surface==5){
 float velvet=texture2D(grain,vec2(rest.x*6.,rest.y*.87)).r;
 c*=vec3(1.19,1.13,1.08)*(.77+.33*velvet);
 c+=vec3(.103,.042,.014)*pow(1.-abs(dot(n,eye)),3.);
 shine=.019;
 }else if(surface==2){
 c*=1.+skin*.34+fleck*.25;
 shine=.064;polish=54.;
 if(rest.z>-.52){
 vec3 pores=texture2D(toolingNR,q*3.15).rgb;
 c*=.74+.53*texture2D(tooling,q*3.15).r;
 n=normalize(n+.29*vec3(0.,pores.xy-.5));
 polish=18.+54.*(1.-pores.b);
 }
 }else if(surface==3){
 shine=.28;polish=46.;
 }else if(surface==4){
 shine=.39;polish=170.;
 }
 vec3 sky=normalize(vec3(-.18,.44,-.97));
 vec3 d=vec3(1.57,.8,2.24)-pos;
 vec3 fire=normalize(d);
 vec3 amber=vec3(1.,.376,.109)*6.8/(1.+dot(d,d));
 float facing=clamp(dot(n,eye),0.,1.);
 float rim=pow(1.-facing,3.);
 vec3 light=vec3(.39,.52,.78)*(.56+.44*n.y)+vec3(1.,.74,.61)*max(dot(sky,n),0.)*1.51;
 light+=amber*max(0.,dot(fire,n));
 vec3 r=reflect(-eye,n);
 vec3 gloss=vec3(.58,.72,1.)*pow(max(0.,r.y),3.)*(.42+.23*fleck);
 gloss+=vec3(1.,.8,.69)*pow(max(0.,dot(r,sky)),polish*.3)*1.4+amber*pow(max(0.,dot(r,fire)),polish);
 vec3 edge=surface==0?vec3(.53,.32,.18):vec3(.7,.79,.94);
 vec3 rgb=c*light+gloss*shine+edge*rim*(.024+.17*shine)*max(0.,n.y+.32);
 if(surface==7)rgb=c;
 gl_FragColor=vec4(rgb*(.56+.44*smoothstep(.0,.23,rest.y)),1.);
 #include <colorspace_fragment>
 }`;function Sn(e){let t=new N,n=new N,r=new N,i=new L,a=new N,o=new F,s=new F,c=new F,l=[`L`,`R`].map((l,u)=>{let d=u?-1:1,f=[`thigh`,`shin`,`foot`].map(t=>e[t+l]),p=f.map(e=>e.matrixWorld.clone()),m=p.map(e=>new N().setFromMatrixPosition(e)),h=f.map(e=>e.matrix.clone()),g=e.pelvis.matrixWorld.clone().invert(),_=m.map(e=>e.clone()),v=m.map(e=>e.clone()),y=f.map(e=>e.quaternion.clone()),b=f.map(e=>e.position.clone());function x(){for(let e=0;e<3;e++)y[e].copy(f[e].quaternion),b[e].copy(f[e].position)}function S(e,l,x){let S=x<0?!u:!!u,C=Y((e-(S?.02:.29))/(S?.39:.48)),w=S?0:Math.sin(Math.PI*Y((e-.22)/.64));_[1].set(d*(.335+.157*w),.645+.15*l,.233+.57*l-.3*w),_[2].set(d*(.34+.15*w),.274-l+.56*w,-.034-.52*w);for(let e=0;e<3;e++)e<2?(n.subVectors(m[e+1],m[e]).normalize(),r.subVectors(_[e+1],_[e]).normalize(),i.setFromUnitVectors(n,r)):i.setFromAxisAngle(t.set(0,1,0),d*.154),o.makeRotationFromQuaternion(i),a.copy(m[e]).applyMatrix4(o).negate().add(_[e]),c.multiplyMatrices(o.setPosition(a),p[e]),e?h[e].copy(s).invert():h[e].copy(g),h[e].multiply(c),s.copy(c),v[e].setFromMatrixPosition(h[e]),f[e].position.lerpVectors(b[e],v[e],C),f[e].quaternion.slerpQuaternions(y[e],i.setFromRotationMatrix(h[e]),C)}return{remember:x,pose:S}});return{remember(){for(let e of l)e.remember()},pose(e,t,n=1){for(let r of l)r.pose(e,t,n)}}}function Cn({man:e,attach:t,turn:n}){let r=e.getObjectByName(`Hands`);r.geometry=r.geometry.clone();let i=r.geometry.getAttribute(`position`),a=r.geometry.getAttribute(`normal`);for(let e=0;e<i.count;e++){let t=Math.abs(i.getX(e)),n=i.getY(e),r=i.getZ(e),o=Math.exp(-(((r-.057)/.023)**2+((n-.746)/.039)**2)),s=I.smoothstep(t,.233,.253),c=Math.exp(-(((n-.71)/.013)**2))*(.6+.4*Math.cos((r-.012)*283)),l=Math.sin(409*n+51*r+1.6*Math.sin(r*83))*Math.exp(-(((n-.78)/.02)**2)),u=.0021+.004*o+s*(.0046*c+.0018*l);i.setXYZ(e,i.getX(e)+u*a.getX(e),n+u*a.getY(e),r+u*a.getZ(e))}r.geometry.computeVertexNormals();let o=new w({vertexColors:!0,roughness:.72,side:2}),s=new w({vertexColors:!0,metalness:.43,roughness:.56}),c=[];for(let e of[`R`,`L`]){let r=e===`R`?-1:1;function l(t){for(let i=2;i<=5;i++)n(`d`+i+`1`+e,i===2?.06:i===5?-.105:-.04,i===5?r*.26:0,-r*(.28+t*(.64+.027*(i-2)))),n(`d`+i+`2`+e,0,0,-r*(.41+t*.86)),n(`d`+i+`3`+e,0,0,-r*(.16+t*.47));n(`d11`+e,.38*t,r*.02*t,-r*.08*t),n(`d12`+e,.06+.48*t,r*.17*t,-r*.18*t),n(`d13`+e,.64*t,-r*.14*t)}l(+(e===`R`));let u=new Z;for(let e of[-1,1]){let t=[];for(let n=0;n<23;n++){let o=n/22,s=.803-(e<0?.081:.064)*o,c=.012+e*(.022+.012*o-(e>0?.009*Math.sin(Math.PI*o):0)),l=0,u=0;for(let e=0;e<i.count;e++){if(r*i.getX(e)<.227||r*a.getX(e)<.22)continue;let t=(i.getY(e)-s)**2+(i.getZ(e)-c)**2;if(t>12e-5)continue;let n=1/(9e-6+t)**2;l+=n,u+=i.getX(e)*n}l>0&&t.push([u/l+r*45e-5,s,c])}t.length>1&&(u.line(t,.00128,5845021,2,.51,36),u.line(t.map(([t,n,i])=>[t+r*46e-5,n,i-e*.0015]),65e-5,9724221,2,.45,36))}t(`hand`+e,new O(u.finish(),o));let d=new Z;d.rows(18,48,!0,(e,t)=>{let n=e/17,i=-t*Math.PI/24,a=.017+.022*Math.sin(n*Math.PI/2);d.vertex([r*.233+a*Math.cos(i),.802-.0035*Math.sin(n*Math.PI)+.004*n,.012+(a+.007)*Math.sin(i)],[Math.cos(i)*.36,-1,Math.sin(i)*.36],e===16?8606260:5321246,2,.69+.31*n)});for(let e of[.819,.851]){let t=r*(.274+.13*(e-.814)),n=.011;d.oval([t,e,n],[.0038,.008,.008],9923380,3),d.add(new de(.0068,76e-5,6,32).rotateY(Math.PI/2).translate(t+r*.002,e,n),12817236,3),d.oval([t+r*.003,e,n],[.0015,.005,.005],11961926,3)}for(let e of[.801,.87])d.add(new de(e<.81?.039:.051,.00145,8,46).scale(1,1.13,1).rotateX(Math.PI/2).translate(r*.233,e,.012),6701867,2);t(`arm`+e,new O(d.finish(),s));let f=new y;t(`hand`+e,f);let p={top:new N,palm:new N,exit:new N},m=+(e===`R`);c.push(e=>(m!==e&&(l(e),m=e),f.updateWorldMatrix(!0,!1),p.top.set(r*.216,.715,.056).applyMatrix4(f.matrixWorld),p.palm.set(r*.206,.718,.012).applyMatrix4(f.matrixWorld),p.exit.set(r*.208,.724,-.029).applyMatrix4(f.matrixWorld),p))}return{right:c[0],left:c[1]}}function wn(e,t){let n=e.man.getObjectByName(`Coat`),r=[];for(let t of[`chest`,`pelvis`,`armL`,`armR`,`handL`,`handR`]){let i=e.bones[t],a=n.skeleton.bones.indexOf(i);for(let e of[...i.children]){if(!(e instanceof O))continue;let n=e.geometry,i=n.getAttribute(`position`).count,o=new C(new Float32Array(i*3),3),s=new C(new Uint8Array(i*4),4),c=new C(new Uint16Array(i*4),4);for(let r=0;r<i;r++){c.setX(r,a),s.setX(r,1);let i=t.startsWith(`arm`)&&n.getAttribute(`kind`).getX(r)===2;o.setXYZ(r,n.getAttribute(`kind`).getX(r)===6?1:i?.83:e.material.roughness,i?0:e.material.metalness,+(t===`pelvis`))}n.setAttribute(`skinIndex`,c),n.setAttribute(`skinWeight`,s),n.setAttribute(`finish`,o),r.push(n),e.removeFromParent()}}let i=new le(s(r),t);i.bind(n.skeleton,n.bindMatrix),i.name=`Uniform`,i.boundingSphere=new S(new N(0,1,0),1.45),n.parent.add(i)}function Tn(e,t){let n=Lt(t,8,`cap`,2308142,3422514),{man:r,turn:i,attach:a}=n,o=Sn(n.bones),s=Cn(n),c={value:0},l=r.getObjectByName(`Face`),u=n.bones.skull,d=new Z;for(let e of[-1,1])d.rows(26,41,!1,(t,n)=>{let r=t/25,i=(e>0?40-n:n)/40,a=e*(Math.PI-.11*r*r-i*(1.96-1.18*r)),o=.187+.025*r+.006*Math.sin(15*a+r),s=.978-r*(.265-.065*i),c=n===0||n===40||t===25;d.vertex([Math.sin(a)*o,s,Math.cos(a)*o*.793-.045*r],[Math.sin(a),-.15,Math.cos(a)],c?5775902:1319965,6,.56+.19*Math.sin(a*14))}),d.oval([.056*e,.952,-.15],[.009,.009,.005],8872504,3);d.rows(24,70,!0,(e,t)=>{let n=e/23,r=t/70*Math.PI*2,i=.203-.02*n+.0018*Math.cos(n*37+2.8*Math.sin(3*r));d.vertex([i*Math.sin(r),.968+.076*n+.009*Math.cos(3*r),i*.76*Math.cos(r)],[Math.sin(r),.22*Math.sin(n*37),Math.cos(r)],e%9==0?8675382:11183249,3,.79)});for(let e of[0,.075])d.line([[.17,.99,-e],[.206,.89,-e],[.204,.816,-.043-1.9*e]],.012,5584677,2,1,16,[0,0,1]);d.line([[.205,.91,.064],[.202,.735,-.131],[.211,.492,-.345],[.216,.272,-.572]],.021,3417373,2,.62,38),d.line([[.216,.283,-.562],[.215,.251,-.596]],.016,10056524,3,.71,5),d.line([[.205,.913,.061],[.19,.997,.162]],.013,3745815,2,1,12),d.line([[.195,.985,.15],[.251,.936,.163],[.262,.889,.091],[.194,.91,.051]],.006,10053170,3,1,18);let f=new w({vertexColors:!0,side:2,roughness:.8});f.onBeforeCompile=e=>{e.uniforms.seated=c,e.uniforms.twill={value:t.maps.wool},e.vertexShader=`uniform float seated; attribute vec3 finish; varying vec2 surfaceFinish, warp;
`+e.vertexShader.replace(`#include <begin_vertex>`,`
 #include <begin_vertex>
 surfaceFinish=finish.xy;
 warp=vec2(position.x+.42*position.z,position.y)*3.5;
 float hem=seated*finish.z*(1.-smoothstep(.70,.98,position.y));
 transformed.x+=sign(position.x)*hem*.192;
 transformed.z-=.14*hem;
 transformed.y+=hem*(.95-position.y)*.67;
 `),e.fragmentShader=`uniform sampler2D twill; varying vec2 surfaceFinish, warp;
`+e.fragmentShader.replace(`#include <roughnessmap_fragment>`,`float roughnessFactor=surfaceFinish.x;`).replace(`#include <opaque_fragment>`,`
 if(surfaceFinish.x>.99){
 float nap=texture2D(twill,warp).r;
 float pleat=.78+.22*cos(warp.x*27.+warp.y*3.);
 outgoingLight*=vec3(.76,1.,.89)*(.17+.47*nap)*pleat;
 }
 #include <opaque_fragment>
 `).replace(`#include <lights_physical_fragment>`,`
 #include <lights_physical_fragment>
 if(surfaceFinish.x>.99) material.specularColor*=.072;
 `).replace(`#include <metalnessmap_fragment>`,`float metalnessFactor=surfaceFinish.y;`)},a(`pelvis`,new O(d.finish(),f)),wn(n,f),r.rotation.y=Math.PI+I.degToRad(e.turn),r.scale.setScalar(e.height/1.745),r.position.set(e.at[0],0,e.at[1]),i(`thighL`,-.156,.12,.062),i(`shinL`,.265),i(`footL`,-.109,.09,-.062),i(`thighR`,.039,-.23,.058),i(`footR`,-.039,-.07,-.058),Rt(r,n.bones),o.remember();let p=r.position.clone(),m=r.quaternion.clone(),h=new N,g=new L,_=new N(0,1,0),v=new L().setFromAxisAngle(_,Math.PI),y=new N,b=new L,x=e=>s.left(e),S=!1;function C(e,t,n,i){let a=Y((n-.1)/.65),s=e?.seat??0;l.visible=u.visible=!i,c.value=a;let d=e?.beside.side||1;if(n>0||e?.beside.side){if(o.pose(n,s,d),y.set(d*.55*(1-Y((n-.26)/.51)),.668+s,.008).applyMatrix4(t.matrixWorld),y.y+=.168*Math.sin(Math.PI*Y((n-.17)/.83)),e?.beside.side){let{x:t,z:n}=e.beside;h.set(t,W(t,n),n),g.setFromAxisAngle(_,e.yaw+Math.PI+d*.82)}else h.copy(p),g.copy(m);r.position.lerpVectors(h,y,a),r.quaternion.slerpQuaternions(g,b.multiplyQuaternions(t.quaternion,v),Y(n/.77)),S=!0}else S&&=(o.pose(0,0),r.position.copy(p),r.quaternion.copy(m),!1)}function T(e,t,n,r=0,a=!1){C(n,t,r,a);let o=Math.sin(1.73*e),c=Math.sin(.73*e),l=Y(r),u=Y((r-.26)/.59),d=(n?.lean??0)+.32*Math.sin(Math.PI*l),f=n?.hands??0,p=1-l,m=(n?.pitch??0)*d*3.8;return i(`spine`,.053+.57*d,.008*p,-.046*p-(n?.roll??0)*.54),i(`chest`,.045+.009*o+.43*d,-.066*p+.49*m,.027*p-.23*m),i(`neck`,.045-.27*d,.08*p),i(`skull`,-.15*p-.095*Math.sin(.85*e)*p-.47*d,.16*p+.135*Math.sin(.57*e)*p,.028*c),n?.beside.side===-1&&u<1?(i(`upperL`,-.68+l*.055-d+f,-.01,.065),i(`armL`,-1.13-.272*l+.76*f,-.11-.26*l),i(`handL`,.11-.137*l,-.067-.103*l,.014+.087*l),i(`upperR`,.14+u*(-.762-d+f),-.25*(1-u),-.13+u*.065),i(`armR`,-.49+u*(-.912+.62*f),-.13+u*.502),i(`handR`,-.11+.09*u,.173*u,-.106*u),{right:s.right(u),left:x(1),split:u,reverse:!0}):(i(`upperR`,-.684-.021*c+l*.062-d+f-m,.01,-.056-.009*l),i(`armR`,-1.13-.041*o-.272*l+.62*f+1.24*m,.11+.262*l),i(`handR`,.11-.13*l,.067+.106*l,-.014-.092*l),i(`upperL`,.14+u*(-.766-d+f-.65*m),.25*(1-u),.13-u*.063),i(`armL`,-.49+u*(-.912-.034*o+.76*f+.78*m),.13-u*.5),i(`handL`,-.11+.083*u,-.17*u,.101*u),{right:s.right(1),left:x(u),split:u})}return{mesh:r,pose:T}}function En(){let e=new ie,t=new C(new Float32Array(984),3);t.setUsage(ce);let n=new C(new Float32Array(t.array.length),3).setUsage(ce);e.setAttribute(`normal`,n);let r=[],i=[];for(let e=0;e<2;e++)for(let t=0;t<=40;t++)for(let n=0;n<4;n++){let a=(e*41+t)*4,o=a+n,s=a+(n+1)%4;t<40&&r.push(o,s,o+4,o+4,s,s+4);let c=n<2?.8:1.45;i.push(.076*c,.034*c,.014*c)}e.setAttribute(`position`,t),e.setIndex(r),e.setAttribute(`color`,new T(i,3));let a=new O(e,new w({vertexColors:!0,side:2,roughness:.42}));a.frustumCulled=!1;let o=new N,s=new N,c=new N,l=new E(Array.from({length:7},()=>new N)),[u,d,f,p,m,h,g]=l.points,_=new N,v=new N,y=new N,b=new N,x=new N,S=new N;function D(e,r,i,a=r,C=0,w=!1){S.setFromMatrixColumn(e,0).normalize();let T=w?1-.5*C:.5*C;x.copy(r.exit).lerp(a.exit,T).addScaledVector(S,.066*Math.sin(i*1.6)*(1-C)),x.y-=.39-C*.232;for(let i=0;i<2;i++){let T=i*2-1,E=i?w?1-C:0:w?1:C;u.set(T*.081,1.462,-1.318).applyMatrix4(e),f.copy(r.top).lerp(a.top,E),p.copy(r.palm).lerp(a.palm,E),m.copy(r.exit).lerp(a.exit,E),d.copy(u).lerp(f,.49).addScaledVector(S,T*(.042+C*.011)),d.y-=.054-.036*C,h.copy(m).lerp(x,.58).addScaledVector(S,T*.038),g.copy(x);for(let e=0;e<=40;e++){let r=e/40;e||v.copy(l.getPoint(0,y)),o.copy(y),l.getPoint(Math.min(1,(e+1)/40),y),_.subVectors(y,v).normalize(),v.copy(o),s.set(.18,.18,1).cross(_).normalize(),c.crossVectors(s,_);let a=.37+1.2*Math.sin(4*r)+i*.55;s.applyAxisAngle(_,a),c.applyAxisAngle(_,a);for(let r=0;r<4;r++){let a=(r===0||r===3?1:-1)*.009,l=(r<2?1:-1)*.002,u=(i*41+e)*4+r;b.copy(s).multiplyScalar(a*.22).addScaledVector(c,l*5).normalize(),n.setXYZ(u,b.x,b.y,b.z),t.setXYZ(u,o.x+a*s.x+l*c.x,o.y+a*s.y+l*c.y,o.z+a*s.z+l*c.z)}}}t.needsUpdate=n.needsUpdate=!0}return{mesh:a,update:D}}export{H as C,ge as D,ye as E,Oe as S,_e as T,J as _,an as a,U as b,Lt as c,vt as d,dt as f,Y as g,ft as h,sn as i,Mt as l,$e as m,Tn as n,rn as o,Qe as p,yn as r,Wt as s,En as t,Ot as u,Ie as v,V as w,W as x,we as y};
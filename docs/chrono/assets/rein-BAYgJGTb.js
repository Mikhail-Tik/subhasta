import{Ct as e,Dt as t,Ft as n,Hn as r,Mt as i,Nt as a,Ot as o,Vn as s,dt as c,ft as l,in as u,jt as d,kt as f,mt as p,un as m,vt as h}from"./timemachine-BcNiw33R.js";import{B as g,Cn as _,Ct as v,F as y,Ft as b,Gt as x,H as S,K as C,Kt as w,Mt as T,Nt as E,P as D,Pt as O,Q as k,Sn as A,St as j,U as M,Ut as ee,Wt as te,Xt as N,_ as ne,dn as re,en as P,et as ie,gt as ae,ht as oe,jt as se,kt as ce,l as le,nn as ue,nt as de,p as fe,qt as F,rn as I,rt as pe,tn as L,un as me,wn as he,xn as ge,xt as _e,yt as ve,z as ye}from"./three-D7M2QiQq.js";import{r as be}from"./timeshapes-I16NxKkO.js";import{D as xe,_ as Se,l as R,t as z,y as Ce}from"./geometry-TO4JfvEY.js";import{a as we,c as Te,l as Ee}from"./stature-BdZH6-gZ.js";import{n as De,t as Oe}from"./GLTFLoader-BjaJI-4p.js";function B(e){return()=>(e=Math.imul(e,1664525)+1013904223>>>0)/4294967296}function ke(e){let t=B(1812),n=new Uint8Array(262144);for(let e=0;e<n.length;e++)n[e]=t()*256;let r=new ve(n,256,256);return r.wrapS=r.wrapT=A,r.generateMipmaps=!0,r.minFilter=re,r.magFilter=me,r.needsUpdate=!0,{time:e,day:{value:0},glass:{value:0},grain:{value:r},opening:{value:-.08},mountFrame:{value:new N},riderFrame:{value:new N},prints:{value:Array.from({length:4},()=>new P)}}}var V=`
 uniform sampler2D grain;
 uniform float time, opening, day, glass;
 varying vec3 pos;
 float n(vec2 p){ return texture2D(grain, (p+.5)/256.).r; }
 float billow(vec2 p){
 mat2 spin = mat2(1.67,1.21,-1.21,1.67);
 float a = n(p)*.51;
 p = spin*p; a += n(p)*.26;
 p = spin*p; a += n(p)*.13;
 p = spin*p; return a+n(p)*.07+n(spin*p)*.03;
 }
 vec3 sun(){
 vec2 east=normalize(mix(vec2(opening,-.96),vec2(.86,-.51),smoothstep(9.,99.,cameraPosition.x)));
 return normalize(vec3(east.x,.079+.27*day,east.y));
 }
 float dawn(vec3 ray){ return exp(-length(ray.xz-sun().xz)*3.8); }
 vec3 bank(vec3 ray){ return mix(vec3(.395,.545,.723),vec3(.779,.756,.663),day)+pow(dawn(ray),.66)*vec3(.66,.266,.054); }
 vec3 overcast(vec3 ray){
 float h=max(.001,ray.y), east=dawn(ray);
 vec2 p=ray.xz/(h+.095)*1.35-vec2(time*.009,0.);
 float cloud=billow(p+2.*billow(p*.54));
 float deck=billow(p*2.+vec2(31.,0.));
 float slit=exp(-abs(h-.083+.038*(deck-.5))*22.);
 vec3 tint=mix(bank(ray),vec3(.17,.252,.398),1.-exp(-h*4.2));
 tint+=vec3(.58,.263,.082)*slit*east;
 float heavy=smoothstep(.23,.68,cloud*.74+deck*.26+h*.35);
 vec3 lead=vec3(.093,.136,.203)+.23*deck+.073*cloud+east*slit*vec3(.47,.22,.14);
 vec3 sky=mix(tint+day*vec3(.158,.204,.24),lead+day*vec3(.335,.32,.29),heavy*smoothstep(.02,.16,h)*.92);
 float reach=smoothstep(393.,449.,cameraPosition.x)*(1.-smoothstep(468.,523.,cameraPosition.x));
 float opening=reach*east*exp(-abs(h-.129)*7.8);
 sky+=vec3(.38,.212,.069)*opening*(.84+.16*deck);
 float glow=length(ray-sun());
 sky+=vec3(1.,.661,.298)*(.43*exp(-glow*11.)+1.35*(1.-smoothstep(.018,.023,glow)))*(1.-heavy*.95);
 return sky;
 }
 vec3 air(vec3 c,vec3 p){
 vec3 d = p-cameraPosition; float r=length(d);
 vec2 q = p.xz*vec2(.11,.22)-vec2(.07*time,0.);
 float top = -.6+3.2*n(q*.4)+n(q)-.4*n(q*3.);
 float low = 1.-smoothstep(-1.6,1.8,p.y-top);
 float travel=smoothstep(28.,68.,cameraPosition.x);
 low=mix(low,low*.27+.11,travel);
 float haze=(r*.010+max(0.,r-7.)*.026*low)*(1.-.36*day);
 c*=1.+day*vec3(.286,.242,.137);
 float lift=smoothstep(65.,106.,cameraPosition.x)*(1.-smoothstep(148.,197.,cameraPosition.x));
 float left=1.-smoothstep(2.,16.,p.z+16.28+.19*p.x);
 haze+=lift*left*smoothstep(6.,49.,r)*(.06+.79*n(q*.76)+.21*n(3.*q));
 haze*=1.-.857*glass;
 haze+=max(0.,r-153.)*.016;
 float shaft=pow(dawn(normalize(d)),.89)*(.64+.36*n(q*.41));
 return mix(c,bank(normalize(d))*(.661+.32*smoothstep(0.,120.,r))+vec3(.49,.213,.047)*shaft*(.45+low),1.-exp(-haze));
 }
 void paint(vec3 c){
 gl_FragColor=vec4(pow(max(c,vec3(.001)),vec3(2.2)),1.);
 #include <colorspace_fragment>
 }
`,Ae=`
 varying vec3 pos;
 void main(){
 pos=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }
`;function je(e){let t=new y({uniforms:e,side:1,depthWrite:!1,vertexShader:Ae,fragmentShader:V+`
 void main(){
 vec3 ray=normalize(pos-cameraPosition);
 paint(overcast(ray));
 }`}),n=new j(new g(410,32,20),t);return n.renderOrder=9,n}var Me={site:{x:133,side:28,reach:4.25},lure:`Струя дыма и отблеск на оправе над примятой травой`,person:{id:`field-watch-g7`,work:`Греет руки у огня`,first:`Отсюда видна дорога. Взгляните.`,late:`Наши уже за низиной. Видите, кто остался?`,returning:`Оставьте трубу здесь. Я ещё посмотрю.`},action:`Поднять трубу`,find:{name:`Зрительная труба`,source:`«при помощи зрительной трубки» · Михайловский-Данилевский, ч. 2, 1840, с. 268`},memory:{after:55,onReturn:`За дымом ещё видны всадники прикрытия.`},basis:`reconstruction`},Ne=1040,Pe=-Math.atan2(1,.19),H=e=>-16.28-.19*e,U=(e,t)=>t-H(e);function W(e,t,n){let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)}var Fe=(e,t)=>Math.exp(-(e*e)/(t*t)),Ie=e=>2+24.15*W(67,132,e)*(1-W(138,203,e)),Le=H(Me.site.x)+Me.site.side,Re=e=>-2.6-Math.max(0,965-e)*.48,ze=(e,t)=>e-463-.16*t-.009*t*Math.sin(t*.27)-W(6,26,Math.abs(t))*(2.37*Math.sin(t*.17)+.61*Math.sin(t*.76)),Be=(e,t)=>Math.abs(e-463)<=8&&t>-6.45&&t<4.52;function Ve(e,t){let n=U(e,t);return Be(e,n)?`wood`:e>589&&e<665&&Math.abs(n-Xe(e))<1.31||Math.abs(n+1)<4.86||e>65&&e<203&&Math.abs(n-Ie(e))<1.45||e>855&&Math.abs(n-Re(e))<3.1?`mud`:`grass`}function He(e){let t=-2.55+2.62*Math.sin(e*.021-.24)-1.21*Math.sin(e*.055)+4.3*Math.sin(.0093*e-1.04)+4.4*W(722,831,e),n=W(365,455,e)*(1-W(471,550,e));return t*(1-n)-5.75*n-12.6*W(941,1037,e)}function Ue(e,t){let n=U(e,t),r=W(4,37,Math.abs(n+1)),i=9.8*Fe(e-133,35)*Fe(n-29,21),a=(1-Fe(e-132,97)*Fe(n-18,37))*(3.7*Math.sin(t*.037+e*.047)+1.86*Math.sin(t*.105-e*.037)+6.1*Math.sin(.0141*e-.025*t));a+=11*W(60,191,Math.abs(n))+.36*Math.sin(n*.32+e*.11),a*=1-.87*W(956,1025,e);let o=.092*W(5.6,2,Math.abs(n+.95)),s=1.27*(1-W(3,10,Math.abs(ze(e,n)))),c=1-W(15,52,Math.abs(e-463));a+=W(9,24,Math.abs(n))*Fe(e-131,75)*(.55*Math.cos(e*.37+.16*t)+.33*Math.cos(e*.47-t*.4));let l=He(e)+(a*r+i*W(2,13,n))*(1-c)+o*(1-c)-s+.03*Math.sin(2.35*n+.74*e)*(1-c)*W(4,8,Math.abs(n+.82));return e<612||e>670||n<4?l:l+W(4,12,n)*(1-W(27,35,n))*W(615,632,e)*(1-W(644,670,e))*(He(638)+.23-l)}function We(e,t){return Math.hypot(e-Me.site.x,t-Le)}var Ge=[211,303,405,585,621,762,808,912].map((e,t)=>({x:e,z:H(e)-3.96,h:9+t%3,species:2.42,w:2.35,r:Ee(9+t%3,2.42)}));function Ke(e,t){if(e<203||e>920)return 0;for(let n of Ge)if(Math.abs(e-n.x)<5)return Te(n.r,!1,t+3.96,e-n.x);return 0}function qe(e,t){let n=U(e,t);return!(e>1040||e<-137||Math.abs(n)>149-94*W(15,96,e)||Math.abs(ze(e,n))<5.7&&(n<-5.67||n>3.82))}var Je=e=>W(6,282,e),G={site:{x:638,side:11.4,reach:4.35},lure:`Деревянный ворот, вода в корыте, примятая трава у двора`,person:{id:`yard-at-dawn`,work:`Связывает пожитки`,first:`Ведро оставь, я зачерпну.`,late:`К вечеру уйду. В лес, к своим.`,returning:`Допил? Дай и мне ведро.`},action:`Зачерпнуть`,find:{name:`Клёпаное ведро`,source:`«Большая часть крестьян разбежалась по лесам» · Михайловский-Данилевский, ч. 2, с. 269`},memory:{after:28,onReturn:`Колодец и эта встреча — реконструкция.`},basis:`reconstruction`},Ye=H(G.site.x)+G.site.side,Xe=e=>2.03+9.37*W(589,637,e)*(1-W(640,664,e)),Ze=(e,t)=>Math.hypot(e-G.site.x,t-Ye),Qe=[[47,-13,2.24],[51,-11,2.99],[46,-9,3.24],[54,-15,1.96]],$e=[[67,-46,.137],[72,-43,.039],[77.5,-41,-.34]],et=[[69,-12,.83],[59,-7,2.19],[51,-18,-.57],[41,-6,1.17]],tt=[...Qe.map(([e,t])=>[e,t,1.16,!0]),...$e.map(([e,t])=>[e,t,1.69,!0]),...et.map(([e,t])=>[e,t,1.15,!0]),[133.46,Le+3.12,.4,!0],[132.27,Le-.86,.43],[134.5,Le+2.1,.59],[136,Le+.76,.42]],K=B(9071812),nt=[...Ge];for(let e=0;e<3950;e++){let e=58+1142*K(),t=(K()<.5?-1:1)*(6.9+171*K()**1.6),n=H(e)+t,r=4+K()*8.6,i=(K()<.58?2:3)+K();if(e<170&&t>-19&&t<46||e<208&&Math.abs(t-Ie(e))<5||Math.abs(e-463)<14||e>915&&Math.abs(t-Re(e))<6||e>982&&Math.abs(t)<31||Math.sin(e*.057+.02*n)+Math.cos(t*.077+.023*e)<(Math.abs(t)<57?.6:-.49))continue;let a=r*(.14+K()*.17),o=Ee(r,i);nt.push({x:e,z:n,h:r,species:i,w:a,r:o})}for(let[e,t,n]of[[78,34,10],[81,38,7.5],[130,34,11],[135,36,8],[153,9,7.2],[166,6.4,12],[317,9,9],[386,-8,10],[441,7,9],[446,8,12],[472,-10,8],[590,10,8],[910,9,13],[1019,-14,8]])nt.push({x:e,z:H(e)+t,h:n,species:2.65,w:n*.25,r:Ee(n,2.65)});var rt=Array.from({length:47},(e,t)=>{let n=52+20*t+8*K(),r=t%3?1:-1;return{x:n,z:H(n)+r*(5.32+2*K())-1.26,a:K()*6.28,kind:t%6}}).filter(e=>Math.abs(e.x-463)>16&&(e.x<60||e.x>153));for(let e of rt)tt.push([e.x,e.z,e.kind===4?.53:.31]);var it=Array.from({length:50},(e,t)=>{let n=1003+11.33*Math.floor(t/4)+K()*2.4+(t%4>=2?19:0)+(t%2?3.21:0);return{x:n,z:H(n)+(t%2?-1:1)*(11.2+3.7*K()+(t%4>=2?15:0)),a:.185+(K()-.5)*.33+(t%5==1?1.57:0),length:5.8+2*K(),width:4.95+1.52*K(),h:2.5+K()*1.25}});for(let e of it)if(e.x<1050)for(let t=-1;t<=1;t++)tt.push([e.x+t*2,e.z-.19*t*2,e.width*.58,!0]);var at=[[455,471,4.38],[455,471,-6.28],[983,1048,5.55],[995,1048,-7.08],[660,699,6.12],[710,740,6.12]],ot=[];for(let[e,t,n]of at)for(let r=e;r<=t;r+=.48)ot.push([r,H(r)+n,.15,!0]);for(let[e,t,n]of[[465.29,3.55,.407],[466,3.55,.47],[466.78,3.55,.447],[63,3.05,.39],[63,3.78,.39],[63,4.64,.39],[211,3.84,.43],[211,3.27,.36],[211,2.79,.31],[639.26,13.24,.41],[455.2,3.64,.39],[550,3.58,.37],[778.48,4.02,.37],[778.52,4.77,.37],[923.85,3.71,.55],[925,4.12,.39],[639.7,13.75,.52],[640,15.65,1.22],[638.38,13.1,.53],[637.45,13.1,.53],[646,22,4.92],[629,23,5.47],[663,19,4.46]])tt.push([e,H(e)+t,n,!0]);for(let e=280;e<286;e+=.58)for(let t of[3.57,4.55])tt.push([e,H(e)+t,.35,!0]);for(let[e,t]of[[367.27,4.57],[780,4.46],[1005.36,4.19],[1025.88,4.24],[1034,4.09]])for(let n=-.72;n<3.2;n+=.66)tt.push([e+n,H(e+n)+t,n<1.3?.78:.48,!0]);for(let[e,t,n]of[[646,22,.37],[629,23,-.23],[663,19,.08]])it.push({x:e,z:H(e)+t,a:n,length:7.93,width:5.44,h:2.83});function st(){let e=4096,t=new Uint8Array(e*384);function n(n,r,i,a,o){let s=n*3.5,c=(r-H(n))*3.5+192,l=Math.min(e,s+3.5*i),u=Math.min(384,c+3.5*a);for(let n=Math.max(0,Math.floor(c-a*3.5));n<u;n++){let r=((n-c)/(a*3.5))**2;for(let a=Math.max(0,Math.floor(s-i*3.5));a<l;a++){let c=((a-s)/(i*3.5))**2+r;c<1&&(t[a+e*n]=Math.max(t[a+e*n],Math.min(255,o*(1-c))))}}}for(let e of nt)n(e.x,e.z,e.w,e.w,191),n(e.x-.68*e.h,e.z+.34*e.h,2.84*e.w,1.61*e.w,148);for(let e of it)n(e.x-2,e.z+1,e.length*1.13,e.width*1.02,322);for(let[e,t,r]of tt)n(e,t,2.2*r,1.85*r,231);let r=new ve(t,e,384,ge);return r.minFilter=r.magFilter=me,r.needsUpdate=!0,r}function q(e,t){if(e>=60)return Ue(e,t);let n=Math.hypot(e,t),r=I.smoothstep(n,6,39)*(1.5*Math.sin(.181*e+.02*t)+.86*Math.sin(t*.125)-3.4)+I.smoothstep(n,52,190)*(4+3*Math.sin(e*.04+t*.083));return e<26?r:I.lerp(r,Ue(e,t),W(26,60,e))}function J(e,t){if(e>60)return Be(e,U(e,t))?-5.722:Ue(e,t);let n=Math.abs(e-.8-.5*Math.sin(.64*t)+.08*t+.032*Math.sin(t*2)),r=Math.exp(-(((n-.455)*11)**2)),i=(.009*Math.exp(-(((n-.552)*16)**2))-.018*r)*(1-I.smoothstep(Math.abs(t),6,21));return q(e,t)+i}var ct=244,lt=e=>e*(.013+.987*(e/250)**2),ut=Array.from({length:245},(e,t)=>lt((t/ct-.5)*500));function dt(e,t){if(e>37)return J(e,t);let n=e=>I.clamp(ut.findIndex(t=>t>=e)-1,0,243),r=n(e),i=n(t),a=ut[r],o=ut[r+1],s=ut[i],c=ut[i+1],l=(e-a)/(o-a),u=(t-s)/(c-s),d=J(a,c),f=J(o,s);return l+u<1?(1-l-u)*J(a,s)+l*f+u*d:(l+u-1)*J(o,c)+(1-l)*d+(1-u)*f}function ft(e,t){let n=new y({uniforms:{...e,cover:{value:st()},soil:{value:t.earth},soilNR:{value:t[`earth-NR`]},soilHeight:{value:t[`earth-H`]},straw:{value:t.thatch},strawNR:{value:t[`thatch-NR`]},strawHeight:{value:t[`thatch-H`]}},vertexShader:Ae,fragmentShader:V+`
 uniform sampler2D cover;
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
 float dist=distance(cameraPosition,pos);
 vec3 farCrop=vec3(0.);
 if(dist>58.){
 vec2 rolling=pos.xz*.04;
 float crops=.48*n(rolling)+.32*n(rolling*2.)+.2*n(rolling*5.);
 farCrop=mix(vec3(.105,.114,.077),vec3(.325,.282,.147),crops);
 if(dist>92.){paint(air(farCrop,pos));return;}
 }
 vec2 p=pos.xz;
 float a=billow(p*.97);
 float path=p.x-.8-.50*sin(p.y*.64)+.08*p.y;
 float crossRoad=p.y+.19*p.x+16.28;
 float way=smoothstep(23.,57.,p.x);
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
 float rut=abs(abs(path+.032*sin(p.y*2.)+.085*(a-.5)+.047*(gritMask-.5))-.455-.021*sin(p.y*5.));
 float wheel=abs(abs(crossRoad+.09*(a-.5)+.031*sin(p.x*3.))-.67);
 rut=min(rut,wheel);
 if(way>.5){
 float other=abs(abs(crossRoad-1.99+.36*drift+.09*(a-.5))-.64);
 rut=min(rut,min(other,abs(merge-.69)));
 rut=min(rut,abs(stair-.37)*1.6);
 }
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
 float hollow=.605*furrow+way*(.47*smoothstep(.53,.71,billow(vec2(p.x*.17,crossRoad*.84)))+.14*furrow)+1.03*shadow(p,vec2(.618,-.28),vec2(.41,.79))+
 1.02*shadow(p,vec2(1.31,1.62),vec2(.54,.93))+.99*shadow(p,vec2(.55,-2.74),vec2(.37,.79));
 float basin=hollow-.54*dry+.47*billow(p*vec2(2.2,1.2))+.23*gritMask+.21*a-.42*stamp;
 float trench=billow(vec2(.329*p.x,.73*crossRoad));
 basin+=way*(.89*(trench-.61)+.34*(billow(p*vec2(.55,1.31))-.53));
 float wet=smoothstep(.65,.91,basin)*(1.-verge);
 float pool=smoothstep(.964,1.121,basin)*(1.-verge);
 c*=1.-.32*wet;
 if (road<1.05){
 float lip=smoothstep(.16,.61,gritMask+.23*dry);
 vec3 ripple=vec3(.017*dry,0.,.025*(a-.5))*lip;
 vec3 ray=reflect(v,normalize(mix(N,vec3(0.,1.,0.),.966)+ripple));
 float fresnel=.055+.84*pow(1.-abs(v.y),4.);
 float openSky=smoothstep(.009,.179,ray.y+.078*lip);
 vec3 clouds=overcast(ray)*(.48+.36*lip);
 vec3 sky=mix(vec3(.139,.138,.12),clouds,openSky);
 float sheen=pow(max(0.,dot(reflect(v,N),sun())),29.);
 c+=wet*vec3(.19,.114,.069)*sheen+.021*wet*(1.-mixed.b);
 c=mix(c,sky,pool*fresnel*(.43+.45*lip));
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
 vec2 projection=mix(vec2(.83,-1.36),vec2(-1.89,1.19),way);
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
 float lit=1.-shade*(.35+.58*dapple);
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
 paint(air(mix(c,farCrop,smoothstep(58.,92.,dist)),pos));
 }`}),r=new te,i=e=>{let t=new M(1,1,e.length-1,ct).rotateX(-Math.PI/2),i=t.getAttribute(`position`);for(let t=0;t<i.count;t++){let n=e[t%e.length],r=Math.floor(t/e.length),a=500*(r/ct-.5),o=I.lerp(ut[r],H(n)+a*(.11+.89*(a/250)**2),W(38,70,n));i.setXYZ(t,n,n>38?q(n,o):J(n,o),o)}t.computeBoundingSphere(),t.computeBoundingBox();let a=new j(t,n);if(a.matrixAutoUpdate=!1,e.length===81){let n=[],r=e.length;for(let e=0;e<ct;e++)for(let t=0;t<80;t+=4){let i=e*r+t;n.push(i,i+r,i+4,i+r,i+r+4,i+4)}a.userData={near:t.index,far:new b(n,1)}}r.add(a)};i([...ut.filter(e=>e<38),38]);for(let e=38;e<1438;e+=50)i(Array.from({length:81},(t,n)=>e+n*.625));return r}function pt(){let e=B(37),t=[];for(let n=0;n<1750;n++){let n=-25-e()*160,r=(e()-.5)*(-n*2+25);if(Math.abs(r+n*.31)<18&&n>-80||Math.sin(r*.085+n*.07)>.24)continue;let i=(2+6*e())*(1+.28*Math.sin(r*.5)),a=i*(.22+e()*.27),o=q(r,n)-.5;t.push({x:r,y:o,z:n,h:i,w:a})}for(let n=0;n<640;n++){let n=-2.09+4.18*e(),r=19+85*e()**1.7,i=r*Math.sin(n),a=r*Math.cos(n);if(Math.cos(n*11)>.41&&r<36)continue;let o=3+6*e(),s=o*(.19+.16*e());t.push({x:i,y:q(i,a)-.5,z:a,h:o,w:s})}for(let e of t)e.x>36&&e.x<73&&e.z>-20&&e.z<-2&&(e.z+=25,e.y=q(e.x,e.z)-.5),e.x>48&&e.z>H(e.x)&&e.z-H(e.x)<44&&(e.x<166||Math.abs(e.z-H(e.x)-Ie(e.x))<3)&&(e.z+=46,e.y=q(e.x,e.z)-.5),Math.abs(e.z+.19*e.x+17.5)<4.85&&(e.z-=10,e.y=q(e.x,e.z)-.5);return t}var mt=pt();function ht(e){let t=B(271812),n=[];for(let{x:e,y:r,z:i,w:a,h:o}of mt){let s=Math.hypot(e-9,i+11)<62,c=s?15:7;for(let l=0;l<c;l++){let u=i+l*2.4+(t()-.5)*.53,d=(l+t())/c,f=a*(.28+.33*t())*(1-.71*d*d),p=a*(.24+.207*t())*(s?1:1.16);n.push(e+f*Math.cos(u),r+o*(.44+.46*d),i+f*Math.sin(u),p,o*(.087+.098*t()),p*(.76+t()*.51))}}let r=new fe;r.setAttribute(`position`,new C(1).attributes.position);let i=new le(new Float32Array(n),6);r.setAttribute(`origin`,new ce(i,3,0)),r.setAttribute(`spread`,new ce(i,3,3)),r.instanceCount=n.length/6;let a=new j(r,new y({uniforms:e,vertexShader:`
 attribute vec3 origin, spread;
 varying vec3 pos, branch, toward;
 void main(){
 branch=position;
 pos=origin+position*spread;
 toward=(cameraPosition-pos)/spread;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,fragmentShader:V+`
 varying vec3 branch, toward;
 void main(){
 vec2 p=pos.xy+pos.z*vec2(.71,-.43);
 float leaves=.42*n(p*2.7)+.36*n(p*9.)+.22*textureLod(grain,p*31./256.,0.).g;
 vec3 outward=normalize(branch);
 float sun=dot(outward,vec3(-.48,.57,-.66));
 float rim=1.-smoothstep(.21,.77,dot(outward,normalize(toward)));
 if(leaves<.376+.351*rim)discard;
 vec3 green=mix(vec3(.033,.05,.063),vec3(.148,.181,.151),
 clamp(.23+.42*sun+.34*leaves+.17*branch.y,0.,1.));
 paint(air(green,pos));
 }`}));return a.frustumCulled=!1,a}function gt(e){let t=[],n=[],r=[],i=[],a=[],o=[];for(let{x:e,y:s,z:c,w:l,h:u}of mt){if(Math.hypot(e-9,c+11)<62){let t=.064+.051*l,n=(t,n,r=0,i=0,l=!1)=>{let d=a.length/3;for(let f=0;f<6;f++){let p=f*Math.PI/3;if(a.push(e+.145*t*Math.sin(e)+r+n*Math.cos(p),s+u*t,c+i+n*Math.sin(p)),l)continue;let m=d+f,h=d+(f+1)%6;o.push(m-6,m,h-6,h-6,m,h)}};n(0,t*1.3,0,0,!0),n(.18,t),n(.4,t*.63),n(.58,t*.32),n(.77,.003);for(let r=0;r<3;r++){let i=c+r*2.4,a=.32+r*.061+.041*Math.sin(e+r),o=l*.45*Math.cos(i),s=l*.45*Math.sin(i);n(a,t*.38,0,0,!0),n(a+.106,t*.22,o*.62,s*.62),n(a+.269,.003,o,s)}}let d=t.length/3;t.push(e-l,s,c,e+l,s,c,e-l,s+u,c,e+l,s+u,c),n.push(-1,0,1,0,-1,1,1,1),i.push(l,l,l,l),r.push(d,d+1,d+2,d+2,d+1,d+3)}let s=new se;s.setAttribute(`position`,new O(t,3)),s.setAttribute(`extent`,new O(i,1)),s.setAttribute(`uv`,new O(n,2)),s.setIndex(r);let c=new j(s,new y({uniforms:e,side:2,vertexShader:`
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
 }`,fragmentShader:V+`
 varying vec2 coord;
 varying vec3 seed;
 void main(){
 float shade=billow(seed.xy*2.+seed.z);
 float r=length(vec2(coord.x*1.12,(coord.y-.59)*2.4));
 bool trunk=abs(coord.x)<.06*(1.-coord.y);
 if(!trunk && (r+1.27*shade>1.12 || shade>.54 || n(seed.xy*8.+seed.z)>.81))discard;
 paint(air(vec3(.048,.074,.085)+shade*.107,pos));
 }`})),l=new se;return l.setAttribute(`position`,new O(a,3)),l.setIndex(o),c.add(new j(l,new y({uniforms:e,vertexShader:Ae,fragmentShader:V+`
 void main(){
 float furrow=n(vec2(dot(pos.xz,vec2(25.,18.)),pos.y*2.4));
 paint(air(vec3(.08,.069,.061)*(.57+.65*furrow),pos));
 }`}))),c.add(ht(e)),c}var _t=6572081,vt=11835238,yt=3484449,bt=H(640)+15.65,xt=new P(638.1,J(638.1,Ye+1.61),Ye+1.61),St=xt.clone().add(new P(-.19,.973,0));function Ct(e,t,n){let r=e.ride.water,i=r.state===`dip`?Math.sin(Math.PI*W(.71,1.86,r.age)):0,a=n.set(0,1.373,-1.432).applyMatrix4(t),o=e.ride,s=o.x+1.246,c=o.z+.483;return a.y+=.202+.172*(1-r.filled),a.z+=.111,n.set(I.lerp(s,a.x,r.drink),I.lerp(J(o.x,o.z)+1.024,a.y,r.drink),I.lerp(c,a.z,r.drink)),n.lerpVectors(St,a,r.lift),n.y+=.128*Math.sin(Math.PI*r.lift)-.202*i+.008*r.lift*Math.sin(o.elapsed*2),n}function wt(){let e=new u,t=bt,n=J(640,t);return e.group(e=>{for(let t=-3;t<=4;t++){let n=.158*t;for(let r of[-1,1])e.stick([r*.62,n,-.79],[r*.62,n,.79],.109,.112,t%2?7557948:_t,9),e.stick([-.79,n+.07,r*.62],[.79,n+.07,r*.62],.115,.108,t%3?_t:8740932,9)}e.box(1.17,.05,1.17,1249035,[0,.13,0]);for(let t of[-1,1]){let n=t*.817;e.stick([n,-.38,0],[n,2.44,.015],.11,.084,_t,10);for(let t of[-1,1])e.rod([n,2.47,0],[n,1.91,t*1.01],.096,_t);e.box(1.69,.058,.19,9467223,[0,.841,.62*t]),e.box(.19,.05,1.12,8545094,[t*.62,.838,0]);for(let n=-5;n<=5;n++)e.box(.211,.073,1.37,n%2?4799529:6574395,[n*.211,2.24,t*.561],[t*.503,0,.014*Math.sin(n)])}e.stick([-1.15,1.41,0],[1.154,1.41,0],.071,.067,yt),e.stick([-.72,1.41,0],[.72,1.41,0],.174,.162,9725765,16),e.rod([-1.15,1.41,0],[-1.15,1.17,-.21],.059,yt),e.stick([-1.15,1.17,-.21],[-1.39,1.17,-.21],.044,.043,_t);for(let t=0;t<21;t++)e.arc(.172+.01*Math.sin(t*.422),.013,vt,[.23-.023*t,1.41,0],[0,1.57,.013],void 0,4,16);e.stick([-.21,1.41,-.172],[-.21,.142,-.161],.015,.014,vt),e.cyl(.23,.23,.31,7955016,[0,.934,.59])},[640,n,t]),e.group(e=>{for(let t of[-1,1])e.box(1.94,.35,.055,6902331,[0,.433,.305*t],[t*.15,0,0]),e.box(.06,.388,.65,5915699,[t*.934,.427,0]),e.rod([t*.64,.079,-.43],[t*.64,.079,.43],.27,_t);e.box(1.87,.09,.62,_t,[0,.244,0])},xt.toArray()),e.done()}function Tt(){let e=new u,t=Math.PI*2;for(let n=0;n<22;n++){let r=n*t/22;e.box(.05,.315,.017,[9990226,6571052,9003847,7623224][n%4],[.156*Math.sin(r),-.327,.156*Math.cos(r)],[.094,r,0])}e.cyl(.147,.147,.021,_t,[0,-.474,0],void 0,32);for(let n of[-.447,-.232]){let r=.174+(n+.232)*.091;e.put(new de(r+.002,r,.032,32,1,!0),yt,[0,n,0]),e.ring(r,.004,8546635,[0,n+.016,0],[Math.PI/2,0,0]);for(let i=0;i<8;i++)e.ball(.005,11836528,[r*Math.cos(i*t/8),n,r*Math.sin(i*t/8)])}for(let t of[-1,1])e.ring(.021,.006,yt,[t*.174,-.182,0],[0,Math.PI/2,0]),e.stick([t*.176,-.18,0],[t*.158,-.081,0],.006,.006,yt,9),e.stick([t*.158,-.081,0],[t*.065,0,0],.006,.006,yt,9);return e.stick([-.073,0,0],[.073,0,0],.016,.016,7950905,14),e.done()}function Et(e){let t={value:new P},n={value:0};return{material:new y({uniforms:{...e,pail:t,splash:n},transparent:!0,depthWrite:!1,side:2,vertexShader:Ae,fragmentShader:V+`
 uniform vec3 pail;
 uniform float splash;
 void main(){
 vec3 ray=normalize(pos-cameraPosition);
 vec2 uv=pos.xz-pail.xz;
 float r=length(uv);
 float wave=splash*sin(r*188.-time*16.)*exp(-8.*r);
 vec2 drift=pos.xz*24.+vec2(.74,-.35)*time;
 vec2 ripple=vec2(n(drift),n(drift.yx*1.57))-.5;
 vec3 N=normalize(vec3(.066*ripple.x,1.,.054*ripple.y)+
 .19*wave*vec3(uv.x,0.,uv.y)/max(.002,r));
 vec3 mirror=reflect(ray,N);
 float f=.16+.793*pow(1.-abs(dot(N,ray)),3.);
 float glint=pow(max(0.,dot(sun(),mirror)),53.);
 vec3 sky=overcast(mirror);
 vec3 c=mix(vec3(.111,.142,.109),sky,f)+vec3(.7,.54,.36)*glint+.09*wave;
 gl_FragColor=vec4(pow(max(vec3(.001),c),vec3(2.2)),clamp(.49+.46*f+.21*wave,.4,.94));
 #include <colorspace_fragment>
 }`}),centre:t,level:n}}function Dt(e,t,n){let r=new D({vertexColors:!0,roughness:.86,side:2});r.onBeforeCompile=e=>{e.uniforms.grain=n.grain,e.vertexShader=`varying vec3 board;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
 board=position;`),e.fragmentShader=`uniform sampler2D grain; varying vec3 board;
`+e.fragmentShader.replace(`#include <color_fragment>`,`
        #include <color_fragment>
        float rings=texture2D(grain,vec2((board.x+.46*board.z)*2.17,board.y*.047)).r;
        float grit=texture2D(grain,board.xy*1.9).r;
        float wet=board.y<0.?smoothstep(-.37,-.16,board.y):1.;
        diffuseColor.rgb*=vec3(.81,.85,.88)*(.32+.46*rings+.46*grit)*(.58+.42*wet);
      `)};let{material:i,centre:a,level:o}=Et(n),s=new j(new M(1.822,.577).rotateX(-Math.PI/2),i);s.position.copy(xt),s.position.y+=.543;let c=new j(wt(),r),l=new j(Tt(),r),u=new j(new pe(.159,48).rotateX(-Math.PI/2),i),d=new j(new S(.75,1,46),new v({color:13030875,transparent:!0,opacity:.25,side:2,depthWrite:!1}));d.rotation.x=-Math.PI/2,l.add(u,d),e.add(c,l,s);let f=new ae(new g(1,7,5),new D({color:11453373,roughness:.14,transparent:!0,opacity:.69}),28),p=new x,m=new P;f.frustumCulled=!1,e.add(f);let h=new P,_=new P,y=new P,b=new L,C=new L;return(e,n,r,i,g=!1)=>{let v=e.ride,x=v.water;if(f.visible=l.visible=s.visible=c.visible=g||Math.abs(v.x-638)<78,!l.visible)return 0;let S=x.state===`dip`?Math.sin(Math.PI*W(.71,1.86,x.age)):0,w=x.lift,T=x.drink,E=.007*Math.sin(11*i);Ct(e,r,l.position).lerp(n.palm,x.reaching),m.subVectors(n.top,n.exit).normalize();let D=Math.atan2(-m.z,m.x),O=Math.sin(Math.PI*w)*.131+.021*w*Math.sin(i*3.6),k=Math.asin(I.clamp(m.y,-.24,.24));if(l.rotation.set(x.nod*w*(1-T)*.6+.31*S+O,x.reaching*D,(k+.057*S)*x.reaching,`YXZ`),u.visible=x.filled>0,u.scale.setScalar(.852+.148*x.filled),u.position.y=-.441+.213*x.filled+E*x.contact,u.rotation.set(-l.rotation.x+E*w*2.7,0,-l.rotation.z+.015*Math.sin(i*5.3)*w,`ZXY`),a.value.copy(u.position).applyQuaternion(l.quaternion).add(l.position),o.value=x.contact+S,f.visible=g||x.contact+S>.01||x.state===`dip`&&w>0,f.visible){for(let e=0;e<f.count;e++){let t=(i*(1.3+.022*e)+.618*e)%1,n=e*13.92,r=x.contact>.01,o=r?.037+.066*t:.163+.034*t;p.position.set(Math.sin(n)*o,r?.085*t*(1-t)*4:.071-.42*t*t,o*Math.cos(n)).add(a.value);let s=(.0016+e%3*.0026)*(1-t);p.scale.set(s,s*(1.1+1.88*t),s),p.updateMatrix(),f.setMatrixAt(e,p.matrix)}f.instanceMatrix.needsUpdate=!0}let A=1.84*i%1;if(d.position.y=u.position.y+.009,d.material.opacity=.49*(1-A)*x.contact,d.scale.setScalar(.15*A),!x.here||!v.beside.side)return 0;let j=W(.04,.97,1-e.progress),M=v.yaw+1.38*v.beside.side,ee=3.13-1.83*w+.12*T;_.set(v.x+ee*Math.sin(M),J(v.x,v.z)+1.61+.089*w-.093*T,v.z+ee*Math.cos(M)),_.addScaledVector(h.set(-Math.sin(v.yaw),0,-Math.cos(v.yaw)),1.02+w*1.44+T*.12),y.set(v.x,J(v.x,v.z)+1.17,v.z).lerp(xt,.25),y.y+=.11,h.copy(l.position),h.y+=.167,y.lerp(h,w*.91);let te=v.elapsed-x.returned,N=x.served&&x.returned>=0?W(0,1.32,te)*(1-W(5.3,7,te)):0;if(N>0){let e=639.7,t=H(e)+13.75,n=J(e,t);_.lerp(h.set(638.35,n+1.56,t-1.53),N),_.y+=.23*Math.sin(N*Math.PI),y.lerp(h.set(e,n+1.17,t),N)}return t.position.lerp(_,j),C.copy(t.quaternion),t.lookAt(y),t.quaternion.slerpQuaternions(C,b.copy(t.quaternion),j),t.fov=I.lerp(t.fov,51+5*w+2*T-7*N,j),t.updateProjectionMatrix(),t.position.distanceTo(y)}}function Ot(e){let t=new P,n=new P,r=new P,i=new L,a=new L,o=new P,s=new P,c=new P,l=[e.armR,e.upperR];return(u,d,f)=>{o.lerpVectors(d().palm,u,f);for(let u=0;u<8;u++){let u=d(),p=e.handR;s.subVectors(u.top,u.exit).normalize(),c.copy(s),c.y*=1-f,c.normalize(),p.parent.getWorldQuaternion(a),i.setFromUnitVectors(s,c).multiply(a).premultiply(a.invert()),p.quaternion.premultiply(i);for(let e of l){let s=d().palm;r.setFromMatrixPosition(e.matrixWorld),t.subVectors(s,r).normalize(),n.subVectors(o,r).normalize(),e.parent.getWorldQuaternion(a),i.setFromUnitVectors(t,n).multiply(a).premultiply(a.invert()),e.quaternion.premultiply(i)}}}}var kt=[{id:`aside`,x:63,d:3.05,duration:7},{id:`prayer`,x:211,d:3.84,duration:9},{id:`friends`,x:281,d:3.68,duration:11},{id:`drummer`,x:367,d:4.71,duration:8},{id:`bridge`,x:455,d:3.78,duration:10},{id:`hail`,x:550,d:3.58,duration:8},{id:`push`,x:780,d:4.46,duration:10},{id:`shoe`,x:924,d:3.85,duration:8}],At=`От Бородина.`,jt=`С пакетом. Пусти!`,Mt=`X  `+At,Nt=`«Ты откуда?» · И. Т. Радожицкий, ч. 1, 1835, с. 121 · перенос из рассказа о Лубине — реконструкция`,Pt=class{count=0;age=-1;waiting=!0;delay=0;advance(e,t,n){let r=n.x-e.x;if(this.age>=0&&(this.age+=t),Math.abs(r)>47){this.waiting=!0;return}let i=Math.max(9,Math.min(32,5.2*e.speed+3));this.waiting&&Math.abs(r)<i&&Math.abs(U(e.x,e.z)-n.d)<11&&(this.age=0,this.count++,this.delay=this.count===1?0:.44+.51*Math.cos(this.count*2.1+n.x),this.waiting=!1)}get time(){return Math.max(0,this.age-this.delay)}},Ft=class{visits=Object.fromEntries(kt.map(e=>[e.id,new Pt]));answered=!1;urgent=!1;replyAt=-1;silent=!1;questionCount=0;last=0;advance(e,t){this.last=e.elapsed;for(let n of kt)this.visits[n.id].advance(e,t,n);let n=this.visits.hail;this.questionCount!==n.count&&(this.questionCount=n.count,this.replyAt=-1,this.silent=!1),n.time>7.6&&!this.answered&&(this.silent=!0)}get asking(){let e=this.visits.hail;return!this.answered&&e.age>=0&&e.time>=1.35&&e.time<7.6}answer(e=!1){return this.asking?(this.replyAt=this.last,this.urgent=e,this.answered=!0,!0):!1}get nearQuestion(){return this.visits.hail.age>=0&&this.visits.hail.time<12}line(){let e=this.visits,t=e.hail;return this.replyAt>=0&&this.last-this.replyAt<3.4?`«`+(this.urgent?jt:At)+`»`:this.asking?t.time<3.18?t.count>1?`«Эй, ты откуда?»`:`«Ты откуда?»`:Mt:t.count>1&&this.answered&&t.time>2&&t.time<5?`«С дороги, братцы!»`:e.bridge.time>3.04&&e.bridge.time<5.96?e.bridge.count>1?`«Прижмись к краю!»`:`«Дорогу гонцу!»`:``}},It=class{here=!1;arrived=0;visits=0;state=`rest`;age=0;filled=0;drink=0;contact=0;lift=0;spin=0;nod=0;served=!1;returned=-1;get reaching(){return this.holding?this.state===`dip`?W(0,.74,this.age):this.state===`return`?1-W(2.95,3.65,this.age):1:0}get holding(){return this.state!==`rest`}get offered(){return this.state===`offer`}take(e){if(e&&this.here){if(this.state===`rest`)this.state=`dip`;else if(this.state===`full`)this.state=`offer`;else if(this.offered&&this.age>=6)this.state=`return`;else return;this.age=0}}step(e,t){let n=Ze(e.x,e.z)<G.site.reach;if(n&&!this.here&&(this.arrived=e.elapsed,this.visits++),this.here=n,!this.holding)return;this.age+=t;let r=this.age;this.state===`dip`?(this.lift=W(1.54,3.14,r),this.filled=W(.85,1.52,r),r>=3.14&&(this.state=`full`,this.age=0)):this.offered?(this.drink=W(0,2.7,r),this.contact=W(2.45,3.15,r)*(1-W(6.2,7.15,r)),this.filled=1-.89*W(2.7,6.55,r),e.exertion=Math.max(0,e.exertion-t*.182*this.contact),r>=6&&(this.served=!0)):this.state===`return`&&(this.contact=Math.max(0,this.contact-2*t),this.drink=1-W(0,1.75,r),this.lift=1-W(1.75,3.15,r),this.filled=.11*(1-W(1.8,3.1,r)),r>=3.65&&(this.returned=e.elapsed,this.state=`rest`,this.spin=this.nod=0))}line(e,t){if(!this.here)return``;let n=e.elapsed-this.arrived;if(this.state===`dip`)return``;if(this.state===`full`)return this.age<1.35?G.find.name:`Напоить`;if(this.offered)return this.age>=6?`Вернуть`:``;if(this.state===`return`)return``;if(this.served){let r=e.elapsed-this.returned;return r<1.14?``:r>4.72?t?`В седло`:``:`«`+(this.visits>1?G.person.returning:n>G.memory.after?G.person.late:G.person.first)+`»`}return t?`Зачерпнуть`:e.speed>.1?`Вода`:`Спешиться`}};function Lt(e){return .069*W(.94,2.13,e)-.057*W(2.19,3.02,e)+.094*W(3.21,4.39,e)-.066*W(4.43,4.98,e)+.628*W(5.15,6.98,e)+.143*W(6.98,8.12,e)}var Rt=class extends k{lengths=[];prior=new P;sample=new P;set(e){this.points.length=e.length;for(let t=0;t<e.length;t++)(this.points[t]??=new P).fromArray(e[t]);this.lengths.length=0}getLengths(e=this.arcLengthDivisions){let t=this.lengths;if(t.length===e+1)return t;t.length=e+1,t[0]=0,this.getPoint(0,this.prior);for(let n=1;n<=e;n++)this.getPoint(n/e,this.sample),t[n]=t[n-1]+this.sample.distanceTo(this.prior),this.prior.copy(this.sample);return t}getTangent(e,t=new P){return this.getPoint(Math.max(0,e-1e-4),this.prior),this.getPoint(Math.min(1,e+1e-4),t).sub(this.prior).normalize()}};function zt(e,t){if(t<=e.length)return e;let n=new e.constructor(Math.max(t,2*e.length));return n.set(e),n}var Bt=class{p=new Float32Array;rgb=new Float32Array;normal=new Float32Array;kind=new Float32Array;index=new Uint32Array;vertices=0;used=0;curve=new Rt;tint=new ee;space(e,t){let n=this.vertices+e;this.p=zt(this.p,3*n),this.normal=zt(this.normal,3*n),this.rgb=zt(this.rgb,3*n),this.kind=zt(this.kind,n),this.index=zt(this.index,this.used+t)}vertex(e,t,n,r,i=1){this.vertices===this.kind.length&&this.space(1,0);let a=this.vertices*3;this.p.set(e,a),this.normal.set(t,a);let o=this.tint.setHex(n);this.rgb[a]=o.r*i,this.rgb[a+1]=o.g*i,this.rgb[a+2]=o.b*i,this.kind[this.vertices++]=r}rows(e,t,n,r){let i=this.vertices;this.space(e*t,(e-1)*(n?t:t-1)*6);for(let a=0;a<e;a++)for(let o=0;o<t;o++){if(r(a,o),a===e-1||!n&&o===t-1)continue;let s=i+a*t+o,c=i+a*t+(o+1)%t;this.index[this.used++]=s,this.index[this.used++]=c,this.index[this.used++]=s+t,this.index[this.used++]=c,this.index[this.used++]=c+t,this.index[this.used++]=s+t}}add(e,t,n){let r=e.getAttribute(`position`),i=e.getAttribute(`normal`),a=this.vertices,o=e.getIndex(),s=o?.count??r.count;this.space(r.count,s);for(let e=0;e<r.count;e++)this.vertex([r.getX(e),r.getY(e),r.getZ(e)],[i.getX(e),i.getY(e),i.getZ(e)],t,n);for(let e=0;e<s;e++)this.index[this.used++]=a+(o?o.getX(e):e);e.dispose()}oval(e,t,n,r,i=0,a=0){this.add(new g(1,24,16).scale(...t).rotateX(a).rotateY(i).translate(...e),n,r)}line(e,t,n,r,i=1,a=12,o){let s=this.curve;s.set(e);let c=[0,0,0],l=[0,0,0],u=r===1?4:8,d=o?void 0:s.computeFrenetFrames(a,!1),f=new P,p=new P,m=new P,h=new P,g=new P;this.rows(a+1,u,!0,(e,_)=>{let v=e/a,y=_*2*Math.PI/u,b=t*(1+(i-1)*v);_===0&&(s.getPoint(v,f),d?(m.copy(d.normals[e]),h.copy(d.binormals[e])):o&&(s.getTangentAt(v,p),m.fromArray(o),h.crossVectors(p,m).normalize(),m.crossVectors(h,p).normalize()));let x=o?.24:1;p.copy(f).addScaledVector(m,b*Math.cos(y)).addScaledVector(h,b*Math.sin(y)*x),g.copy(m).multiplyScalar(Math.cos(y)*x).addScaledVector(h,Math.sin(y)).normalize(),p.toArray(c),g.toArray(l),this.vertex(c,l,n,r)})}finish(){let e=new se;e.setAttribute(`position`,new E(this.p.slice(0,this.vertices*3),3)),e.setAttribute(`normal`,new E(this.normal.slice(0,this.vertices*3),3)),e.setAttribute(`color`,new E(this.rgb.slice(0,this.vertices*3),3)),e.setAttribute(`kind`,new E(this.kind.slice(0,this.vertices),1));let t=this.index.subarray(0,this.used);return e.setIndex(new E(this.vertices>65535?t.slice():new Uint16Array(t),1)),e}};function Vt(e,t,n){let r=t.attributes.position;for(let e=0;e<r.count;e++){let t=r.getX(e),n=r.getY(e),i=r.getZ(e),a=Math.sin(t*41+n*7+i*3)+.56*Math.cos(62*i-n*6),o=Math.exp(-(((Math.abs(t)-.274)*24)**2));r.setXYZ(e,t*(1-.12*n)+.014*a,.55*n-.06*i+(.16*t*t-.047*o+.012*a)*(n+.45),i*(1-.13*o)+.016*a)}t.computeVertexNormals(),e.put(t,8021834,[0,.995,.37]);let i=new Bt,a=10584657;function o(e,t,n,r,o){let s=[[-1,.04],[-.95,.58],[-.82,.82],[-.59,.95],[-.31,1],[.06,1],[.38,.935],[.63,.8],[.83,.59],[.97,.28],[1.035,.15],[1.09,.14],[1.27,.31],[1.36,.24],[1.31,.028]];i.rows(s.length,32,!0,(a,c)=>{let l=Math.PI*c/16,[u,d]=s[a],f=Math.cos(l*7+u*2.4+o)+.65*Math.sin(11*l-u*3),p=d*(1+(.034+.112*Math.max(0,u-.41))*f),m=t[0]*p*Math.cos(l),h=t[2]*p*Math.sin(l),g=.038*(m*m*10-.53)+.019*Math.sin(l*2+o),_=[e[0]+m+n*u,e[1]+t[1]*u+g*d,e[2]+h-.04*u];i.vertex(_,[Math.cos(l),u,Math.sin(l)],r,0,(.82+.107*f)*(a===10||a===14?.55:1))});let c=e[0]+1.055*n,l=e[1]+t[1]*1.05,u=e[2]-.042;for(let e=0;e<2;e++){let n=[];for(let r=0;r<=18;r++){let i=Math.PI*r/9;n.push([c+t[0]*.17*Math.cos(i),l+.01*e+.004*Math.sin(i),u+t[2]*.17*Math.sin(i)])}i.line(n,.006,a,0,1,22)}i.line([[c,l,u],[c+.041,l+.008,u+.04],[c+.083,l-.032,u+.079],[c+.13,l-.086,u+.112]],.006,a,0,.73,10)}o([-.19,1.293,.32],[.257,.225,.366],-.074,8810835,1),o([.213,1.278,.27],[.239,.26,.34],.056,6574138,4),o([.018,1.292,.679],[.32,.164,.231],-.09,10126437,7);for(let e of[-1,1]){let t=e*.274,r=[[t,.751,-.049],[t,1.057,-.045],[t,1.317,-.021],[t,1.5,.164],[t-.047,1.491,.459],[t-.04,1.397,.674],[t,1.175,.798],[t,.798,.733],[t,.754,.354],[t,.751,-.049]];i.line(r,.019,n,0,1,36,[1,0,0]),i.line(r.map(([t,n,r])=>[t+e*.009,n+.004,r+.004]),.005,a,0,1,36);let o=[[e*.5,.86,-.76],[e*.47,1.139,-.48],[e*.454,1.3,-.07],[e*.343,1.485,.21],[e*.066,1.535,.347],[-e*.226,1.502,.495],[-e*.443,1.365,.585],[-e*.538,1.118,.694],[-e*.535,.936,.74]];i.line(o,.012,a,0,1,37),i.line([[-e*.53,.94,.74],[-e*.57,.997,.696],[-e*.541,1.033,.76],[-e*.562,1.008,.805],[-e*.592,.899,.819],[-e*.586,.814,.856]],.01,9532229,0,.68,15)}let s=i.finish().deleteAttribute(`kind`);s.computeVertexNormals(),e.painted(s)}function Ht(e){let t=new fe,n=new M(2,2);t.setIndex(n.index),t.setAttribute(`position`,n.attributes.position),t.instanceCount=32;let r={value:0},i={value:0},a=new y({uniforms:{...e,respiration:r,quiet:i},transparent:!0,depthWrite:!1,vertexShader:`
 uniform float respiration, quiet;
 varying vec3 pos;
 varying vec2 v;
 varying float age, density, seed;
 void main(){
 float side=float(gl_InstanceID%2)*2.-1.;
 float emission=float(gl_InstanceID/2)*.083;
 seed=float(gl_InstanceID)*.524;
 age=mod(respiration-.51-emission,3.52);
 float pulse=smoothstep(-.14,.21,emission)*(1.-smoothstep(.74,1.37,emission));
 density=(1.-.91*quiet)*pulse*(1.-smoothstep(.14,1.44,age));
 float jet=1.-exp(-3.1*age);
 vec3 centre=vec3(side*(.053+.205*jet)+.198*age*age,
 1.441-.152*jet+.37*age*age,-1.463-.43*jet-.085*age);
 centre.xz+=.034*age*vec2(sin(seed),cos(seed*1.4));
 pos=(modelMatrix*vec4(centre,1.)).xyz;
 v=position.xy;
 float radius=(.044+.249*age)*step(.001,density);
 vec4 eye=viewMatrix*vec4(pos,1.);
 gl_Position=projectionMatrix*(eye+vec4(v*radius,0.,0.));
 }`,fragmentShader:V+`
 varying vec2 v;
 varying float age, density, seed;
 void main(){
 vec2 p=v*(1.4+age)+vec2(seed-age,seed*.57+age*1.63);
 float mist=billow(p);
 float edge=1.-smoothstep(.03,1.,length(v)+.48-mist);
 float a=edge*mix(.22,.053,smoothstep(.03,.68,age))*density;
 float backlit=dawn(normalize(pos-cameraPosition))*smoothstep(5.,68.,cameraPosition.x);
 vec3 colour=mix(vec3(.55,.61,.69),vec3(1.,.812,.491),backlit);
 gl_FragColor=vec4(colour,(1.+.91*backlit)*a*smoothstep(.22,.69,mist));
 #include <colorspace_fragment>
 }`}),o=new j(t,a);return o.frustumCulled=o.matrixAutoUpdate=!1,{mesh:o,update(t,n=e.time.value,a=0){i.value=a,r.value=n,o.matrix.copy(t),o.matrixWorldNeedsUpdate=!0}}}var Ut=[[3.27,-7.12,.48],[-5.84,-4.01,-1.1],[5.91,7.9,.69]],Wt=[[2.51,-6.41],[2.93,-6.1],[-4.23,-4.46],[-5.012,-5.173],[5.03,-6.21]],Gt=[[-8.4,-4.81,2.32],[8.47,4.6,3.46],[-6.85,9.4,4.07],[1.46,14.3,1.61]],Kt=[[4.35,-6.14,-.36],[-4.68,-5.51,.4]],qt=[[3.203,-7.89,1.64],[-4.72,-3.42,-.62]],Jt=[...Ut.map(([e,t])=>[e,t,1.19,!0]),...Wt.map(([e,t])=>[e,t,.062]),...Gt.map(([e,t])=>[e,t,.236,!0]),...Kt.map(([e,t])=>[e,t,.74]),...qt.map(([e,t])=>[e,t,.31])];function Yt(e,t,n){let r=B(27);for(let[n,i,a]of Ut){let o=new u,s=J(n,i);o.painted(t(!0).rotateZ(1.13+.85*r()).rotateX(-.73).translate(0,.432,-.39)),o.stick([0,.58,-.54],[0,.078,.88],.09,.073,5060907,9);for(let e=0;e<4;e++)o.box(1.34-r()*.41,.072,.176,e%2?5388844:4600615,[.03,.341-e*.066,.088+.167*e],[.37,-.051,-.057]);for(let e of[-1,1]){o.stick([e*.41,.045,-.8],[e*.57,.455,-.38],.056,.045,6441525,6);for(let t=0;t<7;t++)o.stick([e*.57,.43,-.39],[e*(.57+r()*.12),.505+r()*.233,-.28+r()*.11],.017,.001,9924680,5)}e.painted(o.done().rotateY(a).translate(n,s,i))}for(let[t,n]of Wt)e.painted(be[`field-shot-12`](0).translate(t,J(t,n)-.016,n));for(let[t,n,i]of Gt){let a=J(t,n),o=.27*Math.sin(t);e.stick([t,a-.12,n],[t+o,a+i,n],.18,.101,3418141,10);for(let s=0;s<13;s++){let c=t+o+.081*Math.cos(3.81*s),l=n+.08*Math.sin(s*3.81);e.stick([c,a+i-.03,l],[c-.17*r(),a+i+r()*.55,l],.038,.006,9857089,6)}}for(let[t,n,r]of Kt)e.painted(be[`field-musket`](0).rotateY(r).translate(t,J(t,n)+.005,n));for(let[t,r,i]of qt)e.painted(n().rotateY(i).translate(t,J(t,r),r))}function Xt(e,t=`hero`){let n=e?xe(t,`cap`):Ce(t,`kiver`),{position:r,bone:i,part:a}=n.attributes;for(let t=0;t<r.count;t++){let n=i.getX(t),o=a.getX(t),s=r.getY(t),c=e?1.89:1.13;if((n===z.upperArmL||n===z.upperArmR)&&r.setY(t,s-.073*Math.max(0,1-Math.abs(s-c)*5)),(n===z.foreArmL||n===z.foreArmR)&&r.setY(t,s+.059*Math.max(0,1-Math.abs(s-c)*5)),(n===z.thighL||n===z.thighR)&&r.setY(t,s-.065*Math.max(0,(.81-s)/.28)),(n===z.shinL||n===z.shinR)&&r.setY(t,s+.048*Math.max(0,(s-.23)/.23)),n===z.musket&&o===R.steel&&s>1.4&&(r.setX(t,r.getX(t)*1.42),r.getZ(t)<-.044&&r.setZ(t,r.getZ(t)+.011)),n>=z.legFL&&n<=z.legHRlow){let e=n<z.legHL?.455:.556;n%2==0?r.setY(t,s-.098*Math.max(0,1-Math.abs(s-e)*3.7)):r.setY(t,s+.07*(s-.31)/.2)}}return n}function Zt(){let e=Xt(!0),{position:t,normal:n,bone:r,part:i,tint:a}=e.attributes,o=Array.from(t.array),s=Array.from(n.array),c=Array.from(r.array),l=Array.from(i.array),u=Array.from(a.array),d=Array(o.length).fill(0),f=new Map,p=new P,m=p.clone(),h=p.clone(),g=p.clone(),_=p.clone();function v(e,n){let r=Math.min(e,n)*t.count+Math.max(e,n),i=f.get(r);if(i!==void 0)return i;let a=c.length;return f.set(r,a),p.fromArray(o,3*e),m.fromArray(o,3*n).sub(p),h.fromArray(s,3*e).normalize(),g.fromArray(s,3*n).normalize(),p.addScaledVector(m,.5),o.push(p.x,p.y,p.z),_.copy(h).multiplyScalar(-m.dot(h)*.125).addScaledVector(g,m.dot(g)*.125),_.clampLength(0,.014),d.push(_.x,_.y,_.z),h.add(g).normalize(),s.push(h.x,h.y,h.z),c.push(c[e]),l.push(l[e]),u.push((u[2*e]+u[2*n])/2,(u[2*e+1]+u[2*n+1])/2),a}let y=[],b=e.index;for(let e=0;e<b.count;e+=3){let t=b.getX(e),n=b.getX(e+1),r=b.getX(e+2),i=v(t,n),a=v(n,r),o=v(r,t);y.push(t,i,o,i,n,a,o,a,r,i,a,o)}e.setIndex(y);for(let[t,n]of Object.entries({position:o,normal:s,bend:d,bone:c,part:l,tint:u}))e.setAttribute(t,new O(n,t===`bend`?3:e.attributes[t].itemSize));return e}var Qt=B(2708),Y=Array.from({length:53},(e,t)=>({x:t%28*1.75-23+Qt()*.65,z:(t<28?0:1.2)+Qt()*.4,h:we(t,Qt()*1747,{ranks:3,columnFiles:18},!0),turn:(Qt()-.5)*.35})),$t=(e,t=0)=>e-52*Math.floor((e-t+26)/52);function en(e,t,n){let r=Math.round((t-on(e)-tn*n)/52);if(r>=-1&&r<=1)return!0;let i=Math.abs(r*7)%11;if(e>=X)return(i+2*(e-X))%5<(i<3?1:3);let a=e%28;return i===3||i===9?a===8||e<28&&a===5:a<8+i*2||a===24||e<28&&a===21}var X=Y.length,tn=.83,nn=[-.63,.63,1.96,2.99],rn={lag:0,side:0,angle:0,pace:1,signal:0},an=e=>e<X?e:X+4*(e-X),on=e=>e<X?Y[e].x:-.32+(e-X)*13,sn=e=>e<X?-3.24+Y[e].z:0,cn=e=>{let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)},ln=(e,t)=>Math.min(t,Math.max(-t,e)),un=e=>Math.cos(e)-.19*Math.sin(e),dn=e=>-Math.sin(e)-.19*Math.cos(e);function fn(e,t,n,r,i){let a=-16.28-.19*n+sn(t)+r;if(t<X)e[t][0]=n,e[t][1]=a+Ke(n,sn(t));else{let r=un(i),o=dn(i);for(let i=0;i<4;i++){let s=e[an(t)+i];s[0]=n+nn[i]*r,s[1]=a+nn[i]*o}}}function pn(){let e=[];for(let t of Y)e.push([0,0,.34,1]);for(let t=0;t<4;t++)for(let t of[.86,.86,.54,.54])e.push([0,0,t,1]);return(t,n=0,r)=>{for(let i=0;i<X+4;i++){let a=r?.[i]??rn,o=bn(i,$t(on(i)+tn*(t+a.lag),n),t);fn(e,i,en(i,o,t+a.lag)?o:-1e5,a.side,a.angle)}return e}}function mn(e,t,n,r){let i=e-r[0],a=n+r[2];return Math.abs(i)<a&&i*i+(t-r[1])**2<a*a}function hn(e,t){let n=new Map;for(let r of e){let e=t+r[2],i=Math.floor((r[0]+e)/4);for(let t=Math.floor((r[0]-e)/4);t<=i;t++){let e=n.get(t);e||(e=[],n.set(t,e)),e.push(r)}}return e=>n.get(Math.floor(e/4))??vn}function gn(e){let t=new Map;for(let n of e){let e=U(n[0],n[1]);if(e<=0||e>6)continue;let r=Math.floor(n[0]/4),i=t.get(r);i||(i=[],t.set(r,i)),i.push({x:n[0],room:Math.max(0,e-n[2]-1.13)})}return(e,n)=>{let r=n/.65,i=Math.floor((e+3.72+r)/4);for(let a=Math.floor((e-1.12-r)/4);a<=i;a++){let r=t.get(a);if(r)for(let t=0;t<r.length;t++){let i=r[t];if(i.room>=n)continue;let a=Math.max(i.x-e-3.72,e-i.x-1.12);n=Math.min(n,i.room+.65*Math.max(0,a))}}return n}}var _n=class{motion=Array.from({length:X+4},()=>({...rn}));positions=pn();roadside;room;heads=new Int16Array(32);next=new Int16Array(X+16);active=!1;sx=0;sz=0;constructor(e,t){let n=e=>Math.abs(U(e[0],e[1])+1.5)<8,r=e.filter(n).concat(t.filter(n));this.roadside=hn(r,.86),this.room=gn(r)}clear(e,t,n){let r=an(n),i=an(n+1);for(let n=r;n<i;n++){let a=t[n],o=a[0],s=a[1],c=a[2],l=e.x-o,u=e.z-s,d=Math.max(-.685,Math.min(1.245,l*this.sx+u*this.sz));if((l-d*this.sx)**2+(u-d*this.sz)**2<(.347+c)**2||e.beside.side&&(e.beside.x-o)**2+(e.beside.z-s)**2<(.335+c)**2)return!1;let f=Math.floor(o/4);for(let e=f-1;e<=f+1;e++)for(let n=this.heads[e&31];n>=0;n=this.next[n])if((n<r||n>=i)&&mn(o,s,c,t[n]))return!1;let p=this.roadside(o);for(let e=0;e<p.length;e++)if(mn(o,s,c,p[e]))return!1}return!0}advance(e,t){let n=U(e.x,e.z);if(!this.active&&Math.abs(n+1.5)>6)return vn;this.sx=Math.sin(e.yaw),this.sz=Math.cos(e.yaw);let r=this.sz+.19*this.sx,i=e.beside.side?U(e.beside.x,e.beside.z):n,a=Math.min(i,n-1.245*r,n+.685*r)-.38,o=Math.max(i,n-1.245*r,n+.685*r)+.38;if(!this.active&&!e.beside.side&&n>2.73&&(e.x<422||e.x>491))return vn;let s=this.positions(e.columnTime,e.x,this.motion),c=e.encounters.visits.bridge.time,l=cn((c-3.14)/1.41)*cn((10.18-c)/2.24);if(!l&&!this.active&&(a>1||o<-3.91))return s;this.heads.fill(-1);for(let e=0;e<s.length;e++){let t=Math.floor(s[e][0]/4)&31;this.next[e]=this.heads[t],this.heads[t]=e}this.active=!1;for(let n=0;n<this.motion.length;n++){let r=this.motion[n],i=n>=X,c=i?$t(on(n)+tn*(e.columnTime+r.lag),e.x):s[n][0];if(i?!en(n,c,e.columnTime+r.lag):c===-1e5){(r.lag||r.side||r.angle||r.signal||r.pace!==1)&&Object.assign(r,rn);continue}let u=e.x-c,d=i?10.5:n<28?8.7:6.7,f=u>-d&&u<d,p=e.speed<4.12&&(i?a<.78&&o>-.98:a<-1.14&&o>-3.75),m=l&&!i?l*cn((c-444)/9)*cn((477-c)/8):0;if(!m&&(!f||!p)&&!r.lag&&!r.side&&!r.angle&&!r.signal&&r.pace===1&&(fn(s,n,c+tn*t,0,0),this.clear(e,s,n)))continue;let h=i?cn((d-u)/5.4)*cn((6.9+u)/4.7):cn((d-Math.abs(u))/(d-2)),g=p?h*(i?o+1.03:Math.min(0,a+1.13)):0;m&&(g-=m*(n<28?1.61:1.82)),i&&g>0&&(g=this.room(c,g));let _=ln(g-r.side,(i?.45:.97)*t),v=i?.43:.71,y=ln(-Math.atan2(_,tn*t),v),b=r.angle+ln(y-r.angle,(i?.58:2.8)*t),x=f&&p&&Math.abs(_)>0?i?.68:.72+.12*Math.sin(n):1+Math.min(.24,-r.lag/t),S=r.side+_,C=b;fn(s,n,c+tn*t*x,S,C),this.clear(e,s,n)||(C=r.angle+ln(-r.angle,.58*t),S=r.side,fn(s,n,c+tn*t*x,S,C),this.clear(e,s,n)||(x=i?.42:0,C=r.angle,S+=i?(p&&Math.abs(u)<2.2?1:-1)*.22*t:_,fn(s,n,c+tn*t*x,S,C),this.clear(e,s,n)||(x=0,S=r.side,fn(s,n,c,S,C))));let w=!i&&n>=28&&p&&u>1.05&&u<2.16;r.signal+=ln(+!!w-r.signal,t*(w?3.6:2.3)),r.angle=C,r.side=S,r.lag=Math.min(0,r.lag+(x-1)*t),r.lag>-1e-9&&(r.lag=0),r.pace+=ln(x-r.pace,5*t),(r.side||r.lag||r.angle||r.signal)&&(this.active=!0)}return s}},vn=[],yn=class{clock=0;active=!1;carts=Array.from({length:13},(e,t)=>({x:968+t*7.65,d:-5.19-.127*Math.sin(t*17),motion:{...rn}}));fast=[{x:638,d:-5.06},{x:633,d:-5.28}];discs=Array.from({length:54},()=>[0,0,.34,1]);step(e,t){if(e.x<507&&!this.active)return;this.active=!0;let n=this.clock||e.columnTime,r=!1;for(let t=0;t<this.discs.length;t++){let n=this.discs[t],i=n[0]-e.x;if(!(Math.abs(i)>=4)&&(Math.hypot(i,n[1]-e.z)<n[2]+1.64||e.beside.side&&Math.hypot(n[0]-e.beside.x,n[1]-e.beside.z)<n[2]+.57)){r=!0;break}}this.clock=n+(r?0:t);let i=0,a=(e,t,n)=>{let r=this.discs[i++];r[0]=e,r[1]=-16.28-.19*e+t,r[2]=n};for(let t=0;t<this.carts.length;t++){let i=this.carts[t],o=(n-166-(12-t)*1.4)*.128,s=Math.max(0,Math.min(12,o)),c=1.38*(Math.floor(s)+cn(s%1*1.65));i.x=968+t*7.65+c,i.motion.lag=c/tn-e.columnTime;let l=Math.min(1,s%1*1.65);i.motion.pace=r?0:2.11*l*(1-l);for(let e of nn)a(i.x+e,i.d,e>1?.54:.834)}for(let e=0;e<2;e++){let t=this.fast[e];t.x=635+Math.min(308,1.34*n)-e*4.7,a(t.x,t.d,.34)}}};function bn(e,t,n){return e>=X||t<64?t:t+(.228*Math.sin(e*1.95+.23*n)+.082*Math.sin(e*13+.73*n))*cn((t-64)/10)}var xn=new URL(`cavalry-BoNXNY1w.gz`,import.meta.url).href;async function Sn(e){let t=await fetch(xn);if(!t.ok||!t.body)throw Error(`Не удалось загрузить модели гонца`);let n=await new Response(t.body.pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer(),r=new DataView(n),i=[];for(let t=0;t<n.byteLength;){let a=r.getUint32(t+8,!0);if(r.getUint32(t,!0)!==1179937895||a<20||t+a>n.byteLength)throw Error(`Повреждена модель гонца`);i.push(e.parseAsync(n.slice(t,t+a),``)),t+=a}return Promise.all(i)}async function Cn(){let e={},[t,n,r]=await Sn(new Oe),i=await n.parser.getDependencies(`texture`);for(let t of i)t.wrapS=t.wrapT=A,t.anisotropy=2,[`aksel`,`light`,`beard`].includes(t.name)&&(t.colorSpace=_),e[t.name]=t;return{maps:e,horse:t.scene,person:e=>De(e?n.scene:r.scene)}}var wn=new WeakMap;function Tn(e,t,n,i){function a(a){let o=a.map(t=>e.getObjectByName(t)),s=o[0],c=s.geometry,l=wn.get(c);if(!l){if(l=o.length===1?c.clone():r(o.map(e=>e.geometry)),s.name===`Coat`){let e=l.getAttribute(`position`),t=l.getAttribute(`color`),n=e.count-o[2].geometry.attributes.position.count,r=e=>Math.exp(-e*e)-.66*Math.exp(-((e+1.36)**2));for(let n=0;n<c.attributes.position.count;n++){let i=e.getX(n),a=e.getY(n),o=e.getZ(n);if(a<1.135||a>1.44||o<.018)continue;let s=Math.abs(i),c=Math.sign(i),l=a+.007*c+.017*Math.cos(26*i),u=I.smoothstep(s,.036,.092)*(1-I.smoothstep(s,.14,.189)),d=r((l-1.256-.55*s)*79)+.63*r((l-1.19-.74*s)*104)+.47*r((s+.28*a-.482)*124),f=I.smoothstep(s,.163,.195),p=r((a+.42*s-1.446-.009*c)*74)+.52*r((a-.68*s-1.153)*92),m=I.smoothstep(o,.018,.071)*I.smoothstep(a,1.135,1.2)*(1-I.smoothstep(a,1.385,1.44))*(d*u+p*f);e.setZ(n,o+.0065*m);let h=1+.19*m;t.setXYZ(n,Math.min(1,t.getX(n)*h),Math.min(1,t.getY(n)*h),Math.min(1,t.getZ(n)*h))}for(let r=0;r<e.count;r++){let i=r>=n,a=e.getX(r),o=e.getY(r),s=e.getZ(r);if(i?o<.446||o>.9:Math.abs(a)<.162||o<.878||o>1.22)continue;let c=Math.sign(a),l=Math.abs(a)-(i?.101:.232),u=s-(i?.004:.011),d=Math.atan2(l,u),f=i?(o-.45)/.43:Math.min(1,(o-.88)/.17),p=i?.074+f*.022:.055+.015*f,m=i?.088+.034*f:.062+.011*f,h=Math.hypot(l/p,u/m),g=i?.9+.062*Math.sin(3*d-15*o):.54+.25*Math.sin(2*d+17*o+c),_=I.smoothstep(o,i?.45:.88,i?.49:.93)*(1-I.smoothstep(o,i?.78:1.12,i?.89:1.22)),v=1+g*_*(1/Math.max(.62,h)-1),y=i?0:_*(.012*Math.sin(d+c*13*o)+.008*Math.cos(2*d-9*o));e.setXYZ(r,a+c*l*(v-1),o+y,s+u*(v-1));let b=(i?.8:.35)*_*((i?.7:.83)-t.getX(r));t.setXYZ(r,t.getX(r)+b,t.getY(r)+b,t.getZ(r)+b)}for(let t=0;t<n;t++){let n=e.getX(t),r=e.getY(t),i=e.getZ(t);if(r<.794||r>.94||Math.abs(n)<.17||Math.abs(i-.012)>.083)continue;let a=Math.sign(n)*.233,o=.685+.315*I.smoothstep(r,.793,.901);e.setXYZ(t,a+o*(n-a),r,.012+o*(i-.012))}l.computeVertexNormals();let i=new Map,a=l.getAttribute(`normal`),s=new P,u=new P;for(let t=n;t<e.count;t++){let n=Math.round(1e4*e.getX(t))+1e4*(Math.round(1e4*e.getZ(t))+1e4*Math.round(1e4*e.getY(t))),r=i.get(n);r===void 0?i.set(n,t):(s.fromBufferAttribute(a,r).add(u.fromBufferAttribute(a,t)).normalize(),a.setXYZ(r,s.x,s.y,s.z),a.setXYZ(t,s.x,s.y,s.z))}}let e=new Uint8Array(l.getAttribute(`position`).count),t=0;o.forEach(({geometry:n},r)=>{let i=n.getAttribute(`position`).count;e.fill(r,t,t+i),t+=i}),l.setAttribute(`panel`,new E(e,1)),wn.set(c,l)}s.geometry=l,s.userData.dyes=a.map(e=>new ee(t[e][0])),s.material=En(n,a.map(e=>t[e]),i);for(let e of o.slice(1))e.removeFromParent()}a([`Coat`,`Facing`,`Breeches`]),a([`Boots`]),t.Hands[1]===`hide`?(a([`Face`]),a([`Hands`])):a([`Face`,`Hands`])}function En(e,t,n){let[,r,i]=t[0],a=[],o=[];for(let e=0;e<3;e++){let[r,,i,s]=t[e]??t[0];a.push(new ee(r)),o.push(new P(n,i,s))}let s=![`wool`,`hide`].includes(r),c=new D({vertexColors:!s&&i<9,side:2,map:e[r],roughness:s?.79:.94,normalMap:e[s?`skinN`:r+`-NR`],roughnessMap:e[s?`skinR`:r+`-NR`]});if(c.normalScale.setScalar(s?.49:.67),c.customProgramCacheKey=()=>s?`skin`:`woven`,c.onBeforeCompile=t=>{Object.assign(t.uniforms,{dyes:{value:a},conditions:{value:o},grit:{value:e.earth},nap:{value:e[r+`-H`]??e.skinR}}),t.vertexShader=`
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
 `)}}return c}function Dn(e){let t={},n={},r={};e.updateMatrixWorld(!0);let i;e.traverse(e=>{e instanceof _e&&(i??=e.skeleton,e.skeleton=i,e.matrixAutoUpdate=!1);let a=e;a.isBone&&(t[e.name]=a,/^d[1-5][1-3][LR]$/.test(e.name)&&(e.matrixAutoUpdate=!1),n[e.name]=e.getWorldQuaternion(new L),r[e.name]=e.parent.getWorldQuaternion(new L).invert())});let a=new w,o=new L;function s(e,i,s=0,c=0){o.setFromEuler(a.set(i,s,c,`YXZ`));let l=t[e];l.quaternion.copy(r[e]).multiply(o).multiply(n[e]),l.matrixAutoUpdate||l.updateMatrix()}function c(e,n){t[e].attach(n)}return{bones:t,turn:s,attach:c}}var On=new D({vertexColors:!0,roughness:.86,side:2}),kn=new D({vertexColors:!0,metalness:.26,roughness:.63});function An(e,t,n){let r=new Bt,i=B(718+e),a=[3351323,4206371,4932670,2432024][e%4];for(let t of[-1,1]){if(r.oval([t*.0294,1.6355,.1288],[.0144,.0142,.0147],12364448,0),r.oval([t*.0296,1.634,.1425],[.0061,.0061,.0015],3681566,0),r.oval([t*.0296,1.634,.1439],[.003,.003,6e-4],1446673,0),r.oval([t*.031,1.635,.1444],[76e-5,68e-5,25e-5],13560059,3),e%3!=1&&e!==8)for(let e=0;e<(n?265:30);e++){let n=i(),a=5e-4+.025*n,o=1.584-.014*n*n-.007*i(),s=.159-.013*n*n,c=.002+(.012-.01*n*n)*i();r.line([[t*a,o,s-.003],[t*(a+.002),o-.002,s+.002],[t*(a+.004),o-c*.76,s+4e-4-.005*n],[t*(a+.004+.008*i()),o-c-.003*n,s-.003-.014*n]],25e-5+29e-5*i(),[5255969,7424307,3679775,8606520][e%4],1,.04,4)}if(e===0)for(let e=0;e<76;e++){let e=i(),n=.017+.027*e,a=1.631+.0015*Math.cos(e*6.28)-e*6e-4,o=.1447-.004*(e-.5)**2;r.line([[n*t,a,o-.002],[(n+8e-4)*t,a-8e-4,o+8e-4],[(n+.002)*t,a-.002-i()*.001,o+.002]],16e-5,6898488,1,.045,2)}let o=n?18:9;for(let e=0;e<o;e++){let s=(e+i())/o,c=.075+.033*s,l=.076-.006*s*s,u=.013+.023*(1-s)+.006*Math.sin(8*s)+i()*.016;for(let e=0;e<(n?9:4);e++){let n=(i()-.5)*.006,o=u+.017*i(),d=.009+.009*s+.011*i();r.line([[(l-.006)*t,1.684,c+n],[(l+n)*t,1.661,c+.006],[(l+.003+n)*t,1.665-o*.55,c+.002+n],[(l+n)*t,1.661-o*.86,c-d*.54+n],[(l-.006)*t,1.663-o,c-d+n]],44e-5+52e-5*i(),e%3?a:7820350,1,.035,7)}}for(let e=0;e<(n?94:26);e++){let n=i(),a=.009+n*.039,o=1.648+.004*Math.sin(3.4*n)+.004*i(),s=.1555-.018*n*n*n;r.line([[a*t,o,s-.003],[t*(a+.003),o+.001,s],[t*(a+.006),o+8e-4,s-.001]],39e-5,e%2?6636339:7951673,1,.07,3)}for(let e=0;e<(n?280:55);e++){let n=i(),a=1.09+n*2.07,o=.029+.032*n+.018*i(),s=Math.sin(a)*.081*t,c=.058+Math.cos(a)*.112;r.line([[s*.84,1.702,c],[s,1.674,c+.002],[s*1.026,1.687-.61*o,c-.013],[s*.943,1.686-o,c-.031]],43e-5+i()*78e-5,[2365460,3878176,2432280,5456177][e%4],1,.03,5)}}if(t===`bare`){r.rows(22,64,!0,(e,t)=>{let n=Math.PI*t/32,i=(1.86-.56*Math.cos(n)+.04*Math.sin(17*n))*(1-e/22),o=Math.sin(i)*Math.sin(n),s=Math.sin(i)*Math.cos(n),c=1+.018*Math.cos(16*n+i*3)+.02*Math.sin(23*n-i*4);r.vertex([.083*o*c,1.666+.091*Math.cos(i),.048+.107*s*c],[o,Math.cos(i),s],a,1,.62+.11*Math.sin(16*n+i*3))});for(let e=0;e<(n?690:315);e++){let t=i()*Math.PI*2,n=.019+.032*i(),o=Math.sin(t),s=Math.cos(t);r.line([[-.034*i(),1.73,.037],[.048*o,1.75+.012*i(),.052+.069*s],[.079*o,1.699+.023*i(),.054+.109*s],[.068*o+.017*s,1.7-n*(.82-.52*s),.054+.106*s]],.0011+i()*.0013,[a,3155227,4338467][e%3],1,.035,8)}}else if(t===`shako`)r.add(jn().translate(0,1.666,.053),2367259,0),r.oval([0,1.739,.174],[.032,.039,.004],9663821,3);else{let e=(e,t,n)=>[Math.sin(e)*t-.017*(n-1.673),n+.006*Math.cos(2*e+.9),.053+Math.cos(e)*t*1.18],t=[[.078,1.667],[.088,1.67],[.089,1.673],[.09,1.703],[.092,1.706],[.109,1.712],[.123,1.739],[.122,1.746],[.11,1.75],[.088,1.746],[.069,1.748],[.001,1.758]];r.rows(t.length,80,!0,(n,i)=>{let a=i*Math.PI/40,[o,s]=t[n],c=n>4?Math.min(1,o*15):.22,l=e(a,o+c*(.003*Math.sin(7*a)+.002*Math.cos(11*a)),s);l[0]-=.016*c,l[1]+=c*(.009*Math.sin(a)+.002*Math.sin(9*a)),r.vertex(l,[Math.sin(a),+(n>7),Math.cos(a)],n===4?7874592:n<4?3221799:3158317,0)});for(let n of[1,4,7]){let i=[];for(let r=0;r<=88;r++){let a=r*Math.PI/44,[o,s]=t[n],c=n>4?1:.22,l=e(a,o+8e-4+c*(.003*Math.sin(7*a)+.002*Math.cos(11*a)),s);l[0]-=.016*c,l[1]+=c*(.009*Math.sin(a)+.002*Math.sin(9*a)),i.push(l)}r.line(i,n===4?.0017:.0011,n===4?8925995:4470572,0,1,88)}}let o=r.finish();return o.computeVertexNormals(),new j(o,On)}function jn(){let e=new u;return e.cyl(.096,.122,.2,2432794,[0,.1,0],void 0,30),e.cyl(.124,.124,.016,2169624,[0,.204,0],void 0,30),e.cyl(.1,.098,.022,3286816,[0,.012,0],void 0,30),e.put(new g(1,22,9).scale(.088,.005,.063),2301209,[0,.004,.078],[.21,0,0]),e.ball(.023,8598823,[0,.219,.102],1.3),e.stick([0,.226,.1],[0,.343,.069],.019,.014,2301982,9),e.done().scale(1,1,1.1)}function Mn(e,t,n,r,i){let a=t<=3||t===8,o=t===8,s=o?`light`:[`aksel`,`light`,`beard`][t%3],c=e.person(a),l=Dn(c),{attach:u}=l,d={Face:[16771818,s,1,.78],Hands:o?[9723446,`hide`,14,.28]:[15850188,s,1,.93],Coat:[r,`wool`,3.5,.85],Facing:[o?2500642:10299680,`wool`,3,.6],Breeches:[i,`wool`,3,1.14],Boots:[3680802,`hide`,2.4,.87]};c.traverse(e=>{if(e instanceof _e&&(e.boundingSphere=new T(new P(0,.92,.07),1.17),e.name===`Face`&&t!==0)){e.geometry=e.geometry.clone();let n=e.geometry.getAttribute(`position`);for(let e=0;e<n.count;e++){let r=n.getX(e),i=n.getY(e),a=n.getZ(e),o=Math.exp(-(((i-1.56)*21)**2)),s=Math.max(0,a-.149);n.setXYZ(e,r*(1+.13*o*Math.cos(3*t)),i+.005*o*Math.sin(2*t),a+s*.32*Math.sin(4*t))}e.geometry.computeVertexNormals()}}),Tn(c,d,e.maps,.26+t*.159),u(`skull`,An(t,n,a));let f=new Bt;for(let e of[-1,1]){if(f.line([[.084*e,1.424,.043],[.139*e,1.423,.043],[.21*e,1.41,.04]],.0016,11623235,0,1,12),o){f.oval([.183*e,1.433,.009],[.068,.017,.057],8609842,3);for(let t=0;t<38;t++){let n=t*.109-2.05,r=e*(.183+.061*Math.cos(n)),i=.009+.056*Math.sin(n);f.line([[r,1.438,i],[r+e*.008,1.427,i],[r+e*.015,1.388+.005*Math.sin(t),i]],.0027,t%3==1?11831884:8480316,3,.88,5)}}f.oval([.096*e,1.44,.007],[.009,.004,.009],9990475,3);for(let t=0;t<4;t++){let n=1.393-t*.056,r=[.111,.129,.137,.126][t];f.oval([.052*e,n,r],[.009,.009,.0055],10319440,3)}f.line([[0,1.468,.097],[e*.036,1.476,.091],[e*.067,1.479,.072],[e*.084,1.48,.032]],.0023,8727587,0,1,22)}return u(`chest`,new j(f.finish(),kn)),{man:c,...l}}function Nn(e,t){e.updateMatrixWorld(!0);let n=e.getObjectByName(`Boots`),r=n.geometry.getAttribute(`position`),i=new P,a={L:1/0,R:1/0};for(let e=0;e<r.count;e++){if(r.getY(e)>.08)continue;let t=r.getX(e)<0?`R`:`L`;n.getVertexPosition(e,i).applyMatrix4(n.matrixWorld),a[t]=Math.min(a[t],i.y-J(i.x,i.z))}for(let e of[`L`,`R`])for(let n of[`shin`,`foot`]){let r=t[n+e];r.getWorldPosition(i),i.y-=(a[e]+.002)*.5,r.position.copy(r.parent.worldToLocal(i))}}var Pn=3483937,Fn=6571313,In=4007964;function Ln(e){let t=new u,n=e?4.65:2*Math.PI;for(let n=0;n<12;n++){let r=n*Math.PI/6,i=e&&r>4.65?.26-.13*Math.sin(n):.516;t.stick([0,0,0],[i*Math.cos(r),i*Math.sin(r),0],.022,.014,n%2?Fn:7952697,8)}return t.arc(.514,.04,Fn,[0,0,0],void 0,n,8,58),t.arc(.55,.014,Pn,[0,0,0],void 0,n,7,58),t.stick([0,0,-.11],[0,0,.125],.093,.083,Fn,16),t.ring(.083,.009,Pn,[0,0,.105]),t.stick([0,0,.12],[0,0,.158],.041,.044,Pn,14),t.done()}function Rn(){let e=new u;e.put(new m(.338,.166,.317,4,.026),5717548,[0,.091,0]),e.put(new m(.343,.051,.301,3,.017),7098939,[0,.16,.016]),e.stick([-.218,.125,-.17],[.218,.125,-.17],.068,.069,8417370,18);for(let t of[-1,1]){let n=.11*t;e.box(.032,.008,.34,In,[n,.186,.008]),e.box(.032,.145,.008,In,[n,.113,.167]),e.stick([n-.013,.125,-.17],[n+.013,.125,-.17],.071,.071,In,20),e.box(.041,.027,.011,10188872,[n,.107,.174]),e.box(.027,.016,.013,In,[n,.107,.176]),e.arc(.097,.009,In,[n,.015,.22],[Math.PI/2,0,0],Math.PI,5,20)}return e.done()}var zn=[[1.78,.11,-.46],[1.81,-4.02,.75],[-2.25,-.74,1.18]],Bn=[[1.405,.375,.42],[2.78,-3.85,-1.06],[-.14,-1.04,-.54]],Vn=[[2.46,-.43,.565],...zn.map(([e,t])=>[e,t,.29]),...Bn.map(([e,t])=>[e,t,.15])];function Hn(e,t){let n=new u;Yt(n,Ln,Rn);let r=Ln(!0).rotateZ(.79).rotateX(-1.24).rotateY(-.64);r.computeBoundingBox(),n.painted(r.translate(2.46,q(2.46,-.43)-r.boundingBox.min.y-.007,-.43));for(let[e,t,r]of zn)n.painted(Rn().rotateY(r).translate(e,q(e,t),t));for(let[e,t,r]of Bn){let i=jn().rotateX(-1.64).rotateY(r);i.computeBoundingBox(),n.painted(i.translate(e,q(e,t)-i.boundingBox.min.y-.01,t))}for(let e=0;e<6;e++){let t=2.55+.046*e,r=-.097+.038*e;n.stick([t,.006,r],[t+.044,.026,r+.084],.013,.002,Fn,5)}let i=new D({vertexColors:!0,roughness:.83});i.onBeforeCompile=e=>{e.uniforms.mud={value:t.earth},e.vertexShader=`varying vec3 vP;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vP=position;`),e.fragmentShader=`varying vec3 vP;uniform sampler2D mud;
`+e.fragmentShader.replace(`#include <color_fragment>`,`
 #include <color_fragment>
 float soil=texture2D(mud,vP.xz*2.+vP.y).r;
 diffuseColor.rgb*=(.54+.9*soil)*(.51+.49*smoothstep(.01,.145,vP.y));`)},e.add(new j(n.done(),i))}function Un(){let e=new u;for(let t=0;t<5;t++)e.box(.89,.028,.385,Fn,[0,.668,(t-2)*.39]);for(let t of[-1,1]){e.box(.067,.072,4.42,Fn,[t*.34,.65,-1.29]);for(let n=0;n<3;n++)e.box(.052,.12,1.98,Fn,[t*(.451+n*.042),.721+n*.147,0]);for(let n of[-.78,.73])e.box(.072,.635,.072,In,[t*.507,.861,n],[0,0,-t*.28]);e.stick([-.688,.55,.68*t],[.688,.55,.68*t],.062,.062,Pn,8),e.box(1.02,.345,.04,Fn,[0,.848,t*.968])}for(let t=0;t<6;t++)e.stick([-.312,.98+t*.057,-.45],[.31,1.01+t*.037,-.35],.161,.163,6181186,8);for(let t of[-1,1])for(let n of[-.78,.73])e.ball(.024,Pn,[t*.589,1.018,n]);return Vt(e,new m(.874,.8,.81,8,.12),In),e.done()}function Wn(e,t,n,r){Hn(e,n);let i=-Math.atan2(1,.19),a={value:0};function o(n,r,i,o=!1){i===1&&!n.hasAttribute(`bend`)&&n.setAttribute(`bend`,new E(new Float32Array(n.attributes.position.count*3),3));let s=new fe;if(s.setAttribute(`position`,n.getAttribute(`position`)),i===1)for(let e of[`normal`,`bend`,`tint`])s.setAttribute(e,n.getAttribute(e));if(n.index&&s.setIndex(n.index),i===2)for(let e of[`normal`,`color`])s.setAttribute(e,n.getAttribute(e));s.setAttribute(`bone`,n.getAttribute(`bone`)??new E(new Uint8Array(s.attributes.position.count),1)),s.setAttribute(`part`,n.getAttribute(`part`)??new E(new Uint8Array(s.attributes.position.count),1));let c=new le(new Float32Array(r*2*12),12).setUsage(he);s.setAttribute(`anchor`,new ce(c,4,0)),s.setAttribute(`bearing`,new ce(c,3,4)),s.setAttribute(`grade`,new ce(c,2,7)),s.setAttribute(`march`,new ce(c,3,9));let l=new y({uniforms:{...t,time:a},side:2,vertexColors:i===2,vertexShader:`
        uniform float time;
        #if KIND == 0
          varying vec4 portrait;
          varying vec2 faceSeed;
        #endif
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
          float t=(time+march.x)*(4.55+.34*sin(phase*.18))+phase;
          // For a hundred privates: 15 up to 20, 50 aged 21–30,
          // 23 aged 31–40, 12 older. The order is a reconstruction.
          float age=mod(anchor.w*37.+15.,100.)*.01;
          float senior=smoothstep(.65,1.,age);
          #if KIND == 0
            float tash=step(mod(17.*anchor.w+9.,100.),age<.15?15.:60.);
            faceSeed=vec2(tash,step(mod(31.*anchor.w+57.,100.),12.));
            portrait=vec4(position,float(b==2&&int(part+.5)==${R.skin}));
          #endif
          float pace=min(1.,march.y);
          vec3 p=position;
          int fabric=int(part+.5);
          dye=vec3(.138,.154,.139)*(.86+.19*sin(phase));
          if(fabric==${R.skin})dye=vec3(.32,.209,.143);
          if(fabric==${R.belts})dye=vec3(.324,.293,.234);
          if(fabric==${R.cuffs}||fabric==${R.collar})dye=vec3(.261,.081,.057);
          if(fabric==${R.trousers})dye=vec3(.207,.189,.165);
          if(fabric==${R.headgear}||fabric==${R.boots})dye=vec3(.065,.053,.047);
          if(fabric==${R.steel}||fabric==${R.metal})dye=vec3(.273,.245,.202);
          if(fabric==${R.pack}||fabric==${R.wood}||fabric==${R.hide})dye=vec3(.158,.104,.076);
          #if KIND == 0 || KIND == 1
            if(fabric==${R.skin}) dye*=vec3(.93,.89,.85)+vec3(.17,.15,.12)*cos(phase*.77);
            if(b==${z.head}){
              p.x*=1.+.087*sin(1.3*phase);
              p.z*=.953+.109*age;
              p.y-=.023*senior;
              if(fabric==${R.skin})dye*=mix(.88,1.14,fract(.713*phase));
              if(fabric==${R.hide})dye*=.66+senior*.69+fract(phase*.78)*.72;
              float a=.18*sin(phase*.81+time*.36)+march.z*.54;
              #if KIND == 0
                float talk=step(.74,fract(phase*.473))*sin(time*1.79+phase);
                float tired=step(.79,fract(phase*.387));
                float turn=pow(.5+.5*sin(.64*time+phase*.83),7.);
                a+=.87*turn*(.68+.32*sign(talk))+.33*talk;
                float droop=tired*(.22+.15*sin(1.54*time+phase));
                p.yz=mat2(cos(droop),-sin(droop),sin(droop),cos(droop))*(p.yz-vec2(1.48,0.))+vec2(1.48,0.);
              #endif
              p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
            }
          #endif
          #if KIND == 0
            if (fabric==${R.flash}) p=vec3(0.,1.47,-.036);
            float limp=step(.867,fract(phase*1.836));
            float drag=limp*max(0.,cos(t));
            float sway=(.009+.022*age)*sin(t)*pace+.032*drag;
            p.y-=.041*drag*smoothstep(.21,1.,p.y);
            if(fabric==${R.pack}){
              p.z+=.039*sin(phase*5.61)*smoothstep(.1,.16,p.z);
              p.y+=.063*p.x*sin(phase*.92);
              dye*=.66+.64*fract(.72*phase);
            }
            float width=.974+.089*sin(phase*7.1);
            float stoop=.067+.069*sin(phase*2.41)+.08*senior;
            float shoulder=.047*cos(phase*.93);
            p.z-=stoop*smoothstep(1.05,1.79,p.y);
            p.y+=p.x*shoulder*smoothstep(.8,1.36,p.y);
            dye*=.937+.136*cos(phase*.41+5.33*p.x);

            float reach=smoothstep(.93,.99,sin(.82*time+phase*13.21));
            if(b!=${z.head}) p.x*=width;
            float grime=.91+.19*sin(5.44*phase)+.08*sin(p.y*11.+phase);
            dye*=grime;
            if(fabric==${R.coat}) dye*=mix(vec3(.58,.81,.74),vec3(.98,.92,.84),age);
            if(fabric==${R.trousers}) dye*=.85+.41*smoothstep(.09,.69,p.y);
            if(fabric==${R.belts}) dye*=.79+.39*age;
            if(b==${z.musket}){
              float a=.238+.074*sin(phase)+.032*cos(t);
              p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.yz;
              p+=vec3(.214,.692,-.095);
            }
            if((b>=3&&b<=6)||b==26||b==27){
              float d=(b==3||b==4||b==26)?0.:3.14159;
              float swing=pace*(1.-smoothstep(.12,.98,p.y));
              p.z+=(.287+.054*sin(phase*.6)-.117*limp*step(.1,d))*sin(t+d)*swing;
              p.y+=.107*max(0.,cos(t+d))*swing;
            }
            if(b==7||b==8){
              p.z+=(.18*sin(t)*pace+.047*sin(phase))*max(0.,1.43-p.y);
              float lift=reach*1.88+march.z*(2.17+.18*sin(time*9.+phase));
              p.yz=mat2(cos(lift),sin(lift),-sin(lift),cos(lift))*(p.yz-vec2(1.39,0.))+vec2(1.39,0.);
              p.x-=(march.z+reach)*.12*smoothstep(.12,.53,-p.z);
            }
            if(b==9||b==10) p.z-=.19*max(0.,1.19-p.y);
            p.x+=sway*smoothstep(.15,1.26,p.y);
            p.y-=.024*abs(sin(t))*smoothstep(.1,.81,p.y);
            p.z-=(.031+.148*age)*max(.0,p.y-.95);
          #elif KIND == 1
            detail=1.-smoothstep(4.8,13.,distance(cameraPosition,anchor.xyz));
            p+=detail*bend;
            // In the bridge guard a glance precedes a turn of the poll.
            if(abs(anchor.x-466.)<.01 && abs(anchor.w-44.)<.01){
              float notice=1.-smoothstep(2.5,9.,distance(cameraPosition,anchor.xyz));
              float ear=smoothstep(1.86,2.,p.y);
              float swivel=.217*notice+.069*sin(1.92*time);
              float weight=smoothstep(.7,1.07,-p.z)*smoothstep(1.16,1.39,p.y);
              p.x+=weight*swivel*(-p.z-.83);
              p.z+=weight*ear*.069*notice;
              if(b==${z.hhead} && fabric==${R.boots} && abs(p.y-1.758)<.028){
                p.z+=.0046*notice;
                float crescent=smoothstep(-1.154,-1.143,p.z)*notice;
                dye=mix(vec3(.018,.011,.009),vec3(.34,.291,.248),crescent);
                dye+=.361*max(0.,1.-distance(p.yz,vec2(1.764,-1.173))/.009);
              }
            }
            local=p;
            slopeNormal=normal;
            slopeNormal.xz=mat2(bearing.x,-bearing.y,bearing.y,bearing.x)*normal.xz;
            // Dye, dark leg points and the hollows under the cloth and harness.
            dye*=mix(1.,clamp(.57+.56*tint.x,.51,1.08),detail);
            if(fabric==${R.hide}){
              float bay=.82+.16*sin(phase*15.81);
              dye=vec3(.156,.096,.057)*bay*(1.-.69*tint.y)*(.52+.57*tint.x);
              dye*=.58+.42*smoothstep(.16,.96,p.y);
            }
            if(fabric==${R.coat}){
              // Draw in the waist. Keep the inset seam on each back panel.
              float cut=smoothstep(1.71,1.85,p.y)*(1.-smoothstep(2.05,2.16,p.y));
              float seam=abs(abs(p.x)-(.068+.09*(p.y-1.65)));
              p.x*=1.-.046*cut*detail;
              dye*=1.-.26*detail*cut*(1.-smoothstep(.002,.022,seam));
              float pleat=sin(73.*p.y+3.*sin(13.*p.z+7.*p.x)+6.*p.x);
              p+=normal*.003*pleat*detail;
              dye*=1.+.085*pleat*detail;
            }
            if(b==${z.tail}) p.x+=.083*sin(2.1*time+phase+3.*p.y)*max(0.,1.38-p.y);
            if((b>=14&&b<=21)||(b>=29&&b<=32)){
              float d=(p.x>0.?3.14:.0)+(p.z>.0?1.71:.0);
              float swing=pace*(1.-smoothstep(.13,.96,p.y));
              p.z+=.286*sin(t+d)*swing;
              p.y+=.12*max(.0,cos(t+d))*swing;
            }
            p.y+=.016*sin(t*2.)*smoothstep(.15,1.,p.y);
            p.z-=.17*max(0.,p.y-1.72);
            #if COVER == 1
              p.y-=.025*sin(time*1.8+phase)*smoothstep(1.16,1.6,p.y);
            #endif
            if(b>=7&&b<=10){
              float a=.95*(1.-smoothstep(1.83,1.98,p.y));
              p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*(p.yz-vec2(1.89,.05))+vec2(1.89,.05);
            }
          #elif KIND == 2
            canvas=p;
            yarnNormal=normal;
            yarnNormal.xz=mat2(bearing.x,-bearing.y,bearing.y,bearing.x)*normal.xz;
            float load=smoothstep(1.03,1.51,p.y);
            p.x+=.109*sin(phase)*load;
            p.y+=load*(.126*sin(phase*2.23)-.048);
            p.z+=load*.117*cos(phase);
            dye=pow(color,vec3(.4545))*(1.+.256*sin(phase+3.*p.x));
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
        }`,defines:{KIND:i,COVER:+!!o},fragmentShader:V+`
        #if KIND == 0
          varying vec4 portrait;
          varying vec2 faceSeed;
        #endif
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
          float bright=max(.0,dot(normal,sun()));
          vec3 cloth=dye*(vec3(.55,.64,.78)+.64*edge+vec3(.71,.41,.132)*bright);
          cloth+=vec3(.139,.083,.034)*bright*pow(1.-min(1.,abs(dot(normal,normalize(pos-cameraPosition)))),2.);
          #if KIND == 0
            if(portrait.w>.9){
              vec2 q=portrait.xy-vec2(0.,1.543);
              float pits=smoothstep(.68,.89,n(q*209.))*faceSeed.y;
              float hair=1.-smoothstep(.004,.011,abs(q.y+.116*abs(q.x)));
              cloth*=1.-.26*pits-.68*hair*faceSeed.x*(1.-smoothstep(.023,.041,abs(q.x)))*step(portrait.z,-.056);
            }
          #endif
          #if KIND == 1
            float nap=n(vec2(local.x+local.z*.47,local.y)*vec2(258.,112.));
            float rim=pow(1.-abs(dot(normal,normalize(pos-cameraPosition))),3.);
            cloth+=detail*(cloth*.312*(nap-.5)+vec3(.089,.068,.037)*rim*(.36+edge)*(.31+nap));
          #endif
          #if KIND == 1 && COVER == 1
            // A moving dark pupil behind a wet cornea. Only a slender
            // crescent of the sclera is visible at the outside corner.
            vec2 socket=(local.zy-vec2(-1.165,1.758))/vec2(.021,.016);
            if(dot(socket,socket)<1. && abs(local.x)>.064 && local.y<1.79){
              float glance=1.-smoothstep(2.4,7.4,distance(pos,cameraPosition));
              vec2 iris=socket-vec2(.35*glance,0.);
              cloth=mix(vec3(.061,.037,.026),vec3(.45,.421,.376),
                smoothstep(1.,1.25,length(iris))*.77);
              cloth+=vec3(.68,.771,.82)*exp(-72.*dot(iris-vec2(-.24,.35),iris-vec2(-.24,.35)));
            }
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
          float end=smoothstep(30.,48.,length(pos-cameraPosition));
          #if KIND == 0 || COVER == 1
            end=mix(end,smoothstep(78.,134.,length(pos-cameraPosition)),smoothstep(23.,37.,cameraPosition.x));
          #endif
          // The same haze as the ground behind the men. A distant
          // axle loses coverage, it never turns into a bright disc.
          float spot=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
          if(spot+.0001<end)discard;
          paint(mix(fog,vec3(.358,.409,.515),veil*farFog*(1.23-opacity)*(1.-.89*glass)));
        }`}),u=new j(s,l);return u.frustumCulled=!1,e.add(u),{mesh:u,rows:c,count:0}}let s=o(Un(),14,2),c=o(Ln(!1).rotateY(Math.PI/2),56,3),l=o(Zt(),7,1),u=o(Xt(!1),Y.length,0),d=o(Xt(!1,`near`),Y.length*4,0),f=o(Xt(!1,`far`),Y.length*4,0),p=o(Xt(!0,`near`),14,1),m=o(Se(`hero`,`kiver`),Qe.length+4,1,!0),h=[u,s,l,c,d,f,p,m],g=new fe;g.setIndex([0,1,2,2,1,3]),g.setAttribute(`position`,new O([-1,0,-1,1,0,-1,-1,0,1,1,0,1],3));let _=new le(new Float32Array((Y.length+44)*2*7),7).setUsage(he);g.setAttribute(`where`,new ce(_,3,0)),g.setAttribute(`floorData`,new ce(_,4,3));let v=new j(g,new y({transparent:!0,depthWrite:!1,side:2,vertexShader:`
 attribute vec3 where;
 attribute vec4 floorData;
 varying vec2 uvShadow;
 varying float density;
 void main(){
 uvShadow=position.xz;
 vec2 d=uvShadow*floorData.zw;
 float dawn=smoothstep(47.,121.,where.x)*(1.-smoothstep(710.,952.,where.x));
 float lengthen=3.86*dawn*step(.51,floorData.z)*(1.-step(.8,floorData.z));
 float fraction=(1.-position.x)*.5;
 d.x-=lengthen*fraction;
 d.y+=lengthen*fraction*.34;
 uvShadow.x=1.-2.*fraction;
 uvShadow.y*=1.+.78*dawn*step(floorData.z,.55);
 d.y-=d.x*.19;
 density=mix(.61,.43,dawn)*(1.-smoothstep(6.,25.,distance(cameraPosition,where)));
 gl_Position=projectionMatrix*viewMatrix*vec4(where+vec3(d.x,.021+dot(d,floorData.xy),d.y),1.);
 }`,fragmentShader:`
 varying vec2 uvShadow;
 varying float density;
 void main(){
 gl_FragColor=vec4(.002,.001,.004,density*(1.-smoothstep(.02,1.,dot(uvShadow,uvShadow))));
 }`}));v.material.forceSinglePass=!0,v.frustumCulled=!1,v.renderOrder=-2,e.add(v);let b=new F,x=new oe,S=new T;function C(e,t,n,a,o=1,h=0,v=0,y){let b=Math.max(Math.abs(n-r.position.x),Math.abs(a-r.position.z));if(b>48&&e!==u&&e!==m)return;let C=e===u,w=b*Math.min(1,2.1/r.projectionMatrix.elements[5]);C&&b>39?e=w>39||b>84?f:d:C&&b>14&&(e=d),e===l&&b>14&&(e=p);let T=J(n,a)+v;if(S.center.set(n,T+(e===c?0:1),a),S.radius=e===s?3.65:e===c?.63:e===l||e===p?2.22:1.84,!x.intersectsSphere(S))return;let E=e.rows.array,D=e.count++*12;E[D]=n,E[D+1]=T,E[D+2]=a,E[D+3]=t,E[D+4]=Math.cos(i+h),E[D+5]=Math.sin(i+h),E[D+6]=o;let O=J(n+.5,a)-J(n-.5,a),k=J(n,a+.5)-J(n,a-.5);if(E[D+7]=O,E[D+8]=k,E[D+9]=y?.lag??0,E[D+10]=e===m?0:y?.pace??1,E[D+11]=y?.signal??0,e!==c&&b<48){let t=_.array,r=7*g.instanceCount++;t[r]=n,t[r+1]=T,t[r+2]=a,t[r+3]=O,t[r+4]=k,t[r+5]=C?.52:1.37,t[r+6]=e===s?.95:.43}}let w=Ht(t),D=new F().makeRotationY(i+Math.PI);return D.setPosition(466,J(466,H(466)+3.55)-.06,H(466)+3.55),e.add(w.mesh),(e,t,n)=>{a.value=e,r.updateMatrixWorld(),x.setFromProjectionMatrix(b.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse));for(let e of h)e.count=0;g.instanceCount=0;let i=r.position.x;if(w.mesh.visible=Math.abs(i-466)<23,w.mesh.visible&&w.update(D,e*.94),Math.abs(i-466)<107&&C(m,44,466,H(466)+3.55,.983,Math.PI),i>933&&(C(m,53,1053.5,H(1053.5)+5.39,1.021,.7),C(m,54,1060,H(1060)-4.61,.958,-.12),C(m,55,1067,H(1067)+3.42,1,.06)),n&&i>536){for(let[t,r]of n.fast.entries())C(u,153+t,r.x,H(r.x)+r.d,1.012+t*.019,.024,0,{side:0,angle:0,lag:(r.x-635+t*4.7)/.83-e,pace:r.x>=943-t*4.7?0:1,signal:0});i>895&&n.carts.forEach(({x:e,d:t,motion:n},r)=>{let i=H(e)+t,a=r+13;C(s,a,e,i,1,0,0,n),C(l,a,e+2.46,i-.4674,1,0,0,n);for(let t=0;t<4;t++){let r=t<2?-.66:.66,o=t%2?-.66:.66;C(c,a*4+t,e+r+.19*o,i+o-.19*r,1,0,.55,n)}})}i<196&&Qe.forEach(([e,t,n],r)=>C(m,27+r,e,t,.973+.016*r,n));for(let n=0;n<Y.length;n++){let r=Y[n],a=t?.[n],o=bn(n,$t(r.x+.83*(e+(a?.lag??0)),i),e),s=i<36?49:134,c=s===49?52:156;for(let t=o-c;t<=o+c;t+=52){if(Math.abs(t-i)>s||!en(n,t,e+(a?.lag??0)))continue;let o=r.turn+.087*Math.sin(1.15*e+n)+(a?.angle??0);C(u,n+59*Math.round((t-r.x-.83*(e+(a?.lag??0)))/52),t,-19.52-.19*t+r.z+Ke(t,-3.24+r.z)+(a?.side??0),r.h,o,0,a)}}for(let n=0;n<4;n++){let r=t?.[Y.length+n],a=r?.angle??0,o=$t(.83*(e+(r?.lag??0))-.32+n*13,i),u=un(a),d=dn(a);for(let t=o-52;t<=o+53;t+=52){if(!en(Y.length+n,t,e+(r?.lag??0)))continue;let i=-16.28-.19*t+(r?.side??0);C(s,n,t,i,1,a,0,r),C(l,n,t+2.46*u,i+2.46*d,1,a,0,r);for(let e=0;e<4;e++){let o=e<2?-.66:.66,s=e%2?-.66:.66;C(c,n*4+e,t+u*o-d*s,i+d*o+u*s,1,a,.55,r)}}}v.visible=g.instanceCount>0,v.visible&&(_.needsUpdate=!0);for(let e of h)e.mesh.geometry.instanceCount=e.count,e.mesh.visible=e.count>0,e.count&&(e.rows.needsUpdate=!0);return x}}function Gn(e,t){let n=new M(3.8,6).translate(0,3,0),r=new y({uniforms:e,transparent:!0,depthWrite:!1,vertexShader:`
 varying vec3 pos;
 varying vec2 v;
 varying float seed;
 void main(){
 vec3 p=instanceMatrix[3].xyz;
 vec3 side=normalize(cross(vec3(0.,1.,0.),cameraPosition-p));
 pos=p+position.y*vec3(0.,1.,0.)+side*position.x;
 v=position.xy;seed=p.x*2.49;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,fragmentShader:V+`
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
 float alpha=(light+smoke)*(.39+.61*exp(-.09*max(0.,length(cameraPosition-pos)-7.)))*smoothstep(.0,.15,h)*(1.-smoothstep(19.,85.+glass*178.,length(cameraPosition-pos)));
 gl_FragColor=vec4(pow(color,vec3(2.2)),min(1.,alpha));
 #include <colorspace_fragment>
 }`}),i=new ae(n,r,t.length);return t.forEach(([e,t],n)=>i.setMatrixAt(n,new F().makeTranslation(e,dt(e,t),t))),i}var Kn=[[`asleep`,1.98,-2.76,.76,1.69,.99,`cap`,6642512,10062192],[`warm`,3.85,-2.15,-1.39,1.725,.93,`bare`,2703411,11575169],[`watch`,3.53,-4.63,-.35,1.81,1.06,`shako`,6510667,8549989],[`mend`,3.95,-12.94,2.36,1.63,.97,`cap`,5852994,9535852],[`call`,3.08,-9.3,-1.94,1.784,1.03,`bare`,2702900,11509378],[`shoulder`,7.52,-14.81,-1.45,1.67,1.09,`shako`,5852222,9930348],[`listen`,5.48,-10.58,.28,1.742,.95,`shako`,2308912,10063223],[`stoop`,-5.14,-12.55,-1.06,1.701,1.07,`cap`,5590337,10325618]];function qn(e,t,n,r,i,a){let[,o,s]=Kn.find(([e])=>e===t);return{id:e,who:t,speaker:n,when:r,delay:i,at:[o,J(o,s)+a,s]}}var Jn=[qn(`make-way`,`watch`,`Часовой у ближнего огня`,`Когда убрал ствол с пути`,.67,1.64),qn(`by-the-birch`,`stoop`,`Солдат у берёзы`,`Приподнял голову на топот`,.54,1.52),qn(`calling-out`,`call`,`Ищущий своих у дальнего огня`,`Вновь подносит ладонь ко рту после проезда`,1.35,1.63)];function Yn(e){let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)}function Xn([e,t,n,r]){return{job:e,x:t,z:n,yaw:r,reach:{asleep:0,watch:4.05,stoop:3.37,warm:3.03,mend:2.74,call:4.5,shoulder:2.24,listen:3.67}[e],delay:{asleep:0,watch:.08,stoop:.17,warm:.26,mend:.38,call:.11,shoulder:.32,listen:.05}[e],rise:{asleep:1,watch:.57,stoop:.59,warm:.96,mend:.73,call:.41,shoulder:.59,listen:.68}[e],value:0,turn:0,since:-1,last:-1,strength:0,cue:Jn.find(t=>t.who===e),voiceAt:-1}}var Zn=class{people=Kn.map(Xn);step(e,t,n,r){for(let i=0;i<this.people.length;i++){let a=this.people[i];if(a.job===`asleep`)continue;let o=t-a.x,s=n-a.z,c=a.reach+.42*r,l=o*o+s*s;if(r>.62&&l<c*c){a.since<0&&(a.since=e,a.strength=0,a.cue&&(a.voiceAt=e+a.cue.delay));let t=Math.atan2(o,s)-a.yaw;a.turn+=.05*(Math.min(1.4,Math.max(-1.4,Math.atan2(Math.sin(t),Math.cos(t))))-a.turn),a.strength=Math.max(a.strength,Math.min(1,.55+r*.087+.48*(1-Math.sqrt(l)/c))),a.last=e}if(a.since<0)continue;let u=Yn((e-a.last-1.3)/1.58);a.value=Yn((e-a.since-a.delay)/(a.rise*(1.19-a.strength*.36)))*(1-u)*a.strength,u===1&&(a.since=-1,a.turn=0)}}},Qn={walk:1,trot:2,gallop:3},Z={x:-1.15,z:0,yaw:-1.76},$n=2.16,Q=1/120,er=Math.PI*2,tr=[0,1.42,3.18,5.84],nr=[1.04,1.04,1.54,1.91],rr=[1,.632,.455,.263],ir=[[0,.5,.75,.25],[0,.5,.75,.25],[0,.5,.5,0],[.537,.326,.15,0]],ar=[`ForeA`,`ForeB`,`HindA`,`HindB`],or=e=>{let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)},$=(e,t,n)=>e+(t-e)*n,sr=(e,t,n)=>e+Math.min(n,Math.max(-n,t-e)),cr=mt.map(({x:e,z:t,w:n})=>[e,t,.13+.067*n,!0]);for(let e of nt)cr.push([e.x,e.z,e.r+.04,!0]);cr.push(...tt,...ot);var lr=new Map;for(let e of cr){let t=Math.floor(e[0]/8),n=Math.floor(e[1]/8);for(let r=t-1;r<=t+1;r++)for(let t=n-1;t<=n+1;t++){let n=r+1024*t;lr.has(n)||lr.set(n,[]),lr.get(n).push(e)}}function ur(e,t,n,r){let i=Math.sin(n),a=Math.cos(n);for(let n=0;n<r.length;n++){let o=r[n],s=e-o[0],c=t-o[1];if(Math.abs(s)>1.7+o[2]||Math.abs(c)>1.7+o[2])continue;let l=Math.max(-.685,Math.min(o[3]?1.245:.71,s*i+c*a));if((s-l*i)**2+(c-l*a)**2<(.347+o[2])**2)return!1}return!0}function dr(e){let t=e%2?-.15:.15,n=[-.6906,-.4393,.7649,.4423][e],r=Z.x+Math.cos(Z.yaw)*t+Math.sin(Z.yaw)*n,i=-Math.sin(Z.yaw)*t+Math.cos(Z.yaw)*n;return{x:r,y:J(r,i),z:i,yaw:Z.yaw,side:t,rest:n,ox:r,oz:i,oy:0,oa:Z.yaw,arc:0,planted:!0,lift:0}}var fr=class{obstacles;columnTime;x=Z.x;z=Z.z;yaw=Z.yaw;speed=0;turn=0;gait=0;cycle=0;elapsed=0;blend=0;lift=0;roll=0;pitch=0;seat=0;lean=0;hands=0;blocked=!1;arrival=0;exertion=0;breath=0;distance=0;surface=`grass`;impacts=0;stoppedAt=0;encounters=new Ft;water=new It;thirst=0;reactions=new Zn;feet=[dr(0),dr(1),dr(2),dr(3)];beside={x:0,z:0,side:0};passage;queue=new yn;localObjects;traffic=[];constructor(e,t=4.16){this.obstacles=e,this.columnTime=t,this.localObjects=hn(e,1.7),this.passage=new _n(e,cr)}clear(e,t,n){let r=lr.get(Math.floor(e/8)+1024*Math.floor(t/8));return qe(e,t)&&ur(e,t,n,this.localObjects(e))&&ur(e,t,n,this.traffic)&&(e<580||ur(e,t,n,this.queue.discs))&&(!r||ur(e,t,n,r))}clearance(e,t,n){for(let[r,i,a]of n)if((e-r)**2+(t-i)**2<(a+.335)**2)return!1;return!0}landing(){if(this.speed||this.turn||this.feet.some(e=>!e.planted))return!1;let e=Math.cos(this.yaw),t=-Math.sin(this.yaw);for(let n of[1,-1]){let r=this.x+.73*n*e+.42*t,i=this.z+.73*n*t-.42*e;if(!(!this.clearance(r,i,this.obstacles)||!this.clearance(r,i,this.traffic)||r>580&&!this.clearance(r,i,this.queue.discs)||!this.clearance(r,i,cr)))return this.beside.x=r,this.beside.z=i,this.beside.side=n,!0}return!1}step(e,t){this.elapsed+=Q,this.queue.step(this,Q),this.traffic=this.passage.advance(this,Q),this.columnTime+=Q,this.beside.side&&(e=t=0),this.surface=Ve(this.x,this.z);let n=W(34,65,this.x),r=this.gait===3?.0063:this.gait===2?6e-4:this.gait?-.0038:-.013;this.exertion=Math.min(1,Math.max(0,this.exertion+Q*r)),this.water.step(this,Q),this.encounters.advance(this,Q);let i=W(30,4,Ze(this.x,this.z))*W(.26,.6,this.exertion);this.thirst=sr(this.thirst,this.water.served?0:i,Q*.74),this.breath+=Q*(1+this.exertion*.92);let a=1-n*((this.surface===`grass`?.114:this.surface===`wood`?.28:.012)+this.exertion*.086),o=Math.sqrt(Math.max(0,9*(Ne-this.x)))+(Math.sin(this.yaw)>-.1?6:0);this.speed=sr(this.speed,Math.min(o,tr[e]*a),(e===0?7.8:4.6)*Q),this.turn=t*1.52/(1+.14*this.speed);let s=this.yaw+this.turn*Q;s===this.yaw||this.clear(this.x,this.z,s)?this.yaw=s:this.turn=0;let c=-Math.sin(this.yaw),l=-Math.cos(this.yaw),u=this.x+this.speed*Q*c,d=this.z+this.speed*Q*l;this.blocked=!this.clear(u,d,this.yaw),this.blocked?this.speed=0:(this.x=u,this.z=d,this.distance+=this.speed*Q),this.speed&&(this.stoppedAt=this.elapsed);let f=U(this.x,this.z),p=f<=1.91&&f>=-4.56;p&&this.speed>.1&&c-.19*l>.64?this.arrival=Math.min(1,this.arrival+Q/2.8):(!p||c-.19*l<-.3)&&(this.arrival=Math.max(0,this.arrival-Q/1.4));let m=this.speed>.001||this.turn!==0,h=this.speed>4.12?3:this.speed>2.15?2:+!!m,g=1+n*(this.surface===`wood`?.08:this.surface===`grass`?-.046:-.017-.055*this.exertion),_=nr[h]*g;this.cycle+=_*Q,this.blend=sr(this.blend,+!!m,Q*4.2);let v=this.cycle*er,y=Math.cos(v),b=Math.cos(2*v),x=Math.sin(v),S=h===3?.066*Math.sin(v+2.6)-.022*b:h===2?-.048*b:-.019*b;this.lift=$(this.lift,S*this.blend*(1+n*(this.surface===`wood`?.22:this.surface===`grass`?-.16:.05)),.235),this.roll=$(this.roll,(.023*y+this.turn*.028)*this.blend,.14),this.pitch=$(this.pitch,(h===3?.078*x:h===2?.022*b:.019*x)*this.blend,.19),this.seat=$(this.seat,(h===3?.052*(1+x):h===2?.064*(1-y):.009*(1+b))*this.blend,.19),this.lean=$(this.lean,(h===3?.29+.102*y:h===2?.112-.067*y:.047+.028*x)*this.blend,.15),this.hands=$(this.hands,(h===3?.046*x:h===2?.027*b:.016*y)*this.blend,.17);for(let e=0;e<4;e++){let t=this.feet[e],n=e<2,r=(this.cycle+1-ir[h][e])%1,i=m&&r>=rr[h];if(t.planted){if(!i)continue;t.ox=t.x,t.oy=t.y,t.oz=t.z,t.oa=t.yaw,t.arc=0,t.planted=!1}let a=i?(r-rr[h])/(1-rr[h]):1;t.arc=Math.min(a<t.arc?1:a,t.arc+Q*(m?5.1:4.4));let o=or(t.arc)+(h===3?.086*Math.sin(er*t.arc):0),s=(.5*rr[h]+(1-rr[h])*(1-t.arc))/_,c=this.yaw+this.turn*s,l=-Math.sin(c),u=-Math.cos(c),d=this.speed*s+(n?.535:-.62);t.x=$(t.ox,this.x+l*d-u*t.side,o),t.z=$(t.oz,this.z+u*d+l*t.side,o),t.yaw=$(t.oa,c,o),t.lift=Math.sin(Math.PI*t.arc)**2;let f=h===3?.258:h===2?.166:.101;t.y=$(t.oy,J(t.x,t.z),o)+f*t.lift*(n?1:.96),t.arc>=1&&(this.impacts++,t.planted=!0,t.lift=0)}this.gait=h,this.reactions.step(this.elapsed,this.x,this.z,this.speed)}};function pr(e,t,n){let r=new fr(n);for(let e=0;e<124;e++)r.step(0,1);let i=Qn[e];for(let e=0;e<165+Math.round(t/Q);e++)r.step(i,0);return r}function mr(e,t){let n=new Bt,r=new Bt;n.oval([0,.023,0],[.013,.062,.013],7815463,2),n.line([[0,-.023,0],[0,-.041,0]],.011,13144657,3,.77),n.line([[0,-.04,0],[0,-.091,0]],.0032,13289133,3,.12);for(let e of[0,-.018,.018])r.line([[-.047,-.008,e],[0,0,e],[.101,-.008,e],[.205,0,e],[.288,-.02,e],[.317,-.112,e],[.279,-.156,e],[.226,-.109,e],[.238,-.046,e]],e?.0014:.021,e?10052675:5647895,2,1,56,e?void 0:[0,0,1]);for(let e=0;e<4;e++)r.oval([.034*e,.005-e*.0025,0],[.0033,.001,.0033],1905164,2);for(let e of[-1,1])r.line([[.265,.002,e*.027],[.285,-.005,e*.027],[.304,-.023,e*.027]],.003,11370052,3),r.line([[.285+e*.02,-.009-e*.011,-.027],[.285+e*.02,-.009-e*.011,.027]],.003,11370052,3);let i=new D({vertexColors:!0,side:2}),a=new j(n.finish(),i),o=new j(r.finish(),i);e.add(a,o);let s=new P,c=new P,l=new P,u=new P(1,0,0);function d(n,r){t[`hand`+r].updateWorldMatrix(!0,!0),n.setFromMatrixPosition(t[`d31`+r].matrixWorld),n.lerp(l.setFromMatrixPosition(t[`d23`+r].matrixWorld),.52),e.worldToLocal(n),n.z-=r===`R`?.031:.024,r===`R`&&(n.x+=.027),n.y+=r===`R`?-.006:.012}return()=>{d(s,`L`),d(c,`R`),a.position.copy(c),o.position.set(c.x,s.y,c.z),s.sub(o.position),o.scale.x=s.length()/.205,o.quaternion.setFromUnitVectors(u,s.normalize())}}function hr(e){let t=new D({vertexColors:!0,side:2,roughness:.91});return t.onBeforeCompile=t=>{t.uniforms.clock=e.time,t.vertexShader=`uniform float clock; attribute vec2 breath;
`+t.vertexShader.replace(`#include <begin_vertex>`,`
 #include <begin_vertex>
 transformed.x += breath.x*.017*sin(clock*.73+breath.y);
 transformed.z += breath.x*.014*sin(1.72*clock+breath.y);
 `)},t}function gr(e){let t=new se;e.updateMatrixWorld(!0);let n=0,r=0;e.traverse(e=>{e instanceof j&&(n+=e.geometry.attributes.position.count,r+=e.geometry.index?.count??e.geometry.attributes.position.count)});let i=new Float32Array(n*3),a=new Float32Array(i.length),o=new Uint32Array(r),s=0,c=0,l=new P,u=new F,d=e.matrixWorld.clone().invert(),f=new ee(12026985);e.traverse(e=>{if(!(e instanceof j))return;let t=e.geometry,n=t.attributes.panel,r=t.attributes.color;u.multiplyMatrices(d,e.matrixWorld);let p=e.userData.dyes,m=e.material.color,h=t.attributes.position.count,g=new Map,_=e.name===`Face`?170:p?78:280,v=new Uint32Array(h);for(let t=0;t<h;t++){e.getVertexPosition(t,l).applyMatrix4(u);let o=n?.getX(t)??0,c=Math.round(l.x*_)+2048*(Math.round(l.y*_)+2048*(Math.round(l.z*_)+2048*o)),d=g.get(c);if(d!==void 0){v[t]=d;continue}let h=s/3;g.set(c,h),v[t]=h;let y=e.name===`Face`?f:p?.[o]??m,b=p?.52+.22*Math.min(1,l.y):1;i[s]=l.x,i[s+1]=l.y,i[s+2]=l.z,a[s++]=y.r*b*(r?.getX(t)??1),a[s++]=y.g*b*(r?.getY(t)??.85),a[s++]=y.b*b*(r?.getZ(t)??.76)}let y=t.index?.count??h,b=e=>v[t.index?.getX(e)??e];for(let e=0;e<y;e+=3){let t=b(e),n=b(e+1),r=b(e+2);t!==n&&t!==r&&n!==r&&(o[c++]=t,o[c++]=n,o[c++]=r)}}),t.setAttribute(`position`,new E(i.slice(0,s),3)),t.setAttribute(`color`,new E(a.slice(0,s),3)),t.setIndex(new E(o.slice(0,c),1)),t.computeVertexNormals();let p=new E(new Float32Array(s/3*2),2),m=e.position.x*1.4+e.position.z*.8;for(let e=0;e<p.count;e++)p.setXY(e,Math.max(0,i[e*3+1]-.73),m);return t.setAttribute(`breath`,p),t.applyMatrix4(e.matrixWorld),t}function _r(e,t,n){let i=r(n),a=new j(i,[hr(t)]);i.addGroup(0,i.index.count,0);let o=n.map(e=>e.index.count),s=o.map(()=>!0);a.name=`camp-distance`,e.add(a);let c=!1;return{show(e,t){t!==s[e]&&(c=!0,s[e]=t)},update(){if(!c)return;i.clearGroups();let e=0,t=0;for(let n=0;n<o.length;n++)t+=o[n],s[n]?s[n+1]||i.addGroup(e,t-e,0):e=t;a.visible=i.groups.length>0,c=!1}}}function vr(e,t,n){let r=t===`L`?1:-1,i=r===n,a=i?-.227:.064;e(`thigh`+t,a,r*.16,i?r*.18:-r*.06),e(`shin`+t,i?.305:.025),e(`foot`+t,-a-(i?.305:.025),.083*r,i?-r*.18:r*.06)}function yr(e,t,n,r,i){let a=[],o=Kn.map(([r,o,c,l,d,f,p,m,h],g)=>{let{man:_,turn:v,bones:y,attach:b}=Mn(t,g,p,m,h),S=n[r];_.name=S?.id??r,S&&(_.userData.figure={...S,at:[o,c],height:d});let C=r===`asleep`||r===`mend`,w=r===`watch`,T=r===`shoulder`||r===`listen`,E=[.169,.41,.037,.29,.067,.15,.071,.85][g],O=d/1.745;C&&(y.pelvis.position.y-=.403);let k=new u;if(w||T){for(let e of[-1,1]){let t=new Bt;t.line([[e*.147,.971,.074],[e*.086,1.08,.114],[0,1.21,.146],[-e*.087,1.358,.131],[-e*.117,1.414,.097],[-e*.122,1.451,.004],[-e*.108,1.422,-.097],[.001,1.22,-.146],[e*.147,.989,-.071]],.028,11245685,2,1,48,[1,.36*e,0]),k.painted(t.finish().deleteAttribute(`kind`))}k.painted(be[`field-pouch`](0).rotateX(-Math.PI/2).rotateZ(Math.PI).translate(0,.982,-.155)),T&&k.painted(be[`field-musket`](1).rotateZ(1.22).rotateY(.24).translate(-.25,1.24,-.098)),T&&k.bevel(.31,.334,.144,.018,5060905,[0,1.23,-.211]),b(`chest`,new j(k.done(),new D({vertexColors:!0,side:2})))}let A=new x,M=w?new j(be[`field-musket`](1).translate(.057,-.022,-.017),new D({vertexColors:!0})):void 0;M&&(A.position.set(-.214,.716,.039),b(`handR`,A),_.add(M));let ee=r===`mend`?mr(_,y):void 0,te=g%2?-1:1;for(let e of[`L`,`R`]){let t=e===`L`?1:-1;C?(v(`thigh`+e,-1.49,t*(.16+g*.026)),v(`shin`+e,1.51+t*.094,0,t*.04),v(`foot`+e,-.02-t*.094)):vr(v,e,te);for(let n=1;n<=5;n++)for(let i=1;i<=3;i++)v(`d`+n+i+e,0,0,-t*(n===1?.072:(r===`mend`?t<0?.79:.64:w?.61:.19)+.05*n))}_.position.set(o,q(o,c),c),_.rotation.y=l,_.scale.set(O*f,O,O),Nn(_,y);function N(e,t){let n=t?.people[g],i=n?.value??0,a=(n?.turn??0)*i,o=r===`stoop`?.73*i:r===`mend`?.15*i:0,s=r===`listen`?i:0,c=Math.sin((1.67+g*.065)*e+g*2.41),l=Math.sin(e*.52+g);v(`spine`,(E-o)*.55,.16*a,C?0:(w?.016:.064)*te),v(`chest`,(E-o)*.45+.013*c,.015+g*.007+.206*a,C?.02:(w?-.004:-.028)*te),v(`neck`,(g===1?.19:.074)-.132*i,.147*a,.03+.12*s);let u=r===`call`||w?.52*Math.sin(e*.78+g):.13*l;v(`skull`,g===0?.084+Math.sin(e*.6)*.032:[0,-.021,-.11,.195,-.22,-.065,-.17,.01][g]+.017*c-i*(w?.09:.164),g===0?.17:u*(1-i)+.54*a,g===0?.128:l*.065);let d=g===0?1:I.smoothstep(Math.sin(e*1.27+g*7),.993,1);for(let t of[`L`,`R`]){let n=t===`L`?1:-1;v(`lid`+t,.59*d),v(`rim`+t,-.18*d);let a=.1,o=-.31,s=.025,u=.07;if(C&&(a=-.37,o=-1.28,s=.055,u=.54),r===`warm`&&(a=-.47+n*.038,o=-.92+.14*c,s=.06,u=.38),w&&n===-1&&(a=-.23+.27*i,o=-.516-.86*i,s=.27-.24*i,u=.14+.3*i),r===`mend`){let t=Math.sin(4.25*e+.5*l)*(1-i);a=-.59,o=n<0?-1.595+.058*t:-1.34,u=n<0?.49:.42}r===`call`&&n===-1&&(a=-1.12,o=-1.51+l*.12,u=.54),T&&n===-1&&(a=-.08,o=-1.76,u=.34),r===`stoop`&&(a=-1.04+.94*i,o=-.56+.105*i,u=.37),r===`mend`&&(o+=.08*i),r===`warm`&&(a+=.25*i,s-=.115*i),r===`call`&&n===-1&&(a+=.67*i,o+=.61*i),r===`shoulder`&&n===1&&(o-=.59*i,s+=.16*i),v(`upper`+t,a+.025*c,n*.065,n*s),v(`arm`+t,o,-n*u),v(`hand`+t,.11,-n*.16,-n*.12)}ee?.(),M&&(A.getWorldPosition(M.position),_.worldToLocal(M.position),M.rotation.set(-.04-.16*i,.18,2.07-.55*i,`YXZ`))}N(2);let ne=gr(_);_.matrixAutoUpdate=!1;for(let e of[`L`,`R`])for(let t of[`thigh`,`shin`,`foot`])y[t+e].matrixAutoUpdate=!1;ne.computeBoundingBox();let re=ne.boundingBox.clone().expandByScalar(T||w?.46:.2);return a.push(ne),(t,n,r,a)=>{let o=Math.min(6.65,1.55*d*i.projectionMatrix.elements[5]+(a?.people[g].value??0)*3.4),c=r||i.position.distanceToSquared(_.position)<o*o,l=r||n.intersectsBox(re);c&&l?(_.parent||e.add(_),N(t,a)):_.parent&&_.removeFromParent(),s.show(g,r||l&&!c)}}),s=_r(e,r,a);return a.length=0,(e,t,n=!1,r)=>{for(let i of o)i(e,t,n,r);s.update()}}function br(e,t,n){let i=new u;s(i);let a=i.parts.shift(),o=B(817);for(let e=0;e<85;e++){let t=2.4*e,n=.11+.61*o()**2,r=.009+.026*o();i.put(new C(r).scale(1,.5,.81),n<.36&&o()<.6?14106636:o()<.38?7694688:2497559,[n*Math.cos(t),.022+r*.3+Math.max(0,.052-.12*n),n*Math.sin(t)],[t,e,.2])}let c=i.done();for(let i of[!0,!1]){let o=n.map(([e,t],n)=>{let r=(i?a:c).clone().rotateY(n*2.4),o=r.attributes.position,s=new Float32Array(o.count);for(let n=0;n<o.count;n++){let r=o.getX(n),a=o.getZ(n);s[n]=Math.hypot(r,a);let c=i?.006+Math.max(0,o.getY(n)-.015):o.getY(n);o.setXYZ(n,r+e,dt(r+e,a+t)+c,a+t)}return r.setAttribute(`radius`,new E(s,1)),r}),s=new j(r(o),new y({uniforms:t,vertexColors:!0,side:2,transparent:i,depthWrite:!i,defines:{ASH:Number(i)},vertexShader:`
 attribute float radius;
 varying float r;
 varying vec3 pos, ash;
 void main(){
 pos=position;
 r=radius;
 ash=pow(color,vec3(.4545));
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,fragmentShader:V+`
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
 }`}));s.material.forceSinglePass=!0,s.renderOrder=i?-3:0,e.add(s)}}var xr={text:`У костра`,evidence:`reconstruction`,provenance:[],basis:`Люди и их расположение — допущение. Образцы формы из сцен проекта указаны в карточке.`},Sr=[[2.8,-2],[5.4,-14],[.5,-25],[-6,-12],[14,-28],[18,-27],[7,-40]],Cr={id:`courier`,at:[-.754,.724],space:`field`,dress:`guard-horse-officer-1812`,pose:`stand`,turn:-55,height:1.74,years:22,wears:{hat:`forage`,hands:`gloves`},note:xr},wr={asleep:{id:`sleep`,at:[1.98,-2.76],space:`field`,dress:`grenadier-1812`,pose:`sit`,turn:-128,height:1.67,years:34,wears:{hat:`forage`,kit:`off`},does:[{act:`doze`,note:xr}],note:xr},warm:{id:`belt`,at:[3.85,-2.15],space:`field`,dress:`grenadier-coat-1812`,pose:`work`,turn:75,height:1.72,years:25,wears:{hat:`bare`,kit:`off`},does:[{act:`warm`,note:xr}],note:xr},watch:{id:`watch`,at:[3.48,-4.66],space:`field`,dress:`grenadier-1812`,pose:`stand`,turn:130,height:1.81,years:44,note:xr}};function Tr(e,t,n,r){let i=yr(e,n,wr,t,r),a=Wn(e,t,n.maps,r),o=new u;e.add(Gn(t,Sr)),br(e,t,Sr);let s=new ne(16744742,5,6);s.position.set(2.8,.5,-2),e.add(s);let c=[Sr[3],Sr[1]].map(([t,n])=>{let r=new ne(16746814,5,4.65);return r.position.set(t,q(t,n)+.5,n),e.add(r),r}),l=new u;l.stick([1.68,.218,-2.55],[2.2,.218,-2.94],.23,.237,5258544,40),l.stick([1.68,.218,-2.55],[1.669,.218,-2.543],.203,.203,10057045,36);let d=B(405);for(let e=0;e<27;e++){let t=e*2.4,n=.215+.008*Math.sin(e*13.5),r=.218+Math.sin(t)*n,i=Math.cos(t)*n*.6;l.stick([1.68+i,r,-2.55+1.34*i],[2.2+i,r,-2.94+1.34*i],.011,.016,e%2?3156256:4535075,7)}let f=new D({vertexColors:!0});f.onBeforeCompile=e=>{e.uniforms.wood={value:n.maps.bark},e.uniforms.woodNR={value:n.maps[`bark-NR`]},e.vertexShader=`varying vec3 logPos;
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
 `).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor=.49+.5*pores.b;`)};let p=new j(l.done().translate(-1.68,-.218,2.55),f);p.position.set(1.68,.218,-2.55);let m=p.clone();m.position.set(3.67,J(3.67,-13.16)+.209,-13.16),m.rotation.y=-1.31,m.rotation.z=Math.atan2(J(4.23,-12.72)-J(3.67,-13.16),.54),m.scale.setScalar(1.07),e.add(p,m);for(let e=0;e<156;e++){let t=d()*5-1.5,n=d()*5-2.64,r=.011+d()**3*.049;Math.hypot(t-2.8,n+2)<1||o.put(new ie(r).scale(1,.37,.93),e%2?4998199:3155747,[t,.004,n],[.1,t,.23])}for(let e=0;e<12;e++){let e=-1.14+.13*(d()-.5),t=2.99+.26*(d()-.5);o.stick([t,.048,e],[t+.62+d()*.34,.047,e+.31*(d()-.5)],.015,.008,4928033,6)}return o.painted(be[`field-musket`](0).rotateY(.91).translate(1.91,.009,.57)),o.painted(be[`field-pouch`](0).rotateY(-.72).translate(1.88,.002,.94)),e.add(new j(o.done(),new D({vertexColors:!0}))),(e,t=e,n=!1,r,o,l)=>{s.intensity=5.4+.62*Math.sin(11*e)+.32*Math.sin(19.8*e+.47),c[0].intensity=5.6+.65*Math.cos(9.3*e),c[1].intensity=6.6+.72*Math.sin(8.7*e),i(e,a(t,o,l),n,r)}}function Er(e){let t=new F,n=new F,r=new P,i=new P,a=new P,o=new P,s=new P,c=new L,l=ar.map((l,u)=>{let d=[`root`,`upper`,`lower`,`pastern`,`hoof`].map(t=>e[t+l]),f=d.map(e=>e.matrixWorld.clone()),p=d[0].parent.matrixWorld.clone().invert(),m=f.map(e=>new P().setFromMatrixPosition(e)),h=m.map(e=>e.clone()),g=f.map(e=>e.clone()),_=m[0].distanceTo(m[1]),v=m[1].distanceTo(m[2]),y=m[2].distanceTo(m[3]),b=u<2;return e=>{if(!e){for(let e of d)e.matrixAutoUpdate=!0;return}let l=e.feet[u],[,x,S,C,w]=h;w.set(l.x,l.y+m[4].y-.001,l.z).applyMatrix4(t),C.copy(w),C.y+=(b?.124:.104)-l.lift*.043,C.z+=(b?.061:.066)-l.lift*(b?.166:.025);let T=h[0],E=C.z-(b?-.483:.672);T.copy(m[0]),b&&(T.z+=.128*E),a.subVectors(C,T);let D=v+y-(b?.001:.009),O=Math.max(.001,a.length());a.normalize();let k=Math.min(O,_+D-5e-4);T.addScaledVector(a,O-k);let A=(_*_+k*k-D*D)/(2*k*_),j=Math.min(Math.acos(Math.max(-1,Math.min(A,1))),b?.215+.29*l.lift:.246+.32*l.lift);o.set(0,-a.z,a.y).normalize(),x.copy(T).addScaledVector(a,_*Math.cos(j)).addScaledVector(o,(b?-1:1)*_*Math.sin(j)),a.subVectors(C,x);let M=Math.max(.001,a.length());a.normalize();let ee=(M*M+v*v-y*y)/(2*M),te=Math.sqrt(Math.max(0,v*v-ee*ee));o.set(0,-a.z,a.y).normalize(),S.copy(x).addScaledVector(a,ee).addScaledVector(o,b?te:-te);for(let e=0;e<d.length;e++){e<4?(r.subVectors(m[e+1],m[e]).normalize(),i.subVectors(h[e+1],h[e]).normalize(),c.setFromUnitVectors(r,i),n.makeRotationFromQuaternion(c)):(n.makeRotationY(l.yaw),l.lift&&n.multiply(g[e].makeRotationX(-.58*l.lift)),n.premultiply(t),n.setPosition(0,0,0)),s.copy(m[e]).applyMatrix4(n).negate().add(h[e]),g[e].multiplyMatrices(n.setPosition(s),f[e]);let a=d[e];a.matrixAutoUpdate=!1,e?a.matrix.copy(g[e-1]).invert():a.matrix.copy(p),a.matrix.multiply(g[e]),a.matrixWorldNeedsUpdate=!0}}}),u=!1;return(e,n)=>{if(n||u){u=!!n,t.copy(e).invert();for(let e of l)e(n)}}}var Dr=8669749,Or=2169110,kr=4269853,Ar=14064206,jr=12101783,Mr=[...h,o([.042,1.665,-1.097],[.059,.11,.1],.028),o([.019,1.407,-1.387],[.05,.052,.079],.028),o([.024,1.438,-1.423],[.045,.049,.046],.023),o([.013,1.37,-1.342],[.037,.042,.045],.024)];function Nr(e,t,r,i,o,s,c,l){let u=a(t,r,i,o,s,c,l),d=i[0][0]>0;for(let t of d?[1,-1]:[1])e.rows(u.length,s,!0,(i,a)=>{let{p:[o,s,c],n:[l,p,m]}=u[i][a],h=(.38+.62*n(-.04,.16,f(r,o+.16*l,s+.16*p,c+.16*m)))*(d?.26+.74*n(.32,.81,s):1);e.vertex([o*t,s,c],[l*t,p,m],Dr,0,h)})}function Pr(e,t,n,r){let i=Math.sin(t*Math.PI),a=Math.max(0,-r),o=35e-5+Math.sqrt(1-t)*(.018+.021*t+.011*i);return[e*(.049+.037*t+.012*i-.014*t**5+n*o),1.846+.143*t+.005*i*n-.008*t**7,-1.018-.039*t+.008*i+o*(r*.71-.32*n)+.034*i*a**2-.009*i*n**4]}function Fr(e){let t=B(50);for(let n of[-1,1]){e.rows(28,36,!0,(t,r)=>{let i=t/27,a=r/36*2*Math.PI,o=Math.sin(a),s=Math.cos(a),c=Math.sin(Math.PI*i),l=s<0&&Math.abs(o)<.81,u=s<0&&Math.abs(o)>.81,d=l?[n*o*.49,.08,-.9]:[n*(o+.26*s),.04+.46*i,s-.17*o];e.vertex(Pr(n,i,o,s),d,u?9658944:l?9324598:4334877,5,l?.81-.5*c:.98-.46*i)});for(let t of[-1,0,1]){let r=[];for(let e=0;e<=16;e++){let i=e/16;r.push([n*(.078+.018*Math.sin(i*3.1)-.078*i*i),1.812+.083*Math.sin(i*1.53),-.996-.063*i+.009*t])}e.line(r,t?81e-5:.011,t?9463107:3481622,2,1,22,[0,0,1])}e.oval([n*.087,1.756,-1.172],[.017,.015,.023],2430217,4,n*.31,-.23),e.oval([n*.1,1.756,-1.176],[.005,.006,.014],591622,4,n*.31,-.23);for(let r of[-1,1]){let i=[];for(let e=0;e<=12;e++){let t=e/12,a=Math.sin(t*Math.PI);i.push([n*(.079+.018*a+.006*t),1.75+.009*t+r*(r>0?.013:.011)*a,-1.199+.051*t])}if(e.line(i,r>0?.0048:.0034,3482142,0,.69,22),r>0)for(let r=2;r<12;r++){let[a,o,s]=i[r];e.line([[a,o,s],[a+n*.006,o-.001,s-.001],[a+n*(.007+.006*t()),o+.002,s-.003]],64e-5,Or,1,.09,4)}}e.oval([n*.102,1.76,-1.181],[.0024,.0021,.0052],13887220,7,n*.35),e.oval([n*.104,1.753,-1.177],[.0014,.0011,.0018],16758120,7),e.oval([n*.053,1.439,-1.449],[.014,.023,.017],1051916,2,n*.78,-.56),e.line([[n*.066,1.426,-1.425],[n*.067,1.445,-1.434],[n*.049,1.464,-1.456],[n*.035,1.451,-1.467],[n*.044,1.43,-1.464]],.006,4732978,0,.63,24),e.line([[n*.001,1.352,-1.411],[n*.041,1.361,-1.389],[n*.056,1.39,-1.351],[n*.05,1.425,-1.314]],.003,1445647,0,.6,18);for(let r=0;r<33;r++){let r=1.371+t()*.045,a=-1.436+t()*.06,o=n*i(Mr,[0,r,a],1,0,0,.2);e.line([[o,r,a],[o+n*.01,r-.004,a-.007],[o+n*t()*.025,r-.014*t(),a-.02*t()]],26e-5,5782570,1,.12,4)}let r=[[n*.076,1.879,-1.036],[n*.095,1.802,-1.09],[n*.111,1.706,-1.136],[n*.094,1.626,-1.192],[n*.074,1.55,-1.26],[n*.075,1.478,-1.313]];e.line(r,.014,kr,2,.88,35,[0,1,-1]),e.line(r.map(([e,t,r])=>[e+n*.0028,t+.006,r-.007]),8e-4,10054468,2,.94,35);for(let[t,i,a]of[r[1],r[4],r[5]])e.oval([t+.004*n,i,a],[.003,.004,.004],Ar,3);e.add(new ye(.03,.0043,10,36).rotateY(Math.PI/2).translate(n*.078,1.45,-1.312),jr,3),e.oval([n*.078,1.45,-1.312],[.006,.009,.009],Ar,3),e.line([[n*.061,1.858,-1.046],[n*.106,1.753,-1.029],[n*.113,1.652,-1.048],[n*.081,1.548,-1.094],[0,1.524,-1.104]],.011,kr,2,1,26,[0,0,1]);for(let t of[-1,1]){let r=1.69+t*.016,i=-1.146+t*.01;e.line([[n*.115,r-.008,i+.013],[n*.115,r+.008,i-.013]],.0019,Ar,3,1,3),e.line([[n*.115,1.674+t*.008,-1.156-t*.013],[n*.115,1.706+t*.008,-1.136-t*.013]],.0019,Ar,3,1,3)}}for(let t of[.177,.7]){let n=d(Mr,p,t,64,.2),r=n.at.map((e,t)=>[e[0]+n.out[t][0]*.007,e[1]+n.out[t][1]*.007,e[2]+n.out[t][2]*.007]);r.push(r[0]),e.line(r,.014,kr,2,1,80,n.along);for(let t of[-1,1])e.line(r.map(([e,r,i])=>[1.028*e,r+t*.01*n.along[1],i+t*.01*n.along[2]]),.0013,10121805,2,1,80)}}function Ir(e){let r=B(1773),a=()=>[2038039,3154203,1643541,4204319][Math.floor(r()*4)],o=B(193);for(let t of[-1,1])for(let n=0;n<93;n++){let r=.14+.831*o(),i=n%2?-1:1,[a,s,c]=Pr(t,r,i*.96,-.28);e.line([[a,s,c],[a+t*i*.002,s+.004,c-.001],[a+t*i*4e-4,s+.005+o()*.007,c+.002]],44e-5,n%5?5124386:12226652,5,.04,4)}e.rows(94,24,!1,(n,r)=>{let a=.068+.91*n/93,o=-.34+r/23*1.78,{p:s,y:u,z:d}=t(l,a),f=Math.sin(o),p=-Math.cos(o)*d,m=Math.cos(o)*u,h=i(c,s,f,p,m,.5)+.017+.012*Math.sin(37*a)+.004*Math.sin(71*a)-.041*((r/23-.5)*2)**4-.034*((n/93-.5)*2)**8;e.vertex([f*h,s[1]+p*h,s[2]+m*h],[f,p,m],1051916,1)});for(let o=0;o<48;o++){let s=.09+.9*(o+r())/48,u=o%11==1?-1:1,d=1.21+.81*r(),f=.13+.21*r(),p=r()*6,m=.022+.039*r(),h=a();for(let o=0;o<16;o++){let g=Math.min(.995,s+.042*(r()-.5)),_=d*(.82+.36*r()),v=m*(.71+.54*r()),y=p+r()*.94,b=[];for(let e=0;e<=9;e++){let a=e/9,{p:o,y:s,z:d}=t(l,Math.max(.012,g-a*f)),m=u*(-.33+a*_+.118*Math.sin(6*a+y)+.086*Math.sin(10*a+p)),h=Math.sin(m),x=-Math.cos(m)*d,S=Math.cos(m)*s,C=i(c,o,h,x,S,.5)+.018+.004*r()+v*Math.sin(3.58*a)-.037*(1-n(0,.21,a))+.019*a*a;b.push([h*C,o[1]+x*C-.036*a*a,o[2]+S*C+.024*a*Math.sin(a*6+y)])}e.line(b,o<6?.0041:83e-5+.00105*r(),o%3?h:a(),1,.018,15,[0,.58,1])}}for(let t=0;t<99;t++){let t=(r()-.5)*.095,n=r();e.line([[t,1.88,-1.005],[t-.018,1.888+n*.004,-1.09],[t*.86,1.864+n*.008,-1.155],[t*.68+.011,1.856-.099*n,-1.171-.08*n]],.0028,a(),1,.09,10),e.line([[t,1.37,.81],[t,1.35,.956],[t*1.67,1.07,1.034],[t*1.88,.73,1.028+n*.05],[t*.85,.22+.27*r(),.93+n*.18]],.012,a(),1,.16,16)}}function Lr(e){let t=(e,t,r)=>{let a=Math.sin(e),o=Math.cos(e),s=[0,1.185,t],l=i(c,s,a,o,0,.58)+r+.019*n(-.52,.08,o);return[l*a,s[1]+l*o,t]};e.rows(18,108,!0,(n,r)=>{let i=r*Math.PI/54,a=-.228+.076*n/17;e.vertex(t(i,a,.008+.003*Math.sin(n*.56)),[Math.sin(i),Math.cos(i),0],n===1||n===16?9462852:4466196,2)});for(let n of[-.227,-.154])e.line(Array.from({length:97},(e,r)=>t(r*Math.PI/48,n,.008)),.0038,4992795,2,1,98);e.rows(37,41,!1,(t,r)=>{let a=(t/36-.5)*.91,o=(r/40-.5)*3.49,s=Math.sin(o),l=Math.cos(o),u=[0,1.185,a],d=i(c,u,s,l,0,.56)+.021+.057*n(.24,.455,Math.abs(a))*n(.33,.9,Math.abs(s)),f=Math.min(t,36-t,r,40-r);e.vertex([s*d,u[1]+l*d,a],[s,l,0],f===1?11369800:f===2?8594460:2371884,6)}),e.rows(49,37,!1,(t,n)=>{let r=n/18-1,i=(t/48-.5)*.58,a=i/.29,o=.167+.042*a+.028*a*a,s=1.51+.057*a*a+.018*a;e.vertex([r*o,s-.085*r*r,i],[r,.88,-.58*a],n===1||n===35?10646338:6372134,2,.89+.09*a)});for(let t of[-1,1]){let n=[];e.rows(65,26,!0,(r,i)=>{let a=r/32-1,o=i*Math.PI/13,s=Math.cos(o),c=Math.sin(o),l=.215+.021*t,u=1.585+.043*t,d=l*a,f=u-.156*a*a,p=t*(.26-.083*a*a),m=.051-.014*a*a,h=[d+.017*s*a,f+m*s,p+.047*c+t*s*.014];e.vertex(h,[1.18*a*s,s,c],4269594,2,.82+.17*s),i===0&&n.push(h)}),e.line(n,.0038,9397568,2,1,64)}for(let t of[-1,1])e.rows(33,17,!1,(n,r)=>{let i=n/16-1,a=r/16,o=-.015+.238*i,s=.146+.037*i+.103*a-.022*a*a,c=1.476+.051*i*i+.022*i-.146*a*a;e.vertex([t*s,c,o],[t*a,.79-a*.56,i*.54],n===1||n===31?8409654:4270366,2)}),e.line([[t*.173,1.48,-.24],[t*.213,1.452,-.112],[t*.243,1.442,.083],[t*.206,1.509,.264]],.0062,8541246,2,1,28);e.line([[-.31,1.485,.397],[-.19,1.537,.398],[0,1.575,.398],[.19,1.537,.398],[.31,1.485,.397]],.081,8942686,6,1,16);for(let t of[-1,1]){e.oval([t*.31,1.485,.397],[.009,.078,.079],7430477,6);for(let n=0;n<4;n++)e.add(new ye(.017+n*.017,.0032,6,28).rotateY(Math.PI/2).translate(t*.32,1.485,.397),4864816,6);for(let n of[-.013,-.005,.003,.011])e.add(new ye(.08,.006,8,24).rotateY(Math.PI/2).translate(t*(.21+n),1.527,.397),kr,2);let n=[];e.rows(27,80,!0,(r,i)=>{let a=i*Math.PI/40,o=r/26*Math.PI,s=Math.sin(o),c=Math.cos(a)*s,l=Math.sin(a)*s,u=.269+.034*Math.cos(o)-.045*c-.015*c*c-.009*l,d=[t*u,1.335+.177*c+.028*l,-.032+.218*l+.042*c-.044*c*c];e.vertex(d,[t*Math.cos(o),.37*Math.cos(o)+.35*c,.21*l],r===10?7753788:5649183,2,.9+.1*c),r===10&&n.push([d[0]+.002*t,d[1],d[2]])}),e.line([...n,n[0]],.0031,8606264,2,1,80);for(let n of[-.154,.114])e.oval([t*.289,1.351,n],[.013,.011,.011],Ar,3);for(let n of[1.106,1.138])e.line([[t*.296,n,-.23],[t*.3,n,-.193],[t*.294,n,-.153]],.0033,Ar,3,1,8);for(let n of[-.228,-.153])e.line([[t*.294,1.106,n],[t*.296,1.138,n]],.003,Ar,3,1,3);e.line([[t*.216,1.45,-.06],[t*.326,1.323,-.013],[t*.334,1.14,.031],[t*.308,.988,.025]],.019,3284503,2,.82,18,[0,0,1]),e.line([[t*.309,.993,.024],[t*.321,.944,-.028],[t*.32,.86,-.041],[t*.32,.86,.092],[t*.32,.944,.073],[t*.309,.993,.024]],.006,jr,3,1,24),e.line([[t*.309,.856,-.044],[t*.309,.856,.093]],.012,jr,3,1,3)}}function Rr(t,i){let a=new Bt;Nr(a,Mr,[...Mr,...e],p,62,56,.24,[9,11]),Fr(a),Ir(a),Lr(a);let o=new F,s=new F,c={value:new ue},l=new y({uniforms:{...t,listen:c,tooling:{value:i.maps.hide},toolingNR:{value:i.maps[`hide-NR`]},neck:{value:o}},vertexColors:!0,side:2,vertexShader:zr,fragmentShader:Br}),u=new j(a.finish(),l),{horse:d}=i,f=Dn(d);d.traverse(e=>{if(!(e instanceof _e))return;let t=e.geometry.getAttribute(`position`).count;e.geometry.setAttribute(`kind`,new E(new Uint8Array(t).fill(e.name===`Feet`?2:0),1)),e.material=l,e.boundingSphere=new T(new P(0,1,0),1.58)});let m=d.getObjectByName(`Barrel`),h=d.getObjectByName(`Feet`);m.geometry=r([m.geometry,h.geometry]),h.removeFromParent();let g=Er(f.bones);u.add(d),u.position.set(-1.15,0,0),u.rotation.y=-1.76,u.updateMatrixWorld();let _=new F().makeTranslation(0,-1.36,.58),v=new F().makeTranslation(0,1.36,-.58),b=new w;function x(e,t){let r=e=>n(.03,.23,e)*(1-n(.47,1.39,e));if(c.value.set(0,0),t){let e=t.encounters.visits,n=r(e.push.time-5.15),i=r(e.bridge.time-3.04),a=t.water.state===`dip`?r(t.water.age-1.25):0;c.value.set(Math.max(n*.47,i*.6,a*.36),Math.max(i,a,n));let{x:o,z:s,yaw:l,lift:d,pitch:f,roll:p}=t,m=.55*Math.sin(l),h=.55*Math.cos(l),g=Math.atan2(J(o-m,s-h)-J(o+m,s+h),1.1);u.rotation.set(f+g,l,p,`YXZ`),u.position.set(o+Math.cos(l)*p,J(o,s)+d,s-Math.sin(l)*p)}else u.position.set(Z.x,0,Z.z),u.rotation.set(0,Z.yaw,0);if(u.updateWorldMatrix(!0,!1),g(u.matrixWorld,t),b.set(-.026+.054*Math.sin(.84*e)+.033*Math.sin(e*1.93),-.082-.057*Math.sin(e*.78),.013*Math.sin(1.81*e)),t){b.x=.45*b.x+t.hands*1.56-t.pitch*.38-t.exertion*(.167+.037*Math.sin(t.breath*1.78)),b.y=.35*b.y+t.turn*.138-t.thirst*.255;let e=t.water;b.x-=.187*t.thirst,b.x+=(-.607-b.x+.018*Math.sin(t.breath*4.3)*e.contact)*e.drink,b.y+=(-.445-b.y)*e.drink}o.makeRotationFromEuler(b).premultiply(v).multiply(_);let i=(e+1.5)%12,a=n(5,5.65,i)-n(8.8,9.54,i),l=4*a*(1-a);return t||(f.turn(`upperForeB`,.148*a+.41*l),f.turn(`lowerForeB`,-.74*l),f.turn(`pasternForeB`,.32*l-.148*a)),s.multiplyMatrices(u.matrixWorld,o)}return{mesh:u,pose:x}}var zr=`
 uniform float time;
 #include <skinning_pars_vertex>
 uniform mat4 neck;
 uniform vec2 listen;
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
 float side=sign(p.x), h=smoothstep(1.854,1.981,p.y);
 float attention=side<0.?listen.x:listen.y;
 float flick=pow(.5+.5*sin(1.86*time+side*2.12+.93*sin(time*.94)),6.);
 float a=side*(.36+.23*sin(time*1.32+side)+max(1.45*attention,1.16*flick))*smoothstep(1.849,1.924,p.y);
 mat2 yaw=mat2(cos(a),sin(a),-sin(a),cos(a));
 vec2 pivot=vec2(.051*side,-1.017);
 p.xz=pivot+yaw*(p.xz-pivot);
 p.z+=h*(.052*max(flick,attention)+.013*sin(time*2.3+side));
 objectNormal.xz=yaw*objectNormal.xz;
 }
 if(surface==1){
 if(p.z>.8) p.x+=.145*max(0.,1.24-p.y)*sin(time*1.51+p.y*1.4);
 else {
 float lift=smoothstep(1.36,1.68,p.y);
 p.x+=lift*(.008*sin(5.1*time+17.*p.z+3.*p.y)+.005*sin(time*3.7+p.x*56.+p.z*49.));
 p.y+=lift*.005*sin(4.8*time+8.*p.z+p.x*17.);
 }
 }
 if(p.z>-.44 && p.z<.5) p.x*=1.+.013*sin(time*1.79)*max(0.,1.-abs(p.y-1.15)*3.4);
 p=mix(p,(neck*vec4(p,1.)).xyz,w);
 pos=(modelMatrix*vec4(p,1.)).xyz;
 N=mat3(modelMatrix)*mix(objectNormal,mat3(neck)*objectNormal,w);
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,Br=`
 uniform float day;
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
 float flank=smoothstep(.39,.74,rest.z)*smoothstep(4.,38.,cameraPosition.x);
 vec2 coat=vec2(rest.x-.12*rest.y,rest.y-rest.z*.74+rest.x*rest.x*.41);
 float strand=noise2(coat*vec2(357.,41.));
 c*=mix(vec3(1.),vec3(.59,.439,.245)*(.57+.84*strand),flank);
 shine*=1.-flank*.85;
 float bay=smoothstep(1.29,1.59,rest.y)*(1.-smoothstep(-.55,-.28,rest.z));
 vec2 brush=vec2(rest.x+.29*rest.z,rest.y+.21*rest.z);
 float stroke=noise2(brush*vec2(114.,1014.)+.45*skin);
 float muscle=rest.y-1.49+.42*(rest.z+.81)+.012*sin(rest.z*28.)-.056*abs(rest.x);
 float vein=exp(-abs(muscle)*188.)-.69*exp(-abs(muscle-.005)*172.);
 vec3 warm=vec3(.088,.037,.014)*(.51+.76*stroke+.39*fleck+.14*vein);
 c=mix(c,warm,bay*(1.-.88*velvet)*.77*(1.-smoothstep(.27,.41,c.r)));
 n=normalize(n+bay*vec3(.072*stroke,.073*vein,.024*lay));
 shine=mix(shine,.006+.012*stroke,bay);
 polish+=57.*crest;
 n=normalize(n+.052*vec3(lay,skin,fleck));
 }else if(surface==1){
 if(rest.z<-.35) n=normalize(.63*n+mat3(modelMatrix)*vec3(.6*rest.x,.55,-.21));
 c*=.35+.22*lay+.27*fleck;
 shine=.0016+.001*fleck;polish=34.;
 }else if(surface==5){
 float velvet=texture2D(grain,vec2(rest.x*6.,rest.y*.87)).r;
 float whorl=noise2(vec2(rest.x+.25*rest.y,rest.y)*vec2(1197.,96.));
 c*=vec3(.89,.89,.78)*(.41+.37*velvet+.46*whorl);
 c*=1.-.53*smoothstep(1.93,1.99,rest.y);
 n=normalize(n+vec3(.12*whorl,.03*skin,0.));
 c+=vec3(.103,.042,.014)*pow(1.-abs(dot(n,eye)),3.);
 shine=.004;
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
 float road=smoothstep(10.,70.,cameraPosition.x);
 vec3 sky=normalize(mix(vec3(-.18,.44,-.97),vec3(.83,.21+day*.36,-.47),road));
 vec3 d=vec3(1.57,.8,2.24)-pos;
 vec3 fire=normalize(d);
 vec3 amber=vec3(1.,.376,.109)*6.8/(1.+dot(d,d));
 float facing=clamp(dot(n,eye),0.,1.);
 float rim=pow(1.-facing,3.);
 vec3 light=vec3(.39,.52,.78)*(.56+.44*n.y)+vec3(1.,.74,.61)*max(dot(sky,n),0.)*1.51;
 light+=amber*max(0.,dot(fire,n));
 light+=road*(.6+.4*n.y)*vec3(.27,.265,.21)*(.55+day);
 vec3 r=reflect(-eye,n);
 vec3 gloss=vec3(.58,.72,1.)*pow(max(0.,r.y),3.)*(.42+.23*fleck);
 gloss+=vec3(1.,.8,.69)*pow(max(0.,dot(r,sky)),polish*.3)*1.4+amber*pow(max(0.,dot(r,fire)),polish);
 vec3 edge=surface==0?vec3(.53,.32,.18):vec3(.7,.79,.94);
 vec3 rgb=c*light+gloss*shine+edge*rim*(.024+.17*shine)*max(0.,n.y+.32);
 if(surface==1)rgb=c*light+gloss*shine+rim*vec3(.003,.0019,.001);
 if(surface==5)rgb=c*light+gloss*shine+rim*vec3(.015,.012,.006);
 if(surface==0 || surface==5){
 float ripple=noise2(vec2(rest.z+.43*rest.y,rest.y-.29*rest.z)*vec2(62.,530.));
 float dapple=noise2(rest.yz*13.+rest.x*.64);
 float ridge=rest.y-1.57+.94*(rest.z+.84)+.012*sin(31.*rest.z+rest.x);
 float vein=(exp(-abs(ridge)*142.)-.71*exp(-abs(ridge+.006)*188.))
 *smoothstep(-1.15,-1.,rest.z)*(1.-smoothstep(-.81,-.53,rest.z));
 vec3 fur=mix(c,vec3(dot(c,vec3(.31,.53,.16))),.153)*vec3(.72,.84,.82);
 float roots=smoothstep(1.41,1.72,rest.y)*smoothstep(-1.09,-.9,rest.z)*(1.-smoothstep(.018,.074,abs(rest.x)));
 fur*=1.-.54*roots;
 vec3 fill=vec3(.29,.319,.36)+max(0.,n.y)*vec3(.24,.306,.442)
 +vec3(.56,.406,.236)*smoothstep(-.39,.94,dot(sky,n))
 +amber*.42*max(0.,dot(fire,n));
 float sheen=pow(max(0.,dot(normalize(eye+sky),n)),15.);
 rgb=fur*fill*(.671+.36*ripple+.22*dapple+.19*vein)
 +vec3(.013,.012,.009)*sheen*(.24+.76*ripple)+rim*vec3(.016,.011,.007);
 }
 if(surface==1)rgb*=vec3(.76,.77,.8);
 if(surface==7)rgb=c;
 gl_FragColor=vec4(rgb*(.56+.44*smoothstep(.0,.23,rest.y)),1.);
 #include <colorspace_fragment>
 }`;function Vr(e){let t=new P,n=new P,r=new P,i=new L,a=new P,o=new F,s=new F,c=new F,l=[`L`,`R`].map((l,u)=>{let d=u?-1:1,f=[`thigh`,`shin`,`foot`].map(t=>e[t+l]),p=f.map(e=>e.matrixWorld.clone()),m=p.map(e=>new P().setFromMatrixPosition(e)),h=f.map(e=>e.matrix.clone()),g=e.pelvis.matrixWorld.clone().invert(),_=m.map(e=>e.clone()),v=m.map(e=>e.clone()),y=f.map(e=>e.quaternion.clone()),b=f.map(e=>e.position.clone());function x(){for(let e=0;e<3;e++)y[e].copy(f[e].quaternion),b[e].copy(f[e].position)}function S(e,l,x){let S=x<0?!u:!!u,C=or((e-(S?.02:.29))/(S?.39:.48)),w=S?0:Math.sin(Math.PI*or((e-.22)/.64));_[1].set(d*(.335+.157*w),.645+.15*l,.233+.57*l-.3*w),_[2].set(d*(.34+.15*w),.274-l+.56*w,-.034-.52*w);for(let e=0;e<3;e++)e<2?(n.subVectors(m[e+1],m[e]).normalize(),r.subVectors(_[e+1],_[e]).normalize(),i.setFromUnitVectors(n,r)):i.setFromAxisAngle(t.set(0,1,0),d*.154),o.makeRotationFromQuaternion(i),a.copy(m[e]).applyMatrix4(o).negate().add(_[e]),c.multiplyMatrices(o.setPosition(a),p[e]),e?h[e].copy(s).invert():h[e].copy(g),h[e].multiply(c),s.copy(c),v[e].setFromMatrixPosition(h[e]),f[e].position.lerpVectors(b[e],v[e],C),f[e].quaternion.slerpQuaternions(y[e],i.setFromRotationMatrix(h[e]),C)}return{remember:x,pose:S}});return{remember(){for(let e of l)e.remember()},pose(e,t,n=1){for(let r of l)r.pose(e,t,n)}}}function Hr({man:e,attach:t,turn:n}){let r=e.getObjectByName(`Hands`);r.geometry=r.geometry.clone();let i=r.geometry.getAttribute(`position`),a=r.geometry.getAttribute(`normal`);for(let e=0;e<i.count;e++){let t=Math.abs(i.getX(e)),n=i.getY(e),r=i.getZ(e),o=Math.exp(-(((r-.057)/.023)**2+((n-.746)/.039)**2)),s=I.smoothstep(t,.233,.253),c=Math.exp(-(((n-.71)/.013)**2))*(.6+.4*Math.cos((r-.012)*283)),l=Math.sin(409*n+51*r+1.6*Math.sin(r*83))*Math.exp(-(((n-.78)/.02)**2)),u=.0021-.00275*(1-I.smoothstep(n,.708,.737))+.0029*o+s*(.0046*c+.0018*l);i.setXYZ(e,i.getX(e)+u*a.getX(e),n+u*a.getY(e),r+u*a.getZ(e))}r.geometry.computeVertexNormals();let o={value:new N},s={value:new P},c=r.material,l=c.onBeforeCompile;c.customProgramCacheKey=()=>`courier-glove`,c.onBeforeCompile=(e,t)=>{l.call(c,e,t),Object.assign(e.uniforms,{barrel:o,axis:s}),e.vertexShader=`uniform vec4 barrel; uniform vec3 axis;
`+e.vertexShader.replace(`#include <skinning_vertex>`,`
        #include <skinning_vertex>
        if(barrel.w>0.){
          vec3 d=(modelMatrix*vec4(transformed,1.)).xyz-barrel.xyz;
          vec3 radial=d-axis*dot(d,axis);
          float r=length(radial);
          float expand=barrel.w*(1.-smoothstep(.048,.082,abs(dot(d,axis))))*max(.0,.0301-r);
          transformed+=(radial*mat3(modelMatrix))*(expand/max(.001,r));
        }
      `)};function u(e,t){let n=e.palm;o.value.set(n.x,n.y,n.z,t),s.value.subVectors(e.top,e.exit).normalize()}let d=new D({vertexColors:!0,roughness:.72,side:2}),f=new D({vertexColors:!0,metalness:.43,roughness:.56}),p=[];for(let e of[`R`,`L`]){let r=e===`R`?-1:1;function o(t){for(let i=2;i<=5;i++)n(`d`+i+`1`+e,i===2?.06:i===5?-.105:-.04,i===5?r*.26:0,-r*(.28+t*(.64+.027*(i-2)))),n(`d`+i+`2`+e,0,0,-r*(.41+t*.86)),n(`d`+i+`3`+e,0,0,-r*(.16+t*.47));n(`d11`+e,.38*t,r*.02*t,-r*.08*t),n(`d12`+e,.06+.48*t,r*.17*t,-r*.18*t),n(`d13`+e,.64*t,-r*.14*t)}o(+(e===`R`));let s=new Bt;for(let e of[-1,1]){let t=[];for(let n=0;n<23;n++){let o=n/22,s=.803-(e<0?.081:.064)*o,c=.012+e*(.022+.012*o-(e>0?.009*Math.sin(Math.PI*o):0)),l=0,u=0;for(let e=0;e<i.count;e++){if(r*i.getX(e)<.227||r*a.getX(e)<.22)continue;let t=(i.getY(e)-s)**2+(i.getZ(e)-c)**2;if(t>12e-5)continue;let n=1/(9e-6+t)**2;l+=n,u+=i.getX(e)*n}l>0&&t.push([u/l+r*45e-5,s,c])}t.length>1&&(s.line(t,.00128,5845021,2,.51,36),s.line(t.map(([t,n,i])=>[t+r*46e-5,n,i-e*.0015]),65e-5,9724221,2,.45,36))}t(`hand`+e,new j(s.finish(),d));let c=new Bt;c.rows(18,48,!0,(e,t)=>{let n=e/17,i=-t*Math.PI/24,a=.017+.022*Math.sin(n*Math.PI/2);c.vertex([r*.233+a*Math.cos(i),.802-.0035*Math.sin(n*Math.PI)+.004*n,.012+(a+.007)*Math.sin(i)],[Math.cos(i)*.36,-1,Math.sin(i)*.36],e===16?8606260:5321246,2,.69+.31*n)});for(let e of[.819,.851]){let t=r*(.274+.13*(e-.814)),n=.011;c.oval([t,e,n],[.0038,.008,.008],9923380,3),c.add(new ye(.0068,76e-5,6,32).rotateY(Math.PI/2).translate(t+r*.002,e,n),12817236,3),c.oval([t+r*.003,e,n],[.0015,.005,.005],11961926,3)}for(let e of[.801,.87])c.add(new ye(e<.81?.039:.051,.00145,8,46).scale(1,1.13,1).rotateX(Math.PI/2).translate(r*.233,e,.012),6701867,2);t(`arm`+e,new j(c.finish(),f));let l=new x;t(`hand`+e,l);let u={top:new P,palm:new P,exit:new P},m=+(e===`R`);p.push(e=>(m!==e&&(o(e),m=e),l.updateWorldMatrix(!0,!1),u.top.set(r*.216,.715,.056).applyMatrix4(l.matrixWorld),u.palm.set(r*.206,.718,.012).applyMatrix4(l.matrixWorld),u.exit.set(r*.208,.724,-.029).applyMatrix4(l.matrixWorld),u))}return{hold:u,right:p[0],left:p[1]}}function Ur(e,t){let n=e.man.getObjectByName(`Coat`),i=[];for(let t of[`chest`,`pelvis`,`armL`,`armR`,`handL`,`handR`]){let r=e.bones[t],a=n.skeleton.bones.indexOf(r);for(let e of[...r.children]){if(!(e instanceof j))continue;let n=e.geometry,r=n.getAttribute(`position`).count,o=new E(new Float32Array(r*3),3),s=new E(new Uint8Array(r*4),4),c=new E(new Uint16Array(r*4),4);for(let i=0;i<r;i++){c.setX(i,a),s.setX(i,1);let r=t.startsWith(`arm`)&&n.getAttribute(`kind`).getX(i)===2;o.setXYZ(i,n.getAttribute(`kind`).getX(i)===6?1:r?.83:e.material.roughness,r?0:e.material.metalness,+(t===`pelvis`))}n.setAttribute(`skinIndex`,c),n.setAttribute(`skinWeight`,s),n.setAttribute(`finish`,o),i.push(n),e.removeFromParent()}}let a=new _e(r(i),t);a.bind(n.skeleton,n.bindMatrix),a.name=`Uniform`,a.boundingSphere=new T(new P(0,1,0),1.45),n.parent.add(a)}function Wr(e,t){let n=Mn(t,8,`cap`,2308142,3422514),{man:r,turn:i,attach:a}=n,o=Vr(n.bones),s=Hr(n),c={value:0},l=r.getObjectByName(`Face`),u=Ot(n.bones),d=n.bones.skull,f=new Bt;for(let e of[-1,1])f.rows(26,41,!1,(t,n)=>{let r=t/25,i=(e>0?40-n:n)/40,a=e*(Math.PI-.11*r*r-i*(1.96-1.18*r)),o=.187+.025*r+.006*Math.sin(15*a+r),s=.978-r*(.265-.065*i),c=n===0||n===40||t===25;f.vertex([Math.sin(a)*o,s,Math.cos(a)*o*.793-.045*r],[Math.sin(a),-.15,Math.cos(a)],c?5775902:1319965,6,.56+.19*Math.sin(a*14))}),f.oval([.056*e,.952,-.15],[.009,.009,.005],8872504,3);f.rows(24,70,!0,(e,t)=>{let n=e/23,r=t/70*Math.PI*2,i=.203-.02*n+.0018*Math.cos(n*37+2.8*Math.sin(3*r));f.vertex([i*Math.sin(r),.968+.076*n+.009*Math.cos(3*r),i*.76*Math.cos(r)],[Math.sin(r),.22*Math.sin(n*37),Math.cos(r)],e%9==0?8675382:11183249,3,.79)});for(let e of[0,.075])f.line([[.17,.99,-e],[.206,.89,-e],[.204,.816,-.043-1.9*e]],.012,5584677,2,1,16,[0,0,1]);f.line([[.205,.91,.064],[.202,.735,-.131],[.211,.492,-.345],[.216,.272,-.572]],.021,3417373,2,.62,38),f.line([[.216,.283,-.562],[.215,.251,-.596]],.016,10056524,3,.71,5),f.line([[.205,.913,.061],[.19,.997,.162]],.013,3745815,2,1,12),f.line([[.195,.985,.15],[.251,.936,.163],[.262,.889,.091],[.194,.91,.051]],.006,10053170,3,1,18);let p=new D({vertexColors:!0,side:2,roughness:.8});p.onBeforeCompile=e=>{e.uniforms.seated=c,e.uniforms.twill={value:t.maps.wool},e.vertexShader=`uniform float seated; attribute vec3 finish; varying vec2 surfaceFinish, warp;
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
 `).replace(`#include <metalnessmap_fragment>`,`float metalnessFactor=surfaceFinish.y;`)},a(`pelvis`,new j(f.finish(),p)),Ur(n,p),r.rotation.y=Math.PI+I.degToRad(e.turn),r.scale.setScalar(e.height/1.745),r.position.set(e.at[0],0,e.at[1]),i(`thighL`,-.156,.12,.062),i(`shinL`,.265),i(`footL`,-.109,.09,-.062),i(`thighR`,.039,-.23,.058),i(`footR`,-.039,-.07,-.058),Nn(r,n.bones),o.remember();let m=r.position.clone(),h=r.quaternion.clone(),g=new P,_=new L,v=new P(0,1,0),y=new L().setFromAxisAngle(v,Math.PI),b=new P,x=new L,S=e=>s.left(e),C=!1;function w(e,t,n,i){let a=or((n-.1)/.65),s=e?.seat??0;l.visible=d.visible=!i,c.value=a;let u=e?.beside.side||1;if(n>0||e?.beside.side){if(o.pose(n,s,u),b.set(u*.55*(1-or((n-.26)/.51)),.668+s,.008).applyMatrix4(t.matrixWorld),b.y+=.168*Math.sin(Math.PI*or((n-.17)/.83)),e?.beside.side){let{x:t,z:n}=e.beside;g.set(t,J(t,n),n),_.setFromAxisAngle(v,e.yaw+Math.PI+u*.82)}else g.copy(m),_.copy(h);r.position.lerpVectors(g,b,a),r.quaternion.slerpQuaternions(_,x.multiplyQuaternions(t.quaternion,y),or(n/.77)),C=!0}else C&&=(o.pose(0,0),r.position.copy(m),r.quaternion.copy(h),!1)}function T(e,t,n,a=0,o=!1,c=0,l,d=0,f=0){w(n,t,a,o);let p=n?.water,m=p?.reaching??0;if(p&&m&&n){let e=p.lift;g.set(St.x-.15,0,St.z-.56),g.lerp(b.set(n.x+.906,0,n.z+.59),e),g.y=J(g.x,g.z),r.position.lerp(g,m),_.setFromAxisAngle(v,.26+2.19*e),r.quaternion.slerp(_,m)}let h=Math.sin(1.73*e),y=Math.sin(.73*e),x=or(a),C=or((a-.26)/.59),T=(.164+.186*(1-(p?.lift??0)))*m+(n?.lean??0)+.32*Math.sin(Math.PI*x),E=n?.hands??0,D=1-x,O=(n?.pitch??0)*T*3.8;if(i(`spine`,.053+.57*T,.008*D,-.046*D-(n?.roll??0)*.54),i(`chest`,.045+.009*h+.43*T,-.066*D+.49*O,.027*D-.23*O+m*.121),i(`neck`,.045-.27*T,.08*D),i(`skull`,-.15*D+m*.48-.095*Math.sin(.85*e)*D-.47*T,.16*D+.135*Math.sin(.57*e)*D,.028*y),n?.beside.side===-1&&C<1&&!c)return i(`upperL`,-.68+x*.055-T+E,-.01,.065),i(`armL`,-1.13-.272*x+.76*E,-.11-.26*x),i(`handL`,.11-.137*x,-.067-.103*x,.014+.087*x),i(`upperR`,.14+C*(-.762-T+E),-.25*(1-C),-.13+C*.065),i(`armR`,-.49+C*(-.912+.62*E),-.13+C*.502),i(`handR`,-.11+.09*C,.173*C,-.106*C),s.hold(s.right(C),0),{right:s.right(C),left:S(1),split:C,reverse:!0};i(`upperR`,-.684-.021*y+x*.062-T+E+1.31*m-O-c*.376,.01+c*-.31,-.056-.009*x+.068*m),i(`armR`,-1.13-.041*h-.272*x+.62*E+1.24*O-.237*c+.037*m,.11+.262*x+c*(-.27+d*.47)+.18*m),i(`handR`,.11-.13*x+.47*f*c,.067+.106*x+m*.63*(p?.spin??0),-.014-.092*x+.42*d*c);let k=1-.37*c+.038*m;m&&l&&u(l,()=>s.right(k),m),i(`upperL`,.14+C*(-.766-T+E-.65*O),.25*(1-C),.13-C*.063),i(`armL`,-.49+C*(-.912-.034*h+.76*E+.78*O),.13-C*.5),i(`handL`,-.11+.083*C,-.17*C,.101*C);let A=s.right(k);return s.hold(A,c),{right:A,left:S(Math.max(m,c,C)),split:C*(1-c),reverse:c>0||m>0}}return{mesh:r,pose:T}}function Gr(){let e=Array.from({length:7},()=>new P),t=Array.from({length:6},()=>new P),n=new Float64Array(6),r=t.map(()=>new P),i=t.map(()=>new P);return{points:e,prepare:()=>{for(let r=0;r<6;r++){let i=t[r].subVectors(e[r+1],e[r]);n[r]=Math.sqrt(i.length())}for(let e=0;e<6;e++){let a=Math.max(0,e-1),o=Math.min(5,e+1),s=n[e]<1e-4?1:n[e],c=n[a]<1e-4?s:n[a],l=n[o]<1e-4?s:n[o];r[e].copy(t[a]).multiplyScalar(s*s/(c*(c+s))).addScaledVector(t[e],c/(c+s)),i[e].copy(t[o]).multiplyScalar(s*s/(l*(s+l))).addScaledVector(t[e],l/(s+l))}},getPoint:(n,a)=>{let o=Math.min(5,Math.floor(n*6)),s=n*6-o,c=1-s;return a.copy(e[o]).addScaledVector(t[o],s*s*(3-2*s)).addScaledVector(r[o],s*c*c).addScaledVector(i[o],-s*s*c)}}}function Kr(){let e=new se,t=new E(new Float32Array(984),3);t.setUsage(he);let n=new E(new Float32Array(t.array.length),3).setUsage(he);e.setAttribute(`normal`,n);let r=[],i=[];for(let e=0;e<2;e++)for(let t=0;t<=40;t++)for(let n=0;n<4;n++){let a=(e*41+t)*4,o=a+n,s=a+(n+1)%4;t<40&&r.push(o,s,o+4,o+4,s,s+4);let c=n<2?.8:1.45;i.push(.076*c,.034*c,.014*c)}e.setAttribute(`position`,t),e.setIndex(r),e.setAttribute(`color`,new O(i,3));let a=new j(e,new D({vertexColors:!0,side:2,roughness:.42}));a.frustumCulled=!1;let o=new P,s=new P,c=new P,l=Gr(),[u,d,f,p,m,h,g]=l.points,_=new P,v=new P,y=new P,b=t.array,x=n.array,S=new P,C=Float64Array.from({length:82},(e,t)=>.37+1.2*Math.sin(t%41*4/40)+(t>40?.55:0)),w=C.map(Math.cos),T=C.map(Math.sin),k=new P,A=new P;function M(e,r,i,a=r,C=0,E=!1){A.setFromMatrixColumn(e,0).normalize();let D=E?1-.5*C:.5*C;k.copy(r.exit).lerp(a.exit,D).addScaledVector(A,.066*Math.sin(i*1.6)*(1-C)),k.y-=.39-C*.232;for(let t=0;t<2;t++){let n=t*2-1,i=t?E?1-C:0:E?1:C;u.set(n*.081,1.462,-1.318).applyMatrix4(e),f.copy(r.top).lerp(a.top,i),p.copy(r.palm).lerp(a.palm,i),m.copy(r.exit).lerp(a.exit,i),d.copy(u).lerp(f,.49).addScaledVector(A,n*(.042+C*.011)),d.y-=.054-.036*C,h.copy(m).lerp(k,.58).addScaledVector(A,n*.038),g.copy(k),l.prepare();for(let e=0;e<=40;e++){let n=t*41+e;e||v.copy(l.getPoint(0,y)),o.copy(y),l.getPoint(Math.min(1,(e+1)/40),y),_.subVectors(y,v).normalize(),v.copy(o),s.set(.18,.18,1).cross(_).normalize(),c.crossVectors(s,_),S.copy(s),s.multiplyScalar(w[n]).addScaledVector(c,-T[n]),c.multiplyScalar(w[n]).addScaledVector(S,T[n]);for(let e=0;e<2;e++){let t=e?-.009:.009;S.copy(s).multiplyScalar(t*.22).addScaledVector(c,.01).normalize();let r=12*n+3*e;x[r]=S.x,x[r+1]=S.y,x[r+2]=S.z,x[r+6]=-S.x,x[r+7]=-S.y,x[r+8]=-S.z,b[r]=o.x+t*s.x+.002*c.x,b[r+1]=o.y+t*s.y+.002*c.y,b[r+2]=o.z+t*s.z+.002*c.z,b[r+6]=o.x-t*s.x-.002*c.x,b[r+7]=o.y-t*s.y-.002*c.y,b[r+8]=o.z-t*s.z-.002*c.z}}}t.needsUpdate=n.needsUpdate=!0}return{mesh:a,update:M}}export{Le as $,Nt as A,at as B,en as C,Mt as D,Vt as E,J as F,Je as G,et as H,gt as I,We as J,W as K,$e as L,Dt as M,ft as N,jt as O,q as P,ze as Q,rt as R,Y as S,Ht as T,Pe as U,nt as V,H as W,U as X,Me as Y,Ie as Z,Ln as _,Cr as a,B as at,Cn as b,Qn as c,Ae as ct,or as d,Ne as et,Q as f,Rn as g,Vn as h,Tr as i,V as it,Ct as j,Lt as k,$n as l,Gn as m,Wr as n,Xe as nt,Sr as o,ke as ot,Kn as p,Re as q,Rr as r,Ze as rt,fr as s,je as st,Kr as t,G as tt,pr as u,Mn as v,Jt as w,$t as x,Dn as y,it as z};
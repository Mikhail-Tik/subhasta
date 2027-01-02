import{Ct as e,Dt as t,Ft as n,Kn as r,Mt as i,Nt as a,Ot as o,dt as s,ft as c,in as l,jt as u,kt as d,mt as f,qn as p,un as m,vt as h}from"./timemachine-D2Zl4uzM.js";import{B as g,Cn as _,Ct as v,F as y,Ft as b,Gt as x,H as S,K as C,Kt as w,Mt as T,Nt as E,P as D,Pt as O,Q as k,Sn as A,St as j,Tn as M,U as N,Ut as P,Wt as ee,Xt as F,Zt as te,_ as I,an as ne,dn as re,en as L,et as ie,gt as ae,ht as oe,jt as se,kt as ce,l as le,nn as ue,nt as de,p as fe,qt as R,rn as z,rt as pe,tn as B,un as me,wn as he,xt as ge,yt as _e,z as ve,zt as ye}from"./three-Bcy359g6.js";import{r as be}from"./timeshapes-BiNhOiXc.js";import{D as xe,_ as Se,l as V,t as H,y as Ce}from"./geometry-_qO7y3TJ.js";import{a as we,c as Te,l as Ee}from"./stature-BMFg2pN7.js";import{n as De,t as Oe}from"./GLTFLoader-Db_2aZ9d.js";function ke(e,t,n=0,r){let i=e.getAttribute(`position`),a=e.index,o=a?.count??i.count,s=new Map,c=new L,l=c.clone(),u=c.clone(),d=new Int32Array(o/3);for(let e=0;e<o;e+=3){c.fromBufferAttribute(i,a?.getX(e)??e),l.fromBufferAttribute(i,a?.getX(e+1)??e+1),u.fromBufferAttribute(i,a?.getX(e+2)??e+2);let n=Math.floor((c.x+l.x+u.x)/(t*3))+2048*Math.floor((c.z+l.z+u.z)/(t*3))+4194304*Math.floor((c.y+l.y+u.y)/(t*3));d[e/3]=n;let r=s.get(n);r||(r={box:new ye,start:0,end:0,seen:!1},s.set(n,r)),r.box.expandByPoint(c).expandByPoint(l).expandByPoint(u),r.end+=3}let f=[...s.values()],p=0;for(let e of f){let t=e.end;e.start=e.end=p,e.box.expandByScalar(n+.002),p+=t}let m=new(i.count<65535?Uint16Array:Uint32Array)(o);for(let e=0;e<o;e+=3){let t=s.get(d[e/3]);for(let n=e;n<e+3;n++)m[t.end++]=a?.getX(n)??n}let h=new E(m.slice(),1).setUsage(ne);e.setIndex(h);let g=f.map(e=>m.subarray(e.start,e.end)),_=f.map(({box:e},t)=>r?r(e,g[t]):()=>e),v=!0;return t=>{for(let e=0;e<f.length;e++){let n=f[e],r=t.intersectsBox(_[e]());r!==n.seen&&(v=!0,n.seen=r)}if(v){let t=0;for(let e=0;e<f.length;e++)f[e].seen&&(h.array.set(g[e],t),t+=g[e].length);h.clearUpdateRanges(),t&&(h.addUpdateRange(0,t),h.needsUpdate=!0),e.setDrawRange(0,t),v=!1}return e.drawRange.count>0}}function Ae(e,t){let n=e instanceof ge?e:null,r=e.geometry,i=r.getAttribute(`skinIndex`),a=r.getAttribute(`skinWeight`),o=n?.skeleton.bones.map(()=>new R)??[],s=new ye,c=new ye,l=new R,u=new oe,d=ke(r,.165,.008,(e,r)=>{n||(e.max.z>.74&&e.expandByScalar(.22),e.max.y>1.81?e.expandByScalar(.22):e.expandByScalar(.035));let l=new Set;if(n)for(let e=0;e<r.length;e++){let t=r[e];for(let e=0;e<4;e++)a.getComponent(t,e)>0&&l.add(i.getComponent(t,e))}let u=[...l].map(e=>o[e]);return()=>{if(n){s.makeEmpty();for(let t=0;t<u.length;t++)s.union(c.copy(e).applyMatrix4(u[t]))}else s.copy(e);return t&&(s.min.z<-.49&&s.max.y>.99&&s.union(c.copy(s).applyMatrix4(t)),s.expandByScalar(.009)),s}});e.onBeforeRender=(t,r,i)=>{if(n){let e=n.skeleton;for(let t=0;t<o.length;t++)o[t].multiplyMatrices(n.bindMatrixInverse,e.bones[t].matrixWorld).multiply(e.boneInverses[t]).multiply(n.bindMatrix)}u.setFromProjectionMatrix(l.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse).multiply(e.matrixWorld)),d(u)}}function U(e){return()=>(e=Math.imul(e,1664525)+1013904223>>>0)/4294967296}function je(e){let t=U(1812),n=new Uint8Array(262144);for(let e=0;e<n.length;e++)n[e]=t()*256;let r=new _e(n,256,256);return r.wrapS=r.wrapT=_,r.generateMipmaps=!0,r.minFilter=re,r.magFilter=me,r.needsUpdate=!0,{time:e,day:{value:0},glass:{value:0},grain:{value:r},opening:{value:-.08},mountFrame:{value:new F},riderFrame:{value:new F},prints:{value:Array.from({length:4},()=>new L)}}}var Me=`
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
 float side=smoothstep(28.,68.,cameraPosition.x)*(1.-smoothstep(.12,.69,east))*(1.-smoothstep(.15,.66,day));
 return mix(sky,vec3(dot(sky,vec3(.29,.57,.14)))*vec3(.95,1.,1.05),side*.64);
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
 vec3 ray=normalize(d);
 float side=travel*(1.-smoothstep(.12,.69,dawn(ray)))*(1.-smoothstep(.15,.66,day));
 vec3 veil=mix(bank(ray),vec3(.444,.496,.548)+.18*day,side*.87);
 return mix(c,veil*(.661+.32*smoothstep(0.,120.,r))+vec3(.49,.213,.047)*shaft*(.45+low),1.-exp(-haze));
 }
 void paint(vec3 c){
 gl_FragColor=vec4(pow(max(c,vec3(.001)),vec3(2.2)),1.);
 #include <colorspace_fragment>
 }
`,Ne=`
 varying vec3 pos;
 void main(){
 pos=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }
`;function Pe(e){let t=new y({uniforms:e,side:1,depthWrite:!1,vertexShader:Ne,fragmentShader:Me+`
 void main(){
 vec3 ray=normalize(pos-cameraPosition);
 paint(overcast(ray));
 }`}),n=new j(new g(410,32,20),t);return n.renderOrder=9,n}var Fe={site:{x:133,side:28,reach:4.25},lure:`Струя дыма и отблеск на оправе над примятой травой`,person:{id:`field-watch-g7`,work:`Греет руки у огня`,first:`Отсюда видна дорога. Взгляни.`,late:`Наши уже за низиной. Видишь, кто остался?`,returning:`Оставь трубу здесь. Я ещё посмотрю.`},action:`Поднять трубу`,find:{name:`Зрительная труба`,source:`«при помощи зрительной трубки» · Михайловский-Данилевский, ч. 2, 1840, с. 268`},memory:{after:55,onReturn:`За дымом ещё видны всадники прикрытия.`},basis:`reconstruction`},Ie=1040,Le=-5.722,Re=-Math.atan2(1,.19),W=e=>-16.28-.19*e,ze=(e,t)=>t-W(e);function G(e,t,n){let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)}var Be=(e,t)=>Math.exp(-(e*e)/(t*t)),Ve=e=>2+24.15*G(67,132,e)*(1-G(138,203,e)),He=W(Fe.site.x)+Fe.site.side,Ue=e=>-2.6-Math.max(0,965-e)*.48,We=(e,t)=>e-463-.16*t-.009*t*Math.sin(t*.27)-G(6,26,Math.abs(t))*(2.37*Math.sin(t*.17)+.61*Math.sin(t*.76)),Ge=(e,t)=>Math.abs(e-463)<=8&&t>-6.45&&t<4.52;function Ke(e,t){let n=ze(e,t);return Ge(e,n)?`wood`:e>589&&e<665&&Math.abs(n-nt(e))<1.31||Math.abs(n+1)<4.86||e>65&&e<203&&Math.abs(n-Ve(e))<1.45||e>855&&Math.abs(n-Ue(e))<3.1?`mud`:`grass`}function qe(e){let t=-2.55+2.62*Math.sin(e*.021-.24)-1.21*Math.sin(e*.055)+4.3*Math.sin(.0093*e-1.04)+4.4*G(722,831,e),n=G(365,455,e)*(1-G(471,550,e));return t*(1-n)-5.75*n-12.6*G(941,1037,e)}function Je(e,t){let n=ze(e,t),r=G(4,37,Math.abs(n+1)),i=9.8*Be(e-133,35)*Be(n-29,21),a=(1-Be(e-132,97)*Be(n-18,37))*(3.7*Math.sin(t*.037+e*.047)+1.86*Math.sin(t*.105-e*.037)+6.1*Math.sin(.0141*e-.025*t));a+=11*G(60,191,Math.abs(n))+.36*Math.sin(n*.32+e*.11),a*=1-.87*G(956,1025,e);let o=.092*G(5.6,2,Math.abs(n+.95)),s=1.27*(1-G(3,10,Math.abs(We(e,n)))),c=1-G(15,52,Math.abs(e-463));a+=G(9,24,Math.abs(n))*Be(e-131,75)*(.55*Math.cos(e*.37+.16*t)+.33*Math.cos(e*.47-t*.4));let l=qe(e)+(a*r+i*G(2,13,n))*(1-c)+o*(1-c)-s+.03*Math.sin(2.35*n+.74*e)*(1-c)*G(4,8,Math.abs(n+.82)),u=Math.abs(e-463)-8;if(u>-2.7&&u<4&&Math.abs(n+.97)<7){let e=G(4,0,u)*G(-2.7,-.72,u)*G(7,5.55,Math.abs(n+.97));return l+(Le-.024*G(0,-.72,u)-l)*e}return e<612||e>670||n<4?l:l+G(4,12,n)*(1-G(27,35,n))*G(615,632,e)*(1-G(644,670,e))*(qe(638)+.23-l)}function Ye(e,t){return Math.hypot(e-Fe.site.x,t-He)}var Xe=[211,303,405,585,621,762,808,912].map((e,t)=>({x:e,z:W(e)-3.96,h:9+t%3,species:2.42,w:2.35,r:Ee(9+t%3,2.42)}));function Ze(e,t){if(e<203||e>920)return 0;for(let n of Xe)if(Math.abs(e-n.x)<5)return Te(n.r,!1,t+3.96,e-n.x);return 0}function Qe(e,t){let n=ze(e,t);return!(e>1040||e<-137||Math.abs(n)>149-94*G(15,96,e)||Math.abs(We(e,n))<5.7&&(n<-5.67||n>3.82))}var $e=e=>G(6,282,e),et={site:{x:638,side:11.4,reach:4.35},lure:`Деревянный ворот, вода в корыте, примятая трава у двора`,person:{id:`yard-at-dawn`,work:`Связывает пожитки`,first:`Ведро оставь, я зачерпну.`,late:`К вечеру уйду. В лес, к своим.`,returning:`Допил? Дай и мне ведро.`},action:`Зачерпнуть`,find:{name:`Клёпаное ведро`,source:`«Большая часть крестьян разбежалась по лесам» · Михайловский-Данилевский, ч. 2, с. 269`},memory:{after:28,onReturn:`Колодец и эта встреча — реконструкция.`},basis:`reconstruction`},tt=W(et.site.x)+et.site.side,nt=e=>2.03+9.37*G(589,637,e)*(1-G(640,664,e)),rt=(e,t)=>Math.hypot(e-et.site.x,t-tt),it=[[47,-13,2.24],[51,-11,2.99],[46,-9,3.24],[54,-15,1.96]],at=[[67,-46,.137],[72,-43,.039],[77.5,-41,-.34]],ot=[[69,-12,.83],[59,-7,2.19],[51,-18,-.57],[41,-6,1.17]],st=[...it.map(([e,t])=>[e,t,1.16,!0]),...at.map(([e,t])=>[e,t,1.69,!0]),...ot.map(([e,t])=>[e,t,1.15,!0]),[133.46,He+3.12,.4,!0],[132.27,He-.86,.43],[134.5,He+2.1,.59],[136,He+.76,.42]],K=U(9071812),ct=[...Xe];for(let e=0;e<3950;e++){let e=58+1142*K(),t=(K()<.5?-1:1)*(6.9+171*K()**1.6),n=W(e)+t,r=4+K()*8.6,i=(K()<.58?2:3)+K();if(e<170&&t>-19&&t<46||e<208&&Math.abs(t-Ve(e))<5||Math.abs(e-463)<14||e>915&&Math.abs(t-Ue(e))<6||e>982&&Math.abs(t)<31||Math.sin(e*.057+.02*n)+Math.cos(t*.077+.023*e)<(Math.abs(t)<57?.6:-.49))continue;let a=r*(.14+K()*.17),o=Ee(r,i);ct.push({x:e,z:n,h:r,species:i,w:a,r:o})}for(let[e,t,n]of[[78,34,10],[81,38,7.5],[130,34,11],[135,36,8],[153,9,7.2],[166,6.4,12],[317,9,9],[386,-8,10],[441,7,9],[446,8,12],[472,-10,8],[590,10,8],[910,9,13],[1019,-14,8]])ct.push({x:e,z:W(e)+t,h:n,species:2.65,w:n*.25,r:Ee(n,2.65)});var lt=Array.from({length:47},(e,t)=>{let n=52+20*t+8*K(),r=t%3?1:-1;return{x:n,z:W(n)+r*(5.32+2*K())-1.26,a:K()*6.28,kind:t%6}}).filter(e=>Math.abs(e.x-463)>16&&(e.x<60||e.x>153));for(let e of lt)st.push([e.x,e.z,e.kind===4?.53:.31]);var ut=Array.from({length:50},(e,t)=>{let n=1003+11.33*Math.floor(t/4)+K()*2.4+(t%4>=2?19:0)+(t%2?3.21:0);return{x:n,z:W(n)+(t%2?-1:1)*(11.2+3.7*K()+(t%4>=2?15:0)),a:.185+(K()-.5)*.33+(t%5==1?1.57:0),length:5.8+2*K(),width:4.95+1.52*K(),h:2.5+K()*1.25}});for(let e of ut)if(e.x<1050)for(let t=-1;t<=1;t++)st.push([e.x+t*2,e.z-.19*t*2,e.width*.58,!0]);var dt=[[455,471,4.38],[455,471,-6.28],[983,1048,5.55],[995,1048,-7.08],[660,699,6.12],[710,740,6.12]],ft=[];for(let[e,t,n]of dt)for(let r=e;r<=t;r+=.48)ft.push([r,W(r)+n,.15,!0]);for(let[e,t,n]of[[465.29,3.55,.407],[466,3.55,.47],[466.78,3.55,.447],[63,3.05,.39],[63,3.78,.39],[63,4.64,.39],[211,3.84,.43],[211,3.27,.36],[211,2.79,.31],[455.2,3.64,.39],[550,3.58,.37],[778.48,4.02,.37],[778.52,4.77,.37],[923.85,3.71,.55],[925,4.12,.39],[639.7,13.75,.52],[640,15.65,1.22],[646,22,4.92],[629,23,5.47],[663,19,4.46]])st.push([e,W(e)+t,n,!0]);for(let[e,t,n]of[[639.26,13.24,.41],[638.38,13.1,.53],[637.45,13.1,.53]])st.push([e,W(e)+t,n]);for(let e=280;e<286;e+=.58)for(let t of[3.57,4.55])st.push([e,W(e)+t,.35,!0]);for(let[e,t]of[[367.27,4.57],[780,4.46],[1005.36,4.19],[1025.88,4.24],[1034,4.09]])for(let n=-.72;n<3.2;n+=.66)st.push([e+n,W(e+n)+t,n<1.3?.78:.48,!0]);for(let[e,t,n]of[[646,22,.37],[629,23,-.23],[663,19,.08]])ut.push({x:e,z:W(e)+t,a:n,length:7.93,width:5.44,h:2.83});var pt=[];for(let e of ut){if(e.x>1052)continue;let t=Math.cos(e.a),n=Math.sin(e.a),r=(r,i,a)=>pt.push([e.x+r*t+i*n,e.z-r*n+i*t,a,!0]);for(let t of[-1,1]){let n=Math.ceil(e.length/.6),i=Math.ceil(e.width/.6);for(let i=0;i<=n;i++)r(e.length*(i/n-.5),t*e.width*.5,.4);for(let n=0;n<=i;n++)r(t*e.length*.5,e.width*(n/i-.5),.4);r(t*e.length*.34,t*(e.width*.5+.19),.84)}}pt.push([640,W(640)+15.65,1.33,!0]);for(let e=0;e<=4;e++)st.push([637.18+e*.46,W(638)+13.01,.396]);var mt=[1040.33,3.2];for(let e=mt[0];e<=1045;e+=.4)st.push([e,W(e)+mt[1],.378,!0]);function ht(){let e=4096,t=new Uint8Array(e*384);function n(n,r,i,a,o){let s=n*3.5,c=(r-W(n))*3.5+192,l=Math.min(e,s+3.5*i),u=Math.min(384,c+3.5*a);for(let n=Math.max(0,Math.floor(c-a*3.5));n<u;n++){let r=((n-c)/(a*3.5))**2;for(let a=Math.max(0,Math.floor(s-i*3.5));a<l;a++){let c=((a-s)/(i*3.5))**2+r;c<1&&(t[a+e*n]=Math.max(t[a+e*n],Math.min(255,o*(1-c))))}}}for(let e of ct)n(e.x,e.z,e.w,e.w,191),n(e.x-.68*e.h,e.z+.34*e.h,2.84*e.w,1.61*e.w,148);for(let e of ut)n(e.x-2,e.z+1,e.length*1.13,e.width*1.02,322);for(let[e,t,r]of st)n(e,t,2.2*r,1.85*r,231);let r=new _e(t,e,384,A);return r.minFilter=r.magFilter=me,r.needsUpdate=!0,r}function q(e,t){if(e>=60)return Je(e,t);let n=Math.hypot(e,t),r=z.smoothstep(n,6,39)*(1.5*Math.sin(.181*e+.02*t)+.86*Math.sin(t*.125)-3.4)+z.smoothstep(n,52,190)*(4+3*Math.sin(e*.04+t*.083));return e<26?r:z.lerp(r,Je(e,t),G(26,60,e))}function J(e,t){if(e>60)return Ge(e,ze(e,t))?Le:Je(e,t);let n=Math.abs(e-.8-.5*Math.sin(.64*t)+.08*t+.032*Math.sin(t*2)),r=Math.exp(-(((n-.455)*11)**2)),i=(.009*Math.exp(-(((n-.552)*16)**2))-.018*r)*(1-z.smoothstep(Math.abs(t),6,21));return q(e,t)+i}var gt=244,_t=e=>e*(.013+.987*(e/250)**2),vt=Array.from({length:245},(e,t)=>_t((t/gt-.5)*500));function yt(e,t){if(e>37)return J(e,t);let n=e=>z.clamp(vt.findIndex(t=>t>=e)-1,0,243),r=n(e),i=n(t),a=vt[r],o=vt[r+1],s=vt[i],c=vt[i+1],l=(e-a)/(o-a),u=(t-s)/(c-s),d=J(a,c),f=J(o,s);return l+u<1?(1-l-u)*J(a,s)+l*f+u*d:(l+u-1)*J(o,c)+(1-l)*d+(1-u)*f}function bt(e,t){let n=new y({uniforms:{...e,cover:{value:ht()},soil:{value:t.earth},soilNR:{value:t[`earth-NR`]},soilHeight:{value:t[`earth-H`]},straw:{value:t.thatch},strawNR:{value:t[`thatch-NR`]},strawHeight:{value:t[`thatch-H`]}},vertexShader:Ne,fragmentShader:Me+`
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
 float fresnel=.055+.84*pow(max(0.,1.-abs(v.y)),4.);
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
 }`}),r=new ee,i=e=>{let t=new N(1,1,e.length-1,gt).rotateX(-Math.PI/2),i=t.getAttribute(`position`);for(let t=0;t<i.count;t++){let n=e[t%e.length],r=Math.floor(t/e.length),a=500*(r/gt-.5),o=z.lerp(vt[r],W(n)+a*(.11+.89*(a/250)**2),G(38,70,n));i.setXYZ(t,n,n>38?q(n,o):J(n,o),o)}t.computeBoundingSphere(),t.computeBoundingBox();let a=new j(t,n);if(a.matrixAutoUpdate=!1,e.length===81){let t=[],n=[],r=e.length;for(let e=0;e<gt;e++)for(let n=0;n<80;n+=4){let i=e*r+n;t.push(i,i+r,i+4,i+r,i+r+4,i+4)}let i=e=>Math.abs(e-gt*.5)<35?1:4;for(let e=0;e<gt;e++){let t=i(e),a=i(e+1),o=0,s=0;for(;o<80||s<80;){let i=e*r+o,c=(e+1)*r+s;o<80&&(s===80||o+t<=s+a)?(n.push(i,c,i+t),o+=t):(n.push(i,c,c+a),s+=a)}}a.userData={near:new b(n,1),far:new b(t,1)}}else a.userData.select=ke(t,5);r.add(a)};i([...vt.filter(e=>e<38),38]);for(let e=38;e<1438;e+=50)i(Array.from({length:81},(t,n)=>e+n*.625));return r}function xt(){let e=U(37),t=[];for(let n=0;n<1750;n++){let n=-25-e()*160,r=(e()-.5)*(-n*2+25);if(Math.abs(r+n*.31)<18&&n>-80||Math.sin(r*.085+n*.07)>.24)continue;let i=(2+6*e())*(1+.28*Math.sin(r*.5)),a=i*(.22+e()*.27),o=q(r,n)-.5;t.push({x:r,y:o,z:n,h:i,w:a})}for(let n=0;n<640;n++){let n=-2.09+4.18*e(),r=19+85*e()**1.7,i=r*Math.sin(n),a=r*Math.cos(n);if(Math.cos(n*11)>.41&&r<36)continue;let o=3+6*e(),s=o*(.19+.16*e());t.push({x:i,y:q(i,a)-.5,z:a,h:o,w:s})}for(let e of t)e.x>36&&e.x<73&&e.z>-20&&e.z<-2&&(e.z+=25,e.y=q(e.x,e.z)-.5),e.x>48&&e.z>W(e.x)&&e.z-W(e.x)<44&&(e.x<166||Math.abs(e.z-W(e.x)-Ve(e.x))<3)&&(e.z+=46,e.y=q(e.x,e.z)-.5),Math.abs(e.z+.19*e.x+17.5)<4.85&&(e.z-=10,e.y=q(e.x,e.z)-.5);return t}var St=xt();function Ct(e){let t=U(271812),n=[];for(let{x:e,y:r,z:i,w:a,h:o}of St){let s=Math.hypot(e-9,i+11)<62,c=s?15:7;for(let l=0;l<c;l++){let u=i+l*2.4+(t()-.5)*.53,d=(l+t())/c,f=a*(.28+.33*t())*(1-.71*d*d),p=a*(.24+.207*t())*(s?1:1.16);n.push(e+f*Math.cos(u),r+o*(.44+.46*d),i+f*Math.sin(u),p,o*(.087+.098*t()),p*(.76+t()*.51))}}let r=new fe;r.setAttribute(`position`,new C(1).attributes.position);let i=new Float32Array(n),a=new le(i.slice(),6).setUsage(ne);r.setAttribute(`origin`,new ce(a,3,0)),r.setAttribute(`spread`,new ce(a,3,3)),r.instanceCount=n.length/6;let o=new j(r,new y({uniforms:e,vertexShader:`
 attribute vec3 origin, spread;
 varying vec3 pos, branch, toward;
 void main(){
 branch=position;
 pos=origin+position*spread;
 toward=(cameraPosition-pos)/max(spread,vec3(.00001));
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,fragmentShader:Me+`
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
 }`}));o.frustumCulled=!1;let s=new T;function c(e){let t=0;for(let n=0;n<i.length;n+=6)if(s.center.fromArray(i,n),s.radius=Math.max(i[n+3],i[n+4],i[n+5]),e.intersectsSphere(s))for(let e=0;e<6;e++)a.array[t++]=i[n+e];r.instanceCount=t/6,o.visible=t>0,a.clearUpdateRanges(),t&&(a.addUpdateRange(0,t),a.needsUpdate=!0)}return Object.assign(o,{select:c})}function wt(e){let t=[],n=[],r=[],i=[],a=[],o=[];for(let{x:e,y:s,z:c,w:l,h:u}of St){if(Math.hypot(e-9,c+11)<62){let t=.064+.051*l,n=(t,n,r=0,i=0,l=!1)=>{let d=a.length/3;for(let f=0;f<6;f++){let p=f*Math.PI/3;if(a.push(e+.145*t*Math.sin(e)+r+n*Math.cos(p),s+u*t,c+i+n*Math.sin(p)),l)continue;let m=d+f,h=d+(f+1)%6;o.push(m-6,m,h-6,h-6,m,h)}};n(0,t*1.3,0,0,!0),n(.18,t),n(.4,t*.63),n(.58,t*.32),n(.77,.003);for(let r=0;r<3;r++){let i=c+r*2.4,a=.32+r*.061+.041*Math.sin(e+r),o=l*.45*Math.cos(i),s=l*.45*Math.sin(i);n(a,t*.38,0,0,!0),n(a+.106,t*.22,o*.62,s*.62),n(a+.269,.003,o,s)}}let d=t.length/3;t.push(e-l,s,c,e+l,s,c,e-l,s+u,c,e+l,s+u,c),n.push(-1,0,1,0,-1,1,1,1),i.push(l,l,l,l),r.push(d,d+1,d+2,d+2,d+1,d+3)}let s=new se;s.setAttribute(`position`,new O(t,3)),s.setAttribute(`extent`,new O(i,1)),s.setAttribute(`uv`,new O(n,2)),s.setIndex(r);let c=new j(s,new y({uniforms:e,side:2,vertexShader:`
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
 }`,fragmentShader:Me+`
 varying vec2 coord;
 varying vec3 seed;
 void main(){
 float shade=billow(seed.xy*2.+seed.z);
 float r=length(vec2(coord.x*1.12,(coord.y-.59)*2.4));
 bool trunk=abs(coord.x)<.06*(1.-coord.y);
 if(!trunk && (r+1.27*shade>1.12 || shade>.54 || n(seed.xy*8.+seed.z)>.81))discard;
 paint(air(vec3(.048,.074,.085)+shade*.107,pos));
 }`})),l=new se;l.setAttribute(`position`,new O(a,3)),l.setIndex(o),c.add(new j(l,new y({uniforms:e,vertexShader:Ne,fragmentShader:Me+`
 void main(){
 float furrow=n(vec2(dot(pos.xz,vec2(25.,18.)),pos.y*2.4));
 paint(air(vec3(.08,.069,.061)*(.57+.65*furrow),pos));
 }`})));let u=Ct(e),d=ke(l,18);return c.add(u),Object.assign(c,{select(e){u.select(e),c.children[0].visible=d(e)}})}var Tt=U(2708),Y=Array.from({length:53},(e,t)=>({x:t%28*1.75-23+Tt()*.65,z:(t<28?0:1.2)+Tt()*.4,h:we(t,Tt()*1747,{ranks:3,columnFiles:18},!0),turn:(Tt()-.5)*.35})),Et=(e,t=0)=>e-52*Math.floor((e-t+26)/52);function Dt(e,t,n){let r=Math.round((t-Mt(e)-Ot*n)/52);if(r>=-1&&r<=1)return!0;let i=Math.abs(r*7)%11;if(e>=X)return(i+2*(e-X))%5<(i<3?1:3);let a=e%28;return i===3||i===9?a===8||e<28&&a===5:a<8+i*2||a===24||e<28&&a===21}var X=Y.length,Ot=.83,kt=[-.63,.63,1.96,2.99],At={lag:0,side:0,angle:0,pace:1,signal:0},jt=e=>e<X?e:X+4*(e-X),Mt=e=>e<X?Y[e].x:-.32+(e-X)*13,Nt=e=>e<X?-3.24+Y[e].z:0,Pt=e=>{let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)},Ft=(e,t)=>Math.min(t,Math.max(-t,e)),It=e=>Math.cos(e)-.19*Math.sin(e),Lt=e=>-Math.sin(e)-.19*Math.cos(e);function Rt(e,t,n,r,i){let a=-16.28-.19*n+Nt(t)+r;if(t<X)e[t][0]=n,e[t][1]=a+Ze(n,Nt(t));else{let r=It(i),o=Lt(i);for(let i=0;i<4;i++){let s=e[jt(t)+i];s[0]=n+kt[i]*r,s[1]=a+kt[i]*o}}}function zt(){let e=[];for(let t of Y)e.push([0,0,.34,1]);for(let t=0;t<4;t++)for(let t of[.86,.86,.54,.54])e.push([0,0,t,1]);return(t,n=0,r)=>{for(let i=0;i<X+4;i++){let a=r?.[i]??At,o=Kt(i,Et(Mt(i)+Ot*(t+a.lag),n),t+a.lag);Rt(e,i,Dt(i,o,t+a.lag)?o:-1e5,a.side,a.angle)}return e}}function Bt(e,t,n,r){let i=e-r[0],a=n+r[2];return Math.abs(i)<a&&i*i+(t-r[1])**2<a*a}function Vt(e,t){let n=new Map;for(let r of e){let e=t+r[2],i=Math.floor((r[0]+e)/4);for(let t=Math.floor((r[0]-e)/4);t<=i;t++){let e=n.get(t);e||(e=[],n.set(t,e)),e.push(r)}}return e=>n.get(Math.floor(e/4))??Wt}function Ht(e){let t=new Map;for(let n of e){let e=ze(n[0],n[1]);if(e<=0||e>6)continue;let r=Math.floor(n[0]/4),i=t.get(r);i||(i=[],t.set(r,i)),i.push({x:n[0],room:Math.max(0,e-n[2]-1.13)})}return(e,n)=>{let r=n/.65,i=Math.floor((e+3.72+r)/4);for(let a=Math.floor((e-1.12-r)/4);a<=i;a++){let r=t.get(a);if(r)for(let t=0;t<r.length;t++){let i=r[t];if(i.room>=n)continue;let a=Math.max(i.x-e-3.72,e-i.x-1.12);n=Math.min(n,i.room+.65*Math.max(0,a))}}return n}}var Ut=class{motion=Array.from({length:X+4},()=>({...At}));positions=zt();roadside;room;heads=new Int16Array(32);next=new Int16Array(X+16);active=!1;sx=0;sz=0;constructor(e,t){let n=e=>Math.abs(ze(e[0],e[1])+1.5)<8,r=e.filter(n).concat(t.filter(n));this.roadside=Vt(r,.86),this.room=Ht(r)}clear(e,t,n){let r=jt(n),i=jt(n+1);for(let n=r;n<i;n++){let a=t[n],o=a[0],s=a[1],c=a[2],l=e.x-o,u=e.z-s,d=Math.max(-.685,Math.min(1.245,l*this.sx+u*this.sz));if((l-d*this.sx)**2+(u-d*this.sz)**2<(.347+c)**2||e.beside.side&&(e.beside.x-o)**2+(e.beside.z-s)**2<(.335+c)**2)return!1;let f=Math.floor(o/4);for(let e=f-1;e<=f+1;e++)for(let n=this.heads[e&31];n>=0;n=this.next[n])if((n<r||n>=i)&&Bt(o,s,c,t[n]))return!1;let p=this.roadside(o);for(let e=0;e<p.length;e++)if(Bt(o,s,c,p[e]))return!1}return!0}advance(e,t){let n=ze(e.x,e.z);if(!this.active&&Math.abs(n+1.5)>6)return Wt;this.sx=Math.sin(e.yaw),this.sz=Math.cos(e.yaw);let r=this.sz+.19*this.sx,i=e.beside.side?ze(e.beside.x,e.beside.z):n,a=Math.min(i,n-1.245*r,n+.685*r)-.38,o=Math.max(i,n-1.245*r,n+.685*r)+.38;if(!this.active&&!e.beside.side&&n>2.73&&(e.x<422||e.x>491))return Wt;let s=this.positions(e.columnTime,e.x,this.motion),c=e.encounters.visits.bridge.time,l=Pt((c-3.14)/1.41)*Pt((10.18-c)/2.24),u=e.gait===3&&e.x>12&&a>.19?Pt((e.speed-4.12)/3.9):0;if(!l&&!u&&!this.active&&(a>1||o<-3.91))return s;this.heads.fill(-1);for(let e=0;e<s.length;e++){let t=Math.floor(s[e][0]/4)&31;this.next[e]=this.heads[t],this.heads[t]=e}this.active=!1;for(let n=0;n<this.motion.length;n++){let r=this.motion[n],i=n>=X,c=i?Et(Mt(n)+Ot*(e.columnTime+r.lag),e.x):s[n][0];if(i?!Dt(n,c,e.columnTime+r.lag):c===-1e5){(r.lag||r.side||r.angle||r.signal||r.pace!==1)&&Object.assign(r,At);continue}let d=e.columnTime+r.lag,f=i?c:Et(Mt(n)+Ot*d,e.x),p=e.x-c,m=i?10.5:n<28?8.7:6.7,h=p>-m&&p<m,g=e.speed<4.12&&(i?a<.78&&o>-.98:a<-1.14&&o>-3.75),_=l&&!i?l*Pt((c-444)/9)*Pt((477-c)/8):0,v=u&&!i&&!l?u*Pt((p+(n<28?20:17))/12)*Pt((8-p)/7):0;if(!_&&!v&&(!h||!g)&&!r.lag&&!r.side&&!r.angle&&!r.signal&&r.pace===1&&(Rt(s,n,Kt(n,f+Ot*t,d+t),0,0),this.clear(e,s,n)))continue;let y=i?Pt((m-p)/5.4)*Pt((6.9+p)/4.7):Pt((m-Math.abs(p))/(m-2)),b=g?y*(i?o+1.03:Math.min(0,a+1.13)):0;_&&(b-=_*(n<28?1.61:1.82)),v&&(b-=v*(n<28?.59:.71)),i&&b>0&&(b=this.room(c,b));let x=Ft(b-r.side,(i?.45:.97)*t),S=i?.43:.71,C=Ft(-Math.atan2(x,Ot*t),S),w=r.angle+Ft(C-r.angle,(i?.58:2.8)*t),T=h&&g&&Math.abs(x)>0?i?.68:.72+.12*Math.sin(n):1+Math.min(.24,-r.lag/t),E=Math.min(T,1-r.lag/t),D=r.side+x,O=w;Rt(s,n,Kt(n,f+Ot*t*E,d+t*E),D,O),this.clear(e,s,n)||(O=r.angle+Ft(-r.angle,.58*t),D=r.side,Rt(s,n,Kt(n,f+Ot*t*E,d+t*E),D,O),this.clear(e,s,n)||(E=i?.42:0,O=r.angle,D+=i?(g&&Math.abs(p)<2.2?1:-1)*.22*t:x,Rt(s,n,Kt(n,f+Ot*t*E,d+t*E),D,O),this.clear(e,s,n)||(E=0,D=r.side,Rt(s,n,c,D,O))));let k=!i&&n>=28&&(g&&p>1.05&&p<2.16||v>.53&&n%7==2&&p<-1);r.signal+=Ft(+!!k-r.signal,t*(k?3.6:2.3)),r.angle=O,r.side=D,r.lag=Math.min(0,r.lag+(E-1)*t),r.lag>-1e-9&&(r.lag=0),r.pace+=Ft(E-r.pace,5*t),(r.side||r.lag||r.angle||r.signal)&&(this.active=!0)}return s}},Wt=[],Gt=class{clock=0;active=!1;carts=Array.from({length:13},(e,t)=>({x:968+t*7.65,d:-5.19-.127*Math.sin(t*17),motion:{...At}}));fast=[{x:638,d:-5.06},{x:633,d:-5.28}];discs=Array.from({length:54},()=>[0,0,.34,1]);step(e,t){if(e.x<507&&!this.active)return;this.active=!0;let n=this.clock||e.columnTime,r=!1;for(let t=0;t<this.discs.length;t++){let n=this.discs[t],i=n[0]-e.x;if(!(Math.abs(i)>=4)&&(Math.hypot(i,n[1]-e.z)<n[2]+1.64||e.beside.side&&Math.hypot(n[0]-e.beside.x,n[1]-e.beside.z)<n[2]+.57)){r=!0;break}}this.clock=n+(r?0:t);let i=0,a=(e,t,n)=>{let r=this.discs[i++];r[0]=e,r[1]=-16.28-.19*e+t,r[2]=n};for(let t=0;t<this.carts.length;t++){let i=this.carts[t],o=(n-166-(12-t)*1.4)*.128,s=Math.max(0,Math.min(12,o)),c=1.38*(Math.floor(s)+Pt(s%1*1.65));i.x=968+t*7.65+c,i.motion.lag=c/Ot-e.columnTime;let l=Math.min(1,s%1*1.65);i.motion.pace=r?0:2.11*l*(1-l);for(let e of kt)a(i.x+e,i.d,e>1?.54:.834)}for(let e=0;e<2;e++){let t=this.fast[e];t.x=635+Math.min(308,1.34*n)-e*4.7,a(t.x,t.d,.34)}}};function Kt(e,t,n){return e>=X||t<64?t:t+(.228*Math.sin(e*1.95+.23*n)+.082*Math.sin(e*13+.73*n))*Pt((t-64)/10)}var qt=[{id:`aside`,x:63,d:3.05,duration:7},{id:`prayer`,x:211,d:3.84,duration:9},{id:`friends`,x:281,d:3.68,duration:11},{id:`drummer`,x:367,d:4.71,duration:8},{id:`bridge`,x:455,d:3.78,duration:10},{id:`hail`,x:550,d:3.58,duration:8},{id:`push`,x:780,d:4.46,duration:10},{id:`shoe`,x:924,d:3.85,duration:8}],Jt=`От Бородина.`,Yt=`С пакетом. Пусти!`,Xt=`X  `+Jt,Zt=`«Ты откуда?» · И. Т. Радожицкий, ч. 1, 1835, с. 121 · перенос из рассказа о Лубине — реконструкция`,Qt=class{count=0;age=-1;waiting=!0;delay=0;advance(e,t,n){let r=n.x-e.x;if(this.age>=0&&(this.age+=t),Math.abs(r)>47){this.waiting=!0;return}let i=Math.max(9,Math.min(32,5.2*e.speed+3));this.waiting&&Math.abs(r)<i&&Math.abs(ze(e.x,e.z)-n.d)<11&&(this.age=0,this.count++,this.delay=this.count===1?0:.44+.51*Math.cos(this.count*2.1+n.x),this.waiting=!1)}get time(){return Math.max(0,this.age-this.delay)}},$t=class{visits=Object.fromEntries(qt.map(e=>[e.id,new Qt]));answered=!1;urgent=!1;replyAt=-1;silent=!1;questionCount=0;last=0;advance(e,t){this.last=e.elapsed;for(let n of qt)this.visits[n.id].advance(e,t,n);let n=this.visits.hail;this.questionCount!==n.count&&(this.questionCount=n.count,this.replyAt=-1,this.silent=!1),n.time>7.6&&!this.answered&&(this.silent=!0)}get asking(){let e=this.visits.hail;return!this.answered&&e.age>=0&&e.time>=1.35&&e.time<7.6}answer(e=!1){return this.asking?(this.replyAt=this.last,this.urgent=e,this.answered=!0,!0):!1}get nearQuestion(){return this.visits.hail.age>=0&&this.visits.hail.time<12}line(){let e=this.visits,t=e.hail;return this.replyAt>=0&&this.last-this.replyAt<3.4?`«`+(this.urgent?Yt:Jt)+`»`:this.asking?t.time<3.18?t.count>1?`«Эй, ты откуда?»`:`«Ты откуда?»`:Xt:t.count>1&&this.answered&&t.time>2&&t.time<5?`«С дороги, братцы!»`:e.bridge.time>3.04&&e.bridge.time<5.96?e.bridge.count>1?`«Прижмись к краю!»`:`«Дорогу гонцу!»`:``}},en=class{here=!1;arrived=0;visits=0;state=`rest`;age=0;filled=0;drink=0;contact=0;lift=0;spin=0;nod=0;served=!1;returned=-1;get reaching(){return this.holding?this.state===`dip`?G(0,.74,this.age):this.state===`return`?1-G(2.95,3.65,this.age):1:0}get holding(){return this.state!==`rest`}get offered(){return this.state===`offer`}take(e){if(e&&this.here){if(this.state===`rest`)this.state=`dip`;else if(this.state===`full`)this.state=`offer`;else if(this.offered&&this.age>=6)this.state=`return`;else return;this.age=0}}step(e,t){let n=rt(e.x,e.z)<et.site.reach;if(n&&!this.here&&(this.arrived=e.elapsed,this.visits++),this.here=n,!this.holding)return;this.age+=t;let r=this.age;this.state===`dip`?(this.lift=G(1.54,3.14,r),this.filled=G(.85,1.52,r),r>=3.14&&(this.state=`full`,this.age=0)):this.offered?(this.drink=G(0,2.7,r),this.contact=G(2.45,3.15,r)*(1-G(6.2,7.15,r)),this.filled=1-.89*G(2.7,6.55,r),e.exertion=Math.max(0,e.exertion-t*.182*this.contact),r>=6&&(this.served=!0)):this.state===`return`&&(this.contact=Math.max(0,this.contact-2*t),this.drink=1-G(0,1.75,r),this.lift=1-G(1.75,3.15,r),this.filled=.11*(1-G(1.8,3.1,r)),r>=3.65&&(this.returned=e.elapsed,this.state=`rest`,this.spin=this.nod=0))}line(e,t){if(!this.here||this.state===`dip`)return``;if(this.state===`full`)return this.age<1.35?et.find.name:`Напоить`;if(this.offered)return this.age>=6?`Вернуть`:``;if(this.state===`return`)return``;if(this.served){let n=e.elapsed-this.returned;if(n<1.14)return``;if(n>4.72)return t?`В седло`:``;let r=this.returned-this.arrived>et.memory.after;return`«`+(this.visits>1?et.person.returning:r?et.person.late:et.person.first)+`»`}return t?`Зачерпнуть`:e.speed>.1?`Вода`:`Спешиться`}};function tn(e){return .069*G(.94,2.13,e)-.057*G(2.19,3.02,e)+.094*G(3.21,4.39,e)-.066*G(4.43,4.98,e)+.628*G(5.15,6.98,e)+.143*G(6.98,8.12,e)}var nn=[[`asleep`,1.98,-2.76,.76,1.69,.99,`cap`,6642512,10062192],[`warm`,3.85,-2.15,-1.39,1.725,.93,`bare`,2703411,11575169],[`watch`,3.53,-4.63,-.35,1.81,1.06,`shako`,6510667,8549989],[`mend`,3.95,-12.94,2.36,1.63,.97,`cap`,5852994,9535852],[`call`,3.08,-9.3,-1.94,1.784,1.03,`bare`,2702900,11509378],[`shoulder`,7.52,-14.81,-1.45,1.67,1.09,`shako`,5852222,9930348],[`listen`,5.48,-10.58,.28,1.742,.95,`shako`,2308912,10063223],[`stoop`,-5.14,-12.55,-1.06,1.701,1.07,`cap`,5590337,10325618]];function rn(e,t,n,r,i,a){let[,o,s]=nn.find(([e])=>e===t);return{id:e,who:t,speaker:n,when:r,delay:i,at:[o,J(o,s)+a,s]}}var an=[rn(`make-way`,`watch`,`Часовой у ближнего огня`,`Когда убрал ствол с пути`,.67,1.64),rn(`by-the-birch`,`stoop`,`Солдат у берёзы`,`Приподнял голову на топот`,.54,1.52),rn(`calling-out`,`call`,`Ищущий своих у дальнего огня`,`Вновь подносит ладонь ко рту после проезда`,1.35,1.63)];function on(e){let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)}function sn([e,t,n,r]){return{job:e,x:t,z:n,yaw:r,reach:{asleep:0,watch:4.05,stoop:3.37,warm:3.03,mend:2.74,call:4.5,shoulder:2.24,listen:3.67}[e],delay:{asleep:0,watch:.08,stoop:.17,warm:.26,mend:.38,call:.11,shoulder:.32,listen:.05}[e],rise:{asleep:1,watch:.57,stoop:.59,warm:.96,mend:.73,call:.41,shoulder:.59,listen:.68}[e],value:0,turn:0,since:-1,last:-1,strength:0,cue:an.find(t=>t.who===e),voiceAt:-1}}var cn=class{people=nn.map(sn);step(e,t,n,r){for(let i=0;i<this.people.length;i++){let a=this.people[i];if(a.job===`asleep`)continue;let o=t-a.x,s=n-a.z,c=a.reach+.42*r,l=o*o+s*s;if(r>.62&&l<c*c){a.since<0&&(a.since=e,a.strength=0,a.cue&&(a.voiceAt=e+a.cue.delay));let t=Math.atan2(o,s)-a.yaw;a.turn+=.05*(Math.min(1.4,Math.max(-1.4,Math.atan2(Math.sin(t),Math.cos(t))))-a.turn),a.strength=Math.max(a.strength,Math.min(1,.55+r*.087+.48*(1-Math.sqrt(l)/c))),a.last=e}if(a.since<0)continue;let u=on((e-a.last-1.3)/1.58);a.value=on((e-a.since-a.delay)/(a.rise*(1.19-a.strength*.36)))*(1-u)*a.strength,u===1&&(a.since=-1,a.turn=0)}}},ln={walk:1,trot:2,gallop:3},Z={x:-1.15,z:0,yaw:-1.76},un=2.16,Q=1/120,dn=Math.PI*2,fn=[0,1.42,3.18,5.84],pn=[1.04,1.04,1.54,1.91],mn=[1,.632,.455,.263],hn=[[0,.5,.75,.25],[0,.5,.75,.25],[0,.5,.5,0],[.537,.326,.15,0]],gn=[`ForeA`,`ForeB`,`HindA`,`HindB`],$=e=>{let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)},_n=(e,t,n)=>e+(t-e)*n,vn=(e,t,n)=>e+Math.min(n,Math.max(-n,t-e)),yn=St.map(({x:e,z:t,w:n})=>[e,t,.13+.067*n,!0]);for(let e of ct)yn.push([e.x,e.z,e.r+.04,!0]);yn.push(...pt);var bn=yn.slice();yn.push(...st,...ft);var xn=new Map;for(let e of yn){let t=Math.floor(e[0]/8),n=Math.floor(e[1]/8);for(let r=t-1;r<=t+1;r++)for(let t=n-1;t<=n+1;t++){let n=r+1024*t;xn.has(n)||xn.set(n,[]),xn.get(n).push(e)}}function Sn(e,t,n,r){let i=Math.sin(n),a=Math.cos(n);for(let n=0;n<r.length;n++){let o=r[n],s=e-o[0],c=t-o[1];if(Math.abs(s)>1.7+o[2]||Math.abs(c)>1.7+o[2])continue;let l=Math.max(-.685,Math.min(o[3]?1.245:.71,s*i+c*a));if((s-l*i)**2+(c-l*a)**2<(.347+o[2])**2)return!1}return!0}function Cn(e){let t=e%2?-.15:.15,n=[-.6906,-.4393,.7649,.4423][e],r=Z.x+Math.cos(Z.yaw)*t+Math.sin(Z.yaw)*n,i=-Math.sin(Z.yaw)*t+Math.cos(Z.yaw)*n;return{x:r,y:J(r,i),z:i,yaw:Z.yaw,side:t,rest:n,ox:r,oz:i,oy:0,oa:Z.yaw,arc:0,planted:!0,lift:0}}var wn=class{obstacles;columnTime;x=Z.x;z=Z.z;yaw=Z.yaw;speed=0;urgency=1;trot=1;care=1;listen=0;delivery=0;turn=0;gait=0;cycle=0;elapsed=0;blend=0;lift=0;roll=0;pitch=0;seat=0;lean=0;hands=0;blocked=!1;arrival=0;exertion=0;breathingOut=0;breath=0;distance=0;surface=`grass`;impacts=0;stoppedAt=0;encounters=new $t;water=new en;thirst=0;reactions=new cn;feet=[Cn(0),Cn(1),Cn(2),Cn(3)];beside={x:0,z:0,side:0};passage;queue=new Gt;localObjects;traffic=[];constructor(e,t=4.16){this.obstacles=e,this.columnTime=t,this.localObjects=Vt(e,1.7),this.passage=new Ut(e,yn)}clear(e,t,n){let r=xn.get(Math.floor(e/8)+1024*Math.floor(t/8));return Qe(e,t)&&Sn(e,t,n,this.localObjects(e))&&Sn(e,t,n,this.traffic)&&(e<580||Sn(e,t,n,this.queue.discs))&&(!r||Sn(e,t,n,r))}clearance(e,t,n){for(let[r,i,a]of n)if((e-r)**2+(t-i)**2<(a+.335)**2)return!1;return!0}landing(){if(this.speed||this.turn||this.feet.some(e=>!e.planted))return!1;let e=Math.cos(this.yaw),t=-Math.sin(this.yaw);for(let n of[1,-1]){let r=this.x+.73*n*e+.42*t,i=this.z+.73*n*t-.42*e;if(!(!this.clearance(r,i,this.obstacles)||!this.clearance(r,i,this.traffic)||r>580&&!this.clearance(r,i,this.queue.discs)||!this.clearance(r,i,yn)))return this.beside.x=r,this.beside.z=i,this.beside.side=n,!0}return!1}step(e,t){this.elapsed+=Q,this.queue.step(this,Q),this.traffic=this.passage.advance(this,Q),this.columnTime+=Q,this.beside.side&&(e=t=0),this.surface=Ke(this.x,this.z);let n=G(34,65,this.x),r=this.gait===3?.0063:this.gait===2?6e-4:this.gait?-.0038:-.013;this.urgency>1&&(this.gait===3&&(r+=.0041*Math.max(0,this.speed-6.2)),this.gait===2&&(r-=.0096*G(.08,.3,this.exertion)),this.exertion>.96&&(this.breathingOut=13),this.breathingOut>0&&(this.breathingOut=Math.max(0,this.breathingOut-Q),e=Math.min(1,e),r-=.033)),this.exertion=Math.min(1,Math.max(0,this.exertion+Q*r)),this.water.step(this,Q),this.encounters.advance(this,Q);let i=G(30,4,rt(this.x,this.z))*G(.26,.6,this.exertion);this.thirst=vn(this.thirst,this.water.served?0:i,Q*.74),this.breath+=Q*(1+this.exertion*.92);let a=1-n*((this.surface===`grass`?.114:this.surface===`wood`?.28:.012)+this.exertion*.086),o=Math.sqrt(Math.max(0,9*(Ie-this.x)))+(Math.sin(this.yaw)>-.1?6:0);this.speed=vn(this.speed,Math.min(o,fn[e]*a*(e===3?this.urgency:e===1?this.care:this.trot)),(e===0?7.8:4.6)*Q),this.turn=t*1.52/(1+.14*this.speed);let s=this.yaw+this.turn*Q;s===this.yaw||this.clear(this.x,this.z,s)?this.yaw=s:this.turn=0;let c=-Math.sin(this.yaw),l=-Math.cos(this.yaw),u=this.x+this.speed*Q*c,d=this.z+this.speed*Q*l;this.blocked=!this.clear(u,d,this.yaw),this.blocked?this.speed=0:(this.x=u,this.z=d,this.distance+=this.speed*Q),this.speed&&(this.stoppedAt=this.elapsed);let f=ze(this.x,this.z),p=f<=1.91&&f>=-4.56;p&&this.speed>.1&&c-.19*l>.64?this.arrival=Math.min(1,this.arrival+Q/2.8):(!p||c-.19*l<-.3)&&(this.arrival=Math.max(0,this.arrival-Q/1.4));let m=this.speed>.001||this.turn!==0,h=e===3||this.gait===3&&this.speed>fn[2]*this.trot+.02,g=this.speed>4.12&&h?3:this.speed>2.15?2:+!!m,_=g===2?G(3.18,6.6,this.speed):0,v=mn[g]-.156*_,y=1+n*(this.surface===`wood`?.08:this.surface===`grass`?-.046:-.017-.055*this.exertion),b=g===2?1+.241*_:1+.694*Math.max(0,this.speed/fn[3]-1),x=pn[g]*y*(g===1?.33+.67*this.care:1)*b;this.cycle+=x*Q,this.blend=vn(this.blend,+!!m,Q*4.2);let S=this.cycle*dn,C=Math.cos(S),w=Math.cos(2*S),T=Math.sin(S),E=g===3?.066*Math.sin(S+2.6)-.022*w:g===2?-.048*w:-.019*w;this.lift=_n(this.lift,E*this.blend*(1+n*(this.surface===`wood`?.22:this.surface===`grass`?-.16:.05)),.235),this.roll=_n(this.roll,(.023*C+this.turn*.028)*this.blend,.14),this.pitch=_n(this.pitch,(g===3?.078*T:g===2?.022*w:.019*T)*this.blend,.19),this.seat=_n(this.seat,(g===3?.052*(1+T):g===2?.064*(1-C):.009*(1+w))*this.blend,.19),this.lean=_n(this.lean,(g===3?.29+.102*C:g===2?.112-.067*C:.047+.028*T)*this.blend,.15),this.hands=_n(this.hands,(g===3?.046*T:g===2?.027*w:.016*C)*this.blend,.17);for(let e=0;e<4;e++){let t=this.feet[e],n=e<2,r=(this.cycle+1-hn[g][e])%1,i=m&&r>=v;if(t.planted){if(!i)continue;t.ox=t.x,t.oy=t.y,t.oz=t.z,t.oa=t.yaw,t.arc=0,t.planted=!1}let a=i?(r-v)/(1-v):1;t.arc=Math.min(a<t.arc?1:a,t.arc+Q*(m?5.1:4.4));let o=$(t.arc)+(g===3?.086*Math.sin(dn*t.arc):0),s=(.5*v+(1-v)*(1-t.arc))/x,c=this.yaw+this.turn*s,l=-Math.sin(c),u=-Math.cos(c),d=this.speed*s+(n?.535:-.62);t.x=_n(t.ox,this.x+l*d-u*t.side,o),t.z=_n(t.oz,this.z+u*d+l*t.side,o),t.yaw=_n(t.oa,c,o),t.lift=Math.sin(Math.PI*t.arc)**2;let f=g===3?.258:g===2?.166:.101;t.y=_n(t.oy,J(t.x,t.z),o)+f*t.lift*(n?1:.96),t.arc>=1&&(this.impacts++,t.planted=!0,t.lift=0)}this.gait=g,this.reactions.step(this.elapsed,this.x,this.z,this.speed)}};function Tn(e,t,n){let r=new wn(n);for(let e=0;e<124;e++)r.step(0,1);let i=ln[e];for(let e=0;e<165+Math.round(t/Q);e++)r.step(i,0);return r}var En=25e5,Dn=class{next=-1/0;accepts(e){return e<this.next-.4?!1:(this.next=(e-this.next>=1e3/60?e:this.next)+1e3/60,!0)}};function On(e){if(e.byteLength<4||new DataView(e).getUint32(0)===1396852786)throw Error(`Файл дороги не открылся`);return e}var kn=6572081,An=11835238,jn=3484449,Mn=W(640)+15.65,Nn=new L(638.1,J(638.1,tt+1.61),tt+1.61),Pn=-1.685,Fn=.08,In=e=>Math.sin(Math.PI*G(.961,1.81,e)),Ln=Nn.clone().add(new L(Fn,1.1276,0));function Rn(e,t,n){let r=e.ride.water,i=r.state===`dip`?In(r.age):0,a=n.set(0,1.373,-1.432).applyMatrix4(t),o=e.ride,s=o.x+1.246,c=o.z+.483;a.y+=.202+.172*(1-r.filled),a.z+=.111,n.set(z.lerp(s,a.x,r.drink),z.lerp(J(o.x,o.z)+1.024,a.y,r.drink),z.lerp(c,a.z,r.drink)),n.lerpVectors(Ln,a,r.lift);let l=r.state===`dip`?G(.69,1.04,r.age)*(1-G(.14,.59,r.lift)):0;return n.x-=.427*l,n.y+=.128*Math.sin(Math.PI*r.lift)-.48*i+.008*r.lift*Math.sin(o.elapsed*2),r.state===`dip`?n.y+=.062*Math.sin(Math.PI*l):r.state===`return`&&(n.y+=.082*Math.sin(Math.PI*G(0,.56,r.lift))),n}function zn(){let e=new l,t=Mn,n=J(640,t);return e.group(e=>{for(let t=-3;t<=4;t++){let n=.158*t;for(let r of[-1,1])e.stick([r*.62,n,-.79],[r*.62,n,.79],.109,.112,t%2?7557948:kn,9),e.stick([-.79,n+.07,r*.62],[.79,n+.07,r*.62],.115,.108,t%3?kn:8740932,9)}e.box(1.17,.05,1.17,1249035,[0,.13,0]);for(let t of[-1,1]){let n=t*.817;e.stick([n,-.38,0],[n,2.44,.015],.11,.084,kn,10);for(let t of[-1,1])e.rod([n,2.47,0],[n,1.91,t*1.01],.096,kn);e.box(1.69,.058,.19,9467223,[0,.841,.62*t]),e.box(.19,.05,1.12,8545094,[t*.62,.838,0]);for(let n=-5;n<=5;n++)e.box(.211,.073,1.37,n%2?4799529:6574395,[n*.211,2.24,t*.561],[t*.503,0,.014*Math.sin(n)])}e.stick([-1.15,1.41,0],[1.154,1.41,0],.071,.067,jn),e.stick([-.72,1.41,0],[.72,1.41,0],.174,.162,9725765,16),e.rod([-1.15,1.41,0],[-1.15,1.17,-.21],.059,jn),e.stick([-1.15,1.17,-.21],[-1.39,1.17,-.21],.044,.043,kn);for(let t=0;t<21;t++)e.arc(.172+.01*Math.sin(t*.422),.013,An,[.23-.023*t,1.41,0],[0,1.57,.013],void 0,4,16);e.stick([-.21,1.41,-.172],[-.21,.142,-.161],.015,.014,An),e.cyl(.23,.23,.31,7955016,[0,.934,.59])},[640,n,t]),e.group(e=>{for(let t of[-1,1])e.box(1.94,.35,.055,6902331,[0,.433,.305*t],[t*.15,0,0]),e.box(.06,.388,.65,5915699,[t*.934,.427,0]),e.rod([t*.64,.079,-.43],[t*.64,.079,.43],.27,kn);e.box(1.87,.09,.62,kn,[0,.244,0]);for(let t of[-1,1])e.box(.176,.037,.753,t<0?8609088:7754297,[Fn+t*.089,.6245,0])},Nn.toArray()),e.done()}function Bn(){let e=new l,t=Math.PI*2;for(let n=0;n<22;n++){let r=n*t/22;e.box(.05,.315,.017,[9990226,6571052,9003847,7623224][n%4],[.156*Math.sin(r),-.327,.156*Math.cos(r)],[.094,r,0])}e.cyl(.147,.147,.021,kn,[0,-.474,0],void 0,32);for(let n of[-.447,-.232]){let r=.174+(n+.232)*.091;e.put(new de(r+.002,r,.032,32,1,!0),jn,[0,n,0]),e.ring(r,.004,8546635,[0,n+.016,0],[Math.PI/2,0,0]);for(let i=0;i<8;i++)e.ball(.005,11836528,[r*Math.cos(i*t/8),n,r*Math.sin(i*t/8)])}for(let t of[-1,1])e.ring(.021,.006,jn,[t*.174,-.182,0],[0,Math.PI/2,0]),e.stick([t*.176,-.18,0],[t*.158,-.081,0],.006,.006,jn,9),e.stick([t*.158,-.081,0],[t*.065,0,0],.006,.006,jn,9);return e.stick([-.073,0,0],[.073,0,0],.016,.016,7950905,14),e.done()}function Vn(e){let t={value:new L},n={value:0};return{material:new y({uniforms:{...e,pail:t,splash:n},transparent:!0,depthWrite:!1,side:2,vertexShader:Ne,fragmentShader:Me+`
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
 float f=.16+.793*pow(max(0.,1.-abs(dot(N,ray))),3.);
 float glint=pow(max(0.,dot(sun(),mirror)),53.);
 vec3 sky=overcast(mirror);
 float bankSide=smoothstep(.124,.166,r)*(1.-smoothstep(.174,.243,r));
 float depth=.51+.39*n(pos.xz*6.4+vec2(.1*time,.04*time));
 vec3 bottom=mix(vec3(.102,.136,.114),vec3(.031,.056,.05),depth);
 float ribbon=exp(-abs(mirror.y-.627+.097*ripple.y+.06*wave)*28.);
 vec3 c=mix(bottom,sky,.073+.847*f)+vec3(.7,.54,.36)*glint+.071*wave;
 c+=ribbon*vec3(.282,.276,.216)*(.66+.65*ripple.x);
 c*=1.-.58*bankSide;
 gl_FragColor=vec4(pow(max(vec3(.001),c),vec3(2.2)),clamp(.61+.46*f+.21*wave,.43,.94));
 #include <colorspace_fragment>
 }`}),centre:t,level:n}}function Hn(e,t,n){let r=new D({vertexColors:!0,roughness:.86,side:2});r.onBeforeCompile=e=>{e.uniforms.grain=n.grain,e.vertexShader=`varying vec3 board;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
 board=position;`),e.fragmentShader=`uniform sampler2D grain; varying vec3 board;
`+e.fragmentShader.replace(`#include <color_fragment>`,`
        #include <color_fragment>
        float rings=texture2D(grain,vec2((board.x+.46*board.z)*2.17,board.y*.047)).r;
        float grit=texture2D(grain,board.xy*1.9).r;
        float wet=board.y<0.?smoothstep(-.37,-.16,board.y):1.;
        diffuseColor.rgb*=vec3(.81,.85,.88)*(.32+.46*rings+.46*grit)*(.58+.42*wet);
      `)};let{material:i,centre:a,level:o}=Vn(n),s=new j(new N(1.822,.577).rotateX(-Math.PI/2),i);s.position.copy(Nn),s.position.y+=.565;let c=new j(zn(),r),l=new j(Bn(),r),u=new j(new pe(.159,48).rotateX(-Math.PI/2),i),d=new j(new S(.75,1,46),new v({color:13030875,transparent:!0,opacity:.25,side:2,depthWrite:!1}));d.rotation.x=-Math.PI/2,l.add(u,d),e.add(c,l,s);let f=new ae(new g(1,7,5),new D({color:11453373,roughness:.14,transparent:!0,opacity:.69}),28),p=new x,m=new L;f.frustumCulled=!1,e.add(f);let h=new L,_=new L,y=new L,b=new B,C=new B;return(e,n,r,i,g=!1)=>{let v=e.ride,x=v.water;if(f.visible=l.visible=s.visible=c.visible=g||Math.abs(v.x-638)<78,!l.visible)return 0;let S=x.state===`dip`?In(x.age):0,w=x.lift,T=x.drink,E=.007*Math.sin(11*i),D=x.state===`dip`?G(.69,.77,x.age):x.state===`return`?1-G(2.91,3.04,x.age):x.reaching;Rn(e,r,l.position).lerp(n.palm,D),m.subVectors(n.top,n.exit).normalize();let O=Math.atan2(-m.z,m.x),k=Math.sin(Math.PI*w)*.131+.021*w*Math.sin(i*3.6),A=Math.asin(z.clamp(m.y,-.24,.24));if(l.rotation.set(x.nod*w*(1-T)*.6-.645*S+k,z.lerp(Pn,O,D),(A+.057*S)*D,`YXZ`),u.visible=x.filled>0,u.scale.setScalar(.852+.148*x.filled),u.position.y=-.441+.213*x.filled+E*x.contact,u.rotation.set(-l.rotation.x+E*w*2.7,0,-l.rotation.z+.015*Math.sin(i*5.3)*w,`ZXY`),a.value.copy(u.position).applyQuaternion(l.quaternion).add(l.position),o.value=x.contact+S,f.visible=g||x.contact+S>.01||x.state===`dip`&&w>0,f.visible){for(let e=0;e<f.count;e++){let t=(i*(1.3+.022*e)+.618*e)%1,n=e*13.92,r=x.contact>.01,o=r?.037+.066*t:.163+.034*t;p.position.set(Math.sin(n)*o,r?.085*t*(1-t)*4:.071-.42*t*t,o*Math.cos(n)).add(a.value);let s=(.0016+e%3*.0026)*(1-t);p.scale.set(s,s*(1.1+1.88*t),s),p.updateMatrix(),f.setMatrixAt(e,p.matrix)}f.instanceMatrix.needsUpdate=!0}let j=1.84*i%1;if(d.position.y=u.position.y+.009,d.material.opacity=.49*(1-j)*x.contact,d.scale.setScalar(.15*j),!x.here||!v.beside.side)return 0;let M=G(.04,.97,1-e.progress);if(!M)return 0;let N=v.yaw+1.38*v.beside.side,P=3.13-1.83*w+.12*T;_.set(v.x+P*Math.sin(N),J(v.x,v.z)+1.61+.089*w-.093*T,v.z+P*Math.cos(N)),_.addScaledVector(h.set(-Math.sin(v.yaw),0,-Math.cos(v.yaw)),.61+w*1.85+T*.12),y.set(v.x,J(v.x,v.z)+1.17,v.z).lerp(Nn,.25),y.y+=.11,h.copy(l.position),h.y+=.167,y.lerp(h,w*.91);let ee=v.elapsed-x.returned,F=x.served&&x.returned>=0?G(0,1.81,ee)*(1-G(3.91,5.76,ee)):0;if(F>0){let e=639.7,t=W(e)+13.75,n=J(e,t),r=Math.atan2(y.z-_.z,y.x-_.x),i=1.05,a=1.24,o=Math.atan2(a,i)-r,s=r+F*Math.atan2(Math.sin(o),Math.cos(o)),c=z.lerp(Math.hypot(y.z-_.z,y.x-_.x),Math.hypot(a,i),F);_.lerp(h.set(638.6500000000001,n+1.56,t-a),F),_.x+=.16*Math.sin(F*Math.PI),_.y+=.09*Math.sin(F*Math.PI),y.set(_.x+c*Math.cos(s),z.lerp(y.y,n+1.17,F),_.z+c*Math.sin(s))}t.position.lerp(_,M),C.copy(t.quaternion),t.lookAt(y),t.quaternion.slerpQuaternions(C,b.copy(t.quaternion),M);let te=t.projectionMatrix.elements,I=te[0],ne=te[5],re=te[9];return t.fov=z.lerp(t.fov,51+5*w+2*T-3*F,M),t.updateProjectionMatrix(),M<1&&(te[0]=z.lerp(I,te[0],M),te[5]=z.lerp(ne,te[5],M),te[9]=re*(1-M),t.projectionMatrixInverse.copy(t.projectionMatrix).invert()),t.position.distanceTo(y)}}function Un(e){let t=new L,n=new L,r=new L,i=new B,a=new B,o=new L,s=new L,c=new L,l=[e.armR,e.upperR];return(u,d,f)=>{o.lerpVectors(d().palm,u,f);let p=Math.abs(u.x-Nn.x)<1.2?f*(1-G(.22,.63,Nn.z-u.z)):0;for(let u=0;u<8;u++){let u=d(),m=e.handR;if(s.subVectors(u.top,u.exit).normalize(),c.copy(s),c.y*=1-f,c.normalize(),p>0){let e=Math.atan2(-s.z,s.x),t=Pn-e,n=e+p*Math.atan2(Math.sin(t),Math.cos(t));c.set(Math.cos(n),0,-Math.sin(n))}m.parent.getWorldQuaternion(a),i.setFromUnitVectors(s,c).multiply(a).premultiply(a.invert()),m.quaternion.premultiply(i);for(let e of l){let s=d().palm;r.setFromMatrixPosition(e.matrixWorld),t.subVectors(s,r).normalize(),n.subVectors(o,r).normalize(),e.parent.getWorldQuaternion(a),i.setFromUnitVectors(t,n).multiply(a).premultiply(a.invert()),e.quaternion.premultiply(i)}}}}var Wn=typeof matchMedia==`function`&&(new URLSearchParams(location.search).has(`light`)||matchMedia(`(hover:none) and (pointer:coarse)`).matches&&Math.min(screen.width,screen.height)<600),Gn=class extends k{lengths=[];prior=new L;sample=new L;set(e){this.points.length=e.length;for(let t=0;t<e.length;t++)(this.points[t]??=new L).fromArray(e[t]);this.lengths.length=0}getLengths(e=this.arcLengthDivisions){let t=this.lengths;if(t.length===e+1)return t;t.length=e+1,t[0]=0,this.getPoint(0,this.prior);for(let n=1;n<=e;n++)this.getPoint(n/e,this.sample),t[n]=t[n-1]+this.sample.distanceTo(this.prior),this.prior.copy(this.sample);return t}getTangent(e,t=new L){return this.getPoint(Math.max(0,e-1e-4),this.prior),this.getPoint(Math.min(1,e+1e-4),t).sub(this.prior).normalize()}};function Kn(e,t){if(t<=e.length)return e;let n=new e.constructor(Math.max(t,2*e.length));return n.set(e),n}var qn=class{p=new Float32Array;rgb=new Float32Array;normal=new Float32Array;kind=new Float32Array;index=new Uint32Array;vertices=0;used=0;curve=new Gn;tint=new P;space(e,t){let n=this.vertices+e;this.p=Kn(this.p,3*n),this.normal=Kn(this.normal,3*n),this.rgb=Kn(this.rgb,3*n),this.kind=Kn(this.kind,n),this.index=Kn(this.index,this.used+t)}vertex(e,t,n,r,i=1){this.vertices===this.kind.length&&this.space(1,0);let a=this.vertices*3;this.p.set(e,a),this.normal.set(t,a);let o=this.tint.setHex(n);this.rgb[a]=o.r*i,this.rgb[a+1]=o.g*i,this.rgb[a+2]=o.b*i,this.kind[this.vertices++]=r}rows(e,t,n,r){let i=this.vertices;this.space(e*t,(e-1)*(n?t:t-1)*6);for(let a=0;a<e;a++)for(let o=0;o<t;o++){if(r(a,o),a===e-1||!n&&o===t-1)continue;let s=i+a*t+o,c=i+a*t+(o+1)%t;this.index[this.used++]=s,this.index[this.used++]=c,this.index[this.used++]=s+t,this.index[this.used++]=c,this.index[this.used++]=c+t,this.index[this.used++]=s+t}}add(e,t,n){let r=e.getAttribute(`position`),i=e.getAttribute(`normal`),a=this.vertices,o=e.getIndex(),s=o?.count??r.count;this.space(r.count,s);for(let e=0;e<r.count;e++)this.vertex([r.getX(e),r.getY(e),r.getZ(e)],[i.getX(e),i.getY(e),i.getZ(e)],t,n);for(let e=0;e<s;e++)this.index[this.used++]=a+(o?o.getX(e):e);e.dispose()}oval(e,t,n,r,i=0,a=0){this.add(new g(1,Wn?14:24,Wn?9:16).scale(...t).rotateX(a).rotateY(i).translate(...e),n,r)}line(e,t,n,r,i=1,a=12,o){let s=this.curve;s.set(e);let c=[0,0,0],l=[0,0,0],u=Wn?r===1?3:5:r===1?4:8;Wn&&(a=Math.max(Math.min(3,a),Math.round(a*.58)));let d=o?void 0:s.computeFrenetFrames(a,!1),f=new L,p=new L,m=new L,h=new L,g=new L;this.rows(a+1,u,!0,(e,_)=>{let v=e/a,y=_*2*Math.PI/u,b=t*(1+(i-1)*v);_===0&&(s.getPoint(v,f),d?(m.copy(d.normals[e]),h.copy(d.binormals[e])):o&&(s.getTangentAt(v,p),m.fromArray(o),h.crossVectors(p,m).normalize(),m.crossVectors(h,p).normalize()));let x=o?.24:1;p.copy(f).addScaledVector(m,b*Math.cos(y)).addScaledVector(h,b*Math.sin(y)*x),g.copy(m).multiplyScalar(Math.cos(y)*x).addScaledVector(h,Math.sin(y)).normalize(),p.toArray(c),g.toArray(l),this.vertex(c,l,n,r)})}finish(){let e=new se;e.setAttribute(`position`,new E(this.p.slice(0,this.vertices*3),3)),e.setAttribute(`normal`,new E(this.normal.slice(0,this.vertices*3),3)),e.setAttribute(`color`,new E(this.rgb.slice(0,this.vertices*3),3)),e.setAttribute(`kind`,new E(this.kind.slice(0,this.vertices),1));let t=this.index.subarray(0,this.used);return e.setIndex(new E(this.vertices>65535?t.slice():new Uint16Array(t),1)),e}};function Jn(e,t,n){let r=t.attributes.position;for(let e=0;e<r.count;e++){let t=r.getX(e),n=r.getY(e),i=r.getZ(e),a=Math.sin(t*41+n*7+i*3)+.56*Math.cos(62*i-n*6),o=Math.exp(-(((Math.abs(t)-.274)*24)**2));r.setXYZ(e,t*(1-.12*n)+.014*a,.55*n-.06*i+(.16*t*t-.047*o+.012*a)*(n+.45),i*(1-.13*o)+.016*a)}t.computeVertexNormals(),e.put(t,8021834,[0,.995,.37]);let i=new qn,a=10584657;function o(e,t,n,r,o){let s=[[-1,.04],[-.95,.58],[-.82,.82],[-.59,.95],[-.31,1],[.06,1],[.38,.935],[.63,.8],[.83,.59],[.97,.28],[1.035,.15],[1.09,.14],[1.27,.31],[1.36,.24],[1.31,.028]];i.rows(s.length,14,!0,(a,c)=>{let l=Math.PI*c/7,[u,d]=s[a],f=Math.cos(l*7+u*2.4+o)+.65*Math.sin(11*l-u*3),p=d*(1+(.034+.112*Math.max(0,u-.41))*f),m=t[0]*p*Math.cos(l),h=t[2]*p*Math.sin(l),g=.038*(m*m*10-.53)+.019*Math.sin(l*2+o),_=[e[0]+m+n*u,e[1]+t[1]*u+g*d,e[2]+h-.04*u];i.vertex(_,[Math.cos(l),u,Math.sin(l)],r,0,(.82+.107*f)*(a===10||a===14?.55:1))});let c=e[0]+1.055*n,l=e[1]+t[1]*1.05,u=e[2]-.042;for(let e=0;e<2;e++){let n=[];for(let r=0;r<=18;r++){let i=Math.PI*r/9;n.push([c+t[0]*.17*Math.cos(i),l+.01*e+.004*Math.sin(i),u+t[2]*.17*Math.sin(i)])}i.line(n,.006,a,0,1,11)}i.line([[c,l,u],[c+.041,l+.008,u+.04],[c+.083,l-.032,u+.079],[c+.13,l-.086,u+.112]],.006,a,0,.73,10)}o([-.173,1.238,.32],[.232,.208,.33],-.063,8810835,1),o([.191,1.218,.26],[.218,.225,.32],.045,6574138,4),o([.018,1.216,.633],[.313,.15,.217],-.068,10126437,7);let s=(e,t,n=0)=>{let r=1.57*e,i=1.57*t,a=e**4+t**4-(e*t)**4,o=Math.exp(-(((Math.abs(e)-.375)*15)**2)),s=Math.sin(22*e+2.2*t+Math.sin(9*t))+.56*Math.cos(29*t-1.4*e),c=Math.sin(r)*(.49-.022*t*t+.009*s+.007*t+n),l=.355+Math.sin(i)*(.586-.035*e*e+.007*s+n),u=.696-.078*t+.043*e*t-.021*e-.059*Math.exp(-((e*6)**2))-.081*Math.exp(-(((t-.393+.067*e)*6)**2))-.045*o+.011*s;return[c,.922+(1-a)*u+.023*a*s+n,l]};i.rows(25,33,!1,(e,t)=>{let n=t/16-1,r=e/12-1,a=.93+.075*Math.sin(22*n+3*r),o=(.56+.44*(1-n**6)*(1-r**6))*(Math.abs(t-16)===6?.54:1);i.vertex(s(n,r),[n,1,r],8808775,0,a*o)});for(let e of[-1,1]){let t=[];for(let n=0;n<=24;n++)t.push(s(.375*e,n/12-1,.009));t.push([e*.265,.734,.874],[e*.265,.722,-.117],t[0]),i.line(t,.018,n,0,1,35,[1,0,0]),i.line(t.map(([t,n,r])=>[t+.009*e,n+.004,r]),.005,a,0,1,35);let r=[[-.503,.908,-.28*e+.34]];for(let t=0;t<=32;t++){let n=t/16-1;r.push(s(n,e*n*.404-.052,.009+.01*Math.exp(-(((Math.abs(n)-.375)*18)**2))))}r.push([.501,.903,.34+e*.28]),i.line(r,.012,a,0,1,38),i.line([[e*.49,.991,.72],[e*.539,1.069,.694],[e*.559,1.036,.759],[e*.534,.974,.764],[e*.589,.936,.732],[e*.597,.818,.829]],.01,9532229,0,.68,15)}let c=i.finish().deleteAttribute(`kind`);c.computeVertexNormals(),e.painted(c)}function Yn(e){let t=new fe,n=new N(2,2);t.setIndex(n.index),t.setAttribute(`position`,n.attributes.position),t.instanceCount=32;let r={value:0},i={value:0},a=new y({uniforms:{...e,respiration:r,quiet:i},transparent:!0,depthWrite:!1,vertexShader:`
 uniform float respiration, quiet;
 varying vec3 pos;
 varying vec2 v;
 varying float age, density, seed;
 void main(){
 float side=float(gl_InstanceID%2)*2.-1.;
 float emission=float(gl_InstanceID/2)*.083;
 seed=float(gl_InstanceID)*.524;
 age=mod(respiration-.51-emission,3.53);
 float pulse=smoothstep(-.14,.21,emission)*(1.-smoothstep(.74,1.37,emission));
 density=(1.-.96*quiet)*pulse*(1.-smoothstep(.14,1.44,age));
 float jet=1.-exp(-3.1*age);
 vec3 centre=vec3(side*(.053+.205*jet)+.198*age*age,
 1.441-.152*jet+.37*age*age,-1.463-.43*jet-.085*age);
 centre.xz+=.034*age*vec2(sin(seed),cos(seed*1.4));
 pos=(modelMatrix*vec4(centre,1.)).xyz;
 v=position.xy;
 float radius=(.044+.249*age)*step(.001,density);
 vec4 eye=viewMatrix*vec4(pos,1.);
 gl_Position=projectionMatrix*(eye+vec4(v*radius,0.,0.));
 }`,fragmentShader:Me+`
 varying vec2 v;
 varying float age, density, seed;
 void main(){
 vec2 p=v*(1.4+age)+vec2(seed-age,seed*.57+age*1.63);
 float mist=billow(p);
 float edge=1.-smoothstep(.03,1.,length(v)+.48-mist);
 float a=edge*mix(.145,.031,smoothstep(.03,.68,age))*density;
 float backlit=dawn(normalize(pos-cameraPosition))*smoothstep(5.,68.,cameraPosition.x);
 vec3 colour=mix(vec3(.55,.61,.69),vec3(1.,.812,.491),backlit);
 gl_FragColor=vec4(colour,(1.+.91*backlit)*a*smoothstep(.22,.69,mist));
 #include <colorspace_fragment>
 }`}),o=new j(t,a);return o.frustumCulled=o.matrixAutoUpdate=!1,{mesh:o,update(t,n=e.time.value,a=0,s=0){i.value=a+(1-a)*(.49*e.day.value-.45*s),r.value=n,o.matrix.copy(t),o.matrixWorldNeedsUpdate=!0}}}var Xn=[[3.27,-7.12,.48],[-5.84,-4.01,-1.1],[5.91,7.9,.69]],Zn=[[2.51,-6.41],[2.93,-6.1],[-4.23,-4.46],[-5.012,-5.173],[5.03,-6.21]],Qn=[[-8.4,-4.81,2.32],[8.47,4.6,3.46],[-6.85,9.4,4.07],[1.46,14.3,1.61]],$n=[[4.35,-6.14,-.36],[-4.68,-5.51,.4]],er=[[3.203,-7.89,1.64],[-4.72,-3.42,-.62]],tr=[...Xn.map(([e,t])=>[e,t,1.19,!0]),...Zn.map(([e,t])=>[e,t,.062]),...Qn.map(([e,t])=>[e,t,.236,!0]),...$n.map(([e,t])=>[e,t,.74]),...er.map(([e,t])=>[e,t,.31])];function nr(e,t,n){let r=U(27);for(let[n,i,a]of Xn){let o=new l,s=J(n,i);o.painted(t(!0).rotateZ(1.13+.85*r()).rotateX(-.73).translate(0,.432,-.39)),o.stick([0,.58,-.54],[0,.078,.88],.09,.073,5060907,9);for(let e=0;e<4;e++)o.box(1.34-r()*.41,.072,.176,e%2?5388844:4600615,[.03,.341-e*.066,.088+.167*e],[.37,-.051,-.057]);for(let e of[-1,1]){o.stick([e*.41,.045,-.8],[e*.57,.455,-.38],.056,.045,6441525,6);for(let t=0;t<7;t++)o.stick([e*.57,.43,-.39],[e*(.57+r()*.12),.505+r()*.233,-.28+r()*.11],.017,.001,9924680,5)}e.painted(o.done().rotateY(a).translate(n,s,i))}for(let[t,n]of Zn)e.painted(be[`field-shot-12`](0).translate(t,J(t,n)-.016,n));for(let[t,n,i]of Qn){let a=J(t,n),o=.27*Math.sin(t);e.stick([t,a-.12,n],[t+o,a+i,n],.18,.101,3418141,10);for(let s=0;s<13;s++){let c=t+o+.081*Math.cos(3.81*s),l=n+.08*Math.sin(s*3.81);e.stick([c,a+i-.03,l],[c-.17*r(),a+i+r()*.55,l],.038,.006,9857089,6)}}for(let[t,n,r]of $n)e.painted(be[`field-musket`](0).rotateY(r).translate(t,J(t,n)+.005,n));for(let[t,r,i]of er)e.painted(n().rotateY(i).translate(t,J(t,r),r))}function rr(e,t=`hero`){let n=e?xe(t,`cap`):Ce(t,`kiver`),{position:r,bone:i,part:a}=n.attributes;for(let t=0;t<r.count;t++){let n=i.getX(t),o=a.getX(t),s=r.getY(t),c=e?1.89:1.13;if((n===H.upperArmL||n===H.upperArmR)&&r.setY(t,s-.073*Math.max(0,1-Math.abs(s-c)*5)),(n===H.foreArmL||n===H.foreArmR)&&r.setY(t,s+.059*Math.max(0,1-Math.abs(s-c)*5)),(n===H.thighL||n===H.thighR)&&r.setY(t,s-.065*Math.max(0,(.81-s)/.28)),(n===H.shinL||n===H.shinR)&&r.setY(t,s+.048*Math.max(0,(s-.23)/.23)),n===H.musket&&o===V.steel&&s>1.4&&(r.setX(t,r.getX(t)*1.42),r.getZ(t)<-.044&&r.setZ(t,r.getZ(t)+.011)),n>=H.legFL&&n<=H.legHRlow){let e=n<H.legHL?.455:.556;n%2==0?r.setY(t,s-.098*Math.max(0,1-Math.abs(s-e)*3.7)):r.setY(t,s+.07*(s-.31)/.2)}}return n}function ir(){let e=rr(!0),{position:t,normal:n,bone:r,part:i,tint:a}=e.attributes,o=Array.from(t.array),s=Array.from(n.array),c=Array.from(r.array),l=Array.from(i.array),u=Array.from(a.array),d=Array(o.length).fill(0),f=new Map,p=new L,m=p.clone(),h=p.clone(),g=p.clone(),_=p.clone();function v(n,r){let i=Math.min(n,r)*(t.count+e.index.count*3)+Math.max(n,r),a=f.get(i);if(a!==void 0)return a;let v=c.length;return f.set(i,v),p.fromArray(o,3*n),m.fromArray(o,3*r).sub(p),h.fromArray(s,3*n).normalize(),g.fromArray(s,3*r).normalize(),p.addScaledVector(m,.5),o.push(p.x,p.y,p.z),_.copy(h).multiplyScalar(-m.dot(h)*.125).addScaledVector(g,m.dot(g)*.125),_.clampLength(0,.014),d.push(_.x,_.y,_.z),h.add(g).normalize(),s.push(h.x,h.y,h.z),c.push(c[n]),l.push(l[n]),u.push((u[2*n]+u[2*r])/2,(u[2*n+1]+u[2*r+1])/2),v}let y=[],b=e.index;for(let e=0;e<b.count;e+=3){let t=b.getX(e),n=b.getX(e+1),r=b.getX(e+2);if(c[t]!==c[n]||c[n]!==c[r]){let[e,i,a]=c[t]===c[n]?[t,n,r]:c[n]===c[r]?[n,r,t]:[r,t,n],o=v(e,i),s=v(e,o),l=v(o,i);y.push(e,s,a,s,o,a,o,l,a,l,i,a);continue}let i=v(t,n),a=v(n,r),o=v(r,t);y.push(t,i,o,i,n,a,o,a,r,i,a,o)}e.setIndex(y);for(let[t,n]of Object.entries({position:o,normal:s,bend:d,bone:c,part:l,tint:u}))e.setAttribute(t,new O(n,t===`bend`?3:e.attributes[t].itemSize));return e}var ar={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16},or={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};async function sr(e){On(e);let t=new Uint8Array(e);if(t[0]===31&&t[1]===139&&(t=new Uint8Array(await new Response(new Blob([e]).stream().pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer())),String.fromCharCode(t[0],t[1],t[2],t[3])!==`CGR1`)throw Error(`Неизвестный формат моделей гонца`);return t}function cr(e){let t=new DataView(e.buffer,e.byteOffset).getUint32(4,!0),n=JSON.parse(new TextDecoder().decode(e.subarray(8,8+t))),r=8+t,i=n.models.map(({gltf:t,views:n})=>lr(t,t.accessors.map((t,i)=>{let a=ar[t.type],[o,s]=n[i],c=new or[t.componentType](t.count*a);if(!o){let t=new Uint8Array(c.buffer);return t.set(e.subarray(r,r+t.length)),r+=t.length,c}for(let n=0;n<a;n++){let i=0;for(let l=0;l<t.count;l++){let u=0;for(let n=0;n<o;n++)u|=e[r+n*t.count+l]<<8*n;i+=u>>>1^-(u&1),c[l*a+n]=i/s}r+=o*t.count}if(s===511)for(let e=0;e<c.length;e+=3){let t=Math.hypot(c[e],c[e+1],c[e+2])||1;c[e]/=t,c[e+1]/=t,c[e+2]/=t}return c}))),a=n.light.map(t=>new Map(t.map(([t,n])=>{let i=new Uint32Array(n),a=0;for(let t=0;t<n;t++){let o=e[r+t]|e[r+n+t]<<8|e[r+2*n+t]<<16;a+=o>>>1^-(o&1),i[t]=a}return r+=3*n,[t,i]}))),o=n.maps.map(([t,n])=>{let i=e.slice(r,r+n);return r+=n,{name:t,bytes:i}});if(r!==e.length)throw Error(`Повреждена модель гонца`);return{models:i,light:a,maps:o}}function lr(e,t){let n=e=>e+3&-4,r=0,i=t.map(e=>{let t={buffer:0,byteOffset:r,byteLength:e.byteLength};return r=n(r+e.byteLength),t}),a=e.accessors.map((e,t)=>({...e,bufferView:t,byteOffset:0})),o=new TextEncoder().encode(JSON.stringify({...e,accessors:a,bufferViews:i,buffers:[{byteLength:r}]})),s=n(o.length),c=new ArrayBuffer(28+s+r),l=new DataView(c),u=new Uint8Array(c);return l.setUint32(0,1179937895,!0),l.setUint32(4,2,!0),l.setUint32(8,c.byteLength,!0),l.setUint32(12,s,!0),l.setUint32(16,1313821514,!0),u.fill(32,20,20+s),u.set(o,20),l.setUint32(20+s,r,!0),l.setUint32(24+s,5130562,!0),t.forEach((e,t)=>u.set(new Uint8Array(e.buffer,e.byteOffset,e.byteLength),28+s+i[t].byteOffset)),c}var ur=new URL(`riders-DntmAoQg.gz`,import.meta.url).href,dr=new URL(`maps-42bJeNfi.gz`,import.meta.url).href;async function fr(e){let t=await fetch(e);if(!t.ok)throw Error(`Не удалось загрузить модели гонца`);return cr(await sr(await t.arrayBuffer()))}async function pr(e){let t=new Image,n=URL.createObjectURL(new Blob([e],{type:`image/webp`}));return t.src=n,await t.decode(),URL.revokeObjectURL(n),t}async function mr(){let e={},t=new Oe,{models:n,light:r,maps:i}=await fr(ur),[[a,o,s]]=await Promise.all([Promise.all(n.map(e=>t.parseAsync(e,``))),Promise.all(i.map(async({name:t,bytes:n})=>{let r=e[t]=new te(await pr(n));r.name=t,r.flipY=!1,r.wrapS=r.wrapT=_,r.anisotropy=2,[`aksel`,`light`,`beard`].includes(t)&&(r.colorSpace=he),r.needsUpdate=!0}))]);return Wn&&[a,o].forEach(({scene:e},t)=>e.traverse(e=>{let n=r[t].get(e.name);n&&e instanceof j&&e.geometry.setIndex(new E(n,1))})),{maps:e,horse:a.scene,person:e=>De(e?o.scene:s.scene)}}async function hr(e,t){for(let{name:n,bytes:r}of(await fr(dr)).maps){let i=await pr(r);if(!await t())return;e[n].dispose(),e[n].image=i,e[n].needsUpdate=!0}}var gr=new WeakMap;function _r(e,t,n,r){function i(i){let a=i.map(t=>e.getObjectByName(t)),o=a[0],s=o.geometry,c=gr.get(s);if(!c){if(c=a.length===1?s.clone():p(a.map(e=>e.geometry)),o.name===`Coat`){let e=c.getAttribute(`position`),t=c.getAttribute(`color`),n=e.count-a[2].geometry.attributes.position.count,r=e=>Math.exp(-e*e)-.66*Math.exp(-((e+1.36)**2));for(let n=0;n<s.attributes.position.count;n++){let i=e.getX(n),a=e.getY(n),o=e.getZ(n);if(a<1.135||a>1.44||o<.018)continue;let s=Math.abs(i),c=Math.sign(i),l=a+.007*c+.017*Math.cos(26*i),u=z.smoothstep(s,.036,.092)*(1-z.smoothstep(s,.14,.189)),d=r((l-1.256-.55*s)*79)+.63*r((l-1.19-.74*s)*104)+.47*r((s+.28*a-.482)*124),f=z.smoothstep(s,.163,.195),p=r((a+.42*s-1.446-.009*c)*74)+.52*r((a-.68*s-1.153)*92),m=z.smoothstep(o,.018,.071)*z.smoothstep(a,1.135,1.2)*(1-z.smoothstep(a,1.385,1.44))*(d*u+p*f);e.setZ(n,o+.0065*m);let h=1+.19*m;t.setXYZ(n,Math.min(1,t.getX(n)*h),Math.min(1,t.getY(n)*h),Math.min(1,t.getZ(n)*h))}for(let r=0;r<e.count;r++){let i=r>=n,a=e.getX(r),o=e.getY(r),s=e.getZ(r);if(i?o<.446||o>.9:Math.abs(a)<.162||o<.878||o>1.22)continue;let c=Math.sign(a),l=Math.abs(a)-(i?.101:.232),u=s-(i?.004:.011),d=Math.atan2(l,u),f=i?(o-.45)/.43:Math.min(1,(o-.88)/.17),p=i?.074+f*.022:.055+.015*f,m=i?.088+.034*f:.062+.011*f,h=Math.hypot(l/p,u/m),g=i?.9+.062*Math.sin(3*d-15*o):.54+.25*Math.sin(2*d+17*o+c),_=z.smoothstep(o,i?.45:.88,i?.49:.93)*(1-z.smoothstep(o,i?.78:1.12,i?.89:1.22)),v=1+g*_*(1/Math.max(.62,h)-1),y=i?0:_*(.012*Math.sin(d+c*13*o)+.008*Math.cos(2*d-9*o));e.setXYZ(r,a+c*l*(v-1),o+y,s+u*(v-1));let b=(i?.8:.35)*_*((i?.7:.83)-t.getX(r));t.setXYZ(r,t.getX(r)+b,t.getY(r)+b,t.getZ(r)+b)}for(let t=0;t<n;t++){let n=e.getX(t),r=e.getY(t),i=e.getZ(t);if(r<.794||r>.94||Math.abs(n)<.17||Math.abs(i-.012)>.083)continue;let a=Math.sign(n)*.233,o=.685+.315*z.smoothstep(r,.793,.901);e.setXYZ(t,a+o*(n-a),r,.012+o*(i-.012))}c.computeVertexNormals();let i=new Map,o=c.getAttribute(`normal`),l=new L,u=new L;for(let t=n;t<e.count;t++){let n=Math.round(1e4*e.getX(t))+1e4*(Math.round(1e4*e.getZ(t))+1e4*Math.round(1e4*e.getY(t))),r=i.get(n);r===void 0?i.set(n,t):(l.fromBufferAttribute(o,r).add(u.fromBufferAttribute(o,t)).normalize(),o.setXYZ(r,l.x,l.y,l.z),o.setXYZ(t,l.x,l.y,l.z))}}let e=new Uint8Array(c.getAttribute(`position`).count),t=0;a.forEach(({geometry:n},r)=>{let i=n.getAttribute(`position`).count;e.fill(r,t,t+i),t+=i}),c.setAttribute(`panel`,new E(e,1)),gr.set(s,c)}o.geometry=c,o.userData.dyes=i.map(e=>new P(t[e][0])),o.material=vr(n,i.map(e=>t[e]),r);for(let e of a.slice(1))e.removeFromParent()}i([`Coat`,`Facing`,`Breeches`]),i([`Boots`]),t.Hands[1]===`hide`?(i([`Face`]),i([`Hands`])):i([`Face`,`Hands`])}function vr(e,t,n){let[,r,i]=t[0],a=[],o=[];for(let e=0;e<3;e++){let[r,,i,s]=t[e]??t[0];a.push(new P(r)),o.push(new L(n,i,s))}let s=![`wool`,`hide`].includes(r),c=new D({vertexColors:!s&&i<9,side:2,map:e[r],roughness:s?.79:.94,normalMap:e[s?`skinN`:r+`-NR`],roughnessMap:e[s?`skinR`:r+`-NR`]});if(c.normalScale.setScalar(s?.49:.67),c.customProgramCacheKey=()=>s?`skin`:`woven`,c.onBeforeCompile=t=>{Object.assign(t.uniforms,{dyes:{value:a},conditions:{value:o},grit:{value:e.earth},nap:{value:e[r+`-H`]??e.skinR}}),t.vertexShader=`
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
 diffuseColor.rgb*=vec3(.67,.857,.902);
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
 `)}}return c}function yr(e){let t={},n={},r={};e.updateMatrixWorld(!0);let i;e.traverse(e=>{e instanceof ge&&(i??=e.skeleton,e.skeleton=i,e.matrixAutoUpdate=!1);let a=e;a.isBone&&(t[e.name]=a,/^d[1-5][1-3][LR]$/.test(e.name)&&(e.matrixAutoUpdate=!1),n[e.name]=e.getWorldQuaternion(new B),r[e.name]=e.parent.getWorldQuaternion(new B).invert())});let a=new w,o=new B;function s(e,i,s=0,c=0){o.setFromEuler(a.set(i,s,c,`YXZ`));let l=t[e];l.quaternion.copy(r[e]).multiply(o).multiply(n[e]),l.matrixAutoUpdate||l.updateMatrix()}function c(e,n){t[e].attach(n)}return{bones:t,turn:s,attach:c}}var br=new D({vertexColors:!0,roughness:.86,side:2}),xr=new D({vertexColors:!0,metalness:.26,roughness:.63});function Sr(e,t,n){let r=new qn,i=U(718+e),a=[3351323,4206371,4932670,2432024][e%4];for(let t of[-1,1]){if(r.oval([t*.0294,1.6355,.1288],[.0144,.0142,.0147],12364448,0),r.oval([t*.0296,1.634,.1425],[.0061,.0061,.0015],3681566,0),r.oval([t*.0296,1.634,.1439],[.003,.003,6e-4],1446673,0),r.oval([t*.031,1.635,.1444],[76e-5,68e-5,25e-5],13560059,3),(e%3!=1||e===4)&&e!==8)for(let e=0;e<(n?265:30);e++){let n=i(),a=5e-4+.025*n,o=1.584-.014*n*n-.007*i(),s=.159-.013*n*n,c=.002+(.012-.01*n*n)*i();r.line([[t*a,o,s-.003],[t*(a+.002),o-.002,s+.002],[t*(a+.004),o-c*.76,s+4e-4-.005*n],[t*(a+.004+.008*i()),o-c-.003*n,s-.003-.014*n]],25e-5+29e-5*i(),[5255969,7424307,3679775,8606520][e%4],1,.04,4)}if(e===0)for(let e=0;e<76;e++){let e=i(),n=.017+.027*e,a=1.631+.0015*Math.cos(e*6.28)-e*6e-4,o=.1447-.004*(e-.5)**2;r.line([[n*t,a,o-.002],[(n+8e-4)*t,a-8e-4,o+8e-4],[(n+.002)*t,a-.002-i()*.001,o+.002]],16e-5,6898488,1,.045,2)}let o=n?18:9;for(let e=0;e<o;e++){let s=(e+i())/o,c=.075+.033*s,l=.076-.006*s*s,u=.013+.023*(1-s)+.006*Math.sin(8*s)+i()*.016;for(let e=0;e<(n?9:4);e++){let n=(i()-.5)*.006,o=u+.017*i(),d=.009+.009*s+.011*i();r.line([[(l-.006)*t,1.684,c+n],[(l+n)*t,1.661,c+.006],[(l+.003+n)*t,1.665-o*.55,c+.002+n],[(l+n)*t,1.661-o*.86,c-d*.54+n],[(l-.006)*t,1.663-o,c-d+n]],44e-5+52e-5*i(),e%3?a:7820350,1,.035,7)}}for(let e=0;e<(n?94:26);e++){let n=i(),a=.009+n*.039,o=1.648+.004*Math.sin(3.4*n)+.004*i(),s=.1555-.018*n*n*n;r.line([[a*t,o,s-.003],[t*(a+.003),o+.001,s],[t*(a+.006),o+8e-4,s-.001]],39e-5,e%2?6636339:7951673,1,.07,3)}for(let e=0;e<(n?280:55);e++){let n=i(),a=1.09+n*2.07,o=.029+.032*n+.018*i(),s=Math.sin(a)*.081*t,c=.058+Math.cos(a)*.112;r.line([[s*.84,1.702,c],[s,1.674,c+.002],[s*1.026,1.687-.61*o,c-.013],[s*.943,1.686-o,c-.031]],43e-5+i()*78e-5,[2365460,3878176,2432280,5456177][e%4],1,.03,5)}}if(t===`bare`){r.rows(22,64,!0,(e,t)=>{let n=Math.PI*t/32,i=(1.86-.56*Math.cos(n)+.04*Math.sin(17*n))*(1-e/22),o=Math.sin(i)*Math.sin(n),s=Math.sin(i)*Math.cos(n),c=1+.018*Math.cos(16*n+i*3)+.02*Math.sin(23*n-i*4);r.vertex([.083*o*c,1.666+.091*Math.cos(i),.048+.107*s*c],[o,Math.cos(i),s],a,1,.62+.11*Math.sin(16*n+i*3))});for(let e=0;e<(n?690:315);e++){let t=i()*Math.PI*2,n=.019+.032*i(),o=Math.sin(t),s=Math.cos(t);r.line([[-.034*i(),1.73,.037],[.048*o,1.75+.012*i(),.052+.069*s],[.079*o,1.699+.023*i(),.054+.109*s],[.068*o+.017*s,1.7-n*(.82-.52*s),.054+.106*s]],.0011+i()*.0013,[a,3155227,4338467][e%3],1,.035,8)}}else if(t===`shako`)r.add(Cr().translate(0,1.666,.053),2367259,0),r.oval([0,1.739,.174],[.032,.039,.004],9663821,3);else{let e=(e,t,n)=>[Math.sin(e)*t-.017*(n-1.673),n+.006*Math.cos(2*e+.9),.053+Math.cos(e)*t*1.18],t=[[.078,1.667],[.088,1.67],[.089,1.673],[.09,1.703],[.092,1.706],[.109,1.712],[.123,1.739],[.122,1.746],[.11,1.75],[.088,1.746],[.069,1.748],[.001,1.758]];r.rows(t.length,80,!0,(n,i)=>{let a=i*Math.PI/40,[o,s]=t[n],c=n>4?Math.min(1,o*15):.22,l=e(a,o+c*(.003*Math.sin(7*a)+.002*Math.cos(11*a)),s);l[0]-=.016*c,l[1]+=c*(.009*Math.sin(a)+.002*Math.sin(9*a)),r.vertex(l,[Math.sin(a),+(n>7),Math.cos(a)],n===4?7874592:n<4?3221799:3158317,0)});for(let n of[1,4,7]){let i=[];for(let r=0;r<=88;r++){let a=r*Math.PI/44,[o,s]=t[n],c=n>4?1:.22,l=e(a,o+8e-4+c*(.003*Math.sin(7*a)+.002*Math.cos(11*a)),s);l[0]-=.016*c,l[1]+=c*(.009*Math.sin(a)+.002*Math.sin(9*a)),i.push(l)}r.line(i,n===4?.0017:.0011,n===4?8925995:4470572,0,1,88)}}let o=r.finish();return o.computeVertexNormals(),new j(o,br)}function Cr(){let e=new l;return e.cyl(.096,.122,.2,2432794,[0,.1,0],void 0,30),e.cyl(.124,.124,.016,2169624,[0,.204,0],void 0,30),e.cyl(.1,.098,.022,3286816,[0,.012,0],void 0,30),e.put(new g(1,22,9).scale(.088,.005,.063),2301209,[0,.004,.078],[.21,0,0]),e.ball(.023,8598823,[0,.219,.102],1.3),e.stick([0,.226,.1],[0,.343,.069],.019,.014,2301982,9),e.done().scale(1,1,1.1)}function wr(e,t,n,r,i){let a=t<=3&&!Wn||t===8,o=t===8,s=o?`light`:[`aksel`,`light`,`beard`][t%3],c=e.person(a),l=yr(c),{attach:u}=l,d={Face:[t===4?14923406:16771818,s,1,.78],Hands:o?[9723446,`hide`,14,.28]:[15850188,s,1,.93],Coat:[r,`wool`,3.5,.85],Facing:[o?2500642:10299680,`wool`,3,.6],Breeches:[i,`wool`,3,1.14],Boots:[3680802,`hide`,2.4,.87]};c.traverse(e=>{if(e instanceof ge&&(e.boundingSphere=new T(new L(0,.92,.07),1.17),e.name===`Face`&&t!==0)){e.geometry=e.geometry.clone();let n=e.geometry.getAttribute(`position`);for(let e=0;e<n.count;e++){let r=n.getX(e),i=n.getY(e),a=n.getZ(e),o=Math.exp(-(((i-1.56)*21)**2)),s=Math.max(0,a-.149);n.setXYZ(e,r*(1+.13*o*Math.cos(3*t)),i+.005*o*Math.sin(2*t),a+s*.32*Math.sin(4*t))}e.geometry.computeVertexNormals()}}),_r(c,d,e.maps,.26+t*.159),u(`skull`,Sr(t,n,a));let f=new qn;for(let e of[-1,1]){if(f.line([[.084*e,1.424,.043],[.139*e,1.423,.043],[.21*e,1.41,.04]],.0016,11623235,0,1,12),o){f.oval([.183*e,1.433,.009],[.068,.017,.057],8609842,3);for(let t=0;t<38;t++){let n=t*.109-2.05,r=e*(.183+.061*Math.cos(n)),i=.009+.056*Math.sin(n);f.line([[r,1.438,i],[r+e*.008,1.427,i],[r+e*.015,1.388+.005*Math.sin(t),i]],.0027,t%3==1?11831884:8480316,3,.88,5)}}f.oval([.096*e,1.44,.007],[.009,.004,.009],9990475,3);for(let t=0;t<4;t++){let n=1.393-t*.056,r=[.111,.129,.137,.126][t];f.oval([.052*e,n,r],[.009,.009,.0055],10319440,3)}f.line([[0,1.468,.097],[e*.036,1.476,.091],[e*.067,1.479,.072],[e*.084,1.48,.032]],.0023,8727587,0,1,22)}return u(`chest`,new j(f.finish(),xr)),{man:c,...l}}function Tr(e,t){e.updateMatrixWorld(!0);let n=e.getObjectByName(`Boots`),r=n.geometry.getAttribute(`position`),i=new L,a={L:1/0,R:1/0};for(let e=0;e<r.count;e++){if(r.getY(e)>.08)continue;let t=r.getX(e)<0?`R`:`L`;n.getVertexPosition(e,i).applyMatrix4(n.matrixWorld),a[t]=Math.min(a[t],i.y-J(i.x,i.z))}for(let e of[`L`,`R`])for(let n of[`shin`,`foot`]){let r=t[n+e];r.getWorldPosition(i),i.y-=(a[e]+.002)*.5,r.position.copy(r.parent.worldToLocal(i))}}var Er=3483937,Dr=6571313,Or=4007964;function kr(e){let t=new l,n=e?4.65:2*Math.PI;for(let n=0;n<12;n++){let r=n*Math.PI/6,i=e&&r>4.65?.26-.13*Math.sin(n):.516;t.stick([0,0,0],[i*Math.cos(r),i*Math.sin(r),0],.022,.014,n%2?Dr:7952697,8)}return t.arc(.514,.04,Dr,[0,0,0],void 0,n,8,58),t.arc(.55,.014,Er,[0,0,0],void 0,n,7,58),t.stick([0,0,-.11],[0,0,.125],.093,.083,Dr,16),t.ring(.083,.009,Er,[0,0,.105]),t.stick([0,0,.12],[0,0,.158],.041,.044,Er,14),t.done()}function Ar(){let e=new l;e.put(new m(.338,.166,.317,4,.026),5717548,[0,.091,0]),e.put(new m(.343,.051,.301,3,.017),7098939,[0,.16,.016]),e.stick([-.218,.125,-.17],[.218,.125,-.17],.068,.069,8417370,18);for(let t of[-1,1]){let n=.11*t;e.box(.032,.008,.34,Or,[n,.186,.008]),e.box(.032,.145,.008,Or,[n,.113,.167]),e.stick([n-.013,.125,-.17],[n+.013,.125,-.17],.071,.071,Or,20),e.box(.041,.027,.011,10188872,[n,.107,.174]),e.box(.027,.016,.013,Or,[n,.107,.176]),e.arc(.097,.009,Or,[n,.015,.22],[Math.PI/2,0,0],Math.PI,5,20)}return e.done()}var jr=[[1.78,.11,-.46],[1.81,-4.02,.75],[-2.25,-.74,1.18]],Mr=[[1.405,.375,.42],[2.78,-3.85,-1.06],[-.14,-1.04,-.54]],Nr=[[2.46,-.43,.565],...jr.map(([e,t])=>[e,t,.29]),...Mr.map(([e,t])=>[e,t,.15])];function Pr(e,t){let n=new l;nr(n,kr,Ar);let r=kr(!0).rotateZ(.79).rotateX(-1.24).rotateY(-.64);r.computeBoundingBox(),n.painted(r.translate(2.46,q(2.46,-.43)-r.boundingBox.min.y-.007,-.43));for(let[e,t,r]of jr)n.painted(Ar().rotateY(r).translate(e,q(e,t),t));for(let[e,t,r]of Mr){let i=Cr().rotateX(-1.64).rotateY(r);i.computeBoundingBox(),n.painted(i.translate(e,q(e,t)-i.boundingBox.min.y-.01,t))}for(let e=0;e<6;e++){let t=2.55+.046*e,r=-.097+.038*e;n.stick([t,.006,r],[t+.044,.026,r+.084],.013,.002,Dr,5)}let i=new D({vertexColors:!0,roughness:.83});i.onBeforeCompile=e=>{e.uniforms.mud={value:t.earth},e.vertexShader=`varying vec3 vP;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vP=position;`),e.fragmentShader=`varying vec3 vP;uniform sampler2D mud;
`+e.fragmentShader.replace(`#include <color_fragment>`,`
 #include <color_fragment>
 float soil=texture2D(mud,vP.xz*2.+vP.y).r;
 diffuseColor.rgb*=(.54+.9*soil)*(.51+.49*smoothstep(.01,.145,vP.y));`)};let a=new j(n.done(),i);e.add(a);let o=ke(a.geometry,2);return e=>{a.visible=o(e)}}function Fr(){let e=new l;for(let t=0;t<5;t++)e.box(.89,.028,.385,Dr,[0,.668,(t-2)*.39]);for(let t of[-1,1]){e.box(.067,.072,4.42,Dr,[t*.346,.859,-1.29],[.162,0,0]);for(let n of[-2.28,-2.81])e.stick([t*.344,.65-.164*n,n],[t*.29,1.196,n],.019,.022,Or,8),e.box(.079,.086,.047,Or,[t*.346,.65-.164*n,n],[.162,0,0]);for(let n=0;n<3;n++)e.box(.052,.12,1.98,Dr,[t*(.451+n*.042),.721+n*.147,0]);for(let n of[-.78,.73])e.box(.072,.635,.072,Or,[t*.507,.861,n],[0,0,-t*.28]);e.stick([-.688,.55,.68*t],[.688,.55,.68*t],.062,.062,Er,8),e.box(1.02,.345,.04,Dr,[0,.848,t*.968])}for(let t=0;t<6;t++)e.stick([-.312,.98+t*.057,-.45],[.31,1.01+t*.037,-.35],.161,.163,6181186,8);for(let t of[-1,1])for(let n of[-.78,.73])e.ball(.024,Er,[t*.589,1.018,n]);return Jn(e,new m(.874,.8,.81,8,.12),Or),e.done()}function Ir(e,t,n,r){let i=Pr(e,n),a=-Math.atan2(1,.19),o={value:0};function s(n,r,i,a=!1){i===1&&!n.hasAttribute(`bend`)&&n.setAttribute(`bend`,new E(new Float32Array(n.attributes.position.count*3),3));let s=new fe;if(s.setAttribute(`position`,n.getAttribute(`position`)),i===1)for(let e of[`normal`,`bend`,`tint`])s.setAttribute(e,n.getAttribute(e));if(n.index&&s.setIndex(n.index),i===2)for(let e of[`normal`,`color`])s.setAttribute(e,n.getAttribute(e));s.setAttribute(`bone`,n.getAttribute(`bone`)??new E(new Uint8Array(s.attributes.position.count),1)),s.setAttribute(`part`,n.getAttribute(`part`)??new E(new Uint8Array(s.attributes.position.count),1));let c=new le(new Float32Array(r*2*12),12).setUsage(M);s.setAttribute(`anchor`,new ce(c,4,0)),s.setAttribute(`bearing`,new ce(c,3,4)),s.setAttribute(`grade`,new ce(c,2,7)),s.setAttribute(`march`,new ce(c,3,9));let l=new y({uniforms:{...t,time:o},side:2,vertexColors:i===2,vertexShader:`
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
            portrait=vec4(position,float(b==2&&int(part+.5)==${V.skin}));
          #endif
          float pace=min(1.,march.y);
          vec3 p=position;
          int fabric=int(part+.5);
          dye=vec3(.138,.154,.139)*(.86+.19*sin(phase));
          if(fabric==${V.skin})dye=vec3(.32,.209,.143);
          if(fabric==${V.belts})dye=vec3(.324,.293,.234);
          if(fabric==${V.cuffs}||fabric==${V.collar})dye=vec3(.261,.081,.057);
          if(fabric==${V.trousers})dye=vec3(.207,.189,.165);
          if(fabric==${V.headgear}||fabric==${V.boots})dye=vec3(.065,.053,.047);
          if(fabric==${V.steel}||fabric==${V.metal})dye=vec3(.273,.245,.202);
          if(fabric==${V.pack}||fabric==${V.wood}||fabric==${V.hide})dye=vec3(.158,.104,.076);
          #if KIND == 0 || KIND == 1
            if(fabric==${V.skin}) dye*=vec3(.93,.89,.85)+vec3(.17,.15,.12)*cos(phase*.77);
            if(b==${H.head}){
              p.x*=1.+.087*sin(1.3*phase);
              p.z*=.953+.109*age;
              p.y-=.023*senior;
              if(fabric==${V.skin})dye*=mix(.88,1.14,fract(.713*phase));
              if(fabric==${V.hide})dye*=.66+senior*.69+fract(phase*.78)*.72;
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
            if (fabric==${V.flash}) p=vec3(0.,1.47,-.036);
            float limp=step(.867,fract(phase*1.836));
            float drag=limp*max(0.,cos(t));
            float sway=(.009+.022*age)*sin(t)*pace+.032*drag;
            p.y-=.041*drag*smoothstep(.21,1.,p.y);
            if(fabric==${V.pack}){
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
            if(b!=${H.head}) p.x*=width;
            float grime=.91+.19*sin(5.44*phase)+.08*sin(p.y*11.+phase);
            dye*=grime;
            if(fabric==${V.coat}) dye*=mix(vec3(.58,.81,.74),vec3(.98,.92,.84),age);
            if(fabric==${V.trousers}) dye*=.85+.41*smoothstep(.09,.69,p.y);
            if(fabric==${V.belts}) dye*=.79+.39*age;
            if(b==${H.musket}){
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
              if(b==${H.hhead} && fabric==${V.boots} && abs(p.y-1.758)<.028){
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
            if(fabric==${V.hide}){
              float bay=.82+.16*sin(phase*15.81);
              dye=vec3(.156,.096,.057)*bay*(1.-.69*tint.y)*(.52+.57*tint.x);
              dye*=.58+.42*smoothstep(.16,.96,p.y);
            }
            if(fabric==${V.coat}){
              // Draw in the waist. Keep the inset seam on each back panel.
              float cut=smoothstep(1.71,1.85,p.y)*(1.-smoothstep(2.05,2.16,p.y));
              float seam=abs(abs(p.x)-(.068+.09*(p.y-1.65)));
              p.x*=1.-.046*cut*detail;
              dye*=1.-.26*detail*cut*(1.-smoothstep(.002,.022,seam));
              float pleat=sin(73.*p.y+3.*sin(13.*p.z+7.*p.x)+6.*p.x);
              p+=normal*.003*pleat*detail;
              dye*=1.+.085*pleat*detail;
            }
            if(b==${H.tail}) p.x+=.083*sin(2.1*time+phase+3.*p.y)*max(0.,1.38-p.y);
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
            dye=pow(max(vec3(0.),color),vec3(.4545))*(1.+.256*sin(phase+3.*p.x));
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
        }`,defines:{KIND:i,COVER:+!!a},fragmentShader:Me+`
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
            float rim=pow(max(0.,1.-abs(dot(normal,normalize(pos-cameraPosition)))),3.);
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
            // Hemp takes diffuse skylight. Keep the load in the shade
            // of its own folds, with a dull edge to the seams.
            float high=smoothstep(1.,1.17,canvas.y);
            float valley=smoothstep(.89,1.43,canvas.y);
            float light=.54+.33*normal.y+.19*edge+.23*bright;
            cloth=mix(cloth,dye*light*vec3(1.,.95,.87),high);
            cloth*=mix(.65,.79,high)*(.78+.44*n(uv*26.)+thread*high)*(.89+.11*valley);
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
        }`}),u=new j(s,l);return u.frustumCulled=!1,e.add(u),{mesh:u,rows:c,count:0}}let c=s(Fr(),14,2),l=s(kr(!1).rotateY(Math.PI/2),56,3),u=s(ir(),7,1),d=s(rr(!1),Y.length,0),f=s(rr(!1,`near`),Y.length*4,0),p=s(rr(!1,`far`),Y.length*4,0),m=s(rr(!0,`near`),14,1),h=s(Se(`hero`,`kiver`),it.length+4,1,!0),g=[d,c,u,l,f,p,m,h],_=new fe;_.setIndex([0,1,2,2,1,3]),_.setAttribute(`position`,new O([-1,0,-1,1,0,-1,-1,0,1,1,0,1],3));let v=new le(new Float32Array((Y.length+44)*2*7),7).setUsage(M);_.setAttribute(`where`,new ce(v,3,0)),_.setAttribute(`floorData`,new ce(v,4,3));let b=new j(_,new y({transparent:!0,depthWrite:!1,side:2,vertexShader:`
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
 }`}));b.material.forceSinglePass=!0,b.frustumCulled=!1,b.renderOrder=-2,e.add(b);let x=new R,S=new oe,C=new T;function w(e,t,n,i,o=1,s=0,g=0,y){let b=Math.max(Math.abs(n-r.position.x),Math.abs(i-r.position.z));if(b>48&&e!==d&&e!==h)return;let x=e===d,w=b*Math.min(1,2.1/r.projectionMatrix.elements[5]);x&&b>32?e=w>32||b>84?p:f:x&&b>11&&(e=f),e===u&&b>11&&(e=m);let T=J(n,i)+g;if(C.center.set(n,T+(e===l?0:1),i),C.radius=e===c?3.65:e===l?.63:e===u||e===m?2.22:1.84,!S.intersectsSphere(C))return;let E=e.rows.array,D=e.count++*12;E[D]=n,E[D+1]=T,E[D+2]=i,E[D+3]=t,E[D+4]=Math.cos(a+s),E[D+5]=Math.sin(a+s),E[D+6]=o;let O=J(n+.5,i)-J(n-.5,i),k=J(n,i+.5)-J(n,i-.5);if(E[D+7]=O,E[D+8]=k,E[D+9]=y?.lag??0,E[D+10]=e===h?0:y?.pace??1,E[D+11]=y?.signal??0,e!==l&&b<48){let t=v.array,r=7*_.instanceCount++;t[r]=n,t[r+1]=T,t[r+2]=i,t[r+3]=O,t[r+4]=k,t[r+5]=x?.52:1.37,t[r+6]=e===c?.95:.43}}let D=Yn(t),k=new R().makeRotationY(a+Math.PI);return k.setPosition(466,J(466,W(466)+3.55)-.06,W(466)+3.55),e.add(D.mesh),(e,t,n)=>{o.value=e,r.updateMatrixWorld(),S.setFromProjectionMatrix(x.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse)),i(S);for(let e of g)e.count=0;_.instanceCount=0;let a=r.position.x;if(D.mesh.visible=Math.abs(a-466)<23,D.mesh.visible&&D.update(k,e*.94),Math.abs(a-466)<107&&w(h,44,466,W(466)+3.55,.983,Math.PI),a>933&&(w(h,53,1053.5,W(1053.5)+5.39,1.021,.7),w(h,54,1060,W(1060)-4.61,.958,-.12),w(h,55,1067,W(1067)+3.42,1,.06)),n&&a>536){for(let[t,r]of n.fast.entries())w(d,153+t,r.x,W(r.x)+r.d,1.012+t*.019,.024,0,{side:0,angle:0,lag:(r.x-635+t*4.7)/.83-e,pace:r.x>=943-t*4.7?0:1,signal:0});a>895&&n.carts.forEach(({x:e,d:t,motion:n},r)=>{let i=W(e)+t,a=r+13;w(c,a,e,i,1,0,0,n),w(u,a,e+2.46,i-.4674,1,0,0,n);for(let t=0;t<4;t++){let r=t<2?-.66:.66,o=t%2?-.66:.66;w(l,a*4+t,e+r+.19*o,i+o-.19*r,1,0,.55,n)}})}a<196&&it.forEach(([e,t,n],r)=>w(h,27+r,e,t,.973+.016*r,n));for(let n=0;n<Y.length;n++){let r=Y[n],i=t?.[n],o=Kt(n,Et(r.x+.83*(e+(i?.lag??0)),a),e+(i?.lag??0)),s=a<36?49:134,c=s===49?52:156;for(let t=o-c;t<=o+c;t+=52){if(Math.abs(t-a)>s||!Dt(n,t,e+(i?.lag??0)))continue;let o=r.turn+.087*Math.sin(1.15*e+n)+(i?.angle??0);w(d,n+59*Math.round((t-r.x-.83*(e+(i?.lag??0)))/52),t,-19.52-.19*t+r.z+Ze(t,-3.24+r.z)+(i?.side??0),r.h,o,0,i)}}for(let n=0;n<4;n++){let r=t?.[Y.length+n],i=r?.angle??0,o=Et(.83*(e+(r?.lag??0))-.32+n*13,a),s=It(i),d=Lt(i);for(let t=o-52;t<=o+53;t+=52){if(!Dt(Y.length+n,t,e+(r?.lag??0)))continue;let a=-16.28-.19*t+(r?.side??0);w(c,n,t,a,1,i,0,r),w(u,n,t+2.46*s,a+2.46*d,1,i,0,r);for(let e=0;e<4;e++){let o=e<2?-.66:.66,c=e%2?-.66:.66;w(l,n*4+e,t+s*o-d*c,a+d*o+s*c,1,i,.55,r)}}}b.visible=_.instanceCount>0,b.visible&&(v.needsUpdate=!0);for(let e of g)e.mesh.geometry.instanceCount=e.count,e.mesh.visible=e.count>0,e.count&&(e.rows.needsUpdate=!0);return S}}function Lr(e,t){let n=new N(3.8,6).translate(0,3,0),r=new y({uniforms:e,transparent:!0,depthWrite:!1,vertexShader:`
 varying vec3 pos;
 varying vec2 v;
 varying float seed;
 void main(){
 vec3 p=instanceMatrix[3].xyz;
 vec3 side=normalize(cross(vec3(0.,1.,0.),cameraPosition-p));
 pos=p+position.y*vec3(0.,1.,0.)+side*position.x;
 v=position.xy;seed=p.x*2.49;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,fragmentShader:Me+`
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
 }`}),i=new ae(n,r,t.length);return t.forEach(([e,t],n)=>i.setMatrixAt(n,new R().makeTranslation(e,yt(e,t),t))),i}function Rr(e,t){let n=new qn,r=new qn;n.oval([0,.023,0],[.013,.062,.013],7815463,2),n.line([[0,-.023,0],[0,-.041,0]],.011,13144657,3,.77),n.line([[0,-.04,0],[0,-.091,0]],.0032,13289133,3,.12);for(let e of[0,-.018,.018])r.line([[-.047,-.008,e],[0,0,e],[.101,-.008,e],[.205,0,e],[.288,-.02,e],[.317,-.112,e],[.279,-.156,e],[.226,-.109,e],[.238,-.046,e]],e?.0014:.021,e?10052675:5647895,2,1,56,e?void 0:[0,0,1]);for(let e=0;e<4;e++)r.oval([.034*e,.005-e*.0025,0],[.0033,.001,.0033],1905164,2);for(let e of[-1,1])r.line([[.265,.002,e*.027],[.285,-.005,e*.027],[.304,-.023,e*.027]],.003,11370052,3),r.line([[.285+e*.02,-.009-e*.011,-.027],[.285+e*.02,-.009-e*.011,.027]],.003,11370052,3);let i=new D({vertexColors:!0,side:2}),a=new j(n.finish(),i),o=new j(r.finish(),i);e.add(a,o);let s=new L,c=new L,l=new L,u=new L(1,0,0);function d(n,r){t[`hand`+r].updateWorldMatrix(!0,!0),n.setFromMatrixPosition(t[`d31`+r].matrixWorld),n.lerp(l.setFromMatrixPosition(t[`d23`+r].matrixWorld),.52),e.worldToLocal(n),n.z-=r===`R`?.031:.024,r===`R`&&(n.x+=.027),n.y+=r===`R`?-.006:.012}return()=>{d(s,`L`),d(c,`R`),a.position.copy(c),o.position.set(c.x,s.y,c.z),s.sub(o.position),o.scale.x=s.length()/.205,o.quaternion.setFromUnitVectors(u,s.normalize())}}function zr(e){let t=new D({vertexColors:!0,side:2,roughness:.91});return t.onBeforeCompile=t=>{t.uniforms.clock=e.time,t.vertexShader=`uniform float clock; attribute vec2 breath;
`+t.vertexShader.replace(`#include <begin_vertex>`,`
 #include <begin_vertex>
 transformed.x += breath.x*.017*sin(clock*.73+breath.y);
 transformed.z += breath.x*.014*sin(1.72*clock+breath.y);
 `)},t}function Br(e){let t=new se;e.updateMatrixWorld(!0);let n=0,r=0;e.traverse(e=>{e instanceof j&&(n+=e.geometry.attributes.position.count,r+=e.geometry.index?.count??e.geometry.attributes.position.count)});let i=new Float32Array(n*3),a=new Float32Array(i.length),o=new Uint32Array(r),s=0,c=0,l=new L,u=new R,d=e.matrixWorld.clone().invert(),f=new P(12026985);e.traverse(e=>{if(!(e instanceof j))return;let t=e.geometry,n=t.attributes.panel,r=t.attributes.color;u.multiplyMatrices(d,e.matrixWorld);let p=e.userData.dyes,m=e.material.color,h=t.attributes.position.count,g=new Map,_=e.name===`Face`?52:p?29:49,v=new Uint32Array(h);for(let t=0;t<h;t++){e.getVertexPosition(t,l).applyMatrix4(u);let o=n?.getX(t)??0,c=Math.round(l.x*_)+2048*(Math.round(l.y*_)+2048*(Math.round(l.z*_)+2048*o)),d=g.get(c);if(d!==void 0){v[t]=d;continue}let h=s/3;g.set(c,h),v[t]=h;let y=e.name===`Face`?f:p?.[o]??m,b=p?.52+.22*Math.min(1,l.y):1;i[s]=l.x,i[s+1]=l.y,i[s+2]=l.z,a[s++]=y.r*b*(r?.getX(t)??1),a[s++]=y.g*b*(r?.getY(t)??.85),a[s++]=y.b*b*(r?.getZ(t)??.76)}let y=t.index?.count??h,b=e=>v[t.index?.getX(e)??e];for(let e=0;e<y;e+=3){let t=b(e),n=b(e+1),r=b(e+2);t!==n&&t!==r&&n!==r&&(o[c++]=t,o[c++]=n,o[c++]=r)}}),t.setAttribute(`position`,new E(i.slice(0,s),3)),t.setAttribute(`color`,new E(a.slice(0,s),3)),t.setIndex(new E(o.slice(0,c),1)),t.computeVertexNormals();let p=new E(new Float32Array(s/3*2),2),m=e.position.x*1.4+e.position.z*.8;for(let e=0;e<p.count;e++)p.setXY(e,Math.max(0,i[e*3+1]-.73),m);return t.setAttribute(`breath`,p),t.applyMatrix4(e.matrixWorld),t}function Vr(e,t,n){let r=p(n),i=new j(r,[zr(t)]);r.addGroup(0,r.index.count,0);let a=n.map(e=>e.index.count),o=a.map(()=>!0);i.name=`camp-distance`,e.add(i);let s=!1;return{show(e,t){t!==o[e]&&(s=!0,o[e]=t)},update(){if(!s)return;r.clearGroups();let e=0,t=0;for(let n=0;n<a.length;n++)t+=a[n],o[n]?o[n+1]||r.addGroup(e,t-e,0):e=t;i.visible=r.groups.length>0,s=!1}}}function Hr(e,t,n){let r=t===`L`?1:-1,i=r===n,a=i?-.227:.064;e(`thigh`+t,a,r*.16,i?r*.18:-r*.06),e(`shin`+t,i?.305:.025),e(`foot`+t,-a-(i?.305:.025),.083*r,i?-r*.18:r*.06)}function Ur(e,t,n,r,i){let a=[],o=nn.map(([r,o,c,u,d,f,p,m,h],g)=>{let{man:_,turn:v,bones:y,attach:b}=wr(t,g,p,m,h),S=n[r];_.name=S?.id??r,S&&(_.userData.figure={...S,at:[o,c],height:d});let C=r===`asleep`||r===`mend`,w=r===`watch`,T=r===`shoulder`||r===`listen`,E=[.169,.41,.037,.29,.067,.15,.071,.85][g],O=d/1.745;C&&(y.pelvis.position.y-=.403);let k=new l;if(w||T){for(let e of[-1,1]){let t=new qn;t.line([[e*.147,.971,.074],[e*.086,1.08,.114],[0,1.21,.146],[-e*.087,1.358,.131],[-e*.117,1.414,.097],[-e*.122,1.451,.004],[-e*.108,1.422,-.097],[.001,1.22,-.146],[e*.147,.989,-.071]],.028,11245685,2,1,48,[1,.36*e,0]),k.painted(t.finish().deleteAttribute(`kind`))}k.painted(be[`field-pouch`](0).rotateX(-Math.PI/2).rotateZ(Math.PI).translate(0,.982,-.155)),T&&k.painted(be[`field-musket`](1).rotateZ(1.22).rotateY(.24).translate(-.25,1.24,-.098)),T&&k.bevel(.31,.334,.144,.018,5060905,[0,1.23,-.211]),b(`chest`,new j(k.done(),new D({vertexColors:!0,side:2})))}let A=new x,M=w?new j(be[`field-musket`](1).translate(.057,-.022,-.017),new D({vertexColors:!0})):void 0;M&&(A.position.set(-.214,.716,.039),b(`handR`,A),_.add(M));let N=r===`mend`?Rr(_,y):void 0,P=g%2?-1:1;for(let e of[`L`,`R`]){let t=e===`L`?1:-1;C?(v(`thigh`+e,-1.49,t*(.16+g*.026)),v(`shin`+e,1.51+t*.094,0,t*.04),v(`foot`+e,-.02-t*.094)):Hr(v,e,P);for(let n=1;n<=5;n++)for(let i=1;i<=3;i++)v(`d`+n+i+e,0,0,-t*(n===1?.072:(r===`mend`?t<0?.79:.64:w?.61:.19)+.05*n))}_.position.set(o,q(o,c),c),_.rotation.y=u,_.scale.set(O*f,O,O),Tr(_,y);function ee(e,t){let n=t?.people[g],i=n?.value??0,a=(n?.turn??0)*i,o=r===`stoop`?.73*i:r===`mend`?.15*i:0,s=r===`listen`?i:0,c=Math.sin((1.67+g*.065)*e+g*2.41),l=Math.sin(e*.52+g);v(`spine`,(E-o)*.55,.16*a,C?0:(w?.016:.064)*P),v(`chest`,(E-o)*.45+.013*c,.015+g*.007+.206*a,C?.02:(w?-.004:-.028)*P),v(`neck`,(g===1?.19:.074)-.132*i,.147*a,.03+.12*s);let u=r===`call`||w?.52*Math.sin(e*.78+g):.13*l;v(`skull`,g===0?.084+Math.sin(e*.6)*.032:[0,-.021,-.11,.195,-.023,-.065,-.17,.01][g]+.017*c-i*(w?.09:r===`call`?.045:.164),g===0?.17:u*(1-i)+.54*a,g===0?.128:l*.065);let d=g===0?1:z.smoothstep(Math.sin(e*1.27+g*7),.993,1);for(let t of[`L`,`R`]){let n=t===`L`?1:-1;v(`lid`+t,.59*d),v(`rim`+t,-.18*d);let a=.1,o=-.31,s=.025,u=.07;if(C&&(a=-.37,o=-1.28,s=.055,u=.54),r===`warm`&&(a=-.47+n*.038,o=-.92+.14*c,s=.06,u=.38),w&&n===-1&&(a=-.23+.27*i,o=-.516-.86*i,s=.27-.24*i,u=.14+.3*i),r===`mend`){let t=Math.sin(4.25*e+.5*l)*(1-i);a=-.59,o=n<0?-1.595+.058*t:-1.34,u=n<0?.49:.42}r===`call`&&n===-1&&(a=-1.12,o=-1.51+l*.12,u=.54),T&&n===-1&&(a=-.08,o=-1.76,u=.34),r===`stoop`&&(a=-1.04+.94*i,o=-.56+.105*i,u=.37),r===`mend`&&(o+=.08*i),r===`warm`&&(a+=.25*i,s-=.115*i),r===`call`&&n===-1&&(a+=.42*i,o+=.32*i),r===`shoulder`&&n===1&&(o-=.59*i,s+=.16*i),v(`upper`+t,a+.025*c,n*.065,n*s),v(`arm`+t,o,-n*u),v(`hand`+t,.11,-n*.16,-n*.12)}N?.(),M&&(A.getWorldPosition(M.position),_.worldToLocal(M.position),M.rotation.set(-.04-.16*i,.18,2.07-.55*i,`YXZ`))}ee(2);let F=Br(_);_.matrixAutoUpdate=!1;for(let e of[`L`,`R`])for(let t of[`thigh`,`shin`,`foot`])y[t+e].matrixAutoUpdate=!1;F.computeBoundingBox();let te=F.boundingBox.clone().expandByScalar(T||w?.46:.2);return a.push(F),(t,n,a,o)=>{let c=i.projectionMatrix.elements,l=Math.min(6.65,1.55*d*Math.max(c[5],c[0])+(o?.people[g].value??0)*3.4),u=r===`call`?5.62:l,f=a||i.position.distanceToSquared(_.position)<u*u,p=a||i.position.x<160&&n.intersectsBox(te);f&&p?(_.parent||e.add(_),ee(t,o)):_.parent&&_.removeFromParent(),s.show(g,a||p&&!f)}}),s=Vr(e,r,a);return a.length=0,(e,t,n=!1,r)=>{for(let i of o)i(e,t,n,r);s.update()}}function Wr(e,t,n){let i=new l;r(i);let a=i.parts.shift(),o=U(817);for(let e=0;e<85;e++){let t=2.4*e,n=.11+.61*o()**2,r=.009+.026*o();i.put(new C(r).scale(1,.5,.81),n<.36&&o()<.6?14106636:o()<.38?7694688:2497559,[n*Math.cos(t),.022+r*.3+Math.max(0,.052-.12*n),n*Math.sin(t)],[t,e,.2])}let s=i.done();for(let r of[!0,!1]){let i=n.map(([e,t],n)=>{let i=(r?a:s).clone().rotateY(n*2.4),o=i.attributes.position,c=new Float32Array(o.count);for(let n=0;n<o.count;n++){let i=o.getX(n),a=o.getZ(n);c[n]=Math.hypot(i,a);let s=r?.006+Math.max(0,o.getY(n)-.015):o.getY(n);o.setXYZ(n,i+e,yt(i+e,a+t)+s,a+t)}return i.setAttribute(`radius`,new E(c,1)),i}),o=new j(p(i),new y({uniforms:t,vertexColors:!0,side:2,transparent:r,depthWrite:!r,defines:{ASH:Number(r)},vertexShader:`
 attribute float radius;
 varying float r;
 varying vec3 pos, ash;
 void main(){
 pos=position;
 r=radius;
 ash=pow(max(vec3(0.),color),vec3(.4545));
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,fragmentShader:Me+`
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
 }`}));o.material.forceSinglePass=!0,o.renderOrder=r?-3:0,e.add(o)}}var Gr={text:`У костра`,evidence:`reconstruction`,provenance:[],basis:`Люди и их расположение — допущение. Образцы формы из сцен проекта указаны в карточке.`},Kr=[[2.8,-2],[5.4,-14],[.5,-25],[-6,-12],[14,-28],[18,-27],[7,-40]],qr={id:`courier`,at:[-.754,.724],space:`field`,dress:`guard-horse-officer-1812`,pose:`stand`,turn:-55,height:1.74,years:22,wears:{hat:`forage`,hands:`gloves`},note:Gr},Jr={asleep:{id:`sleep`,at:[1.98,-2.76],space:`field`,dress:`grenadier-1812`,pose:`sit`,turn:-128,height:1.67,years:34,wears:{hat:`forage`,kit:`off`},does:[{act:`doze`,note:Gr}],note:Gr},warm:{id:`belt`,at:[3.85,-2.15],space:`field`,dress:`grenadier-coat-1812`,pose:`work`,turn:75,height:1.72,years:25,wears:{hat:`bare`,kit:`off`},does:[{act:`warm`,note:Gr}],note:Gr},watch:{id:`watch`,at:[3.48,-4.66],space:`field`,dress:`grenadier-1812`,pose:`stand`,turn:130,height:1.81,years:44,note:Gr}};function Yr(e,t,n,r){let i=Ur(e,n,Jr,t,r),a=Ir(e,t,n.maps,r),o=new l;e.add(Lr(t,Kr)),Wr(e,t,Kr);let s=new I(16744742,5,6);s.position.set(2.8,.5,-2),e.add(s);let c=[Kr[3],Kr[1]].map(([t,n])=>{let r=new I(16746814,5,4.65);return r.position.set(t,q(t,n)+.5,n),e.add(r),r}),u=new l;u.stick([1.68,.218,-2.55],[2.2,.218,-2.94],.23,.237,5258544,40),u.stick([1.68,.218,-2.55],[1.669,.218,-2.543],.203,.203,10057045,36);let d=U(405);for(let e=0;e<27;e++){let t=e*2.4,n=.215+.008*Math.sin(e*13.5),r=.218+Math.sin(t)*n,i=Math.cos(t)*n*.6;u.stick([1.68+i,r,-2.55+1.34*i],[2.2+i,r,-2.94+1.34*i],.011,.016,e%2?3156256:4535075,7)}let f=new D({vertexColors:!0});f.onBeforeCompile=e=>{e.uniforms.wood={value:n.maps.bark},e.uniforms.woodNR={value:n.maps[`bark-NR`]},e.vertexShader=`varying vec3 logPos;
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
 `).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor=.49+.5*pores.b;`)};let p=new j(u.done().translate(-1.68,-.218,2.55),f);p.position.set(1.68,.218,-2.55);let m=p.clone();m.position.set(3.67,J(3.67,-13.16)+.209,-13.16),m.rotation.y=-1.31,m.rotation.z=Math.atan2(J(4.23,-12.72)-J(3.67,-13.16),.54),m.scale.setScalar(1.07),e.add(p,m);for(let e=0;e<156;e++){let t=d()*5-1.5,n=d()*5-2.64,r=.011+d()**3*.049;Math.hypot(t-2.8,n+2)<1||o.put(new ie(r).scale(1,.37,.93),e%2?4998199:3155747,[t,.004,n],[.1,t,.23])}for(let e=0;e<12;e++){let e=-1.14+.13*(d()-.5),t=2.99+.26*(d()-.5);o.stick([t,.048,e],[t+.62+d()*.34,.047,e+.31*(d()-.5)],.015,.008,4928033,6)}return o.painted(be[`field-musket`](0).rotateY(.91).translate(1.91,.009,.57)),o.painted(be[`field-pouch`](0).rotateY(-.72).translate(1.88,.002,.94)),e.add(new j(o.done(),new D({vertexColors:!0}))),(e,t=e,n=!1,r,o,l)=>{s.intensity=5.4+.62*Math.sin(11*e)+.32*Math.sin(19.8*e+.47),c[0].intensity=3.9+.5*Math.cos(9.3*e),c[1].intensity=6.6+.72*Math.sin(8.7*e),i(e,a(t,o,l),n,r)}}function Xr(e){let t=new R,n=new R,r=new L,i=new L,a=new L,o=new L,s=new L,c=new B,l=gn.map((l,u)=>{let d=[`root`,`upper`,`lower`,`pastern`,`hoof`].map(t=>e[t+l]),f=d.map(e=>e.matrixWorld.clone()),p=d[0].parent.matrixWorld.clone().invert(),m=f.map(e=>new L().setFromMatrixPosition(e)),h=m.map(e=>e.clone()),g=f.map(e=>e.clone()),_=m[0].distanceTo(m[1]),v=m[1].distanceTo(m[2]),y=m[2].distanceTo(m[3]),b=u<2;return e=>{if(!e){for(let e of d)e.matrixAutoUpdate=!0;return}let l=e.feet[u],[,x,S,C,w]=h;w.set(l.x,l.y+m[4].y-.001,l.z).applyMatrix4(t),C.copy(w),C.y+=(b?.124:.104)-l.lift*.043,C.z+=(b?.061:.066)-l.lift*(b?.166:.025);let T=h[0],E=C.z-(b?-.483:.672);T.copy(m[0]),b&&(T.z+=.128*E),a.subVectors(C,T);let D=v+y-(b?.001:.009),O=Math.max(.001,a.length());a.normalize();let k=Math.min(O,_+D-5e-4);T.addScaledVector(a,O-k);let A=(_*_+k*k-D*D)/(2*k*_),j=Math.min(Math.acos(Math.max(-1,Math.min(A,1))),b?.215+.29*l.lift:.246+.32*l.lift);o.set(0,-a.z,a.y).normalize(),x.copy(T).addScaledVector(a,_*Math.cos(j)).addScaledVector(o,(b?-1:1)*_*Math.sin(j)),a.subVectors(C,x);let M=Math.max(.001,a.length());a.normalize();let N=(M*M+v*v-y*y)/(2*M),P=Math.sqrt(Math.max(0,v*v-N*N));o.set(0,-a.z,a.y).normalize(),S.copy(x).addScaledVector(a,N).addScaledVector(o,b?P:-P);for(let e=0;e<d.length;e++){e<4?(r.subVectors(m[e+1],m[e]).normalize(),i.subVectors(h[e+1],h[e]).normalize(),c.setFromUnitVectors(r,i),n.makeRotationFromQuaternion(c)):(n.makeRotationY(l.yaw),l.lift&&n.multiply(g[e].makeRotationX(-.58*l.lift)),n.premultiply(t),n.setPosition(0,0,0)),s.copy(m[e]).applyMatrix4(n).negate().add(h[e]),g[e].multiplyMatrices(n.setPosition(s),f[e]);let a=d[e];a.matrixAutoUpdate=!1,e?a.matrix.copy(g[e-1]).invert():a.matrix.copy(p),a.matrix.multiply(g[e]),a.matrixWorldNeedsUpdate=!0}}}),u=!1;return(e,n)=>{if(n||u){u=!!n,t.copy(e).invert();for(let e of l)e(n)}}}var Zr=8669749,Qr=2169110,$r=4269853,ei=14064206,ti=12101783,ni=[...h,o([.042,1.665,-1.097],[.059,.11,.1],.028),o([.019,1.407,-1.387],[.05,.052,.079],.028),o([.024,1.438,-1.423],[.045,.049,.046],.023),o([.013,1.37,-1.342],[.037,.042,.045],.024)];function ri(e,t,r,i,o,s,c,l){let u=a(t,r,i,o,s,c,l),f=i[0][0]>0;for(let t of f?[1,-1]:[1])e.rows(u.length,s,!0,(i,a)=>{let{p:[o,s,c],n:[l,p,m]}=u[i][a],h=(.38+.62*n(-.04,.16,d(r,o+.16*l,s+.16*p,c+.16*m)))*(f?.26+.74*n(.32,.81,s):1);e.vertex([o*t,s,c],[l*t,p,m],Zr,0,h)})}function ii(e,t,n,r){let i=Math.sin(t*Math.PI),a=Math.max(0,-r),o=35e-5+Math.sqrt(1-t)*(.018+.021*t+.011*i);return[e*(.049+.037*t+.012*i-.014*t**5+n*o),1.846+.143*t+.005*i*n-.008*t**7,-1.018-.039*t+.008*i+o*(r*.71-.32*n)+.034*i*a**2-.009*i*n**4]}function ai(e){let t=U(50);for(let n of[-1,1]){e.rows(28,36,!0,(t,r)=>{let i=t/27,a=r/36*2*Math.PI,o=Math.sin(a),s=Math.cos(a),c=Math.sin(Math.PI*i),l=s<0&&Math.abs(o)<.81,u=s<0&&Math.abs(o)>.81,d=l?[n*o*.49,.08,-.9]:[n*(o+.26*s),.04+.46*i,s-.17*o];e.vertex(ii(n,i,o,s),d,u?9658944:l?9324598:4334877,5,l?.81-.5*c:.98-.46*i)});for(let t of[-1,0,1]){let r=[];for(let e=0;e<=16;e++){let i=e/16;r.push([n*(.078+.018*Math.sin(i*3.1)-.078*i*i),1.812+.083*Math.sin(i*1.53),-.996-.063*i+.009*t])}e.line(r,t?81e-5:.011,t?9463107:3481622,2,1,22,[0,0,1])}e.oval([n*.087,1.756,-1.172],[.017,.015,.023],2430217,4,n*.31,-.23),e.oval([n*.1,1.756,-1.176],[.005,.006,.014],591622,4,n*.31,-.23);for(let r of[-1,1]){let i=[];for(let e=0;e<=12;e++){let t=e/12,a=Math.sin(t*Math.PI);i.push([n*(.079+.018*a+.006*t),1.75+.009*t+r*(r>0?.013:.011)*a,-1.199+.051*t])}if(e.line(i,r>0?.0048:.0034,3482142,0,.69,22),r>0)for(let r=2;r<12;r++){let[a,o,s]=i[r];e.line([[a,o,s],[a+n*.006,o-.001,s-.001],[a+n*(.007+.006*t()),o+.002,s-.003]],64e-5,Qr,1,.09,4)}}e.oval([n*.102,1.76,-1.181],[.0024,.0021,.0052],13887220,7,n*.35),e.oval([n*.104,1.753,-1.177],[.0014,.0011,.0018],16758120,7),e.oval([n*.053,1.439,-1.449],[.014,.023,.017],1051916,2,n*.78,-.56),e.line([[n*.066,1.426,-1.425],[n*.067,1.445,-1.434],[n*.049,1.464,-1.456],[n*.035,1.451,-1.467],[n*.044,1.43,-1.464]],.006,4732978,0,.63,24),e.line([[n*.001,1.352,-1.411],[n*.041,1.361,-1.389],[n*.056,1.39,-1.351],[n*.05,1.425,-1.314]],.003,1445647,0,.6,18);for(let r=0;r<33;r++){let r=1.371+t()*.045,a=-1.436+t()*.06,o=n*i(ni,[0,r,a],1,0,0,.2);e.line([[o,r,a],[o+n*.01,r-.004,a-.007],[o+n*t()*.025,r-.014*t(),a-.02*t()]],26e-5,5782570,1,.12,4)}let r=[[n*.076,1.879,-1.036],[n*.095,1.802,-1.09],[n*.111,1.706,-1.136],[n*.094,1.626,-1.192],[n*.074,1.55,-1.26],[n*.075,1.478,-1.313]];e.line(r,.014,$r,2,.88,35,[0,1,-1]),e.line(r.map(([e,t,r])=>[e+n*.0028,t+.006,r-.007]),8e-4,10054468,2,.94,35);for(let[t,i,a]of[r[1],r[4],r[5]])e.oval([t+.004*n,i,a],[.003,.004,.004],ei,3);e.add(new ve(.03,.0043,10,36).rotateY(Math.PI/2).translate(n*.078,1.45,-1.312),ti,3),e.oval([n*.078,1.45,-1.312],[.006,.009,.009],ei,3),e.line([[n*.061,1.858,-1.046],[n*.106,1.753,-1.029],[n*.113,1.652,-1.048],[n*.081,1.548,-1.094],[0,1.524,-1.104]],.011,$r,2,1,26,[0,0,1]);for(let t of[-1,1]){let r=1.69+t*.016,i=-1.146+t*.01;e.line([[n*.115,r-.008,i+.013],[n*.115,r+.008,i-.013]],.0019,ei,3,1,3),e.line([[n*.115,1.674+t*.008,-1.156-t*.013],[n*.115,1.706+t*.008,-1.136-t*.013]],.0019,ei,3,1,3)}}for(let t of[.177,.7]){let n=u(ni,f,t,64,.2),r=n.at.map((e,t)=>[e[0]+n.out[t][0]*.007,e[1]+n.out[t][1]*.007,e[2]+n.out[t][2]*.007]);r.push(r[0]),e.line(r,.014,$r,2,1,80,n.along);for(let t of[-1,1])e.line(r.map(([e,r,i])=>[1.028*e,r+t*.01*n.along[1],i+t*.01*n.along[2]]),.0013,10121805,2,1,80)}}function oi(e){let r=U(1773),a=()=>[3089440,3746080,2826270,4469030][Math.floor(r()*4)],o=U(193);for(let t of[-1,1])for(let n=0;n<93;n++){let r=.14+.831*o(),i=n%2?-1:1,[a,s,c]=ii(t,r,i*.96,-.28);e.line([[a,s,c],[a+t*i*.002,s+.004,c-.001],[a+t*i*4e-4,s+.005+o()*.007,c+.002]],44e-5,n%5?5124386:12226652,5,.04,4)}e.rows(94,24,!1,(n,r)=>{let a=.03+.97*n/93,o=-.39+r/23*1.78,{p:l,y:u,z:d}=t(c,a),f=Math.sin(o),p=-Math.cos(o)*d,m=Math.cos(o)*u,h=Math.sin(95*a+3*o)+.52*Math.sin(158*a+5*o),g=i(s,l,f,p,m,.5)+.01+.0024*h-.026*((r/23-.5)*2)**4-.022*((n/93-.5)*2)**8;e.vertex([f*g,l[1]+p*g,l[2]+m*g],[f,p,m],3417890,1,.85+.15*h)});for(let o=0;o<52;o++){let l=.043+.957*(o+r())/52,u=o%11==1?-1:1,d=1.06+.79*r(),f=.18+.24*r(),p=r()*6,m=.017+.023*r(),h=a();for(let o=0;o<12;o++){let g=Math.min(.995,l+.042*(r()-.5)),_=d*(.82+.36*r()),v=m*(.71+.54*r()),y=p+r()*.94,b=[];for(let e=0;e<=9;e++){let a=e/9,{p:o,y:l,z:d}=t(c,Math.max(.012,g-a*f)),m=u*(-.26+a*_+.111*Math.sin(6*a+y)+.051*Math.sin(10*a+p)),h=Math.sin(m),x=-Math.cos(m)*d,S=Math.cos(m)*l,C=i(s,o,h,x,S,.5)+.018+.004*r()+v*Math.sin(3.58*a)-.037*(1-n(0,.21,a))+.019*a*a;b.push([h*C,o[1]+x*C-.036*a*a,o[2]+S*C+.024*a*Math.sin(a*6+y)])}e.line(b,o<5?.0059:.0011+.00132*r(),o%3?h:a(),1,.018,13,[0,.58,1])}}for(let t=0;t<63;t++){let t=(r()-.5)*.064,n=r(),i=1.891+.018*n;e.line([[t,1.848,-1.05],[t*.86,i,-1.005],[t+.008,i-.008,-.951],[t+.015,i-.027,-.91],[t+.038*n,1.803+.034*n,-.877]],.002+.0012*r(),a(),1,.041,8,[1,0,0])}for(let t=0;t<99;t++){let t=(r()-.5)*.095,n=r();e.line([[t,1.88,-1.005],[t-.018,1.888+n*.004,-1.09],[t*.86,1.864+n*.008,-1.155],[t*.68+.011,1.856-.099*n,-1.171-.08*n]],.0028,a(),1,.09,10),e.line([[t,1.37,.81],[t,1.35,.956],[t*1.67,1.07,1.034],[t*1.88,.73,1.028+n*.05],[t*.85,.22+.27*r(),.93+n*.18]],.012,a(),1,.16,16)}}function si(e){let t=(e,t,r)=>{let a=Math.sin(e),o=Math.cos(e),c=[0,1.185,t],l=i(s,c,a,o,0,.58)+r+.019*n(-.52,.08,o);return[l*a,c[1]+l*o,t]};e.rows(18,108,!0,(n,r)=>{let i=r*Math.PI/54,a=-.228+.076*n/17;e.vertex(t(i,a,.008+.003*Math.sin(n*.56)),[Math.sin(i),Math.cos(i),0],n===1||n===16?9462852:4466196,2)});for(let n of[-.227,-.154])e.line(Array.from({length:97},(e,r)=>t(r*Math.PI/48,n,.008)),.0038,4992795,2,1,98);e.rows(37,41,!1,(t,r)=>{let a=(t/36-.5)*.91,o=(r/40-.5)*3.49,c=Math.sin(o),l=Math.cos(o),u=[0,1.185,a],d=i(s,u,c,l,0,.56)+.021+.057*n(.24,.455,Math.abs(a))*n(.33,.9,Math.abs(c)),f=Math.min(t,36-t,r,40-r);e.vertex([c*d,u[1]+l*d,a],[c,l,0],f===1?11369800:f===2?8594460:2371884,6)}),e.rows(49,37,!1,(t,n)=>{let r=n/18-1,i=(t/48-.5)*.58,a=i/.29,o=.167+.042*a+.028*a*a,s=1.51+.057*a*a+.018*a;e.vertex([r*o,s-.085*r*r,i],[r,.88,-.58*a],n===1||n===35?10646338:6372134,2,.89+.09*a)});for(let t of[-1,1]){let n=[];e.rows(65,26,!0,(r,i)=>{let a=r/32-1,o=i*Math.PI/13,s=Math.cos(o),c=Math.sin(o),l=.215+.021*t,u=1.585+.043*t,d=l*a,f=u-.156*a*a,p=t*(.26-.083*a*a),m=.051-.014*a*a,h=[d+.017*s*a,f+m*s,p+.047*c+t*s*.014];e.vertex(h,[1.18*a*s,s,c],4269594,2,.82+.17*s),i===0&&n.push(h)}),e.line(n,.0038,9397568,2,1,64)}for(let t of[-1,1])e.rows(33,17,!1,(n,r)=>{let i=n/16-1,a=r/16,o=-.015+.238*i,s=.146+.037*i+.103*a-.022*a*a,c=1.476+.051*i*i+.022*i-.146*a*a;e.vertex([t*s,c,o],[t*a,.79-a*.56,i*.54],n===1||n===31?8409654:4270366,2)}),e.line([[t*.173,1.48,-.24],[t*.213,1.452,-.112],[t*.243,1.442,.083],[t*.206,1.509,.264]],.0062,8541246,2,1,28);let r=(t,r,i=-1)=>{let a=r*Math.PI/12,o=Math.cos(a),s=Math.sin(a),c=1-n(.011,.035,Math.abs(Math.abs(t)-.21)),l=i<0?0:i===0||i===12?-.005:.004+.0014*Math.sin(Math.PI*i/3)**2,u=.079-.004*c+l,d=.77+.1*Math.sin(9*a+10*t)+.056*Math.sin(21*a-6*t)-.18*c;e.vertex([t,1.575-.9365*t*t+u*o,.397+u*s],[1.873*t*o,o,s],i<0?7364943:$r,i<0?6:2,i<0?d:.83+.13*Math.sin(Math.PI*i/3))};e.rows(33,24,!0,(e,t)=>r(.62*(e/32-.5),t));for(let t of[-1,1]){e.rows(13,24,!0,(e,n)=>r(t*.21+.0028*(e-6),n,e)),e.oval([t*.31,1.485,.397],[.009,.078,.079],7430477,6);for(let n=0;n<4;n++)e.add(new ve(.017+n*.017,.0032,6,28).rotateY(Math.PI/2).translate(t*.32,1.485,.397),4864816,6);let n=[];e.rows(27,80,!0,(r,i)=>{let a=i*Math.PI/40,o=r/26*Math.PI,s=Math.sin(o),c=Math.cos(a)*s,l=Math.sin(a)*s,u=.269+.034*Math.cos(o)-.045*c-.015*c*c-.009*l,d=[t*u,1.335+.177*c+.028*l,-.032+.218*l+.042*c-.044*c*c];e.vertex(d,[t*Math.cos(o),.37*Math.cos(o)+.35*c,.21*l],r===10?7753788:5649183,2,.9+.1*c),r===10&&n.push([d[0]+.002*t,d[1],d[2]])}),e.line([...n,n[0]],.0031,8606264,2,1,80);for(let n of[-.154,.114])e.oval([t*.289,1.351,n],[.013,.011,.011],ei,3);for(let n of[1.106,1.138])e.line([[t*.296,n,-.23],[t*.3,n,-.193],[t*.294,n,-.153]],.0033,ei,3,1,8);for(let n of[-.228,-.153])e.line([[t*.294,1.106,n],[t*.296,1.138,n]],.003,ei,3,1,3);e.line([[t*.216,1.45,-.06],[t*.326,1.323,-.013],[t*.334,1.14,.031],[t*.308,.988,.025]],.019,3284503,2,.82,18,[0,0,1]),e.line([[t*.309,.993,.024],[t*.321,.944,-.028],[t*.32,.86,-.041],[t*.32,.86,.092],[t*.32,.944,.073],[t*.309,.993,.024]],.006,ti,3,1,24),e.line([[t*.309,.856,-.044],[t*.309,.856,.093]],.012,ti,3,1,3)}}function ci(t,r){let i=new qn;ri(i,ni,[...ni,...e],f,62,56,.24,[9,11]),ai(i),oi(i),si(i);let a=new R,o=new R,s={value:0},c={value:new ue},l={value:new ue},u=new y({uniforms:{...t,listen:c,stride:l,sweat:s,tooling:{value:r.maps.hide},toolingNR:{value:r.maps[`hide-NR`]},neck:{value:a}},vertexColors:!0,side:2,vertexShader:li,fragmentShader:ui}),d=new j(i.finish(),u),{horse:m}=r,h=yr(m);m.traverse(e=>{if(!(e instanceof ge))return;let t=e.geometry.getAttribute(`position`).count;e.geometry.setAttribute(`kind`,new E(new Uint8Array(t).fill(e.name===`Feet`?2:0),1)),e.material=u,e.boundingSphere=new T(new L(0,1,0),1.58)});let g=m.getObjectByName(`Barrel`),_=m.getObjectByName(`Feet`);g.geometry=p([g.geometry,_.geometry]),_.removeFromParent(),Ae(d,a),Ae(g,a);let v=Xr(h.bones);d.add(m),d.position.set(-1.15,0,0),d.rotation.y=-1.76,d.updateMatrixWorld();let b=new R().makeTranslation(0,-1.36,.58),x=new R().makeTranslation(0,1.36,-.58),S=new w;function C(e,t){let r=e=>n(.03,.23,e)*(1-n(.47,1.39,e));if(c.value.set(0,0),s.value=n(.18,.93,t?.exertion??0),l.value.set((t?.cycle??0)*2*Math.PI,n(2.7,6.5,t?.speed??0)),t){let e=t.encounters.visits,n=r(e.push.time-5.15),i=r(e.bridge.time-3.04),a=t.water.state===`dip`?r(t.water.age-1.25):0;c.value.set(Math.max(n*.47,i*.6,a*.36),Math.max(i,a,n));let{x:o,z:s,yaw:l,lift:u,pitch:f,roll:p}=t,m=.55*Math.sin(l),h=.55*Math.cos(l),g=Math.atan2(J(o-m,s-h)-J(o+m,s+h),1.1);d.rotation.set(f+g,l,p,`YXZ`),d.position.set(o+Math.cos(l)*p,J(o,s)+u,s-Math.sin(l)*p)}else d.position.set(Z.x,0,Z.z),d.rotation.set(0,Z.yaw,0);if(d.updateWorldMatrix(!0,!1),v(d.matrixWorld,t),S.set(-.026+.054*Math.sin(.84*e)+.033*Math.sin(e*1.93),-.082-.057*Math.sin(e*.78),.013*Math.sin(1.81*e)),t){S.x=.45*S.x+t.hands*1.56-t.pitch*.38-t.exertion*(.167+.037*Math.sin(t.breath*1.78)),S.y=.35*S.y+t.turn*.138-t.thirst*.255-.249*t.listen;let e=t.water;S.x-=.187*t.thirst,S.x+=(-.607-S.x+.018*Math.sin(t.breath*4.3)*e.contact)*e.drink,S.y+=(-.445-S.y)*e.drink}a.makeRotationFromEuler(S).premultiply(x).multiply(b);let i=(e+1.5)%12,u=n(5,5.65,i)-n(8.8,9.54,i),f=4*u*(1-u);return t||(h.turn(`upperForeB`,.148*u+.41*f),h.turn(`lowerForeB`,-.74*f),h.turn(`pasternForeB`,.32*f-.148*u)),o.multiplyMatrices(d.matrixWorld,a)}return{mesh:d,pose:C}}var li=`
 uniform float time;
 #include <skinning_pars_vertex>
 uniform mat4 neck;
 uniform vec2 listen, stride;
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
 float loose=lift*smoothstep(-1.05,-.87,p.z);
 float wave=stride.x-19.*p.z-8.*p.x;
 float run=loose*stride.y;
 p.x+=loose*(.006*sin(5.1*time+17.*p.z+3.*p.y)+.004*sin(time*3.7+p.x*51.+p.z*42.))
 +.013*run*sin(wave);
 p.y+=loose*.004*sin(4.8*time+8.*p.z+p.x*17.)+.009*run*cos(wave);
 p.z+=.013*run*(.65+sin(wave));
 }
 }
 if(p.z>-.44 && p.z<.5) p.x*=1.+.013*sin(time*1.79)*max(0.,1.-abs(p.y-1.15)*3.4);
 p=mix(p,(neck*vec4(p,1.)).xyz,w);
 pos=(modelMatrix*vec4(p,1.)).xyz;
 N=mat3(modelMatrix)*mix(objectNormal,mat3(neck)*objectNormal,w);
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,ui=`
 uniform float day, sweat;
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
 float lock=.54*rest.y-.84*rest.z+.32*abs(rest.x)+.007*sin(44.*rest.x);
 float fibre=noise2(vec2(lock*822.,rest.x*28.));
 float lockShade=noise2(vec2(lock*104.,rest.x*7.));
 c*=.23+.29*fibre+.32*lockShade+.1*fleck;
 shine=.002+.003*fibre;polish=34.;
 }else if(surface==5){
 float velvet=texture2D(grain,vec2(rest.x*6.,rest.y*.87)).r;
 float whorl=noise2(vec2(rest.x+.25*rest.y,rest.y)*vec2(1197.,96.));
 c*=vec3(.89,.89,.78)*(.41+.37*velvet+.46*whorl);
 c*=1.-.53*smoothstep(1.93,1.99,rest.y);
 n=normalize(n+vec3(.12*whorl,.03*skin,0.));
 c+=vec3(.103,.042,.014)*pow(max(0.,1.-abs(dot(n,eye))),3.);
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
 float chest=(1.-smoothstep(1.17,1.58,rest.y))*smoothstep(-1.04,-.76,rest.z);
 fur*=mix(vec3(1.),vec3(.65,.846,.67),chest);
 vec3 fill=vec3(.29,.319,.36)+max(0.,n.y)*vec3(.24,.306,.442)
 +vec3(.56,.406,.236)*smoothstep(-.39,.94,dot(sky,n))
 +amber*.42*max(0.,dot(fire,n));
 float sheen=pow(max(0.,dot(normalize(eye+sky),n)),15.);
 rgb=fur*fill*(.671+.36*ripple+.22*dapple+.19*vein)
 +vec3(.013,.012,.009)*sheen*(.24+.76*ripple)+rim*vec3(.016,.011,.007);
 }
 if(surface==1)rgb*=vec3(.76,.77,.8);
 if(surface==0 || surface==1){
 vec2 hair=vec2(rest.z+.24*rest.y,rest.y-.46*rest.z+.34*rest.x);
 float wet=sweat*smoothstep(-1.06,-.82,rest.z)*smoothstep(.54,1.,rest.y);
 float tuft=noise2(hair*vec2(33.,246.));
 float sheenMask=smoothstep(.13,.72,.34*tuft+.64*noise2(hair*5.)+.31*sweat);
 rgb*=1.-.44*wet*sheenMask;
 rgb+=wet*sheenMask*(.11+.89*tuft)*min(gloss,vec3(.86))*.058;
 }
 if(surface==7)rgb=c;
 gl_FragColor=vec4(rgb*(.56+.44*smoothstep(.0,.23,rest.y)),1.);
 #include <colorspace_fragment>
 }`;function di(e){let t=new L,n=new L,r=new L,i=new B,a=new L,o=new R,s=new R,c=new R,l=[`L`,`R`].map((l,u)=>{let d=u?-1:1,f=[`thigh`,`shin`,`foot`].map(t=>e[t+l]),p=f.map(e=>e.matrixWorld.clone()),m=p.map(e=>new L().setFromMatrixPosition(e)),h=f.map(e=>e.matrix.clone()),g=e.pelvis.matrixWorld.clone().invert(),_=m.map(e=>e.clone()),v=m.map(e=>e.clone()),y=f.map(e=>e.quaternion.clone()),b=f.map(e=>e.position.clone());function x(){for(let e=0;e<3;e++)y[e].copy(f[e].quaternion),b[e].copy(f[e].position)}function S(e,l,x){let S=x<0?!u:!!u,C=$((e-(S?.02:.29))/(S?.39:.48)),w=S?0:Math.sin(Math.PI*$((e-.22)/.64));_[1].set(d*(.335+.157*w),.645+.15*l,.233+.57*l-.3*w),_[2].set(d*(.34+.15*w),.274-l+.56*w,-.034-.52*w);for(let e=0;e<3;e++)e<2?(n.subVectors(m[e+1],m[e]).normalize(),r.subVectors(_[e+1],_[e]).normalize(),i.setFromUnitVectors(n,r)):i.setFromAxisAngle(t.set(0,1,0),d*.154),o.makeRotationFromQuaternion(i),a.copy(m[e]).applyMatrix4(o).negate().add(_[e]),c.multiplyMatrices(o.setPosition(a),p[e]),e?h[e].copy(s).invert():h[e].copy(g),h[e].multiply(c),s.copy(c),v[e].setFromMatrixPosition(h[e]),f[e].position.lerpVectors(b[e],v[e],C),f[e].quaternion.slerpQuaternions(y[e],i.setFromRotationMatrix(h[e]),C)}return{remember:x,pose:S}});return{remember(){for(let e of l)e.remember()},pose(e,t,n=1){for(let r of l)r.pose(e,t,n)}}}function fi({man:e,attach:t,turn:n}){let r=e.getObjectByName(`Hands`);r.geometry=r.geometry.clone();let i=r.geometry.getAttribute(`position`),a=r.geometry.getAttribute(`normal`);for(let e=0;e<i.count;e++){let t=Math.abs(i.getX(e)),n=i.getY(e),r=i.getZ(e),o=Math.exp(-(((r-.057)/.023)**2+((n-.746)/.039)**2)),s=z.smoothstep(t,.233,.253),c=Math.exp(-(((n-.71)/.013)**2))*(.6+.4*Math.cos((r-.012)*283)),l=Math.sin(409*n+51*r+1.6*Math.sin(r*83))*Math.exp(-(((n-.78)/.02)**2)),u=.0021-.00275*(1-z.smoothstep(n,.708,.737))+.0029*o+s*(.0046*c+.0018*l);i.setXYZ(e,i.getX(e)+u*a.getX(e),n+u*a.getY(e),r+u*a.getZ(e))}r.geometry.computeVertexNormals();let o={value:new F},s={value:new L},c=r.material,l=c.onBeforeCompile;c.customProgramCacheKey=()=>`courier-glove`,c.onBeforeCompile=(e,t)=>{l.call(c,e,t),Object.assign(e.uniforms,{barrel:o,axis:s}),e.fragmentShader=e.fragmentShader.replace(`#include <opaque_fragment>`,`
      vec3 palm=vec3(abs(vRest.x),vRest.yz);
      float finger=palm.z-.23*(palm.y-.703);
      float raised=sin(283.*(finger-.007));
      float seam=min(abs(finger-.025),min(abs(finger-.001),abs(finger+.022)));
      float shade=1.-smoothstep(.0005,.003+fwidth(finger)*.24,seam);
      float back=smoothstep(.212,.237,palm.x);
      float gather=exp(-pow(abs(palm.y-.713+.09*palm.z)*42.,2.))*back;
      float crease=sin(palm.y*586.+3.*sin(finger*174.)+.8*raised);
      float gusset=palm.y+.81*palm.x-.89-.68*palm.z+.006*raised;
      float join=exp(-abs(gusset)*610.)*smoothstep(.043,.066,palm.z);
      float web=1.-smoothstep(.019,.043,length(palm.yz-vec2(.729,.043)));
      float wearLine=.15*back*napShade+.075*(smut-.5);
      outgoingLight*=vec3(.41,.63,.91)*(.91+wearLine+gather*(.16*raised+.132*crease));
      outgoingLight*=1.-.6*join-.27*web;
      outgoingLight*=1.-shade*(.59-.45*smoothstep(.694,.733,palm.y));
      #include <opaque_fragment>
    `),e.vertexShader=`uniform vec4 barrel; uniform vec3 axis;
`+e.vertexShader.replace(`#include <skinning_vertex>`,`
        #include <skinning_vertex>
        if(barrel.w>0.){
          vec3 d=(modelMatrix*vec4(transformed,1.)).xyz-barrel.xyz;
          vec3 radial=d-axis*dot(d,axis);
          float r=length(radial);
          float expand=barrel.w*(1.-smoothstep(.048,.082,abs(dot(d,axis))))*max(.0,.0301-r);
          transformed+=(radial*mat3(modelMatrix))*(expand/max(.001,r));
        }
      `)};function u(e,t){let n=e.palm;o.value.set(n.x,n.y,n.z,t),s.value.subVectors(e.top,e.exit).normalize()}let d=new D({vertexColors:!0,roughness:.72,side:2}),f=new D({vertexColors:!0,metalness:.43,roughness:.56}),p=[];for(let e of[`R`,`L`]){let r=e===`R`?-1:1;function o(t){for(let i=2;i<=5;i++)n(`d`+i+`1`+e,i===2?.06:i===5?-.105:-.04,i===5?r*.26:0,-r*(.28+t*(.64+.027*(i-2)))),n(`d`+i+`2`+e,0,0,-r*(.41+t*.86)),n(`d`+i+`3`+e,0,0,-r*(.16+t*.47));let i=z.smoothstep(t,.65,1);n(`d11`+e,.38*t-.15*i,r*(.02*t+.06*i),r*(.12*i-.08*t)),n(`d12`+e,.06+.48*t-.22*i,r*.17*t,r*(.39*i-.18*t)),n(`d13`+e,.64*t+.03*i,-r*(.14*t+.21*i),-r*.055*i)}o(+(e===`R`));let s=new qn;for(let e of[-1,1]){let t=[];for(let n=0;n<23;n++){let o=n/22,s=.803-(e<0?.081:.064)*o,c=.012+e*(.022+.012*o-(e>0?.009*Math.sin(Math.PI*o):0)),l=0,u=0;for(let e=0;e<i.count;e++){if(r*i.getX(e)<.227||r*a.getX(e)<.22)continue;let t=(i.getY(e)-s)**2+(i.getZ(e)-c)**2;if(t>12e-5)continue;let n=1/(9e-6+t)**2;l+=n,u+=i.getX(e)*n}l>0&&t.push([u/l+r*45e-5,s,c])}t.length>1&&(s.line(t,.00128,3615009,2,.51,36),s.line(t.map(([t,n,i])=>[t+r*46e-5,n,i-e*.0015]),65e-5,8940889,2,.45,36))}t(`hand`+e,new j(s.finish(),d));let c=new qn;c.rows(18,48,!0,(e,t)=>{let n=e/17,i=-t*Math.PI/24,a=.017+.022*Math.sin(n*Math.PI/2);c.vertex([r*.233+a*Math.cos(i),.802-.0035*Math.sin(n*Math.PI)+.004*n,.012+(a+.007)*Math.sin(i)],[Math.cos(i)*.36,-1,Math.sin(i)*.36],e===16?8606260:5321246,2,.69+.31*n)});for(let e of[.819,.851]){let t=r*(.274+.13*(e-.814)),n=.011;c.oval([t,e,n],[.0038,.008,.008],9923380,3),c.add(new ve(.0068,76e-5,6,32).rotateY(Math.PI/2).translate(t+r*.002,e,n),12817236,3),c.oval([t+r*.003,e,n],[.0015,.005,.005],11961926,3)}for(let e of[.801,.87])c.add(new ve(e<.81?.039:.051,.00145,8,46).scale(1,1.13,1).rotateX(Math.PI/2).translate(r*.233,e,.012),6701867,2);t(`arm`+e,new j(c.finish(),f));let l=new x;t(`hand`+e,l);let u={top:new L,palm:new L,exit:new L},m=+(e===`R`);p.push(e=>(m!==e&&(o(e),m=e),l.updateWorldMatrix(!0,!1),u.top.set(r*.216,.715,.056).applyMatrix4(l.matrixWorld),u.palm.set(r*.206,.718,.012).applyMatrix4(l.matrixWorld),u.exit.set(r*.208,.724,-.029).applyMatrix4(l.matrixWorld),u))}return{hold:u,right:p[0],left:p[1]}}function pi(e,t){let n=e.man.getObjectByName(`Coat`),r=[];for(let t of[`chest`,`pelvis`,`armL`,`armR`,`handL`,`handR`]){let i=e.bones[t],a=n.skeleton.bones.indexOf(i);for(let e of[...i.children]){if(!(e instanceof j))continue;let n=e.geometry,i=n.getAttribute(`position`).count,o=new E(new Float32Array(i*3),3),s=new E(new Uint8Array(i*4),4),c=new E(new Uint16Array(i*4),4);for(let r=0;r<i;r++){c.setX(r,a),s.setX(r,1);let i=t.startsWith(`arm`)&&n.getAttribute(`kind`).getX(r)===2;o.setXYZ(r,n.getAttribute(`kind`).getX(r)===6?1:i?.83:e.material.roughness,i?0:e.material.metalness,e.name===`Scabbard`?2:e.name===`Slings`?3:+(t===`pelvis`))}n.setAttribute(`skinIndex`,c),n.setAttribute(`skinWeight`,s),n.setAttribute(`finish`,o),r.push(n),e.removeFromParent()}}let i=new ge(p(r),t);i.bind(n.skeleton,n.bindMatrix),i.name=`Uniform`,i.boundingSphere=new T(new L(0,1,0),1.45),n.parent.add(i)}function mi(e,t){let n=wr(t,8,`cap`,2308142,3422514),{man:r,turn:i,attach:a}=n,o=di(n.bones),s=fi(n),c={value:0},l=r.getObjectByName(`Face`),u=Un(n.bones),d=n.bones.handR,f=new B,p=new B,m=new B(-.03051,-.11203,.18219,.97638).normalize().multiply(d.getWorldQuaternion(new B)),h=n.bones.upperR,g=new L,_=new L,v=new B,y=[n.bones.upperR,n.bones.armR,n.bones.handR].map(e=>({bone:e,rest:new B})),b=n.bones.skull,x=new qn;for(let e of[-1,1])x.rows(26,41,!1,(t,n)=>{let r=t/25,i=(e>0?40-n:n)/40,a=e*(Math.PI-.11*r*r-i*(1.96-1.18*r)),o=.187+.025*r+.006*Math.sin(15*a+r),s=.978-r*(.265-.065*i),c=n===0||n===40||t===25;x.vertex([Math.sin(a)*o,s,Math.cos(a)*o*.793-.045*r],[Math.sin(a),-.15,Math.cos(a)],c?5775902:1319965,6,.56+.19*Math.sin(a*14))}),x.oval([.056*e,.952,-.15],[.009,.009,.005],8872504,3);x.rows(24,70,!0,(e,t)=>{let n=e/23,r=t/70*Math.PI*2,i=.203-.02*n+.0018*Math.cos(n*37+2.8*Math.sin(3*r));x.vertex([i*Math.sin(r),.968+.076*n+.009*Math.cos(3*r),i*.76*Math.cos(r)],[Math.sin(r),.22*Math.sin(n*37),Math.cos(r)],e%9==0?8675382:11183249,3,.79)});let S=new qn,C=new qn;for(let e of[0,.075])C.line([[.17,.99,-e],[.206,.89,-e],[.204,.816,-.043-1.9*e]],.012,5584677,2,1,16,[0,0,1]);S.line([[.205,.91,.064],[.202,.735,-.131],[.211,.492,-.345],[.216,.272,-.572]],.021,3417373,2,.62,38),S.line([[.216,.283,-.562],[.215,.251,-.596]],.016,10056524,3,.71,5),S.line([[.205,.913,.061],[.19,.997,.162]],.013,3745815,2,1,12),S.line([[.195,.985,.15],[.251,.936,.163],[.262,.889,.091],[.194,.91,.051]],.006,10053170,3,1,18);let w=new D({vertexColors:!0,side:2,roughness:.8});w.onBeforeCompile=e=>{e.uniforms.seated=c,e.uniforms.twill={value:t.maps.wool},e.vertexShader=`uniform float seated; attribute vec3 finish; varying vec2 surfaceFinish, warp;
`+e.vertexShader.replace(`#include <begin_vertex>`,`
 #include <begin_vertex>
 surfaceFinish=finish.xy;
 warp=vec2(position.x+.42*position.z,position.y)*3.5;
 if(finish.z>1.5){
 float swing=seated*(finish.z>2.5?1.-smoothstep(.816,.99,position.y):1.);
 vec3 hilt=vec3(.205,.91,.064);
 vec3 blade=position-hilt;
 float a=.245*swing,b=.29*swing;
 blade.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*blade.yz;
 blade.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*blade.xy;
 transformed=hilt+blade+vec3(.159*swing,0.,0.);
 }else{
 float hem=seated*finish.z*(1.-smoothstep(.70,.98,position.y));
 transformed.x+=sign(position.x)*hem*.192;
 transformed.z-=.14*hem;
 transformed.y+=hem*(.95-position.y)*.67;
 }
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
 `).replace(`#include <metalnessmap_fragment>`,`float metalnessFactor=surfaceFinish.y;`)},a(`pelvis`,new j(x.finish(),w));let T=new j(S.finish(),w),E=new j(C.finish(),w);T.name=`Scabbard`,E.name=`Slings`,a(`pelvis`,T),a(`pelvis`,E),pi(n,w);for(let e of[`Coat`,`Boots`,`Hands`]){let t=r.getObjectByName(e),n=new se;for(let[e,r]of Object.entries(t.geometry.attributes))n.setAttribute(e,r);n.setIndex(t.geometry.index),t.geometry=n,Ae(t)}r.rotation.y=Math.PI+z.degToRad(e.turn),r.scale.setScalar(e.height/1.745),r.position.set(e.at[0],0,e.at[1]),i(`thighL`,-.156,.12,.062),i(`shinL`,.265),i(`footL`,-.109,.09,-.062),i(`thighR`,.039,-.23,.058),i(`footR`,-.039,-.07,-.058),Tr(r,n.bones),o.remember();let O=r.position.clone(),k=r.quaternion.clone(),A=new L,M=new B,N=new L(0,1,0),P=new B().setFromAxisAngle(N,Math.PI),ee=new L,F=new B,te=e=>s.left(e),I=!1;function ne(e,t,n,i){let a=$((n-.1)/.65),s=e?.seat??0;l.visible=b.visible=!i,c.value=a;let u=e?.beside.side||1;if(n>0||e?.beside.side){if(o.pose(n,s,u),ee.set(u*.55*(1-$((n-.26)/.51)),.668+s,.008).applyMatrix4(t.matrixWorld),ee.y+=.168*Math.sin(Math.PI*$((n-.17)/.83)),e?.beside.side){let{x:t,z:n}=e.beside;A.set(t,J(t,n),n),M.setFromAxisAngle(N,e.yaw+Math.PI+u*.82)}else A.copy(O),M.copy(k);r.position.lerpVectors(A,ee,a),r.quaternion.slerpQuaternions(M,F.multiplyQuaternions(t.quaternion,P),$(n/.77)),I=!0}else I&&=(o.pose(0,0),r.position.copy(O),r.quaternion.copy(k),!1)}function re(e,t,n,a=0,o=!1,c=0,l,b=0,x=0,S){ne(n,t,a,o);let C=n?.water,w=C?.reaching??0,T=n?.delivery??0,E=$((T-.78)/1.16)*(1-$((T-4.1)/1.64));if(C&&w&&n){let e=C.lift;A.set(Ln.x-.15,0,Ln.z-.56),A.lerp(ee.set(n.x+.906,0,n.z+.59),e),A.y=J(A.x,A.z),r.position.lerp(A,w),M.setFromAxisAngle(N,.26+2.19*e),r.quaternion.slerp(M,w)}let D=Math.sin(1.73*e),O=Math.sin(.73*e),k=$(a),j=$((a-.26)/.59),P=(.164+.186*(1-(C?.lift??0)))*w+(n?.lean??0)+.32*Math.sin(Math.PI*k),F=n?.hands??0,I=1-k,re=j*(1-w)*(1-c)*(1-E),L=(n?.pitch??0)*P*3.8;if(i(`spine`,.053+.57*P,.008*I,-.046*I-(n?.roll??0)*.54),i(`chest`,.045+.009*D+.43*P,-.066*I+.49*L,.027*I-.23*L+w*.121),i(`neck`,.045-.27*P,.08*I),i(`skull`,-.15*I+w*.48-.095*Math.sin(.85*e)*I-.47*P,.16*I+.135*Math.sin(.57*e)*I,.028*O),n?.beside.side===-1&&j<1&&!c)return i(`upperL`,-.68+k*.055-P+F,-.01,.065),i(`armL`,-1.13-.272*k+.76*F,-.11-.26*k),i(`handL`,.11-.137*k,-.067-.103*k-re*.588,.014+.087*k),i(`upperR`,.14+j*(-.762-P+F),-.25*(1-j),-.13+j*.065),i(`armR`,-.49+j*(-.912+.62*F),-.13+j*.502),i(`handR`,-.11+.09*j,.173*j+re*.696,-.106*j),s.hold(s.right(j),0),{right:s.right(j),left:te(1),split:j,reverse:!0};i(`upperR`,-.684-.021*O+k*.062-P+F+1.31*w-L-c*.376,.01+c*-.31,-.056-.009*k+.068*w),i(`armR`,-1.13-.041*D-.272*k+.62*F+1.24*L-.237*c+.037*w,.11+.262*k+c*(-.27+b*.47)+.18*w),i(`handR`,.11-.13*k+.47*x*c,.067+.106*k+re*.696+w*.63*(C?.spin??0),-.014-.092*k+.42*b*c);let ie=1-.37*c+.038*w-.8*E;if(E&&S){let e=T>4.1,t=e?1:E;if(p.copy(d.quaternion),e)for(let e of y)e.rest.copy(e.bone.quaternion);let n=()=>(d.parent.getWorldQuaternion(f),d.quaternion.slerpQuaternions(p,f.invert().multiply(m),t),s.right(ie));if(u(S,n,t),n(),_.setFromMatrixPosition(h.matrixWorld),g.setFromMatrixPosition(d.matrixWorld).sub(_).normalize(),h.parent.getWorldQuaternion(f),g.applyQuaternion(f.invert()),v.setFromAxisAngle(g,-1.285*$((T-1.04)/.96)),h.quaternion.premultiply(v),n(),e)for(let e of y)e.bone.quaternion.slerp(e.rest,1-E)}w&&l&&u(l,()=>s.right(ie),w),i(`upperL`,.14+j*(-.766-P+F-.65*L),.25*(1-j),.13-j*.063),i(`armL`,-.49+j*(-.912-.034*D+.76*F+.78*L),.13-j*.5),i(`handL`,-.11+.083*j,-.17*j-re*.588,.101*j);let ae=s.right(ie);return s.hold(ae,c),{right:ae,left:te(Math.max(w,c,j)),split:j*(1-c)*(1-E),reverse:c>0||w>0||E>0}}return{mesh:r,pose:re}}function hi(){let e=Array.from({length:7},()=>new L),t=Array.from({length:6},()=>new L),n=new Float64Array(6),r=t.map(()=>new L),i=t.map(()=>new L);return{points:e,prepare:()=>{for(let r=0;r<6;r++){let i=t[r].subVectors(e[r+1],e[r]);n[r]=Math.sqrt(i.length())}for(let e=0;e<6;e++){let a=Math.max(0,e-1),o=Math.min(5,e+1),s=n[e]<1e-4?1:n[e],c=n[a]<1e-4?s:n[a],l=n[o]<1e-4?s:n[o];r[e].copy(t[a]).multiplyScalar(s*s/(c*(c+s))).addScaledVector(t[e],c/(c+s)),i[e].copy(t[o]).multiplyScalar(s*s/(l*(s+l))).addScaledVector(t[e],l/(s+l))}},getPoint:(n,a)=>{let o=Math.min(5,Math.floor(n*6)),s=n*6-o,c=1-s;return a.copy(e[o]).addScaledVector(t[o],s*s*(3-2*s)).addScaledVector(r[o],s*c*c).addScaledVector(i[o],-s*s*c)}}}function gi(){let e=new se,t=new E(new Float32Array(984),3);t.setUsage(M);let n=new E(new Float32Array(t.array.length),3).setUsage(M);e.setAttribute(`normal`,n);let r=[],i=[];for(let e=0;e<2;e++)for(let t=0;t<=40;t++)for(let n=0;n<4;n++){let a=(e*41+t)*4,o=a+n,s=a+(n+1)%4;t<40&&r.push(o,s,o+4,o+4,s,s+4);let c=n<2?.8:1.45;i.push(.035*c,.019*c,.0125*c)}e.setAttribute(`position`,t),e.setIndex(r),e.setAttribute(`color`,new O(i,3));let a=new j(e,new D({vertexColors:!0,side:2,roughness:.71}));a.frustumCulled=!1;let o=new L,s=new L,c=new L,l=hi(),[u,d,f,p,m,h,g]=l.points,_=new L,v=new L,y=new L,b=t.array,x=n.array,S=new L,C=new L,w=Float64Array.from({length:82},(e,t)=>(.37+1.2*Math.sin(t%41*4/40)+(t>40?.55:0))*(1-z.smoothstep(t%41,30,40))),T=w.map(Math.cos),k=w.map(Math.sin),A=new L,N=new L,P=new L;function ee(e,r,i,a=r,w=0,E=!1){N.setFromMatrixColumn(e,0).normalize(),C.setFromMatrixColumn(e,2).addScaledVector(N,.67),C.y+=.18;let D=E?1-.5*w:.5*w;A.copy(r.exit).lerp(a.exit,D).addScaledVector(N,.066*Math.sin(i*1.6)*(1-w)),A.y-=.39-w*.232;for(let t=0;t<2;t++){let n=t*2-1,i=t?E?1-w:0:E?1:w;u.set(n*.081,1.462,-1.318).applyMatrix4(e),f.copy(r.top).lerp(a.top,i),p.copy(r.palm).lerp(a.palm,i),m.copy(r.exit).lerp(a.exit,i),d.copy(u).lerp(f,.49).addScaledVector(N,n*(.042+w*.011)),d.y-=.054-.036*w,h.copy(m).lerp(A,.58).addScaledVector(N,n*.038),g.copy(A),l.prepare(),P.subVectors(h,g).addScaledVector(N,-n*(.064+w*.041));for(let e=0;e<=40;e++){let r=t*41+e;e||v.copy(l.getPoint(0,y)),o.copy(y);let i=Math.min(1,(e+1)/40);l.getPoint(i,y);let a=Math.max(0,i*6-5);y.addScaledVector(P,a*a*(a-1)),_.subVectors(y,v).normalize(),e===40&&_.copy(N).multiplyScalar(-n),v.copy(o),s.crossVectors(C,_).normalize(),c.crossVectors(s,_),S.copy(s),s.multiplyScalar(T[r]).addScaledVector(c,-k[r]),c.multiplyScalar(T[r]).addScaledVector(S,k[r]);for(let e=0;e<2;e++){let t=e?-.009:.009;S.copy(s).multiplyScalar(t*.22).addScaledVector(c,.01).normalize();let n=12*r+3*e;x[n]=S.x,x[n+1]=S.y,x[n+2]=S.z,x[n+6]=-S.x,x[n+7]=-S.y,x[n+8]=-S.z,b[n]=o.x+t*s.x+.002*c.x,b[n+1]=o.y+t*s.y+.002*c.y,b[n+2]=o.z+t*s.z+.002*c.z,b[n+6]=o.x-t*s.x-.002*c.x,b[n+7]=o.y-t*s.y-.002*c.y,b[n+8]=o.z-t*s.z-.002*c.z}}}t.needsUpdate=n.needsUpdate=!0}return{mesh:a,update:ee}}export{ct as $,Q as A,Y as B,On as C,un as D,bn as E,tn as F,wt as G,bt as H,Zt as I,ut as J,at as K,Vt as L,Xt as M,Jt as N,Tn as O,Yt as P,st as Q,zt as R,En as S,ln as T,q as U,Dt as V,J as W,dt as X,ft as Y,mt as Z,Jn as _,U as _t,qr as a,Ue as at,Hn as b,Ne as bt,Nr as c,ze as ct,wr as d,He as dt,ot as et,hr as f,Ie as ft,Yn as g,Me as gt,tr as h,rt as ht,Yr as i,G as it,nn as j,$ as k,Ar as l,Ve as lt,mr as m,nt as mt,mi as n,W as nt,Kr as o,Ye as ot,yr as p,et as pt,lt as q,ci as r,$e as rt,Lr as s,Fe as st,gi as t,Re as tt,kr as u,We as ut,Wn as v,je as vt,wn as w,Dn as x,ke as xt,Rn as y,Pe as yt,Et as z};
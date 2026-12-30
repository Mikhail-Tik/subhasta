const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./index-Dmx_r3pK.css","./parts-D12ytYcl.css","./gagarin-zhizn-DVC7A1lq.css"])))=>i.map(i=>d[i]);
import{h as e,m as t}from"./main-i4x0RxW5.js";import{In as n,Kn as r,Ln as i,Nn as a,Rn as o,Vt as s,ln as c}from"./timemachine-JrJyRBw_.js";import{$ as l,$t as u,B as d,Bt as f,I as p,Kt as m,L as h,Lt as g,M as _,N as v,Ot as y,Pt as b,Qt as x,R as S,Ut as C,V as w,Vt as T,Wt as E,X as D,Xt as O,Zt as k,_ as A,_n as j,at as M,b as ee,bn as N,bt as P,cn as F,en as I,et as L,gt as te,h as ne,in as re,it as ie,jt as R,kt as ae,ln as oe,nn as se,nt as ce,p as le,pt as ue,qt as de,rt as fe,sn as pe,t as me,v as he,vn as ge,y as _e,yn as z,yt as B}from"./three-BHmbyred.js";import{t as ve}from"./index-CYTIYOfZ.js";var V=Math.PI*2;function H(e){return()=>((e=Math.imul(1664525,e)+1013904223)>>>0)/4294967296}function U(e,t,n){let r=document.createElement(`canvas`);r.width=e,r.height=t,n(r.getContext(`2d`));let i=new ie(r);return i.colorSpace=N,i.anisotropy=4,i}function W(e,t=0,n=0,r=0){let i=new T;return e.add(i),i.position.set(t,n,r),i}function G(e,t,n,r,i,a){let o=new B(n,t);return o.position.set(r,i,a),e.add(o),o}function K(e,t,n,r,i,a,o,s,l=0){return G(e,t,l?new c(a,o,s,2,l):new ce(a,o,s),n,r,i)}function q(e,t,n,r,i,a,o){return G(e,t,new h(a,o,10,a>100?192:64),n,r,i)}function J(e,t,n,r,i,a,o,s=56){return G(e,t,new l(a,a,o,s).rotateX(Math.PI/2),n,r,i)}function Y(e,t,n,r){return G(e,t,new p(new D(r.map(e=>new k(...e))),r.length*8,n,12),0,0,0)}function X(e,t=0,n=.57,r){return new _({color:e,metalness:t,roughness:n,map:r??null})}function ye(){let e=H(12),t=U(512,512,t=>{t.fillStyle=`#bbb`,t.fillRect(0,0,512,512);for(let n=0;n<65e3;n++)t.fillStyle=e()>.5?`#2927273a`:`#ffffee86`,t.fillRect(e()*512,e()*512,1+e()*4,1);for(let n=0;n<180;n++){let n=e()*512,r=e()*512;t.strokeStyle=`#18160559`,t.lineWidth=.7,t.beginPath(),t.moveTo(n,r),t.lineTo(n+e()*49-15,r+e()*22-11),t.stroke()}});t.wrapS=t.wrapT=z,t.repeat.set(3,3);let n=X(11580595,.81,.31),r=X(3950408,.72,.39),i=X(12827811,.22,.48),a=X(1580060,.25,.42),o=X(12947537,.76,.38),s=X(12004880,.34,.39),c=X(1316632,.02,.68);for(let e of[n,r,i,a,o,s])e.roughnessMap=t,e.bumpMap=t,e.bumpScale=.038;function l(e,t,r,i,o,s){J(e,a,t,r,i,o*1.23,1),J(e,n,t,r,i+.9,o,1.5,20),K(e,c,t,r,i+1.7,o*1.81,o*.25,.2).rotation.z=s}return{steel:n,blue:r,ivory:i,black:a,copper:o,red:s,rubber:c,screw:l}}function be(e){let t=new Map;e.updateMatrixWorld(!0),e.traverse(e=>{if(!(e instanceof B))return;let n=e.geometry,r=n.index?n.toNonIndexed():n;r.applyMatrix4(e.matrixWorld),t.has(e.material)||t.set(e.material,[]),t.get(e.material).push(r)}),e.clear();for(let[n,r]of t){let t=G(e,n,a(r),0,0,0);t.receiveShadow=!0,t.castShadow=!n.transparent&&!(n instanceof v);for(let e of r)e.dispose()}}function xe(t,n,r,i,a=!1){let o=new m(1,1,{samples:4,depthTexture:new fe(1,1),type:re}),s=new m(1,1,{depthBuffer:!1}),c=new u,l=new u(70,1800),d=new w(2,2),f=new B(d,new v({vertexShader:e,fragmentShader:Ce,depthTest:!1,depthWrite:!1,uniforms:{range:{value:l},albedo:{value:o.texture},z:{value:o.depthTexture},pixel:{value:c}}})),p={value:new de},h={value:new E},g=new B(d,new v({vertexShader:e,fragmentShader:`
 uniform sampler2D plate, z;
 uniform float dim;
 uniform vec4 shaft;uniform mat4 world;
 varying vec2 vUv;
 void main() {
 gl_FragDepth=texture2D(z,vUv).r;
 gl_FragColor=texture2D(plate,vUv);
 gl_FragColor.rgb*=mix(vec3(1.),vec3(.088,.126,.184),dim);
 if(shaft.y>0.){
 vec4 p=world*vec4(vUv*2.-1.,gl_FragDepth*2.-1.,1.);
 float d=dot(p.xyz/p.w,vec3(1.,.53,-.13))-(683.-shaft.x*1330.);
 float stripe=1.-smoothstep(81.,136.,abs(d));
 float beam=(.87*stripe+exp(-abs(d)*.0032)*.34)*shaft.y;
 gl_FragColor.rgb+=vec3(1.,.814,.55)*beam*(.039+1.84*gl_FragColor.rgb);
 }
 #include <colorspace_fragment>
 }`,uniforms:{dim:{value:0},shaft:p,world:h,plate:{value:s.texture},z:{value:o.depthTexture}}}));g.frustumCulled=!1,g.renderOrder=-10,r.add(g);let _=new B(d,new v({vertexShader:e,fragmentShader:we,uniforms:{shaft:p},depthTest:!1,depthWrite:!1,transparent:!0,blending:5,blendSrc:201,blendDst:205}));_.frustumCulled=!1,_.renderOrder=10,r.add(_);let y=Se(r),b=new he,x=!0,S=!1;return{invalidate(){x=!0},resize(e,t){o.setSize(e,t),s.setSize(e,t),c.set(1/e,1/t),x=!0},draw(e,c=!0,u){u&&(g.material.uniforms.dim.value=u.dim??0,p.value.set(u.pass,u.beam,u.chatter,u.recoil),h.value.multiplyMatrices(i.matrixWorld,i.projectionMatrixInverse),y.recoil.value=u.recoil),x&&=(l.set(i.near,i.far),t.shadowMap.needsUpdate=!a||!S,t.setRenderTarget(o),t.render(n,i),S=!0,t.setRenderTarget(s),t.render(f,b),t.setRenderTarget(null),!1),y.value=e,y.cloud.visible=c,t.render(r,i)}}}function Se(e){let t=H(104),n=[],r=[];for(let e=0;e<51;e++){let e=220+t()*550;n.push((t()-.5)*.94*e,(t()-.5)*.67*e,-e),r.push(t()*2.4-1.2,t()*2.4-1.2,t())}let i=new y;i.setAttribute(`position`,new R(n,3)),i.setAttribute(`drift`,new R(r,3));let a={value:0},o={value:0},s=new v({transparent:!0,blending:2,depthWrite:!1,uniforms:{time:a,recoil:o},vertexShader:`
 attribute vec3 drift;
 uniform float time,recoil;
 varying float brightness;
 void main(){
 vec3 p=position;
 p.xy+=drift.xy*time;
 p+=recoil*vec3(43.*drift.x,53.*drift.y,-209.);
 float r=drift.z;
 float blur=clamp((460.+p.z)/250.,0.,1.);
 gl_PointSize=3.+r*5.+blur*13.;
 brightness=(.19+.42*r)*(.8+.2*cos(time*.79+r*36.))*(1.-.77*blur);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,fragmentShader:`
 varying float brightness;
 void main(){
 float r=length(gl_PointCoord-.5);
 gl_FragColor=vec4(.84,.92,1.,brightness*(1.-smoothstep(.05,.45,r)));
 }`}),c=new M(i,s);return e.add(c),Object.assign(a,{cloud:c,recoil:o})}var Ce=`
uniform sampler2D z,albedo;
uniform vec2 pixel,range;
varying vec2 vUv;
float depth(vec2 uv){return range.x*range.y/(range.y-(range.y-range.x)*texture2D(z,uv).r);}
void main(){
 float d=depth(vUv);
 float occ=0.;
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec3 halo=vec3(0.);
 vec2 v=vec2(cos(grain*6.28),sin(grain*6.28));
 const mat2 rotate=mat2(-.737368878,.675490294,-.675490294,-.737368878);
 for(int i=0;i<24;i++){
 float r=(float(i)+.5)/24.;
 vec2 offset=v*pixel*(2.+r*r*56.);
 v=rotate*v;
 float dz=d-depth(vUv+offset);
 occ+=smoothstep(1.,6.+r*6.,dz)*(1.-smoothstep(10.,100.,dz));
 halo+=clamp(texture2D(albedo,vUv+offset).rgb-.54,0.,.7);
 }
 vec3 base=texture2D(albedo,vUv).rgb;
 base*=exp(-occ*.078);
 float falloff=1.-smoothstep(.1,.71,length(vUv-vec2(.59,.55)));
 base*=.57+.48*falloff;
 base+=halo*.011;
 base=base*(1.98*base+.29)/(base*(2.*base+.62)+.30);
 gl_FragColor=vec4(base+(grain-.5)*.003,1.);
}`,we=`
varying vec2 vUv;uniform vec4 shaft;
void main(){
 vec2 p=(vUv-.5)*vec2(1.78,1.);
 p+=vec2(.015,-.009)*shaft.z+vec2(.018,.035)*shaft.w;
 float r=length(p*vec2(.93,1.28));
 float vignette=smoothstep(.54,1.07,r);
 float d=length((p-vec2(.25,-.60))*vec2(.74,1.));
 float edge=exp(-abs(d-1.186)*129.)+.48*exp(-abs(d-1.193)*195.);
 float arc=exp(-abs(length((p-vec2(.91,.03))*vec2(.87,1.))-1.56)*47.);
 vec3 c=vec3(.51,.75,.94)*edge*.47*smoothstep(.08,.46,p.y)*exp(-abs(p.x+.31)*2.);
 c+=vec3(1.,.68,.31)*arc*.14*exp(-abs(p.y-.13)*4.);
 c+=vec3(.12,.26,.45)*exp(-length((p-vec2(.33,.08))*vec2(2.,5.)))*.19;
 c+=vec3(.025,.035,.06)*vignette;
 c+=shaft.y*vec3(1.,.68,.32)*(.13*exp(-abs(p.x+.45*p.y-.71+1.3*shaft.x)*7.)+arc*.6);
 gl_FragColor=vec4(c,.65*vignette);
}`;function Te(e,t,n,r,i){let a=new D(n.map(([e,t,n])=>new k(e,t,n)),!1,`catmullrom`),o=new D(n.map(e=>new k(e[3],e[4],0)),!1,`catmullrom`),s=a.getLength(),c=(e,t,n=0)=>{let s=a.getPoint(t),c=a.getTangent(t),l=new k(1,0,0).cross(c).normalize(),u=c.cross(l),d=o.getPoint(t),f=t*V*r+Math.sin(e*3+i+t*9)*1.55+Math.sin(e*8-t*10)*.44,p=Math.max(0,Math.cos(f))**5,m=.019*Math.sin(7*e+4*t+i)+.014*Math.cos(12*e-8*t),h=r===0?0:(.032*Math.sin(f)-.085*p+m)*Math.sin(Math.PI*t)**.36,g=r===6?.086*Math.exp(-(((t-.465+.014*Math.sin(4*e))/.021)**2))+.076*Math.exp(-(((t-.685+.02*Math.sin(3*e))/.019)**2)):0,_=Math.cos(e),v=Math.sin(e),y=(e,t)=>e*(1.13-.13*e*e)*(t*(1+h-g)+n);return s.addScaledVector(u,y(_,d.x)).addScaledVector(l,y(v,d.y)),[s.x,s.y,s.z]},l=[],u=[],d=[],f=r>7?92:48;for(let e=0;e<=f;e++)for(let t=0;t<=48;t++){if(l.push(...c(V*t/48,e/f)),u.push(t/48*n[2][3]/10,e/f*s/56),e===f||t===48)continue;let r=e*49+t,i=r+48+1;d.push(r,i,r+1,r+1,i,i+1)}let p=new y;p.setAttribute(`position`,new R(l,3)),p.setAttribute(`uv`,new R(u,2)),p.setIndex(d),p.computeVertexNormals();let m=p.getAttribute(`normal`);for(let e=0;e<=f;e++){let t=e*49,n=t+48,r=new k().fromBufferAttribute(m,t).add(new k().fromBufferAttribute(m,n)).normalize();for(let e of[t,n])m.setXYZ(e,r.x,r.y,r.z)}return G(e,t,p,0,0,0),c}function Ee(e){let t=U(256,256,e=>{let t=H(70);e.fillStyle=`#d2d0c6`,e.fillRect(0,0,256,256);for(let n=0;n<256;n+=3)for(let r=0;r<256;r+=3)e.fillStyle=t()>.5?`#f7f7ebaa`:`#9f9d8da8`,e.fillRect(r+n%2,n,1.4,2);for(let n=0;n<400;n++)e.fillStyle=`#937f6985`,e.fillRect(t()*256,t()*256,t()*9,1)});t.wrapS=t.wrapT=z;let n=X(e,.02,.84,t);return n.bumpMap=t,n.bumpScale=.15,n}function De(e){let t=new T,n=e.children,r=n.map(e=>e.matrix),i=new Map;n.forEach((e,t)=>e.traverse(e=>{if(!(e instanceof B))return;e.updateMatrix();let n=e.geometry,r=n.index?n.toNonIndexed():n.clone();r.applyMatrix4(e.matrix),r.setAttribute(`digitIndex`,new b(new Uint8Array(r.attributes.position.count).fill(t),1));let a=i.get(e.material)??[];a.push(r),i.set(e.material,a)}));for(let[e,n]of i){let i=e.clone();i.onBeforeCompile=e=>{e.uniforms.finger={value:r},e.vertexShader=`attribute float digitIndex; uniform mat4 finger[5];
`+e.vertexShader.replace(`#include <beginnormal_vertex>`,`#include <beginnormal_vertex>
objectNormal=mat3(finger[int(digitIndex)])*objectNormal;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
transformed=(finger[int(digitIndex)]*vec4(transformed,1.)).xyz;`)};let o=a(n);o.boundingSphere=new ae(new k(0,73,-29),151),t.add(new B(o,i))}return{moving:t,pose(){for(let e of n)e.updateMatrix()}}}function Oe(e,t,n=!1,r=!1){let i=Ee(13552304),a=Ee(10790037),o=X(11841175),s=Ee(16733456),{steel:c,black:l,blue:u,copper:d}=t;function f(f,p,m,h,g,_){let v=W(e,p,m,h),y=new T;v.rotation.order=`ZXY`,v.rotation.set(_,-f*.24,g);let b=n?[[f*18,-593,131,97,81],[f*15,-401,80,88,76],[f*6,-257,34,75,72]]:[],x=Te(y,s,[...b,[0,-192,15,66,69],[0,-145,13,64,65],[0,-100,4,60,60],[0,-72,0,63,59],[0,-54,0,52,54],[0,-41,0,49,46],[0,-26,0,44,41]],n?18:9,f+2);for(let e of[1.04,1.14,2.65])Y(y,a,1.4,Array.from({length:16},(t,n)=>x(e,n/15)));for(let[e,t,n,r]of[[-34,53,18,l],[-28,52,6,c],[-19,50,12,u],[-12,50,3,d],[-9,49,5,c],[-5,47,11,l]])J(y,r,0,e,0,t,n,80).rotation.x=Math.PI/2;q(y,c,0,-22,0,51,1.2).rotation.x=Math.PI/2,K(y,u,0,-19,50,32,23,8,3),K(y,c,0,-20,54,21,11,4,1);for(let e of[-1,1])t.screw(y,e*6,-20,57,1.7,.1);let S=Te(y,i,[[0,-9,0,43,41],[0,5,0,45,38],[0,23,0,46,33],[0,49,1,51,29],[0,69,0,52,26],[0,84,-1,49,22],[0,94,-1,42,12],[0,99,-4,30,.1]],5,f);for(let e of[.17,.19,.24])Y(y,a,1.1,Array.from({length:26},(t,n)=>S(n*V/25,e)));for(let[e,t]of[1.08,1.57,2.06].entries()){let n=Array.from({length:14},(n,r)=>S(t+(e-1)*(.024*r-.22),.29+.029*r,.13));Y(y,a,1.35,n),Y(y,o,.48,n.map(([e,t,n])=>[e,t,n+1.1]))}let C=[],w=new T;for(let e=0;e<4;e++){let t=f*[-36,-11,14,37][e],n=W(w),r=[13.3,14.6,12.6,10.9][e],s=[1,1.06,.93,.8][e],c=1+e*.11,l=Te(n,i,[[0,-10,-4,r*.89,16],[0,6,2,r,18],[0,23*s,3,r,16],[0,42*s,0,r*.94,14],[0,57*s,-6*c,r,13],[0,70*s,-17*c,r*.92,12],[0,79*s,-29*c,r*.82,10],[0,82*s,-36*c,6,6],[0,83*s,-38*c,.08,.08]],6,7*e);for(let e of[.67,2.47])Y(n,o,.51,Array.from({length:42},(t,n)=>l(e,.16+n*.018,-.12)));for(let e of[.49,.67])Y(n,a,.37,Array.from({length:14},(t,n)=>l(.62+n*.146,e,.04)));be(n),n.position.set(t,[75,80,77,68][e],0);let u=-.058*e-(f<0?.065:0);C.push((t,r,i,a)=>{if(a){let r=t*(f<0?.86:.53)-e*.34+f,a=.31+.053*e+.094*Math.sin(r)+.048*Math.sin(r*2.17);n.rotation.x=u-a-(.42+.05*e)*i,n.rotation.z=-f*[-.069,-.011,.04,.088][e]*(1-i*.46)+f*.011*Math.cos(r);return}let o=.53+.35*Math.sin(t*1.46-f-e*.62)+.12*Math.cos(t*.63+f);n.rotation.x=u-(.075+r*.16)*o-(.23+.034*e)*i,n.rotation.z=-f*[-.18,-.04,.1,.22][e]+f*.049*o*r})}let E=W(w,f*-36,29,-9);E.rotation.z=f*.92,E.rotation.y=f*.12;let D=Te(E,i,[[0,-12,-1,15,16],[0,6,-1,22,21],[0,24,-6,19,18],[f*2,41,-9,16,16],[f*6,59,-12,14,15],[f*9,72,-18,13,12],[f*11,80,-21,8,8],[f*12,83,-23,.1,.1]],4,f);Y(E,a,1.15,Array.from({length:16},(e,t)=>D(1.35,.05+t*.061,.1))),be(y);let O=r?De(w):void 0;return v.add(y,O?.moving??w),(e,t,n,r,i)=>{let a=Math.sin(e*.79+f)+.24*Math.sin(e*2.21),o=i?i.free:I.smoothstep(e,116,122)*(1-I.smoothstep(e,178,182)),s=o*Math.sin(.57*e+f*1.6),c=f>0&&i?.natural?Math.max(i.objects[0],i.objects[2]):0,l=i?.natural?c*.99+.47*i.load+.62*Math.max(0,i.recoil)+.31*(1+Math.sin(e*(f>0?.59:1.02)+f)):i?-.71*t+1.57*Math.max(0,i.recoil)+.76*Math.sin(e*.72+f)*(.37+.4*o)+.42*i.objects[0]:n+.38*t;for(let t of C)t(e,o,l,i?.natural);E.rotation.z=f*(.92-.22*l+.062*s),i?.natural&&(E.rotation.z=f*(.62+.28*c-.11*l+.08*s),E.rotation.y=f*(.27+c*.48),E.rotation.x=-.13*l+.54*c),O?.pose(),v.position.set(p+3*a-69*n+f*r+11*s,m+3*a-t*16+63*n+(39*o+19*s)*(1-n),h+4*a+53*n-17*s),v.rotation.z=g+f*.026*a-.17*n+f*.084*s,v.rotation.x=_+.09*s-.03*t}}let p=f(1,253,-165,-658,.72,-.61),m=f(-1,-88,-188,-600,-.99,-.42);return(e,t=0,n=0,r=0,i)=>{p(e,t,n,r*.33,i),m(e,t,0,r,i)}}var ke=i+254,Z=146/(2*ke),Ae=Math.sqrt(398600.435507/ke**3),je=64.95*n,Me=Math.asin(Math.sin(63*n)/Math.sin(je)),Ne=e=>Math.atan2(Math.cos(je)*Math.sin(e),Math.cos(e));2*Math.PI/Ae;function Pe(e){let t=Ae*(152+e),n=t;for(let e=0;e<4;e++)n=t+Z*Math.sin(n);let r=Me+Math.atan2(Math.sqrt(1-Z*Z)*Math.sin(n),Math.cos(n)-Z),a=97+o*(Ne(r)-Ne(Me))-(152+e)*360/86164.09,s=o*Math.asin(Math.sin(je)*Math.sin(r)),c=ke*(1-Z*Math.cos(n))-i;return{lat:s,lng:a,km:c,dip:Math.acos(i/(i+c))}}function Fe(e){let t=6.35+e/3600,n=2*Math.PI*(101+(t-12)/24)/365,{sin:i,cos:a}=Math,s=229.18*(75e-6+.001868*a(n)-.032077*i(n)-.014615*a(2*n)-.040849*i(2*n)),c=.006918-.399912*a(n)+.070257*i(n)-.006758*a(2*n)+907e-6*i(2*n)-.002697*a(3*n)+.00148*i(3*n);return r(c*o,180-15*t-s/4)}function Q(e,t,n,r,i,a,o=600){e.fillStyle=a,e.font=o+` `+i+`px "DejaVu Sans",sans-serif`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillText(t,n,r)}function Ie(e,t,n,r,i){e.fillStyle=i,e.beginPath(),e.arc(t,n,r,0,V),e.fill()}function $(e,t,n){let r=H(53);for(let i=0;i<t*n*.36;i++){let a=r()*t,o=r()*n;e.fillStyle=r()<.5?`#2d1f1330`:`#ffeebb47`,e.fillRect(a,o,.35+r()*.48,.5),i%109==0&&(e.strokeStyle=`#48372e44`,e.lineWidth=.28,e.beginPath(),e.moveTo(a,o),e.lineTo(a+r()*7-2,o+r()*3),e.stroke())}}function Le(){return U(1504,1504,e=>{e.scale(4,4);let t=`#28251d`;e.fillStyle=`#cdc7b1`,e.fillRect(0,0,376,376),e.strokeStyle=`#514e41`,e.lineWidth=1,e.beginPath(),e.roundRect(21,15,223,207,23),e.stroke(),Q(e,`ВИТКИ`,203,23,6,t),Q(e,`КОРРЕКЦИЯ`,200,115,6,t),Q(e,`ГЛОБУС`,94,70,6,t),Q(e,`МЕСТО`,194,145,6,t),Q(e,`ПОСАДКИ`,194,153,6,t),Q(e,`СПУСК`,91,208,6,t),Q(e,`ТЕКУЩЕЕ`,195,205,6,t);for(let r=0;r<6;r++)e.save(),e.translate(191,80),e.rotate((-50+r*31)*n),e.fillStyle=t,e.fillRect(-.6,-25,1.2,6),r<5&&Q(e,String(r),0,-31,6,t),e.restore();for(let[n,r,i]of[[51,245,`ВРЕМЯ`],[146,245,`КАБИНА`],[238,245,`СОСТАВ`],[317,282,`ДАВЛЕНИЕ`]])Q(e,i,n,r,6,t);for(let[t,n,r]of[[94,139,60],[50,296,41],[146,296,41],[239,296,41],[317,327,41]]){let i=e.createRadialGradient(t,n,r*.74,t-5,n+4,r*1.35);i.addColorStop(0,`#241905ce`),i.addColorStop(1,`#24190500`),e.fillStyle=i,e.fillRect(t-66,n-66,132,132)}$(e,376,376)})}function Re(e){return U(384,384,t=>{t.scale(2,2),t.translate(96,96);let n=`#eee2be`,r=`#8cd9e9`,i=`#f2ad65`;Ie(t,0,0,96,`#10151b`);let a=(e,n,r,i,a,o,s,c,l)=>{for(let u=0;u<=i;u++){let d=o+s*u/i;t.save(),t.translate(e,n),t.rotate(d),t.fillStyle=l,t.fillRect(-.9,-r,u%a===0?2.3:1,u%a===0?8:4),u%a===0&&(t.translate(0,16-r),t.rotate(-d),Q(t,c[u/a]??``,0,0,r>55?12:9,l)),t.restore()}};if(!e)a(0,0,88,60,5,0,V,[`12`,`1`,`2`,`3`,`4`,`5`,`6`,`7`,`8`,`9`,`10`,`11`],n),a(0,32,24,30,5,0,V,[`60`,``,`20`,``,`40`],n),a(0,-32,24,30,5,0,V,[`60`,``,`20`,``,`40`],n);else{let o=[[``],[`0`,`10`,`20`,`30`,`40`],[`0`,`10`,`20`,`30`,`40`],[`0`,`100`,`200`,`300`,`400`]][e];a(0,-5,81,40,10,-1.22,2.44,o,n),Q(t,[``,`°C`,`O₂  %`,`ТДУ`][e],0,-40,11,n);let s=[`0`,``,`150`,``,`300`],c=[`0`,``,`1`,``,`2`];a(-36,29,36,20,5,-2.2,4.4,e===3?s:e===2?c:[`0`,``,`50`,``,`100`],i),a(36,29,36,20,5,-2.2,4.4,e===3?s:c,r),Q(t,[``,`%`,`CO₂ %`,`I`][e],-36,43,10,i),Q(t,[``,`атм`,`ОТС.`,`II`][e],36,43,9,r)}t.strokeStyle=`#746e5d`,t.lineWidth=1,t.beginPath(),t.arc(0,0,92,0,V),t.stroke(),t.translate(-96,-96),$(t,192,192)})}function ze(e,t){return U(384,e.length*70,n=>{n.fillStyle=`#101616`,n.fillRect(0,0,n.canvas.width,n.canvas.height),e.forEach((e,r)=>{for(let i=0;i<e.length;i++){let a=384/e.length;n.fillStyle=t?i?`#cd480c`:`#fb9f3a`:`#30241e`,n.fillRect(i*a+5,r*70+4,a-10,62),Q(n,e[i],(i+.5)*a,r*70+37,e[i].length>7?20:25,t?`#371806`:`#ac5339`)}}),$(n,n.canvas.width,n.canvas.height)})}function Be(e){return new v({uniforms:{atlas:{value:e}},vertexShader:`
 varying vec2 ll;
 varying vec3 n;
 void main(){
 ll=uv;
 n=normalMatrix*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,fragmentShader:`
 varying vec2 ll;
 varying vec3 n;
 uniform sampler2D atlas;
 void main(){
 vec4 t=texture2D(atlas,ll);
 vec2 f=ll*vec2(36.,18.);
 vec2 d=abs(fract(f+.5)-.5)/max(fwidth(f),vec2(.0001));
 float line=1.-smoothstep(.16,.92,min(d.x,d.y));
 vec3 globe=mix(vec3(.41,.21,.057)+t.rgb*.76,vec3(.18,.39,.40),t.a);
 globe*=1.-line*.69;
 vec3 N=normalize(n);
 globe*=.22+max(dot(N,normalize(vec3(.4,.53,1.))),0.);
 globe+=vec3(.31,.41,.49)*pow(max(0.,dot(N,normalize(vec3(.33,.45,1.)))),42.);
 gl_FragColor=vec4(globe,1.);
 #include <colorspace_fragment>
 }`})}function Ve(e,t){let r=Pe(t);e.set(r.lat*n,-Math.PI/2-r.lng*n,0,`XYZ`)}function He(e,t,r,i,a,o=!1){let{ivory:s,black:c,blue:u,steel:d,copper:f,red:p,rubber:m,screw:h}=r,g=W(e,-250,-24,-874);g.rotation.set(-.08,.41,-.065);let _=W(t);_.position.copy(g.position),_.rotation.copy(g.rotation),K(g,u,0,0,-57,389,386,87,19),K(g,c,0,0,-27,387,383,32,13),K(g,s,0,0,-11,382,383,21,10),K(g,X(16777215,.22,.56,Le()),0,0,-4,376,376,9,4);for(let[e,t]of[[-173,173],[61,173],[171,173],[-175,-171],[169,-169],[74,-170],[-126,-164],[57,-34],[-170,-35]])h(g,e,t,1,5,e);J(g,c,-94,49,3,62,6),q(g,u,-94,49,8,55,6),q(g,f,-94,49,9,51,1.4);let v=G(_,Be(i),new S(51,96,64),-94,49,7);for(let e=0;e<4;e++){let t=e*V/4;K(g,c,-94+Math.cos(t)*9,49+Math.sin(t)*9,58.5,e%2?.65:10,e%2?10:.65,.5)}for(let e of[-1,1])J(g,c,-94+e*57,-3,5,9,10),J(g,d,-94+e*57,-3,11,7,8),h(g,-94+e*57,-3,16,5,e);let y=[];function b(e,t,n,r,i,a=!1){K(g,c,e,t,4,n+9,r+10,10,4);let o=X(16777215,.05,.39,ze(i,a));o.emissiveMap=o.map,o.emissive.setRGB(1,.8,.58),o.emissiveIntensity=a?.88:.075,a&&y.push(o),K(a?_:g,o,e,t,9,n,r,3,1);for(let r of[-1,1])h(g,e+r*(n/2+2),t,10,1.7,r)}b(-94,144,113,35,[[`I`,`II`,`III`],[`10`,`20`,`30`,`40`,`50`,`60`]],!0);let x=K(_,p,-145,132,13,2.5,16,3),C=[-131.67,-94,-56.33].map(e=>K(_,m,e,152.5,11.5,36,15.4,.6)),w=K(_,new P({map:U(512,152,e=>{e.fillStyle=`#ffad4c`,e.fillRect(0,0,512,152),Q(e,`ПРИГОТОВИТЬСЯ`,256,43,42,`#3d1907`),Q(e,`К КАТАПУЛЬТИРОВАНИЮ`,256,104,36,`#3d1907`),$(e,512,152)})}),125,-80,13,83,23,1.2);b(14,148,43,15,[[`0`,`0`,`1`]]),b(125,118,83,103,[[`АВТ`,`РУЧ`],[`СПУСК 2`],[`ТДУ`],[`КОНТРОЛЬ`],[`РЕЗЕРВ`]]),b(125,44,83,21,[[`СПУСК 1`]],!0),b(125,-19,83,86,[[`ОРИЕНТ.`],[`ДВИГАТЕЛЬ`],[`РАЗДЕЛ.`],[`ПЕРЕГРУЗКА`]]),b(125,-80,83,20,[[`ПОСАДКА`]]);for(let[e,t,n]of[[3,108,15],[7,10,9]])if(J(g,d,e,t,3,n+4,6),!a){J(g,c,e,t,15,n,22,18),q(g,u,e,t,24,n-1,1.3);for(let r=0;r<16;r++){let i=V*r/16;J(g,u,e+n*Math.cos(i),t+n*Math.sin(i),18,1.3,14,8)}K(g,s,e-3,t+4,26,2,n*.8,1).rotation.z=.63}let T=U(256,256,e=>{let t=e.createLinearGradient(60,4,163,224);t.addColorStop(0,`#91c7ef98`),t.addColorStop(.31,`#6b9cc432`),t.addColorStop(.319,`#78afca00`),t.addColorStop(1,`#eb9c6431`),e.fillStyle=t,e.fillRect(0,0,256,256),e.beginPath(),e.strokeStyle=`#ecf9ff99`,e.lineWidth=2,e.arc(128,128,122,3.85,5.58),e.stroke()}),D=new P({map:T,transparent:!0,depthWrite:!1}),O=[],A=new Map,j=[],M=o?new ue(new l(1,1,1,16).rotateX(Math.PI/2),f,13):null,ee=new E;M&&_.add(M);let N=new ae(new k(-4,-123,15),186);for(let[e,[t,n]]of[[-137,-108],[-42,-108],[51,-108],[129,-139]].entries()){J(g,c,t,n,5,42,10,72),q(g,u,t,n,12,38,4),q(g,d,t,n,14,35,1.4),G(g,new P({map:Re(e)}),new L(35,80),t,n,11),G(g,D,new L(35,80),t,n,18);let r=(e,r,i,a,o,s,c)=>{let l=W(_,t+e,n+r,c);if(M){let e=A.get(o);e||(e=new ue(new ce,o,13),e.boundingSphere=N,e.count=0,A.set(o,e),_.add(e));let t=s*1.34;j.push({bar:e,slot:e.count++,blade:new E().makeScale(s,i*1.26,.65).setPosition(0,i*.36,0),pin:new E().makeScale(t,t,.7).setPosition(0,0,.6)}),l.matrixAutoUpdate=!1}else K(l,o,0,i*.36,0,s,i*1.26,.65),J(l,f,0,0,.6,s*1.34,.7,16);l.rotation.z=-a,O.push(l),l.userData.rest=-a};if(!e)r(0,0,18,0,s,2.2,15),r(0,0,26,0,s,1.6,16),r(0,-12,9,0,p,1,13),r(0,12,9,0,s,1,13);else{let t=(e,t,n=4.4)=>(e/t-.5)*n,n=t(155,300);r(0,2,26,[0,t(20,40,2.44),t(21.5,40,2.44),t(320,400,2.44)][e],s,1.4,13),r(-13,-11,12,[0,t(65,100),t(.4,2),n][e],f,1,14),r(13,-11,12,[0,t(1,2),t(1,2),n][e],s,1,14)}}if(M){M.count=j.length,M.boundingSphere=N;for(let e of[M,...A.values()])e.instanceMatrix.setUsage(se)}let F=W(g,-193,0,-8);F.rotation.y=.47,K(F,c,-102,5,-18,204,410,50,13),K(F,X(16777215,0,.58,U(640,1224,e=>{e.scale(3,3),e.fillStyle=`#20231f`,e.fillRect(0,0,214,408);for(let t=0;t<4;t++){e.fillStyle=`#a9a88d`,e.fillRect(8,98+t*79,196,1),Q(e,[`СВЯЗЬ`,`ОСВЕЩЕНИЕ`,`ВЕНТИЛЯЦИЯ`,`ОРИЕНТАЦИЯ`][t],112,112+t*79,8,`#eee4cc`);for(let n=0;n<3;n++)Q(e,`ВКЛ`,40+64*n,128+t*79,6,`#eee4cc`)}Q(e,`ГРОМКОСТЬ`,137,29,9,`#f6eacf`),$(e,214,408)})),-103,5,7,205,400,4,2);for(let e=0;e<4;e++)for(let t=0;t<3;t++){let n=-42-61*t,r=56-e*77;J(F,u,n,r,13,12,9,6),J(F,f,n,r,18,8,4),a||(J(F,d,n,r+(t===1?-7:6),26,4,26).rotation.x=t===1?.55:-.53)}a?a(_,F,r):(J(F,m,-72,141,22,26,31,24),K(F,s,-67,152,38,3,18,1).rotation.z=-.35);for(let e of[-153,124])J(g,d,-193,e,1,7,52).rotation.x=Math.PI/2;return(e,t=126,r=0,i)=>{Ve(v.rotation,Math.max(-152,Math.min(3888,e))),i&&v.rotation.set(i.lat*n,-Math.PI/2-i.lng*n,0,`XYZ`);for(let[e,n]of y.entries()){let r=t>=117&&t<194&&(e===1||t<184||t>=185);n.emissiveIntensity=r?.88:0,n.color.setScalar(r?1:.023)}w.visible=t>=194&&t<206,C.forEach((e,n)=>{e.visible=t>=185&&t<187-n}),O.forEach((e,n)=>{n>=4&&(e.rotation.z=e.userData.rest+(i?.chatter===void 0?r*.046*Math.sin(t*89+n):.079*(n%2?i.chatter:i.flex))+(n===10?1.952*I.smoothstep(t,180,184):n===11?682/300*I.smoothstep(t,183.8,184):0))}),i?.temp!=null&&(O[4].rotation.z+=(20-i.temp)/40*2.44);let a=33660+e;if(O[0].rotation.z=-V*a/43200,O[1].rotation.z=-V*a/3600,O[2].rotation.z=-V*Math.floor(e*5)/300,O[3].rotation.z=-V*Math.max(0,840.3+e)/3600,i)for(let e=0;e<4;e++)O[e].rotation.z+=.024*i.chatter;if(M){for(let e=0;e<j.length;e++){let t=O[e],{bar:n,slot:r,blade:i,pin:a}=j[e];t.updateMatrix(),n.setMatrixAt(r,ee.multiplyMatrices(t.matrix,i)),M.setMatrixAt(e,ee.multiplyMatrices(t.matrix,a))}for(let e of A.values())e.instanceMatrix.needsUpdate=!0;M.instanceMatrix.needsUpdate=!0}x.position.x=-148+(t>=184?0:Math.max(0,152+e)%3600*108/3600)}}var Ue=new URL(`clouds-DVbVoYve.bin`,import.meta.url).href,We=new URL(`yakutia-DdSY1Y-n.png`,import.meta.url).href,Ge=[[1e3,1e3,1e3,1e3,1e3,846,524,384,264,192,127,69,30,30,40,70,90,90,90,80,107,116,106,106,106,116,144,176,230,330,454,541,636,648,536,477,436,400,361,323,250,230,210,190,170,150,130],[998,991,983,986,992,911,714,478,324,246,165,108,50,69,99,150,180,206,214,208,199,190,164,146,129,136,170,239,336,521,754,922,986,986,798,690,637,558,480,395,371,350,341,348,364,364,364],[994,922,829,745,894,846,510,380,287,243,190,144,135,222,298,364,364,354,351,319,272,208,253,317,360,343,339,336,442,577,736,924,973,975,957,894,742,612,489,365,335,351,398,488,604,744,761],[1e3,974,922,837,824,718,376,287,226,181,154,135,162,281,375,456,427,396,380,364,329,289,292,307,320,304,299,323,455,600,748,950,992,987,968,914,799,760,670,534,547,570,597,593,638,731,730],[1e3,1e3,996,967,818,556,300,182,126,79,69,88,145,270,371,451,401,336,312,357,386,434,311,185,40,50,98,198,394,569,728,896,932,894,832,809,827,908,880,837,849,845,808,649,486,346,240],[1e3,999,995,972,819,570,285,163,79,40,20,49,88,200,271,312,269,251,227,384,560,827,621,370,89,40,10,78,293,590,897,829,724,310,290,320,490,700,779,720,558,487,439,363,261,208,182],[997,1e3,1e3,1e3,881,656,380,190,79,20,10,20,50,146,183,191,189,215,218,391,595,897,704,445,129,40,0,50,300,538,741,590,210,170,130,140,190,150,521,469,278,130,140,244,352,462,489],[992,1e3,1e3,1e3,953,785,545,303,126,30,10,0,30,100,130,110,173,217,244,355,538,750,618,428,168,70,60,130,414,403,120,60,20,0,0,0,10,20,20,10,0,10,20,358,652,866,881],[986,998,1e3,1e3,972,855,600,367,163,69,20,0,40,88,154,208,402,533,647,492,410,411,422,441,470,518,563,609,687,661,539,564,529,436,551,617,630,485,353,257,272,241,116,98,343,544,617],[975,995,997,981,962,868,648,442,268,163,88,30,50,120,174,199,364,535,701,656,502,200,244,402,609,743,841,902,910,895,855,863,854,827,856,876,881,672,492,376,410,370,231,98,78,454,522],[950,982,976,897,846,785,698,533,394,304,199,98,40,190,198,30,30,181,432,812,762,199,136,328,696,852,965,1e3,1e3,999,1e3,1e3,1e3,1e3,982,966,1e3,725,505,398,432,431,358,98,59,735,762],[763,834,828,743,735,677,512,391,308,261,240,206,128,199,351,582,561,467,305,425,386,181,100,180,353,857,983,1e3,945,883,845,752,729,741,794,808,870,816,780,752,574,428,324,485,672,865,879],[617,754,817,816,809,687,343,292,259,247,253,228,147,188,362,620,584,458,199,120,243,296,217,130,236,770,916,913,772,612,479,304,261,348,586,784,894,922,940,932,731,619,571,680,797,888,880],[636,867,969,1e3,995,789,238,265,274,276,226,170,90,135,135,107,69,79,100,303,442,536,405,333,333,254,209,172,125,79,89,97,198,414,614,693,641,746,795,801,860,901,930,744,663,808,774],[800,928,940,834,815,643,205,167,130,140,160,170,170,149,109,70,30,10,0,0,0,0,0,88,145,244,482,725,642,576,528,372,279,289,475,570,564,651,738,810,899,945,967,829,681,646,706],[843,906,863,613,589,487,206,120,80,80,100,130,170,174,136,60,30,10,0,0,0,0,30,351,415,524,739,848,756,668,589,402,271,221,364,430,638,701,782,871,924,949,959,842,692,568,530]];function Ke(e,t){let n=new te(e,t,e.length/t,ge);return n.magFilter=n.minFilter=pe,n.needsUpdate=!0,n}function qe(){let e=19610412,t=new Uint8Array(262144);for(let n=0;n<t.length;n++)e=Math.imul(e,1664525)+1013904223,t[n]=e>>>24;let n=Ke(t,512);return n.wrapS=n.wrapT=z,n.generateMipmaps=!0,n.minFilter=F,n}var Je=new x().setFromEuler(new C(.06,-.414,-.045));async function Ye(e,a,o){let c=new t;await c.build(e,a,null,!1,()=>{});let l=await new ee().loadAsync(We);l.anisotropy=8;let d=o?new te(new Uint8Array(await(await fetch(o)).arrayBuffer()),1201,1081,j):null;d&&(d.generateMipmaps=!0,d.minFilter=oe,d.magFilter=pe,d.anisotropy=4,d.needsUpdate=!0);let f=Ke(new Uint8Array(await(await fetch(Ue)).arrayBuffer()),192);f.wrapS=z;let p=new g;p.add(c.mesh);let h=new A(24,1,.001,12),_=new m(832,832),y=c.uniforms.sun.value;c.uniforms.camP.value=h.position,c.uniforms.snowLine.value=s(102),c.uniforms.haze.value.set(.032,.136,.275),c.uniforms.saturation.value=.86,c.uniforms.exposure.value=1.09;let b=new O,x=o&&!new URLSearchParams(location.search).has(`e5`)?await ve(()=>import(`./firmament-C9Nr44Ol.js`),__vite__mapDeps([0]),import.meta.url):null,S=x?.neighbourhood(),C=new O,T=new v({uniforms:{catalogue:{value:S??f},epoch:{value:C},modern:{value:+!!x},windowFrame:{value:new O().setFromMatrix4(new E().makeRotationFromQuaternion(Je.clone().invert()))},lean:{value:0},glare:{value:0},atlas:c.uniforms.baked,scope:{value:0},globalCover:{value:f},orbitMode:{value:0},atlantic:{value:0},visor:{value:0},sunEdge:{value:0},eastern:{value:d??l},relief:{value:l},earthMap:{value:_.texture},sun:{value:y},eye:{value:b},cam:{value:h.position},noiseMap:{value:qe()},weather:{value:Ke(Uint8Array.from(Ge.flat(),e=>Math.round(e*.255)),Ge[0].length)},halfSide:{value:Math.tan(h.fov*n/2)}},vertexShader:`
 varying vec2 st;varying vec2 parallax;varying vec4 through;
 uniform float lean;uniform mat3 windowFrame;
 void main(){
 through=vec4(0.);parallax=vec2(0.);
 if(lean>0.){
 vec3 v=windowFrame*((modelMatrix*vec4(position,1.)).xyz-cameraPosition);
 through=vec4(v,smoothstep(840.,967.,-(windowFrame*cameraPosition).z));
 vec3 q=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
 vec3 o=inverse(modelMatrix)[3].xyz;
 parallax=(position.xy-q.xy)/max(1.,q.z-position.z)-(position.xy-o.xy)/max(1.,o.z-position.z);
 }
 st = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);}
 `,fragmentShader:Xe}),D=new k,M=new k,N=new k,P=new k,F=0;function L(t,a=0,o=0,s=Pe(t),l=0){let{lat:u,lng:d}=s,f=Math.max(26,s.km)*(1+33e3/Math.max(26,s.km))**a,m=Math.acos(i/(i+f));T.uniforms.orbitMode.value=l,T.uniforms.atlantic.value=Number(l>1.5&&t>1880),T.uniforms.visor.value=a,y.fromArray(Fe(t)),D.fromArray(r(u,d)),M.fromArray(r(0,d+90)),N.crossVectors(D,M),h.position.copy(D).multiplyScalar(1+f/i);let g=I.smoothstep(t,1850,2660),v=Math.atan2(y.dot(M),y.dot(N)),S=I.lerp(135*n,v,g),w=I.lerp(m+(3.1-4*g)*n,Math.PI/2-1e-5,a);if(l>1.5){let e=(e,n)=>I.smoothstep(t,e,n),r=I.euclideanModulo(v,Math.PI*2);S=I.lerp((125-19*e(110,234))*n,r,e(263,698)),S=I.lerp(S,51*n,e(3210,3710)),w=m+(3.2+8.4*(e(142,243)-e(275,456))-4.7*e(510,840)+3.9*e(2985,3550))*n;let i=1.74*n*(e(2430,2850)-e(2920,3340));if(i>0){let e=Math.asin(D.dot(y))+i;y.addScaledVector(D,-D.dot(y)).normalize().multiplyScalar(Math.cos(e)).addScaledVector(D,Math.sin(e))}}T.uniforms.sunEdge.value=Math.asin(y.dot(D))+m,P.copy(N).multiplyScalar(Math.cos(S)).addScaledVector(M,Math.sin(S)).multiplyScalar(Math.cos(w)).addScaledVector(D,-Math.sin(w)),h.up.copy(D),h.lookAt(P.add(h.position)),h.rotateZ(l>1.5?o-.08*Math.cos(t*.003):(14+t*.155)*n*(1-g)*(1-a)+o),h.updateMatrixWorld(),b.setFromMatrix4(h.matrixWorld),F=f,l>1.5?x?.catalogueTime(t,C):(c.update(h,f),e.setRenderTarget(_),e.render(p,h),e.setRenderTarget(null))}function ne(e){return new v({uniforms:{...T.uniforms,scope:{value:e}},vertexShader:T.vertexShader,fragmentShader:Xe})}let re=()=>c.update(h,F);function ie(){let e=new u,t=new O,n=new v({uniforms:{...T.uniforms,lens:{value:e},orientation:{value:t}},vertexShader:`varying vec2 st,parallax;varying vec4 through;
        void main(){st=uv;through=vec4(0.);parallax=vec2(0.);gl_Position=vec4(position.xy,.999999,1.);}`,fragmentShader:`uniform vec2 lens;uniform mat3 orientation;
`+Xe.replace(`uv * halfSide+parallax, -1.`,`uv * lens, -1.`).replace(`vec3 ray = eye * normalize`,`vec3 ray = eye * orientation * normalize`),depthWrite:!1,depthTest:!1}),r=new B(new w(2,2),n);return r.frustumCulled=!1,r.renderOrder=-20,{sky:r,lens:e,orientation:t,eye:b,sun:y}}return{material:T,draw:L,earth:c,port:ne,refine:re,surroundings:ie}}var Xe=`
varying vec2 st;varying vec2 parallax;varying vec4 through;
uniform float modern,glare;
uniform sampler2D catalogue;
uniform mat3 epoch;
uniform sampler2D atlas,globalCover,earthMap, relief, eastern, weather, noiseMap;
uniform vec3 cam, sun;
uniform mat3 eye;
uniform float atlantic,scope,halfSide, orbitMode, visor, sunEdge;
float grain(vec2 p) { return texture2D(noiseMap, p/512.).r - .5; }
float cloud(vec2 p, float cover) {
 mat2 R = mat2(1.76,1.03,-1.03,1.76);
 if(orbitMode>1.5){
 vec2 q=p*vec2(.007,.010);
 if(modern>.5){
 q=mat2(.915,.404,-.404,.915)*q;
 q+=vec2(2.2*grain(q*.223),1.7*grain(.17*q+72.));
 }
 q+=.84*vec2(grain(.47*q+54.),grain(q*.59));
 vec2 eddy=vec2(grain(q*.86),grain(q*.87+73.));
 q+=eddy*.51;
 float w=.95*grain(q)+.49*grain(R*q+6.)+.32*grain(q*4.2);
 w+=.17*grain(q*8.5)+.10*grain(q*18.)+.061*grain(q*36.);
 return smoothstep(.23,.81,.155+.619*cover+.935*w);
 }
 vec2 q = p * .043;
 q += vec2(grain(q*.38),grain(q*.38+63.)) * 1.4;
 float a = grain(q);
 float sum = a;
 for(int j=1; j<7; j++) {
 q = R*q + 19.;
 sum += grain(q)*exp2(-.68*float(j));
 }
 return smoothstep(.27,.81, cover + sum*.64 + .13*grain(p*.33));
}
vec3 knownStar(vec3 ray){
 vec3 u=normalize(epoch*ray);
 vec2 p=(vec2(atan(u.y,u.x)/6.2831853,asin(clamp(u.z,-1.,1.))/3.14159265)+.5)*vec2(2048.,1024.);
 vec4 k=texture2D(catalogue,(floor(p)+.5)/vec2(2048.,1024.))*255.;
 vec2 offset=(fract(p)-.5)*vec2(length(u.xy),1.)-(k.xy-128.)/31.;
 float angular=max(length(dFdx(ray)),length(dFdy(ray)))*325.949;
 float m=6.-k.z/32.;
 float alpha=smoothstep(0.,1.5,5.3-1.17*glare-m);
 float adapt=smoothstep(.0,1.22,-glare);
 float flux=clamp(exp2((1.8-m)*.83),.13,3.)*(1.+5.55*adapt);
 float width=max(.109,angular)*(.47+.11*min(flux,3.)+.18*adapt);
 float d=dot(offset,offset)/(width*width);
 return mix(vec3(1.,.8,.59),vec3(.83,.92,1.),k.w/255.)*alpha*flux*(exp(-.92*d)+.032*exp(-.095*d));
}
float stars(vec3 ray){
 vec3 p=normalize(ray);
 vec2 r=vec2(atan(p.z,p.x),asin(clamp(p.y,-1.,1.)))*13.;
 vec2 cell=floor(r);
 vec3 a=fract(cell.xyx*vec3(.11369,.13787,.13973));
 a+=dot(a,a.yzx+19.19);
 vec3 k=fract((a.xxy+a.yzz)*a.zyx);
 float d=length(fract(r)-(.15+.70*k.xy));
 return step(.70,k.z)*(.28+.72*k.x)*(exp(-d*d*3800.)+.13*exp(-d*d*520.));
}
void main(){
 vec2 uv = st * 2. - 1.;
 vec3 ray = eye * normalize(vec3(uv * halfSide+parallax, -1.));
 if(scope<.5&&through.w>0.)ray=normalize(mix(ray,eye*normalize(through.xyz),through.w));
 float radius=length(uv);
 if(scope>.5){
 vec3 up=normalize(cam);
 vec3 forward=normalize(cross(up,eye[0]));
 vec3 right=cross(forward,up);
 vec3 az=(right*uv.x+forward*uv.y)/max(.0001,radius);
 float dip=acos(1./length(cam));
 float d=radius<.63?1.570796-radius*radians(3.5)/.63:dip+(.812-radius)*.78;
 ray=scope>1.5 ? eye*normalize(vec3(uv*halfSide+parallax,1.)) : normalize(az*cos(d)-up*sin(d));
 }
 float b = dot(cam,ray);
 float h = (length(cam - b*ray) - 1.)*6371.;
 if(b>=0.)h=500.;
 vec3 col = vec3(.001,.0014,.003);
 if (h < 0.) {
 vec3 p = cam + ray * (-b - sqrt(max(0., b*b-dot(cam,cam)+1.)));
 vec3 normal = normalize(p);
 float slant = max(.001, -dot(normal, ray));
 vec3 ground = orbitMode>1.5?vec3(0.):texture2D(earthMap,st).rgb;
 vec3 ex = vec3(-.8660254,0.,.5), ny = vec3(.4330127,.5,.75);
 if(atlantic>.5){ ex=vec3(0.,0.,-1.);ny=vec3(.374607,.927184,0.); }
 vec2 xy = vec2(dot(p,ex),dot(p,ny))*6371.;
 if(modern>.5)xy+=vec2(grain(xy*.004+11.),grain(xy*.006-31.))*6.;
 vec2 light = vec2(dot(sun,ex),dot(sun,ny));
 vec2 cell = vec2((degrees(atan(-p.z,p.x))/1.875 - 42. + .5)/47.,
 ((75.235 - degrees(asin(p.y)))/1.9046 + .5)/16.);
 vec2 ll = degrees(vec2(atan(-p.z,p.x),asin(p.y)));
 float sea=0.;
 if(scope>.5||orbitMode>1.5){
 vec4 landMap=texture2D(atlas,ll/vec2(360.,180.)+.5);
 sea=landMap.a;
 ground=mix(landMap.rgb,vec3(.03,.14,.26),sea);
 if(orbitMode>1.5){
 vec3 terrain=pow(max(landMap.rgb,vec3(.0001)),vec3(.86))*vec3(1.24,1.21,.99);
 vec3 ocean=vec3(.022,.092,.192)+vec3(.11,.17,.2)*grain(xy*.006)*.26;
 ground=mix(terrain,ocean,sea);
 }
 }
 vec2 tile = (ll-vec2(106.,48.))/vec2(45.,20.);
 vec3 bed = texture2D(relief,tile).rgb;
 vec2 edge = min(tile,1.-tile);
 float land = smoothstep(.0,.06,min(edge.x,edge.y))*smoothstep(.001,.024,bed.x);
 if(orbitMode>1.5&&ll.x>150.&&ll.x<170.&&ll.y>47.&&ll.y<65.){
 vec2 at=(ll-vec2(150.,47.))*60.;
 vec2 height=texture2D(eastern,(at+.5)/vec2(1201.,1081.)).rg;
 bed=vec3(height.r*1.6,height.g,0.);
 land=(1.-sea)*smoothstep(0.,.018,bed.r);
 }
 float cover = texture2D(weather,cell).r;
 if(any(lessThan(cell,vec2(.0))) || any(greaterThan(cell,vec2(1.)))) {
 cover=texture2D(globalCover, vec2(ll.x/360.+.5/192.,(.5+(88.542-ll.y)/1.90413)/94.)).r;
 }
 float heightKm=modern>.5?mix(2.3,7.8,smoothstep(-.39,.4,grain(xy*.0043+31.))):4.;
 float r = 1.+heightKm/6371.;
 vec3 upper = (cam + ray * (-b - sqrt(max(0.,b*b-dot(cam,cam)+r*r)))) / r;
 vec2 high = 6371.*vec2(dot(upper,ex), dot(upper,ny));
 float c = cloud(high,cover);
 float shade = cloud(xy+light*(orbitMode>1.5?(modern>.5?heightKm:5.)/max(.19,dot(normal,sun)):6.),cover);
 float crest = clamp((c - cloud(high+light*2.6,cover))*.85, -.45,.38);
 float detail = grain(high*.12)*.23 + grain(high*.38)*.16 + grain(high*.85)*.13 + grain(high*2.8)*.18;
 float cirrus = smoothstep(.23,.53, grain(xy*vec2(.016,.07))*.58 + grain(xy*vec2(.07,.26))*.24 + .22*cover);
 if(orbitMode>1.5){
 crest=clamp(2.1*(c-cloud(high+light*6.,cover)),-.36,.26);
 detail=.059*grain(high*.19)+.068*grain(high*.052)+.09*grain(high*.014);
 c*=.91+.11*grain(high*.026);
 float rc=1.+10.5/6371.;
 vec3 tip=(cam+ray*(-b-sqrt(max(0.,b*b-dot(cam,cam)+rc*rc))))/rc;
 vec2 upperXY=6371.*vec2(dot(tip,ex),dot(tip,ny));
 vec2 shear=vec2(.003,.014);
 float strands=grain(upperXY*shear)*.54+.28*grain(upperXY*shear*4.7);
 cirrus=smoothstep(.04,.41,strands+.21*cover)*.63;
 shade=min(1.,shade+.12*smoothstep(.03,.36,grain((xy+light*10.5/max(.19,dot(normal,sun)))*shear)+.19*cover));
 }
 float irradiance = smoothstep(-.1,.68,dot(normal,sun));
 vec3 top = mix(vec3(.17,.32,.56),vec3(1.,.997,.94),.34 + c*.48 + crest + detail);
 col = pow(ground,vec3(1.22)) * (1. - .68*shade) * vec3(.51,.65,.84);
 col *= modern>.5?.95+.07*grain(xy*.019):.88 + .28*grain(xy*.31)+.23*grain(xy*.7);
 if(modern>.5)col+=sea*vec3(.001,.041,.112)*(.84+.34*grain(xy*.005))*(1.-.67*shade);
 float ridge = (bed.g-.502)*2.;
 float cold = .16+bed.r*1.38 + .17*grain(xy*.28) + .25*grain(xy*.067);
 if(orbitMode>1.5&&ll.x>151.)cold=.36+.74*bed.r+grain(xy*.043)*.13;
 float frostLine=cold+ridge*1.18;
 if(modern>.5){
 float catchment=grain(xy*.018)+.56*grain(xy*.042+vec2(23.,57.));
 float basin=grain(xy*.0034+vec2(-57.,42.))+.47*catchment;
 float altitude=.94*bed.r+.18*basin;
 frostLine=.04+.78*smoothstep(.072,.63,altitude)+.18*catchment+
 .12*ridge*smoothstep(.14,.56,bed.r)+.041*grain(xy*.093);
 }
 vec3 snow = mix(vec3(.09,.135,.165),vec3(.93,.96,.99),clamp(frostLine,0.,1.));
 vec2 dx=vec2(.00037,.00083);
 float lena=max(max(texture2D(relief,tile+dx*vec2(1,0)).b,texture2D(relief,tile-dx*vec2(1,0)).b),
 max(texture2D(relief,tile+dx*vec2(0,1)).b,texture2D(relief,tile-dx*vec2(0,1)).b));
 if(modern>.5){
 vec3 fir=mix(vec3(.009,.045,.034),vec3(.109,.191,.124),smoothstep(-.32,.32,grain(xy*.014+62.)));
 snow=mix(fir,vec3(.86,.928,1.),smoothstep(-.03,.97,frostLine));
 }
 float ice=smoothstep(.035,.52,max(bed.b,lena*.59));
 if(modern>.5){
 vec2 k=.76/vec2(textureSize(relief,0));
 float bank=.4*bed.b+.15*(texture2D(relief,tile+k).b+texture2D(relief,tile-k).b+
 texture2D(relief,tile+vec2(-k.x,k.y)).b+texture2D(relief,tile+vec2(k.x,-k.y)).b);
 ice=smoothstep(.013,.7,bank)*(.73+.14*grain(xy*.062));
 }
 vec3 valley=mix(snow,modern>.5?vec3(.44,.71,.81):vec3(.90,1.02,1.13),ice);
 col = mix(col,(valley*.9+ground*.13)*(.99-.69*shade)*vec3(.88,.94,1.),land);
 if(orbitMode>1.5&&land<.5&&sea<.42&&ll.y>43.){
 float mound=grain(xy*.41)*.32+grain(xy*1.05)*.19+grain(xy*2.3)*.12+grain(xy*9.4)*.056;
 float slope=(grain(xy*1.05+.18*light)-grain(xy*1.05))*1.41;
 float cut=abs(grain(xy*.181)+.053*grain(xy*.8)+.02*grain(xy*4.)-.057);
 vec3 steppe=mix(vec3(.113,.094,.065),vec3(.42,.37,.24),smoothstep(-.17,.17,mound));
 steppe=mix(steppe,vec3(.04,.09,.12),1.-smoothstep(.005,.024,cut));
 steppe+=slope*.19;
 if(modern>.5){
 float basin=grain(xy*.013)+.45*grain(xy*.03);
 mound=.52*basin+.18*grain(xy*.075);
 steppe=mix(vec3(.036,.091,.057),vec3(.28,.24,.139),smoothstep(-.27,.36,basin));
 }
 float frost=smoothstep(51.,63.,ll.y);
 steppe=mix(steppe,vec3(.55,.64,.71),frost*smoothstep(-.13,.14,mound));
 col=mix(col,steppe*(.74+.28*irradiance)*(1.-.64*shade),scope>.5&&radius<.63?.79:.36);
 if(scope>.5&&radius<.63)c*=smoothstep(47.,48.,ll.y);
 }
 if(orbitMode>1.5){
 float glitter=pow(max(0.,dot(normal,normalize(sun-ray))),133.);
 col+=sea*glitter*vec3(1.24,.96,.53)*(.8+grain(xy*.14))*(1.-shade*.74);
 col+=sea*vec3(.002,.013,.031);
 col+=(1.-sea)*vec3(.029,.059,.014)*(1.-.91*shade)*(1.-smoothstep(24.,45.,abs(ll.y)));
 }else col += vec3(.009,.036,.065);
 col = mix(col,top*(.43+.64*irradiance),smoothstep(.0,1.,c));
 col = mix(col,vec3(.88,.94,1.),cirrus*.29);
 float air = exp(-slant*10.);
 col = mix(col,vec3(.093,.32,.65),.04 + .88*air);
 col += vec3(.46,.44,.34)*exp(-slant*37.);
 if(orbitMode>1.5){
 float local=dot(normal,sun);
 if(modern>.5)col*=vec3(.00035,.00055,.0015)+vec3(.113,.118,.17)*smoothstep(-.035,.091,local)
 +vec3(.887,.882,.83)*smoothstep(.0,.38,local);
 else col*=vec3(.32,.20,.19)*smoothstep(-.07,.06,local)
 +vec3(.68,.8,.81)*smoothstep(-.012,.4,local)+.0015;
 }
 }
 vec3 rim = vec3(.008,.061,.37)*exp(-max(h,0.)/15.)
 + vec3(.04,.55,1.35)*exp(-max(h,0.)/6.)
 + vec3(1.15,1.6,1.9)*exp(-abs(h)/1.9);
 col = mix(col,rim,smoothstep(-2.,.05,h));
 col += vec3(.16,.34,.53)*exp(-abs(h)/6.);
 col += vec3(.014,.011,.06)*exp(-abs(h-18.)/13.);
 float lit=smoothstep(-.11,.09,sunEdge);
 float facing=max(0.,dot(sun,ray));
 float dawn=exp(-abs(sunEdge)*8.)*pow(facing,28.);
 vec3 amber=vec3(1.,.218,.029);
 if(orbitMode>1.5){
 float sunward=pow(facing,16.);
 float band=sunward*exp(-abs(sunEdge)*17.);
 float clear=smoothstep(-.012,.11,sunEdge);
 col*=.001+.999*clear;
 float tangent=exp(-abs(h-5.)*.14);
 vec3 sunrise=vec3(1.55,.238,.016)*tangent*2.45
 +vec3(.02,.124,.63)*exp(-abs(h-27.)*.055)
 +vec3(.001,.013,.12)*exp(-abs(h-47.)*.037);
 col+=band*sunrise+vec3(.013,.042,.088)*exp(-abs(h-7.)/14.)*(1.-clear)*(.08+.62*sunward);
 if(modern>.5)col+=knownStar(ray)*smoothstep(21.,41.,h)*(1.-smoothstep(-.18,-.025,sunEdge));
 else col+=stars(ray)*smoothstep(27.,65.,h)*(1.-smoothstep(-.135,-.012,sunEdge))*vec3(.96,1.07,1.45);
 float horizon=smoothstep(-2.,2.,h);
 float core=smoothstep(.999981,.999993,facing);
 float emerge=smoothstep(-.009,.006,sunEdge);
 col+=horizon*emerge*(core*vec3(6.,4.,2.)+vec3(2.,1.1,.43)*pow(facing,5800.)
 +vec3(.33,.14,.048)*pow(facing,367.));
 col+=band*amber*(modern>.5?.066*exp(-abs(h)/10.):.135*exp(-abs(h)/37.)+.011);
 }else{
 if(scope>.5&&scope<1.5&&radius>.63){
 col+=vec3(.38,.071,.006)*exp(-abs(sunEdge)*13.)*exp(-abs(h)*.081);
 }
 col*=mix(vec3(.004,.008,.025),vec3(1.),lit);
 col+=amber*dawn*(exp(-abs(h)/14.)*2.6+.21);
 col+=vec3(1.,.78,.5)*pow(facing,1200.)*lit*2.;
 col+=vec3(1.,.94,.82)*smoothstep(.999975,.999991,facing)*lit;
 }
 if(orbitMode<.5&&h<0.) col=mix(col,texture2D(earthMap,st).rgb,visor*.93);
 if(scope>.5 && scope<1.5){
 if(abs(radius-.633)<.03 || (radius>.635&&abs(sin(atan(uv.y,uv.x)*4.))<.048))col=vec3(.009);
 if(radius<.60 && (min(abs(uv.x),abs(uv.y))<.003 || abs(radius-.21)<.003))col*=.12;
 }
 col *= 1.-.22*smoothstep(.58,.99,length(uv));
 gl_FragColor = vec4(col,1.);
 #include <colorspace_fragment>
}`;function Ze(e){let t=new w(1360,880,408,264),n=t.getAttribute(`position`),r=t.getAttribute(`uv`),i=new f,a=[];for(let e=0;e<n.count;e++){let t=n.getX(e),o=n.getY(e),s=(t+o+3*Math.sin(t*.03))/128,c=(t-o+4*Math.sin(o*.04))/128,l=Math.abs(Math.sin(s*Math.PI)*Math.sin(c*Math.PI))**.36,u=Math.sin(o*.59+t*.33+3*Math.sin(c*4))+.53*Math.sin(t*.83-o*.4+Math.cos(s*7)),d=l*22+u*(1-l)*2.8+(t*t+o*o)/3300;n.setZ(e,d),r.setXY(e,s*2,c*2),i.setRGB(.32+.68*l,.32+.68*l,.32+.68*l),a.push(i.r,i.g,i.b)}t.setAttribute(`color`,new R(a,3)),t.computeVertexNormals();let o=U(256,256,e=>{e.fillStyle=`#968e77`,e.fillRect(0,0,256,256);for(let t=0;t<256;t+=3)e.fillStyle=`#cac0a886`,e.fillRect(t,0,1,256),e.fillStyle=`#17191b44`,e.fillRect(0,t,256,1);for(let t=0;t<2;t++){e.fillStyle=`#453d3499`,e.fillRect(0,0,256,4);for(let t=0;t<256;t+=14)e.fillStyle=`#dbd3b8`,e.fillRect(t,1,9,2);e.transform(0,1,1,0,0,0)}});o.wrapS=o.wrapT=z;let s=X(9546403,0,.98,o);s.vertexColors=!0,s.bumpMap=o,s.bumpScale=.33,G(e,s,t,0,0,-1160)}function Qe(e,t,n,r=!1,i){Ze(e);let{blue:a,black:o,steel:s,ivory:c,rubber:u,copper:f,red:p,screw:m}=t,h=r?W(e,438,42,-998):W(e,173,26,-1e3);h.scale.setScalar(r?.56:1.085),h.rotation.set(.06,r?-.414:-.16,-.045);function g(e,t,n,r){G(h,e,new d(n,r,224),0,0,t)}G(h,n,new L(215,192),0,0,-46);let _=new l(191,201,57,192,1,!0).rotateX(Math.PI/2),v=X(1778470,.42,.42);v.side=1,G(h,v,_,0,0,-18),q(h,u,0,0,-37,196,7),q(h,a,0,0,-35,192,2),q(h,o,0,0,-25,193,6),q(h,a,0,0,-18,194,1.25),q(h,a,0,0,-16,195,2),q(h,o,0,0,8,196,7),q(h,a,0,0,13,200,3.5),g(a,11,199,218),q(h,o,0,0,9,215,6),q(h,u,0,0,2,269,13),q(h,a,0,0,-5,276,6),g(c,8,216,264),q(h,c,0,0,1,260,8),q(h,s,0,0,9,253,1),q(h,c,0,0,6,220,4),q(h,u,0,0,-45,253,50);for(let e=0;e<24;e++){let t=V*e/24,n=Math.cos(t),r=Math.sin(t),i=W(h,237*n,237*r,9);i.rotation.z=t,J(i,a,0,0,0,11,2),J(i,s,0,0,1.4,9.8,1.6),J(i,a,0,0,4,8.6,5,6).rotation.z=e*2.64,J(i,s,0,0,6.65,6,1,24),J(i,o,0,0,7.2,3.6,1,6),e%3==0&&K(i,p,10,0,2.5,9,1.7,.8),m(h,207*n,207*r,12,3.4,t*11)}for(let e of[-1,1]){K(h,a,262,e*66,17,53,54,27,6),K(h,s,263,e*66,32,46,49,6,3);for(let t of[-1,1])m(h,251,e*66+t*13,35,4,t*2);J(h,a,278,e*62,45,16,59).rotation.x=Math.PI/2,J(h,s,278,e*61,45,12,69).rotation.x=Math.PI/2;for(let t of[36,86])J(h,f,278,e*t,45,16.5,5).rotation.x=Math.PI/2}J(h,s,278,0,45,9,235).rotation.x=Math.PI/2,K(h,o,280,0,43,40,56,35,7);let y=K(h,p,285,-47,67,22,123,17,8);y.rotation.z=.15,i?.(h,y),K(h,s,277,0,75,23,23,6,4),m(h,277,0,79,6,-1);for(let t of[-1,1]){let n=t*192;K(e,a,-187,n,-1028,187,59,104,15),J(e,s,-172,n,-978,32,42),J(e,o,-172,n,-958,26,26),J(e,a,-172,n,-944,17,16,8),m(e,-172,n,-937,10,n),q(e,f,-172,n,-949,23,4)}for(let t=0;t<5;t++){let n=-299+13*t;Y(e,t===2?p:o,5,[[n,121,-984],[n-20,188,-959],[n+5,248,-925],[n+40,285,-1010]])}let b=[[-610,270,-935],[-385,231,-970],[-200,230,-971],[-38,265,-950],[93,326,-1020],[251,350,-1020]];for(let t=0;t<5;t++)Y(e,[u,a,o,p,u][t],t===3?4:8,b.map(([e,n,r])=>[e,n+t*14,r+t*5]));for(let t of[-351,-146,-33]){let n=t===-33?291:261;K(e,s,t,n,-930,19,92,11,3).rotation.z=.13,m(e,t-4,n+29,-923,4,t)}for(let t=0;t<3;t++)Y(e,[u,a,f][t],t===2?4:13,[[660+t*12,355,-935],[631+t*21,130,-980],[639+t*24,-56,-955],[432+t*25,-196,-877],[220,-314-t*24,-826]]);Y(e,u,17,[[-103,331,-982],[-157,124,-961],[-90,-110,-960],[30,-239,-880],[276,-335,-903]]),Y(e,u,12,[[345,223,-912],[256,99,-891],[276,-154,-878],[373,-246,-878],[138,-277,-924],[36,-188,-946]]);for(let[t,n]of[[-108,213],[293,145]]){Y(e,f,.8,[[t-16,n+26,-934],[t-18,n-16,-916],[t+2,n-29,-903],[t,n+25,-924]]),J(e,p,t,n-26,-901,9,6),q(e,s,t,n-26,-897,5,.7);let r=W(e,t-12,n-49,-907);r.rotation.z=-.18,K(r,c,0,0,0,19,37,2,1),J(r,o,0,12,1,2,1);for(let e=0;e<4;e++)K(r,a,0,3-4*e,1,10-e,.65,.5)}let x=H(8),S=U(1024,1024,e=>{let t=e.createRadialGradient(512,512,250,512,512,480);t.addColorStop(0,`#66889900`),t.addColorStop(.82,`#58849a11`),t.addColorStop(1,`#131e2b66`),e.fillStyle=t,e.fillRect(0,0,1024,1024);for(let t=0;t<1150;t++){e.strokeStyle=`rgba(218,234,240,`+x()*.21+`)`,e.lineWidth=.8;let t=x()*1024,n=x()*1024;e.beginPath(),e.moveTo(t,n),e.lineTo(t+3*x(),n+.6),e.stroke()}for(let t=0;t<180;t++){let t=x()*V;e.strokeStyle=`rgba(188,208,222,`+x()*.07+`)`,e.lineWidth=.67,e.beginPath(),e.arc(543,468,240+x()*290,t,t+x()*.23),e.stroke()}e.filter=`blur(6px)`;for(let t=0;t<4;t++)e.fillStyle=`#f7bc8020`,e.fillRect(173,265+25*t,89,15)});return G(h,new P({map:S,transparent:!0,depthWrite:!1}),new L(195,160),0,0,-14),h}function $e(e){e.add(new _e(11914206,11562307,.15));let t=new le(12771839,1.85);t.position.set(640,320,-740),t.target.position.set(-185,-120,-900),t.castShadow=!0,Object.assign(t.shadow.camera,{left:-600,right:600,top:600,bottom:-600,near:20,far:2e3}),t.shadow.camera.updateProjectionMatrix(),t.shadow.mapSize.set(2048,2048),t.shadow.normalBias=.45,t.shadow.bias=-2e-4,t.shadow.radius=3;let n=new ne(8637183,158e3,1400);n.position.set(150,30,-831);let r=new ne(16755542,85900,1100);r.position.set(-425,197,-683);let i=new ne(16751184,24200,620);i.position.set(-160,-7,-449),e.add(t,t.target,n,r,i),e.environmentIntensity=.53;let a=U(512,256,e=>{e.fillStyle=`#292620`,e.fillRect(0,0,512,256),e.fillStyle=`#525965`,e.fillRect(0,0,512,111),e.fillStyle=`#fff4c3`,e.fillRect(96,36,145,24),e.fillStyle=`#d7ecff`,e.fillRect(309,84,102,72),e.fillStyle=`#91754d`,e.fillRect(60,143,192,36),e.fillStyle=`#96acbb`,e.fillRect(130,82,36,115),e.fillStyle=`#eee1d0`,e.fillRect(246,100,16,48)});a.mapping=303,e.environment=a}async function et(e){document.title=`«Восток» · 12 апреля 1961 года`;let t=new URLSearchParams(location.search).get(`view`);if(location.hash===`#gagarin`||t===`zhizn`)return(await ve(async()=>{let{life:e}=await import(`./gagarin-zhizn-B8uebChn.js`);return{life:e}},__vite__mapDeps([0,1,2]),import.meta.url)).life(e);if(t!==`cabin`)return(await ve(async()=>{let{flight:e}=await import(`./play-4nT2_HHn.js`);return{flight:e}},__vite__mapDeps([0,1]),import.meta.url)).flight(e,t);let n=new me({antialias:!0});n.info.autoReset=!1,n.shadowMap.enabled=!0,n.shadowMap.autoUpdate=!1;let r=n.domElement;Object.assign(r.style,{position:`fixed`,inset:`0`,width:`100%`,height:`100%`,background:`#080a0e`}),r.setAttribute(`aria-label`,`Реконструкция. Из кресла «Востока», 12 апреля 1961 года, 09:21 по Москве. Земля в правом иллюминаторе.`),e.appendChild(r);let i=await Ye(n,window.__CHRONO_TEX??`tex/`),a=new g,o=new A(34,16/9,70,1800),s=new g,c=xe(n,a,s,o),l=0,u=()=>{l=0,o.aspect=innerWidth/innerHeight,o.fov=Math.max(34,2*Math.atan(.44/o.aspect)*180/Math.PI),o.updateProjectionMatrix(),c.resize(innerWidth,innerHeight),n.setSize(innerWidth,innerHeight,!1)};u(),addEventListener(`resize`,u),$e(a),s.environment=a.environment,s.add(new _e(15199996,7750433,.56));let d=W(a),f=ye();Qe(d,f,i.material);let p=He(d,s,f,i.earth.uniforms.baked.value),m=Oe(W(s),f),h=new le(9558271,2.26);h.position.set(-.38,.6,-1),s.add(h),s.environmentIntensity=.48,be(d);for(let e of[...d.children])e instanceof B&&(e.material.transparent||e.material===i.material)&&s.add(e);let _={triangles:0,calls:0};function v(e){n.info.reset(),i.draw(e),p(e),m(e),c.draw(e);let{triangles:t,calls:r}=n.info.render;_.triangles=Math.max(_.triangles,t),_.calls=Math.max(_.calls,r),l++}let y=()=>l>=5&&!i.earth.pending&&!i.earth.refining,b=0,x=null;function S(e){b||=e,x===null?v((e-b)/1e3%60):y()||v(x),requestAnimationFrame(S)}Object.assign(window,{__vostok:{peak:_,get settled(){return y()},get frame(){let{triangles:e,calls:t}=n.info.render;return{triangles:e,calls:t}},seek(e){x=e,v(e)},play(){x=null,b=performance.now()}}}),requestAnimationFrame(S)}export{U as _,He as a,q as b,Oe as c,et as cabin,K as d,Y as f,W as g,ye as h,Je as i,xe as l,X as m,Qe as n,Pe as o,J as p,Ye as r,Fe as s,$e as t,be as u,G as v,V as x,H as y};
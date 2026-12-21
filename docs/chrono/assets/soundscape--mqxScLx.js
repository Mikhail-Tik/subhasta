<<<<<<<< HEAD:docs/chrono/assets/soundscape--mqxScLx.js
import{$ as e,A as t,D as n,E as r,Ft as i,Gt as a,H as o,M as s,Mt as c,Nt as l,O as u,Pt as d,Wt as f,ct as p,dt as m,ft as h,gt as g,jt as _,lt as v,ot as y,vt as b,w as x,z as S}from"./index-DAJgyYVJ.js";import{C,I as w,P as T,b as E,d as D,f as O,g as k,h as A,j as ee,p as te,t as ne,u as j}from"./common-3vgWS55w.js";var M=(e,t)=>fetch(e,{signal:t}).then(e=>e.ok?e.json():null).catch(()=>null);async function re(e,t,n,r){let i=t.replace(/-ground\.(json|png)$/,``);if(i!==t){let t=await M(`${e}${i}-data.json`,r);if(t&&typeof t==`object`)return{plan:t.plan??null,streams:t.streams??null,life:t.life??null}}let[a,o,s]=await Promise.all([i===t?Promise.resolve(null):M(`${e}${i}-plan1812.json`,r),n.streams?M(e+n.streams,r):Promise.resolve(null),n.life?M(e+n.life,r):Promise.resolve(null)]);return{plan:a,streams:o,life:s}}function ie(e){let t=[],n=[],r=e.shopWidths??[];for(let i of[-1,1]){e.gateZ!==void 0&&t.push([i*2.84,2.99,e.gateZ+1.06,.14]);let a=i<0?9:11;r.forEach((o,s)=>{let c=i<0?s:r.length+s;c!==1&&t.push([i*13.73,2.89,a+o/2+i*(1.44-o/2),.17]);let l=e.shopFloors?.[c];l&&(c===1||c%3==0)&&n.push([i*19.78,9.5+l*3.08,a+o/2+i*(o/2-.84)]),a+=o})}return{lamps:t,pots:n}}var ae=`
========
import{A as e,D as t,F as n,Ft as r,G as i,H as a,It as o,Jt as s,Lt as c,N as l,Pt as u,Rt as d,dt as f,ft as p,ht as m,j as h,k as g,lt as _,mt as v,nt as y,qt as b,xt as x,yt as S}from"./index-C6OlXN1I.js";import{C,I as w,P as T,b as E,d as D,f as O,g as k,h as A,j as ee,p as te,t as ne,u as j}from"./common-DH7ZIiZQ.js";var M=(e,t)=>fetch(e,{signal:t}).then(e=>e.ok?e.json():null).catch(()=>null);async function re(e,t,n,r){let i=t.replace(/-ground\.(json|png)$/,``);if(i!==t){let t=await M(`${e}${i}-data.json`,r);if(t&&typeof t==`object`)return{plan:t.plan??null,streams:t.streams??null,life:t.life??null}}let[a,o,s]=await Promise.all([i===t?Promise.resolve(null):M(`${e}${i}-plan1812.json`,r),n.streams?M(e+n.streams,r):Promise.resolve(null),n.life?M(e+n.life,r):Promise.resolve(null)]);return{plan:a,streams:o,life:s}}function ie(e){let t=[],n=[],r=e.shopWidths??[];for(let i of[-1,1]){e.gateZ!==void 0&&t.push([i*2.84,2.99,e.gateZ+1.06,.14]);let a=i<0?9:11;r.forEach((o,s)=>{let c=i<0?s:r.length+s;c!==1&&t.push([i*13.73,2.89,a+o/2+i*(1.44-o/2),.17]);let l=e.shopFloors?.[c];l&&(c===1||c%3==0)&&n.push([i*19.78,9.5+l*3.08,a+o/2+i*(o/2-.84)]),a+=o})}return{lamps:t,pots:n}}var ae=`
>>>>>>>> cc9aa31 (docs: ChronoGlobe pack and website rebuilt on the new main):docs/chrono/assets/soundscape-mBB1kF0L.js
 uniform float t, strength;
 float lightLevel(vec3 p) {
 float phase=p.z*2.78+p.x*.73;
 return strength*(.90+.055*sin(t*7.+phase)+.08*sin(t*13.4+phase*1.37)+.045*cos(t*19.+phase));
 }
`;function oe(t,n){let{lamps:i,pots:s}=ie(n),c=[],l=(e,t,n,r,i,o,s=0)=>c.push(new p().makeRotationZ(s).scale(new a(r,i,o)).setPosition(e,t,n));for(let[e,t]of[[5.8,17],[-5.3,35],[5.8,57],[-6,72]]){let n=4.75;for(let r of[-1,1]){let i=r*15.5-e,a=1.28;l(e+i/2,6.42,t,Math.hypot(i,a),.023,.023,Math.atan2(a,i)),l(e,n+r*.305,t,.59,.08,.59);for(let i of[-1,1])l(e+r*.217,n,t+i*.217,.044,.64,.044)}l(e,5.5600000000000005,t,.042,.52,.042),l(e,5.156,t,.42,.16,.42),l(e,5.28,t,.2,.096,.2),l(e,4.334,t,.17,.18,.17),i.push([e,n,t,.22])}let d=new e(new r,new m({color:4601905}),c.length);d.name=`Suspended lanterns · U`,c.forEach((e,t)=>d.setMatrixAt(t,e)),t.add(d);let f={t:{value:0},strength:{value:0},wet:{value:1},day:{value:1}},h=new e(new r,new _({uniforms:f,vertexShader:`
 ${ae}
 varying float lightK, height;
 void main() {
 lightK=lightLevel(instanceMatrix[3].xyz);
 height=position.y;
 gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
 }
 `,fragmentShader:`
 varying float lightK, height;
 void main() {
 vec3 glass=vec3(.62,.29,.081)+vec3(2.2,.91,.32)*lightK*(.99-height*height*2.);
 gl_FragColor=vec4(glass,1.);
 #include <colorspace_fragment>
 }
 `}),i.length);h.name=`Amber glass · U`;let g=new e(new b,new _({uniforms:f,transparent:!0,blending:2,depthWrite:!1,vertexShader:`
 ${ae}
 varying vec2 q;
 varying float glow;
 void main() {
 vec3 centre=instanceMatrix[3].xyz;
 vec4 at=modelViewMatrix*vec4(centre,1.);
 q=position.xy*2.;
 glow=lightLevel(centre)*smoothstep(.45,2.,-at.z);
 at.xyz+=vec3(position.xy*(1.8+glow),.35);
 gl_Position=projectionMatrix*at;
 }
 `,fragmentShader:`
 varying vec2 q;
 varying float glow;
 void main(){
 float r=dot(q,q);
 float a=max(0.,1.-r);
 gl_FragColor=vec4(1.,.53,.18,glow*a*a*a/(1.+r*14.));
 }
 `}),i.length);g.name=`Lantern glow · U`;let v=new u,y=[-1,-1,0,1,-1,0,-1,1,0,1,1,0];v.setAttribute(`position`,new o([...y,...y],3)),v.setAttribute(`mirror`,new o([0,0,0,0,1,1,1,1],1)),v.setIndex([0,2,1,2,3,1,4,6,5,6,7,5]);let x=new e(v,new _({uniforms:f,transparent:!0,blending:2,depthWrite:!1,vertexShader:`
 ${ae}
 attribute float mirror;
 varying vec2 localP, uvPool;
 varying float flicker, glint;
 void main(){
 vec3 lamp=instanceMatrix[3].xyz;
 flicker=lightLevel(lamp);
 uvPool=position.xy;
 glint=mirror;
 localP=lamp.xz+uvPool*5.;
 if(mirror>.5){
 vec2 d=lamp.xz-cameraPosition.xz;
 float span=length(d);
 vec2 along=d/max(.01,span);
 vec2 centre=cameraPosition.xz+d*cameraPosition.y/max(.1,cameraPosition.y+lamp.y);
 localP=centre+vec2(along.y,-along.x)*uvPool.x*(.22+.024*span)
 +along*uvPool.y*clamp(.22*span,.42,5.);
 flicker*=1.-smoothstep(16.,29.,span);
 }
 gl_Position=projectionMatrix*modelViewMatrix*vec4(localP.x,.013,localP.y,1.);
 }
 `,fragmentShader:`
 uniform float wet;
 varying vec2 localP, uvPool;
 varying float flicker, glint;
 void main(){
 float r=dot(uvPool,uvPool);
 vec2 tile=floor(localP*vec2(4.,5.6));
 float broken=fract(17.73*fract(dot(tile,vec2(.107,.786))));
 float sheen=wet*(.10+.50*broken)/(1.+r*7.);
 float pool=mix(.23/(1.+r*12.),sheen,glint);
 gl_FragColor=vec4(1.,.55,.22,pool*flicker*(1.-smoothstep(.54,1.,r)));
 }
 `}),i.length);x.name=`Lantern pools · U`;let S=new p,C=0;i.forEach(([e,t,n,r],i)=>{h.setMatrixAt(i,S.makeScale(r*2+.006,r*2.47+.006,r*2+.006).setPosition(e,t,n)),g.setMatrixAt(i,S.makeTranslation(e,t,n)),n>10&&x.setMatrixAt(C++,S)}),x.count=C,g.frustumCulled=x.frustumCulled=!1,t.add(h,g,x);let w=new e(new b,new _({uniforms:f,transparent:!0,depthWrite:!1,vertexShader:`
 varying vec2 p;
 varying float age, phase;
 uniform float t;
 void main() {
 vec3 stem=instanceMatrix[3].xyz;
 phase=float(gl_InstanceID)*2.53;
 age=fract(t*.098+phase*.057+stem.z);
 vec3 drift=vec3(4.8*age+.49*sin(age*6.+stem.z), 6.6, .88*sin(phase)+1.2*age);
 vec4 pt=modelViewMatrix*vec4(stem+age*drift,1.);
 p=position.xy*2.;
 pt.xy+=position.xy*(.95+4.1*age);
 gl_Position=projectionMatrix*pt;
 }
 `,fragmentShader:`
 varying vec2 p;
 varying float age, phase;
 uniform float day;
 void main(){
 vec2 q=p+.11*sin(p.yx*5.+vec2(phase,age*8.));
 float opacity=max(.0,1.-dot(q,q))*smoothstep(.0,.13,age)*(1.-age);
 gl_FragColor=vec4(mix(vec3(.33,.28,.26),vec3(.76,.71,.65),day),opacity*.31);
 }
 `}),s.length*14);return w.name=`Hearth smoke · U`,w.frustumCulled=!1,s.forEach(([e,t,n],r)=>{for(let i=0;i<14;i++)w.setMatrixAt(r*14+i,S.makeTranslation(e,t,n))}),t.add(w),{update(e,t,n){f.t.value=e,f.day.value=t,f.strength.value=.19+.92*(1-t)**2,f.wet.value=n}}}function se(){let e={surfTime:{value:0},surfLight:{value:1},surfWet:{value:1},surfSun:{value:new a}};return{uniforms:e,update(t,n){e.surfTime.value=t;let r=(n-13)*Math.PI/16,i=Math.max(.025,Math.cos(r));e.surfSun.value.set(-Math.sin(r),i,.68).normalize(),e.surfLight.value=Math.min(1,i*1.25)},setWet(t){e.surfWet.value=Number(t)}}}var ce=`
 ${T}
 vec4 pavingSample(vec2 st) {
 vec2 footprint=fwidth(st);
 float detail=1.-smoothstep(.034,.34,max(footprint.x,footprint.y));
 float basin=surfNoise(st*vec2(.66,.54));
 vec2 warp=vec2(surfNoise(st*1.87),surfNoise(st.yx*2.21));
 vec2 row=st/vec2(.254,.178)+.198*warp;
 float course=surfHash(vec2(1.,floor(row.y)));
 row.x=row.x*(.94+course*.12)+course;
 vec2 id=floor(row), tile=fract(row)-.5;
 float hue=surfHash(id);
 vec2 bevel=max(abs(tile)-vec2(.34,.29)-.048*hue,0.);
 float rim=length(bevel*vec2(1.25,.9));
 float top=1.-smoothstep(.072,.17,rim);
 float fine=surfNoise(st*42.);
 float stone=(.54+.44*hue+.25*fine)*(.38+.62*top);
 float wet=.62*basin+.21*warp.x+.12*warp.y+.05*fine;
 float low=wet+.075*(1.-top)*detail;
 float pooled=smoothstep(.56,.742,mix(low,.54,smoothstep(.28,1.52,length(footprint))));
 vec2 rough=(warp-.5)*.046+vec2(.025,-.03)*(hue-.5);
 vec2 slope=(sign(tile)*bevel*1.62*top+rough)*detail;
 return vec4(mix(.83,stone,detail)*(.87+.25*basin),pooled,slope);
 }
 vec2 riverNormal(vec2 worldXZ, float seconds) {
 vec2 st=worldXZ-vec2(.038,.145)*seconds;
 float span=length(fwidth(st));
 float wave=surfNoise(st*vec2(.86,2.28))-.5;
 float curl=surfNoise(st.yx*vec2(5.3,1.8)+wave)-.5;
 float coarse=1.-smoothstep(.19,.96,span), fine=1.-smoothstep(.04,.29,span);
 float rip=sin(24.*st.y+6.*st.x+wave*5.-seconds)*fine;
 curl+=.12*sin(36.*st.x+9.*st.y-2.*seconds+curl*11.)*fine;
 vec2 slope=vec2(wave*.14+curl*.05, wave*.17*coarse+curl*.26+.028*rip)*coarse;
 float a=cos(dot(worldXZ,vec2(.85,.37))-seconds*1.24);
 float b=cos(dot(worldXZ,vec2(-.67,.58))-seconds*.83);
 slope-=(a*vec2(.044,.019)+b*vec2(-.021,.018))*(1.-smoothstep(.6,4.5,span));
 return slope;
 }
 float waterFresnel(float ndv) {
 float edge=1.-clamp(ndv,0.,1.);
 float f=edge*edge;
 return .021+.979*f*f*edge;
 }
 float waterGlint(float facing) {
 float s=clamp(facing,0.,1.);
 return 2.1*pow(s,480.)+.32*pow(s,46.);
 }
 float foamEdge(float distanceFromBank, float foamNoise) {
 float d=distanceFromBank;
 float rim=1.-smoothstep(.02,.24+.28*foamNoise,d);
 float broken=1.-smoothstep(.0,.17,abs(d-.24-.54*foamNoise));
 return clamp(rim*(.22+.78*smoothstep(.33,.68,foamNoise))+
 broken*.56*smoothstep(.42,.71,foamNoise),0.,1.);
 }
`,le=`
 varying vec3 surfPos;
 ${ce}
 vec2 surfPlane() {
 vec3 n=abs(cross(dFdx(surfPos),dFdy(surfPos)));
 return n.y>max(n.x,n.z) ? surfPos.xz : n.x>n.z ? surfPos.zy : surfPos.xy;
 }
`;function N(e){let t=new h({color:e.color,roughness:e.roughness});return t.customProgramCacheKey=()=>`field3d-`+e.key,t.onBeforeCompile=t=>{e.weather&&Object.assign(t.uniforms,e.weather.uniforms);let n=e.ripple?`varying float surfBank;`:``;t.vertexShader=t.vertexShader.replace(`#include <common>`,`
 #include <common>
 varying vec3 surfPos;
 ${e.ripple?`uniform float surfTime; attribute float bankDistance;`:``} ${n}
 `).replace(`#include <project_vertex>`,`
 ${e.ripple??``}
 vec4 surfPoint=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 surfPoint=instanceMatrix*surfPoint;
 #endif
 surfPos=(modelMatrix*surfPoint).xyz;
 #include <project_vertex>
 `),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
`+le+n+(e.weather?`uniform float surfTime, surfLight, surfWet; uniform vec3 surfSun;
`:``)).replace(`#include <color_fragment>`,`#include <color_fragment>
`+e.tint).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
`+(e.polish??``)).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
`+(e.normal??``)).replace(`#include <opaque_fragment>`,(e.reflection??``)+`
#include <opaque_fragment>`)},t}function ue(e,t){let n=t===void 0?``:`
 float belowCoping=${t.toFixed(3)}-surfPos.y;
 diffuseColor.rgb*=1.-.36*smoothstep(.0,.75,belowCoping)*
 (1.-smoothstep(1.,3.4,belowCoping+.6*stain));
 `;return N({key:`ashlar`+(t??``),color:e,roughness:.87,tint:`
 vec2 st=surfPlane();
 vec2 block=st/vec2(.74,.35);
 float pixelSpan=length(fwidth(block));
 float relief=1.-smoothstep(.12,.82,pixelSpan);
 block.x+=.5*mod(floor(block.y),2.);
 vec2 inset=(.5-abs(fract(block)-.5))*vec2(.74,.35);
 float joint=smoothstep(.001,.022,min(inset.x,inset.y));
 float grit=surfNoise(st*11.);
 float wear=surfNoise(st*1.1)*.18+grit*.12;
 float shade=.68+.23*surfHash(floor(block))+wear;
 diffuseColor.rgb*=mix(.96,shade*(.66+.34*joint),relief);
 float stain=surfNoise(st*vec2(2.85,.27)+.31*wear);
 diffuseColor.rgb*=(.76+.29*surfNoise(surfPos.xz*.22+surfPos.y*.15))*(.80+.35*stain);
 diffuseColor.rgb*=.58+.42*smoothstep(-1.1,5.1,surfPos.y+1.33*stain);
 diffuseColor.rgb*=mix(vec3(.66,.69,.59),vec3(1.),smoothstep(-2.,.66,surfPos.y+wear));
 float patina=(1.-smoothstep(.05,1.8,surfPos.y+stain))*.35 + .17*(1.-stain);
 diffuseColor.rgb*=mix(vec3(.89,.94,.93),vec3(1.09,1.04,.95),stain);
 ${n}
 `,polish:`roughnessFactor=clamp(.9-patina+.10*(grit-.5)*relief,.38,.98);`,normal:`
 vec2 lip=(fract(block)-.5)*(1.-smoothstep(vec2(.0),vec2(.034),inset))*.52;
 lip=(lip+(grit-.5)*vec2(.08,-.06))*relief;
 vec3 axis=abs(inverseTransformDirection(normal,viewMatrix));
 vec3 slope=axis.y>max(axis.x,axis.z) ? vec3(lip.x,0.,lip.y)
 : axis.x>axis.z ? vec3(0.,lip.y,lip.x) : vec3(lip,0.);
 normal=normalize(normal+mat3(viewMatrix)*slope);
 `})}function de(){return N({key:`limewash`,color:16777215,roughness:.8,tint:`
 vec2 st=surfPlane();
 float streak=surfNoise(st*vec2(3.4,.34));
 float wash=surfNoise(st*.94+.18*streak);
 float glaze=1.-smoothstep(.055,.17,diffuseColor.r);
 float fleck=(surfNoise(st*17.)-.5)*(1.-smoothstep(.018,.11,length(fwidth(st))));
 diffuseColor.rgb*=1.+.16*fleck*(1.-glaze);
 diffuseColor.rgb*=.76+.21*streak+.22*wash;
 diffuseColor.rgb*=.56+.44*smoothstep(-.4,3.1,surfPos.y+wash);
 `,polish:`roughnessFactor=mix(.87+.12*fleck,.19,glaze);`,normal:`normal=normalize(normal+mat3(viewMatrix)*vec3(fleck,streak-.5,0.)*(.06-.046*glaze));`,reflection:`
 vec3 gaze=normalize(vViewPosition);
 vec3 reflected=inverseTransformDirection(reflect(-gaze,normal),viewMatrix);
 float edge=1.-max(0.,dot(gaze,normal));
 float sky=smoothstep(.06,.45,reflected.y+.12*(streak-.5));
 outgoingLight+=vec3(.075,.13,.18)*sky*glaze*(.25+edge*edge);
 `})}function fe(e){return N({key:`grain`,color:e,roughness:.77,tint:`
 vec2 st=surfPlane();
 float grain=st.x+surfNoise(st*vec2(2.,.47))*.046;
 float strand=surfNoise(vec2(grain*83.,st.y*.94));
 float plank=surfHash(vec2(floor(st.x*5.),floor(st.y*.26)));
 float cut=(strand-.5)*(1.-smoothstep(.01,.065,fwidth(grain)));
 diffuseColor.rgb*=.86+.26*plank+.36*cut;
 `,polish:`roughnessFactor=clamp(.69+.24*cut+.12*plank,.48,.95);`,normal:`normal=normalize(normal+mat3(viewMatrix)*vec3(.08*cut,.013*cut,-.08*cut));`})}var P=350,pe=62,me=137,he=`
 float bankX=ray.x>0. ? ${me}. : ${pe}.;
 float run=abs(bankX-surfPos.x)/max(.035,abs(ray.x));
 float along=surfPos.z+run*ray.z;
 float block=surfHash(vec2(floor(along/12.),bankX));
 float height=surfPos.y+ray.y*run;
 float rim=11.+9.*block;
 float towers=1.-smoothstep(rim-2.,rim+2.,height);
 float fade=1.-smoothstep(58.,205.,run);
 vec3 wall=mix(vec3(.24,.188,.135),vec3(.40,.345,.287),block);
 wall*=.44+.56*smoothstep(.2,3.,height);
 wall*=1.-.52*smoothstep(rim-5.,rim-3.,height);
 vec2 bay=abs(fract(vec2(along/3.2,height/3.5))-.5);
 float panes=1.-smoothstep(.11,.27,max(bay.x,bay.y*.72));
 wall*=1.-.45*panes*smoothstep(1.,3.,height);
 sky=mix(sky,wall*surfLight,fade*towers);
`;function ge(e){return`
 vec3 eye=normalize(vViewPosition);
 float fresnel=waterFresnel(dot(normal,eye));
 vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
 vec3 horizon=mix(vec3(.61,.285,.14),vec3(.70,.74,.72),surfLight);
 vec3 sky=mix(horizon,vec3(.092,.246,.43),smoothstep(.0,.58,ray.y))*(.10+.9*surfLight);
 ${e===`river`?he:e===`moat`?`
    float opening=smoothstep(.60,.95,ray.y)*smoothstep(0.,4.,surfBank);
    sky=mix(vec3(.126,.103,.074)*surfLight,sky,opening);
  `:`
    float roofs=.14+.24*surfNoise(ray.xz*10.);
    sky=mix(vec3(.165,.126,.085)*surfLight,sky,smoothstep(roofs-.11,roofs+.09,ray.y));
  `}
  float lit=smoothstep(.0,.018,reflectedLight.directDiffuse.g);
  float sparkle=waterGlint(dot(ray,surfSun))*lit*surfLight;
  float weight=reflectivityWet*(.105+.88*fresnel);
  outgoingLight=mix(outgoingLight,sky+totalSpecular,weight)
                + sparkle*vec3(.97,.83,.59)*weight;
  `}function _e(e,t=!1){return N({key:t?`cobbles`:`parvis`,color:11380637,roughness:.86,weather:e,reflection:ge(`street`),tint:`
 vec2 st=surfPos.xz;
 vec4 paving=pavingSample(st);
 float pool=paving.y;
 ${t?`
      // Parallel wheel tracks bend around the approach to the bridge.
      float rut=abs(abs(st.x-.32*sin(st.y*.18))-.73);
      float wear=(1.-smoothstep(.042,.163,rut))*smoothstep(6.,13.,st.y);
      pool=max(pool,wear*smoothstep(.38,.72,surfNoise(st*vec2(1.4,.33))));
      paving.x*=1.-.18*wear;
      `:``}
      float puddle=surfWet*pool;
      float damp=surfWet*.31+.69*puddle;
      // Occlusion and staining at the plinths of the shops and church.
      float plinth=${t?`max(abs(abs(st.x)-15.5),max(9.-st.y,st.y-86.))`:`max(abs(st.y),abs(st.x)-20.5)`};
      float contact=smoothstep(.12,1.62,plinth);
      diffuseColor.rgb*=paving.x*(1.-damp*.53)*(.56+.44*contact);
      diffuseColor.rgb*=mix(vec3(.83,.91,1.),vec3(1.08,1.,.91),smoothstep(.42,1.06,paving.x));
      float reflectivityWet=(.19*damp+.66*puddle)*(.53+.47*contact);
    `,polish:`roughnessFactor=mix(.9-.2*paving.x,.105,damp);`,normal:`
 vec2 slope=paving.zw*(1.-.96*puddle);
 slope+=sin(st.yx*vec2(18.,23.)+surfTime*2.1)*.019*puddle*
 (1.-smoothstep(.03,.17,length(fwidth(st))));
 normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,slope.y));
 `})}function ve(e,t,n){let r=!1,i=1/0;for(let a=0;a<e.length;a++){let o=e[a],s=e[(a+1)%e.length],c=s.x-o.x,l=s.y-o.y,u=t-o.x,d=n-o.y;o.y>n!=s.y>n&&u<d*c/l&&(r=!r);let f=y.clamp((u*c+d*l)/(c*c+l*l||1),0,1);i=Math.min(i,(u-f*c)**2+(d-f*l)**2)}return(r?1:-1)*Math.sqrt(i)}function ye(e,t,r){let i=new x().setFromPoints(t),a=i.getSize(new f),o=i.getCenter(new f),s=e=>Math.min(160,Math.max(8,Math.ceil(e))),c=new b(a.x,a.y,s(a.x),s(a.y)).rotateX(-Math.PI/2).translate(o.x,0,o.y),l=c.getAttribute(`position`),u=new Float32Array(l.count);for(let e=0;e<u.length;e++){let n=l.getX(e),i=l.getZ(e);u[e]=ve(t,n,i),r&&(u[e]=Math.min(u[e],-ve(r,n,i)))}c.setAttribute(`bankDistance`,new n(u,1));let d=N({key:r?`moat`:`river`,color:r?5594438:3496029,roughness:.21,weather:e,reflection:ge(r?`moat`:`river`),ripple:`
 surfBank=bankDistance;
 float swell=sin(position.x*.85+position.z*.37-surfTime*1.24)
 +.56*sin(position.z*.58-position.x*.67-surfTime*.83);
 transformed.y+=swell*smoothstep(0.,1.9,bankDistance)*${r?`.018`:`.058`};
 `,tint:`
 if (surfBank<0.) discard;
 vec2 flow=surfPos.xz-vec2(.042,.16)*surfTime;
 float footprint=length(fwidth(flow));
 float eddy=mix(surfNoise(flow*vec2(.8,2.8)),.5,smoothstep(.22,1.1,footprint));
 float rip=mix(surfNoise(flow*vec2(2.8,7.4)+eddy),.5,smoothstep(.09,.40,footprint));
 float shallows=1.-smoothstep(0.,2.4,surfBank);
 float froth=foamEdge(surfBank,.54*rip+.46*eddy);
 vec2 wind=riverNormal(surfPos.xz,surfTime)*${r?`.60`:`1.`}*(1.-.48*shallows);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.062,.055,.036),.64*shallows)*(.59+.38*eddy+.24*rip);
 diffuseColor.rgb*=1.-.54*shallows;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.73,.63),froth*.84);
 float reflectivityWet=(.84+.16*eddy)*(1.-.26*shallows)*(1.-froth*.87);
 `,polish:`roughnessFactor=.105+.11*rip+.24*froth;`,normal:`
 normal=normalize(normal+mat3(viewMatrix)*vec3(wind.x,0.,wind.y));
 `});return new v(c,d)}function be(e,t){return[new f(e,-350),new f(t,-350),new f(t,P),new f(e,P)]}function xe(t){let n=new e(new r,ue(12298375),4),i=0;for(let e of[61.55,137.45])n.setMatrixAt(i++,new p().makeScale(.9,5,2*P).setPosition(e,-1.85,0)),n.setMatrixAt(i++,new p().makeScale(1.06,.17,2*P).setPosition(e,.72,0));n.receiveShadow=!0,t.add(n)}function Se(e,t){let n=se(),r=e=>e.map(e=>new f(e.x,-e.y)),i=new c(r(be(-350,t?P:pe))),a=[i];t?(i.holes.push(new g(r(t.moat))),a.push(new c(r(t.body)))):(a.push(new c(r(be(me,P)))),xe(e));let o=new v(new l(a).rotateX(-Math.PI/2),_e(n,!!t)),s=ye(n,t?.moat??be(pe,me),t?.body);s.position.y=t?t.floor+.19:-2.65,o.receiveShadow=s.receiveShadow=!0,e.add(o,s);let u=t?oe(e,t):void 0;return{update(e,t){n.update(e,t),u?.update(e,n.uniforms.surfLight.value,n.uniforms.surfWet.value)},setWet(e){n.setWet(e),s.visible=!t||e}}}var Ce=`
float mh1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float mn2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mh1(i), mh1(i + vec2(1, 0)), f.x), mix(mh1(i + vec2(0, 1)), mh1(i + vec2(1, 1)), f.x), f.y); }`,we=`
${Ce}
${ce}
uniform float uRainFilm; 
uniform float uRiver; 
uniform vec3 uSkyTop; uniform vec3 uSkyHor; uniform vec3 uSkyAnti; uniform float uWaterTime;
uniform sampler2D uContact; uniform vec4 uContactRect; uniform float uContactK;
/* the land's material is called where the land's own shade (\`lit\`) is already read: the call also takes the sun's shadow of what
   stands on the land into that shade (field3d/sunshadow.ts), and the contact shadow round the buildings' feet into the paint */
#define landMaterial(base, p, h, n, woodK, d) landMaterialLit(base, p, h, n, woodK, d, lit)
vec3 landMaterialF(vec3 base, vec2 p, float h, vec3 n, float woodK, float d);
vec3 landMaterialLit(vec3 base, vec2 p, float h, vec3 n, float woodK, float d, inout float lit) {
  lit *= sunShadow(vec3(p.x, vW.y, p.y) + n * 0.3);
  if (uContactK > 0.0) {
    vec2 u = (p - uContactRect.xy) / uContactRect.zw;
    if (u.x > 0.0 && u.y > 0.0 && u.x < 1.0 && u.y < 1.0) base *= 1.0 - uContactK * texture(uContact, u).r;
  }
  return landMaterialF(base, p, h, n, woodK, d);
}
vec3 landMaterialF(vec3 base, vec2 p, float h, vec3 n, float woodK, float d) {
  /* the moisture of the land: how high a point stands over the valley's floor */
  float wet = 1.0 - smoothstep(1.5, 16.0, h - airFloor(p));
  float open = 1.0 - woodK;
  base = mix(base, base * vec3(0.84, 0.95, 0.8), wet * 0.32 * open);
  base = mix(base, base * vec3(1.08, 1.03, 0.9), (1.0 - wet) * smoothstep(0.9, 0.99, n.y) * 0.14 * open);
  /* broad soft patches of hue and of value: a painter's ground, never one flat colour */
  float m1 = mn2(p * 0.0042), m2 = mn2(p * 0.017 + 7.3), m3 = mn2(p * 0.06 - 3.1);
  base *= mix(vec3(0.95, 0.98, 1.03), vec3(1.05, 1.01, 0.93), m1);
  base *= 0.93 + 0.12 * m2 + 0.06 * (m3 - 0.5) * (1.0 - smoothstep(200.0, 1500.0, d));
  /* near the eye, the grain of the ground itself — tufts, trodden patches, small stones — so a street's earth or a yard is
     never a flat fill at a man's height (reconstruction of texture, not of any record) */
  float nearK = 1.0 - smoothstep(25.0, 220.0, d);
  if (nearK > 0.0) {
    float m4 = mn2(p * 0.55 + 1.7), m5 = mn2(p * 2.4 - 4.1), m6 = surfNoise(p * 7.5 + 2.2);
    /* the ground darkens first in the low places, on the same rain track as the sky */
    base *= 1.0 - 0.22 * uRainFilm * nearK * (0.3 + 0.7 * wet) * (0.6 + 0.4 * m4);
    base *= 1.0 + nearK * (0.13 * (m4 - 0.5) + 0.09 * (m5 - 0.5) + 0.06 * (m6 - 0.5));
    base = mix(base, base * vec3(0.86, 0.82, 0.76), nearK * smoothstep(0.6, 0.78, m4) * 0.35);
  }
  return base;
}
/* the hour's sky in a direction, as the dome draws it (common.ts skyDome), with a town's fire on the low sky */
vec3 skyIn(vec3 r, vec2 from) {
  float up = max(r.y, 0.0);
  vec2 dh = normalize(r.xz + vec2(1e-5)), sh = normalize(uSun.xz + vec2(1e-5));
  float side = dot(dh, sh) * 0.5 + 0.5, low = 1.0 - smoothstep(0.1, 0.6, uSun.y);
  vec3 hor = mix(uSkyAnti, uSkyHor, mix(0.55 + 0.25 * side, side * side * (3.0 - 2.0 * side), low));
  vec3 c = mix(hor, uSkyTop, pow(up, 0.42));
  if (uFire.w > 0.0) {
    vec2 to = uFire.xy - from; float L = length(to);
    float t = dot(dh, to / max(L, 1.0)) * 0.5 + 0.5;
    c += uFireAir * uFire.w * pow(t, 4.0) * exp(-up * 4.0) * (0.5 + 0.5 * exp(-max(0.0, L - uFire.z) / 2500.0));
  }
  return c;
}
vec3 riverWater(vec3 w, float d, float lit, float coverage) {
  vec2 q = w.xz;
  /* a slow ripple close by, dying away into a still mirror far off */
  float near = 1.0 - smoothstep(30.0, 700.0, d);
  float bank = 1. - smoothstep(.42, .95, coverage);
  vec2 g = riverNormal(q, uWaterTime) * near * (1. - .55*bank);
  vec3 n = normalize(vec3(g.x, 1.0, g.y));
  vec3 v = normalize(w - uEye);
  vec3 r = reflect(v, n); r.y = abs(r.y);
  /* Fresnel, a little stronger than glass-smooth water's: a river seen from a height reads as a band of the sky's light */
  float F = waterFresnel(dot(-v,n));
  /* the river's own body: dark, a little green-brown, lit by the sky above it */
  vec3 body = vec3(0.12, 0.15, 0.14) * (uSky * 1.1 + uSunColour * 0.25 * max(uSun.y, 0.0));
  vec3 c = mix(body, skyIn(r,q), F) * (1. - bank*.39);
  return c + uSunColour * lit * waterGlint(dot(r,uSun)) * (.22 + .78*near) * (1.-.62*bank);
}`,Te=`
${Ce}
uniform sampler2D uHeight; uniform float uCurve;
float groundUnder(vec2 xz) {
 vec2 size = vec2(textureSize(uHeight, 0));
 vec2 g = clamp((xz - uHRect.xy) / uHRect.zw, vec2(0.0), size - 1.001);
 vec2 i = floor(g), f = g - i; ivec2 c = ivec2(i);
 float h00 = texelFetch(uHeight, c, 0).r, h10 = texelFetch(uHeight, c + ivec2(1, 0), 0).r, h01 = texelFetch(uHeight, c + ivec2(0, 1), 0).r, h11 = texelFetch(uHeight, c + ivec2(1, 1), 0).r;
 float h = f.x + f.y < 1.0 ? h00 + (h10 - h00) * f.x + (h01 - h00) * f.y : h11 + (h01 - h11) * (1.0 - f.x) + (h10 - h11) * (1.0 - f.y);
 return h - uCurve * dot(xz, xz);
}
vec3 weathered(vec3 c, inout vec3 n, vec3 w, float kind, float d) {
 float near = 1.0 - smoothstep(40.0, 700.0, d);
 float up = w.y - groundUnder(w.xz);
 float wall = 1.0 - smoothstep(0.55, 0.85, abs(n.y));
 if (kind > 2.5 && (kind < 3.5 || kind > 4.5)) {
 float streak = mn2(vec2((w.x + w.z) * 1.9, w.y * 0.07)) * mn2(vec2((w.x - w.z) * 0.6, w.y * 0.02 + 3.0));
 c *= 1.0 - wall * (0.16 * streak * (0.4 + 0.6 * near));
 c = mix(c, c * vec3(0.72, 0.68, 0.62), wall * (1.0 - smoothstep(0.0, 1.6, up)) * 0.55);
 }
 if (kind > 0.5 && kind < 2.5) {
 float g = mn2(w.xz * 0.9 + w.y * 0.4);
 c = mix(c, c * vec3(0.86, 0.86, 0.88) + vec3(0.03), smoothstep(0.45, 0.85, g) * 0.5);
 c *= 0.9 + 0.12 * mn2(vec2(w.x * 3.1 - w.z * 2.3, w.y * 9.0)) * near;
 }
 if (wall > .01 && d < 90. && kind > .5) {
 vec3 tangent = normalize(vec3(-n.z,0.,n.x));
 float along = dot(w,tangent);
 bool logWall = kind < 2.5;
 vec2 face = vec2(along,w.y);
 float flake = mn2(face * (logWall ? vec2(2.1,22.) : vec2(7.,5.))) - .5;
 float groove = fract(w.y/(logWall ? .24 : .32)) - .5;
 float relief = (1.-smoothstep(24.,90.,d))*wall;
 float slope = groove * smoothstep(.32,.49,abs(groove));
 n = normalize(n + (tangent * flake*.125 + vec3(0.,slope*(logWall ? .78 : .29)+.08*flake,0.))*relief);
 c *= 1.+relief*(.16*flake-.22*abs(slope));
 }
 c *= 0.95 + 0.1 * mn2(w.xz * 0.045 + kind);
 return c;
}
vec3 matt(vec3 c, vec3 n, vec3 w, float lit) {
 lit *= sunShadow(w + n * 0.25);
 float up = w.y - groundUnder(w.xz);
 float sun = clamp((dot(n, uSun) + 0.18) / 1.18, 0.0, 1.0);
 float ao = mix(0.72, 1.0, smoothstep(0.0, 2.2, up));
 vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5) * ao;
 return c * (amb * .96 + (uSunColour * sun * .88 + edgeLight(n,w)) * lit);
}`,Ee=new WeakMap,De=1.16,Oe=.9;function ke(e,t){let n=Math.abs(t),r=Math.sin((.93+.069*n)*e+n*2.7)*Math.sign(t);return r*Math.abs(r)*(.66+.34*Math.cos(.57*e+n))}function Ae(e,t=!1){for(let n of[-1,1]){let r=n<0?j.footL:j.footR;e.ell([n*.095,.042,-.033],[.045,.041,.108],r,A.boots,t?5:7,3)}}var je=`
float pelvisDip(float stride, float reach) {
 return stride * (.007 + .045 * stride * reach * reach);
}
void balanceBody(inout vec3 p, inout vec3 n, vec2 beat, float breath, float rest, float lean) {
 float body = smoothstep(.28,.9,p.y), chest = smoothstep(.92,1.37,p.y);
 float yaw = body * mix(.093*beat.x+.013*beat.y,-.097*beat.x-.033*beat.y,chest);
 float roll = body * mix(.049*beat.y,-.031*beat.y+.009*breath,chest);
 mat2 twist = mat2(1.,yaw,-yaw,1.), bank = mat2(1.,roll,-roll,1.);
 p.xz = twist*p.xz;
 n.xz = twist*n.xz;
 p.xy = bank*(p.xy-vec2(0.,.94))+vec2(0.,.94);
 n.xy = bank*n.xy;
 p.x += body*(rest-.034*beat.y);
 p.z += body*(p.y-.91)*lean-.006*breath*chest;
 p.y += chest*(.008*breath+.014*beat.x*beat.x);
}
bool stepLeg(inout vec3 p, inout vec3 n, float b, float cycle, float stride, float dip) {
 bool foot = b == ${j.footL}. || b == ${j.footR}.;
 if (!foot && (b < ${j.thighL}. || b > ${j.shinR}.)) return false;
 bool left = b == ${j.thighL}. || b == ${j.shinL}. || b == ${j.footL}.;
 float t = fract(cycle + (left ? 0. : .5));
 float swing = max(0., 2. * t - 1.);
 float bell = 4. * swing * (1. - swing);
 float lift = .068 * stride * bell * bell * (1.5 - swing);
 float travel = stride * (t - .25 - smoothstep(0., 1., swing));
 const float hip = ${te.hipL[1]}, knee = ${te.kneeL[1]}, ankle = ${te.ankleL[1]};
 if (foot) {
 float toe = .85 * bell * bell * (swing - .66);
 mat2 turn = mat2(cos(toe), sin(toe), -sin(toe), cos(toe));
 p.yz = turn * (p.yz - vec2(ankle, 0.)) + vec2(ankle + lift + dip, travel);
 n.yz = turn * n.yz;
 } else {
 const float a = hip - knee, l = knee - ankle;
 vec2 target = vec2(a + l - lift - dip, -travel);
 float d2 = dot(target, target);
 float q = (d2 + a*a - l*l) / (2. * a * d2);
 vec2 upper = q * target + sqrt(max(0., 1. / d2 - q*q)) * vec2(-target.y, target.x);
 bool thigh = b == ${j.thighL}. || b == ${j.thighR}.;
 vec2 axis = thigh ? upper : (target - a * upper) / l;
 mat2 turn = mat2(axis.x, axis.y, -axis.y, axis.x);
 p.yz = turn * (p.yz - vec2(thigh ? hip : knee, 0.)) + vec2(hip, 0.);
 if (!thigh) p.yz -= a * upper;
 n.yz = turn * n.yz;
 }
 return true;
}`,F=[.6,.3,.22],Me=[.5,.24,.18],I=[.92,.89,.82],L=[.94,.9,.78],R=[.86,.68,.24],z=[.18,.4,.3],B=[.28,.52,.36],Ne=[.74,.22,.16],Pe=[.36,.5,.7],Fe=[.88,.74,.34],V=[.07,.065,.07],Ie=[.68,.7,.72],Le=[.12,.17,.34],Re=[.3,.4,.34],H=3,U=4,W=5,ze=class{pos=[];nor=[];col=[];kind=[];ox=0;oz=0;oy=0;c=1;s=0;at(e,t,n,r=0){return this.ox=e,this.oz=t,this.oy=n,this.c=Math.cos(r),this.s=Math.sin(r),this}P(e,t,n){return new a(this.ox+this.c*e-this.s*t,this.oy+n,this.oz+this.s*e+this.c*t)}N(e,t,n){return new a(this.c*e-this.s*t,n,this.s*e+this.c*t).normalize()}v(e,t,n,r){this.pos.push(e.x,e.y,e.z),this.nor.push(t.x,t.y,t.z),this.col.push(n[0],n[1],n[2]),this.kind.push(r)}tri(e,t,n,r,i,o,s,c){let l=new a().subVectors(t,e).cross(new a().subVectors(n,e)).normalize();this.v(e,o??l,r,i),this.v(t,s??l,r,i),this.v(n,c??l,r,i)}quad(e,t,n,r,i,a){this.tri(e,t,n,i,a),this.tri(e,n,r,i,a)}plate(e,t,n,r,i,a){this.quad(e,t,n,r,i,a),this.quad(r,n,t,e,i,a)}lathe(e,t,n,r,i,a,o,s=Math.PI/i){let c=e=>s+e/i*Math.PI*2;for(let s=0;s<r.length-1;s++){let[l,u]=r[s],[d,f]=r[s+1];if(l<.001&&d<.001)continue;let p=d-l,m=f-u,h=Math.hypot(p,m)||1,g=m/h,_=-p/h;for(let r=0;r<i;r++){let i=c(r),p=c(r+1),m=typeof a==`function`?a(r,s):a,h=this.P(e+Math.cos(i)*l,t+Math.sin(i)*l,n+u),v=this.P(e+Math.cos(p)*l,t+Math.sin(p)*l,n+u),y=this.P(e+Math.cos(i)*d,t+Math.sin(i)*d,n+f),b=this.P(e+Math.cos(p)*d,t+Math.sin(p)*d,n+f),x=this.N(Math.cos(i)*g,Math.sin(i)*g,_),S=this.N(Math.cos(p)*g,Math.sin(p)*g,_);d<.001?this.tri(v,h,y,m,o,S,x,this.N(0,0,1)):l<.001?this.tri(h,b,y,m,o,this.N(0,0,-1),S,x):(this.tri(v,h,y,m,o,S,x,x),this.tri(v,y,b,m,o,S,x,S))}}}box(e,t,n,r,i,a,o,s,c=o){let l=[this.P(e,n,i),this.P(t,n,i),this.P(t,r,i),this.P(e,r,i)],u=[this.P(e,n,a),this.P(t,n,a),this.P(t,r,a),this.P(e,r,a)];for(let e=0;e<4;e++)this.quad(l[(e+1)%4],l[e],u[e],u[(e+1)%4],o,s);c&&this.quad(u[0],u[3],u[2],u[1],c,s)}onion(e,t,n,r,i,a,o=I,s=16,c=!0){this.lathe(e,t,n,[[r*.72,0],[r*.72,i],[r*.8,i],[r*.8,i+r*.12]],s,o,H);for(let a=0;a<8;a++){let o=a/8*Math.PI*2+.2,s=Math.cos(o),c=Math.sin(o),l=r*.09,u=r*.73,d=(r,i)=>this.P(e+s*u-c*r,t+c*u+s*r,n+i);i>r*.8&&this.plate(d(-l,i*.3),d(l,i*.3),d(l,i*.75),d(-l,i*.75),V,U)}let l=n+i+r*.12;this.lathe(e,t,l,[[r*.78,0],[r*.98,r*.28],[r*1.06,r*.58],[r*.98,r*.9],[r*.72,r*1.24],[r*.38,r*1.6],[r*.14,r*1.95],[r*.05,r*2.2],[0,r*2.3]],s,a,U);let u=l+r*2.3;return c&&this.cross(e,t,u,Math.max(.9,r*.55)),u}helm(e,t,n,r,i,a,o=16){this.lathe(e,t,n,[[r*.86,0],[r*.86,i],[r*.95,i],[r*.95,i+r*.1]],o,I,H),this.lathe(e,t,n+i*.62,[[r*.9,0],[r*.9,i*.06]],o,L,H);for(let a=0;a<8;a++){let o=a/8*Math.PI*2+.2,s=Math.cos(o),c=Math.sin(o),l=r*.1,u=r*.87,d=(r,i)=>this.P(e+s*u-c*r,t+c*u+s*r,n+i);this.plate(d(-l,i*.18),d(l,i*.18),d(l,i*.55),d(-l,i*.55),V,U)}let s=n+i+r*.1;this.lathe(e,t,s,[[r*.92,0],[r*.98,r*.3],[r*.9,r*.62],[r*.66,r*.95],[r*.32,r*1.2],[r*.1,r*1.38],[0,r*1.45]],o,a,U);let c=s+r*1.45;return this.cross(e,t,c,Math.max(1,r*.6)),c}finial(e,t,n,r){this.lathe(e,t,n,[[r*.08,0],[r*.08,r*.6],[r*.32,r*.75],[r*.36,r*1],[r*.3,r*1.25],[r*.06,r*1.4],[r*.04,r*2.6],[0,r*2.7]],10,R,U)}cross(e,t,n,r){let i=r*.06;this.box(e-i,e+i,t-i,t+i,0+n-this.oy,n-this.oy+r*1.5,R,U),this.box(e-i,e+i,t-r*.42,t+r*.42,n-this.oy+r*1,n-this.oy+r*1.12,R,U),this.box(e-r*.42,e+r*.42,t-i,t+i,n-this.oy+r*1,n-this.oy+r*1.12,R,U)}tent(e,t,n,r,i,a,o,s,c=R,l=Math.PI/a,u=!0){this.lathe(e,t,n,[[r,0],[r*.02,i],[0,i*1.01]],a,(e,t)=>t===0?o:s,U,l);for(let o=0;o<a;o++){let c=l+o/a*Math.PI*2,u=Math.cos(c),d=Math.sin(c),f=r*.035,p=(r,i,a)=>this.P(e+u*r-d*a,t+d*r+u*a,n+i);this.quad(p(r*1.01,0,-f),p(r*1.01,0,f),p(r*.03,i*.99,f*.2),p(r*.03,i*.99,-f*.2),s,H)}for(let o of[.28,.55])for(let c=0;c<a;c++){let u=l+(c+.5)/a*Math.PI*2,d=Math.cos(u),f=Math.sin(u),p=r*(1-o)*Math.cos(Math.PI/a)+.05,m=r*(1-o)*.12,h=(r,a,s=0)=>this.P(e+d*(p+s)-f*r,t+f*(p+s)+d*r,n+i*o+a);this.plate(h(-m,0,.1),h(m,0,.1),h(0,m*2.2,.1),h(0,m*2.2,.1),s,H),this.plate(h(-m*.5,m*.2,.15),h(m*.5,m*.2,.15),h(m*.5,m*1.1,.15),h(-m*.5,m*1.1,.15),V,U)}let d=n+i;return c&&this.onion(e,t,d-i*.02,Math.max(.6,r*.14),r*.12,c,I,12,u),d}arches(e,t,n,r,i,a,o=.55,s=Math.PI/a){for(let c=0;c<a;c++){let l=s+(c+.5)/a*Math.PI*2,u=Math.cos(l),d=Math.sin(l),f=i*Math.cos(Math.PI/a)+.06,p=i*Math.sin(Math.PI/a)*o,m=r-p,h=(n,r)=>this.P(e+u*f-d*n,t+d*f+u*n,r);this.plate(h(-p,n),h(p,n),h(p,m),h(-p,m),V,U);for(let e=0;e<6;e++){let t=Math.PI-e/6*Math.PI,n=Math.PI-(e+1)/6*Math.PI,r=h(0,m),i=h(Math.cos(t)*p,m+Math.sin(t)*p),a=h(Math.cos(n)*p,m+Math.sin(n)*p);this.tri(r,i,a,V,U),this.tri(r,a,i,V,U)}}}kokoshniks(e,t,n,r,i,a,o=I,s=Math.PI/i){for(let c=0;c<i;c++){let l=s+(c+.5)/i*Math.PI*2,u=Math.cos(l),d=Math.sin(l),f=r*Math.cos(Math.PI/i)+.12,p=Math.min(a,r*Math.sin(Math.PI/i)*.95),m=(r,i)=>this.P(e+u*f-d*r,t+d*f+u*r,n+i),h=[];for(let e=0;e<=8;e++){let t=-p+e/8*p*2,n=Math.abs(t)/p;h.push(m(t,p*(Math.sqrt(Math.max(0,1-n*n))*.9+(1-n)*.55)))}for(let e=0;e<8;e++)this.tri(m(0,0),h[e],h[e+1],o,H),this.tri(m(0,0),h[e+1],h[e],o,H)}}zakomaras(e,t,n,r,i,a,o){for(let[s,c,l,u]of[[!0,e,t/2,r],[!0,e,-t/2,r],[!1,t,e/2,i],[!1,t,-e/2,i]]){let e=c/u;for(let t=0;t<u;t++){let r=-c/2+(t+.5)*e,i=e/2,u=(e,t)=>s?this.P(e,l*1.004,t):this.P(l*1.004,e,t),d=[];for(let e=0;e<=10;e++){let t=Math.PI-e/10*Math.PI;d.push(u(r+Math.cos(t)*i,n+Math.sin(t)*i*.85))}for(let e=0;e<10;e++)this.tri(u(r,n),d[e],d[e+1],a,H),this.tri(u(r,n),d[e+1],d[e],a,H);let f=s?this.P(r,0,n+i*.5):this.P(0,r,n+i*.5);for(let e=0;e<10;e++)this.tri(d[e],d[e+1],f,o,U),this.tri(d[e+1],d[e],f,o,U)}}}pilasters(e,t,n,r,i,a){for(let[o,s,c,l]of[[!0,e,t/2,r],[!0,e,-t/2,r],[!1,t,e/2,i],[!1,t,-e/2,i]])for(let e=1;e<l;e++){let t=-s/2+e*s/l,r=Math.sign(c),i=Math.abs(c)+.15,u=(e,t)=>o?this.P(e,r*i,t):this.P(r*i,e,t);this.plate(u(t-.5,0),u(t+.5,0),u(t+.5,n),u(t-.5,n),a,H)}}windows(e,t,n,r,i,a,o){for(let[s,c,l,u]of[[!0,e,t/2,n],[!0,e,-t/2,n],[!1,t,e/2,r],[!1,t,-e/2,r]])for(let e=0;e<u;e++){let t=-c/2+(e+.5)*(c/u),n=Math.sign(l),r=Math.abs(l)+.08,d=(e,t)=>s?this.P(e,n*r,t):this.P(n*r,e,t);this.plate(d(t-o,i),d(t+o,i),d(t+o,a-o),d(t-o,a-o),V,U),this.plate(d(t-o*.7,a-o),d(t+o*.7,a-o),d(t,a),d(t,a),V,U)}}clocks(e,t,n){for(let r=0;r<4;r++){let i=r/4*Math.PI*2,a=Math.cos(i),o=Math.sin(i),s=(n,r,i=0)=>this.P(a*(e+.1+i)-o*n,o*(e+.1+i)+a*n,t+r);for(let e=0;e<16;e++){let t=e/16*Math.PI*2,r=(e+1)/16*Math.PI*2;this.tri(s(0,0),s(Math.cos(t)*n,Math.sin(t)*n),s(Math.cos(r)*n,Math.sin(r)*n),Le,U),this.tri(s(0,0),s(Math.cos(r)*n,Math.sin(r)*n),s(Math.cos(t)*n,Math.sin(t)*n),Le,U),this.plate(s(Math.cos(t)*n,Math.sin(t)*n,.02),s(Math.cos(r)*n,Math.sin(r)*n,.02),s(Math.cos(r)*n*1.12,Math.sin(r)*n*1.12,.02),s(Math.cos(t)*n*1.12,Math.sin(t)*n*1.12,.02),R,U)}this.plate(s(-.08,0,.05),s(.08,0,.05),s(.08-n*.3,n*.5,.05),s(-.08-n*.3,n*.5,.05),R,U),this.plate(s(-.06,0,.06),s(.06,0,.06),s(.06,-n*.82,.06),s(-.06,-n*.82,.06),R,U)}}geometry(){let e=new u;return e.setAttribute(`position`,new o(this.pos,3)),e.setAttribute(`normal`,new o(this.nor,3)),e.setAttribute(`color`,new o(this.col,3)),e.setAttribute(`aKind`,new o(this.kind,1)),e.computeBoundingSphere(),e}},G=`Облик — реконструкция по общему виду здания XVI–XVII вв.: ярусы, пропорции, узоры и цвета без числа из источника.`,Be=(e,t,n=1)=>(r,i)=>(r+i*n>>1)%2?e:t,Ve=(e,t)=>(n,r)=>(n+r)%2?e:t,He=(e,t)=>(n,r)=>r%2?e:t,Ue=(e,t)=>n=>n%2?e:t,We=[{match:/^Покровский собор/,note:`${G} Девять храмов на общем подклете: в середине шатровый, вокруг четыре больших столпа по сторонам света и четыре малых между ними, у юго-восточного угла — шатровая колокольня; главы разной формы и узора, кирпичные стены с белым камнем. Поперечник и высота — по файлу плана, это тоже допущение.`,build(e,t){let n=t.w/2,r=t.h,i=r*.1;e.lathe(0,0,0,[[n*.86,0],[n*.86,i],[n*.9,i],[n*.9,i+.6],[0,i+.6]],8,F,W,Math.PI/8),e.arches(0,0,.6,i-.6,n*.86,16,.5,0),e.lathe(0,0,i+.6,[[n*.9,0],[n*.9,1.1],[n*.88,1.1]],16,I,H);let a=i+.6,o=n*.3;e.lathe(0,0,a,[[o,0],[o,r*.36],[o*1.05,r*.36],[o*1.05,r*.37],[o*.95,r*.37],[o*.95,r*.44]],8,e=>e%2?F:Me,W),e.windows(o*1.2,o*1.2,1,1,r*.16,r*.28,o*.12),e.kokoshniks(0,0,a+r*.37,o*1.02,8,o*.38),e.kokoshniks(0,0,a+r*.405,o*.92,8,o*.3,L,0),e.tent(0,0,a+r*.44,o*.95,r*.36,8,B,I,R);let s=[Be(Ne,z),Ve(R,B),Be(Fe,z,2),He(Ne,I),Ue(Pe,I),Be(B,Fe),Ve(Ne,Fe),He(z,R)];for(let t=0;t<8;t++){let i=t%2==0,o=t/8*Math.PI*2,c=i?n*.6:n*.56,l=Math.cos(o)*c,u=Math.sin(o)*c,d=i?n*.17:n*.12,f=i?r*.42:r*.3;e.lathe(l,u,a,[[d,0],[d,f*.78],[d*1.06,f*.78],[d*1.06,f*.8],[d*.9,f*.8],[d*.9,f]],i?8:12,e=>e%2?F:Me,W),e.windows(d*1.5,d*1.5,1,1,f*.35,f*.6,d*.14),e.kokoshniks(l,u,a+f*.8,d*.92,i?8:6,d*.42),e.onion(l,u,a+f,d*(i?.95:1),d*(i?1.5:1.3),s[t],I)}let c=n*.74,l=n*.74,u=n*.11,d=r*.2;e.box(c-u,c+u,l-u,l+u,0,d,F,W,null),e.lathe(c,l,d,[[u*1.15,0],[u*1.15,r*.09],[u*1.25,r*.09],[u*1.25,r*.1]],8,I,H),e.arches(c,l,d+.4,d+r*.085,u*1.15,8,.6),e.tent(c,l,d+r*.1,u*1.05,r*.16,8,z,I,R)}},{match:/^Колокольня Ивана Великого/,note:`${G} Столп из восьмериков, сужающихся кверху; два яруса звонов с арками на все восемь сторон; барабан с кокошниками и золочёная глава. Высота — по файлу плана (допущение). Пристройки у столпа не нарисованы: их облика и места в источниках пакета нет.`,build(e,t){let n=t.w/2,r=t.h;e.lathe(0,0,0,[[n,0],[n,r*.37],[n*1.06,r*.37],[n*1.06,r*.385],[n*.95,r*.385]],8,I,H),e.arches(0,0,r*.17,r*.29,n,8,.3),e.lathe(0,0,r*.385,[[n*.95,0],[n*.95,r*.09],[n*1,r*.09],[n*1,r*.1],[n*.8,r*.1]],8,L,H),e.arches(0,0,r*.39,r*.47,n*.95,8,.62),e.lathe(0,0,r*.485,[[n*.8,0],[n*.8,r*.11],[n*.85,r*.11],[n*.85,r*.12],[n*.76,r*.12]],8,I,H),e.arches(0,0,r*.53,r*.59,n*.8,8,.3),e.lathe(0,0,r*.605,[[n*.76,0],[n*.76,r*.08],[n*.8,r*.08],[n*.8,r*.09],[n*.64,r*.09]],8,L,H),e.arches(0,0,r*.61,r*.68,n*.76,8,.62),e.lathe(0,0,r*.695,[[n*.62,0],[n*.62,r*.1],[n*.66,r*.1],[n*.66,r*.108]],16,I,H),e.kokoshniks(0,0,r*.79,n*.64,12,n*.16,L,0),e.helm(0,0,r*.8,n*.52,r*.055,R)}},{match:/^Спасская башня/,note:`${G} Проездная башня под надстройкой XVII в.: белокаменное кружево углов, ярус часов с циферблатом на каждую сторону, восьмерик звона с арками, шатёр. Высота четверика и шатра — по файлу плана (допущение). Бартенев (1912, с. 131) называет её «самой высокой и красивейшей башней Московского Кремля».`,build(e,t){let n=t.w/2,r=t.height,i=t.tent;e.box(-n,n,-n,n,0,r,F,W,null),e.box(-n-.15,n+.15,-n-.15,n+.15,r*.46,r*.48,I,H),e.box(-n-.4,n+.4,-n-.4,n+.4,r-1.2,r,I,H);let a=n*.8,o=n*.68;e.box(-a,a,-a,a,r,r+i*.17,F,W,null),e.arches(0,0,r+i*.03,r+i*.15,a*1.414,4,.36,Math.PI/4);for(let[t,n]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.tent(t*a*.9,n*a*.9,r+i*.17,.9,i*.14,4,I,I,R,Math.PI/4,!1);e.box(-o,o,-o,o,r+i*.17,r+i*.35,F,W,null),e.box(-o-.3,o+.3,-o-.3,o+.3,r+i*.33,r+i*.35,I,H),e.clocks(o,r+i*.26,o*.62),e.lathe(0,0,r+i*.35,[[o*.98,0],[o*.98,i*.15],[o*1.05,i*.15],[o*1.05,i*.165]],8,F,W),e.arches(0,0,r+i*.36,r+i*.48,o*.98,8,.55),e.tent(0,0,r+i*.515,o*.95,i*.43,8,B,I,null),e.finial(0,0,r+i*.94,1.6)}},{match:/^Никольская башня/,note:`${G} Бартенев (1912, с. 173): высокая надстройка — XIX в.; верх взорван в 1812 г. Какой верх стоял в сентябре 1812 г., пакет не говорит: восьмерик и шатёр здесь — реконструкция.`,build(e,t){let n=t.w/2,r=t.height,i=t.tent;e.box(-n,n,-n,n,0,r,F,W,null),e.box(-n-.4,n+.4,-n-.4,n+.4,r-1.2,r,I,H);for(let[t,a]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.tent(t*n*.9,a*n*.9,r,.8,i*.22,8,I,I,null,0,!1);e.lathe(0,0,r,[[n*.78,0],[n*.78,i*.2],[n*.84,i*.2],[n*.84,i*.22]],8,F,W),e.arches(0,0,r+i*.03,r+i*.18,n*.78,8,.5),e.tent(0,0,r+i*.22,n*.72,i*.72,8,z,I,null),e.finial(0,0,r+i*.93,1.4)}},{match:/^Троицкая башня/,note:`${G} Проездная башня: четверик, над ним уступами ярусы с белокаменными башенками по углам, восьмерик звона и шатёр. Высоты — по файлу плана (допущение).`,build(e,t){let n=t.w/2,r=t.height,i=t.tent;e.box(-n,n,-n,n,0,r,F,W,null),e.box(-n-.4,n+.4,-n-.4,n+.4,r-1.2,r,I,H);let a=n*.82,o=n*.66;e.box(-a,a,-a,a,r,r+i*.14,F,W,null);for(let[t,n]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.tent(t*a*.9,n*a*.9,r+i*.14,.9,i*.13,4,I,I,R,Math.PI/4,!1);e.box(-o,o,-o,o,r+i*.14,r+i*.3,F,W,null),e.arches(0,0,r+i*.17,r+i*.27,o*1.414,4,.34,Math.PI/4),e.lathe(0,0,r+i*.3,[[o*.95,0],[o*.95,i*.14],[o*1.02,i*.14],[o*1.02,i*.155]],8,F,W),e.arches(0,0,r+i*.31,r+i*.42,o*.95,8,.55),e.tent(0,0,r+i*.455,o*.92,i*.48,8,B,I,null),e.finial(0,0,r+i*.93,1.5)}},{match:/^Боровицкая башня/,note:`${G} Башня уступами: три четверика, уменьшающиеся кверху, восьмерик и шатёр. Высоты — по файлу плана (допущение).`,build(e,t){let n=t.w/2,r=t.height,i=t.tent;e.box(-n,n,-n,n,0,r*.62,F,W,null),e.box(-n-.3,n+.3,-n-.3,n+.3,r*.6,r*.62,I,H),e.box(-n*.8,n*.8,-n*.8,n*.8,r*.62,r*.84,F,W,null),e.box(-n*.8-.3,n*.8+.3,-n*.8-.3,n*.8+.3,r*.82,r*.84,I,H),e.box(-n*.62,n*.62,-n*.62,n*.62,r*.84,r*1.04,F,W,null),e.box(-n*.62-.3,n*.62+.3,-n*.62-.3,n*.62+.3,r*1.02,r*1.04,I,H),e.lathe(0,0,r*1.04,[[n*.5,0],[n*.5,i*.16],[n*.55,i*.16],[n*.55,i*.17]],8,F,W),e.arches(0,0,r*1.04+i*.02,r*1.04+i*.14,n*.5,8,.5),e.tent(0,0,r*1.04+i*.17,n*.48,i*.6,8,z,I,null),e.finial(0,0,r*1.04+i*.75,1.2)}},{match:/^Водовзводная башня/,note:`${G} Круглая угловая башня у реки: цилиндр с белокаменным поясом, над машикулями — ярус с арками, шатёр и дозорная вышка. Высоты — по файлу плана (допущение).`,build(e,t){let n=t.height,r=t.tent;e.lathe(0,0,0,[[6.48,0],[6,n*.25],[6,n*.88],[6*1.12,n*.94],[6*1.12,n],[4.92,n]],24,(e,t)=>t===3||t===4?I:F,W),e.lathe(0,0,n*.48,[[6*1.01,0],[6*1.01,.5]],24,I,H),e.lathe(0,0,n,[[6*.8,0],[6*.8,r*.2],[5.16,r*.2],[5.16,r*.22]],16,F,W),e.arches(0,0,n+r*.03,n+r*.18,6*.8,12,.5),e.tent(0,0,n+r*.22,4.68,r*.52,16,z,I,null);let i=n+r*.72;e.lathe(0,0,i,[[6*.2,0],[6*.2,r*.1],[1.56,r*.1],[.12,r*.2],[0,r*.2]],8,(e,t)=>t===0?F:z,W),e.arches(0,0,i+.3,i+r*.09,6*.2,8,.6),e.finial(0,0,i+r*.19,1.1)}},{match:/^Успенский собор/,note:`${G} Белокаменный куб, фасады разделены лопатками на прясла, поверху — закомары; пояс аркатуры, узкие окна, апсиды с востока; пять золочёных шлемовидных глав на высоких барабанах. Бартенев (1912, с. 173): собор возобновлён и освящён 30 августа 1813 г. — здесь вид до разорения 1812 г.`,build(e,t){let n=t.l,r=t.w,i=t.h;e.box(-n/2,n/2,-r/2,r/2,0,i,I,H,[.5,.55,.52]),e.pilasters(n,r,i,4,3,L),e.box(-n/2-.2,n/2+.2,-r/2-.2,r/2+.2,i*.48,i*.52,L,H),e.windows(n,r,4,3,i*.56,i*.8,.45),e.zakomaras(n,r,i,4,3,I,[.55,.6,.56]);for(let t=0;t<5;t++){let a=(t-2)*r*.17;e.lathe(n/2,a,0,[[r*.075,0],[r*.075,i*.5],[r*.05,i*.55],[0,i*.58]],12,I,H,0)}e.helm(0,0,i+r*.08,r*.15,i*.5,R);for(let[t,a]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.helm(t*n*.26,a*r*.27,i+r*.05,r*.115,i*.42,R)}},{match:/^Архангельский собор/,note:`${G} Собор в два яруса с карнизом посредине, лопатки-пилястры, закомары-раковины поверху; пять глав: средняя золочёная, угловые серебристые (цвета — реконструкция). Лабом (1814, с. 207): «церковь Святого Михаила, назначенная для погребения государей».`,build(e,t){let n=t.l,r=t.w,i=t.h;e.box(-n/2,n/2,-r/2,r/2,0,i,I,H,[.5,.55,.52]),e.pilasters(n,r,i,5,3,L),e.box(-n/2-.45,n/2+.45,-r/2-.45,r/2+.45,i*.5,i*.56,L,H),e.windows(n,r,5,3,i*.18,i*.4,.55),e.windows(n,r,5,3,i*.64,i*.84,.45),e.zakomaras(n,r,i,5,3,L,[.55,.58,.55]),e.lathe(n/2,0,0,[[r*.2,0],[r*.2,i*.7],[r*.14,i*.8],[0,i*.84]],14,I,H,0),e.helm(0,0,i+r*.08,r*.16,i*.55,R);for(let[t,a]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.helm(t*n*.27,a*r*.28,i+r*.05,r*.11,i*.45,Ie)}},{match:/^Храм у дворца/,note:`${G} Знак у дворца на плане не подписан. Облик дан как у Благовещенского собора, стоявшего у дворца, — по положению знака, это допущение редакции: галереи вокруг, ярусы кокошников, девять золочёных глав.`,build(e,t){let n=t.l,r=t.w,i=t.h;e.box(-n/2-2.6,n/2+2.6,-r/2-2.6,r/2+2.6,0,i*.36,I,H,[.5,.55,.52]),e.windows(n+5.2,r+5.2,5,4,i*.12,i*.3,.6),e.box(-n/2,n/2,-r/2,r/2,0,i*.82,I,H,[.5,.55,.52]),e.windows(n,r,3,3,i*.46,i*.7,.35),e.zakomaras(n,r,i*.82,3,3,L,[.62,.55,.32]),e.kokoshniks(0,0,i*.95,r*.3,8,r*.1,I,0),e.helm(0,0,i,r*.14,i*.4,R);for(let[t,a]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.helm(t*n*.25,a*r*.25,i*.9,r*.09,i*.34,R);for(let[t,a]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.onion(t*(n/2+1.6),a*(r/2+1.6),i*.36,r*.06,i*.18,R)}},{match:/^Петропавловский собор/,note:`${G.replace(`XVI–XVII`,`XVIII`)} Модель для Петербурга: зал с лопатками и окнами, купол на барабане над восточной частью, с запада — колокольня ярусами под золочёным шпилем. Место и размеры — по плану, который кладёт агент городов; без них — пропорции редакции.`,build(e,t){let n=t.l>30?t.l:60,r=t.w>20?t.w:27,i=t.h>12?t.h:20,a=[.9,.78,.56];e.box(-n/2,n/2,-r/2,r/2,0,i,a,H,z),e.pilasters(n,r,i,7,3,I),e.windows(n,r,7,3,i*.25,i*.8,.9),e.box(-n/2-.4,n/2+.4,-r/2-.4,r/2+.4,i-1.2,i,I,H,z),e.lathe(n*.22,0,i,[[r*.2,0],[r*.2,i*.5],[r*.22,i*.5],[r*.22,i*.55]],16,a,H),e.lathe(n*.22,0,i*1.55,[[r*.21,0],[r*.2,r*.1],[r*.13,r*.2],[r*.04,r*.26],[0,r*.27]],16,z,U),e.lathe(n*.22,0,i*1.55+r*.26,[[r*.05,0],[r*.05,r*.12],[r*.08,r*.18],[0,r*.32]],12,R,U);let o=-n/2-r*.25,s=r*.42;e.box(o-s,o+s,-s,s,0,i*1.5,a,H,null),e.pilasters(s*2,s*2,i*1.5,3,3,I),e.box(o-s*.8,o+s*.8,-s*.8,s*.8,i*1.5,i*2.2,a,H,null),e.arches(o,0,i*1.6,i*2.1,s*.8*1.414,4,.4,Math.PI/4),e.box(o-s*.62,o+s*.62,-s*.62,s*.62,i*2.2,i*2.8,a,H,null),e.arches(o,0,i*2.28,i*2.72,s*.62*1.414,4,.4,Math.PI/4),e.lathe(o,0,i*2.8,[[s*.56,0],[s*.56,i*.25],[s*.4,i*.45],[s*.18,i*.55]],8,R,U),e.lathe(o,0,i*3.35,[[s*.18,0],[s*.06,i*1.6],[s*.02,i*2.2],[0,i*2.25]],8,R,U),e.finial(o,0,i*5.55,1.3)}},{match:/^Адмиралтейство/,note:`${G.replace(`XVI–XVII`,`XVIII — начала XIX`)} Модель для Петербурга: башня над аркой проезда, ярус колоннады, купол и золочёный шпиль; по сторонам — корпуса. Место и размеры — по плану, который кладёт агент городов; без них — пропорции редакции.`,build(e,t){let n=t.l>30?t.l:0,r=t.h>12?t.h:16,i=[.93,.83,.55];n>0&&(e.box(-n/2,n/2,-8,8,0,r,i,H,Re),e.windows(n,16,Math.max(3,Math.round(n/9)),2,r*.2,r*.75,.8));let a=12.5,o=r*1.35;e.box(-12.5,a,-12.5,a,0,o,i,H,null),e.box(-12.9,12.9,-12.9,12.9,o-1.4,o,I,H),e.arches(0,0,.2,o*.62,a*1.414,4,.55,Math.PI/4);let s=a*.78;e.box(-9.75*.8,s*.8,-9.75*.8,s*.8,o,o+9,i,H,null);for(let t=0;t<28;t++){let n=Math.floor(t/7),r=-9.75+(t%7+.5)*(2*s/7),i=n===0?r:n===1?s:n===2?-r:-9.75,a=n===0?-9.75:n===1?r:n===2?s:-r;e.lathe(i,a,o,[[.45,0],[.42,8.2],[.6,8.4],[.6,9]],8,I,H)}e.box(-10.35,10.35,-10.35,10.35,o+9,o+11,I,H),e.lathe(0,0,o+11,[[s*.62,0],[s*.6,2.2],[s*.4,4.6],[s*.16,6]],16,R,U),e.lathe(0,0,o+17,[[s*.16,0],[s*.05,22],[s*.015,30],[0,31]],8,R,U),e.finial(0,0,o+47,1.2)}}];function Ge(e){return We.find(t=>t.match.test(e))??null}function Ke(e){return Ge(e)!==null}function qe(e){return Ge(e)?.note??null}function Je(e,t){let n=new ze,r=[];for(let i of t.buildings){let t=Ge(i.name);t&&(n.at(i.x,i.z,e.heightAt(i.x,i.z)-.6,i.yaw),t.build(n,{w:i.w,l:i.l,h:i.h,height:0,tent:0}),r.push(i.name))}for(let i of t.towers){let t=Ge(i.name);t&&(n.at(i.x,i.z,e.heightAt(i.x,i.z)-1.5,0),t.build(n,{w:i.gate?17:(i.shape,12),l:0,h:0,height:i.height,tent:i.tent??0}),r.push(i.name))}return r.length?{geometry:n.geometry(),names:r}:null}var Ye=e=>{let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n},Xe=(e,t,n)=>{let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++){let o=n[i],s=n[a];o.z>t!=s.z>t&&e<(s.x-o.x)*(t-o.z)/(s.z-o.z)+o.x&&(r=!r)}return r};function Ze(e,t,n){let r=e;if(!r||typeof r.woodIndex!=`string`||!Array.isArray(r.frame))return null;let i=r.grid;if(i.cols!==t.cols||i.rows!==t.rows)return null;let a=e=>t.toLocal(e[0],e[1]),o=r.frame.map(a),s=r.holes.map(e=>e.map(a)),c=t.cols*t.rows,l=new Uint8Array(c),u=new Float32Array(c);for(let e=0;e<t.rows;e++)for(let n=0;n<t.cols;n++){let r=t.x0+n*t.dx,i=t.z0+e*t.dz;Xe(r,i,o)&&!s.some(e=>Xe(r,i,e))&&(l[e*t.cols+n]=1)}let d=(e,t,n)=>{let r=Ye(e),i=Ye(t),a=new DataView(r.buffer);for(let e=0;e<i.length;e++){let t=a.getUint32(e*4,!0);t<c&&(n[t]=i[e]/255)}};d(r.woodIndex,r.woodShareOfCell,u);let f=null,p=r.survey;if(p&&typeof p.woodIndex==`string`&&Array.isArray(p.frame)){let e=p.frame.map(a),n=new Uint8Array(c),r=new Float32Array(c);for(let r=0;r<t.rows;r++)for(let i=0;i<t.cols;i++)Xe(t.x0+i*t.dx,t.z0+r*t.dz,e)&&(n[r*t.cols+i]=1);d(p.woodIndex,p.woodShareOfCell,r),f={meta:p,covered:n,wood:r}}let m={meta:r,survey:f,covered:l,wood:u,roads:r.roads.map(e=>({id:e.id,name:e.name,pts:e.line.map(a)})),villages:r.villages.map(e=>({id:e.id,name:e.name,church:e.church,houses:e.houses,stone:e.stone,town:e.town,...a(e.at)})),masonry:Qe(r.masonry,a,n),city:$e(r.city,a),blazes:(r.blazes??[]).map(e=>({...a(e.at),r:e.r,from:e.from,to:e.to,strength:e.strength,drift:e.drift??[0,0]}))};return Ee.get(t.m)?.prepare(m),m}function Qe(e,t,n){let r=e=>!n||(!e.since||e.since<=n)&&(!e.until||e.until>=n),i=e;return!i||!Array.isArray(i.walls)?null:{walls:i.walls.filter(r).map(e=>({id:e.id,name:e.name,pts:e.line.map(t),height:e.height,thickness:e.thickness})),towers:(i.towers??[]).filter(r).map(e=>({name:e.name,...t(e.at),shape:e.shape===`round`?`round`:`square`,height:e.height,gate:!!e.gate,tent:e.tent,evidence:e.evidence,placed:e.placed,sources:e.sources})),buildings:(i.buildings??[]).filter(r).map(e=>({kind:e.kind,name:e.name,...t(e.at),yaw:(e.yaw??0)*Math.PI/180,w:e.w??20,l:e.l??30,h:e.h??12,poly:e.poly?.map(t),to:e.to?t(e.to):void 0,evidence:e.evidence,placed:e.placed,sources:e.sources,note:e.note,arcade:!!e.arcade})),castles:(i.castles??[]).filter(r).map(e=>({id:e.id,name:e.name,towers:e.towers.map(e=>({name:e.name,n:e.n,r:e.r,...t(e.at)})),body:e.body.map(t),courts:e.courts.map(e=>e.map(t)),height:e.height,moatDepth:e.moatDepth,outerWall:e.outerWall,moat:e.moat.map(t),bastion:e.bastion.map(t),garden:t(e.garden),bridges:e.bridges.map(e=>({a:t(e.a),b:t(e.b),width:e.width,up:e.up})),evidence:e.evidence,placed:e.placed,sources:e.sources,note:e.note}))}}function $e(e,t){let n=e;if(!n||!Array.isArray(n.blocks))return null;let r=n.paving?.rect;return{blocks:n.blocks.map(e=>({p:e.p.map(t),f:e.f,kg:!!e.kg})),rows:(n.rows??[]).map(e=>({p:e.p.map(t)})),paving:n.paving&&r&&r.length===4?{file:n.paving.file,rect:[r[0],r[1],r[2],r[3]],note:n.paving.note}:null,streets:(n.streets??[]).map(e=>({id:e.id,name:e.name,line:e.line.map(t),width:e.width,named:e.named,label:e.label??``,in1812:e.in1812??[],after:e.after??[]})),squares:(n.squares??[]).map(e=>({id:e.id,name:e.name,poly:e.poly?.map(t),at:e.at?t(e.at):void 0,kremlin:e.kremlin?.map(t),placed:e.placed,evidence:e.evidence,sources:e.sources,note:e.note??``})),views:(n.views??[]).map(e=>({sheet:e.sheet,from:t(e.from),look:t(e.look),eye:e.eye,placed:e.placed})),editions:n.editions??{},blocksNote:n.blocksNote??``,planDate:n.planDate??``,stone:n.stone,lanes:n.lanes?.map(e=>e.map(t)),town:n.town?.map(t),planName:n.planName,style:n.style===`paris`?`paris`:void 0,heart:n.heart?t(n.heart):void 0,nearRadius:n.nearRadius}}var et=[.52,.42,.3],tt=[.3,.25,.19],K=[.4,.34,.27],nt=[.5,.44,.31],q=[.86,.85,.8],rt=[.28,.36,.3],J=[.58,.33,.25],Y=[.33,.27,.21],X=[.9,.87,.8],Z=[.83,.69,.22],it=[.72,.26,.19],at=[.5,.65,.79],ot=[.2,.36,.28],Q=[.3,.37,.33],st=class{pos=[];nor=[];col=[];kind=[];tri(e,t,n,r,i){let o=new a().subVectors(t,e).cross(new a().subVectors(n,e)).normalize();for(let a of[e,t,n])this.pos.push(a.x,a.y,a.z),this.nor.push(o.x,o.y,o.z),this.col.push(...r),this.kind.push(i)}quad(e,t,n,r,i,a){this.tri(e,t,n,i,a),this.tri(e,n,r,i,a)}};function ct(e,t,n,r=null){let i=new st,s=(e,t,n)=>new a(e,t,n),c=(e,t,n,r,i)=>{let a=[Math.cos(i),Math.sin(i)],o=[Math.sin(i),-Math.cos(i)];l(e.map(([e,t])=>[n+a[0]*e+o[0]*t,r+a[1]*e+o[1]*t]),t,n,r)},l=(t,n,r,a)=>{let o=t.length,c=n?o:o-1,l=Array.from({length:c},(e,n)=>{let[i,s]=t[n],[c,l]=t[(n+1)%o],u=Math.hypot(c-i,l-s)||1,d=-(l-s)/u,f=(c-i)/u;return d*((i+c)/2-r)+f*((s+l)/2-a)<0&&(d=-d,f=-f),[d,f]}),u=t.map((e,t)=>{let r=n?l[(t-1+c)%c]:l[t-1]??l[t],i=n?l[t%c]:l[t]??l[t-1],a=r[0]+i[0],o=r[1]+i[1],s=Math.hypot(a,o)||1;a/=s,o/=s;let u=Math.max(.35,a*i[0]+o*i[1]);return[a/u,o/u]}),d=[[-3.4,.03],[-2.4,.95],[-1.2,1.85],[-.3,2.2],[.7,2.25],[1.8,1.75],[3,.9],[4,.25],[4.6,.06],[7.6,.06],[8.4,.03]],f=e=>{let t=e===8?1:e===3||e===4?1.13:e<=2?.95:e===9?.9:1,n=e===8?tt:et;return[n[0]*t,n[1]*t,n[2]*t]},p=(t,n,r,i,a,o)=>{let c=t+r*a,l=n+i*a;return s(c,e.heightAt(c,l)+o,l)};for(let e=0;e<c;e++){let[n,r]=t[e],[a,s]=t[(e+1)%o],c=u[e],l=u[(e+1)%o],m=Math.max(1,Math.ceil(Math.hypot(a-n,s-r)/6));for(let e=0;e<m;e++){let t=e/m,o=(e+1)/m,u=n+(a-n)*t,h=r+(s-r)*t,g=n+(a-n)*o,_=r+(s-r)*o,v=[c[0]+(l[0]-c[0])*t,c[1]+(l[1]-c[1])*t],y=[c[0]+(l[0]-c[0])*o,c[1]+(l[1]-c[1])*o];for(let e=0;e<d.length-1;e++){let[t,n]=d[e],[r,a]=d[e+1];i.quad(p(u,h,v[0],v[1],t,n),p(g,_,y[0],y[1],t,n),p(g,_,y[0],y[1],r,a),p(u,h,v[0],v[1],r,a),f(e),0)}}}if(!n)for(let e of[0,o-1]){let[n,r]=t[e],[a,o]=u[e],s=d.slice(0,8).map(([e,t])=>p(n,r,a,o,e,t));for(let e=1;e<s.length-1;e++)i.tri(s[0],s[e],s[e+1],et,0);for(let e=1;e<s.length-1;e++)i.tri(s[0],s[e+1],s[e],et,0)}},p=(t,n,r,a)=>{let o=Math.hypot(n[0]-t[0],n[1]-t[1])||1,c=(n[0]-t[0])/o,l=(n[1]-t[1])/o,u=-l,d=c;u*(r-(t[0]+n[0])/2)+d*(a-(t[1]+n[1])/2)<0&&(u=-u,d=-d);for(let n of[1.2,2.6]){let r=Math.ceil(o/4);for(let a=0;a<r;a++){let f=(r,i,a)=>{let f=t[0]+c*o*r+u*(n+i),p=t[1]+l*o*r+d*(n+i);return s(f,e.heightAt(f,p)+a,p)},p=a/r,m=(a+1)/r;for(let e of[-.15,.15])i.quad(f(p,e,-.2),f(m,e,-.2),f(m,e,2.6),f(p,e,2.6),K,1);i.quad(f(p,-.15,2.6),f(m,-.15,2.6),f(m,.15,2.6),f(p,.15,2.6),K,1)}}};for(let e of t)if(e.trace&&e.trace.length>=2){let t=e.trace.map(e=>[e.x,e.z]),n=t[t.length-1],r=t.length>3&&Math.hypot(n[0]-t[0][0],n[1]-t[0][1])<.5;r&&t.pop();let i=t.reduce((e,t)=>e+t[0],0)/t.length,a=t.reduce((e,t)=>e+t[1],0)/t.length;l(t,r,i,a),e.palisade&&!r&&p(t[0],t[t.length-1],i,a)}else if(e.kind===`fleche`)for(let[t,n]of[[-170,0],[0,-35],[170,0]])c([[-34+t,-14+n],[t,16+n],[34+t,-14+n]],!1,e.x,e.z,e.yaw);else if(e.kind===`lunette`)c([[-55,-28],[-38,12],[38,12],[55,-28]],!1,e.x,e.z,e.yaw);else{let t=[];for(let e=0;e<5;e++){let n=e/5*Math.PI*2;t.push([Math.sin(n)*26,Math.cos(n)*26])}c(t,!0,e.x,e.z,e.yaw)}let m=(t,n,r,a,o,c,l=!1)=>{let u=l?Y:nt,d=l?1:2,f=Math.cos(r),p=Math.sin(r),m=Math.min(e.heightAt(t-f*a/2,n-p*a/2),e.heightAt(t+f*a/2,n+p*a/2),e.heightAt(t,n))-.2,h=(e,r,i)=>s(t+f*e-p*r,m+i,n+p*e+f*r),g=a/2,_=o/2,v=c+o*.55,[y,b,x,S]=[h(-g,-_,0),h(g,-_,0),h(g,_,0),h(-g,_,0)],[C,w,T,E]=[h(-g,-_,c),h(g,-_,c),h(g,_,c),h(-g,_,c)];i.quad(y,b,w,C,K,1),i.quad(b,x,T,w,K,1),i.quad(x,S,E,T,K,1),i.quad(S,y,C,E,K,1);let D=h(-g-.4,0,v),O=h(g+.4,0,v),k=(e,t,n)=>s(e.x+f*t-p*n,e.y-.35,e.z+p*t+f*n);i.quad(k(C,-.4,-.5),k(w,.4,-.5),O,D,u,d),i.quad(k(T,.4,.5),k(E,-.4,.5),D,O,u,d),i.tri(C,E,h(-g,0,v-.3),K,1),i.tri(T,w,h(g,0,v-.3),K,1)},h=(t,n,r,a,o,c)=>{let l=Math.cos(r),u=Math.sin(r),d=e.heightAt(t,n)-.4,f=(e,r,i)=>s(t+l*e-u*r,d+i,n+u*e+l*r),p=[f(-a/2,-o/2,0),f(a/2,-o/2,0),f(a/2,o/2,0),f(-a/2,o/2,0)],m=[f(-a/2,-o/2,c),f(a/2,-o/2,c),f(a/2,o/2,c),f(-a/2,o/2,c)];for(let e=0;e<4;e++)i.quad(p[e],p[(e+1)%4],m[(e+1)%4],m[e],X,3);let h=Math.min(a,o)/2,g=a>=o,_=g?f(-a/2+h,0,c+h*.6):f(0,-o/2+h,c+h*.6),v=g?f(a/2-h,0,c+h*.6):f(0,o/2-h,c+h*.6);g?(i.quad(m[0],m[1],v,_,Q,4),i.quad(m[2],m[3],_,v,Q,4),i.tri(m[1],m[2],v,Q,4),i.tri(m[3],m[0],_,Q,4)):(i.quad(m[1],m[2],v,_,Q,4),i.quad(m[3],m[0],_,v,Q,4),i.tri(m[0],m[1],_,Q,4),i.tri(m[2],m[3],v,Q,4))},g=(t,n,r)=>{let a=Math.cos(r),o=Math.sin(r),c=e.heightAt(t,n)-.3,l=(e,r,i)=>s(t+a*e-o*r,c+i,n+o*e+a*r),u=(e,t,n,r,a,o,s,c)=>{let u=[l(e,n,a),l(t,n,a),l(t,r,a),l(e,r,a)],d=[l(e,n,o),l(t,n,o),l(t,r,o),l(e,r,o)];for(let e=0;e<4;e++)i.quad(u[e],u[(e+1)%4],d[(e+1)%4],d[e],s,c);i.quad(d[0],d[1],d[2],d[3],s,c)},d=(e,t,n,r,a,o)=>{for(let s=0;s<8;s++){let c=s/8*Math.PI*2,u=(s+1)/8*Math.PI*2;i.tri(l(e+Math.cos(c)*n,t+Math.sin(c)*n,r),l(e+Math.cos(u)*n,t+Math.sin(u)*n,r),l(e,t,a),o,4)}};u(-9,9,-6,6,0,9,q,3),u(9,13,-4,4,0,7,q,3),u(-17,-9,-4,4,0,8,q,3),u(-23,-17,-3,3,0,18,q,3),d(-20,0,3.2,18,27,rt),u(-3,3,-3,3,9,13,q,3),d(0,0,3.6,13,19,rt),d(0,0,.3,19,22,[.75,.62,.3])};for(let t of n){let n=e.heightAt(t.x+12,t.z)-e.heightAt(t.x-12,t.z),r=e.heightAt(t.x,t.z+12)-e.heightAt(t.x,t.z-12),i=t.yaw??(Math.hypot(n,r)>.001?Math.atan2(n,-r):.3)+Math.PI/2,a=Math.sin(i),o=-Math.cos(i),s=Math.ceil(t.houses/2);for(let e=0;e<t.houses;e++){let n=e<s?-1:1,r=e<s?e:e-s,c=Math.sin(e*12.9898+t.x)*43758.5453,l=c-Math.floor(c),u=(r-(s-1)/2)*24+(l-.5)*6+(t.church?Math.sign(r-(s-1)/2||1)*45:0),d=n*(13+l*3),f=t.x+a*u-o*d,p=t.z+o*u+a*d,g=Math.sin(e*78.233+t.z)*43758.5453,_=g-Math.floor(g);_<(t.stone??0)?h(f,p,i+Math.PI/2+(l-.5)*.06,13+l*7,9+_*20,l>.45?8.5:5.2):m(f,p,i+Math.PI/2+(l-.5)*.12,7+l*1.5,5.4,2.6,t.town)}t.church&&g(t.x,t.z,0)}if(r){for(let t of r.walls){let n=[];for(let e=0;e<t.pts.length-1;e++){let r=t.pts[e],i=t.pts[e+1],a=Math.max(1,Math.ceil(Math.hypot(i.x-r.x,i.z-r.z)/12));for(let e=0;e<a;e++)n.push({x:r.x+(i.x-r.x)*e/a,z:r.z+(i.z-r.z)*e/a})}n.push(t.pts[t.pts.length-1]);let r=0,a=0;for(let e of t.pts)r+=e.x/t.pts.length,a+=e.z/t.pts.length;let o=t.thickness/2,c=t.height,l=e=>{let t=n[Math.max(0,e-1)],i=n[Math.min(n.length-1,e+1)],o=Math.hypot(i.x-t.x,i.z-t.z)||1,s=-(i.z-t.z)/o,c=(i.x-t.x)/o;return s*(n[e].x-r)+c*(n[e].z-a)<0&&(s=-s,c=-c),{ox:s,oz:c}};for(let t=0;t<n.length-1;t++){let r=n[t],a=n[t+1],u=l(t),d=l(t+1),f=e.heightAt(r.x,r.z),p=e.heightAt(a.x,a.z),m=Math.max(f,p)+c,h=s(r.x+u.ox*o,f-1,r.z+u.oz*o),g=s(a.x+d.ox*o,p-1,a.z+d.oz*o),_=s(r.x-u.ox*o,f-1,r.z-u.oz*o),v=s(a.x-d.ox*o,p-1,a.z-d.oz*o),y=s(h.x,m,h.z),b=s(g.x,m,g.z),x=s(_.x,m,_.z),S=s(v.x,m,v.z);if(i.quad(g,h,y,b,J,5),i.quad(_,v,S,x,J,5),i.quad(y,x,S,b,J,5),t%2==0){let e=s(h.x-u.ox*.9,m,h.z-u.oz*.9),t=s(g.x-d.ox*.9,m,g.z-d.oz*.9),n=e=>s(e.x,e.y+1.6,e.z);i.quad(b,y,n(y),n(b),J,5),i.quad(e,t,n(t),n(e),J,5),i.quad(n(y),n(e),n(t),n(b),J,5),i.quad(y,e,n(e),n(y),J,5),i.quad(t,b,n(b),n(t),J,5)}}}let t=(e,t,n,r,a,o,c,l=0)=>{let u=(r,i)=>Array.from({length:a},(o,c)=>{let u=l+c/a*Math.PI*2;return s(e+Math.cos(u)*r,n+i,t+Math.sin(u)*r)}),d=u(r[0][0],r[0][1]);for(let e=1;e<r.length;e++){let t=u(r[e][0],r[e][1]);for(let n=0;n<a;n++){let s=(n+1)%a;r[e][0]<.01?i.tri(d[s],d[n],t[0],o,c):i.quad(d[s],d[n],t[n],t[s],o,c)}d=t}},n=(e,n,r,i,a,o=i*1.5)=>{t(e,n,r,[[i*.78,0],[i*.78,o]],10,X,3),t(e,n,r+o,[[i*.8,0],[i*1.08,i*.45],[i*.95,i*.95],[i*.5,i*1.45],[i*.12,i*1.95],[0,i*2.5]],10,a,4)},a=(e,t,n,r,a,o,c,l,u,d,f,p,m=null)=>{let h=Math.cos(n),g=Math.sin(n),_=(n,r,i)=>s(e+h*n-g*r,l+i,t+g*n+h*r),v=[_(r,o,u),_(a,o,u),_(a,c,u),_(r,c,u)],y=[_(r,o,d),_(a,o,d),_(a,c,d),_(r,c,d)];for(let e=0;e<4;e++)i.quad(v[e],v[(e+1)%4],y[(e+1)%4],y[e],f,p),i.quad(v[(e+1)%4],v[e],y[e],y[(e+1)%4],f,p);if(!m){i.quad(y[0],y[1],y[2],y[3],f,p),i.quad(y[3],y[2],y[1],y[0],f,p);return}let b=Math.min(a-r,c-o),x=a-r>=c-o,S=b*.3,C=x?_(r+b/2,(o+c)/2,d+S):_((r+a)/2,o+b/2,d+S),w=x?_(a-b/2,(o+c)/2,d+S):_((r+a)/2,c-b/2,d+S),T=(e,t,n,r)=>{r?(i.quad(e,t,n,r,m,4),i.quad(r,n,t,e,m,4)):(i.tri(e,t,n,m,4),i.tri(n,t,e,m,4))};x?(T(y[0],y[1],w,C),T(y[2],y[3],C,w),T(y[1],y[2],w),T(y[3],y[0],C)):(T(y[1],y[2],w,C),T(y[3],y[0],C,w),T(y[0],y[1],C),T(y[2],y[3],w))};for(let o of r.buildings){if(Ke(o.name))continue;let r=e.heightAt(o.x,o.z)-.6;if(o.kind===`cathedral`){a(o.x,o.z,o.yaw,-o.l/2,o.l/2,-o.w/2,o.w/2,r,0,o.h,X,3);let e=Math.cos(o.yaw),c=Math.sin(o.yaw),l=(t,n)=>[o.x+e*t-c*n,o.z+c*t+e*n],u=(e,t,n)=>{let[i,a]=l(e,t);return s(i,r+n,a)};for(let[e,t,n]of[[`a`,o.l/2,-1],[`a`,o.l/2,1],[`d`,o.w/2,-1],[`d`,o.w/2,1]]){let t=e===`a`?o.l:o.w,r=e===`a`?o.w/2:o.l/2,a=t/3,s=(t,i,a=0)=>e===`a`?u(t,n*(r+a),i):u(n*(r+a),t,i),c=(e,t,n,r,a,o)=>{i.quad(e,t,n,r,a,o),i.quad(r,n,t,e,a,o)};for(let e=0;e<3;e++){let n=-t/2+e*a,r=(n+(n+a))/2,l=a/2,d=[];for(let e=0;e<=10;e++){let t=Math.PI-e/10*Math.PI;d.push(s(r+Math.cos(t)*l,o.h+Math.sin(t)*l*.9,.05))}for(let e=0;e<10;e++)i.tri(s(r,o.h,.05),d[e],d[e+1],X,3),i.tri(s(r,o.h,.05),d[e+1],d[e],X,3);for(let e=0;e<10;e++)c(d[e],d[e+1],u(0,0,o.h+l*.55),u(0,0,o.h+l*.55),[.7,.62,.36],4);c(s(r-.45,o.h*.52,.06),s(r+.45,o.h*.52,.06),s(r+.45,o.h*.76,.06),s(r-.45,o.h*.76,.06),[.1,.09,.09],4),e>0&&c(s(n-.6,0,.12),s(n+.6,0,.12),s(n+.6,o.h,.12),s(n-.6,o.h,.12),[.95,.93,.87],3)}}for(let e of[-o.w*.3,0,o.w*.3]){let[n,i]=l(o.l/2,e);t(n,i,r,[[o.w*.16,0],[o.w*.16,o.h*.8],[o.w*.12,o.h*.86],[0,o.h*.95]],12,X,3)}let d=o.w*.14;{let[e,t]=l(0,0);n(e,t,r+o.h+d*.4,d*1.35,Z,d*2.6)}for(let[e,t]of[[-1,-1],[1,-1],[1,1],[-1,1]]){let[i,a]=l(e*o.l*.3,t*o.w*.3);n(i,a,r+o.h+d*.3,d,Z,d*1.7)}}else if(o.kind===`belltower`){let e=o.w/2,a=o.h;t(o.x,o.z,r,[[e,0],[e*.94,a*.45],[e*.78,a*.46],[e*.72,a*.66],[e*.58,a*.67],[e*.52,a*.8]],8,X,3,Math.PI/8);for(let[t,n,c]of[[a*.36,a*.44,e*.95],[a*.56,a*.645,e*.74],[a*.71,a*.775,e*.57]])for(let e=0;e<8;e++){let a=e/8*Math.PI*2,l=Math.cos(a),u=Math.sin(a),d=-u,f=l,p=c*.26,m=(e,t)=>s(o.x+l*(c*.93+.08)+d*e,r+t,o.z+u*(c*.93+.08)+f*e),h=n-p,g=[.08,.07,.07];i.quad(m(-p,t),m(p,t),m(p,h),m(-p,h),g,4),i.quad(m(-p,h),m(p,h),m(p,t),m(-p,t),g,4);for(let e=0;e<6;e++){let t=Math.PI-e/6*Math.PI,n=Math.PI-(e+1)/6*Math.PI,r=m(0,h),a=m(Math.cos(t)*p,h+Math.sin(t)*p),o=m(Math.cos(n)*p,h+Math.sin(n)*p);i.tri(r,a,o,g,4),i.tri(r,o,a,g,4)}}n(o.x,o.z,r+a*.8,e*.5,Z,a*.07)}else if(o.kind===`tentchurch`){let e=o.w/2,i=o.h;t(o.x,o.z,r,[[e*.42,0],[e*.42,i*.42],[e*.3,i*.5],[e*.07,i*.9]],8,it,5,Math.PI/8),n(o.x,o.z,r+i*.9,e*.09,Z,e*.1);for(let a=0;a<8;a++){let s=o.yaw+a/8*Math.PI*2,c=e*(a%2?.62:.82),l=i*(a%2?.3:.4),u=o.x+Math.cos(s)*c,d=o.z+Math.sin(s)*c;t(u,d,r,[[e*.17,0],[e*.17,l]],8,it,5),n(u,d,r+l,e*.15,[Z,at,ot,it][a%4],e*.2)}}else if(o.kind===`rotunda`&&o.h<4){let e=o.w/2;t(o.x,o.z,r,[[e,0],[e,o.h+.6],[e-.6,o.h+.6],[0,o.h+.6]],24,X,3);for(let t=0;t<24;t++){if(t>=22)continue;let n=t/24*Math.PI*2+o.yaw,a=(t+1)/24*Math.PI*2+o.yaw,c=(e,t,n)=>s(o.x+Math.cos(e)*t,r+n,o.z+Math.sin(e)*t);for(let[t,r]of[[e,e],[e-.45,e-.45]])i.quad(c(a,r,o.h+.6),c(n,t,o.h+.6),c(n,t,o.h+1.6),c(a,r,o.h+1.6),X,3),i.quad(c(n,t,o.h+.6),c(a,r,o.h+.6),c(a,r,o.h+1.6),c(n,t,o.h+1.6),X,3);i.quad(c(n,e,o.h+1.6),c(a,e,o.h+1.6),c(a,e-.45,o.h+1.6),c(n,e-.45,o.h+1.6),X,3)}let n=23/24*Math.PI*2+o.yaw,c=Math.cos(n),l=Math.sin(n);for(let t=0;t<6;t++)a(o.x+c*(e+.5+t*.45),o.z+l*(e+.5+t*.45),n,-.25,.25,-1.4,1.4,r,0,o.h+.6-t*(o.h+.6)/6,X,3)}else if(o.kind===`rotunda`)t(o.x,o.z,r,[[o.w/2,0],[o.w/2,o.h],[o.w*.46,o.h*1.05],[o.w*.3,o.h*1.3],[0,o.h*1.42]],16,X,3);else if(o.kind===`spire`){let e=o.w/2*Math.SQRT2,n=o.h,i=o.yaw+Math.PI/4;t(o.x,o.z,r,[[e,0],[e,n*.2],[e*.82,n*.2],[e*.82,n*.3],[e*.62,n*.3],[e*.62,n*.38]],4,[.86,.76,.55],3,i),t(o.x,o.z,r+n*.38,[[e*.5,0],[e*.42,n*.03],[e*.24,n*.06]],8,Q,4,i),t(o.x,o.z,r+n*.44,[[e*.24,0],[e*.2,n*.08],[e*.05,n*.5],[0,n*.56]],8,Z,4,i)}else if(o.kind===`domed`){a(o.x,o.z,o.yaw,-o.l/2,o.l/2,-o.w/2,o.w/2,r,0,o.h,X,3,Q);let e=o.w*.28,n=r+o.h,i=n+o.w*.12+e*1.1;t(o.x,o.z,n,[[e,0],[e,i-n]],16,X,3),t(o.x,o.z,i,[[e*1.04,0],[e,e*.35],[e*.85,e*.68],[e*.55,e*.9],[e*.2,e],[0,e*1.02]],16,[.36,.45,.42],4),t(o.x,o.z,i+e*.98,[[e*.13,0],[e*.13,e*.35],[0,e*.75]],8,Z,4)}else if(o.kind===`gothic`){let e=[.8,.76,.67],n=[.42,.45,.47],i=o.w*.36,s=o.h,c=o.l,l=o.w*.42;a(o.x,o.z,o.yaw,-c/2+l,c/2-o.w*.25,-i/2,i/2,r,0,s,e,3,n);for(let t of[-1,1])a(o.x,o.z,o.yaw,-c/2+l,c/2-o.w*.25,t>0?i/2:-o.w/2,t>0?o.w/2:-i/2,r,0,s*.55,e,3,n);a(o.x,o.z,o.yaw,c*.05-o.w*.12,c*.05+o.w*.12,-o.w*.62,o.w*.62,r,0,s*.95,e,3,n);{let n=Math.cos(o.yaw),i=Math.sin(o.yaw);t(o.x+n*(c/2-o.w*.25),o.z+i*(c/2-o.w*.25),r,[[o.w*.25,0],[o.w*.25,s*.9],[0,s*1.25]],8,e,3,o.yaw)}for(let t of[-1,1])a(o.x,o.z,o.yaw,-c/2,-c/2+l,t>0?.5:-o.w/2,t>0?o.w/2:-.5,r,0,s*2.05,e,3);a(o.x,o.z,o.yaw,-c/2,-c/2+l*.9,-.6,.6,r,0,s*1.45,e,3)}else if(o.kind===`column`){let e=[.33,.3,.24];a(o.x,o.z,o.yaw,-3.2,3.2,-3.2,3.2,r,0,6,[.7,.68,.62],3),t(o.x,o.z,r+6,[[2.1,0],[1.85,(o.h-6)*.85],[2.3,(o.h-6)*.86],[2.3,(o.h-6)*.9],[1.4,(o.h-6)*.92]],16,e,4),t(o.x,o.z,r+6+(o.h-6)*.92,[[.9,0],[.75,2.2],[.55,3.6],[.3,4.1],[0,4.3]],8,e,4)}else if(!o.arcade){if(o.kind===`bridge`&&o.to){let t=o.to.x-o.x,n=o.to.z-o.z,r=Math.hypot(t,n)||1,i=Math.atan2(n,t),s=Math.max(2,Math.round(r/28)),c=Math.max(e.heightAt(o.x,o.z),e.heightAt(o.to.x,o.to.z))+1.5,l=Math.min(e.heightAt(o.x+t/2,o.z+n/2),c-6)-2,u=o.h>0;a(o.x+t/2,o.z+n/2,i,-r/2,r/2,-o.w/2,o.w/2,0,c-1.6,c,u?X:Y,u?3:1);for(let e=1;e<s;e++)a(o.x+t*e/s,o.z+n*e/s,i,-2.2,2.2,-o.w/2-1.5,o.w/2+1.5,0,l,c-1.6,u?X:K,u?3:1)}else if(o.poly&&o.poly.length>=3){let e=o.poly.length,t=0,n=0;for(let r of o.poly)t+=r.x/e,n+=r.z/e;let a=s(t,r+o.h*1.22,n),c=o.kind===`rows`?X:[.87,.8,.62];for(let t=0;t<e;t++){let n=o.poly[t],l=o.poly[(t+1)%e],u=s(n.x,r,n.z),d=s(l.x,r,l.z),f=s(n.x,r+o.h,n.z),p=s(l.x,r+o.h,l.z);i.quad(d,u,f,p,c,3),i.quad(u,d,p,f,c,3),i.tri(f,p,a,Q,4),i.tri(p,f,a,Q,4)}}else{a(o.x,o.z,o.yaw,-o.l/2,o.l/2,-o.w/2,o.w/2,r,0,o.h,o.kind===`rows`?X:[.87,.8,.62],3,Q);let e=Math.cos(o.yaw),t=Math.sin(o.yaw),n=Math.max(1,Math.floor(o.h/5)),c=(n,i,a)=>s(o.x+e*n-t*i,r+a,o.z+t*n+e*i),l=(e,t,n,r,a,o)=>{i.quad(e,t,n,r,a,o),i.quad(r,n,t,e,a,o)};for(let[e,t,r]of[[!0,o.l/2,o.w/2],[!1,o.w/2,o.l/2]])for(let i of[-1,1]){let a=Math.floor((t*2-4)/4.2);for(let s=0;s<a;s++)for(let u=0;u<n;u++){let d=-t+2+(s+.5)*((t*2-4)/a),f=1.6+u*5+(o.h-n*5)/2,p=f+2.6,m=(t,n,a)=>e?c(t,i*(r+a),n):c(i*(r+a),t,n);l(m(d-.85,f-.2,.06),m(d+.85,f-.2,.06),m(d+.85,p+.25,.06),m(d-.85,p+.25,.06),X,3),l(m(d-.6,f,.09),m(d+.6,f,.09),m(d+.6,p,.09),m(d-.6,p,.09),[.1,.11,.13],4)}}}}}for(let n of r.castles??[]){let r=n.body.length,a=n.body.reduce((e,t)=>e+t.x,0)/r,o=n.body.reduce((e,t)=>e+t.z,0)/r,c=e.heightAt(a,o),l=c-n.moatDepth,u=c+n.height,p=[.74,.71,.63],m=[.6,.58,.53],h=[.36,.43,.24],g=(e,t,n,r,a,o)=>{i.quad(e,t,n,r,a,o),i.quad(r,n,t,e,a,o)},_=(e,t,n,r,a)=>{let o=[...e,...t.flat()];for(let[c,l,u]of d.triangulateShape(e.map(e=>new f(e.x,e.z)),t.map(e=>e.map(e=>new f(e.x,e.z))))){let e=o[c],t=o[l],d=o[u];i.tri(s(e.x,n,e.z),s(t.x,n,t.z),s(d.x,n,d.z),r,a),i.tri(s(d.x,n,d.z),s(t.x,n,t.z),s(e.x,n,e.z),r,a)}};_(n.moat,[n.body],l,tt,0);for(let e=0;e<n.moat.length;e++){let t=n.moat[e],r=n.moat[(e+1)%n.moat.length],i=Math.hypot(r.x-t.x,r.z-t.z)||1,u=-(r.z-t.z)/i,d=(r.x-t.x)/i;u*((t.x+r.x)/2-a)+d*((t.z+r.z)/2-o)<0&&(u=-u,d=-d);let f=c+n.outerWall,p=1.8;g(s(t.x,l,t.z),s(r.x,l,r.z),s(r.x,f,r.z),s(t.x,f,t.z),m,3),g(s(t.x+u*p,c-.5,t.z+d*p),s(r.x+u*p,c-.5,r.z+d*p),s(r.x+u*p,f,r.z+d*p),s(t.x+u*p,f,t.z+d*p),m,3),g(s(t.x,f,t.z),s(r.x,f,r.z),s(r.x+u*p,f,r.z+d*p),s(t.x+u*p,f,t.z+d*p),m,3)}for(let e=0;e<r;e++){let t=n.body[e],i=n.body[(e+1)%r];g(s(t.x,l,t.z),s(i.x,l,i.z),s(i.x,u-.6,i.z),s(t.x,u-.6,t.z),p,3)}_(n.body,n.courts,u-.6,m,3);for(let e of n.courts)for(let t=0;t<e.length;t++){let n=e[t],r=e[(t+1)%e.length];g(s(n.x,c-.3,n.z),s(r.x,c-.3,r.z),s(r.x,u-.6,r.z),s(n.x,u-.6,n.z),p,3)}for(let e of n.towers){let n=u-l;t(e.x,e.z,l,[[e.r*1.06,0],[e.r,n*.18],[e.r,n],[e.r*.86,n],[0,n]],20,p,3);for(let t=0;t<12;t++){let n=t/12*Math.PI*2,r=n+Math.PI*2/24,i=e.r*.86,a=e.r,o=(t,n,r)=>s(e.x+Math.cos(t)*n,u+r,e.z+Math.sin(t)*n);g(o(n,a,0),o(r,a,0),o(r,a,1.5),o(n,a,1.5),p,3),g(o(n,i,0),o(r,i,0),o(r,i,1.5),o(n,i,1.5),p,3),g(o(n,i,1.5),o(r,i,1.5),o(r,a,1.5),o(n,a,1.5),p,3)}}for(let e=0;e<n.bastion.length;e++){let t=n.bastion[e],r=n.bastion[(e+1)%n.bastion.length];g(s(t.x,l,t.z),s(r.x,l,r.z),s(r.x,c+2,r.z),s(t.x,c+2,t.z),m,3)}_(n.bastion,[],c+2,h,0);for(let e of n.bridges){let t=e.b.x-e.a.x,n=e.b.z-e.a.z,r=Math.hypot(t,n)||1,i=t/r,a=n/r,o=-a*e.width/2,l=i*e.width/2;e.up?g(s(e.a.x+o,c,e.a.z+l),s(e.a.x-o,c,e.a.z-l),s(e.a.x-o+i*.4,c+r,e.a.z-l+a*.4),s(e.a.x+o+i*.4,c+r,e.a.z+l+a*.4),Y,1):g(s(e.a.x+o,c,e.a.z+l),s(e.a.x-o,c,e.a.z-l),s(e.b.x-o,c,e.b.z-l),s(e.b.x+o,c,e.b.z+l),Y,1)}}for(let n of r.towers){if(Ke(n.name))continue;if(n.tent!==void 0){let r=e.heightAt(n.x,n.z)-1.5,i=n.shape===`round`?16:4,a=n.shape===`round`?0:Math.PI/4,o=(n.gate?8.5:6)*(n.shape===`round`?1:1.414);if(n.tent<=0){t(n.x,n.z,r,[[o*1.3,0],[o*1.3,n.height],[0,n.height]],16,X,3);continue}t(n.x,n.z,r,[[o,0],[o,n.height],[o*1.1,n.height],[o*1.1,n.height+2.2],[o*.62,n.height+2.2],[o*.62,n.height+n.tent*.34]],i,J,5,a),t(n.x,n.z,r+n.height+n.tent*.34,[[o*.7,0],[o*.2,n.tent*.56],[0,n.tent*.66]],n.shape===`round`?16:8,ot,4,a);continue}let r=e.heightAt(n.x,n.z)-1.5,a=n.shape===`round`?6.5:5.5,o=n.shape===`round`?16:4,c=n.shape===`round`?0:Math.PI/4,l=(e,t)=>Array.from({length:o},(i,a)=>{let l=c+a/o*Math.PI*2;return s(n.x+Math.cos(l)*t,r+e,n.z+Math.sin(l)*t)}),u=l(0,a*(n.shape===`round`?1:1.414)),d=l(n.height,a*(n.shape===`round`?1:1.414)),f=l(n.height,a*(n.shape===`round`?1.12:1.58)),p=s(n.x,r+n.height+a*1.25,n.z);for(let e=0;e<o;e++){let t=(e+1)%o;i.quad(u[t],u[e],d[e],d[t],J,5),i.tri(f[t],f[e],p,Y,1)}}}let _=new u;return _.setAttribute(`position`,new o(i.pos,3)),_.setAttribute(`normal`,new o(i.nor,3)),_.setAttribute(`color`,new o(i.col,3)),_.setAttribute(`aKind`,new o(i.kind,1)),_.computeBoundingSphere(),_}function lt(e){let t=e?.castles??[];if(!t.length)return null;let n=1/0,r=-1/0,i=1/0,a=-1/0;for(let e of t)for(let t of e.moat)n=Math.min(n,t.x),r=Math.max(r,t.x),i=Math.min(i,t.z),a=Math.max(a,t.z);n-=4,i-=4,r+=4,a+=4;let o=new Uint8Array(262144),s=(e,t,n)=>{let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++){let o=n[i],s=n[a];o.z>t!=s.z>t&&e<(s.x-o.x)*(t-o.z)/(s.z-o.z)+o.x&&(r=!r)}return r};for(let e=0;e<256;e++)for(let c=0;c<256;c++){let l=n+(c+.5)/256*(r-n),u=i+(e+.5)/256*(a-i);for(let n of t)s(l,u,n.moat)&&!s(l,u,n.body)&&(n.towers.some(e=>Math.hypot(l-e.x,u-e.z)<e.r-.3)||(o[(e*256+c)*4]=255,o[(e*256+c)*4+3]=255))}return{data:o,n:256,rect:[n,i,r,a]}}function ut(e){return new _({uniforms:e,vertexShader:`attribute vec3 color; attribute float aKind; varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vK;
 void main() { vC = color; vN = normal; vK = aKind; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`
 uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
 uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect;
 ${ne}
 ${Te}
 varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vK;
 float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
 float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
 void main() {
 vec3 n = normalize(vN), c = vC;
 float d = length(vW - uEye), near_ = 1.0 - smoothstep(30.0, 400.0, d);
 if (vK < 0.5) c *= 0.85 + 0.3 * n2(vW.xz * 0.7) * near_ + 0.1 * n2(vW.xz * 0.08); 
 else if (vK < 1.5) c *= 1.0 - 0.28 * near_ * smoothstep(0.35, 0.5, abs(fract(vW.y / 0.24) - 0.5)); 
 else if (vK < 2.5) c *= 0.82 + 0.3 * n2(vec2(vW.x + vW.z, vW.y * 6.0) * 3.0) * near_; 
 else if (vK > 3.5 && vK < 4.5) c *= 0.9 + 0.35 * pow(max(dot(n, normalize(uSun + normalize(uEye - vW))), 0.0), 12.0); 
 else if (vK > 2.5 && vK < 3.5) c *= 0.93 + 0.1 * n2(vW.xz * 0.2 + vW.y * 0.3); 
 else if (vK > 4.5) { 
 c *= 0.8 + 0.25 * n2(vec2(vW.x + vW.z, vW.y) * 0.35) + 0.12 * n2(vec2(vW.x - vW.z, vW.y * 3.0) * 2.0) * near_;
 c *= 1.0 - 0.22 * near_ * smoothstep(0.4, 0.5, abs(fract(vW.y / 0.32) - 0.5));
 c = mix(c, vec3(0.62, 0.6, 0.54), 0.35 * smoothstep(0.55, 0.8, n2(vW.xz * 0.05 + vW.y * 0.11))); 
 }
 c = weathered(c, n, vW, vK, d);
 float lit = 1.0;
 if (uShadeOn > 0.5) { vec2 s = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / s).r; }
 vec3 col = matt(c, n, vW, lit);
 gl_FragColor = vec4(inAir(col, vW, d), 1.0);
 }`})}function dt(e,t){let n=[],r=[];for(let i of t){let t=[];for(let e=0;e<i.pts.length-1;e++){let n=i.pts[e],r=i.pts[e+1],a=Math.max(1,Math.ceil(Math.hypot(r.x-n.x,r.z-n.z)/6));for(let e=0;e<a;e++)t.push({x:n.x+(r.x-n.x)*e/a,z:n.z+(r.z-n.z)*e/a})}t.push(i.pts[i.pts.length-1]);for(let e=0;e<2;e++)for(let e=1;e<t.length-1;e++)t[e]={x:(t[e-1].x+2*t[e].x+t[e+1].x)/4,z:(t[e-1].z+2*t[e].z+t[e+1].z)/4};let a=i.width/2;for(let i=0;i<t.length-1;i++){let o=t[i],s=t[i+1],c=Math.hypot(s.x-o.x,s.z-o.z)||1,l=-(s.z-o.z)/c,u=(s.x-o.x)/c,d=(t,n)=>{let r=t.x+l*a*n,i=t.z+u*a*n;return[r,e.heightAt(r,i)+.14,i]},f=[];for(let[e,t]of[[o,-1],[s,-1],[s,1],[o,-1],[s,1],[o,1]]){let n=d(e,t);f.push([n[0],n[1],n[2],t])}for(let e of f)n.push(e[0],e[1],e[2]),r.push(e[3])}}let i=new u;return i.setAttribute(`position`,new o(n,3)),i.setAttribute(`aSide`,new o(r,1)),i.computeBoundingSphere(),i}function ft(e){return new _({uniforms:e,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:`attribute float aSide; varying float vS; varying vec3 vW;
 void main() { vS = aSide; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`
 uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
 uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect; uniform float uRainFilm;
 ${ne}
 varying float vS; varying vec3 vW;
 float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
 float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
 void main() {
 float s = abs(vS), d = length(vW - uEye), near_ = 1.0 - smoothstep(20.0, 300.0, d);
 vec2 p = vW.xz;
 float hollow = n2(p*.6);
 vec3 c = vec3(.47,.41,.31) * (.85+.25*hollow);
 float fine = 1.-smoothstep(.012,.08,fwidth(vS));
 float grains = (n2(p*5.6)-.5)*fine;
 float across = vS + (n2(p*.085)-.5)*.145 + grains*.028;
 float rut = (1.-smoothstep(.012,.058,abs(abs(across)-.15)))*near_*fine;
 float wet = max(.34*uMist.z,uRainFilm);
 float pool = rut * smoothstep(.34,.7,hollow+grains*.37)*wet;
 c *= 1.+.2*grains-.14*wet;
 c = mix(c,vec3(.26,.195,.135),rut*(.51+.34*wet));
 c = mix(c, vec3(0.44, 0.47, 0.30), (1.0 - smoothstep(0.0, 0.14, s)) * 0.35);
 float a = 1.0 - smoothstep(0.7, 1.0, s + (n2(vW.xz * 0.35) - 0.5) * 0.25);
 float lit = 1.0;
 if (uShadeOn > 0.5) { vec2 sz = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / sz).r; }
 lit *= sunShadow(vW+vec3(0.,.15,0.));
 vec3 col = c * (mix(uGround, uSky, 0.75) * 0.85 + uSunColour * max(uSun.y, 0.0) * 0.6 * lit / max(uSun.y, 0.08) * 0.55);
 if (pool > .001) {
 vec3 ray = reflect((vW-uEye)/max(.001,d),normalize(vec3(grains*.06,1.,grains*.04)));
 float grazing = 1.-clamp(ray.y,0.,1.);
 col = mix(col,mix(uSky,uFarAir,grazing),pool*(.07+.57*pow(grazing,4.)));
 col += uSunColour * lit * pool * pow(max(dot(ray,uSun),0.),94.);
 }
 gl_FragColor = vec4(inAir(col, vW, d), a * 0.92);
 }`})}var pt=Math.PI*2,mt=[2507107,10238762,3428972,15062968,13217667,2630950,10040108,13866351,5124384,11635273,2892062,11570001,9920569,5327170,16241546,8485211,8468013,9851186,10584141,13011793,14927245];function ht(e){let t=e.getAttribute(`position`),n=e.getAttribute(`normal`),r=e.index,i=new a,o=new a,s=new a;for(let e=0;e<r.count;e+=3){let a=r.getX(e),c=r.getX(e+1),l=r.getX(e+2);i.fromBufferAttribute(t,a),o.fromBufferAttribute(t,c).sub(i),s.fromBufferAttribute(t,l).sub(i),o.cross(s).dot(i.fromBufferAttribute(n,a))<0&&(r.setX(e+1,l),r.setX(e+2,c))}}function gt(t,r,i,a,o={}){let c=mt.map((e,t)=>new s(o[t]??e)),l=i.getAttribute(`part`),u=new Float32Array(l.count*3);for(let e=0;e<l.count;e++)c[l.getX(e)].toArray(u,3*e);i.setAttribute(`color`,new n(u,3)),ht(i);let d=new e(i,new m({vertexColors:!0}),a);return d.name=r,d.instanceMatrix.setUsage(S),d.receiveShadow=!0,t.add(d),d}var _t=class{c=1;s=0;dy=0;dz=0;stretch=1;pose(e,t,n,r=0,i=0,a=1){this.stretch=a,this.c=Math.cos(n),this.s=Math.sin(n),this.dy=r+e*(1-a*this.c)+t*a*this.s,this.dz=i+t*(1-a*this.c)-e*a*this.s}};function vt(e,t){let n=new D;C(n,`hero`,{tack:t?`team`:`cavalry`});let r=t?n.bone.flatMap((e,t)=>e===j.body&&n.part[t]===A.boots&&n.pos[3*t+2]>1.3?[t]:[]):[];ee(n,`hero`,`bicorne`,k,{unarmed:!0}),n.ell([0,1.697,.067],[.19,.105,.143],j.body,A.coat,12),n.ell([0,2.426,.05],[.127,.087,.125],j.head,A.headgear,12),n.ell([-.09,2.48,-.037],[.04,.043,.021],j.head,A.plume,9),n.ell([-.09,2.48,-.055],[.02,.022,.009],j.head,A.metal),n.lathe([[1.79,.17,.124,.05],[1.85,.17,.124,.05]],0,j.body,A.belts,12),n.box(.063,.064,.013,[0,1.82,-.077],j.body,A.metal);for(let e of[-1,1]){for(let t=0;t<4;t++)n.ell([e*.078,1.89+.07*t,-.085],[.011,.011,.01],j.body,A.metal,6,3);n.cap([e*.048,2.36,.137],[e*.05,2.23,.151],.047,.036,j.head,A.belts),n.cap([e*.2,1.58,-.45],[e*.22,1.87,-.25],.008,.008,j.body,A.belts,5,0),n.ell([e*.098,1.93,-1.03],[.013,.025,.023],j.hhead,A.metal,6,4)}let o=n.geometry(),s=gt(e,t?`Carter`:`Mounted escort`,o,1,t?{[A.coat]:8933425,[A.cuffs]:7356718,[A.lapels]:11901296}:{[A.hide]:11905430,[A.cuffs]:10106920});s.material.onBeforeCompile=e=>w(e,!0);let c=o.getAttribute(`position`),l=o.getAttribute(`normal`);c.setUsage(S),l.setUsage(S),o.boundingSphere=new i(new a(0,1.3,0),2.4);let u=Array.from({length:j.seat+1},()=>new _t),d=[O.fore,O.fore,O.hind,O.hind],f=t?[.25,.75,0,.5]:[0,.5,.5,0],m=t?1.12:1.7,h=t?.61:.44,g=new p,_=new p;return(e,i,a,o,p,v,b=0,x=0)=>{let S=a/m,C=Math.sin(2*pt*S),w=p*(t?.012:.027)*C,T=.04*Math.sin(o*1.7)+p*.05*C+v*.23;u[j.body].pose(0,0,0,w),u[j.neck].pose(1.38,-.62,T,w),u[j.tail].pose(1.43,.84,-.14-.12*Math.sin(o*2.1),w),u[j.hhead]=u[j.neck],u[j.torso]=u[j.seat]=u[j.body],u[j.head].pose(2.24,.05,-.042*C-.04*Math.sin(.98*o)-.31*v,w),u[j.foreArmL].pose(1.88,.05,1.54,w),u[j.foreArmR]=u[j.foreArmL],u[j.upperArmL]=u[j.upperArmR]=u[j.body];for(let e=0;e<4;e++){let{z:n,top:r,knee:i,fetlock:a}=d[e],o=e<2?0:O.hind.hockBack,s=y.euclideanModulo(S-f[e],1),c=Math.max(0,(s-h)/(1-h)),l=(s<h?s-h/2:h*(.5-c*c*(3-2*c)))*m*p,g=Math.sin(Math.PI*c)*(t?.135:.21)*p,_=e<2?v:0,b=w+g*.45+_*.27,x=l*.48+(e<2?-.85:.75)*g-_*.47,C=g+_*.53,T=l-_*.3;u[j.legFL+2*e].pose(r,n,-Math.atan2(x+o,r+w-i-b)+Math.atan2(o,r-i),w,0,Math.hypot(r+w-i-b,x+o)/Math.hypot(r-i,o)),u[j.legFLlow+2*e].pose(i,n+o,Math.atan2(x-T+o*.7,i+b-a-C)-Math.atan2(o*.7,i-a),b,x,Math.hypot(i+b-a-C,x-T+o*.7)/Math.hypot(i-a,o*.7)),u[j.hoofFL+e].pose(a,n,-1.7*g-_*.95,C,T)}for(let e=0,t=0;e<n.bone.length;e++,t+=3){let r=u[n.bone[e]],i=n.pos[t+1],a=n.pos[t+2],o=n.nrm[t+1],s=n.nrm[t+2];c.setXYZ(e,n.pos[t],r.stretch*(r.c*i-r.s*a)+r.dy,r.stretch*(r.s*i+r.c*a)+r.dz),l.setXYZ(e,n.nrm[t],r.c*o-r.s*s,r.s*o+r.c*s)}if(t){let e=b-i,t=Math.sin(e),a=Math.cos(e);for(let e of r){let r=n.pos[e*3]+Math.sign(n.pos[e*3])*.04,i=x-1.29+n.pos[e*3+2]-1.4;c.setXYZ(e,r*a+i*t,n.pos[e*3+1]-.1,i*a-r*t)}}c.needsUpdate=l.needsUpdate=!0;let E=.5*v;_.makeRotationX(E).setPosition(0,.6*Math.sin(E),.6*(1-Math.cos(E))),g.makeRotationY(i).setPosition(e).multiply(_),s.setMatrixAt(0,g),s.instanceMatrix.needsUpdate=!0,s.computeBoundingSphere()}}var yt=.69;function bt(e,t){let n=new D,r=new D;n.box(1.66,.1,.12,[0,yt,0],j.root,A.steel),n.box(1.12,.08,1.9,[0,.8,0],j.root,A.wood);for(let e of[-1,1]){n.box(.075,.09,2.34,[e*.34,.85,-.34],j.root,A.wood,[1,1],.05);for(let t=0;t<4;t++){let r=.91+t*.14;n.box(.05,.116,1.96,[e*.56,r,0],j.root,t%2?A.wood:A.pack),n.box(1.1,.116,.045,[0,r,e*.92],j.root,t%2?A.pack:A.wood)}for(let t of[-.86,0,.86]){n.box(.07,.69,.062,[e*.6,1.09,t],j.root,A.wood);for(let r of[.91,1.33])n.ell([e*.64,r,t],[.012,.021,.021],j.root,A.steel,5,3)}for(let t of[-.62,.05,.6]){let r=e*.25;if(t<0&&e<0){n.cyl(.25,.21,.59,[r,1.14,t],j.root,A.pack,12);for(let e=0;e<4;e++)n.cyl(.25+e*.006,.25+e*.006,.022,[r,1.21+e*.074,t],j.root,A.wood,12),n.ell([r+.12*Math.cos(e*1.57),1.45,t+.12*Math.sin(e*1.57)],[.108,.09,.106],j.root,A.metal)}else{let i=1.17+.05*e+.08*t;n.ell([r,i,t],[.25,.41,.29],j.root,A.trousers,9,7),n.cyl(.09,.045,.11,[r,i+.43,t],j.root,A.trousers,7),n.cyl(.077,.076,.028,[r,i+.38,t],j.root,A.belts,7)}}}r.wheel(yt,.085,[0,0,0],j.root,A.steel,32,!1),r.wheel(.12,.22,[0,0,0],j.root,A.wood,12),r.wheel(.067,.25,[0,0,0],j.root,A.steel,10);for(let e=0;e<24;e++){let t=e*pt/24;r.box(.08,.064,.176,[0,.652*Math.cos(t),.652*Math.sin(t)],j.root,A.wood,[1,1],t),e<6&&r.box(.047,1.29,.046,[0,0,0],j.root,A.wood,[1,1],2*t)}let i=gt(e,`Flour carts`,n.geometry(),t),a=gt(e,`Rolling wheels`,r.geometry(),t*2),o=new p,s=new p;return(e,t,n,r)=>{o.makeRotationY(n).setPosition(t),i.setMatrixAt(e,o);for(let t=0;t<2;t++)s.makeRotationX(-r/yt).setPosition(t===0?-.74:.74,yt,0),a.setMatrixAt(2*e+t,s.premultiply(o));i.instanceMatrix.needsUpdate=a.instanceMatrix.needsUpdate=!0,i.computeBoundingSphere(),a.computeBoundingSphere()}}function xt(t,n){let r=E(`light`),i=r.getAttribute(`part`),a=r.getAttribute(`position`);r.setIndex(Array.from(r.index.array).filter(e=>i.getX(e)!==A.flash&&a.getZ(e)<4));let o=gt(t,`Bronze silhouettes`,r,2,{[A.wood]:7630150,[A.metal]:9990977}),s=new e(new b(1,1),new _({transparent:!0,depthWrite:!1,uniforms:{light:{value:1}},vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 xy;
      void main(){
        xy = position.xy * 2.;
        vec4 p = modelViewMatrix * instanceMatrix[3];
        p.xy += position.xy * instanceMatrix[0].x;
        gl_Position = projectionMatrix * p;
        #include <logdepthbuf_vertex>
      }`,fragmentShader:`
      #include <logdepthbuf_pars_fragment>
      varying vec2 xy;
      uniform float light;
      void main(){
        #include <logdepthbuf_fragment>
        float a = max(0., 1. - dot(xy, xy));
        gl_FragColor = vec4(vec3(.79,.76,.70) * light, .12 * a * a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),16);s.name=`Drifting street haze`,s.frustumCulled=!1,t.add(s);let c=new p;return n.set(-5.48,1.45,10.65),(e,t)=>{let r=t>=13&&t<17.5;s.visible=r,s.material.uniforms.light.value=.76+.16*Math.cos((t-13)*.55);for(let t=0;t<2;t++){let i=n.x-t*1.86,a=n.z+.48*t,l=y.euclideanModulo(e+t*4.5,9),u=r?.09*Math.sin(l*8)*Math.exp(-3*l):0;if(o.setMatrixAt(t,c.makeRotationY(-.24+t*.14).setPosition(i,0,a+u)),r)for(let e=0;e<8;e++){let n=Math.min(l/8,1),r=Math.sin(Math.PI*n)*(3.2+.22*e);s.setMatrixAt(t*8+e,c.makeScale(r,r,r).setPosition(i+.35+2.7*n+1.1*Math.sin(e*3.8)*n,1.15+(2.1+.32*e)*n,a-1.7+Math.cos(e*1.9)*(.4+n)))}}o.instanceMatrix.needsUpdate=s.instanceMatrix.needsUpdate=!0,o.computeBoundingSphere()}}var St=new t([[3.91,33.55],[3.99,29.3],[4.34,24.2],[4.14,19.6],[3.91,14],[4.48,12.63],[5.85,12.06],[7.22,12.63],[7.79,14],[7.72,18.4],[7.28,23.55],[7.45,28.85],[7.79,33.55],[7.22,34.92],[5.85,35.49],[4.48,34.92]].map(([e,t])=>new a(e,0,t)),!0,`centripetal`),$=St.getLength()/2;function Ct(e,t){return St.getPointAt(y.euclideanModulo(e,$*2)/($*2),t)}function wt(t,n){let r=n===`bastille`,i={horse:new a,cart:new a,artillery:new a},o=bt(t,r?2:1),s=vt(t,!0),c=r?vt(t,!1):void 0,l=r?xt(t,i.artillery):void 0,u=new e(new b(1,1).rotateX(-Math.PI/2),new _({transparent:!0,depthWrite:!1,vertexShader:`
 #include <common>
 #include <logdepthbuf_pars_vertex>
 varying vec2 st;
 void main() {
 st=uv-.5;
 gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
 #include <logdepthbuf_vertex>
 }`,fragmentShader:`
 #include <logdepthbuf_pars_fragment>
 varying vec2 st;
 void main() {
 #include <logdepthbuf_fragment>
 gl_FragColor=vec4(.032,.021,.018,.52*(1.-smoothstep(.14,.5,length(st))));
 #include <colorspace_fragment>
 }`}),r?5:2);u.frustumCulled=!1,u.name=`Traffic · contact shadows`,t.add(u);let d=new p,f=new a;function m(e,t,n,r,i){u.setMatrixAt(e,d.makeRotationY(n).scale(f.set(r,1,i)).setPosition(t.x,.027,t.z))}r&&(m(3,new a(-8.82,0,14.1),-1.36,2.1,3.4),m(4,i.artillery,0,6,3));let h=new a,g=new a,v=new a,x=new a,S=new a;function C(e,t){return Ct(e,t),Ct(e+.56,x),Ct(e-.56,S),Math.atan2(S.x-x.x,S.z-x.z)}r&&o(1,new a(-8.82,0,14.1),-1.36,0);let w=NaN,T=NaN;function E(e,t){if(w===e&&T===t)return;w=e,T=t;let n=e*(r?1.24:.98),a=n+$+10.6,d=C(a,h);Ct(a-2.56,g);let f=Math.atan2(g.x-h.x,g.z-h.z);if(o(0,g,f,n),m(0,h,d,1.35,2.95),m(1,g,f,2.38,3.25),u.instanceMatrix.needsUpdate=!0,s(h,d,n,e,1,0,f,g.distanceTo(h)),i.horse.copy(h),i.horse.y=2,i.cart.copy(g),i.cart.y=1.55,c){let r=y.euclideanModulo(n,$)/$,i=Math.min(1,r*1.38),a=n+(i*i*(3-2*i)-r)*$,o=t>=13&&t<17.5?Math.sin(Math.PI*Math.max(0,(r-.78)/.22))**4:0,s=C(a+13.8,v);m(2,v,s,1.4,3),c(v,s,a,e,Math.min(1,7*i*(1-i)),o)}l?.(e,t)}return E(0,15.5),{update:E,positions:i}}function Tt(){let e=new AudioContext,t=e.createGain(),n=e.createDelay(1),r=e.createGain(),i=new Map,a=!1;function o(e){e.onended=null,e.disconnect();for(let t of i.get(e))t.disconnect();i.delete(e)}t.gain.value=.55,t.connect(e.destination),n.delayTime.value=.19,r.gain.value=.24,n.connect(r).connect(n),r.connect(t);let s=e.createBuffer(1,2*e.sampleRate,e.sampleRate),c=s.getChannelData(0),l=1789;for(let e=0;e<c.length;e++)l=Math.imul(l,1664525)+1013904223|0,c[e]=l/2147483648;function u(n,r){let a=e.createBufferSource(),o=e.createBiquadFilter(),c=e.createGain();return a.buffer=s,a.loop=!0,o.type=`bandpass`,o.frequency.value=n,o.Q.value=r,c.gain.value=0,a.connect(o).connect(c).connect(t),i.set(a,[o,c]),a.start(0,n%1.3),c.gain}let d=u(1460,.58),f=u(244,2.6),p=u(525,3.1),m=u(94,1.7);function h(r,a,c,l=0,u=!1,d=.005){if(a<2e-4)return;let f=e.currentTime+l,p=e.createGain(),m;if(u){let t=e.createBufferSource(),n=e.createBiquadFilter();t.buffer=s,n.type=`lowpass`,n.frequency.value=r,t.connect(n).connect(p),m=t,i.set(m,[n,p])}else{let t=e.createOscillator();t.frequency.value=r,t.connect(p),m=t,i.set(m,[p])}p.gain.setValueAtTime(0,f),p.gain.linearRampToValueAtTime(a,f+d),p.gain.exponentialRampToValueAtTime(1e-4,f+c),p.connect(t),p.connect(n),m.onended=()=>o(m),m.start(f),m.stop(f+c+.05)}let g=-1,_=0,v=0,y=e=>1/(1+(e/12)**2),b=(e,t=0)=>Math.floor((_+t)/e)>Math.floor((g+t)/e);function x(e,t){e.setTargetAtTime(t,v,.15)}return{async play(){a||await e.resume()},async pause(){a||await e.suspend()},dispose(){if(!a){a=!0,t.disconnect(),n.disconnect(),r.disconnect();for(let e of i.keys())e.stop(),o(e);e.close()}},update(t){if(a||e.state!==`running`)return;_=t.seconds,v=e.currentTime;let n=y(t.crowd)*(.85+.15*Math.sin(_*2.1));if(x(f,.47*n),x(p,.23*n*(1+.4*Math.sin(_*3.3))),x(d,y(t.water)*(.09+.036*Math.sin(_*2.7)+.018*Math.sin(_*4.7))),x(m,.37*y(t.wheels)),x(r.gain,t.indoors?.49:.21),(g<0||Math.abs(g-_)>2)&&(g=_-.01),t.walking&&b(.43)&&h(830,.27,.16,0,!0),b(.34)&&(h(125,.074*y(t.wheels),.12),h(1870,.21*y(t.wheels),.08,.036,!0)),b(t.church?13:6.8,1)){let e=t.church?.054:.024;for(let[t,n]of[[.5,.68],[1,1],[1.2,.3],[2.005,.43],[2.71,.23]])h(247*t,e*n,5/t**.43)}if(t.indoors&&b(5,2)){let e=[146.83,130.81,110,146.83][Math.floor((_+2)/5)%4];for(let t of[1,1.5,2,3.004])h(e*t,.061/t,7.6,0,!1,1.2)}t.reports&&b(4.5)&&(h(660,.44,.86,0,!0),h(56,.15,.74),h(3400,.23,.16,.6,!0)),g=_}}}export{de as C,re as E,Se as S,fe as T,Ae as _,ct as a,Te as b,ut as c,Je as d,qe as f,ke as g,je as h,dt as i,Qe as l,De as m,ht as n,lt as o,Oe as p,wt as r,ft as s,Tt as t,Ze as u,Ee as v,ue as w,ce as x,we as y};
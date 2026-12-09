import{C as e,I as t,O as n,S as r,U as i,V as a,X as o,Y as s,Z as c,_ as l,b as u,h as d,k as f,l as p,m,o as h,p as g,q as _,rt as v,v as y,x as b,y as ee,z as te}from"./index-BPB3wSTC.js";function ne(e,t,n,r){let i=h(n,r,t),a=e*v,s=t*v,c=[-Math.sin(s),0,-Math.cos(s)],l=[-Math.sin(a)*Math.cos(s),Math.cos(a),Math.sin(a)*Math.sin(s)],u=[Math.cos(a)*Math.cos(s),Math.sin(a),-Math.cos(a)*Math.sin(s)],d=e=>i[0]*e[0]+i[1]*e[1]+i[2]*e[2];return new o(d(c),d(u),-d(l)).normalize()}function re(e){let[t,n,r]=e.split(`-`).map(Number);return Math.round((Date.UTC(t,n-1,r)-Date.UTC(t,0,1))/864e5)+1}var x={skin:`#c79f82`,boots:`#1d1b19`,wood:`#6b4a2e`,steel:`#8b9096`,flash:`#ffd27a`,hide:`#5e3f29`},ie={coat:`#5a5751`,collar:`#5a5751`,cuffs:`#5a5751`,lapels:`#5a5751`,trousers:`#c2bcae`,headgear:`#2a2927`,plume:`#4a4743`,belts:`#d3ccbc`,metal:`#a89f86`,boots:`#1d1b19`,pack:`#5b4d3f`,cloth:`#504a43`,armour:`#8f9398`,epaulettes:`#7b776e`,sash:`#7e796f`,cords:`#cdc6b6`},S=e=>!e||e===`unknown`?null:e.split(`/`)[0]??null;function ae(e){return e?{...x,coat:S(e.coat),collar:S(e.collar??e.facing),cuffs:S(e.cuffs??e.facing),lapels:e.body===`lapelled-coat`?S(e.lapels):S(e.coat),trousers:S(e.trousers),headgear:S(e.headgearColour),plume:S(e.plume),belts:S(e.belts),metal:e.metal===`silver`?`#c9ccd0`:`#c9a227`,epaulettes:e.epaulettes?S(e.epaulettesColour):null,armour:e.armour===`cuirass-black`?`#1f1f22`:e.armour===`cuirass-brass`?`#b8923a`:e.armour===`cuirass-steel`?`#9ea4aa`:null}:{...x}}var C=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},w=(e,t,n)=>new g(e,t,n);function T(e,t){if(e<=t[0][0])return t[0][1].clone();for(let n=1;n<t.length;n++){let[r,i]=t[n],[a,o]=t[n-1];if(e<=r)return o.clone().lerp(i,C(a,r,e))}return t[t.length-1][1].clone()}var oe=[[-2,w(.9,.34,.14)],[.5,w(1,.46,.2)],[4,w(1,.62,.34)],[10,w(1,.8,.58)],[22,w(1,.92,.8)],[40,w(1,.96,.9)]],se=[[-14,w(.085,.1,.16)],[-6,w(.12,.14,.24)],[0,w(.3,.33,.46)],[6,w(.42,.47,.6)],[20,w(.56,.63,.73)],[40,w(.6,.66,.74)]],ce=[[-14,w(.04,.045,.06)],[-4,w(.08,.07,.08)],[2,w(.3,.24,.19)],[20,w(.44,.4,.33)],[40,w(.46,.42,.35)]],le=[[-14,w(.018,.024,.04)],[-7,w(.05,.07,.14)],[-2,w(.14,.19,.33)],[5,w(.27,.37,.55)],[20,w(.38,.53,.74)],[40,w(.42,.57,.76)]],ue=[[-14,w(.05,.055,.08)],[-7,w(.26,.15,.14)],[-2,w(.78,.38,.2)],[2,w(.98,.6,.32)],[8,w(.96,.78,.55)],[20,w(.84,.84,.82)],[40,w(.8,.84,.86)]],de=[[-14,w(.04,.05,.075)],[-6,w(.11,.12,.2)],[-1,w(.3,.3,.42)],[4,w(.52,.55,.66)],[20,w(.7,.76,.84)],[40,w(.74,.8,.87)]],fe=w(.6,.61,.62),pe=w(.42,.37,.33),E=w(.62,.2,.06);function me(e,t={smoke:0,haze:0,rain:0,fire:0}){let n=Math.asin(Math.max(-1,Math.min(1,e.y)))/v,r=C(-2.5,1.5,n),i=1-C(-12,-1,n),a=C(0,20,n),o=T(n,oe).multiplyScalar(r),s=T(n,se),c=T(n,ce),l=T(n,le),u=T(n,ue),d=T(n,de),f=Math.min(1,t.smoke*.9+t.haze*.35),p=Math.min(1,t.rain);o.multiply(w(1,1-.38*f,1-.62*f)).multiplyScalar((1-.5*f)*Math.max(.06,1-1.7*p));let m=fe.clone().multiplyScalar(.25+.75*C(-6,15,n));for(let e of[s,l,u,d])e.lerp(m,Math.min(.92,p*1.5)).lerp(pe.clone().multiplyScalar(.2+.8*a),f*.25);if(t.fire>0){let e=t.fire*(.25+.75*i);s.add(E.clone().multiplyScalar(.14*e)),c.add(E.clone().multiplyScalar(.07*e)),u.lerp(E,.1*e)}return{sun:e,sunColour:o,sky:s,bounce:c,top:l,horizon:u,anti:d,fog:u.clone().lerp(d,.25),far:d.clone().lerp(l,.18).lerp(w(.8,.84,.9),.12*a),night:i}}function he(){let e={uSun:{value:new o(0,1,0)},uTop:{value:new g},uHor:{value:new g},uAnti:{value:new g},uGlow:{value:new g},uVeil:{value:0},uVeilColour:{value:new g},uFireDir:{value:new c(1,0,0,0)},uFireSky:{value:E.clone()}},t=new a({uniforms:e,vertexShader:`varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }`,fragmentShader:`varying vec3 vD; uniform vec3 uSun; uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uAnti; uniform vec3 uGlow; uniform float uVeil; uniform vec3 uVeilColour;
      uniform vec4 uFireDir; uniform vec3 uFireSky;
      void main(){ vec3 d = normalize(vD); float up = max(d.y, 0.0), k = pow(up, 0.55);
        vec2 dh = normalize(d.xz + vec2(1e-5)), sh = normalize(uSun.xz + vec2(1e-5));
        float low = 1.0 - smoothstep(0.1, 0.6, uSun.y), side = dot(dh, sh) * 0.5 + 0.5;
        /* the horizon's colour by the azimuth: the band towards a low sun is narrow and warm, away from it the cool shadow */
        vec3 hor = mix(uAnti, uHor, mix(0.55 + 0.25 * side, side * side * (3.0 - 2.0 * side), low));
        vec3 c = mix(hor, uTop, pow(up, mix(0.42, 0.32, low * (1.0 - side))));
        float g = max(dot(d, uSun), 0.0);
        c = mix(c, uVeilColour, uVeil * (1.0 - 0.55 * k));
        c += uGlow * (pow(g, 10.0) * 0.32 * (1.0 + uVeil) + pow(g, 3.0) * 0.16 * low * (1.0 - up) + pow(g, 1400.0) * 1.4 * (1.0 - 0.85 * uVeil));
        if (uFireDir.w > 0.0) { float t = dot(dh, normalize(uFireDir.xz + vec2(1e-5))) * 0.5 + 0.5; c += uFireSky * uFireDir.w * pow(t, 4.0) * exp(-up * 5.0); }
        gl_FragColor = vec4(c, 1.0); }`,side:1,depthWrite:!1}),n=new f(new i(3e4,32,16),t);return n.renderOrder=-1,{mesh:n,u:e,set(t){e.uSun.value.copy(t.sun),e.uTop.value.copy(t.top),e.uHor.value.copy(t.horizon),e.uAnti.value.copy(t.anti),e.uGlow.value.copy(t.sunColour)},veil(t,n){e.uVeil.value=t,e.uVeilColour.value.copy(n)},fire(t,n){e.uFireDir.value.set(t.x,0,t.z,n)},dispose(){n.geometry.dispose(),t.dispose()}}}var D=`
uniform sampler2D uPool; uniform vec4 uPoolGrid;
uniform vec4 uMist; 
uniform vec4 uHaze; 
uniform vec3 uMistColour; uniform vec3 uHazeColour; uniform vec3 uMistGlow; uniform vec3 uSunAir; uniform float uCurveAir;
uniform vec3 uFarAir; 
uniform vec4 uFire; 
uniform vec3 uFireAir; 
uniform sampler2D uSunShadow; uniform mat4 uSunShadowMat;
uniform vec4 uSunShadowK; 
float sunShadow(vec3 p) {
 if (uSunShadowK.x <= 0.0) return 1.0;
 vec4 q = uSunShadowMat * vec4(p, 1.0);
 vec3 s = q.xyz / q.w * 0.5 + 0.5;
 if (s.x <= 0.0 || s.y <= 0.0 || s.x >= 1.0 || s.y >= 1.0 || s.z >= 1.0) return 1.0;
 float z = s.z - uSunShadowK.y, t = uSunShadowK.z * 1.5, o = 0.0;
 o += step(texture(uSunShadow, s.xy).r, z);
 o += step(texture(uSunShadow, s.xy + vec2(t, 0.0)).r, z); o += step(texture(uSunShadow, s.xy - vec2(t, 0.0)).r, z);
 o += step(texture(uSunShadow, s.xy + vec2(0.0, t)).r, z); o += step(texture(uSunShadow, s.xy - vec2(0.0, t)).r, z);
 float edge = 1.0 - smoothstep(0.4, 0.49, max(abs(s.x - 0.5), abs(s.y - 0.5)));
 return 1.0 - uSunShadowK.x * (o / 5.0) * edge;
}
float airFloor(vec2 xz) {
 vec2 s = vec2(textureSize(uPool, 0));
 return texture(uPool, ((xz - uPoolGrid.xy) / uPoolGrid.zw + 0.5) / s).r;
}
float airExp(float d0, float H, float u0, float u1, float L) {
 float a = max(u0 / H, -3.0), b = max(u1 / H, -3.0), ea = exp(-a), eb = exp(-b);
 return d0 * L * (abs(b - a) < 1e-3 ? 0.5 * (ea + eb) : (ea - eb) / (b - a));
}
const float FOG_EDGE = 3.0;
float airFog(float d0, float T, float u0, float u1, float L) {
 float lo = min(u0, u1), hi = max(u0, u1);
 if (hi <= T) return d0 * L;
 if (lo >= T) return airExp(d0, FOG_EDGE, u0 - T, u1 - T, L);
 float f = (T - lo) / max(hi - lo, 1e-4); 
 return d0 * L * f + airExp(d0, FOG_EDGE, 0.0, hi - T, L * (1.0 - f));
}
vec3 fireAir(vec3 p, float d) {
 vec2 a = uEye.xz, ab = p.xz - a;
 float t = clamp(dot(uFire.xy - a, ab) / max(dot(ab, ab), 1.0), 0.0, 1.0);
 float r = length(a + ab * t - uFire.xy) / uFire.z, rp = length(p.xz - uFire.xy) / uFire.z;
 return uFireAir * uFire.w * (exp(-r * r * 2.0) * (1.0 - exp(-d / 900.0)) * 0.16 + exp(-rp * rp * 3.0) * 0.045);
}
vec3 inAir(vec3 col, vec3 p, float d) {
 vec3 v = (p - uEye) / max(d, 1e-3);
 float x = uFogDensity * d, side = dot(normalize(v.xz + vec2(1e-5)), normalize(uSunAir.xz + vec2(1e-5))) * 0.5 + 0.5;
 col = mix(col, mix(uFarAir, uFog, side * side), clamp(1.0 - exp(-(0.18 * x + 0.8 * x * x)), 0.0, 1.0));
 if (uFire.w > 0.0) col += fireAir(p, d);
 if (uMist.z + uHaze.z <= 0.0) return col;
 float hp = p.y + uCurveAir * dot(p.xz, p.xz), he = uEye.y + uCurveAir * dot(uEye.xz, uEye.xz);
 float glow = pow(max(dot(v, uSunAir), 0.0), 6.0);
 if (uHaze.z > 0.0) {
 float t = uHaze.z * airExp(uHaze.x, uHaze.y, he - uHaze.w, hp - uHaze.w, d);
 col = mix(col, uHazeColour + uMistGlow * glow * 0.5, 1.0 - exp(-t));
 }
 if (uMist.z > 0.0) {
 float t = uMist.z * airFog(uMist.x, uMist.y, he - uMist.w, hp - airFloor(p.xz), d);
 col = mix(col, uMistColour + uMistGlow * glow, 1.0 - exp(-t));
 }
 return col;
}`;function ge(){let e=new m(new Uint16Array([d.toHalfFloat(-1e3)]),1,1,te,b);return e.needsUpdate=!0,{uPool:{value:e},uPoolGrid:{value:new c(0,0,1,1)},uMist:{value:new c(.045,12,0,-1e3)},uHaze:{value:new c(.002,60,0,-1e3)},uMistColour:{value:new g(.8,.82,.84)},uHazeColour:{value:new g(.6,.58,.55)},uMistGlow:{value:new g(0,0,0)},uSunAir:{value:new o(0,1,0)},uCurveAir:{value:0},uFarAir:{value:new g(.74,.8,.87)},uFire:{value:new c(0,0,1e3,0)},uFireAir:{value:new g(1,.42,.14)},uSunShadow:{value:e},uSunShadowMat:{value:new n},uSunShadowK:{value:new c(0,0,0,0)}}}var O={root:0,torso:1,head:2,thighL:3,shinL:4,thighR:5,shinR:6,upperArmL:7,foreArmL:8,upperArmR:9,foreArmR:10,musket:11,body:12,neck:13,legFL:14,legFLlow:15,legFR:16,legFRlow:17,legHL:18,legHLlow:19,legHR:20,legHRlow:21,tail:22,barrel:23,carriage:24,wheel:25,footL:26,footR:27,tails:28,hoofFL:29,hoofFR:30,hoofHL:31,hoofHR:32,hhead:33,rammer:34,seat:35,lwheel:36},k={coat:0,collar:1,cuffs:2,lapels:3,trousers:4,headgear:5,plume:6,skin:7,belts:8,metal:9,boots:10,pack:11,wood:12,steel:13,flash:14,armour:15,cloth:16,hide:17,epaulettes:18,sash:19,cords:20},A={hipL:[-.095,.9,0],hipR:[.095,.9,0],kneeL:[-.095,.48,0],kneeR:[.095,.48,0],ankleL:[-.095,.08,0],ankleR:[.095,.08,0],shoulderL:[-.19,1.41,0],shoulderR:[.19,1.41,0],elbowL:[-.215,1.12,0],elbowR:[.215,1.12,0],waist:[0,.96,0],neck:[0,1.47,0]},j={fore:{x:.155,z:-.56,top:1.04,knee:.5,fetlock:.15},hind:{x:.165,z:.6,top:1.08,knee:.56,fetlock:.15,hockBack:.1},withers:1.52},M=class{pos=[];nrm=[];bone=[];part=[];idx=[];push(e,t,n,r){let i=this.pos.length/3;return this.pos.push(e[0],e[1],e[2]),this.nrm.push(t[0],t[1],t[2]),this.bone.push(n),this.part.push(r),i}box(e,t,n,r,i,a,o=[1,1],s=0,c=0,l=0){let[u,d,f]=r,p=e/2,m=t/2,h=n/2,g=(e,t,n)=>{if(l){let n=Math.cos(l),r=Math.sin(l);[e,t]=[n*e-r*t,r*e+n*t]}if(s){let e=Math.cos(s),r=Math.sin(s);[t,n]=[e*t-r*n,r*t+e*n]}if(c){let t=Math.cos(c),r=Math.sin(c);[e,n]=[t*e-r*n,r*e+t*n]}return[e,t,n]},_=(e,t,n)=>{let r=t>0?o:[1,1],[i,a,s]=g(e*p*r[0],t*m,n*h*r[1]);return[u+i,d+a,f+s]},v=[[_(-1,-1,1),_(1,-1,1),_(1,1,1),_(-1,1,1)],[_(1,-1,-1),_(-1,-1,-1),_(-1,1,-1),_(1,1,-1)],[_(1,-1,1),_(1,-1,-1),_(1,1,-1),_(1,1,1)],[_(-1,-1,-1),_(-1,-1,1),_(-1,1,1),_(-1,1,-1)],[_(-1,1,1),_(1,1,1),_(1,1,-1),_(-1,1,-1)],[_(-1,-1,-1),_(1,-1,-1),_(1,-1,1),_(-1,-1,1)]];for(let e of v)this.flat(e,i,a);return this}flat(e,t,n){let[r,i,,a]=e,o=[i[0]-r[0],i[1]-r[1],i[2]-r[2]],s=[a[0]-r[0],a[1]-r[1],a[2]-r[2]],c=[o[1]*s[2]-o[2]*s[1],o[2]*s[0]-o[0]*s[2],o[0]*s[1]-o[1]*s[0]],l=Math.hypot(c[0],c[1],c[2])||1;c=[c[0]/l,c[1]/l,c[2]/l];let u=e.map(e=>this.push(e,c,t,n));this.idx.push(u[0],u[1],u[2],u[0],u[2],u[3])}grid(e,t,n,r=!0){let i=this.pos.length/3,a=e[0].length;for(let r of e)for(let e of r)this.push(e.p,e.n,t,n);for(let t=0;t<e.length-1;t++)for(let e=0;e<(r?a:a-1);e++){let n=i+t*a+e,r=i+t*a+(e+1)%a,o=n+a,s=r+a;this.idx.push(n,o,r,r,o,s)}}ell(e,t,n,r,i=8,a=6){let o=[];for(let n=0;n<=a;n++){let r=n/a*Math.PI,s=Math.cos(r),c=Math.sin(r),l=[];for(let n=0;n<i;n++){let r=n/i*Math.PI*2,a=Math.cos(r)*c,o=Math.sin(r)*c,u=[a/t[0],s/t[1],o/t[2]],d=Math.hypot(...u);l.push({p:[e[0]+a*t[0],e[1]+s*t[1],e[2]+o*t[2]],n:[u[0]/d,u[1]/d,u[2]/d]})}o.push(l)}return this.grid(o,n,r),this}cap(e,t,n,r,i,a,o=8,s=2,c=[1,1]){let l=[t[0]-e[0],t[1]-e[1],t[2]-e[2]],u=Math.hypot(l[0],l[1],l[2])||1,d=[l[0]/u,l[1]/u,l[2]/u],f=Math.abs(d[1])<.9?[0,1,0]:[1,0,0],p=[d[1]*f[2]-d[2]*f[1],d[2]*f[0]-d[0]*f[2],d[0]*f[1]-d[1]*f[0]],m=Math.hypot(p[0],p[1],p[2]);p=p.map(e=>e/m);let h=[d[1]*p[2]-d[2]*p[1],d[2]*p[0]-d[0]*p[2],d[0]*p[1]-d[1]*p[0]],g=[],_=(e,t,n)=>{let r=[];for(let i=0;i<o;i++){let a=i/o*Math.PI*2,s=Math.cos(a)*c[0],l=Math.sin(a)*c[1],u=[p[0]*s+h[0]*l,p[1]*s+h[1]*l,p[2]*s+h[2]*l],f=[u[0]*Math.sqrt(1-n*n)+d[0]*n,u[1]*Math.sqrt(1-n*n)+d[1]*n,u[2]*Math.sqrt(1-n*n)+d[2]*n],m=Math.hypot(f[0],f[1],f[2])||1;r.push({p:[e[0]+u[0]*t,e[1]+u[1]*t,e[2]+u[2]*t],n:[f[0]/m,f[1]/m,f[2]/m]})}g.push(r)};for(let t=s;t>=1;t--){let r=t/(s+1)*(Math.PI/2),i=Math.sin(r),a=Math.cos(r);_([e[0]-d[0]*i*n,e[1]-d[1]*i*n,e[2]-d[2]*i*n],n*a,-i)}_(e,n,0),_(t,r,0);for(let e=1;e<=s;e++){let n=e/(s+1)*(Math.PI/2),i=Math.sin(n),a=Math.cos(n);_([t[0]+d[0]*i*r,t[1]+d[1]*i*r,t[2]+d[2]*i*r],r*a,i)}this.grid(g,i,a);let v=this.pos.length/3-g.length*o,y=this.pos.length/3-o,b=(e,t,n,r)=>{let s=this.push(e,t,i,a);for(let e=0;e<o;e++){let t=n+e,i=n+(e+1)%o;r?this.idx.push(s,i,t):this.idx.push(s,t,i)}};return b([e[0]-d[0]*n,e[1]-d[1]*n,e[2]-d[2]*n],[-d[0],-d[1],-d[2]],v,!1),b([t[0]+d[0]*r,t[1]+d[1]*r,t[2]+d[2]*r],d,y,!0),this}lathe(e,t,n,r,i=10,a=!0,o=!0){let s=[];for(let n=0;n<e.length;n++){let[r,a,o,c=0]=e[n],l=e[Math.max(0,n-1)],u=e[Math.min(e.length-1,n+1)],d=u[0]-l[0]||.001,f=(u[1]+u[2])/2-(l[1]+l[2])/2,p=[];for(let e=0;e<i;e++){let n=e/i*Math.PI*2,s=Math.cos(n),l=Math.sin(n),u=[s/a,-f/d/((a+o)/2),l/o],m=Math.hypot(...u);p.push({p:[t+s*a,r,c+l*o],n:[u[0]/m,u[1]/m,u[2]/m]})}s.push(p)}let c=this.pos.length/3;this.grid(s,n,r);let l=(a,o)=>{let[s,,,l=0]=e[a],u=c+a*i,d=this.push([t,s,l],[0,o?1:-1,0],n,r);for(let e=0;e<i;e++){let t=u+e,n=u+(e+1)%i;o?this.idx.push(d,n,t):this.idx.push(d,t,n)}};return a&&l(e.length-1,!0),o&&l(0,!1),this}loft(e,t,n,r=10){let i=[];for(let t=0;t<e.length;t++){let[n,a,o,s]=e[t],c=e[Math.max(0,t-1)],l=e[Math.min(e.length-1,t+1)],u=l[0]-c[0]||.001,d=(l[1]+l[2])/2-(c[1]+c[2])/2,f=[];for(let e=0;e<r;e++){let t=e/r*Math.PI*2,i=Math.cos(t),c=Math.sin(t),l=[i/a,c/o,-d/u/((a+o)/2)],p=Math.hypot(...l);f.push({p:[i*a,s+c*o,n],n:[l[0]/p,l[1]/p,l[2]/p]})}i.push(f)}let a=this.pos.length/3;this.grid(i,t,n);for(let[i,o]of[[0,-1],[e.length-1,1]]){let[s,,,c]=e[i],l=a+i*r,u=this.push([0,c,s],[0,0,o],t,n);for(let e=0;e<r;e++){let t=l+e,n=l+(e+1)%r;o>0?this.idx.push(u,t,n):this.idx.push(u,n,t)}}return this}cyl(e,t,n,r,i,a,o=8){return this.lathe([[r[1]-n/2,e,e,r[2]],[r[1]+n/2,t,t,r[2]]],r[0],i,a,o)}wheel(e,t,n,r,i,a=12,o=!0){let s=this.pos.length/3;this.lathe([[-t/2,e,e],[t/2,e,e]],0,r,i,a,o,o);for(let e=s*3;e<this.pos.length;e+=3){let t=this.pos[e],r=this.pos[e+1],i=this.pos[e+2],a=this.nrm[e],o=this.nrm[e+1],s=this.nrm[e+2];this.pos[e]=r+n[0],this.pos[e+1]=t+n[1],this.pos[e+2]=i+n[2],this.nrm[e]=o,this.nrm[e+1]=a,this.nrm[e+2]=s}return this}merge(e,t,n,r){let i=this.pos.length/3,a=Math.cos(n),o=Math.sin(n);for(let n=0;n<e.pos.length/3;n++){let i=e.pos[n*3],s=e.pos[n*3+1],c=e.pos[n*3+2],l=e.nrm[n*3],u=e.nrm[n*3+1],d=e.nrm[n*3+2];this.pos.push(a*i-o*c+t[0],s+t[1],o*i+a*c+t[2]),this.nrm.push(a*l-o*d,u,o*l+a*d),this.bone.push(r),this.part.push(e.part[n])}for(let t of e.idx)this.idx.push(i+t);return this}geometry(){let t=new e;return t.setAttribute(`position`,new y(this.pos,3)),t.setAttribute(`normal`,new y(this.nrm,3)),t.setAttribute(`bone`,new y(this.bone,1)),t.setAttribute(`part`,new y(this.part,1)),t.setIndex(this.idx),t}},N=e=>e===0?`near`:e===1?`far`:e,P={lapels:!1,epaulettes:!1,plume:!1,tails:!0};function _e(e){return e?{lapels:e.body===`lapelled-coat`,epaulettes:!!e.epaulettes,plume:(e=>!!e&&e!==`unknown`)(e.plume),tails:e.body!==`kolet`&&e.body!==`dolman`&&e.body!==`kaftan`}:P}var ve=e=>`${+e.lapels}${+e.epaulettes}${+e.plume}${+e.tails}`;function F(e,t,n,r,i,a=0,o=P){let s=typeof r==`boolean`?r?`near`:`far`:r,c=s!==`far`,l=s===`hero`,u=n-.075;if(t===`shako`||t===`kiver`){let n=t===`shako`?.19:.2,r=t===`shako`?1.12:1.05;if(e.lathe([[u,.098,.106,a+.004],[u+n*.55,.101*(1+(r-1)*.5),.108*(1+(r-1)*.5),a+.004],[u+n,.101*r,.108*r,a+.004]],0,i,k.headgear,l?16:c?10:5,!0,c),c&&(e.box(.17,.012,.075,[0,u+.006,a-.135],i,k.boots,[1,1],-.22),e.box(.075,.075,.012,[0,u+n*.48,a-.112],i,k.metal),e.box(.2,.014,.21,[0,u+n-.008,a+.004],i,k.boots,[1.06,1.06]),o.plume&&l?e.cap([0,u+n+.02,a-.09],[0,u+n+.26,a-.1],.022,.03,i,k.plume,7,2):e.cyl(.026,.03,.045,[0,u+n+.03,a-.085],i,k.plume,6)),c){let t=u+n*.82,r=u+n*.22;for(let n of[-1,1])e.cap([n*.1,t,a-.03],[n*.012,r,a-.118],.006,.006,i,k.cords,l?5:4,0);l&&(e.cap([.104,t,a-.02],[.112,t-.11,a+0],.006,.006,i,k.cords,4,0),e.ell([.113,t-.13,a+.002],[.014,.024,.014],i,k.cords,6,3))}if(l){e.box(.05,.05,.01,[0,u+n*.48,a-.12],i,k.metal,[1,1],0,0,Math.PI/4);for(let t of[-1,1])for(let n=0;n<4;n++)e.ell([t*.094,u-.012-n*.03,a-.035+n*.008],[.012,.016,.012],i,k.metal,5,3)}}else t===`bearskin`?(e.lathe([[u,.1,.11,a],[u+.18,.13,.135,a],[u+.33,.11,.115,a],[u+.36,.06,.06,a]],0,i,k.headgear,l?14:c?10:6),c&&e.cyl(.018,.024,.22,[.11,u+.22,a+.03],i,k.plume,5)):t===`bicorne`?e.box(.42,.15,.08,[0,u+.08,a],i,k.headgear,[.5,1]):t===`helmet`&&(e.ell([0,u+.04,a],[.11,.1,.12],i,k.headgear,l?14:c?10:6,l?7:c?5:3),c&&(e.box(.035,.1,.24,[0,u+.15,a+.02],i,k.metal),e.cap([0,u+.17,a-.08],[0,u+.08,a+.24],.03,.05,i,k.plume,6,1),e.box(.2,.012,.06,[0,u-.02,a-.12],i,k.metal,[1,1],-.2)))}function I(e,t){let n=A,r=t!==`far`,i=t===`hero`,a=i?10:r?7:4,o=+!!r;for(let[t,s,c,l]of[[-1,O.thighL,O.shinL,O.footL],[1,O.thighR,O.shinR,O.footR]]){let u=.095*t;if(e.cap([u,.92,.005],[u,n.kneeL[1],0],.088,.062,s,k.trousers,a,o),r){if(e.cap([u,n.kneeL[1],0],[u,.345,.01],.06,.049,c,k.trousers,a,1),e.cap([u,.385,.012],[u,n.ankleL[1]+.02,0],.057,.044,c,k.boots,i?9:6,1),e.ell([u,.05,-.045],[.048,.042,.128],l,k.boots,i?9:6,i?5:3),i)for(let n=0;n<5;n++)e.ell([u+t*.05,.12+n*.05,-.02],[.007,.007,.007],c,k.metal,4,2)}else e.cap([u,n.kneeL[1],0],[u,n.ankleL[1],0],.058,.045,c,k.boots,4,0),e.box(.09,.08,.24,[u,.04,-.045],l,k.boots)}}function L(e,t,n=P,r={}){let i=t!==`far`,a=t===`hero`,o=!!r.officer;if(i?e.lathe([[.86,.165,.115,0],[.97,.152,.105,-.004],[1.12,.168,.118,-.01],[1.26,.182,.125,-.008],[1.38,.2,.112,0],[1.45,.12,.075,0]],0,O.torso,k.coat,a?14:9):e.lathe([[.84,.165,.115],[1.12,.165,.118],[1.38,.2,.112],[1.46,.1,.07]],0,O.torso,k.coat,5),i){if(e.lathe([[1.43,.07,.068],[1.5,.068,.066]],0,O.torso,k.collar,a?12:7,!1,!1),a&&n.lapels)for(let t of[-1,1]){e.box(.085,.36,.014,[t*.05,1.25,-.126],O.torso,k.lapels,[1.3,1],0,0,t*.06);for(let n=0;n<6;n++)e.ell([t*.085,1.1+n*.055,-.135],[.008,.008,.006],O.torso,k.metal,5,3)}else e.box(.2,.36,.02,[0,1.25,-.123],O.torso,k.lapels,[1.15,1]);if(n.tails)for(let t of[-1,1])e.box(.13,.4,.025,[t*.072,.78,.115],O.tails,k.coat,[1.25,1],.12),a&&e.box(.03,.36,.028,[t*.11,.79,.118],O.tails,k.lapels,[1.2,1],.12);if(o){e.lathe([[.9,.172,.125],[.935,.178,.13],[.975,.172,.124]],0,O.root,k.sash,a?14:9,!1,!1);for(let t of[0,.035])e.cap([-.165-t,.9,.02+t],[-.175-t,.68,.03+t],.016,.024,O.root,k.sash,6,1);e.cap([-.19,.9,-.03],[-.23,.2,.2],.017,.011,O.root,k.boots,a?7:5,1,[1,.6]),a&&e.cap([-.229,.22,.195],[-.233,.15,.213],.013,.008,O.root,k.metal,6,1,[1,.6]);for(let t of[-1,1])e.ell([t*.19,1.43,0],[.065,.02,.058],O.torso,k.metal,a?8:6,3),a&&e.lathe([[1.355,.072,.062],[1.43,.056,.05]],t*.207,O.torso,k.metal,8,!1,!1)}else{e.lathe([[.9,.17,.122],[.96,.168,.12]],0,O.root,k.belts,a?14:9,!1,!1);for(let t of[-1,1])e.box(.055,.6,.012,[0,1.17,-.132],O.torso,k.belts,[1,1],0,0,t*.52);e.box(.22,.15,.075,[.06,.95,.16],O.root,k.boots,[1,1],.1),a&&(e.box(.23,.07,.08,[.06,1,.165],O.root,k.boots,[1,1],.1),e.box(.045,.32,.03,[-.17,.78,.06],O.root,k.boots,[1,.8],.15))}if(n.epaulettes&&!o)for(let t of[-1,1])e.ell([t*.19,1.43,0],[.06,.018,.055],O.torso,k.epaulettes,a?8:6,3),a&&e.lathe([[1.36,.07,.06],[1.43,.055,.05]],t*.205,O.torso,k.epaulettes,8,!1,!1)}else n.tails&&e.box(.26,.36,.03,[0,.8,.115],O.tails,k.coat,[1.2,1],.12);if(r.pack!==!1&&(i?e.lathe([[1.04,.125,.045,.2],[1.06,.15,.062,.2],[1.2,.155,.066,.2],[1.34,.15,.062,.2],[1.36,.125,.045,.2]],0,O.torso,k.pack,a?14:8):e.box(.3,.32,.12,[0,1.2,.2],O.torso,k.pack,[.98,1]),i&&e.cap([-.17,1.41,.2],[.17,1.41,.2],.056,.056,O.torso,k.cloth,a?10:6,1),a))for(let t of[-1,1])e.box(.025,.36,.01,[t*.1,1.22,-.12],O.torso,k.belts,[1,1],-.05)}function R(e,t){let n=A,r=t!==`far`,i=t===`hero`,a=+!!r,o=i?9:r?6:4;for(let[t,s,c]of[[-1,O.upperArmL,O.foreArmL],[1,O.upperArmR,O.foreArmR]]){let l=n.shoulderR[0]*t,u=n.elbowR[0]*t;e.cap([l,n.shoulderR[1],0],[u,n.elbowR[1],.005],r?.058:.055,.046,s,k.coat,o,a),e.cap([u,n.elbowR[1],.005],[u,.9,-.01],.045,.037,c,k.coat,o,a),r&&(e.cap([u,.93,-.01],[u,.88,-.012],.046,.043,c,k.cuffs,o,0),e.ell([u,.83,-.01],[.032,.05,.042],c,k.skin,i?8:5,i?5:3),i&&e.cap([u+t*.018,.82,-.04],[u+t*.03,.79,-.05],.013,.01,c,k.skin,5,1))}}function z(e,t,n=0,r=0){let i=t!==`far`,a=t===`hero`,o=e=>e+r;if(i){e.cap([0,o(1.45),n],[0,o(1.53),n+.005],.052,.05,O.head,k.skin,a?9:6,0),e.ell([0,o(1.588),n],[.082,.113,.098],O.head,k.skin,a?14:9,a?10:6),e.box(.026,.045,.03,[0,o(1.58),n-.096],O.head,k.skin,[.6,.4],-.25);for(let t of[-1,1])e.ell([t*.08,o(1.59),n+.005],[.012,.03,.02],O.head,k.skin,a?6:4,2);if(a){e.ell([0,o(1.505),n-.074],[.036,.026,.024],O.head,k.skin,8,4);for(let t of[-1,1])e.ell([t*.045,o(1.575),n-.07],[.028,.02,.022],O.head,k.skin,7,4),e.ell([t*.03,o(1.603),n-.086],[.0095,.0055,.005],O.head,k.boots,6,3),e.box(.03,.0055,.01,[t*.031,o(1.619),n-.09],O.head,k.hide,[1,1],.08);e.box(.03,.0045,.008,[0,o(1.541),n-.092],O.head,k.hide)}}else e.ell([0,o(1.59),n],[.08,.11,.095],O.head,k.skin,5,3)}function ye(e,t){if(t!==`far`){let n=t===`hero`;if(e.box(.045,.34,.1,[0,.17,0],O.musket,k.wood,[.85,.55]),e.box(.036,.95,.05,[0,.8,-.012],O.musket,k.wood,[.85,.8]),e.cap([0,.45,-.036],[0,1.47,-.036],.011,.0095,O.musket,k.steel,n?8:5,0),e.cap([0,1.47,-.06],[0,1.93,-.06],.008,.002,O.musket,k.steel,n?6:4,0),e.box(.008,.62,.008,[0,.95,.03],O.musket,k.belts),n){e.box(.012,.07,.035,[.024,.5,-.03],O.musket,k.steel),e.box(.006,.05,.015,[.024,.53,-.06],O.musket,k.steel,[1,1],.6),e.box(.012,.07,.02,[0,.44,.03],O.musket,k.steel,[1,1],.4);for(let t of[.78,1,1.2])e.lathe([[t,.022,.03,-.022],[t+.012,.022,.03,-.022]],0,O.musket,k.steel,6,!1,!1);e.cap([0,.62,-.05],[0,1.44,-.05],.004,.004,O.musket,k.steel,4,0),e.lathe([[1.42,.014,.014,-.06],[1.48,.014,.014,-.06]],0,O.musket,k.steel,6)}}else e.box(.045,1.3,.06,[0,.65,0],O.musket,k.wood,[.8,.6]),e.box(.012,.5,.012,[0,1.68,-.05],O.musket,k.steel);e.box(.16,.16,.16,[0,1.5,-.036],O.musket,k.flash)}function be(e){e.cap([0,.02,0],[0,2.85,0],.016,.016,O.rammer,k.wood,5,0),e.cap([0,2.85,0],[0,3.05,0],.045,.045,O.rammer,k.pack,6,1)}function xe(e,t,n=O.musket){let r=t===`hero`;e.cap([0,-.05,0],[0,.07,0],.014,.013,n,k.boots,r?7:5,1),e.ell([0,-.075,0],[.018,.018,.018],n,k.metal,6,3),e.ell([0,.085,0],[.02,.01,.05],n,k.metal,r?8:6,3),r&&e.cap([0,.08,-.045],[0,-.07,-.02],.005,.005,n,k.metal,4,0),e.cap([0,.09,0],[0,.9,0],.006,.0025,n,k.steel,r?6:4,0,[1,2.4])}function Se(e,t,n={}){let r=new M,i=N(e),a=n.cut??P;return I(r,i),L(r,i,a,{pack:!1,officer:!0}),R(r,i),z(r,i),F(r,t,1.695,i,O.head,0,a),xe(r,i),r.geometry()}function Ce(e,t,n={}){let r=new M,i=N(e),a={...n.cut??P,...n.tails===!1?{tails:!1}:{}};return I(r,i),L(r,i,a,{pack:n.pack}),R(r,i),z(r,i),F(r,t,1.695,i,O.head,0,a),ye(r,i),n.crew&&i!==`far`&&be(r),r.geometry()}function B(e,t,n={}){let r=t!==`far`,i=t===`hero`,a=j,o=+!!r,s=n.tack??`cavalry`,c=i?16:r?11:6;e.loft(r?[[-.9,.08,.09,1.24],[-.84,.215,.235,1.2],[-.66,.25,.3,1.2],[-.3,.265,.32,1.22],[.05,.272,.322,1.22],[.4,.265,.31,1.245],[.62,.25,.29,1.265],[.78,.195,.23,1.27],[.88,.08,.1,1.24]]:[[-.86,.1,.12,1.22],[-.62,.22,.28,1.2],[.05,.25,.3,1.23],[.62,.23,.27,1.27],[.86,.1,.12,1.24]],O.body,k.hide,c),e.loft(r?[[-1.03,.078,.105,1.84],[-.97,.088,.14,1.765],[-.87,.1,.185,1.64],[-.76,.12,.235,1.5],[-.63,.145,.27,1.38],[-.46,.16,.26,1.3]]:[[-1.02,.08,.11,1.83],[-.86,.1,.19,1.63],[-.66,.14,.27,1.39],[-.46,.16,.26,1.3]],O.neck,k.hide,i?14:r?10:5),e.loft(r?[[-1.53,.048,.06,1.59],[-1.47,.06,.09,1.615],[-1.34,.066,.105,1.7],[-1.21,.08,.122,1.775],[-1.09,.096,.15,1.81],[-.98,.085,.14,1.845]]:[[-1.5,.05,.07,1.6],[-1.3,.068,.105,1.71],[-1.08,.095,.15,1.81],[-.98,.085,.14,1.845]],O.hhead,k.hide,i?14:r?10:5);for(let t of[-1,1])e.cap([t*.05,1.96,-1],[t*.072,2.11,-.965],.03,.006,O.hhead,k.hide,i?7:r?5:3,0,[.7,1]);if(r){e.ell([0,1.585,-1.47],[.06,.07,.065],O.hhead,k.hide,i?10:7,i?6:4);for(let t of[-1,1])e.ell([t*.089,1.865,-1.115],[.017,.021,.026],O.hhead,k.boots,i?8:5,i?5:3),e.ell([t*.03,1.585,-1.525],[.011,.017,.008],O.hhead,k.boots,6,3);for(let t=0;t<6;t++){let n=t/5,r=-.5-n*.49,i=1.58+n*.38;e.cap([0,i,r],[0,i+.03,r-.1],.03,.025,O.neck,k.boots,5,1,[.45,1])}e.cap([0,2,-1],[0,1.9,-1.1],.03,.018,O.hhead,k.boots,5,1,[.6,1]),e.cap([0,1.43,.84],[0,1.22,1],.06,.045,O.tail,k.hide,7,1),e.cap([0,1.26,.99],[0,.6,1.07],.045,.085,O.tail,k.boots,i?10:7,2,[.55,1]),e.cap([-.085,1.94,-1.02],[.085,1.94,-1.02],.008,.008,O.hhead,k.belts,4,0);for(let t of[-1,1])e.cap([t*.088,1.93,-1.03],[t*.065,1.62,-1.4],.008,.008,O.hhead,k.belts,4,0),e.cap([t*.066,1.62,-1.4],[t*.2,1.58,-.45],.006,.006,O.neck,k.belts,4,0);e.cap([-.07,1.66,-1.4],[.07,1.66,-1.4],.012,.012,O.hhead,k.belts,4,0)}else e.cap([0,1.4,.85],[0,.75,1.02],.055,.06,O.tail,k.boots,4,0,[.6,1]);let l=[[-1,`fore`,O.legFL,O.legFLlow,O.hoofFL],[1,`fore`,O.legFR,O.legFRlow,O.hoofFR],[-1,`hind`,O.legHL,O.legHLlow,O.hoofHL],[1,`hind`,O.legHR,O.legHRlow,O.hoofHR]];for(let[t,n,s,c,u]of l){let l=n===`fore`?a.fore:a.hind,d=l.x*t,f=n===`hind`?a.hind.hockBack:0,p=i?10:r?7:4;n===`fore`?e.cap([d,l.top+.18,l.z-.05],[d,l.knee,l.z],.125,.052,s,k.hide,p,o,[1,.85]):e.cap([d,l.top+.14,l.z-.1],[d,l.knee,l.z+f],.14,.054,s,k.hide,p,o,[1,.78]),e.cap([d,l.knee,l.z+f],[d,l.fetlock+.02,l.z+f*.3],.046,.036,c,k.hide,p,o,[1,1.12]),r?(e.ell([d,l.knee,l.z+f*(n===`hind`?1.25:1)+.008],[.048,.06,.055],c,k.hide,p,4),e.ell([d,l.fetlock,l.z+f*.3+.006],[.042,.048,.05],c,k.hide,p,4),e.cap([d,l.fetlock,l.z+f*.3],[d,.075,l.z-.03],.034,.036,u,k.hide,p,1),e.lathe([[0,.052,.058,l.z-.045],[.04,.048,.054,l.z-.042],[.085,.04,.043,l.z-.034]],d,u,k.boots,i?10:7)):e.lathe([[0,.05,.055,l.z-.04],[.15,.04,.04,l.z-.02]],d,u,k.boots,4)}if(!r)s===`cavalry`&&e.box(.5,.08,.6,[0,1.56,0],O.body,k.cloth,[.85,1]);else if(s===`cavalry`){e.box(.42,.035,.64,[0,1.548,0],O.body,k.cloth);for(let t of[-1,1])e.box(.03,.34,.64,[t*.236,1.39,0],O.body,k.cloth,[1,1],0,0,t*.32);if(e.ell([0,1.6,0],[.16,.055,.24],O.body,k.boots,i?12:8,4),e.ell([0,1.64,-.2],[.09,.06,.05],O.body,k.boots,7,4),e.ell([0,1.66,.22],[.12,.07,.05],O.body,k.boots,7,4),e.cap([-.2,1.55,-.62],[.2,1.55,-.62],.05,.05,O.body,k.cloth,6,1),e.cap([-.21,1.3,-.6],[0,1.2,-.85],.012,.012,O.body,k.belts,4,0),e.cap([0,1.2,-.85],[.21,1.3,-.6],.012,.012,O.body,k.belts,4,0),e.loft([[-.33,.256,.307,1.23],[-.28,.256,.307,1.23]],O.body,k.belts,i?14:10),i)for(let t of[-1,1])e.box(.012,.5,.025,[t*.25,1.36,-.04],O.body,k.boots),e.box(.07,.015,.11,[t*.27,1.1,-.24],O.body,k.steel)}else{let t=i?12:8,n=.55,r=e=>{let r=e/t*Math.PI*2,i=Math.sin(r)*.25;return[Math.cos(r)*.17,1.36+i*Math.cos(n),-.68-i*Math.sin(n)]};for(let n=0;n<t;n++)e.cap(r(n),r(n+1),.034,.034,O.neck,k.boots,5,0);for(let t of[-1,1])e.cap([t*.2,1.22,-.62],[t*.26,1.18,.5],.011,.011,O.body,k.boots,4,0),e.cap([t*.26,1.18,.5],[t*.3,1,1.4],.011,.011,O.body,k.boots,4,0);e.loft([[-.33,.256,.307,1.23],[-.26,.256,.307,1.23]],O.body,k.boots,10),e.ell([0,1.58,-.02],[.15,.05,.22],O.seat,k.boots,8,4),e.box(.4,.03,.5,[0,1.545,-.02],O.seat,k.cloth)}}function V(e,t,n,r=P,i={}){let a=t!==`far`,o=t===`hero`,s=+!!a,c=o?9:a?6:4,l=i.seat??O.body;for(let t of[-1,1])e.cap([t*.15,1.72,.08],[t*.27,1.52,-.28],.075,.06,l,k.trousers,c,s),e.cap([t*.262,1.548,-.25],[t*.28,1.08,-.18],.068,.05,l,k.boots,c,s),a&&e.ell([t*.28,1.05,-.24],[.045,.04,.12],l,k.boots,5,3);if(a?(e.lathe([[1.68,.17,.12,.05],[1.85,.16,.11,.05],[2,.18,.12,.045],[2.12,.2,.11,.05],[2.2,.11,.07,.05]],0,O.torso,k.coat,o?14:9),e.lathe([[2.18,.068,.066,.05],[2.24,.066,.064,.05]],0,O.torso,k.collar,7,!1,!1)):e.lathe([[1.68,.17,.12,.05],[2.12,.19,.11,.05],[2.2,.1,.07,.05]],0,O.torso,k.coat,5),i.cuirass?e.lathe([[1.82,.185,.132,.05],[2,.198,.138,.045],[2.13,.205,.125,.05]],0,O.torso,k.armour,o?14:a?9:5,!1,!1):a&&e.box(.22,.3,.02,[0,2,-.075],O.torso,k.lapels,[1.1,1]),a&&r.epaulettes)for(let t of[-1,1])e.ell([t*.19,2.2,.05],[.06,.018,.055],O.torso,k.epaulettes,6,3);for(let[t,n,r]of[[-1,O.upperArmL,O.foreArmL],[1,O.upperArmR,O.foreArmR]])e.cap([t*.2,2.15,.05],[t*.22,1.88,.05],.055,.046,n,k.coat,c,s),e.cap([t*.22,1.88,.05],[t*.22,1.64,.04],.046,.04,r,k.cuffs,c,s),a&&e.ell([t*.22,1.6,.04],[.032,.045,.04],r,k.skin,5,3);z(e,t,.05,.785),n!==`none`&&F(e,n,2.48,t,O.head,.05,r),i.unarmed||(i.lance?e.box(.025,2.9,.025,[0,1.45,0],O.musket,k.wood):(e.box(.028,.86,.012,[0,.47,0],O.musket,k.steel,[.5,1]),a&&e.box(.04,.14,.03,[0,.03,0],O.musket,k.metal)))}function we(e,t){let n=new M,r=N(e);return B(n,r,{tack:`team`}),V(n,r,t,P,{unarmed:!0,seat:O.seat}),n.geometry()}function Te(e,t,n={}){let r=new M,i=N(e);return B(r,i),V(r,i,t,n.cut??P,n),r.geometry()}var H=7.5,U=[10.1,13];function Ee(e){let t=new M,n=e===`heavy`?1:.82;t.loft([[-1.5*n,.11*n,.11*n,1.05],[-1.42*n,.1*n,.1*n,1.05],[-1.2*n,.095*n,.095*n,1.05],[.3*n,.15*n,.15*n,1.05],[.62*n,.17*n,.17*n,1.05],[.75*n,.12*n,.12*n,1.05],[.85*n,.06*n,.06*n,1.05]],O.barrel,k.metal,12),t.box(.1,.36,1.2,[-.2,.92,.25],O.carriage,k.wood,[1,1],-.12),t.box(.1,.36,1.2,[.2,.92,.25],O.carriage,k.wood,[1,1],-.12),t.box(.32,.18,1.8,[0,.42,1.55],O.carriage,k.wood,[1,1],-.42),t.box(1.5,.08,.08,[0,.7,0],O.carriage,k.steel);for(let e of[-1,1]){t.wheel(.7,.1,[.72*e,.7,0],O.wheel,k.wood,18,!1).wheel(.62,.1,[.72*e,.7,0],O.wheel,k.wood,18,!1),t.wheel(.13,.22,[.72*e,.7,0],O.wheel,k.wood,8);for(let n=0;n<6;n++)t.box(.04,1.3,.04,[.72*e,.7,0],O.wheel,k.wood,[1,1],n/6*Math.PI)}let r=H;for(let e of[-1,1]){t.wheel(.62,.09,[.68*e,.62,r],O.lwheel,k.wood,16,!1).wheel(.55,.09,[.68*e,.62,r],O.lwheel,k.wood,16,!1),t.wheel(.11,.18,[.68*e,.62,r],O.lwheel,k.wood,8);for(let n=0;n<5;n++)t.box(.035,1.12,.035,[.68*e,.62,r],O.lwheel,k.wood,[1,1],n/5*Math.PI)}return t.box(1.36,.07,.07,[0,.62,r],O.carriage,k.steel),t.box(.9,.42,.55,[0,1,r],O.carriage,k.wood,[.96,.96]),t.box(.07,.07,3.6,[0,.72,9.6],O.carriage,k.wood,[1,1],-.03),t.box(.7,.7,.9,[0,1.05,-2],O.barrel,k.flash),t.geometry()}var De=e=>e-Math.floor(e),W=e=>{let t=De(e*.1031);return t*=t+33.33,t*=t+t,De(t)},Oe=15.592,G=3*.65;function ke(e,t,n,r,i){let a=Math.max(i.ranks,1),o=i.fileSpacing,s=i.rankSpacing,c=W(n*91.7)-.5,l=W(n*37.3)-.5;if(e===`line`){let e=Math.ceil(r/a),n=Math.floor(t/a),i=t%a;return{x:(n-(e-1)*.5)*o+c*.14,z:i*s+l*.13,turn:0,rank:i}}if(e===`column`){let e=Math.max(i.columnFiles,1),n=t%e,r=Math.floor(t/e);return{x:(n-(e-1)*.5)*o+c*.15,z:r*s+Math.floor(r/a)*G+l*.14,turn:0,rank:r%a}}if(e===`open`){let e=o/.62,n=Math.floor(t/2),i=t%2;return{x:(n-(Math.ceil(r/2)-1)*.5)*9*e+(i-.5)*1.3*e+c*2.5*e,z:n%2*6*e+l*3*e,turn:c*.4,rank:i}}if(e===`march`){let e=t%8,n=Math.floor(t/8);return{x:(e-3.5)*Math.max(o,.7)+c*.22,z:n*Math.max(s*2,1.3)+l*.3,turn:c*.12,rank:n}}if(e===`team`){let e=Math.floor(t/4),n=t%4,r=Math.floor(n/2),a=n%2;return{x:(e-(i.files-1)*.5)*o+(a===0?.62:-.62)+c*.04,z:(r===0?U[0]:U[1])+l*.06,turn:Math.PI+c*.04,rank:0}}if(e===`crew`||e===`escort`){let n=Math.max(i.crewPerGun,1),r=Math.floor(t/n),a=t%n,s=(r-(i.files-1)*.5)*o;if(e===`escort`)return{x:s+(a%2==0?-1.55:1.55)+c*.25,z:-.6-Math.floor(a/2)*1.5+l*.3,turn:c*.1,rank:0};let u=[[-.85,-2.3],[.85,-2.3],[-1.15,.3],[1.15,.3],[0,3.3],[-1.3,3.1],[1.3,3.1]][a]??[a%2==0?-1.45:1.45,6.9+Math.floor((a-7)/2)*.9];return{x:s+u[0]+c*.2,z:u[1]+l*.2,turn:0,rank:0}}return{x:0,z:0,turn:0,rank:0}}function Ae(e,t,n,r,i){let a=Math.max(i.ranks,1),o=i.fileSpacing,s=i.rankSpacing,c=Math.max(1,Math.floor(n/6+.01)),l=Math.min(Math.floor(t/6),c-1),u=t-6*Math.floor(t/6),d=[0,.75,.25,.5,1,.5][u],f=u<3?0:u===3?.5:-.5;if(e===`line`){let e=Math.ceil(r/a)*o,t=e/c,n=e*.5-l*t;return u===0?{x:n-.5*o,z:-.62,turn:0,rank:0}:{x:n-d*t-f*o,z:(a-1)*s+1.3,turn:0,rank:a}}if(e===`column`){let e=Math.max(i.columnFiles,1),t=e*o,n=Math.ceil(r/e),c=Math.max(1,Math.ceil(n/a)),p=Math.min(Math.floor(l/2),c-1),m=l%2,h=p*(a*s+G),g=t*.5-m*t*.5;return u===0?{x:g+(m===0?.75:-.5*o),z:m===0?h:h-.62,turn:0,rank:0}:{x:g-d*t*.5-f*o,z:h+(a-1)*s+.65,turn:0,rank:a}}if(e===`march`){let e=Math.ceil(r/8)*Math.max(s*2,1.3)/c;return{x:(u===0||u===3?1:-1)*(3.5*Math.max(o,.7)+1.1),z:l*e+(u===0?.4:u/6*e),turn:0,rank:0}}return null}function je(e,t,n){if(e===`line`)return Math.max(n.ranks,1)*n.rankSpacing;if(e===`column`){let e=Math.ceil(t/Math.max(n.columnFiles,1));return e*n.rankSpacing+Math.floor(e/Math.max(n.ranks,1))*G}return e===`march`?Math.ceil(t/8)*Math.max(n.rankSpacing*2,1.3):e===`team`?U[1]+1.5:8}var Me={line:0,column:1,square:2,open:3,march:4,crew:5,team:6,escort:7},Ne={halt:0,march:1,quick:2,charge:3,fire:4,crew:5,order:6,skirmish:7},K=8,Pe=110,Fe=260,Ie=2800,Le=26,Re=95,q=3,J=8,Y=2.5,ze=105.5,Be=300,X=`
uniform sampler2D uUnits;
uniform sampler2D uHeight;
uniform vec4 uHRect;
uniform float uCurve;
uniform float uTime;
vec4 U(int col, int row) { return texelFetch(uUnits, ivec2(col, row), 0); }
float slotKind(vec4 s) { return mod(s.w + 0.01, 10.0) - 0.01; }
float slotCode(vec4 s) { return floor(s.w / 10.0 + 0.01); }
float hash11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
vec3 rx(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z); }
vec3 ry(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x - s * v.z, v.y, s * v.x + c * v.z); }
vec3 rz(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x - s * v.y, s * v.x + c * v.y, v.z); }
vec2 r2(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
const float PI = 3.14159265;
float wrapA(float a) { return a - 6.2831853 * floor((a + PI) / 6.2831853); }
float mixA(float a, float b, float t) { return a + wrapA(b - a) * t; }
float hAt(ivec2 c) { return texelFetch(uHeight, c, 0).r; }
float ground(vec2 xz) {
 vec2 size = vec2(textureSize(uHeight, 0));
 vec2 g = clamp((xz - uHRect.xy) / uHRect.zw, vec2(0.0), size - 1.001);
 vec2 i = floor(g), f = g - i;
 ivec2 c = ivec2(i);
 float h00 = hAt(c), h10 = hAt(c + ivec2(1, 0)), h01 = hAt(c + ivec2(0, 1)), h11 = hAt(c + ivec2(1, 1));
 float h = f.x + f.y < 1.0 ? h00 + (h10 - h00) * f.x + (h01 - h00) * f.y : h11 + (h01 - h11) * (1.0 - f.x) + (h10 - h11) * (1.0 - f.y);
 return h - uCurve * dot(xz, xz);
}
vec4 slot(float form, float n, float seed, float alive, vec4 g, vec4 h) {
 float R = max(g.y, 1.0), sf = g.z, sr = g.w;
 float j1 = hash11(seed * 91.7) - 0.5, j2 = hash11(seed * 37.3) - 0.5;
 if (form < 0.5) {
 float F = ceil(alive / R), f = floor(n / R), r = mod(n, R);
 return vec4((f - (F - 1.0) * 0.5) * sf + j1 * 0.14, r * sr + j2 * 0.13, 0.0, r);
 }
 if (form < 1.5) {
 float cf = max(h.x, 1.0), f = mod(n, cf), r = floor(n / cf);
 return vec4((f - (cf - 1.0) * 0.5) * sf + j1 * 0.15, r * sr + floor(r / R) * 1.95 + j2 * 0.14, 0.0, mod(r, R));
 }
 if (form < 2.5) {
 float per = ceil(h.z / 4.0);
 float face = floor(n / per), k = n - face * per;
 float deep = max(R, 2.0), along = ceil(per / deep);
 float a = mod(k, along), r = floor(k / along);
 float half_ = along * sf * 0.5;
 vec3 p = vec3(a * sf - half_ + sf * 0.5 + j1 * 0.05, 0.0, -half_ - sf * 0.5 + r * sr + j2 * 0.05);
 p = ry(p, face * 1.5707963);
 return vec4(p.x, p.z, face * 1.5707963, r);
 }
 if (form < 3.5) {
 float k = sf / 0.62, pr = floor(n / 2.0), m = mod(n, 2.0), Pn = ceil(alive / 2.0);
 return vec4((pr - (Pn - 1.0) * 0.5) * 9.0 * k + (m - 0.5) * 1.3 * k + j1 * 2.5 * k, mod(pr, 2.0) * 6.0 * k + j2 * 3.0 * k, j1 * 0.4, m);
 }
 if (form < 4.5) {
 float f = mod(n, 8.0), r = floor(n / 8.0);
 return vec4((f - 3.5) * max(sf, 0.7) + j1 * 0.22, r * max(sr * 2.0, 1.3) + j2 * 0.3, j1 * 0.12, r);
 }
 if (form > 5.5 && form < 6.5) {
 float gi = floor(n / 4.0), k = mod(n, 4.0), pr = floor(k / 2.0), sd = mod(k, 2.0);
 float gx = (gi - (g.x - 1.0) * 0.5) * sf;
 return vec4(gx + (sd < 0.5 ? 0.62 : -0.62) + j1 * 0.04, (pr < 0.5 ? ${U[0].toFixed(2)} : ${U[1].toFixed(2)}) + j2 * 0.06, PI + j1 * 0.04, 0.0);
 }
 float crew = max(h.y, 1.0);
 float gi = floor(n / crew), m = mod(n, crew);
 float gx = (gi - (g.x - 1.0) * 0.5) * sf;
 if (form > 6.5) {
 return vec4(gx + (mod(m, 2.0) < 0.5 ? -1.55 : 1.55) + j1 * 0.25, -0.6 - floor(m / 2.0) * 1.5 + j2 * 0.3, j1 * 0.1, 0.0);
 }
 vec2 o = m < 0.5 ? vec2(-0.85, -2.3) : m < 1.5 ? vec2(0.85, -2.3) : m < 2.5 ? vec2(-1.15, 0.3) : m < 3.5 ? vec2(1.15, 0.3)
 : m < 4.5 ? vec2(0.0, 3.3) : m < 5.5 ? vec2(-1.3, 3.1) : m < 6.5 ? vec2(1.3, 3.1) : vec2(mod(m, 2.0) < 0.5 ? -1.45 : 1.45, ${H.toFixed(2)} - 0.6 + floor((m - 7.0) / 2.0) * 0.9);
 return vec4(gx + o.x + j1 * 0.2, o.y + j2 * 0.2, 0.0, 0.0);
}
vec4 oslot(float form, float k, float K, float alive, vec4 g, vec4 h) {
 float R = max(g.y, 1.0), sf = g.z, sr = g.w;
 float C = max(1.0, floor(K / 6.0 + 0.01)), c = min(floor(k / 6.0), C - 1.0), role = k - 6.0 * floor(k / 6.0);
 float along = role < 0.5 ? 0.0 : role < 1.5 ? 0.75 : role < 2.5 ? 0.25 : role < 3.5 ? 0.5 : role < 4.5 ? 1.0 : 0.5;
 float inward = role < 2.5 ? 0.0 : role < 3.5 ? 0.5 : -0.5;
 if (form < 0.5) {
 float W = ceil(alive / R) * sf, Wc = W / C, xr = W * 0.5 - c * Wc;
 return role < 0.5 ? vec4(xr - 0.5 * sf, -0.62, 0.0, 0.0) : vec4(xr - along * Wc - inward * sf, (R - 1.0) * sr + 1.3, 0.0, R);
 }
 if (form < 1.5) {
 float cf = max(h.x, 1.0), W = cf * sf, rows = ceil(alive / cf), divs = max(1.0, ceil(rows / R));
 float dv = min(floor(c / 2.0), divs - 1.0), halfc = c - 2.0 * floor(c / 2.0);
 float z0 = dv * (R * sr + 1.95), xr = W * 0.5 - halfc * W * 0.5;
 return role < 0.5 ? vec4(xr + (halfc < 0.5 ? 0.75 : -0.5 * sf), halfc < 0.5 ? z0 : z0 - 0.62, 0.0, 0.0) : vec4(xr - along * W * 0.5 - inward * sf, z0 + (R - 1.0) * sr + 0.65, 0.0, R);
 }
 if (form > 3.5 && form < 4.5) {
 float rows = ceil(alive / 8.0), dz = max(sr * 2.0, 1.3), len = rows * dz / C;
 return vec4((role < 0.5 || role > 2.5 && role < 3.5 ? 1.0 : -1.0) * (3.5 * max(sf, 0.7) + 1.1), c * len + (role < 0.5 ? 0.4 : (role / 6.0) * len), 0.0, 0.0);
 }
 return vec4(0.0, 0.0, 0.0, -1.0);
}
vec2 spot(float seed, float k) { return vec2(hash11(seed * 13.7 + k * 7.31) - 0.5, hash11(seed * 5.9 + k * 3.17) - 0.5) * vec2(7.0, 6.0); }
bool place(vec4 aSlot, out vec3 at, out float yaw, out float rank, out float own, out float moving) {
 int row = int(aSlot.x + 0.5);
 vec4 u0 = U(0, row), u1 = U(1, row), u2 = U(2, row), u3 = U(3, row), u4 = U(4, row), u5 = U(5, row), u6 = U(6, row);
 float n = aSlot.y, seed = aSlot.z;
 own = 0.0; moving = 0.0;
 bool off = slotKind(aSlot) > 2.5;
 if (off ? -n - 1.0 > u6.y - 0.5 || u3.z < 0.5 : n > u3.z - 0.5) return false;
 vec4 a = off ? oslot(u0.w, -n - 1.0, u6.y, u3.z, u1, u4) : slot(u0.w, n, seed, u3.z, u1, u4);
 if (a.w < -0.5) return false;
 vec2 pa = r2(a.xy, u0.z);
 float ya = u0.z + a.z;
 vec2 p = pa;
 yaw = ya; rank = a.w;
 if (u3.y > 0.0) {
 vec4 b = off ? oslot(u3.x, -n - 1.0, u6.y, u3.z, u1, u4) : slot(u3.x, n, seed, u3.z, u1, u4);
 if (b.w < -0.5) return false;
 vec2 pb = u5.yz + r2(b.xy, u5.x);
 float yb = u5.x + b.z;
 vec2 d = pb - pa;
 float L = length(d), T = max(u5.w, 1.0), tau = u3.y * T;
 float delay = hash11(seed * 19.3) * min(20.0, 0.25 * T);
 float v = max(0.85, L / max(1.0, T - delay - 4.0));
 float pr = L < 0.05 ? u3.y : clamp((tau - delay) * v / L, 0.0, 1.0);
 p = mix(pa, pb, pr);
 own = pr * L;
 moving = pr > 0.0 && pr < 1.0 && L > 0.3 ? 1.0 : 0.0;
 if (L > 1.4) {
 float yd = atan(d.x, -d.y);
 yaw = own < 0.7 ? mixA(ya, yd, own / 0.7) : L - own < 0.7 ? mixA(yd, yb, 1.0 - (L - own) / 0.7) : yd;
 } else yaw = mixA(ya, yb, pr);
 if (pr > 0.5) rank = b.w;
 }
 if (u2.x > 6.5 && u6.x > 1.0) {
 float P = u6.x, t = uTime + hash11(seed * 4.7) * P, k = floor(t / P), c = t - k * P;
 vec2 s0 = spot(seed, k), s1 = spot(seed, k + 1.0);
 float w = clamp((c - (P - 6.0)) / 5.0, 0.0, 1.0), e = w * w * (3.0 - 2.0 * w);
 vec2 sd = r2(s1 - s0, yaw);
 p += r2(mix(s0, s1, e), yaw);
 float L = length(s1 - s0);
 own += e * L + k * 4.6;
 if (w > 0.0 && w < 1.0) { moving = 1.0; float yd = atan(sd.x, -sd.y); yaw = mixA(yaw, yd, min(1.0, min(w, 1.0 - w) * 8.0)); }
 }
 vec2 xz = u0.xy + p;
 at = vec3(xz.x, ground(xz), xz.y);
 yaw += (hash11(seed * 13.1) - 0.5) * 0.05;
 return true;
}
/* two bones from a joint h to reach a target t, in the leg's plane (y up, z back; a positive turn swings the limb forward):
 the upper bone's turn from straight down, and the lower's from straight down; \`hock\` bends the joint backwards (a horse's
   hind leg), else forwards (a man's knee, a horse's knee) */
vec2 ik2(vec2 h, vec2 t, float L1, float L2, bool hock) {
  vec2 d = t - h;
  float D = clamp(length(d), abs(L1 - L2) + 1e-3, L1 + L2 - 1e-4);
  float phi = atan(-d.y, -d.x);
  float b = PI - acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2.0 * L1 * L2), -1.0, 1.0));
  float psi = acos(clamp((L1 * L1 + D * D - L2 * L2) / (2.0 * L1 * D), -1.0, 1.0));
  return hock ? vec2(phi - psi, phi - psi + b) : vec2(phi + psi, phi + psi - b);
}
/* a foot in its stride: s in 0..1 of the cycle, beta the share of the cycle on the ground, d the way the foot travels under
   the body while it bears, lift its height in the swing: (z under the hip, height) — planted, it slides back exactly as fast as
   the body goes forward */
vec2 foot(float s, float beta, float d, float lift) {
  if (s < beta) return vec2(-0.5 * d + (s / beta) * d, 0.0);
  float u = (s - beta) / (1.0 - beta), e = u * u * (3.0 - 2.0 * u);
  return vec2(0.5 * d - e * d, lift * sin(PI * u));
}
`,Ve=`
uniform vec3 uEye;
uniform vec4 uCuts;
varying float vFade;
varying float vFadeMode;
void fadeOf(vec4 s, vec3 at) {
 float code = slotCode(s);
 vFade = 0.0; vFadeMode = 0.0;
 float close = length(at + vec3(0.0, 1.0, 0.0) - uEye);
 if (close < 1.6 && code < 0.5) { vFade = 1.0 - smoothstep(0.7, 1.6, close); vFadeMode = 1.0; return; }
 if (code < 0.5) return;
 bool hero = code < 2.5;
 float T = hero ? uCuts.x : uCuts.z, W = hero ? uCuts.y : uCuts.w;
 vFade = smoothstep(T - W, T + W, length(at - uEye));
 vFadeMode = mod(code, 2.0) > 0.5 ? 1.0 : 2.0;
}
`,He=`
${X}
${Ve}
attribute float bone;
attribute float part;
attribute vec4 aSlot;
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
varying float vTone;
void limb(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rx(p - pivot, a) + pivot; n = rx(n, a); }
void limbZ(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rz(p - pivot, a) + pivot; n = rz(n, a); }
void limbY(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = ry(p - pivot, a) + pivot; n = ry(n, a); }
void main() {
 vec3 at; float yaw; float rank; float own; float walking;
 if (!place(aSlot, at, yaw, rank, own, walking)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 int row = int(aSlot.x + 0.5);
 vec4 u2 = U(2, row), u3 = U(3, row), u4 = U(4, row), u6 = U(6, row);
 float gait = u2.x, seed = aSlot.z;
 int b = int(bone + 0.5);
 float tall = 0.95 + 0.09 * hash11(seed * 23.7);
 vec3 p = position, n = normal;
 bool unitWalks = gait > 0.5 && gait < 3.5;
 bool run = gait > 2.5 && gait < 3.5;
 bool goes = unitWalks || walking > 0.5;
 float step = max(u2.z, 0.3);
 float dist = (unitWalks ? u2.y : 0.0) + own;
 float lag = u4.w > 0.5 || !unitWalks ? hash11(seed * 5.3) : hash11(seed * 5.3) * 0.03;
 float ph = dist / (2.0 * step) + lag;
 float beta = run ? 0.38 : 0.62, lift = run ? 0.2 : 0.09;
 float d = beta * 2.0 * step;
 vec2 fL = goes ? foot(fract(ph), beta, d, lift) : vec2(0.0);
 vec2 fR = goes ? foot(fract(ph + 0.5), beta, d, lift) : vec2(0.0);
 float idle = gait > 5.5 && gait < 6.5 ? 1.0 : 0.0;
 float shift = idle * (hash11(seed * 8.1) - 0.5) * 0.16;
 if (!goes) { fL = vec2(-max(0.0, shift), 0.0); fR = vec2(-max(0.0, -shift), 0.0); }
 float L1 = ${A.hipL[1]-A.kneeL[1]}, L2 = ${A.kneeL[1]-A.ankleL[1]}, reach = (L1 + L2) * 0.985;
 float hipY = ${A.hipL[1]};
 if (goes) {
 float hL = fL.y < 1e-4 ? sqrt(max(0.0, reach * reach - fL.x * fL.x)) : 9.0, hR = fR.y < 1e-4 ? sqrt(max(0.0, reach * reach - fR.x * fR.x)) : 9.0;
 float h = min(hL, hR);
 hipY = ${A.ankleL[1]} + (h > 8.0 ? reach * 0.995 : h);
 } else hipY = ${A.ankleL[1]} + reach;
 float bob = hipY - ${A.hipL[1]};
 float lean = run ? 0.28 : goes ? 0.05 : (hash11(seed * 29.1) - 0.5) * 0.06;
 if (!goes) yaw += (hash11(seed * 41.3) - 0.5) * 0.1;
 float breath = sin(uTime * (1.25 + 0.5 * hash11(seed * 17.7)) + seed * 31.0) * (goes ? 0.4 : 1.0);
 float carry = hash11(seed * 2.9);
 float mp = run ? 1.0 : gait > 5.5 && gait < 6.5 ? 4.0 : gait > 4.5 && gait < 5.5 ? 5.0 : 0.0;
 if (u4.w > 0.5 && unitWalks && !run) mp = carry < 0.55 ? 0.0 : carry < 0.85 ? 6.0 : 7.0;
 float flash = 0.0, ram = 0.0;
 if (gait > 3.5 && gait < 4.5) {
 float tau = uTime - u3.w - hash11(seed * 3.1) * 0.35 - rank * 0.08;
 if (tau < 0.0 || tau > 17.0) mp = 0.0;
 else if (tau < 2.4) { mp = 2.0; flash = smoothstep(1.2, 1.24, tau) * (1.0 - smoothstep(1.24, 1.36, tau)); }
 else { mp = 3.0; ram = sin(tau * 3.4); }
 }
 if (gait > 6.5) {
 float P = max(u6.x, 10.0), c = mod(uTime + hash11(seed * 4.7) * P, P);
 if (walking > 0.5) mp = 7.0;
 else if (c < 2.4) { mp = 2.0; flash = smoothstep(1.2, 1.24, c) * (1.0 - smoothstep(1.24, 1.36, c)); }
 else if (c < 20.0) { mp = 3.0; ram = sin(c * 3.4); }
 else mp = carry < 0.5 ? 0.0 : 6.0;
 }
 if (slotKind(aSlot) > 3.5 && !run) { mp = 6.0; flash = 0.0; ram = 0.0; }
 float work = gait > 4.5 && gait < 5.5 ? sin((uTime - u3.w) * 2.2 + seed * 6.0) : 0.0;
 for (int side = 0; side < 2; side++) {
 bool left = side == 0;
 if (!(b == (left ? ${O.thighL} : ${O.thighR}) || b == (left ? ${O.shinL} : ${O.shinR}) || b == (left ? ${O.footL} : ${O.footR}))) continue;
 vec2 f = left ? fL : fR;
 vec2 a = ik2(vec2(hipY, 0.0), vec2(${A.ankleL[1]} + f.y, f.x), L1, L2, false);
 float x = left ? ${A.hipL[0]} : ${A.hipR[0]};
 vec3 hip = vec3(x, ${A.hipL[1]}, 0.0), knee = vec3(x, ${A.kneeL[1]}, 0.0), ankle = vec3(x, ${A.ankleL[1]}, 0.0);
 if (b == (left ? ${O.footL} : ${O.footR})) {
 float s = fract(left ? ph : ph + 0.5), u = goes && s >= beta ? (s - beta) / (1.0 - beta) : 0.0;
 limb(p, n, ankle, -a.y + (goes ? -0.5 * sin(PI * u) * (1.0 - u) : 0.0));
 }
 if (b != (left ? ${O.thighL} : ${O.thighR})) limb(p, n, knee, a.y - a.x);
 limb(p, n, hip, a.x);
 p.y += bob;
 }
 float swing = goes ? (fR.x - fL.x) / max(d, 0.1) : 0.0;
 float uL = 0.0, fLa = 0.15, uR = -swing * 0.45, fRa = 0.2 + abs(swing) * 0.2, abR = 0.0, abL = 0.0;
 if (mp > 0.5 && mp < 1.5) { uL = 0.8; fLa = 0.45; uR = -0.3; fRa = 0.6; }
 else if (mp > 1.5 && mp < 2.5) { uL = 1.32; fLa = 0.2; uR = 1.05; fRa = 0.85; abR = 0.5; }
 else if (mp > 2.5 && mp < 3.5) { uL = 0.55; fLa = 0.65; uR = 0.75; fRa = 0.95 + 0.45 * ram; }
 else if (mp > 3.5 && mp < 4.5) { uL = -swing * 0.3; fLa = 0.12; uR = 0.06; fRa = 0.18; }
 else if (mp > 4.5 && mp < 5.5) { uL = 0.75 + work * 0.25; fLa = 0.6; uR = 0.75 - work * 0.25; fRa = 0.6; }
 else if (mp > 5.5 && mp < 6.5) { uL = -swing * 0.4; fLa = 0.15; uR = 0.35; fRa = 1.05; abR = 0.08; }
 else if (mp > 6.5) { uL = -swing * 0.4; fLa = 0.2; uR = 0.02; fRa = 0.3; }
 else { uL = 0.03 - swing * 0.05; fLa = 0.22; }
 bool off = slotKind(aSlot) > 2.5 && slotKind(aSlot) < 3.5;
 float sw = 0.36;
 if (off) {
 abR = 0.0; abL = 0.0; uL = 0.06 - swing * 0.15; fLa = 0.4;
 if (run) { uR = 2.05 + 0.12 * sin(ph * 6.2831853); fRa = 0.25; sw = uR + fRa - PI; } else { uR = 0.2; fRa = 1.25; }
 flash = 0.0;
 }
 if (b == ${O.foreArmL}) limb(p, n, vec3(${A.elbowL[0]}, ${A.elbowL[1]}, 0.0), fLa);
 if (b == ${O.upperArmL} || b == ${O.foreArmL}) { limb(p, n, vec3(${A.shoulderL[0]}, ${A.shoulderL[1]}, 0.0), uL); if (abL != 0.0) limbZ(p, n, vec3(${A.shoulderL[0]}, ${A.shoulderL[1]}, 0.0), abL); }
 if (b == ${O.foreArmR}) limb(p, n, vec3(${A.elbowR[0]}, ${A.elbowR[1]}, 0.0), fRa);
 if (b == ${O.upperArmR} || b == ${O.foreArmR}) { limb(p, n, vec3(${A.shoulderR[0]}, ${A.shoulderR[1]}, 0.0), uR); if (abR != 0.0) limbZ(p, n, vec3(${A.shoulderR[0]}, ${A.shoulderR[1]}, 0.0), abR); }
 if (b == ${O.musket} && off) {
 vec3 e = vec3(${A.elbowR[0]}, ${A.elbowR[1]}, 0.0), sh = vec3(${A.shoulderR[0]}, ${A.shoulderR[1]}, 0.0);
 vec3 hand = rx(rx(vec3(${A.elbowR[0]}, 0.83, -0.035) - e, fRa) + e - sh, uR) + sh;
 p = rx(p, sw) + hand; n = rx(n, sw);
 } else if (b == ${O.musket}) {
 if (mp > 4.5 && mp < 5.5) { p *= 0.0; }
 else {
 bool fl = part > ${k.flash-.5} && part < ${k.flash+.5};
 if (fl) p = vec3(0.0, 1.5, -0.036) + (p - vec3(0.0, 1.5, -0.036)) * vec3(1.4, 2.6, 1.4) * flash;
 vec3 t; float a; float r = 0.0;
 if (mp < 0.5) { a = 0.16 + (hash11(seed * 7.7) - 0.5) * 0.07; t = vec3(-0.25, 0.8, -0.04); r = -0.08 + (hash11(seed * 8.8) - 0.5) * 0.05; }
 else if (mp < 1.5) { a = -1.33; t = vec3(0.15, 1.0, 0.28); }
 else if (mp < 2.5) { a = -1.53; t = vec3(0.17, 1.42, 0.17); }
 else if (mp < 3.5) { a = -0.12; t = vec3(0.03, 0.02, -0.42); }
 else if (mp < 4.5) { a = 0.04 + (hash11(seed * 6.6) - 0.5) * 0.12; t = vec3(0.27, 0.02, -0.06); }
 else if (mp < 6.5) { a = 0.62; t = vec3(0.21, 0.98, -0.22); r = 0.1; }
 else { a = 0.08; t = vec3(0.3, 0.5, 0.06); r = -0.06; }
 p = rz(rx(p, a), r) + t; n = rz(rx(n, a), r);
 }
 }
 if (b == ${O.rammer}) {
 float crewN = max(U(4, row).y, 1.0);
 if (!(gait > 4.5 && gait < 5.5) || mod(aSlot.y, crewN) > 0.5) p *= 0.0;
 else { float a = 0.25 + 0.35 * max(0.0, work); p = rx(p, -a) + vec3(0.34, 0.15, -0.05); n = rx(n, -a); }
 }
 if (b == ${O.tails}) limb(p, n, vec3(0.0, 0.98, 0.1), 0.1 * swing + (run ? 0.25 : 0.0));
 if (b == ${O.head}) limbY(p, n, vec3(0.0, 1.47, 0.0), idle * (hash11(seed * 9.9) - 0.5) * 0.7 * sin(uTime * (0.05 + 0.05 * hash11(seed * 3.3)) + seed * 40.0));
 bool upper = b == ${O.torso} || b == ${O.head} || b == ${O.tails} || (b >= ${O.upperArmL} && b <= ${O.musket});
 if (upper || b == ${O.root}) {
 if (upper) {
 if (b == ${O.torso} && p.y > 1.05) p.z *= 1.0 + 0.018 * breath * smoothstep(1.05, 1.3, p.y);
 p.y += 0.0035 * breath * smoothstep(1.0, 1.4, p.y);
 p = rx(p - vec3(0.0, 0.95, 0.0), -lean) + vec3(0.0, 0.95, 0.0); n = rx(n, -lean);
 }
 p.y += bob;
 p.x += shift * 0.25 * (p.y > 0.8 ? 1.0 : 0.0);
 }
 p *= tall;
 vec3 w = ry(p, yaw) + at;
 vN = ry(n, yaw);
 vW = w;
 vPart = part;
 vRow = u2.w;
 vFlash = flash;
 vTone = 0.9 + 0.2 * hash11(seed * 31.7);
 fadeOf(aSlot, at);
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,Ue=`
${X}
${Ve}
attribute float bone;
attribute float part;
attribute vec4 aSlot;
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
varying float vTone;
void limb(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rx(p - pivot, a) + pivot; n = rx(n, a); }
void main() {
 vec3 at; float yaw; float rank; float own; float walking;
 if (!place(aSlot, at, yaw, rank, own, walking)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 int row = int(aSlot.x + 0.5);
 vec4 u2 = U(2, row);
 float gait = u2.x, seed = aSlot.z;
 int b = int(bone + 0.5);
 vec3 p = position, n = normal;
 bool team = abs(U(0, row).w - 6.0) < 0.5;
 if (team && mod(aSlot.y, 2.0) > 0.5 && (b == ${O.seat} || b == ${O.torso} || b == ${O.head} || (b >= ${O.upperArmL} && b <= ${O.musket}))) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 bool goes = (gait > 0.5 && gait < 3.5) || walking > 0.5;
 float g = walking > 0.5 && gait < 0.5 ? 1.0 : gait;
 float beta = g < 1.5 ? 0.62 : g < 2.5 ? 0.45 : g < 3.5 ? 0.3 : 0.6;
 float lift = g < 1.5 ? 0.12 : g < 2.5 ? 0.2 : 0.3;
 vec4 off = g < 1.5 ? vec4(0.25, 0.75, 0.0, 0.5) : g < 2.5 ? vec4(0.0, 0.5, 0.5, 0.0) : vec4(0.4, 0.52, 0.0, 0.12);
 float stride = max(u2.z, 0.8);
 float ph = ((gait > 0.5 && gait < 3.5 ? u2.y : 0.0) + own) / stride + hash11(seed * 7.7) * (g > 2.5 ? 0.18 : 0.08);
 float d = beta * stride;
 float pitch = goes && g > 2.5 ? 0.055 * sin(6.2831853 * (ph - 0.15)) : 0.0;
 float bob = goes ? (g > 2.5 ? 0.05 * sin(6.2831853 * (ph - 0.35)) : g > 1.5 ? 0.03 * abs(sin(6.2831853 * ph)) : 0.012 * sin(12.566 * ph)) : 0.0;
 float nod = goes ? (g < 1.5 ? 0.06 * sin(12.566 * ph) : g > 2.5 ? 0.09 * sin(6.2831853 * (ph + 0.1)) : 0.02 * sin(12.566 * ph)) : 0.04 * sin(uTime * 0.3 + seed * 20.0) - 0.03;
 vec3 piv = vec3(0.0, 1.25, 0.0);
 if (b >= ${O.legFL} && b <= ${O.legHRlow} || b >= ${O.hoofFL} && b <= ${O.hoofHR}) {
 int leg = b >= ${O.hoofFL} ? b - ${O.hoofFL} : (b - ${O.legFL}) / 2;
 bool low = b < ${O.hoofFL} && ((b - ${O.legFL}) - leg * 2) == 1, hoof = b >= ${O.hoofFL};
 bool fore = leg < 2;
 float o = leg == 0 ? off.x : leg == 1 ? off.y : leg == 2 ? off.z : off.w;
 float s = fract(ph - o);
 vec2 f = goes ? foot(s, beta, d, lift) : vec2(0.0);
 float zr = fore ? ${j.fore.z} : ${j.hind.z}, top = fore ? ${j.fore.top} : ${j.hind.top}, knee = fore ? ${j.fore.knee} : ${j.hind.knee};
 float kz = fore ? zr : zr + ${j.hind.hockBack};
 vec3 P0 = vec3(0.0, top, zr), K0 = vec3(0.0, knee, kz), F0 = vec3(0.0, 0.0, zr - 0.02);
 vec3 P1 = rx(P0 - piv, pitch) + piv + vec3(0.0, bob, 0.0);
 float L1 = length(K0.yz - P0.yz), L2 = length(F0.yz - K0.yz);
 vec2 a = ik2(P1.yz, vec2(f.y, zr - 0.02 + f.x), L1, L2, !fore);
 float restU = atan(-(K0.z - P0.z), -(K0.y - P0.y)), restL = atan(-(F0.z - K0.z), -(F0.y - K0.y));
 float tu = a.x - restU, tl = a.y - restL;
 if (hoof) {
 float u = goes && s >= beta ? (s - beta) / (1.0 - beta) : 0.0;
 limb(p, n, vec3(0.0, ${j.fore.fetlock}, zr), -tl + (fore ? -1.0 : 0.6) * sin(PI * u) * 0.9);
 }
 if (low || hoof) limb(p, n, K0, tl - tu);
 limb(p, n, P0, tu);
 p += P1 - P0;
 } else {
 if (b == ${O.hhead}) limb(p, n, vec3(0.0, 1.88, -0.98), nod * 0.6);
 if (b == ${O.neck} || b == ${O.hhead}) limb(p, n, vec3(0.0, 1.38, -0.6), nod);
 if (b == ${O.tail}) limb(p, n, vec3(0.0, 1.36, 0.86), -0.35 * (g > 1.5 && goes ? 1.0 : 0.2) + 0.08 * sin(uTime * 0.8 + seed * 9.0));
 float charge = goes && g > 2.5 ? 1.0 : 0.0;
 if (b == ${O.foreArmR}) limb(p, n, vec3(0.22, 1.88, 0.05), 0.9 + charge * 0.4);
 if (b == ${O.upperArmR} || b == ${O.foreArmR}) limb(p, n, vec3(0.2, 2.15, 0.05), 0.3 + charge * 1.0);
 if (b == ${O.foreArmL}) limb(p, n, vec3(-0.22, 1.88, 0.05), 1.15);
 if (b == ${O.upperArmL} || b == ${O.foreArmL}) limb(p, n, vec3(-0.2, 2.15, 0.05), 0.35);
 if (b == ${O.musket}) {
 float a = charge > 0.5 ? -1.4 : -0.12;
 vec3 t = charge > 0.5 ? vec3(0.27, 2.0, -0.42) : vec3(0.27, 1.66, -0.3);
 p = rx(p, a) + t; n = rx(n, a);
 }
 if (b == ${O.torso} || b == ${O.head} || (b >= ${O.upperArmL} && b <= ${O.musket})) { p = rx(p - vec3(0.0, 1.7, 0.05), -0.16 * charge) + vec3(0.0, 1.7, 0.05); n = rx(n, -0.16 * charge); }
 p = rx(p - piv, pitch) + piv; n = rx(n, pitch);
 p.y += bob;
 }
 vec3 w = ry(p, yaw) + at;
 vN = ry(n, yaw);
 vW = w;
 vPart = part;
 vRow = u2.w;
 vFlash = 0.0;
 vTone = 0.85 + 0.3 * hash11(seed * 31.7);
 fadeOf(aSlot, at);
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,We=`
${X}
varying float vFade;
varying float vFadeMode;
attribute float bone;
attribute float part;
attribute vec4 aSlot;
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
varying float vTone;
void main() {
 vec3 at; float yaw; float rank; float own; float walking;
 if (!place(aSlot, at, yaw, rank, own, walking)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 int row = int(aSlot.x + 0.5);
 vec4 u2 = U(2, row), u3 = U(3, row);
 int b = int(bone + 0.5);
 vec3 p = position, n = normal;
 float tau = uTime - u3.w - hash11(aSlot.z * 2.3) * 3.0;
 float firing = u2.x > 3.5 && u2.x < 4.5 && tau >= 0.0 ? 1.0 : 0.0;
 float flash = firing * (1.0 - smoothstep(0.0, 0.16, tau));
 float back = firing * (tau < 0.5 ? 1.15 * (1.0 - exp(-tau * 14.0)) : 1.15 * (1.0 - smoothstep(6.0, 11.0, tau)));
 if (part > ${k.flash-.5} && part < ${k.flash+.5}) p = vec3(0.0, 1.05, -1.55) + (p - vec3(0.0, 1.05, -1.55)) * flash * 1.6;
 float dir = U(4, row).w > 0.5 ? -1.0 : 1.0, went = (u2.x > 0.5 && u2.x < 3.5 ? u2.y : 0.0) + own;
 if (b == ${O.lwheel}) { float a = -dir * went / 0.62; vec3 c = vec3(p.x < 0.0 ? -0.68 : 0.68, 0.62, ${H.toFixed(2)}); vec3 q = p - c; p = c + vec3(q.x, cos(a) * q.y - sin(a) * q.z, sin(a) * q.y + cos(a) * q.z); n = vec3(n.x, cos(a) * n.y - sin(a) * n.z, sin(a) * n.y + cos(a) * n.z); }
 if (b == ${O.wheel}) { float a = (back - dir * went) / 0.7; vec3 c = vec3(p.x < 0.0 ? -0.72 : 0.72, 0.7, 0.0); vec3 q = p - c; p = c + vec3(q.x, cos(a) * q.y - sin(a) * q.z, sin(a) * q.y + cos(a) * q.z); n = vec3(n.x, cos(a) * n.y - sin(a) * n.z, sin(a) * n.y + cos(a) * n.z); }
 if (position.z < 4.5) p.z += back;
 vec3 w = ry(p, yaw) + at;
 vN = ry(n, yaw);
 vW = w;
 vPart = part;
 vRow = u2.w;
 vFlash = flash;
 vTone = 1.0;
 vFade = 0.0; vFadeMode = 0.0;
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,Ge=`
${X}
varying float vFade;
varying float vFadeMode;
attribute float bone;
attribute float part;
attribute vec4 aBody; 
attribute vec4 aWho; 
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
varying float vTone;
void main() {
 float age = uTime - aBody.w;
 if (age < 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 int b = int(bone + 0.5);
 vec3 p = position, n = normal;
 float seed = aWho.z, k = min(1.0, age / 0.75);
 float fall = k * k;
 if (aWho.w > 0.5) {
 float sgn = aWho.y > 0.5 ? 1.0 : -1.0, a = sgn * 1.5707963 * fall;
 p = rz(p, a); n = rz(n, a);
 p.y += 0.3 * fall; p.x += sgn * 0.0;
 } else {
 if (part > ${k.flash-.5} && part < ${k.flash+.5}) p *= 0.0;
 else if (b == ${O.musket}) { float dir = aWho.y > 0.5 ? -1.0 : 1.0; p = vec3(0.4 + p.x, 0.03 + p.z * 0.4, dir * (p.y - 0.25)); n = vec3(n.x, n.z, n.y); }
 else {
 float spread = (hash11(seed * 3.3) - 0.2) * fall;
 if (b == ${O.upperArmL} || b == ${O.foreArmL}) { p = rz(p - vec3(${A.shoulderL[0]}, ${A.shoulderL[1]}, 0.0), -spread * 1.4) + vec3(${A.shoulderL[0]}, ${A.shoulderL[1]}, 0.0); n = rz(n, -spread * 1.4); }
 if (b == ${O.upperArmR} || b == ${O.foreArmR}) { p = rz(p - vec3(${A.shoulderR[0]}, ${A.shoulderR[1]}, 0.0), spread * 1.1) + vec3(${A.shoulderR[0]}, ${A.shoulderR[1]}, 0.0); n = rz(n, spread * 1.1); }
 if (b == ${O.thighL} || b == ${O.shinL} || b == ${O.footL}) { p = rz(p - vec3(${A.hipL[0]}, ${A.hipL[1]}, 0.0), -0.15 * fall) + vec3(${A.hipL[0]}, ${A.hipL[1]}, 0.0); }
 float sgn = aWho.y > 0.5 ? -1.0 : 1.0, a = sgn * 1.5707963 * fall;
 p = rx(p, a); n = rx(n, a);
 p.y += (aWho.y > 0.5 ? 0.12 : 0.14) * fall;
 }
 }
 p *= 0.95 + 0.09 * hash11(seed * 23.7);
 vec3 w = ry(p, aBody.z);
 vec2 xz = aBody.xy + w.xz;
 w = vec3(xz.x, ground(aBody.xy) + w.y, xz.y);
 vN = ry(n, aBody.z);
 vW = w;
 vPart = part;
 vRow = aWho.x;
 vFlash = 0.0;
 vTone = 0.82 + 0.15 * hash11(seed * 31.7);
 vFade = 0.0; vFadeMode = 0.0;
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,Ke=`
uniform sampler2D uPalette;
uniform vec3 uSun;
uniform vec3 uSunColour;
uniform vec3 uSky;
uniform vec3 uGround;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
${D}
uniform sampler2D uShade;
uniform vec4 uHRect;
uniform float uShadeOn;
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
varying float vTone;
varying float vFade;
varying float vFadeMode;
float bayer4(vec2 p) {
 int x = int(mod(p.x, 4.0)), y = int(mod(p.y, 4.0)), i = x + y * 4;
 float m[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
 return (m[i] + 0.5) / 16.0;
}
float sunlit(vec2 xz) {
 if (uShadeOn < 0.5) return 1.0;
 vec2 size = vec2(textureSize(uShade, 0));
 return texture(uShade, ((xz - uHRect.xy) / uHRect.zw + 0.5) / size).r;
}
void main() {
 if (vFadeMode > 0.5) { float th = bayer4(gl_FragCoord.xy); if (vFadeMode < 1.5 ? th < vFade : th >= vFade) discard; }
 vec4 pc = texelFetch(uPalette, ivec2(int(vPart + 0.5), int(vRow + 0.5)), 0);
 vec3 base = pc.rgb;
 if (pc.a < 0.25) base = vec3(0.44, 0.42, 0.39);
 base *= vTone;
 vec3 n = normalize(vN);
 float sun = max(dot(n, uSun), 0.0);
 vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5);
 vec3 col = base * (amb * 1.05 + uSunColour * sun * 0.95 * sunlit(vW.xz) * sunShadow(vW + vN * 0.08));
 if (vPart > ${k.flash-.5} && vPart < ${k.flash+.5}) col = vec3(1.0, 0.78, 0.38) * 1.6;
 float d = length(vW - uEye);
 col = inAir(col, vW, d);
 gl_FragColor = vec4(col, 1.0);
}`,qe=`
${X}
attribute vec4 aSlot;
uniform float uSize;
varying vec2 vUv;
varying vec3 vW;
void main() {
 vec3 at; float yaw; float rank; float own; float walking;
 if (!place(aSlot, at, yaw, rank, own, walking)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 float cd = slotCode(aSlot);
 if (cd > 1.5 && cd < 2.5 || cd > 3.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 bool horse = slotKind(aSlot) > 0.5 && slotKind(aSlot) < 2.5;
 float k = horse ? 2.4 : 1.0;
 vec3 p = vec3(position.x * uSize * (horse ? 1.1 : 1.0), 0.0, position.y * uSize * 1.4 * k);
 vec3 w = ry(p, yaw) + at + vec3(0.0, 0.04, 0.0);
 vUv = position.xy;
 vW = w;
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,Je=`
varying vec2 vUv;
varying vec3 vW;
uniform float uOpacity;
uniform sampler2D uShade;
uniform vec4 uHRect;
uniform float uShadeOn;
void main() {
 float lit = 1.0;
 if (uShadeOn > 0.5) { vec2 size = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / size).r; }
 float r = length(vUv);
 gl_FragColor = vec4(0.05, 0.05, 0.04, uOpacity * (0.35 + 0.65 * lit) * (1.0 - smoothstep(0.35, 1.0, r)));
}`,Ye=`
${X}
attribute vec4 aSlot;
uniform vec3 uEye;
uniform vec4 uView; 
varying vec2 vUv; varying float vKind; varying float vRow; varying vec3 vW; varying float vCov; varying float vSide; varying float vPhase; varying float vGait; varying float vFlash; varying float vTone; varying float vPx;
void main() {
 vec3 at; float yaw; float rank; float own; float walking;
 if (!place(aSlot, at, yaw, rank, own, walking)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 int row = int(aSlot.x + 0.5);
 vec4 u2 = U(2, row), u3 = U(3, row);
 float kind = slotKind(aSlot);
 vec2 size = kind < 0.5 ? vec2(0.72, 1.9) : kind < 1.5 ? vec2(2.7, 2.6) : vec2(3.2, 1.5);
 size *= 0.95 + 0.09 * hash11(aSlot.z * 23.7);
 vec3 to = uEye - at; float d = max(length(to), 1.0);
 vec3 f = to / d;
 vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), f) + vec3(1e-5, 0.0, 0.0));
 float px = size.y * uView.x / d, pw = size.x * uView.x / d;
 float grow = max(1.0, 1.5 / max(px, 1e-3)), growW = max(grow, 1.1 / max(pw, 1e-3));
 vec3 p = at + right * position.x * size.x * growW + vec3(0.0, 1.0, 0.0) * position.y * size.y * grow;
 vCov = 1.0 / grow;
 vPx = px;
 vSide = abs(sin(atan(-f.x, f.z) - yaw));
 bool goes = (u2.x > 0.5 && u2.x < 3.5) || walking > 0.5;
 vGait = goes ? max(u2.x, 1.0) : u2.x;
 vPhase = ((u2.x > 0.5 && u2.x < 3.5 ? u2.y : 0.0) + own) / (kind > 0.5 ? max(u2.z, 0.8) : 2.0 * max(u2.z, 0.3)) + hash11(aSlot.z * 5.3) * (U(4, row).w > 0.5 ? 1.0 : 0.03);
 float tau = uTime - u3.w - hash11(aSlot.z * 3.1) * 0.35;
 vFlash = u2.x > 3.5 && u2.x < 4.5 ? smoothstep(1.2, 1.24, tau) * (1.0 - smoothstep(1.24, 1.5, tau)) : 0.0;
 vTone = 0.88 + 0.24 * hash11(aSlot.z * 31.7);
 vUv = position.xy; vKind = kind; vRow = u2.w; vW = p;
 gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`,Xe=`
uniform sampler2D uPalette;
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
${D}
uniform sampler2D uShade; uniform vec4 uHRect; uniform float uShadeOn;
varying vec2 vUv; varying float vKind; varying float vRow; varying vec3 vW; varying float vCov; varying float vSide; varying float vPhase; varying float vGait; varying float vFlash; varying float vTone; varying float vPx;
vec3 pal(int part, vec3 none) { vec4 c = texelFetch(uPalette, ivec2(part, int(vRow + 0.5)), 0); return c.a < 0.25 ? none : c.rgb; }
float box(vec2 p, vec2 c, vec2 h) { vec2 q = abs(p - c) - h; return max(q.x, q.y); }
float seg(vec2 p, vec2 a, vec2 b, float r) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - r; }
void main() {
 vec2 p = vec2(vUv.x, vUv.y);
 float d = 1.0; vec3 col = vec3(0.0);
 vec3 grey = vec3(0.62, 0.6, 0.57);
 if (vKind < 0.5 && vPx < 7.0) {
 float body = box(p, vec2(0.0, 0.5), vec2(0.42, 0.36)), top = box(p, vec2(0.0, 0.92), vec2(0.2, 0.08));
 d = min(body, top);
 col = p.y < 0.3 ? pal(4, grey) : p.y > 0.84 ? pal(5, vec3(0.14)) : pal(0, grey * 0.8);
 } else if (vKind < 0.5) {
 float walk = vGait > 0.5 && vGait < 3.5 ? sin(6.2831853 * vPhase) * 0.07 : 0.0;
 float legL = seg(p, vec2(-0.06, 0.47), vec2(-0.07 - walk, 0.02), 0.045), legR = seg(p, vec2(0.06, 0.47), vec2(0.07 + walk, 0.02), 0.045);
 float body = box(p, vec2(0.0, 0.62), vec2(0.15 + (p.y - 0.5) * 0.12, 0.17));
 float arms = min(seg(p, vec2(-0.2, 0.74), vec2(-0.22, 0.46), 0.04), seg(p, vec2(0.2, 0.74), vec2(0.22, 0.46), 0.04));
 float head = length((p - vec2(0.0, 0.835)) * vec2(1.0, 0.85)) - 0.058;
 float hat = box(p, vec2(0.0, 0.93), vec2(0.06, 0.055));
 float musket = seg(p, vec2(-0.22, 0.45), vec2(-0.26, 1.0), 0.016);
 d = min(min(min(legL, legR), min(body, arms)), min(min(head, hat), musket));
 col = pal(4, grey); 
 if (p.y < 0.07) col = pal(10, vec3(0.1)); 
 if (min(body, arms) < 0.0) col = pal(0, grey * 0.8); 
 if (abs(abs(p.x) - (0.62 - p.y) * 0.45) < 0.03 && body < 0.0) col = pal(8, vec3(0.85, 0.83, 0.78)); 
 if (head < 0.0) col = pal(7, vec3(0.78, 0.62, 0.51));
 if (hat < 0.0) col = pal(5, vec3(0.12));
 if (musket < 0.0) col = p.y > 0.95 ? pal(13, vec3(0.6)) : pal(12, vec3(0.4, 0.29, 0.18));
 if (vFlash > 0.0 && length(p - vec2(-0.24, 1.03)) < 0.15) col = vec3(1.0, 0.8, 0.4) * 2.0;
 } else if (vKind < 1.5) {
 float w = mix(0.11, 0.36, vSide);
 float gallop = vGait > 2.5 && vGait < 3.5 ? 0.04 * sin(6.2831853 * vPhase) : 0.0;
 float st = vGait > 0.5 && vGait < 3.5 ? sin(6.2831853 * vPhase) * 0.06 * vSide : 0.0;
 float horse = length((p - vec2(0.0, 0.49 + gallop)) / vec2(w, 0.11)) - 1.0;
 float neck = seg(p, vec2(w * 0.8, 0.52 + gallop), vec2(w * 1.05, 0.7 + gallop), 0.045);
 float legs = min(min(seg(p, vec2(-w * 0.7, 0.42), vec2(-w * 0.7 - st, 0.0), 0.022), seg(p, vec2(-w * 0.55, 0.42), vec2(-w * 0.55 + st, 0.0), 0.022)),
 min(seg(p, vec2(w * 0.7, 0.42), vec2(w * 0.7 + st, 0.0), 0.022), seg(p, vec2(w * 0.55, 0.42), vec2(w * 0.55 - st, 0.0), 0.022)));
 float rider = box(p, vec2(0.0, 0.7 + gallop), vec2(0.06, 0.12));
 float rhead = length(p - vec2(0.0, 0.88 + gallop)) - 0.04;
 d = min(min(horse * 0.1, neck), min(min(legs, rider), rhead));
 col = vec3(0.24, 0.17, 0.12) * vTone; 
 if (rider < 0.0) col = pal(0, grey * 0.8);
 if (rhead < 0.0) col = pal(5, vec3(0.15));
 } else {
 float wheel = length(p - vec2(0.0, 0.42)) - 0.38 * mix(0.3, 1.0, vSide) - 0.02;
 float barrel = box(p, vec2(0.0, 0.55), vec2(mix(0.06, 0.45, vSide), 0.07));
 d = min(wheel * 0.5, barrel);
 col = barrel < 0.0 ? vec3(0.42, 0.36, 0.22) : pal(12, vec3(0.38, 0.32, 0.22));
 if (vFlash > 0.0 && length(p - vec2(0.5 * vSide, 0.55)) < 0.3) col = vec3(1.0, 0.8, 0.4) * 2.2;
 }
 if (d > 0.0) discard;
 col *= vTone;
 float lit = 1.0;
 if (uShadeOn > 0.5) { vec2 size = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / size).r; }
 vec3 amb = mix(uGround, uSky, 0.6);
 vec3 n = normalize(uEye - vW);
 float sun = 0.45 + 0.55 * max(dot(n, uSun), 0.0);
 vec3 c = col * (amb * 0.95 + uSunColour * sun * 0.8 * lit);
 c = inAir(c, vW, length(vW - uEye));
 gl_FragColor = vec4(c, clamp(vCov, 0.0, 1.0));
}`,Ze=`
${X}
attribute float aRow;
varying vec3 vLocal;
varying vec4 vDims;
varying float vRowId;
varying vec3 vW;
varying vec3 vN;
varying vec3 vNl;
void main() {
 int row = int(aRow + 0.5);
 vec4 u0 = U(0, row), u1 = U(1, row), u3 = U(3, row), u4 = U(4, row);
 float form = u3.y > 0.5 ? u3.x : u0.w;
 float alive = u3.z;
 float files = form > 0.5 && form < 1.5 ? max(u4.x, 1.0) : form > 3.5 && form < 4.5 ? 8.0 : ceil(alive / max(u1.y, 1.0));
 float rows = form > 0.5 && form < 1.5 ? ceil(alive / files) : form > 3.5 && form < 4.5 ? ceil(alive / 8.0) : max(u1.y, 1.0);
 float sf = form > 3.5 && form < 4.5 ? 0.7 : u1.z, sr = form > 3.5 && form < 4.5 ? 1.3 : u1.w;
 float w = files * sf, dd = max(rows * sr, 1.0), h = u1.z > 0.9 ? 2.5 : 1.85;
 if (form > 2.5 && form < 3.5) { w = ceil(alive / 2.0) * 9.0 * u1.z / 0.62; dd = 6.0; }
 if (form > 1.5 && form < 2.5) { w = ceil(ceil(u4.z / 4.0) / max(u1.y, 2.0)) * u1.z + u1.z; dd = w; }
 vec3 p = vec3(position.x * w, (position.y + 0.5) * h, (position.z + 0.5) * dd);
 vec3 q = ry(p, u0.z) + vec3(u0.x, 0.0, u0.y);
 q.y += ground(q.xz);
 vLocal = p;
 vDims = vec4(w, dd, sf, h);
 vRowId = U(2, row).w;
 vW = q;
 vN = ry(normal, u0.z);
 vNl = normal;
 gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0);
}`,Qe=`
uniform sampler2D uPalette;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround;
${D}
varying vec3 vLocal;
varying vec4 vDims;
varying float vRowId;
varying vec3 vW;
varying vec3 vN;
varying vec3 vNl;
float h1(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
void main() {
 vec4 pc = texelFetch(uPalette, ivec2(${k.coat}, int(vRowId + 0.5)), 0);
 vec3 c = pc.a < 0.25 ? vec3(0.5, 0.48, 0.45) : pc.rgb;
 float along = abs(vNl.x) > 0.5 ? vLocal.z : vLocal.x;
 float pitch = max(vDims.z, 0.5), f = floor(along / pitch), u = fract(along / pitch);
 float top = vDims.w * (0.9 + 0.1 * h1(f * 7.3));
 float y = vLocal.y;
 if (vNl.y < 0.5) {
 if (y > top) discard;
 if (y > top - vDims.w * 0.12 && abs(u - 0.5) > 0.32) discard;
 if (abs(u - 0.5) > 0.46 && h1(f * 3.1) > 0.4) discard;
 }
 float shade = vNl.y > 0.5 ? 0.85 : 0.55 + 0.45 * max(dot(normalize(vN), uSun), 0.0);
 vec3 col = c * (mix(uGround, uSky, 0.6) * 0.9 + uSunColour * shade * 0.6) * (0.85 + 0.3 * h1(f * 1.7));
 float dd = length(vW - uEye);
 col = inAir(col, vW, dd);
 gl_FragColor = vec4(col, 1.0);
}`,$e=e=>{let t=parseInt(e.slice(1),16);return[t>>16&255,t>>8&255,t&255]},et=class{capacity;group=new u;units=[];poses=[];data;tex;pal;palTex;buckets=new Map;lodOf=[];shown=[];alive=[];dist=[];materials;fallenMaterial;spriteGeometry;blobMaterial;blockMesh;blockRows;dirty=!0;fallen=[];cells=new Map;fallenBuckets=new Map;fallenKey=``;uniforms;drawn={hero:0,near:0,mid:0,far:0,blocks:0,fallen:0};budget={hero:450,near:1600,mid:6e3,far:16e4};drawnStatic={near:0,mid:0,far:0};drawnSplit={hero:0,near:0,mid:0};hadSplit=!1;sRow=new Int32Array;sNum=new Int32Array;sKind=new Int8Array;sDist=new Float32Array;xz=new Float64Array(2);bins=new Uint32Array(Math.ceil(ze*2)+1);constructor(n,i,s=512,l=64){this.capacity=s,this.data=new Float32Array(s*K*4),this.tex=new m(this.data,K,s,t,ee),this.tex.needsUpdate=!0,this.pal=new Uint8Array(21*l*4),this.palTex=new m(this.pal,21,l,t,_),this.palTex.needsUpdate=!0,this.uniforms={uUnits:{value:this.tex},uHeight:{value:n},uHRect:{value:i},uCurve:{value:0},uTime:{value:0},uShade:{value:null},uShadeOn:{value:0},uPalette:{value:this.palTex},uSun:{value:new o(.6,.4,.5).normalize()},uSunColour:{value:new g(1,.93,.82)},uSky:{value:new g(.62,.68,.78)},uGround:{value:new g(.36,.32,.25)},uFog:{value:new g(.72,.75,.78)},uFogDensity:{value:22e-5},uEye:{value:new o},uCuts:{value:new c(0,q,0,J)},uSize:{value:.55},uOpacity:{value:.32},uView:{value:new c(800,0,0,0)},...ge()};let u=e=>new a({vertexShader:e,fragmentShader:Ke,uniforms:this.uniforms,side:2});this.materials={foot:u(He),horse:u(Ue),gun:u(We),sprite:new a({vertexShader:Ye,fragmentShader:Xe,uniforms:this.uniforms,side:2,alphaToCoverage:!0})},this.fallenMaterial=u(Ge),this.spriteGeometry=new e,this.spriteGeometry.setAttribute(`position`,new y([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3)),this.spriteGeometry.setIndex([0,1,2,0,2,3]),this.blobMaterial=new a({vertexShader:qe,fragmentShader:Je,uniforms:this.uniforms,transparent:!0,depthWrite:!1});let d=new p(1,1,1),h=new e;h.setAttribute(`position`,d.getAttribute(`position`)),h.setAttribute(`normal`,d.getAttribute(`normal`)),h.setIndex(d.getIndex()),d.dispose(),this.blockRows=new r(new Float32Array(s),1),h.setAttribute(`aRow`,this.blockRows),h.instanceCount=0,this.blockMesh=new f(h,new a({vertexShader:Ze,fragmentShader:Qe,uniforms:this.uniforms,side:2})),this.blockMesh.frustumCulled=!1,this.group.add(this.blockMesh)}palette(e,t){for(let[n,r]of Object.entries(k)){let i=t[n],a=(e*21+r)*4,o=ie[n]??`#6f6b64`;if(i){let[e,t,n]=$e(i);this.pal.set([e,t,n,255],a)}else{let[e,t,n]=$e(o);this.pal.set([e,t,n,128],a)}}this.palTex.needsUpdate=!0}add(e){let t=this.units.length;if(t>=this.capacity)throw Error(`crowd: no room for another unit`);return this.units.push(e),this.poses.push({x:0,z:0,yaw:0,form:`line`,gait:`halt`,odometer:0,alive:1}),this.lodOf.push(3),this.shown.push(!0),this.alive.push(e.men),this.dist.push(0),this.dirty=!0,t}set(e,t){this.poses[e]=t}pose(e){return this.poses[e]}setFallen(e){this.fallen=e,this.cells.clear(),e.forEach((e,t)=>{let n=nt(e.x,e.z),r=this.cells.get(n);r||this.cells.set(n,r=[]),r.push(t)}),this.fallenKey=``}model(e){let t=ve(e.cut??P);return e.team?`team:${e.headgear}`:e.kind===`gun`?`gun:${e.calibre??`heavy`}`:e.kind===`horse`?`horse:${e.headgear}:${+!!e.cuirass}:${+!!e.lance}:${t}`:`foot:${e.headgear}:${t}:${+!!e.crewPerGun}`}geometryOf(e,t,n=!1){let r=t===-1?`hero`:t===0?`near`:`far`,i=e.cut??P;return n?Se(r,e.headgear,{cut:i}):e.team?we(r,e.headgear):e.kind===`gun`?Ee(e.calibre??`heavy`):e.kind===`horse`?Te(r,e.headgear,{cuirass:e.cuirass,lance:e.lance,cut:i}):Ce(r,e.headgear,{cut:i,crew:!!e.crewPerGun})}bucket(t,n,i,a=!1){let o=n===2?`sprite`:`${t}|${n}${a?`|d`:``}`,s=this.buckets.get(o);if(s)return s;let c=n===2?`sprite`:i.kind===`gun`?`gun`:i.kind===`horse`?`horse`:`foot`,u=c===`sprite`?this.spriteGeometry.clone():this.geometryOf(i,n,t.startsWith(`officer:`)),d=new r(new Float32Array(4096),4);d.setUsage(l),u.setAttribute(`aSlot`,d),u.instanceCount=0;let p=new f(u,this.materials[c]);if(p.frustumCulled=!1,this.group.add(p),s={key:o,model:c,lod:n,dyn:a,geometry:u,slots:d,mesh:p},c===`foot`||c===`horse`){let t=new e;t.setAttribute(`position`,new y([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),t.setIndex([0,2,1,0,3,2]);let n=new r(new Float32Array(4096),4);t.setAttribute(`aSlot`,n),t.instanceCount=0;let i=new f(t,this.blobMaterial);i.frustumCulled=!1,i.renderOrder=-1,this.group.add(i),s.blob=i,s.blobSlots=n}return this.buckets.set(o,s),s}fallenBucket(e,t,n){let i=`${e}|${n}`,a=this.fallenBuckets.get(i);if(a)return a;let o=this.geometryOf(t,n),s=new r(new Float32Array(1024),4),c=new r(new Float32Array(1024),4);s.setUsage(l),c.setUsage(l),o.setAttribute(`aBody`,s),o.setAttribute(`aWho`,c),o.instanceCount=0;let u=new f(o,this.fallenMaterial);return u.frustumCulled=!1,this.group.add(u),a={key:i,geometry:o,body:s,who:c,mesh:u},this.fallenBuckets.set(i,a),a}groundAt(e,t){let n=this.uniforms.uHeight.value,r=this.uniforms.uHRect.value,i=n?.image,a=this.uniforms.uCurve.value*(e*e+t*t);if(!i?.data||!i.width)return-a;let o=i.width,s=i.height,c=i.data,l=Math.min(Math.max((e-r.x)/r.z,0),o-1.001),u=Math.min(Math.max((t-r.y)/r.w,0),s-1.001),d=Math.floor(l),f=Math.floor(u),p=l-d,m=u-f,h=f*o+d,g=c[h],_=c[h+1],v=c[h+o],y=c[h+o+1];return(p+m<1?g+(_-g)*p+(v-g)*m:y+(v-y)*(1-p)+(_-y)*(1-m))-a}manAt(e,t,n){let r=this.units[e],i=this.poses[e],a=this.alive[e],o={files:r.files,ranks:r.ranks,fileSpacing:r.fileSpacing,rankSpacing:r.rankSpacing,columnFiles:r.columnFiles,crewPerGun:r.crewPerGun??8,men:r.men},s=Math.fround($(e,t<0?7001+(-1-t):t)),c=e=>t<0?Ae(e,-1-t,r.officers??0,a,o):ke(e,t,s,a,o),l=c(i.form);if(!l)return!1;let u=Math.cos(i.yaw),d=Math.sin(i.yaw),f=i.x+u*l.x-d*l.z,p=i.z+d*l.x+u*l.z,m=i.formTo?i.blend??0:0;if(m>0){let e=c(i.formTo);if(!e)return!1;let t=i.yawTo??i.yaw,n=Math.cos(t),r=Math.sin(t),a=i.x+(i.toX??0)+n*e.x-r*e.z,o=i.z+(i.toZ??0)+r*e.x+n*e.z,l=Math.hypot(a-f,o-p),u=Math.max(i.span??6,1),d=m*u,h=W(s*19.3)*Math.min(20,.25*u),g=Math.max(.85,l/Math.max(1,u-h-4)),_=l<.05?m:Math.min(1,Math.max(0,(d-h)*g/l));f+=(a-f)*_,p+=(o-p)*_}return n[0]=f,n[1]=p,!0}update(e,t){this.uniforms.uTime.value=t,this.uniforms.uEye.value.copy(e.position);let n=this.data,r=e.position;for(let e=0;e<this.units.length;e++){let t=this.units[e],i=this.poses[e],a=e*K*4,o=Math.max(0,Math.min(t.men,Math.round(i.alive*t.men)));n[a]=i.x,n[a+1]=i.z,n[a+2]=i.yaw,n[a+3]=Me[i.form],n[a+4]=t.files,n[a+5]=t.ranks,n[a+6]=t.fileSpacing,n[a+7]=t.rankSpacing,n[a+8]=Ne[i.gait],n[a+9]=i.odometer,n[a+10]=i.stride??t.stride,n[a+11]=t.palette,n[a+12]=Me[i.formTo??i.form],n[a+13]=i.formTo?i.blend??0:0,n[a+14]=o,n[a+15]=i.volley??-1e6,n[a+16]=t.columnFiles,n[a+17]=t.crewPerGun??8,n[a+18]=t.men,n[a+19]=+!!i.free,n[a+20]=i.yawTo??i.yaw,n[a+21]=i.toX??0,n[a+22]=i.toZ??0,n[a+23]=i.span??6,n[a+24]=i.cycle??0,n[a+25]=t.officers??0,n[a+26]=0,n[a+27]=0;let s=i.formTo?0:i.form===`line`?Math.ceil(o/Math.max(t.ranks,1))*t.fileSpacing*.5:i.form===`column`?t.columnFiles*t.fileSpacing*.5:0,c=r.x-i.x,l=r.z-i.z,u=Math.cos(i.yaw),d=Math.sin(i.yaw),f=Math.max(-s,Math.min(s,c*u+l*d));this.dist[e]=Math.hypot(c-u*f,r.y-this.groundAt(i.x,i.z),l-d*f);let p=o>0;p!==this.shown[e]&&(this.shown[e]=p,this.dirty=!0),this.alive[e]=o}let i=this.units.map((e,t)=>t).filter(e=>this.shown[e]).sort((e,t)=>this.dist[e]-this.dist[t]||e-t),a=0,o=0;for(let e of i){let t=this.lodOf[e],n=this.dist[e],r=this.units[e],i=r.men,s=r.kind===`gun`?n<Fe?0:n<Ie?2:3:n<ze?-2:n<Fe?1:n<Ie?2:3;s===1&&a+i>this.budget.mid&&(s=2),s===2&&o+i>this.budget.far&&(s=3),s===1?a+=i:s===2&&(o+=i),s!==t&&(this.lodOf[e]=s,this.dirty=!0)}this.tex.needsUpdate=!0,this.dirty&&this.refill(),this.split(r),this.drawn.hero=this.drawnSplit.hero,this.drawn.near=this.drawnSplit.near+this.drawnStatic.near,this.drawn.mid=this.drawnSplit.mid+this.drawnStatic.mid,this.drawn.far=this.drawnStatic.far,this.gatherFallen(e.position,t)}room(e,t){let n=e.slots.array;if(n.length<t*4){let i=n;n=new Float32Array(Math.ceil(t*1.5+16)*4),n.set(i),e.slots=new r(n,4),e.slots.setUsage(l),e.geometry.setAttribute(`aSlot`,e.slots),Z(e.geometry),e.blob&&(e.blobSlots=new r(new Float32Array(n.length),4),e.blobSlots.setUsage(l),e.blob.geometry.setAttribute(`aSlot`,e.blobSlots),Z(e.blob.geometry))}return n}close(e,t){e.geometry.instanceCount=t,e.slots.needsUpdate=!0,e.blob&&e.blobSlots&&(e.blobSlots.array.set(e.slots.array.subarray(0,t*4)),e.blobSlots.needsUpdate=!0,e.blob.geometry.instanceCount=e.lod<=0?t:0)}refill(){this.dirty=!1;let e=new Map,t=[];for(let n=0;n<this.units.length;n++){let r=this.units[n],i=this.lodOf[n];if(!this.shown[n]||i===-2)continue;if(i===3){t.push(n);continue}let a=this.bucket(this.model(r),i,r),o=e.get(a);o||e.set(a,o=[]),o.push(n)}this.drawnStatic.near=0,this.drawnStatic.mid=0,this.drawnStatic.far=0;for(let t of this.buckets.values()){if(t.dyn)continue;let n=e.get(t)??[],r=t.lod===1&&t.model===`foot`,i=this.room(t,n.reduce((e,t)=>e+this.units[t].men+(r?this.units[t].officers??0:0),0)),a=0;for(let e of n){let t=this.units[e],n=t.kind===`horse`?1:t.kind===`gun`?2:0;for(let r=0;r<t.men;r++)i[a*4]=e,i[a*4+1]=r,i[a*4+2]=$(e,r),i[a*4+3]=n,a++;if(r)for(let n=0;n<(t.officers??0);n++)i[a*4]=e,i[a*4+1]=-1-n,i[a*4+2]=$(e,7001+n),i[a*4+3]=n%6<3?3:4,a++}this.close(t,a),t.lod===0?this.drawnStatic.near+=a:t.lod===1?this.drawnStatic.mid+=a:this.drawnStatic.far+=a}let n=this.blockRows.array;t.forEach((e,t)=>{n[t]=e}),this.blockRows.needsUpdate=!0,this.blockMesh.geometry.instanceCount=t.length,this.drawn.blocks=t.reduce((e,t)=>e+this.units[t].men,0)}split(e){let t=[];for(let e=0;e<this.units.length;e++)this.shown[e]&&this.lodOf[e]===-2&&t.push(e);if(!t.length&&!this.hadSplit)return;this.hadSplit=t.length>0;let n=0;for(let e of t)n+=this.alive[e]+(this.units[e].kind===`foot`?this.units[e].officers??0:0);if(this.sRow.length<n){let e=Math.ceil(n*1.5);this.sRow=new Int32Array(e),this.sNum=new Int32Array(e),this.sKind=new Int8Array(e),this.sDist=new Float32Array(e)}let r=this.xz,i=this.bins;i.fill(0);let a=0;for(let n of t){let t=this.units[n],o=+(t.kind===`horse`),s=this.alive[n],c=t.kind===`foot`?t.officers??0:0;for(let t=-c;t<s;t++){let s=t<0?-1-(c+t):t;if(!this.manAt(n,s,r))continue;let l=Math.hypot(r[0]-e.x,this.groundAt(r[0],r[1])-e.y,r[1]-e.z);this.sRow[a]=n,this.sNum[a]=s,this.sKind[a]=s<0?(-1-s)%6<3?3:4:o,this.sDist[a]=l;let u=Math.floor(l*2);u<i.length&&i[u]++,a++}}let o=Math.min(this.budget.hero,Math.round(this.budget.near*.3)),s=0,c=0;for(let e=0;e<i.length;e++){let t=(e+1)/2;if(t>Le||s+i[e]>o)break;s+=i[e],c=t}c<7&&(c=0);let l=0,u=c;for(let e=Math.floor(c*2);e<i.length;e++){let t=(e+1)/2;if(t>Re||l+i[e]>this.budget.near)break;l+=i[e],u=t}u-c<17&&(u=c),this.uniforms.uCuts.value.set(c,q,u,J);let d=c-q-Y,f=c+q+Y,p=u-J-Y,m=u+J+Y,h=new Map;for(let e of this.buckets.values())e.dyn&&h.set(e,0);let g=(e,t,n)=>{let r=h.get(e)??0,i=this.room(e,r+1),a=this.sRow[t],o=this.sNum[t];i[r*4]=a,i[r*4+1]=o,i[r*4+2]=$(a,o<0?7001+(-1-o):o),i[r*4+3]=this.sKind[t]+10*n,h.set(e,r+1)},_=(e,t,n)=>{let r=this.units[e];return t===3&&n<1?this.bucket(`officer:${r.headgear}:${ve(r.cut??P)}`,n,r,!0):this.bucket(this.model(r),n,r,!0)};for(let e=0;e<a;e++){let t=this.sRow[e],n=this.sKind[e],r=this.sDist[e];c>0&&r<d?g(_(t,n,-1),e,0):c>0&&r<=f?(g(_(t,n,-1),e,1),g(_(t,n,0),e,u>c?2:0)):u>c&&r<p?g(_(t,n,0),e,0):u>c&&r<=m?(g(_(t,n,0),e,3),g(_(t,n,1),e,4)):g(_(t,n,1),e,0)}this.drawnSplit.hero=0,this.drawnSplit.near=0,this.drawnSplit.mid=0;for(let[e,t]of h)this.close(e,t),e.lod===-1?this.drawnSplit.hero+=t:e.lod===0?this.drawnSplit.near+=t:this.drawnSplit.mid+=t}gatherFallen(e,t){if(!this.fallen.length)return;let n=Math.floor(t/30),i=`${Math.round(e.x/12)},${Math.round(e.z/12)},${n}`;if(i===this.fallenKey)return;this.fallenKey=i;let a=new Map,o=(n+1)*30,s=Be,c=Math.floor((e.x-s)/Q),u=Math.floor((e.x+s)/Q),d=Math.floor((e.z-s)/Q),f=Math.floor((e.z+s)/Q),p=0;for(let t=c;t<=u;t++)for(let n=d;n<=f;n++)for(let r of this.cells.get(tt(t,n))??[]){let t=this.fallen[r];if(t.t>o)continue;let n=Math.hypot(t.x-e.x,t.z-e.z);if(n>s)continue;let i=this.units[t.row],c=n<Pe?0:1,l=`${this.model(i)}|${c}`,u=a.get(l);u||a.set(l,u={spec:i,lod:c,items:[]}),u.items.push(t),p++}for(let e of this.fallenBuckets.values())e.geometry.instanceCount=0;for(let[e,t]of a){let n=this.fallenBucket(e.slice(0,e.lastIndexOf(`|`)),t.spec,t.lod);if(n.body.array.length<t.items.length*4){let e=Math.ceil(t.items.length*1.5)*4;n.body=new r(new Float32Array(e),4),n.who=new r(new Float32Array(e),4),n.body.setUsage(l),n.who.setUsage(l),n.geometry.setAttribute(`aBody`,n.body),n.geometry.setAttribute(`aWho`,n.who),Z(n.geometry)}let i=n.body.array,a=n.who.array;t.items.forEach((e,n)=>{i.set([e.x,e.z,e.yaw,e.t],n*4),a.set([this.units[e.row].palette,e.variant&1,e.seed,+(t.spec.kind===`horse`)],n*4)}),n.body.needsUpdate=!0,n.who.needsUpdate=!0,n.geometry.instanceCount=t.items.length}this.drawn.fallen=p}terrain(e,t){this.uniforms.uShade.value=e,this.uniforms.uShadeOn.value=+!!e,this.uniforms.uCurve.value=t}light(e,t,n,r,i){this.uniforms.uSun.value.copy(e).normalize(),this.uniforms.uSky.value.copy(t),this.uniforms.uGround.value.copy(n),this.uniforms.uFog.value.copy(r),this.uniforms.uFogDensity.value=i}dispose(){for(let e of this.buckets.values())e.geometry.dispose(),e.blob?.geometry.dispose();for(let e of this.fallenBuckets.values())e.geometry.dispose();for(let e of Object.values(this.materials))e.dispose();this.fallenMaterial.dispose(),this.blobMaterial.dispose(),this.blockMesh.geometry.dispose(),this.spriteGeometry.dispose(),this.blockMesh.material.dispose(),this.tex.dispose(),this.palTex.dispose()}};function Z(e){delete e._maxInstanceCount}var Q=64,tt=(e,t)=>(e+4096)*8192+(t+4096),nt=(e,t)=>tt(Math.floor(e/Q),Math.floor(t/Q)),rt=e=>e-Math.floor(e),$=(e,t)=>rt(Math.sin((e*7919+t*104729)*1e-4)*43758.5453),it=`
attribute vec4 aOrigin;
attribute vec4 aPuff;
attribute vec2 aDir;
uniform float uTime;
uniform vec2 uWind;
varying vec2 vUv;
varying float vAlpha;
varying float vSeed;
varying vec3 vW;
varying vec3 vSunV;
uniform vec3 uSun;
float h(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
void main() {
 float age = uTime - aOrigin.w, life = aPuff.z;
 if (age < 0.0 || age > life) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 float seed = aPuff.x;
 float grow = 1.0 - exp(-age / 3.0);
 vec3 c = aOrigin.xyz + vec3(aDir.x, 0.0, aDir.y) * aPuff.w * (1.0 - exp(-age * 2.5))
 + vec3(uWind.x, 0.0, uWind.y) * age * (0.75 + 0.5 * h(seed * 3.0))
 + vec3((h(seed * 5.0) - 0.5) * 3.0 * grow, 1.2 + age * (0.25 + 0.2 * h(seed * 7.0)), (h(seed * 11.0) - 0.5) * 3.0 * grow);
 float size = aPuff.y * (0.35 + 1.9 * grow) * (0.8 + 0.4 * h(seed * 13.0));
 vec4 mv = viewMatrix * vec4(c, 1.0);
 mv.xy += position.xy * size;
 vUv = position.xy;
 vAlpha = min(1.0, age * 6.0) * pow(1.0 - age / life, 1.6) * (0.55 + 0.3 * h(seed * 17.0));
 vSeed = seed;
 vW = c;
 vSunV = normalize((viewMatrix * vec4(uSun, 0.0)).xyz);
 gl_Position = projectionMatrix * mv;
}`,at=`
varying vec2 vUv;
varying float vAlpha;
varying float vSeed;
varying vec3 vW;
varying vec3 vSunV;
uniform vec3 uSun;
uniform vec3 uSunColour;
uniform vec3 uSky;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
 float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5), b = fract(sin(dot(i + vec2(1, 0), vec2(127.1, 311.7))) * 43758.5);
 float c = fract(sin(dot(i + vec2(0, 1), vec2(127.1, 311.7))) * 43758.5), d = fract(sin(dot(i + vec2(1, 1), vec2(127.1, 311.7))) * 43758.5);
 return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
void main() {
 float r = length(vUv);
 float billow = n2(vUv * 2.2 + vSeed * 17.0) * 0.6 + n2(vUv * 4.7 - vSeed * 9.0) * 0.4;
 float a = vAlpha * (1.0 - smoothstep(0.35, 1.0, r + (billow - 0.5) * 0.55));
 if (a < 0.01) discard;
 vec3 n = normalize(vec3(vUv * 1.1, sqrt(max(0.05, 1.0 - r * r))));
 float lit = clamp(0.5 + 0.5 * dot(n, vSunV), 0.0, 1.0) * (0.75 + 0.25 * billow);
 float glow = pow(max(-vSunV.z, 0.0), 3.0) * (1.0 - a) * 1.4;
 vec3 shade = uSky * 0.55 + vec3(0.18);
 vec3 col = mix(shade, vec3(0.92, 0.91, 0.89) * (0.55 + 0.45 * uSunColour), lit) + uSunColour * glow * 0.6;
 float d = length(vW - uEye);
 col = mix(col, uFog, clamp(1.0 - exp(-uFogDensity * uFogDensity * d * d), 0.0, 1.0));
 gl_FragColor = vec4(col, a);
}`,ot=class{max;mesh;origin;puff;dir;geometry=new e;shown=``;uniforms;constructor(e,t=8e3){this.max=t;let n=this.geometry;n.setAttribute(`position`,new y([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),n.setIndex([0,1,2,0,2,3]),this.origin=new r(new Float32Array(t*4),4),this.puff=new r(new Float32Array(t*4),4),this.dir=new r(new Float32Array(t*2),2),n.setAttribute(`aOrigin`,this.origin),n.setAttribute(`aPuff`,this.puff),n.setAttribute(`aDir`,this.dir),n.instanceCount=0,this.uniforms={uTime:e.uTime,uSun:e.uSun,uSunColour:e.uSunColour,uSky:e.uSky,uFog:e.uFog,uFogDensity:e.uFogDensity,uEye:e.uEye,uWind:{value:new s(0,0)}},this.mesh=new f(n,new a({vertexShader:it,fragmentShader:at,uniforms:this.uniforms,transparent:!0,depthWrite:!1})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=5}update(e,t){let n=t.filter(t=>e>=t.t&&e-t.t<=t.life),r=n.map(e=>e.t.toFixed(2)+e.x.toFixed(0)).join(`|`);if(r===this.shown)return;this.shown=r;let i=this.origin.array,a=this.puff.array,o=this.dir.array,s=0;for(let e of n){let t=Math.sin(e.yaw),n=-Math.cos(e.yaw),r=Math.cos(e.yaw),c=Math.sin(e.yaw);for(let l=0;l<e.count&&s<this.max;l++,s++){let u=e.count>1?(l/(e.count-1)-.5)*e.width:0,d=Math.sin(e.t*12.9898+l*78.233+e.x)*43758.5453%1;i.set([e.x+r*u+t*1.5,e.y,e.z+c*u+n*1.5,e.t+Math.abs(d)*.4],s*4),a.set([Math.abs(d)*97,e.size,e.life,e.push],s*4),o.set([t,n],s*2)}}this.geometry.instanceCount=s,this.origin.needsUpdate=!0,this.puff.needsUpdate=!0,this.dir.needsUpdate=!0}dispose(){this.geometry.dispose(),this.mesh.material.dispose()}};export{me as C,he as D,ne as E,x as S,ae as T,z as _,je as a,V as b,O as c,k as d,P as f,R as g,B as h,Oe as i,M as l,F as m,et as n,W as o,_e as p,$ as r,ke as s,ot as t,A as u,I as v,re as w,D as x,L as y};
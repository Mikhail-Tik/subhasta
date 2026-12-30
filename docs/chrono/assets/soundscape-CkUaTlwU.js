import{J as e,Ut as t,Zt as n}from"./timemachine-BcNiw33R.js";import{F as r,Ft as i,It as a,J as o,M as s,Mt as c,Nt as l,Pt as u,Q as d,St as f,Tn as p,U as m,Ut as h,Xt as g,_t as _,an as v,bn as y,en as b,gt as x,jt as S,nn as C,p as w,qt as T,rn as E,un as D,yn as O,yt as k}from"./three-D7M2QiQq.js";import{E as ee,a as A,h as j,l as M,r as N,t as P,u as te,v as ne}from"./geometry-TO4JfvEY.js";import{a as re,c as ie,d as ae,f as oe,n as se,o as ce,r as le,s as ue}from"./stand-r2hU61P5.js";import{C as de,H as fe,S as pe,T as me,_ as he,b as ge,c as _e,v as ve,w as ye}from"./walk-B4Xsr_pI.js";var be=(e,t)=>fetch(e,{signal:t}).then(e=>e.ok?e.json():null).catch(()=>null);async function xe(e,t,n,r){let i=t.replace(/-ground\.(json|png)$/,``);if(i!==t){let t=await be(`${e}${i}-data.json`,r);if(t&&typeof t==`object`)return{plan:t.plan??null,streams:t.streams??null,life:t.life??null}}let[a,o,s]=await Promise.all([i===t?Promise.resolve(null):be(`${e}${i}-plan1812.json`,r),n.streams?be(e+n.streams,r):Promise.resolve(null),n.life?be(e+n.life,r):Promise.resolve(null)]);return{plan:a,streams:o,life:s}}var Se=e=>.35*1.38**e,Ce=2,we=1.15,Te=e=>Ce+e*we,Ee=.12,De=.03,Oe=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)},ke=(e,t)=>{let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a);return(Oe(n,r)*(1-o)+Oe(n+1,r)*o)*(1-s)+(Oe(n,r+1)*(1-o)+Oe(n+1,r+1)*o)*s-.5};function Ae(e,t){return[ke(e/74+3.1,t/74)*17+ke(e/23,t/23+8.7)*5,ke(e/74,t/74+5.3)*17+ke(e/23+4.9,t/23)*5]}var je=e=>`${Math.round(e.x*10)},${Math.round(e.z*10)}`;function Me(e){let t=e.filter(e=>e.pts.length>1),n=new Map,r=new Map;t.forEach((e,i)=>{n.set(je(e.pts[0]),i);let a=je(e.pts[e.pts.length-1]),o=r.get(a);(o===void 0||t[o].cls<e.cls||t[o].cls===e.cls&&t[o].pts.length<e.pts.length)&&r.set(a,i)});let i=[];t.forEach((e,a)=>{if(r.has(je(e.pts[0])))return;let o={p:[{x:e.pts[0].x,z:e.pts[0].z}],cls:[e.cls],end:``,nodes:new Map};for(let e=a,i=0;e!==void 0&&i<t.length;i++){let i=t[e],a=je(i.pts[i.pts.length-1]);for(let e of i.pts.slice(1))o.p.push({x:e.x,z:e.z}),o.cls.push(i.cls);if(o.end=a,r.get(a)!==e)break;o.nodes.set(a,o.p.length-1),e=n.get(a)}i.push(o)});let a=new Map,o=[],s=i,c=(e,t)=>{let n=e.p,r=e.cls.map(Se),i=n.length;if(t){let e=n[i-1],r=t.p.x-e.x,a=t.p.z-e.z;n=n.map((e,t)=>{let n=Math.max(0,1-(i-1-t)/8);return{x:e.x+r*n,z:e.z+a*n}})}for(let e=0;e<14;e++)n=n.map((e,t)=>t===0||t===i-1?e:{x:(n[t-1].x+2*e.x+n[t+1].x)/4,z:(n[t-1].z+2*e.z+n[t+1].z)/4}),r=r.map((e,t)=>(r[Math.max(0,t-1)]+2*e+r[Math.min(i-1,t+1)])/4);for(let[t,i]of e.nodes)a.set(t,{p:n[i],half:r[i]});let s=[],c=[];for(let e=0;e<i;e++){let t=n[e],i=n[e+1],a=i?Math.max(1,Math.round(Math.hypot(i.x-t.x,i.z-t.z)/8)):1;for(let n=0;n<a;n++){let o=n/a,l=i?t.x+(i.x-t.x)*o:t.x,u=i?t.z+(i.z-t.z)*o:t.z,[d,f]=Ae(l,u);s.push({x:l+d,z:u+f}),c.push(i?r[e]+(r[e+1]-r[e])*o:r[e])}}for(let e=0,t=0;e<s.length&&t<60;e++){c[e]*=.3+.7*t/60;let n=s[e+1];n&&(t+=Math.hypot(n.x-s[e].x,n.z-s[e].z))}o.push({pts:s,half:c,into:t?t.half:0})};for(;s.length;){let e=s.filter(e=>{if(e.nodes.has(e.end))return c(e,void 0),!1;let t=a.get(e.end);return!t||(c(e,t),!1)});if(e.length===s.length){for(let t of e)c(t,void 0);break}s=e}return o}function Ne(e,t){let n=t.map(({p:e})=>[Math.min(...e.map(e=>e.x)),Math.min(...e.map(e=>e.z)),Math.max(...e.map(e=>e.x)),Math.max(...e.map(e=>e.z))]),r=e=>n.some(t=>e.x>t[0]-120&&e.x<t[2]+120&&e.z>t[1]-120&&e.z<t[3]+120);return e.filter(e=>!r(e.pts[0]))}function Pe(e,t){let n=[];for(let r of t)for(let t=0;t<r.pts.length-1;t++){let i=r.pts[t],a=r.pts[t+1],o=a.x-i.x,s=a.z-i.z,c=Math.hypot(o,s)||1;for(let t of e)for(let e=0;e<t.pts.length-1;e++){let a=t.half[e];if(a<1.2)continue;let l=t.pts[e],u=t.pts[e+1],d=u.x-l.x,f=u.z-l.z,p=o*f-s*d;if(Math.abs(p)<1e-6)continue;let m=((l.x-i.x)*f-(l.z-i.z)*d)/p,h=((l.x-i.x)*s-(l.z-i.z)*o)/p;if(m<0||m>1||h<0||h>1)continue;let g=i.x+o*m,_=i.z+s*m;if(n.some(e=>Math.hypot((e.x+e.to.x)/2-g,(e.z+e.to.z)/2-_)<40))continue;let v=Math.min(30,a/Math.max(.3,Math.abs(p)/(c*(Math.hypot(d,f)||1))))+2.5;n.push({x:g-o/c*v,z:_-s/c*v,to:{x:g+o/c*v,z:_+s/c*v},w:r.width*.6})}}return n}var Fe=class{cells=new Map;constructor(e){for(let t of e)for(let e=0;e<t.pts.length-1;e++){let n=t.pts[e],r=t.pts[e+1],i=Math.max(t.half[e],t.half[e+1])+Ie;for(let a=Math.floor((Math.min(n.z,r.z)-i)/64);a<=Math.floor((Math.max(n.z,r.z)+i)/64);a++)for(let o=Math.floor((Math.min(n.x,r.x)-i)/64);o<=Math.floor((Math.max(n.x,r.x)+i)/64);o++){let i=`${o},${a}`,s=this.cells.get(i);s||this.cells.set(i,s=[]),s.push(n.x,n.z,r.x,r.z,t.half[e],t.half[e+1])}}}near(e,t,n=0){let r=this.cells.get(`${Math.floor(e/64)},${Math.floor(t/64)}`),i=Ie;if(r)for(let a=0;a<r.length;a+=6){if(n&&Math.max(r[a+4],r[a+5])<n)continue;let o=r[a],s=r[a+1],c=r[a+2]-o,l=r[a+3]-s,u=Math.min(1,Math.max(0,((e-o)*c+(t-s)*l)/(c*c+l*l||1)));i=Math.min(i,Math.hypot(e-o-c*u,t-s-l*u)-r[a+4]-(r[a+5]-r[a+4])*u)}return i}},Ie=4,Le=class e{map;lanes;static N=96;tex;rect=new g(1e9,1e9,e.N,e.N);px=new Uint8Array(e.N**2*2).fill(255);constructor(t,n=null){this.map=t,this.lanes=n,this.tex=new k(this.px,e.N,e.N,y),this.tex.minFilter=this.tex.magFilter=D,this.tex.needsUpdate=!0}follow(t,n){let r=e.N,i=Math.round(t/24)*24-r/2,a=Math.round(n/24)*24-r/2;if(i!==this.rect.x||a!==this.rect.y){this.rect.x=i,this.rect.y=a;for(let e=0;e<r;e++)for(let t=0;t<r;t++){let n=i+t+.5,o=a+e+.5,s=(e*r+t)*2,c=e=>Math.round(255*Math.min(1,Math.max(0,e.near(n,o)/8+.5)));this.px[s]=c(this.map),this.lanes&&(this.px[s+1]=c(this.lanes))}this.tex.needsUpdate=!0}}dispose(){this.tex.dispose()}};function Re(e,t){let n=[],r=[],o=[],s=[];for(let i of t){let t=i.pts,a=t.length,c=n.length/3,l=new Float32Array(a*5),u=Array(a).fill(0);for(let e=a-2;e>=0;e--)u[e]=u[e+1]+Math.hypot(t[e+1].x-t[e].x,t[e+1].z-t[e].z);let d=i.into?i.into+Te(i.into):0;for(let f=0;f<a;f++){let p=t[Math.max(0,f-1)],m=t[Math.min(a-1,f+1)],h=Math.hypot(m.x-p.x,m.z-p.z)||1,g=-(m.z-p.z)/h,_=(m.x-p.x)/h,v=t[f],y=i.half[f],b=y+Te(y),x=d?Math.min(1,Math.max(0,(u[f]-d*.6)/(d*.8))):1,S=Math.min(...[-1,0,1].map(t=>e.heightAt(v.x+g*y*t,v.z+_*y*t)));if([-b,-y,0,y,b].forEach((t,i)=>{let a=v.x+g*t,s=v.z+_*t,c=e.heightAt(a,s);l[f*5+i]=c,n.push(a,(i===0||i===4?c:Math.max(S,c-.1))+Ee,s),r.push(g*Math.sign(t),_*Math.sign(t)),o.push(t/y,y,x)}),f&&e.waterAt(v.x,v.z)<.4)for(let e=0;e<4;e++){let t=c+(f-1)*5+e;s.push(t,t+1,t+5,t+1,t+6,t+5)}}let f=new Float32Array(a*3),p=e=>e===0?0:e===4?2:1,m=(t,r,i,a)=>{let o=(c+t*5+r)*3,s=(c+i*5+a)*3,u=(e,t)=>n[o+e]+(n[s+e]-n[o+e])*t;if(e.heightAt(u(0,.5),u(2,.5))-(l[t*5+r]+l[i*5+a])/2<.004)return;let d=0;for(let t=.1;t<.95;t+=.1)d=Math.max(d,e.heightAt(u(0,t),u(2,t))+De-u(1,t));if(d>0)for(let e of[t*3+p(r),i*3+p(a)])f[e]=Math.max(f[e],d)};for(let e=1;e<a;e++)for(let t=0;t<5;t++)m(e-1,t,e,t),t<4&&m(e-1,t+1,e,t);for(let e=0;e<a;e++)for(let t=0;t<5;t++)n[(c+e*5+t)*3+1]+=f[e*3+p(t)]}let c=new S;return c.setAttribute(`position`,new u(n,3)),c.setAttribute(`aOff`,new u(r,2)),c.setAttribute(`aAcross`,new u(o,3)),c.setIndex(n.length/3>65535?new a(s,1):new i(s,1)),c}function ze(n){return new r({uniforms:n,transparent:!0,depthWrite:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:`attribute vec2 aOff; attribute vec3 aAcross; uniform vec3 uEye;
 varying vec3 vW; varying float vX; varying float vHalf; varying float vFar; varying float vShore;
 void main() {
 vec4 w = modelMatrix * vec4(position, 1.0);
 float d = length(w.xyz - uEye);
 float want = max(aAcross.y, d * (0.0005 + 0.00011 * min(aAcross.y, 5.0))), wide = want - aAcross.y;
 vFar = smoothstep(0.0, 1.0, wide / aAcross.y);
 w.xz += aOff * wide;
 w.y += 0.0004 * d;
 vX = aAcross.x; vHalf = aAcross.y; vShore = aAcross.z; vW = w.xyz;
 gl_Position = projectionMatrix * viewMatrix * w;
 }`,fragmentShader:`
 uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye; uniform float uTime;
 uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect;
 ${e}
 ${t}
 varying vec3 vW; varying float vX; varying float vHalf; varying float vFar; varying float vShore;
 void main() {
 vec2 p = vW.xz; float d = length(vW - uEye), fine = 1. - smoothstep(.1, .8, length(fwidth(p)));
 float ragged = (surfNoise(p * .9) - .5) * min(1.1, vHalf * .9) + (surfNoise(p * 3.7) - .5) * .35 * fine;
 float side = smoothstep(-.35, .35, vX), near_ = 1. - vFar;
 float pinch = mix(surfNoise(p * .052 + 31.), surfNoise(p * .052 + 77.), side) * .75 + mix(surfNoise(p * .17 + 5.), surfNoise(p * .17 + 53.), side) * .25;
 ragged += (smoothstep(.3, .75, pinch) * .62 - .06) * vHalf;
 float out_ = (abs(vX) - 1.) * vHalf + ragged * near_;
 float lit = 1.;
 if (uShadeOn > .5) { vec2 s = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((p - uHRect.xy) / uHRect.zw + .5) / s).r; }
 lit *= sunShadow(vW + vec3(0., .15, 0.));
 vec3 light = uSky * .85 + uSunColour * (min(max(uSun.y, 0.) / .08, 1.) * lit * .55);
 float wide = mix(surfNoise(p * .037 + 11.), surfNoise(p * .037 + 90.), side) * .7 + mix(surfNoise(p * .21 + 3.), surfNoise(p * .21 + 41.), side) * .3;
 float bank = (${Ce.toFixed(2)} + vHalf * ${we.toFixed(2)}) * mix(.3, 1., smoothstep(.25, .72, wide)), up = clamp(out_ / bank, 0., 1.);
 float bare = smoothstep(.56, .74, mix(surfNoise(p * .071 + 23.), surfNoise(p * .071 + 64.), side));
 float sedge = smoothstep(.35, .62, surfNoise(p * 1.7) * .6 + surfNoise(p * 6.1) * .4) * (1. - .85 * bare);
 vec3 mud = vec3(.27, .22, .15) * (.8 + .4 * surfNoise(p * 2.3));
 vec3 green = mix(vec3(.29, .37, .17), vec3(.43, .47, .24), surfNoise(p * .6 + 4.)) * (.82 + .3 * sedge);
 vec3 shore = mix(mud * (1. + .35 * bare), green, smoothstep(.04, .4, up + (sedge - .5) * .3 - .35 * bare)) * light;
 float shoreA = (1. - smoothstep(.45, 1., up + (surfNoise(p * .8 + 9.) - .5) * .5)) * .9 * (1. - vFar) * vShore;
 vec3 v = normalize(uEye - vW);
 vec2 slope = riverNormal(p * 1.6, uTime * .8) * .55 * (1. - smoothstep(30., 260., d));
 vec3 n = normalize(vec3(slope.x, 1., slope.y)), ray = reflect(-v, n);
 float facing = clamp(.5 + .5 * dot(normalize(ray.xz + 1e-4), normalize(uSun.xz + 1e-4)), 0., 1.);
 vec3 sky = mix(mix(uFarAir, uFog, facing), uSky * vec3(.7, .86, 1.), smoothstep(0., .6, abs(ray.y))) * .82;
 float reeds = smoothstep(.0, .19, abs(ray.y) - .05 + (surfNoise(p * vec2(.31, .37)) - .5) * .13 + (slope.x + slope.y) * .5);
 sky = mix(green * light * .42, sky, mix(max(reeds, .12), 1., smoothstep(200., 900., d)));
 float deep = smoothstep(0., .9, -out_ / max(.5, vHalf)) * mix(.3, 1., smoothstep(.34, .6, surfNoise(p * .083 + 47.) * .7 + surfNoise(p * .31 + 9.) * .3));
 vec3 bed = mix(vec3(.31, .26, .17) * (.7 + .6 * surfNoise(p * 4.3)), vec3(.065, .085, .06), deep) * light;
 vec3 water = mix(bed, sky, clamp(waterFresnel(dot(n, v)) + .14 + .12 * deep + .25 * vFar, 0., 1.));
 water += uSunColour * waterGlint(clamp(dot(ray, uSun), 0., 1.)) * lit * smoothstep(-.01, .05, uSun.y) * .6;
 float edge = max(.06, fwidth(out_));
 float wet = 1. - smoothstep(-edge, edge, out_);
 vec3 col = mix(shore, water, wet);
 col = mix(col, vec3(.10, .16, .19) * (.35 + light), wet * vFar * .55);
 float a = mix(shoreA, .97 * (1. - .55 * vFar * (1. - smoothstep(.6, 2.6, vHalf))), wet);
 if (a < .01) discard;
 gl_FragColor = vec4(inAir(col, vW, d), a);
 }`})}function Be(e,t){let n=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)},r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=a*a*(3-2*a),c=o*o*(3-2*o),l=n(r,i),u=n(r+1,i),d=n(r,i+1),f=n(r+1,i+1);return l+(u-l)*s+(d-l)*c+(l-u-d+f)*s*c}var Ve=class{g;tex;wood;meadow;shrub;yard;garden=null;shares;planShares=null;woodEvidence=null;constructor(e,t,n=null){this.g=e;let{cols:r,rows:i}=e,a=r*i,o=e.marks,s=e.h,c=e.pool,l=new Uint8Array(a),u=new Float32Array(a),d=new Float32Array(a),f=new Float32Array(a),m=(t,n)=>{let o=new Float64Array(a);for(let a of t){let t=a.r+n,s=Math.max(0,Math.floor((a.x-t-e.x0)/e.dx)),c=Math.min(r-1,Math.ceil((a.x+t-e.x0)/e.dx)),l=Math.max(0,Math.floor((a.z-t-e.z0)/e.dz)),u=Math.min(i-1,Math.ceil((a.z+t-e.z0)/e.dz));for(let i=l;i<=u;i++)for(let l=s;l<=c;l++){let s=i*r+l,c=Math.hypot(e.x0+l*e.dx-a.x,e.z0+i*e.dz-a.z);o[s]=Math.max(o[s],1-He(a.r+n*.5,t,c))}}return o},h=m(t.villages,60),g=m(t.works,120),_=n?.meta.todayCover===`city`;for(let t=0;t<i;t++)for(let n=0;n<r;n++){let a=t*r+n,p=o[a],m=h[a],v=g[a];p&1&&!_&&!(p&4)&&m<.5&&v<.5&&(l[a]=1),f[a]=m;let y=(s[t*r+Math.min(r-1,n+1)]-s[t*r+Math.max(0,n-1)])/(2*e.dx),b=(s[Math.min(i-1,t+1)*r+n]-s[Math.max(0,t-1)*r+n])/(2*e.dz),x=Math.hypot(y,b),S=s[a]-c[a],C=p&8?Math.min(1,(p>>4)/6):0;u[a]=Math.max(1-He(1.2,5.5,S),C,p&4?1:0)*(1-v),d[a]=Math.max(He(.11,.2,x)*(1-v*.8),C*.55)}let v=new Float32Array(a);for(let e=0;e<a;e++)v[e]=o[e]&8&&o[e]>>4>=3?1:0;for(let e=0;e<5;e++)v=Ue(v,r,i);for(let e=0;e<a;e++){let t=s[e]-c[e];u[e]=Math.max(u[e],He(.02,.07,v[e])*(1-He(3,8,t)))}let y=new Uint8Array(a);for(let e=1;e<i-1;e++)for(let t=1;t<r-1;t++){let n=e*r+t;y[n]=l[n]&l[n-1]&l[n+1]&l[n-r]&l[n+r]}let b=new Float32Array(a);for(let e=1;e<i-1;e++)for(let t=1;t<r-1;t++){let n=e*r+t;b[n]=y[n]|y[n-1]|y[n+1]|y[n-r]|y[n+r]?1:0}let x={both:0,planOnly:0,surveyOnly:0},S=n?.survey??null;if(n)for(let e=0;e<a;e++){let t=n.covered[e]?n.wood[e]:-1,r=S&&S.covered[e]?S.wood[e]:-1;if(t<0&&r<0)continue;let i=Math.max(t,r,0);_||(d[e]=Math.max(d[e],b[e]*(1-i)*.9*(1-He(.5,.9,u[e])))),b[e]=i,t>=0&&r>=0&&!(o[e]&4)&&(t>.5&&r>.5?x.both++:t>.5?x.planOnly++:r>.5&&x.surveyOnly++)}if(S){let t=e.dx*e.dz/1e4;this.woodEvidence={both:x.both*t,planOnly:x.planOnly*t,surveyOnly:x.surveyOnly*t}}let C=t.clear;if(C)for(let n=0;n<i;n++)for(let i=0;i<r;i++){let a=e.x0+i*e.dx,o=e.z0+n*e.dz;if(!(a>C[0]&&a<C[2]&&o>C[1]&&o<C[3]))continue;let s=n*r+i,c=t.fade??0,l=c>0?He(0,c,Math.min(a-C[0],C[2]-a,o-C[1],C[3]-o)+(Be(a/320,o/320)-.5)*260+(Be(a/90+7,o/90)-.5)*80):1;b[s]*=1-l,d[s]*=1-l,f[s]*=1-l,u[s]*=1-l}this.wood=Ue(b,r,i),this.meadow=Ue(u,r,i),this.shrub=Ue(d,r,i),this.yard=Ue(f,r,i);let w=new Uint8Array(a*4),T={wood:0,meadow:0,shrub:0,yard:0};for(let e=0;e<a;e++){let t=this.wood[e],n=this.meadow[e]*(1-t),r=this.shrub[e]*(1-t),i=this.yard[e];w[e*4]=Math.round(t*255),w[e*4+1]=Math.round(n*255),w[e*4+2]=Math.round(r*255),w[e*4+3]=Math.round(i*255),o[e]&4||(T.wood+=+(t>.5),T.yard+=+(i>.5&&t<=.5),T.meadow+=+(n>.5&&i<=.5),T.shrub+=+(r>.5&&n<=.5&&i<=.5))}let E=0;for(let e=0;e<a;e++)o[e]&4||E++;if(this.shares={wood:T.wood/E,meadow:T.meadow/E,shrub:T.shrub/E,yard:T.yard/E},n){let e={wood:0,meadow:0,shrub:0,yard:0},t=0;for(let r=0;r<a;r++){if(!n.covered[r]||o[r]&4)continue;t++;let i=this.wood[r],a=this.meadow[r]*(1-i),s=this.shrub[r]*(1-i),c=this.yard[r];e.wood+=+(i>.5),e.yard+=+(c>.5&&i<=.5),e.meadow+=+(a>.5&&c<=.5),e.shrub+=+(s>.5&&a<=.5&&c<=.5)}this.planShares={wood:e.wood/t,meadow:e.meadow/t,shrub:e.shrub/t,yard:e.yard/t}}this.tex=new k(w,r,i,O,p),this.tex.magFilter=D,this.tex.minFilter=D,this.tex.needsUpdate=!0}at(e,t,n){let r=this.g,i=Math.min(r.cols-1.001,Math.max(0,(t-r.x0)/r.dx)),a=Math.min(r.rows-1.001,Math.max(0,(n-r.z0)/r.dz)),o=Math.floor(i),s=Math.floor(a),c=i-o,l=a-s,u=r.cols,d=e[s*u+o]+(e[s*u+o+1]-e[s*u+o])*c;return d+(e[(s+1)*u+o]+(e[(s+1)*u+o+1]-e[(s+1)*u+o])*c-d)*l}setGardens(e,t,n){let r=this.g,i=new Float32Array(r.cols*r.rows);for(let a=0;a<r.rows;a++)for(let o=0;o<r.cols;o++){let s=r.x0+o*r.dx,c=r.z0+a*r.dz,l=Math.floor((s-n[0])/(n[2]-n[0])*t),u=Math.floor((c-n[1])/(n[3]-n[1])*t);l<0||u<0||l>=t||u>=t||(i[a*r.cols+o]=e[(u*t+l)*4+2]/255)}this.garden=i,this.orchards={mask:e,n:t,rect:n}}orchards=null;inOrchard(e,t){let n=this.orchards;if(!n)return!1;let r=Math.floor((e-n.rect[0])/(n.rect[2]-n.rect[0])*n.n),i=Math.floor((t-n.rect[1])/(n.rect[3]-n.rect[1])*n.n);return r>=0&&i>=0&&r<n.n&&i<n.n&&n.mask[(i*n.n+r)*4+2]>128}dispose(){this.tex.dispose()}},He=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function Ue(e,t,n){let r=new Float32Array(e.length);for(let i=0;i<n;i++)for(let a=0;a<t;a++){let o=0,s=0;for(let r=-1;r<=1;r++)for(let c=-1;c<=1;c++){let l=a+c,u=i+r;l<0||u<0||l>=t||u>=n||(o+=e[u*t+l],s++)}r[i*t+a]=o/s}return r}var We={start:.17,full:.24,noise:.09},Ge=`
uniform sampler2D uLand;
vec2 fieldBlock(vec2 p0, out float edge) {
 vec2 p = p0 + 160.0 * vec2(n2(p0 * 0.0024) - 0.5, n2(p0 * 0.0024 + 7.1) - 0.5) + 35.0 * vec2(n2(p0 * 0.013) - 0.5, n2(p0 * 0.013 + 3.3) - 0.5);
 float ang = n2(p0 * 0.0007) * 3.14159;
 vec2 ax = vec2(cos(ang), sin(ang));
 p = vec2(dot(p, ax) * 0.55, dot(p, vec2(-ax.y, ax.x)) * 1.15);
 vec2 g = floor(p / 260.0), bid = g;
 float b1 = 1e9, b2 = 1e9;
 for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
 vec2 c = g + vec2(float(i), float(j));
 vec2 o = (c + 0.1 + 0.8 * vec2(h1(c), h1(c + 17.3))) * 260.0;
 float dd = length(p - o);
 if (dd < b1) { b2 = b1; b1 = dd; bid = c; } else if (dd < b2) { b2 = dd; }
 }
 edge = (b2 - b1) * 0.5;
 return bid;
}
float stripBend(float a, float q) { return (5.0 + 6.0 * q) * sin(a * 0.0125 + q * 41.0) + (1.2 + 1.3 * fract(q * 7.0)) * sin(a * 0.043 + q * 97.0); }
float balkAt(float i, float a, float w, float q) { float h = h1(vec2(i, q * 61.0)); return i + 0.4 * (h - 0.5) + 0.13 * sin(a * 0.011 + h * 40.0) + 0.3 * sin(a * 0.16 + h * 70.0) / w; }
float fieldSwells(float x, float z) { return 0.25 + 0.45 * sin(x * 0.071 + 1.7 * sin(z * 0.053)) + 0.3 * sin(z * 0.17 + 1.3 * sin(x * 0.11)); }
float balkSwells(float i, float a, float q) { return 0.125 + 0.275 * sin(a * 0.13 + i * 2.4 + q * 23.0); }
struct Strip { float use; float hs; float s; float w; float cut; float along; float edge; vec2 bid; };
Strip stripAt(vec2 p) {
 Strip st;
 st.bid = fieldBlock(p, st.edge);
 st.edge -= fieldSwells(p.x, p.y);
 float u = h1(st.bid + 5.7);
 st.use = u < 0.34 ? 0.0 : u < 0.62 ? 1.0 : u < 0.84 ? 2.0 : 3.0;
 float th = h1(st.bid * 3.1 + 1.3) * 3.14159;
 vec2 ax = vec2(cos(th), sin(th));
 st.along = dot(p, vec2(-ax.y, ax.x));
 float q = h1(st.bid + 8.4);
 st.s = dot(p, ax) + stripBend(st.along, q);
 st.w = 6.5 + 7.0 * h1(st.bid + 2.2);
 float x = st.s / st.w, i = floor(x + 0.5), at = balkAt(i, st.along, st.w, q), up = x < at ? -1.0 : 1.0, other = balkAt(i + up, st.along, st.w, q);
 bool near = abs(x - at) < abs(other - x);
 st.cut = min(abs(x - at), abs(other - x)) * st.w - balkSwells(near ? i : i + up, st.along, q);
 st.hs = h1(vec2(x < at ? i - 1.0 : i, st.bid.x * 7.0 + st.bid.y));
 return st;
}
vec4 landUse(vec2 p, vec2 uv) {
 vec4 lc = textureLod(uLand, uv, 0.0);
 float en = n2(p * 0.045) * 0.5 + n2(p * 0.19) * 0.3 + n2(p * 0.8) * 0.2 - 0.5;
 float verge = smoothstep(${We.start}, ${We.full}, lc.r + en * ${We.noise});
 return vec4(smoothstep(0.42, 0.58, lc.r + en * 0.35), max(verge, smoothstep(0.38, 0.62, lc.g + en * 0.4)),
 smoothstep(0.40, 0.62, lc.b + en * 0.5), smoothstep(0.40, 0.60, lc.a + en * 0.3));
}`,Ke=`
uniform vec2 uFoliage; 
float lc_yard(vec2 uv) { return texture(uLand, uv).a; }
float surfNoise(vec2 p);
float straw(vec2 p, float span) {
 vec2 id = floor(p), f = fract(p) - 0.5;
 vec2 h = vec2(h1(id), h1(id + 7.2));
 vec2 axis = vec2(h.x - 0.5, h.y - 0.5);
 axis *= inversesqrt(max(dot(axis, axis), 0.0001));
 f += 0.42 * (h.yx - 0.5);
 float across = dot(f, vec2(-axis.y, axis.x));
 float ends = max(0.0, abs(dot(f, axis)) - (0.1 + h.x * 0.11));
 float blur = max(0.012, span * 3.0);
 float stem = 1.0 - smoothstep(0.0, 0.033 + blur, length(vec2(ends, across)));
 float hollow = 1.0 - smoothstep(0.0, 0.07 + blur, length(vec2(ends, across - 0.045)));
 return (0.6 * stem - 0.26 * hollow) * (0.032 / (blur + 0.02));
}
vec3 tilth(vec2 p, Strip st, float h2, float d) {
 if (d > 420.0) return vec3(1.0);
 float span = max(length(dFdx(p)), length(dFdy(p)));
 vec3 k = vec3(1.0 + (0.2 * n2(vec2(st.s * 0.55, st.along * 0.05)) + 0.12 * n2(vec2(st.s * 1.7, st.along * 0.19) + 7.0) - 0.16) * (1.0 - smoothstep(140.0, 420.0, d)));
 float clod = 1.0 - smoothstep(0.05, 0.22, span), fine = 1.0 - smoothstep(0.012, 0.06, span);
 if (st.use > 0.5 && st.use < 1.5) {
 float q = (st.s + 0.5 * (n2(vec2(st.along * 0.11, st.s * 0.08)) - 0.5) + 0.16 * (n2(vec2(st.along * 0.6, st.s * 0.9) + 3.0) - 0.5)) / 0.3;
 float row = 1.0 - smoothstep(0.1, 0.42, fwidth(q)), f = fract(q), own = h1(vec2(floor(q), st.bid.x));
 float ridge = smoothstep(0.0, 0.38, f) * (1.0 - smoothstep(0.62, 1.0, f));
 k *= 1.0 + row * (0.25 + 0.75 * n2(p * 0.7 + 4.0)) * (0.34 * (ridge - 0.55) + 0.12 * (own - 0.5));
 if (clod > 0.0) {
 vec2 along = vec2(st.s, st.along);
 vec2 slip = vec2(n2(p * 1.43), n2(along * 2.6)) - 0.5;
 vec2 cut = mat2(0.6, -0.8, 0.8, 0.6) * p + slip * 0.19;
 float lumps = surfNoise(cut * vec2(6.5, 4.8));
 float lip = smoothstep(0.39, 0.61, lumps) - smoothstep(0.39, 0.61, surfNoise(cut * vec2(6.5, 4.8) + 0.18));
 float split = smoothstep(0.26, 0.76, slip.x + 0.5);
 k *= 1.0 + clod * (0.29 * (lumps - 0.5) + 0.18 * lip - 0.16 * split * row * (ridge - 0.55))
 + fine * 0.32 * (surfNoise(along * 22.0 + slip) - 0.5);
 }
 } else if (st.use < 2.5) {
 if (clod > 0.0) {
 vec2 q = mat2(0.8, 0.6, -0.6, 0.8) * p;
 vec2 knot = vec2(n2(p * 2.1), n2(q * 2.1 + 9.0)) - 0.5;
 float stalks = surfNoise(q * vec2(7.2, 13.7) + 2.4 * knot);
 float tuft = smoothstep(0.15, 0.85, surfNoise(p * 5.3 + 1.6 * knot) * 0.45 + stalks * 0.55);
 k *= mix(vec3(1.0), mix(vec3(0.76, 0.74, 0.70), vec3(1.17, 1.16, 1.09), tuft), 0.75 * clod);
 if (fine > 0.0) {
 float strawK = straw(q * 6.0 + knot * 0.33, span) * (0.45 + stalks);
 k *= 1.0 + fine * (0.26 * (surfNoise(q * 31.0) - 0.5) + vec3(1.1, 0.92, 0.55) * strawK);
 }
 }
 k = mix(k, k * vec3(0.8, 0.98, 0.72), 0.6 * smoothstep(0.56, 0.74, n2(p * 0.33 + h2 * 9.0) * 0.7 + n2(p * 1.3) * 0.3) * (1.0 - smoothstep(0.3, 1.2, span)));
 } else k *= 1.0 + clod * 0.24 * (n2(p * 3.7) - 0.5);
 return k;
}
vec3 arable(vec2 p, float d) {
 Strip st = stripAt(p);
 float hs = st.hs;
 vec3 c;
 float h2 = h1(vec2(hs * 91.0, st.bid.y));
 if (st.use < 0.5) { 
 c = mix(vec3(0.71, 0.64, 0.45), vec3(0.54, 0.49, 0.35), hs);
 c = mix(c, vec3(0.47, 0.51, 0.32), step(0.8, h2) * 0.75);
 } else if (st.use < 1.5) { 
 c = mix(vec3(0.35, 0.28, 0.21), vec3(0.48, 0.41, 0.30), hs);
 c = mix(c, vec3(0.39, 0.45, 0.26), smoothstep(0.45, 1.0, h2) * 0.65);
 } else if (st.use < 2.5) { 
 c = hs < 0.55 && uFoliage.y < 0.5 ? mix(vec3(0.77, 0.68, 0.41), vec3(0.68, 0.60, 0.36), h2) : mix(vec3(0.66, 0.61, 0.44), vec3(0.58, 0.55, 0.40), h2);
 } else { 
 c = mix(vec3(0.50, 0.53, 0.33), vec3(0.58, 0.57, 0.38), hs);
 }
 if (st.use < 0.5 || st.use > 1.5) c = mix(c, vec3(0.50, 0.46, 0.35) * (0.9 + 0.2 * h2), 0.55 * uFoliage.y);
 c *= tilth(p, st, h2, d);
 float fw = fwidth(st.s);
 float fringe = 1.0 - smoothstep(15.0, 60.0, d);
 float scatter = 0.0;
 if (fringe > 0.0) {
 scatter = (n2(p * 0.77) - 0.5) * 0.58 + (surfNoise(p * 4.3) - 0.5) * 0.32;
 }
 float balk = 1.0 - smoothstep(0.35 - 0.26 * fringe, 0.35 + 0.39 * fringe + fw * 1.5, st.cut + scatter * 0.48 * fringe);
 float field = 1.0 - smoothstep(1.6 - 0.86 * fringe, 1.6 + 0.85 * fringe + fw * 2.0, st.edge + scatter * fringe);
 float g = max(balk * (1.0 - smoothstep(0.6, 3.0, fw)), field);
 vec3 turf = mix(vec3(0.46, 0.50, 0.32), vec3(0.49, 0.46, 0.33), 0.7 * uFoliage.y);
 if (g > 0.0 && d < 60.0) turf *= 1.0 + fringe * (vec3(0.5, 0.42, 0.5) * (n2(p * 3.1) - 0.5) + 0.36 * (n2(p * 11.0) - 0.5));
 return mix(c, turf, g * (0.85 + 0.15 * fringe));
}
vec3 landPaint(vec2 p, vec2 uv, float d, float canopy, out float woodK) {
 vec4 lu = landUse(p, uv);
 vec3 c = arable(p, d);
 if (lu.y > 0.0) {
 vec3 me = mix(vec3(0.47, 0.52, 0.31), vec3(0.38, 0.48, 0.29), n2(p * 0.03)) * (0.92 + 0.16 * n2(p * 0.6));
 me = mix(me, vec3(0.49, 0.46, 0.32), 0.65 * uFoliage.y);
 c = mix(c, me, lu.y);
 }
 if (lu.z > 0.0) {
 float clump = n2(p * 0.06) * 0.6 + n2(p * 0.23) * 0.4;
 vec3 sh = mix(vec3(0.25, 0.31, 0.18), vec3(0.40, 0.42, 0.26), clump) * (0.82 + 0.3 * n2(p * 1.7));
 sh = mix(sh, vec3(0.34, 0.29, 0.23) * (0.8 + 0.4 * clump), 0.8 * uFoliage.y);
 c = mix(c, sh, lu.z * (0.7 + 0.3 * smoothstep(0.3, 0.7, clump)));
 }
 float yard = lc_yard(uv);
 if (lu.w > 0.0) {
 float plot = smoothstep(0.6, 0.66, n2(vec2(dot(p, vec2(0.8, 0.6)) / 6.0, dot(p, vec2(-0.6, 0.8)) / 18.0))) * smoothstep(0.55, 0.85, yard);
 vec3 yd = mix(vec3(0.45, 0.46, 0.31), vec3(0.39, 0.33, 0.24), plot * 0.5) * (0.92 + 0.16 * n2(p * 0.5));
 c = mix(c, yd, lu.w);
 }
 woodK = lu.x;
 if (woodK == 0.0) return c;
 float crowns = n2(p * 0.16) * 0.6 + n2(p * 0.5) * 0.4;
 float kind = n2(p * 0.011 + 3.0);
 vec3 can = mix(vec3(0.16, 0.22, 0.15), vec3(0.29, 0.36, 0.19), smoothstep(0.35, 0.65, kind));
 can = mix(can, vec3(0.55, 0.50, 0.22), step(1.0 - max(0.04, 0.5 * uFoliage.x), h1(floor(p / 7.0))) * 0.6);
 can = mix(can, vec3(0.33, 0.28, 0.23), 0.85 * uFoliage.y * smoothstep(0.3, 0.55, kind + 0.35 * (h1(floor(p / 7.0) + 5.0) - 0.5)));
 can *= 0.62 + 0.55 * crowns;
 vec3 floor_ = mix(vec3(0.36, 0.30, 0.20), vec3(0.29, 0.35, 0.18), smoothstep(0.38, 0.66, n2(p * 0.37 + 2.0) * 0.7 + n2(p * 1.9) * 0.3)) * (0.85 + 0.3 * n2(p * 0.9));
 floor_ = mix(floor_, vec3(0.38, 0.30, 0.20) * (0.8 + 0.4 * n2(p * 1.4)), 0.65 * uFoliage.y);
 if (d < 60.0) {
 vec2 lf = p * 7.0, li = floor(lf), lo = fract(lf) - 0.3 - 0.4 * vec2(h1(li + 3.1), h1(li + 8.7)); float la = h1(li + 1.9) * 6.2832;
 lo = vec2(lo.x * cos(la) + lo.y * sin(la), (lo.y * cos(la) - lo.x * sin(la)) * 1.7);
 float leaf = step(0.8 - 0.45 * max(0.6 * uFoliage.x, uFoliage.y), h1(li)) * (1.0 - smoothstep(0.2, 0.27, length(lo))) * (1.0 - smoothstep(12.0, 60.0, d));
 floor_ = mix(floor_, mix(mix(vec3(0.62, 0.50, 0.20), vec3(0.46, 0.34, 0.20), uFoliage.y), vec3(0.48, 0.33, 0.17), h1(li + 5.5)), 0.75 * leaf);
 }
 if (d < 60.0) floor_ *= (1.0 + 0.4 * (n2(p * 7.0) - 0.5) * (1.0 - smoothstep(15.0, 60.0, d)));
 floor_ *= 1.0 + 0.4 * (1.0 - smoothstep(20.0, 90.0, d));
 c = mix(c, mix(floor_, can, clamp(canopy / 10.0, 0.0, 1.0)), lu.x);
 return c;
}`,qe=`
float mh1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float mn2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mh1(i), mh1(i + vec2(1, 0)), f.x), mix(mh1(i + vec2(0, 1)), mh1(i + vec2(1, 1)), f.x), f.y); }`,Je=`
float way(vec2 p, float every, float seed) {
 vec2 q = p / every + seed;
 q += .55 * vec2(mn2(q * 2.3 + 5.), mn2(q * 2.3 + 11.)) + .05 * vec2(mn2(q * 8. + 3.), mn2(q * 8. + 7.));
 float v = mn2(q), gx = mn2(q + vec2(.03, 0.)) - v, gy = mn2(q + vec2(0., .03)) - v;
 return (v - .5) / max(length(vec2(gx, gy)) / .03, .35) * every;
}
vec3 openTone(vec2 p, float clump, float mid) {
 vec3 c = mix(vec3(.37, .46, .23), vec3(.52, .53, .30), smoothstep(.34, .72, mn2(p * .0105 + 4.) * .6 + clump * .28 + mid * .12));
 return mix(c, vec3(.31, .39, .19), .6 * smoothstep(.56, .76, clump * .7 + mid * .3));
}
float townCommon(vec2 p, vec4 rect) {
 float away = length(max(max(rect.xy - p, p - rect.zw), 0.));
 if (away <= 0.) return 1.;
 if (away > 720.) return 0.;
 float reach = 50. + 600. * smoothstep(.22, .78, mn2(p * .0019 + 3.) * .72 + mn2(p * .0071 + 9.) * .28), rag = 60. * (mn2(p * .03 + 1.) - .5);
 return 1. - smoothstep(reach - 35., reach + 35., away + rag);
}
float openPath(vec2 p) {
 float m = abs(way(p, 88., 3.1));
 return ((1. - smoothstep(.35, 1., m)) * .85 + (1. - smoothstep(.8, 3.4, m)) * .25) * smoothstep(.2, .45, mn2(p * .008 + 30.));
}`,Ye=`
${Je}
float seen(float size, float span) { return 1. - smoothstep(size * .45, size * 1.3, span); }
vec3 openLand(vec2 p, float span) {
 float clump = mn2(p * .083 - 2.), mid = mn2(p * .31 + 9.), fine = mn2(p * 1.1 + 2.);
 float k2 = seen(3., span), k3 = seen(.9, span);
 vec3 c = openTone(p, clump, mix(.5, mid, k2));
 c *= 1. + .2 * (mid - .5) * k2 + .2 * (fine - .5) * k3;
 float bare = smoothstep(.57, .72, mn2(p * .046 + 17.) * .55 + mid * .3 + fine * .15);
 c = mix(c, vec3(.52, .45, .33) * (.92 + .16 * fine), .62 * bare);
 float kt = seen(1.1, span) * smoothstep(.006, .03, span); 
 if (kt > 0.) {
 vec2 b = p + 5. * vec2(mn2(p * .17 + 40.), mn2(p * .17 + 60.)), g = vec2(b.x * .83 + b.y * .55, b.y * .83 - b.x * .55) / 1.9, i = floor(g), f = fract(g); float r1 = mh1(i), r2 = mh1(i + 37.), r3 = mh1(i + 91.);
 float size = .08 + .2 * r3 * r3; vec2 o = (f - vec2(size + (1. - 2. * size) * r1, size + (1. - 2. * size) * r2)) / size; float l = length(o);
 float grows = step(1.02 - .85 * smoothstep(.3, .8, clump), fract(r3 * 7.3 + r1));
 vec2 to = normalize(uSun.xz + 1e-4); to = vec2(to.x * .83 + to.y * .55, to.y * .83 - to.x * .55); 
 float on = (1. - smoothstep(.6, 1., l)) * grows * kt * (1. - bare);
 c = mix(c, vec3(.35, .43, .2) * (1. + .45 * dot(o, to)), .7 * on);
 c *= 1. - .2 * grows * kt * (1. - smoothstep(.6, 1.5, length(o + 1.1 * to))) * (1. - on);
 }
 return mix(c, vec3(.60, .53, .41) * (.94 + .12 * fine), min(openPath(p), .9) * seen(2.2, span));
}
vec3 trodden(vec3 base, vec2 p, float span) {
 float broad = mn2(p * .021 + 6.), mid = mn2(p * .12 - 8.), fine = mn2(p * .7 + 13.), k = seen(1.2, span);
 vec3 c = base * mix(vec3(.84, .82, .8), vec3(1.1, 1.08, 1.03), smoothstep(.25, .75, broad * .6 + mid * .4)) * (1. + .12 * (fine - .5) * k);
 c = mix(c, base * vec3(.7, .68, .66), .5 * smoothstep(.66, .8, mid * .65 + fine * .2 * k + broad * .25));
 float m = way(p, 46., 9.7), rut = 1. - smoothstep(.08, .4, abs(abs(m) - .72));
 return c * (1. - .2 * rut * seen(.16, span) * smoothstep(.35, .6, mn2(p * .017 + 21.)));
}`,Xe=`
${qe}
${t}
${Ye}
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
}`,Ze=`
${qe}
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
}`,Qe=`
float dapple(vec2 p, float up) {
 vec2 q = p - uSun.xz / max(uSun.y, 0.25) * up;
 return smoothstep(0.6, 0.72, n2(q * 0.42) * 0.55 + n2(q * 1.7 + 5.0) * 0.45);
}`,$e=`
uniform sampler2D uHeight; uniform vec4 uHRect; uniform float uCurve;
float hAt(ivec2 c) { return texelFetch(uHeight, c, 0).r; }
float ground(vec2 xz) {
 vec2 size = vec2(textureSize(uHeight, 0));
 vec2 g = clamp((xz - uHRect.xy) / uHRect.zw, vec2(0.0), size - 1.001);
 vec2 i = floor(g), f = g - i;
 ivec2 c = ivec2(i);
 float h00 = hAt(c), h10 = hAt(c + ivec2(1, 0)), h01 = hAt(c + ivec2(0, 1)), h11 = hAt(c + ivec2(1, 1));
 float h = f.x + f.y < 1.0 ? h00 + (h10 - h00) * f.x + (h01 - h00) * f.y : h11 + (h01 - h11) * (1.0 - f.x) + (h10 - h11) * (1.0 - f.y);
 return h - uCurve * dot(xz, xz);
}`,et=`
float spruceFoot(float seed) { return 0.05 + 0.13 * fract(seed * 7.31); }`,tt=`
uniform vec2 uNear;
float nearShare(vec2 at, float seed, vec3 eye) {
 if (uNear.y <= 0.0) return 0.0;
 float turns = mix(uNear.x, uNear.y - 4.0, fract(seed * 53.7));
 return 1.0 - smoothstep(turns, turns + 4.0, length(vec3(at.x, ground(at) + 1.7, at.y) - eye));
}
${et}`,nt=`float grain(vec2 px) { return fract(52.9829189 * fract(dot(px, vec2(0.06711056, 0.00583715)))); }`,rt=`
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
uniform sampler2D uShade; uniform float uShadeOn;
${e}
float sunlit(vec2 xz) {
 if (uShadeOn < 0.5) return 1.0;
 vec2 size = vec2(textureSize(uShade, 0));
 return texture(uShade, ((xz - uHRect.xy) / uHRect.zw + 0.5) / size).r;
}`,it=`
${$e}
uniform vec3 uEye; uniform float uTreeR;
${tt}
attribute vec4 aTree;
${se}
varying float vYoung; varying float vBole; varying float vNear; varying vec2 vUv; varying float vKind; varying float vSeed; varying vec3 vW; varying vec3 vRight; varying vec3 vUp; varying vec3 vTo;
void main() {
 float kind = floor(aTree.w), seed = fract(aTree.w);
 vec2 xz = aTree.xy;
 vYoung = aTree.z < 0.0 ? 1.0 : 0.0;
 float low = vYoung > 0.5 ? lowStands(length(vec3(xz.x, ground(xz), xz.y) - uEye)) : 1.0;
 if (low <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 float H = abs(aTree.z) * low * (1.0 - smoothstep(uTreeR * 0.86, uTreeR, length(xz - uEye.xz)));
 float W = H * (kind < 0.5 ? 0.36 : kind < 1.5 ? 0.46 : kind < 2.5 ? 0.52 : kind < 3.5 ? 0.42 : kind < 4.5 ? 0.78 : 1.15) * broadOf(seed);
 vBole = girthOf(kind, H) * stoutOf(kind, seed) * H / max(W, 0.01); 
 vec3 base = vec3(xz.x, ground(xz) - 0.25, xz.y);
 vec3 to = uEye - base;
 float L = max(length(to), 1.0);
 vec3 f = to / L;
 vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), f) + vec3(1e-5, 0.0, 0.0));
 vec3 upB = normalize(cross(f, right));
 vec3 up = normalize(mix(vec3(0.0, 1.0, 0.0), upB, smoothstep(0.35, 0.9, f.y)));
 vec3 p = base + right * position.x * W + up * position.y * H;
 p.xz += leanOf(kind, seed) * position.y * H;
 vUv = vec2(position.x, position.y);
 vNear = nearShare(xz, seed, uEye);
 if (vNear >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 vKind = kind; vSeed = seed; vW = p; vRight = right; vUp = up; vTo = f;
 gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`,at=`
uniform vec4 uHRect; uniform vec2 uFoliage; 
${rt}
${nt}
${et}
varying float vYoung; varying float vBole; varying float vNear; varying vec2 vUv; varying float vKind; varying float vSeed; varying vec3 vW; varying vec3 vRight; varying vec3 vUp; varying vec3 vTo;
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
void main() {
 if (vNear > 0.0 && grain(gl_FragCoord.xy) <= vNear) discard;
#ifdef WINTER_SQUARE
 float bare = 1.0;
#else
 float bare = uFoliage.y;
#endif
 float x = vUv.x, y = vUv.y, k = vKind, s = vSeed;
 float lo, hw, cy;
 if (k < 0.5) { 
 lo = spruceFoot(s); if (vYoung > 0.5) lo = 0.01; float t = clamp((y - lo) / (1.0 - lo), 0.0, 1.0);
 hw = pow(1.0 - t, 0.95) * (0.78 + 0.22 * fract(y * (11.0 + s * 4.0) + s)); cy = 0.4;
 } else if (k < 1.5) { 
 lo = 0.55 + s * 0.1; float t = clamp((y - lo) / (1.0 - lo), 0.0, 1.0);
 float plate = fract(t * (2.6 + 1.2 * s) + s * 5.0 + (x > 0.0 ? 0.45 : 0.0));
 hw = pow(max(0.0, 1.0 - pow(abs(1.7 * t - 0.75), 2.2)), 0.6) * (0.75 + 0.25 * n2(vec2(y * 9.0, s * 9.0))) * (0.42 + 0.62 * smoothstep(0.0, 0.35, plate) * (1.0 - smoothstep(0.7, 1.0, plate))); cy = 0.8;
 } else if (k < 2.5) { 
 lo = 0.28 + s * 0.1; float t = clamp((y - lo) / (1.0 - lo), 0.0, 1.0);
 hw = sqrt(max(0.0, 1.0 - pow(2.0 * t - 1.0, 2.0))) * (1.0 - t * 0.35) * (1.0 - 0.4 * smoothstep(0.6, 1.0, t)); cy = 0.65;
 } else if (k < 3.5) { 
 lo = 0.35; float t = clamp((y - lo) / (1.0 - lo), 0.0, 1.0);
 hw = sqrt(max(0.0, 1.0 - pow(2.0 * t - 1.0, 2.0))) * 0.8 * (1.0 - 0.45 * smoothstep(0.5, 1.0, t)); cy = 0.68;
 } else if (k < 4.5) { 
 lo = 0.22; float t = clamp((y - lo) / (0.97 - lo), 0.0, 1.0);
 hw = sqrt(max(0.0, 1.0 - pow(2.0 * t - 1.0, 2.0))); cy = 0.6;
 } else { 
 lo = 0.0; float t = clamp(y / 0.95, 0.0, 1.0);
 hw = sqrt(max(0.0, 1.0 - pow(1.6 * t - 0.6, 2.0))); cy = 0.45;
 }
 x -= .018*sin(y*9.+s*21.)*y;
 float r = abs(x) / 0.5;
 hw *= 0.8 + 0.34 * n2(vec2(y * 5.0 + s * 13.0, s * 7.0 + (x > 0.0 ? 3.0 : 0.0)));
 if (k > 1.5) {
 float round_ = atan(x * 1.6, y - cy) + s * 6.2832;
 hw *= .74 + .34 * n2(vec2(round_ * 1.9 + s * 43., s * 17.)) + .2 * n2(vec2(round_ * 4.7 + s * 71., s * 29.));
 }
 vec2 q = vec2(x * 7.0, y * (k < 0.5 ? 14.0 : 9.0)) + s * 31.0;
 float clump = n2(q) * 0.5 + n2(q * 2.3) * 0.3 + n2(q * 5.1) * 0.2;
 float detail = 1.-smoothstep(.15,.89,length(fwidth(q)));
 float tuft = mix(.5,n2(q*6.7 + clump*3.1),detail);
 float edge = hw * (.37 + .78*clump + .16*tuft);
 float crown = 1.-smoothstep(edge-.062,edge+.042,r);
 if (k < 1.5) {
 float sweep = k < .5 ? .093 : .047;
 float reach = r / max(.18,hw);
 float lift = y - lo + sweep*(r-.68) + .062*(clump-.46) + .026*(tuft-.5);
 float whorl = fract(lift*(9.+4.*s) + .20*step(0.,x));
 float spray = 1. - abs(2.*whorl-1.);
 float gap = .13 + .33*smoothstep(.14,1.,reach) + .07*(1.-smoothstep(.0,.16,lift));
 float needles = .5 + .61*(clump-.5) + .29*(tuft-.5) + .54*(spray-.49);
 crown *= smoothstep(-.023,.024,lift);
 crown *= mix(1.,smoothstep(gap-.11,gap+.11,needles),detail);
 crown *= 1.-smoothstep(.90,1.,abs(vUv.x)*2.);
 } else {
 crown *= smoothstep(-.012,.02, y - lo + .02 + .2*(clump-.56) + .05*(tuft-.5) - .05*n2(vec2(x*16. + s*37., s*7.)));
 }
 if (k > 1.5 && k < 4.5 && r < hw*.8)
 crown *= smoothstep(.08,.23,n2(q*1.6+7.) + .26*(tuft-.4));
 if (k > 1.5 && bare > 0.5) {
 float side = x > 0. ? 1. : 0., out_ = abs(x) * 2.0, px = fwidth(y), wood = 1e3, first = k > 4.5 ? .02 : lo * .85;
 for (int i = 0; i < 7; i++) {
 float f = float(i), r1 = h1(vec2(f + s*57., side)), r2 = h1(vec2(f*3.1 + side, s*83.));
 float y0 = first + (f + .15 + .7*r1) / 7. * (.86 - first), rise = mix(.34, .85, r2) * (k > 4.5 ? 1.3 : 1.), reach = max(.12, hw * (.75 + .3*r1));
 float at_ = y0 + out_*rise*(.62 + .38*out_/reach), thick = .0085*(1. - .78*min(out_/reach, 1.))*(1.2 - .6*y0);
 if (out_ < reach) wood = min(wood, abs(y - at_)*.8 - thick);
 float o1 = reach*(.28 + .2*r2), o2 = reach*(.5 + .2*r1), b1 = out_ - o1, b2 = out_ - o2;
 if (b1 > 0. && b1 < reach*.5) wood = min(wood, abs(y - (y0 + o1*rise*.75 + b1*(rise + .75)))*.65 - thick*.55);
 if (b2 > 0. && b2 < reach*.45) wood = min(wood, abs(y - (y0 + o2*rise*.85 + b2*max(rise - .42, .02)))*.95 - thick*.5);
 }
 float bough = 1. - smoothstep(px*.2, px*1.3 + .0012, wood);
 vec2 dir = vec2(out_*.6 - y, out_ + y*.45);
 float strokes = n2(vec2(dir.x*95. + side*13. + s*41., dir.y*11.)) * .6 + n2(vec2((y + out_*.2)*120. + s*17., (out_ - y*.3)*14.)) * .4;
 float inside = y > lo*.9 ? 1.-smoothstep(hw*.7, hw*1.08, r + .16*(n2(vec2(y*31., side*7. + s*9.)) - .5)) : 0.;
 float fine = mix(.47, smoothstep(.5, .66, strokes), detail);
 float leader = 1. - smoothstep(.5, 1., abs(x) / max(.02*(1.02 - y), px));
 crown = max(max(bough * step(first, y), leader * step(y, .95)), inside * fine);
 }
 float tw = max(vBole * (1.-.74*y), .5*fwidth(x));
 float trunk = k < 4.5 ? (1.-smoothstep(tw*.8,tw*1.05,abs(x)))*step(y,k < .5 ? .25 : k < 1.5 ? .95 : cy) : 0.;
 float a = max(crown, trunk);
 if (a < 0.4) discard;
 float nx = clamp(x / max(hw * 0.5, 0.05), -1.0, 1.0);
 float ny = clamp((y - cy) / 0.45, -1.0, 1.0);
 vec3 n = normalize(vRight * nx * 0.9 + vUp * ny * 0.55 + vTo * sqrt(max(0.05, 1.0 - nx * nx * 0.8)));
 vec3 leaf = k < 0.5 ? vec3(0.11, 0.18, 0.12) : k < 1.5 ? vec3(0.19, 0.26, 0.15) : k < 2.5 ? vec3(0.32, 0.41, 0.18)
 : k < 3.5 ? vec3(0.29, 0.37, 0.17) : k < 4.5 ? vec3(0.22, 0.30, 0.14) : vec3(0.26, 0.33, 0.17);
 if (k > 1.5 && k < 3.5) leaf = mix(leaf, vec3(0.62, 0.55, 0.20), step(1.0 - max(0.06, 1.1 * uFoliage.x), h1(vec2(s, 3.0))) * (0.5 + 0.5 * n2(q * 0.7)));
 else if (k > 3.5) leaf = mix(leaf, vec3(0.45, 0.34, 0.16), smoothstep(0.35, 1.0, uFoliage.x));
 leaf *= (.7+.91*clump*clump)*(.79+.42*tuft);
 n = normalize(n + vRight*(tuft-.5)*.61 + vUp*(clump-.4)*.74);
 vec2 toSun = vec2(dot(vRight, uSun), dot(vUp, uSun)); toSun /= max(length(toSun), .35);
 vec2 at_ = q + (tuft - .5) * vec2(1.1, .7), far_ = at_ + toSun * .2; 
 float relief = (n2(at_*2.3+5.)*.5 + n2(at_*5.7+9.)*.5) - (n2(far_*2.3+5.)*.5 + n2(far_*5.7+9.)*.5);
 leaf *= 1. + clamp(relief*1.1, -.3, .36) * (1.-smoothstep(.1,.42,length(fwidth(q)))) * (k < 1.5 ? .5 : 1.);
 if (crown <= .5) { float rx = clamp(x/tw, -1., 1.); n = normalize(vRight*rx + vTo*sqrt(max(.04, 1.-rx*rx))); } 
 vec3 bark = k > 1.5 && k < 2.5 ? mix(vec3(0.86, 0.85, 0.80), vec3(0.12, 0.11, 0.10), mix(.24, max(smoothstep(.66, .74, n2(vec2(x / tw * 1.3 + s * 19., y * 95.0 + s * 9.0))), 1. - smoothstep(.02, .075, y + .03*n2(vec2(x / tw * 2., s * 5.)))), detail))
 : k > 0.5 && k < 1.5 ? mix(vec3(0.33, 0.24, 0.17), vec3(0.62, 0.38, 0.22), smoothstep(0.3, 0.55, y)) : vec3(0.27, 0.24, 0.21);
 if (k > 1.5 && bare > 0.5) leaf = vec3(.27,.225,.19)*(.8+.4*tuft);
#ifdef WINTER_SQUARE
 if (k > 1.5) { leaf = mix(leaf, vec3(.8,.86,.93), .34*smoothstep(.5,.8,n2(q*3.3+11.))); }
 else leaf = mix(leaf, vec3(.8,.86,.93), smoothstep(.38,.66,clump+.25*tuft-.1));
#endif
 vec3 base = crown > 0.5 ? leaf : bark;
 float lit = sunlit(vW.xz) * sunShadow(vW + uSun * 2.5);
 float sun = max(dot(n, uSun), 0.0);
 float through = pow(max(dot(-vTo, uSun), 0.0), 4.0) * (1.0 - clump) * crown * 0.8;
 float inner = mix(.77, 1., smoothstep(.08, .85, r));
 vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5) * (1.0 + 0.4 * (1.0 - smoothstep(20.0, 90.0, length(vW - uEye))));
 float fringe = smoothstep(.26,.85,r+.45*clump) * crown;
 vec3 col = base * (amb * inner + uSunColour * (sun*.89 + through) * lit);
 col += leaf * uSunColour * fringe * (.18+.43*max(0.,dot(vRight*nx,uSun))) * lit;
 col = inAir(col, vW, length(vW - uEye));
 gl_FragColor = vec4(col, smoothstep(0.4, 0.7, a));
}`,F=(e,t)=>{let n=Math.sin(e*12.9898+t*78.233)*43758.5453;return n-Math.floor(n)},ot=(e,t)=>e>.3?Math.round(Math.min(1,(e-.3)/.5)*(t/42)):0,st=class{g;cover;radius;mesh;geometry=new w;attr;staging=new Float32Array(16384);spareSpans;places=[];grow(e){let t=new Float32Array(Math.max(e,2*this.staging.length));return t.set(this.staging),this.staging=t}at=new C(1e9,1e9);cells;uniforms;count=0;get list(){return this.attr.array}listed=0;constructor(e,t,n,i=1100){this.g=e,this.cover=t,this.radius=i,this.geometry.setAttribute(`position`,new u([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3)),this.geometry.setIndex([0,1,2,0,2,3]),this.attr=new _(new Float32Array(16384),4),this.geometry.setAttribute(`aTree`,this.attr),this.geometry.instanceCount=0,this.uniforms={...n,uTreeR:{value:i},uNear:{value:new C},uFoliage:n.uFoliage??{value:new C}},this.mesh=new f(this.geometry,new r({vertexShader:it,fragmentShader:at,uniforms:this.uniforms,side:2,alphaToCoverage:!0})),this.mesh.frustumCulled=!1}trodden=null;fallenRound(e,t,n){let r=this.g,i=this.cover,a=[],o=r.dx*r.dz;for(let s=Math.max(1,Math.floor((t-n-r.z0)/r.dz));s<=Math.min(r.rows-2,Math.ceil((t+n-r.z0)/r.dz));s++)for(let c=Math.max(1,Math.floor((e-n-r.x0)/r.dx));c<=Math.min(r.cols-2,Math.ceil((e+n-r.x0)/r.dx));c++){let l=s*r.cols+c,u=ot(i.wood[l],o);if(!u)continue;let d=r.x0+c*r.dx,f=r.z0+s*r.dz;ae(l,u,d,f,r.dx,r.dz,this.places);for(let i of ie(l,u,this.places,d,f,r.dx,r.dz)){let o=Math.sin(i.yaw),s=-Math.cos(i.yaw),c=e=>{let t=i.x+o*e,n=i.z+s*e;return!(r.waterAt(t,n)>.4)&&!(r.brooks&&r.brooks.near(t,n)<1.5)&&!(r.lanes&&r.lanes.near(t,n)<1.5)};Math.hypot(i.x-e,i.z-t)>n||!c(0)||!c(i.long*.5)||!c(i.long)||this.trodden?.(_e(i.x+o*i.long/2,i.z+s*i.long/2,i.yaw,.9,i.long/2+.9))||a.push(i)}}return a}setRadius(e){this.radius=e,this.uniforms.uTreeR.value=e,this.at.set(1e9,1e9),this.cells=void 0}update(e){let t=this.g,n=this.cover,r=this.radius+120,i=Math.round(e.x/140)*140,a=Math.round(e.z/140)*140;if(i===this.at.x&&a===this.at.y)return;this.at.set(i,a);let o={x:i,z:a},s=this.staging,c=0,l=Math.max(1,Math.floor((o.x-r-t.x0)/t.dx)),u=Math.min(t.cols-2,Math.ceil((o.x+r-t.x0)/t.dx)),d=Math.max(1,Math.floor((o.z-r-t.z0)/t.dz)),f=Math.min(t.rows-2,Math.ceil((o.z+r-t.z0)/t.dz)),p=this.cells,m=this.list,h=Math.max(0,u-l+1),g=3*h*Math.max(0,f-d+1),v=this.spareSpans&&this.spareSpans.length>=g?this.spareSpans.fill(0,0,g):new Int32Array(g);this.spareSpans=p?.spans;let y=t.dx*t.dz,b=(e,n,r)=>t.waterAt(e,n)>.4||!!(t.brooks&&t.brooks.near(e,n)<.8)||!!(t.lanes&&t.lanes.near(e,n)<r),x=e=>n.at(n.shrub,e.x,e.z)>.3&&n.at(n.wood,e.x,e.z)<.3&&!b(e.x,e.z,2.2);for(let e=d;e<=f;e++)for(let i=l;i<=u;i++){let a=e*t.cols+i,u=t.x0+i*t.dx,f=t.z0+e*t.dz;if(Math.hypot(u-o.x,f-o.z)>r)continue;let g=3*((e-d)*h+i-l),_=+(Math.hypot(u-o.x,f-o.z)<=le.cells);if(v[g]=c+1,v[g+2]=_,p&&i>=p.i0&&i<=p.i1&&e>=p.j0&&e<=p.j1){let t=3*((e-p.j0)*(p.i1-p.i0+1)+i-p.i0),n=p.spans[t]-1;if(n>=0&&p.spans[t+2]===_){let e=p.spans[t+1];c+e>s.length&&(s=this.grow(c+e));for(let t=n;t<n+e;t++)s[c++]=m[t];v[g+1]=e;continue}}let S=n.wood[a],C=n.shrub[a]*(1-S),w=n.yard[a],T=n.meadow[a]*(1-S),E=ot(S,y),D=Math.round(C*C*(3+4*(.5+.5*Math.sin(u*.017+f*.009)))),O=.5+.5*Math.sin(u*.011+Math.sin(f*.007)*2.1)*Math.sin(f*.013+Math.sin(u*.005)*1.7),k=C>.55&&O>.78&&w<.3?Math.round((O-.7)*14*C):0,ee=+(F(i,e*3.1)<w*.45),A=+(F(i*1.7,e)<T*.06),j=(n.garden?n.garden[a]:0)>.5?2+Math.floor(F(i*2.3,e*1.13)*3):0,M=E+D+k+ee+A+j;if(!M)continue;let N={x:u,z:f,out:0};D+k&&ue(u,f,t.dx,t.dz),ae(a,E,u,f,t.dx,t.dz,this.places);for(let e=0;e<M;e++){let r=e<E?0:F(a,e*1.31),i=e<E?0:F(e*2.17,a),o=e<E?this.places[e].lot:F(a*.37,e+7.7),l,d;e<E?(l=this.places[e].x,d=this.places[e].z):(l=u+(r-.5)*t.dx,d=f+(i-.5)*t.dz,e<E+D+k&&(N=re(a,e-E,l,d),x(N)?(l=N.x,d=N.z):N.out=.7));let p,m;if(e<E)p=o<.34?0:o<.46?1:o<.8?2:o<.9?3:4,m=[22,24,19,21,17][p]*(.72+.5*F(e,a*.11));else if(e<E+D)p=5,m=ce(N,o);else if(e<E+D+k)p=o<.65?2:3,m=6+5*o;else if(e>=M-j){if(!n.inOrchard(l,d))continue;p=4,m=5+3*o}else p=o<.6?2:5,m=p===2?12+8*o:5+4*o;b(l,d,1.2)||(c+4>s.length&&(s=this.grow(c+4)),s[c++]=l,s[c++]=d,s[c++]=m,s[c++]=p+.01+F(a*3.3,e)*.98)}if(_&&E)for(let[e,n]of oe(a,E,u,f,t.dx,t.dz).entries())b(n.x,n.z,2.2)||(c+4>s.length&&(s=this.grow(c+4)),s[c++]=n.x,s[c++]=n.z,s[c++]=-n.height,s[c++]=n.kind+.01+F(a*2.7,e+.5)*.98);if(_&&D)for(let e=0,n=Math.round(D*2.2);e<n;e++){let n=re(a,D+k+e,u+(F(a*5.3,e)-.5)*t.dx,f+(F(a*.71,e+3.1)-.5)*t.dz),r=F(a*1.9,e+.7);x(n)&&(c+4>s.length&&(s=this.grow(c+4)),s[c++]=n.x,s[c++]=n.z,s[c++]=-(.55+1.15*r*(1.1-.5*n.out)),s[c++]=5.01+F(a*4.1,e)*.98)}v[g+1]=c-(v[g]-1)}this.cells={i0:l,j0:d,i1:u,j1:f,spans:v};let S=c/4;this.attr.array.length<c&&(this.geometry.dispose(),this.attr=new _(new Float32Array(Math.ceil(S*1.3)*4),4),this.geometry.setAttribute(`aTree`,this.attr)),this.attr.clearUpdateRanges(),c&&(this.list.set(s.subarray(0,c)),this.attr.addUpdateRange(0,c),this.attr.needsUpdate=!0),this.geometry.instanceCount=S,this.count=S,this.listed++}dispose(){this.geometry.dispose(),this.mesh.material.dispose()}},ct=(e=``)=>`
${$e}
uniform vec2 uFoliage; 
uniform vec3 uEye; uniform float uTime; uniform float uSpacing; uniform float uN; uniform float uFineN; uniform vec4 uWide; uniform vec4 uFine; uniform vec4 uGrid;
uniform sampler2D uCity; uniform vec4 uCityRect; uniform float uCityOn; uniform sampler2D uCover; uniform vec4 uLane;
uniform sampler2D uBrook; uniform vec4 uBrookRect;
attribute float aBlade;
varying vec3 vW; varying vec3 vC; varying float vT;
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
${Ge}
${qe}
${Je}
void main() {
 float id = float(gl_InstanceID), few = uFine.z * uFine.w;
 bool fine = id < few;
 float nn = fine ? uFineN : uN, sp = fine ? uSpacing * 0.5 : uSpacing;
 if (!fine) id -= few;
 vec4 box = fine ? uFine : uWide;
 vec2 cellW = box.xy + vec2(mod(id, box.z), floor(id / box.z)) + (fine ? 0.5 : 0.0);
 vec2 xz = (cellW + 0.15 + 0.7 * vec2(h1(cellW), h1(cellW + 3.7))) * sp;
 float dist = length(xz - uEye.xz);
 float thins = fine ? 1e4 : nn * sp * mix(0.14, 0.24, h1(cellW + 5.1)), thin = smoothstep(thins * 0.75, thins, dist);
 if ((thin >= 1.0 && aBlade > 2.5) || dist > nn * sp * 0.48) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 vec4 foot = projectionMatrix * viewMatrix * vec4(xz.x, ground(xz), xz.y, 1.0);
 vec2 edge = vec2(foot.w) + 1.9 * vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
 if ( foot.w < -1.9 || abs(foot.x) > edge.x || abs(foot.y) > edge.y) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 vec2 size = vec2(textureSize(uLand, 0));
 vec4 lu = landUse(xz, ((xz - uGrid.xy) / uGrid.zw + 0.5) / size);
 Strip st = stripAt(xz);
 bool balk = st.cut < 0.45 || st.edge < 1.7;
 float h; vec3 c; float stiff;
 if (balk) { h = 0.38; c = vec3(0.45, 0.50, 0.30); stiff = 0.3; }
 else if (st.use < 0.5) { h = 0.19; c = vec3(0.80, 0.71, 0.47); stiff = 1.0; }
 else if (st.use < 1.5) { h = st.hs > 0.55 ? 0.07 : 0.0; c = vec3(0.45, 0.58, 0.27); stiff = 0.5; } 
 else if (st.use > 2.5) { h = 0.13; c = mix(vec3(0.50, 0.53, 0.33), vec3(0.58, 0.57, 0.38), st.hs); stiff = 0.35; } 
 else { bool stands = st.hs < 0.55 && uFoliage.y < 0.5; h = stands ? 0.85 : 0.18; c = vec3(0.78, 0.69, 0.42); stiff = stands ? 0.15 : 1.0; }
 h = mix(h, 0.3, lu.y); c = mix(c, mix(vec3(0.47, 0.52, 0.31), vec3(0.38, 0.48, 0.29), n2(xz * 0.03)), lu.y); stiff = mix(stiff, 0.3, lu.y);
 h = mix(h, 0.32, lu.x); c = mix(c, vec3(0.33, 0.42, 0.21), lu.x);
 h = mix(h, 0.08, lu.w); c = mix(c, vec3(0.42, 0.45, 0.28), lu.w);
 c = mix(c, vec3(0.52, 0.47, 0.34), 0.62 * uFoliage.y); h *= 1.0 - 0.3 * uFoliage.y * (1.0 - stiff);
 if (uCityOn > 0.5) {
 vec2 cuv = (xz - uCityRect.xy) / (uCityRect.zw - uCityRect.xy);
 float green = townCommon(xz, uCityRect);
 if (green > h1(cellW + 9.1)) {
 vec3 m = cuv.x > 0.0 && cuv.y > 0.0 && cuv.x < 1.0 && cuv.y < 1.0 ? textureLod(uCity, cuv, 0.0).rgb : vec3(0.0);
 float clump = mn2(xz * .083 - 2.), mid = mn2(xz * .31 + 9.);
 h = (1.0 - smoothstep(.12, .4, max(m.r, max(m.g, m.b)))) * mix(.07, .4, smoothstep(.3, .72, clump * .6 + mid * .4)) * (1.0 - .95 * min(openPath(xz), 1.0));
 c = mix(openTone(xz, clump, mid), vec3(.38, .49, .23), .12); stiff = .3;
 if (abs(xz.x - uLane.x${e?` + ${e}`:``}) < uLane.w && xz.y > uLane.y && xz.y < uLane.z) h = 0.0;
    }
    h *= 1.0 - smoothstep(.004, .02, textureLod(uCover, ((xz - uGrid.xy) / uGrid.zw + 0.5) / vec2(textureSize(uCover, 0)), 0.0).g);
  }
  vec2 buv = (xz - uBrookRect.xy) / uBrookRect.zw;
  if (buv.x > 0.0 && buv.y > 0.0 && buv.x < 1.0 && buv.y < 1.0) {
    vec2 by = textureLod(uBrook, buv, 0.0).rg * 8.0 - 4.0;
    h *= smoothstep(-1.2, .3, by.y);   /* a road of the plan: a fringe of grass at its edge, none in the ruts */
    float shore = by.x, sedge = (1.0 - smoothstep(.7, 2.7, shore)) * smoothstep(.3, .6, n2(xz * .7) * .65 + h1(cellW * 1.9) * .35);
    h = shore < -0.1 ? 0.0 : mix(h * smoothstep(-.1, .5, shore), .95, sedge); c = mix(c, vec3(.33, .43, .19), sedge); stiff = mix(stiff, .45, sedge);
  }
  h *= (0.7 + 0.6 * h1(cellW * 1.3)) * (1.0 - smoothstep(nn * sp * 0.28, nn * sp * 0.48, dist));
  /* the cell's stalks: each at its own place in the cell, a little bent; the wind bends them with the battle's time */
  float b = aBlade;
  /* cut by the sickle a handful at a time: what is left stands in tufts; grass grows in tufts too, its blades leaning out of the middle, thick here and thin there */
  bool cut = stiff > 0.8, soft = stiff < 0.45 && h < 0.6;   /* standing corn and the sedge of a brook are no turf */
  if (soft) h *= mix(0.6, 1.35, smoothstep(0.25, 0.75, n2(xz * 0.8 + 3.0) * 0.6 + n2(xz * 2.3) * 0.4)) * (fine ? 0.7 : 1.0);
  vec2 o = vec2(h1(cellW + b * 1.7), h1(cellW * 1.3 + b)) - 0.5;
  vec2 at = xz + o * sp * (cut ? 0.34 : 0.85);
  float ang = h1(cellW * 2.1 + b) * 6.2831;
  vec2 dir = vec2(cos(ang), sin(ang));
  if (soft) dir = normalize(dir * 0.45 + o * 2.4 + vec2(1e-3));
  vec3 p = position;                                   /* x across the blade, y up 0..1 */
  float hb = h * (.48 + 1.03 * h1(at)) * (b > 2.5 ? 1.0 - thin : 1.0);
  float wide = (cut ? 0.0034 : soft ? 0.0058 : 0.0042) * (1.0 + 0.06 * dist) * (1.0 + 0.45 * thin);
  float sway = (sin(uTime * 1.6 + dot(at, vec2(0.21, 0.13))) * 0.6 + n2(at * 0.15 + uTime * 0.3) * 0.8 - 0.4) * (1.0 - stiff * 0.85);
  vec3 off = vec3(dir.x, 0.0, dir.y) * p.y * p.y * hb * (soft ? mix(0.25, 0.95, h1(at + 2.3)) : mix(.11, .58, h1(at + 2.3)));
  off.x += sway * p.y * p.y * hb * 0.3;
  vec3 w = vec3(at.x, ground(at), at.y) + vec3(-dir.y * p.x * wide, p.y * hb, dir.x * p.x * wide) + off;
  /* one blade in five of the late summer's grass is dry already: straw beside its neighbours, as far as they are faded themselves */
  float tall = smoothstep(0.05, 0.22, h);   /* a short turf is one cloth: its blades differ less, or they lie on it like chaff */
  if (soft && h1(cellW * 3.3 + b) > 0.8) c *= mix(vec3(1.05, 1.01, 1.0), vec3(1.26, 1.06, 1.04), tall);
  vW = w; vC = c * (1.0 + (h1(cellW + b) - 0.5) * mix(0.1, 0.32, tall)); vT = p.y;
  gl_Position = h < 0.02 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,lt=`
uniform vec4 uHRect;
${rt}
varying vec3 vW; varying vec3 vC; varying float vT;
void main() {
 float lit = sunlit(vW.xz) * sunShadow(vW + vec3(0.0, 0.2, 0.0));
 float hb = fract(sin(dot(floor(vW.xz * 2.7), vec2(41.3, 289.1))) * 43758.5453);
 vec3 c = vC * mix(vec3(0.92, 0.97, 0.88), vec3(1.07, 1.02, 0.9), hb) * (0.9 + 0.2 * fract(hb * 7.1));
 vec3 col = c * (mix(uGround, uSky, 0.86) * (0.70 + 0.25 * vT) + uSunColour * (0.42 + 0.34 * vT) * lit);
 float back = pow(max(dot(normalize(vW - uEye), uSun), 0.0), 4.0) * vT * vT;
 col += c * uSunColour * back * 0.9 * lit;
 col = inAir(col, vW, length(vW - uEye));
 gl_FragColor = vec4(col, 1.0);
}`,ut=new b,dt=1.5;function ft(e,t,n,r){let i=e.matrixWorld.elements,a=i[12],o=i[14],s=-i[8],c=-i[10],l=Math.atan2(c,s),u=0,d=0,f=Math.hypot(s,c)<.05;for(let t of[-1,1])ut.set(a,i[13]+t*20,o).project(e),ut.z>-1&&ut.z<1&&Math.abs(ut.x)<=1&&Math.abs(ut.y)<=1&&(f=!0);if(!f)for(let t=0;t<4;t++){ut.set(t&1?1:-1,t&2?1:-1,.5).unproject(e);let n=Math.atan2(ut.z-o,ut.x-a)-l;n-=Math.round(n/(2*Math.PI))*2*Math.PI,u=Math.min(u,n),d=Math.max(d,n)}let p=0,m=0,h=0,g=0,_=e=>{let n=Math.cos(e)*t,r=Math.sin(e)*t;p=Math.min(p,n),m=Math.max(m,n),h=Math.min(h,r),g=Math.max(g,r)};if(f)p=h=-t,m=g=t;else{_(l+u),_(l+d);for(let e=Math.ceil((l+u)/(Math.PI/2));Math.PI/2*e<=l+d;e++)_(Math.PI/2*e)}let v=e=>Math.max(e-dt,-t),y=e=>Math.min(e+dt,t),b=Math.floor((a+v(p))/n)-1,x=Math.floor((o+v(h))/n)-1;r.set(b,x,Math.ceil((a+y(m))/n)-b+1,Math.ceil((o+y(g))/n)-x+1)}var pt=5,mt=class{n;spacing;mesh;geometry=new w;uniforms;constructor(e,t,n,i,a=190,o=.36,s=null,c=null){this.n=a,this.spacing=o,this.brook=new Le(s??{near:()=>4},c);let l=[],d=[],p=[];for(let e=0;e<pt;e++){l.push(-1,0,0,1,0,0,-.72,.55,0,.72,.55,0,0,1,0),d.push(e,e,e,e,e);let t=e*5;p.push(t,t+1,t+3,t,t+3,t+2,t+2,t+3,t+4)}this.geometry.setIndex(p),this.geometry.setAttribute(`position`,new u(l,3)),this.geometry.setAttribute(`aBlade`,new u(d,1)),this.uniforms={...e,uLand:{value:t},uGrid:{value:n},uSpacing:{value:o},uN:{value:a},uFineN:{value:0},uWide:{value:new g},uFine:{value:new g},uCity:i.uCity,uCityRect:i.uCityRect,uCityOn:i.uCityOn,uCover:i.uCover,uLane:{value:new g},uBrook:{value:this.brook.tex},uBrookRect:{value:this.brook.rect}},this.mesh=new f(this.geometry,new r({vertexShader:ct(),fragmentShader:lt,uniforms:this.uniforms,side:2})),this.mesh.frustumCulled=!1,this.mesh.onBeforeRender=(e,t,n)=>this.sees(n),this.setShare(1)}brook;share=1;setShare(e){this.share=e;let t=Math.sqrt(Math.max(0,e)),n=this.uniforms;n.uN.value=Math.max(2,Math.round(this.n*t)),n.uFineN.value=Math.round(this.n/2*Math.min(1,t*1.2))}sees(e){let t=this.uniforms,n=t.uWide.value,r=t.uFine.value;ft(e,t.uN.value*this.spacing*.48,this.spacing,n),ft(e,t.uFineN.value*this.spacing*.24,this.spacing/2,r),this.geometry.instanceCount=n.z*n.w+r.z*r.w,this.mesh.material.uniformsNeedUpdate=!0}update(e,t){this.mesh.visible=t<60&&this.share>0,this.mesh.visible&&this.brook.follow(e.x,e.z)}dispose(){this.geometry.dispose(),this.mesh.material.dispose(),this.brook.dispose()}},ht=new WeakMap,I=[.6,.3,.22],gt=[.5,.24,.18],L=[.92,.89,.82],R=[.94,.9,.78],z=[.86,.68,.24],_t=[.18,.4,.3],vt=[.28,.52,.36],yt=[.74,.22,.16],bt=[.36,.5,.7],xt=[.88,.74,.34],St=[.07,.065,.07],Ct=[.68,.7,.72],wt=[.12,.17,.34],Tt=[.3,.4,.34],B=3,V=4,Et=5,H=6,Dt=class{pos=[];nor=[];col=[];kind=[];ox=0;oz=0;oy=0;c=1;s=0;at(e,t,n,r=0){return this.ox=e,this.oz=t,this.oy=n,this.c=Math.cos(r),this.s=Math.sin(r),this}P(e,t,n){return new b(this.ox+this.c*e-this.s*t,this.oy+n,this.oz+this.s*e+this.c*t)}N(e,t,n){return new b(this.c*e-this.s*t,n,this.s*e+this.c*t).normalize()}v(e,t,n,r){this.pos.push(e.x,e.y,e.z),this.nor.push(t.x,t.y,t.z),this.col.push(n[0],n[1],n[2]),this.kind.push(r)}tri(e,t,n,r,i,a,o,s){let c=new b().subVectors(t,e).cross(new b().subVectors(n,e)).normalize();this.v(e,a??c,r,i),this.v(t,o??c,r,i),this.v(n,s??c,r,i)}quad(e,t,n,r,i,a){this.tri(e,t,n,i,a),this.tri(e,n,r,i,a)}plate(e,t,n,r,i,a){this.quad(e,t,n,r,i,a),this.quad(r,n,t,e,i,a)}lathe(e,t,n,r,i,a,o,s=Math.PI/i){let c=e=>s+e/i*Math.PI*2;for(let s=0;s<r.length-1;s++){let[l,u]=r[s],[d,f]=r[s+1];if(l<.001&&d<.001)continue;let p=d-l,m=f-u,h=Math.hypot(p,m)||1,g=m/h,_=-p/h;for(let r=0;r<i;r++){let i=c(r),p=c(r+1),m=typeof a==`function`?a(r,s):a,h=this.P(e+Math.cos(i)*l,t+Math.sin(i)*l,n+u),v=this.P(e+Math.cos(p)*l,t+Math.sin(p)*l,n+u),y=this.P(e+Math.cos(i)*d,t+Math.sin(i)*d,n+f),b=this.P(e+Math.cos(p)*d,t+Math.sin(p)*d,n+f),x=this.N(Math.cos(i)*g,Math.sin(i)*g,_),S=this.N(Math.cos(p)*g,Math.sin(p)*g,_);d<.001?this.tri(v,h,y,m,o,S,x,this.N(0,0,1)):l<.001?this.tri(h,b,y,m,o,this.N(0,0,-1),S,x):(this.tri(v,h,y,m,o,S,x,x),this.tri(v,y,b,m,o,S,x,S))}}}box(e,t,n,r,i,a,o,s,c=o){let l=[this.P(e,n,i),this.P(t,n,i),this.P(t,r,i),this.P(e,r,i)],u=[this.P(e,n,a),this.P(t,n,a),this.P(t,r,a),this.P(e,r,a)];for(let e=0;e<4;e++)this.quad(l[(e+1)%4],l[e],u[e],u[(e+1)%4],o,s);c&&this.quad(u[0],u[3],u[2],u[1],c,s)}onion(e,t,n,r,i,a,o=L,s=16,c=!0){this.lathe(e,t,n,[[r*.72,0],[r*.72,i],[r*.8,i],[r*.8,i+r*.12]],s,o,B);for(let a=0;a<8;a++){let o=a/8*Math.PI*2+.2,s=Math.cos(o),c=Math.sin(o),l=r*.09,u=r*.73,d=(r,i)=>this.P(e+s*u-c*r,t+c*u+s*r,n+i);i>r*.8&&this.plate(d(-l,i*.3),d(l,i*.3),d(l,i*.75),d(-l,i*.75),St,V)}let l=n+i+r*.12;this.lathe(e,t,l,[[r*.78,0],[r*.98,r*.28],[r*1.06,r*.58],[r*.98,r*.9],[r*.72,r*1.24],[r*.38,r*1.6],[r*.14,r*1.95],[r*.05,r*2.2],[0,r*2.3]],s,a,V);let u=l+r*2.3;return c&&this.cross(e,t,u,Math.max(.9,r*.55)),u}helm(e,t,n,r,i,a,o=16){this.lathe(e,t,n,[[r*.86,0],[r*.86,i],[r*.95,i],[r*.95,i+r*.1]],o,L,B),this.lathe(e,t,n+i*.62,[[r*.9,0],[r*.9,i*.06]],o,R,B);for(let a=0;a<8;a++){let o=a/8*Math.PI*2+.2,s=Math.cos(o),c=Math.sin(o),l=r*.1,u=r*.87,d=(r,i)=>this.P(e+s*u-c*r,t+c*u+s*r,n+i);this.plate(d(-l,i*.18),d(l,i*.18),d(l,i*.55),d(-l,i*.55),St,V)}let s=n+i+r*.1;this.lathe(e,t,s,[[r*.92,0],[r*.98,r*.3],[r*.9,r*.62],[r*.66,r*.95],[r*.32,r*1.2],[r*.1,r*1.38],[0,r*1.45]],o,a,V);let c=s+r*1.45;return this.cross(e,t,c,Math.max(1,r*.6)),c}finial(e,t,n,r){this.lathe(e,t,n,[[r*.08,0],[r*.08,r*.6],[r*.32,r*.75],[r*.36,r*1],[r*.3,r*1.25],[r*.06,r*1.4],[r*.04,r*2.6],[0,r*2.7]],10,z,V)}cross(e,t,n,r){let i=r*.06;this.box(e-i,e+i,t-i,t+i,n,n+r*1.5,z,V),this.box(e-i,e+i,t-r*.42,t+r*.42,n+r*1,n+r*1.12,z,V),this.box(e-r*.42,e+r*.42,t-i,t+i,n+r*1,n+r*1.12,z,V)}tent(e,t,n,r,i,a,o,s,c=z,l=Math.PI/a,u=!0){this.lathe(e,t,n,[[r,0],[r*.02,i],[0,i*1.01]],a,(e,t)=>t===0?o:s,V,l);for(let o=0;o<a;o++){let c=l+o/a*Math.PI*2,u=Math.cos(c),d=Math.sin(c),f=r*.035,p=(r,i,a)=>this.P(e+u*r-d*a,t+d*r+u*a,n+i);this.quad(p(r*1.01,0,-f),p(r*1.01,0,f),p(r*.03,i*.99,f*.2),p(r*.03,i*.99,-f*.2),s,B)}for(let o of[.28,.55])for(let c=0;c<a;c++){let u=l+(c+.5)/a*Math.PI*2,d=Math.cos(u),f=Math.sin(u),p=r*(1-o)*Math.cos(Math.PI/a)+.05,m=r*(1-o)*.12,h=(r,a,s=0)=>this.P(e+d*(p+s)-f*r,t+f*(p+s)+d*r,n+i*o+a);this.plate(h(-m,0,.1),h(m,0,.1),h(0,m*2.2,.1),h(0,m*2.2,.1),s,B),this.plate(h(-m*.5,m*.2,.15),h(m*.5,m*.2,.15),h(m*.5,m*1.1,.15),h(-m*.5,m*1.1,.15),St,V)}let d=n+i;return c&&this.onion(e,t,d-i*.02,Math.max(.6,r*.14),r*.12,c,L,12,u),d}arches(e,t,n,r,i,a,o=.55,s=Math.PI/a){for(let c=0;c<a;c++){let l=s+(c+.5)/a*Math.PI*2,u=Math.cos(l),d=Math.sin(l),f=i*Math.cos(Math.PI/a)+.06,p=i*Math.sin(Math.PI/a)*o,m=r-p,h=(n,r)=>this.P(e+u*f-d*n,t+d*f+u*n,r);this.plate(h(-p,n),h(p,n),h(p,m),h(-p,m),St,V);for(let e=0;e<6;e++){let t=Math.PI-e/6*Math.PI,n=Math.PI-(e+1)/6*Math.PI,r=h(0,m),i=h(Math.cos(t)*p,m+Math.sin(t)*p),a=h(Math.cos(n)*p,m+Math.sin(n)*p);this.tri(r,i,a,St,V),this.tri(r,a,i,St,V)}}}kokoshniks(e,t,n,r,i,a,o=L,s=Math.PI/i){for(let c=0;c<i;c++){let l=s+(c+.5)/i*Math.PI*2,u=Math.cos(l),d=Math.sin(l),f=r*Math.cos(Math.PI/i)+.12,p=Math.min(a,r*Math.sin(Math.PI/i)*.95),m=(r,i)=>this.P(e+u*f-d*r,t+d*f+u*r,n+i),h=[];for(let e=0;e<=8;e++){let t=-p+e/8*p*2,n=Math.abs(t)/p;h.push(m(t,p*(Math.sqrt(Math.max(0,1-n*n))*.9+(1-n)*.55)))}for(let e=0;e<8;e++)this.tri(m(0,0),h[e],h[e+1],o,B),this.tri(m(0,0),h[e+1],h[e],o,B)}}zakomaras(e,t,n,r,i,a,o){for(let[s,c,l,u]of[[!0,e,t/2,r],[!0,e,-t/2,r],[!1,t,e/2,i],[!1,t,-e/2,i]]){let e=c/u;for(let t=0;t<u;t++){let r=-c/2+(t+.5)*e,i=e/2,u=(e,t)=>s?this.P(e,l*1.004,t):this.P(l*1.004,e,t),d=[];for(let e=0;e<=10;e++){let t=Math.PI-e/10*Math.PI;d.push(u(r+Math.cos(t)*i,n+Math.sin(t)*i*.85))}for(let e=0;e<10;e++)this.tri(u(r,n),d[e],d[e+1],a,B),this.tri(u(r,n),d[e+1],d[e],a,B);let f=s?this.P(r,0,n+i*.5):this.P(0,r,n+i*.5);for(let e=0;e<10;e++)this.tri(d[e],d[e+1],f,o,V),this.tri(d[e+1],d[e],f,o,V)}}}pilasters(e,t,n,r,i,a){for(let[o,s,c,l]of[[!0,e,t/2,r],[!0,e,-t/2,r],[!1,t,e/2,i],[!1,t,-e/2,i]])for(let e=1;e<l;e++){let t=-s/2+e*s/l,r=Math.sign(c),i=Math.abs(c)+.15,u=(e,t)=>o?this.P(e,r*i,t):this.P(r*i,e,t);this.plate(u(t-.5,0),u(t+.5,0),u(t+.5,n),u(t-.5,n),a,B)}}windows(e,t,n,r,i,a,o){for(let[s,c,l,u]of[[!0,e,t/2,n],[!0,e,-t/2,n],[!1,t,e/2,r],[!1,t,-e/2,r]])for(let e=0;e<u;e++){let t=-c/2+(e+.5)*(c/u),n=Math.sign(l),r=Math.abs(l)+.08,d=(e,t)=>s?this.P(e,n*r,t):this.P(n*r,e,t);this.plate(d(t-o,i),d(t+o,i),d(t+o,a-o),d(t-o,a-o),St,V),this.plate(d(t-o*.7,a-o),d(t+o*.7,a-o),d(t,a),d(t,a),St,V)}}clocks(e,t,n){for(let r=0;r<4;r++){let i=r/4*Math.PI*2,a=Math.cos(i),o=Math.sin(i),s=(n,r,i=0)=>this.P(a*(e+.1+i)-o*n,o*(e+.1+i)+a*n,t+r);for(let e=0;e<16;e++){let t=e/16*Math.PI*2,r=(e+1)/16*Math.PI*2;this.tri(s(0,0),s(Math.cos(t)*n,Math.sin(t)*n),s(Math.cos(r)*n,Math.sin(r)*n),wt,V),this.tri(s(0,0),s(Math.cos(r)*n,Math.sin(r)*n),s(Math.cos(t)*n,Math.sin(t)*n),wt,V),this.plate(s(Math.cos(t)*n,Math.sin(t)*n,.02),s(Math.cos(r)*n,Math.sin(r)*n,.02),s(Math.cos(r)*n*1.12,Math.sin(r)*n*1.12,.02),s(Math.cos(t)*n*1.12,Math.sin(t)*n*1.12,.02),z,V)}this.plate(s(-.08,0,.05),s(.08,0,.05),s(.08-n*.3,n*.5,.05),s(-.08-n*.3,n*.5,.05),z,V),this.plate(s(-.06,0,.06),s(.06,0,.06),s(.06,-n*.82,.06),s(-.06,-n*.82,.06),z,V)}}geometry(){let e=new S;return e.setAttribute(`position`,new u(this.pos,3)),e.setAttribute(`normal`,new u(this.nor,3)),e.setAttribute(`color`,new u(this.col,3)),e.setAttribute(`aKind`,new u(this.kind,1)),e.computeBoundingSphere(),e}};function Ot(e){let t=e/72.5,n=e=>e*t;return{body:[[n(-44.5),n(-35.8),n(-12.8),n(12.8),n(15)],[n(-35.8),n(-13),n(-14),n(14),n(15)],[n(-13),n(13),n(-21.5),n(21.5),n(15)],[n(-13),n(13),n(21.5),n(33.75),n(15)],[n(-13),n(13),n(-33.75),n(-21.5),n(15)],[n(13),n(19.6),n(-14),n(14),n(15)]],apse:{a:n(19.6),r:n(8.6)},arc:{v:n(58.4),r0:n(34.5),r1:n(45.6),rows:[n(36),n(38.6),n(41.2),n(43.8)],t0:.33,t1:1.117},end:{a0:n(39.5),a1:n(49.5),v0:n(37.6),v1:n(63.3)}}}function kt(e){let t=Ot(e.l),n=Math.cos(e.yaw),r=Math.sin(e.yaw),i=(t,i)=>({x:e.x+n*t+r*i,z:e.z+r*t-n*i}),a=[];for(let[e,n,r,o]of t.body)a.push([i(e,r),i(n,r),i(n,o),i(e,o)]);a.push([i(t.apse.a,-t.apse.r),i(t.apse.a+t.apse.r,-t.apse.r),i(t.apse.a+t.apse.r,t.apse.r),i(t.apse.a,t.apse.r)]);for(let e of[-1,1]){let n=[],r=t.arc;for(let t=0;t<=12;t++){let a=r.t0+(r.t1-r.t0)*t/12;n.push(i(e*r.r1*Math.sin(a),r.v-r.r1*Math.cos(a)))}for(let t=12;t>=0;t--){let a=r.t0+(r.t1-r.t0)*t/12;n.push(i(e*r.r0*Math.sin(a),r.v-r.r0*Math.cos(a)))}a.push(n);let o=t.end;a.push([i(e*o.a0,o.v0),i(e*o.a1,o.v0),i(e*o.a1,o.v1),i(e*o.a0,o.v1)])}return a}var U=`Облик — реконструкция по общему виду здания XVI–XVII вв.: ярусы, пропорции, узоры и цвета без числа из источника.`,At=(e,t,n=1)=>(r,i)=>(r+i*n>>1)%2?e:t,jt=(e,t)=>(n,r)=>(n+r)%2?e:t,Mt=(e,t)=>(n,r)=>r%2?e:t,Nt=(e,t)=>n=>n%2?e:t,Pt=[{match:/^Покровский собор/,note:`${U} Девять храмов на общем подклете: в середине шатровый, вокруг четыре больших столпа по сторонам света и четыре малых между ними, у юго-восточного угла — шатровая колокольня; главы разной формы и узора, кирпичные стены с белым камнем. Поперечник и высота — по файлу плана, это тоже допущение.`,build(e,t){let n=t.w/2,r=t.h,i=r*.1;e.lathe(0,0,0,[[n*.86,0],[n*.86,i],[n*.9,i],[n*.9,i+.6],[0,i+.6]],8,I,Et,Math.PI/8),e.arches(0,0,.6,i-.6,n*.86,16,.5,0),e.lathe(0,0,i+.6,[[n*.9,0],[n*.9,1.1],[n*.88,1.1]],16,L,B);let a=i+.6,o=n*.3;e.lathe(0,0,a,[[o,0],[o,r*.36],[o*1.05,r*.36],[o*1.05,r*.37],[o*.95,r*.37],[o*.95,r*.44]],8,e=>e%2?I:gt,Et),e.windows(o*1.2,o*1.2,1,1,r*.16,r*.28,o*.12),e.kokoshniks(0,0,a+r*.37,o*1.02,8,o*.38),e.kokoshniks(0,0,a+r*.405,o*.92,8,o*.3,R,0),e.tent(0,0,a+r*.44,o*.95,r*.36,8,vt,L,z);let s=[At(yt,_t),jt(z,vt),At(xt,_t,2),Mt(yt,L),Nt(bt,L),At(vt,xt),jt(yt,xt),Mt(_t,z)];for(let t=0;t<8;t++){let i=t%2==0,o=t/8*Math.PI*2,c=i?n*.6:n*.56,l=Math.cos(o)*c,u=Math.sin(o)*c,d=i?n*.17:n*.12,f=i?r*.42:r*.3;e.lathe(l,u,a,[[d,0],[d,f*.78],[d*1.06,f*.78],[d*1.06,f*.8],[d*.9,f*.8],[d*.9,f]],i?8:12,e=>e%2?I:gt,Et),e.windows(d*1.5,d*1.5,1,1,f*.35,f*.6,d*.14),e.kokoshniks(l,u,a+f*.8,d*.92,i?8:6,d*.42),e.onion(l,u,a+f,d*(i?.95:1),d*(i?1.5:1.3),s[t],L)}let c=n*.74,l=n*.74,u=n*.11,d=r*.2;e.box(c-u,c+u,l-u,l+u,0,d,I,Et,null),e.lathe(c,l,d,[[u*1.15,0],[u*1.15,r*.09],[u*1.25,r*.09],[u*1.25,r*.1]],8,L,B),e.arches(c,l,d+.4,d+r*.085,u*1.15,8,.6),e.tent(c,l,d+r*.1,u*1.05,r*.16,8,_t,L,z)}},{match:/^Колокольня Ивана Великого/,note:`${U} Столп из восьмериков, сужающихся кверху; два яруса звонов с арками на все восемь сторон; барабан с кокошниками и золочёная глава. Высота — по файлу плана (допущение). Пристройки у столпа не нарисованы: их облика и места в источниках пакета нет.`,build(e,t){let n=t.w/2,r=t.h;e.lathe(0,0,0,[[n,0],[n,r*.37],[n*1.06,r*.37],[n*1.06,r*.385],[n*.95,r*.385]],8,L,B),e.arches(0,0,r*.17,r*.29,n,8,.3),e.lathe(0,0,r*.385,[[n*.95,0],[n*.95,r*.09],[n*1,r*.09],[n*1,r*.1],[n*.8,r*.1]],8,R,B),e.arches(0,0,r*.39,r*.47,n*.95,8,.62),e.lathe(0,0,r*.485,[[n*.8,0],[n*.8,r*.11],[n*.85,r*.11],[n*.85,r*.12],[n*.76,r*.12]],8,L,B),e.arches(0,0,r*.53,r*.59,n*.8,8,.3),e.lathe(0,0,r*.605,[[n*.76,0],[n*.76,r*.08],[n*.8,r*.08],[n*.8,r*.09],[n*.64,r*.09]],8,R,B),e.arches(0,0,r*.61,r*.68,n*.76,8,.62),e.lathe(0,0,r*.695,[[n*.62,0],[n*.62,r*.1],[n*.66,r*.1],[n*.66,r*.108]],16,L,B),e.kokoshniks(0,0,r*.79,n*.64,12,n*.16,R,0),e.helm(0,0,r*.8,n*.52,r*.055,z)}},{match:/^Спасская башня/,note:`${U} Проездная башня под надстройкой XVII в.: белокаменное кружево углов, ярус часов с циферблатом на каждую сторону, восьмерик звона с арками, шатёр. Высота четверика и шатра — по файлу плана (допущение). Бартенев (1912, с. 131) называет её «самой высокой и красивейшей башней Московского Кремля». Четверик белёный, как и стены Кремля в 1812 г. (С. П. Бартенев, 1912, с. 57, 107—108); надстройка кирпично-красная со светлыми деталями — по описанию картины Ф. Алексеева «Красная площадь в Москве» (1801), с изображением не сверено; кирпич в местах, где побелка сошла, — реконструкция.`,build(e,t){let n=t.w/2,r=t.height,i=t.tent;e.box(-n,n,-n,n,0,r,I,H,null),e.box(-n-.15,n+.15,-n-.15,n+.15,r*.46,r*.48,L,B),e.box(-n-.4,n+.4,-n-.4,n+.4,r-1.2,r,L,B);let a=n*.8,o=n*.68;e.box(-a,a,-a,a,r,r+i*.17,I,Et,null),e.arches(0,0,r+i*.03,r+i*.15,a*1.414,4,.36,Math.PI/4);for(let[t,n]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.tent(t*a*.9,n*a*.9,r+i*.17,.9,i*.14,4,L,L,z,Math.PI/4,!1);e.box(-o,o,-o,o,r+i*.17,r+i*.35,I,Et,null),e.box(-o-.3,o+.3,-o-.3,o+.3,r+i*.33,r+i*.35,L,B),e.clocks(o,r+i*.26,o*.62),e.lathe(0,0,r+i*.35,[[o*.98,0],[o*.98,i*.15],[o*1.05,i*.15],[o*1.05,i*.165]],8,I,Et),e.arches(0,0,r+i*.36,r+i*.48,o*.98,8,.55),e.tent(0,0,r+i*.515,o*.95,i*.43,8,vt,L,null),e.finial(0,0,r+i*.94,1.6)}},{match:/^Никольская башня/,note:`${U} Бартенев (1912, с. 173): высокая надстройка — XIX в.; верх взорван в 1812 г. Какой верх стоял в сентябре 1812 г., пакет не говорит: восьмерик и шатёр здесь — реконструкция. Белёная, как и стены Кремля в 1812 г. (С. П. Бартенев, 1912, с. 57, 107—108); кирпич в местах, где побелка сошла, — реконструкция.`,build(e,t){let n=t.w/2,r=t.height,i=t.tent;e.box(-n,n,-n,n,0,r,I,H,null),e.box(-n-.4,n+.4,-n-.4,n+.4,r-1.2,r,L,B);for(let[t,a]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.tent(t*n*.9,a*n*.9,r,.8,i*.22,8,L,L,null,0,!1);e.lathe(0,0,r,[[n*.78,0],[n*.78,i*.2],[n*.84,i*.2],[n*.84,i*.22]],8,I,H),e.arches(0,0,r+i*.03,r+i*.18,n*.78,8,.5),e.tent(0,0,r+i*.22,n*.72,i*.72,8,_t,L,null),e.finial(0,0,r+i*.93,1.4)}},{match:/^Троицкая башня/,note:`${U} Проездная башня: четверик, над ним уступами ярусы с белокаменными башенками по углам, восьмерик звона и шатёр. Высоты — по файлу плана (допущение). Белёная, как и стены Кремля в 1812 г. (С. П. Бартенев, 1912, с. 57, 107—108); кирпич в местах, где побелка сошла, — реконструкция.`,build(e,t){let n=t.w/2,r=t.height,i=t.tent;e.box(-n,n,-n,n,0,r,I,H,null),e.box(-n-.4,n+.4,-n-.4,n+.4,r-1.2,r,L,B);let a=n*.82,o=n*.66;e.box(-a,a,-a,a,r,r+i*.14,I,H,null);for(let[t,n]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.tent(t*a*.9,n*a*.9,r+i*.14,.9,i*.13,4,L,L,z,Math.PI/4,!1);e.box(-o,o,-o,o,r+i*.14,r+i*.3,I,H,null),e.arches(0,0,r+i*.17,r+i*.27,o*1.414,4,.34,Math.PI/4),e.lathe(0,0,r+i*.3,[[o*.95,0],[o*.95,i*.14],[o*1.02,i*.14],[o*1.02,i*.155]],8,I,H),e.arches(0,0,r+i*.31,r+i*.42,o*.95,8,.55),e.tent(0,0,r+i*.455,o*.92,i*.48,8,vt,L,null),e.finial(0,0,r+i*.93,1.5)}},{match:/^Боровицкая башня/,note:`${U} Башня уступами: три четверика, уменьшающиеся кверху, восьмерик и шатёр. Высоты — по файлу плана (допущение). Белёная, как и стены Кремля в 1812 г. (С. П. Бартенев, 1912, с. 57, 107—108); кирпич в местах, где побелка сошла, — реконструкция.`,build(e,t){let n=t.w/2,r=t.height,i=t.tent;e.box(-n,n,-n,n,0,r*.62,I,H,null),e.box(-n-.3,n+.3,-n-.3,n+.3,r*.6,r*.62,L,B),e.box(-n*.8,n*.8,-n*.8,n*.8,r*.62,r*.84,I,H,null),e.box(-n*.8-.3,n*.8+.3,-n*.8-.3,n*.8+.3,r*.82,r*.84,L,B),e.box(-n*.62,n*.62,-n*.62,n*.62,r*.84,r*1.04,I,H,null),e.box(-n*.62-.3,n*.62+.3,-n*.62-.3,n*.62+.3,r*1.02,r*1.04,L,B),e.lathe(0,0,r*1.04,[[n*.5,0],[n*.5,i*.16],[n*.55,i*.16],[n*.55,i*.17]],8,I,H),e.arches(0,0,r*1.04+i*.02,r*1.04+i*.14,n*.5,8,.5),e.tent(0,0,r*1.04+i*.17,n*.48,i*.6,8,_t,L,null),e.finial(0,0,r*1.04+i*.75,1.2)}},{match:/^Водовзводная башня/,note:`${U} Круглая угловая башня у реки: цилиндр с белокаменным поясом, над машикулями — ярус с арками, шатёр и дозорная вышка. Высоты — по файлу плана (допущение). Белёная, как и стены Кремля в 1812 г. (С. П. Бартенев, 1912, с. 57, 107—108); кирпич в местах, где побелка сошла, — реконструкция.`,build(e,t){let n=t.height,r=t.tent;e.lathe(0,0,0,[[6.48,0],[6,n*.25],[6,n*.88],[6*1.12,n*.94],[6*1.12,n],[4.92,n]],24,(e,t)=>t===3||t===4?L:I,H),e.lathe(0,0,n*.48,[[6*1.01,0],[6*1.01,.5]],24,L,B),e.lathe(0,0,n,[[6*.8,0],[6*.8,r*.2],[5.16,r*.2],[5.16,r*.22]],16,I,H),e.arches(0,0,n+r*.03,n+r*.18,6*.8,12,.5),e.tent(0,0,n+r*.22,4.68,r*.52,16,_t,L,null);let i=n+r*.72;e.lathe(0,0,i,[[6*.2,0],[6*.2,r*.1],[1.56,r*.1],[.12,r*.2],[0,r*.2]],8,(e,t)=>t===0?I:_t,H),e.arches(0,0,i+.3,i+r*.09,6*.2,8,.6),e.finial(0,0,i+r*.19,1.1)}},{match:/^Успенский собор/,note:`${U} Белокаменный куб, фасады разделены лопатками на прясла, поверху — закомары; пояс аркатуры, узкие окна, апсиды с востока; пять золочёных шлемовидных глав на высоких барабанах. Бартенев (1912, с. 173): собор возобновлён и освящён 30 августа 1813 г. — здесь вид до разорения 1812 г.`,build(e,t){let n=t.l,r=t.w,i=t.h;e.box(-n/2,n/2,-r/2,r/2,0,i,L,B,[.5,.55,.52]),e.pilasters(n,r,i,4,3,R),e.box(-n/2-.2,n/2+.2,-r/2-.2,r/2+.2,i*.48,i*.52,R,B),e.windows(n,r,4,3,i*.56,i*.8,.45),e.zakomaras(n,r,i,4,3,L,[.55,.6,.56]);for(let t=0;t<5;t++){let a=(t-2)*r*.17;e.lathe(n/2,a,0,[[r*.075,0],[r*.075,i*.5],[r*.05,i*.55],[0,i*.58]],12,L,B,0)}e.helm(0,0,i+r*.08,r*.15,i*.5,z);for(let[t,a]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.helm(t*n*.26,a*r*.27,i+r*.05,r*.115,i*.42,z)}},{match:/^Архангельский собор/,note:`${U} Собор в два яруса с карнизом посредине, лопатки-пилястры, закомары-раковины поверху; пять глав: средняя золочёная, угловые серебристые (цвета — реконструкция). Лабом (1814, с. 207): «церковь Святого Михаила, назначенная для погребения государей».`,build(e,t){let n=t.l,r=t.w,i=t.h;e.box(-n/2,n/2,-r/2,r/2,0,i,L,B,[.5,.55,.52]),e.pilasters(n,r,i,5,3,R),e.box(-n/2-.45,n/2+.45,-r/2-.45,r/2+.45,i*.5,i*.56,R,B),e.windows(n,r,5,3,i*.18,i*.4,.55),e.windows(n,r,5,3,i*.64,i*.84,.45),e.zakomaras(n,r,i,5,3,R,[.55,.58,.55]),e.lathe(n/2,0,0,[[r*.2,0],[r*.2,i*.7],[r*.14,i*.8],[0,i*.84]],14,L,B,0),e.helm(0,0,i+r*.08,r*.16,i*.55,z);for(let[t,a]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.helm(t*n*.27,a*r*.28,i+r*.05,r*.11,i*.45,Ct)}},{match:/^Храм у дворца/,note:`${U} Знак у дворца на плане не подписан. Облик дан как у Благовещенского собора, стоявшего у дворца, — по положению знака, это допущение редакции: галереи вокруг, ярусы кокошников, девять золочёных глав.`,build(e,t){let n=t.l,r=t.w,i=t.h;e.box(-n/2-2.6,n/2+2.6,-r/2-2.6,r/2+2.6,0,i*.36,L,B,[.5,.55,.52]),e.windows(n+5.2,r+5.2,5,4,i*.12,i*.3,.6),e.box(-n/2,n/2,-r/2,r/2,0,i*.82,L,B,[.5,.55,.52]),e.windows(n,r,3,3,i*.46,i*.7,.35),e.zakomaras(n,r,i*.82,3,3,R,[.62,.55,.32]),e.kokoshniks(0,0,i*.95,r*.3,8,r*.1,L,0),e.helm(0,0,i,r*.14,i*.4,z);for(let[t,a]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.helm(t*n*.25,a*r*.25,i*.9,r*.09,i*.34,z);for(let[t,a]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.onion(t*(n/2+1.6),a*(r/2+1.6),i*.36,r*.06,i*.18,z)}},{match:/^Петропавловский собор/,note:`${U.replace(`XVI–XVII`,`XVIII`)} Модель для Петербурга: зал с лопатками и окнами, купол на барабане над восточной частью, с запада — колокольня ярусами под золочёным шпилем. Место и размеры — по плану, который кладёт агент городов; без них — пропорции редакции.`,build(e,t){let n=t.l>30?t.l:60,r=t.w>20?t.w:27,i=t.h>12?t.h:20,a=[.9,.78,.56];e.box(-n/2,n/2,-r/2,r/2,0,i,a,B,_t),e.pilasters(n,r,i,7,3,L),e.windows(n,r,7,3,i*.25,i*.8,.9),e.box(-n/2-.4,n/2+.4,-r/2-.4,r/2+.4,i-1.2,i,L,B,_t),e.lathe(n*.22,0,i,[[r*.2,0],[r*.2,i*.5],[r*.22,i*.5],[r*.22,i*.55]],16,a,B),e.lathe(n*.22,0,i*1.55,[[r*.21,0],[r*.2,r*.1],[r*.13,r*.2],[r*.04,r*.26],[0,r*.27]],16,_t,V),e.lathe(n*.22,0,i*1.55+r*.26,[[r*.05,0],[r*.05,r*.12],[r*.08,r*.18],[0,r*.32]],12,z,V);let o=-n/2-r*.25,s=r*.42;e.box(o-s,o+s,-s,s,0,i*1.5,a,B,null),e.pilasters(s*2,s*2,i*1.5,3,3,L),e.box(o-s*.8,o+s*.8,-s*.8,s*.8,i*1.5,i*2.2,a,B,null),e.arches(o,0,i*1.6,i*2.1,s*.8*1.414,4,.4,Math.PI/4),e.box(o-s*.62,o+s*.62,-s*.62,s*.62,i*2.2,i*2.8,a,B,null),e.arches(o,0,i*2.28,i*2.72,s*.62*1.414,4,.4,Math.PI/4),e.lathe(o,0,i*2.8,[[s*.56,0],[s*.56,i*.25],[s*.4,i*.45],[s*.18,i*.55]],8,z,V),e.lathe(o,0,i*3.35,[[s*.18,0],[s*.06,i*1.6],[s*.02,i*2.2],[0,i*2.25]],8,z,V),e.finial(o,0,i*5.55,1.3)}},{match:/^Адмиралтейство/,note:`${U.replace(`XVI–XVII`,`XVIII — начала XIX`)} Модель для Петербурга: башня над аркой проезда, ярус колоннады, купол и золочёный шпиль; по сторонам — корпуса. Место и размеры — по плану, который кладёт агент городов; без них — пропорции редакции.`,build(e,t){let n=t.l>30?t.l:0,r=t.h>12?t.h:16,i=[.93,.83,.55];n>0&&(e.box(-n/2,n/2,-8,8,0,r,i,B,Tt),e.windows(n,16,Math.max(3,Math.round(n/9)),2,r*.2,r*.75,.8));let a=12.5,o=r*1.35;e.box(-12.5,a,-12.5,a,0,o,i,B,null),e.box(-12.9,12.9,-12.9,12.9,o-1.4,o,L,B),e.arches(0,0,.2,o*.62,a*1.414,4,.55,Math.PI/4);let s=a*.78;e.box(-9.75*.8,s*.8,-9.75*.8,s*.8,o,o+9,i,B,null);for(let t=0;t<28;t++){let n=Math.floor(t/7),r=-9.75+(t%7+.5)*(2*s/7),i=n===0?r:n===1?s:n===2?-r:-9.75,a=n===0?-9.75:n===1?r:n===2?s:-r;e.lathe(i,a,o,[[.45,0],[.42,8.2],[.6,8.4],[.6,9]],8,L,B)}e.box(-10.35,10.35,-10.35,10.35,o+9,o+11,L,B),e.lathe(0,0,o+11,[[s*.62,0],[s*.6,2.2],[s*.4,4.6],[s*.16,6]],16,z,V),e.lathe(0,0,o+17,[[s*.16,0],[s*.05,22],[s*.015,30],[0,31]],8,z,V),e.finial(0,0,o+47,1.2)}},{match:/^Казанский собор/,note:`План собора, четыре ряда колонн полукруглой колоннады к Невскому с павильонами на концах, портики и их фронтоны — по плану и северному фасаду в книге A. B. Granville (1828); длина креста 34 сажени и высота с крестом 33 сажени 8 вершков — по И. Пушкарёву (1839, с. 171, 174), колонны в 35 футов — по Гранвиллу (с. 186). Стены и колонны из пудожского камня, жёлто-серого, — по Пушкарёву. Барабан, купол, фонарь и крест — в пропорциях гравюры Гранвилла, вытянутых до высоты Пушкарёва (на гравюре они ниже); окна, балюстрада и цвет кровли — реконструкция.`,build(e,t){let n=Ot(t.l>30?t.l:72.5),r=(t.l>30?t.l:72.5)/72.5,i=[.8,.75,.62],a=[.86,.82,.7],o=[.44,.47,.48],s=[.66,.69,.71],c=[.58,.61,.64],l=(t,n,r)=>e.P(t,-n,r),u=1.3*r,d=10.67*r,f=u+d,p=15*r,m=17.5*r,h=(t,n)=>{let i=.6*r;e.lathe(t,-n,u,[[i*1.2,0],[i*1.2,.45*r],[i,.6*r],[i*.86,d-1.2*r],[i*.95,d-1.1*r],[i*1.3,d],[0,d]],8,a,B)};for(let[t,a,o,s]of n.body)e.box(t-.8*r,a+.8*r,-(s+.8*r),-(o-.8*r),0,u,i,B);let g=[n.body[1],n.body[2],n.body[5]].map(([e,t,n,r])=>[e,t,n,r]);for(let[t,n,s,c]of g)e.box(t,n,-c,-s,u,p,i,B,null),e.box(t-.35*r,n+.35*r,-(c+.35*r),-(s-.35*r),p-1.1*r,p,a,B,null),e.box(t+.3*r,n-.3*r,-(c-.3*r),-(s+.3*r),p,m,i,B,o);for(let[t,n,i,a]of g)for(let[o,s,c,u]of[[t,n,a,1],[t,n,i,-1]]){let t=s-o,n=Math.max(1,Math.floor(t/(6*r)));for(let i=0;i<n;i++){let a=o+(i+.5)*t/n,s=c+u*.08*r,d=.9*r;e.plate(l(a-d,s,4.2*r),l(a+d,s,4.2*r),l(a+d,s,10.4*r),l(a-d,s,10.4*r),St,V)}}e.lathe(n.apse.a,0,u,[[n.apse.r,0],[n.apse.r,p-u],[n.apse.r*.96,p-u],[n.apse.r*.8,p-u+1.6*r],[n.apse.r*.45,p-u+3*r],[0,p-u+3.4*r]],16,i,B);let _=(t,n,i,s,c)=>{let u=(e,t,n)=>c?l(e,t,n):l(t,e,n),d=(t,n,r,i,a,o,s,l)=>{c?e.box(t,n,-i,-r,a,o,s,B,l):e.box(r,i,-n,-t,a,o,s,B,l)},m=t,g=n,_=Math.sign(g-m),v=s-i;for(let e of[.9*r,3.6*r])for(let t=0;t<6;t++){let n=i+v*(.07+.86*t/5),r=m+_*e;c?h(r,n):h(n,r)}d(Math.min(m,g),Math.max(m,g),i,s,f,p,a,null);let y=p+4.5*r,b=(i+s)/2,x=u(m,i,p),S=u(m,s,p),C=u(m,b,y),w=u(g,i,p),T=u(g,s,p),E=u(g,b,y);e.plate(x,S,C,C,a,B),e.plate(w,T,E,E,a,B),e.plate(x,C,E,w,o,V),e.plate(C,S,T,E,o,V)};_(n.body[0][0],n.body[0][1],n.body[0][2],n.body[0][3],!0),_(n.body[3][3],n.body[3][2],n.body[3][0],n.body[3][1],!1),_(n.body[4][2],n.body[4][3],n.body[4][0],n.body[4][1],!1),e.box(-13*r,13*r,-14*r,14*r,u,20.5*r,i,B,o),e.lathe(0,0,20.5*r,[[11.6*r,0],[11.6*r,1.5*r],[10.4*r,1.5*r],[10.4*r,2.8*r],[9.4*r,2.8*r],[9.4*r,4.1*r]],32,i,B);let v=24.6*r,y=36.1*r,b=8.3*r;e.lathe(0,0,v,[[b,0],[b,y-v]],16,i,B,0);for(let t=0;t<16;t++){let n=t/16*Math.PI*2,i=Math.cos(n),o=Math.sin(n),s=(t+.5)/16*Math.PI*2,c=Math.cos(s),l=Math.sin(s),u=b+.12*r,d=b*Math.cos(Math.PI/16)+.06*r,f=.42*r,p=.75*r,m=(t,n)=>e.P(i*u-o*t,o*u+i*t,v+n);e.plate(m(-f,0),m(f,0),m(f,y-v),m(-f,y-v),a,B);let h=(t,n)=>e.P(c*d-l*t,l*d+c*t,v+n);e.plate(h(-p,2.4*r),h(p,2.4*r),h(p,8.4*r),h(-p,8.4*r),St,V)}e.lathe(0,0,y,[[b*1.07,0],[b*1.07,1.5*r],[b*1.03,1.5*r],[b*1.03,5.1*r],[b*.99,5.1*r],[b*.99,7.6*r]],32,a,B);let x=y+7.6*r,S=b*.99;e.lathe(0,0,x,[[S,0],[S*.99,1.9*r],[S*.94,3.8*r],[S*.85,5.6*r],[S*.7,7.3*r],[S*.5,8.8*r],[S*.3,9.9*r],[1.6*r,10.4*r],[1.6*r,10.5*r]],32,e=>e%2?s:c,V);let C=x+10.5*r;e.lathe(0,0,C,[[1.6*r,0],[1.6*r,4.9*r],[1.85*r,4.9*r],[1.3*r,6.2*r],[.32*r,7.7*r],[0,7.8*r]],12,s,V),e.arches(0,0,C+.6*r,C+4.4*r,1.62*r,8,.5),e.lathe(0,0,C+7.7*r,[[.2*r,0],[.7*r,.4*r],[.82*r,.85*r],[.62*r,1.35*r],[.18*r,1.6*r],[0,1.62*r]],12,z,V),e.cross(0,0,C+9.3*r,(70.8*r-(C+9.3*r))/1.5);let w=n.arc,T=(e,t,n,r)=>l(e*t*Math.sin(n),w.v-t*Math.cos(n),r),E=(t,n,r,i,a,o,s)=>{for(let c=0;c<16;c++){let l=w.t0+(w.t1-w.t0)*c/16,u=w.t0+(w.t1-w.t0)*(c+1)/16;for(let s of[n,r])e.plate(T(t,s,l,i),T(t,s,u,i),T(t,s,u,a),T(t,s,l,a),o,B);s&&(e.plate(T(t,n,l,a),T(t,r,l,a),T(t,r,u,a),T(t,n,u,a),o,B),e.plate(T(t,n,l,i),T(t,r,l,i),T(t,r,u,i),T(t,n,u,i),o,B))}for(let s of[w.t0,w.t1])e.plate(T(t,n,s,i),T(t,r,s,i),T(t,r,s,a),T(t,n,s,a),o,B)};for(let t of[-1,1]){E(t,w.r0,w.r1,0,u,i,!0);for(let e of w.rows)for(let n=0;n<12;n++){let r=w.t0+.035+(w.t1-w.t0-.07)*n/11;h(t*e*Math.sin(r),w.v-e*Math.cos(r))}E(t,w.r0+.6*r,w.r1-.6*r,f,p,a,!0),E(t,w.r0+.6*r,w.r0+1.1*r,p,p+1.6*r,a,!0),E(t,w.r1-1.1*r,w.r1-.6*r,p,p+1.6*r,a,!0);let s=n.end,c=t>0?s.a0:-s.a1,d=t>0?s.a1:-s.a0;e.box(c-.6*r,d+.6*r,-(s.v1+.6*r),-(s.v0-.6*r),0,u,i,B),e.box(c,d,-s.v1,-s.v0,u,p,i,B,null),e.box(c+.4*r,d-.4*r,-(s.v1-.4*r),-(s.v0+.4*r),p,19.5*r,a,B,o);let m=t*w.r0*Math.sin(w.t1),g=t*w.r1*Math.sin(w.t1),_=w.v-w.r0*Math.cos(w.t1);e.box(Math.min(m,g,t*s.a0),Math.max(m,g,t*s.a0),-(_+4*r),-(s.v0-.5*r),u,p,i,B,o);for(let e of[.12,.3,.7,.88])h(c+(d-c)*e,s.v1+1.1*r);e.box(c,d,-(s.v1+1.7*r),-s.v1,f,p,a,B,o),e.plate(l(c+(d-c)*.4,s.v1+.05*r,u),l(c+(d-c)*.6,s.v1+.05*r,u),l(c+(d-c)*.6,s.v1+.05*r,f-1*r),l(c+(d-c)*.4,s.v1+.05*r,f-1*r),St,V)}}},{match:/^Стройка Исаакиевского собора/,note:`Забор вокруг работ, «почти доходивший до угла позднейшего здания синода», и дрова за ним — по А. Е. Преснякову (1926, с. 117–118) и М. А. Корфу (1857, с. 208); очертание забора — по плану 1776 г. и этим словам. Высота забора, кладка фундамента над землёй, подъёмные мачты, груды камня и сараи мастеров — реконструкция: как выглядели работы в декабре 1825 г., источники пакета не говорят.`,build(e,t){let n=t.poly??[];if(n.length<3)return;let r=[.36,.3,.23],i=[.42,.35,.27],a=[.27,.22,.17],o=[.5,.42,.4],s=[.58,.5,.47],c=[.46,.34,.22],l=[.72,.6,.44],u=(t,n,r)=>e.P(t,n,r);for(let t=0;t<n.length;t++){let o=n[t],s=n[(t+1)%n.length],c=Math.hypot(s.a-o.a,s.b-o.b),l=(s.a-o.a)/c,d=(s.b-o.b)/c,f=Math.max(1,Math.round(c/1.5));for(let n=0;n<f;n++){let s=n/f*c,p=(n+1)/f*c,m=3.2-.25*Math.abs(Math.sin(t*7.1+n*1.37));if(e.plate(u(o.a+l*s,o.b+d*s,-.2),u(o.a+l*p,o.b+d*p,-.2),u(o.a+l*p,o.b+d*p,m),u(o.a+l*s,o.b+d*s,m),n%3?r:i,B),n%2==0){let t=o.a+l*s,n=o.b+d*s;e.box(t-.12,t+.12,n-.12,n+.12,-.2,3.5,a,B)}}}let d=0,f=0;for(let e=0;e<n.length;e++){let t=n[e],r=n[(e+1)%n.length],i=Math.hypot(r.a-t.a,r.b-t.b);i>d&&(d=i,f=e)}let p=n[f],m=n[(f+1)%n.length],h=(m.a-p.a)/d,g=(m.b-p.b)/d,_=0,v=0;for(let e of n)_+=e.a,v+=e.b;_/=n.length,v/=n.length;let y=Math.sign((_-p.a)*-g+(v-p.b)*h)||1,b=-g*y,x=h*y,S=(e,t)=>[p.a+h*e+b*t,p.b+g*e+x*t],C=(t,n,r,i,a,o,s)=>{let c=[S(t,r),S(n,r),S(n,i),S(t,i)],l=c.map(([e,t])=>u(e,t,a)),d=c.map(([e,t])=>u(e,t,o));for(let t=0;t<4;t++)e.plate(l[t],l[(t+1)%4],d[(t+1)%4],d[t],s,B);e.plate(d[0],d[1],d[2],d[3],s,B)};for(let e=0;e<7;e++){let t=d*(.12+e*.11);C(t,t+9,3.5,5.2,-.1,1.9+.3*Math.sin(e*2.3),c),C(t+.1,t+8.9,3.45,3.5,0,1.8,l)}let w=Math.max(...n.map(e=>(e.a-p.a)*b+(e.b-p.b)*x)),T=d/2,E=Math.max(34,w/2+4),D=Math.min(30,E-12,d/2-14),O=4.5,k=(e,t,n,r,i)=>{C(T+e,T+t,E+n,E+r,-.1,i*.55,o),C(T+e+.5,T+t-.5,E+n+.5,E+r-.5,i*.55,i,s)};k(-D,D,-D,-D+O,2.6),k(-D,D,D-O,D,2.2),k(-D,-D+O,-D+O,D-O,2.4),k(D-O,D,-D+O,D-O,2),k(-2.2,2.2,-D+O,D-O,1.4),k(-D+O,D-O,-2.2,2.2,1.2);for(let[e,t,n,r,i]of[[-12,12,-D-14,-D,1.6],[-12,12,D,D+12,1.1],[-D-12,-D,-12,12,1.3],[D,D+12,-12,12,1]])k(e,e+3.5,n,r,i),k(t-3.5,t,n,r,i);for(let[e,t]of[[-D+2,-D-3],[D-2,-D-3]])C(T+e-.25,T+e+.25,E+t-.25,E+t+.25,-.1,12.5,a),C(T+e-.15,T+e+.15,E+t-6,E+t+.6,11.6,12.1,a),C(T+e-1.4,T+e+1.4,E+t-1.4,E+t+1.4,-.1,.5,i);let ee=(e,t)=>{let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++)n[i].b>t!=n[a].b>t&&e<(n[a].a-n[i].a)*(t-n[i].b)/(n[a].b-n[i].b)+n[i].a&&(r=!r);return r},A=0;for(let e=6;e<d-6;e+=7)for(let t=8;t<w-6;t+=7){A++;let n=Math.abs(Math.sin(A*12.9898)*43758.5453)%1,r=Math.abs(Math.sin(A*78.233)*12345.678)%1,i=e-T,a=t-E;if(n<.45||Math.max(Math.abs(i),Math.abs(a))<D+16||t<7)continue;let[c,l]=S(e,t);if(!ee(c,l))continue;let u=2+Math.floor(r*3);for(let n=0;n<u;n++)for(let r=0;r<3-(n>>1);r++){let i=(r-1)*1.3;C(e+i-1.1,e+i+1.1,t-.6+n*.2,t+.6+n*.2,n*1.1-.1,n*1.1+1,(n+r+A)%3?o:s)}}let j=Math.max(E+D+14,w-16);for(let t of[d*.2,d*.62]){C(t,t+18,j+1,j+8,-.1,3.6,i);let n=S(t,j+1),r=S(t+18,j+1),o=S(t+18,j+8),s=S(t,j+8),c=S(t,j+4.5),l=S(t+18,j+4.5);e.plate(u(n[0],n[1],3.6),u(r[0],r[1],3.6),u(l[0],l[1],5.4),u(c[0],c[1],5.4),a,B),e.plate(u(s[0],s[1],3.6),u(o[0],o[1],3.6),u(l[0],l[1],5.4),u(c[0],c[1],5.4),a,B)}}},{match:/^Склад камня для стройки собора/,note:`Склад камня «на углу Адмиралтейского бульвара и Невы», до которого от памятника Петру I было «шагов пятьдесят», — по А. Е. Преснякову (1926, с. 118) и М. А. Корфу (1857, с. 208). Очертание склада, высота груд и вид блоков — реконструкция.`,build(e,t){let n=t.poly??[];if(n.length<3)return;let r=[.52,.44,.42],i=[.6,.53,.5],a=[.55,.55,.53],o=(e,t)=>{let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++)n[i].b>t!=n[a].b>t&&e<(n[a].a-n[i].a)*(t-n[i].b)/(n[a].b-n[i].b)+n[i].a&&(r=!r);return r},s=1/0,c=-1/0,l=1/0,u=-1/0;for(let e of n)s=Math.min(s,e.a),c=Math.max(c,e.a),l=Math.min(l,e.b),u=Math.max(u,e.b);let d=0;for(let t=s+3;t<c-2;t+=6)for(let n=l+3;n<u-2;n+=6){d++;let s=Math.abs(Math.sin(d*12.9898+t)*43758.5453)%1,c=Math.abs(Math.sin(d*78.233+n)*12345.678)%1;if(!o(t,n)||s<.18)continue;let l=2+Math.floor(c*3);for(let o=0;o<l;o++)for(let c=0;c<3-(o>>1);c++){let l=(s-.5)*.6+o*.4,u=Math.cos(l),f=Math.sin(l),p=t+(c-1)*1.25*u,m=n+(c-1)*1.25*f,h=[[-1.1,-.55],[1.1,-.55],[1.1,.55],[-1.1,.55]].map(([e,t])=>[p+e*u-t*f,m+e*f+t*u]),g=h.map(([t,n])=>e.P(t,n,o*1.1-.1)),_=h.map(([t,n])=>e.P(t,n,o*1.1+1.05)),v=(o+c+d)%3==0?i:(o+c)%4==1?a:r;for(let t=0;t<4;t++)e.plate(g[t],g[(t+1)%4],_[(t+1)%4],_[t],v,B);e.plate(_[0],_[1],_[2],_[3],v,B)}}}}];function Ft(e){return Pt.find(t=>t.match.test(e))??null}function It(e){return Ft(e)!==null}function Lt(e){return Ft(e)?.note??null}function Rt(e){return/^Казанский собор/.test(e.name)?kt(e):e.poly&&e.poly.length>=3&&Ft(e.name)?[e.poly]:null}function zt(e,t){let n=new Dt,r=[];for(let i of t.buildings){let t=Ft(i.name);if(!t)continue;n.at(i.x,i.z,e.heightAt(i.x,i.z)-.6,i.yaw);let a=Math.cos(i.yaw),o=Math.sin(i.yaw),s=i.poly?.map(e=>({a:a*(e.x-i.x)+o*(e.z-i.z),b:-o*(e.x-i.x)+a*(e.z-i.z)}));t.build(n,{w:i.w,l:i.l,h:i.h,height:0,tent:0,...s?{poly:s}:{}}),r.push(i.name)}for(let i of t.towers){let t=Ft(i.name);t&&(n.at(i.x,i.z,e.heightAt(i.x,i.z)-1.5,0),t.build(n,{w:i.gate?17:(i.shape,12),l:0,h:0,height:i.height,tent:i.tent??0}),r.push(i.name))}return r.length?{geometry:n.geometry(),names:r}:null}var Bt=13942167,Vt=10048835,Ht=4666153,Ut={radius:2.3,spring:6.6,half:5.5,front:8.5},Wt=e=>e.towers.find(e=>e.gate&&e.name.startsWith(`Днепровская`)),Gt={start:6,end:24,west:9.2,join:35,finish:39},Kt=e=>{let{start:t,end:n,west:r}=Gt;return`(.023*min(${e},0.) + ${r.toFixed(2)}*smoothstep(${t}.,${n}.,${e}))`},qt=(e,t,n)=>`
 vec2 q = ${e} - vec2(${t.toFixed(3)},${n.toFixed(3)});
 float verge = abs(q.x+${Kt(`q.y`)});
 float shoulder = 0.;
 if (q.y < 0. && q.y > -93. && verge < 14.) {
 float splay = 3.7*smoothstep(-26.,-8.,q.y) + 1.4*(1.-smoothstep(-77.,-59.,q.y));
 float widthM = 3.95+splay+.56*sin(.27*q.y+.92*q.x)+.45*sin(.61*q.y-.32*q.x);
 shoulder = (1.-smoothstep(widthM-.9,widthM+2.45,verge))
 * smoothstep(-93.,-75.,q.y)*(1.-smoothstep(-8.,0.,q.y));
 }
 float yardWear = max(shoulder, smoothstep(3.,8.,q.y)*(1.-smoothstep(32.,43.,q.y))
 * (1.-smoothstep(7.,15.,verge)));`;function Jt(e,t){let n=e.ground,r=(t,r,i,a,o,s)=>{let c=a*.5*Math.cos(i),l=a*.5*Math.sin(i),u=n.heightAt(t-c,r-l),d=n.heightAt(t+c,r+l);e.at(t,r,i,(u+d)*.5),e.box(s,0,.015,0,a,.039,o,Math.atan2(d-u,a),`timber`)},i=t.x+2.48,a=t.z+18.4;e.at(i,a,.46);for(let t=-1;t<=1;t++)e.box(8410163,0,.025,t*.146,.76,.062,.14,0,`timber`);for(let t of[-1,1]){for(let n of[-1,1])e.box(5978147,.31*t,.164,.173*n,.067,.35,.056,0,`timber`);for(let n=0;n<3;n++)e.box(10383428,.36*t,.094+.094*n,0,.035,.081,.439,0,`timber`),(n<2||t>0)&&e.box(n===1?8605742:11106893,0,.094+.094*n,.214*t,.758,.081,.034,0,`timber`)}r(i-.55,a-.61,-.37,.81,.114,12226651),r(i+.68,a-.22,1.34,.95,.12,7688248),r(t.x-4.86,t.z+28.7,.89,1.29,.153,9726787),r(t.x-4.31,t.z+29.2,1.69,.69,.12,7557427);for(let[n,r,i]of[[2.2,17.4,1.7],[-4.58,29.8,.73],[6.95,16.1,1.13],[-6.86,10.5,.88]])for(let a=0;a<21;a++){let o=a*2.4+r,s=i*Math.sqrt((a+.5)/21),c=t.x+n+s*Math.cos(o),l=t.z+r+s*Math.sin(o);e.at(c,l,3.1*Math.sin(o*8.3));let u=.63+.31*Math.sin(a*71.6+r);a%3==0?e.box(a%2?Vt:9662806,0,.024*u,0,.211*u,.082*u,.13*u,.13,`ashlar`):e.box(a%4?11573601:Ht,0,.005,0,.276*u,.014,.027*u,.032,`timber`)}}function Yt(e,t,n){let r=Wt(n);if(!r)return;for(let e of n.towers){if(e.tent!=null)continue;let n=e.shape===`round`,r=n?14.15:12.18;t.at(e.x,e.z),t.put(n?`post`:`box`,Ht,0,e.height-1.74,0,r,.62,r,0,0,`timber`),t.put(n?`post`:`box`,10650985,0,e.height-2.16,0,r-.39,.28,r-.39,0,0,`limestone`)}let i=n.walls[0];if(i?.pts.length){let e=i.pts[0],n=i.pts[i.pts.length-1];e.x===n.x&&e.z===n.z&&(t.at(e.x,e.z),t.box(Vt,0,i.height/2-.55,0,i.thickness,i.height+1,i.thickness,0,`ashlar`))}t.at(r.x,r.z);let a=r.height-1.5,o=(e,n,r,i,a)=>{for(let o=0;o<19;o++){let s=(o+.5)*Math.PI/19;t.box(o%3?Bt:12560006,e+i*Math.cos(s),n+i*Math.sin(s),r,o===9?a*1.44:a,i*.171,.54,s,`limestone`)}};for(let e of[-1,1]){t.box(Vt,4.06*e,4.82,-7,3.32,11.62,3.05,0,`ashlar`),t.box(9796967,4.15*e,.22,-7.1,3.42,2.26,3.27,0,`ashlar`),t.box(Bt,2.55*e,3.17,-8.66,.66,6.89,.72,0,`ashlar`);for(let n of[1.2,6.57])t.box(Bt,2.65*e,n,-8.72,1.16,.38,.91);t.box(11761753,5.1*e,a-7.84,-5.48,.68,13.95,.47,0,`ashlar`)}for(let e=-9;e<=9;e++){let n=e*.24,r=Ut.spring+Math.sqrt(Ut.radius**2-Math.max(0,Math.abs(n)-.12)**2);t.box(Vt,n,(10.6+r)/2,-6.98,.24,10.6-r,3.06)}o(0,6.6,-8.67,2.55,.69),t.box(Bt,0,10.66,-7.07,11.94,.49,3.93,0,`limestone`);for(let e of[13.4,a-1.56])t.box(Bt,0,e,0,11.65,.42,11.65,0,`limestone`);for(let e of[-3.18,0,3.18]){t.box(3483687,e,18.63,-5.55,1.83,4.86,.22),t.put(`post`,3483687,e,21,-5.55,1.84,.21,1.84,0,Math.PI/2),t.box(3686473,e,18.6,-5.67,1.48,4.43,.09,0,`glass`);for(let n of[-1,1])t.box(Bt,e+n,18.54,-5.63,.27,5.04,.45);t.box(Bt,e,16,-5.71,2.55,.32,.71),o(e,21,-5.66,.99,.32)}for(let e=-8;e<=8;e++)t.box(Ht,e*.67,a-.88,-5.75,.29,.74,.85,0,`timber`);let s=new Map;return e.traverse(e=>{if(!(`material`in e))return;let t=e.material;if(!t?.uniforms?.uCityOn||s.has(t))return;let n=t.uniforms.uLane?.value;if(s.set(t,{fragment:t.fragmentShader,vertex:t.vertexShader,lane:n?.clone()}),n){n.set(r.x,r.z-103,r.z+Gt.finish,3.6);let e=`vec2 buv = (xz - uBrookRect.xy) / uBrookRect.zw;`;t.vertexShader=ct(Kt(`(xz.y - (${r.z.toFixed(3)}))`)).replace(e,`${qt(`xz`,r.x,r.z)}
          h *= 1.-.985*yardWear;
          ${e}`),t.needsUpdate=!0}else t.fragmentShader=t.fragmentShader.replace(`vec3 m = texture(uCity, cuv).rgb;`,`
 vec3 m = texture(uCity, cuv).rgb;
 ${qt(`p`,r.x,r.z)}
 float track = abs(q.x+${Kt(`q.y`)}+.36*(patchTone-.5)+.11*grit);
 float path = (1.-smoothstep(2.5,3.85,track+grit*1.34))
 * smoothstep(-103.,-83.,q.y)*(1.-smoothstep(${Gt.join}.,${Gt.finish}.,q.y));
 float rut = (1.-smoothstep(.045,.18,abs(track-.73)))*path*closeUp;
 float wear = smoothstep(1.48,2.89,track+.92*grit);
 m.rb = mix(m.rb,vec2(.88+.31*grit-.36*wear-.23*rut,0.),path);`).replace(`vec3 grass = openLand(p, span);`,`
 vec3 grass = openLand(p, span);
 if (yardWear > 0.) {
 float bareSoil = smoothstep(.0,.84,yardWear+.65*grit);
 float line = q.y + .21*q.x + .87*(grain.x-.5);
 float stepPath = 1.-smoothstep(.4,1.58,abs(line-17.+.23*grain.y));
 vec2 dirt = mat2(.8,.6,-.6,.8)*q;
 float scuff = n2(dirt*3.31+grain.x);
 float damp = smoothstep(.24,.93,.57*grain.x+.43*scuff-.08);
 vec3 soil = mix(vec3(.48,.392,.281), vec3(.32,.25,.195),damp);
 float dust = (n2(dirt*28.+scuff)-.5)*(1.-smoothstep(.018,.06,span));
 soil *= .92+.18*(n2(q*8.+scuff)-.5)+.46*grit+.47*dust+.15*stepPath;
 float stone = smoothstep(.68,.8,scuff+.39*dust);
 soil = mix(soil,vec3(.55,.49,.423),stone*detail*.53);
 if (shoulder > 0.) {
 float scuffed = abs(verge-3.7-.41*sin(q.y*.4)-.46*(grain.y-.5));
 float printK = smoothstep(.27,.65,grain.x+.23*grit);
 soil = mix(soil, vec3(.57,.47,.34), .33+.13*grain.y);
 soil *= 1.-.18*(1.-smoothstep(.045,.31,scuffed))*closeUp*printK;
 bareSoil *= smoothstep(.055,.51,shoulder+.47*grit);
 }
 grass = mix(grass,soil,bareSoil);
 }`).replace(`vec3 earth =`,`cob *= 1.-.24*rut; vec3 earth = (1.-.24*rut)*`),t.needsUpdate=!0}),()=>s.forEach(({fragment:e,vertex:t,lane:n},r)=>{n&&r.uniforms.uLane.value.copy(n),r.fragmentShader=e,r.vertexShader=t,r.needsUpdate=!0})}var Xt=e=>{let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n},Zt=(e,t,n)=>{let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++){let o=n[i],s=n[a];o.z>t!=s.z>t&&e<(s.x-o.x)*(t-o.z)/(s.z-o.z)+o.x&&(r=!r)}return r};function Qt(e,t,n){let r=e;if(!r||typeof r.woodIndex!=`string`||!Array.isArray(r.frame))return null;let i=r.grid;if(i.cols!==t.cols||i.rows!==t.rows)return null;let a=e=>t.toLocal(e[0],e[1]),o=r.frame.map(a),s=r.holes.map(e=>e.map(a)),c=t.cols*t.rows,l=new Uint8Array(c),u=new Float32Array(c);for(let e=0;e<t.rows;e++)for(let n=0;n<t.cols;n++){let r=t.x0+n*t.dx,i=t.z0+e*t.dz;Zt(r,i,o)&&!s.some(e=>Zt(r,i,e))&&(l[e*t.cols+n]=1)}let d=(e,t,n)=>{let r=Xt(e),i=Xt(t),a=new DataView(r.buffer);for(let e=0;e<i.length;e++){let t=a.getUint32(e*4,!0);t<c&&(n[t]=i[e]/255)}};d(r.woodIndex,r.woodShareOfCell,u);let f=null,p=r.survey;if(p&&typeof p.woodIndex==`string`&&Array.isArray(p.frame)){let e=p.frame.map(a),n=new Uint8Array(c),r=new Float32Array(c);for(let r=0;r<t.rows;r++)for(let i=0;i<t.cols;i++)Zt(t.x0+i*t.dx,t.z0+r*t.dz,e)&&(n[r*t.cols+i]=1);d(p.woodIndex,p.woodShareOfCell,r),f={meta:p,covered:n,wood:r}}let m={meta:r,survey:f,covered:l,wood:u,roads:r.roads.map(e=>({id:e.id,name:e.name,pts:e.line.map(a)})),villages:r.villages.map(e=>({id:e.id,name:e.name,church:e.church,houses:e.houses,stone:e.stone,town:e.town,...a(e.at)})),masonry:$t(r.masonry,a,n),city:en(r.city,a,n),blazes:(r.blazes??[]).map(e=>({...a(e.at),r:e.r,from:e.from,to:e.to,strength:e.strength,drift:e.drift??[0,0]}))};return ht.get(t.m)?.prepare(m),m}function $t(e,t,n){let r=e=>!n||(!e.since||e.since<=n)&&(!e.until||e.until>=n),i=e;return!i||!Array.isArray(i.walls)?null:{walls:i.walls.filter(r).map(e=>({id:e.id,name:e.name,pts:e.line.map(t),height:e.height,thickness:e.thickness,...e.guard?{guard:e.guard.units}:{}})),towers:(i.towers??[]).filter(r).map(e=>({name:e.name,...t(e.at),shape:e.shape===`round`?`round`:`square`,height:e.height,gate:!!e.gate,tent:e.tent,evidence:e.evidence,placed:e.placed,sources:e.sources})),buildings:(i.buildings??[]).filter(r).map(e=>({kind:e.kind,name:e.name,...t(e.at),yaw:(e.yaw??0)*Math.PI/180,w:e.w??20,l:e.l??30,h:e.h??12,poly:e.poly?.map(t),to:e.to?t(e.to):void 0,evidence:e.evidence,placed:e.placed,sources:e.sources,note:e.note,...e.story?{story:e.story}:{},...e.what?{what:e.what}:{},arcade:!!e.arcade})),castles:(i.castles??[]).filter(r).map(e=>({id:e.id,name:e.name,towers:e.towers.map(e=>({name:e.name,n:e.n,r:e.r,...t(e.at)})),body:e.body.map(t),courts:e.courts.map(e=>e.map(t)),height:e.height,moatDepth:e.moatDepth,outerWall:e.outerWall,moat:e.moat.map(t),bastion:e.bastion.map(t),garden:t(e.garden),bridges:e.bridges.map(e=>({a:t(e.a),b:t(e.b),width:e.width,up:e.up})),evidence:e.evidence,placed:e.placed,sources:e.sources,note:e.note})),...i.floats?.length?{floats:i.floats.map(e=>({name:e.name,...t(e.at),to:t(e.to),w:e.w,from:e.from,until:e.until}))}:{},...i.fords?.length?{fords:i.fords.map(e=>({name:e.name,...t(e.at),to:t(e.to),w:e.w,depth:e.depth}))}:{},...i.exodus?{exodus:i.exodus}:{}}}function en(e,t,n){let r=e;if(!r||!Array.isArray(r.blocks))return null;let i=r.paving?.rect;return{blocks:r.blocks.map(e=>({p:e.p.map(t),f:e.f,kg:!!e.kg})),rows:(r.rows??[]).map(e=>({p:e.p.map(t)})),paving:r.paving&&i&&i.length===4?{file:r.paving.file,rect:[i[0],i[1],i[2],i[3]],note:r.paving.note}:null,streets:(r.streets??[]).map(e=>({id:e.id,name:e.name,line:e.line.map(t),width:e.width,named:e.named,label:e.label??``,in1812:e.in1812??[],after:e.after??[]})),squares:(r.squares??[]).map(e=>({id:e.id,name:e.name,poly:e.poly?.map(t),at:e.at?t(e.at):void 0,kremlin:e.kremlin?.map(t),placed:e.placed,evidence:e.evidence,sources:e.sources,note:e.note??``})),views:(r.views??[]).map(e=>({sheet:e.sheet,from:t(e.from),look:t(e.look),eye:e.eye,placed:e.placed})),editions:r.editions??{},blocksNote:r.blocksNote??``,planDate:r.planDate??``,stone:r.stone,lanes:r.lanes?.map(e=>e.map(t)),...r.march?{march:r.march.map(e=>e.map(e=>({...t(e),half:e[2]??3.6})))}:{},town:r.town?.map(t),planName:r.planName,style:r.style===`paris`?`paris`:void 0,heart:r.heart?t(r.heart):void 0,nearRadius:r.nearRadius,...n?{on:n}:{}}}var tn=[.42,.35,.27],W=[.37,.33,.28],G=[.4,.33,.25],nn=[.56,.47,.34],rn=[.13,.11,.09],an=[.5,.44,.31],on=[.36,.31,.21],sn=[.62,.54,.33],cn=[.1,.12,.14],ln=[.36,.3,.22],un=[.385,.315,.235],dn=[.45,.39,.3],fn=[.66,.53,.36],pn=[.36,.43,.2],mn=[.5,.59,.44],hn=[.24,.21,.18],gn=1.25,K=[.87,.85,.79],_n=[.78,.76,.7],vn=[.27,.35,.29],yn=[.8,.65,.24],bn=Math.PI*2,q=(e,t)=>{let n=Math.sin(e*12.9898+t*78.233)*43758.5453;return n-Math.floor(n)},J=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],Y=class{m;x;z;yaw;y0;c;s;constructor(e,t,n,r,i){this.m=e,this.x=t,this.z=n,this.yaw=r,this.y0=i,this.c=Math.cos(r),this.s=Math.sin(r)}at(e,t,n){return new b(this.x+this.c*e-this.s*t,this.y0+n,this.z+this.s*e+this.c*t)}box(e,t,n,r,i,a,o,s,c=!0){let l=[this.at(e,n,i),this.at(t,n,i),this.at(t,r,i),this.at(e,r,i)],u=[this.at(e,n,a),this.at(t,n,a),this.at(t,r,a),this.at(e,r,a)];for(let e=0;e<4;e++){let t=(e+1)%4;this.m.quad(l[t],l[e],u[e],u[t],o,s)}c&&this.m.quad(u[3],u[2],u[1],u[0],o,s)}roof(e,t,n,r,i,a,o,s,c,l,u,d,f=0){let p=(n+r)/2,m=(r-n)/2,h=a*o/m,g=(e+t)/2;for(let[n,r]of f?[[e-s,g],[g,t+s]]:[[e-s,t+s]])for(let e of[-1,1]){let t=p+e*(m+o),s=i-h,_=i+a,v=(e,n,r)=>this.at(e,r?t:p,(r?s:_)+n-(f&&e===g?f*(r?.35:1):0)),y=(t,n,r,i,a,o)=>{e<0?this.m.quad(t,n,r,i,a,o):this.m.quad(i,r,n,t,a,o)};y(v(n,c,!0),v(n,c,!1),v(r,c,!1),v(r,c,!0),l,u),y(v(n,0,!0),v(r,0,!0),v(r,0,!1),v(n,0,!1),d,u),y(v(n,0,!0),v(n,c,!0),v(r,c,!0),v(r,0,!0),d,u);for(let[t,i]of[[n,1],[r,-1]]){if(f&&t===g)continue;let n=[v(t,0,!0),v(t,0,!1),v(t,c,!1),v(t,c,!0)];i*e<0?this.m.quad(n[0],n[1],n[2],n[3],d,u):this.m.quad(n[3],n[2],n[1],n[0],d,u)}}}gable(e,t,n,r,i,a,o,s){let c=this.at(e,t,r),l=this.at(e,n,r),u=this.at(e,(t+n)/2,r+i);a<0?this.m.tri(c,l,u,o,s):this.m.tri(l,c,u,o,s)}turn(e,t,n,r,i,a,o=!1){let s=(n,i)=>Array.from({length:r+1},(a,s)=>{let c=o?(s/r-.5)*Math.PI:s/r*Math.PI*2+Math.PI/r;return this.at(e+Math.cos(c)*n,t+Math.sin(c)*n,i)}),c=s(n[0][0],n[0][1]);for(let[e,t]of n.slice(1)){let n=s(e,t);for(let t=0;t<r;t++)e<.01?this.m.tri(c[t+1],c[t],n[0],i,a):this.m.quad(c[t+1],c[t],n[t],n[t+1],i,a);c=n}}rick(e,t){let n=.88+.24*e,r=.22*Math.sin(e*40),i=(t,n)=>1+.07*Math.sin(2*t*bn/14+e*31+n)+.05*Math.sin(3*t*bn/14+e*57-n*1.7),a=(t,a)=>Array.from({length:15},(o,s)=>{let c=s/14*bn,l=t*n*i(s%14,a);return this.at(Math.cos(c)*l+r*a*a*.09,Math.sin(c)*l,a*(.94+.12*e))}),o=a(1.2,-.3);for(let[n,r]of[[1.5,.45],[1.62,1.15],[1.42,1.95],[.95,2.75],[.42,3.35],[0,3.62]]){let i=a(n,r);for(let a=0;a<14;a++){let s=J(t,.93+.12*Math.abs(Math.sin(a*7.3+r*3+e*9)));n<.01?this.m.tri(o[a+1],o[a],i[0],s,2.25):this.m.quad(o[a+1],o[a],i[a],i[a+1],s,2.25)}o=i}}beam(e,t,n,r,i,a=4,o=r){let s=this.at(...e),c=this.at(...t),l=new b().subVectors(c,s).normalize(),u=new b(0,1,0).cross(l);u.lengthSq()<1e-4&&u.set(1,0,0),u.normalize();let d=new b().crossVectors(l,u),f=(e,t)=>{let r=(t+.5)/a*Math.PI*2;return e.clone().addScaledVector(u,Math.cos(r)*n).addScaledVector(d,Math.sin(r)*n)};for(let e=0;e<a;e++)this.m.quad(f(s,e),f(s,e+1),f(c,e+1),f(c,e),r,i);if(n>.06)for(let e=1;e+1<a;e++)this.m.tri(f(s,0),f(s,e+1),f(s,e),o,i),this.m.tri(f(c,0),f(c,e),f(c,e+1),o,i)}window(e,t,n,r,i,a,o,s,c=!1){let l=(e,r,i,a,o,s,l)=>{let u=Math.min(t,t+n*i),d=Math.max(t,t+n*i);c?this.box(u,d,e,r,a,o,s,l):this.box(e,r,u,d,a,o,s,l)};l(e-i/2-.13,e+i/2+.13,.05,r-.13,r+a+.13,o,s),l(e-i/2,e+i/2,.07,r,r+a,cn,4),l(e-.025,e+.025,.09,r,r+a,o,s),l(e-i/2,e+i/2,.09,r+a*.55,r+a*.55+.05,o,s),l(e-i/2-.22,e+i/2+.22,.12,r+a+.13,r+a+.26,o,s)}},xn=30,Sn=300;function Cn(e){return e.villages.map(t=>{let n=Sn,r,i;for(let a of e.roads)for(let e=0;e<a.pts.length-1;e++){let o=a.pts[e],s=a.pts[e+1],c=s.x-o.x,l=s.z-o.z,u=Math.max(0,Math.min(1,((t.x-o.x)*c+(t.z-o.z)*l)/(c*c+l*l||1))),d=Math.hypot(o.x+c*u-t.x,o.z+l*u-t.z);d<n&&(n=d,r=Math.atan2(c,-l),i=a.pts)}return{x:t.x,z:t.z,houses:t.houses??14,church:t.church,stone:t.stone,town:t.town,yaw:r,...n<xn&&!t.church&&!t.town&&!t.stone?{road:i}:{}}})}function wn(e,t){let n=[0],r=0,i=1/0;for(let a=1;a<e.length;a++){let o=e[a-1],s=e[a],c=s.x-o.x,l=s.z-o.z,u=Math.hypot(c,l),d=Math.max(0,Math.min(1,((t.x-o.x)*c+(t.z-o.z)*l)/(u*u||1))),f=Math.hypot(o.x+c*d-t.x,o.z+l*d-t.z);f<i&&(i=f,r=n[a-1]+u*d),n.push(n[a-1]+u)}return t=>{let i=r+t,a=1;for(;a<e.length-1&&n[a]<i;)a++;let o=e[a-1],s=e[a],c=(i-n[a-1])/(n[a]-n[a-1]||1);return{x:o.x+(s.x-o.x)*c,z:o.z+(s.z-o.z)*c}}}function Tn(e){let t=e.map(e=>{let t=e.shells.map(({pts:[e,t],half:[n]})=>{let r=t.x-e.x,i=t.z-e.z,a=Math.hypot(r,i)||1;return{x:e.x,z:e.z,c:r/a,s:i/a,l:a,w:n-.9}}),n=t.length||1,r=t.reduce((e,t)=>e+t.x,0)/n,i=t.reduce((e,t)=>e+t.z,0)/n;return{boxes:t,x:r,z:i,r:t.reduce((e,t)=>Math.max(e,Math.hypot(t.x-r,t.z-i)+t.l+t.w+1),0)}}).filter(e=>e.boxes.length);return(e,n)=>t.some(t=>Math.hypot(e-t.x,n-t.z)<t.r&&t.boxes.some(t=>{let r=e-t.x,i=n-t.z,a=r*t.c+i*t.s;return a>-.6&&a<t.l+.6&&Math.abs(i*t.c-r*t.s)<t.w}))}var X={front:-1.5,deep:43,yard:21,left:-4.6,right:12.4},En=(e,t)=>![e,t].some(n=>n.some((r,i)=>{let a=n[(i+1)%4],o=a.z-r.z,s=r.x-a.x,c=e=>{let t=e.map(e=>e.x*o+e.z*s);return[Math.min(...t),Math.max(...t)]},[l,u]=c(e),[d,f]=c(t);return u<=d||f<=l})),Dn=(e,t,n,r,i)=>({x:e+Math.cos(n)*r-Math.sin(n)*i,z:t+Math.sin(n)*r+Math.cos(n)*i});function On(e,t){let n=t(e.x+12,e.z)-t(e.x-12,e.z),r=t(e.x,e.z+12)-t(e.x,e.z-12),i=e.yaw??(Math.hypot(n,r)>.001?Math.atan2(n,-r):.3)+Math.PI/2,a=Math.sin(i),o=-Math.cos(i),s=Math.ceil(e.houses/2),c={lots:[],wells:[],streets:[],shells:[],yards:[]},l=!!e.town||!!e.stone,u=(s-1)/2*24,d=e.church?45:0,f=t=>q(e.x*.37+e.z*.11+3.1,t+.5),p=u+d+22,m=l?0:(e.yaw===void 0?5:2.6)+f(1)*(e.yaw===void 0?4:1.4),h=Math.PI*(.9+f(2)*.8)/Math.max(60,p),g=f(3)*bn,_=t=>{let n=e.church?Math.min(1,Math.max(0,(Math.abs(t)-30)/40)):1;return m*n*n*(3-2*n)*(Math.sin(t*h+g)-(e.church?0:Math.sin(g)))},v=e.road?wn(e.road,e):null,y=e=>{if(!v)return{x:a,z:o};let t=v(e-8),n=v(e+8),r=Math.hypot(n.x-t.x,n.z-t.z)||1;return{x:(n.x-t.x)/r,z:(n.z-t.z)/r}},b=(t,n)=>{if(v){let e=v(t),r=y(t);return{x:e.x-r.z*n,z:e.z+r.x*n}}let r=n+_(t);return{x:e.x+a*t-o*r,z:e.z+o*t+a*r}},x=[-1,1].map(t=>{let n=t<0?s:e.houses-s,r=Array.from({length:Math.max(0,n-1)},(e,n)=>{let r=f(20+t*7+n*1.9);return .12+r*r*r*2.4+(f(60+t*5+n*2.3)<.15?1.6:0)}),i=r.reduce((e,t)=>e+t,0)||1,a=(n-1)*6.399999999999999,o=[],c=-((n-1)/2)*24+(f(9+t)-.5)*9;for(let e=0;e<n;e++)o.push(c),c+=17.6+(r[e]??0)/i*a;return o}),S=[];for(let t=0;t<e.houses;t++){let n=t<s?-1:1,r=t<s?t:t-s,u=Math.sin(t*12.9898+e.x)*43758.5453,d=u-Math.floor(u),f=Math.sin(t*78.233+e.z)*43758.5453,p=f-Math.floor(f);if(l){let l=(r-(s-1)/2)*24+(d-.5)*6+(e.church?Math.sign(r-(s-1)/2||1)*45:0);if(p<(e.stone??0)){let e=b(l,n*(13+d*3));c.lots.push({...e,yaw:i+Math.PI/2+(d-.5)*.06,seed:t,stone:{l:13+d*7,w:9+p*20,h:d>.45?8.5:5.2}}),c.shells.push({pts:[e,{x:e.x+.1,z:e.z}],half:[9,9]});continue}let u=b(l,n*(9+d*1.5)),f=Math.atan2(a*n,-o*n)+(d-.5)*.08;c.lots.push({...u,yaw:f,seed:t*7.3+e.x*.013+e.z*.007}),c.shells.push({pts:[u,Dn(u.x,u.z,f,19,0)],half:[4.4,4.4]});continue}let m=x[t<s?0:1][r],h=e.houses<=20?X.deep:X.yard,g=(v?10.8:8.8)+(e.yaw===void 0?d*d*4.6+(p<.14?4:0):d*d*3);for(let r=0;;r++){let i=m+(e.church?Math.sign(m||1)*45:0)+Math.max(0,r-3)*.7,a=y(i),o=v?0:Math.atan2(_(i+2)-_(i-2),4),s=Math.atan2(a.x*n,-a.z*n)+o*.5+(d-.5)*.3*Math.max(0,1-r/3),l=b(i,n*g),u=[[X.front,X.left],[h,X.left],[h,X.right],[X.front,X.right]].map(([e,t])=>Dn(l.x,l.z,s,e,t));if(r<60&&S.some(e=>En(e,u)))continue;let f=Dn(l.x,l.z,s,(h+X.front)/2,(X.left+X.right)/2);S.push(u),c.yards.push(_e(f.x,f.z,s,(h-X.front)/2,(X.right-X.left)/2)),c.lots.push({...l,yaw:s,seed:t*7.3+e.x*.013+e.z*.007}),c.shells.push({pts:[l,Dn(l.x,l.z,s,19,0)],half:[4.4,4.4]});break}}let C=Math.floor(e.houses/7);for(let t=0;t<C;t++)c.wells.push({...b(((t+.5)/C-.5)*s*24+(e.church?t?45:-45:0)+12,v?7.4:5.5),yaw:i-Math.PI/2});let w=u+d+22;if(e.houses&&!v)for(let[t,n]of e.church?[[-w,-32],[32,w]]:[[-w,w]]){let r=Math.ceil((n-t)/12),i=Array.from({length:r+1},(i,a)=>b(t+(n-t)*a/r,Math.sin(a*1.7+e.x)*.7));i.open=!0,c.streets.push(i)}for(let t of c.lots){let n=e=>e.reduce((e,n)=>Math.min(e,Math.hypot(n.x-t.x,n.z-t.z)),1/0),r=[...c.streets].sort((e,t)=>n(e)-n(t))[0]??e.road;r&&(t.street=r)}return e.church&&c.shells.push({pts:[{x:e.x-21,z:e.z},{x:e.x+11,z:e.z}],half:[8,8]}),e.church&&c.yards.push(_e(e.x-5.5,e.z,0,25,17.5)),c}function kn(e,t,n=[],r=()=>!1){let i=e.map(e=>({...e,laid:On(e,t)})),a=[],o=e=>{a.push({b:e,x:(e[0].x+e[2].x)/2,z:(e[0].z+e[2].z)/2})},s=(e,t,n,r,i)=>[[t,r],[n,r],[n,i],[t,i]].map(([t,n])=>Dn(e.x,e.z,e.yaw,t,n));for(let e of i){for(let t of e.laid.lots)o(t.stone?s(t,-t.stone.l/2-2,t.stone.l/2+2,-t.stone.w/2-2,t.stone.w/2+2):s(t,X.front,e.houses<=20?X.deep:X.yard,X.left,X.right));e.church&&o(s({x:e.x-5.5,z:e.z,yaw:0},-26,26,-18.5,18.5))}let c=[...n.map(e=>({pts:e.pts,half:(e.width??6)/2+1.5})),...i.flatMap(e=>e.laid.streets.map(e=>({pts:e,half:4.5})))],l=e=>c.some(({pts:t,half:n})=>t.some((r,i)=>{if(!i)return!1;let a=t[i-1],o=r.x-a.x,s=r.z-a.z,c=Math.max(0,Math.min(1,((e.x-a.x)*o+(e.z-a.z)*s)/(o*o+s*s||1)));return Math.hypot(a.x+o*c-e.x,a.z+s*c-e.z)<n}));for(let e of i)if(!(e.town||e.houses<=20))for(let t of e.laid.lots){if(t.stone)continue;t.stack=q(t.seed,119.5)<.72;let{deep:e,yw:n,far:i,back:c}=Nn(t.seed),u=s(t,X.yard+.2,c+.8,-n-1,i+.8),d=(u[0].x+u[2].x)/2,f=(u[0].z+u[2].z)/2;if(a.some(e=>Math.hypot(e.x-d,e.z-f)<60&&En(e.b,u)))continue;let p=!1;for(let a=e;a<=c+1&&!p;a+=2.5)for(let e=-n-1;e<=i+1&&!p;e+=2.5){let n=Dn(t.x,t.z,t.yaw,a,e);p=r(n.x,n.z)||l(n)}p||(t.garden=!0,o(u))}return i}var An=e=>{let t=Nn(e);return{a:t.L+1.6+q(e,120.5)*4.5,b:t.far-1-q(e,121.5)*1.1,n:3+Math.floor(q(e,122.5)*3)}},jn=.42,Mn=e=>q(e,123.5)<jn;function Nn(e){let t=t=>q(e,t+.5),n=6.4+t(1)*1.6,r=2.7+t(2)*.4,i=n+3+8.5+t(6)*2;return{L:n,w:r,e:n+3,deep:i,yw:r+.9+t(12)*.6,gate:r+1.1,far:11.2,back:i+14+t(13)*6}}function Pn(e,t=e.garden===!0){if(e.stone)return{x:e.x,z:e.z,yaw:e.yaw,walls:[[-e.stone.l/2,e.stone.l/2,-e.stone.w/2,e.stone.w/2]],rails:[]};let n=t=>q(e.seed,t+.5),{L:r,w:i,e:a,deep:o,yw:s,gate:c,far:l,back:u}=Nn(e.seed),d=[[-.46,a,-i-.42,i],[r+.4,r+2.4,i,i+1.95],[a,o,-s,s],Mn(e.seed)?[.2,2.9,c-.2,c+.3]:[.2,.6,c-.2,c+2.9]],f=[[.4,c+2.9,.4,l]];if(n(44)<.8){let e=a+.5+n(45)*1.5;f.push([e,-s-.3,e+3+Math.floor(n(46)*3),-s-.3])}if(n(64)>=.38&&n(64)<.68){let e=-2.1-n(105)*.5,t=c+4.6+n(106),r=Math.PI/2+(n(107)-.5)*.5;f.push([e-Math.cos(r)*1.3,t-Math.sin(r)*1.3,e+Math.cos(r)*1.2,t+Math.sin(r)*1.2])}if(e.stack){let t=An(e.seed);f.push([t.a,t.b,t.a+t.n*1.02,t.b])}if(t&&(f.push([.4,l,u,l],[o-.5,-s-.4,u,-s-.4],[u,-s-.4,u,l]),d.push([u-6.9,u-2.2,l-6,l-2]),n(15)>.4)){let e=o+3+n(16)*3;d.push([e-1.5,e+1.5,l-3.9,l-.9])}return{x:e.x,z:e.z,yaw:e.yaw,walls:d,rails:f,...Mn(e.seed)?{home:[[-2.6,c+1.5],[.4,c+1.5],[3.2,c+1.3],[r+1.4,i+2.3],[r+1.4,i+.1]]}:{},...e.street?{street:e.street}:{}}}function Fn(e,t,n,r,i,a,o={}){let s=e=>q(a,e+.5),c=Math.cos(i),l=Math.sin(i),{L:u,w:d,deep:f,yw:p,gate:m,far:h,back:g}=Nn(a),_=2.9+s(3)*.4,v=d*(.8+s(4)*.15),y=.86+s(5)*.26,x=[0,f].flatMap(e=>[-d,d].map(i=>t(n+c*e-l*i,r+l*e+c*i))),S=new Y(e,n,r,i,Math.min(...x)+(Math.max(...x)-Math.min(...x))*.35),C=J(s(7)<.5?tn:W,y),w=o.planks?J(G,.8+s(8)*.3):J(an,.8+s(8)*.35),T=o.planks?1:2,E=o.planks?.08:.3,D=o.planks?J(G,.7):on,O=-1.4;S.box(0,u,-d,d,O,_,C,1,!1);for(let e of[.16,u-.16])for(let t of[-1,1])S.box(e-.13,e+.13,t*d,t*(d+.24),O,_-.05,J(C,.94),1);for(let e of[-d+.16,d-.16])S.box(-.24,0,e-.13,e+.13,O,_-.05,J(C,.94),1);S.gable(0,-d,d,_,v,-1,J(C,1.06),1),S.gable(u,-d,d,_,v,1,C,1);let k=.05+.2*s(40)**2,ee=_+v+E+.03;S.roof(0,u,-d,d,_,v,.55,.6,E,w,T,D,k);for(let[e,t]of[[-.7,u/2],[u/2,u+.6]])S.beam([e,0,ee-(e>0?k:0)],[t,0,ee-(e>0?0:k)],.12,J(W,.9),1,5);let A=s(9)>.45,j=J(nn,.85+s(10)*.3);for(let e of[-1,0,1])e===0||A?S.window(e*d*.56,0,-1,1.25,.62,.8,j,1,!0):S.box(-.04,0,e*d*.56-.34,e*d*.56+.34,1.5,1.82,rn,1);S.window(u*.3,d,1,1.25,.6,.78,j,1),S.box(-.05,0,-.2,.2,_+v*.28,_+v*.28+.36,rn,1),s(11)>.35&&S.box(u*.62-.28,u*.62+.28,.25,.8,_+v*.6,_+v+.95,A?[.5,.33,.26]:J(W,.7),A?5:1);let M=u+3;S.box(u,M,-d+.3,d,O,_-.35,J(W,y),1,!1),S.box(u+.9,u+1.9,d,d+.06,.55,2.35,J(G,.6),1),S.box(u+.5,u+2.3,d,d+1.5,O,.5,J(G,.95),1),S.box(u+.8,u+2,d+1.5,d+1.95,O,.22,J(G,.85),1);for(let e of[u+.58,u+2.22])S.box(e-.07,e+.07,d+1.34,d+1.48,.5,2.35,nn,1);{let t=(e,t,n)=>S.at(e,t,n);e.quad(t(u+.3,d+1.75,2.35),t(u+2.5,d+1.75,2.35),t(u+2.5,d,2.85),t(u+.3,d,2.85),w,T)}let N=2.35;S.box(M,f,-p,p,O,N,J(W,y*.95),1,!1),S.gable(M,-p,p,N,p*.72,-1,J(W,y*.9),1),S.gable(f,-p,p,N,p*.72,1,J(W,y*.9),1),S.roof(u-.1,M,-d,d,_-.35,v*.94,.45,.02,E*.9,J(w,.95),T,D),S.roof(M,f,-p,p,N,p*.72,.5,.35,E,J(w,.92),T,D,.08+.3*s(41)**2),S.box(M+2.6,M+5.2,p,p+.07,O,2.1,J(G,.72),1);let P=(e,i)=>{let a=n+c*e-l*i,o=r+l*e+c*i;return[a,t(a,o),o]},te=(t,n,r,a)=>{for(let o=0;o<t.length-1;o++){let[c,l]=t[o],[u,d]=t[o+1],f=Math.max(1,Math.round(Math.hypot(u-c,d-l)/a));for(let t=0;t<f;t++){let a=P(c+(u-c)*t/f,l+(d-l)*t/f),p=P(c+(u-c)*(t+1)/f,l+(d-l)*(t+1)/f),m=n*(.9+.2*s(20+o*31+t)),h=n*(.9+.2*s(21+o*31+t)),g=(e,t)=>new b(e[0],e[1]+t,e[2]);e.quad(g(a,-.15),g(p,-.15),g(p,h),g(a,m),r,1),new Y(e,a[0],a[2],i,a[1]).box(-.06,.06,-.06,.06,-.2,m+.22,J(r,.85),1)}}},ne=(t,n,r)=>{let i=r;for(let r=0;r<t.length-1;r++){let[o,u]=t[r],[d,f]=t[r+1],p=Math.hypot(d-o,f-u),m=Math.max(1,Math.round(p/1.45)),h=-(f-u)/p,g=(d-o)/p,_=e=>{let t=Math.min(1,Math.max(0,(e+(e&&e<m?(s(i+e)-.5)*.5:0))/m)),c=Math.sin(e*.42+a*1.7+r)*.13,l=e&&e<m&&s(i+e+.31)<.055?.85:0;return{p:P(o+(d-o)*t,u+(f-u)*t),h:n*(.82+.3*s(i+e+.7))*(l?.55:1),out:c+l*(s(i+e+.9)<.5?-1:1)}},v=(e,t)=>{let r=e.out*t/n;return new b(e.p[0]+(c*h-l*g)*r,e.p[1]+t,e.p[2]+(l*h+c*g)*r)},y=_(0);for(let t=1;t<=m;t++){let n=_(t),r={p:P(o+(d-o)*(t-.5)/m,u+(f-u)*(t-.5)/m),h:Math.min(y.h,n.h)*(.86+.12*s(i+t+.5)),out:(y.out+n.out)/2+(s(i+t+.2)-.5)*.12},a=J(ln,.84+.36*s(i+t+.13));e.quad(v(y,-.12),v(r,-.12),v(r,r.h),v(y,y.h*.93),a,gn),e.quad(v(r,-.12),v(n,-.12),v(n,n.h*.93),v(r,r.h),a,gn),y=n}for(let n=0;n<m+ +(r===t.length-2);n++){let t=_(n),r=t.h+.1+.3*s(i+n+.41),a=v(t,-.2),o=v(t,r),c=.028,l=J(ln,.8+.3*s(i+n));for(let t=0;t<3;t++){let n=e=>[Math.cos(e*bn/3)*c,Math.sin(e*bn/3)*c],[r,i]=n(t),[s,u]=n(t+1);e.quad(new b(a.x+r,a.y,a.z+i),new b(a.x+s,a.y,a.z+u),new b(o.x+s*.6,o.y,o.z+u*.6),new b(o.x+r*.6,o.y,o.z+i*.6),l,3)}}i+=m+3}},re=()=>{let t=(e,t,n,r,i)=>S.box(e,t,n,r,O,i,J(dn,.85+.25*s(42)),3),n=.34+.16*s(43);if(t(-.46,.03,-d-.42,d+.05,n),t(.03,u-.3,-d-.42,-d+.02,n*.94),s(44)<.8){let e=M+.5+s(45)*1.5,t=3+Math.floor(s(46)*3);for(let n=0;n<t;n++)S.box(e+n*1.02,e+(n+1)*1.02-.03,-p-.52-.06*s(47+n),-p-.02,O,.75+.75*s(52+n)*(n===t-1?.5:1),J(fn,.7+.3*s(57+n)),1)}if(s(62)<.4){let e=M+1.2+s(63)*2.2,t=[e,p+1.25,.05],n=[e+.15,p+.12,2.9000000000000004],r=(e,r)=>[t[0]+(n[0]-t[0])*e+r,t[1]+(n[1]-t[1])*e,t[2]+(n[2]-t[2])*e];for(let e of[-.2,.2])S.beam(r(0,e),r(1,e*.85),.035,J(W,1.1),1,3);for(let e=1;e<8;e++)S.beam(r(e/8,-.22),r(e/8,.22),.02,J(W,1.2),1,3)}if(s(64)<.38){let t=P(-1.5,m+5.4),n=new Y(e,t[0],t[2],i+Math.PI/2+(s(65)-.5)*.12,t[1]),r=J(tn,1.15);for(let[e,[t,i]]of[[-.5,.13],[-.22,.12],[.07,.14],[.36,.13],[-.35,.36],[-.06,.37],[.22,.35]].slice(0,4+Math.floor(s(66)*4)).entries())n.beam([-2.1+.5*s(67+e),t,i],[2+.6*s(75+e),t+.05*(s(83+e)-.5),i],.125+.02*s(90+e),J(r,.85+.3*s(97+e)),1,6,fn)}else if(s(64)<.68){let t=P(-2.1-s(105)*.5,m+4.6+s(106));In(new Y(e,t[0],t[2],i+Math.PI/2+(s(107)-.5)*.5,t[1]),s(108))}};for(let t of[m,m+2.7]){let n=P(.4,t);new Y(e,n[0],n[2],i,n[1]).box(-.14,.14,-.14,.14,-.3,2.7,J(G,.8),1)}if(Mn(a)){let t=P(.4,m+.17);new Y(e,t[0],t[2],i+.02+.12*s(124),t[1]).box(.04,2.44,-.05,.05,.15,2.05,J(G,.9),1)}{let t=P(.4,m+1.35),n=new Y(e,t[0],t[2],i,t[1]);Mn(a)||n.box(-.05,.05,-1.2,1.2,.15,2.05,J(G,.9),1),n.box(-.16,.16,-1.65,1.65,2.45,2.62,nn,1),n.box(-.42,.42,-1.75,1.75,2.62,2.72,J(G,.7),1)}if(te([[.4,m+2.7],[.4,h]],1.35,J(G,.85),2.2),re(),o.stack){let t=An(a);for(let n=0;n<t.n;n++){let r=P(t.a+(n+.5)*1.02,t.b);new Y(e,r[0],r[2],i,r[1]).box(-.5,.5,-.26-.05*s(123+n),.26+.05*s(129+n),-.3,1.12+.26*s(135+n),J(fn,.72+.3*s(141+n)),1)}for(let n of[-.07,t.n*1.02+.07]){let r=P(t.a+n,t.b);new Y(e,r[0],r[2],i,r[1]).box(-.05,.05,-.05,.05,-.3,1.55,J(W,.9),1)}}if(o.garden===!1)return;for(let[e,t]of[[[.4,h],[g,h]],[[f-.5,-p-.4],[g,-p-.4],[g,h]]].entries())ne(t,.95,50+e*170);{let t=P(g-4.5,h-4),n=new Y(e,t[0],t[2],i+(s(14)-.5)*.2,t[1]);n.box(-2,2,-1.7,1.7,-1,2,J(W,.95),1,!1),n.gable(-2,-1.7,1.7,2,1.3,-1,W,1),n.gable(2,-1.7,1.7,2,1.3,1,W,1),n.roof(-2,2,-1.7,1.7,2,1.3,.4,.4,.26,an,2,on),n.box(-2.06,-2,-.45,.45,0,1.55,rn,1)}if(s(15)>.4){let t=P(f+3+s(16)*3,h-2.4);new Y(e,t[0],t[2],0,t[1]).rick(s(17),sn)}let ie=s(15)>.4,ae=f+1.3,oe=g-7.4;for(let t=0,n=-p+.5;n<h-1.3;t++,n+=1.55+.25*s(200+t)){let r=ie&&n>h-5.2?Math.max(ae,f+8.2):ae+s(210+t)*.6,i=oe-s(220+t)*.8,a=Math.max(1,Math.round((i-r)/2.4)),c=s(230+t);if(i-r<2)continue;let l=(e,a,o)=>{let s=P(r+(i-r)*e,n+a*(1+.16*Math.sin(e*23+t*2.1))+.07*Math.sin(e*5+t));return new b(s[0],s[1]+o,s[2])},u=J(un,.85+.35*s(240+t)),d=c>.42&&c<.85;for(let n=0;n<a;n++){let r=n/a,i=(n+1)/a;for(let[a,o,c,f,p]of[[-.56,-.05,-.36,.16,u],[-.36,.16,.36,.16,d?J(pn,(.8+.4*s(250+t))*(.86+.28*s(800+t*17+n))):J(u,1.04)],[.36,.16,.56,-.05,u]])e.quad(l(r,a,o),l(i,a,o),l(i,c,f),l(r,c,f),p,d&&p!==u?2:3)}if(c<=.42&&!o.plain)for(let n=0,a=Math.floor((i-r)/.62);n<a;n++){if(s(260+t*31+n)<.12)continue;let r=l((n+.5+.3*(s(300+t*31+n)-.5))/a,n%2?.17:-.17,.1),i=.13+.07*s(500+t*31+n),o=J(mn,.8+.35*s(700+t*31+n));new Y(e,r.x,r.z,s(900+n)*6,r.y).turn(0,0,[[i*1.45,.03],[i*.92,i*1.05],[0,i*1.65]],5,o,4)}}}function In(e,t){let n=J(W,.95+.25*t),r=(r,i,a)=>{let o=(t,n,o)=>e.at(r+Math.cos(t/10*bn)*a*n,i+o,a+Math.sin(t/10*bn)*a*n);for(let t=0;t<10;t++)e.m.quad(o(t,.86,.03),o(t+1,.86,.03),o(t+1,1,.03),o(t,1,.03),n,1),e.m.quad(o(t,1,-.03),o(t+1,1,-.03),o(t+1,.86,-.03),o(t,.86,-.03),n,1),e.m.quad(o(t,1,.03),o(t+1,1,.03),o(t+1,1,-.03),o(t,1,-.03),hn,1);for(let o=0;o<4;o++){let s=o/4*Math.PI+t*3,c=Math.cos(s)*a*.88,l=Math.sin(s)*a*.88;e.beam([r-c,i,a-l],[r+c,i,a+l],.022,n,1,3)}e.beam([r,i-.13,a],[r,i+.13,a],.07,J(n,.8),1,6)};for(let e of[-.62,.62])r(.75,e,.36),r(-.8,e,.43);e.beam([.75,-.6,.36],[.75,.6,.36],.05,n,1),e.beam([-.8,-.6,.43],[-.8,.6,.43],.05,n,1),e.beam([-1.1,0,.5],[1,0,.45],.05,n,1),e.box(-1.25,1.1,-.42,.42,.52,.6,J(n,1.05),1);for(let t of[-1,1]){for(let r of[.72,.9])e.beam([-1.3,t*(.44+(r-.6)*.4),r],[1.15,t*(.44+(r-.6)*.3),r-.02],.026,n,1,3);for(let r of[-1.15,-.4,.35,1])e.beam([r,t*.41,.56],[r,t*.57,.96],.024,n,1,3)}for(let t of[-1,1])e.beam([.75,t*.42,.4],[3.05,t*.33,.06],.032,n,1,4)}function Ln(e,t,n,r,i){let a=new Y(e,n,r,i,t(n,r));for(let[e,t,n,r]of[[-.75,.75,-.75,-.6],[-.75,.75,.6,.75],[-.75,-.6,-.6,.6],[.6,.75,-.6,.6]])a.box(e,t,n,r,-.4,.9,tn,1);a.box(-.6,.6,-.6,.6,0,.35,rn,1),a.box(3.05,3.3,-.13,.13,-.3,4.1,W,1);let o=(t,n,r,i)=>{let o=(e,t,n)=>a.at(e[0],t,e[1]+n);for(let a of[-r,r]){let s=[o(t,a,-r),o(n,a,-r),o(n,a,r),o(t,a,r)];a<0?e.quad(s[3],s[2],s[1],s[0],i,1):e.quad(s[0],s[1],s[2],s[3],i,1)}e.quad(o(t,-r,r),o(n,-r,r),o(n,r,r),o(t,r,r),i,1),e.quad(o(t,r,-r),o(n,r,-r),o(n,-r,-r),o(t,-r,-r),i,1)};o([5.6,2.5],[.05,6.1],.07,W),o([5.5,2.4],[6,2.15],.2,J(W,.8)),o([.02,6.1],[0,1.3],.025,W)}function Rn(e,t,n,r){let i=new Y(e,n,r,0,Math.min(t(n-22,r),t(n,r),t(n+11,r))-.1),a=(e,t,n,r,a,o,s=.18)=>i.box(e-s,t+s,n-s,r+s,a,o,K,3),o=(e,t,n,r=1)=>{i.box(e-.05*r,e+.05*r,t-.05*r,t+.05*r,n,n+2*r,yn,4),i.box(e-.04*r,e+.04*r,t-.55*r,t+.55*r,n+1.25*r,n+1.36*r,yn,4),i.box(e-.04*r,e+.04*r,t-.3*r,t+.3*r,n+1.6*r,n+1.69*r,yn,4)},s=(e,t,n,r,a)=>i.turn(e,t,[[r*.78,n],[r*1,n+r*.35],[r*1.08,n+r*.7],[r*.92,n+r*1.15],[r*.55,n+r*1.6],[r*.22,n+r*1.95],[r*.08,n+r*2.3],[0,n+r*2.45]],14,a,4),c=(t,n,r,a,o,s,c)=>{let l=[i.at(t,r,o),i.at(n,r,o),i.at(n,a,o),i.at(t,a,o)],u=(t+n)/2,d=(r+a)/2,f=[i.at(u-c,d-c,o+s),i.at(u+c,d-c,o+s),i.at(u+c,d+c,o+s),i.at(u-c,d+c,o+s)];for(let t=0;t<4;t++){let n=(t+1)%4;e.quad(l[n],l[t],f[t],f[n],vn,4)}};i.box(-6.5,6.5,-6.5,6.5,-2,11,K,3,!1),a(-6.5,6.5,-6.5,6.5,-2,.7,.25),a(-6.5,6.5,-6.5,6.5,5.3,5.65),a(-6.5,6.5,-6.5,6.5,10.5,11,.35);for(let e of[-6.2,6.2])for(let t of[-6.2,6.2])i.box(e-.5,e+.5,t-.5,t+.5,.7,10.5,K,3);for(let e of[-1,1])for(let t of[-3.7,0,3.7])i.window(t,e*6.5,e,2,.95,2.1,K,3),i.window(t,e*6.5,e,6.9,.95,2.1,K,3);for(let e of[-3.7,3.7])i.window(e,6.5,1,7.4,.9,1.7,K,3,!0);c(-6.95,6.95,-6.95,6.95,11,2.3,2.1),i.turn(0,0,[[2.1,12.6],[2.1,16.4],[2.35,16.4],[2.35,16.7],[0,16.8]],12,K,3);for(let t=0;t<6;t++){let a=t/6*Math.PI*2;new Y(e,n+Math.cos(a)*2.03,r+Math.sin(a)*2.03,a,i.y0).box(0,.09,-.3,.3,13.7,15.7,cn,4)}s(0,0,16.7,2.35,vn),o(0,0,22.2,1.15),i.turn(6.4,0,[[4.4,-2],[4.4,5.6],[4.7,5.6],[4.7,5.95]],10,K,3,!0),i.turn(6.4,0,[[4.8,5.95],[0,8.1]],10,vn,4,!0);for(let t of[-.75,0,.75]){let a=new Y(e,n+6.4+Math.cos(t)*4.36,r+Math.sin(t)*4.36,t,i.y0);a.box(0,.07,-.52,.52,1.95,4.1,K,3),a.box(0,.1,-.4,.4,2.1,3.95,cn,4)}i.box(-15.5,-6.4,-5,5,-2,5,K,3,!1),a(-15.5,-6.6,-5,5,-2,.6,.2),a(-15.5,-6.6,-5,5,4.65,5,.25),i.roof(-15.5,-6.5,-5,5,5,2.3,.4,0,.1,vn,4,vn),i.gable(-15.5,-5,5,5,2.3,-1,K,3);for(let e of[-1,1])for(let t of[-13.4,-8.5])i.window(t,e*5,e,1.7,.95,1.9,K,3);for(let e of[-1,1])i.box(-11.6,-10.2,Math.min(e*5,e*5.08),Math.max(e*5,e*5.08),.4,3.1,J(G,.6),1),i.box(-12.2,-9.6,Math.min(e*5,e*6.3),Math.max(e*5,e*6.3),-2,.4,_n,3);i.box(-21.5,-15.4,-3.05,3.05,-2,8.5,K,3,!1),a(-21.5,-15.4,-3.05,3.05,-2,.7,.2),a(-21.5,-15.4,-3.05,3.05,8.1,8.6,.3),i.box(-20.9,-16,-2.45,2.45,8.6,14,K,3,!1),a(-20.9,-16,-2.45,2.45,13.6,14.05,.3),i.box(-21.58,-21.5,-.85,.85,.3,3.3,J(G,.6),1),i.window(0,-21.5,-1,5,.8,1.5,K,3,!0);let l=(t,n,r,a,o,s,c)=>{let l=[[-o,s],[o,s],[o,c-o]];for(let e=1;e<6;e++){let t=e/6*Math.PI;l.push([Math.cos(t)*o,c-o+Math.sin(t)*o])}l.push([-o,c-o]);let u=([e,o])=>a?i.at(t+r*.03,n+e,o):i.at(t+e,n+r*.03,o);for(let t=1;t<l.length-1;t++)e.tri(u(l[0]),u(l[t]),u(l[t+1]),rn,3)};for(let e of[-1,1])l(-18.45,e*2.45,e,!1,.95,9.4,13),l(e<0?-20.9:-16,0,e,!0,.95,9.4,13);i.turn(-18.45,0,[[2.15,14],[2.15,18],[2.45,18],[2.45,18.35]],8,K,3);for(let t=0;t<4;t++){let a=t/4*Math.PI*2,o=new Y(e,n-18.45+Math.cos(a)*1.97,r+Math.sin(a)*1.97,a,i.y0);o.box(0,.06,-.5,.5,14.8,17.2,rn,3),o.turn(.18,0,[[.36,15.3],[.2,15.75],[.12,16]],7,[.42,.34,.18],4)}i.turn(-18.45,0,[[2.6,18.35],[2.1,19.7],[1,20.5],[.62,20.7],[.62,21.9]],8,vn,4),s(-18.45,0,21.9,.85,vn),o(-18.45,0,23.9,.9);let u=(i,a,o,s)=>{let c=Math.max(1,Math.round(Math.hypot(o-i,s-a)/5)),l=Math.atan2(s-a,o-i),u=Math.hypot(o-i,s-a)/c;for(let d=0;d<c;d++){let f=n+i+(o-i)*d/c,p=r+a+(s-a)*d/c,m=new Y(e,f,p,l,Math.min(t(f,p),t(f+Math.cos(l)*u,p+Math.sin(l)*u)));m.box(0,u,-.18,.18,-.8,1.25,_n,3),m.box(-.32,.32,-.32,.32,-.8,1.75,K,3),m.turn(0,0,[[.42,1.75],[0,2.2]],4,vn,4)}};u(-30,-17,19,-17),u(19,-17,19,17),u(19,17,-30,17),u(-30,17,-30,2.4),u(-30,-2.4,-30,-17);for(let i of[-2.4,2.4]){let a=new Y(e,n-30,r+i,0,t(n-30,r+i));a.box(-.55,.55,-.55,.55,-.6,3.1,K,3),a.turn(0,0,[[.8,3.1],[0,4.1]],4,vn,4)}for(let i=0;i<16;i++){let a=-26+q(i,3.1)*42,o=(i%2?1:-1)*(9.5+q(i,7.7)*5.5),s=new Y(e,n+a,r+o,(q(i,1.9)-.5)*.5,t(n+a,r+o)),c=1.1+q(i,5.3)*.6;s.box(-.05,.05,-.05,.05,-.2,c,W,1),s.box(-.04,.04,-.34,.34,c*.68,c*.68+.09,W,1)}}var zn=[.52,.42,.3],Bn=[.3,.25,.19],Vn=[.4,.34,.27],Z=[.58,.33,.25],Hn=[.33,.27,.21],Q=[.9,.87,.8],Un=[.83,.69,.22],Wn=[.72,.26,.19],Gn=[.5,.65,.79],Kn=[.2,.36,.28],$=[.3,.37,.33],qn=class{pos=[];nor=[];col=[];kind=[];bank(e,t,n){this.pos.push(e.x,e.y,e.z),this.nor.push(t.x,t.y,t.z),this.col.push(n[0],n[1],n[2]),this.kind.push(0)}tri(e,t,n,r,i){let a=new b().subVectors(t,e).cross(new b().subVectors(n,e)).normalize();for(let o of[e,t,n])this.pos.push(o.x,o.y,o.z),this.nor.push(a.x,a.y,a.z),this.col.push(...r),this.kind.push(i)}quad(e,t,n,r,i,a){this.tri(e,t,n,i,a),this.tri(e,n,r,i,a)}};function Jn(...e){let t=Xn(...e);for(;;){let e=t.next();if(e.done)return e.value}}async function Yn(e,t,...n){let r=Xn(...n);for(;!t.aborted&&(await e(),!t.aborted);){let e=r.next();if(e.done)return e.value}return null}function*Xn(e,t,n,r=null,i=[],a,s=1/0){let c=i.length?{...r??{walls:[],towers:[],buildings:[]},buildings:[...r?.buildings??[],...i.map(e=>({kind:`bridge`,name:``,yaw:0,l:0,h:0,logs:`whole`,...e}))]}:r,l=new qn,d=(e,t,n)=>new b(e,t,n),f=(t,n)=>{let r=e=>{let t=e===8?1:e===3||e===4?1.06:e===1?.93:e<=2?.99:e===9?.9:1,n=e===8?Bn:zn;return[n[0]*t,n[1]*t,n[2]*t]},i=(t,n,r,i,a,o,s)=>{let c=Math.min(1,Math.max(0,(o-.06)/.8))*s,l=a+c*(.2*Math.sin(t*1.7+n*.9)+.12*Math.cos(n*2.9-t+a)),u=t+r*l,f=n+i*l,p=.09*Math.sin(2.4*u+1.9*f)+.07*Math.cos(3.7*f-u*1.35);return d(u,e.heightAt(u,f)+o+p*c,f)},o=[],s=(e,r)=>{let a=t.faces[e],[s,c]=pe(t,e,r);o.push(ye(t,n,a.from+r).map(([e,t,n])=>i(a.a.x+a.ux*r,a.a.z+a.uz*r,s,c,e,t,n)))};t.faces.forEach((e,r)=>{for(let e of ve(t,n,r))s(r,e)}),t.closed||s(t.faces.length-1,t.faces.at(-1).len);let c=o.map(([t,n])=>{let r=t.x-n.x,i=t.z-n.z,a=(.51+.19*Math.sin(t.x*4.6+t.z*2.1))/Math.max(1e-6,Math.hypot(r,i)),o=t.x+r*a,s=t.z+i*a;return d(o,e.heightAt(o,s)+.035,s)}),u=o.length,f=o[0].length,p=Array.from({length:f},(e,t)=>r(t)),m=o.map((e,n)=>{let r=o[n-1]??(t.closed?o[u-1]:e),i=o[n+1]??(t.closed?o[0]:e);return e.map((t,n)=>{let a=new b().subVectors(i[n],r[n]),o=new b().subVectors(e[n+1]??t,e[n-1]??t),s=a.cross(o).normalize();return s.y<0?s.negate():s})});for(let e=0;e<(t.closed?u:u-1);e++){let t=(e+1)%u,n=o[e],r=o[t],i=m[e],s=m[t];l.quad(c[e],c[t],r[0],n[0],zn,-1);for(let e=0;e<f-1;e++){e<8?a?.bank(n[e],r[e],r[e+1],n[e+1]):a?.quad(n[e],r[e],r[e+1],n[e+1]);let t=p[e];l.bank(n[e],i[e],t),l.bank(r[e],s[e],t),l.bank(r[e+1],s[e+1],t),l.bank(n[e],i[e],t),l.bank(r[e+1],s[e+1],t),l.bank(n[e+1],i[e+1],t)}}for(let t of n){let n=Math.sin(t.yaw),r=Math.cos(t.yaw),i=(i,a)=>{let o=t.x+r*i-n*a,s=t.z+n*i+r*a;return d(o,e.heightAt(o,s)+he+.035,s)};for(let[e,n,r,a]of[[-.72,-.95,1.95,.17],[.72,-.95,1.95,.17],[0,.35,2.05,.2]])for(let o of[-1,1]){let s=e+(o<0?-a:.01),c=e+(o<0?-.01:a),u=.93+.1*Math.sin(t.x*3.1+e*7+o);l.quad(i(s,n),i(s,r),i(c,r),i(c,n),[Hn[0]*1.35*u,Hn[1]*1.35*u,Hn[2]*1.35*u],10+me(t.yaw))}}},p=(t,n,r,i)=>{let a=Math.hypot(n[0]-t[0],n[1]-t[1])||1,o=(n[0]-t[0])/a,s=(n[1]-t[1])/a,c=-s,u=o;c*(r-(t[0]+n[0])/2)+u*(i-(t[1]+n[1])/2)<0&&(c=-c,u=-u);for(let n of[1.2,2.6]){let r=Math.ceil(a/4);for(let i=0;i<r;i++){let f=(r,i,l)=>{let f=t[0]+o*a*r+c*(n+i),p=t[1]+s*a*r+u*(n+i);return d(f,e.heightAt(f,p)+l,p)},p=i/r,m=(i+1)/r;for(let e of[-.15,.15])l.quad(f(p,e,-.2),f(m,e,-.2),f(m,e,2.6),f(p,e,2.6),Vn,1);l.quad(f(p,-.15,2.6),f(m,-.15,2.6),f(m,.15,2.6),f(p,.15,2.6),Vn,1)}}};for(let e of t){let t=de(e),n=ge(e);t.forEach((e,t)=>{if(f(e,n[t]),e.palisade){let t=e.pts[0],n=e.pts.at(-1);p([t.x,t.z],[n.x,n.z],e.c.x,e.c.z)}}),yield}let m=(t,n,r,i,a,o)=>{let s=Math.cos(r),c=Math.sin(r),u=e.heightAt(t,n)-.4,f=(e,r,i)=>d(t+s*e-c*r,u+i,n+c*e+s*r),p=[f(-i/2,-a/2,0),f(i/2,-a/2,0),f(i/2,a/2,0),f(-i/2,a/2,0)],m=[f(-i/2,-a/2,o),f(i/2,-a/2,o),f(i/2,a/2,o),f(-i/2,a/2,o)];for(let e=0;e<4;e++)l.quad(p[e],p[(e+1)%4],m[(e+1)%4],m[e],Q,3);let h=Math.min(i,a)/2,g=i>=a,_=g?f(-i/2+h,0,o+h*.6):f(0,-a/2+h,o+h*.6),v=g?f(i/2-h,0,o+h*.6):f(0,a/2-h,o+h*.6);g?(l.quad(m[0],m[1],v,_,$,4),l.quad(m[2],m[3],_,v,$,4),l.tri(m[1],m[2],v,$,4),l.tri(m[3],m[0],_,$,4)):(l.quad(m[1],m[2],v,_,$,4),l.quad(m[3],m[0],_,v,$,4),l.tri(m[0],m[1],_,$,4),l.tri(m[2],m[3],v,$,4))},h=(t,n)=>e.heightAt(t,n);for(let e of n){let t=e.laid??On(e,h);for(let n of t.lots)n.stone?m(n.x,n.z,n.yaw,n.stone.l,n.stone.w,n.stone.h):Fn(l,h,n.x,n.z,n.yaw,n.seed,{planks:e.town,garden:n.garden??e.houses<=20,plain:e.houses>20,stack:n.stack});e.church&&Rn(l,h,e.x,e.z);for(let e of t.wells)Ln(l,h,e.x,e.z,e.yaw)}if(c){let t=Wt(c);for(let n of c.walls){let r=n.id===`kremlin`?6:5,i=[];for(let e=0;e<n.pts.length-1;e++){let t=n.pts[e],r=n.pts[e+1],a=Math.max(1,Math.ceil(Math.hypot(r.x-t.x,r.z-t.z)/12));for(let e=0;e<a;e++)i.push({x:t.x+(r.x-t.x)*e/a,z:t.z+(r.z-t.z)*e/a})}i.push(n.pts[n.pts.length-1]);let a=0,o=0;for(let e of n.pts)a+=e.x/n.pts.length,o+=e.z/n.pts.length;let s=n.thickness/2,c=n.height,u=1.6,f=e=>{let t=i[Math.max(0,e-1)],n=i[Math.min(i.length-1,e+1)],r=Math.hypot(n.x-t.x,n.z-t.z)||1,s=-(n.z-t.z)/r,c=(n.x-t.x)/r;return s*(i[e].x-a)+c*(i[e].z-o)<0&&(s=-s,c=-c),{ox:s,oz:c}};for(let a=0;a<i.length-1;a++){let o=i[a],p=i[a+1],m=f(a),h=f(a+1),g=e.heightAt(o.x,o.z),_=e.heightAt(p.x,p.z),v=Math.max(g,_)+c,y=d(o.x+m.ox*s,g-1,o.z+m.oz*s),b=d(p.x+h.ox*s,_-1,p.z+h.oz*s),x=d(o.x-m.ox*s,g-1,o.z-m.oz*s),S=d(p.x-h.ox*s,_-1,p.z-h.oz*s),C=d(y.x,v,y.z),w=d(b.x,v,b.z),T=d(x.x,v,x.z),E=d(S.x,v,S.z),D=(e,n,i,a)=>{if(t&&Math.abs(e.z-t.z)<Ut.half&&Math.abs(n.z-t.z)<Ut.half&&e.x!==n.x){let o=t=>(t-e.x)/(n.x-e.x),s=Ut.radius+.7,c=o(t.x-s),u=o(t.x+s),d=Math.max(0,Math.min(c,u)),f=Math.min(1,Math.max(c,u));if(d<f){d>0&&l.quad(e,e.clone().lerp(n,d),i.clone().lerp(a,d),i,Z,r),f<1&&l.quad(e.clone().lerp(n,f),n,a,i.clone().lerp(a,f),Z,r);return}}l.quad(e,n,a,i,Z,r)};D(b,y,w,C),D(x,S,T,E),l.quad(C,T,E,w,Z,r);let O=t?Math.max(1,Math.round(C.distanceTo(w)/2.4)):+(a%2==0),k=d(y.x-m.ox*.9,v,y.z-m.oz*.9),ee=d(b.x-h.ox*.9,v,b.z-h.oz*.9),A=e=>d(e.x,e.y+u,e.z);for(let e=0;e<O;e++){let i=t?(e+.18)/O:0,a=t?(e+.82)/O:1,o=C.clone().lerp(w,i),s=C.clone().lerp(w,a),c=k.clone().lerp(ee,i),d=k.clone().lerp(ee,a),f=A(o),p=A(s),m=A(c),h=A(d);if(n.id===`smolensk-wall`){let e=[0,.16,.5,.84,1],t=(e,t,n)=>{let r=e.clone().lerp(t,n);return r.y+=u*(n===.5?.57:1),r};for(let n=1;n<e.length;n++){let i=e[n-1],a=e[n],u=t(o,s,i),f=t(o,s,a),p=t(c,d,i),m=t(c,d,a);l.quad(o.clone().lerp(s,a),o.clone().lerp(s,i),u,f,Z,r),l.quad(c.clone().lerp(d,i),c.clone().lerp(d,a),m,p,Z,r),l.quad(u,p,m,f,Z,r)}}else l.quad(s,o,f,p,Z,r),l.quad(c,d,h,m,Z,r),l.quad(f,m,h,p,Z,r);l.quad(o,c,m,f,Z,r),l.quad(d,s,p,h,Z,r)}}}let n=(e,t,n,r,i,a,o,s=0)=>{let c=(r,a)=>Array.from({length:i},(o,c)=>{let l=s+c/i*Math.PI*2;return d(e+Math.cos(l)*r,n+a,t+Math.sin(l)*r)}),u=c(r[0][0],r[0][1]);for(let e=1;e<r.length;e++){let t=c(r[e][0],r[e][1]);for(let n=0;n<i;n++){let s=(n+1)%i;r[e][0]<.01?l.tri(u[s],u[n],t[0],a,o):l.quad(u[s],u[n],t[n],t[s],a,o)}u=t}},r=(e,t,r,i,a,o=i*1.5)=>{n(e,t,r,[[i*.78,0],[i*.78,o]],10,Q,3),n(e,t,r+o,[[i*.8,0],[i*1.08,i*.45],[i*.95,i*.95],[i*.5,i*1.45],[i*.12,i*1.95],[0,i*2.5]],10,a,4)},i=(e,t,n,r,i,a,o,s,c,u,f,p,m=null,h=p)=>{let g=Math.cos(n),_=Math.sin(n),v=(n,r,i)=>d(e+g*n-_*r,s+i,t+_*n+g*r),y=[v(r,a,c),v(i,a,c),v(i,o,c),v(r,o,c)],b=[v(r,a,u),v(i,a,u),v(i,o,u),v(r,o,u)];for(let e=0;e<4;e++)l.quad(y[e],y[(e+1)%4],b[(e+1)%4],b[e],f,p),l.quad(y[(e+1)%4],y[e],b[e],b[(e+1)%4],f,p);if(!m){l.quad(b[0],b[1],b[2],b[3],f,h),l.quad(b[3],b[2],b[1],b[0],f,h);return}let x=Math.min(i-r,o-a),S=i-r>=o-a,C=x*.3,w=S?v(r+x/2,(a+o)/2,u+C):v((r+i)/2,a+x/2,u+C),T=S?v(i-x/2,(a+o)/2,u+C):v((r+i)/2,o-x/2,u+C),E=(e,t,n,r)=>{r?(l.quad(e,t,n,r,m,4),l.quad(r,n,t,e,m,4)):(l.tri(e,t,n,m,4),l.tri(n,t,e,m,4))};S?(E(b[0],b[1],T,w),E(b[2],b[3],w,T),E(b[1],b[2],T),E(b[3],b[0],w)):(E(b[1],b[2],T,w),E(b[3],b[0],w,T),E(b[0],b[1],w),E(b[2],b[3],T))};for(let t of c.buildings){if(It(t.name))continue;let o=e.heightAt(t.x,t.z)-.6;if(t.kind===`cathedral`){i(t.x,t.z,t.yaw,-t.l/2,t.l/2,-t.w/2,t.w/2,o,0,t.h,Q,3);let e=Math.cos(t.yaw),a=Math.sin(t.yaw),s=(n,r)=>[t.x+e*n-a*r,t.z+a*n+e*r],c=(e,t,n)=>{let[r,i]=s(e,t);return d(r,o+n,i)};for(let[e,n,r]of[[`a`,t.l/2,-1],[`a`,t.l/2,1],[`d`,t.w/2,-1],[`d`,t.w/2,1]]){let n=e===`a`?t.l:t.w,i=e===`a`?t.w/2:t.l/2,a=n/3,o=(t,n,a=0)=>e===`a`?c(t,r*(i+a),n):c(r*(i+a),t,n),s=(e,t,n,r,i,a)=>{l.quad(e,t,n,r,i,a),l.quad(r,n,t,e,i,a)};for(let e=0;e<3;e++){let r=-n/2+e*a,i=(r+(r+a))/2,u=a/2,d=[];for(let e=0;e<=10;e++){let n=Math.PI-e/10*Math.PI;d.push(o(i+Math.cos(n)*u,t.h+Math.sin(n)*u*.9,.05))}for(let e=0;e<10;e++)l.tri(o(i,t.h,.05),d[e],d[e+1],Q,3),l.tri(o(i,t.h,.05),d[e+1],d[e],Q,3);for(let e=0;e<10;e++)s(d[e],d[e+1],c(0,0,t.h+u*.55),c(0,0,t.h+u*.55),[.7,.62,.36],4);s(o(i-.45,t.h*.52,.06),o(i+.45,t.h*.52,.06),o(i+.45,t.h*.76,.06),o(i-.45,t.h*.76,.06),[.1,.09,.09],4),e>0&&s(o(r-.6,0,.12),o(r+.6,0,.12),o(r+.6,t.h,.12),o(r-.6,t.h,.12),[.95,.93,.87],3)}}for(let e of[-t.w*.3,0,t.w*.3]){let[r,i]=s(t.l/2,e);n(r,i,o,[[t.w*.16,0],[t.w*.16,t.h*.8],[t.w*.12,t.h*.86],[0,t.h*.95]],12,Q,3)}let u=t.w*.14;{let[e,n]=s(0,0);r(e,n,o+t.h+u*.4,u*1.35,Un,u*2.6)}for(let[e,n]of[[-1,-1],[1,-1],[1,1],[-1,1]]){let[i,a]=s(e*t.l*.3,n*t.w*.3);r(i,a,o+t.h+u*.3,u,Un,u*1.7)}}else if(t.kind===`belltower`){let e=t.w/2,i=t.h;n(t.x,t.z,o,[[e,0],[e*.94,i*.45],[e*.78,i*.46],[e*.72,i*.66],[e*.58,i*.67],[e*.52,i*.8]],8,Q,3,Math.PI/8);for(let[n,r,a]of[[i*.36,i*.44,e*.95],[i*.56,i*.645,e*.74],[i*.71,i*.775,e*.57]])for(let e=0;e<8;e++){let i=e/8*Math.PI*2,s=Math.cos(i),c=Math.sin(i),u=-c,f=s,p=a*.26,m=(e,n)=>d(t.x+s*(a*.93+.08)+u*e,o+n,t.z+c*(a*.93+.08)+f*e),h=r-p,g=[.08,.07,.07];l.quad(m(-p,n),m(p,n),m(p,h),m(-p,h),g,4),l.quad(m(-p,h),m(p,h),m(p,n),m(-p,n),g,4);for(let e=0;e<6;e++){let t=Math.PI-e/6*Math.PI,n=Math.PI-(e+1)/6*Math.PI,r=m(0,h),i=m(Math.cos(t)*p,h+Math.sin(t)*p),a=m(Math.cos(n)*p,h+Math.sin(n)*p);l.tri(r,i,a,g,4),l.tri(r,a,i,g,4)}}r(t.x,t.z,o+i*.8,e*.5,Un,i*.07)}else if(t.kind===`tentchurch`){let e=t.w/2,i=t.h;n(t.x,t.z,o,[[e*.42,0],[e*.42,i*.42],[e*.3,i*.5],[e*.07,i*.9]],8,Wn,5,Math.PI/8),r(t.x,t.z,o+i*.9,e*.09,Un,e*.1);for(let a=0;a<8;a++){let s=t.yaw+a/8*Math.PI*2,c=e*(a%2?.62:.82),l=i*(a%2?.3:.4),u=t.x+Math.cos(s)*c,d=t.z+Math.sin(s)*c;n(u,d,o,[[e*.17,0],[e*.17,l]],8,Wn,5),r(u,d,o+l,e*.15,[Un,Gn,Kn,Wn][a%4],e*.2)}}else if(t.kind===`rotunda`&&t.h<4){let e=t.w/2;n(t.x,t.z,o,[[e,0],[e,t.h+.6],[e-.6,t.h+.6],[0,t.h+.6]],24,Q,3);for(let n=0;n<24;n++){if(n>=22)continue;let r=n/24*Math.PI*2+t.yaw,i=(n+1)/24*Math.PI*2+t.yaw,a=(e,n,r)=>d(t.x+Math.cos(e)*n,o+r,t.z+Math.sin(e)*n);for(let[n,o]of[[e,e],[e-.45,e-.45]])l.quad(a(i,o,t.h+.6),a(r,n,t.h+.6),a(r,n,t.h+1.6),a(i,o,t.h+1.6),Q,3),l.quad(a(r,n,t.h+.6),a(i,o,t.h+.6),a(i,o,t.h+1.6),a(r,n,t.h+1.6),Q,3);l.quad(a(r,e,t.h+1.6),a(i,e,t.h+1.6),a(i,e-.45,t.h+1.6),a(r,e-.45,t.h+1.6),Q,3)}let r=23/24*Math.PI*2+t.yaw,a=Math.cos(r),s=Math.sin(r);for(let n=0;n<6;n++)i(t.x+a*(e+.5+n*.45),t.z+s*(e+.5+n*.45),r,-.25,.25,-1.4,1.4,o,0,t.h+.6-n*(t.h+.6)/6,Q,3)}else if(t.kind===`rotunda`){if(t.h>=8){n(t.x,t.z,o,[[t.w/2,0],[t.w/2,t.h],[t.w*.53,t.h],[t.w*.53,t.h+.8],[t.w/2,t.h+.8]],24,Q,3),n(t.x,t.z,o+t.h+.8,[[t.w/2,0],[t.w*.47,t.w*.15],[t.w*.39,t.w*.27],[t.w*.26,t.w*.36],[t.w*.1,t.w*.41],[0,t.w*.42]],24,$,4),n(t.x,t.z,o+t.h+.8+t.w*.41,[[.8,0],[1,.8],[.5,1.6],[0,1.9]],8,Un,4);for(let e=0;e<12;e++){let n=e/12*Math.PI*2,r=Math.cos(n),i=Math.sin(n),a=t.w/2+.06,s=t.h-5.5,c=t.h-1.5,u=(e,n)=>d(t.x+r*a-i*e,o+n,t.z+i*a+r*e);l.quad(u(-.9,s),u(.9,s),u(.9,c),u(-.9,c),[.1,.11,.13],4),l.quad(u(-.9,c),u(.9,c),u(.9,s),u(-.9,s),[.1,.11,.13],4)}}else n(t.x,t.z,o,[[t.w/2,0],[t.w/2,t.h],[t.w*.46,t.h*1.05],[t.w*.3,t.h*1.3],[0,t.h*1.42]],16,Q,3)}else if(t.kind===`spire`){let e=t.w/2*Math.SQRT2,r=t.h,i=t.yaw+Math.PI/4;n(t.x,t.z,o,[[e,0],[e,r*.2],[e*.82,r*.2],[e*.82,r*.3],[e*.62,r*.3],[e*.62,r*.38]],4,[.86,.76,.55],3,i),n(t.x,t.z,o+r*.38,[[e*.5,0],[e*.42,r*.03],[e*.24,r*.06]],8,$,4,i),n(t.x,t.z,o+r*.44,[[e*.24,0],[e*.2,r*.08],[e*.05,r*.5],[0,r*.56]],8,Un,4,i)}else if(t.kind===`domed`){i(t.x,t.z,t.yaw,-t.l/2,t.l/2,-t.w/2,t.w/2,o,0,t.h,Q,3,$);let e=t.w*.28,r=o+t.h,a=r+t.w*.12+e*1.1;n(t.x,t.z,r,[[e,0],[e,a-r]],16,Q,3),n(t.x,t.z,a,[[e*1.04,0],[e,e*.35],[e*.85,e*.68],[e*.55,e*.9],[e*.2,e],[0,e*1.02]],16,[.36,.45,.42],4),n(t.x,t.z,a+e*.98,[[e*.13,0],[e*.13,e*.35],[0,e*.75]],8,Un,4)}else if(t.kind===`gothic`){let e=[.8,.76,.67],r=[.42,.45,.47],a=t.w*.36,s=t.h,c=t.l,l=t.w*.42;i(t.x,t.z,t.yaw,-c/2+l,c/2-t.w*.25,-a/2,a/2,o,0,s,e,3,r);for(let n of[-1,1])i(t.x,t.z,t.yaw,-c/2+l,c/2-t.w*.25,n>0?a/2:-t.w/2,n>0?t.w/2:-a/2,o,0,s*.55,e,3,r);i(t.x,t.z,t.yaw,c*.05-t.w*.12,c*.05+t.w*.12,-t.w*.62,t.w*.62,o,0,s*.95,e,3,r);{let r=Math.cos(t.yaw),i=Math.sin(t.yaw);n(t.x+r*(c/2-t.w*.25),t.z+i*(c/2-t.w*.25),o,[[t.w*.25,0],[t.w*.25,s*.9],[0,s*1.25]],8,e,3,t.yaw)}for(let n of[-1,1])i(t.x,t.z,t.yaw,-c/2,-c/2+l,n>0?.5:-t.w/2,n>0?t.w/2:-.5,o,0,s*2.05,e,3);i(t.x,t.z,t.yaw,-c/2,-c/2+l*.9,-.6,.6,o,0,s*1.45,e,3)}else if(t.kind===`column`){let e=[.33,.3,.24];i(t.x,t.z,t.yaw,-3.2,3.2,-3.2,3.2,o,0,6,[.7,.68,.62],3),n(t.x,t.z,o+6,[[2.1,0],[1.85,(t.h-6)*.85],[2.3,(t.h-6)*.86],[2.3,(t.h-6)*.9],[1.4,(t.h-6)*.92]],16,e,4),n(t.x,t.z,o+6+(t.h-6)*.92,[[.9,0],[.75,2.2],[.55,3.6],[.3,4.1],[0,4.3]],8,e,4)}else if(!t.arcade){if(t.kind===`bridge`&&t.to){let{a:n,b:r,ux:o,uz:c,len:u,top:f}=fe(e,t),p=r.x-n.x,m=r.z-n.z,h=Math.atan2(m,p),g=Math.max(2,Math.round(u/28)),_=Math.min(e.heightAt(n.x+p/2,n.z+m/2),f-6)-2,v=t.h>0,y=u<45?.4:1.6,b=t.logs!==`left`,x=t.logs!==`taken`,S=10+h;if(b&&i(n.x+p/2,n.z+m/2,h,-u/2,u/2,-t.w/2,t.w/2,0,f-y,f,v?Q:Hn,v?3:1,null,v?3:S),b&&a){let e=(e,n)=>d(e.x-c*n*t.w/2,f,e.z+o*n*t.w/2);a.quad(e(n,-1),e(n,1),e(r,1),e(r,-1),s)}if(t.logs){let e=Math.max(1,Math.round(u/5)-1),r=n.x+p/2,a=n.z+m/2,o=t.w/2-.35;for(let t=1;t<=e;t++){let n=-u/2+u*t/(e+1);if(b&&i(r,a,h,n-.15,n+.15,-o-.4,o+.4,0,f-y-.26,f-y,Vn,1),x)for(let e=0;e<4;e++){let s=-o+2*o*e/3;i(r,a,h,n-.13,n+.13,s-.13,s+.13,0,_,f-.04-.09*((t*5+e*3)%4),Vn,1)}}}else for(let e=1;e<g;e++){let r=u<45?.3:2.2,a=u<45?.2:1.5;i(n.x+p*e/g,n.z+m*e/g,h,-r,r,-t.w/2-a,t.w/2+a,0,_,f-y,v?Q:Vn,v?3:1)}if(!v&&b)for(let e of[-1,1]){let r=e*(t.w/2-.12),a=n.x+p/2,o=n.z+m/2,s=Math.max(3,Math.round(u/2.6));i(a,o,h,-u/2,u/2,r-.06,r+.06,0,f+.86,f+1,Vn,1);for(let e=0;e<=s;e++){let t=-u/2+.1+(u-.2)*e/s;i(a,o,h,t-.07,t+.07,r-.07,r+.07,0,f,f+.86,Vn,1)}}if(x)for(let[i,s]of[[n,-1],[r,1]]){let n=f-e.heightAt(i.x,i.z),r=Math.min(40,Math.max(8,n*7)),u=t.w/2,p=v?Q:Vn,m=(e,t,n)=>d(i.x+o*s*e-c*t*u,n,i.z+c*s*e+o*t*u),h=t=>e.heightAt(i.x+o*s*r-c*t*u,i.z+c*s*r+o*t*u)-.1,g=m(0,-1,f),y=m(0,1,f),b=m(r,-1,h(-1)),x=m(r,1,h(1)),C=m(0,-1,_),w=m(0,1,_);a?.quad(g,y,x,b),l.quad(g,y,x,b,Hn,v?1:S),l.quad(b,x,y,g,Hn,v?1:S),t.logs&&(l.quad(g,C,w,y,p,1),l.quad(y,w,C,g,p,1));for(let[e,t,n]of[[g,b,C],[y,x,w]])l.tri(e,t,n,p,v?3:1),l.tri(n,t,e,p,v?3:1)}}else if(t.poly&&t.poly.length>=3){let n=t.poly,r=n.length,i=t.h,a=t.kind===`rows`?Q:[.87,.8,.62],s=(e,t,n,r,i,a)=>{l.quad(e,t,n,r,i,a),l.quad(r,n,t,e,i,a)},c=0;for(let e=0;e<r;e++){let t=n[e],i=n[(e+1)%r];c+=t.x*i.z-i.x*t.z}let u=c>=0?1:-1,f=(e,t)=>{let n=Math.hypot(t.x-e.x,t.z-e.z)||1;return{x:-u*(t.z-e.z)/n,z:u*(t.x-e.x)/n}},p=e=>n.map((t,i)=>{let a=f(n[(i+r-1)%r],t),o=f(t,n[(i+1)%r]),s=e/(1+a.x*o.x+a.z*o.z);return{x:t.x+(a.x+o.x)*s,z:t.z+(a.z+o.z)*s}}),m=1/0,h=0;for(let e=0;e<r;e++){let t=n[e],i=n[(e+1)%r],a=f(t,i),o=0;for(let e of n)o=Math.max(o,(e.x-t.x)*a.x+(e.z-t.z)*a.z);m=Math.min(m,o),Math.hypot(i.x-t.x,i.z-t.z)<Math.hypot(n[(h+1)%r].x-n[h].x,n[(h+1)%r].z-n[h].z)&&(h=e)}let g=t=>Math.min(o,e.heightAt(t.x,t.z)-.6),_=o+i,v=(e,t,n,r,c=0)=>{s(d(e.x,g(e),e.z),d(t.x,g(t),t.z),d(t.x,_,t.z),d(e.x,_,e.z),a,3);let l=Math.hypot(t.x-e.x,t.z-e.z),u=(t.x-e.x)/l,f=(t.z-e.z)/l,p=(t,i,a)=>d(e.x+u*t+n*a,o+i,e.z+f*t+r*a);if(s(p(0,i-.7,.18),p(l,i-.7,.18),p(l,i,.18),p(0,i,.18),Q,3),s(p(0,i-.7,.18),p(l,i-.7,.18),p(l,i-.7,0),p(0,i-.7,0),Q,3),l<9)return;let m=Math.max(1,Math.floor(i/5)),h=Math.floor((l-6)/4.2);for(let e=0;e<h;e++)for(let t=0;t<m;t++){let n=3+(e+.5)*((l-6)/h),r=1.6+t*5+(i-.7-m*5)/2,a=r+2.6;c&&t<2&&Math.abs(n-l/2)<c||(s(p(n-.85,r-.2,.06),p(n+.85,r-.2,.06),p(n+.85,a+.25,.06),p(n-.85,a+.25,.06),Q,3),s(p(n-.6,r,.09),p(n+.6,r,.09),p(n+.6,a,.09),p(n-.6,a,.09),[.1,.11,.13],4))}},y=(e,t,n,r,i,a)=>{let c=Math.hypot(t.x-e.x,t.z-e.z),l=(t.x-e.x)/c,u=(t.z-e.z)/c,f=c/2,p=i/2,m=(t,i,a)=>d(e.x+l*t+n*a,o+i,e.z+u*t+r*a);s(m(f-p,0,.1),m(f+p,0,.1),m(f+p,a-p,.1),m(f-p,a-p,.1),[.08,.08,.09],4);for(let e=0;e<10;e++){let t=Math.PI-e/10*Math.PI,n=Math.PI-(e+1)/10*Math.PI;s(m(f+Math.cos(t)*p,a-p+Math.sin(t)*p,.1),m(f+Math.cos(n)*p,a-p+Math.sin(n)*p,.1),m(f,a-p,.1),m(f,a-p,.1),[.08,.08,.09],4),s(m(f+Math.cos(t)*p,a-p+Math.sin(t)*p,.14),m(f+Math.cos(n)*p,a-p+Math.sin(n)*p,.14),m(f+Math.cos(n)*(p+.7),a-p+Math.sin(n)*(p+.7),.14),m(f+Math.cos(t)*(p+.7),a-p+Math.sin(t)*(p+.7),.14),Q,3)}},b=Math.min(20,Math.max(14,m*.15));if(m>=b*2+24){let e=p(b),t=p(b/2),i=_+.3+b*.22;for(let a=0;a<r;a++){let o=(a+1)%r,c=n[a],l=n[o],u=f(c,l),p=a===h?5:0;v(c,l,-u.x,-u.z,p),v(e[a],e[o],u.x,u.z,p),p&&(y(c,l,-u.x,-u.z,6,7.5),y(e[a],e[o],u.x,u.z,6,7.5)),s(d(c.x,_+.3,c.z),d(l.x,_+.3,l.z),d(t[o].x,i,t[o].z),d(t[a].x,i,t[a].z),$,4),s(d(t[a].x,i,t[a].z),d(t[o].x,i,t[o].z),d(e[o].x,_+.3,e[o].z),d(e[a].x,_+.3,e[a].z),$,4)}}else if(r===4){let e=e=>Math.hypot(n[(e+1)%4].x-n[e].x,n[(e+1)%4].z-n[e].z),t=e(0)+e(2)<=e(1)+e(3)?0:1,r=e=>({x:(n[e].x+n[(e+1)%4].x)/2,z:(n[e].z+n[(e+1)%4].z)/2}),i=r(t),a=r(t+2),o=Math.hypot(a.x-i.x,a.z-i.z)||1,c=Math.min(m/2,o/2-.5),u=_+.3+c*.5,p=d(i.x+(a.x-i.x)/o*c,u,i.z+(a.z-i.z)/o*c),h=d(a.x-(a.x-i.x)/o*c,u,a.z-(a.z-i.z)/o*c),g=e=>d(n[e%4].x,_+.3,n[e%4].z);for(let e=0;e<4;e++){let t=f(n[e],n[(e+1)%4]);v(n[e],n[(e+1)%4],-t.x,-t.z)}l.tri(g(t),g(t+1),p,$,4),l.tri(p,g(t+1),g(t),$,4),l.tri(g(t+2),g(t+3),h,$,4),l.tri(h,g(t+3),g(t+2),$,4),s(g(t+1),g(t+2),h,p,$,4),s(g(t+3),g(t+4),p,h,$,4)}else{let e=0,t=0;for(let i of n)e+=i.x/r,t+=i.z/r;let a=d(e,_+i*.22,t);for(let e=0;e<r;e++){let t=n[e],i=n[(e+1)%r],o=f(t,i);v(t,i,-o.x,-o.z),l.tri(d(t.x,_+.3,t.z),d(i.x,_+.3,i.z),a,$,4),l.tri(d(i.x,_+.3,i.z),d(t.x,_+.3,t.z),a,$,4)}}}else{i(t.x,t.z,t.yaw,-t.l/2,t.l/2,-t.w/2,t.w/2,o,0,t.h,t.kind===`rows`?Q:[.87,.8,.62],3,$);let e=Math.cos(t.yaw),n=Math.sin(t.yaw),r=Math.max(1,Math.floor(t.h/5)),a=(r,i,a)=>d(t.x+e*r-n*i,o+a,t.z+n*r+e*i),s=(e,t,n,r,i,a)=>{l.quad(e,t,n,r,i,a),l.quad(r,n,t,e,i,a)};for(let[e,n,i]of[[!0,t.l/2,t.w/2],[!1,t.w/2,t.l/2]])for(let o of[-1,1]){let c=Math.floor((n*2-4)/4.2);for(let l=0;l<c;l++)for(let u=0;u<r;u++){let d=-n+2+(l+.5)*((n*2-4)/c),f=1.6+u*5+(t.h-r*5)/2,p=f+2.6,m=(t,n,r)=>e?a(t,o*(i+r),n):a(o*(i+r),t,n);s(m(d-.85,f-.2,.06),m(d+.85,f-.2,.06),m(d+.85,p+.25,.06),m(d-.85,p+.25,.06),Q,3),s(m(d-.6,f,.09),m(d+.6,f,.09),m(d+.6,p,.09),m(d-.6,p,.09),[.1,.11,.13],4)}}}}}for(let t of c.castles??[]){let r=t.body.length,i=t.body.reduce((e,t)=>e+t.x,0)/r,a=t.body.reduce((e,t)=>e+t.z,0)/r,s=e.heightAt(i,a),c=s-t.moatDepth,u=s+t.height,f=[.74,.71,.63],p=[.6,.58,.53],m=[.36,.43,.24],h=(e,t,n,r,i,a)=>{l.quad(e,t,n,r,i,a),l.quad(r,n,t,e,i,a)},g=(e,t,n,r,i)=>{let a=[...e,...t.flat()];for(let[s,c,u]of o.triangulateShape(e.map(e=>new C(e.x,e.z)),t.map(e=>e.map(e=>new C(e.x,e.z))))){let e=a[s],t=a[c],o=a[u];l.tri(d(e.x,n,e.z),d(t.x,n,t.z),d(o.x,n,o.z),r,i),l.tri(d(o.x,n,o.z),d(t.x,n,t.z),d(e.x,n,e.z),r,i)}};g(t.moat,[t.body],c,Bn,0);for(let e=0;e<t.moat.length;e++){let n=t.moat[e],r=t.moat[(e+1)%t.moat.length],o=Math.hypot(r.x-n.x,r.z-n.z)||1,l=-(r.z-n.z)/o,u=(r.x-n.x)/o;l*((n.x+r.x)/2-i)+u*((n.z+r.z)/2-a)<0&&(l=-l,u=-u);let f=s+t.outerWall,m=1.8;h(d(n.x,c,n.z),d(r.x,c,r.z),d(r.x,f,r.z),d(n.x,f,n.z),p,3),h(d(n.x+l*m,s-.5,n.z+u*m),d(r.x+l*m,s-.5,r.z+u*m),d(r.x+l*m,f,r.z+u*m),d(n.x+l*m,f,n.z+u*m),p,3),h(d(n.x,f,n.z),d(r.x,f,r.z),d(r.x+l*m,f,r.z+u*m),d(n.x+l*m,f,n.z+u*m),p,3)}for(let e=0;e<r;e++){let n=t.body[e],i=t.body[(e+1)%r];h(d(n.x,c,n.z),d(i.x,c,i.z),d(i.x,u-.6,i.z),d(n.x,u-.6,n.z),f,3)}g(t.body,t.courts,u-.6,p,3);for(let e of t.courts)for(let t=0;t<e.length;t++){let n=e[t],r=e[(t+1)%e.length];h(d(n.x,s-.3,n.z),d(r.x,s-.3,r.z),d(r.x,u-.6,r.z),d(n.x,u-.6,n.z),f,3)}for(let e of t.towers){let t=u-c;n(e.x,e.z,c,[[e.r*1.06,0],[e.r,t*.18],[e.r,t],[e.r*.86,t],[0,t]],20,f,3);for(let t=0;t<12;t++){let n=t/12*Math.PI*2,r=n+Math.PI*2/24,i=e.r*.86,a=e.r,o=(t,n,r)=>d(e.x+Math.cos(t)*n,u+r,e.z+Math.sin(t)*n);h(o(n,a,0),o(r,a,0),o(r,a,1.5),o(n,a,1.5),f,3),h(o(n,i,0),o(r,i,0),o(r,i,1.5),o(n,i,1.5),f,3),h(o(n,i,1.5),o(r,i,1.5),o(r,a,1.5),o(n,a,1.5),f,3)}}for(let e=0;e<t.bastion.length;e++){let n=t.bastion[e],r=t.bastion[(e+1)%t.bastion.length];h(d(n.x,c,n.z),d(r.x,c,r.z),d(r.x,s+2,r.z),d(n.x,s+2,n.z),p,3)}g(t.bastion,[],s+2,m,0);for(let e of t.bridges){let t=e.b.x-e.a.x,n=e.b.z-e.a.z,r=Math.hypot(t,n)||1,i=t/r,a=n/r,o=-a*e.width/2,c=i*e.width/2;e.up?h(d(e.a.x+o,s,e.a.z+c),d(e.a.x-o,s,e.a.z-c),d(e.a.x-o+i*.4,s+r,e.a.z-c+a*.4),d(e.a.x+o+i*.4,s+r,e.a.z+c+a*.4),Hn,1):h(d(e.a.x+o,s,e.a.z+c),d(e.a.x-o,s,e.a.z-c),d(e.b.x-o,s,e.b.z-c),d(e.b.x+o,s,e.b.z+c),Hn,1)}}let u=c.walls.find(e=>e.id===`kremlin`)?.pts??[],f=(e,t)=>u.some((n,r)=>{let i=u[r+1];if(!i)return!1;let a=i.x-n.x,o=i.z-n.z,s=a*a+o*o||1,c=Math.max(0,Math.min(1,((e-n.x)*a+(t-n.z)*o)/s));return Math.hypot(n.x+a*c-e,n.z+o*c-t)<50});for(let r of c.towers){if(It(r.name))continue;let a=f(r.x,r.z)?6:5;if(r.tent!==void 0){let t=e.heightAt(r.x,r.z)-1.5,i=r.shape===`round`?16:4,o=r.shape===`round`?0:Math.PI/4,s=(r.gate?8.5:6)*(r.shape===`round`?1:1.414);if(r.tent<=0){n(r.x,r.z,t,[[s*1.3,0],[s*1.3,r.height],[0,r.height]],16,Q,3);continue}n(r.x,r.z,t,[[s,0],[s,r.height],[s*1.1,r.height],[s*1.1,r.height+2.2],[s*.62,r.height+2.2],[s*.62,r.height+r.tent*.34]],i,Z,a,o),n(r.x,r.z,t+r.height+r.tent*.34,[[s*.7,0],[s*.2,r.tent*.56],[0,r.tent*.66]],r.shape===`round`?16:8,Kn,4,o);continue}let o=e.heightAt(r.x,r.z)-1.5,s=r.shape===`round`?6.5:5.5,c=r.shape===`round`?16:4,u=r.shape===`round`?0:Math.PI/4,p=(e,t)=>Array.from({length:c},(n,i)=>{let a=u+i/c*Math.PI*2;return d(r.x+Math.cos(a)*t,o+e,r.z+Math.sin(a)*t)});if(r===t){let{radius:e,half:t,spring:n,front:s}=Ut,c=o+1.5,u=r.height-1.5,f=[.31,.18,.14];for(let n of[-1,1]){let a=n*e,o=n*(e+.12);i(r.x,r.z,0,Math.min(a,o),Math.max(a,o),-s,-t,c,-2,10.6,Z,5.25),i(r.x,r.z,0,Math.min(a,n*t),Math.max(a,n*t),-t,t,c,-2,u,Z,5.25)}let p=(t,i,a=!1)=>{let o=Math.PI*t/16;return d(r.x+e*Math.cos(o),c+(a?u:n+e*Math.sin(o)),r.z+i)};for(let e=0;e<16;e++){for(let n of[-t,t])l.quad(p(e,n),p(e+1,n),p(e+1,n,!0),p(e,n,!0),Z,a);l.quad(p(e,-s),p(e+1,-s),p(e+1,t),p(e,t),f,a)}}let m=p(0,s*(r.shape===`round`?1:1.414)),h=p(r.height,s*(r.shape===`round`?1:1.414)),g=p(r.height,s*(r.shape===`round`?1.12:1.58)),_=d(r.x,o+r.height+s*1.25,r.z);for(let e=0;e<c;e++){let n=(e+1)%c;r!==t&&l.quad(m[n],m[e],h[e],h[n],Z,a),l.tri(g[n],g[e],_,Hn,1)}}}let g=new S;return g.setAttribute(`position`,new u(l.pos,3)),g.setAttribute(`normal`,new u(l.nor,3)),g.setAttribute(`color`,new u(l.col,3)),g.setAttribute(`aKind`,new u(l.kind,1)),g.computeBoundingSphere(),g}function Zn(e){let t=e?.castles??[];if(!t.length)return null;let n=1/0,r=-1/0,i=1/0,a=-1/0;for(let e of t)for(let t of e.moat)n=Math.min(n,t.x),r=Math.max(r,t.x),i=Math.min(i,t.z),a=Math.max(a,t.z);n-=4,i-=4,r+=4,a+=4;let o=new Uint8Array(262144),s=(e,t,n)=>{let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++){let o=n[i],s=n[a];o.z>t!=s.z>t&&e<(s.x-o.x)*(t-o.z)/(s.z-o.z)+o.x&&(r=!r)}return r};for(let e=0;e<256;e++)for(let c=0;c<256;c++){let l=n+(c+.5)/256*(r-n),u=i+(e+.5)/256*(a-i);for(let n of t)s(l,u,n.moat)&&!s(l,u,n.body)&&(n.towers.some(e=>Math.hypot(l-e.x,u-e.z)<e.r-.3)||(o[(e*256+c)*4]=255,o[(e*256+c)*4+3]=255))}return{data:o,n:256,rect:[n,i,r,a]}}function Qn(t){return new r({uniforms:t,side:2,vertexShader:`attribute vec3 color; attribute float aKind; varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vK;
 void main() { vC = color; vN = normal; vK = aKind; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`
 uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
 uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect;
 ${e}
 ${Ze}
 varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vK;
 float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
 float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
 void main() {
 vec3 n = normalize(vN), c = vC;
 if (dot(n, uEye - vW) < 0.0) n = -n;
 float d = length(vW - uEye), near_ = 1.0 - smoothstep(30.0, 400.0, d);
 if (vK < 0.5) {
 c *= 0.85 + 0.3 * n2(vW.xz * 0.7) * near_ + 0.1 * n2(vW.xz * 0.08);
 if (d < 85.) {
 vec2 p = mat2(.8,.6,-.6,.8) * vW.xz;
 float up = vW.y - groundUnder(vW.xz);
 float foot = 1. - smoothstep(.05,.72,up);
 float grain = n2(p * 23.) - .5;
 float lump = n2(p * 4.6 + n2(p * 2.1)) - .5;
 float clay = n2(p * 1.63);
 float fine = 1. - smoothstep(.011,.05,length(fwidth(p)));
 float relief = 1. - smoothstep(30.,85.,d);
 float bed = n2(p*2.7 + .61*lump);
 float rough = n2(p*10.4 + bed*1.8);
 float fracture = .55*lump + .37*(rough-.5) + .24*grain;
 float broken = smoothstep(.27,.65,clay + .38*foot);
 float stone = smoothstep(-.07,.19,fracture) * broken;
 float rim = smoothstep(-.19,-.08,fracture) * (1.-smoothstep(-.08,.01,fracture));
 vec2 cut = p * vec2(2.5,1.68) + vec2(clay*.53,.32*lump);
 float tool = h1(floor(cut)+13.);
 vec2 blade = fract(cut) - .5;
 blade.x += (.5-tool)*blade.y*.83;
 float edge = max(abs(blade.x)*1.24, abs(blade.y) + .9*blade.x*blade.x);
 float scoop = smoothstep(.63,.94,tool) * (1.-smoothstep(.23,.39,edge)) * (1.-foot);
 float h = .034*bed + .023*lump + .012*rough + .004*grain
 + .018*stone - .032*scoop;
 vec3 dx = dFdx(vW), dy = dFdy(vW);
 vec3 rx = cross(dy,n), ry = cross(n,dx);
 float area = dot(dx,rx);
 vec3 grad = (rx*dFdx(h) + ry*dFdy(h))*sign(area)/max(1e-8,abs(area));
 n = normalize(n - clamp(grad,vec3(-.52),vec3(.52))*(.58*relief));
 c *= 1. + relief * (.34*lump + .23*(bed-.5) + .15*stone - .16*rim*broken
 + scoop*(.04 - .96*blade.y)) + .25 * grain * fine;
 float crumbs = smoothstep(.16,.35,grain+.23*lump);
 c *= 1. + fine * (.23 + .31*foot) * (crumbs-.24);
 float stalk = n2(vec2(p.x*46.,p.y*5.) + clay*3.);
 float sod = vK < -.5 ? .74 : .58 * (1.-smoothstep(.03,.19,up));
 c = mix(c, vec3(.43,.415,.195) * (.91+.55*clay+1.05*fine*(stalk-.5)),
 sod * smoothstep(.18,.64,clay + .25*stalk - .29*stone) * relief);
 }
 }
 else if (vK > 1.1 && vK < 1.4) { 
 float along = dot(vW.xz, normalize(vec2(-n.z, n.x) + 1e-4)), h = vW.y / 0.055 + 0.6 * n2(vec2(along * 1.4, vW.y * 2.0)), row = floor(h), f = fract(h) - 0.5;
 float over = sin(along * 6.98 + row * 3.1416 + n2(vec2(row, 3.0)) * 0.9), fine = 1.0 - smoothstep(9.0, 34.0, d);
 c *= mix(0.82, (0.42 + 0.62 * (1.0 - 4.0 * f * f)) * (0.8 + 0.3 * over) * (0.8 + 0.42 * h1(vec2(row, floor(along * 0.9)))), fine);
 c *= 0.86 + 0.28 * n2(vec2(along * 0.8, vW.y * 5.0));
 }
 else if (vK < 1.5) c *= 1.0 - 0.28 * near_ * smoothstep(0.35, 0.5, abs(fract(vW.y / 0.24) - 0.5)); 
 else if (vK > 2.2 && vK < 2.3) { 
 float round_ = atan(n.z, n.x) * 1.5 + dot(vW.xz, vec2(-n.z, n.x)), fine = 1.0 - smoothstep(9.0, 40.0, d);
 c *= 0.8 + 0.3 * n2(vec2(round_ * 2.2 + 0.5 * vW.y, vW.y * 1.1));
 c *= 1.0 + fine * (0.55 * n2(vec2(round_ * 34.0 + 5.0 * n2(vW.xz + vW.y), vW.y * 3.4)) - 0.28);
 }
 else if (vK < 2.5) c *= 0.82 + 0.3 * n2(vec2(vW.x + vW.z, vW.y * 6.0) * 3.0) * near_; 
 else if (vK > 3.5 && vK < 4.5) c *= 0.9 + 0.35 * pow(max(dot(n, normalize(uSun + normalize(uEye - vW))), 0.0), 12.0); 
 else if (vK > 2.5 && vK < 3.5) c *= 0.93 + 0.1 * n2(vW.xz * 0.2 + vW.y * 0.3); 
 else if (vK > 6.5) {
 vec2 axis = vec2(cos(vK - 10.0), sin(vK - 10.0));
 float along = dot(vW.xz, axis), across = dot(vW.xz, vec2(-axis.y, axis.x));
 float row = along / 0.29, board = floor(row), px = max(0.001, fwidth(row));
 float edge = abs(fract(row) - 0.5);
 float seam = smoothstep(0.478 - px, 0.495 + px, edge);
 float grain = n2(vec2(across * 1.8, row * 12.0 + 1.2 * sin(across * 1.6)));
 float timber = 0.17 * (h1(vec2(board, 2.0)) - 0.5) + 0.18 * (grain - 0.5) * (1.0 - smoothstep(0.03, 0.14, px));
 c *= 1.0 + (timber - 0.49 * seam) * (1.0 - smoothstep(0.12, 0.62, px));
 }
 else if (vK > 5.5) { 
 vec3 brick = c * (0.8 + 0.25 * n2(vec2(vW.x + vW.z, vW.y) * 0.35)) * (1.0 - 0.22 * near_ * smoothstep(0.4, 0.5, abs(fract(vW.y / 0.32) - 0.5)));
 vec3 lime = vec3(0.86, 0.84, 0.78) * (0.92 + 0.08 * n2(vec2(vW.x - vW.z, vW.y) * 0.8));
 vec2 q = vec2(vW.x + vW.z, vW.y * 1.4);
 float off = n2(q * 0.07) * 0.5 + n2(q * 0.23 + 7.0) * 0.32 + n2(q * 0.71 + 3.0) * 0.18 * near_;
 float bare = smoothstep(0.6, 0.76, off) * 0.75;
 brick = mix(brick, lime * 0.78, 0.28); 
 c = mix(lime, brick, bare);
 c *= 1.0 - 0.1 * smoothstep(0.5, 0.9, n2(vec2((vW.x + vW.z) * 0.4, vW.y * 0.06))); 
 }
 else if (vK > 4.5) { 
 c *= 0.8 + 0.25 * n2(vec2(vW.x + vW.z, vW.y) * 0.35) + 0.12 * n2(vec2(vW.x - vW.z, vW.y * 3.0) * 2.0) * near_;
 c *= 1.0 - 0.22 * near_ * smoothstep(0.4, 0.5, abs(fract(vW.y / 0.32) - 0.5));
 if (vK > 5.1) {
 vec2 block = vec2(abs(n.x) > .5 ? vW.z : vW.x, vW.y) / vec2(.72, .32);
 block.x += .5 * mod(floor(block.y), 2.);
 float seam = abs(fract(block.x) - .5);
 float joint = smoothstep(.46, .495, seam);
 c *= 1. + (.14*(h1(floor(block))-.5) - .23*joint)*near_*(1.-smoothstep(12.,40.,d));
 }
 c = mix(c, vec3(0.62, 0.6, 0.54), 0.35 * smoothstep(0.55, 0.8, n2(vW.xz * 0.05 + vW.y * 0.11))); 
 }
 c = weathered(c, n, vW, vK > 6.5 ? 1.0 : vK, d);
 float lit = 1.0;
 if (uShadeOn > 0.5) { vec2 s = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / s).r; }
 vec3 col = matt(c, n, vW, lit);
 gl_FragColor = vec4(inAir(col, vW, d), 1.0);
 }`})}var $n=class{pts;width;constructor(e,t){this.pts=e,this.width=t}lay(e,t,n,r){let i=this.pts.reduce((e,t)=>e+t.x,0)/this.pts.length,a=this.pts.reduce((e,t)=>e+t.z,0)/this.pts.length,o=Math.ceil(Math.max(this.width,...this.pts.map(e=>Math.hypot(e.x-i,e.z-a)))/4);for(let s=0;s<this.pts.length;s++){let c=this.pts[s],l=this.pts[(s+1)%this.pts.length];(c.x-i)*(l.z-a)>(l.x-i)*(c.z-a)&&([c,l]=[l,c]);let u=(s,u)=>{let d=i+((c.x-i)*s+(l.x-i)*u)/o,f=a+((c.z-a)*s+(l.z-a)*u)/o;t.push(d,e.heightAt(d,f)+.048,f),n.push(0),r.push(6+(s+u)/o)};for(let e=0;e<o;e++)for(let t=0;t<o-e;t++)u(e,t),u(e+1,t),u(e,t+1),e+t+2<=o&&(u(e+1,t),u(e+1,t+1),u(e,t+1))}}};function er(e,t){if(!e.trace||e.trace.length<3)return null;let n=t*2654435761>>>0,r=()=>{n=n+1831565813>>>0;let e=n;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296},i=e.trace.map(e=>({x:e.x,z:e.z})),a=i[i.length-1],o=i.length>3&&Math.hypot(a.x-i[0].x,a.z-i[0].z)<.5;o&&i.pop();let s=i.length,c=i.reduce((e,t)=>e+t.x,0)/s,l=i.reduce((e,t)=>e+t.z,0)/s,u=(e,t)=>{let n=!1;for(let r=0,a=s-1;r<s;a=r++){let o=i[r],s=i[a];o.z>t!=s.z>t&&e<(s.x-o.x)*(t-o.z)/(s.z-o.z)+o.x&&(n=!n)}return n},d=o?s:s-1,f=(e,t)=>{let n=1/0;for(let r=0;r<d;r++){let a=i[r],o=i[(r+1)%s],c=o.x-a.x,l=o.z-a.z,u=c*c+l*l||1,d=Math.max(0,Math.min(1,((e-a.x)*c+(t-a.z)*l)/u));n=Math.min(n,Math.hypot(e-a.x-c*d,t-a.z-l*d))}return n},p=Math.sin(e.yaw),m=-Math.cos(e.yaw),h=[],g=[],_=(e,t,n,r,i,a,o)=>{let s=Math.hypot(n,r)||1;o.push({pts:[{x:e-n/s*i/2,z:t-r/s*i/2},{x:e+n/s*i/2,z:t+r/s*i/2}],width:a})};if(o){let e=1/0;for(let t=0;t<24;t++){let n=t/24*Math.PI*2,r=1;for(;r<400&&u(c+Math.cos(n)*r,l+Math.sin(n)*r);)r+=1;e=Math.min(e,r)}e>6&&e<400&&_(c,l,p,m,e*1.6,Math.min(60,e*1.4),h)}else{let t=i[0],n=i[s-1],r=(t.x+n.x)/2,a=(t.z+n.z)/2,o=Math.hypot(n.x-t.x,n.z-t.z),u=c,d=l,f=-1;for(let e of i){let t=Math.hypot(e.x-r,e.z-a);t>f&&(f=t,u=e.x,d=e.z)}let p=u-r,m=d-a,g=Math.hypot(p,m)||1,_=p/g,v=m/g;if(g>8){h.push({pts:[{x:r-_*6,z:a-v*6},{x:u-_*6,z:d-v*6}],width:Math.max(6,Math.min(40,o*.7))});let t=Math.min(6,g-7);h.push({pts:[{x:r-_*40,z:a-v*40},{x:r-_*4,z:a-v*4},{x:r+_*t,z:a+v*t}],width:6}),e.kind===`lunette`&&i.length>=5&&h.push(new $n(i,o*.5))}}for(let e=0;e<d;e++){let t=i[e],n=i[(e+1)%s],r=Math.hypot(n.x-t.x,n.z-t.z)||1,a=(n.x-t.x)/r,o=(n.z-t.z)/r,u=-o,d=a;u*((t.x+n.x)/2-c)+d*((t.z+n.z)/2-l)<0&&(u=-u,d=-d),r>10&&h.push({pts:[{x:t.x+a*1.5-u*5.8,z:t.z+o*1.5-d*5.8},{x:n.x-a*1.5-u*5.8,z:n.z-o*1.5-d*5.8}],width:6.5})}for(let e=0,t=0;e<2&&t<80;t++){let n=c+(r()-.5)*60,i=l+(r()-.5)*60;!u(n,i)||f(n,i)<(t<50?7.5:5)||(_(n,i,r()-.5,r()-.5,1.4+r()*.8,1.6+r()*.8,g),e++)}for(let e=0;e<6;e++){let e=Math.floor(r()*d),t=i[e],n=i[(e+1)%s],a=.15+r()*.7,o=-(n.z-t.z),c=n.x-t.x,l=Math.hypot(o,c)||1;o/=l,c/=l;let f=t.x+(n.x-t.x)*a,p=t.z+(n.z-t.z)*a;u(f+o*2,p+c*2)&&(o=-o,c=-c);let m=10+r()*45;_(f+o*m,p+c*m,r()-.5,r()-.5,1.4+r()*.9,1.6+r()*.9,g)}for(let e=0;e<6;e++){let t=e<4,n=t?15+r()*70:12+r()*50,i=(r()-.5)*50,a=c+p*(t?n:-n)-m*i,o=l+m*(t?n:-n)+p*i;if(u(a,o)||f(a,o)<6)continue;let s=(r()-.5)*.25;_(a,o,p*Math.cos(s)-m*Math.sin(s),m*Math.cos(s)+p*Math.sin(s),5+r()*9,.5+r()*.3,g)}return{trodden:h,marks:g}}function tr(e,t,n=t.length){let r=[],i=[],a=[];for(let[o,s]of t.entries()){if(s instanceof $n){s.lay(e,r,i,a);continue}let t=n===`shot`?s.width<1?4:2:o>=n?0:-1,c=[];for(let e=0;e<s.pts.length-1;e++){let t=s.pts[e],n=s.pts[e+1],r=Math.max(1,Math.ceil(Math.hypot(n.x-t.x,n.z-t.z)/6));for(let e=0;e<r;e++)c.push({x:t.x+(n.x-t.x)*e/r,z:t.z+(n.z-t.z)*e/r})}c.push(s.pts[s.pts.length-1]);for(let e=0;e<2;e++)for(let e=1;e<c.length-1;e++)c[e]={x:(c[e-1].x+2*c[e].x+c[e+1].x)/4,z:(c[e-1].z+2*c[e].z+c[e+1].z)/4};let l=s.width/2,u=c.slice(1).map((e,t)=>{let n=c[t],r=Math.hypot(e.x-n.x,e.z-n.z)||1;return{x:-(e.z-n.z)/r,z:(e.x-n.x)/r}}),d=c.map((e,t)=>{let n=u[Math.max(0,t-1)],r=u[Math.min(u.length-1,t)],i=n.x+r.x,a=n.z+r.z,o=Math.hypot(i,a);if(o<1e-6)return r;let s=Math.min(1.5,2/o)/o;return{x:i*s,z:a*s}}),f=[0];for(let e=1;e<c.length;e++)f.push(f[e-1]+Math.hypot(c[e].x-c[e-1].x,c[e].z-c[e-1].z));let p=e=>s.pts.open?-1-Math.max(0,1-Math.min(f[e],f[f.length-1]-f[e])/10):-1;for(let n=0;n<c.length-1;n++){let o=(t,n)=>{let r=c[t],i=d[t],a=r.x+i.x*l*n,o=r.z+i.z*l*n;return[a,e.heightAt(a,o)+.14,o]},s=[];for(let[e,t]of[[n,-1],[n+1,1],[n+1,-1],[n,-1],[n,1],[n+1,1]]){let n=o(e,t);s.push([n[0],n[1],n[2],t])}for(let e of s)r.push(e[0],e[1],e[2]),i.push(e[3]);let u=t<0?p(n):t+n/(c.length-1),f=t<0?p(n+1):t+(n+1)/(c.length-1);a.push(u,f,f,u,u,f)}}let o=new S;return o.setAttribute(`position`,new u(r,3)),o.setAttribute(`aSide`,new u(i,1)),o.setAttribute(`aWear`,new u(a,1)),o.computeBoundingSphere(),o}function nr(t){return new r({uniforms:t,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:`attribute float aSide; attribute float aWear; varying float vWear; varying float vS; varying vec3 vW;
 void main() { vWear = aWear; vS = aSide; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`
 uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
 uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect; uniform float uRainFilm;
 ${e}
 varying float vWear; varying float vS; varying vec3 vW;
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
 float a = 1.0 - smoothstep(0.7, 1.0, s + (n2(vW.xz * 0.35) - 0.5) * 0.25 + max(0.0, -1.0 - vWear) * (0.95 + 0.5 * hollow));
 if (vWear > 5.5) {
 float span = length(fwidth(p));
 float close = 1.-smoothstep(.026,.14,span);
 float patchTone = n2(p*.155);
 float dirt = .37*(patchTone-.5) + .38*(hollow-.5) + .24*grains;
 float edge = vWear-6. + .22*dirt;
 a = (1.-smoothstep(.67,.988,edge)) * (1.-smoothstep(6.94,7.,vWear)) * (.95+.05*patchTone);
 c = mix(vec3(.385,.29,.187), vec3(.603,.511,.397), smoothstep(-.24,.23,dirt));
 if (close > .0) {
 vec2 q = vec2(dot(p,vec2(.866,-.5)),dot(p,vec2(.5,.866)));
 float line = floor(q.y/5.);
 float across_ = mod(q.y,5.)-2.5 + .93*(n2(q*.094)-.5) + .06*grains;
 float groove = abs(abs(across_)-.76);
 float worn = smoothstep(.29,.6,n2(vec2(q.x*.19,line)));
 float track = (1.-smoothstep(.046,.125,groove))*worn;
 float bank = 1.-smoothstep(.0,.05,abs(groove-.14));
 vec2 stepAt = q / vec2(.65,.86);
 vec2 id = floor(stepAt);
 float facing = (h1(id+6.)-.5)*3.1;
 vec2 boot = (fract(stepAt)-.5)*vec2(.65,.86) - .24*(vec2(h1(id),h1(id+3.))-.5);
 boot = mat2(cos(facing),sin(facing),-sin(facing),cos(facing))*boot;
 float toe = length((boot-vec2(.058,0.))/vec2(.103,.059));
 float heel = length((boot+vec2(.081,0.))/vec2(.051,.047));
 float print_ = (1.-smoothstep(.64,1.18,min(toe,heel)+grains*.38))*smoothstep(.24,.65,h1(id+.7));
 float grit = (n2(p*24.)-.5)*(1.-smoothstep(.012,.05,span));
 float clod = (n2(p*10.4 + grains)-.5);
 c *= 1. + close*(.23*grains + .32*clod + .42*grit + .23*bank*worn - .32*track - .35*print_);
 }
 pool = 0.;
 } else if (vWear > 1.5) {
 bool furrow = vWear > 3.5;
 float t = vWear - (furrow ? 4. : 2.);
 float chip = n2(p * 3.7 + hollow) - .5;
 float side = vS + .37 * (hollow - .5) + .19 * chip;
 float r = length(vec2(side * (furrow ? .94 + 1.35*t : 1.08), 2.*t - 1.));
 float rim = r + (.29 * chip + .21 * grains) * smoothstep(.0, .82, r);
 a = (1. - smoothstep(.55, 1., rim)) * (1. - smoothstep(.88, 1., s))
 * smoothstep(.0,.13,t) * (1. - smoothstep(.76,1.,t));
 a *= (.75 + .42 * chip) * (furrow ? 1. - .42 * t : 1.);
 c = mix(vec3(.255,.185,.123), vec3(.59,.49,.32), smoothstep(.23,.74,rim)) * (1. + .45 * chip);
 pool = 0.;
 } else if (vWear >= 0.0) {
 float bend = 0.68 * (n2(p * .12) - .5);
 float edge = abs(vS + bend) + .25 * (hollow - .5);
 float path = smoothstep(0., .58, vWear);
 a *= (1. - smoothstep(.36 + .18 * path, .78 + .22 * path, edge))
 * smoothstep(0., .45, vWear) * (1. - smoothstep(.72, 1., vWear))
 * (.4 + .6 * hollow);
 }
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
 }`})}var rr=Math.PI*2,ir=[2507107,10238762,3428972,15062968,13217667,2630950,10040108,13866351,5124384,11635273,2892062,11570001,9920569,5327170,16241546,8485211,8468013,9851186,10584141,13011793,14927245];function ar(e){let t=e.getAttribute(`position`),n=e.getAttribute(`normal`),r=e.index,i=new b,a=new b,o=new b;for(let e=0;e<r.count;e+=3){let s=r.getX(e),c=r.getX(e+1),l=r.getX(e+2);i.fromBufferAttribute(t,s),a.fromBufferAttribute(t,c).sub(i),o.fromBufferAttribute(t,l).sub(i),a.cross(o).dot(i.fromBufferAttribute(n,s))<0&&(r.setX(e+1,l),r.setX(e+2,c))}}function or(e,t,n,r,i={}){let a=ir.map((e,t)=>new h(i[t]??e)),o=n.getAttribute(`part`),c=new Float32Array(o.count*3);for(let e=0;e<o.count;e++)a[o.getX(e)].toArray(c,3*e);n.setAttribute(`color`,new l(c,3)),ar(n);let u=new x(n,new s({vertexColors:!0}),r);return u.name=t,u.instanceMatrix.setUsage(v),u.receiveShadow=!0,e.add(u),u}var sr=class{c=1;s=0;dy=0;dz=0;stretch=1;pose(e,t,n,r=0,i=0,a=1){this.stretch=a,this.c=Math.cos(n),this.s=Math.sin(n),this.dy=r+e*(1-a*this.c)+t*a*this.s,this.dz=i+t*(1-a*this.c)-e*a*this.s}};function cr(e,t){let r=new N;ne(r,`hero`,{tack:t?`team`:`cavalry`});let i=t?r.bone.flatMap((e,t)=>e===P.body&&r.part[t]===M.boots&&r.pos[3*t+2]>1.3?[t]:[]):[];ee(r,`hero`,`bicorne`,te,{unarmed:!0}),r.ell([0,1.697,.067],[.19,.105,.143],P.body,M.coat,12),r.ell([0,2.426,.05],[.127,.087,.125],P.head,M.headgear,12),r.ell([-.09,2.455,-.037],[.04,.043,.021],P.head,M.plume,9),r.ell([-.09,2.455,-.055],[.02,.022,.009],P.head,M.metal),r.lathe([[1.79,.17,.124,.05],[1.85,.17,.124,.05]],0,P.body,M.belts,12),r.box(.063,.064,.013,[0,1.82,-.077],P.body,M.metal);for(let e of[-1,1]){for(let t=0;t<4;t++)r.ell([e*.078,1.89+.07*t,-.085],[.011,.011,.01],P.body,M.metal,6,3);r.cap([e*.048,2.36,.137],[e*.05,2.23,.151],.047,.036,P.head,M.belts),r.ell([e*.088,1.845,-1.06],[.013,.025,.023],P.hhead,M.metal,6,4)}let a=r.geometry(),o=or(e,t?`Carter`:`Mounted escort`,a,1,t?{[M.coat]:8933425,[M.cuffs]:7356718,[M.lapels]:11901296}:{[M.hide]:11905430,[M.cuffs]:10106920});o.material.onBeforeCompile=e=>n(e,!0);let s=a.getAttribute(`position`),l=a.getAttribute(`normal`);s.setUsage(v),l.setUsage(v),a.boundingSphere=new c(new b(0,1.3,0),2.4);let u=Array.from({length:P.seat+1},()=>new sr),d=[A.fore,A.fore,A.hind,A.hind],f=t?[.25,.75,0,.5]:[0,.5,.5,0],p=t?1.12:1.7,m=t?.61:.44,h=new T,g=new T;return(e,n,a,c,_,v,y=0,b=0)=>{let x=a/p,S=Math.sin(2*rr*x),C=_*(t?.012:.027)*S,w=.04*Math.sin(c*1.7)+_*.05*S+v*.23;u[P.body].pose(0,0,0,C),u[P.neck].pose(1.38,-.62,w,C),u[P.tail].pose(1.43,.84,-.14-.12*Math.sin(c*2.1),C),u[P.hhead]=u[P.neck],u[P.torso]=u[P.seat]=u[P.body],u[P.head].pose(2.24,.05,-.042*S-.04*Math.sin(.98*c)-.31*v,C),u[P.foreArmL].pose(1.88,.05,1.54,C),u[P.foreArmR]=u[P.foreArmL],u[P.upperArmL]=u[P.upperArmR]=u[P.body];for(let e=0;e<4;e++){let{z:n,top:r,knee:i,fetlock:a}=d[e],o=e<2?0:A.hind.hockBack,s=E.euclideanModulo(x-f[e],1),c=Math.max(0,(s-m)/(1-m)),l=(s<m?s-m/2:m*(.5-c*c*(3-2*c)))*p*_,h=Math.sin(Math.PI*c)*(t?.135:.21)*_,g=e<2?v:0,y=C+h*.45+g*.27,b=l*.48+(e<2?-.85:.75)*h-g*.47,S=h+g*.53,w=l-g*.3;u[P.legFL+2*e].pose(r,n,-Math.atan2(b+o,r+C-i-y)+Math.atan2(o,r-i),C,0,Math.hypot(r+C-i-y,b+o)/Math.hypot(r-i,o)),u[P.legFLlow+2*e].pose(i,n+o,Math.atan2(b-w+o*.7,i+y-a-S)-Math.atan2(o*.7,i-a),y,b,Math.hypot(i+y-a-S,b-w+o*.7)/Math.hypot(i-a,o*.7)),u[P.hoofFL+e].pose(a,n,-1.7*h-g*.95,S,w)}for(let e=0,t=0;e<r.bone.length;e++,t+=3){let n=u[r.bone[e]],i=r.pos[t+1],a=r.pos[t+2],o=r.nrm[t+1],c=r.nrm[t+2];s.setXYZ(e,r.pos[t],n.stretch*(n.c*i-n.s*a)+n.dy,n.stretch*(n.s*i+n.c*a)+n.dz),l.setXYZ(e,r.nrm[t],n.c*o-n.s*c,n.s*o+n.c*c)}if(t){let e=y-n,t=Math.sin(e),a=Math.cos(e);for(let e of i){let n=r.pos[e*3]+Math.sign(r.pos[e*3])*.04,i=b-1.29+r.pos[e*3+2]-1.4;s.setXYZ(e,n*a+i*t,r.pos[e*3+1]-.1,i*a-n*t)}}s.needsUpdate=l.needsUpdate=!0;let T=.5*v;g.makeRotationX(T).setPosition(0,.6*Math.sin(T),.6*(1-Math.cos(T))),h.makeRotationY(n).setPosition(e).multiply(g),o.setMatrixAt(0,h),o.instanceMatrix.needsUpdate=!0,o.computeBoundingSphere()}}var lr=.69;function ur(e,t){let n=new N,r=new N;n.box(1.66,.1,.12,[0,lr,0],P.root,M.steel),n.box(1.12,.08,1.9,[0,.8,0],P.root,M.wood);for(let e of[-1,1]){n.box(.075,.09,2.34,[e*.34,.85,-.34],P.root,M.wood,[1,1],.05);for(let t=0;t<4;t++){let r=.91+t*.14;n.box(.05,.116,1.96,[e*.56,r,0],P.root,t%2?M.wood:M.pack),n.box(1.1,.116,.045,[0,r,e*.92],P.root,t%2?M.pack:M.wood)}for(let t of[-.86,0,.86]){n.box(.07,.69,.062,[e*.6,1.09,t],P.root,M.wood);for(let r of[.91,1.33])n.ell([e*.64,r,t],[.012,.021,.021],P.root,M.steel,5,3)}for(let t of[-.62,.05,.6]){let r=e*.25;if(t<0&&e<0){n.cyl(.25,.21,.59,[r,1.14,t],P.root,M.pack,12);for(let e=0;e<4;e++)n.cyl(.25+e*.006,.25+e*.006,.022,[r,1.21+e*.074,t],P.root,M.wood,12),n.ell([r+.12*Math.cos(e*1.57),1.45,t+.12*Math.sin(e*1.57)],[.108,.09,.106],P.root,M.metal)}else{let i=1.17+.05*e+.08*t;n.ell([r,i,t],[.25,.41,.29],P.root,M.trousers,9,7),n.cyl(.09,.045,.11,[r,i+.43,t],P.root,M.trousers,7),n.cyl(.077,.076,.028,[r,i+.38,t],P.root,M.belts,7)}}}r.wheel(lr,.085,[0,0,0],P.root,M.steel,32,!1),r.wheel(.12,.22,[0,0,0],P.root,M.wood,12),r.wheel(.067,.25,[0,0,0],P.root,M.steel,10);for(let e=0;e<24;e++){let t=e*rr/24;r.box(.08,.064,.176,[0,.652*Math.cos(t),.652*Math.sin(t)],P.root,M.wood,[1,1],t),e<6&&r.box(.047,1.29,.046,[0,0,0],P.root,M.wood,[1,1],2*t)}let i=or(e,`Flour carts`,n.geometry(),t),a=or(e,`Rolling wheels`,r.geometry(),t*2),o=new T,s=new T;return(e,t,n,r)=>{o.makeRotationY(n).setPosition(t),i.setMatrixAt(e,o);for(let t=0;t<2;t++)s.makeRotationX(-r/lr).setPosition(t===0?-.74:.74,lr,0),a.setMatrixAt(2*e+t,s.premultiply(o));i.instanceMatrix.needsUpdate=a.instanceMatrix.needsUpdate=!0,i.computeBoundingSphere(),a.computeBoundingSphere()}}function dr(e,t){let n=j(`light`),i=n.getAttribute(`part`),a=n.getAttribute(`position`);n.setIndex(Array.from(n.index.array).filter(e=>i.getX(e)!==M.flash&&a.getZ(e)<4));let o=or(e,`Bronze silhouettes`,n,2,{[M.wood]:7630150,[M.metal]:9990977}),s=new x(new m(1,1),new r({transparent:!0,depthWrite:!1,uniforms:{light:{value:1}},vertexShader:`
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
      }`}),16);s.name=`Drifting street haze`,s.frustumCulled=!1,e.add(s);let c=new T;return t.set(-5.48,1.45,10.65),(e,n)=>{let r=n>=13&&n<17.5;s.visible=r,s.material.uniforms.light.value=.76+.16*Math.cos((n-13)*.55);for(let n=0;n<2;n++){let i=t.x-n*1.86,a=t.z+.48*n,l=E.euclideanModulo(e+n*4.5,9),u=r?.09*Math.sin(l*8)*Math.exp(-3*l):0;if(o.setMatrixAt(n,c.makeRotationY(-.24+n*.14).setPosition(i,0,a+u)),r)for(let e=0;e<8;e++){let t=Math.min(l/8,1),r=Math.sin(Math.PI*t)*(3.2+.22*e);s.setMatrixAt(n*8+e,c.makeScale(r,r,r).setPosition(i+.35+2.7*t+1.1*Math.sin(e*3.8)*t,1.15+(2.1+.32*e)*t,a-1.7+Math.cos(e*1.9)*(.4+t)))}}o.instanceMatrix.needsUpdate=s.instanceMatrix.needsUpdate=!0,o.computeBoundingSphere()}}var fr=new d([[3.91,33.55],[3.99,29.3],[4.34,24.2],[4.14,19.6],[3.91,14],[4.48,12.63],[5.85,12.06],[7.22,12.63],[7.79,14],[7.72,18.4],[7.28,23.55],[7.45,28.85],[7.79,33.55],[7.22,34.92],[5.85,35.49],[4.48,34.92]].map(([e,t])=>new b(e,0,t)),!0,`centripetal`),pr=fr.getLength()/2;function mr(e,t){return fr.getPointAt(E.euclideanModulo(e,pr*2)/(pr*2),t)}function hr(e,t){let n=t===`bastille`,i={horse:new b,cart:new b,artillery:new b},a=ur(e,n?2:1),o=cr(e,!0),s=n?cr(e,!1):void 0,c=n?dr(e,i.artillery):void 0,l=new x(new m(1,1).rotateX(-Math.PI/2),new r({transparent:!0,depthWrite:!1,vertexShader:`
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
 }`}),n?5:2);l.frustumCulled=!1,l.name=`Traffic · contact shadows`,e.add(l);let u=new T,d=new b;function f(e,t,n,r,i){l.setMatrixAt(e,u.makeRotationY(n).scale(d.set(r,1,i)).setPosition(t.x,.027,t.z))}n&&(f(3,new b(-8.82,0,14.1),-1.36,2.1,3.4),f(4,i.artillery,0,6,3));let p=new b,h=new b,g=new b,_=new b,v=new b;function y(e,t){return mr(e,t),mr(e+.56,_),mr(e-.56,v),Math.atan2(v.x-_.x,v.z-_.z)}n&&a(1,new b(-8.82,0,14.1),-1.36,0);let S=NaN,C=NaN;function w(e,t){if(S===e&&C===t)return;S=e,C=t;let r=e*(n?1.24:.98),u=r+pr+10.6,d=y(u,p);mr(u-2.56,h);let m=Math.atan2(h.x-p.x,h.z-p.z);if(a(0,h,m,r),f(0,p,d,1.35,2.95),f(1,h,m,2.38,3.25),l.instanceMatrix.needsUpdate=!0,o(p,d,r,e,1,0,m,h.distanceTo(p)),i.horse.copy(p),i.horse.y=2,i.cart.copy(h),i.cart.y=1.55,s){let n=E.euclideanModulo(r,pr)/pr,i=Math.min(1,n*1.38),a=r+(i*i*(3-2*i)-n)*pr,o=t>=13&&t<17.5?Math.sin(Math.PI*Math.max(0,(n-.78)/.22))**4:0,c=y(a+13.8,g);f(2,g,c,1.4,3),s(g,c,a,e,Math.min(1,7*i*(1-i)),o)}c?.(e,t)}return w(0,15.5),{update:w,positions:i}}function gr(){let e=new AudioContext,t=e.createGain(),n=e.createDelay(1),r=e.createGain(),i=new Map,a=!1;function o(e){e.onended=null,e.disconnect();for(let t of i.get(e))t.disconnect();i.delete(e)}t.gain.value=.55,t.connect(e.destination),n.delayTime.value=.19,r.gain.value=.24,n.connect(r).connect(n),r.connect(t);let s=e.createBuffer(1,2*e.sampleRate,e.sampleRate),c=s.getChannelData(0),l=1789;for(let e=0;e<c.length;e++)l=Math.imul(l,1664525)+1013904223|0,c[e]=l/2147483648;function u(n,r){let a=e.createBufferSource(),o=e.createBiquadFilter(),c=e.createGain();return a.buffer=s,a.loop=!0,o.type=`bandpass`,o.frequency.value=n,o.Q.value=r,c.gain.value=0,a.connect(o).connect(c).connect(t),i.set(a,[o,c]),a.start(0,n%1.3),c.gain}let d=u(1460,.58),f=u(244,2.6),p=u(525,3.1),m=u(94,1.7);function h(r,a,c,l=0,u=!1,d=.005){if(a<2e-4)return;let f=e.currentTime+l,p=e.createGain(),m;if(u){let t=e.createBufferSource(),n=e.createBiquadFilter();t.buffer=s,n.type=`lowpass`,n.frequency.value=r,t.connect(n).connect(p),m=t,i.set(m,[n,p])}else{let t=e.createOscillator();t.frequency.value=r,t.connect(p),m=t,i.set(m,[p])}p.gain.setValueAtTime(0,f),p.gain.linearRampToValueAtTime(a,f+d),p.gain.exponentialRampToValueAtTime(1e-4,f+c),p.connect(t),p.connect(n),m.onended=()=>o(m),m.start(f),m.stop(f+c+.05)}let g=-1,_=0,v=0,y=e=>1/(1+(e/12)**2),b=(e,t=0)=>Math.floor((_+t)/e)>Math.floor((g+t)/e);function x(e,t){e.setTargetAtTime(t,v,.15)}return{async play(){a||await e.resume()},async pause(){a||await e.suspend()},dispose(){if(!a){a=!0,t.disconnect(),n.disconnect(),r.disconnect();for(let e of i.keys())e.stop(),o(e);e.close()}},update(t){if(a||e.state!==`running`)return;_=t.seconds,v=e.currentTime;let n=y(t.crowd)*(.85+.15*Math.sin(_*2.1));if(x(f,.47*n),x(p,.23*n*(1+.4*Math.sin(_*3.3))),x(d,y(t.water)*(.09+.036*Math.sin(_*2.7)+.018*Math.sin(_*4.7))),x(m,.37*y(t.wheels)),x(r.gain,t.indoors?.49:.21),(g<0||Math.abs(g-_)>2)&&(g=_-.01),t.walking&&b(.43)&&h(830,.27,.16,0,!0),b(.34)&&(h(125,.074*y(t.wheels),.12),h(1870,.21*y(t.wheels),.08,.036,!0)),b(t.church?13:6.8,1)){let e=t.church?.054:.024;for(let[t,n]of[[.5,.68],[1,1],[1.2,.3],[2.005,.43],[2.71,.23]])h(247*t,e*n,5/t**.43)}if(t.indoors&&b(5,2)){let e=[146.83,130.81,110,146.83][Math.floor((_+2)/5)%4];for(let t of[1,1.5,2,3.004])h(e*t,.061/t,7.6,0,!1,1.2)}t.reports&&b(4.5)&&(h(660,.44,.86,0,!0),h(56,.15,.74),h(3400,.23,.16,.6,!0)),g=_}}}export{st as A,Me as B,Lt as C,mt as D,$e as E,Ke as F,Ne as H,Ge as I,Fe as L,Xe as M,Ze as N,rt as O,Ve as P,Re as R,Rt as S,nt as T,xe as U,Pe as V,Wt as _,Jn as a,Yt as b,nr as c,Tn as d,kn as f,Qt as g,$t as h,tr as i,Qe as j,tt as k,er as l,Cn as m,ar as n,Zn as o,Pn as p,hr as r,Yn as s,gr as t,Qn as u,Ut as v,ht as w,zt as x,Jt as y,ze as z};
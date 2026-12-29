import{O as e,_ as t,b as n,k as r,s as i}from"./three-9w_DHp16.js";import{At as a,Gt as o,Kt as s,N as c,Ot as l,Rt as u,V as d,Vt as f,W as p,Zt as m,_t as h,ct as g,dt as _,et as v,ft as y,jt as b,lt as x,pt as S,tt as C,ut as w,wt as T,xt as E}from"./index-BjGdn1ja.js";import{E as D,_t as O,lt as k}from"./timemachine-PSxDwVPl.js";import{T as A,_ as j,a as M,c as N,l as ee,m as te,r as ne,t as P}from"./geometry-DaunqZKf.js";import{d as re}from"./walk-Cw3LKvvC.js";var ie=(e,t)=>fetch(e,{signal:t}).then(e=>e.ok?e.json():null).catch(()=>null);async function ae(e,t,n,r){let i=t.replace(/-ground\.(json|png)$/,``);if(i!==t){let t=await ie(`${e}${i}-data.json`,r);if(t&&typeof t==`object`)return{plan:t.plan??null,streams:t.streams??null,life:t.life??null}}let[a,o,s]=await Promise.all([i===t?Promise.resolve(null):ie(`${e}${i}-plan1812.json`,r),n.streams?ie(e+n.streams,r):Promise.resolve(null),n.life?ie(e+n.life,r):Promise.resolve(null)]);return{plan:a,streams:o,life:s}}var oe=e=>.35*1.38**e,se=e=>1.6+e*.9,ce=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)},le=(e,t)=>{let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a);return(ce(n,r)*(1-o)+ce(n+1,r)*o)*(1-s)+(ce(n,r+1)*(1-o)+ce(n+1,r+1)*o)*s-.5};function ue(e,t){return[le(e/74+3.1,t/74)*17+le(e/23,t/23+8.7)*5,le(e/74,t/74+5.3)*17+le(e/23+4.9,t/23)*5]}var de=e=>`${Math.round(e.x*10)},${Math.round(e.z*10)}`;function fe(e){let t=e.filter(e=>e.pts.length>1),n=new Map,r=new Map;t.forEach((e,i)=>{n.set(de(e.pts[0]),i);let a=de(e.pts[e.pts.length-1]),o=r.get(a);(o===void 0||t[o].cls<e.cls||t[o].cls===e.cls&&t[o].pts.length<e.pts.length)&&r.set(a,i)});let i=[];t.forEach((e,a)=>{if(r.has(de(e.pts[0])))return;let o={p:[{x:e.pts[0].x,z:e.pts[0].z}],cls:[e.cls],end:``,nodes:new Map};for(let e=a,i=0;e!==void 0&&i<t.length;i++){let i=t[e],a=de(i.pts[i.pts.length-1]);for(let e of i.pts.slice(1))o.p.push({x:e.x,z:e.z}),o.cls.push(i.cls);if(o.end=a,r.get(a)!==e)break;o.nodes.set(a,o.p.length-1),e=n.get(a)}i.push(o)});let a=new Map,o=[],s=i,c=(e,t)=>{let n=e.p,r=e.cls.map(oe),i=n.length;if(t){let e=n[i-1],r=t.p.x-e.x,a=t.p.z-e.z;n=n.map((e,t)=>{let n=Math.max(0,1-(i-1-t)/8);return{x:e.x+r*n,z:e.z+a*n}})}for(let e=0;e<14;e++)n=n.map((e,t)=>t===0||t===i-1?e:{x:(n[t-1].x+2*e.x+n[t+1].x)/4,z:(n[t-1].z+2*e.z+n[t+1].z)/4}),r=r.map((e,t)=>(r[Math.max(0,t-1)]+2*e+r[Math.min(i-1,t+1)])/4);for(let[t,i]of e.nodes)a.set(t,{p:n[i],half:r[i]});let s=[],c=[];for(let e=0;e<i;e++){let t=n[e],i=n[e+1],a=i?Math.max(1,Math.round(Math.hypot(i.x-t.x,i.z-t.z)/8)):1;for(let n=0;n<a;n++){let o=n/a,l=i?t.x+(i.x-t.x)*o:t.x,u=i?t.z+(i.z-t.z)*o:t.z,[d,f]=ue(l,u);s.push({x:l+d,z:u+f}),c.push(i?r[e]+(r[e+1]-r[e])*o:r[e])}}for(let e=0,t=0;e<s.length&&t<60;e++){c[e]*=.3+.7*t/60;let n=s[e+1];n&&(t+=Math.hypot(n.x-s[e].x,n.z-s[e].z))}o.push({pts:s,half:c,into:t?t.half:0})};for(;s.length;){let e=s.filter(e=>{if(e.nodes.has(e.end))return c(e,void 0),!1;let t=a.get(e.end);return!t||(c(e,t),!1)});if(e.length===s.length){for(let t of e)c(t,void 0);break}s=e}return o}function pe(e,t){let n=t.map(({p:e})=>[Math.min(...e.map(e=>e.x)),Math.min(...e.map(e=>e.z)),Math.max(...e.map(e=>e.x)),Math.max(...e.map(e=>e.z))]),r=e=>n.some(t=>e.x>t[0]-120&&e.x<t[2]+120&&e.z>t[1]-120&&e.z<t[3]+120);return e.filter(e=>!r(e.pts[0]))}function me(e,t){let n=[];for(let r of t)for(let t=0;t<r.pts.length-1;t++){let i=r.pts[t],a=r.pts[t+1],o=a.x-i.x,s=a.z-i.z,c=Math.hypot(o,s)||1;for(let t of e)for(let e=0;e<t.pts.length-1;e++){let a=t.half[e];if(a<1.2)continue;let l=t.pts[e],u=t.pts[e+1],d=u.x-l.x,f=u.z-l.z,p=o*f-s*d;if(Math.abs(p)<1e-6)continue;let m=((l.x-i.x)*f-(l.z-i.z)*d)/p,h=((l.x-i.x)*s-(l.z-i.z)*o)/p;if(m<0||m>1||h<0||h>1)continue;let g=i.x+o*m,_=i.z+s*m;if(n.some(e=>Math.hypot((e.x+e.to.x)/2-g,(e.z+e.to.z)/2-_)<40))continue;let v=Math.min(30,a/Math.max(.3,Math.abs(p)/(c*(Math.hypot(d,f)||1))))+2.5;n.push({x:g-o/c*v,z:_-s/c*v,to:{x:g+o/c*v,z:_+s/c*v},w:r.width*.6})}}return n}var he=class{cells=new Map;constructor(e){for(let t of e)for(let e=0;e<t.pts.length-1;e++){let n=t.pts[e],r=t.pts[e+1],i=Math.max(t.half[e],t.half[e+1])+ge;for(let a=Math.floor((Math.min(n.z,r.z)-i)/64);a<=Math.floor((Math.max(n.z,r.z)+i)/64);a++)for(let o=Math.floor((Math.min(n.x,r.x)-i)/64);o<=Math.floor((Math.max(n.x,r.x)+i)/64);o++){let i=`${o},${a}`,s=this.cells.get(i);s||this.cells.set(i,s=[]),s.push(n.x,n.z,r.x,r.z,t.half[e],t.half[e+1])}}}near(e,t){let n=this.cells.get(`${Math.floor(e/64)},${Math.floor(t/64)}`),r=ge;if(n)for(let i=0;i<n.length;i+=6){let a=n[i],o=n[i+1],s=n[i+2]-a,c=n[i+3]-o,l=Math.min(1,Math.max(0,((e-a)*s+(t-o)*c)/(s*s+c*c||1)));r=Math.min(r,Math.hypot(e-a-s*l,t-o-c*l)-n[i+4]-(n[i+5]-n[i+4])*l)}return r}},ge=4,_e=class e{map;lanes;static N=96;tex;rect=new T(1e9,1e9,e.N,e.N);px=new Uint8Array(e.N**2*2).fill(255);constructor(t,n=null){this.map=t,this.lanes=n,this.tex=new v(this.px,e.N,e.N,s),this.tex.minFilter=this.tex.magFilter=f,this.tex.needsUpdate=!0}follow(t,n){let r=e.N,i=Math.round(t/24)*24-r/2,a=Math.round(n/24)*24-r/2;if(i!==this.rect.x||a!==this.rect.y){this.rect.x=i,this.rect.y=a;for(let e=0;e<r;e++)for(let t=0;t<r;t++){let n=i+t+.5,o=a+e+.5,s=(e*r+t)*2,c=e=>Math.round(255*Math.min(1,Math.max(0,e.near(n,o)/8+.5)));this.px[s]=c(this.map),this.lanes&&(this.px[s+1]=c(this.lanes))}this.tex.needsUpdate=!0}}dispose(){this.tex.dispose()}};function ve(e,t){let n=[],r=[],i=[],a=[];for(let o of t){let t=o.pts,s=t.length,c=n.length/3,l=Array(s).fill(0);for(let e=s-2;e>=0;e--)l[e]=l[e+1]+Math.hypot(t[e+1].x-t[e].x,t[e+1].z-t[e].z);let u=o.into?o.into+se(o.into):0;for(let d=0;d<s;d++){let f=t[Math.max(0,d-1)],p=t[Math.min(s-1,d+1)],m=Math.hypot(p.x-f.x,p.z-f.z)||1,h=-(p.z-f.z)/m,g=(p.x-f.x)/m,_=t[d],v=o.half[d],y=v+se(v),b=u?Math.min(1,Math.max(0,(l[d]-u*.6)/(u*.8))):1,x=Math.min(...[-1,0,1].map(t=>e.heightAt(_.x+h*v*t,_.z+g*v*t)));if([-y,-v,0,v,y].forEach((t,a)=>{let o=_.x+h*t,s=_.z+g*t,c=e.heightAt(o,s);n.push(o,(a===0||a===4?c:Math.max(x,c-.1))+.12,s),r.push(h*Math.sign(t),g*Math.sign(t)),i.push(t/v,v,b)}),d&&e.waterAt(_.x,_.z)<.4)for(let e=0;e<4;e++){let t=c+(d-1)*5+e;a.push(t,t+1,t+5,t+1,t+6,t+5)}}}let o=new g;return o.setAttribute(`position`,new _(n,3)),o.setAttribute(`aOff`,new _(r,2)),o.setAttribute(`aAcross`,new _(i,3)),o.setIndex(n.length/3>65535?new S(a,1):new y(a,1)),o}function ye(e){return new d({uniforms:e,transparent:!0,depthWrite:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:`attribute vec2 aOff; attribute vec3 aAcross; uniform vec3 uEye;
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
 ${D}
 ${k}
 varying vec3 vW; varying float vX; varying float vHalf; varying float vFar; varying float vShore;
 void main() {
 vec2 p = vW.xz; float d = length(vW - uEye), fine = 1. - smoothstep(.1, .8, length(fwidth(p)));
 float ragged = (surfNoise(p * .9) - .5) * min(1.1, vHalf * .9) + (surfNoise(p * 3.7) - .5) * .35 * fine;
 float out_ = (abs(vX) - 1.) * vHalf + ragged * (1. - vFar);
 float lit = 1.;
 if (uShadeOn > .5) { vec2 s = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((p - uHRect.xy) / uHRect.zw + .5) / s).r; }
 lit *= sunShadow(vW + vec3(0., .15, 0.));
 vec3 light = mix(uGround, uSky, .75) * .85 + uSunColour * max(uSun.y, 0.) * lit * .9;
 float bank = 1.6 + vHalf * .9, up = clamp(out_ / bank, 0., 1.);
 float sedge = smoothstep(.35, .62, surfNoise(p * 1.7) * .6 + surfNoise(p * 6.1) * .4);
 vec3 mud = vec3(.27, .22, .15) * (.8 + .4 * surfNoise(p * 2.3));
 vec3 green = mix(vec3(.24, .33, .14), vec3(.36, .42, .19), surfNoise(p * .6 + 4.)) * (.8 + .4 * sedge);
 vec3 shore = mix(mud, green, smoothstep(.04, .4, up + (sedge - .5) * .3)) * light;
 float shoreA = (1. - smoothstep(.45, 1., up + (surfNoise(p * .8 + 9.) - .5) * .5)) * .9 * (1. - vFar) * vShore;
 vec3 v = normalize(uEye - vW);
 vec2 slope = riverNormal(p * 1.6, uTime * .8) * .55 * (1. - smoothstep(30., 260., d));
 vec3 n = normalize(vec3(slope.x, 1., slope.y)), ray = reflect(-v, n);
 float facing = clamp(.5 + .5 * dot(normalize(ray.xz + 1e-4), normalize(uSun.xz + 1e-4)), 0., 1.);
 vec3 sky = mix(mix(uFarAir, uFog, facing), uSky * vec3(.7, .86, 1.), smoothstep(0., .6, abs(ray.y))) * .82;
 float reeds = smoothstep(.0, .19, abs(ray.y) - .05 + (surfNoise(p * vec2(.31, .37)) - .5) * .13 + (slope.x + slope.y) * .5);
 sky = mix(green * light * .42, sky, mix(max(reeds, .12), 1., smoothstep(200., 900., d)));
 float deep = smoothstep(0., .9, -out_ / max(.5, vHalf));
 vec3 bed = mix(vec3(.33, .28, .19) * (.75 + .5 * surfNoise(p * 4.3)), vec3(.10, .13, .10), deep) * light;
 vec3 water = mix(bed, sky, clamp(waterFresnel(dot(n, v)) + .1 + .25 * vFar, 0., 1.));
 water += uSunColour * waterGlint(clamp(dot(ray, uSun), 0., 1.)) * lit * smoothstep(-.01, .05, uSun.y) * .6;
 float edge = max(.06, fwidth(out_));
 float wet = 1. - smoothstep(-edge, edge, out_);
 vec3 col = mix(shore, water, wet);
 col = mix(col, vec3(.10, .16, .19) * (.35 + light), wet * vFar * .55);
 float a = mix(shoreA, .97 * (1. - .55 * vFar * (1. - smoothstep(.6, 2.6, vHalf))), wet);
 if (a < .01) discard;
 gl_FragColor = vec4(inAir(col, vW, d), a);
 }`})}function be(e,t){let n=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)},r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=a*a*(3-2*a),c=o*o*(3-2*o),l=n(r,i),u=n(r+1,i),d=n(r,i+1),f=n(r+1,i+1);return l+(u-l)*s+(d-l)*c+(l-u-d+f)*s*c}var xe=class{g;tex;wood;meadow;shrub;yard;garden=null;shares;planShares=null;woodEvidence=null;constructor(e,t,n=null){this.g=e;let{cols:r,rows:i}=e,a=r*i,s=e.marks,c=e.h,l=e.pool,u=new Uint8Array(a),d=new Float32Array(a),p=new Float32Array(a),h=new Float32Array(a),g=(t,n)=>{let o=new Float64Array(a);for(let a of t){let t=a.r+n,s=Math.max(0,Math.floor((a.x-t-e.x0)/e.dx)),c=Math.min(r-1,Math.ceil((a.x+t-e.x0)/e.dx)),l=Math.max(0,Math.floor((a.z-t-e.z0)/e.dz)),u=Math.min(i-1,Math.ceil((a.z+t-e.z0)/e.dz));for(let i=l;i<=u;i++)for(let l=s;l<=c;l++){let s=i*r+l,c=Math.hypot(e.x0+l*e.dx-a.x,e.z0+i*e.dz-a.z);o[s]=Math.max(o[s],1-Se(a.r+n*.5,t,c))}}return o},_=g(t.villages,60),y=g(t.works,120),b=n?.meta.todayCover===`city`;for(let t=0;t<i;t++)for(let n=0;n<r;n++){let a=t*r+n,o=s[a],f=_[a],m=y[a];o&1&&!b&&!(o&4)&&f<.5&&m<.5&&(u[a]=1),h[a]=f;let g=(c[t*r+Math.min(r-1,n+1)]-c[t*r+Math.max(0,n-1)])/(2*e.dx),v=(c[Math.min(i-1,t+1)*r+n]-c[Math.max(0,t-1)*r+n])/(2*e.dz),x=Math.hypot(g,v),S=c[a]-l[a],C=o&8?Math.min(1,(o>>4)/6):0;d[a]=Math.max(1-Se(1.2,5.5,S),C,o&4?1:0)*(1-m),p[a]=Math.max(Se(.11,.2,x)*(1-m*.8),C*.55)}let x=new Float32Array(a);for(let e=0;e<a;e++)x[e]=s[e]&8&&s[e]>>4>=3?1:0;for(let e=0;e<5;e++)x=Ce(x,r,i);for(let e=0;e<a;e++){let t=c[e]-l[e];d[e]=Math.max(d[e],Se(.02,.07,x[e])*(1-Se(3,8,t)))}let S=new Uint8Array(a);for(let e=1;e<i-1;e++)for(let t=1;t<r-1;t++){let n=e*r+t;S[n]=u[n]&u[n-1]&u[n+1]&u[n-r]&u[n+r]}let C=new Float32Array(a);for(let e=1;e<i-1;e++)for(let t=1;t<r-1;t++){let n=e*r+t;C[n]=S[n]|S[n-1]|S[n+1]|S[n-r]|S[n+r]?1:0}let w={both:0,planOnly:0,surveyOnly:0},T=n?.survey??null;if(n)for(let e=0;e<a;e++){let t=n.covered[e]?n.wood[e]:-1,r=T&&T.covered[e]?T.wood[e]:-1;if(t<0&&r<0)continue;let i=Math.max(t,r,0);b||(p[e]=Math.max(p[e],C[e]*(1-i)*.9*(1-Se(.5,.9,d[e])))),C[e]=i,t>=0&&r>=0&&!(s[e]&4)&&(t>.5&&r>.5?w.both++:t>.5?w.planOnly++:r>.5&&w.surveyOnly++)}if(T){let t=e.dx*e.dz/1e4;this.woodEvidence={both:w.both*t,planOnly:w.planOnly*t,surveyOnly:w.surveyOnly*t}}let E=t.clear;if(E)for(let n=0;n<i;n++)for(let i=0;i<r;i++){let a=e.x0+i*e.dx,o=e.z0+n*e.dz;if(!(a>E[0]&&a<E[2]&&o>E[1]&&o<E[3]))continue;let s=n*r+i,c=t.fade??0,l=c>0?Se(0,c,Math.min(a-E[0],E[2]-a,o-E[1],E[3]-o)+(be(a/320,o/320)-.5)*260+(be(a/90+7,o/90)-.5)*80):1;C[s]*=1-l,p[s]*=1-l,h[s]*=1-l,d[s]*=1-l}this.wood=Ce(C,r,i),this.meadow=Ce(d,r,i),this.shrub=Ce(p,r,i),this.yard=Ce(h,r,i);let D=new Uint8Array(a*4),O={wood:0,meadow:0,shrub:0,yard:0};for(let e=0;e<a;e++){let t=this.wood[e],n=this.meadow[e]*(1-t),r=this.shrub[e]*(1-t),i=this.yard[e];D[e*4]=Math.round(t*255),D[e*4+1]=Math.round(n*255),D[e*4+2]=Math.round(r*255),D[e*4+3]=Math.round(i*255),s[e]&4||(O.wood+=+(t>.5),O.yard+=+(i>.5&&t<=.5),O.meadow+=+(n>.5&&i<=.5),O.shrub+=+(r>.5&&n<=.5&&i<=.5))}let k=0;for(let e=0;e<a;e++)s[e]&4||k++;if(this.shares={wood:O.wood/k,meadow:O.meadow/k,shrub:O.shrub/k,yard:O.yard/k},n){let e={wood:0,meadow:0,shrub:0,yard:0},t=0;for(let r=0;r<a;r++){if(!n.covered[r]||s[r]&4)continue;t++;let i=this.wood[r],a=this.meadow[r]*(1-i),o=this.shrub[r]*(1-i),c=this.yard[r];e.wood+=+(i>.5),e.yard+=+(c>.5&&i<=.5),e.meadow+=+(a>.5&&c<=.5),e.shrub+=+(o>.5&&a<=.5&&c<=.5)}this.planShares={wood:e.wood/t,meadow:e.meadow/t,shrub:e.shrub/t,yard:e.yard/t}}this.tex=new v(D,r,i,o,m),this.tex.magFilter=f,this.tex.minFilter=f,this.tex.needsUpdate=!0}at(e,t,n){let r=this.g,i=Math.min(r.cols-1.001,Math.max(0,(t-r.x0)/r.dx)),a=Math.min(r.rows-1.001,Math.max(0,(n-r.z0)/r.dz)),o=Math.floor(i),s=Math.floor(a),c=i-o,l=a-s,u=r.cols,d=e[s*u+o]+(e[s*u+o+1]-e[s*u+o])*c;return d+(e[(s+1)*u+o]+(e[(s+1)*u+o+1]-e[(s+1)*u+o])*c-d)*l}setGardens(e,t,n){let r=this.g,i=new Float32Array(r.cols*r.rows);for(let a=0;a<r.rows;a++)for(let o=0;o<r.cols;o++){let s=r.x0+o*r.dx,c=r.z0+a*r.dz,l=Math.floor((s-n[0])/(n[2]-n[0])*t),u=Math.floor((c-n[1])/(n[3]-n[1])*t);l<0||u<0||l>=t||u>=t||(i[a*r.cols+o]=e[(u*t+l)*4+2]/255)}this.garden=i,this.orchards={mask:e,n:t,rect:n}}orchards=null;inOrchard(e,t){let n=this.orchards;if(!n)return!1;let r=Math.floor((e-n.rect[0])/(n.rect[2]-n.rect[0])*n.n),i=Math.floor((t-n.rect[1])/(n.rect[3]-n.rect[1])*n.n);return r>=0&&i>=0&&r<n.n&&i<n.n&&n.mask[(i*n.n+r)*4+2]>128}dispose(){this.tex.dispose()}},Se=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function Ce(e,t,n){let r=new Float32Array(e.length);for(let i=0;i<n;i++)for(let a=0;a<t;a++){let o=0,s=0;for(let r=-1;r<=1;r++)for(let c=-1;c<=1;c++){let l=a+c,u=i+r;l<0||u<0||l>=t||u>=n||(o+=e[u*t+l],s++)}r[i*t+a]=o/s}return r}var we={start:.17,full:.24,noise:.09},Te=`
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
struct Strip { float use; float hs; float s; float w; float along; float edge; vec2 bid; };
Strip stripAt(vec2 p) {
 Strip st;
 st.bid = fieldBlock(p, st.edge);
 float u = h1(st.bid + 5.7);
 st.use = u < 0.34 ? 0.0 : u < 0.62 ? 1.0 : u < 0.84 ? 2.0 : 3.0;
 float th = h1(st.bid * 3.1 + 1.3) * 3.14159;
 vec2 ax = vec2(cos(th), sin(th));
 st.s = dot(p, ax); st.along = dot(p, vec2(-ax.y, ax.x));
 st.w = 6.5 + 7.0 * h1(st.bid + 2.2);
 st.hs = h1(vec2(floor(st.s / st.w), st.bid.x * 7.0 + st.bid.y));
 return st;
}
vec4 landUse(vec2 p, vec2 uv) {
 vec4 lc = textureLod(uLand, uv, 0.0);
 float en = n2(p * 0.045) * 0.5 + n2(p * 0.19) * 0.3 + n2(p * 0.8) * 0.2 - 0.5;
 float verge = smoothstep(${we.start}, ${we.full}, lc.r + en * ${we.noise});
 return vec4(smoothstep(0.42, 0.58, lc.r + en * 0.35), max(verge, smoothstep(0.38, 0.62, lc.g + en * 0.4)),
 smoothstep(0.40, 0.62, lc.b + en * 0.5), smoothstep(0.40, 0.60, lc.a + en * 0.3));
}`,Ee=`
uniform vec2 uFoliage; 
float lc_yard(vec2 uv) { return texture(uLand, uv).a; }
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
 k *= 1.0 + clod * 0.34 * (n2(p * 5.3) - 0.5) + fine * 0.3 * (n2(p * 17.0 + 2.0) - 0.5);
 } else if (st.use < 2.5) {
 float tuft = smoothstep(0.3, 0.7, n2(p * 5.3 + 1.6 * vec2(n2(p * 2.1), n2(p * 2.1 + 9.0))) * 0.45 + n2(p * 14.0) * 0.55);
 k *= mix(vec3(1.0), mix(vec3(0.76, 0.74, 0.70), vec3(1.17, 1.16, 1.09), tuft), 0.75 * clod);
 k *= 1.0 + fine * 0.26 * (n2(p * 31.0) - 0.5);
 k = mix(k, k * vec3(0.8, 0.98, 0.72), 0.6 * smoothstep(0.56, 0.74, n2(p * 0.33 + h2 * 9.0) * 0.7 + n2(p * 1.3) * 0.3) * (1.0 - smoothstep(0.3, 1.2, span)));
 } else k *= 1.0 + clod * 0.24 * (n2(p * 3.7) - 0.5);
 return k;
}
vec3 arable(vec2 p, float d) {
 Strip st = stripAt(p);
 float hs = st.hs, fs = fract(st.s / st.w);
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
 float fw = fwidth(st.s / st.w) * st.w;
 float balk = 1.0 - smoothstep(0.35, 0.35 + fw * 1.5, min(fs, 1.0 - fs) * st.w);
 float field = 1.0 - smoothstep(1.6, 1.6 + fw * 2.0, st.edge);
 float g = max(balk * (1.0 - smoothstep(0.6, 3.0, fw)), field);
 vec3 turf = mix(vec3(0.46, 0.50, 0.32), vec3(0.49, 0.46, 0.33), 0.7 * uFoliage.y);
 if (d < 60.0) turf *= 1.0 + (1.0 - smoothstep(15.0, 60.0, d)) * (vec3(0.5, 0.42, 0.5) * (n2(p * 3.1) - 0.5) + 0.36 * (n2(p * 11.0) - 0.5));
 return mix(c, turf, g * 0.85);
}
vec3 landPaint(vec2 p, vec2 uv, float d, float canopy, out float woodK) {
 vec4 lu = landUse(p, uv);
 vec3 c = arable(p, d);
 vec3 me = mix(vec3(0.47, 0.52, 0.31), vec3(0.38, 0.48, 0.29), n2(p * 0.03)) * (0.92 + 0.16 * n2(p * 0.6));
 me = mix(me, vec3(0.49, 0.46, 0.32), 0.65 * uFoliage.y);
 c = mix(c, me, lu.y);
 float clump = n2(p * 0.06) * 0.6 + n2(p * 0.23) * 0.4;
 vec3 sh = mix(vec3(0.25, 0.31, 0.18), vec3(0.40, 0.42, 0.26), clump) * (0.82 + 0.3 * n2(p * 1.7));
 sh = mix(sh, vec3(0.34, 0.29, 0.23) * (0.8 + 0.4 * clump), 0.8 * uFoliage.y);
 c = mix(c, sh, lu.z * (0.7 + 0.3 * smoothstep(0.3, 0.7, clump)));
 float plot = smoothstep(0.6, 0.66, n2(vec2(dot(p, vec2(0.8, 0.6)) / 6.0, dot(p, vec2(-0.6, 0.8)) / 18.0))) * smoothstep(0.55, 0.85, lc_yard(uv));
 vec3 yd = mix(vec3(0.45, 0.46, 0.31), vec3(0.39, 0.33, 0.24), plot * 0.5) * (0.92 + 0.16 * n2(p * 0.5));
 c = mix(c, yd, lu.w);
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
 woodK = lu.x;
 return c;
}`,De=`
float mh1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float mn2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mh1(i), mh1(i + vec2(1, 0)), f.x), mix(mh1(i + vec2(0, 1)), mh1(i + vec2(1, 1)), f.x), f.y); }`,Oe=`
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
}`,ke=`
${Oe}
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
}`,Ae=`
${De}
${k}
${ke}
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
}`,je=`
${De}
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
}`,Me=`
float dapple(vec2 p, float up) {
 vec2 q = p - uSun.xz / max(uSun.y, 0.25) * up;
 return smoothstep(0.6, 0.72, n2(q * 0.42) * 0.55 + n2(q * 1.7 + 5.0) * 0.45);
}`,Ne=`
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
}`,Pe=`
uniform vec2 uNear;
float nearShare(vec2 at, float seed, vec3 eye) {
 if (uNear.y <= 0.0) return 0.0;
 float turns = mix(uNear.x, uNear.y - 4.0, fract(seed * 53.7));
 return 1.0 - smoothstep(turns, turns + 4.0, length(vec3(at.x, ground(at) + 1.7, at.y) - eye));
}
float spruceFoot(float seed) { return 0.05 + 0.13 * fract(seed * 7.31); }`,Fe=`float grain(vec2 px) { return fract(52.9829189 * fract(dot(px, vec2(0.06711056, 0.00583715)))); }`,Ie=`
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
uniform sampler2D uShade; uniform float uShadeOn;
${D}
float sunlit(vec2 xz) {
 if (uShadeOn < 0.5) return 1.0;
 vec2 size = vec2(textureSize(uShade, 0));
 return texture(uShade, ((xz - uHRect.xy) / uHRect.zw + 0.5) / size).r;
}`,Le=`
${Ne}
uniform vec3 uEye; uniform float uTreeR;
${Pe}
attribute vec4 aTree;
varying float vNear; varying vec2 vUv; varying float vKind; varying float vSeed; varying vec3 vW; varying vec3 vRight; varying vec3 vUp; varying vec3 vTo;
void main() {
 float kind = floor(aTree.w), seed = fract(aTree.w);
 vec2 xz = aTree.xy;
 float H = aTree.z * (1.0 - smoothstep(uTreeR * 0.86, uTreeR, length(xz - uEye.xz)));
 float W = H * (kind < 0.5 ? 0.36 : kind < 1.5 ? 0.46 : kind < 2.5 ? 0.52 : kind < 3.5 ? 0.42 : kind < 4.5 ? 0.78 : 1.15);
 vec3 base = vec3(xz.x, ground(xz) - 0.25, xz.y);
 vec3 to = uEye - base;
 float L = max(length(to), 1.0);
 vec3 f = to / L;
 vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), f) + vec3(1e-5, 0.0, 0.0));
 vec3 upB = normalize(cross(f, right));
 vec3 up = normalize(mix(vec3(0.0, 1.0, 0.0), upB, smoothstep(0.35, 0.9, f.y)));
 vec3 p = base + right * position.x * W + up * position.y * H;
 vUv = vec2(position.x, position.y);
 vNear = nearShare(xz, seed, uEye);
 if (vNear >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 vKind = kind; vSeed = seed; vW = p; vRight = right; vUp = up; vTo = f;
 gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`,Re=`
uniform vec4 uHRect; uniform vec2 uFoliage; 
${Ie}
${Fe}
varying float vNear; varying vec2 vUv; varying float vKind; varying float vSeed; varying vec3 vW; varying vec3 vRight; varying vec3 vUp; varying vec3 vTo;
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
 lo = 0.03 + 0.13 * fract(s * 7.31); float t = clamp((y - lo) / (1.0 - lo), 0.0, 1.0);
 hw = pow(1.0 - t, 0.95) * (0.78 + 0.22 * fract(y * (11.0 + s * 4.0) + s)); cy = 0.4;
 } else if (k < 1.5) { 
 lo = 0.55 + s * 0.1; float t = clamp((y - lo) / (1.0 - lo), 0.0, 1.0);
 float plate = fract(t * (2.6 + 1.2 * s) + s * 5.0 + (x > 0.0 ? 0.45 : 0.0));
 hw = pow(max(0.0, 1.0 - pow(abs(1.7 * t - 0.75), 2.2)), 0.6) * (0.75 + 0.25 * n2(vec2(y * 9.0, s * 9.0))) * (0.42 + 0.62 * smoothstep(0.0, 0.35, plate) * (1.0 - smoothstep(0.7, 1.0, plate))); cy = 0.8;
 } else if (k < 2.5) { 
 lo = 0.28 + s * 0.1; float t = clamp((y - lo) / (1.0 - lo), 0.0, 1.0);
 hw = sqrt(max(0.0, 1.0 - pow(2.0 * t - 1.0, 2.0))) * (1.0 - t * 0.35); cy = 0.65;
 } else if (k < 3.5) { 
 lo = 0.35; float t = clamp((y - lo) / (1.0 - lo), 0.0, 1.0);
 hw = sqrt(max(0.0, 1.0 - pow(2.0 * t - 1.0, 2.0))) * 0.8; cy = 0.68;
 } else if (k < 4.5) { 
 lo = 0.22; float t = clamp((y - lo) / (0.97 - lo), 0.0, 1.0);
 hw = sqrt(max(0.0, 1.0 - pow(2.0 * t - 1.0, 2.0))); cy = 0.6;
 } else { 
 lo = 0.0; float t = clamp(y / 0.95, 0.0, 1.0);
 hw = sqrt(max(0.0, 1.0 - pow(1.6 * t - 0.6, 2.0))); cy = 0.45;
 }
 x -= (s-.5)*.14*y + .018*sin(y*9.+s*21.)*y;
 float r = abs(x) / 0.5;
 hw *= 0.8 + 0.34 * n2(vec2(y * 5.0 + s * 13.0, s * 7.0 + (x > 0.0 ? 3.0 : 0.0)));
 vec2 q = vec2(x * 7.0, y * (k < 0.5 ? 14.0 : 9.0)) + s * 31.0;
 float clump = n2(q) * 0.5 + n2(q * 2.3) * 0.3 + n2(q * 5.1) * 0.2;
 float detail = 1.-smoothstep(.15,.89,length(fwidth(q)));
 float tuft = mix(.5,n2(q*6.7 + clump*3.1),detail);
 float edge = hw * (.37 + .78*clump + .16*tuft);
 float crown = y > lo - .02 ? 1.-smoothstep(edge-.062,edge+.042,r) : 0.;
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
 float tw = (k < 1.5 ? .043 : .036) * (1.-.74*y);
 float trunk = k < 4.5 ? (1.-smoothstep(tw*.65,tw,abs(x)))*step(y,k < .5 ? .25 : k < 1.5 ? .95 : cy) : 0.;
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
 vec3 bark = k > 1.5 && k < 2.5 ? mix(vec3(0.86, 0.85, 0.80), vec3(0.12, 0.11, 0.10), step(0.72, n2(vec2(x * 40.0, y * 70.0 + s * 9.0))))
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
}`,ze=(e,t)=>{let n=Math.sin(e*12.9898+t*78.233)*43758.5453;return n-Math.floor(n)},Be=class{g;cover;radius;mesh;geometry=new c;attr;staging=new Float32Array(16384);spareSpans;grow(e){let t=new Float32Array(Math.max(e,2*this.staging.length));return t.set(this.staging),this.staging=t}at=new a(1e9,1e9);cells;uniforms;count=0;get list(){return this.attr.array}listed=0;constructor(e,t,n,i=1100){this.g=e,this.cover=t,this.radius=i,this.geometry.setAttribute(`position`,new _([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3)),this.geometry.setIndex([0,1,2,0,2,3]),this.attr=new r(new Float32Array(16384),4),this.geometry.setAttribute(`aTree`,this.attr),this.geometry.instanceCount=0,this.uniforms={...n,uTreeR:{value:i},uNear:{value:new a},uFoliage:n.uFoliage??{value:new a}},this.mesh=new C(this.geometry,new d({vertexShader:Le,fragmentShader:Re,uniforms:this.uniforms,side:2,alphaToCoverage:!0})),this.mesh.frustumCulled=!1}setRadius(e){this.radius=e,this.uniforms.uTreeR.value=e,this.at.set(1e9,1e9),this.cells=void 0}update(e){let t=this.g,n=this.cover,i=this.radius+120,a=Math.round(e.x/140)*140,o=Math.round(e.z/140)*140;if(a===this.at.x&&o===this.at.y)return;this.at.set(a,o);let s={x:a,z:o},c=this.staging,l=0,u=Math.max(1,Math.floor((s.x-i-t.x0)/t.dx)),d=Math.min(t.cols-2,Math.ceil((s.x+i-t.x0)/t.dx)),f=Math.max(1,Math.floor((s.z-i-t.z0)/t.dz)),p=Math.min(t.rows-2,Math.ceil((s.z+i-t.z0)/t.dz)),m=this.cells,h=this.list,g=Math.max(0,d-u+1),_=2*g*Math.max(0,p-f+1),v=this.spareSpans&&this.spareSpans.length>=_?this.spareSpans.fill(0,0,_):new Int32Array(_);this.spareSpans=m?.spans;let y=t.dx*t.dz;for(let e=f;e<=p;e++)for(let r=u;r<=d;r++){let a=e*t.cols+r,o=t.x0+r*t.dx,d=t.z0+e*t.dz;if(Math.hypot(o-s.x,d-s.z)>i)continue;let p=2*((e-f)*g+r-u);if(v[p]=l+1,m&&r>=m.i0&&r<=m.i1&&e>=m.j0&&e<=m.j1){let t=2*((e-m.j0)*(m.i1-m.i0+1)+r-m.i0),n=m.spans[t]-1;if(n>=0){let e=m.spans[t+1];l+e>c.length&&(c=this.grow(l+e));for(let t=n;t<n+e;t++)c[l++]=h[t];v[p+1]=e;continue}}let _=n.wood[a],b=n.shrub[a]*(1-_),x=n.yard[a],S=n.meadow[a]*(1-_),C=_>.3?Math.round(Math.min(1,(_-.3)/.5)*(y/42)):0,w=Math.round(b*b*(3+4*(.5+.5*Math.sin(o*.017+d*.009)))),T=.5+.5*Math.sin(o*.011+Math.sin(d*.007)*2.1)*Math.sin(d*.013+Math.sin(o*.005)*1.7),E=b>.55&&T>.78&&x<.3?Math.round((T-.7)*14*b):0,D=+(ze(r,e*3.1)<x*.45),O=+(ze(r*1.7,e)<S*.06),k=(n.garden?n.garden[a]:0)>.5?2+Math.floor(ze(r*2.3,e*1.13)*3):0,A=C+w+E+D+O+k;if(!A)continue;let j=Math.ceil(Math.sqrt(Math.max(C,1)));for(let e=0;e<A;e++){let r=ze(a,e*1.31),i=ze(e*2.17,a),s=ze(a*.37,e+7.7),u,f;if(e<C){let n=e%j,a=Math.floor(e/j);u=o+((n+.15+r*.7)/j-.5)*t.dx,f=d+((a+.15+i*.7)/j-.5)*t.dz}else u=o+(r-.5)*t.dx,f=d+(i-.5)*t.dz;let p,m;if(e<C)p=s<.34?0:s<.46?1:s<.8?2:s<.9?3:4,m=[22,24,19,21,17][p]*(.72+.5*ze(e,a*.11));else if(e<C+w)p=5,m=2.4+2.8*s;else if(e<C+w+E)p=s<.65?2:3,m=6+5*s;else if(e>=A-k){if(!n.inOrchard(u,f))continue;p=4,m=5+3*s}else p=s<.6?2:5,m=p===2?12+8*s:5+4*s;t.waterAt(u,f)>.4||t.brooks&&t.brooks.near(u,f)<.8||t.lanes&&t.lanes.near(u,f)<1.2||(l+4>c.length&&(c=this.grow(l+4)),c[l++]=u,c[l++]=f,c[l++]=m,c[l++]=p+.01+ze(a*3.3,e)*.98)}v[p+1]=l-(v[p]-1)}this.cells={i0:u,j0:f,i1:d,j1:p,spans:v};let b=l/4;this.attr.array.length<l&&(this.geometry.dispose(),this.attr=new r(new Float32Array(Math.ceil(b*1.3)*4),4),this.geometry.setAttribute(`aTree`,this.attr)),this.attr.clearUpdateRanges(),l&&(this.list.set(c.subarray(0,l)),this.attr.addUpdateRange(0,l),this.attr.needsUpdate=!0),this.geometry.instanceCount=b,this.count=b,this.listed++}dispose(){this.geometry.dispose(),this.mesh.material.dispose()}},Ve=(e=``)=>`
${Ne}
uniform vec2 uFoliage; 
uniform vec3 uEye; uniform float uTime; uniform vec2 uOrigin; uniform float uSpacing; uniform float uN; uniform vec4 uGrid;
uniform sampler2D uCity; uniform vec4 uCityRect; uniform float uCityOn; uniform sampler2D uCover; uniform vec4 uLane;
uniform sampler2D uBrook; uniform vec4 uBrookRect;
attribute float aBlade;
varying vec3 vW; varying vec3 vC; varying float vT;
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
${Te}
${De}
${Oe}
void main() {
 float id = float(gl_InstanceID);
 vec2 cellIx = vec2(mod(id, uN), floor(id / uN));
 vec2 cellW = floor(uOrigin / uSpacing) + cellIx - floor(uN * 0.5);
 vec2 xz = (cellW + 0.15 + 0.7 * vec2(h1(cellW), h1(cellW + 3.7))) * uSpacing;
 float dist = length(xz - uEye.xz);
 vec2 size = vec2(textureSize(uLand, 0));
 vec4 lu = landUse(xz, ((xz - uGrid.xy) / uGrid.zw + 0.5) / size);
 Strip st = stripAt(xz);
 float fs = fract(st.s / st.w);
 bool balk = min(fs, 1.0 - fs) * st.w < 0.45 || st.edge < 1.7;
 float h; vec3 c; float stiff;
 if (balk) { h = 0.38; c = vec3(0.42, 0.47, 0.27); stiff = 0.3; }
 else if (st.use < 0.5) { h = 0.19; c = vec3(0.80, 0.71, 0.47); stiff = 1.0; }
 else if (st.use < 1.5) { h = st.hs > 0.55 ? 0.07 : 0.0; c = vec3(0.38, 0.45, 0.24); stiff = 0.5; }
 else { bool stands = st.hs < 0.55 && uFoliage.y < 0.5; h = stands ? 0.85 : 0.18; c = vec3(0.78, 0.69, 0.42); stiff = stands ? 0.15 : 1.0; }
 h = mix(h, 0.3, lu.y); c = mix(c, vec3(0.40, 0.48, 0.26), lu.y); stiff = mix(stiff, 0.3, lu.y);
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
 c = mix(openTone(xz, clump, mid), vec3(.38, .49, .23), .4) * 1.08; stiff = .3;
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
  h *= (0.7 + 0.6 * h1(cellW * 1.3)) * (1.0 - smoothstep(uN * uSpacing * 0.28, uN * uSpacing * 0.48, dist));
  /* the cell's stalks: each at its own place in the cell, upright, a little bent; the wind bends them with the battle's time */
  float b = aBlade;
  /* cut by the sickle a handful at a time: what is left stands in tufts */
  bool cut = stiff > 0.8;
  vec2 at = xz + (vec2(h1(cellW + b * 1.7), h1(cellW * 1.3 + b)) - 0.5) * uSpacing * (cut ? 0.34 : 1.0);
  float ang = h1(cellW * 2.1 + b) * 6.2831;
  vec2 dir = vec2(cos(ang), sin(ang));
  vec3 p = position;                                   /* x across the blade, y up 0..1 */
  float hb = h * (.48 + 1.03 * h1(at));
  float wide = (cut ? 0.0055 : 0.009) * (1.0 - p.y * 0.85) * (1.0 + 0.004 * dist);
  float sway = (sin(uTime * 1.6 + dot(at, vec2(0.21, 0.13))) * 0.6 + n2(at * 0.15 + uTime * 0.3) * 0.8 - 0.4) * (1.0 - stiff * 0.85);
  vec3 off = vec3(dir.x, 0.0, dir.y) * p.y * p.y * hb * mix(.11, .58, h1(at + 2.3));
  off.x += sway * p.y * p.y * hb * 0.3;
  vec3 w = vec3(at.x, ground(at), at.y) + vec3(-dir.y * p.x * wide, p.y * hb, dir.x * p.x * wide) + off;
  vW = w; vC = c * (0.72 + 0.5 * h1(cellW + b)); vT = p.y;
  gl_Position = h < 0.02 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,He=`
uniform vec4 uHRect;
${Ie}
varying vec3 vW; varying vec3 vC; varying float vT;
void main() {
 float lit = sunlit(vW.xz) * sunShadow(vW + vec3(0.0, 0.2, 0.0));
 float hb = fract(sin(dot(floor(vW.xz * 2.7), vec2(41.3, 289.1))) * 43758.5453);
 vec3 c = vC * mix(vec3(0.92, 0.97, 0.88), vec3(1.07, 1.02, 0.9), hb) * (0.9 + 0.2 * fract(hb * 7.1));
 vec3 col = c * (mix(uGround, uSky, 0.6) * (0.55 + 0.45 * vT) + uSunColour * (0.35 + 0.45 * vT) * lit);
 float back = pow(max(dot(normalize(vW - uEye), uSun), 0.0), 4.0) * vT * vT;
 col += c * uSunColour * back * 0.9 * lit;
 col = inAir(col, vW, length(vW - uEye));
 gl_FragColor = vec4(col, 1.0);
}`,Ue=class{n;spacing;mesh;geometry=new c;uniforms;constructor(e,t,n,r,i=190,o=.36,s=null,c=null){this.n=i,this.spacing=o,this.brook=new _e(s??{near:()=>4},c);let l=[],u=[];for(let e=0;e<6;e++)l.push(-1,0,0,1,0,0,0,1,0),u.push(e,e,e);this.geometry.setAttribute(`position`,new _(l,3)),this.geometry.setAttribute(`aBlade`,new _(u,1)),this.geometry.instanceCount=i*i,this.uniforms={...e,uLand:{value:t},uGrid:{value:n},uOrigin:{value:new a},uSpacing:{value:o},uN:{value:i},uCity:r.uCity,uCityRect:r.uCityRect,uCityOn:r.uCityOn,uCover:r.uCover,uLane:{value:new T},uBrook:{value:this.brook.tex},uBrookRect:{value:this.brook.rect}},this.mesh=new C(this.geometry,new d({vertexShader:Ve(),fragmentShader:He,uniforms:this.uniforms,side:2})),this.mesh.frustumCulled=!1}brook;share=1;setShare(e){this.share=e;let t=Math.max(2,Math.round(this.n*Math.sqrt(Math.max(0,e))));this.uniforms.uN.value=t,this.geometry.instanceCount=t*t}update(e,t){this.uniforms.uOrigin.value.set(e.x,e.z),this.mesh.visible=t<60&&this.share>0,this.mesh.visible&&this.brook.follow(e.x,e.z)}dispose(){this.geometry.dispose(),this.mesh.material.dispose(),this.brook.dispose()}},We=new WeakMap,F=[.6,.3,.22],Ge=[.5,.24,.18],I=[.92,.89,.82],L=[.94,.9,.78],R=[.86,.68,.24],z=[.18,.4,.3],Ke=[.28,.52,.36],qe=[.74,.22,.16],Je=[.36,.5,.7],Ye=[.88,.74,.34],B=[.07,.065,.07],Xe=[.68,.7,.72],Ze=[.12,.17,.34],Qe=[.3,.4,.34],V=3,H=4,$e=5,U=6,et=class{pos=[];nor=[];col=[];kind=[];ox=0;oz=0;oy=0;c=1;s=0;at(e,t,n,r=0){return this.ox=e,this.oz=t,this.oy=n,this.c=Math.cos(r),this.s=Math.sin(r),this}P(e,t,n){return new l(this.ox+this.c*e-this.s*t,this.oy+n,this.oz+this.s*e+this.c*t)}N(e,t,n){return new l(this.c*e-this.s*t,n,this.s*e+this.c*t).normalize()}v(e,t,n,r){this.pos.push(e.x,e.y,e.z),this.nor.push(t.x,t.y,t.z),this.col.push(n[0],n[1],n[2]),this.kind.push(r)}tri(e,t,n,r,i,a,o,s){let c=new l().subVectors(t,e).cross(new l().subVectors(n,e)).normalize();this.v(e,a??c,r,i),this.v(t,o??c,r,i),this.v(n,s??c,r,i)}quad(e,t,n,r,i,a){this.tri(e,t,n,i,a),this.tri(e,n,r,i,a)}plate(e,t,n,r,i,a){this.quad(e,t,n,r,i,a),this.quad(r,n,t,e,i,a)}lathe(e,t,n,r,i,a,o,s=Math.PI/i){let c=e=>s+e/i*Math.PI*2;for(let s=0;s<r.length-1;s++){let[l,u]=r[s],[d,f]=r[s+1];if(l<.001&&d<.001)continue;let p=d-l,m=f-u,h=Math.hypot(p,m)||1,g=m/h,_=-p/h;for(let r=0;r<i;r++){let i=c(r),p=c(r+1),m=typeof a==`function`?a(r,s):a,h=this.P(e+Math.cos(i)*l,t+Math.sin(i)*l,n+u),v=this.P(e+Math.cos(p)*l,t+Math.sin(p)*l,n+u),y=this.P(e+Math.cos(i)*d,t+Math.sin(i)*d,n+f),b=this.P(e+Math.cos(p)*d,t+Math.sin(p)*d,n+f),x=this.N(Math.cos(i)*g,Math.sin(i)*g,_),S=this.N(Math.cos(p)*g,Math.sin(p)*g,_);d<.001?this.tri(v,h,y,m,o,S,x,this.N(0,0,1)):l<.001?this.tri(h,b,y,m,o,this.N(0,0,-1),S,x):(this.tri(v,h,y,m,o,S,x,x),this.tri(v,y,b,m,o,S,x,S))}}}box(e,t,n,r,i,a,o,s,c=o){let l=[this.P(e,n,i),this.P(t,n,i),this.P(t,r,i),this.P(e,r,i)],u=[this.P(e,n,a),this.P(t,n,a),this.P(t,r,a),this.P(e,r,a)];for(let e=0;e<4;e++)this.quad(l[(e+1)%4],l[e],u[e],u[(e+1)%4],o,s);c&&this.quad(u[0],u[3],u[2],u[1],c,s)}onion(e,t,n,r,i,a,o=I,s=16,c=!0){this.lathe(e,t,n,[[r*.72,0],[r*.72,i],[r*.8,i],[r*.8,i+r*.12]],s,o,V);for(let a=0;a<8;a++){let o=a/8*Math.PI*2+.2,s=Math.cos(o),c=Math.sin(o),l=r*.09,u=r*.73,d=(r,i)=>this.P(e+s*u-c*r,t+c*u+s*r,n+i);i>r*.8&&this.plate(d(-l,i*.3),d(l,i*.3),d(l,i*.75),d(-l,i*.75),B,H)}let l=n+i+r*.12;this.lathe(e,t,l,[[r*.78,0],[r*.98,r*.28],[r*1.06,r*.58],[r*.98,r*.9],[r*.72,r*1.24],[r*.38,r*1.6],[r*.14,r*1.95],[r*.05,r*2.2],[0,r*2.3]],s,a,H);let u=l+r*2.3;return c&&this.cross(e,t,u,Math.max(.9,r*.55)),u}helm(e,t,n,r,i,a,o=16){this.lathe(e,t,n,[[r*.86,0],[r*.86,i],[r*.95,i],[r*.95,i+r*.1]],o,I,V),this.lathe(e,t,n+i*.62,[[r*.9,0],[r*.9,i*.06]],o,L,V);for(let a=0;a<8;a++){let o=a/8*Math.PI*2+.2,s=Math.cos(o),c=Math.sin(o),l=r*.1,u=r*.87,d=(r,i)=>this.P(e+s*u-c*r,t+c*u+s*r,n+i);this.plate(d(-l,i*.18),d(l,i*.18),d(l,i*.55),d(-l,i*.55),B,H)}let s=n+i+r*.1;this.lathe(e,t,s,[[r*.92,0],[r*.98,r*.3],[r*.9,r*.62],[r*.66,r*.95],[r*.32,r*1.2],[r*.1,r*1.38],[0,r*1.45]],o,a,H);let c=s+r*1.45;return this.cross(e,t,c,Math.max(1,r*.6)),c}finial(e,t,n,r){this.lathe(e,t,n,[[r*.08,0],[r*.08,r*.6],[r*.32,r*.75],[r*.36,r*1],[r*.3,r*1.25],[r*.06,r*1.4],[r*.04,r*2.6],[0,r*2.7]],10,R,H)}cross(e,t,n,r){let i=r*.06;this.box(e-i,e+i,t-i,t+i,n,n+r*1.5,R,H),this.box(e-i,e+i,t-r*.42,t+r*.42,n+r*1,n+r*1.12,R,H),this.box(e-r*.42,e+r*.42,t-i,t+i,n+r*1,n+r*1.12,R,H)}tent(e,t,n,r,i,a,o,s,c=R,l=Math.PI/a,u=!0){this.lathe(e,t,n,[[r,0],[r*.02,i],[0,i*1.01]],a,(e,t)=>t===0?o:s,H,l);for(let o=0;o<a;o++){let c=l+o/a*Math.PI*2,u=Math.cos(c),d=Math.sin(c),f=r*.035,p=(r,i,a)=>this.P(e+u*r-d*a,t+d*r+u*a,n+i);this.quad(p(r*1.01,0,-f),p(r*1.01,0,f),p(r*.03,i*.99,f*.2),p(r*.03,i*.99,-f*.2),s,V)}for(let o of[.28,.55])for(let c=0;c<a;c++){let u=l+(c+.5)/a*Math.PI*2,d=Math.cos(u),f=Math.sin(u),p=r*(1-o)*Math.cos(Math.PI/a)+.05,m=r*(1-o)*.12,h=(r,a,s=0)=>this.P(e+d*(p+s)-f*r,t+f*(p+s)+d*r,n+i*o+a);this.plate(h(-m,0,.1),h(m,0,.1),h(0,m*2.2,.1),h(0,m*2.2,.1),s,V),this.plate(h(-m*.5,m*.2,.15),h(m*.5,m*.2,.15),h(m*.5,m*1.1,.15),h(-m*.5,m*1.1,.15),B,H)}let d=n+i;return c&&this.onion(e,t,d-i*.02,Math.max(.6,r*.14),r*.12,c,I,12,u),d}arches(e,t,n,r,i,a,o=.55,s=Math.PI/a){for(let c=0;c<a;c++){let l=s+(c+.5)/a*Math.PI*2,u=Math.cos(l),d=Math.sin(l),f=i*Math.cos(Math.PI/a)+.06,p=i*Math.sin(Math.PI/a)*o,m=r-p,h=(n,r)=>this.P(e+u*f-d*n,t+d*f+u*n,r);this.plate(h(-p,n),h(p,n),h(p,m),h(-p,m),B,H);for(let e=0;e<6;e++){let t=Math.PI-e/6*Math.PI,n=Math.PI-(e+1)/6*Math.PI,r=h(0,m),i=h(Math.cos(t)*p,m+Math.sin(t)*p),a=h(Math.cos(n)*p,m+Math.sin(n)*p);this.tri(r,i,a,B,H),this.tri(r,a,i,B,H)}}}kokoshniks(e,t,n,r,i,a,o=I,s=Math.PI/i){for(let c=0;c<i;c++){let l=s+(c+.5)/i*Math.PI*2,u=Math.cos(l),d=Math.sin(l),f=r*Math.cos(Math.PI/i)+.12,p=Math.min(a,r*Math.sin(Math.PI/i)*.95),m=(r,i)=>this.P(e+u*f-d*r,t+d*f+u*r,n+i),h=[];for(let e=0;e<=8;e++){let t=-p+e/8*p*2,n=Math.abs(t)/p;h.push(m(t,p*(Math.sqrt(Math.max(0,1-n*n))*.9+(1-n)*.55)))}for(let e=0;e<8;e++)this.tri(m(0,0),h[e],h[e+1],o,V),this.tri(m(0,0),h[e+1],h[e],o,V)}}zakomaras(e,t,n,r,i,a,o){for(let[s,c,l,u]of[[!0,e,t/2,r],[!0,e,-t/2,r],[!1,t,e/2,i],[!1,t,-e/2,i]]){let e=c/u;for(let t=0;t<u;t++){let r=-c/2+(t+.5)*e,i=e/2,u=(e,t)=>s?this.P(e,l*1.004,t):this.P(l*1.004,e,t),d=[];for(let e=0;e<=10;e++){let t=Math.PI-e/10*Math.PI;d.push(u(r+Math.cos(t)*i,n+Math.sin(t)*i*.85))}for(let e=0;e<10;e++)this.tri(u(r,n),d[e],d[e+1],a,V),this.tri(u(r,n),d[e+1],d[e],a,V);let f=s?this.P(r,0,n+i*.5):this.P(0,r,n+i*.5);for(let e=0;e<10;e++)this.tri(d[e],d[e+1],f,o,H),this.tri(d[e+1],d[e],f,o,H)}}}pilasters(e,t,n,r,i,a){for(let[o,s,c,l]of[[!0,e,t/2,r],[!0,e,-t/2,r],[!1,t,e/2,i],[!1,t,-e/2,i]])for(let e=1;e<l;e++){let t=-s/2+e*s/l,r=Math.sign(c),i=Math.abs(c)+.15,u=(e,t)=>o?this.P(e,r*i,t):this.P(r*i,e,t);this.plate(u(t-.5,0),u(t+.5,0),u(t+.5,n),u(t-.5,n),a,V)}}windows(e,t,n,r,i,a,o){for(let[s,c,l,u]of[[!0,e,t/2,n],[!0,e,-t/2,n],[!1,t,e/2,r],[!1,t,-e/2,r]])for(let e=0;e<u;e++){let t=-c/2+(e+.5)*(c/u),n=Math.sign(l),r=Math.abs(l)+.08,d=(e,t)=>s?this.P(e,n*r,t):this.P(n*r,e,t);this.plate(d(t-o,i),d(t+o,i),d(t+o,a-o),d(t-o,a-o),B,H),this.plate(d(t-o*.7,a-o),d(t+o*.7,a-o),d(t,a),d(t,a),B,H)}}clocks(e,t,n){for(let r=0;r<4;r++){let i=r/4*Math.PI*2,a=Math.cos(i),o=Math.sin(i),s=(n,r,i=0)=>this.P(a*(e+.1+i)-o*n,o*(e+.1+i)+a*n,t+r);for(let e=0;e<16;e++){let t=e/16*Math.PI*2,r=(e+1)/16*Math.PI*2;this.tri(s(0,0),s(Math.cos(t)*n,Math.sin(t)*n),s(Math.cos(r)*n,Math.sin(r)*n),Ze,H),this.tri(s(0,0),s(Math.cos(r)*n,Math.sin(r)*n),s(Math.cos(t)*n,Math.sin(t)*n),Ze,H),this.plate(s(Math.cos(t)*n,Math.sin(t)*n,.02),s(Math.cos(r)*n,Math.sin(r)*n,.02),s(Math.cos(r)*n*1.12,Math.sin(r)*n*1.12,.02),s(Math.cos(t)*n*1.12,Math.sin(t)*n*1.12,.02),R,H)}this.plate(s(-.08,0,.05),s(.08,0,.05),s(.08-n*.3,n*.5,.05),s(-.08-n*.3,n*.5,.05),R,H),this.plate(s(-.06,0,.06),s(.06,0,.06),s(.06,-n*.82,.06),s(-.06,-n*.82,.06),R,H)}}geometry(){let e=new g;return e.setAttribute(`position`,new _(this.pos,3)),e.setAttribute(`normal`,new _(this.nor,3)),e.setAttribute(`color`,new _(this.col,3)),e.setAttribute(`aKind`,new _(this.kind,1)),e.computeBoundingSphere(),e}};function tt(e){let t=e/72.5,n=e=>e*t;return{body:[[n(-44.5),n(-35.8),n(-12.8),n(12.8),n(15)],[n(-35.8),n(-13),n(-14),n(14),n(15)],[n(-13),n(13),n(-21.5),n(21.5),n(15)],[n(-13),n(13),n(21.5),n(33.75),n(15)],[n(-13),n(13),n(-33.75),n(-21.5),n(15)],[n(13),n(19.6),n(-14),n(14),n(15)]],apse:{a:n(19.6),r:n(8.6)},arc:{v:n(58.4),r0:n(34.5),r1:n(45.6),rows:[n(36),n(38.6),n(41.2),n(43.8)],t0:.33,t1:1.117},end:{a0:n(39.5),a1:n(49.5),v0:n(37.6),v1:n(63.3)}}}function nt(e){let t=tt(e.l),n=Math.cos(e.yaw),r=Math.sin(e.yaw),i=(t,i)=>({x:e.x+n*t+r*i,z:e.z+r*t-n*i}),a=[];for(let[e,n,r,o]of t.body)a.push([i(e,r),i(n,r),i(n,o),i(e,o)]);a.push([i(t.apse.a,-t.apse.r),i(t.apse.a+t.apse.r,-t.apse.r),i(t.apse.a+t.apse.r,t.apse.r),i(t.apse.a,t.apse.r)]);for(let e of[-1,1]){let n=[],r=t.arc;for(let t=0;t<=12;t++){let a=r.t0+(r.t1-r.t0)*t/12;n.push(i(e*r.r1*Math.sin(a),r.v-r.r1*Math.cos(a)))}for(let t=12;t>=0;t--){let a=r.t0+(r.t1-r.t0)*t/12;n.push(i(e*r.r0*Math.sin(a),r.v-r.r0*Math.cos(a)))}a.push(n);let o=t.end;a.push([i(e*o.a0,o.v0),i(e*o.a1,o.v0),i(e*o.a1,o.v1),i(e*o.a0,o.v1)])}return a}var W=`Облик — реконструкция по общему виду здания XVI–XVII вв.: ярусы, пропорции, узоры и цвета без числа из источника.`,rt=(e,t,n=1)=>(r,i)=>(r+i*n>>1)%2?e:t,it=(e,t)=>(n,r)=>(n+r)%2?e:t,at=(e,t)=>(n,r)=>r%2?e:t,ot=(e,t)=>n=>n%2?e:t,st=[{match:/^Покровский собор/,note:`${W} Девять храмов на общем подклете: в середине шатровый, вокруг четыре больших столпа по сторонам света и четыре малых между ними, у юго-восточного угла — шатровая колокольня; главы разной формы и узора, кирпичные стены с белым камнем. Поперечник и высота — по файлу плана, это тоже допущение.`,build(e,t){let n=t.w/2,r=t.h,i=r*.1;e.lathe(0,0,0,[[n*.86,0],[n*.86,i],[n*.9,i],[n*.9,i+.6],[0,i+.6]],8,F,$e,Math.PI/8),e.arches(0,0,.6,i-.6,n*.86,16,.5,0),e.lathe(0,0,i+.6,[[n*.9,0],[n*.9,1.1],[n*.88,1.1]],16,I,V);let a=i+.6,o=n*.3;e.lathe(0,0,a,[[o,0],[o,r*.36],[o*1.05,r*.36],[o*1.05,r*.37],[o*.95,r*.37],[o*.95,r*.44]],8,e=>e%2?F:Ge,$e),e.windows(o*1.2,o*1.2,1,1,r*.16,r*.28,o*.12),e.kokoshniks(0,0,a+r*.37,o*1.02,8,o*.38),e.kokoshniks(0,0,a+r*.405,o*.92,8,o*.3,L,0),e.tent(0,0,a+r*.44,o*.95,r*.36,8,Ke,I,R);let s=[rt(qe,z),it(R,Ke),rt(Ye,z,2),at(qe,I),ot(Je,I),rt(Ke,Ye),it(qe,Ye),at(z,R)];for(let t=0;t<8;t++){let i=t%2==0,o=t/8*Math.PI*2,c=i?n*.6:n*.56,l=Math.cos(o)*c,u=Math.sin(o)*c,d=i?n*.17:n*.12,f=i?r*.42:r*.3;e.lathe(l,u,a,[[d,0],[d,f*.78],[d*1.06,f*.78],[d*1.06,f*.8],[d*.9,f*.8],[d*.9,f]],i?8:12,e=>e%2?F:Ge,$e),e.windows(d*1.5,d*1.5,1,1,f*.35,f*.6,d*.14),e.kokoshniks(l,u,a+f*.8,d*.92,i?8:6,d*.42),e.onion(l,u,a+f,d*(i?.95:1),d*(i?1.5:1.3),s[t],I)}let c=n*.74,l=n*.74,u=n*.11,d=r*.2;e.box(c-u,c+u,l-u,l+u,0,d,F,$e,null),e.lathe(c,l,d,[[u*1.15,0],[u*1.15,r*.09],[u*1.25,r*.09],[u*1.25,r*.1]],8,I,V),e.arches(c,l,d+.4,d+r*.085,u*1.15,8,.6),e.tent(c,l,d+r*.1,u*1.05,r*.16,8,z,I,R)}},{match:/^Колокольня Ивана Великого/,note:`${W} Столп из восьмериков, сужающихся кверху; два яруса звонов с арками на все восемь сторон; барабан с кокошниками и золочёная глава. Высота — по файлу плана (допущение). Пристройки у столпа не нарисованы: их облика и места в источниках пакета нет.`,build(e,t){let n=t.w/2,r=t.h;e.lathe(0,0,0,[[n,0],[n,r*.37],[n*1.06,r*.37],[n*1.06,r*.385],[n*.95,r*.385]],8,I,V),e.arches(0,0,r*.17,r*.29,n,8,.3),e.lathe(0,0,r*.385,[[n*.95,0],[n*.95,r*.09],[n*1,r*.09],[n*1,r*.1],[n*.8,r*.1]],8,L,V),e.arches(0,0,r*.39,r*.47,n*.95,8,.62),e.lathe(0,0,r*.485,[[n*.8,0],[n*.8,r*.11],[n*.85,r*.11],[n*.85,r*.12],[n*.76,r*.12]],8,I,V),e.arches(0,0,r*.53,r*.59,n*.8,8,.3),e.lathe(0,0,r*.605,[[n*.76,0],[n*.76,r*.08],[n*.8,r*.08],[n*.8,r*.09],[n*.64,r*.09]],8,L,V),e.arches(0,0,r*.61,r*.68,n*.76,8,.62),e.lathe(0,0,r*.695,[[n*.62,0],[n*.62,r*.1],[n*.66,r*.1],[n*.66,r*.108]],16,I,V),e.kokoshniks(0,0,r*.79,n*.64,12,n*.16,L,0),e.helm(0,0,r*.8,n*.52,r*.055,R)}},{match:/^Спасская башня/,note:`${W} Проездная башня под надстройкой XVII в.: белокаменное кружево углов, ярус часов с циферблатом на каждую сторону, восьмерик звона с арками, шатёр. Высота четверика и шатра — по файлу плана (допущение). Бартенев (1912, с. 131) называет её «самой высокой и красивейшей башней Московского Кремля». Четверик белёный, как и стены Кремля в 1812 г. (С. П. Бартенев, 1912, с. 57, 107—108); надстройка кирпично-красная со светлыми деталями — по описанию картины Ф. Алексеева «Красная площадь в Москве» (1801), с изображением не сверено; кирпич в местах, где побелка сошла, — реконструкция.`,build(e,t){let n=t.w/2,r=t.height,i=t.tent;e.box(-n,n,-n,n,0,r,F,U,null),e.box(-n-.15,n+.15,-n-.15,n+.15,r*.46,r*.48,I,V),e.box(-n-.4,n+.4,-n-.4,n+.4,r-1.2,r,I,V);let a=n*.8,o=n*.68;e.box(-a,a,-a,a,r,r+i*.17,F,$e,null),e.arches(0,0,r+i*.03,r+i*.15,a*1.414,4,.36,Math.PI/4);for(let[t,n]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.tent(t*a*.9,n*a*.9,r+i*.17,.9,i*.14,4,I,I,R,Math.PI/4,!1);e.box(-o,o,-o,o,r+i*.17,r+i*.35,F,$e,null),e.box(-o-.3,o+.3,-o-.3,o+.3,r+i*.33,r+i*.35,I,V),e.clocks(o,r+i*.26,o*.62),e.lathe(0,0,r+i*.35,[[o*.98,0],[o*.98,i*.15],[o*1.05,i*.15],[o*1.05,i*.165]],8,F,$e),e.arches(0,0,r+i*.36,r+i*.48,o*.98,8,.55),e.tent(0,0,r+i*.515,o*.95,i*.43,8,Ke,I,null),e.finial(0,0,r+i*.94,1.6)}},{match:/^Никольская башня/,note:`${W} Бартенев (1912, с. 173): высокая надстройка — XIX в.; верх взорван в 1812 г. Какой верх стоял в сентябре 1812 г., пакет не говорит: восьмерик и шатёр здесь — реконструкция. Белёная, как и стены Кремля в 1812 г. (С. П. Бартенев, 1912, с. 57, 107—108); кирпич в местах, где побелка сошла, — реконструкция.`,build(e,t){let n=t.w/2,r=t.height,i=t.tent;e.box(-n,n,-n,n,0,r,F,U,null),e.box(-n-.4,n+.4,-n-.4,n+.4,r-1.2,r,I,V);for(let[t,a]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.tent(t*n*.9,a*n*.9,r,.8,i*.22,8,I,I,null,0,!1);e.lathe(0,0,r,[[n*.78,0],[n*.78,i*.2],[n*.84,i*.2],[n*.84,i*.22]],8,F,U),e.arches(0,0,r+i*.03,r+i*.18,n*.78,8,.5),e.tent(0,0,r+i*.22,n*.72,i*.72,8,z,I,null),e.finial(0,0,r+i*.93,1.4)}},{match:/^Троицкая башня/,note:`${W} Проездная башня: четверик, над ним уступами ярусы с белокаменными башенками по углам, восьмерик звона и шатёр. Высоты — по файлу плана (допущение). Белёная, как и стены Кремля в 1812 г. (С. П. Бартенев, 1912, с. 57, 107—108); кирпич в местах, где побелка сошла, — реконструкция.`,build(e,t){let n=t.w/2,r=t.height,i=t.tent;e.box(-n,n,-n,n,0,r,F,U,null),e.box(-n-.4,n+.4,-n-.4,n+.4,r-1.2,r,I,V);let a=n*.82,o=n*.66;e.box(-a,a,-a,a,r,r+i*.14,F,U,null);for(let[t,n]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.tent(t*a*.9,n*a*.9,r+i*.14,.9,i*.13,4,I,I,R,Math.PI/4,!1);e.box(-o,o,-o,o,r+i*.14,r+i*.3,F,U,null),e.arches(0,0,r+i*.17,r+i*.27,o*1.414,4,.34,Math.PI/4),e.lathe(0,0,r+i*.3,[[o*.95,0],[o*.95,i*.14],[o*1.02,i*.14],[o*1.02,i*.155]],8,F,U),e.arches(0,0,r+i*.31,r+i*.42,o*.95,8,.55),e.tent(0,0,r+i*.455,o*.92,i*.48,8,Ke,I,null),e.finial(0,0,r+i*.93,1.5)}},{match:/^Боровицкая башня/,note:`${W} Башня уступами: три четверика, уменьшающиеся кверху, восьмерик и шатёр. Высоты — по файлу плана (допущение). Белёная, как и стены Кремля в 1812 г. (С. П. Бартенев, 1912, с. 57, 107—108); кирпич в местах, где побелка сошла, — реконструкция.`,build(e,t){let n=t.w/2,r=t.height,i=t.tent;e.box(-n,n,-n,n,0,r*.62,F,U,null),e.box(-n-.3,n+.3,-n-.3,n+.3,r*.6,r*.62,I,V),e.box(-n*.8,n*.8,-n*.8,n*.8,r*.62,r*.84,F,U,null),e.box(-n*.8-.3,n*.8+.3,-n*.8-.3,n*.8+.3,r*.82,r*.84,I,V),e.box(-n*.62,n*.62,-n*.62,n*.62,r*.84,r*1.04,F,U,null),e.box(-n*.62-.3,n*.62+.3,-n*.62-.3,n*.62+.3,r*1.02,r*1.04,I,V),e.lathe(0,0,r*1.04,[[n*.5,0],[n*.5,i*.16],[n*.55,i*.16],[n*.55,i*.17]],8,F,U),e.arches(0,0,r*1.04+i*.02,r*1.04+i*.14,n*.5,8,.5),e.tent(0,0,r*1.04+i*.17,n*.48,i*.6,8,z,I,null),e.finial(0,0,r*1.04+i*.75,1.2)}},{match:/^Водовзводная башня/,note:`${W} Круглая угловая башня у реки: цилиндр с белокаменным поясом, над машикулями — ярус с арками, шатёр и дозорная вышка. Высоты — по файлу плана (допущение). Белёная, как и стены Кремля в 1812 г. (С. П. Бартенев, 1912, с. 57, 107—108); кирпич в местах, где побелка сошла, — реконструкция.`,build(e,t){let n=t.height,r=t.tent;e.lathe(0,0,0,[[6.48,0],[6,n*.25],[6,n*.88],[6*1.12,n*.94],[6*1.12,n],[4.92,n]],24,(e,t)=>t===3||t===4?I:F,U),e.lathe(0,0,n*.48,[[6*1.01,0],[6*1.01,.5]],24,I,V),e.lathe(0,0,n,[[6*.8,0],[6*.8,r*.2],[5.16,r*.2],[5.16,r*.22]],16,F,U),e.arches(0,0,n+r*.03,n+r*.18,6*.8,12,.5),e.tent(0,0,n+r*.22,4.68,r*.52,16,z,I,null);let i=n+r*.72;e.lathe(0,0,i,[[6*.2,0],[6*.2,r*.1],[1.56,r*.1],[.12,r*.2],[0,r*.2]],8,(e,t)=>t===0?F:z,U),e.arches(0,0,i+.3,i+r*.09,6*.2,8,.6),e.finial(0,0,i+r*.19,1.1)}},{match:/^Успенский собор/,note:`${W} Белокаменный куб, фасады разделены лопатками на прясла, поверху — закомары; пояс аркатуры, узкие окна, апсиды с востока; пять золочёных шлемовидных глав на высоких барабанах. Бартенев (1912, с. 173): собор возобновлён и освящён 30 августа 1813 г. — здесь вид до разорения 1812 г.`,build(e,t){let n=t.l,r=t.w,i=t.h;e.box(-n/2,n/2,-r/2,r/2,0,i,I,V,[.5,.55,.52]),e.pilasters(n,r,i,4,3,L),e.box(-n/2-.2,n/2+.2,-r/2-.2,r/2+.2,i*.48,i*.52,L,V),e.windows(n,r,4,3,i*.56,i*.8,.45),e.zakomaras(n,r,i,4,3,I,[.55,.6,.56]);for(let t=0;t<5;t++){let a=(t-2)*r*.17;e.lathe(n/2,a,0,[[r*.075,0],[r*.075,i*.5],[r*.05,i*.55],[0,i*.58]],12,I,V,0)}e.helm(0,0,i+r*.08,r*.15,i*.5,R);for(let[t,a]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.helm(t*n*.26,a*r*.27,i+r*.05,r*.115,i*.42,R)}},{match:/^Архангельский собор/,note:`${W} Собор в два яруса с карнизом посредине, лопатки-пилястры, закомары-раковины поверху; пять глав: средняя золочёная, угловые серебристые (цвета — реконструкция). Лабом (1814, с. 207): «церковь Святого Михаила, назначенная для погребения государей».`,build(e,t){let n=t.l,r=t.w,i=t.h;e.box(-n/2,n/2,-r/2,r/2,0,i,I,V,[.5,.55,.52]),e.pilasters(n,r,i,5,3,L),e.box(-n/2-.45,n/2+.45,-r/2-.45,r/2+.45,i*.5,i*.56,L,V),e.windows(n,r,5,3,i*.18,i*.4,.55),e.windows(n,r,5,3,i*.64,i*.84,.45),e.zakomaras(n,r,i,5,3,L,[.55,.58,.55]),e.lathe(n/2,0,0,[[r*.2,0],[r*.2,i*.7],[r*.14,i*.8],[0,i*.84]],14,I,V,0),e.helm(0,0,i+r*.08,r*.16,i*.55,R);for(let[t,a]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.helm(t*n*.27,a*r*.28,i+r*.05,r*.11,i*.45,Xe)}},{match:/^Храм у дворца/,note:`${W} Знак у дворца на плане не подписан. Облик дан как у Благовещенского собора, стоявшего у дворца, — по положению знака, это допущение редакции: галереи вокруг, ярусы кокошников, девять золочёных глав.`,build(e,t){let n=t.l,r=t.w,i=t.h;e.box(-n/2-2.6,n/2+2.6,-r/2-2.6,r/2+2.6,0,i*.36,I,V,[.5,.55,.52]),e.windows(n+5.2,r+5.2,5,4,i*.12,i*.3,.6),e.box(-n/2,n/2,-r/2,r/2,0,i*.82,I,V,[.5,.55,.52]),e.windows(n,r,3,3,i*.46,i*.7,.35),e.zakomaras(n,r,i*.82,3,3,L,[.62,.55,.32]),e.kokoshniks(0,0,i*.95,r*.3,8,r*.1,I,0),e.helm(0,0,i,r*.14,i*.4,R);for(let[t,a]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.helm(t*n*.25,a*r*.25,i*.9,r*.09,i*.34,R);for(let[t,a]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.onion(t*(n/2+1.6),a*(r/2+1.6),i*.36,r*.06,i*.18,R)}},{match:/^Петропавловский собор/,note:`${W.replace(`XVI–XVII`,`XVIII`)} Модель для Петербурга: зал с лопатками и окнами, купол на барабане над восточной частью, с запада — колокольня ярусами под золочёным шпилем. Место и размеры — по плану, который кладёт агент городов; без них — пропорции редакции.`,build(e,t){let n=t.l>30?t.l:60,r=t.w>20?t.w:27,i=t.h>12?t.h:20,a=[.9,.78,.56];e.box(-n/2,n/2,-r/2,r/2,0,i,a,V,z),e.pilasters(n,r,i,7,3,I),e.windows(n,r,7,3,i*.25,i*.8,.9),e.box(-n/2-.4,n/2+.4,-r/2-.4,r/2+.4,i-1.2,i,I,V,z),e.lathe(n*.22,0,i,[[r*.2,0],[r*.2,i*.5],[r*.22,i*.5],[r*.22,i*.55]],16,a,V),e.lathe(n*.22,0,i*1.55,[[r*.21,0],[r*.2,r*.1],[r*.13,r*.2],[r*.04,r*.26],[0,r*.27]],16,z,H),e.lathe(n*.22,0,i*1.55+r*.26,[[r*.05,0],[r*.05,r*.12],[r*.08,r*.18],[0,r*.32]],12,R,H);let o=-n/2-r*.25,s=r*.42;e.box(o-s,o+s,-s,s,0,i*1.5,a,V,null),e.pilasters(s*2,s*2,i*1.5,3,3,I),e.box(o-s*.8,o+s*.8,-s*.8,s*.8,i*1.5,i*2.2,a,V,null),e.arches(o,0,i*1.6,i*2.1,s*.8*1.414,4,.4,Math.PI/4),e.box(o-s*.62,o+s*.62,-s*.62,s*.62,i*2.2,i*2.8,a,V,null),e.arches(o,0,i*2.28,i*2.72,s*.62*1.414,4,.4,Math.PI/4),e.lathe(o,0,i*2.8,[[s*.56,0],[s*.56,i*.25],[s*.4,i*.45],[s*.18,i*.55]],8,R,H),e.lathe(o,0,i*3.35,[[s*.18,0],[s*.06,i*1.6],[s*.02,i*2.2],[0,i*2.25]],8,R,H),e.finial(o,0,i*5.55,1.3)}},{match:/^Адмиралтейство/,note:`${W.replace(`XVI–XVII`,`XVIII — начала XIX`)} Модель для Петербурга: башня над аркой проезда, ярус колоннады, купол и золочёный шпиль; по сторонам — корпуса. Место и размеры — по плану, который кладёт агент городов; без них — пропорции редакции.`,build(e,t){let n=t.l>30?t.l:0,r=t.h>12?t.h:16,i=[.93,.83,.55];n>0&&(e.box(-n/2,n/2,-8,8,0,r,i,V,Qe),e.windows(n,16,Math.max(3,Math.round(n/9)),2,r*.2,r*.75,.8));let a=12.5,o=r*1.35;e.box(-12.5,a,-12.5,a,0,o,i,V,null),e.box(-12.9,12.9,-12.9,12.9,o-1.4,o,I,V),e.arches(0,0,.2,o*.62,a*1.414,4,.55,Math.PI/4);let s=a*.78;e.box(-9.75*.8,s*.8,-9.75*.8,s*.8,o,o+9,i,V,null);for(let t=0;t<28;t++){let n=Math.floor(t/7),r=-9.75+(t%7+.5)*(2*s/7),i=n===0?r:n===1?s:n===2?-r:-9.75,a=n===0?-9.75:n===1?r:n===2?s:-r;e.lathe(i,a,o,[[.45,0],[.42,8.2],[.6,8.4],[.6,9]],8,I,V)}e.box(-10.35,10.35,-10.35,10.35,o+9,o+11,I,V),e.lathe(0,0,o+11,[[s*.62,0],[s*.6,2.2],[s*.4,4.6],[s*.16,6]],16,R,H),e.lathe(0,0,o+17,[[s*.16,0],[s*.05,22],[s*.015,30],[0,31]],8,R,H),e.finial(0,0,o+47,1.2)}},{match:/^Казанский собор/,note:`План собора, четыре ряда колонн полукруглой колоннады к Невскому с павильонами на концах, портики и их фронтоны — по плану и северному фасаду в книге A. B. Granville (1828); длина креста 34 сажени и высота с крестом 33 сажени 8 вершков — по И. Пушкарёву (1839, с. 171, 174), колонны в 35 футов — по Гранвиллу (с. 186). Стены и колонны из пудожского камня, жёлто-серого, — по Пушкарёву. Барабан, купол, фонарь и крест — в пропорциях гравюры Гранвилла, вытянутых до высоты Пушкарёва (на гравюре они ниже); окна, балюстрада и цвет кровли — реконструкция.`,build(e,t){let n=tt(t.l>30?t.l:72.5),r=(t.l>30?t.l:72.5)/72.5,i=[.8,.75,.62],a=[.86,.82,.7],o=[.44,.47,.48],s=[.66,.69,.71],c=[.58,.61,.64],l=(t,n,r)=>e.P(t,-n,r),u=1.3*r,d=10.67*r,f=u+d,p=15*r,m=17.5*r,h=(t,n)=>{let i=.6*r;e.lathe(t,-n,u,[[i*1.2,0],[i*1.2,.45*r],[i,.6*r],[i*.86,d-1.2*r],[i*.95,d-1.1*r],[i*1.3,d],[0,d]],8,a,V)};for(let[t,a,o,s]of n.body)e.box(t-.8*r,a+.8*r,-(s+.8*r),-(o-.8*r),0,u,i,V);let g=[n.body[1],n.body[2],n.body[5]].map(([e,t,n,r])=>[e,t,n,r]);for(let[t,n,s,c]of g)e.box(t,n,-c,-s,u,p,i,V,null),e.box(t-.35*r,n+.35*r,-(c+.35*r),-(s-.35*r),p-1.1*r,p,a,V,null),e.box(t+.3*r,n-.3*r,-(c-.3*r),-(s+.3*r),p,m,i,V,o);for(let[t,n,i,a]of g)for(let[o,s,c,u]of[[t,n,a,1],[t,n,i,-1]]){let t=s-o,n=Math.max(1,Math.floor(t/(6*r)));for(let i=0;i<n;i++){let a=o+(i+.5)*t/n,s=c+u*.08*r,d=.9*r;e.plate(l(a-d,s,4.2*r),l(a+d,s,4.2*r),l(a+d,s,10.4*r),l(a-d,s,10.4*r),B,H)}}e.lathe(n.apse.a,0,u,[[n.apse.r,0],[n.apse.r,p-u],[n.apse.r*.96,p-u],[n.apse.r*.8,p-u+1.6*r],[n.apse.r*.45,p-u+3*r],[0,p-u+3.4*r]],16,i,V);let _=(t,n,i,s,c)=>{let u=(e,t,n)=>c?l(e,t,n):l(t,e,n),d=(t,n,r,i,a,o,s,l)=>{c?e.box(t,n,-i,-r,a,o,s,V,l):e.box(r,i,-n,-t,a,o,s,V,l)},m=t,g=n,_=Math.sign(g-m),v=s-i;for(let e of[.9*r,3.6*r])for(let t=0;t<6;t++){let n=i+v*(.07+.86*t/5),r=m+_*e;c?h(r,n):h(n,r)}d(Math.min(m,g),Math.max(m,g),i,s,f,p,a,null);let y=p+4.5*r,b=(i+s)/2,x=u(m,i,p),S=u(m,s,p),C=u(m,b,y),w=u(g,i,p),T=u(g,s,p),E=u(g,b,y);e.plate(x,S,C,C,a,V),e.plate(w,T,E,E,a,V),e.plate(x,C,E,w,o,H),e.plate(C,S,T,E,o,H)};_(n.body[0][0],n.body[0][1],n.body[0][2],n.body[0][3],!0),_(n.body[3][3],n.body[3][2],n.body[3][0],n.body[3][1],!1),_(n.body[4][2],n.body[4][3],n.body[4][0],n.body[4][1],!1),e.box(-13*r,13*r,-14*r,14*r,u,20.5*r,i,V,o),e.lathe(0,0,20.5*r,[[11.6*r,0],[11.6*r,1.5*r],[10.4*r,1.5*r],[10.4*r,2.8*r],[9.4*r,2.8*r],[9.4*r,4.1*r]],32,i,V);let v=24.6*r,y=36.1*r,b=8.3*r;e.lathe(0,0,v,[[b,0],[b,y-v]],16,i,V,0);for(let t=0;t<16;t++){let n=t/16*Math.PI*2,i=Math.cos(n),o=Math.sin(n),s=(t+.5)/16*Math.PI*2,c=Math.cos(s),l=Math.sin(s),u=b+.12*r,d=b*Math.cos(Math.PI/16)+.06*r,f=.42*r,p=.75*r,m=(t,n)=>e.P(i*u-o*t,o*u+i*t,v+n);e.plate(m(-f,0),m(f,0),m(f,y-v),m(-f,y-v),a,V);let h=(t,n)=>e.P(c*d-l*t,l*d+c*t,v+n);e.plate(h(-p,2.4*r),h(p,2.4*r),h(p,8.4*r),h(-p,8.4*r),B,H)}e.lathe(0,0,y,[[b*1.07,0],[b*1.07,1.5*r],[b*1.03,1.5*r],[b*1.03,5.1*r],[b*.99,5.1*r],[b*.99,7.6*r]],32,a,V);let x=y+7.6*r,S=b*.99;e.lathe(0,0,x,[[S,0],[S*.99,1.9*r],[S*.94,3.8*r],[S*.85,5.6*r],[S*.7,7.3*r],[S*.5,8.8*r],[S*.3,9.9*r],[1.6*r,10.4*r],[1.6*r,10.5*r]],32,e=>e%2?s:c,H);let C=x+10.5*r;e.lathe(0,0,C,[[1.6*r,0],[1.6*r,4.9*r],[1.85*r,4.9*r],[1.3*r,6.2*r],[.32*r,7.7*r],[0,7.8*r]],12,s,H),e.arches(0,0,C+.6*r,C+4.4*r,1.62*r,8,.5),e.lathe(0,0,C+7.7*r,[[.2*r,0],[.7*r,.4*r],[.82*r,.85*r],[.62*r,1.35*r],[.18*r,1.6*r],[0,1.62*r]],12,R,H),e.cross(0,0,C+9.3*r,(70.8*r-(C+9.3*r))/1.5);let w=n.arc,T=(e,t,n,r)=>l(e*t*Math.sin(n),w.v-t*Math.cos(n),r),E=(t,n,r,i,a,o,s)=>{for(let c=0;c<16;c++){let l=w.t0+(w.t1-w.t0)*c/16,u=w.t0+(w.t1-w.t0)*(c+1)/16;for(let s of[n,r])e.plate(T(t,s,l,i),T(t,s,u,i),T(t,s,u,a),T(t,s,l,a),o,V);s&&(e.plate(T(t,n,l,a),T(t,r,l,a),T(t,r,u,a),T(t,n,u,a),o,V),e.plate(T(t,n,l,i),T(t,r,l,i),T(t,r,u,i),T(t,n,u,i),o,V))}for(let s of[w.t0,w.t1])e.plate(T(t,n,s,i),T(t,r,s,i),T(t,r,s,a),T(t,n,s,a),o,V)};for(let t of[-1,1]){E(t,w.r0,w.r1,0,u,i,!0);for(let e of w.rows)for(let n=0;n<12;n++){let r=w.t0+.035+(w.t1-w.t0-.07)*n/11;h(t*e*Math.sin(r),w.v-e*Math.cos(r))}E(t,w.r0+.6*r,w.r1-.6*r,f,p,a,!0),E(t,w.r0+.6*r,w.r0+1.1*r,p,p+1.6*r,a,!0),E(t,w.r1-1.1*r,w.r1-.6*r,p,p+1.6*r,a,!0);let s=n.end,c=t>0?s.a0:-s.a1,d=t>0?s.a1:-s.a0;e.box(c-.6*r,d+.6*r,-(s.v1+.6*r),-(s.v0-.6*r),0,u,i,V),e.box(c,d,-s.v1,-s.v0,u,p,i,V,null),e.box(c+.4*r,d-.4*r,-(s.v1-.4*r),-(s.v0+.4*r),p,19.5*r,a,V,o);let m=t*w.r0*Math.sin(w.t1),g=t*w.r1*Math.sin(w.t1),_=w.v-w.r0*Math.cos(w.t1);e.box(Math.min(m,g,t*s.a0),Math.max(m,g,t*s.a0),-(_+4*r),-(s.v0-.5*r),u,p,i,V,o);for(let e of[.12,.3,.7,.88])h(c+(d-c)*e,s.v1+1.1*r);e.box(c,d,-(s.v1+1.7*r),-s.v1,f,p,a,V,o),e.plate(l(c+(d-c)*.4,s.v1+.05*r,u),l(c+(d-c)*.6,s.v1+.05*r,u),l(c+(d-c)*.6,s.v1+.05*r,f-1*r),l(c+(d-c)*.4,s.v1+.05*r,f-1*r),B,H)}}},{match:/^Стройка Исаакиевского собора/,note:`Забор вокруг работ, «почти доходивший до угла позднейшего здания синода», и дрова за ним — по А. Е. Преснякову (1926, с. 117–118) и М. А. Корфу (1857, с. 208); очертание забора — по плану 1776 г. и этим словам. Высота забора, кладка фундамента над землёй, подъёмные мачты, груды камня и сараи мастеров — реконструкция: как выглядели работы в декабре 1825 г., источники пакета не говорят.`,build(e,t){let n=t.poly??[];if(n.length<3)return;let r=[.36,.3,.23],i=[.42,.35,.27],a=[.27,.22,.17],o=[.5,.42,.4],s=[.58,.5,.47],c=[.46,.34,.22],l=[.72,.6,.44],u=(t,n,r)=>e.P(t,n,r);for(let t=0;t<n.length;t++){let o=n[t],s=n[(t+1)%n.length],c=Math.hypot(s.a-o.a,s.b-o.b),l=(s.a-o.a)/c,d=(s.b-o.b)/c,f=Math.max(1,Math.round(c/1.5));for(let n=0;n<f;n++){let s=n/f*c,p=(n+1)/f*c,m=3.2-.25*Math.abs(Math.sin(t*7.1+n*1.37));if(e.plate(u(o.a+l*s,o.b+d*s,-.2),u(o.a+l*p,o.b+d*p,-.2),u(o.a+l*p,o.b+d*p,m),u(o.a+l*s,o.b+d*s,m),n%3?r:i,V),n%2==0){let t=o.a+l*s,n=o.b+d*s;e.box(t-.12,t+.12,n-.12,n+.12,-.2,3.5,a,V)}}}let d=0,f=0;for(let e=0;e<n.length;e++){let t=n[e],r=n[(e+1)%n.length],i=Math.hypot(r.a-t.a,r.b-t.b);i>d&&(d=i,f=e)}let p=n[f],m=n[(f+1)%n.length],h=(m.a-p.a)/d,g=(m.b-p.b)/d,_=0,v=0;for(let e of n)_+=e.a,v+=e.b;_/=n.length,v/=n.length;let y=Math.sign((_-p.a)*-g+(v-p.b)*h)||1,b=-g*y,x=h*y,S=(e,t)=>[p.a+h*e+b*t,p.b+g*e+x*t],C=(t,n,r,i,a,o,s)=>{let c=[S(t,r),S(n,r),S(n,i),S(t,i)],l=c.map(([e,t])=>u(e,t,a)),d=c.map(([e,t])=>u(e,t,o));for(let t=0;t<4;t++)e.plate(l[t],l[(t+1)%4],d[(t+1)%4],d[t],s,V);e.plate(d[0],d[1],d[2],d[3],s,V)};for(let e=0;e<7;e++){let t=d*(.12+e*.11);C(t,t+9,3.5,5.2,-.1,1.9+.3*Math.sin(e*2.3),c),C(t+.1,t+8.9,3.45,3.5,0,1.8,l)}let w=Math.max(...n.map(e=>(e.a-p.a)*b+(e.b-p.b)*x)),T=d/2,E=Math.max(34,w/2+4),D=Math.min(30,E-12,d/2-14),O=4.5,k=(e,t,n,r,i)=>{C(T+e,T+t,E+n,E+r,-.1,i*.55,o),C(T+e+.5,T+t-.5,E+n+.5,E+r-.5,i*.55,i,s)};k(-D,D,-D,-D+O,2.6),k(-D,D,D-O,D,2.2),k(-D,-D+O,-D+O,D-O,2.4),k(D-O,D,-D+O,D-O,2),k(-2.2,2.2,-D+O,D-O,1.4),k(-D+O,D-O,-2.2,2.2,1.2);for(let[e,t,n,r,i]of[[-12,12,-D-14,-D,1.6],[-12,12,D,D+12,1.1],[-D-12,-D,-12,12,1.3],[D,D+12,-12,12,1]])k(e,e+3.5,n,r,i),k(t-3.5,t,n,r,i);for(let[e,t]of[[-D+2,-D-3],[D-2,-D-3]])C(T+e-.25,T+e+.25,E+t-.25,E+t+.25,-.1,12.5,a),C(T+e-.15,T+e+.15,E+t-6,E+t+.6,11.6,12.1,a),C(T+e-1.4,T+e+1.4,E+t-1.4,E+t+1.4,-.1,.5,i);let A=(e,t)=>{let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++)n[i].b>t!=n[a].b>t&&e<(n[a].a-n[i].a)*(t-n[i].b)/(n[a].b-n[i].b)+n[i].a&&(r=!r);return r},j=0;for(let e=6;e<d-6;e+=7)for(let t=8;t<w-6;t+=7){j++;let n=Math.abs(Math.sin(j*12.9898)*43758.5453)%1,r=Math.abs(Math.sin(j*78.233)*12345.678)%1,i=e-T,a=t-E;if(n<.45||Math.max(Math.abs(i),Math.abs(a))<D+16||t<7)continue;let[c,l]=S(e,t);if(!A(c,l))continue;let u=2+Math.floor(r*3);for(let n=0;n<u;n++)for(let r=0;r<3-(n>>1);r++){let i=(r-1)*1.3;C(e+i-1.1,e+i+1.1,t-.6+n*.2,t+.6+n*.2,n*1.1-.1,n*1.1+1,(n+r+j)%3?o:s)}}let M=Math.max(E+D+14,w-16);for(let t of[d*.2,d*.62]){C(t,t+18,M+1,M+8,-.1,3.6,i);let n=S(t,M+1),r=S(t+18,M+1),o=S(t+18,M+8),s=S(t,M+8),c=S(t,M+4.5),l=S(t+18,M+4.5);e.plate(u(n[0],n[1],3.6),u(r[0],r[1],3.6),u(l[0],l[1],5.4),u(c[0],c[1],5.4),a,V),e.plate(u(s[0],s[1],3.6),u(o[0],o[1],3.6),u(l[0],l[1],5.4),u(c[0],c[1],5.4),a,V)}}},{match:/^Склад камня для стройки собора/,note:`Склад камня «на углу Адмиралтейского бульвара и Невы», до которого от памятника Петру I было «шагов пятьдесят», — по А. Е. Преснякову (1926, с. 118) и М. А. Корфу (1857, с. 208). Очертание склада, высота груд и вид блоков — реконструкция.`,build(e,t){let n=t.poly??[];if(n.length<3)return;let r=[.52,.44,.42],i=[.6,.53,.5],a=[.55,.55,.53],o=(e,t)=>{let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++)n[i].b>t!=n[a].b>t&&e<(n[a].a-n[i].a)*(t-n[i].b)/(n[a].b-n[i].b)+n[i].a&&(r=!r);return r},s=1/0,c=-1/0,l=1/0,u=-1/0;for(let e of n)s=Math.min(s,e.a),c=Math.max(c,e.a),l=Math.min(l,e.b),u=Math.max(u,e.b);let d=0;for(let t=s+3;t<c-2;t+=6)for(let n=l+3;n<u-2;n+=6){d++;let s=Math.abs(Math.sin(d*12.9898+t)*43758.5453)%1,c=Math.abs(Math.sin(d*78.233+n)*12345.678)%1;if(!o(t,n)||s<.18)continue;let l=2+Math.floor(c*3);for(let o=0;o<l;o++)for(let c=0;c<3-(o>>1);c++){let l=(s-.5)*.6+o*.4,u=Math.cos(l),f=Math.sin(l),p=t+(c-1)*1.25*u,m=n+(c-1)*1.25*f,h=[[-1.1,-.55],[1.1,-.55],[1.1,.55],[-1.1,.55]].map(([e,t])=>[p+e*u-t*f,m+e*f+t*u]),g=h.map(([t,n])=>e.P(t,n,o*1.1-.1)),_=h.map(([t,n])=>e.P(t,n,o*1.1+1.05)),v=(o+c+d)%3==0?i:(o+c)%4==1?a:r;for(let t=0;t<4;t++)e.plate(g[t],g[(t+1)%4],_[(t+1)%4],_[t],v,V);e.plate(_[0],_[1],_[2],_[3],v,V)}}}}];function ct(e){return st.find(t=>t.match.test(e))??null}function lt(e){return ct(e)!==null}function ut(e){return ct(e)?.note??null}function dt(e){return/^Казанский собор/.test(e.name)?nt(e):e.poly&&e.poly.length>=3&&ct(e.name)?[e.poly]:null}function ft(e,t){let n=new et,r=[];for(let i of t.buildings){let t=ct(i.name);if(!t)continue;n.at(i.x,i.z,e.heightAt(i.x,i.z)-.6,i.yaw);let a=Math.cos(i.yaw),o=Math.sin(i.yaw),s=i.poly?.map(e=>({a:a*(e.x-i.x)+o*(e.z-i.z),b:-o*(e.x-i.x)+a*(e.z-i.z)}));t.build(n,{w:i.w,l:i.l,h:i.h,height:0,tent:0,...s?{poly:s}:{}}),r.push(i.name)}for(let i of t.towers){let t=ct(i.name);t&&(n.at(i.x,i.z,e.heightAt(i.x,i.z)-1.5,0),t.build(n,{w:i.gate?17:(i.shape,12),l:0,h:0,height:i.height,tent:i.tent??0}),r.push(i.name))}return r.length?{geometry:n.geometry(),names:r}:null}var pt=13942167,mt=10048835,ht=4666153,gt={radius:2.3,spring:6.6,half:5.5,front:8.5},_t=e=>e.towers.find(e=>e.gate&&e.name.startsWith(`Днепровская`)),vt={start:6,end:24,west:9.2,join:35,finish:39},yt=e=>{let{start:t,end:n,west:r}=vt;return`(.023*min(${e},0.) + ${r.toFixed(2)}*smoothstep(${t}.,${n}.,${e}))`};function bt(e,t,n){let r=_t(n);if(!r)return;for(let e of n.towers){if(e.tent!=null)continue;let n=e.shape===`round`,r=n?14.15:12.18;t.at(e.x,e.z),t.put(n?`post`:`box`,ht,0,e.height-1.74,0,r,.62,r,0,0,`timber`),t.put(n?`post`:`box`,10650985,0,e.height-2.16,0,r-.39,.28,r-.39,0,0,`limestone`)}let i=n.walls[0];if(i?.pts.length){let e=i.pts[0],n=i.pts[i.pts.length-1];e.x===n.x&&e.z===n.z&&(t.at(e.x,e.z),t.box(mt,0,i.height/2-.55,0,i.thickness,i.height+1,i.thickness,0,`ashlar`))}t.at(r.x,r.z);let a=r.height-1.5,o=(e,n,r,i,a)=>{for(let o=0;o<19;o++){let s=(o+.5)*Math.PI/19;t.box(o%3?pt:12560006,e+i*Math.cos(s),n+i*Math.sin(s),r,o===9?a*1.44:a,i*.171,.54,s,`limestone`)}};for(let e of[-1,1]){t.box(mt,4.06*e,4.82,-7,3.32,11.62,3.05,0,`ashlar`),t.box(9796967,4.15*e,.22,-7.1,3.42,2.26,3.27,0,`ashlar`),t.box(pt,2.55*e,3.17,-8.66,.66,6.89,.72,0,`ashlar`);for(let n of[1.2,6.57])t.box(pt,2.65*e,n,-8.72,1.16,.38,.91);t.box(11761753,5.1*e,a-7.84,-5.48,.68,13.95,.47,0,`ashlar`)}for(let e=-9;e<=9;e++){let n=e*.24,r=gt.spring+Math.sqrt(gt.radius**2-Math.max(0,Math.abs(n)-.12)**2);t.box(mt,n,(10.6+r)/2,-6.98,.24,10.6-r,3.06)}o(0,6.6,-8.67,2.55,.69),t.box(pt,0,10.66,-7.07,11.94,.49,3.93,0,`limestone`);for(let e of[13.4,a-1.56])t.box(pt,0,e,0,11.65,.42,11.65,0,`limestone`);for(let e of[-3.18,0,3.18]){t.box(3483687,e,18.63,-5.55,1.83,4.86,.22),t.put(`post`,3483687,e,21,-5.55,1.84,.21,1.84,0,Math.PI/2),t.box(3686473,e,18.6,-5.67,1.48,4.43,.09,0,`glass`);for(let n of[-1,1])t.box(pt,e+n,18.54,-5.63,.27,5.04,.45);t.box(pt,e,16,-5.71,2.55,.32,.71),o(e,21,-5.66,.99,.32)}for(let e=-8;e<=8;e++)t.box(ht,e*.67,a-.88,-5.75,.29,.74,.85,0,`timber`);let s=new Map;return e.traverse(e=>{if(!(`material`in e))return;let t=e.material;if(!t?.uniforms?.uCityOn||s.has(t))return;let n=t.uniforms.uLane?.value;s.set(t,{fragment:t.fragmentShader,vertex:t.vertexShader,lane:n?.clone()}),n?(n.set(r.x,r.z-103,r.z+vt.finish,3.6),t.vertexShader=Ve(yt(`(xz.y - (${r.z.toFixed(3)}))`)),t.needsUpdate=!0):(t.fragmentShader=t.fragmentShader.replace(`vec3 m = texture(uCity, cuv).rgb;`,`
 vec3 m = texture(uCity, cuv).rgb;
 vec2 q = p - vec2(${r.x.toFixed(3)},${r.z.toFixed(3)});
 float track = abs(q.x+${yt(`q.y`)}+.36*(patchTone-.5)+.11*grit);
 float path = (1.-smoothstep(2.5,3.85,track+grit*1.34))
 * smoothstep(-103.,-83.,q.y)*(1.-smoothstep(${vt.join}.,${vt.finish}.,q.y));
 float rut = (1.-smoothstep(.045,.18,abs(track-.73)))*path*closeUp;
 float wear = smoothstep(1.48,2.89,track+.92*grit);
 m.rb = mix(m.rb,vec2(.88+.31*grit-.36*wear-.23*rut,0.),path);`).replace(`vec3 earth =`,`cob *= 1.-.24*rut; vec3 earth = (1.-.24*rut)*`),t.needsUpdate=!0)}),()=>s.forEach(({fragment:e,vertex:t,lane:n},r)=>{n&&r.uniforms.uLane.value.copy(n),r.fragmentShader=e,r.vertexShader=t,r.needsUpdate=!0})}var xt=e=>{let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n},St=(e,t,n)=>{let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++){let o=n[i],s=n[a];o.z>t!=s.z>t&&e<(s.x-o.x)*(t-o.z)/(s.z-o.z)+o.x&&(r=!r)}return r};function Ct(e,t,n){let r=e;if(!r||typeof r.woodIndex!=`string`||!Array.isArray(r.frame))return null;let i=r.grid;if(i.cols!==t.cols||i.rows!==t.rows)return null;let a=e=>t.toLocal(e[0],e[1]),o=r.frame.map(a),s=r.holes.map(e=>e.map(a)),c=t.cols*t.rows,l=new Uint8Array(c),u=new Float32Array(c);for(let e=0;e<t.rows;e++)for(let n=0;n<t.cols;n++){let r=t.x0+n*t.dx,i=t.z0+e*t.dz;St(r,i,o)&&!s.some(e=>St(r,i,e))&&(l[e*t.cols+n]=1)}let d=(e,t,n)=>{let r=xt(e),i=xt(t),a=new DataView(r.buffer);for(let e=0;e<i.length;e++){let t=a.getUint32(e*4,!0);t<c&&(n[t]=i[e]/255)}};d(r.woodIndex,r.woodShareOfCell,u);let f=null,p=r.survey;if(p&&typeof p.woodIndex==`string`&&Array.isArray(p.frame)){let e=p.frame.map(a),n=new Uint8Array(c),r=new Float32Array(c);for(let r=0;r<t.rows;r++)for(let i=0;i<t.cols;i++)St(t.x0+i*t.dx,t.z0+r*t.dz,e)&&(n[r*t.cols+i]=1);d(p.woodIndex,p.woodShareOfCell,r),f={meta:p,covered:n,wood:r}}let m={meta:r,survey:f,covered:l,wood:u,roads:r.roads.map(e=>({id:e.id,name:e.name,pts:e.line.map(a)})),villages:r.villages.map(e=>({id:e.id,name:e.name,church:e.church,houses:e.houses,stone:e.stone,town:e.town,...a(e.at)})),masonry:wt(r.masonry,a,n),city:Tt(r.city,a,n),blazes:(r.blazes??[]).map(e=>({...a(e.at),r:e.r,from:e.from,to:e.to,strength:e.strength,drift:e.drift??[0,0]}))};return We.get(t.m)?.prepare(m),m}function wt(e,t,n){let r=e=>!n||(!e.since||e.since<=n)&&(!e.until||e.until>=n),i=e;return!i||!Array.isArray(i.walls)?null:{walls:i.walls.filter(r).map(e=>({id:e.id,name:e.name,pts:e.line.map(t),height:e.height,thickness:e.thickness})),towers:(i.towers??[]).filter(r).map(e=>({name:e.name,...t(e.at),shape:e.shape===`round`?`round`:`square`,height:e.height,gate:!!e.gate,tent:e.tent,evidence:e.evidence,placed:e.placed,sources:e.sources})),buildings:(i.buildings??[]).filter(r).map(e=>({kind:e.kind,name:e.name,...t(e.at),yaw:(e.yaw??0)*Math.PI/180,w:e.w??20,l:e.l??30,h:e.h??12,poly:e.poly?.map(t),to:e.to?t(e.to):void 0,evidence:e.evidence,placed:e.placed,sources:e.sources,note:e.note,...e.story?{story:e.story}:{},...e.what?{what:e.what}:{},arcade:!!e.arcade})),castles:(i.castles??[]).filter(r).map(e=>({id:e.id,name:e.name,towers:e.towers.map(e=>({name:e.name,n:e.n,r:e.r,...t(e.at)})),body:e.body.map(t),courts:e.courts.map(e=>e.map(t)),height:e.height,moatDepth:e.moatDepth,outerWall:e.outerWall,moat:e.moat.map(t),bastion:e.bastion.map(t),garden:t(e.garden),bridges:e.bridges.map(e=>({a:t(e.a),b:t(e.b),width:e.width,up:e.up})),evidence:e.evidence,placed:e.placed,sources:e.sources,note:e.note}))}}function Tt(e,t,n){let r=e;if(!r||!Array.isArray(r.blocks))return null;let i=r.paving?.rect;return{blocks:r.blocks.map(e=>({p:e.p.map(t),f:e.f,kg:!!e.kg})),rows:(r.rows??[]).map(e=>({p:e.p.map(t)})),paving:r.paving&&i&&i.length===4?{file:r.paving.file,rect:[i[0],i[1],i[2],i[3]],note:r.paving.note}:null,streets:(r.streets??[]).map(e=>({id:e.id,name:e.name,line:e.line.map(t),width:e.width,named:e.named,label:e.label??``,in1812:e.in1812??[],after:e.after??[]})),squares:(r.squares??[]).map(e=>({id:e.id,name:e.name,poly:e.poly?.map(t),at:e.at?t(e.at):void 0,kremlin:e.kremlin?.map(t),placed:e.placed,evidence:e.evidence,sources:e.sources,note:e.note??``})),views:(r.views??[]).map(e=>({sheet:e.sheet,from:t(e.from),look:t(e.look),eye:e.eye,placed:e.placed})),editions:r.editions??{},blocksNote:r.blocksNote??``,planDate:r.planDate??``,stone:r.stone,lanes:r.lanes?.map(e=>e.map(t)),...r.march?{march:r.march.map(e=>e.map(e=>({...t(e),half:e[2]??3.6})))}:{},town:r.town?.map(t),planName:r.planName,style:r.style===`paris`?`paris`:void 0,heart:r.heart?t(r.heart):void 0,nearRadius:r.nearRadius,...n?{on:n}:{}}}var Et=[.42,.35,.27],G=[.37,.33,.28],K=[.4,.33,.25],Dt=[.56,.47,.34],Ot=[.13,.11,.09],kt=[.5,.44,.31],At=[.36,.31,.21],jt=[.62,.54,.33],Mt=[.1,.12,.14],Nt=[.36,.3,.22],q=[.87,.85,.79],Pt=[.78,.76,.7],J=[.27,.35,.29],Ft=[.8,.65,.24],It=(e,t)=>{let n=Math.sin(e*12.9898+t*78.233)*43758.5453;return n-Math.floor(n)},Y=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],X=class{m;x;z;yaw;y0;c;s;constructor(e,t,n,r,i){this.m=e,this.x=t,this.z=n,this.yaw=r,this.y0=i,this.c=Math.cos(r),this.s=Math.sin(r)}at(e,t,n){return new l(this.x+this.c*e-this.s*t,this.y0+n,this.z+this.s*e+this.c*t)}box(e,t,n,r,i,a,o,s,c=!0){let l=[this.at(e,n,i),this.at(t,n,i),this.at(t,r,i),this.at(e,r,i)],u=[this.at(e,n,a),this.at(t,n,a),this.at(t,r,a),this.at(e,r,a)];for(let e=0;e<4;e++){let t=(e+1)%4;this.m.quad(l[t],l[e],u[e],u[t],o,s)}c&&this.m.quad(u[3],u[2],u[1],u[0],o,s)}roof(e,t,n,r,i,a,o,s,c,l,u,d){let f=(n+r)/2,p=(r-n)/2,m=a*o/p;for(let n of[-1,1]){let r=f+n*(p+o),h=i-m,g=i+a,_=e-s,v=t+s,y=(e,t,n)=>this.at(e,n?r:f,(n?h:g)+t),b=(e,t,r,i,a,o)=>{n<0?this.m.quad(e,t,r,i,a,o):this.m.quad(i,r,t,e,a,o)};b(y(_,c,!0),y(_,c,!1),y(v,c,!1),y(v,c,!0),l,u),b(y(_,0,!0),y(v,0,!0),y(v,0,!1),y(_,0,!1),d,u),b(y(_,0,!0),y(_,c,!0),y(v,c,!0),y(v,0,!0),d,u);for(let[e,t]of[[_,1],[v,-1]]){let r=[y(e,0,!0),y(e,0,!1),y(e,c,!1),y(e,c,!0)];t*n<0?this.m.quad(r[0],r[1],r[2],r[3],d,u):this.m.quad(r[3],r[2],r[1],r[0],d,u)}}}gable(e,t,n,r,i,a,o,s){let c=this.at(e,t,r),l=this.at(e,n,r),u=this.at(e,(t+n)/2,r+i);a<0?this.m.tri(c,l,u,o,s):this.m.tri(l,c,u,o,s)}turn(e,t,n,r,i,a,o=!1){let s=(n,i)=>Array.from({length:r+1},(a,s)=>{let c=o?(s/r-.5)*Math.PI:s/r*Math.PI*2+Math.PI/r;return this.at(e+Math.cos(c)*n,t+Math.sin(c)*n,i)}),c=s(n[0][0],n[0][1]);for(let[e,t]of n.slice(1)){let n=s(e,t);for(let t=0;t<r;t++)e<.01?this.m.tri(c[t+1],c[t],n[0],i,a):this.m.quad(c[t+1],c[t],n[t],n[t+1],i,a);c=n}}window(e,t,n,r,i,a,o,s,c=!1){let l=(e,r,i,a,o,s,l)=>{let u=Math.min(t,t+n*i),d=Math.max(t,t+n*i);c?this.box(u,d,e,r,a,o,s,l):this.box(e,r,u,d,a,o,s,l)};l(e-i/2-.13,e+i/2+.13,.05,r-.13,r+a+.13,o,s),l(e-i/2,e+i/2,.07,r,r+a,Mt,4),l(e-.025,e+.025,.09,r,r+a,o,s),l(e-i/2,e+i/2,.09,r+a*.55,r+a*.55+.05,o,s),l(e-i/2-.22,e+i/2+.22,.12,r+a+.13,r+a+.26,o,s)}};function Lt(e,t){let n=t(e.x+12,e.z)-t(e.x-12,e.z),r=t(e.x,e.z+12)-t(e.x,e.z-12),i=e.yaw??(Math.hypot(n,r)>.001?Math.atan2(n,-r):.3)+Math.PI/2,a=Math.sin(i),o=-Math.cos(i),s=Math.ceil(e.houses/2),c={lots:[],wells:[],streets:[],shells:[]},l=(t,n)=>({x:e.x+a*t-o*n,z:e.z+o*t+a*n});for(let t=0;t<e.houses;t++){let n=t<s?-1:1,r=t<s?t:t-s,u=Math.sin(t*12.9898+e.x)*43758.5453,d=u-Math.floor(u),f=Math.sin(t*78.233+e.z)*43758.5453,p=f-Math.floor(f),m=(r-(s-1)/2)*24+(d-.5)*6+(e.church?Math.sign(r-(s-1)/2||1)*45:0);if(p<(e.stone??0)){let e=l(m,n*(13+d*3));c.lots.push({...e,yaw:i+Math.PI/2+(d-.5)*.06,seed:t,stone:{l:13+d*7,w:9+p*20,h:d>.45?8.5:5.2}}),c.shells.push({pts:[e,{x:e.x+.1,z:e.z}],half:[9,9]});continue}let h=l(m,n*(9+d*1.5)),g=Math.atan2(a*n,-o*n)+(d-.5)*.08,_={x:h.x+Math.cos(g)*19,z:h.z+Math.sin(g)*19};c.lots.push({...h,yaw:g,seed:t*7.3+e.x*.013+e.z*.007}),c.shells.push({pts:[h,_],half:[4.4,4.4]})}let u=Math.floor(e.houses/7);for(let t=0;t<u;t++)c.wells.push({...l(((t+.5)/u-.5)*s*24+(e.church?t?45:-45:0)+12,5.5),yaw:i-Math.PI/2});let d=(s-1)/2*24+(e.church?45:0)+22;if(e.houses)for(let[t,n]of e.church?[[-d,-32],[32,d]]:[[-d,d]]){let r=Math.ceil((n-t)/12);c.streets.push(Array.from({length:r+1},(i,a)=>l(t+(n-t)*a/r,Math.sin(a*1.7+e.x)*.7)))}return e.church&&c.shells.push({pts:[{x:e.x-21,z:e.z},{x:e.x+11,z:e.z}],half:[8,8]}),c}function Rt(e,t,n,r,i,a,o={}){let s=e=>It(a,e+.5),c=Math.cos(i),u=Math.sin(i),d=6.4+s(1)*1.6,f=2.7+s(2)*.4,p=2.9+s(3)*.4,m=f*(.8+s(4)*.15),h=.86+s(5)*.26,g=d+3+8.5+s(6)*2,_=[0,g].flatMap(e=>[-f,f].map(i=>t(n+c*e-u*i,r+u*e+c*i))),v=new X(e,n,r,i,Math.min(..._)+(Math.max(..._)-Math.min(..._))*.35),y=Y(s(7)<.5?Et:G,h),b=o.planks?Y(K,.8+s(8)*.3):Y(kt,.8+s(8)*.35),x=o.planks?1:2,S=o.planks?.08:.3,C=o.planks?Y(K,.7):At,w=-1.4;v.box(0,d,-f,f,w,p,y,1,!1);for(let e of[.16,d-.16])for(let t of[-1,1])v.box(e-.13,e+.13,t*f,t*(f+.24),w,p-.05,Y(y,.94),1);for(let e of[-f+.16,f-.16])v.box(-.24,0,e-.13,e+.13,w,p-.05,Y(y,.94),1);v.gable(0,-f,f,p,m,-1,Y(y,1.06),1),v.gable(d,-f,f,p,m,1,y,1),v.roof(0,d,-f,f,p,m,.55,.6,S,b,x,C),v.box(-.7,d+.6,-.12,.12,p+m+S-.08,p+m+S+.14,Y(G,.9),1);let T=s(9)>.45,E=Y(Dt,.85+s(10)*.3);for(let e of[-1,0,1])e===0||T?v.window(e*f*.56,0,-1,1.25,.62,.8,E,1,!0):v.box(-.04,0,e*f*.56-.34,e*f*.56+.34,1.5,1.82,Ot,1);v.window(d*.3,f,1,1.25,.6,.78,E,1),v.box(-.05,0,-.2,.2,p+m*.28,p+m*.28+.36,Ot,1),s(11)>.35&&v.box(d*.62-.28,d*.62+.28,.25,.8,p+m*.6,p+m+.95,T?[.5,.33,.26]:Y(G,.7),T?5:1);let D=d+3;v.box(d,D,-f+.3,f,w,p-.35,Y(G,h),1,!1),v.box(d+.9,d+1.9,f,f+.06,.55,2.35,Y(K,.6),1),v.box(d+.5,d+2.3,f,f+1.5,w,.5,Y(K,.95),1),v.box(d+.8,d+2,f+1.5,f+1.95,w,.22,Y(K,.85),1);for(let e of[d+.58,d+2.22])v.box(e-.07,e+.07,f+1.34,f+1.48,.5,2.35,Dt,1);{let t=(e,t,n)=>v.at(e,t,n);e.quad(t(d+.3,f+1.75,2.35),t(d+2.5,f+1.75,2.35),t(d+2.5,f,2.85),t(d+.3,f,2.85),b,x)}let O=f+.9+s(12)*.6,k=2.35;v.box(D,g,-O,O,w,k,Y(G,h*.95),1,!1),v.gable(D,-O,O,k,O*.72,-1,Y(G,h*.9),1),v.gable(g,-O,O,k,O*.72,1,Y(G,h*.9),1),v.roof(d-.1,D,-f,f,p-.35,m*.94,.45,.02,S*.9,Y(b,.95),x,C),v.roof(D,g,-O,O,k,O*.72,.5,.35,S,Y(b,.92),x,C),v.box(D+2.6,D+5.2,O,O+.07,w,2.1,Y(K,.72),1);let A=(e,i)=>{let a=n+c*e-u*i,o=r+u*e+c*i;return[a,t(a,o),o]},j=(t,n,r,a)=>{for(let o=0;o<t.length-1;o++){let[c,u]=t[o],[d,f]=t[o+1],p=Math.max(1,Math.round(Math.hypot(d-c,f-u)/a));for(let t=0;t<p;t++){let a=A(c+(d-c)*t/p,u+(f-u)*t/p),m=A(c+(d-c)*(t+1)/p,u+(f-u)*(t+1)/p),h=n*(.9+.2*s(20+o*31+t)),g=n*(.9+.2*s(21+o*31+t)),_=(e,t)=>new l(e[0],e[1]+t,e[2]);e.quad(_(a,-.15),_(m,-.15),_(m,g),_(a,h),r,1),new X(e,a[0],a[2],i,a[1]).box(-.06,.06,-.06,.06,-.2,h+.22,Y(r,.85),1)}}},M=f+1.1,N=11.2;for(let t of[M,M+2.7]){let n=A(.4,t);new X(e,n[0],n[2],i,n[1]).box(-.14,.14,-.14,.14,-.3,2.7,Y(K,.8),1)}{let t=A(.4,M+1.35),n=new X(e,t[0],t[2],i,t[1]);n.box(-.05,.05,-1.2,1.2,.15,2.05,Y(K,.9),1),n.box(-.16,.16,-1.65,1.65,2.45,2.62,Dt,1),n.box(-.42,.42,-1.75,1.75,2.62,2.72,Y(K,.7),1)}if(j([[.4,M+2.7],[.4,N]],1.35,Y(K,.85),2.2),o.garden===!1)return;let ee=g+14+s(13)*6;j([[.4,N],[ee,N]],.85,Nt,2.6),j([[g-.5,-O-.4],[ee,-O-.4],[ee,N]],.85,Nt,2.6);{let t=A(ee-4.5,7.199999999999999),n=new X(e,t[0],t[2],i+(s(14)-.5)*.2,t[1]);n.box(-2,2,-1.7,1.7,-1,2,Y(G,.95),1,!1),n.gable(-2,-1.7,1.7,2,1.3,-1,G,1),n.gable(2,-1.7,1.7,2,1.3,1,G,1),n.roof(-2,2,-1.7,1.7,2,1.3,.4,.4,.26,kt,2,At),n.box(-2.06,-2,-.45,.45,0,1.55,Ot,1)}if(s(15)>.4){let t=A(g+3+s(16)*3,8.799999999999999);new X(e,t[0],t[2],0,t[1]).turn(0,0,[[1.25,-.3],[1.6,.9],[1.45,1.9],[.7,3.1],[0,3.7]],9,jt,2)}}function zt(e,t,n,r,i){let a=new X(e,n,r,i,t(n,r));for(let[e,t,n,r]of[[-.75,.75,-.75,-.6],[-.75,.75,.6,.75],[-.75,-.6,-.6,.6],[.6,.75,-.6,.6]])a.box(e,t,n,r,-.4,.9,Et,1);a.box(-.6,.6,-.6,.6,0,.35,Ot,1),a.box(3.05,3.3,-.13,.13,-.3,4.1,G,1);let o=(t,n,r,i)=>{let o=(e,t,n)=>a.at(e[0],t,e[1]+n);for(let a of[-r,r]){let s=[o(t,a,-r),o(n,a,-r),o(n,a,r),o(t,a,r)];a<0?e.quad(s[3],s[2],s[1],s[0],i,1):e.quad(s[0],s[1],s[2],s[3],i,1)}e.quad(o(t,-r,r),o(n,-r,r),o(n,r,r),o(t,r,r),i,1),e.quad(o(t,r,-r),o(n,r,-r),o(n,-r,-r),o(t,-r,-r),i,1)};o([5.6,2.5],[.05,6.1],.07,G),o([5.5,2.4],[6,2.15],.2,Y(G,.8)),o([.02,6.1],[0,1.3],.025,G)}function Bt(e,t,n,r){let i=new X(e,n,r,0,Math.min(t(n-22,r),t(n,r),t(n+11,r))-.1),a=(e,t,n,r,a,o,s=.18)=>i.box(e-s,t+s,n-s,r+s,a,o,q,3),o=(e,t,n,r=1)=>{i.box(e-.05*r,e+.05*r,t-.05*r,t+.05*r,n,n+2*r,Ft,4),i.box(e-.04*r,e+.04*r,t-.55*r,t+.55*r,n+1.25*r,n+1.36*r,Ft,4),i.box(e-.04*r,e+.04*r,t-.3*r,t+.3*r,n+1.6*r,n+1.69*r,Ft,4)},s=(e,t,n,r,a)=>i.turn(e,t,[[r*.78,n],[r*1,n+r*.35],[r*1.08,n+r*.7],[r*.92,n+r*1.15],[r*.55,n+r*1.6],[r*.22,n+r*1.95],[r*.08,n+r*2.3],[0,n+r*2.45]],14,a,4),c=(t,n,r,a,o,s,c)=>{let l=[i.at(t,r,o),i.at(n,r,o),i.at(n,a,o),i.at(t,a,o)],u=(t+n)/2,d=(r+a)/2,f=[i.at(u-c,d-c,o+s),i.at(u+c,d-c,o+s),i.at(u+c,d+c,o+s),i.at(u-c,d+c,o+s)];for(let t=0;t<4;t++){let n=(t+1)%4;e.quad(l[n],l[t],f[t],f[n],J,4)}};i.box(-6.5,6.5,-6.5,6.5,-2,11,q,3,!1),a(-6.5,6.5,-6.5,6.5,-2,.7,.25),a(-6.5,6.5,-6.5,6.5,5.3,5.65),a(-6.5,6.5,-6.5,6.5,10.5,11,.35);for(let e of[-6.2,6.2])for(let t of[-6.2,6.2])i.box(e-.5,e+.5,t-.5,t+.5,.7,10.5,q,3);for(let e of[-1,1])for(let t of[-3.7,0,3.7])i.window(t,e*6.5,e,2,.95,2.1,q,3),i.window(t,e*6.5,e,6.9,.95,2.1,q,3);for(let e of[-3.7,3.7])i.window(e,6.5,1,7.4,.9,1.7,q,3,!0);c(-6.95,6.95,-6.95,6.95,11,2.3,2.1),i.turn(0,0,[[2.1,12.6],[2.1,16.4],[2.35,16.4],[2.35,16.7],[0,16.8]],12,q,3);for(let t=0;t<6;t++){let a=t/6*Math.PI*2;new X(e,n+Math.cos(a)*2.03,r+Math.sin(a)*2.03,a,i.y0).box(0,.09,-.3,.3,13.7,15.7,Mt,4)}s(0,0,16.7,2.35,J),o(0,0,22.2,1.15),i.turn(6.4,0,[[4.4,-2],[4.4,5.6],[4.7,5.6],[4.7,5.95]],10,q,3,!0),i.turn(6.4,0,[[4.8,5.95],[0,8.1]],10,J,4,!0);for(let t of[-.75,0,.75]){let a=new X(e,n+6.4+Math.cos(t)*4.36,r+Math.sin(t)*4.36,t,i.y0);a.box(0,.07,-.52,.52,1.95,4.1,q,3),a.box(0,.1,-.4,.4,2.1,3.95,Mt,4)}i.box(-15.5,-6.4,-5,5,-2,5,q,3,!1),a(-15.5,-6.6,-5,5,-2,.6,.2),a(-15.5,-6.6,-5,5,4.65,5,.25),i.roof(-15.5,-6.5,-5,5,5,2.3,.4,0,.1,J,4,J),i.gable(-15.5,-5,5,5,2.3,-1,q,3);for(let e of[-1,1])for(let t of[-13.4,-8.5])i.window(t,e*5,e,1.7,.95,1.9,q,3);for(let e of[-1,1])i.box(-11.6,-10.2,Math.min(e*5,e*5.08),Math.max(e*5,e*5.08),.4,3.1,Y(K,.6),1),i.box(-12.2,-9.6,Math.min(e*5,e*6.3),Math.max(e*5,e*6.3),-2,.4,Pt,3);i.box(-21.5,-15.4,-3.05,3.05,-2,8.5,q,3,!1),a(-21.5,-15.4,-3.05,3.05,-2,.7,.2),a(-21.5,-15.4,-3.05,3.05,8.1,8.6,.3),i.box(-20.9,-16,-2.45,2.45,8.6,14,q,3,!1),a(-20.9,-16,-2.45,2.45,13.6,14.05,.3),i.box(-21.58,-21.5,-.85,.85,.3,3.3,Y(K,.6),1),i.window(0,-21.5,-1,5,.8,1.5,q,3,!0);let l=(t,n,r,a,o,s,c)=>{let l=[[-o,s],[o,s],[o,c-o]];for(let e=1;e<6;e++){let t=e/6*Math.PI;l.push([Math.cos(t)*o,c-o+Math.sin(t)*o])}l.push([-o,c-o]);let u=([e,o])=>a?i.at(t+r*.03,n+e,o):i.at(t+e,n+r*.03,o);for(let t=1;t<l.length-1;t++)e.tri(u(l[0]),u(l[t]),u(l[t+1]),Ot,3)};for(let e of[-1,1])l(-18.45,e*2.45,e,!1,.95,9.4,13),l(e<0?-20.9:-16,0,e,!0,.95,9.4,13);i.turn(-18.45,0,[[2.15,14],[2.15,18],[2.45,18],[2.45,18.35]],8,q,3);for(let t=0;t<4;t++){let a=t/4*Math.PI*2,o=new X(e,n-18.45+Math.cos(a)*1.97,r+Math.sin(a)*1.97,a,i.y0);o.box(0,.06,-.5,.5,14.8,17.2,Ot,3),o.turn(.18,0,[[.36,15.3],[.2,15.75],[.12,16]],7,[.42,.34,.18],4)}i.turn(-18.45,0,[[2.6,18.35],[2.1,19.7],[1,20.5],[.62,20.7],[.62,21.9]],8,J,4),s(-18.45,0,21.9,.85,J),o(-18.45,0,23.9,.9);let u=(i,a,o,s)=>{let c=Math.max(1,Math.round(Math.hypot(o-i,s-a)/5)),l=Math.atan2(s-a,o-i),u=Math.hypot(o-i,s-a)/c;for(let d=0;d<c;d++){let f=n+i+(o-i)*d/c,p=r+a+(s-a)*d/c,m=new X(e,f,p,l,Math.min(t(f,p),t(f+Math.cos(l)*u,p+Math.sin(l)*u)));m.box(0,u,-.18,.18,-.8,1.25,Pt,3),m.box(-.32,.32,-.32,.32,-.8,1.75,q,3),m.turn(0,0,[[.42,1.75],[0,2.2]],4,J,4)}};u(-30,-17,19,-17),u(19,-17,19,17),u(19,17,-30,17),u(-30,17,-30,2.4),u(-30,-2.4,-30,-17);for(let i of[-2.4,2.4]){let a=new X(e,n-30,r+i,0,t(n-30,r+i));a.box(-.55,.55,-.55,.55,-.6,3.1,q,3),a.turn(0,0,[[.8,3.1],[0,4.1]],4,J,4)}for(let i=0;i<16;i++){let a=-26+It(i,3.1)*42,o=(i%2?1:-1)*(9.5+It(i,7.7)*5.5),s=new X(e,n+a,r+o,(It(i,1.9)-.5)*.5,t(n+a,r+o)),c=1.1+It(i,5.3)*.6;s.box(-.05,.05,-.05,.05,-.2,c,G,1),s.box(-.04,.04,-.34,.34,c*.68,c*.68+.09,G,1)}}var Vt=[.52,.42,.3],Ht=[.3,.25,.19],Ut=[.4,.34,.27],Z=[.58,.33,.25],Wt=[.33,.27,.21],Q=[.9,.87,.8],Gt=[.83,.69,.22],Kt=[.72,.26,.19],qt=[.5,.65,.79],Jt=[.2,.36,.28],$=[.3,.37,.33],Yt=class{pos=[];nor=[];col=[];kind=[];bank(e,t,n){this.pos.push(e.x,e.y,e.z),this.nor.push(t.x,t.y,t.z),this.col.push(n[0],n[1],n[2]),this.kind.push(0)}tri(e,t,n,r,i){let a=new l().subVectors(t,e).cross(new l().subVectors(n,e)).normalize();for(let o of[e,t,n])this.pos.push(o.x,o.y,o.z),this.nor.push(a.x,a.y,a.z),this.col.push(...r),this.kind.push(i)}quad(e,t,n,r,i,a){this.tri(e,t,n,i,a),this.tri(e,n,r,i,a)}};function Xt(...e){let t=Qt(...e);for(;;){let e=t.next();if(e.done)return e.value}}async function Zt(e,t,...n){let r=Qt(...n);for(;!t.aborted&&(await e(),!t.aborted);){let e=r.next();if(e.done)return e.value}return null}function*Qt(e,n,r,i=null,o=[],s,c=1/0){let u=o.length?{...i??{walls:[],towers:[],buildings:[]},buildings:[...i?.buildings??[],...o.map(e=>({kind:`bridge`,name:``,yaw:0,l:0,h:0,logs:`whole`,...e}))]}:i,d=new Yt,f=(e,t,n)=>new l(e,t,n),p=(e,t,n,r,i)=>{let a=[Math.cos(i),Math.sin(i)],o=[Math.sin(i),-Math.cos(i)];m(e.map(([e,t])=>[n+a[0]*e+o[0]*t,r+a[1]*e+o[1]*t]),t,n,r)},m=(t,n,r,i)=>{let a=t.length,o=n?a:a-1,c=Array.from({length:o},(e,n)=>{let[o,s]=t[n],[c,l]=t[(n+1)%a],u=Math.hypot(c-o,l-s)||1,d=-(l-s)/u,f=(c-o)/u;return d*((o+c)/2-r)+f*((s+l)/2-i)<0&&(d=-d,f=-f),[d,f]}),u=t.map((e,t)=>{let r=n?c[(t-1+o)%o]:c[t-1]??c[t],i=n?c[t%o]:c[t]??c[t-1],a=r[0]+i[0],s=r[1]+i[1],l=Math.hypot(a,s)||1;a/=l,s/=l;let u=Math.max(.35,a*i[0]+s*i[1]);return[a/u,s/u]}),p=[[-3.4,.03],[-2.4,.95],[-1.2,1.85],[-.3,2.2],[.7,2.25],[1.8,1.75],[3,.9],[4,.25],[4.6,.06],[7.6,.06],[8.4,.03]],m=e=>{let t=e===8?1:e===3||e===4?1.06:e<=2?.99:e===9?.9:1,n=e===8?Ht:Vt;return[n[0]*t,n[1]*t,n[2]*t]},h=(t,n,r,i,a,o)=>{let s=Math.min(1,Math.max(0,(o-.06)/.8)),c=a+s*(.2*Math.sin(t*1.7+n*.9)+.12*Math.cos(n*2.9-t+a)),l=t+r*c,u=n+i*c,d=.09*Math.sin(2.4*l+1.9*u)+.07*Math.cos(3.7*u-l*1.35);return f(l,e.heightAt(l,u)+o+d*s,u)},g=[];for(let e=0;e<o;e++){let[n,r]=t[e],[i,o]=t[(e+1)%a],s=u[e],c=u[(e+1)%a],l=Math.max(1,Math.ceil(Math.hypot(i-n,o-r)/1.1));for(let e=0;e<l;e++){let t=e/l,a=n+(i-n)*t,u=r+(o-r)*t,d=s[0]+(c[0]-s[0])*t,f=s[1]+(c[1]-s[1])*t;g.push(p.map(([e,t])=>h(a,u,d,f,e,t)))}}if(!n){let[e,n]=t[a-1],[r,i]=u[a-1];g.push(p.map(([t,a])=>h(e,n,r,i,t,a)))}let _=g.map(([t,n])=>{let r=t.x-n.x,i=t.z-n.z,a=(.51+.19*Math.sin(t.x*4.6+t.z*2.1))/Math.max(1e-6,Math.hypot(r,i)),o=t.x+r*a,s=t.z+i*a;return f(o,e.heightAt(o,s)+.035,s)}),v=p.map((e,t)=>m(t)),y=g.length,b=g.map((e,t)=>{let r=g[t-1]??(n?g[y-1]:e),i=g[t+1]??(n?g[0]:e);return e.map((t,n)=>{let a=new l().subVectors(i[n],r[n]),o=new l().subVectors(e[n+1]??t,e[n-1]??t),s=a.cross(o).normalize();return s.y<0?s.negate():s})});for(let e=0;e<(n?y:y-1);e++){let t=(e+1)%y,n=g[e],r=g[t],i=b[e],a=b[t];d.quad(_[e],_[t],r[0],n[0],Vt,-1);for(let e=0;e<p.length-1;e++){s?.quad(n[e],r[e],r[e+1],n[e+1]);let t=v[e];d.bank(n[e],i[e],t),d.bank(r[e],a[e],t),d.bank(r[e+1],a[e+1],t),d.bank(n[e],i[e],t),d.bank(r[e+1],a[e+1],t),d.bank(n[e+1],i[e+1],t)}}if(!n)for(let e of[0,a-1]){let[n,r]=t[e],[i,a]=u[e],o=p.slice(0,8).map(([e,t])=>h(n,r,i,a,e,t));for(let e=1;e<o.length-1;e++)d.tri(o[0],o[e],o[e+1],Vt,0);for(let e=1;e<o.length-1;e++)d.tri(o[0],o[e+1],o[e],Vt,0)}},h=(t,n,r,i)=>{let a=Math.hypot(n[0]-t[0],n[1]-t[1])||1,o=(n[0]-t[0])/a,s=(n[1]-t[1])/a,c=-s,l=o;c*(r-(t[0]+n[0])/2)+l*(i-(t[1]+n[1])/2)<0&&(c=-c,l=-l);for(let n of[1.2,2.6]){let r=Math.ceil(a/4);for(let i=0;i<r;i++){let u=(r,i,u)=>{let d=t[0]+o*a*r+c*(n+i),p=t[1]+s*a*r+l*(n+i);return f(d,e.heightAt(d,p)+u,p)},p=i/r,m=(i+1)/r;for(let e of[-.15,.15])d.quad(u(p,e,-.2),u(m,e,-.2),u(m,e,2.6),u(p,e,2.6),Ut,1);d.quad(u(p,-.15,2.6),u(m,-.15,2.6),u(m,.15,2.6),u(p,.15,2.6),Ut,1)}}};for(let e of n)if(e.trace&&e.trace.length>=2){let t=e.trace.map(e=>[e.x,e.z]),n=t[t.length-1],r=t.length>3&&Math.hypot(n[0]-t[0][0],n[1]-t[0][1])<.5;r&&t.pop();let i=t.reduce((e,t)=>e+t[0],0)/t.length,a=t.reduce((e,t)=>e+t[1],0)/t.length;m(t,r,i,a),e.palisade&&!r&&h(t[0],t[t.length-1],i,a),yield}else{if(e.kind===`fleche`)for(let[t,n]of[[-170,0],[0,-35],[170,0]])p([[-34+t,-14+n],[t,16+n],[34+t,-14+n]],!1,e.x,e.z,e.yaw);else if(e.kind===`lunette`)p([[-55,-28],[-38,12],[38,12],[55,-28]],!1,e.x,e.z,e.yaw);else{let t=[];for(let e=0;e<5;e++){let n=e/5*Math.PI*2;t.push([Math.sin(n)*26,Math.cos(n)*26])}p(t,!0,e.x,e.z,e.yaw)}yield}let v=(t,n,r,i,a,o)=>{let s=Math.cos(r),c=Math.sin(r),l=e.heightAt(t,n)-.4,u=(e,r,i)=>f(t+s*e-c*r,l+i,n+c*e+s*r),p=[u(-i/2,-a/2,0),u(i/2,-a/2,0),u(i/2,a/2,0),u(-i/2,a/2,0)],m=[u(-i/2,-a/2,o),u(i/2,-a/2,o),u(i/2,a/2,o),u(-i/2,a/2,o)];for(let e=0;e<4;e++)d.quad(p[e],p[(e+1)%4],m[(e+1)%4],m[e],Q,3);let h=Math.min(i,a)/2,g=i>=a,_=g?u(-i/2+h,0,o+h*.6):u(0,-a/2+h,o+h*.6),v=g?u(i/2-h,0,o+h*.6):u(0,a/2-h,o+h*.6);g?(d.quad(m[0],m[1],v,_,$,4),d.quad(m[2],m[3],_,v,$,4),d.tri(m[1],m[2],v,$,4),d.tri(m[3],m[0],_,$,4)):(d.quad(m[1],m[2],v,_,$,4),d.quad(m[3],m[0],_,v,$,4),d.tri(m[0],m[1],_,$,4),d.tri(m[2],m[3],v,$,4))},y=(t,n)=>e.heightAt(t,n);for(let e of r){let t=Lt(e,y);for(let n of t.lots)n.stone?v(n.x,n.z,n.yaw,n.stone.l,n.stone.w,n.stone.h):Rt(d,y,n.x,n.z,n.yaw,n.seed,{planks:e.town,garden:e.houses<=20});e.church&&Bt(d,y,e.x,e.z);for(let e of t.wells)zt(d,y,e.x,e.z,e.yaw)}if(u){let n=_t(u);for(let t of u.walls){let r=t.id===`kremlin`?6:5,i=[];for(let e=0;e<t.pts.length-1;e++){let n=t.pts[e],r=t.pts[e+1],a=Math.max(1,Math.ceil(Math.hypot(r.x-n.x,r.z-n.z)/12));for(let e=0;e<a;e++)i.push({x:n.x+(r.x-n.x)*e/a,z:n.z+(r.z-n.z)*e/a})}i.push(t.pts[t.pts.length-1]);let a=0,o=0;for(let e of t.pts)a+=e.x/t.pts.length,o+=e.z/t.pts.length;let s=t.thickness/2,c=t.height,l=1.6,u=e=>{let t=i[Math.max(0,e-1)],n=i[Math.min(i.length-1,e+1)],r=Math.hypot(n.x-t.x,n.z-t.z)||1,s=-(n.z-t.z)/r,c=(n.x-t.x)/r;return s*(i[e].x-a)+c*(i[e].z-o)<0&&(s=-s,c=-c),{ox:s,oz:c}};for(let a=0;a<i.length-1;a++){let o=i[a],p=i[a+1],m=u(a),h=u(a+1),g=e.heightAt(o.x,o.z),_=e.heightAt(p.x,p.z),v=Math.max(g,_)+c,y=f(o.x+m.ox*s,g-1,o.z+m.oz*s),b=f(p.x+h.ox*s,_-1,p.z+h.oz*s),x=f(o.x-m.ox*s,g-1,o.z-m.oz*s),S=f(p.x-h.ox*s,_-1,p.z-h.oz*s),C=f(y.x,v,y.z),w=f(b.x,v,b.z),T=f(x.x,v,x.z),E=f(S.x,v,S.z),D=(e,t,i,a)=>{if(n&&Math.abs(e.z-n.z)<gt.half&&Math.abs(t.z-n.z)<gt.half&&e.x!==t.x){let o=n=>(n-e.x)/(t.x-e.x),s=gt.radius+.7,c=o(n.x-s),l=o(n.x+s),u=Math.max(0,Math.min(c,l)),f=Math.min(1,Math.max(c,l));if(u<f){u>0&&d.quad(e,e.clone().lerp(t,u),i.clone().lerp(a,u),i,Z,r),f<1&&d.quad(e.clone().lerp(t,f),t,a,i.clone().lerp(a,f),Z,r);return}}d.quad(e,t,a,i,Z,r)};D(b,y,w,C),D(x,S,T,E),d.quad(C,T,E,w,Z,r);let O=n?Math.max(1,Math.round(C.distanceTo(w)/2.4)):+(a%2==0),k=f(y.x-m.ox*.9,v,y.z-m.oz*.9),A=f(b.x-h.ox*.9,v,b.z-h.oz*.9),j=e=>f(e.x,e.y+l,e.z);for(let e=0;e<O;e++){let i=n?(e+.18)/O:0,a=n?(e+.82)/O:1,o=C.clone().lerp(w,i),s=C.clone().lerp(w,a),c=k.clone().lerp(A,i),u=k.clone().lerp(A,a),f=j(o),p=j(s),m=j(c),h=j(u);if(t.id===`smolensk-wall`){let e=[0,.16,.5,.84,1],t=(e,t,n)=>{let r=e.clone().lerp(t,n);return r.y+=l*(n===.5?.57:1),r};for(let n=1;n<e.length;n++){let i=e[n-1],a=e[n],l=t(o,s,i),f=t(o,s,a),p=t(c,u,i),m=t(c,u,a);d.quad(o.clone().lerp(s,a),o.clone().lerp(s,i),l,f,Z,r),d.quad(c.clone().lerp(u,i),c.clone().lerp(u,a),m,p,Z,r),d.quad(l,p,m,f,Z,r)}}else d.quad(s,o,f,p,Z,r),d.quad(c,u,h,m,Z,r),d.quad(f,m,h,p,Z,r);d.quad(o,c,m,f,Z,r),d.quad(u,s,p,h,Z,r)}}}let r=(e,t,n,r,i,a,o,s=0)=>{let c=(r,a)=>Array.from({length:i},(o,c)=>{let l=s+c/i*Math.PI*2;return f(e+Math.cos(l)*r,n+a,t+Math.sin(l)*r)}),l=c(r[0][0],r[0][1]);for(let e=1;e<r.length;e++){let t=c(r[e][0],r[e][1]);for(let n=0;n<i;n++){let s=(n+1)%i;r[e][0]<.01?d.tri(l[s],l[n],t[0],a,o):d.quad(l[s],l[n],t[n],t[s],a,o)}l=t}},i=(e,t,n,i,a,o=i*1.5)=>{r(e,t,n,[[i*.78,0],[i*.78,o]],10,Q,3),r(e,t,n+o,[[i*.8,0],[i*1.08,i*.45],[i*.95,i*.95],[i*.5,i*1.45],[i*.12,i*1.95],[0,i*2.5]],10,a,4)},o=(e,t,n,r,i,a,o,s,c,l,u,p,m=null,h=p)=>{let g=Math.cos(n),_=Math.sin(n),v=(n,r,i)=>f(e+g*n-_*r,s+i,t+_*n+g*r),y=[v(r,a,c),v(i,a,c),v(i,o,c),v(r,o,c)],b=[v(r,a,l),v(i,a,l),v(i,o,l),v(r,o,l)];for(let e=0;e<4;e++)d.quad(y[e],y[(e+1)%4],b[(e+1)%4],b[e],u,p),d.quad(y[(e+1)%4],y[e],b[e],b[(e+1)%4],u,p);if(!m){d.quad(b[0],b[1],b[2],b[3],u,h),d.quad(b[3],b[2],b[1],b[0],u,h);return}let x=Math.min(i-r,o-a),S=i-r>=o-a,C=x*.3,w=S?v(r+x/2,(a+o)/2,l+C):v((r+i)/2,a+x/2,l+C),T=S?v(i-x/2,(a+o)/2,l+C):v((r+i)/2,o-x/2,l+C),E=(e,t,n,r)=>{r?(d.quad(e,t,n,r,m,4),d.quad(r,n,t,e,m,4)):(d.tri(e,t,n,m,4),d.tri(n,t,e,m,4))};S?(E(b[0],b[1],T,w),E(b[2],b[3],w,T),E(b[1],b[2],T),E(b[3],b[0],w)):(E(b[1],b[2],T,w),E(b[3],b[0],w,T),E(b[0],b[1],w),E(b[2],b[3],T))};for(let t of u.buildings){if(lt(t.name))continue;let n=e.heightAt(t.x,t.z)-.6;if(t.kind===`cathedral`){o(t.x,t.z,t.yaw,-t.l/2,t.l/2,-t.w/2,t.w/2,n,0,t.h,Q,3);let e=Math.cos(t.yaw),a=Math.sin(t.yaw),s=(n,r)=>[t.x+e*n-a*r,t.z+a*n+e*r],c=(e,t,r)=>{let[i,a]=s(e,t);return f(i,n+r,a)};for(let[e,n,r]of[[`a`,t.l/2,-1],[`a`,t.l/2,1],[`d`,t.w/2,-1],[`d`,t.w/2,1]]){let n=e===`a`?t.l:t.w,i=e===`a`?t.w/2:t.l/2,a=n/3,o=(t,n,a=0)=>e===`a`?c(t,r*(i+a),n):c(r*(i+a),t,n),s=(e,t,n,r,i,a)=>{d.quad(e,t,n,r,i,a),d.quad(r,n,t,e,i,a)};for(let e=0;e<3;e++){let r=-n/2+e*a,i=(r+(r+a))/2,l=a/2,u=[];for(let e=0;e<=10;e++){let n=Math.PI-e/10*Math.PI;u.push(o(i+Math.cos(n)*l,t.h+Math.sin(n)*l*.9,.05))}for(let e=0;e<10;e++)d.tri(o(i,t.h,.05),u[e],u[e+1],Q,3),d.tri(o(i,t.h,.05),u[e+1],u[e],Q,3);for(let e=0;e<10;e++)s(u[e],u[e+1],c(0,0,t.h+l*.55),c(0,0,t.h+l*.55),[.7,.62,.36],4);s(o(i-.45,t.h*.52,.06),o(i+.45,t.h*.52,.06),o(i+.45,t.h*.76,.06),o(i-.45,t.h*.76,.06),[.1,.09,.09],4),e>0&&s(o(r-.6,0,.12),o(r+.6,0,.12),o(r+.6,t.h,.12),o(r-.6,t.h,.12),[.95,.93,.87],3)}}for(let e of[-t.w*.3,0,t.w*.3]){let[i,a]=s(t.l/2,e);r(i,a,n,[[t.w*.16,0],[t.w*.16,t.h*.8],[t.w*.12,t.h*.86],[0,t.h*.95]],12,Q,3)}let l=t.w*.14;{let[e,r]=s(0,0);i(e,r,n+t.h+l*.4,l*1.35,Gt,l*2.6)}for(let[e,r]of[[-1,-1],[1,-1],[1,1],[-1,1]]){let[a,o]=s(e*t.l*.3,r*t.w*.3);i(a,o,n+t.h+l*.3,l,Gt,l*1.7)}}else if(t.kind===`belltower`){let e=t.w/2,a=t.h;r(t.x,t.z,n,[[e,0],[e*.94,a*.45],[e*.78,a*.46],[e*.72,a*.66],[e*.58,a*.67],[e*.52,a*.8]],8,Q,3,Math.PI/8);for(let[r,i,o]of[[a*.36,a*.44,e*.95],[a*.56,a*.645,e*.74],[a*.71,a*.775,e*.57]])for(let e=0;e<8;e++){let a=e/8*Math.PI*2,s=Math.cos(a),c=Math.sin(a),l=-c,u=s,p=o*.26,m=(e,r)=>f(t.x+s*(o*.93+.08)+l*e,n+r,t.z+c*(o*.93+.08)+u*e),h=i-p,g=[.08,.07,.07];d.quad(m(-p,r),m(p,r),m(p,h),m(-p,h),g,4),d.quad(m(-p,h),m(p,h),m(p,r),m(-p,r),g,4);for(let e=0;e<6;e++){let t=Math.PI-e/6*Math.PI,n=Math.PI-(e+1)/6*Math.PI,r=m(0,h),i=m(Math.cos(t)*p,h+Math.sin(t)*p),a=m(Math.cos(n)*p,h+Math.sin(n)*p);d.tri(r,i,a,g,4),d.tri(r,a,i,g,4)}}i(t.x,t.z,n+a*.8,e*.5,Gt,a*.07)}else if(t.kind===`tentchurch`){let e=t.w/2,a=t.h;r(t.x,t.z,n,[[e*.42,0],[e*.42,a*.42],[e*.3,a*.5],[e*.07,a*.9]],8,Kt,5,Math.PI/8),i(t.x,t.z,n+a*.9,e*.09,Gt,e*.1);for(let o=0;o<8;o++){let s=t.yaw+o/8*Math.PI*2,c=e*(o%2?.62:.82),l=a*(o%2?.3:.4),u=t.x+Math.cos(s)*c,d=t.z+Math.sin(s)*c;r(u,d,n,[[e*.17,0],[e*.17,l]],8,Kt,5),i(u,d,n+l,e*.15,[Gt,qt,Jt,Kt][o%4],e*.2)}}else if(t.kind===`rotunda`&&t.h<4){let e=t.w/2;r(t.x,t.z,n,[[e,0],[e,t.h+.6],[e-.6,t.h+.6],[0,t.h+.6]],24,Q,3);for(let r=0;r<24;r++){if(r>=22)continue;let i=r/24*Math.PI*2+t.yaw,a=(r+1)/24*Math.PI*2+t.yaw,o=(e,r,i)=>f(t.x+Math.cos(e)*r,n+i,t.z+Math.sin(e)*r);for(let[n,r]of[[e,e],[e-.45,e-.45]])d.quad(o(a,r,t.h+.6),o(i,n,t.h+.6),o(i,n,t.h+1.6),o(a,r,t.h+1.6),Q,3),d.quad(o(i,n,t.h+.6),o(a,r,t.h+.6),o(a,r,t.h+1.6),o(i,n,t.h+1.6),Q,3);d.quad(o(i,e,t.h+1.6),o(a,e,t.h+1.6),o(a,e-.45,t.h+1.6),o(i,e-.45,t.h+1.6),Q,3)}let i=23/24*Math.PI*2+t.yaw,a=Math.cos(i),s=Math.sin(i);for(let r=0;r<6;r++)o(t.x+a*(e+.5+r*.45),t.z+s*(e+.5+r*.45),i,-.25,.25,-1.4,1.4,n,0,t.h+.6-r*(t.h+.6)/6,Q,3)}else if(t.kind===`rotunda`){if(t.h>=8){r(t.x,t.z,n,[[t.w/2,0],[t.w/2,t.h],[t.w*.53,t.h],[t.w*.53,t.h+.8],[t.w/2,t.h+.8]],24,Q,3),r(t.x,t.z,n+t.h+.8,[[t.w/2,0],[t.w*.47,t.w*.15],[t.w*.39,t.w*.27],[t.w*.26,t.w*.36],[t.w*.1,t.w*.41],[0,t.w*.42]],24,$,4),r(t.x,t.z,n+t.h+.8+t.w*.41,[[.8,0],[1,.8],[.5,1.6],[0,1.9]],8,Gt,4);for(let e=0;e<12;e++){let r=e/12*Math.PI*2,i=Math.cos(r),a=Math.sin(r),o=t.w/2+.06,s=t.h-5.5,c=t.h-1.5,l=(e,r)=>f(t.x+i*o-a*e,n+r,t.z+a*o+i*e);d.quad(l(-.9,s),l(.9,s),l(.9,c),l(-.9,c),[.1,.11,.13],4),d.quad(l(-.9,c),l(.9,c),l(.9,s),l(-.9,s),[.1,.11,.13],4)}}else r(t.x,t.z,n,[[t.w/2,0],[t.w/2,t.h],[t.w*.46,t.h*1.05],[t.w*.3,t.h*1.3],[0,t.h*1.42]],16,Q,3)}else if(t.kind===`spire`){let e=t.w/2*Math.SQRT2,i=t.h,a=t.yaw+Math.PI/4;r(t.x,t.z,n,[[e,0],[e,i*.2],[e*.82,i*.2],[e*.82,i*.3],[e*.62,i*.3],[e*.62,i*.38]],4,[.86,.76,.55],3,a),r(t.x,t.z,n+i*.38,[[e*.5,0],[e*.42,i*.03],[e*.24,i*.06]],8,$,4,a),r(t.x,t.z,n+i*.44,[[e*.24,0],[e*.2,i*.08],[e*.05,i*.5],[0,i*.56]],8,Gt,4,a)}else if(t.kind===`domed`){o(t.x,t.z,t.yaw,-t.l/2,t.l/2,-t.w/2,t.w/2,n,0,t.h,Q,3,$);let e=t.w*.28,i=n+t.h,a=i+t.w*.12+e*1.1;r(t.x,t.z,i,[[e,0],[e,a-i]],16,Q,3),r(t.x,t.z,a,[[e*1.04,0],[e,e*.35],[e*.85,e*.68],[e*.55,e*.9],[e*.2,e],[0,e*1.02]],16,[.36,.45,.42],4),r(t.x,t.z,a+e*.98,[[e*.13,0],[e*.13,e*.35],[0,e*.75]],8,Gt,4)}else if(t.kind===`gothic`){let e=[.8,.76,.67],i=[.42,.45,.47],a=t.w*.36,s=t.h,c=t.l,l=t.w*.42;o(t.x,t.z,t.yaw,-c/2+l,c/2-t.w*.25,-a/2,a/2,n,0,s,e,3,i);for(let r of[-1,1])o(t.x,t.z,t.yaw,-c/2+l,c/2-t.w*.25,r>0?a/2:-t.w/2,r>0?t.w/2:-a/2,n,0,s*.55,e,3,i);o(t.x,t.z,t.yaw,c*.05-t.w*.12,c*.05+t.w*.12,-t.w*.62,t.w*.62,n,0,s*.95,e,3,i);{let i=Math.cos(t.yaw),a=Math.sin(t.yaw);r(t.x+i*(c/2-t.w*.25),t.z+a*(c/2-t.w*.25),n,[[t.w*.25,0],[t.w*.25,s*.9],[0,s*1.25]],8,e,3,t.yaw)}for(let r of[-1,1])o(t.x,t.z,t.yaw,-c/2,-c/2+l,r>0?.5:-t.w/2,r>0?t.w/2:-.5,n,0,s*2.05,e,3);o(t.x,t.z,t.yaw,-c/2,-c/2+l*.9,-.6,.6,n,0,s*1.45,e,3)}else if(t.kind===`column`){let e=[.33,.3,.24];o(t.x,t.z,t.yaw,-3.2,3.2,-3.2,3.2,n,0,6,[.7,.68,.62],3),r(t.x,t.z,n+6,[[2.1,0],[1.85,(t.h-6)*.85],[2.3,(t.h-6)*.86],[2.3,(t.h-6)*.9],[1.4,(t.h-6)*.92]],16,e,4),r(t.x,t.z,n+6+(t.h-6)*.92,[[.9,0],[.75,2.2],[.55,3.6],[.3,4.1],[0,4.3]],8,e,4)}else if(!t.arcade){if(t.kind===`bridge`&&t.to){let{a:n,b:r,ux:i,uz:a,len:l,top:u}=re(e,t),p=r.x-n.x,m=r.z-n.z,h=Math.atan2(m,p),g=Math.max(2,Math.round(l/28)),_=Math.min(e.heightAt(n.x+p/2,n.z+m/2),u-6)-2,v=t.h>0,y=l<45?.4:1.6,b=t.logs!==`left`,x=t.logs!==`taken`,S=10+h;if(b&&o(n.x+p/2,n.z+m/2,h,-l/2,l/2,-t.w/2,t.w/2,0,u-y,u,v?Q:Wt,v?3:1,null,v?3:S),b&&s){let e=(e,n)=>f(e.x-a*n*t.w/2,u,e.z+i*n*t.w/2);s.quad(e(n,-1),e(n,1),e(r,1),e(r,-1),c)}if(t.logs){let e=Math.max(1,Math.round(l/5)-1),r=n.x+p/2,i=n.z+m/2,a=t.w/2-.35;for(let t=1;t<=e;t++){let n=-l/2+l*t/(e+1);if(b&&o(r,i,h,n-.15,n+.15,-a-.4,a+.4,0,u-y-.26,u-y,Ut,1),x)for(let e=0;e<4;e++){let s=-a+2*a*e/3;o(r,i,h,n-.13,n+.13,s-.13,s+.13,0,_,u-.04-.09*((t*5+e*3)%4),Ut,1)}}}else for(let e=1;e<g;e++){let r=l<45?.3:2.2,i=l<45?.2:1.5;o(n.x+p*e/g,n.z+m*e/g,h,-r,r,-t.w/2-i,t.w/2+i,0,_,u-y,v?Q:Ut,v?3:1)}if(!v&&b)for(let e of[-1,1]){let r=e*(t.w/2-.12),i=n.x+p/2,a=n.z+m/2,s=Math.max(3,Math.round(l/2.6));o(i,a,h,-l/2,l/2,r-.06,r+.06,0,u+.86,u+1,Ut,1);for(let e=0;e<=s;e++){let t=-l/2+.1+(l-.2)*e/s;o(i,a,h,t-.07,t+.07,r-.07,r+.07,0,u,u+.86,Ut,1)}}if(x)for(let[o,c]of[[n,-1],[r,1]]){let n=u-e.heightAt(o.x,o.z),r=Math.min(40,Math.max(8,n*7)),l=t.w/2,p=v?Q:Ut,m=(e,t,n)=>f(o.x+i*c*e-a*t*l,n,o.z+a*c*e+i*t*l),h=t=>e.heightAt(o.x+i*c*r-a*t*l,o.z+a*c*r+i*t*l)-.1,g=m(0,-1,u),y=m(0,1,u),b=m(r,-1,h(-1)),x=m(r,1,h(1)),C=m(0,-1,_),w=m(0,1,_);s?.quad(g,y,x,b),d.quad(g,y,x,b,Wt,v?1:S),d.quad(b,x,y,g,Wt,v?1:S),t.logs&&(d.quad(g,C,w,y,p,1),d.quad(y,w,C,g,p,1));for(let[e,t,n]of[[g,b,C],[y,x,w]])d.tri(e,t,n,p,v?3:1),d.tri(n,t,e,p,v?3:1)}}else if(t.poly&&t.poly.length>=3){let r=t.poly,i=r.length,a=t.h,o=t.kind===`rows`?Q:[.87,.8,.62],s=(e,t,n,r,i,a)=>{d.quad(e,t,n,r,i,a),d.quad(r,n,t,e,i,a)},c=0;for(let e=0;e<i;e++){let t=r[e],n=r[(e+1)%i];c+=t.x*n.z-n.x*t.z}let l=c>=0?1:-1,u=(e,t)=>{let n=Math.hypot(t.x-e.x,t.z-e.z)||1;return{x:-l*(t.z-e.z)/n,z:l*(t.x-e.x)/n}},p=e=>r.map((t,n)=>{let a=u(r[(n+i-1)%i],t),o=u(t,r[(n+1)%i]),s=e/(1+a.x*o.x+a.z*o.z);return{x:t.x+(a.x+o.x)*s,z:t.z+(a.z+o.z)*s}}),m=1/0,h=0;for(let e=0;e<i;e++){let t=r[e],n=r[(e+1)%i],a=u(t,n),o=0;for(let e of r)o=Math.max(o,(e.x-t.x)*a.x+(e.z-t.z)*a.z);m=Math.min(m,o),Math.hypot(n.x-t.x,n.z-t.z)<Math.hypot(r[(h+1)%i].x-r[h].x,r[(h+1)%i].z-r[h].z)&&(h=e)}let g=t=>Math.min(n,e.heightAt(t.x,t.z)-.6),_=n+a,v=(e,t,r,i,c=0)=>{s(f(e.x,g(e),e.z),f(t.x,g(t),t.z),f(t.x,_,t.z),f(e.x,_,e.z),o,3);let l=Math.hypot(t.x-e.x,t.z-e.z),u=(t.x-e.x)/l,d=(t.z-e.z)/l,p=(t,a,o)=>f(e.x+u*t+r*o,n+a,e.z+d*t+i*o);if(s(p(0,a-.7,.18),p(l,a-.7,.18),p(l,a,.18),p(0,a,.18),Q,3),s(p(0,a-.7,.18),p(l,a-.7,.18),p(l,a-.7,0),p(0,a-.7,0),Q,3),l<9)return;let m=Math.max(1,Math.floor(a/5)),h=Math.floor((l-6)/4.2);for(let e=0;e<h;e++)for(let t=0;t<m;t++){let n=3+(e+.5)*((l-6)/h),r=1.6+t*5+(a-.7-m*5)/2,i=r+2.6;c&&t<2&&Math.abs(n-l/2)<c||(s(p(n-.85,r-.2,.06),p(n+.85,r-.2,.06),p(n+.85,i+.25,.06),p(n-.85,i+.25,.06),Q,3),s(p(n-.6,r,.09),p(n+.6,r,.09),p(n+.6,i,.09),p(n-.6,i,.09),[.1,.11,.13],4))}},y=(e,t,r,i,a,o)=>{let c=Math.hypot(t.x-e.x,t.z-e.z),l=(t.x-e.x)/c,u=(t.z-e.z)/c,d=c/2,p=a/2,m=(t,a,o)=>f(e.x+l*t+r*o,n+a,e.z+u*t+i*o);s(m(d-p,0,.1),m(d+p,0,.1),m(d+p,o-p,.1),m(d-p,o-p,.1),[.08,.08,.09],4);for(let e=0;e<10;e++){let t=Math.PI-e/10*Math.PI,n=Math.PI-(e+1)/10*Math.PI;s(m(d+Math.cos(t)*p,o-p+Math.sin(t)*p,.1),m(d+Math.cos(n)*p,o-p+Math.sin(n)*p,.1),m(d,o-p,.1),m(d,o-p,.1),[.08,.08,.09],4),s(m(d+Math.cos(t)*p,o-p+Math.sin(t)*p,.14),m(d+Math.cos(n)*p,o-p+Math.sin(n)*p,.14),m(d+Math.cos(n)*(p+.7),o-p+Math.sin(n)*(p+.7),.14),m(d+Math.cos(t)*(p+.7),o-p+Math.sin(t)*(p+.7),.14),Q,3)}},b=Math.min(20,Math.max(14,m*.15));if(m>=b*2+24){let e=p(b),t=p(b/2),n=_+.3+b*.22;for(let a=0;a<i;a++){let o=(a+1)%i,c=r[a],l=r[o],d=u(c,l),p=a===h?5:0;v(c,l,-d.x,-d.z,p),v(e[a],e[o],d.x,d.z,p),p&&(y(c,l,-d.x,-d.z,6,7.5),y(e[a],e[o],d.x,d.z,6,7.5)),s(f(c.x,_+.3,c.z),f(l.x,_+.3,l.z),f(t[o].x,n,t[o].z),f(t[a].x,n,t[a].z),$,4),s(f(t[a].x,n,t[a].z),f(t[o].x,n,t[o].z),f(e[o].x,_+.3,e[o].z),f(e[a].x,_+.3,e[a].z),$,4)}}else if(i===4){let e=e=>Math.hypot(r[(e+1)%4].x-r[e].x,r[(e+1)%4].z-r[e].z),t=e(0)+e(2)<=e(1)+e(3)?0:1,n=e=>({x:(r[e].x+r[(e+1)%4].x)/2,z:(r[e].z+r[(e+1)%4].z)/2}),i=n(t),a=n(t+2),o=Math.hypot(a.x-i.x,a.z-i.z)||1,c=Math.min(m/2,o/2-.5),l=_+.3+c*.5,p=f(i.x+(a.x-i.x)/o*c,l,i.z+(a.z-i.z)/o*c),h=f(a.x-(a.x-i.x)/o*c,l,a.z-(a.z-i.z)/o*c),g=e=>f(r[e%4].x,_+.3,r[e%4].z);for(let e=0;e<4;e++){let t=u(r[e],r[(e+1)%4]);v(r[e],r[(e+1)%4],-t.x,-t.z)}d.tri(g(t),g(t+1),p,$,4),d.tri(p,g(t+1),g(t),$,4),d.tri(g(t+2),g(t+3),h,$,4),d.tri(h,g(t+3),g(t+2),$,4),s(g(t+1),g(t+2),h,p,$,4),s(g(t+3),g(t+4),p,h,$,4)}else{let e=0,t=0;for(let n of r)e+=n.x/i,t+=n.z/i;let n=f(e,_+a*.22,t);for(let e=0;e<i;e++){let t=r[e],a=r[(e+1)%i],o=u(t,a);v(t,a,-o.x,-o.z),d.tri(f(t.x,_+.3,t.z),f(a.x,_+.3,a.z),n,$,4),d.tri(f(a.x,_+.3,a.z),f(t.x,_+.3,t.z),n,$,4)}}}else{o(t.x,t.z,t.yaw,-t.l/2,t.l/2,-t.w/2,t.w/2,n,0,t.h,t.kind===`rows`?Q:[.87,.8,.62],3,$);let e=Math.cos(t.yaw),r=Math.sin(t.yaw),i=Math.max(1,Math.floor(t.h/5)),a=(i,a,o)=>f(t.x+e*i-r*a,n+o,t.z+r*i+e*a),s=(e,t,n,r,i,a)=>{d.quad(e,t,n,r,i,a),d.quad(r,n,t,e,i,a)};for(let[e,n,r]of[[!0,t.l/2,t.w/2],[!1,t.w/2,t.l/2]])for(let o of[-1,1]){let c=Math.floor((n*2-4)/4.2);for(let l=0;l<c;l++)for(let u=0;u<i;u++){let d=-n+2+(l+.5)*((n*2-4)/c),f=1.6+u*5+(t.h-i*5)/2,p=f+2.6,m=(t,n,i)=>e?a(t,o*(r+i),n):a(o*(r+i),t,n);s(m(d-.85,f-.2,.06),m(d+.85,f-.2,.06),m(d+.85,p+.25,.06),m(d-.85,p+.25,.06),Q,3),s(m(d-.6,f,.09),m(d+.6,f,.09),m(d+.6,p,.09),m(d-.6,p,.09),[.1,.11,.13],4)}}}}}for(let n of u.castles??[]){let i=n.body.length,o=n.body.reduce((e,t)=>e+t.x,0)/i,s=n.body.reduce((e,t)=>e+t.z,0)/i,c=e.heightAt(o,s),l=c-n.moatDepth,u=c+n.height,p=[.74,.71,.63],m=[.6,.58,.53],h=[.36,.43,.24],g=(e,t,n,r,i,a)=>{d.quad(e,t,n,r,i,a),d.quad(r,n,t,e,i,a)},_=(e,n,r,i,o)=>{let s=[...e,...n.flat()];for(let[c,l,u]of t.triangulateShape(e.map(e=>new a(e.x,e.z)),n.map(e=>e.map(e=>new a(e.x,e.z))))){let e=s[c],t=s[l],n=s[u];d.tri(f(e.x,r,e.z),f(t.x,r,t.z),f(n.x,r,n.z),i,o),d.tri(f(n.x,r,n.z),f(t.x,r,t.z),f(e.x,r,e.z),i,o)}};_(n.moat,[n.body],l,Ht,0);for(let e=0;e<n.moat.length;e++){let t=n.moat[e],r=n.moat[(e+1)%n.moat.length],i=Math.hypot(r.x-t.x,r.z-t.z)||1,a=-(r.z-t.z)/i,u=(r.x-t.x)/i;a*((t.x+r.x)/2-o)+u*((t.z+r.z)/2-s)<0&&(a=-a,u=-u);let d=c+n.outerWall,p=1.8;g(f(t.x,l,t.z),f(r.x,l,r.z),f(r.x,d,r.z),f(t.x,d,t.z),m,3),g(f(t.x+a*p,c-.5,t.z+u*p),f(r.x+a*p,c-.5,r.z+u*p),f(r.x+a*p,d,r.z+u*p),f(t.x+a*p,d,t.z+u*p),m,3),g(f(t.x,d,t.z),f(r.x,d,r.z),f(r.x+a*p,d,r.z+u*p),f(t.x+a*p,d,t.z+u*p),m,3)}for(let e=0;e<i;e++){let t=n.body[e],r=n.body[(e+1)%i];g(f(t.x,l,t.z),f(r.x,l,r.z),f(r.x,u-.6,r.z),f(t.x,u-.6,t.z),p,3)}_(n.body,n.courts,u-.6,m,3);for(let e of n.courts)for(let t=0;t<e.length;t++){let n=e[t],r=e[(t+1)%e.length];g(f(n.x,c-.3,n.z),f(r.x,c-.3,r.z),f(r.x,u-.6,r.z),f(n.x,u-.6,n.z),p,3)}for(let e of n.towers){let t=u-l;r(e.x,e.z,l,[[e.r*1.06,0],[e.r,t*.18],[e.r,t],[e.r*.86,t],[0,t]],20,p,3);for(let t=0;t<12;t++){let n=t/12*Math.PI*2,r=n+Math.PI*2/24,i=e.r*.86,a=e.r,o=(t,n,r)=>f(e.x+Math.cos(t)*n,u+r,e.z+Math.sin(t)*n);g(o(n,a,0),o(r,a,0),o(r,a,1.5),o(n,a,1.5),p,3),g(o(n,i,0),o(r,i,0),o(r,i,1.5),o(n,i,1.5),p,3),g(o(n,i,1.5),o(r,i,1.5),o(r,a,1.5),o(n,a,1.5),p,3)}}for(let e=0;e<n.bastion.length;e++){let t=n.bastion[e],r=n.bastion[(e+1)%n.bastion.length];g(f(t.x,l,t.z),f(r.x,l,r.z),f(r.x,c+2,r.z),f(t.x,c+2,t.z),m,3)}_(n.bastion,[],c+2,h,0);for(let e of n.bridges){let t=e.b.x-e.a.x,n=e.b.z-e.a.z,r=Math.hypot(t,n)||1,i=t/r,a=n/r,o=-a*e.width/2,s=i*e.width/2;e.up?g(f(e.a.x+o,c,e.a.z+s),f(e.a.x-o,c,e.a.z-s),f(e.a.x-o+i*.4,c+r,e.a.z-s+a*.4),f(e.a.x+o+i*.4,c+r,e.a.z+s+a*.4),Wt,1):g(f(e.a.x+o,c,e.a.z+s),f(e.a.x-o,c,e.a.z-s),f(e.b.x-o,c,e.b.z-s),f(e.b.x+o,c,e.b.z+s),Wt,1)}}let l=u.walls.find(e=>e.id===`kremlin`)?.pts??[],p=(e,t)=>l.some((n,r)=>{let i=l[r+1];if(!i)return!1;let a=i.x-n.x,o=i.z-n.z,s=a*a+o*o||1,c=Math.max(0,Math.min(1,((e-n.x)*a+(t-n.z)*o)/s));return Math.hypot(n.x+a*c-e,n.z+o*c-t)<50});for(let t of u.towers){if(lt(t.name))continue;let i=p(t.x,t.z)?6:5;if(t.tent!==void 0){let n=e.heightAt(t.x,t.z)-1.5,a=t.shape===`round`?16:4,o=t.shape===`round`?0:Math.PI/4,s=(t.gate?8.5:6)*(t.shape===`round`?1:1.414);if(t.tent<=0){r(t.x,t.z,n,[[s*1.3,0],[s*1.3,t.height],[0,t.height]],16,Q,3);continue}r(t.x,t.z,n,[[s,0],[s,t.height],[s*1.1,t.height],[s*1.1,t.height+2.2],[s*.62,t.height+2.2],[s*.62,t.height+t.tent*.34]],a,Z,i,o),r(t.x,t.z,n+t.height+t.tent*.34,[[s*.7,0],[s*.2,t.tent*.56],[0,t.tent*.66]],t.shape===`round`?16:8,Jt,4,o);continue}let a=e.heightAt(t.x,t.z)-1.5,s=t.shape===`round`?6.5:5.5,c=t.shape===`round`?16:4,l=t.shape===`round`?0:Math.PI/4,u=(e,n)=>Array.from({length:c},(r,i)=>{let o=l+i/c*Math.PI*2;return f(t.x+Math.cos(o)*n,a+e,t.z+Math.sin(o)*n)});if(t===n){let{radius:e,half:n,spring:r,front:s}=gt,c=a+1.5,l=t.height-1.5,u=[.31,.18,.14];for(let r of[-1,1]){let i=r*e,a=r*(e+.12);o(t.x,t.z,0,Math.min(i,a),Math.max(i,a),-s,-n,c,-2,10.6,Z,5.25),o(t.x,t.z,0,Math.min(i,r*n),Math.max(i,r*n),-n,n,c,-2,l,Z,5.25)}let p=(n,i,a=!1)=>{let o=Math.PI*n/16;return f(t.x+e*Math.cos(o),c+(a?l:r+e*Math.sin(o)),t.z+i)};for(let e=0;e<16;e++){for(let t of[-n,n])d.quad(p(e,t),p(e+1,t),p(e+1,t,!0),p(e,t,!0),Z,i);d.quad(p(e,-s),p(e+1,-s),p(e+1,n),p(e,n),u,i)}}let m=u(0,s*(t.shape===`round`?1:1.414)),h=u(t.height,s*(t.shape===`round`?1:1.414)),g=u(t.height,s*(t.shape===`round`?1.12:1.58)),_=f(t.x,a+t.height+s*1.25,t.z);for(let e=0;e<c;e++){let r=(e+1)%c;t!==n&&d.quad(m[r],m[e],h[e],h[r],Z,i),d.tri(g[r],g[e],_,Wt,1)}}}let b=new g;return b.setAttribute(`position`,new _(d.pos,3)),b.setAttribute(`normal`,new _(d.nor,3)),b.setAttribute(`color`,new _(d.col,3)),b.setAttribute(`aKind`,new _(d.kind,1)),b.computeBoundingSphere(),b}function $t(e){let t=e?.castles??[];if(!t.length)return null;let n=1/0,r=-1/0,i=1/0,a=-1/0;for(let e of t)for(let t of e.moat)n=Math.min(n,t.x),r=Math.max(r,t.x),i=Math.min(i,t.z),a=Math.max(a,t.z);n-=4,i-=4,r+=4,a+=4;let o=new Uint8Array(262144),s=(e,t,n)=>{let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++){let o=n[i],s=n[a];o.z>t!=s.z>t&&e<(s.x-o.x)*(t-o.z)/(s.z-o.z)+o.x&&(r=!r)}return r};for(let e=0;e<256;e++)for(let c=0;c<256;c++){let l=n+(c+.5)/256*(r-n),u=i+(e+.5)/256*(a-i);for(let n of t)s(l,u,n.moat)&&!s(l,u,n.body)&&(n.towers.some(e=>Math.hypot(l-e.x,u-e.z)<e.r-.3)||(o[(e*256+c)*4]=255,o[(e*256+c)*4+3]=255))}return{data:o,n:256,rect:[n,i,r,a]}}function en(e){return new d({uniforms:e,side:2,vertexShader:`attribute vec3 color; attribute float aKind; varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vK;
 void main() { vC = color; vN = normal; vK = aKind; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`
 uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
 uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect;
 ${D}
 ${je}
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
 else if (vK < 1.5) c *= 1.0 - 0.28 * near_ * smoothstep(0.35, 0.5, abs(fract(vW.y / 0.24) - 0.5)); 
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
 }`})}function tn(e,t){if(!e.trace||e.trace.length<3)return null;let n=t*2654435761>>>0,r=()=>{n=n+1831565813>>>0;let e=n;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296},i=e.trace.map(e=>({x:e.x,z:e.z})),a=i[i.length-1],o=i.length>3&&Math.hypot(a.x-i[0].x,a.z-i[0].z)<.5;o&&i.pop();let s=i.length,c=i.reduce((e,t)=>e+t.x,0)/s,l=i.reduce((e,t)=>e+t.z,0)/s,u=(e,t)=>{let n=!1;for(let r=0,a=s-1;r<s;a=r++){let o=i[r],s=i[a];o.z>t!=s.z>t&&e<(s.x-o.x)*(t-o.z)/(s.z-o.z)+o.x&&(n=!n)}return n},d=o?s:s-1,f=(e,t)=>{let n=1/0;for(let r=0;r<d;r++){let a=i[r],o=i[(r+1)%s],c=o.x-a.x,l=o.z-a.z,u=c*c+l*l||1,d=Math.max(0,Math.min(1,((e-a.x)*c+(t-a.z)*l)/u));n=Math.min(n,Math.hypot(e-a.x-c*d,t-a.z-l*d))}return n},p=Math.sin(e.yaw),m=-Math.cos(e.yaw),h=[],g=[],_=(e,t,n,r,i,a,o)=>{let s=Math.hypot(n,r)||1;o.push({pts:[{x:e-n/s*i/2,z:t-r/s*i/2},{x:e+n/s*i/2,z:t+r/s*i/2}],width:a})};if(o){let e=1/0;for(let t=0;t<24;t++){let n=t/24*Math.PI*2,r=1;for(;r<400&&u(c+Math.cos(n)*r,l+Math.sin(n)*r);)r+=1;e=Math.min(e,r)}e>6&&e<400&&_(c,l,p,m,e*1.6,Math.min(60,e*1.4),h)}else{let e=i[0],t=i[s-1],n=(e.x+t.x)/2,r=(e.z+t.z)/2,a=Math.hypot(t.x-e.x,t.z-e.z),o=c,u=l,d=-1;for(let e of i){let t=Math.hypot(e.x-n,e.z-r);t>d&&(d=t,o=e.x,u=e.z)}let f=o-n,p=u-r,m=Math.hypot(f,p)||1,g=f/m,_=p/m;if(m>8){h.push({pts:[{x:n-g*6,z:r-_*6},{x:o-g*6,z:u-_*6}],width:Math.max(6,Math.min(40,a*.7))});let e=Math.min(6,m-7);h.push({pts:[{x:n-g*40,z:r-_*40},{x:n-g*4,z:r-_*4},{x:n+g*e,z:r+_*e}],width:6})}}for(let e=0,t=0;e<2&&t<80;t++){let t=c+(r()-.5)*60,n=l+(r()-.5)*60;!u(t,n)||f(t,n)<5||(_(t,n,r()-.5,r()-.5,1.4+r()*.8,1.6+r()*.8,g),e++)}for(let e=0;e<6;e++){let e=Math.floor(r()*d),t=i[e],n=i[(e+1)%s],a=.15+r()*.7,o=-(n.z-t.z),c=n.x-t.x,l=Math.hypot(o,c)||1;o/=l,c/=l;let f=t.x+(n.x-t.x)*a,p=t.z+(n.z-t.z)*a;u(f+o*2,p+c*2)&&(o=-o,c=-c);let m=10+r()*45;_(f+o*m,p+c*m,r()-.5,r()-.5,1.4+r()*.9,1.6+r()*.9,g)}for(let e=0;e<6;e++){let t=e<4,n=t?15+r()*70:12+r()*50,i=(r()-.5)*50,a=c+p*(t?n:-n)-m*i,o=l+m*(t?n:-n)+p*i;if(u(a,o)||f(a,o)<6)continue;let s=(r()-.5)*.25;_(a,o,p*Math.cos(s)-m*Math.sin(s),m*Math.cos(s)+p*Math.sin(s),5+r()*9,.5+r()*.3,g)}return{trodden:h,marks:g}}function nn(e,t,n=t.length){let r=[],i=[],a=[];for(let[o,s]of t.entries()){let t=n===`shot`?s.width<1?4:2:o>=n?0:-1,c=[];for(let e=0;e<s.pts.length-1;e++){let t=s.pts[e],n=s.pts[e+1],r=Math.max(1,Math.ceil(Math.hypot(n.x-t.x,n.z-t.z)/6));for(let e=0;e<r;e++)c.push({x:t.x+(n.x-t.x)*e/r,z:t.z+(n.z-t.z)*e/r})}c.push(s.pts[s.pts.length-1]);for(let e=0;e<2;e++)for(let e=1;e<c.length-1;e++)c[e]={x:(c[e-1].x+2*c[e].x+c[e+1].x)/4,z:(c[e-1].z+2*c[e].z+c[e+1].z)/4};let l=s.width/2;for(let n=0;n<c.length-1;n++){let o=c[n],s=c[n+1],u=Math.hypot(s.x-o.x,s.z-o.z)||1,d=-(s.z-o.z)/u,f=(s.x-o.x)/u,p=(t,n)=>{let r=t.x+d*l*n,i=t.z+f*l*n;return[r,e.heightAt(r,i)+.14,i]},m=[];for(let[e,t]of[[o,-1],[s,1],[s,-1],[o,-1],[o,1],[s,1]]){let n=p(e,t);m.push([n[0],n[1],n[2],t])}for(let e of m)r.push(e[0],e[1],e[2]),i.push(e[3]);let h=t<0?-1:t+n/(c.length-1),g=t<0?-1:t+(n+1)/(c.length-1);a.push(h,g,g,h,h,g)}}let o=new g;return o.setAttribute(`position`,new _(r,3)),o.setAttribute(`aSide`,new _(i,1)),o.setAttribute(`aWear`,new _(a,1)),o.computeBoundingSphere(),o}function rn(e){return new d({uniforms:e,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:`attribute float aSide; attribute float aWear; varying float vWear; varying float vS; varying vec3 vW;
 void main() { vWear = aWear; vS = aSide; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`
 uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
 uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect; uniform float uRainFilm;
 ${D}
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
 float a = 1.0 - smoothstep(0.7, 1.0, s + (n2(vW.xz * 0.35) - 0.5) * 0.25);
 if (vWear > 1.5) {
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
 }`})}var an=Math.PI*2,on=[2507107,10238762,3428972,15062968,13217667,2630950,10040108,13866351,5124384,11635273,2892062,11570001,9920569,5327170,16241546,8485211,8468013,9851186,10584141,13011793,14927245];function sn(e){let t=e.getAttribute(`position`),n=e.getAttribute(`normal`),r=e.index,i=new l,a=new l,o=new l;for(let e=0;e<r.count;e+=3){let s=r.getX(e),c=r.getX(e+1),l=r.getX(e+2);i.fromBufferAttribute(t,s),a.fromBufferAttribute(t,c).sub(i),o.fromBufferAttribute(t,l).sub(i),a.cross(o).dot(i.fromBufferAttribute(n,s))<0&&(r.setX(e+1,l),r.setX(e+2,c))}}function cn(t,n,r,a,o={}){let s=on.map((e,t)=>new h(o[t]??e)),c=r.getAttribute(`part`),l=new Float32Array(c.count*3);for(let e=0;e<c.count;e++)s[c.getX(e)].toArray(l,3*e);r.setAttribute(`color`,new w(l,3)),sn(r);let d=new e(r,new i({vertexColors:!0}),a);return d.name=n,d.instanceMatrix.setUsage(u),d.receiveShadow=!0,t.add(d),d}var ln=class{c=1;s=0;dy=0;dz=0;stretch=1;pose(e,t,n,r=0,i=0,a=1){this.stretch=a,this.c=Math.cos(n),this.s=Math.sin(n),this.dy=r+e*(1-a*this.c)+t*a*this.s,this.dz=i+t*(1-a*this.c)-e*a*this.s}};function un(e,t){let n=new ne;j(n,`hero`,{tack:t?`team`:`cavalry`});let r=t?n.bone.flatMap((e,t)=>e===P.body&&n.part[t]===N.boots&&n.pos[3*t+2]>1.3?[t]:[]):[];A(n,`hero`,`bicorne`,ee,{unarmed:!0}),n.ell([0,1.697,.067],[.19,.105,.143],P.body,N.coat,12),n.ell([0,2.426,.05],[.127,.087,.125],P.head,N.headgear,12),n.ell([-.09,2.455,-.037],[.04,.043,.021],P.head,N.plume,9),n.ell([-.09,2.455,-.055],[.02,.022,.009],P.head,N.metal),n.lathe([[1.79,.17,.124,.05],[1.85,.17,.124,.05]],0,P.body,N.belts,12),n.box(.063,.064,.013,[0,1.82,-.077],P.body,N.metal);for(let e of[-1,1]){for(let t=0;t<4;t++)n.ell([e*.078,1.89+.07*t,-.085],[.011,.011,.01],P.body,N.metal,6,3);n.cap([e*.048,2.36,.137],[e*.05,2.23,.151],.047,.036,P.head,N.belts),n.ell([e*.088,1.845,-1.06],[.013,.025,.023],P.hhead,N.metal,6,4)}let i=n.geometry(),a=cn(e,t?`Carter`:`Mounted escort`,i,1,t?{[N.coat]:8933425,[N.cuffs]:7356718,[N.lapels]:11901296}:{[N.hide]:11905430,[N.cuffs]:10106920});a.material.onBeforeCompile=e=>O(e,!0);let o=i.getAttribute(`position`),s=i.getAttribute(`normal`);o.setUsage(u),s.setUsage(u),i.boundingSphere=new x(new l(0,1.3,0),2.4);let c=Array.from({length:P.seat+1},()=>new ln),d=[M.fore,M.fore,M.hind,M.hind],f=t?[.25,.75,0,.5]:[0,.5,.5,0],p=t?1.12:1.7,m=t?.61:.44,h=new E,g=new E;return(e,i,l,u,_,v,y=0,x=0)=>{let S=l/p,C=Math.sin(2*an*S),w=_*(t?.012:.027)*C,T=.04*Math.sin(u*1.7)+_*.05*C+v*.23;c[P.body].pose(0,0,0,w),c[P.neck].pose(1.38,-.62,T,w),c[P.tail].pose(1.43,.84,-.14-.12*Math.sin(u*2.1),w),c[P.hhead]=c[P.neck],c[P.torso]=c[P.seat]=c[P.body],c[P.head].pose(2.24,.05,-.042*C-.04*Math.sin(.98*u)-.31*v,w),c[P.foreArmL].pose(1.88,.05,1.54,w),c[P.foreArmR]=c[P.foreArmL],c[P.upperArmL]=c[P.upperArmR]=c[P.body];for(let e=0;e<4;e++){let{z:n,top:r,knee:i,fetlock:a}=d[e],o=e<2?0:M.hind.hockBack,s=b.euclideanModulo(S-f[e],1),l=Math.max(0,(s-m)/(1-m)),u=(s<m?s-m/2:m*(.5-l*l*(3-2*l)))*p*_,h=Math.sin(Math.PI*l)*(t?.135:.21)*_,g=e<2?v:0,y=w+h*.45+g*.27,x=u*.48+(e<2?-.85:.75)*h-g*.47,C=h+g*.53,T=u-g*.3;c[P.legFL+2*e].pose(r,n,-Math.atan2(x+o,r+w-i-y)+Math.atan2(o,r-i),w,0,Math.hypot(r+w-i-y,x+o)/Math.hypot(r-i,o)),c[P.legFLlow+2*e].pose(i,n+o,Math.atan2(x-T+o*.7,i+y-a-C)-Math.atan2(o*.7,i-a),y,x,Math.hypot(i+y-a-C,x-T+o*.7)/Math.hypot(i-a,o*.7)),c[P.hoofFL+e].pose(a,n,-1.7*h-g*.95,C,T)}for(let e=0,t=0;e<n.bone.length;e++,t+=3){let r=c[n.bone[e]],i=n.pos[t+1],a=n.pos[t+2],l=n.nrm[t+1],u=n.nrm[t+2];o.setXYZ(e,n.pos[t],r.stretch*(r.c*i-r.s*a)+r.dy,r.stretch*(r.s*i+r.c*a)+r.dz),s.setXYZ(e,n.nrm[t],r.c*l-r.s*u,r.s*l+r.c*u)}if(t){let e=y-i,t=Math.sin(e),a=Math.cos(e);for(let e of r){let r=n.pos[e*3]+Math.sign(n.pos[e*3])*.04,i=x-1.29+n.pos[e*3+2]-1.4;o.setXYZ(e,r*a+i*t,n.pos[e*3+1]-.1,i*a-r*t)}}o.needsUpdate=s.needsUpdate=!0;let E=.5*v;g.makeRotationX(E).setPosition(0,.6*Math.sin(E),.6*(1-Math.cos(E))),h.makeRotationY(i).setPosition(e).multiply(g),a.setMatrixAt(0,h),a.instanceMatrix.needsUpdate=!0,a.computeBoundingSphere()}}var dn=.69;function fn(e,t){let n=new ne,r=new ne;n.box(1.66,.1,.12,[0,dn,0],P.root,N.steel),n.box(1.12,.08,1.9,[0,.8,0],P.root,N.wood);for(let e of[-1,1]){n.box(.075,.09,2.34,[e*.34,.85,-.34],P.root,N.wood,[1,1],.05);for(let t=0;t<4;t++){let r=.91+t*.14;n.box(.05,.116,1.96,[e*.56,r,0],P.root,t%2?N.wood:N.pack),n.box(1.1,.116,.045,[0,r,e*.92],P.root,t%2?N.pack:N.wood)}for(let t of[-.86,0,.86]){n.box(.07,.69,.062,[e*.6,1.09,t],P.root,N.wood);for(let r of[.91,1.33])n.ell([e*.64,r,t],[.012,.021,.021],P.root,N.steel,5,3)}for(let t of[-.62,.05,.6]){let r=e*.25;if(t<0&&e<0){n.cyl(.25,.21,.59,[r,1.14,t],P.root,N.pack,12);for(let e=0;e<4;e++)n.cyl(.25+e*.006,.25+e*.006,.022,[r,1.21+e*.074,t],P.root,N.wood,12),n.ell([r+.12*Math.cos(e*1.57),1.45,t+.12*Math.sin(e*1.57)],[.108,.09,.106],P.root,N.metal)}else{let i=1.17+.05*e+.08*t;n.ell([r,i,t],[.25,.41,.29],P.root,N.trousers,9,7),n.cyl(.09,.045,.11,[r,i+.43,t],P.root,N.trousers,7),n.cyl(.077,.076,.028,[r,i+.38,t],P.root,N.belts,7)}}}r.wheel(dn,.085,[0,0,0],P.root,N.steel,32,!1),r.wheel(.12,.22,[0,0,0],P.root,N.wood,12),r.wheel(.067,.25,[0,0,0],P.root,N.steel,10);for(let e=0;e<24;e++){let t=e*an/24;r.box(.08,.064,.176,[0,.652*Math.cos(t),.652*Math.sin(t)],P.root,N.wood,[1,1],t),e<6&&r.box(.047,1.29,.046,[0,0,0],P.root,N.wood,[1,1],2*t)}let i=cn(e,`Flour carts`,n.geometry(),t),a=cn(e,`Rolling wheels`,r.geometry(),t*2),o=new E,s=new E;return(e,t,n,r)=>{o.makeRotationY(n).setPosition(t),i.setMatrixAt(e,o);for(let t=0;t<2;t++)s.makeRotationX(-r/dn).setPosition(t===0?-.74:.74,dn,0),a.setMatrixAt(2*e+t,s.premultiply(o));i.instanceMatrix.needsUpdate=a.instanceMatrix.needsUpdate=!0,i.computeBoundingSphere(),a.computeBoundingSphere()}}function pn(t,n){let r=te(`light`),i=r.getAttribute(`part`),a=r.getAttribute(`position`);r.setIndex(Array.from(r.index.array).filter(e=>i.getX(e)!==N.flash&&a.getZ(e)<4));let o=cn(t,`Bronze silhouettes`,r,2,{[N.wood]:7630150,[N.metal]:9990977}),s=new e(new p(1,1),new d({transparent:!0,depthWrite:!1,uniforms:{light:{value:1}},vertexShader:`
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
      }`}),16);s.name=`Drifting street haze`,s.frustumCulled=!1,t.add(s);let c=new E;return n.set(-5.48,1.45,10.65),(e,t)=>{let r=t>=13&&t<17.5;s.visible=r,s.material.uniforms.light.value=.76+.16*Math.cos((t-13)*.55);for(let t=0;t<2;t++){let i=n.x-t*1.86,a=n.z+.48*t,l=b.euclideanModulo(e+t*4.5,9),u=r?.09*Math.sin(l*8)*Math.exp(-3*l):0;if(o.setMatrixAt(t,c.makeRotationY(-.24+t*.14).setPosition(i,0,a+u)),r)for(let e=0;e<8;e++){let n=Math.min(l/8,1),r=Math.sin(Math.PI*n)*(3.2+.22*e);s.setMatrixAt(t*8+e,c.makeScale(r,r,r).setPosition(i+.35+2.7*n+1.1*Math.sin(e*3.8)*n,1.15+(2.1+.32*e)*n,a-1.7+Math.cos(e*1.9)*(.4+n)))}}o.instanceMatrix.needsUpdate=s.instanceMatrix.needsUpdate=!0,o.computeBoundingSphere()}}var mn=new n([[3.91,33.55],[3.99,29.3],[4.34,24.2],[4.14,19.6],[3.91,14],[4.48,12.63],[5.85,12.06],[7.22,12.63],[7.79,14],[7.72,18.4],[7.28,23.55],[7.45,28.85],[7.79,33.55],[7.22,34.92],[5.85,35.49],[4.48,34.92]].map(([e,t])=>new l(e,0,t)),!0,`centripetal`),hn=mn.getLength()/2;function gn(e,t){return mn.getPointAt(b.euclideanModulo(e,hn*2)/(hn*2),t)}function _n(t,n){let r=n===`bastille`,i={horse:new l,cart:new l,artillery:new l},a=fn(t,r?2:1),o=un(t,!0),s=r?un(t,!1):void 0,c=r?pn(t,i.artillery):void 0,u=new e(new p(1,1).rotateX(-Math.PI/2),new d({transparent:!0,depthWrite:!1,vertexShader:`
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
 }`}),r?5:2);u.frustumCulled=!1,u.name=`Traffic · contact shadows`,t.add(u);let f=new E,m=new l;function h(e,t,n,r,i){u.setMatrixAt(e,f.makeRotationY(n).scale(m.set(r,1,i)).setPosition(t.x,.027,t.z))}r&&(h(3,new l(-8.82,0,14.1),-1.36,2.1,3.4),h(4,i.artillery,0,6,3));let g=new l,_=new l,v=new l,y=new l,x=new l;function S(e,t){return gn(e,t),gn(e+.56,y),gn(e-.56,x),Math.atan2(x.x-y.x,x.z-y.z)}r&&a(1,new l(-8.82,0,14.1),-1.36,0);let C=NaN,w=NaN;function T(e,t){if(C===e&&w===t)return;C=e,w=t;let n=e*(r?1.24:.98),l=n+hn+10.6,d=S(l,g);gn(l-2.56,_);let f=Math.atan2(_.x-g.x,_.z-g.z);if(a(0,_,f,n),h(0,g,d,1.35,2.95),h(1,_,f,2.38,3.25),u.instanceMatrix.needsUpdate=!0,o(g,d,n,e,1,0,f,_.distanceTo(g)),i.horse.copy(g),i.horse.y=2,i.cart.copy(_),i.cart.y=1.55,s){let r=b.euclideanModulo(n,hn)/hn,i=Math.min(1,r*1.38),a=n+(i*i*(3-2*i)-r)*hn,o=t>=13&&t<17.5?Math.sin(Math.PI*Math.max(0,(r-.78)/.22))**4:0,c=S(a+13.8,v);h(2,v,c,1.4,3),s(v,c,a,e,Math.min(1,7*i*(1-i)),o)}c?.(e,t)}return T(0,15.5),{update:T,positions:i}}function vn(){let e=new AudioContext,t=e.createGain(),n=e.createDelay(1),r=e.createGain(),i=new Map,a=!1;function o(e){e.onended=null,e.disconnect();for(let t of i.get(e))t.disconnect();i.delete(e)}t.gain.value=.55,t.connect(e.destination),n.delayTime.value=.19,r.gain.value=.24,n.connect(r).connect(n),r.connect(t);let s=e.createBuffer(1,2*e.sampleRate,e.sampleRate),c=s.getChannelData(0),l=1789;for(let e=0;e<c.length;e++)l=Math.imul(l,1664525)+1013904223|0,c[e]=l/2147483648;function u(n,r){let a=e.createBufferSource(),o=e.createBiquadFilter(),c=e.createGain();return a.buffer=s,a.loop=!0,o.type=`bandpass`,o.frequency.value=n,o.Q.value=r,c.gain.value=0,a.connect(o).connect(c).connect(t),i.set(a,[o,c]),a.start(0,n%1.3),c.gain}let d=u(1460,.58),f=u(244,2.6),p=u(525,3.1),m=u(94,1.7);function h(r,a,c,l=0,u=!1,d=.005){if(a<2e-4)return;let f=e.currentTime+l,p=e.createGain(),m;if(u){let t=e.createBufferSource(),n=e.createBiquadFilter();t.buffer=s,n.type=`lowpass`,n.frequency.value=r,t.connect(n).connect(p),m=t,i.set(m,[n,p])}else{let t=e.createOscillator();t.frequency.value=r,t.connect(p),m=t,i.set(m,[p])}p.gain.setValueAtTime(0,f),p.gain.linearRampToValueAtTime(a,f+d),p.gain.exponentialRampToValueAtTime(1e-4,f+c),p.connect(t),p.connect(n),m.onended=()=>o(m),m.start(f),m.stop(f+c+.05)}let g=-1,_=0,v=0,y=e=>1/(1+(e/12)**2),b=(e,t=0)=>Math.floor((_+t)/e)>Math.floor((g+t)/e);function x(e,t){e.setTargetAtTime(t,v,.15)}return{async play(){a||await e.resume()},async pause(){a||await e.suspend()},dispose(){if(!a){a=!0,t.disconnect(),n.disconnect(),r.disconnect();for(let e of i.keys())e.stop(),o(e);e.close()}},update(t){if(a||e.state!==`running`)return;_=t.seconds,v=e.currentTime;let n=y(t.crowd)*(.85+.15*Math.sin(_*2.1));if(x(f,.47*n),x(p,.23*n*(1+.4*Math.sin(_*3.3))),x(d,y(t.water)*(.09+.036*Math.sin(_*2.7)+.018*Math.sin(_*4.7))),x(m,.37*y(t.wheels)),x(r.gain,t.indoors?.49:.21),(g<0||Math.abs(g-_)>2)&&(g=_-.01),t.walking&&b(.43)&&h(830,.27,.16,0,!0),b(.34)&&(h(125,.074*y(t.wheels),.12),h(1870,.21*y(t.wheels),.08,.036,!0)),b(t.church?13:6.8,1)){let e=t.church?.054:.024;for(let[t,n]of[[.5,.68],[1,1],[1.2,.3],[2.005,.43],[2.71,.23]])h(247*t,e*n,5/t**.43)}if(t.indoors&&b(5,2)){let e=[146.83,130.81,110,146.83][Math.floor((_+2)/5)%4];for(let t of[1,1.5,2,3.004])h(e*t,.061/t,7.6,0,!1,1.2)}t.reports&&b(4.5)&&(h(660,.44,.86,0,!0),h(56,.15,.74),h(3400,.23,.16,.6,!0)),g=_}}}export{xe as A,Ue as C,Me as D,Be as E,ye as F,fe as I,me as L,Te as M,he as N,Ae as O,ve as P,pe as R,Ne as S,Pe as T,ft as _,Xt as a,We as b,rn as c,Lt as d,wt as f,bt as g,gt as h,nn as i,Ee as j,je as k,tn as l,_t as m,sn as n,$t as o,Ct as p,_n as r,Zt as s,vn as t,en as u,dt as v,Ie as w,Fe as x,ut as y,ae as z};
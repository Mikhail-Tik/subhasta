import{O as e}from"./three-DOMsztqM.js";import{H as t,Mt as n,N as r,Q as i,R as a,Rt as o,St as s,Wt as c,Z as l,at as u,dt as d,ft as f,jt as p,vt as m,wt as h}from"./index-Ejh6nPGe.js";import{A as g,E as _,O as v,bt as y,xt as b}from"./timemachine-DN9f6ryS.js";import{E as x,O as S,a as C,c as w,d as T,f as E,g as D,i as O,k,l as A,m as ee,n as te,o as j,s as M,t as N,u as P,v as ne,w as re}from"./geometry-C9OoRCdz.js";import{c as ie,f as ae,m as F,p as oe,t as se,u as ce}from"./walk-BpERIXVJ.js";var le=e=>e-Math.floor(e),I=e=>{let t=le(e*.1031);return t*=t+33.33,t*=t+t,le(t)},ue=15.592,L=3*.65;function de(e,t,n,r,i){let a=Math.max(i.ranks,1),o=i.fileSpacing,s=i.rankSpacing,c=I(n*91.7)-.5,l=I(n*37.3)-.5;if(e===`line`){let e=Math.ceil(r/a),n=Math.floor(t/a),i=t%a;return{x:(n-(e-1)*.5)*o+c*.14,z:i*s+l*.13,turn:0,rank:i}}if(e===`column`){let e=Math.max(i.columnFiles,1),n=t%e,r=Math.floor(t/e);return{x:(n-(e-1)*.5)*o+c*.15,z:r*s+Math.floor(r/a)*L+l*.14,turn:0,rank:r%a}}if(e===`open`){let e=o/.62,n=Math.floor(t/2),i=t%2;return{x:(n-(Math.ceil(r/2)-1)*.5)*9*e+(i-.5)*1.3*e+c*2.5*e,z:n%2*6*e+l*3*e,turn:c*.4,rank:i}}if(e===`march`){let e=t%8,n=Math.floor(t/8);return{x:(e-3.5)*Math.max(o,.7)+c*.22,z:n*Math.max(s*2,1.3)+l*.3,turn:c*.12,rank:n}}if(e===`team`){let e=Math.floor(t/4),n=t%4,r=Math.floor(n/2),a=n%2;return{x:(e-(i.files-1)*.5)*o+(a===0?.62:-.62)+c*.04,z:(r===0?P[0]:P[1])+l*.06,turn:Math.PI+c*.04,rank:0}}if(e===`crew`||e===`escort`){let n=Math.max(i.crewPerGun,1),r=Math.floor(t/n),a=t%n,s=(r-(i.files-1)*.5)*o;if(e===`escort`)return{x:s+(a%2==0?-1.55:1.55)+c*.25,z:-.6-Math.floor(a/2)*1.5+l*.3,turn:c*.1,rank:0};let u=[[-.85,-2.3],[.85,-2.3],[-1.15,.3],[1.15,.3],[0,3.3],[-1.3,3.1],[1.3,3.1]][a]??[a%2==0?-1.45:1.45,6.9+Math.floor((a-7)/2)*.9];return{x:s+u[0]+c*.2,z:u[1]+l*.2,turn:0,rank:0}}return{x:0,z:0,turn:0,rank:0}}function fe(e,t,n,r,i,a,o,s,c){let l=I(r*53.9)-.5,u=I(r*67.3),d=I(r*79.1),f=0,p=0,m=0,h=0;if(e===`line`||e===`column`)p=o*(.42*Math.sin(a*.09+i*1.7+c*.011)+.2*Math.sin(a*.27+i*.9))+(u-.5)*.42*o,f=o*(l*.24+.05*Math.sin(c*(.15+.2*d)+r*9)),m=o*l*.22;else if(e===`march`){let e=Math.max(0,(t+1)/Math.max(n,1)-.88)/.12;p=o*(e*e*(6+34*u)+(u-.5)*.5),f=o*l*.5}return s>0&&(e===`line`||e===`column`||e===`march`)&&(h=Math.min(1,Math.max(0,s*1.5-d*.75)),f+=h*l*30,p+=h*(u*u*40-7),m+=h*l*.5),{x:f,z:p,turn:m,alone:h}}function pe(e,t,n){let r=I(e*83.9),i=I(e*97.1);return{x:.34*Math.sin(n*(.22+.3*r)+i*40),z:.4+.42*Math.sin(n*(.3+.35*i)+r*40)+t*(.25+1.5*r*i)}}var me=e=>{let t=Math.min(1,Math.max(0,e)),n=.12;return t<n?t*t/(2*n*.88):t>.88?1-(1-t)*(1-t)/(2*n*.88):(t-n/2)/.88},he={pace:1.25,give:.6},ge=(e,t,n)=>{let r=t-e,i=r>110?[.3+.2*I(n*3.7),.68+.18*I(n*5.1)]:r>50?[.4+.3*I(n*3.7)]:[],a=[],o=e,s=e=>{a.push({do:`go`,t:(e-o)/he.pace,from:o,to:e}),o=e};return i.forEach((t,i)=>{let c=e=>I(n*11.3+i*2.9+e),l=5+9*c(.2);s(e+r*t),a.push({do:`check`,t:6+10*c(.4),from:o,to:o},{do:`give`,t:l/he.give,from:o,to:o-l},{do:`check`,t:5+8*c(.6),from:o-l,to:o-l}),o-=l}),s(t),a};function _e(e,t,n){let r=e=>I(t*17.9+e);return e>0?[...ge(0,e,t),{do:`fire`,t:50+24*r(.1),from:e,to:e},{do:`back`,t:n,from:e,to:0},{do:`rally`,t:45+30*r(.3),from:0,to:0}]:[{do:`back`,t:n,from:0,to:e},{do:`rally`,t:60+45*r(.3),from:e,to:e},...ge(e,0,t)]}var ve=[`fold`,`part`,`wheel`],R={foot:1.25,horse:1.8,late:2.5},ye=e=>2+ve.indexOf(e.mode)+3*Math.round((e.split+1)*8)+60*Math.round(e.every*4);function be(e,t,n){let r=Math.max(1,n.ranks);if(e!==`column`)return r*n.rankSpacing+1;let i=Math.ceil(t/Math.max(1,n.columnFiles))-1;return i*n.rankSpacing+Math.floor(i/r)*1.95+1.6}function xe(e,t,n,r,i,a,o,s){let c=Math.cos(e.lean),l=Math.sin(e.lean),u=i*c-a*l-e.off,d,f,p=0;e.every>0&&(u-=e.every*Math.floor(u/e.every+.5));let m=e.split*e.half,h=u<m?-(m+e.half):e.half-m;if(e.mode===`fold`){if(Math.abs(u)>=e.half)return null;f=be(t,n,r),d=(h+f*l)/c}else if(e.mode===`part`)d=h*c,f=-h*l;else{let t=(Math.ceil(n/Math.max(1,r.ranks))-1)*.5*r.fileSpacing,o=i<e.split*t?-1:1;d=o*(t+a)-i,f=t-o*i-a,p=-o*Math.PI/2}let g=Math.hypot(d,f);return{x:d,z:f,far:g,turn:p,gone:Math.min(1,Math.max(0,(e.t-I(o*23.7)*R.late)*(s?R.horse:R.foot)/Math.max(g,.05)))}}function Se(e,t,n,r,i,a,o,s){let c=e&&xe(e,t,n,r,i,a,o,s);return c?{x:c.x*c.gone,z:c.z*c.gone}:{x:0,z:0}}var Ce=(e,t,n=0,r=!1)=>{let i=Math.round(Math.min(1,Math.max(0,e))*100),a=e=>Math.min(1,Math.max(0,e));return t<=0&&n>.001?-(i+(r?.5:0)+a(n)*.49):i+a(t)*.99},we=e=>{let t=Math.abs(e),n=t-Math.floor(t),r=e<0&&n>.4999;return{loose:Math.floor(t)*.01,scatter:e>0?n/.99:0,leave:e<0?(r?n-.5:n)/.49:0,last:r}},z={every:520,go:120,rest:50,back:90,far:84,of:1021,lots:36};function Te(e,t,n,r,i,a,o,s){if(a<=0||t<3||n<.5||n>2.5)return null;let c=Math.floor(e/t),l=(c*c*7+c*73+r*151)%z.of;if(l>=z.lots)return null;let u=(i+l*z.every/z.lots)%z.every,d=u<z.go,f=z.go+z.rest;if(u>=f+z.back)return null;let p=d?u/z.go:Math.min(1,Math.max(0,(u-f)/z.back)),m=p*p*(3-2*p),h=6*p*(1-p)*z.far/(d?z.go:-z.back),g=(d?m:1-m)*a,_=Math.min(1,g*14),v=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},y=Math.PI*v(.05,.3,h)*(o?v(.8,1,a):1);return{x:(n<1.5?-.2:.2)*_,z:z.far*g-(n-1)*s*_,turn:y,s:(y>1.6?1:-1)*z.far*g,part:d&&!o?n<1.5?1:2:3}}function Ee(e,t,n){let r=Math.max(n.ranks,1),i=n.fileSpacing,a=n.rankSpacing,o=(e,t,n)=>[-e,e,t,n];if(e===`line`)return o((Math.ceil(t/r)-1)*.5*i+.1,-.1,(r-1)*a+.1);if(e===`column`)return o((Math.max(n.columnFiles,1)-1)*.5*i+.1,-.1,ke(e,t,n)+.1);if(e===`march`)return o(3.5*Math.max(i,.7)+.15,-.2,ke(e,t,n)+.2);if(e===`open`){let e=i/.62;return o(((Math.ceil(t/2)-1)*4.5+1.95)*e,-1.5*e,7.5*e)}if(e===`square`){let e=Math.ceil(Math.ceil(n.men/4)/Math.max(r,2))*i*.5+Math.max(r,2)*a;return o(e,-e,e)}let s=(n.files-1)*.5*i;if(e===`team`)return o(s+.7,Math.min(...P)-.1,Math.max(...P)+.1);let c=Math.floor(Math.max(0,Math.max(n.crewPerGun,1)-1-(e===`crew`?7:0))/2);return e===`escort`?o(s+1.7,-.8-c*1.5,-.4):o(s+1.6,-2.5,M+c*.9)}function De(e,t,n,r){let i=e===`team`?4:e===`crew`||e===`escort`?Math.max(r.crewPerGun,1):0;return i?n-(2*Math.floor(t/i)-(r.files-1))*r.fileSpacing:-n}function Oe(e,t,n,r,i){let a=Math.max(i.ranks,1),o=i.fileSpacing,s=i.rankSpacing,c=Math.max(1,Math.floor(n/6+.01)),l=Math.min(Math.floor(t/6),c-1),u=t-6*Math.floor(t/6),d=[0,.75,.25,.5,1,.5][u],f=u<3?0:u===3?.5:-.5;if(e===`line`){let e=Math.ceil(r/a)*o,t=e/c,n=e*.5-l*t;return u===0?{x:n-.5*o,z:-.62,turn:0,rank:0}:{x:n-d*t-f*o,z:(a-1)*s+1.3,turn:0,rank:a}}if(e===`column`){let e=Math.max(i.columnFiles,1),t=e*o,n=Math.ceil(r/e),c=Math.max(1,Math.ceil(n/a)),p=Math.min(Math.floor(l/2),c-1),m=l%2,h=p*(a*s+L),g=t*.5-m*t*.5;return u===0?{x:g+(m===0?.75:-.5*o),z:m===0?h:h-.62,turn:0,rank:0}:{x:g-d*t*.5-f*o,z:h+(a-1)*s+.65,turn:0,rank:a}}if(e===`march`){let e=Math.ceil(r/8)*Math.max(s*2,1.3)/c;return{x:(u===0||u===3?1:-1)*(3.5*Math.max(o,.7)+1.1),z:l*e+(u===0?.4:u/6*e),turn:0,rank:0}}return null}function ke(e,t,n){if(e===`line`)return Math.max(n.ranks,1)*n.rankSpacing;if(e===`column`){let e=Math.ceil(t/Math.max(n.columnFiles,1));return e*n.rankSpacing+Math.floor(e/Math.max(n.ranks,1))*L}return e===`march`?Math.ceil(t/8)*Math.max(n.rankSpacing*2,1.3):e===`team`?P[1]+1.5:8}var Ae={dust:[.56,.5,.4,.85],mud:[.17,.125,.085,.95]},je=e=>e>=4&&e<=10?Ae.dust:Ae.mud,B={from:.008,more:.045,band:.004,wound:.022,head:.45},Me=e=>1-Math.exp(-Math.max(0,e)/45);function Ne(e,t){let n=I(e*61.7)<B.from+B.more*t,r=I(e*67.1),i=I(e*19.3);return{dust:.3+.7*I(e*13.1),soot:t*(.45+.55*I(e*17.9)),faded:i*i,hatless:n,band:n&&r<B.head?1:r>1-B.band-B.wound*t?I(e*71.3)<.5?2:3:0}}var V=e=>Number.isInteger(e)?e.toFixed(1):String(e),Pe=`
vec3 hairOf(float h) { return h < 0.3 ? vec3(0.13, 0.095, 0.075) : h < 0.62 ? vec3(0.23, 0.155, 0.105) : h < 0.82 ? vec3(0.36, 0.25, 0.16) : h < 0.94 ? vec3(0.52, 0.4, 0.26) : vec3(0.47, 0.45, 0.43); }
`,Fe=`
vec4 marksOf(float seed, float fought) {
 bool lost = hash11(seed * 61.7) < ${V(B.from)} + ${V(B.more)} * fought; float w = hash11(seed * 67.1), old = hash11(seed * 19.3);
 float band = lost && w < ${V(B.head)} ? 1.0 : w > 1.0 - ${V(B.band)} - ${V(B.wound)} * fought ? (hash11(seed * 71.3) < 0.5 ? 2.0 : 3.0) : 0.0;
 return vec4(0.3 + 0.7 * hash11(seed * 13.1), fought * (0.45 + 0.55 * hash11(seed * 17.9)), old * old, band + (lost ? 10.0 : 0.0));
}
`,Ie=(e,t)=>`
 if (vWorn.x > 0.0) {
 vec3 q = vNap.xyz; int k = int(vPart + 0.5), b = int(mod(vNap.w + 0.5, 100.0)); float own = fract(vTone * 91.7), band = mod(vWorn.w, 10.0);
 bool beast = false;
#ifdef NAP_HORSE
 beast = b >= ${e.body} && b <= ${e.tail} || b >= ${e.hhead-4};
#endif
 bool woven = k == ${t.coat} || k == ${t.collar} || k == ${t.lapels} || k == ${t.cuffs} || k == ${t.trousers} || k == ${t.cloth};
 float spots = npNoise(q * vec3(7.0, 5.0, 7.0) + own * 40.0);
 if (vWorn.w > 9.5 && b == ${e.head} && (k == ${t.skin} || k == ${t.hide})) {
 float lock = npNoise(vec3(q.x * 120.0 + 60.0 * q.y, q.y * 22.0, q.z * 70.0) + own * 30.0), fringe = 1.632 + 0.02 * lock + 0.007 * sin(own * 60.0) - 2.6 * q.x * q.x;
 if (k == ${t.hide}) { if (q.y > 1.6) base *= 0.62 + 0.75 * lock; }
 else if (q.y > fringe) base = hairOf(vWorn.z) * (0.62 + 0.75 * lock);
 else base *= 1.0 - 0.25 * npDown(0.0, 0.008, fringe - q.y);
 }
 if (!beast) {
 float grey = dot(base, vec3(0.3, 0.59, 0.11));
 if (woven && b != ${e.head}) base = mix(base, vec3(grey) * vec3(1.16, 1.1, 0.98) + 0.012, vWorn.z * (0.2 + 0.22 * max(n.y, 0.0)));
 if (k == ${t.belts} || k == ${t.trousers} || k == ${t.cloth}) base *= mix(vec3(1.0), vec3(0.8, 0.75, 0.65), smoothstep(0.35, 0.65, grey) * (0.25 + 0.65 * own) * (0.55 + 0.9 * spots));
 }
 float cover = k == ${t.skin} || k == ${t.hide} && !beast ? 0.1 : (beast ? 0.5 : 0.9) * npDown(0.1, beast ? 1.0 : 0.75, q.y + 0.24 * (spots - 0.5)) + 0.08 + 0.3 * max(n.y, 0.0);
 if (k == ${t.belts} || k == ${t.armour}) cover *= 0.6;
 if (uRoad.r < 0.3 && k != ${t.skin}) {
 float low = npDown(beast ? 0.4 : 0.44, beast ? 1.2 : 0.92, q.y), drop = npNoise(q * vec3(130.0, 80.0, 130.0) + own * 17.0) + 0.25 * npNoise(q * vec3(21.0, 14.0, 21.0) + own * 5.0);
 cover += (beast ? 0.5 : 0.75) * low * (0.35 * low + smoothstep(0.98 - 0.34 * low, 1.12 - 0.3 * low, drop));
 }
 base = mix(base, uRoad.rgb, clamp(cover * uRoad.a * vWorn.x * (0.45 + 0.9 * spots), 0.0, 0.72));
 if (!beast && own < 0.16 && woven && q.z < 0.0 && b >= ${e.thighL} && b <= ${e.footR} && (own < 0.08 ? q.x > 0.0 : q.x < 0.0)) {
 vec2 e = vec2(abs(q.x) - 0.095, q.y - 0.5) - vec2(0.0, 0.02 * sin(own * 90.0)); float in_ = max(abs(e.x + 0.25 * e.y) - 0.042, abs(e.y) - 0.05);
 base = mix(base, mix(uRoad.rgb * 0.55, base * 0.62, own * 6.0), npDown(-0.002, 0.002, in_));
 }
 float smut = 0.0;
 if (k == ${t.skin} && b == ${e.head}) smut = 0.5 * npDown(0.1, 1.0, length((q - vec3(0.018 + 0.016 * own, 1.53, -0.085)) / vec3(0.045 + 0.02 * own, 0.03 + 0.025 * fract(own * 7.0), 0.07))) + 0.42 * npDown(0.2, 1.0, length((q - vec3(0.06, 1.57, -0.04)) / vec3(0.045, 0.055, 0.07))) + 0.14;
 else if (k == ${t.skin}) smut = 0.62;
 else if (k == ${t.cuffs} || k == ${t.belts}) smut = 0.16 * smoothstep(1.1, 1.35, q.y) + 0.06;
 if (!beast && smut > 0.0) base = mix(base, vec3(0.055, 0.05, 0.046), clamp(vWorn.y * smut * (0.3 + 1.1 * npNoise(q * 38.0 + own * 9.0)), 0.0, 0.8));
 if (band > 0.5 && !beast) {
 vec3 h = q; float in_ = 1.0, turn = 0.0; bool cap = false;
 if (band < 1.5 && b == ${e.head}) { turn = q.y - 0.12 * q.x + 0.1 * q.z; in_ = abs(turn - 1.632) - 0.024; cap = true; }
 else if (band > 1.5 && (band < 2.5 ? b == ${e.upperArmL} || b == ${e.foreArmL} : b == ${e.upperArmR} || b == ${e.foreArmR})) { turn = q.y + 0.35 * q.x; in_ = abs(q.y - 1.215) - 0.042; }
 if (in_ < 0.0) {
 base = vec3(0.6, 0.565, 0.49) * (0.72 + 0.28 * abs(sin(turn * 190.0))) * (0.85 + 0.3 * spots);
 float at = length((q - (cap ? vec3(0.05, 1.635, -0.07) : vec3(band < 2.5 ? -0.25 : 0.25, 1.215, -0.02))) / vec3(0.035, 0.022, 0.04));
 base = mix(base, vec3(0.2, 0.035, 0.025), 0.75 * npDown(0.55, 1.05, at + 0.35 * (npNoise(q * 60.0) - 0.5)));
 }
 }
 }
`,H={shoulder:0,levelled:1,aim:2,load:3,foot:4,none:5,right:6,trail:7,bare:8,muzzle:9,crook:10,prime:11},U={up:.55,shot:2.4,down:3.2,primed:6.6,butt:7.6,loaded:17,done:17.9,slow:.9,spread:.2,ready:-12,over:40,late:9},Le=U.shot+(U.done-U.shot)/U.slow+.6,W={loaded:20,done:20.9,go:6,lift:.6},G={from:75,more:110,turn:1.3},Re=[[.48,H.foot],[.72,H.muzzle],[.9,H.crook],[2,H.right]],ze=[[.5,H.shoulder],[.82,H.right],[2,H.trail]],K=e=>Number.isInteger(e)?e.toFixed(1):String(e),q=U,Be=e=>e.map(([t,n],r)=>r===e.length-1?K(n):`h < ${K(t)} ? ${K(n)} : `).join(``),Ve=`
vec3 hdBetween(float a, float b, float k) { return vec3(a, b, smoothstep(0.0, 1.0, k)); }
float hdPick(float seed, float n, bool road) { float h = hash11(seed * 71.9 + mod(n, 64.0) * 0.377); return road ? (${Be(ze)}) : (${Be(Re)}); }
vec3 restAt(float time, float seed, bool road) {
 float P = ${K(G.from)} + ${K(G.more)} * hash11(seed * 37.9), u = time / P + hash11(seed * 53.1), n = floor(u);
 return hdBetween(hdPick(seed, n - 1.0, road), hdPick(seed, n, road), (u - n) * P / ${K(G.turn)});
}
float paceOf(float t, float seed) { return t < ${K(q.shot)} ? t : ${K(q.shot)} + (t - ${K(q.shot)}) * (${K(q.slow)} + ${K(q.spread)} * hash11(seed * 27.1)); }
vec3 hdLoad(float t) { return t < ${K(q.primed)} ? hdBetween(2.0, 11.0, (t - ${K(q.shot)}) / ${K(+(q.down-q.shot).toFixed(3))}) : hdBetween(11.0, 3.0, (t - ${K(q.primed)}) / ${K(+(q.butt-q.primed).toFixed(3))}); }
vec3 volleyAt(float tau, float seed) {
 float h = hash11(seed * 3.7), ready = ${K(q.ready)} + 3.0 * h, over = ${K(q.over)} + ${K(q.late)} * h, end = over + ${K(G.turn)};
 vec3 rest = restAt(tau < ready || tau > end ? uTime : tau < 0.0 ? uTime - tau + ready : uTime + end - tau, seed, false);
 if (tau < ready || tau > end) return rest;
 if (tau < 0.0) return hdBetween(rest.y, 0.0, (tau - ready) / ${K(G.turn)});
 if (tau < ${K(q.shot)}) return hdBetween(0.0, 2.0, tau / ${K(q.up)});
 float t = paceOf(tau, seed);
 if (t < ${K(q.loaded)}) return hdLoad(t);
 if (tau < over) return hdBetween(3.0, 0.0, (t - ${K(q.loaded)}) / ${K(+(q.done-q.loaded).toFixed(3))});
 return hdBetween(0.0, rest.y, (tau - over) / ${K(G.turn)});
}
vec3 roundAt(float c, float P, float seed) {
 float ready = hash11(seed * 2.9) < 0.5 ? 0.0 : 6.0, go = P - ${K(W.go)}, full = min(${K(W.loaded)}, go - 1.5);
 if (c < ${K(q.shot)}) return hdBetween(0.0, 2.0, c / ${K(q.up)});
 if (c < full) return hdLoad(c);
 if (c < go - ${K(W.lift)}) return hdBetween(3.0, ready, (c - full) / ${K(+(W.done-W.loaded).toFixed(3))});
 if (c < P - 1.0) return hdBetween(ready, 7.0, (c - go + ${K(W.lift)}) / ${K(W.lift)});
 return hdBetween(7.0, 0.0, (c - P + 1.0) / 0.8);
}
`,He={line:0,column:1,square:2,open:3,march:4,crew:5,team:6,escort:7},Ue={halt:0,march:1,quick:2,charge:3,fire:4,crew:5,order:6,skirmish:7,melee:8,back:2.25},We=(e,t,n,r)=>{let i=Math.cos(n),a=Math.sin(n),o=e*i+t*a,s=t*i-e*a;return Math.hypot(Math.max(r[0]-o,0,o-r[1]),Math.max(r[2]-s,0,s-r[3]))},Ge=e=>e.kind===`gun`||!!e.team,Ke=8,qe=110,Je=260,Ye=2800,Xe=90,Ze=26,Qe=95,J=3,Y=8,X=2.5,$e=105.5,et=300,tt=`
attribute float worn;
uniform vec4 uBare;
bool isBare(vec4 s) { return uBare.w > 0.5 && abs(s.x - uBare.x) < 0.5 && abs(s.y - uBare.y) < 0.5; }
bool goneFrom(bool bare, bool lost) { return worn < -0.5 ? !(lost || bare && uBare.z < 1.5) : lost && abs(worn - ${T.headgear.toFixed(1)}) < 0.5 || bare && worn > 0.5 && (abs(worn - uBare.z) < 0.5 || (abs(uBare.z - ${T.carried.toFixed(1)}) < 0.5 && abs(worn - ${T.bayonet.toFixed(1)}) < 0.5)); }
`,Z=`
uniform sampler2D uUnits;
uniform sampler2D uHeight;
uniform vec4 uHRect;
uniform float uCurve;
uniform float uTime;
vec4 U(int col, int row) { return texelFetch(uUnits, ivec2(col, row), 0); }
float slotKind(vec4 s) { return mod(s.w + 0.01, 10.0) - 0.01; }
float slotCode(vec4 s) { return floor(s.w / 10.0 + 0.01); }
vec4 coatOf(float seed);
float hash11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float foughtOf(int row) { float w = U(4, row).w; return (w > 0.5 ? w - 1.0 : w) * 2.5; }
${Pe}${Fe}vec4 coatOf(float seed) {
 float h = hash11(seed * 43.1), t = 0.88 + 0.24 * hash11(seed * 17.9);
 if (h < 0.4) return vec4(vec3(0.3, 0.185, 0.12) * t, 0.92);
 if (h < 0.62) return vec4(vec3(0.19, 0.13, 0.095) * t, 0.9);
 if (h < 0.83) return vec4(vec3(0.39, 0.235, 0.14) * t, 0.2);
 if (h < 0.94) return vec4(vec3(0.115, 0.1, 0.095) * t, 0.6);
 return vec4(vec3(0.62, 0.6, 0.57) * t, 0.7);
}
vec4 hideOf(float seed, float part, vec2 tint) {
 if (tint.y > 1.5) return vec4(0.1, 0.082, 0.07, 1.0);
 bool hair = part > ${w.boots-.5} && part < ${w.boots+.5} && tint.y > 0.5;
 if (!hair && (part < ${w.hide-.5} || part > ${w.hide+.5})) return vec4(0.0);
 vec4 c = coatOf(seed);
 if (hair) return vec4(c.w > 0.5 && c.w < 0.95 ? (c.w > 0.65 && c.w < 0.75 ? c.rgb * 0.6 : vec3(0.075, 0.065, 0.06)) : c.rgb * 0.85, 1.0);
 return vec4(mix(c.rgb, vec3(0.085, 0.072, 0.065), tint.y * c.w), 1.0);
}
vec4 manOf(float seed, float part, vec2 tint) {
 if (part > ${w.skin-.5} && part < ${w.skin+.5}) {
 float sunburnt = hash11(seed * 61.3);
 vec3 c = vec3(0.78, 0.624, 0.51) * mix(vec3(1.05, 1.03, 1.02), vec3(0.87, 0.8, 0.74), sunburnt * sunburnt);
 return vec4(mix(c, vec3(0.62, 0.33, 0.28), tint.y * 0.62), 1.0);
 }
 if (tint.y > ${3.5.toFixed(1)} && tint.y < ${4.5.toFixed(1)}) { float h = hash11(seed * 43.7); return vec4((h < 0.3 ? vec3(0.36, 0.13, 0.1) : h < 0.46 ? vec3(0.17, 0.2, 0.27) : h < 0.68 ? vec3(0.31, 0.24, 0.17) : h < 0.78 ? vec3(0.2, 0.25, 0.18) : vec3(0.52, 0.47, 0.39)) * (0.85 + 0.3 * hash11(seed * 11.9)), 1.0); }
 if (part < ${w.hide-.5} || part > ${w.hide+.5}) return vec4(0.0);
 float h = hash11(seed * 73.7), t = 0.85 + 0.3 * hash11(seed * 11.9);
 return vec4(hairOf(h) * t, 1.0);
}
vec3 shaven(vec3 p, vec3 n, float mark, float seed) { return abs(mark - ${3 .toFixed(1)}) < 0.5 && hash11(seed * 19.7) > ${te.toFixed(2)} ? p - n * 0.05 : p; }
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
 return vec4(gx + (sd < 0.5 ? 0.62 : -0.62) + j1 * 0.04, (pr < 0.5 ? ${P[0].toFixed(2)} : ${P[1].toFixed(2)}) + j2 * 0.06, PI + j1 * 0.04, 0.0);
 }
 float crew = max(h.y, 1.0);
 float gi = floor(n / crew), m = mod(n, crew);
 float gx = (gi - (g.x - 1.0) * 0.5) * sf;
 if (form > 6.5) {
 return vec4(gx + (mod(m, 2.0) < 0.5 ? -1.55 : 1.55) + j1 * 0.25, -0.6 - floor(m / 2.0) * 1.5 + j2 * 0.3, j1 * 0.1, 0.0);
 }
 vec2 o = m < 0.5 ? vec2(-0.85, -2.3) : m < 1.5 ? vec2(0.85, -2.3) : m < 2.5 ? vec2(-1.15, 0.3) : m < 3.5 ? vec2(1.15, 0.3)
 : m < 4.5 ? vec2(0.0, 3.3) : m < 5.5 ? vec2(-1.3, 3.1) : m < 6.5 ? vec2(1.3, 3.1) : vec2(mod(m, 2.0) < 0.5 ? -1.45 : 1.45, ${M.toFixed(2)} - 0.6 + floor((m - 7.0) / 2.0) * 0.9);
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
vec4 stray(float form, float n, float alive, float seed, float row, vec2 a, float both) {
 float loose = floor(abs(both)) * 0.01, scatter = both > 0.0 ? fract(both) / 0.99 : 0.0;
 float h1 = hash11(seed * 53.9) - 0.5, h2 = hash11(seed * 67.3), h3 = hash11(seed * 79.1);
 vec4 q = vec4(0.0);
 if (form < 1.5) {
 q.y = loose * (0.42 * sin(a.x * 0.09 + row * 1.7 + uTime * 0.011) + 0.2 * sin(a.x * 0.27 + row * 0.9)) + (h2 - 0.5) * 0.42 * loose;
 q.x = loose * (h1 * 0.24 + 0.05 * sin(uTime * (0.15 + 0.2 * h3) + seed * 9.0));
 q.z = loose * h1 * 0.22;
 } else if (form > 3.5 && form < 4.5) {
 float last = max(0.0, (n + 1.0) / max(alive, 1.0) - 0.88) / 0.12;
 q.y = loose * (last * last * (6.0 + 34.0 * h2) + (h2 - 0.5) * 0.5); q.x = loose * h1 * 0.5;
 }
 if (scatter > 0.0 && (form < 1.5 || form > 3.5 && form < 4.5)) {
 q.w = clamp(scatter * 1.5 - h3 * 0.75, 0.0, 1.0);
 q.x += q.w * h1 * 30.0; q.y += q.w * (h2 * h2 * 40.0 - 7.0); q.z += q.w * h1 * 0.5;
 }
 return q;
}
float gAlone = 0.0, gLed = 0.0;
vec2 spot(float seed, float k) { return vec2(hash11(seed * 13.7 + k * 7.31) - 0.5, hash11(seed * 5.9 + k * 3.17) - 0.5) * vec2(7.0, 6.0); }
float mirrored(float form, float n, float x, vec4 g, vec4 h) {
 float per = form > 5.5 && form < 6.5 ? 4.0 : form > 4.5 ? max(h.y, 1.0) : 0.0;
 return per > 0.5 ? x - (2.0 * floor(n / per) - (g.x - 1.0)) * g.z : -x;
}
float gTurn = 0.0;
vec4 gateOf(vec4 w, float code, vec2 a, float form, float alive, float seed, bool horse, vec4 g, vec4 h) {
 float c = code - 2.0, every = floor(c / 60.0), r = c - every * 60.0, split = floor(r / 3.0 + 0.01) * 0.125 - 1.0, mode = r - 3.0 * floor(r / 3.0 + 0.01);
 every *= 0.25;
 float C = cos(w.z), S = sin(w.z), u = a.x * C - a.y * S - w.x, R = max(g.y, 1.0), k = split * w.y;
 if (every > 0.0) u -= every * floor(u / every + 0.5);
 float m = u < k ? -(k + w.y) : w.y - k;
 vec2 d;
 if (mode < 0.5) {
 if (abs(u) >= w.y) return vec4(0.0);
 float last = ceil(alive / max(h.x, 1.0)) - 1.0;
 d.y = form > 0.5 && form < 1.5 ? last * g.w + floor(last / R) * 1.95 + 1.6 : R * g.w + 1.0; d.x = (m + d.y * S) / C;
 } else if (mode < 1.5) d = vec2(m * C, -m * S);
 else { float X = (ceil(alive / R) - 1.0) * 0.5 * g.z, side = a.x < split * X ? -1.0 : 1.0; d = vec2(side * (X + a.y) - a.x, X - side * a.x - a.y); gTurn = -side * PI * 0.5; }
 float far = length(d);
 return vec4(d, far, clamp((abs(w.w) - hash11(seed * 23.7) * ${R.late.toFixed(2)}) * (horse ? ${R.horse.toFixed(2)} : ${R.foot.toFixed(2)}) / max(far, 0.05), 0.0, 1.0));
}
${ie}
vec3 onWay(vec4 u7, float form, float n, vec4 a, vec4 g, vec4 h, bool rigid, out float y) {
 float per = form > 5.5 && form < 6.5 ? 4.0 : form > 6.5 ? max(h.y, 1.0) : rigid ? 1.0 : 0.0, s = u7.y - a.y, side = a.x, turn = a.z;
 if (per > 0.5) {
 float gi = floor(n / per), dir = form > 6.5 ? 1.0 : -1.0;
 s = u7.y - gi * ${15 .toFixed(1)} - dir * a.y; side = dir * (a.x - (gi - (g.x - 1.0) * 0.5) * g.z); if (dir < 0.0) turn += PI;
 }
 vec4 w = wayAt(u7.x - 1.0, s, y);
 if (per < 0.5) side *= w.w;
 return vec3(w.xy + vec2(cos(w.z), sin(w.z)) * side, w.z + turn);
}
uniform vec3 uAway;
bool place(vec4 aSlot, out vec3 at, out float yaw, out float rank, out float own, out float moving) {
 int row = int(aSlot.x + 0.5);
 vec4 u0 = U(0, row), u1 = U(1, row), u2 = U(2, row), u3 = U(3, row), u4 = U(4, row), u5 = U(5, row), u6 = U(6, row);
 float n = aSlot.y, seed = aSlot.z;
 own = 0.0; moving = 0.0;
 bool off = slotKind(aSlot) > 2.5;
 if (off ? -n - 1.0 > u6.y - 0.5 || u3.z < 0.5 : n > u3.z - 0.5) return false;
 vec4 a = off ? oslot(u0.w, -n - 1.0, u6.y, u3.z, u1, u4) : slot(u0.w, n, seed, u3.z, u1, u4);
 if (a.w < -0.5) return false;
 float both = U(7, row).w;
 vec4 st = both != 0.0 ? stray(u0.w, off ? 0.0 : n, u3.z, seed, u0.w > 3.5 ? 0.0 : float(row), a.xy, both) : vec4(0.0);
 gAlone = st.w;
 bool flipA = mod(u6.z, 2.0) > 0.5, flipB = u6.w > 0.5, rigid = mod(floor(u6.z * 0.5), 2.0) > 0.5;
 vec4 u7 = U(7, row);
 bool onA = mod(u7.z, 2.0) > 0.5, onB = u7.z > 1.5;
 float deck = -1e4, none;
 if (onA) a.xyz += st.xyz;
 vec3 wa = onA ? onWay(u7, u0.w, n, a, u1, u4, rigid, deck) : vec3(0.0);
 if (flipA && !off) a.x = mirrored(u0.w, n, a.x, u1, u4);
 vec4 gate = u3.y <= 0.0 && u6.w > 1.5 && !onA ? gateOf(u5, u6.w, a.xy, u0.w, u3.z, seed, u6.z > 3.5, u1, u4) : vec4(0.0);
 if (!onA) a.xyz += st.xyz;
 vec2 pa = onA ? wa.xy - u0.xy : r2(a.xy, u0.z);
 float ya = onA ? wa.z : u0.z + a.z;
 vec2 p = pa;
 yaw = ya; rank = a.w;
 if (gate.w > 0.0) {
 vec2 d = r2(gate.xy, u0.z);
 p += d * gate.w; yaw += gTurn * gate.w;
 if (gate.w < 1.0 && gate.z > 0.3) {
 float gone = gate.w * gate.z, left = gate.z - gone, wheel = u6.z > 3.5 ? min(4.0, gate.z * 0.4) : min(0.7, gate.z * 0.4), way = u5.w < 0.0 ? atan(-d.x, d.y) : atan(d.x, -d.y);
 own = u5.w < 0.0 ? left : gone; moving = 1.0;
 yaw = gone < wheel ? mixA(ya, way, gone / wheel) : left < wheel ? mixA(ya + gTurn, way, left / wheel) : way;
 }
 }
 if (u3.y > 0.0) {
 vec4 b = off ? oslot(u3.x, -n - 1.0, u6.y, u3.z, u1, u4) : slot(u3.x, n, seed, u3.z, u1, u4);
 if (b.w < -0.5) return false;
 vec4 sb = both != 0.0 ? stray(u3.x, off ? 0.0 : n, u3.z, seed, u3.x > 3.5 ? 0.0 : float(row), b.xy, both) : vec4(0.0);
 gAlone = mix(gAlone, sb.w, u3.y);
 if (onB) b.xyz += sb.xyz;
 vec3 wb = onB ? onWay(u7, u3.x, n, b, u1, u4, rigid, none) : vec3(0.0);
 if (flipB && !off) b.x = mirrored(u3.x, n, b.x, u1, u4);
 if (!onB) b.xyz += sb.xyz;
 vec2 pb = onB ? wb.xy - u0.xy : u5.yz + r2(b.xy, u5.x);
 float yb = onB ? wb.z : u5.x + b.z;
 if (rigid) {
 float gi = floor(n / (u0.w > 5.5 ? 4.0 : 1.0)), gx = (gi - (u1.x - 1.0) * 0.5) * u1.z, xa = flipA ? -gx : gx, xb = flipB ? -gx : gx;
 vec2 ca = r2(vec2(xa, 0.0), u0.z), cb = u5.yz + r2(vec2(xb, 0.0), u5.x), la = a.xy - vec2(xa, 0.0);
 float ga = u0.z, gb = u5.x;
 if (onA || onB) { vec4 w = wayAt(u7.x - 1.0, u7.y - gi * ${15 .toFixed(1)}, none); if (onA) { ca = w.xy - u0.xy; ga = w.z + PI; } else { cb = w.xy - u0.xy; gb = w.z + PI; } }
 float e = u3.y * u3.y * (3.0 - 2.0 * u3.y), way = length(cb - ca) + abs(mod(gb - ga + PI, 2.0 * PI) - PI) * length(la);
 float yg = mixA(ga, gb, e);
 vec2 q = u0.xy + mix(ca, cb, e) + r2(la, yg);
 if (onA) q += (pa - ca - r2(la, ga)) * (1.0 - e); else if (onB) q += (pb - cb - r2(la, gb)) * e;
 at = vec3(q.x, ground(q), q.y); yaw = yg + a.z; own = e * way; moving = way > 0.3 ? 1.0 : 0.0;
 yaw += (hash11(seed * 13.1) - 0.5) * 0.05;
 return true;
 }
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
 float wheel = u6.z > 3.5 ? min(4.0, L * 0.4) : 0.7;
 yaw = own < wheel ? mixA(ya, yd, own / wheel) : L - own < wheel ? mixA(yd, yb, 1.0 - (L - own) / wheel) : yd;
 } else yaw = mixA(ya, yb, smoothstep(delay, delay + (u6.z > 3.5 ? 7.0 : 1.6), tau));
 if (pr > 0.5) rank = b.w;
 }
 if (!off && both < 0.0 && u3.y <= 0.0 && u0.w < 0.5 && u1.y > 2.5 && a.w > 0.5 && a.w < 2.5) {
 float file = floor(n / u1.y), lot = mod(file * file * 7.0 + file * 73.0 + float(row) * 151.0, ${z.of}.0);
 if (lot < ${z.lots}.0) {
 const float GO = ${z.go}.0, HOME = ${z.go+z.rest}.0, BACK = ${z.back}.0, FAR = ${z.far}.0;
 float c = mod(uTime + lot * ${(z.every/z.lots).toFixed(6)}, ${z.every}.0);
 if (c < HOME + BACK) {
 float fr = fract(-both); bool last = fr > 0.4999, goesOut = c < GO;
 float leave = (last ? fr - 0.5 : fr) / 0.49, w = goesOut ? c / GO : clamp((c - HOME) / BACK, 0.0, 1.0), e = w * w * (3.0 - 2.0 * w);
 float v = 6.0 * w * (1.0 - w) * FAR / (goesOut ? GO : -BACK);
 e = (goesOut ? e : 1.0 - e) * leave;
 float by = min(1.0, e * 14.0), tr = PI * smoothstep(0.05, 0.3, v) * (last ? smoothstep(0.8, 1.0, leave) : 1.0);
 p += r2(vec2((a.w < 1.5 ? -0.2 : 0.2) * by, FAR * e - (a.w - 1.0) * u1.w * by), u0.z);
 yaw += tr; own += (tr > 1.6 ? 1.0 : -1.0) * FAR * e; moving = abs(v) > 0.08 && e > 0.001 ? 1.0 : 0.0;
 if (by > 0.3) gLed = goesOut && !last ? (a.w < 1.5 ? 1.0 : 2.0) : 3.0;
 }
 }
 }
 if (!off && u2.x > 7.5) {
 float h1 = hash11(seed * 83.9), h2 = hash11(seed * 97.1);
 p += r2(vec2(0.34 * sin(uTime * (0.22 + 0.3 * h1) + h2 * 40.0), 0.4 + 0.42 * sin(uTime * (0.3 + 0.35 * h2) + h1 * 40.0) + a.w * (0.25 + 1.5 * h1 * h2)) * smoothstep(0.0, 6.0, uTime - u3.w) * (1.0 - smoothstep(${57 .toFixed(1)}, ${65 .toFixed(1)}, uTime - u3.w)), u0.z);
 }
 if (u2.x > 2.1 && u2.x < 2.4) {
 float since = uTime - u3.w - hash11(seed * 61.7) * 2.5;
 yaw += (hash11(seed * 47.9) < 0.5 ? 1.0 : -1.0) * PI * (smoothstep(0.0, 1.4, since) - smoothstep(${130 .toFixed(1)}, ${131.4.toFixed(1)}, since));
 moving = since > ${130 .toFixed(1)} ? 0.0 : 1.0;
 }
 if (u6.x > 1.0) {
 bool out_ = u2.x > 6.5 && u2.x < 7.5;
 float amp = out_ ? 1.0 : abs(u0.w - 3.0) < 0.5 ? 1.0 - u3.y : u3.y;
 float P = u6.x, t = uTime + hash11(seed * 4.7) * P, k = floor(t / P), c = t - k * P;
 vec2 s0 = spot(seed, k), s1 = spot(seed, k + 1.0);
 float w = clamp((c - (P - 6.0)) / 5.0, 0.0, 1.0), e = w * w * (3.0 - 2.0 * w);
 vec2 sd = r2(s1 - s0, yaw);
 p += r2(mix(s0, s1, e), out_ ? yaw : abs(u0.w - 3.0) < 0.5 ? ya : u5.x) * amp;
 float L = length(s1 - s0);
 if (out_) {
 own += e * L + k * 4.6;
 if (w > 0.0 && w < 1.0) { moving = 1.0; float yd = atan(sd.x, -sd.y); yaw = mixA(yaw, yd, min(1.0, min(w, 1.0 - w) * 8.0)); }
 }
 }
 vec2 xz = u0.xy + p;
 if (uAway.z > 0.0 && slotKind(aSlot) < 0.5 && distance(xz, uAway.xy) < uAway.z) return false;
 at = vec3(xz.x, ground(xz), xz.y);
 if (onA && u3.y <= 0.0 && deck > -9000.0) at.y = max(at.y, deck - uCurve * dot(xz, xz));
 yaw += (hash11(seed * 13.1) - 0.5) * 0.05;
 return true;
}
${se}
`,nt=`
uniform vec3 uEye;
uniform vec3 uLod;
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
 vFade = smoothstep(T - W, T + W, length(at - uLod));
 vFadeMode = mod(code, 2.0) > 0.5 ? 1.0 : 2.0;
}
`,rt=`
${Z}
${nt}
attribute float bone;
attribute float part;
attribute vec2 tint;
varying float vOpen;
varying vec4 vOwn;
attribute vec4 aSlot;
${tt}
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
varying float vTone;
varying vec4 vWorn;
varying vec4 vNap;
void limb(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rx(p - pivot, a) + pivot; n = rx(n, a); }
void limbZ(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rz(p - pivot, a) + pivot; n = rz(n, a); }
void limbY(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = ry(p - pivot, a) + pivot; n = ry(n, a); }
vec3 armTo(vec3 d, float side, bool low) {
 const float U = 0.291, F = 0.286;
 float x0 = 0.012 * side, q = low ? d.y : d.z, h = sqrt(max(1e-4, d.x * d.x + q * q - x0 * x0));
 vec2 to = low ? vec2(-h, d.z) : vec2(d.y, -h);
 float D = clamp(length(to), 0.09, U + F - 0.004);
 float bend = PI - acos(clamp((U * U + F * F - D * D) / (2.0 * U * F), -1.0, 1.0));
 return vec3(atan(-to.y, -to.x) - acos(clamp((U * U + D * D - F * F) / (2.0 * U * D), -1.0, 1.0)), bend, atan(q, d.x) - atan(-h, x0));
}
${Ve}
void holdOf(float m, float seed, out vec3 mt, out vec4 q, out vec2 g) {
 q = vec4(0.0); g = vec2(0.0);
 float a = hash11(seed * 7.7) - 0.5, b = hash11(seed * 8.8) - 0.5;
 if (m < 0.5) { mt = vec3(-0.25, 0.8, -0.04); q = vec4(0.16 + a * 0.07, -0.08 + b * 0.05, 0.0, 0.0); }
 else if (m < 1.5) { mt = vec3(0.13, 1.0, 0.2); q = vec4(-1.33, 0.0, PI, 0.4); g = vec2(0.72, 0.39); }
 else if (m < 2.5) { mt = vec3(0.115, 1.41, 0.0); q = vec4(-1.53, 0.0, PI, 0.62); g = vec2(0.66, 0.39); }
 else if (m < 3.5) { mt = vec3(0.0, 0.02, -0.26); q.x = -0.07; g.x = 1.02; }
 else if (m < 4.5) { mt = vec3(0.275 + 0.03 * b, 0.02, -0.06 + 0.05 * a); q.x = 0.04 + (hash11(seed * 6.6) - 0.5) * 0.08; g.y = 0.92 + 0.12 * a; }
 else if (m < 6.5) { mt = vec3(0.21, 0.98, -0.22); q.xy = vec2(0.62 + 0.12 * a, 0.1); g.y = 0.05; }
 else if (m < 8.5) { mt = vec3(0.3, 0.5, 0.06); q.xy = vec2(0.08, -0.06); g.y = m < 7.5 ? 0.42 : 0.0; }
 else if (m < 9.5) { mt = vec3(0.03 + 0.08 * b, 0.02, -0.3 + 0.04 * a); q.xy = vec2(-0.02, 0.05 * a); g = vec2(1.17, 1.24) + 0.04 * a; }
 else if (m < 10.5) { mt = vec3(-0.165, 0.74, -0.13); q.xy = vec2(0.1 + 0.05 * a, -0.05 + 0.04 * b); }
 else { mt = vec3(0.19, 0.93, 0.14); q = vec4(-1.12 + 0.12 * a, 0.12, PI, 0.45); g = vec2(0.72, 0.0); }
}
void armsOf(float m, vec2 g, vec3 mt, float ma, float mr, float ram, float swing, float work, vec3 toL, vec3 toR, out vec3 aL, out vec3 aR, out bool lowL, out bool lowR) {
 aL = vec3(-swing * 0.4, 0.15, 0.0); aR = vec3(-swing * 0.45, 0.2 + abs(swing) * 0.2, 0.0); lowL = lowR = true;
 if (m < 0.5) aL = armTo(vec3(-0.262, 0.835, -0.045) - toL, -1.0, true);
 else if (m > 4.5 && m < 5.5) { aL.xy = vec2(0.75 + work * 0.25, 0.6); aR.xy = vec2(0.75 - work * 0.25, 0.6); }
 else if (m > 9.5 && m < 10.5) { lowL = false; aL = armTo(vec3(0.0, 1.14, -0.215) - toL, -1.0, false); }
 if (g.x > 0.0) { lowL = false; aL = armTo(rz(rx(vec3(0.0, g.x, 0.0), ma), mr) + mt + (m > 2.5 && m < 10.5 ? vec3(-0.03, 0.0, 0.01) : vec3(-0.012, -0.034, 0.0)) - toL, -1.0, false); }
 if (g.y > 0.0) { lowR = m > 3.5 && m < 8.5; aR = armTo(rz(rx(vec3(0.0, g.y, 0.0), ma), mr) + mt + vec3(0.028, -0.008, 0.0) - toR, 1.0, lowR); }
 if (m > 2.5 && m < 3.5) {
 float r = 0.03 + smoothstep(9.0, 9.6, ram) * (1.0 - smoothstep(14.6, 15.2, ram)) * (0.1 * sin(ram * 3.4) + 0.03);
 lowR = false; aR = armTo(rz(rx(vec3(0.0, 1.47 + r, 0.0), ma), mr) + mt + vec3(0.026, 0.0, 0.0) - toR, 1.0, false);
 }
 if (m > 10.5) {
 vec3 h = mix(vec3(0.27, 0.98, 0.1), vec3(0.03, 1.55, -0.13), smoothstep(3.9, 4.5, ram));
 h = mix(h, rz(rx(vec3(0.0, 0.4, 0.0), ma), mr) + mt + vec3(0.03, 0.05, 0.0), smoothstep(5.0, 5.6, ram));
 lowR = false; aR = armTo(h - toR, 1.0, false);
 }
}
void arm(inout vec3 p, inout vec3 n, bool fore, bool left, vec3 from, vec3 to, vec3 turn, bool low) {
 if (fore) limb(p, n, left ? vec3(${j.elbowL[0]}, ${j.elbowL[1]}, 0.0) : vec3(${j.elbowR[0]}, ${j.elbowR[1]}, 0.0), turn.y);
 limb(p, n, from, turn.x);
 if (low) limbZ(p, n, from, turn.z); else limbY(p, n, from, turn.z);
 p += to - from;
}
void main() {
 vec3 at; float yaw; float rank; float own; float walking;
 bool bare = isBare(aSlot);
 vec4 marks = marksOf(aSlot.z, foughtOf(int(aSlot.x + 0.5)));
 if (goneFrom(bare, marks.w > 9.5) || !place(aSlot, at, yaw, rank, own, walking)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 int row = int(aSlot.x + 0.5);
 vec4 u2 = U(2, row), u3 = U(3, row), u4 = U(4, row), u6 = U(6, row);
 float gait = u2.x, seed = aSlot.z;
 int b = int(bone + 0.5);
 float tall = 0.95 + 0.09 * hash11(seed * 23.7);
 vec3 n = normal, p = shaven(position, n, tint.y, seed);
 bool unitWalks = gait > 0.5 && gait < 3.5;
 bool run = gait > 2.5 && gait < 3.5;
 bool goes = unitWalks || walking > 0.5;
 float step = max(u2.z, 0.3);
 float dist = (unitWalks ? (gait > 2.1 && gait < 2.4 ? -u2.y : u2.y) : 0.0) + own;
 float lag = u4.w > 0.5 || !unitWalks ? hash11(seed * 5.3) : hash11(seed * 5.3) * 0.03;
 float ph = dist / (2.0 * step) + lag;
 float beta = run ? 0.38 : 0.62, lift = run ? 0.2 : 0.09;
 float d = beta * 2.0 * step;
 vec2 fL = goes ? foot(fract(ph), beta, d, lift) : vec2(0.0);
 vec2 fR = goes ? foot(fract(ph + 0.5), beta, d, lift) : vec2(0.0);
 float idle = gait > 5.5 && gait < 6.5 ? 1.0 : 0.0;
 float shift = idle * (hash11(seed * 8.1) - 0.5) * 0.16;
 if (!goes) { fL = vec2(-max(0.0, shift), 0.0); fR = vec2(-max(0.0, -shift), 0.0); }
 bool melee = gait > 7.5 && gait < 8.5 && walking < 0.5;
 float turnOf = fract(uTime / (1.7 + 1.1 * hash11(seed * 33.1)) + hash11(seed * 71.3));
 float thrust = melee ? smoothstep(0.0, 0.16, turnOf) * (1.0 - smoothstep(0.3, 0.62, turnOf)) * (rank < 0.5 ? 1.0 : 0.3) : 0.0;
 if (melee) { fL = vec2(-0.24 - 0.14 * thrust, 0.0); fR = vec2(0.26, 0.0); }
 float L1 = ${j.hipL[1]-j.kneeL[1]}, L2 = ${j.kneeL[1]-j.ankleL[1]}, reach = (L1 + L2) * 0.985;
 float hipY = ${j.hipL[1]};
 if (goes || melee) {
 float hL = fL.y < 1e-4 ? sqrt(max(0.0, reach * reach - fL.x * fL.x)) : 9.0, hR = fR.y < 1e-4 ? sqrt(max(0.0, reach * reach - fR.x * fR.x)) : 9.0;
 float h = min(hL, hR);
 hipY = ${j.ankleL[1]} + (h > 8.0 ? reach * 0.995 : h);
 } else hipY = ${j.ankleL[1]} + reach;
 float bob = hipY - ${j.hipL[1]};
 float lean = gLed > 0.5 && gLed < 1.5 ? 0.24 : run ? 0.28 : melee ? 0.1 + 0.22 * thrust : goes ? 0.05 : (hash11(seed * 29.1) - 0.5) * 0.06;
 if (melee) yaw += 0.3 * (hash11(seed * 55.7) - 0.5) + 0.12 * sin(uTime * 0.9 + seed * 40.0);
 if (!goes) yaw += (hash11(seed * 41.3) - 0.5) * 0.1;
 float breath = sin(uTime * (1.25 + 0.5 * hash11(seed * 17.7)) + seed * 31.0) * (goes ? 0.4 : 1.0);
 float carry = hash11(seed * 2.9), flash = 0.0, ram = 0.0;
 vec3 hd = vec3(run || melee ? 1.0 : gait > 4.5 && gait < 5.5 ? 5.0 : 0.0); hd.z = 1.0;
 if (gait > 5.5 && gait < 6.5) hd = restAt(uTime, seed, false);
 else if (u4.w > 0.5 && unitWalks && !run) hd = restAt(uTime, seed, true);
 else if (gait > 3.5 && gait < 4.5) {
 float tau = uTime - u3.w - hash11(seed * 3.1) * 0.35 - rank * 0.08;
 hd = volleyAt(tau, seed);
 flash = smoothstep(1.2, 1.24, tau) * (1.0 - smoothstep(1.24, 1.36, tau)); ram = paceOf(tau, seed);
 } else if (gait > 6.5 && gait < 7.5) {
 float P = max(u6.x, 10.0), c = mod(uTime + hash11(seed * 4.7) * P, P);
 hd = roundAt(c, P, seed);
 flash = smoothstep(1.2, 1.24, c) * (1.0 - smoothstep(1.24, 1.36, c)); ram = c;
 }
 float one = -1.0;
 if (gAlone > 0.35 && unitWalks && run) one = 7.0;
 if (gait > 2.1 && gait < 2.4) one = carry < 0.7 ? 7.0 : 6.0;
 if (gLed > 0.5) one = gLed < 1.5 ? 7.0 : gLed < 2.5 ? 0.0 : 7.0;
 if (slotKind(aSlot) > 3.5 && !run) one = 6.0;
 if (bare && abs(uBare.z - ${T.carried.toFixed(1)}) < 0.5) one = 8.0;
 if (one >= 0.0) { hd = vec3(one, one, 1.0); flash = 0.0; ram = 0.0; }
 float mp = hd.y;
 float work = gait > 4.5 && gait < 5.5 ? sin((uTime - u3.w) * 2.2 + seed * 6.0) : 0.0;
 for (int side = 0; side < 2; side++) {
 bool left = side == 0;
 if (!(b == (left ? ${N.thighL} : ${N.thighR}) || b == (left ? ${N.shinL} : ${N.shinR}) || b == (left ? ${N.footL} : ${N.footR}))) continue;
 vec2 f = left ? fL : fR;
 vec2 a = ik2(vec2(hipY, 0.0), vec2(${j.ankleL[1]} + f.y, f.x), L1, L2, false);
 float x = left ? ${j.hipL[0]} : ${j.hipR[0]};
 vec3 hip = vec3(x, ${j.hipL[1]}, 0.0), knee = vec3(x, ${j.kneeL[1]}, 0.0), ankle = vec3(x, ${j.ankleL[1]}, 0.0);
 if (b == (left ? ${N.footL} : ${N.footR})) {
 float s = fract(left ? ph : ph + 0.5), u = goes && s >= beta ? (s - beta) / (1.0 - beta) : 0.0;
 limb(p, n, ankle, -a.y + (goes ? -0.5 * sin(PI * u) * (1.0 - u) : 0.0));
 }
 if (b != (left ? ${N.thighL} : ${N.thighR})) limb(p, n, knee, a.y - a.x);
 limb(p, n, hip, a.x);
 p.y += bob;
 }
 bool off = slotKind(aSlot) > 2.5 && slotKind(aSlot) < 3.5;
 vec3 mt; vec4 mq; vec2 grip; holdOf(hd.y, seed, mt, mq, grip);
 bool turns = hd.z < 1.0 && hd.x != hd.y && !off; vec2 gripA = grip;
 if (turns) { vec3 t0; vec4 q0; holdOf(hd.x, seed, t0, q0, gripA); mt = mix(t0, mt, hd.z); mq = mix(q0, mq, hd.z); }
 if (melee && mp > 0.5 && mp < 1.5) {
 mt += vec3(0.0, 0.1 * thrust, -0.38 * thrust); mq.x += 0.12 * thrust; mq.y = 0.22 * sin(uTime * 2.3 + seed * 50.0) * (1.0 - thrust);
 if (rank > 0.5) { mq.x += 0.5; mt.y += 0.06; } 
 }
 float ma = mq.x, mr = mq.y, twist = mq.w;
 float swing = goes ? (fR.x - fL.x) / max(d, 0.1) : 0.0;
 vec3 aL, aR, aL0, aR0;
 vec3 sL = vec3(${j.shoulderL[0]}, ${j.shoulderL[1]}, 0.0), sR = vec3(${j.shoulderR[0]}, ${j.shoulderR[1]}, 0.0);
 vec3 toL = ry(sL, twist), toR = ry(sR, twist);
 bool lowL = true, lowR = true, lowL0 = true, lowR0 = true;
 armsOf(hd.y, grip, mt, ma, mr, ram, swing, work, toL, toR, aL, aR, lowL, lowR);
 if (turns) armsOf(hd.x, gripA, mt, ma, mr, ram, swing, work, toL, toR, aL0, aR0, lowL0, lowR0);
 bool rams = mp > 4.5 && mp < 5.5 && !off && mod(aSlot.y, max(u4.y, 1.0)) < 0.5;
 vec3 rt = vec3(0.1, 0.24, -0.06); float ra = 0.22 + 0.14 * work;
 if (rams) { lowL = lowR = false; aR = armTo(rx(vec3(0.0, 0.8, 0.0), -ra) + rt + vec3(0.02, 0.0, 0.0) - toR, 1.0, false); aL = armTo(rx(vec3(0.0, 1.02, 0.0), -ra) + rt - vec3(0.024, 0.0, 0.0) - toL, -1.0, false); }
 float sw = 0.36;
 if (off) {
 aL = vec3(0.06 - swing * 0.15, 0.4, 0.0); lowL = lowR = true; twist = 0.0; toL = sL; toR = sR;
 if (run) { aR = vec3(2.05 + 0.12 * sin(ph * 6.2831853), 0.25, 0.0); sw = aR.x + aR.y - PI; } else aR = vec3(0.2, 1.25, 0.0);
 flash = 0.0;
 }
 if (gLed > 0.5 && gLed < 1.5) { lowL = false; aL = armTo(vec3(-0.42, 1.47, 0.05) - toL, -1.0, false); }
 else if (gLed > 1.5 && gLed < 2.5) { lowR = true; aR = armTo(vec3(0.34, 1.05, 0.12) - toR, 1.0, true); }
 bool armL = b == ${N.upperArmL} || b == ${N.foreArmL}, armR = b == ${N.upperArmR} || b == ${N.foreArmR};
 if (armL || armR) {
 vec3 from = armL ? sL : sR, to = armL ? toL : toR, p0 = p, n0 = n; bool fore = b == ${N.foreArmL} || b == ${N.foreArmR};
 arm(p, n, fore, armL, from, to, armL ? aL : aR, armL ? lowL : lowR);
 if (turns) { arm(p0, n0, fore, armL, from, to, armL ? aL0 : aR0, armL ? lowL0 : lowR0); p = mix(p0, p, hd.z); n = normalize(mix(n0, n, hd.z) + 1e-5); }
 }
 if (b == ${N.torso}) { float turn = twist * smoothstep(0.96, 1.12, p.y); p = ry(p, turn); n = ry(n, turn); }
 if (b == ${N.musket} && off) {
 vec3 e = vec3(${j.elbowR[0]}, ${j.elbowR[1]}, 0.0), sh = vec3(${j.shoulderR[0]}, ${j.shoulderR[1]}, 0.0);
 vec3 hand = rx(rx(vec3(${j.elbowR[0]}, 0.83, -0.035) - e, aR.y) + e - sh, aR.x) + sh;
 p = rx(p, sw) + hand; n = rx(n, sw);
 } else if (b == ${N.musket}) {
 if (mp > 4.5 && mp < 5.5) { p *= 0.0; }
 else {
 bool fl = part > ${w.flash-.5} && part < ${w.flash+.5};
 if (fl) {
 vec3 q = (p - vec3(0.0, 1.5, -0.036)) / 0.08; float far_ = q.y * 0.5 + 0.5, torn = hash11(dot(sign(q.xz), vec2(3.7, 7.9)) + seed * 90.0);
 q.xz = r2(q.xz, seed * 40.0) * mix(0.022, 0.05 + 0.07 * torn, far_);
 p = vec3(0.0, 1.5, -0.036) + vec3(q.x, far_ * (0.24 + 0.26 * torn), q.z) * flash;
 }
 if (mq.z != 0.0) { p = ry(p, mq.z); n = ry(n, mq.z); }
 p = rz(rx(p, ma), mr) + mt; n = rz(rx(n, ma), mr);
 }
 }
 if (b == ${N.rammer}) {
 if (!rams) p *= 0.0; else { p = rx(p, -ra) + rt; n = rx(n, -ra); }
 }
 if (b == ${N.tails}) limb(p, n, vec3(0.0, 0.98, 0.1), 0.1 * swing + (run ? 0.25 : 0.0));
 if (b == ${N.head} && !goes && (gait < .5 || idle > .5) && distance(at, uEye) < 60.) {
 float pace = hash11(seed * 3.3);
 float look = sin(uTime * (.26 + .19 * pace) + seed * 40.);
 float turn = look * smoothstep(.76, .94, abs(look));
 vec3 neck = vec3(0., 1.47, 0.);
 limbY(p, n, neck, turn * (.17 + .22 * idle));
 limb(p, n, neck, .009 * breath - .045 * abs(turn));
 }
 if (b == ${N.head} && gAlone > 0.35 && goes) limbY(p, n, vec3(0., 1.47, 0.), (hash11(seed * 9.1) < 0.5 ? 1.0 : -1.0) * smoothstep(0.55, 0.85, sin(uTime * 0.5 + seed * 50.0)) * 1.1);
 if (b == ${N.head} && gLed > 0.5 && gLed < 1.5) limb(p, n, vec3(0., 1.47, 0.), -0.3);
 bool upper = b == ${N.torso} || b == ${N.head} || b == ${N.tails} || (b >= ${N.upperArmL} && b <= ${N.musket});
 if (upper || b == ${N.root}) {
 if (upper) {
 if (b == ${N.torso} && p.y > 1.05) p.z *= 1.0 + 0.018 * breath * smoothstep(1.05, 1.3, p.y);
 p.y += 0.0035 * breath * smoothstep(1.0, 1.4, p.y);
 p = rx(p - vec3(0.0, 0.95, 0.0), -lean) + vec3(0.0, 0.95, 0.0); n = rx(n, -lean);
 }
 p.y += bob;
 p.x += shift * 0.25 * (p.y > 0.8 ? 1.0 : 0.0);
 }
 float stout = hash11(seed * 45.3) - 0.5;
 p.x *= 1.0 + 0.1 * stout;
 if (upper || b == ${N.root}) p.z *= 1.0 + 0.09 * stout;
 p *= tall;
 vec3 w = ry(p, yaw) + at;
 vN = ry(n, yaw);
 vW = w;
 vPart = part; vOpen = tint.x; vOwn = manOf(seed, part, tint);
 vRow = u2.w;
 vNap = vec4(position, float(b) + (tint.y > 4.5 ? floor(tint.y + 0.5) * 100.0 : 0.0));
 vFlash = flash;
 vTone = 0.9 + 0.2 * hash11(seed * 31.7);
 vWorn = marks; if (gLed > 0.5 && gLed < 1.5 && marks.w < 0.5) vWorn.w = 3.0;
 if (bare && uBare.z < 1.5 && marks.w < 9.5) vWorn.w += 10.0;
 if (vWorn.w > 9.5 && b == ${N.head}) vWorn.z = hash11(seed * 73.7); 
 fadeOf(aSlot, at);
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,it=`
${Z}
${nt}
attribute float bone;
attribute float part;
attribute vec2 tint;
varying float vOpen;
varying vec4 vOwn;
attribute vec4 aSlot;
${tt}
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
varying float vTone;
varying vec4 vWorn;
varying vec4 vNap;
void limb(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rx(p - pivot, a) + pivot; n = rx(n, a); }
void main() {
 vec3 at; float yaw; float rank; float own; float walking;
 vec4 marks = marksOf(aSlot.z, foughtOf(int(aSlot.x + 0.5)));
 if (goneFrom(isBare(aSlot), marks.w > 9.5) || !place(aSlot, at, yaw, rank, own, walking)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 int row = int(aSlot.x + 0.5);
 vec4 u2 = U(2, row);
 float gait = u2.x, seed = aSlot.z;
 int b = int(bone + 0.5);
 vec3 n = normal, p = shaven(position, n, tint.y, seed);
 bool team = abs(U(0, row).w - 6.0) < 0.5;
 if (team && mod(aSlot.y, 2.0) > 0.5 && (b == ${N.seat} || b == ${N.torso} || b == ${N.head} || (b >= ${N.upperArmL} && b <= ${N.musket}))) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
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
 if (b >= ${N.legFL} && b <= ${N.legHRlow} || b >= ${N.hoofFL} && b <= ${N.hoofHR}) {
 int leg = b >= ${N.hoofFL} ? b - ${N.hoofFL} : (b - ${N.legFL}) / 2;
 bool low = b < ${N.hoofFL} && ((b - ${N.legFL}) - leg * 2) == 1, hoof = b >= ${N.hoofFL};
 bool fore = leg < 2;
 float o = leg == 0 ? off.x : leg == 1 ? off.y : leg == 2 ? off.z : off.w;
 float s = fract(ph - o);
 vec2 f = goes ? foot(s, beta, d, lift) : vec2(0.0);
 float zr = fore ? ${C.fore.z.toFixed(3)} : ${C.hind.z.toFixed(3)}, top = fore ? ${C.fore.top.toFixed(3)} : ${C.hind.top.toFixed(3)}, knee = fore ? ${C.fore.knee.toFixed(3)} : ${C.hind.knee.toFixed(3)};
 float kz = zr + (fore ? ${C.fore.kneeBack.toFixed(3)} : ${C.hind.hockBack.toFixed(3)});
 vec3 P0 = vec3(0.0, top, zr), K0 = vec3(0.0, knee, kz), F0 = vec3(0.0, 0.0, zr - 0.02);
 vec3 P1 = rx(P0 - piv, pitch) + piv + vec3(0.0, bob, 0.0);
 float L1 = length(K0.yz - P0.yz), L2 = length(F0.yz - K0.yz);
 vec2 a = ik2(P1.yz, vec2(f.y, zr - 0.02 + f.x), L1, L2, !fore);
 float restU = atan(-(K0.z - P0.z), -(K0.y - P0.y)), restL = atan(-(F0.z - K0.z), -(F0.y - K0.y));
 float tu = a.x - restU, tl = a.y - restL;
 if (hoof) {
 float u = goes && s >= beta ? (s - beta) / (1.0 - beta) : 0.0;
 limb(p, n, vec3(0.0, ${C.fore.fetlock}, zr), -tl + (fore ? -1.0 : 0.6) * sin(PI * u) * 0.9);
 }
 if (low || hoof) limb(p, n, K0, tl - tu);
 limb(p, n, P0, tu);
 p += P1 - P0;
 } else {
 if (b == ${N.hhead}) limb(p, n, vec3(0.0, 1.8, -1.0), nod * 0.6);
 if (b == ${N.neck} || b == ${N.hhead}) limb(p, n, vec3(0.0, 1.36, -0.58), nod);
 if (b == ${N.tail}) limb(p, n, vec3(0.0, 1.36, 0.86), -0.35 * (g > 1.5 && goes ? 1.0 : 0.2) + 0.08 * sin(uTime * 0.8 + seed * 9.0));
 float charge = goes && g > 2.5 ? 1.0 : 0.0;
 if (b == ${N.foreArmR}) limb(p, n, vec3(0.22, 1.88, 0.05), 0.9 + charge * 0.4);
 if (b == ${N.upperArmR} || b == ${N.foreArmR}) limb(p, n, vec3(0.2, 2.15, 0.05), 0.3 + charge * 1.0);
 if (b == ${N.foreArmL}) limb(p, n, vec3(-0.22, 1.88, 0.05), 1.25 + charge * 0.2);
 if (b == ${N.upperArmL} || b == ${N.foreArmL}) limb(p, n, vec3(-0.2, 2.15, 0.05), 0.12 + charge * 0.3);
 if (b == ${N.musket}) {
 vec3 e = vec3(0.22, 1.88, 0.05), sh = vec3(0.2, 2.15, 0.05), t = rx(rx(vec3(0.225, 1.6, 0.03) - e, 0.9 + charge * 0.4) + e - sh, 0.3 + charge) + sh;
 float a = charge > 0.5 ? -1.4 : -0.1;
 p = rx(p, a) + t; n = rx(n, a);
 }
 if (b == ${N.torso} || b == ${N.head} || (b >= ${N.upperArmL} && b <= ${N.musket})) { p = rx(p - vec3(0.0, 1.7, 0.05), -0.16 * charge) + vec3(0.0, 1.7, 0.05); n = rx(n, -0.16 * charge); }
 p = rx(p - piv, pitch) + piv; n = rx(n, pitch);
 p.y += bob;
 }
 vec3 w = ry(p, yaw) + at;
 vN = ry(n, yaw);
 vW = w;
 vPart = part; vOpen = tint.x; vOwn = b == ${N.head} || (part > ${w.skin-.5} && part < ${w.skin+.5}) ? manOf(seed, part, tint) : hideOf(seed, part, tint);
 vRow = u2.w;
 vNap = b == ${N.torso} || b == ${N.head} || b >= ${N.upperArmL} && b <= ${N.foreArmR} ? vec4(position - vec3(0.0, 0.76, 0.05), float(b)) : vec4(position, float(b));
 vFlash = 0.0;
 vTone = 0.85 + 0.3 * hash11(seed * 31.7);
 vWorn = marks; if (marks.w > 9.5 && b == ${N.head}) vWorn.z = hash11(seed * 73.7);
 fadeOf(aSlot, at);
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,at=`
${Z}
varying float vFade;
varying float vFadeMode;
attribute float bone;
attribute float part;
attribute vec2 tint;
varying float vOpen;
varying vec4 vOwn;
attribute vec4 aSlot;
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
varying float vTone;
varying vec4 vWorn;
varying vec4 vNap;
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
 if (part > ${w.flash-.5} && part < ${w.flash+.5}) {
 vec3 m = vec3(0.0, ${O.axis.toFixed(2)}, ${O.flash.toFixed(2)}), q = (p - m) / vec3(0.35, 0.35, 0.9); float ahead = -q.z, torn = hash11(dot(sign(q.xy), vec2(3.7, 7.9)) + aSlot.z * 90.0);
 q.xy = r2(q.xy, aSlot.z * 40.0) * mix(0.07, 0.24 + 0.3 * torn, ahead);
 p = m + vec3(q.xy, -ahead * (1.0 + 0.7 * torn)) * flash;
 }
 float dir = U(4, row).w > 0.5 ? -1.0 : 1.0, went = (u2.x > 0.5 && u2.x < 3.5 ? u2.y : 0.0) + own;
 bool low = b == ${N.lwheel};
 if (low || b == ${N.wheel}) {
 float r = low ? ${O.low.toFixed(3)} : ${O.wheel.toFixed(3)}, a = ((low ? 0.0 : back) - dir * went) / r;
 vec3 c = vec3(0.0, r, low ? ${M.toFixed(2)} : 0.0);
 p = rx(p - c, a) + c; n = rx(n, a);
 }
 if (position.z < 4.5) {
 p.z += back;
 } else {
 const float axle = ${M.toFixed(2)}, track = ${O.track.toFixed(3)};
 vec2 side = vec2(cos(yaw), sin(yaw)), behind = vec2(-side.y, side.x);
 vec2 base = at.xz + axle * behind;
 float left = ground(base - track * side), right = ground(base + track * side);
 at.y = (left + right) * 0.5;
 float roll = (right - left) / (2.0 * track);
 float slope = (ground(base + 3.9 * behind) - at.y) / 3.9;
 vec3 across = normalize(vec3(1.0, roll, 0.0));
 vec3 up = normalize(vec3(-roll, 1.0, -slope));
 mat3 frame = mat3(across, up, cross(across, up));
 vec3 pivot = vec3(0.0, 0.0, axle);
 p = pivot + frame * (p - pivot);
 n = frame * n;
 }
 vec3 w = ry(p, yaw) + at;
 vN = ry(n, yaw);
 vW = w;
 vPart = part; vOpen = tint.x;
 vOwn = b == ${N.barrel} && part > ${w.metal-.5} && part < ${w.metal+.5} ? vec4(0.62, 0.44, 0.2, 0.75) : vec4(0.0);
 vRow = u2.w;
 vNap = vec4(position, float(b));
 vFlash = flash;
 vTone = 1.0; vWorn = vec4(0.0);
 vFade = 0.0; vFadeMode = 0.0;
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,ot=`
${Z}
varying float vFade;
varying float vFadeMode;
attribute float bone;
attribute float part;
attribute vec2 tint;
attribute float worn;
varying float vOpen;
varying vec4 vOwn;
attribute vec4 aBody; 
attribute vec4 aWho; 
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
varying float vTone;
varying vec4 vWorn;
varying vec4 vNap;
void main() {
 if (worn < -0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } 
 float age = uTime - aBody.w;
 if (age < 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 int b = int(bone + 0.5);
 vec3 n = normal, p = shaven(position, n, tint.y, aWho.z);
 float seed = aWho.z, k = min(1.0, age / 0.75);
 float fall = k * k;
 if (aWho.w > 0.5) {
 float sgn = aWho.y > 0.5 ? 1.0 : -1.0, a = sgn * 1.5707963 * fall;
 p = rz(p, a); n = rz(n, a);
 p.y += 0.3 * fall; p.x += sgn * 0.0;
 } else {
 if (part > ${w.flash-.5} && part < ${w.flash+.5}) p *= 0.0;
 else if (b == ${N.musket}) { float dir = aWho.y > 0.5 ? -1.0 : 1.0; p = vec3(0.4 + p.x, 0.03 + p.z * 0.4, dir * (p.y - 0.25)); n = vec3(n.x, n.z, n.y); }
 else {
 float spread = (hash11(seed * 3.3) - 0.2) * fall;
 if (b == ${N.upperArmL} || b == ${N.foreArmL}) { p = rz(p - vec3(${j.shoulderL[0]}, ${j.shoulderL[1]}, 0.0), -spread * 1.4) + vec3(${j.shoulderL[0]}, ${j.shoulderL[1]}, 0.0); n = rz(n, -spread * 1.4); }
 if (b == ${N.upperArmR} || b == ${N.foreArmR}) { p = rz(p - vec3(${j.shoulderR[0]}, ${j.shoulderR[1]}, 0.0), spread * 1.1) + vec3(${j.shoulderR[0]}, ${j.shoulderR[1]}, 0.0); n = rz(n, spread * 1.1); }
 if (b == ${N.thighL} || b == ${N.shinL} || b == ${N.footL}) { p = rz(p - vec3(${j.hipL[0]}, ${j.hipL[1]}, 0.0), -0.15 * fall) + vec3(${j.hipL[0]}, ${j.hipL[1]}, 0.0); }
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
 vPart = part; vOpen = tint.x; vOwn = aWho.w < 0.5 || b == ${N.head} || (part > ${w.skin-.5} && part < ${w.skin+.5}) ? manOf(seed, part, tint) : hideOf(seed, part, tint);
 vRow = aWho.x;
 vNap = vec4(position, float(b) + (tint.y > 4.5 ? floor(tint.y + 0.5) * 100.0 : 0.0));
 vFlash = 0.0;
 vTone = 0.82 + 0.15 * hash11(seed * 31.7);
 vWorn = vec4(marksOf(seed, 0.5).xyz, 0.0);
 vFade = 0.0; vFadeMode = 0.0;
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,st=`
uniform sampler2D uPalette;
uniform vec4 uRoad;
varying vec4 vWorn;
${Pe}uniform vec3 uSun;
uniform vec3 uSunColour;
uniform vec3 uSky;
uniform vec3 uGround;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
${_}
uniform sampler2D uShade;
uniform vec4 uHRect;
uniform float uShadeOn;
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vOpen;
varying vec4 vOwn;
varying float vRow;
varying float vFlash;
varying float vTone;
varying float vFade;
varying float vFadeMode;
${S(N,w)}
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
 if (vOwn.w > 0.5) base = vOwn.rgb;
 if (vNap.w > ${N.barrel-.5} && vNap.w < ${N.wheel+.5} && vPart > ${w.steel-.5} && vPart < ${w.steel+.5}) base *= 0.55;
 base *= vTone;
 vec3 n = normalize(vN);
${k(N,w)}${Ie(N,w)} float sun = max(dot(n, uSun), 0.0);
 vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5);
 float open = 0.3 + 0.7 * vOpen, d = length(vW - uEye);
 vec3 v = (uEye - vW) / max(d, 1e-3), light = uSunColour * sunShadow(vW + vN * 0.08) * sunlit(vW.xz);
 vec3 col = base * (amb * 1.12 * open + light * sun * 0.95 * (0.55 + 0.45 * vOpen) + edgeLight(n, vW) * sunlit(vW.xz));
 float near = 1.0 - smoothstep(45.0, 90.0, d);
 if (near > 0.0) {
 int part = int(vPart + 0.5);
 float h = max(dot(n, normalize(v + uSun)), 0.0), edge = pow(1.0 - max(dot(n, v), 0.0), 4.0);
 bool worsted = part == ${w.epaulettes} && vNap.w < 100.0;
 if (brass > 0.01 || vOwn.w < 0.9 && (part == ${w.steel} || part == ${w.metal} || part == ${w.armour} || worsted)) {
 vec3 r = reflect(-v, n);
 vec3 sky = mix(uGround * 0.4, uSky * (0.85 + 0.6 * max(r.y, 0.0)), smoothstep(-0.12, 0.22, r.y));
 vec3 bright = base * (0.25 * amb + 1.15 * sky) * open + light * (pow(h, 60.0) * (0.35 + base) * 1.4 + 0.25 * sun * base);
 col = mix(col, bright, (worsted ? 0.35 : brass > 0.01 ? 0.85 * brass : part == ${w.steel} && vNap.w > ${N.barrel-.5} && vNap.w < ${N.wheel+.5} ? 0.4 : 0.85) * near); 
 } else {
 bool hide = vOwn.w > 0.5, leather = part == ${w.boots} && !hide;
 col += near * open * (light * (hide ? 0.13 * pow(h, 18.0) : leather ? 0.2 * pow(h, 34.0) : 0.0) + uSky * edge * (hide ? 0.12 : leather ? 0.14 : 0.07));
 col += wet * open * (light * pow(h, 120.0) * 0.9 + uSky * 0.35 * smoothstep(0.35, 0.9, reflect(-v, n).y));
 }
 }
 if (vPart > ${w.flash-.5} && vPart < ${w.flash+.5}) {
#ifdef NAP_GUN
 float along = clamp((${O.flash.toFixed(2)} - vNap.z) / 0.9, 0.0, 1.0), grain = 5.0;
#else
 float along = clamp((vNap.y - 1.42) / 0.16, 0.0, 1.0), grain = 26.0;
#endif
 if (bayer4(gl_FragCoord.xy) > (1.25 - 1.15 * along) * (0.35 + 1.1 * npNoise(vW * grain))) discard;
 col = mix(vec3(1.0, 0.92, 0.72) * 2.0, vec3(1.0, 0.5, 0.16) * 1.5, smoothstep(0.1, 0.8, along));
 }
 col = inAir(col, vW, d);
 gl_FragColor = vec4(col, 1.0);
}`,ct=`
${Z}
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
}`,lt=`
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
}`,ut=`
${Z}
attribute vec4 aSlot;
uniform vec3 uEye;
uniform vec4 uView; 
varying vec2 vUv; varying float vKind; varying float vRow; varying vec3 vW; varying float vCov; varying float vSide; varying float vPhase; varying float vGait; varying float vFlash; varying float vTone; varying float vPx; varying vec3 vCoat;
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
 vCoat = coatOf(aSlot.z).rgb * 0.7;
 vUv = position.xy; vKind = kind; vRow = u2.w; vW = p;
 gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`,dt=`
uniform sampler2D uPalette;
uniform vec4 uRoad;
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
${_}
uniform sampler2D uShade; uniform vec4 uHRect; uniform float uShadeOn;
varying vec2 vUv; varying float vKind; varying float vRow; varying vec3 vW; varying float vCov; varying float vSide; varying float vPhase; varying float vGait; varying float vFlash; varying float vTone; varying float vPx; varying vec3 vCoat;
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
 col = vCoat; 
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
 if (vFlash <= 0.0) {
 if (vKind < 0.5 && p.y < 0.47) col *= mix(1.0, 0.9, fract(vTone * 53.1));
 col = mix(col, uRoad.rgb, uRoad.a * (0.3 + 0.7 * fract(vTone * 91.7)) * (0.08 + (vKind < 0.5 ? 0.6 * (1.0 - smoothstep(0.05, 0.36, p.y)) : 0.25 * (1.0 - smoothstep(0.05, 0.4, p.y)))));
 }
 float lit = 1.0;
 if (uShadeOn > 0.5) { vec2 size = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / size).r; }
 vec3 amb = mix(uGround, uSky, 0.6);
 vec3 n = normalize(uEye - vW);
 float sun = 0.45 + 0.55 * max(dot(n, uSun), 0.0);
 vec3 c = col * (amb * 0.95 + uSunColour * sun * 0.8 * lit);
 c = inAir(c, vW, length(vW - uEye));
 gl_FragColor = vec4(c, clamp(vCov, 0.0, 1.0));
}`,ft=`
${Z}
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
 if (U(7, row).x > 0.5 && !(form > 3.5 && form < 4.5)) { w = 2.4; dd = u1.x * ${15 .toFixed(1)}; }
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
}`,pt=`
uniform sampler2D uPalette;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround;
${_}
varying vec3 vLocal;
varying vec4 vDims;
varying float vRowId;
varying vec3 vW;
varying vec3 vN;
varying vec3 vNl;
float h1(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
void main() {
 vec4 pc = texelFetch(uPalette, ivec2(${w.coat}, int(vRowId + 0.5)), 0);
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
}`,mt=e=>{let t=parseInt(e.slice(1),16);return[t>>16&255,t>>8&255,t&255]},ht=class{capacity;group=new f;units=[];poses=[];lines=[];data;tex;emptyAir;pal;palTex;buckets=new Map;lodOf=[];shown=[];alive=[];dist=[];order=[];splitRows=[];fill=new Map;byDistance=(e,t)=>this.dist[e]-this.dist[t]||e-t;materials;fallenMaterial;spriteGeometry;blobMaterial;blockMesh;blockRows;dirty=!0;fallen=[];cells=new Map;fallenBuckets=new Map;fallenKey=``;uniforms;drawn={hero:0,near:0,mid:0,far:0,blocks:0,fallen:0};budget={hero:450,near:1600,mid:6e3,far:16e4};drawnStatic={near:0,mid:0,far:0};drawnSplit={hero:0,near:0,mid:0,far:0};hadSplit=!1;sRow=new Int32Array;sNum=new Int32Array;sKind=new Int8Array;sDist=new Float32Array;xz=new Float64Array(2);ways=new ce;setWays(e){this.uniforms.uWays.value.dispose(),this.ways=e,this.uniforms.uWays.value=e.texture()}bins=new Uint32Array(Math.ceil($e*2)+1);constructor(f,p,h=512,_=64){this.capacity=h,this.data=new Float32Array(h*Ke*4),this.tex=new l(this.data,Ke,h,o,n),this.tex.needsUpdate=!0,this.pal=new Uint8Array(21*_*4),this.palTex=new l(this.pal,21,_,o,c),this.palTex.needsUpdate=!0,this.uniforms={uUnits:{value:this.tex},uWays:{value:this.ways.texture()},uHeight:{value:f},uHRect:{value:p},uCurve:{value:0},uTime:{value:0},uRoad:{value:new m(...Ae.dust)},uBare:{value:new m(0,0,0,0)},uShade:{value:null},uShadeOn:{value:0},uPalette:{value:this.palTex},uSun:{value:new s(.6,.4,.5).normalize()},uSunColour:{value:new d(1,.93,.82)},uSky:{value:new d(.62,.68,.78)},uGround:{value:new d(.36,.32,.25)},uSkyHour:{value:new d},uGroundHour:{value:new d},uFog:{value:new d(.72,.75,.78)},uFogDensity:{value:22e-5},uEye:{value:new s},uLod:{value:new s},uCuts:{value:new m(0,J,0,Y)},uSize:{value:.55},uAway:{value:new s},uOpacity:{value:.32},uView:{value:new m(800,0,0,0)},...g()},this.emptyAir=this.uniforms.uPool.value;let v=(e,t={})=>new a({defines:t,vertexShader:e,fragmentShader:st,uniforms:this.uniforms,side:2});this.materials={foot:v(rt),horse:v(it,{NAP_HORSE:``}),gun:v(at,{NAP_GUN:``}),sprite:new a({vertexShader:ut,fragmentShader:dt,uniforms:this.uniforms,side:2,alphaToCoverage:!0})},this.fallenMaterial=v(ot,{NAP_HORSE:``}),this.spriteGeometry=new r,this.spriteGeometry.setAttribute(`position`,new u([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3)),this.spriteGeometry.setIndex([0,1,2,0,2,3]),this.blobMaterial=new a({vertexShader:ct,fragmentShader:lt,uniforms:this.uniforms,transparent:!0,depthWrite:!1});let y=new t(1,1,1),b=new r;b.setAttribute(`position`,y.getAttribute(`position`)),b.setAttribute(`normal`,y.getAttribute(`normal`)),b.setIndex(y.getIndex()),y.dispose(),this.blockRows=new e(new Float32Array(h),1),b.setAttribute(`aRow`,this.blockRows),b.instanceCount=0,this.blockMesh=new i(b,new a({vertexShader:ft,fragmentShader:pt,uniforms:this.uniforms,side:2})),this.blockMesh.frustumCulled=!1,this.group.add(this.blockMesh)}warmables(){let t=new f,n=(n,a,o)=>{let s=new r;s.setAttribute(`position`,new u([0,0,0,0,0,0,0,0,0],3)),o&&s.setAttribute(`normal`,new u([0,1,0,0,1,0,0,1,0],3));for(let t of a)s.setAttribute(t,new e(new Float32Array(4),4));s.instanceCount=0;let c=new i(s,n);c.frustumCulled=!1,t.add(c)};for(let[e,t]of Object.entries(this.materials))n(t,[`aSlot`],e!==`sprite`);return n(this.blobMaterial,[`aSlot`],!1),n(this.fallenMaterial,[`aBody`,`aWho`],!0),t}palette(e,t){for(let[n,r]of Object.entries(w)){let i=t[n],a=(e*21+r)*4,o=v[n]??`#6f6b64`;if(i){let[e,t,n]=mt(i);this.pal.set([e,t,n,255],a)}else{let[e,t,n]=mt(o);this.pal.set([e,t,n,128],a)}}this.palTex.needsUpdate=!0}add(e){let t=this.units.length;if(t>=this.capacity)throw Error(`crowd: no room for another unit`);return this.units.push(e),this.lines.push({...e,crewPerGun:e.crewPerGun??8}),this.poses.push({x:0,z:0,yaw:0,form:`line`,gait:`halt`,odometer:0,alive:1}),this.lodOf.push(3),this.shown.push(!0),this.alive.push(e.men),this.dist.push(0),this.dirty=!0,t}set(e,t){this.poses[e]=t}pose(e){return this.poses[e]}lodFrom=null;take(e){this.uniforms.uBare.value.set(e?.row??0,e?.man??0,e?T[e.what]:0,+!!e)}setFallen(e){this.fallen=e,this.cells.clear(),e.forEach((e,t)=>{let n=_t(e.x,e.z),r=this.cells.get(n);r||this.cells.set(n,r=[]),r.push(t)}),this.fallenKey=``}model(e){let t=E(e.cut??A);return e.team?`team:${e.headgear}`:e.kind===`gun`?`gun:${e.calibre??`heavy`}`:e.kind===`horse`?`horse:${e.headgear}:${+!!e.cuirass}:${+!!e.lance}:${t}`:`foot:${e.headgear}:${t}:${+!!e.crewPerGun}${+!!e.pike}`}geometryOf(e,t,n=!1){let r=t===-1?`hero`:t===0?`near`:`far`,i=e.cut??A;return n?re(r,e.headgear,{cut:i}):e.team?x(r,e.headgear):e.kind===`gun`?ee(e.calibre??`heavy`,t===1):e.kind===`horse`?D(r,e.headgear,{cuirass:e.cuirass,lance:e.lance,cut:i}):ne(r,e.headgear,{cut:i,crew:!!e.crewPerGun,pike:e.pike})}bucket(t,n,a,o=!1){let s=n===2?o?`sprite|d`:`sprite`:`${t}|${n}${o?`|d`:``}`,c=this.buckets.get(s);if(c)return c;let l=n===2?`sprite`:a.kind===`gun`?`gun`:a.kind===`horse`?`horse`:`foot`,d=l===`sprite`?this.spriteGeometry.clone():this.geometryOf(a,n,t.startsWith(`officer:`)),f=new e(new Float32Array(4096),4);f.setUsage(p),d.setAttribute(`aSlot`,f),d.instanceCount=0;let m=new i(d,this.materials[l]);if(m.frustumCulled=!1,this.group.add(m),c={key:s,model:l,lod:n,dyn:o,geometry:d,slots:f,mesh:m},l===`foot`||l===`horse`){let t=new r;t.setAttribute(`position`,new u([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),t.setIndex([0,2,1,0,3,2]);let n=new e(new Float32Array(4096),4);t.setAttribute(`aSlot`,n),t.instanceCount=0;let a=new i(t,this.blobMaterial);a.frustumCulled=!1,a.renderOrder=-1,this.group.add(a),c.blob=a,c.blobSlots=n}return this.buckets.set(s,c),c}fallenBucket(t,n,r){let a=`${t}|${r}`,o=this.fallenBuckets.get(a);if(o)return o;let s=this.geometryOf(n,r),c=new e(new Float32Array(1024),4),l=new e(new Float32Array(1024),4);c.setUsage(p),l.setUsage(p),s.setAttribute(`aBody`,c),s.setAttribute(`aWho`,l),s.instanceCount=0;let u=new i(s,this.fallenMaterial);return u.frustumCulled=!1,this.group.add(u),o={key:a,geometry:s,body:c,who:l,mesh:u},this.fallenBuckets.set(a,o),o}groundAt(e,t){let n=this.uniforms.uHeight.value,r=this.uniforms.uHRect.value,i=n?.image,a=this.uniforms.uCurve.value*(e*e+t*t);if(!i?.data||!i.width)return-a;let o=i.width,s=i.height,c=i.data,l=Math.min(Math.max((e-r.x)/r.z,0),o-1.001),u=Math.min(Math.max((t-r.y)/r.w,0),s-1.001),d=Math.floor(l),f=Math.floor(u),p=l-d,m=u-f,h=f*o+d,g=c[h],_=c[h+1],v=c[h+o],y=c[h+o+1];return(p+m<1?g+(_-g)*p+(v-g)*m:y+(v-y)*(1-p)+(_-y)*(1-m))-a}manAt(e,t,n){let r=this.units[e],i=this.poses[e],a=this.alive[e],o=this.lines[e],s=Math.fround($(e,t<0?7001+(-1-t):t)),c=e=>t<0?Oe(e,-1-t,r.officers??0,a,o):de(e,t,s,a,o),l=c(i.form);if(!l)return!1;let u=Math.fround(Ce(i.loose??0,i.scatter??0,i.leave,i.last)),{loose:d,scatter:f,leave:p,last:m}=we(u),h=this.uniforms.uTime.value,g=(n,r)=>u===0?yt:fe(n,t<0?0:t,a,s,He[n]>3.5?0:e,r.x,d,f,h),_=i.way===void 0?void 0:this.ways.lines[i.way],v=g(i.form,l),y=_&&i.on?F(_,i.s,r,i.form,t,{x:l.x+v.x,z:l.z+v.z}):null,b=Math.cos(i.yaw),x=Math.sin(i.yaw),S=i.flip&&t>=0?De(i.form,t,l.x,o):l.x,C=i.formTo?i.blend??0:0,w=i.gate&&!i.formTo&&!y?xe(i.gate,i.form,a,o,S,l.z,s,r.kind===`horse`):null,T=S+v.x+(w?w.x*w.gone:0),E=l.z+v.z+(w?w.z*w.gone:0),D=y?y.x:i.x+b*T-x*E,O=y?y.z:i.z+x*T+b*E;if(C>0){let e=c(i.formTo);if(!e)return!1;let a=i.yawTo??i.yaw,u=Math.cos(a),d=Math.sin(a);if(Ge(r)){let o=(Math.floor(t/(i.form===`team`?4:1))-(r.files-1)*.5)*r.fileSpacing,s=i.flip?-o:o,c=i.flipTo?-o:o,f=_&&(i.on||i.onTo)?ae(_,i.s,r,i.form,t):null,p=f&&i.on?f.yaw:i.yaw,m=f&&!i.on?f.yaw:a,h=f&&i.on?f.x:i.x+b*s,g=f&&i.on?f.z:i.z+x*s,v=f&&!i.on?f.x:i.x+(i.toX??0)+u*c,w=f&&!i.on?f.z:i.z+(i.toZ??0)+d*c,T=C*C*(3-2*C),E=m-p,D=p+(E-2*Math.PI*Math.floor((E+Math.PI)/(2*Math.PI)))*T,O=Math.cos(D),k=Math.sin(D),A=S-s;if(n[0]=h*(1-T)+v*T+O*A-k*l.z,n[1]=g*(1-T)+w*T+k*A+O*l.z,f){let a=i.on?y:F(_,i.s,r,i.formTo,t,e),o=i.on?1-T:T,s=Math.cos(f.yaw),c=Math.sin(f.yaw);n[0]+=(a.x-f.x-s*A+c*l.z)*o,n[1]+=(a.z-f.z-c*A-s*l.z)*o}return!0}let f=i.flipTo&&t>=0?De(i.formTo,t,e.x,o):e.x,p=g(i.formTo,e),m=_&&i.onTo?F(_,i.s,r,i.formTo,t,{x:e.x+p.x,z:e.z+p.z}):null,h=m?m.x:i.x+(i.toX??0)+u*(f+p.x)-d*(e.z+p.z),v=m?m.z:i.z+(i.toZ??0)+d*(f+p.x)+u*(e.z+p.z),w=Math.hypot(h-D,v-O),T=Math.max(i.span??6,1),E=C*T,k=I(s*19.3)*Math.min(20,.25*T),A=Math.max(.85,w/Math.max(1,T-k-4)),ee=w<.05?C:Math.min(1,Math.max(0,(E-k)*A/w));D+=(h-D)*ee,O+=(v-O)*ee}if(p>0&&t>=0&&C<=0&&i.form===`line`){let n=Te(t,r.ranks,t%r.ranks,e,h,p,m,r.rankSpacing);n&&(D+=b*n.x-x*n.z,O+=x*n.x+b*n.z)}if(i.gait===`melee`&&t>=0){let e=pe(s,t%r.ranks,h),n=h-(i.volley??0),a=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)},o=a(n/6)*(1-a((n-65+8)/8));D+=(b*e.x-x*e.z)*o,O+=(x*e.x+b*e.z)*o}return n[0]=D,n[1]=O,!0}update(e,t){this.uniforms.uTime.value=t,this.uniforms.uEye.value.copy(e.position);let n=this.data,r=this.lodFrom??e.position;this.uniforms.uLod.value.copy(r);for(let e=0;e<this.units.length;e++){let t=this.units[e],i=this.poses[e],a=e*Ke*4,o=Math.max(0,Math.min(t.men,Math.round(i.alive*t.men)));n[a]=i.x,n[a+1]=i.z,n[a+2]=i.yaw,n[a+3]=He[i.form],n[a+4]=t.files,n[a+5]=t.ranks,n[a+6]=t.fileSpacing,n[a+7]=t.rankSpacing,n[a+8]=Ue[i.gait],n[a+9]=i.odometer,n[a+10]=i.stride??t.stride,n[a+11]=t.palette,n[a+12]=He[i.formTo??i.form],n[a+13]=i.formTo?i.blend??0:0,n[a+14]=o,n[a+15]=i.volley??-1e6,n[a+16]=t.columnFiles,n[a+17]=t.crewPerGun??8,n[a+18]=t.men,n[a+19]=+!!i.free+.4*Math.min(1,Math.max(0,i.fought??0)),n[a+20]=i.yawTo??i.yaw,n[a+21]=i.toX??0,n[a+22]=i.toZ??0,n[a+23]=i.span??6,n[a+24]=i.cycle??0,n[a+25]=t.officers??0,n[a+26]=+!!i.flip+(Ge(t)?2:0)+(t.kind===`horse`?4:0),n[a+27]=+!!i.flipTo;let s=i.way!==void 0&&(i.on||i.onTo)?this.ways.lines[i.way]:void 0;if(n[a+28]=s?i.way+1:0,n[a+29]=i.s??0,n[a+30]=s?+!!i.on+(i.onTo?2:0):0,n[a+31]=Ce(i.loose??0,i.scatter??0,i.leave,i.last),i.gate&&!i.formTo){let e=i.gate;n[a+20]=e.off,n[a+21]=e.half,n[a+22]=e.lean,n[a+23]=e.closing?-Math.max(e.t,.001):e.t,n[a+27]=ye(e)}let c=Ee(i.form,o,this.lines[e]),l=r.y-this.groundAt(i.x,i.z),u=We(r.x-i.x,r.z-i.z,i.yaw,c);if(i.formTo){let t=Ee(i.formTo,o,this.lines[e]),n=(i.yawTo??i.yaw)-i.yaw,a=n-2*Math.PI*Math.floor((n+Math.PI)/(2*Math.PI));for(let e=1;e<=4;e++){let n=e/4;u=Math.min(u,We(r.x-i.x-(i.toX??0)*n,r.z-i.z-(i.toZ??0)*n,i.yaw+a*n,c.map((e,r)=>e+(t[r]-e)*n)))}}if(s){i.on&&!i.formTo&&(u=1/0);let e=oe(t,i.on?i.form:i.formTo,c[3]-c[2]);for(let t=0,n=Math.max(1,Math.ceil(e/10));t<=n;t++){let a=s.at((i.s??0)-e*t/n);u=Math.min(u,Math.max(0,Math.hypot(r.x-a.x,r.z-a.z)-8))}}this.dist[e]=Math.hypot(u,l);let d=o>0;d!==this.shown[e]&&(this.shown[e]=d,this.dirty=!0),this.alive[e]=o}let i=this.order;i.length=0;for(let e=0;e<this.units.length;e++)this.shown[e]&&i.push(e);i.sort(this.byDistance);let a=0,o=0;for(let e of i){let t=this.lodOf[e],n=this.dist[e],r=this.units[e],i=r.men,s=r.kind===`gun`?n<Xe?0:n<Je?1:n<Ye?2:3:n<$e?-2:n<Je?1:n<Ye?2:3;s===1&&r.kind!==`gun`&&a+i>this.budget.mid&&(s=2),s===2&&o+i>this.budget.far&&(s=3),s===1?a+=i:s===2&&(o+=i),s!==t&&(this.lodOf[e]=s,this.dirty=!0)}this.tex.needsUpdate=!0,this.dirty&&this.refill(),this.split(r),this.drawn.hero=this.drawnSplit.hero,this.drawn.near=this.drawnSplit.near+this.drawnStatic.near,this.drawn.mid=this.drawnSplit.mid+this.drawnStatic.mid,this.drawn.far=this.drawnStatic.far+this.drawnSplit.far,this.gatherFallen(e.position,t)}room(t,n){let r=t.slots.array;if(r.length<n*4){let i=r;r=new Float32Array(Math.ceil(n*1.5+16)*4),r.set(i),t.slots=new e(r,4),t.slots.setUsage(p),t.geometry.dispose(),t.geometry.setAttribute(`aSlot`,t.slots),t.blob&&(t.blobSlots=new e(new Float32Array(r.length),4),t.blobSlots.setUsage(p),t.blob.geometry.dispose(),t.blob.geometry.setAttribute(`aSlot`,t.blobSlots))}return r}close(e,t){e.geometry.instanceCount=t,e.slots.needsUpdate=!0,e.blob&&e.blobSlots&&(e.blobSlots.array.set(e.slots.array.subarray(0,t*4)),e.blobSlots.needsUpdate=!0,e.blob.geometry.instanceCount=e.lod<=0?t:0)}refill(){this.dirty=!1;let e=new Map,t=[];for(let n=0;n<this.units.length;n++){let r=this.units[n],i=this.lodOf[n];if(!this.shown[n]||i===-2)continue;if(i===3){t.push(n);continue}let a=this.bucket(this.model(r),i,r),o=e.get(a);o||e.set(a,o=[]),o.push(n)}this.drawnStatic.near=0,this.drawnStatic.mid=0,this.drawnStatic.far=0;for(let t of this.buckets.values()){if(t.dyn)continue;let n=e.get(t)??[],r=t.lod===1&&t.model===`foot`,i=this.room(t,n.reduce((e,t)=>e+this.units[t].men+(r?this.units[t].officers??0:0),0)),a=0;for(let e of n){let t=this.units[e],n=t.kind===`horse`?1:t.kind===`gun`?2:0;for(let r=0;r<t.men;r++)i[a*4]=e,i[a*4+1]=r,i[a*4+2]=$(e,r),i[a*4+3]=n,a++;if(r)for(let n=0;n<(t.officers??0);n++)i[a*4]=e,i[a*4+1]=-1-n,i[a*4+2]=$(e,7001+n),i[a*4+3]=n%6<3?3:4,a++}this.close(t,a),t.lod===0?this.drawnStatic.near+=a:t.lod===1?this.drawnStatic.mid+=a:this.drawnStatic.far+=a}let n=this.blockRows.array;t.forEach((e,t)=>{n[t]=e}),this.blockRows.needsUpdate=!0,this.blockMesh.geometry.instanceCount=t.length,this.drawn.blocks=t.reduce((e,t)=>e+this.units[t].men,0)}split(e){let t=this.splitRows;t.length=0;for(let e=0;e<this.units.length;e++)this.shown[e]&&this.lodOf[e]===-2&&t.push(e);if(!t.length&&!this.hadSplit)return;this.hadSplit=t.length>0;let n=0;for(let e of t)n+=this.alive[e]+(this.units[e].kind===`foot`?this.units[e].officers??0:0);if(this.sRow.length<n){let e=Math.ceil(n*1.5);this.sRow=new Int32Array(e),this.sNum=new Int32Array(e),this.sKind=new Int8Array(e),this.sDist=new Float32Array(e)}let r=this.xz,i=this.bins;i.fill(0);let a=0;for(let n of t){let t=this.units[n],o=+(t.kind===`horse`),s=this.alive[n],c=t.kind===`foot`?t.officers??0:0;for(let t=-c;t<s;t++){let s=t<0?-1-(c+t):t;if(!this.manAt(n,s,r))continue;let l=Math.hypot(r[0]-e.x,this.groundAt(r[0],r[1])-e.y,r[1]-e.z);this.sRow[a]=n,this.sNum[a]=s,this.sKind[a]=s<0?(-1-s)%6<3?3:4:o,this.sDist[a]=l;let u=Math.floor(l*2);u<i.length&&i[u]++,a++}}let o=Math.min(this.budget.hero,Math.round(this.budget.near*.3)),s=0,c=0;for(let e=0;e<i.length;e++){let t=(e+1)/2;if(t>Ze||s+i[e]>o)break;s+=i[e],c=t}c<7&&(c=0);let l=0,u=c;for(let e=Math.floor(c*2);e<i.length;e++){let t=(e+1)/2;if(t>Qe||l+i[e]>this.budget.near)break;l+=i[e],u=t}let d=u;u-c<17&&(u=c);let f=1/0;if(a>this.budget.mid){let e=0;for(let t=0;t<i.length;t++)if(e+=i[t],e>this.budget.mid){f=t/2;break}f=Math.min(f,$e),u=Math.min(u,f)-Y-X,u<c+16+1&&(u=c)}let p=Y;if(c===0&&u===0&&l>0){p=1;let e=Math.min(d,f)-X-p;e>2*p&&(u=Math.min(6,e))}this.uniforms.uCuts.value.set(c,J,u,p);let m=c-J-X,h=c+J+X,g=u-p-X,_=u+p+X,v=this.fill;for(let e of this.buckets.values())e.dyn&&v.set(e,0);let y=(e,t,n)=>{let r=v.get(e)??0,i=this.room(e,r+1),a=this.sRow[t],o=this.sNum[t];i[r*4]=a,i[r*4+1]=o,i[r*4+2]=$(a,o<0?7001+(-1-o):o),i[r*4+3]=this.sKind[t]+10*n,v.set(e,r+1)},b=(e,t,n)=>{let r=this.units[e];return t===3&&n<1?this.bucket(`officer:${r.headgear}:${E(r.cut??A)}`,n,r,!0):this.bucket(this.model(r),n,r,!0)};for(let e=0;e<a;e++){let t=this.sRow[e],n=this.sKind[e],r=this.sDist[e];c>0&&r<m?y(b(t,n,-1),e,0):c>0&&r<=h?(y(b(t,n,-1),e,1),y(b(t,n,0),e,u>c?2:0)):u>c&&r<g?y(b(t,n,0),e,0):u>c&&r<=_&&(p===Y||r<d)?(y(b(t,n,0),e,3),y(b(t,n,1),e,4)):y(r<f||n>=3?b(t,n,1):this.bucket(`sprite`,2,this.units[t],!0),e,0)}this.drawnSplit.hero=0,this.drawnSplit.near=0,this.drawnSplit.mid=0,this.drawnSplit.far=0;for(let[e,t]of v)this.close(e,t),e.lod===-1?this.drawnSplit.hero+=t:e.lod===0?this.drawnSplit.near+=t:e.lod===1?this.drawnSplit.mid+=t:this.drawnSplit.far+=t}gatherFallen(t,n){if(!this.fallen.length)return;let r=Math.floor(n/30),i=`${Math.round(t.x/12)},${Math.round(t.z/12)},${r}`;if(i===this.fallenKey)return;this.fallenKey=i;let a=new Map,o=(r+1)*30,s=et,c=Math.floor((t.x-s)/Q),l=Math.floor((t.x+s)/Q),u=Math.floor((t.z-s)/Q),d=Math.floor((t.z+s)/Q),f=0;for(let e=c;e<=l;e++)for(let n=u;n<=d;n++)for(let r of this.cells.get(gt(e,n))??[]){let e=this.fallen[r];if(e.t>o)continue;let n=Math.hypot(e.x-t.x,e.z-t.z);if(n>s)continue;let i=this.units[e.row],c=n<qe?0:1,l=`${this.model(i)}|${c}`,u=a.get(l);u||a.set(l,u={spec:i,lod:c,items:[]}),u.items.push(e),f++}for(let e of this.fallenBuckets.values())e.geometry.instanceCount=0;for(let[t,n]of a){let r=this.fallenBucket(t.slice(0,t.lastIndexOf(`|`)),n.spec,n.lod);if(r.body.array.length<n.items.length*4){let t=Math.ceil(n.items.length*1.5)*4;r.body=new e(new Float32Array(t),4),r.who=new e(new Float32Array(t),4),r.body.setUsage(p),r.who.setUsage(p),r.geometry.dispose(),r.geometry.setAttribute(`aBody`,r.body),r.geometry.setAttribute(`aWho`,r.who)}let i=r.body.array,a=r.who.array;n.items.forEach((e,t)=>{i.set([e.x,e.z,e.yaw,e.t],t*4),a.set([this.units[e.row].palette,e.variant&1,e.seed,+(n.spec.kind===`horse`)],t*4)}),r.body.needsUpdate=!0,r.who.needsUpdate=!0,r.geometry.instanceCount=n.items.length}this.drawn.fallen=f}terrain(e,t){this.uniforms.uShade.value=e,this.uniforms.uShadeOn.value=+!!e,this.uniforms.uCurve.value=t}light(e,t,n,r,i){this.uniforms.uSun.value.copy(e).normalize();let a=Math.min(1,Math.max(0,(-.03-this.uniforms.uSun.value.y)/.2)),o=a*a*(3-2*a),s=this.uniforms.uSky.value,c=this.uniforms.uGround.value;s.copy(t),s.r*=1+1.75*o,s.g*=1+1.85*o,s.b*=1+1.15*o,c.copy(n),c.r*=1+1.75*o,c.g*=1+1.85*o,c.b*=1+1.15*o,this.uniforms.uSkyHour.value.copy(s),this.uniforms.uGroundHour.value.copy(c),this.uniforms.uFog.value.copy(r),this.uniforms.uFogDensity.value=i}dispose(){for(let e of this.buckets.values())e.geometry.dispose(),e.blob?.geometry.dispose();for(let e of this.fallenBuckets.values())e.geometry.dispose();for(let e of Object.values(this.materials))e.dispose();this.fallenMaterial.dispose(),this.blobMaterial.dispose(),this.blockMesh.geometry.dispose(),this.spriteGeometry.dispose(),this.blockMesh.material.dispose(),this.tex.dispose(),this.palTex.dispose(),this.emptyAir.dispose(),this.uniforms.uWays.value.dispose()}},Q=64,gt=(e,t)=>(e+4096)*8192+(t+4096),_t=(e,t)=>gt(Math.floor(e/Q),Math.floor(t/Q)),vt=e=>e-Math.floor(e),yt={x:0,z:0},$=(e,t)=>vt(Math.sin((e*7919+t*104729)*1e-4)*43758.5453),bt=`
attribute vec4 aOrigin;
attribute vec4 aPuff;
attribute vec2 aDir;
uniform float uTime;
uniform vec2 uWind;
varying vec2 vUv;
varying float vAlpha;
varying float vSeed;
varying float vAge;
varying float vFoot;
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
 vSeed = fract(seed * 0.618);
 vAge = age / life;
 vFoot = (c.y - aOrigin.y + 1.2 + position.y * size * viewMatrix[1][1]) / (0.3 + size * 0.45);
 vW = c;
 vSunV = normalize((viewMatrix * vec4(uSun, 0.0)).xyz);
 gl_Position = projectionMatrix * mv;
}`,xt=`
varying vec2 vUv;
varying float vAlpha;
varying float vSeed;
varying float vAge;
varying float vFoot;
varying vec3 vW;
varying vec3 vSunV;
uniform float uTime;
uniform vec3 uSunColour;
uniform vec3 uSky;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
${y}
void main() {
 vec4 b = puffBody(vUv, vSeed, vAge * 0.5, vAge * 1.6 * (vSeed - 0.5), vAge * 2.4);
 float a = min(0.96, vAlpha * 1.35) * b.w * smoothstep(0.0, 1.0, vFoot);
 if (a < 0.01) discard;
 vec3 sky = uSky * 0.72 + vec3(0.12);
 vec3 col = puffLight(vec3(0.95, 0.945, 0.93), b, vSunV, uSunColour * 0.85, sky, sky * 0.78);
 float d = length(vW - uEye);
 col = mix(col, uFog, clamp(1.0 - exp(-uFogDensity * uFogDensity * d * d), 0.0, 1.0));
 gl_FragColor = vec4(col, a);
}`,St=class{max;mesh;origin;puff;dir;geometry=new r;shown=``;uniforms;constructor(t,n=8e3){this.max=n;let r=this.geometry;r.setAttribute(`position`,new u([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),r.setIndex([0,1,2,0,2,3]),this.origin=new e(new Float32Array(n*4),4),this.puff=new e(new Float32Array(n*4),4),this.dir=new e(new Float32Array(n*2),2),r.setAttribute(`aOrigin`,this.origin),r.setAttribute(`aPuff`,this.puff),r.setAttribute(`aDir`,this.dir),r.instanceCount=0,this.uniforms={uTime:t.uTime,uSun:t.uSun,uSunColour:t.uSunColour,uSky:t.uSky,uFog:t.uFog,uFogDensity:t.uFogDensity,uEye:t.uEye,uPuffs:{value:b()},uWind:{value:new h(0,0)}},this.mesh=new i(r,new a({vertexShader:bt,fragmentShader:xt,uniforms:this.uniforms,transparent:!0,depthWrite:!1})),this.mesh.name=`Пороховой дым`,this.mesh.frustumCulled=!1,this.mesh.renderOrder=5}update(e,t){let n=t.filter(t=>e>=t.t&&e-t.t<=t.life),r=n.map(e=>e.t.toFixed(2)+e.x.toFixed(0)).join(`|`);if(r===this.shown)return;this.shown=r;let i=this.origin.array,a=this.puff.array,o=this.dir.array,s=0;for(let e of n){let t=Math.sin(e.yaw),n=-Math.cos(e.yaw),r=Math.cos(e.yaw),c=Math.sin(e.yaw);for(let l=0;l<e.count&&s<this.max;l++,s++){let u=e.count>1?(l/(e.count-1)-.5)*e.width:0,d=Math.sin(e.t*12.9898+l*78.233+e.x)*43758.5453%1;i.set([e.x+r*u+t*1.5,e.y,e.z+c*u+n*1.5,e.t+Math.abs(d)*.4],s*4),a.set([Math.abs(d)*97,e.size,e.life,e.push],s*4),o.set([t,n],s*2)}}this.geometry.instanceCount=s,this.origin.needsUpdate=!0,this.puff.needsUpdate=!0,this.dir.needsUpdate=!0}dispose(){this.geometry.dispose(),this.mesh.material.dispose(),b().dispose()}};export{De as _,U as a,je as c,Se as d,be as f,I as g,Ee as h,Le as i,ue as l,me as m,ht as n,Ne as o,ke as p,$ as r,Me as s,St as t,R as u,de as v,_e as y};
import{z as e}from"./three-DWazuI1g.js";import{Dt as t,Gt as n,I as r,J as i,Kt as a,Nt as o,W as s,X as c,bt as l,cn as u,hn as d,in as f,it as p,jt as m,mt as h,rt as g,xt as _}from"./index-D9urxYYg.js";import{h as v}from"./parts-0ZNqt4F3.js";import{A as y,E as b,O as x,St as S,xt as C}from"./timemachine-RKujZjPg.js";import{A as w,D as T,T as ee,_ as te,a as E,c as ne,d as D,f as O,h as k,i as A,k as re,l as j,n as ie,o as M,p as ae,r as oe,s as se,t as N,u as P,v as ce,y as le}from"./geometry-x8yl3ZIB.js";import{L as ue,S as de,d as fe,h as pe,k as me,l as he,m as ge,p as _e,s as ve,t as ye}from"./walk-VAeBhpWq.js";var be=.5,xe=.45,Se=1.4,Ce=40,we=.5,Te=2,Ee=1e4,De=e=>e===`open`?2*be:be,Oe=class{built;data=new Float32Array(524288);texture=new g(this.data,512,256,u,a);rows=Array.from({length:256},()=>null);known=new Map;tick=0;made=0;constructor(e){this.built=e,this.texture.minFilter=this.texture.magFilter=f}frame(){this.tick++}rowOf(e,t,n,r,i,a=null){let o=`${e.x.toFixed(2)},${e.z.toFixed(2)},${e.yaw.toFixed(4)},${t===`open`?1:t===`team`?2:0}${n}`,s=this.known.get(o);if(s!==void 0&&(!s||this.rows[s-1]?.key===o))return s&&(this.rows[s-1].used=this.tick),s;if(!i)return-1;this.made++;let c=De(t),l=t===`team`?this.teams(e,r,a??{files:1,spacing:0}):this.files(e,c,n,r);if(!l)return this.known.set(o,0),0;let u=0;for(let e=0;e<256;e++){let t=this.rows[e];if(!t){u=e;break}t.used<(this.rows[u]?.used??1/0)&&(u=e)}return this.rows[u]={key:o,used:this.tick,most:l.most},this.data.set(l.row,u*512*4),this.texture.needsUpdate=!0,this.known.set(o,u+1),u+1}most(e){return e>0?this.rows[e-1]?.most??0:0}back(e,t,n,r){if(e<=0)return 0;let i=((e-1)*512+Math.min(511,Math.max(0,Math.floor(n/t)+256)))*4,a=this.data,o=r;return o>=a[i]&&(o+=a[i+1]-a[i]),o>=a[i+2]&&(o+=a[i+3]-a[i+2]),o-r}solid(e,t,n,r,i){return this.built(e.x+t*r-n*i,e.z+n*r+t*i)}files(e,t,n,[r,i,,a]){let o=Math.cos(e.yaw),s=Math.sin(e.yaw),c=Math.max(-255,Math.floor((r-1)/t)),l=Math.min(254,Math.ceil((i+1)/t)),u=a+Ce,d=Math.ceil((l-c+1)*t/Te)+1,f=Math.ceil((u- -4)/Te)+1,p=new Uint8Array(d*f),m=!1;for(let n=0;n<d;n++)for(let r=0;r<f;r++)if(this.solid(e,o,s,c*t+n*Te,-4+r*Te)){m=!0;for(let e=Math.max(0,n-1);e<=Math.min(d-1,n+1);e++)for(let t=Math.max(0,r-1);t<=Math.min(f-1,r+1);t++)p[e*f+t]=1}if(!m)return null;let h=Math.ceil((u- -4)/we),g=l-c+1,_=new Uint8Array(g*h);for(let n=0;n<g;n++){let r=(c+n+.5)*t,i=Math.min(d-1,Math.round((r-c*t)/Te));for(let t=0;t<h;t++)p[i*f+Math.min(f-1,Math.round(t*we/Te))]&&this.solid(e,o,s,r,-4+t*we)&&(_[n*h+t]=1)}let v=new Float32Array(2048).fill(Ee),y=n===`horse`?Se:xe,b=Math.max(1,Math.round((n===`horse`?.6:xe)/t)),x=t>be,S=0,C=!1,w=[];for(let e=0;e<g;e++){w.length=0;for(let t=0,n=!1;t<=h;t++){let r=!1;if(t<h)for(let n=Math.max(0,e-b);n<=Math.min(g-1,e+b)&&!r;n++)r=_[n*h+t]===1;let i=-4+t*we;r&&!n?(w.length&&i-we/2-y-w.at(-1)<.8?w.pop():w.push(i-we/2-y),n=!0):!r&&n&&(w.push(i-we/2+y),n=!1)}for(w.length%2&&w.push(u);w.length&&w[1]<-.15;)w.splice(0,2);if(!w.length||w[0]>a+Ce/2){x&&this.near(_,g,h,e,Math.round(4/t),-4,a)&&(v[(c+e+256)*4+2]=9e3);continue}let n=(c+e+256)*4;w[0]<=.1?(v[n]=-1e4,v[n+1]=-1e4+w[1]+.15):(v[n]=w[0],v[n+1]=w[1]),w.length>2&&(v[n+2]=w[2],v[n+3]=w[3]),w[0]<a+.2&&(C=!0,S=Math.max(S,v[n+1]-v[n]+(w.length>2?w[3]-w[2]:0)))}return C||x?{row:v,most:S}:null}near(e,t,n,r,i,a,o){for(let s=Math.max(0,r-i);s<=Math.min(t-1,r+i);s++)for(let t=0;t<Math.min(n,(o+4-a)/we);t++)if(e[s*n+t])return!0;return!1}lying(e){let t=Math.sin(e.yaw),n=Math.cos(e.yaw),r=(e,r)=>[-.9,0,.9].some(i=>this.built(e+t*i,r-n*i));if(!r(e.x,e.z))return null;for(let t=.5;t<=24;t+=.5)for(let n=0;n<16;n++){let i=e.yaw+n*Math.PI/8,a=e.x+Math.sin(i)*t,o=e.z-Math.cos(i)*t;if(!r(a,o))return{x:a,z:o}}return null}teams(e,[,,t,n],r){let i=Math.cos(e.yaw),a=Math.sin(e.yaw),o=new Float32Array(2048).fill(Ee),s=0,c=(r,o)=>{for(let s=t+o-1.5;s<=n+o+1.5;s+=1)for(let t of[-1.3,0,1.3])if(this.solid(e,i,a,r+t,s))return!1;return!0};for(let e=0;e<r.files;e++){let t=(e-(r.files-1)*.5)*r.spacing;if(c(t,0))continue;let n=0;for(let e=1;e<=Ce&&!n;e++)c(t,e)&&(n=e);if(n){s=Math.max(s,n);for(let e=Math.floor((t-1.2)/be);e<=Math.floor((t+1.2)/be);e++){let t=(e+256)*4;t>=0&&t<o.length&&(o[t]=-1e4,o[t+1]=-1e4+n)}}}return s?{row:o,most:s}:null}dispose(){this.texture.dispose()}},ke=`
uniform highp sampler2D uAround;
vec2 aroundOf(float row, float form, vec2 a) {
 if (row < 0.5) return vec2(0.0, 1.0);
 float step_ = abs(form - 3.0) < 0.5 ? ${(2*be).toFixed(1)} : ${be.toFixed(1)};
 vec4 q = texelFetch(uAround, ivec2(clamp(int(floor(a.x / step_)) + 256, 0, 511), int(row + 0.5) - 1), 0);
 float z = a.y;
 if (z >= q.x) z += q.y - q.x;
 if (z >= q.z) z += q.w - q.z;
 return vec2(z - a.y, q.x > ${9999 .toFixed(1)} && q.z > ${9999 .toFixed(1)} ? 1.0 : 0.0);
}
`,Ae={paul:0,alexander:1,eagle:2,ensign:3},je=[`#e4dfd0`,`#8f2b2a`,`#2f5a3e`,`#c79f3b`,`#6f93b3`,`#7a5a86`,`#2f3f6b`,`#b5653a`,`#2b2a2c`],Me=.7112,Ne={russia:{side:2*Me,pole:4.5*Me,under:.09},eagle:{side:.84,pole:2.55,under:.1},ensign:{side:.62,pole:2.15,under:.02}},Pe=/польск|вестфал|вюртем|португ|саксон|баденс|итальян|голланд|баварс|прусс|австр|хорват|испан|швейцар|Клапаред|Жирар/i;function Fe(e,t){if(/сводн|ополчен|дружин|казач|казак/i.test(e))return 0;let n=t===`division`||t===`corps`||t===`army`,r=/егерск/i.exec(e);if(r&&!(n&&/дивизи[яи]|корпус|армия/.test(e.slice(0,r.index)))){let t=e.slice(0,r.index),n=Math.max(1,(t.match(/\d+-й/g)??[]).length),i=(t.match(/[А-ЯЁ][а-яё]+(?:ский|цкий)(?=[\s,])/g)??[]).length;return i/(i+n)}return n&&!/гренадер/i.test(e)?2/3:1}function Ie(e,t,n,r){if(e.arm!==`infantry`&&e.arm!==`guard`&&e.arm!==`grenadiers`)return[];if(e.side===`russia`){if(t<1802||t>1825)return[];let i=Fe(e.name,e.level),a=Math.floor((n+1)*i+1e-6)-1;if(a<0||a<Math.floor(n*i+1e-6))return[];let o=Math.floor(a/2),s=e=>{let t=Math.sin((r*97+o*3.7+e)*127.1)*43758.5453;return t-Math.floor(t)},c=t<1803||s(1)<.6,l=1+Math.floor(s(2)*(je.length-1)),u=1+(l+Math.floor(s(3)*(je.length-2)))%(je.length-1),d=c?{cloth:Ae.paul,cross:0,corner:u}:{cloth:Ae.alexander,cross:0,corner:0},f=c?{cloth:Ae.paul,cross:l,corner:u}:{cloth:Ae.alexander,cross:l,corner:0},p=a%2==0?[d,f]:[f,f];return t<1814?p:[f]}if(e.side===`coalition`){if(t!==1812&&t!==1813||Pe.test(e.name))return[];let r=n%4;return[r===0?{cloth:Ae.eagle,cross:0,corner:0}:{cloth:Ae.ensign,cross:[0,1,6][r-1],corner:0}]}return[]}var Le=[`белый`,`красный`,`синий`];function Re(e,t,n){let r=`Место знамени в строю — по французскому уставу 1 августа 1791 г., с. 10, 150, 157–158, 245; для русского батальона — реконструкция по нему.`;if(e?.length&&t.side===`russia`){let t=e[0].cross===0,n=e[0].cloth===Ae.paul;return{text:`${e.length===2?t?`два при батальоне: белое полковое и цветное`:`два при батальоне, оба цветные`:`одно при батальоне`}; шёлк 1,42 × 1,42 м, древко 3,2 м`,note:`Знамёна: ${n?`образец 1797 года — оранжевый круг, чёрный двуглавый орёл с московским гербом, зелёный лавр`:`по образцу 1800 года, с вензелями Александра I`}; два при батальоне с 1802 года, одно — с 1814-го («Военная энциклопедия», СПб., 1911–1915, статья «Знамя»). Реконструкция: какой из образцов и какие цвета были у этого полка, источник не называет. ${r}`}}return e?.length?{text:e[0].cloth===Ae.eagle?`орёл полка — при его первом батальоне, полотнище в три полосы`:`значок батальона — ${Le[[0,1,6].indexOf(e[0].cross)]}, без надписи`,note:`Знамёна: орёл один на полк, при первом батальоне; у прочих батальонов — значки: у второго белый, у третьего красный, у четвёртого синий (Manuel d’infanterie, Париж, 1813, с. 209–210; Mémorial de l’officier d’infanterie, т. 1, Париж, 1809, с. 33). Три вертикальные полосы — «Военная энциклопедия», статья «Знамя». Реконструкция: счёт батальонов части, размер полотнища и древка, синяя полоса у древка; номер полка на полотнище не написан — мы его не знаем. ${r}`}:t.side===`russia`&&n>=1802&&n<1826&&(t.arm===`infantry`||t.arm===`guard`)&&!/сводн|ополчен|дружин|казач|казак/i.test(t.name)?{text:`нет: этот батальон — егерский, лёгкой пехоте знамён не давали`,note:`Знамёна: лёгкая пехота их не имела («Военная энциклопедия», СПб., 1911–1915, статья «Знамя»). Какие батальоны части считать егерскими — условная схема: в пехотной дивизии два егерских полка из шести.`}:null}var ze=e=>e.reduce((e,t,n)=>e+(1+t.cloth*100+t.cross*10+t.corner)*(n?1e3:1),0),Be=e=>e?.length?e.length+2:0,Ve={rank:0,ahead:-6*.65,shift:10,room:10,side:1.1},He=(e,t,n)=>(e===`line`?Math.ceil(t/Math.max(n.ranks,1)):Math.min(Math.max(n.columnFiles,1),Math.ceil(t/Math.max(n.ranks,1))))%2?-n.fileSpacing/2:0,Ue=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function We(e,t,n,r,i,a,o){if(a<1||e!==`line`&&e!==`column`)return t;let s=t-He(e,r,i),c=e===`line`?o:Ve.rank;return t+(s<0?-1:1)*a*.5*i.fileSpacing*Math.max(0,1-Math.abs(s)/Ve.room)*Ue(n-.55,n-.05,c)}function Ge(e,t,n,r,i,a,o){let s=n-2,c=a.fileSpacing,l=(t<s?(s-1)/2-t:t===s?(s+1)/2:-(s+1)/2)*c;if(e===`line`||e===`column`)return{x:He(e,i,a)+l,z:e===`line`?o:Ve.rank};if(e===`square`)return{x:l*1.3,z:0};if(e===`march`){let e=Math.ceil(i/8)*Math.max(a.rankSpacing*2,1.3)/r,n=t<s?t+1:t===s?0:s+1;return{x:3.5*Math.max(c,.7)+1.1,z:(Math.floor(r/2)+.25)*e+n*Ve.side}}return null}var Ke=e=>Number.isInteger(e)?e.toFixed(1):String(+e.toFixed(5)),qe=`
float partyMid(float form, float alive, vec4 g, vec4 h) { return mod(form < 0.5 ? ceil(alive / max(g.y, 1.0)) : min(max(h.x, 1.0), ceil(alive / max(g.y, 1.0))), 2.0) > 0.5 ? -0.5 * g.z : 0.0; }
float madeWay(float form, vec2 a, float alive, vec4 g, vec4 h, float party, float lead) {
 if (party < 0.5 || form > 1.5) return a.x;
 float u = a.x - partyMid(form, alive, g, h), at = form < 0.5 ? lead : ${Ke(Ve.rank)};
 return a.x + (u < 0.0 ? -1.0 : 1.0) * party * 0.5 * g.z * max(0.0, 1.0 - abs(u) / ${Ke(Ve.room)}) * smoothstep(a.y - 0.55, a.y - 0.05, at);
}
vec4 partyPlace(float form, float j, float party, float C, float alive, vec4 g, vec4 h, float lead) {
 float nb = party - 2.0, across = (j < nb - 0.5 ? (nb - 1.0) * 0.5 - j : j < nb + 0.5 ? (nb + 1.0) * 0.5 : -(nb + 1.0) * 0.5) * g.z, R = max(g.y, 1.0);
 if (form < 1.5) return vec4(partyMid(form, alive, g, h) + across, form < 0.5 ? lead : ${Ke(Ve.rank)}, 0.0, R);
 if (form < 2.5) return vec4(across * 1.3, 0.0, 0.0, R);
 if (form > 3.5 && form < 4.5) {
 float len = ceil(alive / 8.0) * max(g.w * 2.0, 1.3) / C, o = j < nb - 0.5 ? j + 1.0 : j < nb + 0.5 ? 0.0 : nb + 1.0;
 return vec4(3.5 * max(g.z, 0.7) + 1.1, (floor(C * 0.5 + 0.01) + 0.25) * len + o * ${Ke(Ve.side)}, 0.0, R);
 }
 return vec4(0.0, 0.0, 0.0, -1.0);
}
`,Je={heel:[.165,.955,-.165],lean:-.05,onward:-.1,aside:-.03,right:.47,left:.13},Ye=1.15,Xe=[6,11],Ze=Math.PI/2,[Qe,$e]=Xe,et=[[[20.6,1.42,-.1,-1.5],[22.4,.68,-1.55,-Ze],[32.3,.68,-1.55,-Ze],[34.3,1.42,-.1,-1.5]],[[1.6,-1.42,-.1,1.45],[4.8,-1.14,1.5699999999999998,.1],[Qe,-1.14,1.5699999999999998,.05],[$e,-1.14,.42,.05],[12.8,-1.42,-.1,1.45],[20.4,-1.42,-.1,1.45],[21.2,-1.42,-.1,3.5],[22.3,-1.42,-.1,3.5],[23.2,-1.42,-.1,1.45],[24.4,-1.42,-.1,1.45],[26.2,-.68,-1.5,Ze],[28.4,-.68,-1.5,Ze],[30.2,-1.42,-.1,1.45]],[[1.4,1.38,1.2,-1.15],[4.8,1.16,2.15,-.05],[Qe,1.16,2.15,-.05],[$e,1.16,1,-.05],[12.9,1.38,1.2,-1.15]],[[1.8,-1.38,1.25,1.2],[4.9,-1.16,2.25,.05],[Qe,-1.16,2.25,.05],[$e,-1.16,1.1,.05],[13,-1.38,1.25,1.2],[33,-1.38,1.25,1.2],[34,-.58,1.05,.9],[35.7,-.58,1.05,.9],[36.8,-1.38,1.25,1.2]],[[1.5,-1.2,2.9,1.3],[4.4,-.52,3.15,.35],[Qe,-.52,3.15,.35],[$e,-.52,2,.35],[20.2,-.52,2,.35],[21.6,-.58,1.05,.9],[31.4,-.58,1.05,.9],[33.4,-1.2,2.9,1.3]],[[16,-1.42,4.6,0],[20,-2.16,.62,.7],[22.4,-2.16,.62,.7],[30.2,-.62,6.4,1.75],[32.6,-.62,6.4,1.75],[36.4,-1.42,4.6,0]],[[1.5,1.15,3.2,-.9],[4.6,0,4.15,0],[Qe,0,4.15,0],[$e,0,3,0],[19.6,0,3,0],[21.2,.8,3.1,-.3],[22.6,1.15,3.2,-.9]],[[26,1.25,6.3,-.5],[27.8,.36,6.72,3.05],[30.6,.36,6.72,3.05],[31.3,.32,6.62,4.9],[32.5,.32,6.62,4.9],[34.6,1.25,6.3,5.7831853]]],tt=1.9,nt=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)},rt=e=>e-2*Math.PI*Math.floor((e+Math.PI)/(2*Math.PI));function it(e,t){let n=et[e],r=n.length,i=n[r-1],a=n[0];if(t<n[0][0]||t>=i[0])return{x:a[1],z:a[2],face:a[3]};for(let e=1;e<r;e++)if(t<n[e][0]){i=n[e-1],a=n[e];break}let o=(t-i[0])/(a[0]-i[0]),s=nt(o),c=a[1]-i[1],l=a[2]-i[2],u=i[3]+(a[3]-i[3])*s;if(Math.hypot(c,l)>tt){let e=Math.atan2(c,-l);u=o<.5?i[3]+rt(e-i[3])*nt(o*3):a[3]+rt(e-a[3])*nt((1-o)*3)}return{x:i[1]+c*s,z:i[2]+l*s,face:u}}var at=(e,t)=>((e*37+t*11)%64+.5)/64,ot=e=>L(e*2.3)*3,st=e=>e?(+!!e.before+(e.now?2:0)+(e.next?4:0))/8:0;function ct(e,t,n){if(!t)return 37;let r=e-ot(n),i=r<0?t.now:t.next,a=r<0?40+r:r;return Math.min(r<0||!t.now?Math.max(37,a):a,i?40:37)}function lt(e,t,n){if(!t)return 0;let r=e-ot(n),i=r<0?t.before:t.now,a=r<0?t.now:t.next;return i===a?+i:+!!i+(!!a-+!!i)*nt(((r<0?40+r:r)-37+.5)/3)}function ut(e){let t=L(e*71.9)-.5,n=L(e*47.1)-.5,r=L(e*29.7)-.5;return{x:t*.34,z:n*.7,turn:r*2.4}}var dt=(e,t)=>e===5||e===7?1-nt((t-.8)/5.4):1,F=(e,t,n)=>nt((n-e)/(t-e)),I=(e,t,n,r,i)=>F(t,n,e)*(1-F(r,i,e)),ft=(e,t,n)=>e+(t-e)*n,pt=(e,t,n)=>[ft(e[0],t[0],n),ft(e[1],t[1],n),ft(e[2],t[2],n)],mt=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]},ht=(e,t,n)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],gt=1.08,_t=-1.19,vt=[0,1.25,.575],yt=3.05,bt=e=>Ye*F(0,.3,e)*(1-F(Qe,$e,e)),xt=(e,t,n,r)=>[e.x+Math.sin(e.face)*t+Math.cos(e.face)*n,r,e.z-Math.cos(e.face)*t+Math.sin(e.face)*n];function St(e,t){let n=e<13?Math.PI:e<14.8?Math.PI*(1-F(13,14.8,e)):Math.PI*F(26.8,28.2,e),r=t.x-.31,i=I(e,20.6,21.9,33,34.2),a=I(e,21.2,22.4,32.3,33.4),o=I(e,26.3,27,28.1,28.9),s=1.75*I(e,22.7,24,25.3,26.4)+1.75*I(e,28.9,29.9,31.2,32.2)-.45*I(e,30,30.4,30.5,30.8),c=pt([ft(r,0,a),ft(.95,gt,a),ft(t.z,-2.68+s,i)],[r,gt,t.z],o);return{at:[c[0],c[1]+.74*Math.sin(n),c[2]],dir:[0,Math.sin(n),Math.cos(n)]}}var Ct=e=>e<21.7||e>=31.9?5:e<28.2?1:e>=29.4?7:-1,wt=e=>xt(e,.28,0,1.13),Tt=(e,t=1)=>[Math.cos(e.face)*t,0,Math.sin(e.face)*t];function Et(e){let t=it(5,e);if(e<28.8){let n=it(1,e),r=F(21.2,22.2,e),i=pt(pt(wt(t),wt(n),r),[0,gt,_t],F(26.4,27.2,e));return{at:[i[0],i[1],i[2]+.6*F(27.4,28.1,e)],dir:mt(pt(pt(Tt(t),Tt(n,-1),r),[0,0,-1],F(22.6,26,e)))}}let n=it(7,e),r=F(31.4,32.3,e);return{at:pt(pt([.28,1.12,7.26],wt(n),F(29.4,30.6,e)),wt(t),r),dir:mt(pt(Tt(n,-1),Tt(t),r))}}function Dt(e,t){let n=e>20?F(37.7,39.3,e):1-F(.12,.8,e),r=pt(xt(t,.25,.21,1.04),[.93,1.2,.98],n),i=pt(xt(t,.57,.21,1.99),[0,1.3,.56],n);return{at:r,dir:mt([i[0]-r[0],i[1]-r[1],i[2]-r[2]])}}function Ot(e,t){let n=it(e,t),r=bt(t),i=I(t,4.4,5,10.9,11.5),a=[n.x,1,n.z],o={bends:0,sinks:0,right:a,left:a,onRight:0,onLeft:0,tool:null},s=(e,t,n,r=n)=>{o.right=e,o.left=t,o.onRight=n,o.onLeft=r},c=()=>{let e=Et(t).at,r=Tt(n,.12);o.right=[e[0]+r[0],e[1]-.042,e[2]+r[2]],o.left=[e[0]-r[0],e[1]-.042,e[2]-r[2]]};if(e===0){let e=St(t,n),r=I(t,21.8,22.6,32.2,33),i=(n.x-.31-e.at[0])*e.dir[0]+(1.13-e.at[1])*e.dir[1]+(n.z-e.at[2])*e.dir[2],a=.24*e.dir[2]+.2*e.dir[1],c=t=>ht(e.at,e.dir,Math.min(1.3,Math.max(-1.45,t)));o.bends=r*(.15+.12*Math.sin(t*2.4)),o.sinks=.03*r,s(c(i-a),c(i+a),1),o.tool=e}else if(e===1)o.bends=.36*i+.2*I(t,26.4,27.2,27.9,28.6),o.sinks=.05*i,t<13?s([-.76,1.43,r-.08],[-.82,1.35,r+.3],i):(c(),o.onRight=o.onLeft=I(t,21,21.6,28.1,28.7));else if(e===2)o.bends=.34*i+.1*(t>20?F(37.8,39.2,t):1-F(.1,.8,t)),o.sinks=.04*i,o.tool=Dt(t,n),s(o.tool.at,[.79,1.24,r+.52],1,i);else if(e===3)o.bends=.38*i+.3*I(t,33.5,34.1,35.5,36),o.sinks=.05*i,t<13?s([-.76,1.42,r+.2],[-.8,1.2,r+.55],i):t>36.8?s(xt(n,.12,.2,1.92),a,I(t,37.7,38.2,39,39.6),0):s([vt[0],1.29+.05*Math.sin(t*11),vt[2]],[vt[0],1.26,vt[2]],I(t,33.8,34.1,34.8,35.1),I(t,34.8,35.1,35.6,35.9));else if(e===4){let e=I(t,4,4.9,19.9,20.8);o.bends=e*(.98+.06*Math.sin(t*1.9))+.3*I(t,21.2,21.8,31.2,31.8),o.sinks=.13*e,t<20.9?s([-.13,.42,1.7+r],[-.2,.5,1.42+r],I(t,4.2,4.9,20,20.8)):s([-.06,.88,.64],vt,I(t,21.3,21.8,31.1,31.6))}else if(e===6){let e=I(t,4.2,5,19.3,20.2);o.bends=e*(.86+.07*Math.sin(t*1.3)),o.sinks=.11*e,t<20.2?s([.07,.6,2.42+r],[-.07,.56,2.34+r],I(t,4.3,5,19.4,20.2)):s(xt(n,.2,.26,1.95),a,I(t,20.3,20.9,21.6,22.3),0)}else if(c(),e===5)o.onRight=o.onLeft=t>25?F(31.2,31.8,t):1-F(22.1,22.7,t);else if(o.bends=.5*I(t,27.8,28.6,30,30.8),o.onRight=o.onLeft=I(t,28,28.8,32.2,32.8),t<29.4){let e=F(28.8,29.4,t);o.right=pt([.16,1.26,7.2],o.right,e),o.left=pt([.42,1.26,7.2],o.left,e)}return Ct(t)===e&&(o.tool=Et(t)),o}var kt=10,At=401,jt=6;function Mt(){let e=new Float32Array(At*8*jt*4);for(let t=0;t<8;t++){let n=0,r=it(t,0),i=r.face;for(let a=0;a<At;a++){let o=a/kt,s=it(t,o),c=Ot(t,o),l=s.x-r.x,u=s.z-r.z,d=it(t,Math.min(40,o+.15)),f=it(t,Math.max(0,o-.15));i+=rt(s.face-i),n+=Math.hypot(l,u)*(l*Math.sin(i)-u*Math.cos(i)<-.3*Math.hypot(l,u)?-1:1),r=s,[[s.x,s.z,i,n],[c.bends,c.sinks,c.onRight,c.onLeft],[...c.right,Math.hypot(d.x-f.x,d.z-f.z)/.3],c.left,[...c.tool?.at??[0,0,0],+!!c.tool],c.tool?.dir??[0,1,0]].forEach((n,r)=>e.set(n,((t*jt+r)*At+a)*4))}}return{data:e,width:At,height:48}}var Nt=e=>{let t=String(+e.toFixed(4));return t.includes(`.`)?t:`${t}.0`},Pt=`
uniform sampler2D uCrew;
float gPost = -1.0, gServe = ${Nt(37)}, gReady = 0.0, gGoes = 0.0, gLift = 0.0;
vec3 gMan = vec3(0.0);
float gunSeed(float row, float m) { return (mod(row * 37.0 + m * 11.0, 64.0) + 0.5) / 64.0; }
const vec3 CREW_REST[8] = vec3[8](${Array.from({length:8},(e,t)=>{let n=it(t,37);return`vec3(${Nt(n.x)}, ${Nt(n.z)}, ${Nt(n.face)})`}).join(`, `)});
vec4 crewAt(int post, int thing, float t) {
  float c = clamp(t, 0.0, ${Nt(40)}) * ${Nt(kt)}; int i = min(int(c), 399), y = post * ${jt} + thing;
  return mix(texelFetch(uCrew, ivec2(i, y), 0), texelFetch(uCrew, ivec2(i + 1, y), 0), c - float(i));
}
/* roundAt(), readyAt() */
void roundOf(float since, float bits, float seed) {
  float q = floor(bits * 8.0 + 0.5), before = mod(q, 2.0), now = mod(floor(q * 0.5), 2.0), next = floor(q * 0.25), tau = since - hash11(seed * 2.3) * ${Nt(3)}, early = step(tau, -1e-6);
  float t = tau + early * ${Nt(40)}, was = mix(now, before, early), will = mix(next, now, early);
  gServe = min(mix(max(${Nt(37)}, t), t, (1.0 - early) * now), mix(${Nt(37)}, ${Nt(40)}, will));
  gReady = mix(was, will, smoothstep(${Nt(36.5)}, ${Nt(39.5)}, t));
}
vec3 easeOf(float seed) { return vec3((hash11(seed * 71.9) - 0.5) * 0.34, (hash11(seed * 47.1) - 0.5) * 0.7, (hash11(seed * 29.7) - 0.5) * 2.4); }
`,Ft=e=>`
vec3 byMan(vec3 g) { return ry(vec3(g.x - gMan.x, g.y + gLift, g.z - gMan.y), -gMan.z); }
void serveHands(int m, vec2 on0, out vec3 R, out vec3 L, out vec2 on) {
 R = byMan(crewAt(m, 2, gServe).xyz); L = byMan(crewAt(m, 3, gServe).xyz); on = on0;
 if (m == 0) { R = mix(vec3(0.29, 1.24, -0.12), R, gReady); on.y *= gReady; }
}
bool toolAt(int m, int b, inout vec3 p, inout vec3 n) {
 if (b != (m == 0 ? ${e.rammer} : m == 2 ? ${e.linstock} : ${e.charge})) return false;
 vec4 at = crewAt(m, 4, gServe);
 if (at.w < 0.999) return false;
 vec3 c = byMan(at.xyz), u = ry(crewAt(m, 5, gServe).xyz, -gMan.z);
 if (m == 0) { p.y -= ${Nt(yt/2)}; c = mix(vec3(0.29, ${Nt(yt/2)}, -0.12), c, gReady); u = mix(vec3(0.0, 1.0, 0.0), u, gReady); }
 u = normalize(u);
 vec3 x = normalize(cross(u, abs(u.z) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0))), z = cross(x, u);
 p = c + x * p.x + u * p.y + z * p.z; n = x * n.x + u * n.y + z * n.z;
 return true;
}
`,It=e=>e-Math.floor(e),L=e=>{let t=It(e*.1031);return t*=t+33.33,t*=t+t,It(t)},Lt=15.592,Rt=3*.65,zt=e=>e.ranks>2&&e.columnFiles>=12,Bt=(e,t,n,r)=>Math.min(n,Math.max(1,Math.ceil((t-e*n*r)/r))),Vt=(e,t)=>{let n=zt(t)?t.ranks:1;return Math.ceil(e/(Math.max(1,t.columnFiles)*n))*n};function Ht(e,t,n,r,i){let a=Math.max(i.ranks,1),o=i.fileSpacing,s=i.rankSpacing,c=L(n*91.7)-.5,l=L(n*37.3)-.5;if(e===`line`||e===`posts`){let e=Math.ceil(r/a),n=Math.floor(t/a),i=t%a;return{x:(n-(e-1)*.5)*o+c*.14,z:i*s+l*.13,turn:0,rank:i}}if(e===`column`){let e=Math.max(i.columnFiles,1);if(!zt(i)){let n=t%e,r=Math.floor(t/e);return{x:(n-(e-1)*.5)*o+c*.15,z:r*s+Math.floor(r/a)*Rt+l*.14,turn:0,rank:r%a}}let n=Math.floor(t/(e*a)),u=t-n*e*a,d=Bt(n,r,e,a),f=Math.floor(u/a),p=u%a;return{x:(f-(d-1)*.5)*o+c*.15,z:(n*a+p)*s+n*Rt+l*.14,turn:0,rank:p}}if(e===`open`){let e=o/.62,n=Math.floor(t/2),i=t%2;return{x:(n-(Math.ceil(r/2)-1)*.5)*9*e+(i-.5)*1.3*e+c*2.5*e,z:n%2*6*e+l*3*e,turn:c*.4,rank:i}}if(e===`march`){let e=t%8,n=Math.floor(t/8);return{x:(e-3.5)*Math.max(o,.7)+c*.22,z:n*Math.max(s*2,1.3)+l*.3,turn:c*.12,rank:n}}if(e===`team`){let e=Math.floor(t/4),n=t%4,r=Math.floor(n/2),a=n%2;return{x:(e-(i.files-1)*.5)*o+(a===0?.62:-.62)+c*.04,z:(r===0?D[0]:D[1])+l*.06,turn:Math.PI+c*.04,rank:0}}if(e===`crew`||e===`escort`){let r=Math.max(i.crewPerGun,1),a=Math.floor(t/r),s=t%r,u=(a-(i.files-1)*.5)*o;if(e===`escort`)return{x:u+(s%2==0?-1.55:1.55)+c*.25,z:-.6-Math.floor(s/2)*1.5+l*.3,turn:c*.1,rank:0};if(s<8){let e=it(s,37),t=ut(n);return{x:u+e.x+t.x,z:e.z+t.z,turn:e.face+t.turn,rank:0}}return{x:u+(s%2==0?-1.45:1.45)+c*.2,z:se-.6+Math.floor((s-7)/2)*.9+l*.2,turn:0,rank:0}}return{x:0,z:0,turn:0,rank:0}}function Ut(e,t,n,r,i,a,o,s,c){let l=L(r*53.9)-.5,u=L(r*67.3),d=L(r*79.1),f=0,p=0,m=0,h=0;if(e===`line`||e===`column`)p=o*(.42*Math.sin(a*.09+i*1.7+c*.011)+.2*Math.sin(a*.27+i*.9))+(u-.5)*.42*o,f=o*(l*.24+.05*Math.sin(c*(.15+.2*d)+r*9)),m=o*l*.22;else if(e===`march`){let e=Math.max(0,(t+1)/Math.max(n,1)-.88)/.12;p=o*(e*e*(6+34*u)+(u-.5)*.5),f=o*l*.5}return s>0&&(e===`line`||e===`column`||e===`march`)&&(h=Math.min(1,Math.max(0,s*1.5-d*.75)),f+=h*l*30,p+=h*(u*u*40-7),m+=h*l*.5),{x:f,z:p,turn:m,alone:h}}function Wt(e,t,n){let r=L(e*83.9),i=L(e*97.1);return{x:.34*Math.sin(n*(.22+.3*r)+i*40),z:.4+.42*Math.sin(n*(.3+.35*i)+r*40)+t*(.25+1.5*r*i)}}var Gt=e=>{let t=Math.min(1,Math.max(0,e)),n=.12;return t<n?t*t/(2*n*.88):t>.88?1-(1-t)*(1-t)/(2*n*.88):(t-n/2)/.88},Kt={pace:1.25,give:.6},qt=(e,t,n)=>{let r=t-e,i=r>110?[.3+.2*L(n*3.7),.68+.18*L(n*5.1)]:r>50?[.4+.3*L(n*3.7)]:[],a=[],o=e,s=e=>{a.push({do:`go`,t:(e-o)/Kt.pace,from:o,to:e}),o=e};return i.forEach((t,i)=>{let c=e=>L(n*11.3+i*2.9+e),l=5+9*c(.2);s(e+r*t),a.push({do:`check`,t:6+10*c(.4),from:o,to:o},{do:`give`,t:l/Kt.give,from:o,to:o-l},{do:`check`,t:5+8*c(.6),from:o-l,to:o-l}),o-=l}),s(t),a};function Jt(e,t,n){let r=e=>L(t*17.9+e);return e>0?[...qt(0,e,t),{do:`fire`,t:50+24*r(.1),from:e,to:e},{do:`back`,t:n,from:e,to:0},{do:`rally`,t:45+30*r(.3),from:0,to:0}]:[{do:`back`,t:n,from:0,to:e},{do:`rally`,t:60+45*r(.3),from:e,to:e},...qt(e,0,t)]}var R={wide:4.5,deep:3.6,rows:9,gap:16,ring:.74,before:4,into:9,out:10,after:16,wheel:3.4,radius:1.3,open:2.7},Yt=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function Xt(e,t,n,r=0){let i=Math.floor(e/2)-Math.floor(Math.ceil(t/2)/2),a=2*(n?-i:i)+e%2,o=Math.floor((a+.5)/R.rows),s=a-o*R.rows,c=s-(R.rows-1)/2,l=2*o+1,u=l<0?-1:1,d=Math.abs(l)*11+c*u+5,f=L(d*3.7),p=L(d*5.3),m=o-2*Math.floor(o/2),h=(o+.5)*R.wide+u*(f-.5)*.9,g=c*R.deep+(m?-.8:.8)+u*(p-.5)*.5;return{x:h+2.6*Math.cos(r*5)*Math.sin(g*.17),z:g+3.2*Math.cos(r*7)*Math.sin(h*.12)+2*Math.sin(r*9)*Math.sin(h*.23)-R.gap,a:f,b:p,q:s,u:l}}function Zt(e,t,n,r,i,a,o,s){let c=Xt(n,e.count,r,e.clash),l=L(i*83.9),u=1.6*l,d=c.u>0?1:-1,f=e.clash>0,p=f&&e.turn<=e.clash,m=e.clash+(p?(R.rows-1-c.q)*.3:3+c.q*.3),h=p?m:e.turn+u,g=Math.PI*Yt(h,h+R.wheel,s),_=Math.PI*Yt(e.face+u,e.face+u+R.wheel,s),v=d*R.radius*(Math.cos(_)-Math.cos(g)),y=R.radius*(Math.sin(_)-Math.sin(g)),b=d*(p?_:g+_),x=0,S=Yt(-13,-3,s)*(1-Yt(e.face+6,e.face+16,s)),C=L(c.u*3.1+t*7.7+300),w=L(c.u*5.9+t*3.3+300),T=c.q*(R.open+.8*w)+6*(C-.5)+.3*(l-.5)+3.4*Math.sin(a*.13+t*2.3)+1.9*Math.sin(a*.31+t*4.1),ee=f?Yt(m,m+(p?R.out:R.after),s):1,te=3*(L(i*71.3)-.5)*(1-.6*Yt(-6,0,s)*(1-ee));if(v+=S*te,y+=S*(T-o),f){let t=Math.max(0,Math.min(s,p?m:e.clash+c.q*.3)-R.into+2),n=Yt(-R.before,R.into,s)*(1-ee),r=(c.q<4?Yt(3,R.into,s):Yt(-R.before,2,s))*(1-ee),i=t*t/(t+2),l=(.2+.4*c.a)*(i+1.45*(Math.sin(i*.55+6.2832*c.b)-Math.sin(6.2832*c.b))),u=R.ring+.14*Math.sin(i*.4+6.2832*c.a)*Math.min(1,t/4),d=Math.PI+l,f=l-2*Math.PI*Math.floor((l+Math.PI)/(2*Math.PI));v+=(c.x+u*Math.cos(d)-a-S*te)*r,y+=(c.z+u*Math.sin(d)-o-S*(T-o))*n,b+=p?f-(f>.5*Math.PI?f-Math.PI:f+Math.PI)*(g/Math.PI):f*(1-Yt(m,m+3,s)),x=Yt(1,5,s)*(1-Yt(m-1,m+1,s))}return{x:v,z:y,turn:b,fight:x}}function Qt(e,t,n=1/0){let r=.25,i=[0],a=[0],o=0,s=0;for(;e-o>.02&&i.length<2400;){let c=e-o;s=Math.min(s+.7*r,c>n?v.trot:t,Math.max(.3,Math.sqrt(3.2*c)-.4)),o=Math.min(e,o+s*r),i.push(o),a.push(s)}return i.push(e),a.push(0),{t:(i.length-1)*r,at:e=>{let t=Math.min(i.length-1,Math.max(0,e/r)),n=Math.min(i.length-2,Math.floor(t)),o=t-n;return{s:i[n]+(i[n+1]-i[n])*o,v:a[n]+(a[n+1]-a[n])*o}}}}var $t=[`fold`,`part`,`wheel`],en={foot:1.25,horse:1.8,late:2.5},tn=e=>2+$t.indexOf(e.mode)+3*Math.round((e.split+1)*8)+60*Math.round(e.every*4);function nn(e,t,n){let r=Math.max(1,n.ranks);if(e!==`column`)return r*n.rankSpacing+1;let i=Vt(t,n)-1;return i*n.rankSpacing+Math.floor(i/r)*1.95+1.6}function rn(e,t,n,r,i,a,o,s){let c=Math.cos(e.lean),l=Math.sin(e.lean),u=i*c-a*l-e.off,d,f,p=0;e.every>0&&(u-=e.every*Math.floor(u/e.every+.5));let m=e.split*e.half,h=u<m?-(m+e.half):e.half-m;if(e.mode===`fold`){if(Math.abs(u)>=e.half)return null;f=nn(t,n,r),d=(h+f*l)/c}else if(e.mode===`part`)d=h*c,f=-h*l;else{let t=(Math.ceil(n/Math.max(1,r.ranks))-1)*.5*r.fileSpacing,o=i<e.split*t?-1:1;d=o*(t+a)-i,f=t-o*i-a,p=-o*Math.PI/2}let g=Math.hypot(d,f);return{x:d,z:f,far:g,turn:p,gone:Math.min(1,Math.max(0,(e.t-L(o*23.7)*en.late)*(s?en.horse:en.foot)/Math.max(g,.05)))}}function an(e,t,n,r,i,a,o,s){let c=e&&rn(e,t,n,r,i,a,o,s);return c?{x:c.x*c.gone,z:c.z*c.gone}:{x:0,z:0}}var on=(e,t,n=0,r=!1)=>{let i=Math.round(Math.min(1,Math.max(0,e))*100),a=e=>Math.min(1,Math.max(0,e));return t<=0&&n>.001?-(i+(r?.5:0)+a(n)*.49):i+a(t)*.99},sn=e=>{let t=Math.abs(e),n=t-Math.floor(t),r=e<0&&n>.4999;return{loose:Math.floor(t)*.01,scatter:e>0?n/.99:0,leave:e<0?(r?n-.5:n)/.49:0,last:r}},z={every:520,go:120,rest:50,back:90,far:84,of:1021,lots:36};function cn(e,t,n,r,i,a,o,s){if(a<=0||t<3||n<.5||n>2.5)return null;let c=Math.floor(e/t),l=(c*c*7+c*73+r*151)%z.of;if(l>=z.lots)return null;let u=(i+l*z.every/z.lots)%z.every,d=u<z.go,f=z.go+z.rest;if(u>=f+z.back)return null;let p=d?u/z.go:Math.min(1,Math.max(0,(u-f)/z.back)),m=p*p*(3-2*p),h=6*p*(1-p)*z.far/(d?z.go:-z.back),g=(d?m:1-m)*a,_=Math.min(1,g*14),v=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},y=Math.PI*v(.05,.3,h)*(o?v(.8,1,a):1);return{x:(n<1.5?-.2:.2)*_,z:z.far*g-(n-1)*s*_,turn:y,s:(y>1.6?1:-1)*z.far*g,part:d&&!o?n<1.5?1:2:3}}function ln(e,t,n){let r=Math.max(n.ranks,1),i=n.fileSpacing,a=n.rankSpacing,o=(e,t,n)=>[-e,e,t,n];if(e===`line`||e===`posts`)return o((Math.ceil(t/r)-1)*.5*i+.1,-.1,(r-1)*a+.1);if(e===`column`)return o((Math.max(n.columnFiles,1)-1)*.5*i+.1,-.1,fn(e,t,n)+.1);if(e===`march`)return o(3.5*Math.max(i,.7)+.15,-.2,fn(e,t,n)+.2);if(e===`open`){let e=i/.62;return o(((Math.ceil(t/2)-1)*4.5+1.95)*e,-1.5*e,7.5*e)}if(e===`square`){let e=Math.ceil(Math.ceil(n.men/4)/Math.max(r,2))*i*.5+Math.max(r,2)*a;return o(e,-e,e)}let s=(n.files-1)*.5*i;if(e===`team`)return o(s+.7,Math.min(...D)-.1,Math.max(...D)+.1);let c=Math.floor(Math.max(0,Math.max(n.crewPerGun,1)-1-(e===`crew`?7:0))/2);return e===`escort`?o(s+1.7,-.8-c*1.5,-.4):o(s+1.6,-2.5,se+c*.9)}function un(e,t,n,r){let i=e===`team`?4:e===`crew`||e===`escort`?Math.max(r.crewPerGun,1):0;return i?n-(2*Math.floor(t/i)-(r.files-1))*r.fileSpacing:-n}function dn(e,t,n,r,i,a=0){let o=Math.max(i.ranks,1),s=i.fileSpacing,c=i.rankSpacing,l=Math.max(1,Math.floor(n/6+.01));if(t>6*l-.5){let s=Ge(e,t-6*l,n-6*l,l,r,i,a);return s&&{...s,turn:0,rank:o}}let u=Math.min(Math.floor(t/6),l-1),d=t-6*Math.floor(t/6),f=[0,.75,.25,.5,1,.5][d],p=d<3?0:d===3?.5:-.5;if(e===`line`){let e=Math.ceil(r/o)*s,t=e/l,n=e*.5-u*t;return d===0?{x:n-.5*s,z:-.62,turn:0,rank:0}:{x:n-f*t-p*s,z:(o-1)*c+1.3,turn:0,rank:o}}if(e===`column`){let e=Math.max(i.columnFiles,1),t=e*s,n=Math.ceil(r/e),a=Math.max(1,Math.ceil(n/o)),l=Math.min(Math.floor(u/2),a-1),m=u%2,h=l*(o*c+Rt),g=t*.5-m*t*.5;return d===0?{x:g+(m===0?.75:-.5*s),z:m===0?h:h-.62,turn:0,rank:0}:{x:g-f*t*.5-p*s,z:h+(o-1)*c+.65,turn:0,rank:o}}if(e===`march`){let e=Math.ceil(r/8)*Math.max(c*2,1.3)/l;return{x:(d===0||d===3?1:-1)*(3.5*Math.max(s,.7)+1.1),z:u*e+(d===0?.4:d/6*e),turn:0,rank:0}}return null}function fn(e,t,n){if(e===`line`||e===`posts`)return Math.max(n.ranks,1)*n.rankSpacing;if(e===`column`){let e=Vt(t,n);return e*n.rankSpacing+Math.floor(e/Math.max(n.ranks,1))*Rt}return e===`march`?Math.ceil(t/8)*Math.max(n.rankSpacing*2,1.3):e===`team`?D[1]+1.5:8}var pn={open:0,shut:1,left:2,right:3,low:4,wait:5},mn={side:.75,back:.35},hn=.3,gn=1024,_n={from:2.1,in:3.3,back:3.4,out:1.9},vn=(e,t)=>{let n=(t,n)=>{let r=Math.min(1,Math.max(0,(e-t)/(n-t)));return r*r*(3-2*r)};return n(_n.from,_n.in)-n(t-_n.back,t-_n.out)},yn=24,B=.4,bn=45,xn=47,Sn=[0,.16,-.16,.33,-.33,.5,-.5],Cn=Sn.map(Math.sin),wn=Sn.map(Math.cos),Tn=220,En=60,V={share:.26,files:12,ranks:3,file:.62,rank:.75,gap:1.6},Dn=46,On=13,kn=.07,An=2,jn=class{u0;v0;nu;nv;what;body;lane;mass;walls=0;full=[];edge(){let{nv:e,what:t}=this,n=t.length;return this.full.filter(r=>{let i=r%e;return i===0||i===e-1||r<e||r>=n-e||!t[r-1]||!t[r+1]||!t[r-e]||!t[r+e]})}constructor(e,t,n,r){this.u0=e,this.v0=n,this.nu=Math.ceil((t-e)/B),this.nv=Math.ceil((r-n)/B),this.what=new Uint8Array(this.nu*this.nv),this.body=new Uint8Array(this.nu*this.nv),this.lane=new Uint8Array(this.nu*this.nv),this.mass=new Uint8Array(this.nu*this.nv)}at(e,t){let n=Math.floor((e-this.u0)/B),r=Math.floor((t-this.v0)/B);return n<0||r<0||n>=this.nu||r>=this.nv?-1:n*this.nv+r}fill(e,t,n,r,i,a,o){let s=Math.abs(n)*i+Math.abs(r)*a,c=Math.abs(r)*i+Math.abs(n)*a;for(let l=Math.max(0,Math.floor((e-s-this.u0)/B));l<=Math.min(this.nu-1,Math.floor((e+s-this.u0)/B));l++)for(let s=Math.max(0,Math.floor((t-c-this.v0)/B));s<=Math.min(this.nv-1,Math.floor((t+c-this.v0)/B));s++){let c=this.u0+(l+.5)*B-e,u=this.v0+(s+.5)*B-t;if(Math.abs(c*n+u*r)<=i+B*.5&&Math.abs(-c*r+u*n)<=a+B*.35){let e=l*this.nv+s;this.what[e]!==1&&(this.what[e]||this.full.push(e),this.what[e]=o,o===1&&this.walls++)}}}widen(){let{nu:e,nv:t,what:n,body:r}=this;for(let e of this.full)r[e]=1;for(let i of this.edge()){let a=Math.floor(i/t),o=i%t,s=n[i]===1;for(let n=Math.max(0,a-1);n<=Math.min(e-1,a+1);n++)for(let e=Math.max(0,o-1);e<=Math.min(t-1,o+1);e++)(s||n===a||e===o)&&(r[n*t+e]=1)}}free(e,t){let n=this.at(e,t);return n>=0&&!this.body[n]}sees(e,t,n,r,i=bn){for(let a=B;a<i;a+=B){let o=this.at(e+n*a,t-r*a);if(o<0)return i;if(this.what[o]===1)return a}return i}};function Mn(e,t){let n=new Map,r=new Map,i=(e,t)=>(Math.floor(e)+32768)*65536+Math.floor(t)+32768,a=(e,t,r)=>{for(let a=Math.floor(e-r);a<=Math.floor(e+r);a++)for(let o=Math.floor(t-r);o<=Math.floor(t+r);o++){let s=n.get(i(a,o));if(s){for(let n of s)if((n.x-e)**2+(n.z-t)**2<r*r)return!0}}return!1},o=[],s=(e,t,n)=>{let r=e-n.x,i=t-n.z,a=r*n.s-i*n.c;return a>.2&&a<yn&&Math.abs(r*n.c+i*n.s)<.45},c=(e,t)=>o.some(n=>s(e,t,n)),l=(e,t,n)=>{let a={x:e,z:t,s:Math.sin(n),c:Math.cos(n)};for(let n=Math.floor((e+Math.min(0,a.s*yn)-.5)/8);n<=Math.floor((e+Math.max(0,a.s*yn)+.5)/8);n++)for(let e=Math.floor((t-Math.max(0,a.c*yn)-.5)/8);e<=Math.floor((t-Math.min(0,a.c*yn)+.5)/8);e++){let t=r.get(i(n,e));if(t){for(let e of t)if(s(e.x,e.z,a))return!0}}return!1},u=(e,t,n)=>{let r=e.get(t);r?r.push(n):e.set(t,[n])},d=(e,t,n)=>{let r=e.get(t);r.splice(r.findIndex(e=>e.x===n.x&&e.z===n.z),1)},f=!1,p=(e,s)=>{let p=o.length;f=!1;let m=Math.cos(e.yaw),h=Math.sin(e.yaw),g=Array.from({length:e.men},(t,n)=>e.slot(n)),_=e.reach===1/0,v=1/0,y=-1/0,b=1/0,x=-1/0;for(let e of g)v=Math.min(v,e.x),y=Math.max(y,e.x),b=Math.min(b,e.z),x=Math.max(x,e.z);let S=_?{u0:v-14,u1:y+14,v0:b-34,v1:x+52}:{u0:v-e.reach,u1:y+e.reach,v0:b-e.reach,v1:x+e.reach},C=t.filter(t=>{let n=t.x-e.x,r=t.z-e.z,i=n*m+r*h,a=-n*h+r*m;return i>S.u0-En&&i<S.u1+En&&a>S.v0-En-20&&a<S.v1+30});if(!C.length||_&&C.filter(t=>{let[n,r,i,a]=t.walls[0]??[0,0,0,0],o=(n+r)/2,s=(i+a)/2,c=Math.cos(t.yaw),l=Math.sin(t.yaw),u=t.x+o*c-s*l-e.x,d=t.z+o*l+s*c-e.z,f=u*m+d*h,p=-u*h+d*m;return f>S.u0-8&&f<S.u1+8&&p>S.v0-8&&p<S.v1+8}).length<An)return null;let w=new jn(S.u0-xn*.5,S.u1+xn*.5,S.v0-xn,S.v1+4);for(let t of C){let n=t.yaw-e.yaw,r=Math.cos(n),i=Math.sin(n),a=t.x-e.x,o=t.z-e.z,s=a*m+o*h,c=-a*h+o*m;for(let[e,a,o,l]of t.rails){let t=(e+o)/2,u=(a+l)/2,d=Math.hypot(o-e,l-a),f=Math.atan2(l-a,o-e);w.fill(s+r*t-i*u,c+i*t+r*u,Math.cos(n+f),Math.sin(n+f),d/2,.08,2)}for(let[e,n,a,o]of t.walls){let t=(e+n)/2,l=(a+o)/2;w.fill(s+r*t-i*l,c+i*t+r*l,r,i,(n-e)/2,(o-a)/2,1)}}if(_&&!w.walls)return null;w.widen();let T=(t,n)=>({x:e.x+m*t-h*n,z:e.z+h*t+m*n}),ee=[],te=Math.floor((S.u0-w.u0)/B),E=Math.floor((S.u1-w.u0)/B),ne=Math.floor((S.v0-w.v0)/B),D=Math.floor((S.v1-w.v0)/B),O=t=>L(Math.fround(e.seed*7.13+t*.0137)),k=new Uint8Array(w.nu*w.nv);for(let e of w.edge()){let t=Math.floor(e/w.nv),n=e%w.nv;for(let e=Math.max(0,te,t-3);e<=Math.min(w.nu-1,E,t+3);e++)for(let t=Math.max(0,ne,n-1);t<=Math.min(w.nv-1,D,n+4);t++)k[e*w.nv+t]=1}for(let e=Math.max(0,te);e<=Math.min(w.nu-1,E);e++)for(let t=Math.max(0,ne);t<=Math.min(w.nv-1,D);t++){let n=e*w.nv+t;if(!k[n]||w.body[n]||e+t&1)continue;let r=w.u0+(e+.5)*B,i=w.v0+(t+.5)*B;for(let e=0;e<Sn.length;e++){let t=Cn[e],a=wn[e],o=-1;for(let e=.4;e<1&&o<0;e+=.2){let n=w.at(r+t*e,i-a*e);n>=0&&w.what[n]===2&&(o=pn.low)}for(let e=-1;e<=1;e+=2)if(o<0){let n=r+e*a*mn.side-t*mn.back,s=i+e*t*mn.side+a*mn.back;w.free(n,s)&&w.sees(n,s,t,a,2.4)<2.4&&(o=e<0?pn.left:pn.right)}if(o>=0&&w.sees(r,i,t,a)>=bn){ee.push({u:r,v:i,turn:Sn[e],kind:o,lot:O(n%100003)});break}}}if(_&&ee.length<e.men*kn)return null;ee.sort((e,t)=>e.lot-t.lot||e.u-t.u||e.v-t.v);let A=[],re=[],j=(e,t,a,o)=>{let s=T(e,t);u(n,i(s.x,s.z),s),u(r,i(s.x/8,s.z/8),s),A.push({u:e,v:t,turn:a,kind:o})},ie=(e,t,n)=>{let r=w.at(e,t);if(r<0||w.lane[r])return!1;let i=Math.sin(n),a=Math.cos(n);for(let n=.6;n<bn;n+=B){let r=w.at(e+i*n,t-a*n);if(r<0)break;if(w.mass[r])return!1}return!re.some(n=>{let r=n.u-e,o=n.v-t,s=r*i-o*a;return s>0&&s<bn&&Math.abs(r*a+o*i)<.7})},M=e=>{let t=Math.sin(e.turn),n=Math.cos(e.turn);for(let r=.8;r<bn;r+=B)for(let i of[-.5,0,.5]){let a=w.at(e.u+t*r+n*i,e.v-n*r+t*i);a>=0&&(w.lane[a]=1)}},ae=(t,n)=>{o.push({...t,s:Math.sin(e.yaw+n),c:Math.cos(e.yaw+n)})},oe=e=>{re.push(e),M(e),j(e.u,e.v,e.turn,e.kind),ae(T(e.u,e.v),e.turn)},se=(t,n,r)=>!a(t.x,t.z,r)&&!c(t.x,t.z)&&!l(t.x,t.z,e.yaw+n.turn),N=(e,t)=>e===pn.low?.85+1.7*t*t:1.05,P=new Float32Array(gn*4),ce=(e,t)=>{P.set([t.u,t.v,t.turn,t.kind],e*4)},le=0,ue=0;if(_){let t=Math.min(Math.round(e.men*V.share),V.files*V.ranks*4),l=V.files*V.ranks,u=Math.ceil(t/l)*(V.ranks*V.rank+V.gap),m=V.files*V.file/2+.6,h=null,_=1/0,v=new Uint8Array(w.nu*w.nv),y=Math.round(17/B);for(let e=0;e<w.nv;e++){let t=-1e9,n=new Int32Array(w.nu);for(let t=w.nu-1,r=1e9;t>=0;t--)w.what[t*w.nv+e]===1&&(r=t),n[t]=r;for(let r=0;r<w.nu;r++)w.what[r*w.nv+e]===1&&(t=r),r-t<y&&n[r]-r<y&&(v[r*w.nv+e]=1)}for(let e=S.u0+m;e<=S.u1-m;e+=1)for(let t=Math.max(S.v0,4);t<=S.v1-u;t+=1.5){let n=w.at(e,t+u/2),r=Math.abs(e-(S.u0+S.u1)/2)*.35+Math.abs(t-18)+(n>=0&&v[n]?0:60);if(r>=_||r>=60&&!s)continue;let i=!0;for(let n=-m;n<=m+.01&&i;n+=m/5)for(let r=-.8;r<=u&&i;r+=.7)if(!w.free(e+n,t+r))i=!1;else if(r<1||r>u-1){let o=T(e+n,t+r);i=!a(o.x,o.z,1)&&!c(o.x,o.z)}i&&(h={u:e,v:t},_=r)}let b=[],x=(e,t)=>{let n=Math.floor(t/l),r=t%l,i=r%V.ranks,a=Math.floor(r/V.ranks);return{u:e.u+(a-(V.files-1)/2)*V.file+(O(t+11)-.5)*.14,v:e.v+n*(V.ranks*V.rank+V.gap)+i*V.rank+(O(t+611)-.5)*.13}};if(h)for(let e=0;e<t;e++){let{u:t,v:n}=x(h,e);j(t,n,(O(e+1211)-.5)*.1,pn.wait),b.push(A.at(-1));for(let e of[-.4,0,.4]){let r=w.at(t+e,n);r>=0&&(w.mass[r]=1)}}let C=b.length+Math.round(e.men*.45);for(let e of ee){if(A.length>=C)break;ie(e.u,e.v,e.turn)&&se(T(e.u,e.v),e,N(e.kind,O(e.lot*977)))&&oe(e)}let k=[],M=Math.ceil(.9/B),ae=new Float32Array(w.nu*w.nv).fill(99),P=new Int32Array(w.nu*w.nv);for(let e=0;e<w.nu;e++)for(let t=1,n=99,r=0;t<w.nv;t++){let i=e*w.nv+t;w.what[i]===1?(n=0,r=Math.floor(e/28)*1e3+Math.floor(t/22)):n+=B,ae[i]=n,P[i]=r}for(let e=Math.max(M,te);e<=Math.min(w.nu-1-M,E);e++)for(let t=ne;t<=D;t++){let n=e*w.nv+t;if(w.body[n]||w.lane[n]||ae[n]>On||ae[(e-M)*w.nv+t]>15||ae[(e+M)*w.nv+t]>15)continue;let r=w.u0+(e+.5+(O(n%99991)-.5)*.7)*B,i=w.v0+(t+.5+(O(n*3%99991)-.5)*.7)*B;k.push({u:r,v:i,rank:ae[n]*(.7+.6*O(Math.floor(r/3.1)*31+Math.floor(i/2.7)*17+5))+.5*O(n%65521),by:P[n]})}k.sort((e,t)=>e.rank-t.rank||e.u-t.u||e.v-t.v);let ue=e.men+e.extras,de=ue-A.length,fe=[],pe=new Map;for(let[e,t,n]of[[.78,.75,Dn],[.7,.3,Dn*1.7]])for(let r of k){if(fe.length>=de)break;let i=pe.get(r.by)??0;if(i>=n)continue;let o=T(r.u,r.v);if(a(o.x,o.z,e+t*O(r.rank*131))||c(o.x,o.z))continue;pe.set(r.by,i+1);let s=O(r.rank*977+r.u),l=s<.12?(s/.12-.5)*5:(O(r.rank*577+r.v)-.5)*.9;j(r.u,r.v,l,pn.wait),fe.push(A.at(-1))}let me=()=>{for(let e of A){let t=T(e.u,e.v);d(n,i(t.x,t.z),t),d(r,i(t.x/8,t.z/8),t)}return o.length=p,f=!0,null};if(A.length<e.men*(s?.7:.95)||re.length<e.men*kn)return me();let he=[],ge=new Set,_e=e=>{he.push(e),ge.add(e)},ve=e.extras-e.party;if(fe.length){let t=fe.reduce((e,t)=>Math.hypot(t.u,t.v-12)<Math.hypot(e.u,e.v-12)?t:e),n=fe.slice().sort((e,n)=>Math.hypot(e.u-t.u,e.v-t.v)-Math.hypot(n.u-t.u,n.v-t.v)).slice(0,e.party),r=fe.filter(e=>!n.includes(e)).sort((e,t)=>e.u-t.u);for(let e=0;e<ve;e++){let t=r[Math.floor((e+.5)/ve*r.length)];t&&_e(t)}for(let e of n)_e(e)}for(let t=0;t<e.extras;t++)he[t]?ce(1023-t,he[t]):ce(1023-t,{u:0,v:1e5,turn:0,kind:pn.wait});if(h)for(let e=t;A.length<ue&&e<t+l*3;e++){let{u:t,v:n}=x(h,e),r=w.at(t,n),i=T(t,n);r>=0&&!w.body[r]&&!w.lane[r]&&!a(i.x,i.z,.5)&&!c(i.x,i.z)&&j(t,n,(O(e+1211)-.5)*.1,pn.wait)}for(let t=0;A.length<ue&&t<e.men*12;t++){let n=g[t*7%e.men],r=n.z+6+Math.floor(t/e.men)*1.1,i=w.at(n.x,r),o=T(n.x,r);i>=0&&!w.body[i]&&!w.lane[i]&&!a(o.x,o.z,.6)&&!c(o.x,o.z)&&j(n.x,r,0,pn.wait)}if(A.length<ue)return me();let ye=A.filter(e=>!ge.has(e)).sort((e,t)=>e.u-t.u||e.v-t.v),be=Math.floor(e.men*.2),xe=ye.filter((e,t)=>Math.floor((t+1)*be/ye.length)>Math.floor(t*be/ye.length)),Se=new Set(xe),Ce=ye.filter(e=>!Se.has(e)),we=g.map((e,t)=>({n:t,x:e.x})),Te=we.filter(e=>e.n<Ce.length).sort((e,t)=>e.x-t.x||e.n-t.n),Ee=we.filter(e=>e.n>=Ce.length);Te.forEach((e,t)=>ce(e.n,Ce[t])),Ee.forEach((e,t)=>{let n=xe[t*7919%xe.length];ce(e.n,n)}),le=e.men-re.length}else{let t=ee.slice();for(let n=0;n<e.men;n++){let r=g[n],i=-1,o=e.reach;if(t.forEach((e,t)=>{let n=Math.hypot(e.u-r.x,e.v-r.z);n<o&&ie(e.u,e.v,e.turn)&&se(T(e.u,e.v),e,N(e.kind,e.lot))&&(o=n,i=t)}),i>=0){let e=t[i];t.splice(i,1),oe(e),ce(n,e);continue}let s=(r.turn??0)*.5,c=(e,t)=>{for(let n of Sn)for(let r of[n+s,n])if(w.sees(e,t,Math.sin(r),Math.cos(r))>=bn)return r},l=(e,t)=>{if(!w.free(e,t))return!1;let n=c(e,t),r=T(e,t);return n!==void 0&&se(r,{turn:n,kind:0},.8)},u=r.x,d=r.z,f=l(u,d);for(let e=.6;e<14&&!f;e+=.6)for(let t=0;t<12&&!f;t++)u=r.x+Math.cos(t*.5236+e)*e,d=r.z+Math.sin(t*.5236+e)*e,f=l(u,d);if(!f){u=r.x,d=r.z;for(let e=.5;e<14&&(!w.free(u,d)||a(T(u,d).x,T(u,d).z,.6));e+=.5)for(let t=0;t<12&&(!w.free(u,d)||a(T(u,d).x,T(u,d).z,.6));t++)u=r.x+Math.cos(t*.5236)*e,d=r.z+Math.sin(t*.5236)*e}let p=f?c(u,d):void 0,m=T(u,d),h=a(m.x,m.z,1);for(let e=-10;e<=10&&!h;e+=2)for(let t=-10;t<=10&&!h;t+=2)w.body[Math.max(0,w.at(u+e*B,d+t*B))]&&(h=!0);j(u,d,p??0,p===void 0?pn.wait:h?pn.shut:pn.open),ce(n,A.at(-1)),p!==void 0&&ae(m,p),p===void 0?le++:ue++}if(!re.length&&!le)return null}let de=[1/0,-1/0,1/0,-1/0];for(let e of A)de[0]=Math.min(de[0],e.u),de[1]=Math.max(de[1],e.u),de[2]=Math.min(de[2],e.v),de[3]=Math.max(de[3],e.v);return{row:P,box:de,fire:re.length,wait:le,open:ue}};return e.map(e=>t.some(t=>Math.abs(t.x-e.x)<Tn&&Math.abs(t.z-e.z)<Tn)?p(e,!1)??(f?p(e,!0):null):null)}var Nn=class{data=new Float32Array(gn*64*4);texture=new g(this.data,gn,64,u,a);rows=[];known=new Map;tick=0;constructor(){this.texture.minFilter=this.texture.magFilter=f}frame(){this.tick++}rowOf(e){let t=this.known.get(e);return t===void 0&&(t=this.rows.length,t>=64&&(t=0,this.rows.forEach((e,n)=>{e.used<this.rows[t].used&&(t=n)}),this.known.delete(this.rows[t].of)),this.rows[t]={of:e,used:0},this.known.set(e,t),this.data.set(e.row,t*gn*4),this.texture.needsUpdate=!0),this.rows[t].used=this.tick,t+1}dispose(){this.texture.dispose()}},Pn=(e,t)=>{let n=(t<0?gn+t:t)*4;return{x:e.row[n],z:e.row[n+1],turn:e.row[n+2],kind:e.row[n+3]}},Fn=1e3,In=`
uniform highp sampler2D uPosts;
float gNook = -1.0, gHide = 0.0;
bool posted(float row) { return row > ${1000.5.toFixed(1)}; }
vec4 postOf(float row, float n) { return texelFetch(uPosts, ivec2(int(n < -0.5 ? n + ${gn.toFixed(1)} + 0.5 : n + 0.5), int(row + 0.5) - 1001), 0); }
float hiddenAt(float c, float P) { return smoothstep(${_n.from.toFixed(2)}, ${_n.in.toFixed(2)}, c) - smoothstep(P - ${_n.back.toFixed(2)}, P - ${_n.out.toFixed(2)}, c); }
`,H={long:2.4,short:2,own:1.4,deep:2.2,ranks:1.4,tail:.25,open:.08,side:.4,man:.06,turn:1.1},Ln=H.long+H.short+H.own,Rn=Ln+H.deep*H.ranks,zn=e=>{let t=Math.min(1,Math.max(0,(e-.25)/.45));return t*t*(3-2*t)};function Bn(e){let t=e(-.9),n=e(-.45),r=e(0),i=e(.45),a=e(.9);return[(2*t+2*n+r)/5,(2*a+2*i+r)/5]}function Vn(e,t,n,r,i,a,o,s){let c=Math.floor(e/(s*.5)+.5)*s*.5,l=Math.min(1,Math.max(0,c/o*.5+.5)),u=i+(a-i)*l,d=L(r*53.9)-.5,f=H.deep*(.5+.5*Math.sin(c*1.9+n*.7))*Math.min(H.ranks,Math.max(0,t))+H.tail*Math.max(0,t-H.ranks);return{x:u*(H.open*c+H.side*Math.sin(c*.45+n*.7)+H.man*d),z:u*(H.long*Math.sin(c*.21+n*1.3)+H.short*Math.sin(c*.63+n*2.9)+H.own*Math.sin(c*3.1+n*2.1)+f),turn:u*H.turn*d}}var Hn=e=>e.toFixed(3),Un=`
vec3 tornOf(vec2 a, float row, float seed, vec2 shade, float half_, float file) {
 a.x = floor(a.x / (file * 0.5) + 0.5) * file * 0.5;
 float w = mix(shade.x, shade.y, clamp(a.x / half_ * 0.5 + 0.5, 0.0, 1.0)), h = hash11(seed * 53.9) - 0.5;
 float lag = ${Hn(H.deep)} * (0.5 + 0.5 * sin(a.x * 1.9 + row * 0.7)) * min(${Hn(H.ranks)}, max(0.0, a.y)) + ${Hn(H.tail)} * max(0.0, a.y - ${Hn(H.ranks)});
 return w * vec3(${Hn(H.open)} * a.x + ${Hn(H.side)} * sin(a.x * 0.45 + row * 0.7) + ${Hn(H.man)} * h,
 ${Hn(H.long)} * sin(a.x * 0.21 + row * 1.3) + ${Hn(H.short)} * sin(a.x * 0.63 + row * 2.9) + ${Hn(H.own)} * sin(a.x * 3.1 + row * 2.1) + lag, ${Hn(H.turn)} * h);
}
`,Wn=(e,t)=>Math.max(0,e)+Math.min(1,Math.max(0,t))*.98,Gn=.34,Kn=.56,qn=4,Jn=2.4,Yn=.03;function Xn(e,t){let n=Math.floor(t),r=Math.abs(e);return e<0&&n===0?Math.min(.5,.1*r):(me[n===4&&r<9?6:n===5&&r>5.3?7:n]??0)*r*ue(t).stout}var Zn=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function Qn(e,t,n,r,i=n){let a=e+(t?Kn:Gn),o=1-Math.abs(n)/(qn*(e+Gn));return o<=0?0:a*Math.min(1,Math.max(-1,i/Yn))*o*(1-Zn(.7*a,e+Jn,Math.abs(r)))}var $n=class{trees;data=new Float32Array(165888);texture=new g(this.data,576,72,u,a);at=new t(0,0,0,0);eye=new o;far=new Float32Array(41472);x=NaN;z=NaN;listed=-1;spilt=0;constructor(e){this.trees=e,this.texture.minFilter=this.texture.magFilter=f}update(e,t){if(this.at.z=1-Zn(90*.7,112,t),this.eye.set(e.x,e.z),this.at.z<=0)return;this.trees.update(e);let n=Math.round(e.x/48)*48,r=Math.round(e.z/48)*48;(n!==this.x||r!==this.z||this.listed!==this.trees.listed)&&(this.x=n,this.z=r,this.listed=this.trees.listed,this.fill(n-144,r-144))}fill(e,t){let n=this.data.fill(0),r=this.far.fill(1/0),i=this.trees.list,a=0;this.spilt=0;for(let o=0;o<this.trees.count*4;o+=4){let s=i[o]-e,c=i[o+1]-t;if(s<-8||c<-8||s>296||c>296)continue;let l=Xn(i[o+2],i[o+3]);if(l<=0)continue;let u=Math.hypot(qn*(l+Gn),l+Jn);for(let e=Math.max(0,Math.floor((s-u)/4));e<=Math.min(71,Math.floor((s+u)/4));e++)for(let t=Math.max(0,Math.floor((c-u)/4));t<=Math.min(71,Math.floor((c+u)/4));t++){let i=s-(e+.5)*4,o=c-(t+.5)*4,d=Math.hypot(Math.max(0,Math.abs(i)-2),Math.max(0,Math.abs(o)-2));if(d>=u)continue;let f=(t*72+e)*8,p=i,m=o,h=l,g=d-u;for(let e=0;e<8;e++){if(!(g<r[f+e]))continue;let t=(f+e)*4,i=r[f+e],a=n[t],o=n[t+1],s=n[t+2];if(n[t]=p,n[t+1]=m,n[t+2]=h,r[f+e]=g,p=a,m=o,h=s,g=i,g===1/0)break}g!==1/0&&this.spilt++,a=1}}this.at.set(e,t,this.at.z,a),this.texture.needsUpdate=!0}round(e,t,n,r,i,a=!1,o=0,s=0){i[0]=e,i[1]=t;let c=a?this.at.w:this.at.z*this.at.w*(1-Zn(90,112,Math.hypot(e-this.eye.x,t-this.eye.y)));if(c<=0)return;let l=Math.floor((e-this.at.x)/4),u=Math.floor((t-this.at.y)/4);if(l<0||u<0||l>=72||u>=72)return;let d=e-this.at.x-(l+.5)*4,f=t-this.at.y-(u+.5)*4,p=Math.cos(n),m=Math.sin(n),h=0;for(let e=0,t=(u*72+l)*8*4;e<8&&this.data[t+2]>0;e++,t+=4){let e=d-this.data[t],n=f-this.data[t+1],i=e*p+n*m;h+=Qn(this.data[t+2],r,i,e*m-n*p,i-o*p-s*m)}i[0]=e+p*h*c,i[1]=t+m*h*c}dispose(){this.texture.dispose()}},er=e=>Number.isInteger(e)?e.toFixed(1):String(e),tr=`
uniform highp sampler2D uWoods; uniform vec4 uWoodsAt; uniform vec2 uWoodsEye;
vec2 roundTrunks(vec2 p, vec2 sway, float yaw, bool horse) {
 float how = uWoodsAt.z * uWoodsAt.w;
 if (how <= 0.0) return p;
 how *= 1.0 - smoothstep(${er(90)}, ${er(112)}, distance(p, uWoodsEye));
 vec2 q = (p - uWoodsAt.xy) / ${er(4)}, c = floor(q);
 if (how <= 0.0 || c.x < 0.0 || c.y < 0.0 || c.x > ${er(71)} || c.y > ${er(71)}) return p;
 q = (q - c - 0.5) * ${er(4)};
 vec2 side = vec2(cos(yaw), sin(yaw)); float by = 0.0, own = dot(sway, side);
 for (int j = 0; j < 8; j++) {
 vec4 t = texelFetch(uWoods, ivec2(int(c.x) * 8 + j, int(c.y)), 0);
 if (t.z <= 0.0) break;
 vec2 v = q - t.xy; float e = dot(v, side), a = abs(v.x * side.y - v.y * side.x);
 float w = t.z + (horse ? ${er(Kn)} : ${er(Gn)}), u = 1.0 - abs(e) / (${er(qn)} * (t.z + ${er(Gn)}));
 if (u > 0.0) by += w * clamp((e - own) / ${er(Yn)}, -1.0, 1.0) * u * (1.0 - smoothstep(0.7 * w, t.z + ${er(Jn)}, a));
 }
 return p + side * by * how;
}
`,nr={privates:[164.7,6.7],grenadiers:[170,5],jaegers:[161,5],strelki:[160,4],guard:[176,5],fusiliers:[164.5,6],frGrenadiers:[171,5],voltigeurs:[157,4],frLight:[162,5],frGuard:[173,5]};function rr(e,t=!1){let n=e.side===`russia`,r=/дивизия|корпус|арьергард|колонна/i.test(e.name),i=nr;return t?n?i.strelki:i.voltigeurs:e.arm===`guard`||/^гвардейская пехота/i.test(e.name)?n?i.guard:i.frGuard:e.arm===`grenadiers`||/гренад[её]рская дивизия/i.test(e.name)?n?i.grenadiers:i.frGrenadiers:e.arm===`light-infantry`||!r&&/егерск|л[её]гкий полк/i.test(e.name)?n?i.jaegers:i.frLight:n?i.privates:i.fusiliers}var ir={out:.3,loose:.08},ar=e=>{let t=Math.min(.992,Math.max(.008,e));return(t**.135-(1-t)**.135)/.1975};function or(e,t,n,r,[i,a]=nr.privates){let o=L(t*23.7);if(r&&e>=0&&L(t*29.3)>=ir.out){let t=Math.max(1,n.ranks),r=Math.max(1,n.columnFiles)*.5,i=(Math.floor(e/t)+.5)/r,a=e%t;o=((a<.5?2:+(a>1.5))+(i-Math.floor(i)))/3+(o-.5)*2*ir.loose}return(i+a*ar(o))/167}var sr=([e,t])=>Math.round(e*10)+t/20,cr=e=>Number.isInteger(e)?e.toFixed(1):String(e),lr=`
float statureOf(float n, float seed, vec4 g, vec4 h, bool companies, float tall) {
 float p = hash11(seed * 23.7);
 if (companies && n > -0.5 && hash11(seed * 29.3) >= ${cr(ir.out)}) {
 float R = max(1.0, g.y), file = floor(n / R + 0.0001), r = n - file * R;
 p = ((r < 0.5 ? 2.0 : r > 1.5 ? 1.0 : 0.0) + fract((file + 0.5) / (max(1.0, h.x) * 0.5))) / 3.0 + (p - 0.5) * ${cr(2*ir.loose)};
 }
 p = clamp(p, 0.008, 0.992);
 return (floor(tall) * 0.1 + fract(tall) * 20.0 * (pow(p, 0.135) - pow(1.0 - p, 0.135)) / 0.1975) / ${cr(167)};
}
`,ur={grenadiers:.9,over22:.6,recruits:.15,young:.25,frGrenadiers:.95,voltigeurs:.3,fusiliers:.05};function dr(e,t=!1){let n=rr(e,t),r=ur;return e.side===`russia`?{share:n===nr.grenadiers||n===nr.guard?r.grenadiers:r.over22*(1-r.young)+r.recruits*r.young,waxed:!0,right:!1}:n===nr.frGrenadiers||n===nr.frGuard?{share:r.frGrenadiers,waxed:!1,right:!1}:t?{share:r.voltigeurs,waxed:!1,right:!1}:{share:r.fusiliers,waxed:!1,right:!0}}var fr=e=>Math.round(e.share*100)+(e.waxed?128:0)+(e.right?256:0),pr=(e,t)=>e>=0&&Math.floor(e/Math.max(1,t.ranks))+.5>t.files-Math.max(1,t.columnFiles)*.5,mr=`
bool onRight(float n, vec4 g, vec4 h, float lip) { return lip > 255.5 && n > -0.5 && floor(n / max(1.0, g.y) + 0.0001) + 0.5 > g.x - max(1.0, h.x) * 0.5; }
float tallOf(float n, vec4 g, vec4 h, vec4 own) { return onRight(n, g, h, own.y) ? ${sr(nr.frGrenadiers).toFixed(3)} : own.x; }
float waxOf(float lip) { return mod(floor(lip / 128.0 + 0.0001), 2.0); }
float lipOf(float n, float kind, vec4 g, vec4 h, float lip) {
 float share = mod(lip, 128.0) * 0.01;
 if (kind > 2.5) return kind < 3.5 ? 0.0 : waxOf(lip) > 0.5 ? ${ur.grenadiers.toFixed(2)} : share;
 return onRight(n, g, h, lip) ? ${ur.frGrenadiers.toFixed(2)} : share;
}
bool moustached(float seed, float share) { return hash11(seed * 47.3) < share; }
vec3 waxed(vec3 hair, float wax) { return mix(hair, vec3(0.085, 0.066, 0.055), 0.55 * wax); }
`,hr={dust:[.56,.5,.4,.85],mud:[.17,.125,.085,.95]},gr=e=>e>=4&&e<=10?hr.dust:hr.mud,_r={from:.008,more:.045,band:.004,wound:.022,head:.45},vr=e=>1-Math.exp(-Math.max(0,e)/45);function yr(e,t){let n=L(e*61.7)<_r.from+_r.more*t,r=L(e*67.1),i=L(e*19.3);return{dust:.3+.7*L(e*13.1),soot:t*(.45+.55*L(e*17.9)),faded:i*i,hatless:n,band:n&&r<_r.head?1:r>1-_r.band-_r.wound*t?L(e*71.3)<.5?2:3:0}}var br=e=>Number.isInteger(e)?e.toFixed(1):String(e),xr=`
vec3 hairOf(float h) { return h < 0.3 ? vec3(0.13, 0.095, 0.075) : h < 0.62 ? vec3(0.23, 0.155, 0.105) : h < 0.82 ? vec3(0.36, 0.25, 0.16) : h < 0.94 ? vec3(0.52, 0.4, 0.26) : vec3(0.47, 0.45, 0.43); }
`,Sr=`
vec4 marksOf(float seed, float fought) {
 bool lost = hash11(seed * 61.7) < ${br(_r.from)} + ${br(_r.more)} * fought; float w = hash11(seed * 67.1), old = hash11(seed * 19.3);
 float band = lost && w < ${br(_r.head)} ? 1.0 : w > 1.0 - ${br(_r.band)} - ${br(_r.wound)} * fought ? (hash11(seed * 71.3) < 0.5 ? 2.0 : 3.0) : 0.0;
 return vec4(0.3 + 0.7 * hash11(seed * 13.1), fought * (0.45 + 0.55 * hash11(seed * 17.9)), old * old, band + (lost ? 10.0 : 0.0));
}
`,Cr=(e,t)=>`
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
`,U={shoulder:0,levelled:1,aim:2,load:3,foot:4,none:5,right:6,trail:7,bare:8,muzzle:9,crook:10,prime:11,back:12,forth:13,knees:14},wr={up:.55,shot:2.4,down:3.2,primed:6.6,butt:7.6,loaded:17,done:17.9,slow:.9,spread:.2,ready:-12,over:40,late:9},Tr=wr.shot+(wr.done-wr.shot)/wr.slow+.6,Er={loaded:20,done:20.9,go:6,lift:.6},Dr={from:75,more:110,turn:1.3},Or=[[.48,U.foot],[.72,U.muzzle],[.9,U.crook],[2,U.right]],kr=[[.5,U.shoulder],[.82,U.right],[2,U.trail]],W=e=>Number.isInteger(e)?e.toFixed(1):String(e),G=wr,Ar=e=>e.map(([t,n],r)=>r===e.length-1?W(n):`h < ${W(t)} ? ${W(n)} : `).join(``),jr=`
vec3 hdBetween(float a, float b, float k) { return vec3(a, b, smoothstep(0.0, 1.0, k)); }
float hdPick(float seed, float n, bool road) { float h = hash11(seed * 71.9 + mod(n, 64.0) * 0.377); return road ? (${Ar(kr)}) : (${Ar(Or)}); }
vec3 restAt(float time, float seed, bool road) {
 float P = ${W(Dr.from)} + ${W(Dr.more)} * hash11(seed * 37.9), u = time / P + hash11(seed * 53.1), n = floor(u);
 return hdBetween(hdPick(seed, n - 1.0, road), hdPick(seed, n, road), (u - n) * P / ${W(Dr.turn)});
}
float paceOf(float t, float seed) { return t < ${W(G.shot)} ? t : ${W(G.shot)} + (t - ${W(G.shot)}) * (${W(G.slow)} + ${W(G.spread)} * hash11(seed * 27.1)); }
vec3 hdLoad(float t) { return t < ${W(G.primed)} ? hdBetween(2.0, 11.0, (t - ${W(G.shot)}) / ${W(+(G.down-G.shot).toFixed(3))}) : hdBetween(11.0, 3.0, (t - ${W(G.primed)}) / ${W(+(G.butt-G.primed).toFixed(3))}); }
vec3 volleyAt(float tau, float seed) {
 float h = hash11(seed * 3.7), ready = ${W(G.ready)} + 3.0 * h, over = ${W(G.over)} + ${W(G.late)} * h, end = over + ${W(Dr.turn)};
 vec3 rest = restAt(tau < ready || tau > end ? uTime : tau < 0.0 ? uTime - tau + ready : uTime + end - tau, seed, false);
 if (tau < ready || tau > end) return rest;
 if (tau < 0.0) return hdBetween(rest.y, 0.0, (tau - ready) / ${W(Dr.turn)});
 if (tau < ${W(G.shot)}) return hdBetween(0.0, 2.0, tau / ${W(G.up)});
 float t = paceOf(tau, seed);
 if (t < ${W(G.loaded)}) return hdLoad(t);
 if (tau < over) return hdBetween(3.0, 0.0, (t - ${W(G.loaded)}) / ${W(+(G.done-G.loaded).toFixed(3))});
 return hdBetween(0.0, rest.y, (tau - over) / ${W(Dr.turn)});
}
vec3 roundAt(float c, float P, float seed) {
 float ready = hash11(seed * 2.9) < 0.5 ? 0.0 : 6.0, go = P - ${W(Er.go)}, full = min(${W(Er.loaded)}, go - 1.5);
 if (c < ${W(G.shot)}) return hdBetween(0.0, 2.0, c / ${W(G.up)});
 if (c < full) return hdLoad(c);
 if (c < go - ${W(Er.lift)}) return hdBetween(3.0, ready, (c - full) / ${W(+(Er.done-Er.loaded).toFixed(3))});
 if (c < P - 1.0) return hdBetween(ready, 7.0, (c - go + ${W(Er.lift)}) / ${W(Er.lift)});
 return hdBetween(7.0, 0.0, (c - P + 1.0) / 0.8);
}
`,Mr={step:1.9,front:23,frontMore:8,pair:28.5,pairMore:7,wait:2,rest:24},Nr={down:1.9,out:2.9,change:3.4,up:4.5,again:4.6,offer:1.7,hip:4.4},K=e=>{let t=String(+e.toFixed(4));return t.includes(`.`)?t:`${t}.0`},Pr=Mr,q=Nr,Fr=wr,Ir=`
float filesInto(float since, float span, float place, float file, float own, float every, float more) {
 float P = every + more * own, c = since - place * ${K(Pr.step)} - 0.5 * file, n = floor(c / P), u = c - n * P - (n > 0.5 ? ${K(Pr.wait)} * hash11(own * 17.3 + n * 3.7) : 0.0);
 return c < 0.0 || u < 0.0 || since - u > span ? -1.0 : u;
}
vec4 fileAt(float since, float span, float place, float rank, float seed, float file) {
 float t = 30.0; vec3 hands = vec3(0.0, 0.0, -1.0);
 if (since < 0.0) t = since;
 else if (since > span + ${K(Pr.rest)}) t = since - span + 14.0;
 else {
 bool front = rank < 0.5;
 float u = filesInto(since, span, place, file, front ? hash11(seed * 19.7) : file, front ? ${K(Pr.front)} : ${K(Pr.pair)}, front ? ${K(Pr.frontMore)} : ${K(Pr.pairMore)});
 if (u >= 0.0) {
 if (front) t = u;
 else if (rank < 1.5) {
 if (u < ${K(q.down)}) t = u;
 else if (u < ${K(q.change)}) hands = vec3(${K(U.aim)}, ${K(U.back)}, (u - ${K(q.down)}) / ${K(q.out-q.down)});
 else if (u < ${K(q.up)}) hands = vec3(${K(U.back)}, ${K(U.aim)}, (u - ${K(q.change)}) / ${K(q.up-q.change)});
 else t = max(${K(Fr.up)}, u - ${K(q.again)});
 }
 else if (u < ${K(q.change)}) hands = vec3(${K(U.shoulder)}, ${K(U.forth)}, max(0.0, (u - ${K(q.offer)}) / ${K(q.out-q.offer)}));
 else if (u < ${K(q.hip)}) { hands = vec3(${K(U.forth)}, ${K(U.prime)}, (u - ${K(q.change)}) / ${K(q.hip-q.change)}); t = ${K(Fr.down)}; }
 else t = ${K(Fr.shot)} + ${K(Fr.down-Fr.shot)} / (${K(Fr.slow)} + ${K(Fr.spread)} * hash11(seed * 27.1)) + u - ${K(q.hip)};
 }
 }
 return vec4(hands.z < 0.0 ? volleyAt(t, seed) : hdBetween(hands.x, hands.y, hands.z), t);
}
`,Lr=[Ne.russia,Ne.eagle,Ne.ensign],Rr={hero:[20,14],near:[12,8],far:[5,4],mark:[4,3]};function zr(e,t){let n=new oe,{side:r,pole:i,under:a}=Lr[e],o=t===`hero`,s=t===`far`||t===`mark`,c=o?8:s?3:5,l=N.musket,u=e===0?.0175:e===1?.017:.013,d=(e,t,r,i,a)=>{n.sheet([[e,t],[r,i]].map(([e,t])=>[0,1,2].map(n=>{let r=n*Math.PI*2/3,i=Math.cos(r),a=Math.sin(r);return{p:[i*t,e,a*t],n:[i,0,a]}})),l,a)};if(s?d(0,u,i,u,j.wood):n.cap([0,0,0],[0,i,0],u,u*.86,l,j.wood,c,0),s)e===0?d(i,.045,i+.25,.002,j.metal):e===1&&(d(i,.045,i+.2,.03,j.metal),n.sheet([[.1,.09],[.22,.14]].map(([e,t])=>[-1,1].map(n=>({p:[n*t,i+e,0],n:[0,0,1]}))),l,j.metal,{closed:!1}));else if(e===0){n.cap([0,i-.01,0],[0,i+.05,0],.02,.016,l,j.metal,c,0),n.cap([0,i+.04,0],[0,i+.11,0],.012,.05,l,j.metal,8,0,[1,.22]).cap([0,i+.11,0],[0,i+.25,0],.05,.002,l,j.metal,8,0,[1,.22]);for(let[e,t]of[[.03,.5],[.045,.42]])n.cap([0,i+.02,-.012],[e*.7,i-t*.5,-.03],.005,.005,l,j.steel,4,0).cap([e*.7,i-t*.5,-.03],[e,i-t,-.026],.005,.005,l,j.steel,4,0),n.ell([e,i-t-.015,-.026],[.014,.018,.014],l,j.steel,6,4).cap([e,i-t-.03,-.026],[e,i-t-.1,-.026],.013,.018,l,j.steel,6,0)}else if(e===1){let e=i;n.box(.11,.045,.045,[0,e+.022,0],l,j.metal),n.ell([0,e+.125,0],[.034,.062,.03],l,j.metal,8,6).ell([.022,e+.205,-.004],[.018,.022,.018],l,j.metal,6,3).cap([.03,e+.203,-.004],[.056,e+.196,-.004],.008,.002,l,j.metal,4,0),n.cap([0,e+.1,.012],[0,e+.05,.03],.024,.03,l,j.metal,6,0,[1,.3]);for(let t of[-1,1]){n.cap([t*.022,e+.155,.006],[t*.085,e+.19,.01],.026,.024,l,j.metal,6,0,[1,.3]);for(let r=0;r<4;r++)n.cap([t*(.06+r*.012),e+.17+r*.006,.01],[t*(.07+r*.022),e+.07+r*.012,.014],.014,.005,l,j.metal,4,0,[1,.4]);n.cap([t*.018,e+.075,0],[t*.02,e+.045,-.004],.01,.012,l,j.metal,4,0)}}else n.cap([0,i,0],[0,i+.1,0],.016,.001,l,j.steel,c,0);let f=n.bone.length,[p,m]=Rr[t];n.sheet(Array.from({length:m+1},(e,t)=>Array.from({length:p+1},(e,n)=>({p:[n/p*r,i-a-r+t/m*r,0],n:[0,0,1]}))),l,j.cloth,{closed:!1});let g=n.geometry(),_=g.getAttribute(`tint`),v=new Float32Array(n.bone.length);for(let t=0;t<n.bone.length;t++)v[t]=e+1+(t>=f?10:0),t>=f&&_.setXY(t,1,0);return g.setAttribute(`kit`,new h(v,1)),g}function Br(e,t,n=P){let i=e===`mark`,a=le(i?`far`:e,t,{cut:n}),o=a.getAttribute(`bone`),s=[],c=a.getIndex();if(!i)for(let e=0;e<c.count;e+=3)o.getX(c.getX(e))!==N.musket&&s.push(c.getX(e),c.getX(e+1),c.getX(e+2));let l=[...i?[]:[a],...Lr.map((t,n)=>zr(n,e))],u=new r,d=s;for(let[e,t]of[[`position`,3],[`normal`,3],[`bone`,1],[`part`,1],[`tint`,2],[`worn`,1],[`kit`,1]]){let n=new Float32Array(l.reduce((e,t)=>e+t.getAttribute(`position`).count,0)*t),r=0;for(let i of l){let a=i.getAttribute(e),o=i.getAttribute(`position`).count*t;a&&n.set(a.array.subarray(0,o),r),r+=o}u.setAttribute(e,new h(n,t))}let f=0;for(let e of l){if(e!==a){let t=e.getIndex();for(let e=0;e<t.count;e++)d.push(t.getX(e)+f)}f+=e.getAttribute(`position`).count}u.setIndex(d),a.dispose();for(let e of l)e.dispose();return u}var Vr=e=>Number.isInteger(e)?e.toFixed(1):String(+e.toFixed(5)),Hr=e=>`(k < 1.5 ? ${Vr(e(Lr[0]))} : k < 2.5 ? ${Vr(e(Lr[1]))} : ${Vr(e(Lr[2]))})`,Ur={own:`
#ifdef COLOURS
attribute float kit;
varying vec3 vCloth; 
float colourOf(vec4 s) {
 int row = int(s.x + 0.5);
 float K = U(6, row).y, party = K - 6.0 * floor(K / 6.0 + 0.01), j = -s.y - 1.0 - (K - party), all = U(8, row).z;
 return j < 0.5 ? mod(all, 1000.0) : floor(all / 1000.0 + 1e-4);
}
vec3 hangs(float s, float v, float side, vec3 up, vec2 to, float wide, float live, float seed, float near) {
 float far_ = length(vec2(s, 1.0 - v)), turn = atan(s, max(1.0 - v, 1e-4)), many = mix(3.0, 7.0 + 3.0 * seed, near), t = uTime;
 float fold = sqrt(max(0.0, 2.0 * (1.0 - wide * wide))) / many * 0.92 * smoothstep(0.0, 0.35, turn);
 float a = turn * wide + 0.35 * fold * sin(2.0 * many * turn + seed * 9.0);
 float aside = fold * sin(many * turn * (1.0 + 0.12 * far_) + 6.28 * seed + 0.5 * sin(t * 0.6 + seed * 9.0)) + (0.012 + 0.07 * live) * s * sin(6.6 * far_ + 2.1 * turn - t * 4.1 + seed * 40.0) + (0.004 + 0.03 * live) * s * sin(14.0 * far_ - 3.7 * turn - t * 7.3 + seed * 17.0);
 vec3 down = normalize(mix(-up, vec3(0.0, -1.0, 0.0), smoothstep(0.0, 0.7, turn))), out_ = vec3(to.x, 0.0, to.y);
 return side * ((1.0 - v) * up + far_ * normalize(down * cos(a) + out_ * sin(a) + cross(down, out_) * aside));
}
#endif
`,start:`
#ifdef COLOURS
 float mine = colourOf(aSlot) - 1.0, k = mine < ${Vr(Ae.eagle*100-.5)} ? 1.0 : mine < ${Vr(Ae.ensign*100-.5)} ? 2.0 : 3.0, off_ = distance(at, uEye);
 bool silk = kit > 9.5;
 if (kit > 0.5 && abs(mod(kit, 10.0) - k) > 0.5 || off_ > 3000.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 vCloth = vec3(0.0);
 if (silk) p.xz = vec2(0.0);
 else if (kit > 0.5 && part > ${Vr(j.wood-.5)} && part < ${Vr(j.wood+.5)}) p.xz *= max(1.0, off_ * 0.0125);
#endif
`,hold:`
#ifdef COLOURS
 {
 float on = smoothstep(0.0, 3.0, -U(9, row).z);
 mq.z = 0.0; mt = vec3(${Je.heel.map(Vr).join(`, `)});
 ma = mix(${Vr(Je.lean)}, ${Vr(Je.onward)}, on) + 0.012 * sin(uTime * 0.8 + seed * 50.0) + (goes ? 0.014 * sin(ph * 12.566) : 0.0);
 mr = ${Vr(Je.aside)} + 0.03 * (hash11(seed * 15.1) - 0.5) + 0.008 * sin(uTime * 0.57 + seed * 23.0);
 twist = 0.0; toL = sL; toR = sR; lowL = lowR = false;
 aR = armTo(rz(rx(vec3(0.0, ${Vr(Je.right)}, 0.0), ma), mr) + mt + vec3(0.02, 0.0, 0.012) - toR, 1.0, false);
 aL = armTo(rz(rx(vec3(0.0, ${Vr(Je.left)}, 0.0), ma), mr) + mt + vec3(-0.026, 0.0, 0.0) - toL, -1.0, false);
 flash = 0.0;
 }
#endif
`,hang:`
#ifdef COLOURS
 if (silk) {
 float side = ${Hr(e=>e.side)}, foot_ = ${Hr(e=>e.pole-e.under-e.side)}, s = position.x / side, v = (position.y - foot_) / side, go = U(8, row).w;
 float puff = (0.5 + 0.5 * sin(uTime * 0.23 + at.x * 0.011 + at.z * 0.007)) * (0.6 + 0.4 * sin(uTime * 0.61 + seed * 20.0)), whence = 2.1 + 0.8 * sin(uTime * 0.05 + at.x * 0.002);
 vec2 fwd = vec2(sin(yaw), -cos(yaw)), air = vec2(cos(whence), sin(whence)) * (0.15 + 0.85 * puff) - fwd * go + r2(-fwd, 0.6) * 0.35;
 float blows = length(air), wide = 0.15 + 0.8 * (1.0 - exp(-pow(blows / 3.0, 1.5))), live = min(1.0, blows / 3.5), near = 1.0 - smoothstep(70.0, 140.0, off_);
 wide = max(wide, min(0.62, off_ * 0.0007));
 vec2 to = air / max(blows, 1e-3);
 vec3 pole = ry(rx(rz(rx(vec3(0.0, 1.0, 0.0), ma), mr), -lean), yaw), o = hangs(s, v, side, pole, to, wide, live, seed, near);
 vec3 along = hangs(s + 0.02, v, side, pole, to, wide, live, seed, near) - o, up = hangs(s, v - 0.02, side, pole, to, wide, live, seed, near) - o - pole * 0.02 * side;
 w += o; vN = normalize(cross(up, along)); vW = w; vOpen = 0.72 + 0.28 * wide;
 vCloth = vec3(s, v, 1.0 + mine); vNap = vec4(0.0, 0.0, 0.0, -1.0); vWorn = vec4(0.0); vOwn = vec4(0.0); vTone = 0.94 + 0.1 * hash11(seed * 31.7);
 }
#endif
`},Wr={own:`
#ifdef COLOURS
varying vec3 vCloth;
uniform sampler2D uCloths;
vec3 dyeOf(float i) { return ${je.slice(0,-1).map((e,t)=>`i < ${Vr(t+.5)} ? ${Gr(e)} : `).join(``)}${Gr(je.at(-1))}; }
#endif
`,dye:`
#ifdef COLOURS
 if (vCloth.z > 0.5) {
 float id = floor(vCloth.z - 0.5), kind = floor(id / 100.0 + 0.001), cross_ = floor((id - 100.0 * kind) / 10.0 + 0.01), corner = id - 100.0 * kind - 10.0 * cross_;
 vec2 uv = clamp(vCloth.xy, 0.0, 1.0), q = uv * 2.0 - 1.0, e = abs(q);
 bool face = gl_FrontFacing;
 if (dot(n, uEye - vW) < 0.0) n = -n;
 vec2 px = fwidth(uv) * 2.0;
 if (kind < 1.5) {
 float seam = min(e.x, e.y) / max(max(e.x, e.y), 1e-3) - 0.43, wide = max(fwidth(seam), 0.004);
 base = mix(dyeOf(cross_), dyeOf(corner), smoothstep(-wide, wide, seam)) * (1.0 - 0.16 * exp(-seam * seam * 3000.0));
 vec4 on = texture2D(uCloths, vec2(uv.x * 0.5 + (kind > 0.5 ? 0.5 : 0.0), 0.5 + uv.y * 0.5));
 base = base * (1.0 - on.a) + on.rgb;
 } else if (kind < 2.5) {
 base = uv.x < 0.3333 ? vec3(0.16, 0.2, 0.36) : uv.x < 0.6667 ? vec3(0.87, 0.85, 0.8) : vec3(0.6, 0.15, 0.14);
 vec4 on = texture2D(uCloths, vec2((face ? uv.x : 1.0 - uv.x) * 0.5 + (face ? 0.0 : 0.5), uv.y * 0.5));
 base = base * (1.0 - on.a) + on.rgb;
 } else base = dyeOf(cross_);
 base *= vTone * (0.93 + 0.07 * sin(uv.x * 900.0) * sin(uv.y * 900.0) * (1.0 - smoothstep(0.001, 0.004, max(px.x, px.y))));
 }
#endif
`,glow:`
#ifdef COLOURS
 if (vCloth.z > 0.5) col += base * light * 0.5 * max(-dot(n, uSun), 0.0) + light * 0.07 * pow(max(dot(n, normalize(v + uSun)), 0.0), 22.0);
#endif
`};function Gr(e){let t=parseInt(e.slice(1),16);return`vec3(${[t>>16,t>>8&255,t&255].map(e=>(e/255).toFixed(3)).join(`, `)})`}var Kr=`#d9ab45`,qr=`#8f6a22`,Jr=`#33583a`,Yr=`#1d1a18`,Xr=`#c9732b`,Zr=(e,t,n,r,i,a=0)=>{e.beginPath(),e.ellipse(t,n,r,i,a,0,Math.PI*2),e.fill()};function Qr(e,t,n,r,i=.32){e.fillStyle=r,e.strokeStyle=r,e.lineWidth=n*.22;for(let r of[-1,1]){e.beginPath(),e.arc(0,0,t,Math.PI/2,r>0?-Math.PI/2+i:Math.PI*1.5-i,r>0),e.stroke();let a=Math.round((Math.PI-i)*t/(n*.95));for(let o=1;o<=a;o++){let s=Math.PI/2-r*((Math.PI-i)*o)/a;for(let i of[-1,1])Zr(e,Math.cos(s)*(t+i*n*.42),Math.sin(s)*(t+i*n*.42),n*.62,n*.24,s-Math.PI/2*r+i*r*.62)}}}function $r(e,t,n,r){e.fillStyle=Kr,Zr(e,t-r*.42,n,r*.42,r*.6,-.35),Zr(e,t+r*.42,n,r*.42,r*.6,.35),e.fillRect(t-r*.72,n+r*.34,r*1.44,r*.3),Zr(e,t,n-r*.72,r*.17,r*.17),e.fillStyle=qr,e.fillRect(t-r*.05,n-r*.5,r*.1,r*.82)}function ei(e,t,n){e.fillStyle=Yr,e.strokeStyle=Yr,e.lineCap=`round`;for(let n of[-1,1]){for(let r=0;r<8;r++){let i=(-18+r*14.5)*(Math.PI/180),a=t*(.5+.17*Math.sin(r/7*Math.PI));Zr(e,n*(t*.13+Math.cos(i)*a*.55),-t*.06-Math.sin(i)*a*.55,a*.52,t*.055,n>0?-i:i)}Zr(e,n*t*.24,-t*.2,t*.2,t*.13,n*-.9),e.lineWidth=t*.115,e.beginPath(),e.moveTo(0,-t*.05),e.quadraticCurveTo(n*t*.02,-t*.32,n*t*.14,-t*.45),e.stroke(),Zr(e,n*t*.165,-t*.475,t*.075,t*.06,n*-.3),e.beginPath(),e.moveTo(n*t*.2,-t*.52),e.lineTo(n*t*.32,-t*.45),e.lineTo(n*t*.2,-t*.44),e.fill(),e.lineWidth=t*.06,e.beginPath(),e.moveTo(n*t*.08,t*.22),e.lineTo(n*t*.27,t*.36),e.stroke();for(let r of[-.5,0,.5])e.lineWidth=t*.025,e.beginPath(),e.moveTo(n*t*.27,t*.36),e.lineTo(n*t*(.35-.03*Math.abs(r)),t*(.38+r*.14)),e.stroke()}Zr(e,0,t*.08,t*.15,t*.28);for(let n=-2;n<=2;n++)Zr(e,Math.sin(n*.3)*t*.24,t*.28+Math.cos(n*.3)*t*.17,t*.045,t*.17,-n*.3);e.strokeStyle=Kr,e.lineWidth=t*.03,e.beginPath(),e.moveTo(-t*.26,t*.47),e.lineTo(-t*.42,t*.14),e.stroke(),e.fillStyle=Kr,Zr(e,-t*.43,t*.12,t*.035,t*.035),Zr(e,t*.36,t*.38,t*.06,t*.06);for(let n of[-1,1])$r(e,n*t*.16,-t*.61,t*.075);$r(e,0,-t*.77,t*.12),n&&(e.fillStyle=`#9c2b26`,e.beginPath(),e.moveTo(-t*.11,-t*.07),e.lineTo(t*.11,-t*.07),e.lineTo(t*.11,t*.12),e.quadraticCurveTo(0,t*.26,-t*.11,t*.12),e.fill(),e.fillStyle=`#e9e2d2`,Zr(e,t*.005,t*.07,t*.065,t*.026),Zr(e,-t*.02,0,t*.018,t*.045),Zr(e,-t*.065,t*.035,t*.02,t*.03,.5),e.strokeStyle=Kr,e.lineWidth=t*.012,e.beginPath(),e.moveTo(t*.03,-t*.03),e.lineTo(-t*.07,t*.15),e.stroke())}var ti=(e,t,n,r,i)=>{e.font=`600 ${r}px "Playfair Display", Georgia, "Times New Roman", serif`,e.textAlign=`center`,e.textBaseline=`middle`;let a=e.measureText(t).width,o=Math.min(1,i/Math.max(1,a));e.save(),e.translate(0,n),e.scale(o,1),e.fillText(t,0,0),e.restore()};function ni(e=1024){let t=e/2,n=typeof document>`u`?null:document.createElement(`canvas`);n&&(n.width=n.height=e);let r=n?.getContext(`2d`);if(!n||!r)return ri();let i=(e,n,i)=>{r.save(),r.beginPath(),r.rect(e*t,n*t,t,t),r.clip(),r.translate((e+.5)*t,(n+.5)*t),i(t/2),r.restore()};for(let e of[!1,!0])i(+!!e,0,t=>{let n=t*.4;if(r.fillStyle=Xr,Zr(r,0,0,n,n),e?Qr(r,n*1.05,t*.052,Kr):Qr(r,n*.86,t*.05,Jr),ei(r,n*(e?.98:.86),!e),e)for(let e=0;e<4;e++)r.save(),r.rotate(Math.PI/4+e*Math.PI/2),r.translate(0,-t*1.08),Qr(r,t*.15,t*.036,Kr,.7),$r(r,0,-t*.17,t*.05),r.fillStyle=Kr,ti(r,`A`,t*.012,t*.2,t*.2),r.font=`600 ${t*.1}px Georgia, serif`,r.fillText(`I`,0,t*.045),r.restore()});let a=e=>{r.strokeStyle=Kr,r.lineWidth=e*.05,r.strokeRect(-e*.975,-e*.975,e*1.95,e*1.95),r.fillStyle=Kr};i(0,1,e=>{a(e),[`L’EMPEREUR`,`NAPOLÉON`,`AU`,`RÉGIMENT`].forEach((t,n)=>ti(r,t,e*(-.5+n*.32),e*(n===2?.13:.17),e*.6))}),i(1,1,e=>{a(e),[`ULM`,`AUSTERLITZ`,`JÉNA`,`EYLAU`,`FRIEDLAND`,`ECKMÜHL`,`ESSLING`,`WAGRAM`].forEach((t,n)=>ti(r,t,e*(-.72+n*.205),e*.135,e*.58))});let o=new c(n);return o.premultiplyAlpha=!0,o.anisotropy=4,o}function ri(){let e=new g(new Uint8Array(4),1,1);return e.needsUpdate=!0,e}var ii={man:[.7,.27],horse:[.95,.62],middle:.85},ai={tries:30,first:.5,step:.27,clear:.35,walks:1.4,pace:.9},oi=(e,t)=>e<-t?-t:e>t?t:e;function si(e,t,n,r,i,a,o,s,c,l){let u=a-e,d=o-t,f=n*s+r*c,p=u*n+d*r,m=u*s+d*c,h=1-f*f,g=h>1e-6?oi((p-m*f)/h,i):0,_=oi(g*f-m,l);g=oi(_*f+p,i);let v=u+s*_-n*g,y=d+c*_-r*g;return v*v+y*y}var ci=2,li=10,ui=1<<17,di=.32,fi=(e,t)=>(Math.imul(e,73856093)^Math.imul(t,19349663))>>>0&131071,pi=(e,t)=>e<<16^t&65535,mi=[0,0,1,0,-1,0,0,1,0,-1,1,1,-1,-1,1,-1,-1,1],hi=class{head=new Int32Array(ui).fill(-1);next;at;count=0;held=new Map;tight=0;constructor(e=1024){this.next=new Int32Array(e*3),this.at=new Float32Array(e*3*6)}stands(e,t,n){let r={...de(e.x,e.z,e.yaw,e.hx+ai.clear,e.hz+ai.clear),from:t,to:n},i=Math.max(1,Math.ceil(r.hx*2/li)),a=Math.max(1,Math.ceil(r.hz*2/li)),o=new Set,s=Math.hypot(r.hx/i,r.hz/a);for(let e=0;e<i;e++)for(let t=0;t<a;t++){let n=(e+.5)/i*2*r.hx-r.hx,c=(t+.5)/a*2*r.hz-r.hz,l=r.x+r.c*n-r.s*c,u=r.z+r.s*n+r.c*c;for(let e=Math.floor((l-s)/li);e<=Math.floor((l+s)/li);e++)for(let t=Math.floor((u-s)/li);t<=Math.floor((u+s)/li);t++)o.add(pi(e,t))}for(let e of o){let t=this.held.get(e);t?t.push(r):this.held.set(e,[r])}}under(e,t,n,r,i,a){let o=0;for(let s=-1;s<=1;s++){let c=e+n*i*s,l=t+r*i*s,u=this.held.get(pi(Math.floor(c/li),Math.floor(l/li)));if(u){for(let e of u)if(e.to>a){let t=c-e.x,n=l-e.z;if(Math.abs(t*e.c+n*e.s)<e.hx&&Math.abs(n*e.c-t*e.s)<e.hz){o++;break}}}}return o}within(e,t,n,r,i,a,o){let s=Math.floor(e/ci),c=Math.floor(t/ci),l=this.at,u=0;for(let d=0;d<18;d+=2)for(let f=this.head[fi(s+mi[d],c+mi[d+1])];f>=0;f=this.next[f]){let s=f*6,c=l[s]-e,d=l[s+1]-t,p=a+l[s+5],m=p+i+l[s+4];if(c*c+d*d>=m*m)continue;let h=si(0,0,n,r,i,c,d,l[s+2],l[s+3],l[s+4]);if(h<p*p&&(u+=p-Math.sqrt(h),u>=o))return u}return u}keep(e,t,n,r,i,a){let o=this.count++;if(o>=this.next.length){let e=new Int32Array(this.next.length*2),t=new Float32Array(this.at.length*2);e.set(this.next),t.set(this.at),this.next=e,this.at=t}let s=fi(Math.floor(e/ci),Math.floor(t/ci)),c=o*6,l=this.at;l[c]=e,l[c+1]=t,l[c+2]=n,l[c+3]=r,l[c+4]=i,l[c+5]=a,this.next[o]=this.head[s],this.head[s]=o}bad(e,t,n,r,i,a){let[o,s]=r?ii.man:ii.horse,c=o-di,l=Math.sin(n),u=-Math.cos(n),d=e+l*r*ii.middle,f=t+u*r*ii.middle,p=r?this.within(d,f,l,u,o,s,a):0;if(!r)for(let e=-1;e<=1&&p<a;e++)p+=this.within(d+l*c*e,f+u*c*e,l,u,di,s,a-p);return p<a?p+this.under(d,f,l,u,o,i)*.5:p}look(e,t,n){let r=t&&1+(t-1)%(ai.tries-1);if(n.x=e.x,n.z=e.z,n.yaw=e.yaw,!r)return;let i=ai.first+ai.step*r,a=(e.lot(t)-.5)*2.9,o=Math.cos(a),s=Math.sin(a),c=e.outX*o-e.outZ*s,l=e.outX*s+e.outZ*o;n.x+=c*i,n.z+=l*i,n.yaw=e.dir&&i>ai.walks?Math.atan2(c,-l)+(e.lot(t+.5)-.5)*1.8:e.yaw+(e.lot(t+.5)-.5)*2}lay(e){let t={x:0,z:0,yaw:0},n={x:0,z:0,yaw:0},r=!1;for(let n=0;n<ai.tries*3&&!r;n++)this.look(e,n,t),r=this.bad(t.x,t.z,t.yaw,e.dir,e.t,1e-6)<=0;if(!r){this.tight++;for(let r=0,i=1/0;r<ai.tries;r++){this.look(e,r,n);let a=this.bad(n.x,n.z,n.yaw,e.dir,e.t,i);a<i&&(i=a,t.x=n.x,t.z=n.z,t.yaw=n.yaw)}}let[i,a]=e.dir?ii.man:ii.horse,o=i-di,s=Math.sin(t.yaw),c=-Math.cos(t.yaw),l=t.x+s*e.dir*ii.middle,u=t.z+c*e.dir*ii.middle;if(e.dir)this.keep(l,u,s,c,i,a);else for(let e=-1;e<=1;e++)this.keep(l+s*o*e,u+c*o*e,s,c,di,a);return t}},gi=.36,_i=e=>{let t=Math.sin(e)*43758.5453123;return t-Math.floor(t)},vi=(e,t)=>_i(e*2.63+t*1.379+5.1)<gi,yi=(e,t)=>t?yi(t,e%t):e;function bi(e,t){let n=Math.floor(t*.4+1e-6);if(n<2)return{n,start:0,step:1,back:1};let r=Math.floor(_i(e*9.17+1.3)*n),i=Math.max(1,Math.round(n*(.55+.14*_i(e*4.41+2.9))));for(;yi(i,n)!==1;)i++;i%=n;let a=1;for(;a*i%n!==1;)a++;return{n,start:r,step:i,back:a}}var xi=(e,t)=>(e.start+t*e.step)%e.n,Si=(e,t,n)=>n>0&&t>=0&&t<e.n&&(t+e.n-e.start)*e.back%e.n<n,Ci=e=>e.start*4096+e.back,wi=`
bool riderless(vec2 q, float m, float men) {
 float n = floor(men * ${.4.toFixed(1)} + 0.001);
 if (q.x < 0.5 || n < 2.0 || m < -0.5 || m > n - 0.5) return false;
 float start = floor(q.y / 4096.0), back = q.y - start * 4096.0, v = (floor(m + 0.5) + n - start) * back;
 return v - n * floor((v + 0.5) / n) < q.x - 0.5;
}
`,Ti=(e,t)=>Math.min(99,Math.round(Math.hypot(e,t)*10))+100*(Math.round((Math.atan2(t,e)/(2*Math.PI)+1)*64)%64),Ei=e=>{let t=String(Math.round(e*1e5)/1e5);return/[.e]/.test(t)?t:`${t}.0`},Di=e=>`
bool ofRider(int b) { return b == 40 || b == ${e.torso} || b == ${e.head} || (b >= ${e.upperArmL} && b <= ${e.musket}); }
bool reinEnd(int b, float part) { return b == ${e.foreArmL} && part > ${Ei(e.belts-.5)} && part < ${Ei(e.belts+.5)}; }
const vec3 POMMEL = vec3(0.07, 0.07, -0.2);
`,Oi=(e,t)=>`
${Di(e)}
const float FALLS = 1.25;
void bend(inout vec3 p, inout vec3 n, vec3 o, float a) { p = rx(p - o, a) + o; n = rx(n, a); }
void swing(inout vec3 p, inout vec3 n, vec3 o, float a) { p = rz(p - o, a) + o; n = rz(n, a); }
bool downed(inout vec3 p, inout vec3 n, int b, float part, vec3 rest, float seed, float age, float kind, float lies, out float air) {
 air = 0.0;
 bool rein = reinEnd(b, part), man = ofRider(b) && !rein;
 if (kind > 1.5 && !man) return false;
 float side = hash11(seed * 5.9) < 0.5 ? -1.0 : 1.0, h1 = hash11(seed * 3.3), h2 = hash11(seed * 7.9), h3 = hash11(seed * 12.7), h4 = hash11(seed * 17.3);
 if (!man) {
 if (rein) p += POMMEL;
 float t = clamp(age / FALLS, 0.0, 1.0), fall = t * t * (1.6 - 0.6 * t), slack = smoothstep(0.15, 1.0, t);
 float down = 0.0;
 if (b >= ${e.legFL} && b <= ${e.legHRlow} || b >= ${e.hoofFL} && b <= ${e.hoofHR}) {
 int leg = b >= ${e.hoofFL} ? b - ${e.hoofFL} : (b - ${e.legFL}) / 2;
 bool low = b >= ${e.hoofFL} || ((b - ${e.legFL}) - leg * 2) == 1, fore = leg < 2, under = (leg == 0 || leg == 2) == (side > 0.0);
 float h = hash11(seed * 29.3 + float(leg) * 1.7), g = hash11(seed * 43.1 + float(leg) * 2.3);
 float up = fore ? mix(-0.25, 0.75, h) : mix(-0.35, 0.45, h), lo = fore ? -mix(0.1, 1.35, g) : mix(0.05, 0.75, g);
 vec3 K = fore ? vec3(0.0, ${Ei(t.fore.knee)}, ${Ei(t.fore.z)}) : vec3(0.0, ${Ei(t.hind.knee)}, ${Ei(t.hind.z+.09)}), T = fore ? vec3(0.0, ${Ei(t.fore.top)}, ${Ei(t.fore.z)}) : vec3(0.0, ${Ei(t.hind.top)}, ${Ei(t.hind.z)});
 if (b >= ${e.hoofFL}) bend(p, n, vec3(0.0, ${Ei(t.fore.fetlock)}, T.z), (fore ? -0.7 : -0.4) * slack);
 if (low) bend(p, n, K, lo * slack);
 bend(p, n, T, up * slack);
 down = (under ? 0.09 : 0.3) * (1.0 - smoothstep(0.35, 1.15, rest.y));
 } else if (b == ${e.neck} || b == ${e.hhead}) {
 if (b == ${e.hhead}) bend(p, n, vec3(0.0, 1.8, -1.0), (0.35 - 0.5 * h2) * slack);
 bend(p, n, vec3(0.0, 1.36, -0.58), -(0.1 + 0.4 * h1) * slack);
 down = 0.2 * (1.0 - smoothstep(-1.05, -0.55, rest.z));
 } else if (b == ${e.tail}) {
 bend(p, n, vec3(0.0, 1.36, 0.86), (h3 - 0.7) * 0.9 * slack);
 down = 0.25 * (1.0 - smoothstep(0.95, 1.36, rest.y));
 }
 float a = side * 1.5707963 * fall;
 p = rz(p, a); n = rz(n, a);
 p.y += 0.285 * fall - down * fall; p.x += side * 0.55 * fall;
 air = (1.0 - t) * (1.0 - t);
 return true;
 }
 float t = clamp(age / 0.8, 0.0, 1.0), slack = smoothstep(0.0, 0.9, t), fall = t * t, dir = lies > 0.5 ? -1.0 : 1.0;
 air = 1.0 - t * (1.6 - 0.6 * t);
 bool blade = b == ${e.musket}, sheath = b == 40 && part > ${Ei(e.steel-.5)} && part < ${Ei(e.steel+.5)};
 if (blade) {
 float a = (h3 - 0.5) * 1.1;
 p = vec3(p.x, 0.0, dir * (p.y - 0.2)); p = ry(p, a); n = vec3(n.x, abs(n.z) + 0.4, n.y); n = normalize(n);
 p += vec3(0.52 + 0.3 * h4, 0.025 + 1.4 * (1.0 - fall), 0.0);
 } else {
 if (sheath) p.z = 0.06 + (p.z - 0.08) * 0.25;
 else if (b == 40) {
 float s = rest.x < 0.0 ? -1.0 : 1.0, h = hash11(seed * 53.9 + s), g = hash11(seed * 61.3 + s);
 float draw = lies > 0.5 ? 0.0 : h < 0.45 ? 0.08 : 0.9 * h, knee = 1.0 - smoothstep(1.46, 1.56, rest.y), sole = 1.0 - smoothstep(1.1, 1.17, rest.y);
 float tu = -(1.04 - draw) * slack, ts = -(0.9 * draw - 0.16) * slack;
 vec3 q = p, m = n;
 bend(q, m, vec3(0.0, 1.11, -0.19), (lies > 0.5 ? -1.25 : -0.45) * slack * sole);
 vec3 shin = q, shinN = m; bend(shin, shinN, vec3(0.0, 1.51, -0.27), ts - tu);
 p = mix(p, shin, knee); n = normalize(mix(n, shinN, knee));
 bend(p, n, vec3(0.0, 1.7, 0.07), tu);
 swing(p, n, vec3(s * 0.115, 1.7, 0.0), -s * (0.32 - 0.3 * g) * slack);
 } else if (b == ${e.head}) { vec3 o = vec3(0.0, 0.0, 0.05); float a = (h2 - 0.5) * 1.9 * slack; p = ry(p - o, a) + o; n = ry(n, a); }
 else if (b != ${e.torso}) {
 float s = b == ${e.upperArmL} || b == ${e.foreArmL} ? -1.0 : 1.0, h = hash11(seed * 71.7 + s), g = hash11(seed * 83.1 + s);
 if (b == ${e.foreArmL} || b == ${e.foreArmR}) swing(p, n, vec3(s * 0.22, 1.88, 0.05), s * mix(-1.5, 1.2, g) * slack);
 swing(p, n, vec3(s * 0.2, 2.15, 0.05), s * mix(0.12, 2.3, h * h) * slack);
 }
 vec3 o = vec3(0.0, 1.72, 0.05);
 float a = dir * 1.5707963 * smoothstep(0.0, 0.85, t);
 p = rx(p - o, a); n = rx(n, a);
 p.y += mix(1.72, 0.135, fall);
 }
 if (kind < 1.5) {
 float a = (h1 - 0.5) * 1.3 + (h4 < 0.3 ? PI : 0.0);
 p = ry(p, a); n = ry(n, a);
 p.xz += vec2(-side * (2.0 + 0.7 * h2), (h3 - 0.5) * 1.8) * (1.0 - air);
 t = clamp(age / FALLS, 0.0, 1.0); air = (1.0 - t) * (1.0 - t);
 }
 return true;
}
`,ki=`
bool lain(vec3 q, vec4 who, float age, out vec2 p) {
 float seed = who.z, lies = mod(who.y, 2.0), dir = lies > 0.5 ? -1.0 : 1.0, on = smoothstep(0.35, 1.0, age);
 bool second = q.z > 0.5;
 p = vec2(0.0);
 if (who.w < 0.5) { p = vec2(q.x * 0.6, dir * 0.86 + q.y * 1.15) * on; return !second; }
 float side = hash11(seed * 5.9) < 0.5 ? -1.0 : 1.0, h1 = hash11(seed * 3.3), h2 = hash11(seed * 7.9), h3 = hash11(seed * 12.7), h4 = hash11(seed * 17.3);
 if (!second) { p = vec2(-side * 0.3 + q.x * 1.15, -0.15 + q.y * 1.65) * on; return who.w < 1.5; }
 p = vec2(q.x * 0.62, dir * 0.05 + q.y * 1.15) * on;
 if (who.w < 1.5) p = r2(p, (h1 - 0.5) * 1.3 + (h4 < 0.3 ? PI : 0.0)) + vec2(-side * (2.0 + 0.7 * h2), (h3 - 0.5) * 1.8);
 return true;
}
`,Ai={after:1.5,spread:12,takes:5,before:2,gather:7},ji={from:45,more:75,left:.4,right:.8,up:.035,fore:.07,toe:.62,croup:.036,over:.022,takes:1.1},Mi={by:.075,lift:.055,takes:.7},Ni={of:.1,from:28,more:40,strokes:3,beat:1.1,first:.8,up:.24,fore:.26},Pi={low:-.3,high:.06,by:.11,down:-.44,up:.15,aside:.42,from:9,more:17,takes:1.8},Fi={from:40,more:90,lasts:1.9,beat:1.7,by:.15},Ii={from:5,more:11,lasts:1.5,by:.6},Li={by:.95,from:5,more:12,takes:.7},Ri={fore:-.17,back:.05,from:35,more:60,takes:2.2},zi={thigh:.56,from:45,more:90,takes:1.6},Bi={from:70,more:140,lasts:4.2,of:.45,bend:-.3},J=e=>Number.isInteger(e)?e.toFixed(1):String(+e.toFixed(6)),Vi=ji,Hi=Mi,Y=Ni,Ui=Pi,Wi=Fi,Gi=Li,Ki=Ri,qi=zi,Ji=Bi,Yi=Ai,Xi=`
float stSmooth(float v) { return smoothstep(0.0, 1.0, v); }
vec2 stSpell(float seed, float key, float from, float more) { float P = from + more * hash11(seed * key), u = uTime / P + hash11(seed * (key + 6.3)), n = floor(u); return vec2(n, (u - n) * P); }
float stLot(float seed, float key, float n) { return hash11(seed * key + mod(n, 64.0) * 0.377); }
float settled(float from, float to, float seed) {
 return stSmooth((uTime - from - ${J(Yi.after)} - ${J(Yi.spread)} * hash11(seed * 11.9)) / ${J(Yi.takes)}) * stSmooth((to - uTime - ${J(Yi.before)} - ${J(Yi.gather)} * hash11(seed * 14.3)) / ${J(Yi.takes)});
}
float stSide(float seed, float n) { float h = stLot(seed, 29.3, n); return h < ${J(Vi.left)} ? 0.0 : h < ${J(Vi.right)} ? 1.0 : 2.0; }
vec2 slackAt(float seed, float rest) {
 vec2 q = stSpell(seed, 17.3, ${J(Vi.from)}, ${J(Vi.more)}); float was = stSide(seed, q.x - 1.0), now = stSide(seed, q.x);
 float goes = 1.0 - stSmooth(q.y / ${J(Vi.takes)}), comes = stSmooth((q.y - ${J(Vi.takes+4*Hi.takes)}) / ${J(Vi.takes)});
 float stands = 1.0;
 if (hash11(seed * 67.1) < ${J(Y.of)}) { float t = stSpell(seed, 71.1, ${J(Y.from)}, ${J(Y.more)}).y; stands = 1.0 - stSmooth(t / ${J(Y.first)}) * (1.0 - stSmooth((t - ${J(Y.first+Y.strokes*Y.beat)}) / ${J(Y.first)})); }
 return stands * max(vec2(was < 0.5 ? goes : 0.0, was > 0.5 && was < 1.5 ? goes : 0.0), vec2(now < 0.5 ? comes : 0.0, now > 0.5 && now < 1.5 ? comes : 0.0)) * stSmooth(rest * 2.0 - 1.0);
}
vec4 hoofAt(int leg, float seed, float rest, vec2 slack) {
 float i = float(leg); vec2 q = stSpell(seed, 17.3, ${J(Vi.from)}, ${J(Vi.more)});
 float k = clamp((q.y - ${J(Vi.takes)} - i * ${J(Hi.takes)}) / ${J(Hi.takes)}, 0.0, 1.0), e = stSmooth(k), set = clamp(rest * 8.0 - i, 0.0, 1.0), w = stSmooth(set);
 float lift = max(sin(PI * k) * w, sin(PI * set)) * ${J(Hi.lift)}, z = leg == 2 ? slack.x : leg == 3 ? slack.y : 0.0, ka = 43.7 + i * 5.9, kb = 61.3 + i * 5.9;
 vec4 r = vec4((mix(stLot(seed, ka, q.x - 1.0), stLot(seed, ka, q.x), e) * 2.0 - 1.0) * ${J(Hi.by)} * w + ${J(Vi.fore)} * z, (mix(stLot(seed, kb, q.x - 1.0), stLot(seed, kb, q.x), e) * 2.0 - 1.0) * ${J(Hi.by*.45)} * w, max(lift, z * ${J(Vi.up)}), z);
 if (leg < 2 && hash11(seed * 67.1) < ${J(Y.of)} && (hash11(seed * 83.3) < 0.5 ? 0 : 1) == leg) {
 vec2 p = stSpell(seed, 71.1, ${J(Y.from)}, ${J(Y.more)});
 if (p.y > ${J(Y.first)} && p.y < ${J(Y.first+Y.strokes*Y.beat)}) {
 float s = fract((p.y - ${J(Y.first)}) / ${J(Y.beat)}), g = stSmooth(rest * 4.0 - 3.0), down = 1.0 - stSmooth((s - 0.4) / 0.2);
 r.z = max(r.z, ${J(Y.up)} * stSmooth(s / 0.32) * down * g);
 r.x += ${J(Y.fore)} * stSmooth((s - 0.1) / 0.4) * (1.0 - stSmooth((s - 0.6) / 0.36)) * g; r.w = max(r.w, stSmooth(s / 0.3) * down * g);
 }
 }
 return r;
}
float stLevel(float seed, float n) { return clamp(mix(${J(Ui.low)}, ${J(Ui.high)}, hash11(seed * 23.9)) + (stLot(seed, 37.1, n) * 2.0 - 1.0) * ${J(Ui.by)}, ${J(Ui.down)}, ${J(Ui.up)}); }
float stAside(float seed, float key, float n, float still, float by) { float h = stLot(seed, key, n) * 2.0 - 1.0; return sign(h) * max(0.0, abs(h) - still) / (1.0 - still) * by; }
vec2 neckAt(float seed, float rest) {
 vec2 q = stSpell(seed, 31.7, ${J(Ui.from)}, ${J(Ui.more)}), s = stSpell(seed, 53.9, ${J(Wi.from)}, ${J(Wi.more)}); float k = stSmooth(q.y / ${J(Ui.takes)});
 float toss = s.y < ${J(Wi.lasts)} ? ${J(Wi.by)} * sin(${J(2*Math.PI*Wi.beat)} * s.y) * sin(PI * s.y / ${J(Wi.lasts)}) : 0.0;
 return vec2(mix(stLevel(seed, q.x - 1.0), stLevel(seed, q.x), k) + toss, mix(stAside(seed, 47.7, q.x - 1.0, 0.45, ${J(Ui.aside)}), stAside(seed, 47.7, q.x, 0.45, ${J(Ui.aside)}), k)) * rest;
}
float whisk(float seed, float along, float rest) {
 vec2 q = stSpell(seed, 109.1, ${J(Ii.from)}, ${J(Ii.more)}); float t = q.y - 0.28 * along;
 return t > 0.0 && t < ${J(Ii.lasts)} ? ${J(Ii.by)} * sin(${J(2*Math.PI/Ii.lasts)} * t) * sin(PI * t / ${J(Ii.lasts)}) * rest : 0.0;
}
vec4 riderAt(float seed, float rest) {
 vec2 q = stSpell(seed, 41.9, ${J(Gi.from)}, ${J(Gi.more)}), b = stSpell(seed, 73.3, ${J(Ki.from)}, ${J(Ki.more)}), a = stSpell(seed, 89.1, ${J(qi.from)}, ${J(qi.more)}), c = stSpell(seed, 101.3, ${J(Ji.from)}, ${J(Ji.more)});
 float look = mix(stAside(seed, 59.3, q.x - 1.0, 0.25, ${J(Gi.by)}), stAside(seed, 59.3, q.x, 0.25, ${J(Gi.by)}), stSmooth(q.y / ${J(Gi.takes)})) * rest;
 float bend = mix(${J(Ki.fore)}, ${J(Ki.back)}, mix(stLot(seed, 79.7, b.x - 1.0), stLot(seed, 79.7, b.x), stSmooth(b.y / ${J(Ki.takes)}))) * rest;
 float thigh = mix(stLot(seed, 97.9, a.x - 1.0) < ${J(qi.thigh)} ? 1.0 : 0.0, stLot(seed, 97.9, a.x) < ${J(qi.thigh)} ? 1.0 : 0.0, stSmooth(a.y / ${J(qi.takes)})) * rest;
 float pat = hash11(seed * 107.7) < ${J(Ji.of)} && c.y < ${J(Ji.lasts)} ? stSmooth(c.y / 1.1) * (1.0 - stSmooth((c.y - ${J(Ji.lasts-1.2)}) / 1.2)) * rest : 0.0;
 return vec4(look * (1.0 - pat), mix(bend, ${J(Ji.bend)}, pat), thigh, pat);
}
`,Zi={count:8,reach:130,after:2.6},Qi={low:4,off:60,side:[2.5,7.5],ends:5},$i={after:.1,spread:.24,in:.17,stay:.3,more:.65,out:.95,firm:.14},ea={count:8,reach:60,near:[3,5],after:.35,spread:.6,turns:.45,stay:1.8,more:2.6,back:.7,turn:1.25,blind:2.3},ta=ea.after+ea.spread+ea.turns+ea.stay+ea.more+ea.back;function na(e,t,n){e.forEach((e,r)=>{let i=n[r];e.set(i?.x??0,i?.z??0,i?.t??0,i?.v??0),t[r].set(i?.dx??0,i?.dz??0,i?.l??0)})}var X=e=>{let t=+e.toFixed(6);return Number.isInteger(t)?t.toFixed(1):String(t)},Z=ea,ra=Qi,ia=$i,aa=`
uniform vec4 uPass[${Zi.count}];
uniform vec3 uPassWay[${Zi.count}];
uniform vec3 uDown[${Z.count}];
vec3 startled(vec2 at, float yaw, float seed) {
 vec3 r = vec3(0.0);
 for (int i = 0; i < ${Zi.count}; i++) {
 vec4 q = uPass[i]; if (q.w <= 0.0) break;
 vec3 way = uPassWay[i]; vec2 e = at - q.xy; float along = dot(e, way.xy), side = abs(e.x * way.y - e.y * way.x);
 float near = (1.0 - smoothstep(${X(ra.side[0])}, ${X(ra.side[1])}, side)) * smoothstep(-${X(ra.ends)}, 0.0, along) * (1.0 - smoothstep(way.z, way.z + ${X(ra.ends)}, along));
 if (near <= 0.0) continue;
 float much = hash11(seed * 53.3 + mod(q.z, 97.0) * 0.71) < ${X(ia.firm)} ? 0.0 : 0.4 + 0.6 * hash11(seed * 19.7 + 3.1);
 float t = uTime - q.z - along / q.w - ${X(ia.after)} - ${X(ia.spread)} * hash11(seed * 31.3), stay = ${X(ia.in+ia.stay)} + ${X(ia.more)} * hash11(seed * 67.9);
 r.x = max(r.x, min(1.0, near * 1.4) * much * smoothstep(0.0, ${X(ia.in)}, t) * (1.0 - smoothstep(stay, stay + ${X(ia.out)}, t)));
 }
 for (int i = 0; i < ${Z.count}; i++) {
 vec3 q = uDown[i]; if (q.z < 0.0) break;
 vec2 e = q.xy - at; float away = length(e); if (away > ${X(Z.near[1])}) continue;
 float t = uTime - q.z - ${X(Z.after)} - ${X(Z.spread)} * hash11(seed * 43.7), stay = ${X(Z.turns+Z.stay)} + ${X(Z.more)} * hash11(seed * 29.9);
 float a = atan(e.x, -e.y) - yaw; a -= 2.0 * PI * floor((a + PI) / (2.0 * PI));
 float w = (1.0 - smoothstep(${X(Z.near[0])}, ${X(Z.near[1])}, away)) * (1.0 - smoothstep(${X(Z.blind-.3)}, ${X(Z.blind)}, abs(a))) * smoothstep(0.0, ${X(Z.turns)}, t) * (1.0 - smoothstep(stay, stay + ${X(Z.back)}, t));
 if (w > r.z) { r.z = w; r.y = clamp(a, -${X(Z.turn)}, ${X(Z.turn)}); }
 }
 r.y *= r.z;
 return r;
}
`,oa={open:.5,work:.18,meet:.65,rounds:6,from:12,to:21,near:130,far:1350,clear:8,muzzle:25,short:45,masked:7},sa=e=>e-2*Math.PI*Math.floor((e+Math.PI)/(2*Math.PI)),ca=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)};function la(e,t,n,r,i,a,o,s){let c=Math.sin(n),l=-Math.cos(n),u=Math.floor(a/oa.rounds+L(i*17.3)),d=[],f=[];for(let i of s){let a=i.x-e,s=i.z-t,u=a*c+s*l;if(u<oa.muzzle||u>oa.far)continue;let p=Math.abs(a*l-s*c);if(i.side===r){p<u*o*1.2+i.half+oa.clear&&f.push(i);continue}let m=Math.hypot(a,s),h=sa(Math.atan2(a,-s)-n);m>=oa.near&&m<=oa.far&&Math.abs(h)<=o&&d.push({m:i,d:m,a:h})}let p=null,m=1/0;for(let{m:n,d:r,a}of d){let o=r*n.worth*(.6+.8*L(i*5.1+n.id*.731+(u%97+97)%97*.377));if(o>=m)continue;let s=(n.x-e)/r,c=(n.z-t)/r,l=f.some(n=>{let i=n.x-e,a=n.z-t,o=i*s+a*c;return o>oa.muzzle&&o<r-oa.short&&Math.abs(i*c-a*s)<n.half+oa.clear}),d=o*(l?oa.masked:1);d<m&&(m=d,p={turn:a,meet:-oa.meet/r,range:r,masked:l,id:n.id})}return p}function ua(e,t,n){let r=ca((n-oa.from)/(oa.to-oa.from)),i=e??{turn:0,meet:0},a=t??{turn:0,meet:0};return{turn:i.turn+(a.turn-i.turn)*r,meet:i.meet+(a.meet-i.meet)*r}}function da(e,t,n,r,i){let a=Math.cos(i),o=Math.sin(i),s=e-n,c=t-r;return{x:n+a*s-o*c,z:r+o*s+a*c}}var fa={stand:.3,first:40,last:540,down:2.6,up:1.9,late:4,round:700,more:800,share:.74},pa=e=>Number.isInteger(e)?e.toFixed(1):String(e),ma=`
float sitsAt(float time, float since, float till, float seed) {
 if (hash11(seed * 61.7) < ${pa(fa.stand)}) return 0.0;
 float P = ${pa(fa.round)} + ${pa(fa.more)} * hash11(seed * 43.3), u = fract(time / P + hash11(seed * 29.9)) * P;
 return smoothstep(0.0, 1.0, u / ${pa(fa.down)}) * (1.0 - smoothstep(0.0, 1.0, (u - P * ${pa(fa.share)}) / ${pa(fa.up)})) * smoothstep(0.0, 1.0, (since - ${pa(fa.first)} - ${pa(fa.last-fa.first)} * hash11(seed * 67.3)) / ${pa(fa.down)}) * smoothstep(0.0, 1.0, (till - ${pa(fa.late)} * hash11(seed * 73.9)) / ${pa(fa.up)});
}
`,ha={near:[8,45],of:[.62,.2],after:.05,spread:.3,turns:.4,stay:.45,more:.75,back:.6,down:40,turn:1.15},ga={from:5.2,more:3.4,of:.1,cross:.6,bow:.3},_a={from:4.4,more:3.6,of:.125,answered:.6,late:[.3,1],turn:.98},va={brow:.9,belt:1.8,right:2.5,left:3.1,down:4.2},ya={from:3,more:3,of:.34,turn:1.12},ba=[.27,.4],xa=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},Sa=e=>xa(ba[0],ba[1],e);ha.after+ha.spread+ha.turns+ha.stay+ha.more+ha.back;var Q=e=>{let t=+e.toFixed(6);return Number.isInteger(t)?t.toFixed(1):String(t)},$=ha,Ca=ga,wa=_a,Ta=va,Ea=ya,Da=`
vec3 ufSpell(float seed, float key, float from, float more) { float P = from + more * hash11(seed * key), u = uTime / P + hash11(seed * (key + 6.3)), n = floor(u); return vec3(n, (u - n) * P, P); }
float ufLot(float seed, float key, float n) { return hash11(seed * key + mod(n, 64.0) * 0.377); }
float ufHeld(float t, float P, float a, float b) { return smoothstep(0.0, a, t) * (1.0 - smoothstep(P - b, P, t)); }
float hotOf(float loose) { return smoothstep(${Q(ba[0])}, ${Q(ba[1])}, loose); }
vec2 seesOff(vec2 at, float yaw, float seed) {
 vec2 r = vec2(0.0);
 for (int i = 0; i < ${Zi.count}; i++) {
 vec4 q = uPass[i]; if (q.w <= 0.0) break;
 vec3 way = uPassWay[i]; vec2 e = at - q.xy; float along = clamp(dot(e, way.xy), 0.0, way.z), side = length(e - along * way.xy);
 if (side >= ${Q($.near[1])} || hash11(seed * 71.9 + mod(q.z, 97.0) * 0.53) > mix(${Q($.of[0])}, ${Q($.of[1])}, smoothstep(${Q($.near[0])}, ${Q($.near[1])}, side))) continue;
 float t = uTime - q.z - along / q.w - ${Q($.after)} - ${Q($.spread)} * hash11(seed * 47.1), stay = ${Q($.turns+$.stay)} + ${Q($.more)} * hash11(seed * 61.7);
 float w = smoothstep(0.0, ${Q($.turns)}, t) * (1.0 - smoothstep(stay, stay + ${Q($.back)}, t)) * (1.0 - smoothstep(${Q($.near[1]-6)}, ${Q($.near[1])}, side));
 if (w > r.y) {
 vec2 d = q.xy + way.xy * (along + ${Q($.down)}) - at; float a = atan(d.x, -d.y) - yaw; a -= 2.0 * PI * floor((a + PI) / (2.0 * PI));
 r = vec2(clamp(a, -${Q($.turn)}, ${Q($.turn)}), w);
 }
 }
 r.x *= r.y;
 return r;
}
`,Oa=`
bool handFree(float from, float seed) { vec3 a = restAt(from, seed, false), b = restAt(from + ${Q(Ta.down+.8)}, seed, false); return a.z >= 1.0 && b.z >= 1.0 && abs(a.y - b.y) < 0.1 && a.y > ${Q(U.muzzle-.5)} && a.y < ${Q(U.crook+.5)}; }
vec3 waits(float seed, float pair, bool right, bool signs) {
 vec3 q = ufSpell(seed, 33.7, ${Q(Ca.from)}, ${Q(Ca.more)}), r = vec3(0.0, 0.0, -1.0); float own = 1.0;
 if (ufLot(seed, 91.3, q.x) < ${Q(Ca.of)}) {
 if (signs && ufLot(seed, 57.7, q.x) < ${Q(Ca.cross)} && handFree(uTime - q.y, seed)) { own = ufHeld(q.y, ${Q(Ta.down+.8)}, 0.8, 0.9); r.yz = vec2(${Q(Ca.bow*.6)} * own, q.y); }
 else { own = ufHeld(q.y, q.z, 0.7, 0.8); r.y = ${Q(Ca.bow)} * own * (1.0 + 0.09 * sin(7.0 * uTime + seed * 40.0)); }
 own = 1.0 - own;
 }
 vec3 w = ufSpell(pair, 27.1, ${Q(wa.from)}, ${Q(wa.more)}); bool first = (ufLot(pair, 83.9, w.x) < 0.5) == right;
 if (ufLot(pair, 63.1, w.x) >= ${Q(wa.of)} || (!first && ufLot(pair, 19.3, w.x) >= ${Q(wa.answered)})) return r;
 float late = first ? 0.0 : ${Q(wa.late[0])} + ${Q(wa.late[1]-wa.late[0])} * hash11(seed * 77.3);
 r.x = own * (right ? 1.0 : -1.0) * ${Q(wa.turn)} * (0.8 + 0.2 * hash11(seed * 9.7)) * ufHeld(w.y - late, w.z - ${Q(wa.late[1])}, 0.45, 0.6);
 return r;
}
float overShoulder(float seed) {
 vec3 q = ufSpell(seed, 45.7, ${Q(Ea.from)}, ${Q(Ea.more)});
 return ufLot(seed, 87.7, q.x) < ${Q(Ea.of)} ? (hash11(seed * 9.1) < 0.5 ? 1.0 : -1.0) * ${Q(Ea.turn)} * ufHeld(q.y, q.z, 0.5, 0.6) : 0.0;
}
vec4 crossing(float t) {
 vec3 h = vec3(0.012, 1.585, -0.172);
 h = mix(h, vec3(0.0, 1.13, -0.2), smoothstep(${Q(Ta.brow+.25)}, ${Q(Ta.belt)}, t));
 h = mix(h, vec3(0.15, 1.41, -0.165), smoothstep(${Q(Ta.belt+.12)}, ${Q(Ta.right)}, t));
 h = mix(h, vec3(-0.125, 1.41, -0.165), smoothstep(${Q(Ta.right+.1)}, ${Q(Ta.left)}, t));
 return vec4(h, smoothstep(0.0, ${Q(Ta.brow)}, t) * (1.0 - smoothstep(${Q(Ta.left+.25)}, ${Q(Ta.down)}, t)));
}
`,ka={line:0,column:1,square:2,open:3,posts:3,march:4,crew:5,team:6,escort:7},Aa={halt:0,march:1,quick:2,charge:3,fire:4,crew:5,order:6,skirmish:7,melee:8,back:2.25},ja=-9e3,Ma=(e,t,n,r)=>{let i=Math.cos(n),a=Math.sin(n),o=e*i+t*a,s=t*i-e*a;return Math.hypot(Math.max(r[0]-o,0,o-r[1]),Math.max(r[2]-s,0,s-r[3]))},Na=new Map;function Pa(e,t){let n=Na.get(t);if(n===void 0){let e=new oe;e.takes=!0,ce(e,t),Na.set(t,n=e.bone.length)}let r=e.getAttribute(`bone`);for(let e=n;e<r.count;e++)r.getX(e)===N.body&&r.setX(e,40);return e}var Fa=e=>e.kind===`gun`||!!e.team,Ia=e=>(e.officers??0)+Be(e.colours),La=(e,t)=>{let n=t-(e.officers??0);return n<0?t%6<3?3:4:n<e.colours.length?5:4},Ra=`colours`,za={x:0,z:0,turn:0},Ba=10,Va=400,Ha=110,Ua=260,Wa=2800,Ga=90,Ka=26,qa=95,Ja=3,Ya=8,Xa=2.5,Za=105.5,Qa=300,$a=`
attribute float worn;
uniform vec4 uBare;
bool isBare(vec4 s) { return uBare.w > 0.5 && abs(s.x - uBare.x) < 0.5 && abs(s.y - uBare.y) < 0.5; }
bool goneFrom(bool bare, bool lost) { return worn < -0.5 ? !(lost || bare && uBare.z < 1.5) : lost && abs(worn - ${O.headgear.toFixed(1)}) < 0.5 || bare && worn > 0.5 && (abs(worn - uBare.z) < 0.5 || (abs(uBare.z - ${O.carried.toFixed(1)}) < 0.5 && abs(worn - ${O.bayonet.toFixed(1)}) < 0.5)); }
`,eo=`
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
${xr}${Sr}vec4 coatOf(float seed) {
 float h = hash11(seed * 43.1), t = 0.88 + 0.24 * hash11(seed * 17.9);
 if (h < 0.4) return vec4(vec3(0.3, 0.185, 0.12) * t, 0.92);
 if (h < 0.62) return vec4(vec3(0.19, 0.13, 0.095) * t, 0.9);
 if (h < 0.83) return vec4(vec3(0.39, 0.235, 0.14) * t, 0.2);
 if (h < 0.94) return vec4(vec3(0.115, 0.1, 0.095) * t, 0.6);
 return vec4(vec3(0.62, 0.6, 0.57) * t, 0.7);
}
vec4 hideOf(float seed, float part, vec2 tint) {
 if (tint.y > 1.5) return vec4(0.1, 0.082, 0.07, 1.0);
 bool hair = part > ${j.boots-.5} && part < ${j.boots+.5} && tint.y > 0.5;
 if (!hair && (part < ${j.hide-.5} || part > ${j.hide+.5})) return vec4(0.0);
 vec4 c = coatOf(seed);
 if (hair) return vec4(c.w > 0.5 && c.w < 0.95 ? (c.w > 0.65 && c.w < 0.75 ? c.rgb * 0.6 : vec3(0.075, 0.065, 0.06)) : c.rgb * 0.85, 1.0);
 return vec4(mix(c.rgb, vec3(0.085, 0.072, 0.065), tint.y * c.w), 1.0);
}
vec4 manOf(float seed, float part, vec2 tint) {
 if (part > ${j.skin-.5} && part < ${j.skin+.5}) {
 float sunburnt = hash11(seed * 61.3);
 vec3 c = vec3(0.78, 0.624, 0.51) * mix(vec3(1.05, 1.03, 1.02), vec3(0.87, 0.8, 0.74), sunburnt * sunburnt);
 return vec4(mix(c, vec3(0.62, 0.33, 0.28), tint.y * 0.62), 1.0);
 }
 if (tint.y > ${3.5.toFixed(1)} && tint.y < ${4.5.toFixed(1)}) { float h = hash11(seed * 43.7); return vec4((h < 0.3 ? vec3(0.36, 0.13, 0.1) : h < 0.46 ? vec3(0.17, 0.2, 0.27) : h < 0.68 ? vec3(0.31, 0.24, 0.17) : h < 0.78 ? vec3(0.2, 0.25, 0.18) : vec3(0.52, 0.47, 0.39)) * (0.85 + 0.3 * hash11(seed * 11.9)), 1.0); }
 if (part < ${j.hide-.5} || part > ${j.hide+.5}) return vec4(0.0);
 float h = hash11(seed * 73.7), t = 0.85 + 0.3 * hash11(seed * 11.9);
 return vec4(hairOf(h) * t, 1.0);
}
vec3 shaven(vec3 p, vec3 n, float mark, float seed) { return abs(mark - ${3 .toFixed(1)}) < 0.5 && hash11(seed * 19.7) > ${ie.toFixed(2)} ? p - n * 0.05 : p; }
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
#if !defined(NAP_HORSE) && !defined(NAP_GUN) && !defined(COLOURS)
#define ON_FOOT
#endif
${Pt}
vec4 slot(float form, float n, float seed, float alive, vec4 g, vec4 h) {
 float R = max(g.y, 1.0), sf = g.z, sr = g.w;
 float j1 = hash11(seed * 91.7) - 0.5, j2 = hash11(seed * 37.3) - 0.5;
 if (form < 0.5) {
 float F = ceil(alive / R), f = floor(n / R), r = mod(n, R);
 return vec4((f - (F - 1.0) * 0.5) * sf + j1 * 0.14, r * sr + j2 * 0.13, 0.0, r);
 }
 if (form < 1.5) {
 float cf = max(h.x, 1.0);
 if (R < 2.5 || cf < 11.5) { float f = mod(n, cf), r = floor(n / cf); return vec4((f - (cf - 1.0) * 0.5) * sf + j1 * 0.15, r * sr + floor(r / R) * 1.95 + j2 * 0.14, 0.0, mod(r, R)); }
 float d = floor(n / (cf * R) + 0.0001), m = n - d * cf * R, F = min(cf, max(1.0, ceil((alive - d * cf * R) / R))), f = floor(m / R + 0.0001), r = m - f * R;
 return vec4((f - (F - 1.0) * 0.5) * sf + j1 * 0.15, (d * R + r) * sr + d * 1.95 + j2 * 0.14, 0.0, r);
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
 return vec4(gx + (sd < 0.5 ? 0.62 : -0.62) + j1 * 0.04, (pr < 0.5 ? ${D[0].toFixed(2)} : ${D[1].toFixed(2)}) + j2 * 0.06, PI + j1 * 0.04, 0.0);
 }
#ifdef ON_FOOT
 float crew = max(h.y, 1.0);
 float gi = floor(n / crew), m = mod(n, crew);
 float gx = (gi - (g.x - 1.0) * 0.5) * sf;
 if (form > 6.5) {
 return vec4(gx + (mod(m, 2.0) < 0.5 ? -1.55 : 1.55) + j1 * 0.25, -0.6 - floor(m / 2.0) * 1.5 + j2 * 0.3, j1 * 0.1, 0.0);
 }
 if (m < 7.5) { vec3 o = CREW_REST[int(m + 0.5)] + easeOf(seed); return vec4(gx + o.x, o.yz, 0.0); }
 return vec4(gx + (mod(m, 2.0) < 0.5 ? -1.45 : 1.45) + j1 * 0.2, ${se.toFixed(2)} - 0.6 + floor((m - 7.0) / 2.0) * 0.9 + j2 * 0.2, 0.0, 0.0);
#else
 return vec4(0.0);
#endif
}
${qe}
vec4 oslot(float form, float k, float K, float alive, vec4 g, vec4 h, float lead) {
 float R = max(g.y, 1.0), sf = g.z, sr = g.w;
 float C = max(1.0, floor(K / 6.0 + 0.01));
 if (k > 6.0 * C - 0.5) return partyPlace(form, k - 6.0 * C, K - 6.0 * C, C, alive, g, h, lead);
 float c = min(floor(k / 6.0), C - 1.0), role = k - 6.0 * floor(k / 6.0);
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
float gPace = 0.0, gFight = 0.0, gHome = 1.0;
vec4 bouted(vec4 p, float row, float n, bool flip, float seed, vec2 at, float t) {
 float f = floor(n / 2.0) - floor(ceil(p.x / 2.0) / 2.0), i = 2.0 * (flip ? -f : f) + mod(n, 2.0), col = floor((i + 0.5) / ${R.rows}.0), q = i - col * ${R.rows}.0, rw = q - ${((R.rows-1)/2).toFixed(1)};
 float u = 2.0 * col + 1.0, s = u < 0.0 ? -1.0 : 1.0, key = abs(u) * 11.0 + rw * s + 5.0, ka = hash11(key * 3.7), kb = hash11(key * 5.3), odd = mod(col, 2.0);
 vec2 c0 = vec2((col + 0.5) * ${R.wide} + s * (ka - 0.5) * 0.9, rw * ${R.deep} + (odd > 0.5 ? -0.8 : 0.8) + s * (kb - 0.5) * 0.5);
 vec2 c = c0 + vec2(2.6 * cos(p.y * 5.0) * sin(c0.y * 0.17), 3.2 * cos(p.y * 7.0) * sin(c0.x * 0.12) + 2.0 * sin(p.y * 9.0) * sin(c0.x * 0.23) - ${R.gap.toFixed(1)});
 float h = hash11(seed * 83.9), late = 1.6 * h, side = u > 0.0 ? 1.0 : -1.0;
 bool met = p.y > 0.0, flees = met && p.z <= p.y;
 float leaves = p.y + (flees ? (${R.rows-1}.0 - q) * 0.3 : 3.0 + q * 0.3), from = flees ? leaves : p.z + late, w = ${R.wheel}, R = ${R.radius}, out_ = flees ? ${R.out.toFixed(1)} : ${R.after.toFixed(1)};
 float A = PI * smoothstep(from, from + w, t), B = PI * smoothstep(p.w + late, p.w + late + w, t);
 vec2 d = vec2(side * R * (cos(B) - cos(A)), R * (sin(B) - sin(A)));
 float turn = side * (flees ? B : A + B), o1 = smoothstep(-13.0, -3.0, t), o2 = smoothstep(p.w + 6.0, p.w + 16.0, t), open_ = o1 * (1.0 - o2), gone = met ? smoothstep(leaves, leaves + out_, t) : 1.0;
 float zo = q * (${R.open} + 0.8 * hash11(u * 5.9 + row * 3.3 + 300.0)) + 6.0 * (hash11(u * 3.1 + row * 7.7 + 300.0) - 0.5) + 0.3 * (h - 0.5) + 3.4 * sin(at.x * 0.13 + row * 2.3) + 1.9 * sin(at.x * 0.31 + row * 4.1);
 vec2 o = open_ * vec2(3.0 * (hash11(seed * 71.3) - 0.5) * (1.0 - 0.6 * smoothstep(-6.0, 0.0, t) * (1.0 - gone)), zo - at.y);
 d += o;
 float own = R * (A + B) + (zo - at.y) * (o2 - o1);
 gHome = A > 1.5708 && B < 1.5708 ? -1.0 : 1.0;
 if (met) {
 float since = max(0.0, min(t, flees ? leaves : p.y + q * 0.3) - ${(R.into-2).toFixed(1)}), in_ = smoothstep(-${R.before.toFixed(1)}, ${R.into.toFixed(1)}, t);
 float ez = in_ * (1.0 - gone), ex = (q < 3.5 ? smoothstep(3.0, ${R.into.toFixed(1)}, t) : smoothstep(-${R.before.toFixed(1)}, 2.0, t)) * (1.0 - gone);
 float on = since * since / (since + 2.0), round_ = (0.2 + 0.4 * ka) * (on + 1.45 * (sin(on * 0.55 + 6.2832 * kb) - sin(6.2832 * kb)));
 float ring = ${R.ring} + 0.14 * sin(on * 0.4 + 6.2832 * ka) * min(1.0, since / 4.0), a = PI + round_, way = round_ - 2.0 * PI * floor((round_ + PI) / (2.0 * PI));
 vec2 far = c + ring * vec2(cos(a), sin(a)) - at - o;
 d += far * vec2(ex, ez);
 turn += flees ? way - (way > 0.5 * PI ? way - PI : way + PI) * (A / PI) : way * (1.0 - smoothstep(leaves, leaves + 3.0, t));
 own += ring * round_ + abs(far.y) * (in_ + (flees ? gone : -gone));
 gFight = smoothstep(1.0, 5.0, t) * (1.0 - smoothstep(leaves - 1.0, leaves + 1.0, t));
 gPace = t < ${(R.into-2).toFixed(1)} ? 3.0 : 1.0;
 }
 return vec4(d, turn, own);
}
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
 float Q = R > 2.5 && h.x > 11.5 ? R : 1.0, last = ceil(alive / (max(h.x, 1.0) * Q)) * Q - 1.0;
 d.y = form > 0.5 && form < 1.5 ? last * g.w + floor(last / R) * 1.95 + 1.6 : R * g.w + 1.0; d.x = (m + d.y * S) / C;
 } else if (mode < 1.5) d = vec2(m * C, -m * S);
 else { float X = (ceil(alive / R) - 1.0) * 0.5 * g.z, side = a.x < split * X ? -1.0 : 1.0; d = vec2(side * (X + a.y) - a.x, X - side * a.x - a.y); gTurn = -side * PI * 0.5; }
 float far = length(d);
 return vec4(d, far, clamp((abs(w.w) - hash11(seed * 23.7) * ${en.late.toFixed(2)}) * (horse ? ${en.horse.toFixed(2)} : ${en.foot.toFixed(2)}) / max(far, 0.05), 0.0, 1.0));
}
${he}${ve}
vec3 onWay(vec4 u7, float form, float n, vec4 a, vec4 g, vec4 h, bool rigid, out float y) {
 if (u7.z > 3.5) { vec4 w = wayAt(u7.x - 1.0, u7.y + a.x, y); return vec3(w.xy + r2(vec2(0.0, max(a.y, 0.0)), w.z), w.z + a.z + filing(n, fract(u7.z) * 2.5)); } 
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
${ke}${In}${tr}${Un}${lr}${mr}
float gBack = 0.0;
float gWild = 0.0;
float gAim = 0.0;
bool place(vec4 aSlot, out vec3 at, out float yaw, out float rank, out float own, out float moving) {
 int row = int(aSlot.x + 0.5);
 vec4 u0 = U(0, row), u1 = U(1, row), u2 = U(2, row), u3 = U(3, row), u4 = U(4, row), u5 = U(5, row), u6 = U(6, row);
 float n = aSlot.y, seed = aSlot.z;
 own = 0.0; moving = 0.0;
 bool off = slotKind(aSlot) > 2.5;
 vec4 u9 = U(9, row); float party = u6.y - 6.0 * floor(u6.y / 6.0 + 0.01);
 bool withColours = off && -n - 1.0 > u6.y - party - 0.5;
 if (off ? -n - 1.0 > u6.y - 0.5 || u3.z < 0.5 : n > u3.z - 0.5) return false;
 vec4 u8 = U(8, row); bool postA = posted(floor(u8.x)), postB = u3.y > 0.0 && posted(floor(u8.y)); vec4 pA_ = postA ? postOf(floor(u8.x), n) : vec4(0.0), pB_ = postB ? postOf(floor(u8.y), n) : vec4(0.0);
 if (pA_.y > 5e4 || pB_.y > 5e4) return false;
 vec4 a = postA ? vec4(pA_.xyz, 0.0) : off ? oslot(u0.w, -n - 1.0, u6.y, u3.z, u1, u4, u9.z) : slot(u0.w, n, seed, u3.z, u1, u4);
 if (a.w < -0.5) return false;
 float both = U(7, row).w;
 vec4 st = both != 0.0 && !postA ? stray(u0.w, off ? 0.0 : n, u3.z, seed, u0.w > 3.5 ? 0.0 : float(row), a.xy, both) : vec4(0.0);
 gAlone = st.w;
 bool flipA = mod(u6.z, 2.0) > 0.5, flipB = u6.w > 0.5, rigid = mod(floor(u6.z * 0.5), 2.0) > 0.5;
 vec4 u7 = U(7, row);
 bool onA = mod(u7.z, 2.0) > 0.5, onB = mod(u7.z, 4.0) > 1.5;
 float deck = -1e4, none;
 if (onA) a.xyz += st.xyz;
 vec3 wa = onA ? onWay(u7, u0.w, n, a, u1, u4, rigid, deck) : vec3(0.0);
 if (flipA && !off && !postA) a.x = mirrored(u0.w, n, a.x, u1, u4);
 if (!withColours && party > 0.5 && !onA && !postA) a.x = madeWay(u0.w, a.xy, u3.z, u1, u4, party, u9.z);
 vec2 shade = fract(u8.xy) / 0.98; bool torn = shade.x + shade.y > 0.004; gWild = min(1.0, shade.x + shade.y);
 if (torn && u0.w < 1.5 && !onA) a.xyz += tornOf(a.xy, float(row), seed, shade, u1.x * u1.z * 0.5, u1.z);
 vec4 gate = u3.y <= 0.0 && u6.w > 1.5 && !onA ? gateOf(u5, u6.w, a.xy, u0.w, u3.z, seed, u6.z > 3.5, u1, u4) : vec4(0.0);
 vec2 ra = onA ? vec2(0.0, 1.0) : postA ? vec2(0.0, pA_.w < 0.5 ? 1.0 : 0.0) : aroundOf(floor(u8.x), u0.w, a.xy), rb = vec2(0.0, 1.0);
 if (postA) gNook = pA_.w;
 if (!onA) a.xyz += st.xyz;
 a.y += ra.x; gBack = ra.x;
 if (u6.w < -0.5) {
 float t = uTime - u3.w;
 vec4 b = bouted(u5, aSlot.x, n, flipA, seed, a.xy, t);
 a.xyz += b.xyz; own = b.w; moving = u2.x > 0.5 || t < u5.w + 5.0 || t > u5.w + 6.0 && t < u5.w + 16.0 ? 1.0 : 0.0;
 }
 vec2 pa = onA ? wa.xy - u0.xy : r2(a.xy, u0.z);
 float ya = onA ? wa.z : u0.z + a.z;
 vec2 p = pa, sway = r2(st.xy, onA ? wa.z : u0.z); 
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
 vec4 b = postB ? vec4(pB_.xyz, 0.0) : off ? oslot(u3.x, -n - 1.0, u6.y, u3.z, u1, u4, u9.z) : slot(u3.x, n, seed, u3.z, u1, u4);
 if (b.w < -0.5) return false;
 vec4 sb = both != 0.0 && !postB ? stray(u3.x, off ? 0.0 : n, u3.z, seed, u3.x > 3.5 ? 0.0 : float(row), b.xy, both) : vec4(0.0);
 gAlone = mix(gAlone, sb.w, u3.y);
 if (onB) b.xyz += sb.xyz;
 vec3 wb = onB ? onWay(u7, u3.x, n, b, u1, u4, rigid, none) : vec3(0.0);
 if (flipB && !off && !postB) b.x = mirrored(u3.x, n, b.x, u1, u4);
 if (!withColours && party > 0.5 && !onB && !postB) b.x = madeWay(u3.x, b.xy, u3.z, u1, u4, party, u9.z);
 if (torn && u3.x < 1.5 && !onB) b.xyz += tornOf(b.xy, float(row), seed, shade, u1.x * u1.z * 0.5, u1.z);
 if (postB) rb = vec2(0.0, pB_.w < 0.5 ? 1.0 : 0.0); else if (!onB) { rb = aroundOf(floor(u8.y), u3.x, b.xy); b.xyz += sb.xyz; b.y += rb.x; }
 gBack = mix(ra.x, rb.x, u3.y);
 vec2 pb = onB ? wb.xy - u0.xy : u5.yz + r2(b.xy, u5.x);
 float yb = onB ? wb.z : u5.x + b.z;
 if (rigid) {
 float gi = floor(n / (u0.w > 5.5 ? 4.0 : 1.0)), gx = (gi - (u1.x - 1.0) * 0.5) * u1.z, xa = flipA ? -gx : gx, xb = flipB ? -gx : gx;
 vec2 ca = r2(vec2(xa, ra.x), u0.z), cb = u5.yz + r2(vec2(xb, rb.x), u5.x), la = a.xy - vec2(xa, ra.x);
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
 p = mix(pa, pb, pr); sway = mix(sway, r2(sb.xy, onB ? wb.z : u5.x), pr);
 own = pr * L;
 moving = pr > 0.0 && pr < 1.0 && L > 0.3 ? 1.0 : 0.0;
 if (L > 1.4) {
 float yd = atan(d.x, -d.y);
 float wheel = u6.z > 3.5 ? min(4.0, L * 0.4) : 0.7;
 yaw = own < wheel ? mixA(ya, yd, own / wheel) : L - own < wheel ? mixA(yd, yb, 1.0 - (L - own) / wheel) : yd;
 } else yaw = mixA(ya, yb, smoothstep(delay, delay + (u6.z > 3.5 ? 7.0 : 1.6), tau));
 if (pr > 0.5) rank = b.w;
 }
 float along = yaw;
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
 if (!off && u2.x > 7.5 && u6.w > -0.5) {
 float h1 = hash11(seed * 83.9), h2 = hash11(seed * 97.1);
 vec2 shoved = r2(vec2(0.34 * sin(uTime * (0.22 + 0.3 * h1) + h2 * 40.0), 0.4 + 0.42 * sin(uTime * (0.3 + 0.35 * h2) + h1 * 40.0) + a.w * (0.25 + 1.5 * h1 * h2)) * smoothstep(0.0, 6.0, uTime - u3.w) * (1.0 - smoothstep(${57 .toFixed(1)}, ${65 .toFixed(1)}, uTime - u3.w)), u0.z); p += shoved; sway += shoved;
 }
 if (u2.x > 2.1 && u2.x < 2.4) {
 float since = uTime - u3.w - hash11(seed * 61.7) * 2.5;
 yaw += (hash11(seed * 47.9) < 0.5 ? 1.0 : -1.0) * PI * (smoothstep(0.0, 1.4, since) - smoothstep(${130 .toFixed(1)}, ${131.4.toFixed(1)}, since));
 moving = since > ${130 .toFixed(1)} ? 0.0 : 1.0;
 }
 if (u6.x > 1.0) {
 bool out_ = u2.x > 6.5 && u2.x < 7.5;
 bool openA = abs(u0.w - 3.0) < 0.5, openB = u3.y > 0.0 && abs(u3.x - 3.0) < 0.5;
 float amp = (openA ? (1.0 - u3.y) * ra.y : 0.0) + (openB ? u3.y * rb.y : 0.0);
 float P = u6.x, t = uTime + hash11(seed * 4.7) * P, k = floor(t / P), c = t - k * P;
 vec2 s0 = spot(seed, k), s1 = spot(seed, k + 1.0);
 float w = clamp((c - (P - 6.0)) / 5.0, 0.0, 1.0), e = w * w * (3.0 - 2.0 * w);
 vec2 sd = r2(s1 - s0, yaw);
 p += r2(mix(s0, s1, e), out_ ? yaw : abs(u0.w - 3.0) < 0.5 ? ya : u5.x) * amp;
 float L = length(s1 - s0);
 if (out_ && amp > 0.5) {
 own += e * L + k * 4.6;
 if (w > 0.0 && w < 1.0) { moving = 1.0; float yd = atan(sd.x, -sd.y); yaw = mixA(yaw, yd, min(1.0, min(w, 1.0 - w) * 8.0)); }
 }
 if (out_ && gNook > 1.5 && gNook < 4.5) {
 gHide = hiddenAt(c, P);
 if (gNook < 3.5) { p += r2(vec2(gNook > 2.5 ? ${mn.side.toFixed(2)} : -${mn.side.toFixed(2)}, ${mn.back.toFixed(2)}) * gHide, yaw); own += gHide * ${Math.hypot(mn.side,mn.back).toFixed(3)}; if (gHide > 0.01 && gHide < 0.99) moving = 1.0; }
 }
 }
 if (u3.y <= 0.0 && !onA && !off && (rigid && u0.w < 0.5 || u0.w > 4.5 && u0.w < 5.5)) {
 float crew = u0.w > 4.5 ? max(u4.y, 1.0) : 1.0, gi = floor(n / crew + 0.001), gx = (gi - (u1.x - 1.0) * 0.5) * u1.z * (flipA ? -1.0 : 1.0), m = n - gi * crew;
 vec2 c = r2(vec2(gx, rigid ? ra.x : 0.0), u0.z);
 gAim = u9.z + u9.w * gx;
 if (rigid) { p = c + r2(p - c, gAim); yaw += gAim; }
#ifdef ON_FOOT
 else if (m < 7.5) {
 float gs = gunSeed(floor(u4.x), gi); roundOf(uTime - u3.w, fract(u4.x), gs);
 int post = int(m + 0.5); vec4 goes = crewAt(post, 0, gServe);
 gPost = m; gMan = goes.xyz; gGoes = crewAt(post, 2, gServe).w;
 vec2 gun_ = c + r2(vec2((hash11(gs * 91.7) - 0.5) * 0.14, (hash11(gs * 37.3) - 0.5) * 0.13), u0.z + gAim);
 float lies = u0.z + (hash11(gs * 13.1) - 0.5) * 0.05 + gAim * (abs(m - 6.0) > 0.5 && m > 4.5 ? 1.0 - smoothstep(0.8, 6.2, gMan.y) : 1.0); vec3 e = easeOf(seed) * (1.0 - gReady);
 p = gun_ + r2(gMan.xy + e.xy, lies); yaw = lies + gMan.z + e.z; own = goes.w; moving = gGoes > 0.01 ? 1.0 : 0.0;
 gLift = ground(u0.xy + gun_) - ground(u0.xy + p);
 }
#endif
 }
 if (withColours) { own -= u9.z; if (abs(u9.w) > 0.04) moving = 1.0; }
 vec2 xz = u0.xy + p;
 if (u0.w < 4.5 && deck < -9000.0) xz = roundTrunks(xz, sway, along, u6.z > 3.5);
 if (uAway.z > 0.0 && slotKind(aSlot) < 0.5 && distance(xz, uAway.xy) < uAway.z) return false;
 at = vec3(xz.x, ground(xz), xz.y);
 if (onA && u3.y <= 0.0 && deck > -9000.0) at.y = max(at.y, deck - uCurve * dot(xz, xz));
 if (gPost < 0.0) yaw += (hash11(seed * 13.1) - 0.5) * 0.05;
 return true;
}
${ye}
`,to=`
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
`,no=`void limb(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rx(p - pivot, a) + pivot; n = rx(n, a); }
void limbZ(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rz(p - pivot, a) + pivot; n = rz(n, a); }
void limbY(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = ry(p - pivot, a) + pivot; n = ry(n, a); }`,ro=`
${eo}
${to}
attribute float bone;
attribute float part;
attribute vec2 tint;
varying float vOpen;
varying vec4 vOwn;
attribute vec4 aSlot;
${$a}
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
varying float vTone;
varying vec4 vWorn;
varying vec4 vNap;
${no}
vec3 armTo(vec3 d, float side, bool low) {
 const float U = 0.291, F = 0.286;
 float x0 = 0.012 * side, q = low ? d.y : d.z, h = sqrt(max(1e-4, d.x * d.x + q * q - x0 * x0));
 vec2 to = low ? vec2(-h, d.z) : vec2(d.y, -h);
 float D = clamp(length(to), 0.09, U + F - 0.004);
 float bend = PI - acos(clamp((U * U + F * F - D * D) / (2.0 * U * F), -1.0, 1.0));
 return vec3(atan(-to.y, -to.x) - acos(clamp((U * U + D * D - F * F) / (2.0 * U * D), -1.0, 1.0)), bend, atan(q, d.x) - atan(-h, x0));
}
${jr}${Ir}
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
 else if (m < 11.5) { mt = vec3(0.19, 0.93, 0.14); q = vec4(-1.12 + 0.12 * a, 0.12, PI, 0.45); g = vec2(0.72, 0.0); }
 else if (m < 12.5) { mt = vec3(0.24, 0.47, 0.31); q.xy = vec2(-0.05, 0.03); g.y = 0.6; }
 else { mt = vec3(0.3, 0.45, -0.33); q.xy = vec2(0.05, 0.02); g = vec2(0.9, 0.62); }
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
 if (m > 10.5 && m < 11.5) {
 vec3 h = mix(vec3(0.27, 0.98, 0.1), vec3(0.03, 1.55, -0.13), smoothstep(3.9, 4.5, ram));
 h = mix(h, rz(rx(vec3(0.0, 0.4, 0.0), ma), mr) + mt + vec3(0.03, 0.05, 0.0), smoothstep(5.0, 5.6, ram));
 lowR = false; aR = armTo(h - toR, 1.0, false);
 }
}
void arm(inout vec3 p, inout vec3 n, bool fore, bool left, vec3 from, vec3 to, vec3 turn, bool low) {
 if (fore) limb(p, n, left ? vec3(${M.elbowL[0]}, ${M.elbowL[1]}, 0.0) : vec3(${M.elbowR[0]}, ${M.elbowR[1]}, 0.0), turn.y);
 limb(p, n, from, turn.x);
 if (low) limbZ(p, n, from, turn.z); else limbY(p, n, from, turn.z);
 p += to - from;
}
${Ft(N)}${aa}${Da}${Oa}${ma}${Ur.own}void main() {
 vec3 at; float yaw; float rank; float own; float walking;
 bool bare = isBare(aSlot);
 vec4 marks = marksOf(aSlot.z, foughtOf(int(aSlot.x + 0.5)));
 if (goneFrom(bare, marks.w > 9.5) || !place(aSlot, at, yaw, rank, own, walking)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 int row = int(aSlot.x + 0.5);
 vec4 u2 = U(2, row), u3 = U(3, row), u4 = U(4, row), u6 = U(6, row);
 float gait = u2.x, seed = aSlot.z;
 if (gBack > 1.5 && gait > 3.5 && gait < 4.5) gait = 6.0; 
 if (gNook > 4.5 && gait > 6.5 && gait < 7.5) gait = 6.0; 
#ifdef ON_FOOT
 bool serving = gPost > -0.5;
#else
 const bool serving = false;
#endif
 int post = int(gPost + 0.5);
 if (serving) gait = 5.0;
 vec4 bent = serving ? crewAt(post, 1, gServe) : vec4(0.0); bent.xy *= gReady;
 int b = int(bone + 0.5);
 float build = hash11(seed * 23.7);
 vec3 n = normal, p = shaven(position, n, tint.y, seed);
 float nth = slotKind(aSlot) < 0.5 ? aSlot.y : -1.0;
 vec4 u9 = U(9, row);
 if (abs(tint.y - ${ne.toFixed(1)}) < 0.1 && !moustached(seed, lipOf(nth, slotKind(aSlot), U(1, row), u4, u9.y))) p -= n * 0.05;
${Ur.start}
 bool unitWalks = gait > 0.5 && gait < 3.5;
 bool run = gait > 2.5 && gait < 3.5;
 bool goes = unitWalks || walking > 0.5;
 float step = serving ? 0.55 : max(u2.z, 0.3), pace_ = serving ? smoothstep(0.0, 0.7, gGoes) : 1.0;
 float dist = (unitWalks ? (gait > 2.1 && gait < 2.4 ? -u2.y : u2.y) : 0.0) + own;
 float lag = u4.w > 0.5 || !unitWalks ? hash11(seed * 5.3) : hash11(seed * 5.3) * max(0.03, gWild);
 float ph = dist / (2.0 * step) + lag;
 float beta = run ? 0.38 : 0.62, lift = run ? 0.2 : 0.09;
 float d = beta * 2.0 * step * pace_; lift *= pace_;
 vec2 fL = goes ? foot(fract(ph), beta, d, lift) : vec2(0.0);
 vec2 fR = goes ? foot(fract(ph + 0.5), beta, d, lift) : vec2(0.0);
 float idle = serving ? 1.0 - gReady : gait > 5.5 && gait < 6.5 ? 1.0 : 0.0;
 float shift = idle * (hash11(seed * 8.1) - 0.5) * 0.16;
 if (!goes) { fL = vec2(-max(0.0, shift), 0.0); fR = vec2(-max(0.0, -shift), 0.0); if (serving) { float set = 0.1 * gReady + 0.32 * min(1.0, bent.x * 2.0); fL.x -= set * 0.55; fR.x += set * 0.45; } }
 bool melee = gait > 7.5 && gait < 8.5 && walking < 0.5;
 float turnOf = fract(uTime / (1.7 + 1.1 * hash11(seed * 33.1)) + hash11(seed * 71.3));
 float thrust = melee ? smoothstep(0.0, 0.16, turnOf) * (1.0 - smoothstep(0.3, 0.62, turnOf)) * (rank < 0.5 ? 1.0 : 0.3) : 0.0;
 if (melee) { fL = vec2(-0.24 - 0.14 * thrust, 0.0); fR = vec2(0.26, 0.0); }
 float L1 = ${M.hipL[1]-M.kneeL[1]}, L2 = ${M.kneeL[1]-M.ankleL[1]}, reach = (L1 + L2) * 0.985;
 float hipY = ${M.hipL[1]};
 if (goes || melee || serving) {
 float hL = fL.y < 1e-4 ? sqrt(max(0.0, reach * reach - fL.x * fL.x)) : 9.0, hR = fR.y < 1e-4 ? sqrt(max(0.0, reach * reach - fR.x * fR.x)) : 9.0;
 float h = min(hL, hR);
 hipY = ${M.ankleL[1]} + (h > 8.0 ? reach * 0.995 : h);
 } else hipY = ${M.ankleL[1]} + reach;
 float sit = 0.0;
 if (idle > 0.5 && !goes && nth > -0.5 && u6.w > -0.5 && u6.w < 1.5 && u3.y <= 0.0) { vec4 rests = U(5, row); if (rests.w < 0.0) sit = sitsAt(uTime, rests.y, rests.z, seed); }
 if (sit > 0.0) {
 float far_ = 0.36 + (rank < 0.5 ? 0.3 : 0.1) * hash11(seed * 19.9), tuck = 0.03 + 0.1 * hash11(seed * 21.7), up = 0.05 * sin(PI * sit);
 fL = mix(fL, vec2(-far_, up), sit); fR = mix(fR, vec2(-far_ + tuck, up), sit); hipY = mix(hipY, 0.17, sit);
 }
 vec3 st = startled(at.xz, yaw, seed);
 float low = gNook > 3.5 && gNook < 4.5 ? gHide * (0.55 + 0.6 * hash11(seed * 61.3)) : 0.0; 
 hipY -= 0.085 * st.x * (1.0 - sit) + bent.y + ${hn.toFixed(2)} * low;
 float bob = hipY - ${M.hipL[1]};
 float lean = gLed > 0.5 && gLed < 1.5 ? 0.24 : run ? 0.28 : melee ? 0.1 + 0.22 * thrust : goes ? 0.05 : (hash11(seed * 29.1) - 0.5) * 0.06;
 if (melee) yaw += 0.3 * (hash11(seed * 55.7) - 0.5) + 0.12 * sin(uTime * 0.9 + seed * 40.0);
 if (!goes && !serving) yaw += (hash11(seed * 41.3) - 0.5) * 0.1;
 lean += bent.x + st.x * (0.14 + 0.36 * hash11(seed * 87.1));
 lean = mix(lean, 0.16 + 0.26 * hash11(seed * 47.9), sit) + 0.2 * low;
 float breath = sin(uTime * (1.25 + 0.5 * hash11(seed * 17.7)) + seed * 31.0) * (goes ? 0.4 : 1.0);
 float carry = hash11(seed * 2.9), flash = 0.0, ram = 0.0, calm = gait < 2.45 || idle > 0.5 ? 1.0 : 0.0;
 vec3 hd = vec3(run || melee ? 1.0 : gait > 4.5 && gait < 5.5 ? 5.0 : 0.0); hd.z = 1.0;
 if (gait > 5.5 && gait < 6.5) hd = restAt(uTime, seed, false);
 else if (u4.w > 0.5 && unitWalks && !run) hd = restAt(uTime, seed, true);
 else if (gait > 3.5 && gait < 4.5) {
 float tau = uTime - u3.w - hash11(seed * 3.1) * 0.35 - rank * 0.08, over = 0.0;
 if (u4.y > 0.5 && nth > -0.5) {
 vec4 u1 = U(1, row); float file = floor(nth / max(u1.y, 1.0)), right = mod(u6.z, 2.0) > 0.5 ? file : u1.x - 1.0 - file, since = uTime - u3.w;
 vec4 q = fileAt(since, u4.y, mod(right, max(4.0, floor(u4.x * 0.5))), nth - file * u1.y, seed, hash11(file * 0.317 + float(row) * 0.0719 + 0.13));
 hd = q.xyz; tau = q.w; over = u4.y; calm = 1.0 - smoothstep(-16.0, -12.5, since) + smoothstep(over + 37.0, over + 40.0, since);
 } else { hd = volleyAt(tau, seed); calm = 1.0 - smoothstep(-16.0, -12.5, tau) + smoothstep(51.0, 54.0, tau); }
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
 if (bare && abs(uBare.z - ${O.carried.toFixed(1)}) < 0.5) one = 8.0;
 if (one >= 0.0) { hd = vec3(one, one, 1.0); flash = 0.0; ram = 0.0; }
 float mp = hd.y;
 float work = gait > 4.5 && gait < 5.5 && !serving ? sin((uTime - u3.w) * 2.2 + seed * 6.0) : 0.0;
 for (int side = 0; side < 2; side++) {
 bool left = side == 0;
 if (!(b == (left ? ${N.thighL} : ${N.thighR}) || b == (left ? ${N.shinL} : ${N.shinR}) || b == (left ? ${N.footL} : ${N.footR}))) continue;
 vec2 f = left ? fL : fR;
 vec2 a = ik2(vec2(hipY, 0.0), vec2(${M.ankleL[1]} + f.y, f.x), L1, L2, false);
 float x = left ? ${M.hipL[0]} : ${M.hipR[0]};
 vec3 hip = vec3(x, ${M.hipL[1]}, 0.0), knee = vec3(x, ${M.kneeL[1]}, 0.0), ankle = vec3(x, ${M.ankleL[1]}, 0.0);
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
 bool waiting = !goes && (gait < .5 || idle > .5) && !off && gLed < .5;
 bool carrying = goes && gait < .5 && mp < .5 && !off && gLed < .5;
 float tired = 0., list = 0.;
 if (waiting || carrying) {
 tired = smoothstep(.21, .90, hash11(seed * 32.17));
 list = (hash11(seed * 39.73)-.5) * .135;
 if (mp < .5 && !turns) {
 mq.x += .185*(carry-.5) + .09*tired;
 mq.y += .115*(build-.5) + .04*list;
 }
 if (b == ${N.head}) {
 vec3 pivot = vec3(0., ${M.neck[1]}, 0.);
 limb(p,n,pivot,.043 - .226*tired);
 limbY(p,n,pivot,(hash11(seed * 13.6)-.5)*.41);
 limbZ(p,n,pivot,(carry-.5)*.17);
 }
 lean += .118*tired*(1.-sit);
 }
 if (sit > 0.0) {
 float ka = hash11(seed * 7.7) - 0.5, kb = hash11(seed * 57.3); vec3 o = vec3(0.0, 0.95, 0.0), m1 = rx(vec3(0.05 * kb, 0.02 - bob, -0.33 + 0.05 * ka) - o, lean) + o;
 vec4 q1 = vec4(0.16 + 0.12 * ka + lean, -0.06 - 0.08 * kb, 0.0, 0.0); vec2 g1 = vec2(kb < 0.5 ? 0.42 : 0.62, 0.53 + 0.05 * ka);
 if (mp < 7.5 || mp > 8.5) {
 if (hd.y > 3.5 && hd.y < 4.5 || hd.y > 8.5 && hd.y < 9.5) mt.y -= bob;
 mt = mix(mt, m1, sit); mq = mix(mq, q1, sit); gripA = grip; grip = g1; turns = true; hd = vec3(hd.y, 14.0, sit);
 }
 if (b == ${N.head}) limb(p, n, vec3(0.0, ${M.neck[1]}, 0.0), sit * (0.7 * lean - 0.34 * hash11(seed * 63.1)));
 }
 float ma = mq.x, mr = mq.y, twist = mq.w;
 vec3 wait = vec3(0.0, 0.0, -1.0); vec2 after = vec2(0.0); float hot = 0.0;
 if (calm > 0.0 && gLed < 0.5 && distance(at, uEye) < 70.0) {
 hot = hotOf(floor(abs(U(7, row).w)) * 0.01) * calm;
 after = seesOff(at.xz, yaw, seed) * calm;
 if (gait > 2.1 && gait < 2.4) wait.x = overShoulder(seed) * hot;
 else if (!goes && nth > -0.5 && hot > 0.0) {
 float ranks = max(U(1, row).y, 1.0), file = floor(nth / ranks);
 wait = waits(seed, hash11(floor(file * 0.5) * 0.317 + (nth - file * ranks) * 7.13 + float(row) * 0.0719), mod(file, 2.0) < 0.5, gait > 3.5 && gait < 6.5 && waxOf(u9.y) > 0.5);
 wait.xy *= hot;
 }
 }
 float swing = goes ? (fR.x - fL.x) / max(d, 0.1) : 0.0;
 vec3 aL, aR, aL0, aR0;
 vec3 sL = vec3(${M.shoulderL[0]}, ${M.shoulderL[1]}, 0.0), sR = vec3(${M.shoulderR[0]}, ${M.shoulderR[1]}, 0.0);
 vec3 toL = ry(sL, twist), toR = ry(sR, twist);
 bool lowL = true, lowR = true, lowL0 = true, lowR0 = true;
 armsOf(hd.y, grip, mt, ma, mr, ram, swing, work, toL, toR, aL, aR, lowL, lowR);
 if (turns) armsOf(hd.x, gripA, mt, ma, mr, ram, swing, work, toL, toR, aL0, aR0, lowL0, lowR0);
 float stout = hash11(seed * 45.3) - 0.5, tall = statureOf(nth, seed, U(1, row), u4, u6.y > 5.5, tallOf(nth, U(1, row), u4, u9));
 if (serving) {
 vec3 hR, hL; vec2 on; serveHands(post, bent.zw, hR, hL, on);
 vec3 pv = vec3(0.0, 0.95, 0.0), k = vec3(1.0 + 0.1 * stout, 1.0, 1.0 + 0.09 * stout) * tall;
 hR = rx(hR / k - vec3(0.0, bob, 0.0) - pv, lean) + pv; hL = rx(hL / k - vec3(0.0, bob, 0.0) - pv, lean) + pv;
 vec3 rR = vec3(0.285, 0.86 + 0.03 * carry, -0.07 + 0.15 * swing), rL = vec3(-0.285, 0.86 + 0.03 * build, -0.07 - 0.15 * swing);
 lowL = lowR = false;
 aR = armTo(mix(rR, hR, on.x) - toR, 1.0, false); aL = armTo(mix(rL, hL, on.y) - toL, -1.0, false);
 }
 bool implement = b == ${N.rammer} || b == ${N.pouch} || b == ${N.linstock} || b == ${N.charge}, handed = false;
 if (implement) {
 if (serving && b == ${N.pouch} && (post == 1 || post == 3)) p = post == 1 ? ry(p, 1.35) + vec3(-0.225, 0.93, 0.02) : p * 0.71 + vec3(0.04, 1.03, -0.2);
 else if (serving && toolAt(post, b, p, n)) handed = true;
 else { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 if (post == 1 && !handed) n = ry(n, 1.35);
 }
 float sw = 0.36;
 if (off) {
 aL = vec3(0.06 - swing * 0.15, 0.4, 0.0); lowL = lowR = true; twist = 0.0; toL = sL; toR = sR;
 if (run) { aR = vec3(2.05 + 0.12 * sin(ph * 6.2831853), 0.25, 0.0); sw = aR.x + aR.y - PI; } else aR = vec3(0.2, 1.25, 0.0);
 flash = 0.0;
 }
${Ur.hold} 
 if (gLed > 0.5 && gLed < 1.5) { lowL = false; aL = armTo(vec3(-0.42, 1.47, 0.05) - toL, -1.0, false); }
 else if (gLed > 1.5 && gLed < 2.5) { lowR = true; aR = armTo(vec3(0.34, 1.05, 0.12) - toR, 1.0, true); }
 if (wait.z >= 0.0 && !off) { vec4 sign_ = crossing(wait.z); aR = mix(aR, armTo(sign_.xyz - toR, 1.0, false), sign_.w * hot); lowR = false; }
 bool armL = b == ${N.upperArmL} || b == ${N.foreArmL}, armR = b == ${N.upperArmR} || b == ${N.foreArmR};
 if (armL || armR) {
 vec3 from = armL ? sL : sR, to = armL ? toL : toR, p0 = p, n0 = n; bool fore = b == ${N.foreArmL} || b == ${N.foreArmR};
 arm(p, n, fore, armL, from, to, armL ? aL : aR, armL ? lowL : lowR);
 if (turns) { arm(p0, n0, fore, armL, from, to, armL ? aL0 : aR0, armL ? lowL0 : lowR0); p = mix(p0, p, hd.z); n = normalize(mix(n0, n, hd.z) + 1e-5); }
 }
 if (b == ${N.torso}) { float turn = twist * smoothstep(0.96, 1.12, p.y); p = ry(p, turn); n = ry(n, turn); }
 if (b == ${N.musket} && off) {
 vec3 e = vec3(${M.elbowR[0]}, ${M.elbowR[1]}, 0.0), sh = vec3(${M.shoulderR[0]}, ${M.shoulderR[1]}, 0.0);
 vec3 hand = rx(rx(vec3(${M.elbowR[0]}, 0.83, -0.035) - e, aR.y) + e - sh, aR.x) + sh;
 p = rx(p, sw) + hand; n = rx(n, sw);
 } else if (b == ${N.musket}) {
 if (mp > 4.5 && mp < 5.5) { p *= 0.0; }
 else {
 bool fl = part > ${j.flash-.5} && part < ${j.flash+.5};
 if (fl) {
 vec3 q = (p - vec3(0.0, 1.5, -0.036)) / 0.08; float far_ = q.y * 0.5 + 0.5, torn = hash11(dot(sign(q.xz), vec2(3.7, 7.9)) + seed * 90.0);
 q.xz = r2(q.xz, seed * 40.0) * mix(0.022, 0.05 + 0.07 * torn, far_);
 p = vec3(0.0, 1.5, -0.036) + vec3(q.x, far_ * (0.24 + 0.26 * torn), q.z) * flash;
 }
 if (mq.z != 0.0) { p = ry(p, mq.z); n = ry(n, mq.z); }
 p = rz(rx(p, ma), mr) + mt; n = rz(rx(n, ma), mr);
 }
 }
 if (b == ${N.tails}) limb(p, n, vec3(0.0, 0.98, 0.1), 0.1 * swing + (run ? 0.25 : 0.0) - (0.98 - lean) * sit);
 if (b == ${N.head} && !goes && (gait < .5 || idle > .5) && distance(at, uEye) < 60.) {
 float pace = hash11(seed * 3.3);
 float look = sin(uTime * (.26 + .19 * pace) + seed * 40.);
 float turn = look * smoothstep(.76, .94, abs(look));
 vec3 neck = vec3(0., 1.47, 0.);
 turn *= 1. - .85 * hot;
 limbY(p, n, neck, turn * (.17 + .22 * idle));
 limb(p, n, neck, .009 * breath - .045 * abs(turn));
 }
 if (b == ${N.head} && st.x + st.z + after.y + abs(wait.x) + wait.y > 0.0) {
 vec3 neck = vec3(0.0, 1.47, 0.0); float else_ = (1.0 - st.z) * (1.0 - after.y);
 limb(p, n, neck, -0.55 * st.x - 0.2 * st.z - wait.y * else_); limbY(p, n, neck, st.y + (1.0 - st.z) * after.x + wait.x * else_);
 }
 if (b == ${N.head} && gAlone > 0.35 && goes) limbY(p, n, vec3(0., 1.47, 0.), (hash11(seed * 9.1) < 0.5 ? 1.0 : -1.0) * smoothstep(0.55, 0.85, sin(uTime * 0.5 + seed * 50.0)) * 1.1);
 if (b == ${N.head} && gLed > 0.5 && gLed < 1.5) limb(p, n, vec3(0., 1.47, 0.), -0.3);
 bool upper = implement && !handed || b == ${N.torso} || b == ${N.head} || b == ${N.tails} || (b >= ${N.upperArmL} && b <= ${N.musket});
 if (upper || b == ${N.root}) {
 if (upper) {
 if (waiting || carrying) limbZ(p,n,vec3(0.,.95,0.),list);
 if (b == ${N.torso} && p.y > 1.05) p.z *= 1.0 + 0.018 * breath * smoothstep(1.05, 1.3, p.y);
 p.y += 0.0035 * breath * smoothstep(1.0, 1.4, p.y);
 p = rx(p - vec3(0.0, 0.95, 0.0), -lean) + vec3(0.0, 0.95, 0.0); n = rx(n, -lean);
 }
 p.y += bob;
 p.x += shift * 0.25 * (p.y > 0.8 ? 1.0 : 0.0);
 }
 if (upper && st.x > 0.0) {
 vec3 o = vec3(0.0, 0.95, 0.0); float aside = st.x * 0.5 * (hash11(seed * 83.9) - 0.5), about = st.x * 0.7 * (hash11(seed * 91.3) - 0.5);
 p = ry(rz(p - o, aside), about) + o; n = ry(rz(n, aside), about);
 }
 if (!handed) p.x *= 1.0 + 0.1 * stout;
 if (upper || b == ${N.root}) p.z *= 1.0 + 0.09 * stout;
 if (!handed) p *= tall;
 p.z += 0.08 * sit;
 vec3 w = ry(p, yaw) + at;
 vN = ry(n, yaw);
 vW = w;
 vPart = part; vOpen = tint.x; vOwn = manOf(seed, part, tint);
 if (abs(tint.y - ${ne.toFixed(1)}) < 0.1) vOwn.rgb = waxed(vOwn.rgb, waxOf(u9.y));
 vRow = u2.w;
 vNap = vec4(position, float(b) + (tint.y > 4.5 ? floor(tint.y + 0.5) * 100.0 : 0.0));
 vFlash = flash;
 vTone = 0.9 + 0.2 * hash11(seed * 31.7);
 vWorn = marks; if (gLed > 0.5 && gLed < 1.5 && marks.w < 0.5) vWorn.w = 3.0;
 if (bare && uBare.z < 1.5 && marks.w < 9.5) vWorn.w += 10.0;
 if (vWorn.w > 9.5 && b == ${N.head}) vWorn.z = hash11(seed * 73.7); 
${Ur.hang} fadeOf(aSlot, at);
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,io=`
${eo}
${to}
${wi}
${Di({...N,belts:j.belts,steel:j.steel})}
${Xi}
${aa}${Da}
attribute float bone;
attribute float part;
attribute vec2 tint;
varying float vOpen;
varying vec4 vOwn;
attribute vec4 aSlot;
${$a}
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
 bool offside = team && mod(aSlot.y, 2.0) > 0.5, single = !team && riderless(U(8, row).zw, aSlot.y, U(4, row).z);
 if (offside || single) {
 if (reinEnd(b, part)) { p += POMMEL; b = ${N.body}; }
 else if (ofRider(b) || b == ${N.seat}) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 }
 if (b == 40) b = ${N.body};
 bool goes = (gait > 0.5 && gait < 3.5) || walking > 0.5;
 float g = walking > 0.5 && gait < 0.5 ? 1.0 : gait > 7.5 ? gPace : gait;
 float beta = g < 1.5 ? 0.62 : g < 2.5 ? 0.45 : g < 3.5 ? 0.3 : 0.6;
 float lift = g < 1.5 ? 0.12 : g < 2.5 ? 0.2 : 0.3;
 vec4 off = g < 1.5 ? vec4(0.25, 0.75, 0.0, 0.5) : g < 2.5 ? vec4(0.0, 0.5, 0.5, 0.0) : vec4(0.4, 0.52, 0.0, 0.12);
 float stride = max(u2.z, 0.8);
 float ph = ((gait > 0.5 && gait < 3.5 || gPace > 0.5 && gait > 7.5 ? gHome * u2.y : 0.0) + own) / stride + hash11(seed * 7.7) * (g > 2.5 ? 0.18 : 0.08);
 float d = beta * stride;
 float pitch = (goes && g > 2.5 ? 0.055 * sin(6.2831853 * (ph - 0.15)) : 0.0) + 0.1 * gFight * max(0.0, sin(uTime * (0.9 + 0.6 * hash11(seed * 23.3)) + seed * 40.0));
 float bob = goes ? (g > 2.5 ? 0.05 * sin(6.2831853 * (ph - 0.35)) : g > 1.5 ? 0.03 * abs(sin(6.2831853 * ph)) : 0.012 * sin(12.566 * ph)) : 0.0;
 float nod = goes ? (g < 1.5 ? 0.06 * sin(12.566 * ph) : g > 2.5 ? 0.09 * sin(6.2831853 * (ph + 0.1)) : 0.02 * sin(12.566 * ph)) : 0.04 * sin(uTime * 0.3 + seed * 20.0) - 0.03;
 if (single) nod -= (goes ? 0.08 : 0.24 + 0.2 * sin(uTime * 0.11 + seed * 31.0)) * (1.0 - gFight);
 vec3 piv = vec3(0.0, 1.25, 0.0);
 vec4 stood = U(9, row);
 float rest = goes || gFight > 0.0 ? 0.0 : settled(stood.x, stood.y, seed);
 vec2 slack = rest > 0.0 ? slackAt(seed, rest) : vec2(0.0), look = rest > 0.0 ? neckAt(seed, rest) : vec2(0.0);
 float over = (slack.x - slack.y) * ${ji.over.toFixed(3)} + 0.007 * rest * sin(uTime * 0.37 + seed * 50.0);
 if (rest > 0.0) nod = max(nod + look.x, -0.52);
 vec3 st = startled(at.xz, yaw, seed);
 nod += (0.12 - min(nod, 0.0) * 0.6) * st.x;
 if (b >= ${N.legFL} && b <= ${N.legHRlow} || b >= ${N.hoofFL} && b <= ${N.hoofHR}) {
 int leg = b >= ${N.hoofFL} ? b - ${N.hoofFL} : (b - ${N.legFL}) / 2;
 bool low = b < ${N.hoofFL} && ((b - ${N.legFL}) - leg * 2) == 1, hoof = b >= ${N.hoofFL};
 bool fore = leg < 2;
 float o = leg == 0 ? off.x : leg == 1 ? off.y : leg == 2 ? off.z : off.w;
 float s = fract(ph - o);
 vec2 f = goes ? foot(s, beta, d, lift) : vec2(0.0);
 vec4 set = rest > 0.0 ? hoofAt(leg, seed, rest, slack) : vec4(0.0);
 f += vec2(-set.x, set.z);
 float zr = fore ? ${E.fore.z.toFixed(3)} : ${E.hind.z.toFixed(3)}, top = fore ? ${E.fore.top.toFixed(3)} : ${E.hind.top.toFixed(3)}, knee = fore ? ${E.fore.knee.toFixed(3)} : ${E.hind.knee.toFixed(3)};
 float kz = zr + (fore ? ${E.fore.kneeBack.toFixed(3)} : ${E.hind.hockBack.toFixed(3)});
 vec3 P0 = vec3(0.0, top, zr), K0 = vec3(0.0, knee, kz), F0 = vec3(0.0, 0.0, zr - 0.02);
 vec3 P1 = rx(P0 - piv, pitch) + piv + vec3(0.0, bob - (leg == 2 ? slack.x : leg == 3 ? slack.y : 0.0) * ${ji.croup.toFixed(3)}, 0.0);
 float L1 = length(K0.yz - P0.yz), L2 = length(F0.yz - K0.yz);
 vec2 a = ik2(P1.yz, vec2(f.y, zr - 0.02 + f.x), L1, L2, !fore);
 float restU = atan(-(K0.z - P0.z), -(K0.y - P0.y)), restL = atan(-(F0.z - K0.z), -(F0.y - K0.y));
 float tu = a.x - restU, tl = a.y - restL;
 if (hoof) {
 float u = goes && s >= beta ? (s - beta) / (1.0 - beta) : 0.0;
 limb(p, n, vec3(0.0, ${E.fore.fetlock}, zr), -tl + (fore ? -1.0 : 0.6) * sin(PI * u) * 0.9 - set.w * (fore ? 0.95 : ${ji.toe.toFixed(2)}));
 }
 if (low || hoof) limb(p, n, K0, tl - tu);
 limb(p, n, P0, tu);
 p += P1 - P0;
 if (rest > 0.0) p.x += mix(set.y, over, clamp(p.y / top, 0.0, 1.0));
 } else {
 if (b == ${N.hhead}) limb(p, n, vec3(0.0, 1.8, -1.0), nod * 0.6);
 if (rest > 0.0 && b == ${N.hhead} && position.y > 1.9 && part > ${j.hide-.5} && part < ${j.hide+.5}) limb(p, n, vec3(0.0, 1.9, -1.03), 0.5 * rest * smoothstep(0.75, 0.95, sin(uTime * 0.83 + seed * 90.0 + step(0.0, position.x) * 2.1)));
 if (b == ${N.neck} || b == ${N.hhead}) {
 vec3 w0 = vec3(0.0, 1.36, -0.58); float k = b == ${N.hhead} ? 1.0 : mix(1.0, stSmooth(dot(position - w0, vec3(0.0, 1.19, -1.136)) / 0.75), rest);
 limb(p, n, w0, nod * k);
 if (look.y != 0.0) { p = ry(p - w0, look.y * k) + w0; n = ry(n, look.y * k); }
 }
 if (b == ${N.body} && rest > 0.0) p.y -= ${ji.croup.toFixed(3)} * smoothstep(-0.1, 0.6, position.z) * (slack.x * smoothstep(0.0, 0.2, -position.x) + slack.y * smoothstep(0.0, 0.2, position.x));
 if (b == ${N.tail} && rest > 0.0) { vec3 o = vec3(0.0, 1.36, 0.86); float a = whisk(seed, max(0.0, o.y - position.y), rest); p = rz(p - o, a) + o; n = rz(n, a); }
 if (b == ${N.tail}) limb(p, n, vec3(0.0, 1.36, 0.86), -0.35 * (g > 1.5 && goes ? 1.0 : 0.2) + 0.08 * sin(uTime * 0.8 + seed * 9.0));
 float charge = goes && g > 2.5 && gHome > 0.0 && gFight < 0.5 ? 1.0 : 0.0, ua = 0.3 + charge, fa = 0.9 + charge * 0.4, wa = charge > 0.5 ? -1.4 : -0.1, twist = 0.0;
 if (gFight > 0.0) {
 float c = fract(uTime / (2.3 + 1.5 * hash11(seed * 41.3)) + hash11(seed * 59.9)), up = smoothstep(0.0, 0.3, c) * (1.0 - smoothstep(0.36, 0.46, c)), cut = smoothstep(0.36, 0.46, c) * (1.0 - smoothstep(0.55, 0.85, c));
 vec3 to = U(6, row).z > 7.5 ? vec3(0.95 + 0.4 * cut - 0.3 * up, 1.4 - 1.0 * cut + 0.5 * up, -1.45) : vec3(1.35 + 1.3 * up - 0.3 * cut, 0.8 - 0.55 * cut, -0.35 + 1.3 * up - 1.5 * cut);
 ua = mix(ua, to.x, gFight); fa = mix(fa, to.y, gFight); wa = mix(wa, to.z, gFight); twist = gFight * (0.75 - 0.25 * up + 0.2 * cut);
 }
 vec4 man = rest > 0.0 && b != ${N.body} ? riderAt(seed, rest) : vec4(0.0);
 vec2 after = b == ${N.torso} || b == ${N.head} ? seesOff(at.xz, yaw, seed) * (1.0 - charge) * (1.0 - gFight) : vec2(0.0);
 man.x *= 1.0 - after.y;
 if (U(6, row).z > 7.5) man.z = 0.0;
 ua = mix(ua, 0.05, man.z); fa = mix(fa, 0.62, man.z); wa = mix(wa, 0.34, man.z);
 if (b == ${N.foreArmR}) limb(p, n, vec3(0.22, 1.88, 0.05), fa);
 if (b == ${N.upperArmR} || b == ${N.foreArmR}) limb(p, n, vec3(0.2, 2.15, 0.05), ua);
 if (b == ${N.foreArmL}) limb(p, n, vec3(-0.22, 1.88, 0.05), mix(1.25 + charge * 0.2, 0.45, man.w));
 if (b == ${N.upperArmL} || b == ${N.foreArmL}) limb(p, n, vec3(-0.2, 2.15, 0.05), mix(0.12 + charge * 0.3, 1.0 + 0.12 * sin(uTime * 7.0), man.w));
 if (b == ${N.musket}) {
 vec3 e = vec3(0.22, 1.88, 0.05), sh = vec3(0.2, 2.15, 0.05), t = rx(rx(vec3(0.225, 1.6, 0.03) - e, fa) + e - sh, ua) + sh;
 p = rx(rz(p, -0.15 * man.z), wa) + t; n = rx(rz(n, -0.15 * man.z), wa);
 }
 if (b == ${N.torso} || b == ${N.head} || (b >= ${N.upperArmL} && b <= ${N.musket})) {
 if (twist > 0.0) { vec3 o = vec3(0.0, 0.0, 0.05); float a = b == ${N.head} ? twist * 1.25 : b == ${N.upperArmL} || b == ${N.foreArmL} ? twist * 0.5 : twist; p = ry(p - o, a) + o; n = ry(n, a); }
 if (rest > 0.0) {
 vec3 o = vec3(0.0, 0.0, 0.05); float a = man.x * 0.25;
 if (b == ${N.head}) { limb(p, n, vec3(0.0, 2.2, 0.05), -0.6 * man.y); a = man.x; }
 p = ry(p - o, a) + o; n = ry(n, a);
 }
 if (b == ${N.head} && st.x + st.z + after.y > 0.0) { vec3 o = vec3(0.0, 0.0, 0.05); limb(p, n, vec3(0.0, 2.2, 0.05), -0.4 * st.x - 0.18 * st.z); float a = st.y + (1.0 - st.z) * after.x; p = ry(p - o, a) + o; n = ry(n, a); }
 float bent = -0.16 * charge + man.y - 0.42 * st.x;
 p = rx(p - vec3(0.0, 1.7, 0.05), bent) + vec3(0.0, 1.7, 0.05); n = rx(n, bent);
 }
 p = rx(p - piv, pitch) + piv; n = rx(n, pitch);
 p.y += bob; p.x += over;
 }
 vec3 w = ry(p, yaw) + at;
 vN = ry(n, yaw);
 vW = w;
 vPart = part; vOpen = tint.x; vOwn = b == ${N.head} || (part > ${j.skin-.5} && part < ${j.skin+.5}) ? manOf(seed, part, tint) : hideOf(seed, part, tint);
 vRow = u2.w;
 vNap = b == ${N.torso} || b == ${N.head} || b >= ${N.upperArmL} && b <= ${N.foreArmR} ? vec4(position - vec3(0.0, 0.76, 0.05), float(b)) : vec4(position, float(b));
 vFlash = 0.0;
 vTone = 0.85 + 0.3 * hash11(seed * 31.7);
 vWorn = marks; if (marks.w > 9.5 && b == ${N.head}) vWorn.z = hash11(seed * 73.7);
 fadeOf(aSlot, at);
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,ao=`
${eo}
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
 if (part > ${j.flash-.5} && part < ${j.flash+.5}) {
 vec3 m = vec3(0.0, ${A.axis.toFixed(2)}, ${A.flash.toFixed(2)}), q = (p - m) / vec3(0.35, 0.35, 0.9); float ahead = -q.z, torn = hash11(dot(sign(q.xy), vec2(3.7, 7.9)) + aSlot.z * 90.0);
 q.xy = r2(q.xy, aSlot.z * 40.0) * mix(0.07, 0.24 + 0.3 * torn, ahead);
 p = m + vec3(q.xy, -ahead * (1.0 + 0.7 * torn)) * flash;
 }
 float dir = U(4, row).w > 0.5 ? -1.0 : 1.0, went = (u2.x > 0.5 && u2.x < 3.5 ? u2.y : 0.0) + own;
 bool low = b == ${N.lwheel};
 if (low || b == ${N.wheel}) {
 float r = low ? ${A.low.toFixed(3)} : ${A.wheel.toFixed(3)}, a = ((low ? 0.0 : back) - dir * went) / r;
 vec3 c = vec3(0.0, r, low ? ${se.toFixed(2)} : 0.0);
 p = rx(p - c, a) + c; n = rx(n, a);
 }
 if (position.z < 4.5) {
 p.z += back;
 } else {
 yaw -= gAim; 
 const float axle = ${se.toFixed(2)}, track = ${A.track.toFixed(3)};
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
 vOwn = b == ${N.barrel} && part > ${j.metal-.5} && part < ${j.metal+.5} ? vec4(0.62, 0.44, 0.2, 0.75) : vec4(0.0);
 vRow = u2.w;
 vNap = vec4(position, float(b));
 vFlash = flash;
 vTone = 1.0; vWorn = vec4(0.0);
 vFade = 0.0; vFadeMode = 0.0;
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,oo=`
${eo}
${no}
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
${Oi({...N,belts:j.belts,steel:j.steel},E)}
void outOfRanks(inout vec3 p, inout vec3 n, int b, float seed, float gone, float much) {
 float ph = -gone * 5.4 + seed * 20.0, h = hash11(seed * 7.7);
 bool legL = b == ${N.thighL} || b == ${N.shinL} || b == ${N.footL}, legR = b == ${N.thighR} || b == ${N.shinR} || b == ${N.footR};
 if (legL || legR) {
 float x = legL ? -1.0 : 1.0, s = sin(ph + (legL ? 0.0 : PI)), c = cos(ph + (legL ? 0.0 : PI)), drag = (x > 0.0) == (h > 0.5) ? 0.55 : 1.0;
 if (b != ${N.thighL} && b != ${N.thighR}) limb(p, n, vec3(x * ${M.kneeR[0]}, ${M.kneeR[1]}, 0.0), -(0.22 + 0.55 * drag * max(0.0, c)) * much);
 limb(p, n, vec3(x * ${M.hipR[0]}, ${M.hipR[1]}, 0.0), (0.12 + 0.34 * drag * s) * much);
 p.y -= 0.02 * much;
 return;
 }
 if (b == ${N.musket}) {
 p = vec3(0.25 + p.x, p.y, p.z - 0.46 - 0.16 * sin(ph)); return;
 }
 if (b == ${N.upperArmR} || b == ${N.foreArmR}) {
 if (b == ${N.foreArmR}) limb(p, n, vec3(${M.elbowR[0]}, ${M.elbowR[1]}, 0.0), (1.2 + 0.12 * sin(ph)) * much);
 limb(p, n, vec3(${M.shoulderR[0]}, ${M.shoulderR[1]}, 0.0), (0.42 + 0.25 * sin(ph)) * much);
 } else if (b == ${N.upperArmL} || b == ${N.foreArmL}) {
 if (b == ${N.foreArmL}) { limbZ(p, n, vec3(${M.elbowL[0]}, ${M.elbowL[1]}, 0.0), (0.95 + 0.5 * h) * much); limb(p, n, vec3(${M.elbowL[0]}, ${M.elbowL[1]}, 0.0), 0.75 * much); }
 limb(p, n, vec3(${M.shoulderL[0]}, ${M.shoulderL[1]}, 0.0), 0.12 * much);
 } else if (b == ${N.head}) limb(p, n, vec3(0.0, ${M.neck[1]}, 0.0), -(0.2 + 0.25 * h) * much);
 float lean = (0.36 + 0.24 * h + 0.05 * sin(ph)) * much * (b == ${N.body} ? smoothstep(0.82, 1.06, p.y) : 1.0);
 limb(p, n, vec3(0.0, ${M.waist[1]}, 0.0), -lean); limbZ(p, n, vec3(0.0, ${M.waist[1]}, 0.0), 0.05 * sin(ph) * much);
}
void main() {
 if (worn < -0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } 
 float age = uTime - aBody.w;
 float outOf = 0.0, outTo = 0.0, onFeet = 0.0;
 if (aWho.w < 0.5) { float o = floor(aWho.y * 0.5), a = floor(o / 100.0) * 0.09817477; outOf = 0.1 * (o - 100.0 * floor(o / 100.0)); outTo = atan(-cos(a), sin(a)); }
 if (age < -outOf / ${ai.pace}) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 int b = int(bone + 0.5);
 vec3 n = normal, p = shaven(position, n, tint.y, aWho.z);
 float wax = step(0.21, aWho.w) * step(aWho.w, 0.5);
 if (abs(tint.y - ${ne.toFixed(1)}) < 0.1 && !moustached(aWho.z, (aWho.w - 0.22 * wax) * 5.0)) p -= n * 0.05;
 float seed = aWho.z, k = clamp(age / 0.75, 0.0, 1.0);
 float fall = k * k, air = 0.0;
 if (aWho.w > 0.5) {
 if (!downed(p, n, b, part, position, seed, age, aWho.w, mod(aWho.y, 2.0), air)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 if (b == 40 || reinEnd(b, part)) b = ${N.body};
 } else {
 if (outOf > 0.0 && k < 1.0) { onFeet = 1.0 - fall; outOfRanks(p, n, b, seed, -${ai.pace} * min(age, 0.0), onFeet); }
 if (b == ${N.pouch} || b == ${N.charge} || b == ${N.linstock}) { gl_Position = vec4(2.,2.,2.,1.); return; }
 if (b == ${N.rammer}) { p = vec3(-.43+p.x, .045-p.z, p.y-.65); n = vec3(n.x,-n.z,n.y); }
 else if (part > ${j.flash-.5} && part < ${j.flash+.5}) p *= 0.0;
 else if (b == ${N.musket}) {
 float dir = mod(aWho.y, 2.0) > 0.5 ? -1.0 : 1.0; float slip = .09 + .16*hash11(seed*14.);
 vec3 staff = p, staffN = n;
 p = vec3(.53, .024, 0.) + ry(vec3(p.x, p.z*.4, dir * (p.y - .25)), -dir*slip);
 n = ry(vec3(n.x, n.z, n.y), -dir*slip);
 if (onFeet > 0.0) { p = mix(p, staff, onFeet); n = normalize(mix(n, staffN, onFeet) + 1e-4); }
 }
 else {
 bool prone = mod(aWho.y, 2.0) > .5;
 float side = hash11(seed*7.1) < .5 ? -1. : 1.;
 float give = .38 + .32*hash11(seed*3.3);
 bool legL = b == ${N.thighL} || b == ${N.shinL} || b == ${N.footL};
 bool legR = b == ${N.thighR} || b == ${N.shinR} || b == ${N.footR};
 bool armL = b == ${N.upperArmL} || b == ${N.foreArmL};
 bool armR = b == ${N.upperArmR} || b == ${N.foreArmR};
 if (legL || legR) {
 float signX = legL ? -1. : 1.;
 float bend = (signX == side ? give : .09)*fall;
 vec3 hip = vec3(signX*${M.hipR[0]}, ${M.hipR[1]},0.);
 vec3 knee = vec3(hip.x, ${M.kneeR[1]},0.);
 if (b == ${N.footL} || b == ${N.footR})
 limbY(p,n,vec3(hip.x,${M.ankleR[1]},0.),signX*(prone ? 1.13 : .56)*fall);
 if (b != ${N.thighL} && b != ${N.thighR}) {
 limb(p,n,knee,prone ? 0. : -1.96*bend);
 limbZ(p,n,knee,-signX*bend*(prone ? 1.65 : .75));
 }
 limb(p,n,hip,prone ? 0. : bend);
 limbZ(p,n,hip,signX*(.07*fall + bend*(prone ? 1.19 : .62)));
 } else if (armL || armR) {
 float signX = armL ? -1. : 1.;
 if (b == ${N.foreArmL} || b == ${N.foreArmR}) {
 vec3 elbow = vec3(signX*${M.elbowR[0]},${M.elbowR[1]},0.);
 limbZ(p,n,elbow,signX*(signX == side ? .82 : -.35)*fall);
 }
 vec3 shoulder = vec3(signX*${M.shoulderR[0]},${M.shoulderR[1]},0.);
 limbZ(p,n,shoulder,signX*(signX == side ? give : .49)*fall);
 } else if (b == ${N.head}) {
 limbY(p,n,vec3(0.,${M.neck[1]},0.),-side*(prone ? 1.19 : .77)*fall);
 }
 float lie = (prone ? -1. : 1.) * 1.5707963 * fall;
 float support = mix(.051,prone ? .12 : .15,smoothstep(.13,.96,p.y));
 if (armL || armR) support = mix(.065,support,smoothstep(.88,1.41,position.y));
 p = rx(p,lie); n = rx(n,lie);
 p.y += support*fall;
 }
 }
 float build = hash11(seed * 23.7);
 p *= aWho.w > .5 ? 0.95 + 0.09 * build : statureOf(-1.0, seed, vec4(1.0), vec4(1.0), false, ${sr(nr.privates).toFixed(3)});
 vec3 w = ry(p, outOf > 0.0 ? mixA(outTo, aBody.z, smoothstep(-0.5, 0.75, age)) : aBody.z);
 vec2 stood = aBody.xy;
 if (age < 0.0) stood += vec2(-sin(outTo), cos(outTo)) * -age * ${ai.pace} + vec2(cos(outTo), sin(outTo)) * 0.09 * sin(age * 1.9 + seed * 40.0) * min(1.0, -age);
 if (air > 0.0) { float o = floor(aWho.y * 0.5), a = floor(o / 100.0) * 0.09817477; w.xz += vec2(cos(a), sin(a)) * (o - 100.0 * floor(o / 100.0)) * 0.1 * air; }
 if (aWho.w > 0.5) w.y += ground(aBody.xy + w.xz) - ground(aBody.xy);
 vec2 xz = stood + w.xz;
 vec2 contact = aWho.w > .5 ? aBody.xy : mix(stood, xz, fall);
 w = vec3(xz.x, ground(contact) + w.y, xz.y);
 vN = ry(n, aBody.z);
 vW = w;
 vPart = part; vOpen = tint.x; vOwn = aWho.w < 0.5 || b == ${N.head} || (part > ${j.skin-.5} && part < ${j.skin+.5}) ? manOf(seed, part, tint) : hideOf(seed, part, tint);
 if (abs(tint.y - ${ne.toFixed(1)}) < 0.1) vOwn.rgb = waxed(vOwn.rgb, wax);
 vRow = aWho.x;
 vNap = vec4(position, float(b) + (tint.y > 4.5 ? floor(tint.y + 0.5) * 100.0 : 0.0));
 vFlash = 0.0;
 vTone = 0.82 + 0.15 * hash11(seed * 31.7);
 vWorn = vec4(marksOf(seed, 0.5).xyz, 0.0);
 vFade = 0.0; vFadeMode = 0.0;
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,so=`
uniform sampler2D uPalette;
uniform vec4 uRoad;
varying vec4 vWorn;
${xr}uniform vec3 uSun;
uniform vec3 uSunColour;
uniform vec3 uSky;
uniform vec3 uGround;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
${b}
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
${Wr.own}${re(N,j)}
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
 if (vNap.w > ${N.barrel-.5} && vNap.w < ${N.wheel+.5} && vPart > ${j.steel-.5} && vPart < ${j.steel+.5}) base *= 0.55;
 base *= vTone;
 vec3 n = normalize(vN);
${w(N,j)}${Cr(N,j)}${Wr.dye} float sun = max(dot(n, uSun), 0.0);
 vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5);
 float open = 0.3 + 0.7 * vOpen, d = length(vW - uEye);
 vec3 v = (uEye - vW) / max(d, 1e-3), light = uSunColour * sunShadow(vW + vN * 0.08) * sunlit(vW.xz);
 vec3 col = base * (amb * 1.12 * open + light * sun * 0.95 * (0.55 + 0.45 * vOpen) + edgeLight(n, vW) * sunlit(vW.xz));
 float near = 1.0 - smoothstep(45.0, 90.0, d);
 if (near > 0.0) {
 int part = int(vPart + 0.5);
 float h = max(dot(n, normalize(v + uSun)), 0.0), edge = pow(1.0 - max(dot(n, v), 0.0), 4.0);
 bool worsted = part == ${j.epaulettes} && vNap.w < 100.0;
 if (brass > 0.01 || vOwn.w < 0.9 && (part == ${j.steel} || part == ${j.metal} || part == ${j.armour} || worsted)) {
 vec3 r = reflect(-v, n);
 vec3 sky = mix(uGround * 0.4, uSky * (0.85 + 0.6 * max(r.y, 0.0)), smoothstep(-0.12, 0.22, r.y));
 vec3 bright = base * (0.25 * amb + 1.15 * sky) * open + light * (pow(h, 60.0) * (0.35 + base) * 1.4 + 0.25 * sun * base);
 col = mix(col, bright, (worsted ? 0.35 : brass > 0.01 ? 0.85 * brass : part == ${j.steel} && vNap.w > ${N.barrel-.5} && vNap.w < ${N.wheel+.5} ? 0.4 : 0.85) * near); 
 } else {
 bool hide = vOwn.w > 0.5, leather = part == ${j.boots} && !hide;
 col += near * open * (light * (hide ? 0.13 * pow(h, 18.0) : leather ? 0.2 * pow(h, 34.0) : 0.0) + uSky * edge * (hide ? 0.12 : leather ? 0.14 : 0.07));
 col += wet * open * (light * pow(h, 120.0) * 0.9 + uSky * 0.35 * smoothstep(0.35, 0.9, reflect(-v, n).y));
 }
 }
 if (vPart > ${j.flash-.5} && vPart < ${j.flash+.5}) {
#ifdef NAP_GUN
 float along = clamp((${A.flash.toFixed(2)} - vNap.z) / 0.9, 0.0, 1.0), grain = 5.0;
#else
 float along = clamp((vNap.y - 1.42) / 0.16, 0.0, 1.0), grain = 26.0;
#endif
 if (bayer4(gl_FragCoord.xy) > (1.25 - 1.15 * along) * (0.35 + 1.1 * npNoise(vW * grain))) discard;
 col = mix(vec3(1.0, 0.92, 0.72) * 2.0, vec3(1.0, 0.5, 0.16) * 1.5, smoothstep(0.1, 0.8, along));
 }
${Wr.glow} col = inAir(col, vW, d);
 gl_FragColor = vec4(col, 1.0);
}`,co=`
${eo}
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
}`,lo=`
${eo}
${ki}
attribute vec4 aBody;
attribute vec4 aWho;
varying vec2 vUv;
varying vec3 vW;
void main() {
 vec2 p; float age = uTime - aBody.w;
 if (age < 0.35 || !lain(position, aWho, age, p)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 vec2 xz = aBody.xy + r2(p, aBody.z);
 vUv = position.xy;
 vW = vec3(xz.x, ground(xz) + 0.04, xz.y);
 gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
}`,uo=`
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
}`,fo=`
${eo}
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
 size *= kind < 0.5 ? statureOf(aSlot.y, aSlot.z, U(1, row), U(4, row), U(6, row).y > 5.5, tallOf(aSlot.y, U(1, row), U(4, row), U(9, row))) : 0.95 + 0.09 * hash11(aSlot.z * 23.7);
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
 vFlash = u2.x > 3.5 && u2.x < 4.5 && gBack < 1.5 ? smoothstep(1.2, 1.24, tau) * (1.0 - smoothstep(1.24, 1.5, tau)) : 0.0;
 vTone = 0.88 + 0.24 * hash11(aSlot.z * 31.7);
 vCoat = coatOf(aSlot.z).rgb * 0.7;
 vUv = position.xy; vKind = kind; vRow = u2.w; vW = p;
 gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`,po=`
uniform sampler2D uPalette;
uniform vec4 uRoad;
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
${b}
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
}`,mo=`
${eo}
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
}`,ho=`
uniform sampler2D uPalette;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround;
${b}
varying vec3 vLocal;
varying vec4 vDims;
varying float vRowId;
varying vec3 vW;
varying vec3 vN;
varying vec3 vNl;
float h1(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
void main() {
 vec4 pc = texelFetch(uPalette, ivec2(${j.coat}, int(vRowId + 0.5)), 0);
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
}`,go=e=>{let t=parseInt(e.slice(1),16);return[t>>16&255,t>>8&255,t&255]},_o=class{capacity;group=new _;units=[];poses=[];lines=[];data;tex;crews=(()=>{let{data:e,width:t,height:n}=Mt(),r=new g(e,t,n,u,a);return r.needsUpdate=!0,r})();noHouses=(()=>{let e=new g(new Float32Array(4),1,1,u,a);return e.needsUpdate=!0,e})();emptyAir;pal;palTex;buckets=new Map;lodOf=[];shown=[];alive=[];around=null;aroundRow=new Float64Array;aroundPerFrame=4;given=[];dist=[];order=[];splitRows=[];fill=new Map;byDistance=(e,t)=>this.dist[e]-this.dist[t]||e-t;materials;fallenMaterial;flagMaterial;spriteGeometry;blobMaterial;lainMaterial;lain;blockMesh;blockRows;dirty=!0;fallen=[];cells=new Map;fallenBuckets=new Map;fallenKey=``;uniforms;drawn={hero:0,near:0,mid:0,far:0,blocks:0,fallen:0};budget={hero:450,near:1600,mid:6e3,far:16e4};drawnStatic={near:0,mid:0,far:0};drawnSplit={hero:0,near:0,mid:0,far:0};hadSplit=!1;sRow=new Int32Array;sNum=new Int32Array;sKind=new Int8Array;sDist=new Float32Array;xz=new Float64Array(2);ways=new fe;setWays(e){this.uniforms.uWays.value.dispose(),this.ways=e,this.uniforms.uWays.value=e.texture()}bins=new Uint32Array(Math.ceil(Za*2)+1);constructor(n,c,f=512,_=64){this.capacity=f,this.data=new Float32Array(f*Ba*4),this.tex=new g(this.data,Ba,f,u,a),this.tex.needsUpdate=!0,this.pal=new Uint8Array(21*_*4),this.palTex=new g(this.pal,21,_,u,d),this.palTex.needsUpdate=!0,this.uniforms={uUnits:{value:this.tex},uCrew:{value:this.crews},uAround:{value:this.noHouses},uPosts:{value:this.posts.texture},uWoods:{value:this.noHouses},uWoodsAt:{value:new t},uWoodsEye:{value:new o},uWays:{value:this.ways.texture()},uHeight:{value:n},uHRect:{value:c},uCurve:{value:0},uTime:{value:0},uRoad:{value:new t(...hr.dust)},uBare:{value:new t(0,0,0,0)},uShade:{value:null},uShadeOn:{value:0},uPalette:{value:this.palTex},uSun:{value:new m(.6,.4,.5).normalize()},uSunColour:{value:new l(1,.93,.82)},uSky:{value:new l(.62,.68,.78)},uGround:{value:new l(.36,.32,.25)},uSkyHour:{value:new l},uGroundHour:{value:new l},uFog:{value:new l(.72,.75,.78)},uFogDensity:{value:22e-5},uEye:{value:new m},uLod:{value:new m},uCuts:{value:new t(0,Ja,0,Ya)},uSize:{value:.55},uCloths:{value:ri()},uAway:{value:new m},uPass:{value:Array.from({length:Zi.count},()=>new t)},uPassWay:{value:Array.from({length:Zi.count},()=>new m)},uDown:{value:Array.from({length:ea.count},()=>new m(0,0,-1))},uOpacity:{value:.32},uView:{value:new t(800,0,0,0)},...y()},this.emptyAir=this.uniforms.uPool.value;let v=(e,t={})=>new s({defines:t,vertexShader:e,fragmentShader:so,uniforms:this.uniforms,side:2});this.materials={foot:v(ro),horse:v(io,{NAP_HORSE:``}),gun:v(ao,{NAP_GUN:``}),sprite:new s({vertexShader:fo,fragmentShader:po,uniforms:this.uniforms,side:2,alphaToCoverage:!0})},this.fallenMaterial=v(oo,{NAP_HORSE:``}),this.flagMaterial=v(ro,{COLOURS:``}),this.spriteGeometry=new r,this.spriteGeometry.setAttribute(`position`,new h([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3)),this.spriteGeometry.setIndex([0,1,2,0,2,3]),this.blobMaterial=new s({vertexShader:co,fragmentShader:uo,uniforms:this.uniforms,transparent:!0,depthWrite:!1}),this.lainMaterial=new s({vertexShader:lo,fragmentShader:uo,uniforms:this.uniforms,transparent:!0,depthWrite:!1,side:2}),this.lain=new p(new r,this.lainMaterial),this.lain.geometry.setAttribute(`position`,new h([0,1].flatMap(e=>[-1,-1,e,1,-1,e,1,1,e,-1,1,e]),3)),this.lain.geometry.setIndex([0,2,1,0,3,2,4,6,5,4,7,6]),this.lain.geometry.instanceCount=0,this.lain.frustumCulled=!1,this.lain.renderOrder=-1,this.lain.visible=!1,this.group.add(this.lain);let b=new i(1,1,1),x=new r;x.setAttribute(`position`,b.getAttribute(`position`)),x.setAttribute(`normal`,b.getAttribute(`normal`)),x.setIndex(b.getIndex()),b.dispose(),this.blockRows=new e(new Float32Array(f),1),x.setAttribute(`aRow`,this.blockRows),x.instanceCount=0,this.blockMesh=new p(x,new s({vertexShader:mo,fragmentShader:ho,uniforms:this.uniforms,side:2})),this.blockMesh.frustumCulled=!1,this.group.add(this.blockMesh)}warmables(){let t=new _,n=(n,i,a)=>{let o=new r;o.setAttribute(`position`,new h([0,0,0,0,0,0,0,0,0],3)),a&&o.setAttribute(`normal`,new h([0,1,0,0,1,0,0,1,0],3));for(let t of i)o.setAttribute(t,new e(new Float32Array(4),4));o.instanceCount=0;let s=new p(o,n);s.frustumCulled=!1,t.add(s)};for(let[e,t]of Object.entries(this.materials))n(t,[`aSlot`],e!==`sprite`);return n(this.blobMaterial,[`aSlot`],!1),n(this.fallenMaterial,[`aBody`,`aWho`],!0),n(this.flagMaterial,[`aSlot`],!0),n(this.lainMaterial,[`aBody`,`aWho`],!1),t}palette(e,t){for(let[n,r]of Object.entries(j)){let i=t[n],a=(e*21+r)*4,o=x[n]??`#6f6b64`;if(i){let[e,t,n]=go(i);this.pal.set([e,t,n,255],a)}else{let[e,t,n]=go(o);this.pal.set([e,t,n,128],a)}}this.palTex.needsUpdate=!0}add(e){let t=this.units.length;if(t>=this.capacity)throw Error(`crowd: no room for another unit`);e.colours?.length&&!this.units.some(e=>e.colours?.length)&&(this.uniforms.uCloths.value.dispose(),this.uniforms.uCloths.value=ni()),this.units.push(e),this.lines.push({...e,crewPerGun:e.crewPerGun??8});let n=-1;if(e.kind===`foot`&&e.crewPerGun)for(n=t-1;n>=0&&this.units[n].kind!==`gun`;)n--;return this.gunsOf.push(n),this.poses.push({x:0,z:0,yaw:0,form:`line`,gait:`halt`,odometer:0,alive:1}),this.lodOf.push(3),this.shown.push(!0),this.alive.push(e.men),this.dist.push(0),this.dirty=!0,t}set(e,t){this.poses[e]=t}pose(e){return this.poses[e]}lodFrom=null;take(e){this.uniforms.uBare.value.set(e?.row??0,e?.man??0,e?O[e.what]:0,+!!e)}setFallen(e){this.given=e;let t=this.around,n=this.fallen=t?e.map(e=>{let n=t.lying(e);return n?{...e,...n}:e}):e;this.cells.clear(),n.forEach((e,t)=>{let n=bo(e.x,e.z),r=this.cells.get(n);r||this.cells.set(n,r=[]),r.push(t)}),this.fallenKey=``}model(e){let t=ae(e.cut??P);return e.team?`team:${e.headgear}`:e.kind===`gun`?`gun:${e.calibre??`heavy`}`:e.kind===`horse`?`horse:${e.headgear}:${+!!e.cuirass}:${+!!e.lance}:${t}`:`foot:${e.headgear}:${t}:${+!!e.crewPerGun}${+!!e.pike}`}geometryOf(e,t,n=!1){let r=t===-1?`hero`:t===0?`near`:`far`,i=e.cut??P;return n?ee(r,e.headgear,{cut:i}):e.team?T(r,e.headgear):e.kind===`gun`?k(e.calibre??`heavy`,t===1):e.kind===`horse`?Pa(te(r,e.headgear,{cuirass:e.cuirass,lance:e.lance,cut:i}),r):le(r,e.headgear,{cut:i,crew:!!e.crewPerGun,pike:e.pike})}bucket(t,i,a,o=!1){let s=i===2?o?`sprite|d`:`sprite`:`${t}|${i}${o?`|d`:``}`,c=this.buckets.get(s);if(c)return c;let l=i===2?`sprite`:a.kind===`gun`?`gun`:a.kind===`horse`?`horse`:`foot`,u=l===`sprite`?this.spriteGeometry.clone():t.startsWith(Ra)?Br(t===Ra?`mark`:i===-1?`hero`:i===0?`near`:`far`,a.headgear,i===1?P:a.cut??P):this.geometryOf(a,i,t.startsWith(`officer:`)),d=new e(new Float32Array(4096),4);d.setUsage(n),u.setAttribute(`aSlot`,d),u.instanceCount=0;let f=new p(u,t.startsWith(Ra)?this.flagMaterial:this.materials[l]);if(f.frustumCulled=!1,this.group.add(f),c={key:s,model:l,lod:i,dyn:o,geometry:u,slots:d,mesh:f},l===`foot`||l===`horse`){let t=new r;t.setAttribute(`position`,new h([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),t.setIndex([0,2,1,0,3,2]);let n=new e(new Float32Array(4096),4);t.setAttribute(`aSlot`,n),t.instanceCount=0;let i=new p(t,this.blobMaterial);i.frustumCulled=!1,i.renderOrder=-1,this.group.add(i),c.blob=i,c.blobSlots=n}return this.buckets.set(s,c),c}fallenBucket(t,r,i){let a=`${t}|${i}`,o=this.fallenBuckets.get(a);if(o)return o;let s=this.geometryOf(r,i),c=new e(new Float32Array(1024),4),l=new e(new Float32Array(1024),4);c.setUsage(n),l.setUsage(n),s.setAttribute(`aBody`,c),s.setAttribute(`aWho`,l),s.instanceCount=0;let u=new p(s,this.fallenMaterial);return u.frustumCulled=!1,this.group.add(u),o={key:a,geometry:s,body:c,who:l,mesh:u},this.fallenBuckets.set(a,o),o}groundAt(e,t){let n=this.uniforms.uHeight.value,r=this.uniforms.uHRect.value,i=n?.image,a=this.uniforms.uCurve.value*(e*e+t*t);if(!i?.data||!i.width)return-a;let o=i.width,s=i.height,c=i.data,l=Math.min(Math.max((e-r.x)/r.z,0),o-1.001),u=Math.min(Math.max((t-r.y)/r.w,0),s-1.001),d=Math.floor(l),f=Math.floor(u),p=l-d,m=u-f,h=f*o+d,g=c[h],_=c[h+1],v=c[h+o],y=c[h+o+1];return(p+m<1?g+(_-g)*p+(v-g)*m:y+(v-y)*(1-p)+(_-y)*(1-m))-a}deckAt=ja;manAt(e,t,n){this.deckAt=ja;let r=this.serving(e,t);if(r)return n[0]=r.x,n[1]=r.z,!0;let i=this.units[e],a=this.poses[e],o=this.alive[e],s=this.lines[e],c=Math.fround(t<0?To(e,7001+(-1-t)):wo(i,e,t)),l=a.colours?.z??0,u=-1-t>=(i.officers??0)?0:Be(i.colours),d=e=>t<0?dn(e,-1-t,Ia(i),o,s,l):Ht(e,t,c,o,s),f=a.post?this.atPost(e,!1,t,c):d(a.form);if(!f||f.z>5e4)return!1;let p=Math.fround(on(a.loose??0,a.scatter??0,a.leave,a.last)),{loose:m,scatter:h,leave:g,last:_}=sn(p),v=this.uniforms.uTime.value,y=(n,r)=>p!==0&&n!==`posts`?Ut(n,t<0?0:t,o,c,ka[n]>3.5?0:e,r.x,m,h,v):So,b=a.way===void 0?void 0:this.ways.lines[a.way],x=y(a.form,f),S=b&&a.on?pe(b,a.s,i,a.form,t,{x:f.x+x.x,z:f.z+x.z},a.turned):null;S&&!(a.formTo&&(a.blend??0)>0)&&(this.deckAt=S.y);let C=Math.cos(a.yaw),w=Math.sin(a.yaw),T=We(a.form,a.flip&&t>=0&&!a.post?un(a.form,t,f.x,s):f.x,f.z,o,s,S?0:u,l),ee=C*x.x-w*x.z,te=w*x.x+C*x.z,E=S?za:this.torn(e,a.form,T,f.z,c),ne=T+E.x,D=f.z+E.z,O=a.formTo?a.blend??0:0,k=a.gate&&!a.formTo&&!S?rn(a.gate,a.form,o,s,ne,D,c,i.kind===`horse`):null,A=this.around?this.aroundRow[e*2]:0,re=this.around?this.aroundRow[e*2+1]:0,j=A>0&&!S?this.around.back(A,De(a.form),ne,D):0,ie=ne+x.x+(k?k.x*k.gone:0),M=D+x.z+j+(k?k.z*k.gone:0),ae=a.bout&&!a.formTo&&!a.gate?Zt(a.bout,e,t,!!a.flip,c,ie,M,v-(a.volley??0)):null,oe=ie+(ae?ae.x:0),se=M+(ae?ae.z:0),N=S?S.x:a.x+C*oe-w*se,P=S?S.z:a.z+w*oe+C*se,ce=S?S.yaw:a.yaw;if(O>0){let r=a.postTo?this.atPost(e,!0,t,c):d(a.formTo);if(!r||r.z>5e4)return!1;let p=a.yawTo??a.yaw,m=Math.cos(p),h=Math.sin(p);if(Fa(i)){let e=(Math.floor(t/(a.form===`team`?4:1))-(i.files-1)*.5)*i.fileSpacing,o=a.flip?-e:e,c=a.flipTo?-e:e,l=b&&(a.on||a.onTo)?_e(b,a.s,i,a.form,t):null,u=l&&a.on?l.yaw:a.yaw,d=l&&!a.on?l.yaw:p,g=re>0&&!(b&&a.onTo)?this.around.back(re,De(a.formTo),a.flipTo&&t>=0?un(a.formTo,t,r.x,s):r.x,r.z):0,_=l&&a.on?l.x:a.x+C*o-w*j,v=l&&a.on?l.z:a.z+w*o+C*j,y=l&&!a.on?l.x:a.x+(a.toX??0)+m*c-h*g,x=l&&!a.on?l.z:a.z+(a.toZ??0)+h*c+m*g,T=O*O*(3-2*O),ee=d-u,te=u+(ee-2*Math.PI*Math.floor((ee+Math.PI)/(2*Math.PI)))*T,E=Math.cos(te),D=Math.sin(te),k=ne-o;if(n[0]=_*(1-T)+y*T+E*k-D*f.z,n[1]=v*(1-T)+x*T+D*k+E*f.z,l){let e=a.on?S:pe(b,a.s,i,a.formTo,t,r),o=a.on?1-T:T,s=Math.cos(l.yaw),c=Math.sin(l.yaw);n[0]+=(e.x-l.x-s*k+c*f.z)*o,n[1]+=(e.z-l.z-c*k-s*f.z)*o}return!0}let g=We(a.formTo,a.flipTo&&t>=0&&!a.postTo?un(a.formTo,t,r.x,s):r.x,r.z,o,s,b&&a.onTo?0:u,l),_=b&&a.onTo?za:this.torn(e,a.formTo,g,r.z,c),v=g+_.x,x=r.z+_.z,T=y(a.formTo,r),E=b&&a.onTo?pe(b,a.s,i,a.formTo,t,{x:r.x+T.x,z:r.z+T.z}):null,D=re>0&&!E?this.around.back(re,De(a.formTo),v,x):0,k=E?E.x:a.x+(a.toX??0)+m*(v+T.x)-h*(x+T.z+D),A=E?E.z:a.z+(a.toZ??0)+h*(v+T.x)+m*(x+T.z+D),ie=Math.hypot(k-N,A-P),M=Math.max(a.span??6,1),ae=O*M,oe=L(c*19.3)*Math.min(20,.25*M),se=Math.max(.85,ie/Math.max(1,M-oe-4)),le=ie<.05?O:Math.min(1,Math.max(0,(ae-oe)*se/ie));if(ie>1.4){let e=Math.atan2(k-N,P-A),t=i.kind===`horse`?Math.min(4,ie*.4):.7,n=le*ie,r=ce,a=E?E.yaw:p;ce=n<t?Co(r,e,n/t):ie-n<t?Co(e,a,1-(ie-n)/t):e}else ce=Co(ce,E?E.yaw:p,le);N+=(k-N)*le,P+=(A-P)*le,ee+=(m*T.x-h*T.z-ee)*le,te+=(h*T.x+m*T.z-te)*le}if(g>0&&t>=0&&O<=0&&a.form===`line`){let n=cn(t,i.ranks,t%i.ranks,e,v,g,_,i.rankSpacing);n&&(N+=C*n.x-w*n.z,P+=w*n.x+C*n.z)}if(a.gait===`melee`&&t>=0&&!a.bout){let e=Wt(c,t%i.ranks,v),n=v-(a.volley??0),r=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)},o=r(n/6)*(1-r((n-65+8)/8)),s=(C*e.x-w*e.z)*o,l=(w*e.x+C*e.z)*o;N+=s,P+=l,ee+=s,te+=l}let le=O<=0&&!S?this.aimed(e,t,N,P,j):null;return le&&(N=le.x,P=le.z),this.woods&&ka[a.form]<4.5&&!(S&&S.y>ja)?this.woods.round(N,P,ce,i.kind===`horse`,n,!1,ee,te):(n[0]=N,n[1]=P),!0}gunsOf=[];serving(e,t,n=this.uniforms.uTime.value){if(t<0||this.gunsOf[e]<0)return null;let r=this.poses[e],i=this.units[e],a=i.crewPerGun,o=t%a;if(r.form!==`crew`||r.formTo||o>=8)return null;let s=Math.floor(t/a),c=(s-(i.files-1)*.5)*i.fileSpacing*(r.flip?-1:1),l=r.aim?r.aim.turn+r.aim.meet*c:0,u=at(this.gunsOf[e],s),d=n-(r.volley??-1e6),f=it(o,ct(d,r.rounds,u)),p=1-lt(d,r.rounds,u),m=(L(u*91.7)-.5)*.14,h=(L(u*37.3)-.5)*.13,g=r.yaw+(L(u*13.1)-.5)*.05+l*dt(o,f.z),_=Math.cos(r.yaw),v=Math.sin(r.yaw),y=Math.cos(r.yaw+l),b=Math.sin(r.yaw+l),x=Math.cos(g),S=Math.sin(g),{x:C,z:w,face:T}=f;if(p>0){let n=ut(Math.fround(To(e,t)));C+=n.x*p,w+=n.z*p,T+=n.turn*p}return{x:r.x+_*c+y*m-b*h+x*C-S*w,z:r.z+v*c+b*m+y*h+S*C+x*w,yaw:g+T}}aimed(e,t,n,r,i=0){let a=this.poses[e],o=this.units[e],s=a.aim;if(!s||t<0||a.formTo||o.kind!==`gun`||a.form!==`line`)return null;let c=(t-(o.files-1)*.5)*o.fileSpacing*(a.flip?-1:1),l=s.turn+s.meet*c,u=Math.cos(a.yaw),d=Math.sin(a.yaw);return{...da(n,r,a.x+u*c-d*i,a.z+d*c+u*i,l),by:l}}emptySaddle(e,t){let n=this.poses[e]?.riderless??0;return n>0&&Si(this.saddlesOf(e),t,n)}saddled=new Map;saddlesOf(e){let t=this.saddled.get(e);return t||this.saddled.set(e,t=bi(e,this.units[e].men)),t}woods=null;trodden=null;underTrees(e){this.woods?.dispose();let t=this.woods=new $n(e);e.trodden=this.trodden,this.uniforms.uWoods.value=t.texture,this.uniforms.uWoodsAt.value=t.at,this.uniforms.uWoodsEye.value=t.eye,this.fallenKey=``}byTrunk(e,t,n){return this.woods&&ka[t]<4.5&&(this.woods.round(n.x,n.z,n.yaw,this.units[e].kind===`horse`,this.xz),n.x=this.xz[0],n.z=this.xz[1]),n}posts=new Nn;atPost(e,t,n,r,i=this.uniforms.uTime.value){let a=this.poses[e],o=t?a.postTo:a.post;if(!o)return null;let s=Pn(o,n),c=a.cycle??0;if(!a.formTo&&a.gait===`skirmish`&&c>1&&(s.kind===pn.left||s.kind===pn.right)){let e=i+L(r*4.7)*c,t=vn(e-Math.floor(e/c)*c,c),n=(s.kind===pn.left?-mn.side:mn.side)*t,a=mn.back*t,o=Math.cos(s.turn),l=Math.sin(s.turn);s.x+=o*n-l*a,s.z+=l*n+o*a}return s}built=null;among(e){this.built=e,this.around?.dispose(),this.around=new Oe(e),this.uniforms.uAround.value=this.around.texture,this.setFallen(this.given)}torn(e,t,n,r,i){let a=this.poses[e].wood,o=this.units[e];return a&&ka[t]<1.5&&a[0]+a[1]>.004?Vn(n,r,e,i,a[0],a[1],o.files*o.fileSpacing*.5,o.fileSpacing):za}behind(e,t,n,r,i){if(n===`posts`)return 0;let a=this.around?this.aroundRow[e*2+ +!!t]??0:0;return a>0?this.around.back(a,De(n),r,i):0}roundHouses(e,t,n,r,i,a){let o=this.around,s=e.kind===`horse`?`horse`:e.kind===`gun`?`gun`:`foot`;if(!t||!r||s===`gun`&&n!==`team`)return 0;let c=o.rowOf(t,n,s,i,o.made<(a<Va?3:1)*this.aroundPerFrame,n===`team`?{files:e.files,spacing:e.fileSpacing}:null);return c>0&&(i[3]+=o.most(c)),Math.max(0,c)}update(e,t){this.uniforms.uTime.value=t,this.uniforms.uEye.value.copy(e.position),this.woods?.update(e.position,e.position.y-this.groundAt(e.position.x,e.position.z));let n=this.data,r=this.lodFrom??e.position;this.uniforms.uLod.value.copy(r),this.posts.frame(),this.around&&(this.around.frame(),this.around.made=0,this.aroundRow.length<this.units.length*2&&(this.aroundRow=new Float64Array(this.units.length*2)));for(let e=0;e<this.units.length;e++){let t=this.units[e],i=this.poses[e],a=e*Ba*4,o=Math.max(0,Math.min(t.men,Math.round(i.alive*t.men)));n[a]=i.x,n[a+1]=i.z,n[a+2]=i.yaw,n[a+3]=ka[i.form],n[a+4]=t.files,n[a+5]=t.ranks,n[a+6]=t.fileSpacing,n[a+7]=t.rankSpacing,n[a+8]=Aa[i.gait],n[a+9]=i.odometer,n[a+10]=i.stride??t.stride,n[a+11]=t.palette,n[a+12]=ka[i.formTo??i.form],n[a+13]=i.formTo?i.blend??0:0,n[a+14]=o,n[a+15]=i.volley??-1e6,n[a+16]=this.gunsOf[e]<0?t.columnFiles:this.gunsOf[e]+st(i.rounds),n[a+17]=t.crewPerGun??i.files??0,n[a+18]=t.men,n[a+19]=+!!i.free+.4*Math.min(1,Math.max(0,i.fought??0)),n[a+20]=i.yawTo??i.yaw,n[a+21]=i.toX??0,n[a+22]=i.toZ??0,n[a+23]=i.span??6,n[a+24]=i.cycle??0,n[a+25]=Ia(t),n[a+26]=+!!i.flip+(Fa(t)?2:0)+(t.kind===`horse`?4:0)+(t.lance?8:0),n[a+27]=+!!i.flipTo;let s=i.way!==void 0&&(i.on||i.onTo)?this.ways.lines[i.way]:void 0;if(n[a+28]=s?i.way+1:0,n[a+29]=i.s??0,n[a+30]=s?+!!i.on+(i.onTo?2:0)+(s.across?4+.4*(i.turned??0):0):0,n[a+31]=on(i.loose??0,i.scatter??0,i.leave,i.last),i.sits&&!i.formTo&&!i.gate&&!i.bout&&(n[a+21]=i.sits.since,n[a+22]=i.sits.till,n[a+23]=-1),i.bout&&!i.formTo&&!i.gate){let e=i.bout;n[a+20]=e.count,n[a+21]=e.clash,n[a+22]=e.turn,n[a+23]=e.face,n[a+27]=-1}if(i.gate&&!i.formTo){let e=i.gate;n[a+20]=e.off,n[a+21]=e.half,n[a+22]=e.lean,n[a+23]=e.closing?-Math.max(e.t,.001):e.t,n[a+27]=tn(e)}t.colours&&(n[a+34]=ze(t.colours),n[a+35]=i.colours?.air??0,n[a+38]=i.colours?.z??0,n[a+39]=i.colours?.v??0),(t.kind===`gun`||t.crewPerGun)&&(n[a+38]=i.aim?.turn??0,n[a+39]=i.aim?.meet??0),t.kind===`foot`&&(n[a+36]=sr(t.height??nr.privates),n[a+37]=t.lip?fr(t.lip):0),t.kind===`horse`&&(n[a+34]=i.riderless??0,i.riderless&&(n[a+35]=Ci(this.saddlesOf(e))),n[a+36]=Math.max(-1e6,i.stood?.from??1e6),n[a+37]=Math.min(1e6,i.stood?.to??1e6));let c=i.post?[...i.post.box]:ln(i.form,o,this.lines[e]),l=i.post?Fn+this.posts.rowOf(i.post):0,u=0,d=r.y-this.groundAt(i.x,i.z);if(this.around&&(this.aroundRow[e*2]=i.post?0:this.roundHouses(t,i.on?void 0:i.rest,i.form,o,c,Math.hypot(r.x-i.x,r.z-i.z))),i.bout&&!i.formTo&&!i.gate&&(c[0]-=4,c[1]+=4,i.bout.clash>0&&(c[2]-=R.gap+R.rows*R.deep*.5+6),c[3]+=R.rows*R.open),i.wood){let e=Math.max(i.wood[0],i.wood[1])*Ln,t=c[3];c[0]-=e,c[1]+=e,c[2]-=e,c[3]+=e+(Rn-Ln)+H.tail*Math.max(0,t)}let f=Ma(r.x-i.x,r.z-i.z,i.yaw,c);if(i.formTo){let n=i.postTo?i.postTo.box:ln(i.formTo,o,this.lines[e]);i.postTo&&(u=Fn+this.posts.rowOf(i.postTo)),this.around&&(this.aroundRow[e*2+1]=i.postTo?0:this.roundHouses(t,i.onTo?void 0:i.restTo,i.formTo,o,n,Math.hypot(r.x-i.x,r.z-i.z)));let a=(i.yawTo??i.yaw)-i.yaw,s=a-2*Math.PI*Math.floor((a+Math.PI)/(2*Math.PI));for(let e=1;e<=4;e++){let t=e/4;f=Math.min(f,Ma(r.x-i.x-(i.toX??0)*t,r.z-i.z-(i.toZ??0)*t,i.yaw+s*t,c.map((e,r)=>e+(n[r]-e)*t)))}}if(n[a+32]=Wn(l||(this.around?this.aroundRow[e*2]:0),i.wood?.[0]??0),n[a+33]=Wn(u||(this.around?this.aroundRow[e*2+1]:0),i.wood?.[1]??0),s){i.on&&!i.formTo&&(f=1/0);let e=s.across?c[1]-c[0]:ge(t,i.on?i.form:i.formTo,c[3]-c[2]),n=(i.s??0)+(s.across?c[1]:0);s.across&&(d=r.y-Math.max(this.groundAt(i.x,i.z),s.at(i.s??0).y));for(let t=0,i=Math.max(1,Math.ceil(e/10));t<=i;t++){let a=s.at(n-e*t/i);f=Math.min(f,Math.max(0,Math.hypot(r.x-a.x,r.z-a.z)-8))}}this.dist[e]=Math.hypot(f,d);let p=o>0;p!==this.shown[e]&&(this.shown[e]=p,this.dirty=!0),this.alive[e]=o}let i=this.order;i.length=0;for(let e=0;e<this.units.length;e++)this.shown[e]&&i.push(e);i.sort(this.byDistance);let a=0,o=0;for(let e of i){let t=this.lodOf[e],n=this.dist[e],r=this.units[e],i=r.men,s=r.kind===`gun`?n<Ga?0:n<Ua?1:n<Wa?2:3:n<Za?-2:n<Ua?1:n<Wa?2:3;s===1&&r.kind!==`gun`&&a+i>this.budget.mid&&(s=2),s===2&&o+i>this.budget.far&&(s=3),s===1?a+=i:s===2&&(o+=i),s!==t&&(this.lodOf[e]=s,this.dirty=!0)}this.tex.needsUpdate=!0,this.dirty&&this.refill(),this.split(r),this.drawn.hero=this.drawnSplit.hero,this.drawn.near=this.drawnSplit.near+this.drawnStatic.near,this.drawn.mid=this.drawnSplit.mid+this.drawnStatic.mid,this.drawn.far=this.drawnStatic.far+this.drawnSplit.far,this.gatherFallen(e.position,t),this.tellFallen(e.position,t)}room(t,r){let i=t.slots.array;if(i.length<r*4){let a=i;i=new Float32Array(Math.ceil(r*1.5+16)*4),i.set(a),t.slots=new e(i,4),t.slots.setUsage(n),t.geometry.dispose(),t.geometry.setAttribute(`aSlot`,t.slots),t.blob&&(t.blobSlots=new e(new Float32Array(i.length),4),t.blobSlots.setUsage(n),t.blob.geometry.dispose(),t.blob.geometry.setAttribute(`aSlot`,t.blobSlots))}return i}close(e,t){e.geometry.instanceCount=t,e.slots.needsUpdate=!0,e.blob&&e.blobSlots&&(e.blobSlots.array.set(e.slots.array.subarray(0,t*4)),e.blobSlots.needsUpdate=!0,e.blob.geometry.instanceCount=e.lod<=0?t:0)}refill(){this.dirty=!1;let e=new Map,t=[],n=new Set;for(let r=0;r<this.units.length;r++){let i=this.units[r],a=this.lodOf[r];if(!this.shown[r]||a===-2)continue;if(i.colours?.length&&a>0){let t=this.bucket(a===1?`${Ra}:${i.headgear}`:Ra,1,i);n.add(t);let o=e.get(t);o||e.set(t,o=[]),o.push(r)}if(a===3){t.push(r);continue}let o=this.bucket(this.model(i),a,i),s=e.get(o);s||e.set(o,s=[]),s.push(r)}this.drawnStatic.near=0,this.drawnStatic.mid=0,this.drawnStatic.far=0;for(let t of this.buckets.values()){if(t.dyn)continue;let r=e.get(t)??[],i=t.lod===1&&t.model===`foot`,a=this.room(t,r.reduce((e,r)=>e+(n.has(t)?2:this.units[r].men+(i?Ia(this.units[r]):0)),0)),o=0;for(let e of r){let r=this.units[e],s=r.kind===`horse`?1:r.kind===`gun`?2:0;if(n.has(t))r.colours.forEach((t,n)=>{let i=(r.officers??0)+n;a[o*4]=e,a[o*4+1]=-1-i,a[o*4+2]=To(e,7001+i),a[o*4+3]=5,o++});else{for(let t=0;t<r.men;t++)a[o*4]=e,a[o*4+1]=t,a[o*4+2]=wo(r,e,t),a[o*4+3]=s,o++;if(i)for(let t=0;t<Ia(r);t++){let n=La(r,t);n!==5&&(a[o*4]=e,a[o*4+1]=-1-t,a[o*4+2]=To(e,7001+t),a[o*4+3]=n,o++)}}}this.close(t,o),t.lod===0?this.drawnStatic.near+=o:t.lod===1?this.drawnStatic.mid+=o:this.drawnStatic.far+=o}let r=this.blockRows.array;t.forEach((e,t)=>{r[t]=e}),this.blockRows.needsUpdate=!0,this.blockMesh.geometry.instanceCount=t.length,this.drawn.blocks=t.reduce((e,t)=>e+this.units[t].men,0)}split(e){let t=this.splitRows;t.length=0;for(let e=0;e<this.units.length;e++)this.shown[e]&&this.lodOf[e]===-2&&t.push(e);if(!t.length&&!this.hadSplit)return;this.hadSplit=t.length>0;let n=0;for(let e of t)n+=this.alive[e]+(this.units[e].kind===`foot`?Ia(this.units[e]):0);if(this.sRow.length<n){let e=Math.ceil(n*1.5);this.sRow=new Int32Array(e),this.sNum=new Int32Array(e),this.sKind=new Int8Array(e),this.sDist=new Float32Array(e)}let r=this.xz,i=this.bins;i.fill(0);let a=0;for(let n of t){let t=this.units[n],o=+(t.kind===`horse`),s=this.alive[n],c=t.kind===`foot`?Ia(t):0;for(let l=-c;l<s;l++){let s=l<0?-1-(c+l):l;if(!this.manAt(n,s,r))continue;let u=Math.hypot(r[0]-e.x,Math.max(this.groundAt(r[0],r[1]),this.deckAt)-e.y,r[1]-e.z);this.sRow[a]=n,this.sNum[a]=s,this.sKind[a]=s<0?La(t,-1-s):o,this.sDist[a]=u;let d=Math.floor(u*2);d<i.length&&i[d]++,a++}}let o=Math.min(this.budget.hero,Math.round(this.budget.near*.3)),s=0,c=0;for(let e=0;e<i.length;e++){let t=(e+1)/2;if(t>Ka||s+i[e]>o)break;s+=i[e],c=t}c<7&&(c=0);let l=0,u=c;for(let e=Math.floor(c*2);e<i.length;e++){let t=(e+1)/2;if(t>qa||l+i[e]>this.budget.near)break;l+=i[e],u=t}let d=u;u-c<17&&(u=c);let f=1/0;if(a>this.budget.mid){let e=0;for(let t=0;t<i.length;t++)if(e+=i[t],e>this.budget.mid){f=t/2;break}f=Math.min(f,Za),u=Math.min(u,f)-Ya-Xa,u<c+16+1&&(u=c)}let p=Ya;if(c===0&&u===0&&l>0){p=1;let e=Math.min(d,f)-Xa-p;e>2*p&&(u=Math.min(6,e))}this.uniforms.uCuts.value.set(c,Ja,u,p);let m=c-Ja-Xa,h=c+Ja+Xa,g=u-p-Xa,_=u+p+Xa,v=this.fill;for(let e of this.buckets.values())e.dyn&&v.set(e,0);let y=(e,t,n)=>{let r=v.get(e)??0,i=this.room(e,r+1),a=this.sRow[t],o=this.sNum[t];i[r*4]=a,i[r*4+1]=o,i[r*4+2]=o<0?To(a,7001+(-1-o)):wo(this.units[a],a,o),i[r*4+3]=this.sKind[t]+10*n,v.set(e,r+1)},b=(e,t,n)=>{let r=this.units[e];return t===5?this.bucket(n<1?`${Ra}:${r.headgear}:${ae(r.cut??P)}`:`${Ra}:${r.headgear}`,n,r,!0):t===3&&n<1?this.bucket(`officer:${r.headgear}:${ae(r.cut??P)}`,n,r,!0):this.bucket(this.model(r),n,r,!0)};for(let e=0;e<a;e++){let t=this.sRow[e],n=this.sKind[e],r=this.sDist[e];c>0&&r<m?y(b(t,n,-1),e,0):c>0&&r<=h?(y(b(t,n,-1),e,1),y(b(t,n,0),e,u>c?2:0)):u>c&&r<g?y(b(t,n,0),e,0):u>c&&r<=_&&(p===Ya||r<d)?(y(b(t,n,0),e,3),y(b(t,n,1),e,4)):y(r<f||n>=3?b(t,n,1):this.bucket(`sprite`,2,this.units[t],!0),e,0)}this.drawnSplit.hero=0,this.drawnSplit.near=0,this.drawnSplit.mid=0,this.drawnSplit.far=0;for(let[e,t]of v)this.close(e,t),e.lod===-1?this.drawnSplit.hero+=t:e.lod===0?this.drawnSplit.near+=t:e.lod===1?this.drawnSplit.mid+=t:this.drawnSplit.far+=t}near=[];tellFallen(e,t){let n=[];for(let r of this.near)if(r.t<=t&&r.t>t-ta){let t=Math.hypot(r.x-e.x,r.z-e.z);t<ea.reach&&n.push({f:r,d:t})}n.sort((e,t)=>e.d-t.d||e.f.t-t.f.t),this.uniforms.uDown.value.forEach((e,t)=>{let r=n[t];r?e.set(r.f.x,r.f.z,r.f.t):e.z=-1})}gatherFallen(t,r){if(!this.fallen.length){this.near=[];return}let i=Math.floor(r/30),a=`${Math.round(t.x/12)},${Math.round(t.z/12)},${i}`;if(a===this.fallenKey)return;this.fallenKey=a;let o=new Map,s=(i+1)*30,c=Qa,l=Math.floor((t.x-c)/vo),u=Math.floor((t.x+c)/vo),d=Math.floor((t.z-c)/vo),f=Math.floor((t.z+c)/vo),p=0;for(let e=l;e<=u;e++)for(let n=d;n<=f;n++)for(let r of this.cells.get(yo(e,n))??[]){let e=this.fallen[r];if(e.t>s+(e.from?12:0))continue;let n=Math.hypot(e.x-t.x,e.z-t.z);if(n>c)continue;let i=this.units[e.row],a=n<Ha?0:1,l=`${this.model(i)}|${a}`,u=o.get(l);u||o.set(l,u={spec:i,lod:a,items:[]}),this.woods?(this.woods.round(e.x,e.z,e.yaw,i.kind===`horse`,this.xz,!0),u.items.push(this.xz[0]===e.x&&this.xz[1]===e.z?e:{...e,x:this.xz[0],z:this.xz[1]})):u.items.push(e),p++}for(let e of this.fallenBuckets.values())e.geometry.instanceCount=0;for(let[t,r]of o){let i=this.fallenBucket(t.slice(0,t.lastIndexOf(`|`)),r.spec,r.lod);if(i.body.array.length<r.items.length*4){let t=Math.ceil(r.items.length*1.5)*4;i.body=new e(new Float32Array(t),4),i.who=new e(new Float32Array(t),4),i.body.setUsage(n),i.who.setUsage(n),i.geometry.dispose(),i.geometry.setAttribute(`aBody`,i.body),i.geometry.setAttribute(`aWho`,i.who)}let a=i.body.array,o=i.who.array;r.items.forEach((e,t)=>{a.set([e.x,e.z,e.yaw,e.t],t*4),o.set([this.units[e.row].palette,(e.variant&1)+2*(e.from??0),e.seed,r.spec.kind===`horse`?e.alone?2:1:(e=>e?e.share*.2+(e.waxed?.22:0):0)(this.units[e.row].lip)],t*4)}),i.body.needsUpdate=!0,i.who.needsUpdate=!0,i.geometry.instanceCount=r.items.length}this.drawn.fallen=p;let m=[...o.values()].filter(e=>e.lod===0).flatMap(e=>e.items),h=this.lain.geometry;if(this.near=m,this.lain.visible=m.length>0,(h.getAttribute(`aBody`)?.count??0)<m.length){let t=Math.ceil(m.length*1.5);h.dispose();for(let r of[`aBody`,`aWho`]){let i=new e(new Float32Array(t*4),4);i.setUsage(n),h.setAttribute(r,i)}}let g=0;for(let e of this.fallenBuckets.values()){let t=e.geometry.instanceCount;if(t&&e.key.endsWith(`|0`)){for(let n of[`aBody`,`aWho`])h.getAttribute(n).array.set((n===`aBody`?e.body:e.who).array.subarray(0,t*4),g*4);g+=t}}if(h.instanceCount=g,g)for(let e of[`aBody`,`aWho`])h.getAttribute(e).needsUpdate=!0}terrain(e,t){this.uniforms.uShade.value=e,this.uniforms.uShadeOn.value=+!!e,this.uniforms.uCurve.value=t}light(e,t,n,r,i){this.uniforms.uSun.value.copy(e).normalize();let a=Math.min(1,Math.max(0,(-.03-this.uniforms.uSun.value.y)/.2)),o=a*a*(3-2*a),s=this.uniforms.uSky.value,c=this.uniforms.uGround.value;s.copy(t),s.r*=1+1.75*o,s.g*=1+1.85*o,s.b*=1+1.15*o,c.copy(n),c.r*=1+1.75*o,c.g*=1+1.85*o,c.b*=1+1.15*o,this.uniforms.uSkyHour.value.copy(s),this.uniforms.uGroundHour.value.copy(c),this.uniforms.uFog.value.copy(r),this.uniforms.uFogDensity.value=i}dispose(){for(let e of this.buckets.values())e.geometry.dispose(),e.blob?.geometry.dispose();for(let e of this.fallenBuckets.values())e.geometry.dispose();this.posts.dispose(),this.around?.dispose(),this.woods?.dispose(),this.noHouses.dispose(),this.crews.dispose();for(let e of Object.values(this.materials))e.dispose();this.fallenMaterial.dispose(),this.flagMaterial.dispose(),this.uniforms.uCloths.value.dispose(),this.lainMaterial.dispose(),this.lain.geometry.dispose(),this.blobMaterial.dispose(),this.blockMesh.geometry.dispose(),this.spriteGeometry.dispose(),this.blockMesh.material.dispose(),this.tex.dispose(),this.palTex.dispose(),this.emptyAir.dispose(),this.uniforms.uWays.value.dispose()}},vo=64,yo=(e,t)=>(e+4096)*8192+(t+4096),bo=(e,t)=>yo(Math.floor(e/vo),Math.floor(t/vo)),xo=e=>e-Math.floor(e),So={x:0,z:0},Co=(e,t,n)=>{let r=t-e;return e+(r-2*Math.PI*Math.floor((r+Math.PI)/(2*Math.PI)))*n},wo=(e,t,n)=>e.kind===`gun`?at(t,n):To(t,n),To=(e,t)=>xo(Math.sin((e*7919+t*104729)*1e-4)*43758.5453),Eo=`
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
}`,Do=`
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
${C}
void main() {
 vec4 b = puffBody(vUv, vSeed, vAge * 0.5, vAge * 1.6 * (vSeed - 0.5), vAge * 2.4);
 float a = min(0.96, vAlpha * 1.35) * b.w * smoothstep(0.0, 1.0, vFoot + (b.w - 0.5) * 0.9);
 if (a < 0.01) discard;
 vec3 sky = uSky * 0.72 + vec3(0.12);
 vec3 col = puffLight(vec3(0.95, 0.945, 0.93), b, vSunV, uSunColour * 0.85, sky, sky * 0.78);
 float d = length(vW - uEye);
 col = mix(col, uFog, clamp(1.0 - exp(-uFogDensity * uFogDensity * d * d), 0.0, 1.0));
 gl_FragColor = vec4(col, a);
}`,Oo=class{max;mesh;origin;puff;dir;geometry=new r;shown=``;uniforms;constructor(t,n=8e3){this.max=n;let r=this.geometry;r.setAttribute(`position`,new h([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),r.setIndex([0,1,2,0,2,3]),this.origin=new e(new Float32Array(n*4),4),this.puff=new e(new Float32Array(n*4),4),this.dir=new e(new Float32Array(n*2),2),r.setAttribute(`aOrigin`,this.origin),r.setAttribute(`aPuff`,this.puff),r.setAttribute(`aDir`,this.dir),r.instanceCount=0,this.uniforms={uTime:t.uTime,uSun:t.uSun,uSunColour:t.uSunColour,uSky:t.uSky,uFog:t.uFog,uFogDensity:t.uFogDensity,uEye:t.uEye,uPuffs:{value:S()},uWind:{value:new o(0,0)}},this.mesh=new p(r,new s({vertexShader:Eo,fragmentShader:Do,uniforms:this.uniforms,transparent:!0,depthWrite:!1})),this.mesh.name=`Пороховой дым`,this.mesh.frustumCulled=!1,this.mesh.renderOrder=5}update(e,t){let n=t.filter(t=>e>=t.t&&e-t.t<=t.life),r=n.map(e=>e.t.toFixed(2)+e.x.toFixed(0)).join(`|`);if(r===this.shown)return;this.shown=r;let i=this.origin.array,a=this.puff.array,o=this.dir.array,s=0;for(let e of n){let t=Math.sin(e.yaw),n=-Math.cos(e.yaw),r=Math.cos(e.yaw),c=Math.sin(e.yaw);for(let l=0;l<e.count&&s<this.max;l++,s++){let u=e.count>1?(l/(e.count-1)-.5)*e.width:0,d=Math.sin(e.t*12.9898+l*78.233+e.x)*43758.5453%1;i.set([e.x+r*u+t*1.5,e.y,e.z+c*u+n*1.5,e.t+Math.abs(d)*.4],s*4),a.set([Math.abs(d)*97,e.size,e.life,e.push],s*4),o.set([t,n],s*2)}}this.geometry.instanceCount=s,this.origin.needsUpdate=!0,this.puff.needsUpdate=!0,this.dir.needsUpdate=!0}dispose(){this.geometry.dispose(),this.mesh.material.dispose(),S().dispose()}};export{Re as $,zn as A,zt as B,gr as C,rr as D,nr as E,en as F,un as G,Gt as H,R as I,Jt as J,Qt as K,an as L,Mn as M,Pn as N,or as O,Lt as P,Ie as Q,nn as R,vr as S,pr as T,ln as U,Bt as V,L as W,ot as X,at as Y,Ve as Z,ai as _,fa as a,wr as b,la as c,na as d,We as et,vi as f,hi as g,bi as h,Sa as i,Vn as j,Bn as k,Qi as l,xi as m,_o as n,oa as o,Ti as p,Ht as q,To as r,ua as s,Oo as t,Be as tt,Zi as u,Mr as v,dr as w,yr as x,Tr as y,fn as z};
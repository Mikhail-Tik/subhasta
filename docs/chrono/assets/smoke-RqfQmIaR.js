import{B as e}from"./three-CHz_oAq4.js";import{Dt as t,Gt as n,I as r,J as i,Kt as a,Nt as o,W as s,X as c,bt as l,cn as u,hn as d,in as f,it as p,jt as m,mt as h,rt as g,xt as _}from"./index-CWNan-ho.js";import{h as v}from"./parts-BsPqFH-H.js";import{A as y,E as b,O as x,St as S,xt as C}from"./timemachine-C7Si0E0d.js";import{A as w,D as T,T as E,_ as D,a as O,c as ee,d as k,f as A,h as j,i as M,k as N,l as P,n as te,o as F,p as ne,r as re,s as ie,t as I,u as L,v as ae,y as R}from"./geometry-D_QTNGVk.js";import{L as oe,S as se,d as ce,h as le,k as ue,l as de,m as fe,p as pe,s as me,t as he}from"./walk-DbeDeJpC.js";var ge=.5,_e=.45,ve=1.4,ye=40,be=.5,xe=2,Se=1e4,Ce=e=>e===`open`?2*ge:ge,we=class{built;data=new Float32Array(524288);texture=new g(this.data,512,256,u,a);rows=Array.from({length:256},()=>null);known=new Map;tick=0;made=0;constructor(e){this.built=e,this.texture.minFilter=this.texture.magFilter=f}frame(){this.tick++}rowOf(e,t,n,r,i,a=null){let o=`${e.x.toFixed(2)},${e.z.toFixed(2)},${e.yaw.toFixed(4)},${t===`open`?1:t===`team`?2:0}${n}`,s=this.known.get(o);if(s!==void 0&&(!s||this.rows[s-1]?.key===o))return s&&(this.rows[s-1].used=this.tick),s;if(!i)return-1;this.made++;let c=Ce(t),l=t===`team`?this.teams(e,r,a??{files:1,spacing:0}):this.files(e,c,n,r);if(!l)return this.known.set(o,0),0;let u=0;for(let e=0;e<256;e++){let t=this.rows[e];if(!t){u=e;break}t.used<(this.rows[u]?.used??1/0)&&(u=e)}return this.rows[u]={key:o,used:this.tick,most:l.most},this.data.set(l.row,u*512*4),this.texture.needsUpdate=!0,this.known.set(o,u+1),u+1}most(e){return e>0?this.rows[e-1]?.most??0:0}back(e,t,n,r){if(e<=0)return 0;let i=((e-1)*512+Math.min(511,Math.max(0,Math.floor(n/t)+256)))*4,a=this.data,o=r;return o>=a[i]&&(o+=a[i+1]-a[i]),o>=a[i+2]&&(o+=a[i+3]-a[i+2]),o-r}solid(e,t,n,r,i){return this.built(e.x+t*r-n*i,e.z+n*r+t*i)}files(e,t,n,[r,i,,a]){let o=Math.cos(e.yaw),s=Math.sin(e.yaw),c=Math.max(-255,Math.floor((r-1)/t)),l=Math.min(254,Math.ceil((i+1)/t)),u=a+ye,d=Math.ceil((l-c+1)*t/xe)+1,f=Math.ceil((u- -4)/xe)+1,p=new Uint8Array(d*f),m=!1;for(let n=0;n<d;n++)for(let r=0;r<f;r++)if(this.solid(e,o,s,c*t+n*xe,-4+r*xe)){m=!0;for(let e=Math.max(0,n-1);e<=Math.min(d-1,n+1);e++)for(let t=Math.max(0,r-1);t<=Math.min(f-1,r+1);t++)p[e*f+t]=1}if(!m)return null;let h=Math.ceil((u- -4)/be),g=l-c+1,_=new Uint8Array(g*h);for(let n=0;n<g;n++){let r=(c+n+.5)*t,i=Math.min(d-1,Math.round((r-c*t)/xe));for(let t=0;t<h;t++)p[i*f+Math.min(f-1,Math.round(t*be/xe))]&&this.solid(e,o,s,r,-4+t*be)&&(_[n*h+t]=1)}let v=new Float32Array(2048).fill(Se),y=n===`horse`?ve:_e,b=Math.max(1,Math.round((n===`horse`?.6:_e)/t)),x=t>ge,S=0,C=!1,w=[];for(let e=0;e<g;e++){w.length=0;for(let t=0,n=!1;t<=h;t++){let r=!1;if(t<h)for(let n=Math.max(0,e-b);n<=Math.min(g-1,e+b)&&!r;n++)r=_[n*h+t]===1;let i=-4+t*be;r&&!n?(w.length&&i-be/2-y-w.at(-1)<.8?w.pop():w.push(i-be/2-y),n=!0):!r&&n&&(w.push(i-be/2+y),n=!1)}for(w.length%2&&w.push(u);w.length&&w[1]<-.15;)w.splice(0,2);if(!w.length||w[0]>a+ye/2){x&&this.near(_,g,h,e,Math.round(4/t),-4,a)&&(v[(c+e+256)*4+2]=9e3);continue}let n=(c+e+256)*4;w[0]<=.1?(v[n]=-1e4,v[n+1]=-1e4+w[1]+.15):(v[n]=w[0],v[n+1]=w[1]),w.length>2&&(v[n+2]=w[2],v[n+3]=w[3]),w[0]<a+.2&&(C=!0,S=Math.max(S,v[n+1]-v[n]+(w.length>2?w[3]-w[2]:0)))}return C||x?{row:v,most:S}:null}near(e,t,n,r,i,a,o){for(let s=Math.max(0,r-i);s<=Math.min(t-1,r+i);s++)for(let t=0;t<Math.min(n,(o+4-a)/be);t++)if(e[s*n+t])return!0;return!1}lying(e){let t=Math.sin(e.yaw),n=Math.cos(e.yaw),r=(e,r)=>[-.9,0,.9].some(i=>this.built(e+t*i,r-n*i));if(!r(e.x,e.z))return null;for(let t=.5;t<=24;t+=.5)for(let n=0;n<16;n++){let i=e.yaw+n*Math.PI/8,a=e.x+Math.sin(i)*t,o=e.z-Math.cos(i)*t;if(!r(a,o))return{x:a,z:o}}return null}teams(e,[,,t,n],r){let i=Math.cos(e.yaw),a=Math.sin(e.yaw),o=new Float32Array(2048).fill(Se),s=0,c=(r,o)=>{for(let s=t+o-1.5;s<=n+o+1.5;s+=1)for(let t of[-1.3,0,1.3])if(this.solid(e,i,a,r+t,s))return!1;return!0};for(let e=0;e<r.files;e++){let t=(e-(r.files-1)*.5)*r.spacing;if(c(t,0))continue;let n=0;for(let e=1;e<=ye&&!n;e++)c(t,e)&&(n=e);if(n){s=Math.max(s,n);for(let e=Math.floor((t-1.2)/ge);e<=Math.floor((t+1.2)/ge);e++){let t=(e+256)*4;t>=0&&t<o.length&&(o[t]=-1e4,o[t+1]=-1e4+n)}}}return s?{row:o,most:s}:null}dispose(){this.texture.dispose()}},Te=`
uniform highp sampler2D uAround;
vec2 aroundOf(float row, float form, vec2 a) {
 if (row < 0.5) return vec2(0.0, 1.0);
 float step_ = abs(form - 3.0) < 0.5 ? ${(2*ge).toFixed(1)} : ${ge.toFixed(1)};
 vec4 q = texelFetch(uAround, ivec2(clamp(int(floor(a.x / step_)) + 256, 0, 511), int(row + 0.5) - 1), 0);
 float z = a.y;
 if (z >= q.x) z += q.y - q.x;
 if (z >= q.z) z += q.w - q.z;
 return vec2(z - a.y, q.x > ${9999 .toFixed(1)} && q.z > ${9999 .toFixed(1)} ? 1.0 : 0.0);
}
`,Ee={paul:0,alexander:1,eagle:2,ensign:3},De=[`#e4dfd0`,`#8f2b2a`,`#2f5a3e`,`#c79f3b`,`#6f93b3`,`#7a5a86`,`#2f3f6b`,`#b5653a`,`#2b2a2c`],Oe=.7112,ke={russia:{side:2*Oe,pole:4.5*Oe,under:.09},eagle:{side:.84,pole:2.55,under:.1},ensign:{side:.62,pole:2.15,under:.02}},Ae=/польск|вестфал|вюртем|португ|саксон|баденс|итальян|голланд|баварс|прусс|австр|хорват|испан|швейцар|Клапаред|Жирар/i;function je(e,t){if(/сводн|ополчен|дружин|казач|казак/i.test(e))return 0;let n=t===`division`||t===`corps`||t===`army`,r=/егерск/i.exec(e);if(r&&!(n&&/дивизи[яи]|корпус|армия/.test(e.slice(0,r.index)))){let t=e.slice(0,r.index),n=Math.max(1,(t.match(/\d+-й/g)??[]).length),i=(t.match(/[А-ЯЁ][а-яё]+(?:ский|цкий)(?=[\s,])/g)??[]).length;return i/(i+n)}return n&&!/гренадер/i.test(e)?2/3:1}function Me(e,t,n,r){if(e.arm!==`infantry`&&e.arm!==`guard`&&e.arm!==`grenadiers`)return[];if(e.side===`russia`){if(t<1802||t>1825)return[];let i=je(e.name,e.level),a=Math.floor((n+1)*i+1e-6)-1;if(a<0||a<Math.floor(n*i+1e-6))return[];let o=Math.floor(a/2),s=e=>{let t=Math.sin((r*97+o*3.7+e)*127.1)*43758.5453;return t-Math.floor(t)},c=t<1803||s(1)<.6,l=1+Math.floor(s(2)*(De.length-1)),u=1+(l+Math.floor(s(3)*(De.length-2)))%(De.length-1),d=c?{cloth:Ee.paul,cross:0,corner:u}:{cloth:Ee.alexander,cross:0,corner:0},f=c?{cloth:Ee.paul,cross:l,corner:u}:{cloth:Ee.alexander,cross:l,corner:0},p=a%2==0?[d,f]:[f,f];return t<1814?p:[f]}if(e.side===`coalition`){if(t!==1812&&t!==1813||Ae.test(e.name))return[];let r=n%4;return[r===0?{cloth:Ee.eagle,cross:0,corner:0}:{cloth:Ee.ensign,cross:[0,1,6][r-1],corner:0}]}return[]}var Ne=[`белый`,`красный`,`синий`];function Pe(e,t,n){let r=`Место знамени в строю — по французскому уставу 1 августа 1791 г., с. 10, 150, 157–158, 245; для русского батальона — реконструкция по нему.`;if(e?.length&&t.side===`russia`){let t=e[0].cross===0,n=e[0].cloth===Ee.paul;return{text:`${e.length===2?t?`два при батальоне: белое полковое и цветное`:`два при батальоне, оба цветные`:`одно при батальоне`}; шёлк 1,42 × 1,42 м, древко 3,2 м`,note:`Знамёна: ${n?`образец 1797 года — оранжевый круг, чёрный двуглавый орёл с московским гербом, зелёный лавр`:`по образцу 1800 года, с вензелями Александра I`}; два при батальоне с 1802 года, одно — с 1814-го («Военная энциклопедия», СПб., 1911–1915, статья «Знамя»). Реконструкция: какой из образцов и какие цвета были у этого полка, источник не называет. ${r}`}}return e?.length?{text:e[0].cloth===Ee.eagle?`орёл полка — при его первом батальоне, полотнище в три полосы`:`значок батальона — ${Ne[[0,1,6].indexOf(e[0].cross)]}, без надписи`,note:`Знамёна: орёл один на полк, при первом батальоне; у прочих батальонов — значки: у второго белый, у третьего красный, у четвёртого синий (Manuel d’infanterie, Париж, 1813, с. 209–210; Mémorial de l’officier d’infanterie, т. 1, Париж, 1809, с. 33). Три вертикальные полосы — «Военная энциклопедия», статья «Знамя». Реконструкция: счёт батальонов части, размер полотнища и древка, синяя полоса у древка; номер полка на полотнище не написан — мы его не знаем. ${r}`}:t.side===`russia`&&n>=1802&&n<1826&&(t.arm===`infantry`||t.arm===`guard`)&&!/сводн|ополчен|дружин|казач|казак/i.test(t.name)?{text:`нет: этот батальон — егерский, лёгкой пехоте знамён не давали`,note:`Знамёна: лёгкая пехота их не имела («Военная энциклопедия», СПб., 1911–1915, статья «Знамя»). Какие батальоны части считать егерскими — условная схема: в пехотной дивизии два егерских полка из шести.`}:null}var Fe=e=>e.reduce((e,t,n)=>e+(1+t.cloth*100+t.cross*10+t.corner)*(n?1e3:1),0),Ie=e=>e?.length?e.length+2:0,Le={rank:0,ahead:-6*.65,shift:10,room:10,side:1.1},Re=(e,t,n)=>(e===`line`?Math.ceil(t/Math.max(n.ranks,1)):Math.min(Math.max(n.columnFiles,1),Math.ceil(t/Math.max(n.ranks,1))))%2?-n.fileSpacing/2:0,ze=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function Be(e,t,n,r,i,a,o){if(a<1||e!==`line`&&e!==`column`)return t;let s=t-Re(e,r,i),c=e===`line`?o:Le.rank;return t+(s<0?-1:1)*a*.5*i.fileSpacing*Math.max(0,1-Math.abs(s)/Le.room)*ze(n-.55,n-.05,c)}function Ve(e,t,n,r,i,a,o){let s=n-2,c=a.fileSpacing,l=(t<s?(s-1)/2-t:t===s?(s+1)/2:-(s+1)/2)*c;if(e===`line`||e===`column`)return{x:Re(e,i,a)+l,z:e===`line`?o:Le.rank};if(e===`square`)return{x:l*1.3,z:0};if(e===`march`){let e=Math.ceil(i/8)*Math.max(a.rankSpacing*2,1.3)/r,n=t<s?t+1:t===s?0:s+1;return{x:3.5*Math.max(c,.7)+1.1,z:(Math.floor(r/2)+.25)*e+n*Le.side}}return null}var He=e=>Number.isInteger(e)?e.toFixed(1):String(+e.toFixed(5)),Ue=`
float partyMid(float form, float alive, vec4 g, vec4 h) { return mod(form < 0.5 ? ceil(alive / max(g.y, 1.0)) : min(max(h.x, 1.0), ceil(alive / max(g.y, 1.0))), 2.0) > 0.5 ? -0.5 * g.z : 0.0; }
float madeWay(float form, vec2 a, float alive, vec4 g, vec4 h, float party, float lead) {
 if (party < 0.5 || form > 1.5) return a.x;
 float u = a.x - partyMid(form, alive, g, h), at = form < 0.5 ? lead : ${He(Le.rank)};
 return a.x + (u < 0.0 ? -1.0 : 1.0) * party * 0.5 * g.z * max(0.0, 1.0 - abs(u) / ${He(Le.room)}) * smoothstep(a.y - 0.55, a.y - 0.05, at);
}
vec4 partyPlace(float form, float j, float party, float C, float alive, vec4 g, vec4 h, float lead) {
 float nb = party - 2.0, across = (j < nb - 0.5 ? (nb - 1.0) * 0.5 - j : j < nb + 0.5 ? (nb + 1.0) * 0.5 : -(nb + 1.0) * 0.5) * g.z, R = max(g.y, 1.0);
 if (form < 1.5) return vec4(partyMid(form, alive, g, h) + across, form < 0.5 ? lead : ${He(Le.rank)}, 0.0, R);
 if (form < 2.5) return vec4(across * 1.3, 0.0, 0.0, R);
 if (form > 3.5 && form < 4.5) {
 float len = ceil(alive / 8.0) * max(g.w * 2.0, 1.3) / C, o = j < nb - 0.5 ? j + 1.0 : j < nb + 0.5 ? 0.0 : nb + 1.0;
 return vec4(3.5 * max(g.z, 0.7) + 1.1, (floor(C * 0.5 + 0.01) + 0.25) * len + o * ${He(Le.side)}, 0.0, R);
 }
 return vec4(0.0, 0.0, 0.0, -1.0);
}
`,We={heel:[.165,.955,-.165],lean:-.05,onward:-.1,aside:-.03,right:.47,left:.13},Ge=1.15,Ke=[6,11],qe=Math.PI/2,[Je,Ye]=Ke,Xe=[[[20.6,1.42,-.1,-1.5],[22.4,.68,-1.55,-qe],[32.3,.68,-1.55,-qe],[34.3,1.42,-.1,-1.5]],[[1.6,-1.42,-.1,1.45],[4.8,-1.14,1.5699999999999998,.1],[Je,-1.14,1.5699999999999998,.05],[Ye,-1.14,.42,.05],[12.8,-1.42,-.1,1.45],[20.4,-1.42,-.1,1.45],[21.2,-1.42,-.1,3.5],[22.3,-1.42,-.1,3.5],[23.2,-1.42,-.1,1.45],[24.4,-1.42,-.1,1.45],[26.2,-.68,-1.5,qe],[28.4,-.68,-1.5,qe],[30.2,-1.42,-.1,1.45]],[[1.4,1.38,1.2,-1.15],[4.8,1.16,2.15,-.05],[Je,1.16,2.15,-.05],[Ye,1.16,1,-.05],[12.9,1.38,1.2,-1.15]],[[1.8,-1.38,1.25,1.2],[4.9,-1.16,2.25,.05],[Je,-1.16,2.25,.05],[Ye,-1.16,1.1,.05],[13,-1.38,1.25,1.2],[33,-1.38,1.25,1.2],[34,-.58,1.05,.9],[35.7,-.58,1.05,.9],[36.8,-1.38,1.25,1.2]],[[1.5,-1.2,2.9,1.3],[4.4,-.52,3.15,.35],[Je,-.52,3.15,.35],[Ye,-.52,2,.35],[20.2,-.52,2,.35],[21.6,-.58,1.05,.9],[31.4,-.58,1.05,.9],[33.4,-1.2,2.9,1.3]],[[16,-1.42,4.6,0],[20,-2.16,.62,.7],[22.4,-2.16,.62,.7],[30.2,-.62,6.4,1.75],[32.6,-.62,6.4,1.75],[36.4,-1.42,4.6,0]],[[1.5,1.15,3.2,-.9],[4.6,0,4.15,0],[Je,0,4.15,0],[Ye,0,3,0],[19.6,0,3,0],[21.2,.8,3.1,-.3],[22.6,1.15,3.2,-.9]],[[26,1.25,6.3,-.5],[27.8,.36,6.72,3.05],[30.6,.36,6.72,3.05],[31.3,.32,6.62,4.9],[32.5,.32,6.62,4.9],[34.6,1.25,6.3,5.7831853]]],Ze=1.9,Qe=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)},$e=e=>e-2*Math.PI*Math.floor((e+Math.PI)/(2*Math.PI));function et(e,t){let n=Xe[e],r=n.length,i=n[r-1],a=n[0];if(t<n[0][0]||t>=i[0])return{x:a[1],z:a[2],face:a[3]};for(let e=1;e<r;e++)if(t<n[e][0]){i=n[e-1],a=n[e];break}let o=(t-i[0])/(a[0]-i[0]),s=Qe(o),c=a[1]-i[1],l=a[2]-i[2],u=i[3]+(a[3]-i[3])*s;if(Math.hypot(c,l)>Ze){let e=Math.atan2(c,-l);u=o<.5?i[3]+$e(e-i[3])*Qe(o*3):a[3]+$e(e-a[3])*Qe((1-o)*3)}return{x:i[1]+c*s,z:i[2]+l*s,face:u}}var tt=(e,t)=>((e*37+t*11)%64+.5)/64,nt=e=>V(e*2.3)*3,rt=e=>e?(+!!e.before+(e.now?2:0)+(e.next?4:0))/8:0;function it(e,t,n){if(!t)return 37;let r=e-nt(n),i=r<0?t.now:t.next,a=r<0?40+r:r;return Math.min(r<0||!t.now?Math.max(37,a):a,i?40:37)}function at(e,t,n){if(!t)return 0;let r=e-nt(n),i=r<0?t.before:t.now,a=r<0?t.now:t.next;return i===a?+i:+!!i+(!!a-+!!i)*Qe(((r<0?40+r:r)-37+.5)/3)}function ot(e){let t=V(e*71.9)-.5,n=V(e*47.1)-.5,r=V(e*29.7)-.5;return{x:t*.34,z:n*.7,turn:r*2.4}}var st=(e,t)=>e===5||e===7?1-Qe((t-.8)/5.4):1,z=(e,t,n)=>Qe((n-e)/(t-e)),B=(e,t,n,r,i)=>z(t,n,e)*(1-z(r,i,e)),ct=(e,t,n)=>e+(t-e)*n,lt=(e,t,n)=>[ct(e[0],t[0],n),ct(e[1],t[1],n),ct(e[2],t[2],n)],ut=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]},dt=(e,t,n)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],ft=1.08,pt=-1.19,mt=[0,1.25,.575],ht=3.05,gt=e=>Ge*z(0,.3,e)*(1-z(Je,Ye,e)),_t=(e,t,n,r)=>[e.x+Math.sin(e.face)*t+Math.cos(e.face)*n,r,e.z-Math.cos(e.face)*t+Math.sin(e.face)*n];function vt(e,t){let n=e<13?Math.PI:e<14.8?Math.PI*(1-z(13,14.8,e)):Math.PI*z(26.8,28.2,e),r=t.x-.31,i=B(e,20.6,21.9,33,34.2),a=B(e,21.2,22.4,32.3,33.4),o=B(e,26.3,27,28.1,28.9),s=1.75*B(e,22.7,24,25.3,26.4)+1.75*B(e,28.9,29.9,31.2,32.2)-.45*B(e,30,30.4,30.5,30.8),c=lt([ct(r,0,a),ct(.95,ft,a),ct(t.z,-2.68+s,i)],[r,ft,t.z],o);return{at:[c[0],c[1]+.74*Math.sin(n),c[2]],dir:[0,Math.sin(n),Math.cos(n)]}}var yt=e=>e<21.7||e>=31.9?5:e<28.2?1:e>=29.4?7:-1,bt=e=>_t(e,.28,0,1.13),xt=(e,t=1)=>[Math.cos(e.face)*t,0,Math.sin(e.face)*t];function St(e){let t=et(5,e);if(e<28.8){let n=et(1,e),r=z(21.2,22.2,e),i=lt(lt(bt(t),bt(n),r),[0,ft,pt],z(26.4,27.2,e));return{at:[i[0],i[1],i[2]+.6*z(27.4,28.1,e)],dir:ut(lt(lt(xt(t),xt(n,-1),r),[0,0,-1],z(22.6,26,e)))}}let n=et(7,e),r=z(31.4,32.3,e);return{at:lt(lt([.28,1.12,7.26],bt(n),z(29.4,30.6,e)),bt(t),r),dir:ut(lt(xt(n,-1),xt(t),r))}}function Ct(e,t){let n=e>20?z(37.7,39.3,e):1-z(.12,.8,e),r=lt(_t(t,.25,.21,1.04),[.93,1.2,.98],n),i=lt(_t(t,.57,.21,1.99),[0,1.3,.56],n);return{at:r,dir:ut([i[0]-r[0],i[1]-r[1],i[2]-r[2]])}}function wt(e,t){let n=et(e,t),r=gt(t),i=B(t,4.4,5,10.9,11.5),a=[n.x,1,n.z],o={bends:0,sinks:0,right:a,left:a,onRight:0,onLeft:0,tool:null},s=(e,t,n,r=n)=>{o.right=e,o.left=t,o.onRight=n,o.onLeft=r},c=()=>{let e=St(t).at,r=xt(n,.12);o.right=[e[0]+r[0],e[1]-.042,e[2]+r[2]],o.left=[e[0]-r[0],e[1]-.042,e[2]-r[2]]};if(e===0){let e=vt(t,n),r=B(t,21.8,22.6,32.2,33),i=(n.x-.31-e.at[0])*e.dir[0]+(1.13-e.at[1])*e.dir[1]+(n.z-e.at[2])*e.dir[2],a=.24*e.dir[2]+.2*e.dir[1],c=t=>dt(e.at,e.dir,Math.min(1.3,Math.max(-1.45,t)));o.bends=r*(.15+.12*Math.sin(t*2.4)),o.sinks=.03*r,s(c(i-a),c(i+a),1),o.tool=e}else if(e===1)o.bends=.36*i+.2*B(t,26.4,27.2,27.9,28.6),o.sinks=.05*i,t<13?s([-.76,1.43,r-.08],[-.82,1.35,r+.3],i):(c(),o.onRight=o.onLeft=B(t,21,21.6,28.1,28.7));else if(e===2)o.bends=.34*i+.1*(t>20?z(37.8,39.2,t):1-z(.1,.8,t)),o.sinks=.04*i,o.tool=Ct(t,n),s(o.tool.at,[.79,1.24,r+.52],1,i);else if(e===3)o.bends=.38*i+.3*B(t,33.5,34.1,35.5,36),o.sinks=.05*i,t<13?s([-.76,1.42,r+.2],[-.8,1.2,r+.55],i):t>36.8?s(_t(n,.12,.2,1.92),a,B(t,37.7,38.2,39,39.6),0):s([mt[0],1.29+.05*Math.sin(t*11),mt[2]],[mt[0],1.26,mt[2]],B(t,33.8,34.1,34.8,35.1),B(t,34.8,35.1,35.6,35.9));else if(e===4){let e=B(t,4,4.9,19.9,20.8);o.bends=e*(.98+.06*Math.sin(t*1.9))+.3*B(t,21.2,21.8,31.2,31.8),o.sinks=.13*e,t<20.9?s([-.13,.42,1.7+r],[-.2,.5,1.42+r],B(t,4.2,4.9,20,20.8)):s([-.06,.88,.64],mt,B(t,21.3,21.8,31.1,31.6))}else if(e===6){let e=B(t,4.2,5,19.3,20.2);o.bends=e*(.86+.07*Math.sin(t*1.3)),o.sinks=.11*e,t<20.2?s([.07,.6,2.42+r],[-.07,.56,2.34+r],B(t,4.3,5,19.4,20.2)):s(_t(n,.2,.26,1.95),a,B(t,20.3,20.9,21.6,22.3),0)}else if(c(),e===5)o.onRight=o.onLeft=t>25?z(31.2,31.8,t):1-z(22.1,22.7,t);else if(o.bends=.5*B(t,27.8,28.6,30,30.8),o.onRight=o.onLeft=B(t,28,28.8,32.2,32.8),t<29.4){let e=z(28.8,29.4,t);o.right=lt([.16,1.26,7.2],o.right,e),o.left=lt([.42,1.26,7.2],o.left,e)}return yt(t)===e&&(o.tool=St(t)),o}var Tt=10,Et=401,Dt=6;function Ot(){let e=new Float32Array(Et*8*Dt*4);for(let t=0;t<8;t++){let n=0,r=et(t,0),i=r.face;for(let a=0;a<Et;a++){let o=a/Tt,s=et(t,o),c=wt(t,o),l=s.x-r.x,u=s.z-r.z,d=et(t,Math.min(40,o+.15)),f=et(t,Math.max(0,o-.15));i+=$e(s.face-i),n+=Math.hypot(l,u)*(l*Math.sin(i)-u*Math.cos(i)<-.3*Math.hypot(l,u)?-1:1),r=s,[[s.x,s.z,i,n],[c.bends,c.sinks,c.onRight,c.onLeft],[...c.right,Math.hypot(d.x-f.x,d.z-f.z)/.3],c.left,[...c.tool?.at??[0,0,0],+!!c.tool],c.tool?.dir??[0,1,0]].forEach((n,r)=>e.set(n,((t*Dt+r)*Et+a)*4))}}return{data:e,width:Et,height:48}}var kt=e=>{let t=String(+e.toFixed(4));return t.includes(`.`)?t:`${t}.0`},At=`
uniform sampler2D uCrew;
float gPost = -1.0, gServe = ${kt(37)}, gReady = 0.0, gGoes = 0.0, gLift = 0.0;
vec3 gMan = vec3(0.0);
float gunSeed(float row, float m) { return (mod(row * 37.0 + m * 11.0, 64.0) + 0.5) / 64.0; }
const vec3 CREW_REST[8] = vec3[8](${Array.from({length:8},(e,t)=>{let n=et(t,37);return`vec3(${kt(n.x)}, ${kt(n.z)}, ${kt(n.face)})`}).join(`, `)});
vec4 crewAt(int post, int thing, float t) {
  float c = clamp(t, 0.0, ${kt(40)}) * ${kt(Tt)}; int i = min(int(c), 399), y = post * ${Dt} + thing;
  return mix(texelFetch(uCrew, ivec2(i, y), 0), texelFetch(uCrew, ivec2(i + 1, y), 0), c - float(i));
}
/* roundAt(), readyAt() */
void roundOf(float since, float bits, float seed) {
  float q = floor(bits * 8.0 + 0.5), before = mod(q, 2.0), now = mod(floor(q * 0.5), 2.0), next = floor(q * 0.25), tau = since - hash11(seed * 2.3) * ${kt(3)}, early = step(tau, -1e-6);
  float t = tau + early * ${kt(40)}, was = mix(now, before, early), will = mix(next, now, early);
  gServe = min(mix(max(${kt(37)}, t), t, (1.0 - early) * now), mix(${kt(37)}, ${kt(40)}, will));
  gReady = mix(was, will, smoothstep(${kt(36.5)}, ${kt(39.5)}, t));
}
vec3 easeOf(float seed) { return vec3((hash11(seed * 71.9) - 0.5) * 0.34, (hash11(seed * 47.1) - 0.5) * 0.7, (hash11(seed * 29.7) - 0.5) * 2.4); }
`,jt=e=>`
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
 if (m == 0) { p.y -= ${kt(ht/2)}; c = mix(vec3(0.29, ${kt(ht/2)}, -0.12), c, gReady); u = mix(vec3(0.0, 1.0, 0.0), u, gReady); }
 u = normalize(u);
 vec3 x = normalize(cross(u, abs(u.z) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0))), z = cross(x, u);
 p = c + x * p.x + u * p.y + z * p.z; n = x * n.x + u * n.y + z * n.z;
 return true;
}
`,Mt=e=>e-Math.floor(e),V=e=>{let t=Mt(e*.1031);return t*=t+33.33,t*=t+t,Mt(t)},Nt=15.592,Pt=3*.65,Ft=e=>e.ranks>2&&e.columnFiles>=12,It=(e,t,n,r)=>Math.min(n,Math.max(1,Math.ceil((t-e*n*r)/r))),Lt=(e,t)=>{let n=Ft(t)?t.ranks:1;return Math.ceil(e/(Math.max(1,t.columnFiles)*n))*n};function Rt(e,t,n,r,i){let a=Math.max(i.ranks,1),o=i.fileSpacing,s=i.rankSpacing,c=V(n*91.7)-.5,l=V(n*37.3)-.5;if(e===`line`||e===`posts`){let e=Math.ceil(r/a),n=Math.floor(t/a),i=t%a;return{x:(n-(e-1)*.5)*o+c*.14,z:i*s+l*.13,turn:0,rank:i}}if(e===`column`){let e=Math.max(i.columnFiles,1);if(!Ft(i)){let n=t%e,r=Math.floor(t/e);return{x:(n-(e-1)*.5)*o+c*.15,z:r*s+Math.floor(r/a)*Pt+l*.14,turn:0,rank:r%a}}let n=Math.floor(t/(e*a)),u=t-n*e*a,d=It(n,r,e,a),f=Math.floor(u/a),p=u%a;return{x:(f-(d-1)*.5)*o+c*.15,z:(n*a+p)*s+n*Pt+l*.14,turn:0,rank:p}}if(e===`open`){let e=o/.62,n=Math.floor(t/2),i=t%2;return{x:(n-(Math.ceil(r/2)-1)*.5)*9*e+(i-.5)*1.3*e+c*2.5*e,z:n%2*6*e+l*3*e,turn:c*.4,rank:i}}if(e===`march`){let e=t%8,n=Math.floor(t/8);return{x:(e-3.5)*Math.max(o,.7)+c*.22,z:n*Math.max(s*2,1.3)+l*.3,turn:c*.12,rank:n}}if(e===`team`){let e=Math.floor(t/4),n=t%4,r=Math.floor(n/2),a=n%2;return{x:(e-(i.files-1)*.5)*o+(a===0?.62:-.62)+c*.04,z:(r===0?k[0]:k[1])+l*.06,turn:Math.PI+c*.04,rank:0}}if(e===`crew`||e===`escort`){let r=Math.max(i.crewPerGun,1),a=Math.floor(t/r),s=t%r,u=(a-(i.files-1)*.5)*o;if(e===`escort`)return{x:u+(s%2==0?-1.55:1.55)+c*.25,z:-.6-Math.floor(s/2)*1.5+l*.3,turn:c*.1,rank:0};if(s<8){let e=et(s,37),t=ot(n);return{x:u+e.x+t.x,z:e.z+t.z,turn:e.face+t.turn,rank:0}}return{x:u+(s%2==0?-1.45:1.45)+c*.2,z:ie-.6+Math.floor((s-7)/2)*.9+l*.2,turn:0,rank:0}}return{x:0,z:0,turn:0,rank:0}}function zt(e,t,n,r,i,a,o,s,c){let l=V(r*53.9)-.5,u=V(r*67.3),d=V(r*79.1),f=0,p=0,m=0,h=0;if(e===`line`||e===`column`)p=o*(.42*Math.sin(a*.09+i*1.7+c*.011)+.2*Math.sin(a*.27+i*.9))+(u-.5)*.42*o,f=o*(l*.24+.05*Math.sin(c*(.15+.2*d)+r*9)),m=o*l*.22;else if(e===`march`){let e=Math.max(0,(t+1)/Math.max(n,1)-.88)/.12;p=o*(e*e*(6+34*u)+(u-.5)*.5),f=o*l*.5}return s>0&&(e===`line`||e===`column`||e===`march`)&&(h=Math.min(1,Math.max(0,s*1.5-d*.75)),f+=h*l*30,p+=h*(u*u*40-7),m+=h*l*.5),{x:f,z:p,turn:m,alone:h}}function Bt(e,t,n){let r=V(e*83.9),i=V(e*97.1);return{x:.34*Math.sin(n*(.22+.3*r)+i*40),z:.4+.42*Math.sin(n*(.3+.35*i)+r*40)+t*(.25+1.5*r*i)}}var Vt=e=>{let t=Math.min(1,Math.max(0,e)),n=.12;return t<n?t*t/(2*n*.88):t>.88?1-(1-t)*(1-t)/(2*n*.88):(t-n/2)/.88},Ht={pace:1.25,give:.6},Ut=(e,t,n)=>{let r=t-e,i=r>110?[.3+.2*V(n*3.7),.68+.18*V(n*5.1)]:r>50?[.4+.3*V(n*3.7)]:[],a=[],o=e,s=e=>{a.push({do:`go`,t:(e-o)/Ht.pace,from:o,to:e}),o=e};return i.forEach((t,i)=>{let c=e=>V(n*11.3+i*2.9+e),l=5+9*c(.2);s(e+r*t),a.push({do:`check`,t:6+10*c(.4),from:o,to:o},{do:`give`,t:l/Ht.give,from:o,to:o-l},{do:`check`,t:5+8*c(.6),from:o-l,to:o-l}),o-=l}),s(t),a};function Wt(e,t,n){let r=e=>V(t*17.9+e);return e>0?[...Ut(0,e,t),{do:`fire`,t:50+24*r(.1),from:e,to:e},{do:`back`,t:n,from:e,to:0},{do:`rally`,t:45+30*r(.3),from:0,to:0}]:[{do:`back`,t:n,from:0,to:e},{do:`rally`,t:60+45*r(.3),from:e,to:e},...Ut(e,0,t)]}var H={wide:4.5,deep:3.6,rows:9,gap:16,ring:.74,before:4,into:9,out:10,after:16,wheel:3.4,radius:1.3,open:2.7},Gt=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function Kt(e,t,n,r=0){let i=Math.floor(e/2)-Math.floor(Math.ceil(t/2)/2),a=2*(n?-i:i)+e%2,o=Math.floor((a+.5)/H.rows),s=a-o*H.rows,c=s-(H.rows-1)/2,l=2*o+1,u=l<0?-1:1,d=Math.abs(l)*11+c*u+5,f=V(d*3.7),p=V(d*5.3),m=o-2*Math.floor(o/2),h=(o+.5)*H.wide+u*(f-.5)*.9,g=c*H.deep+(m?-.8:.8)+u*(p-.5)*.5;return{x:h+2.6*Math.cos(r*5)*Math.sin(g*.17),z:g+3.2*Math.cos(r*7)*Math.sin(h*.12)+2*Math.sin(r*9)*Math.sin(h*.23)-H.gap,a:f,b:p,q:s,u:l}}function qt(e,t,n,r,i,a,o,s){let c=Kt(n,e.count,r,e.clash),l=V(i*83.9),u=1.6*l,d=c.u>0?1:-1,f=e.clash>0,p=f&&e.turn<=e.clash,m=e.clash+(p?(H.rows-1-c.q)*.3:3+c.q*.3),h=p?m:e.turn+u,g=Math.PI*Gt(h,h+H.wheel,s),_=Math.PI*Gt(e.face+u,e.face+u+H.wheel,s),v=d*H.radius*(Math.cos(_)-Math.cos(g)),y=H.radius*(Math.sin(_)-Math.sin(g)),b=d*(p?_:g+_),x=0,S=Gt(-13,-3,s)*(1-Gt(e.face+6,e.face+16,s)),C=V(c.u*3.1+t*7.7+300),w=V(c.u*5.9+t*3.3+300),T=c.q*(H.open+.8*w)+6*(C-.5)+.3*(l-.5)+3.4*Math.sin(a*.13+t*2.3)+1.9*Math.sin(a*.31+t*4.1),E=f?Gt(m,m+(p?H.out:H.after),s):1,D=3*(V(i*71.3)-.5)*(1-.6*Gt(-6,0,s)*(1-E));if(v+=S*D,y+=S*(T-o),f){let t=Math.max(0,Math.min(s,p?m:e.clash+c.q*.3)-H.into+2),n=Gt(-H.before,H.into,s)*(1-E),r=(c.q<4?Gt(3,H.into,s):Gt(-H.before,2,s))*(1-E),i=t*t/(t+2),l=(.2+.4*c.a)*(i+1.45*(Math.sin(i*.55+6.2832*c.b)-Math.sin(6.2832*c.b))),u=H.ring+.14*Math.sin(i*.4+6.2832*c.a)*Math.min(1,t/4),d=Math.PI+l,f=l-2*Math.PI*Math.floor((l+Math.PI)/(2*Math.PI));v+=(c.x+u*Math.cos(d)-a-S*D)*r,y+=(c.z+u*Math.sin(d)-o-S*(T-o))*n,b+=p?f-(f>.5*Math.PI?f-Math.PI:f+Math.PI)*(g/Math.PI):f*(1-Gt(m,m+3,s)),x=Gt(1,5,s)*(1-Gt(m-1,m+1,s))}return{x:v,z:y,turn:b,fight:x}}function Jt(e,t,n=1/0){let r=.25,i=[0],a=[0],o=0,s=0;for(;e-o>.02&&i.length<2400;){let c=e-o;s=Math.min(s+.7*r,c>n?v.trot:t,Math.max(.3,Math.sqrt(3.2*c)-.4)),o=Math.min(e,o+s*r),i.push(o),a.push(s)}return i.push(e),a.push(0),{t:(i.length-1)*r,at:e=>{let t=Math.min(i.length-1,Math.max(0,e/r)),n=Math.min(i.length-2,Math.floor(t)),o=t-n;return{s:i[n]+(i[n+1]-i[n])*o,v:a[n]+(a[n+1]-a[n])*o}}}}var Yt=[`fold`,`part`,`wheel`],Xt={foot:1.25,horse:1.8,late:2.5},Zt=e=>2+Yt.indexOf(e.mode)+3*Math.round((e.split+1)*8)+60*Math.round(e.every*4);function Qt(e,t,n){let r=Math.max(1,n.ranks);if(e!==`column`)return r*n.rankSpacing+1;let i=Lt(t,n)-1;return i*n.rankSpacing+Math.floor(i/r)*1.95+1.6}function $t(e,t,n,r,i,a,o,s){let c=Math.cos(e.lean),l=Math.sin(e.lean),u=i*c-a*l-e.off,d,f,p=0;e.every>0&&(u-=e.every*Math.floor(u/e.every+.5));let m=e.split*e.half,h=u<m?-(m+e.half):e.half-m;if(e.mode===`fold`){if(Math.abs(u)>=e.half)return null;f=Qt(t,n,r),d=(h+f*l)/c}else if(e.mode===`part`)d=h*c,f=-h*l;else{let t=(Math.ceil(n/Math.max(1,r.ranks))-1)*.5*r.fileSpacing,o=i<e.split*t?-1:1;d=o*(t+a)-i,f=t-o*i-a,p=-o*Math.PI/2}let g=Math.hypot(d,f);return{x:d,z:f,far:g,turn:p,gone:Math.min(1,Math.max(0,(e.t-V(o*23.7)*Xt.late)*(s?Xt.horse:Xt.foot)/Math.max(g,.05)))}}function en(e,t,n,r,i,a,o,s){let c=e&&$t(e,t,n,r,i,a,o,s);return c?{x:c.x*c.gone,z:c.z*c.gone}:{x:0,z:0}}var tn=(e,t,n=0,r=!1)=>{let i=Math.round(Math.min(1,Math.max(0,e))*100),a=e=>Math.min(1,Math.max(0,e));return t<=0&&n>.001?-(i+(r?.5:0)+a(n)*.49):i+a(t)*.99},nn=e=>{let t=Math.abs(e),n=t-Math.floor(t),r=e<0&&n>.4999;return{loose:Math.floor(t)*.01,scatter:e>0?n/.99:0,leave:e<0?(r?n-.5:n)/.49:0,last:r}},U={every:520,go:120,rest:50,back:90,far:84,of:1021,lots:36};function rn(e,t,n,r,i,a,o,s){if(a<=0||t<3||n<.5||n>2.5)return null;let c=Math.floor(e/t),l=(c*c*7+c*73+r*151)%U.of;if(l>=U.lots)return null;let u=(i+l*U.every/U.lots)%U.every,d=u<U.go,f=U.go+U.rest;if(u>=f+U.back)return null;let p=d?u/U.go:Math.min(1,Math.max(0,(u-f)/U.back)),m=p*p*(3-2*p),h=6*p*(1-p)*U.far/(d?U.go:-U.back),g=(d?m:1-m)*a,_=Math.min(1,g*14),v=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},y=Math.PI*v(.05,.3,h)*(o?v(.8,1,a):1);return{x:(n<1.5?-.2:.2)*_,z:U.far*g-(n-1)*s*_,turn:y,s:(y>1.6?1:-1)*U.far*g,part:d&&!o?n<1.5?1:2:3}}function an(e,t,n){let r=Math.max(n.ranks,1),i=n.fileSpacing,a=n.rankSpacing,o=(e,t,n)=>[-e,e,t,n];if(e===`line`||e===`posts`)return o((Math.ceil(t/r)-1)*.5*i+.1,-.1,(r-1)*a+.1);if(e===`column`)return o((Math.max(n.columnFiles,1)-1)*.5*i+.1,-.1,cn(e,t,n)+.1);if(e===`march`)return o(3.5*Math.max(i,.7)+.15,-.2,cn(e,t,n)+.2);if(e===`open`){let e=i/.62;return o(((Math.ceil(t/2)-1)*4.5+1.95)*e,-1.5*e,7.5*e)}if(e===`square`){let e=Math.ceil(Math.ceil(n.men/4)/Math.max(r,2))*i*.5+Math.max(r,2)*a;return o(e,-e,e)}let s=(n.files-1)*.5*i;if(e===`team`)return o(s+.7,Math.min(...k)-.1,Math.max(...k)+.1);let c=Math.floor(Math.max(0,Math.max(n.crewPerGun,1)-1-(e===`crew`?7:0))/2);return e===`escort`?o(s+1.7,-.8-c*1.5,-.4):o(s+1.6,-2.5,ie+c*.9)}function on(e,t,n,r){let i=e===`team`?4:e===`crew`||e===`escort`?Math.max(r.crewPerGun,1):0;return i?n-(2*Math.floor(t/i)-(r.files-1))*r.fileSpacing:-n}function sn(e,t,n,r,i,a=0){let o=Math.max(i.ranks,1),s=i.fileSpacing,c=i.rankSpacing,l=Math.max(1,Math.floor(n/6+.01));if(t>6*l-.5){let s=Ve(e,t-6*l,n-6*l,l,r,i,a);return s&&{...s,turn:0,rank:o}}let u=Math.min(Math.floor(t/6),l-1),d=t-6*Math.floor(t/6),f=[0,.75,.25,.5,1,.5][d],p=d<3?0:d===3?.5:-.5;if(e===`line`){let e=Math.ceil(r/o)*s,t=e/l,n=e*.5-u*t;return d===0?{x:n-.5*s,z:-.62,turn:0,rank:0}:{x:n-f*t-p*s,z:(o-1)*c+1.3,turn:0,rank:o}}if(e===`column`){let e=Math.max(i.columnFiles,1),t=e*s,n=Math.ceil(r/e),a=Math.max(1,Math.ceil(n/o)),l=Math.min(Math.floor(u/2),a-1),m=u%2,h=l*(o*c+Pt),g=t*.5-m*t*.5;return d===0?{x:g+(m===0?.75:-.5*s),z:m===0?h:h-.62,turn:0,rank:0}:{x:g-f*t*.5-p*s,z:h+(o-1)*c+.65,turn:0,rank:o}}if(e===`march`){let e=Math.ceil(r/8)*Math.max(c*2,1.3)/l;return{x:(d===0||d===3?1:-1)*(3.5*Math.max(s,.7)+1.1),z:u*e+(d===0?.4:d/6*e),turn:0,rank:0}}return null}function cn(e,t,n){if(e===`line`||e===`posts`)return Math.max(n.ranks,1)*n.rankSpacing;if(e===`column`){let e=Lt(t,n);return e*n.rankSpacing+Math.floor(e/Math.max(n.ranks,1))*Pt}return e===`march`?Math.ceil(t/8)*Math.max(n.rankSpacing*2,1.3):e===`team`?k[1]+1.5:8}var ln={open:0,shut:1,left:2,right:3,low:4,wait:5},un={side:.75,back:.35},dn=.3,fn=1024,pn={from:2.1,in:3.3,back:3.4,out:1.9},mn=(e,t)=>{let n=(t,n)=>{let r=Math.min(1,Math.max(0,(e-t)/(n-t)));return r*r*(3-2*r)};return n(pn.from,pn.in)-n(t-pn.back,t-pn.out)},hn=24,W=.4,gn=45,_n=47,vn=[0,.16,-.16,.33,-.33,.5,-.5],yn=vn.map(Math.sin),bn=vn.map(Math.cos),xn=220,Sn=60,Cn={share:.26,files:12,ranks:3,file:.62,rank:.75,gap:1.6},wn=46,Tn=13,En=.07,Dn=2,On=class{u0;v0;nu;nv;what;body;lane;mass;walls=0;full=[];edge(){let{nv:e,what:t}=this,n=t.length;return this.full.filter(r=>{let i=r%e;return i===0||i===e-1||r<e||r>=n-e||!t[r-1]||!t[r+1]||!t[r-e]||!t[r+e]})}constructor(e,t,n,r){this.u0=e,this.v0=n,this.nu=Math.ceil((t-e)/W),this.nv=Math.ceil((r-n)/W),this.what=new Uint8Array(this.nu*this.nv),this.body=new Uint8Array(this.nu*this.nv),this.lane=new Uint8Array(this.nu*this.nv),this.mass=new Uint8Array(this.nu*this.nv)}at(e,t){let n=Math.floor((e-this.u0)/W),r=Math.floor((t-this.v0)/W);return n<0||r<0||n>=this.nu||r>=this.nv?-1:n*this.nv+r}fill(e,t,n,r,i,a,o){let s=Math.abs(n)*i+Math.abs(r)*a,c=Math.abs(r)*i+Math.abs(n)*a;for(let l=Math.max(0,Math.floor((e-s-this.u0)/W));l<=Math.min(this.nu-1,Math.floor((e+s-this.u0)/W));l++)for(let s=Math.max(0,Math.floor((t-c-this.v0)/W));s<=Math.min(this.nv-1,Math.floor((t+c-this.v0)/W));s++){let c=this.u0+(l+.5)*W-e,u=this.v0+(s+.5)*W-t;if(Math.abs(c*n+u*r)<=i+W*.5&&Math.abs(-c*r+u*n)<=a+W*.35){let e=l*this.nv+s;this.what[e]!==1&&(this.what[e]||this.full.push(e),this.what[e]=o,o===1&&this.walls++)}}}widen(){let{nu:e,nv:t,what:n,body:r}=this;for(let e of this.full)r[e]=1;for(let i of this.edge()){let a=Math.floor(i/t),o=i%t,s=n[i]===1;for(let n=Math.max(0,a-1);n<=Math.min(e-1,a+1);n++)for(let e=Math.max(0,o-1);e<=Math.min(t-1,o+1);e++)(s||n===a||e===o)&&(r[n*t+e]=1)}}free(e,t){let n=this.at(e,t);return n>=0&&!this.body[n]}sees(e,t,n,r,i=gn){for(let a=W;a<i;a+=W){let o=this.at(e+n*a,t-r*a);if(o<0)return i;if(this.what[o]===1)return a}return i}};function kn(e,t){let n=new Map,r=new Map,i=(e,t)=>(Math.floor(e)+32768)*65536+Math.floor(t)+32768,a=(e,t,r)=>{for(let a=Math.floor(e-r);a<=Math.floor(e+r);a++)for(let o=Math.floor(t-r);o<=Math.floor(t+r);o++){let s=n.get(i(a,o));if(s){for(let n of s)if((n.x-e)**2+(n.z-t)**2<r*r)return!0}}return!1},o=[],s=(e,t,n)=>{let r=e-n.x,i=t-n.z,a=r*n.s-i*n.c;return a>.2&&a<hn&&Math.abs(r*n.c+i*n.s)<.45},c=(e,t)=>o.some(n=>s(e,t,n)),l=(e,t,n)=>{let a={x:e,z:t,s:Math.sin(n),c:Math.cos(n)};for(let n=Math.floor((e+Math.min(0,a.s*hn)-.5)/8);n<=Math.floor((e+Math.max(0,a.s*hn)+.5)/8);n++)for(let e=Math.floor((t-Math.max(0,a.c*hn)-.5)/8);e<=Math.floor((t-Math.min(0,a.c*hn)+.5)/8);e++){let t=r.get(i(n,e));if(t){for(let e of t)if(s(e.x,e.z,a))return!0}}return!1},u=(e,t,n)=>{let r=e.get(t);r?r.push(n):e.set(t,[n])},d=(e,t,n)=>{let r=e.get(t);r.splice(r.findIndex(e=>e.x===n.x&&e.z===n.z),1)},f=!1,p=(e,s)=>{let p=o.length;f=!1;let m=Math.cos(e.yaw),h=Math.sin(e.yaw),g=Array.from({length:e.men},(t,n)=>e.slot(n)),_=e.reach===1/0,v=1/0,y=-1/0,b=1/0,x=-1/0;for(let e of g)v=Math.min(v,e.x),y=Math.max(y,e.x),b=Math.min(b,e.z),x=Math.max(x,e.z);let S=_?{u0:v-14,u1:y+14,v0:b-34,v1:x+52}:{u0:v-e.reach,u1:y+e.reach,v0:b-e.reach,v1:x+e.reach},C=t.filter(t=>{let n=t.x-e.x,r=t.z-e.z,i=n*m+r*h,a=-n*h+r*m;return i>S.u0-Sn&&i<S.u1+Sn&&a>S.v0-Sn-20&&a<S.v1+30});if(!C.length||_&&C.filter(t=>{let[n,r,i,a]=t.walls[0]??[0,0,0,0],o=(n+r)/2,s=(i+a)/2,c=Math.cos(t.yaw),l=Math.sin(t.yaw),u=t.x+o*c-s*l-e.x,d=t.z+o*l+s*c-e.z,f=u*m+d*h,p=-u*h+d*m;return f>S.u0-8&&f<S.u1+8&&p>S.v0-8&&p<S.v1+8}).length<Dn)return null;let w=new On(S.u0-_n*.5,S.u1+_n*.5,S.v0-_n,S.v1+4);for(let t of C){let n=t.yaw-e.yaw,r=Math.cos(n),i=Math.sin(n),a=t.x-e.x,o=t.z-e.z,s=a*m+o*h,c=-a*h+o*m;for(let[e,a,o,l]of t.rails){let t=(e+o)/2,u=(a+l)/2,d=Math.hypot(o-e,l-a),f=Math.atan2(l-a,o-e);w.fill(s+r*t-i*u,c+i*t+r*u,Math.cos(n+f),Math.sin(n+f),d/2,.08,2)}for(let[e,n,a,o]of t.walls){let t=(e+n)/2,l=(a+o)/2;w.fill(s+r*t-i*l,c+i*t+r*l,r,i,(n-e)/2,(o-a)/2,1)}}if(_&&!w.walls)return null;w.widen();let T=(t,n)=>({x:e.x+m*t-h*n,z:e.z+h*t+m*n}),E=[],D=Math.floor((S.u0-w.u0)/W),O=Math.floor((S.u1-w.u0)/W),ee=Math.floor((S.v0-w.v0)/W),k=Math.floor((S.v1-w.v0)/W),A=t=>V(Math.fround(e.seed*7.13+t*.0137)),j=new Uint8Array(w.nu*w.nv);for(let e of w.edge()){let t=Math.floor(e/w.nv),n=e%w.nv;for(let e=Math.max(0,D,t-3);e<=Math.min(w.nu-1,O,t+3);e++)for(let t=Math.max(0,ee,n-1);t<=Math.min(w.nv-1,k,n+4);t++)j[e*w.nv+t]=1}for(let e=Math.max(0,D);e<=Math.min(w.nu-1,O);e++)for(let t=Math.max(0,ee);t<=Math.min(w.nv-1,k);t++){let n=e*w.nv+t;if(!j[n]||w.body[n]||e+t&1)continue;let r=w.u0+(e+.5)*W,i=w.v0+(t+.5)*W;for(let e=0;e<vn.length;e++){let t=yn[e],a=bn[e],o=-1;for(let e=.4;e<1&&o<0;e+=.2){let n=w.at(r+t*e,i-a*e);n>=0&&w.what[n]===2&&(o=ln.low)}for(let e=-1;e<=1;e+=2)if(o<0){let n=r+e*a*un.side-t*un.back,s=i+e*t*un.side+a*un.back;w.free(n,s)&&w.sees(n,s,t,a,2.4)<2.4&&(o=e<0?ln.left:ln.right)}if(o>=0&&w.sees(r,i,t,a)>=gn){E.push({u:r,v:i,turn:vn[e],kind:o,lot:A(n%100003)});break}}}if(_&&E.length<e.men*En)return null;E.sort((e,t)=>e.lot-t.lot||e.u-t.u||e.v-t.v);let M=[],N=[],P=(e,t,a,o)=>{let s=T(e,t);u(n,i(s.x,s.z),s),u(r,i(s.x/8,s.z/8),s),M.push({u:e,v:t,turn:a,kind:o})},te=(e,t,n)=>{let r=w.at(e,t);if(r<0||w.lane[r])return!1;let i=Math.sin(n),a=Math.cos(n);for(let n=.6;n<gn;n+=W){let r=w.at(e+i*n,t-a*n);if(r<0)break;if(w.mass[r])return!1}return!N.some(n=>{let r=n.u-e,o=n.v-t,s=r*i-o*a;return s>0&&s<gn&&Math.abs(r*a+o*i)<.7})},F=e=>{let t=Math.sin(e.turn),n=Math.cos(e.turn);for(let r=.8;r<gn;r+=W)for(let i of[-.5,0,.5]){let a=w.at(e.u+t*r+n*i,e.v-n*r+t*i);a>=0&&(w.lane[a]=1)}},ne=(t,n)=>{o.push({...t,s:Math.sin(e.yaw+n),c:Math.cos(e.yaw+n)})},re=e=>{N.push(e),F(e),P(e.u,e.v,e.turn,e.kind),ne(T(e.u,e.v),e.turn)},ie=(t,n,r)=>!a(t.x,t.z,r)&&!c(t.x,t.z)&&!l(t.x,t.z,e.yaw+n.turn),I=(e,t)=>e===ln.low?.85+1.7*t*t:1.05,L=new Float32Array(fn*4),ae=(e,t)=>{L.set([t.u,t.v,t.turn,t.kind],e*4)},R=0,oe=0;if(_){let t=Math.min(Math.round(e.men*Cn.share),Cn.files*Cn.ranks*4),l=Cn.files*Cn.ranks,u=Math.ceil(t/l)*(Cn.ranks*Cn.rank+Cn.gap),m=Cn.files*Cn.file/2+.6,h=null,_=1/0,v=new Uint8Array(w.nu*w.nv),y=Math.round(17/W);for(let e=0;e<w.nv;e++){let t=-1e9,n=new Int32Array(w.nu);for(let t=w.nu-1,r=1e9;t>=0;t--)w.what[t*w.nv+e]===1&&(r=t),n[t]=r;for(let r=0;r<w.nu;r++)w.what[r*w.nv+e]===1&&(t=r),r-t<y&&n[r]-r<y&&(v[r*w.nv+e]=1)}for(let e=S.u0+m;e<=S.u1-m;e+=1)for(let t=Math.max(S.v0,4);t<=S.v1-u;t+=1.5){let n=w.at(e,t+u/2),r=Math.abs(e-(S.u0+S.u1)/2)*.35+Math.abs(t-18)+(n>=0&&v[n]?0:60);if(r>=_||r>=60&&!s)continue;let i=!0;for(let n=-m;n<=m+.01&&i;n+=m/5)for(let r=-.8;r<=u&&i;r+=.7)if(!w.free(e+n,t+r))i=!1;else if(r<1||r>u-1){let o=T(e+n,t+r);i=!a(o.x,o.z,1)&&!c(o.x,o.z)}i&&(h={u:e,v:t},_=r)}let b=[],x=(e,t)=>{let n=Math.floor(t/l),r=t%l,i=r%Cn.ranks,a=Math.floor(r/Cn.ranks);return{u:e.u+(a-(Cn.files-1)/2)*Cn.file+(A(t+11)-.5)*.14,v:e.v+n*(Cn.ranks*Cn.rank+Cn.gap)+i*Cn.rank+(A(t+611)-.5)*.13}};if(h)for(let e=0;e<t;e++){let{u:t,v:n}=x(h,e);P(t,n,(A(e+1211)-.5)*.1,ln.wait),b.push(M.at(-1));for(let e of[-.4,0,.4]){let r=w.at(t+e,n);r>=0&&(w.mass[r]=1)}}let C=b.length+Math.round(e.men*.45);for(let e of E){if(M.length>=C)break;te(e.u,e.v,e.turn)&&ie(T(e.u,e.v),e,I(e.kind,A(e.lot*977)))&&re(e)}let j=[],F=Math.ceil(.9/W),ne=new Float32Array(w.nu*w.nv).fill(99),L=new Int32Array(w.nu*w.nv);for(let e=0;e<w.nu;e++)for(let t=1,n=99,r=0;t<w.nv;t++){let i=e*w.nv+t;w.what[i]===1?(n=0,r=Math.floor(e/28)*1e3+Math.floor(t/22)):n+=W,ne[i]=n,L[i]=r}for(let e=Math.max(F,D);e<=Math.min(w.nu-1-F,O);e++)for(let t=ee;t<=k;t++){let n=e*w.nv+t;if(w.body[n]||w.lane[n]||ne[n]>Tn||ne[(e-F)*w.nv+t]>15||ne[(e+F)*w.nv+t]>15)continue;let r=w.u0+(e+.5+(A(n%99991)-.5)*.7)*W,i=w.v0+(t+.5+(A(n*3%99991)-.5)*.7)*W;j.push({u:r,v:i,rank:ne[n]*(.7+.6*A(Math.floor(r/3.1)*31+Math.floor(i/2.7)*17+5))+.5*A(n%65521),by:L[n]})}j.sort((e,t)=>e.rank-t.rank||e.u-t.u||e.v-t.v);let oe=e.men+e.extras,se=oe-M.length,ce=[],le=new Map;for(let[e,t,n]of[[.78,.75,wn],[.7,.3,wn*1.7]])for(let r of j){if(ce.length>=se)break;let i=le.get(r.by)??0;if(i>=n)continue;let o=T(r.u,r.v);if(a(o.x,o.z,e+t*A(r.rank*131))||c(o.x,o.z))continue;le.set(r.by,i+1);let s=A(r.rank*977+r.u),l=s<.12?(s/.12-.5)*5:(A(r.rank*577+r.v)-.5)*.9;P(r.u,r.v,l,ln.wait),ce.push(M.at(-1))}let ue=()=>{for(let e of M){let t=T(e.u,e.v);d(n,i(t.x,t.z),t),d(r,i(t.x/8,t.z/8),t)}return o.length=p,f=!0,null};if(M.length<e.men*(s?.7:.95)||N.length<e.men*En)return ue();let de=[],fe=new Set,pe=e=>{de.push(e),fe.add(e)},me=e.extras-e.party;if(ce.length){let t=ce.reduce((e,t)=>Math.hypot(t.u,t.v-12)<Math.hypot(e.u,e.v-12)?t:e),n=ce.slice().sort((e,n)=>Math.hypot(e.u-t.u,e.v-t.v)-Math.hypot(n.u-t.u,n.v-t.v)).slice(0,e.party),r=ce.filter(e=>!n.includes(e)).sort((e,t)=>e.u-t.u);for(let e=0;e<me;e++){let t=r[Math.floor((e+.5)/me*r.length)];t&&pe(t)}for(let e of n)pe(e)}for(let t=0;t<e.extras;t++)de[t]?ae(1023-t,de[t]):ae(1023-t,{u:0,v:1e5,turn:0,kind:ln.wait});if(h)for(let e=t;M.length<oe&&e<t+l*3;e++){let{u:t,v:n}=x(h,e),r=w.at(t,n),i=T(t,n);r>=0&&!w.body[r]&&!w.lane[r]&&!a(i.x,i.z,.5)&&!c(i.x,i.z)&&P(t,n,(A(e+1211)-.5)*.1,ln.wait)}for(let t=0;M.length<oe&&t<e.men*12;t++){let n=g[t*7%e.men],r=n.z+6+Math.floor(t/e.men)*1.1,i=w.at(n.x,r),o=T(n.x,r);i>=0&&!w.body[i]&&!w.lane[i]&&!a(o.x,o.z,.6)&&!c(o.x,o.z)&&P(n.x,r,0,ln.wait)}if(M.length<oe)return ue();let he=M.filter(e=>!fe.has(e)).sort((e,t)=>e.u-t.u||e.v-t.v),ge=Math.floor(e.men*.2),_e=he.filter((e,t)=>Math.floor((t+1)*ge/he.length)>Math.floor(t*ge/he.length)),ve=new Set(_e),ye=he.filter(e=>!ve.has(e)),be=g.map((e,t)=>({n:t,x:e.x})),xe=be.filter(e=>e.n<ye.length).sort((e,t)=>e.x-t.x||e.n-t.n),Se=be.filter(e=>e.n>=ye.length);xe.forEach((e,t)=>ae(e.n,ye[t])),Se.forEach((e,t)=>{let n=_e[t*7919%_e.length];ae(e.n,n)}),R=e.men-N.length}else{let t=E.slice();for(let n=0;n<e.men;n++){let r=g[n],i=-1,o=e.reach;if(t.forEach((e,t)=>{let n=Math.hypot(e.u-r.x,e.v-r.z);n<o&&te(e.u,e.v,e.turn)&&ie(T(e.u,e.v),e,I(e.kind,e.lot))&&(o=n,i=t)}),i>=0){let e=t[i];t.splice(i,1),re(e),ae(n,e);continue}let s=(r.turn??0)*.5,c=(e,t)=>{for(let n of vn)for(let r of[n+s,n])if(w.sees(e,t,Math.sin(r),Math.cos(r))>=gn)return r},l=(e,t)=>{if(!w.free(e,t))return!1;let n=c(e,t),r=T(e,t);return n!==void 0&&ie(r,{turn:n,kind:0},.8)},u=r.x,d=r.z,f=l(u,d);for(let e=.6;e<14&&!f;e+=.6)for(let t=0;t<12&&!f;t++)u=r.x+Math.cos(t*.5236+e)*e,d=r.z+Math.sin(t*.5236+e)*e,f=l(u,d);if(!f){u=r.x,d=r.z;for(let e=.5;e<14&&(!w.free(u,d)||a(T(u,d).x,T(u,d).z,.6));e+=.5)for(let t=0;t<12&&(!w.free(u,d)||a(T(u,d).x,T(u,d).z,.6));t++)u=r.x+Math.cos(t*.5236)*e,d=r.z+Math.sin(t*.5236)*e}let p=f?c(u,d):void 0,m=T(u,d),h=a(m.x,m.z,1);for(let e=-10;e<=10&&!h;e+=2)for(let t=-10;t<=10&&!h;t+=2)w.body[Math.max(0,w.at(u+e*W,d+t*W))]&&(h=!0);P(u,d,p??0,p===void 0?ln.wait:h?ln.shut:ln.open),ae(n,M.at(-1)),p!==void 0&&ne(m,p),p===void 0?R++:oe++}if(!N.length&&!R)return null}let se=[1/0,-1/0,1/0,-1/0];for(let e of M)se[0]=Math.min(se[0],e.u),se[1]=Math.max(se[1],e.u),se[2]=Math.min(se[2],e.v),se[3]=Math.max(se[3],e.v);return{row:L,box:se,fire:N.length,wait:R,open:oe}};return e.map(e=>t.some(t=>Math.abs(t.x-e.x)<xn&&Math.abs(t.z-e.z)<xn)?p(e,!1)??(f?p(e,!0):null):null)}var An=class{data=new Float32Array(fn*64*4);texture=new g(this.data,fn,64,u,a);rows=[];known=new Map;tick=0;constructor(){this.texture.minFilter=this.texture.magFilter=f}frame(){this.tick++}rowOf(e){let t=this.known.get(e);return t===void 0&&(t=this.rows.length,t>=64&&(t=0,this.rows.forEach((e,n)=>{e.used<this.rows[t].used&&(t=n)}),this.known.delete(this.rows[t].of)),this.rows[t]={of:e,used:0},this.known.set(e,t),this.data.set(e.row,t*fn*4),this.texture.needsUpdate=!0),this.rows[t].used=this.tick,t+1}dispose(){this.texture.dispose()}},jn=(e,t)=>{let n=(t<0?fn+t:t)*4;return{x:e.row[n],z:e.row[n+1],turn:e.row[n+2],kind:e.row[n+3]}},Mn=1e3,Nn=`
uniform highp sampler2D uPosts;
float gNook = -1.0, gHide = 0.0;
bool posted(float row) { return row > ${1000.5.toFixed(1)}; }
vec4 postOf(float row, float n) { return texelFetch(uPosts, ivec2(int(n < -0.5 ? n + ${fn.toFixed(1)} + 0.5 : n + 0.5), int(row + 0.5) - 1001), 0); }
float hiddenAt(float c, float P) { return smoothstep(${pn.from.toFixed(2)}, ${pn.in.toFixed(2)}, c) - smoothstep(P - ${pn.back.toFixed(2)}, P - ${pn.out.toFixed(2)}, c); }
`,Pn={none:0,held:1,holds:2,staff:4,arm:5,carried:6,first:7,second:8},Fn={pairs:.27,litters:.1,rests:.07,falls:.012,alone:[.62,.34],pair:[.5,.2],litter:[.58,.16]},G=12,In=1.25,Ln=1.1,Rn=1.12,zn={street:4.65,gate:2.2,open:5.6},Bn=.42,Vn=8.4,Hn=8,Un=[-1,-.34,.34,1],Wn=e=>{let t=e<=0?0:e>=1?1:e;return t*t*(3-2*t)},Gn=(e,t,n)=>e+(t-e)*n,Kn=class{line;rows;men;ground;nodes;trips=[];hits=[];missed=0;of;wins;free;sides;path;from;until;data=new Float32Array(16384);texture=new g(this.data,512,8,u,a);constructor(e,t,n,r,i,a,o=()=>0){this.line=e,this.rows=i,this.men=a,this.ground=o,this.texture.minFilter=this.texture.magFilter=f;let s=this.nodes=Math.max(2,Math.floor(e.length/G)+1);this.from=t.from*60,this.until=t.until*60,this.of=Array.from({length:i},()=>Array.from({length:a},()=>[])),this.path=qn(e),this.free=new Float32Array(s),this.wins=[];let c=new Uint8Array(s);for(let t=0;t<s;t++){let r=e.at(t*G),i=r.y>-9e3,a=!1;if(!i)for(let n=-8;n<=8&&!a;n++){let r=e.at(Math.max(0,t*G+n));a=r.narrow<.62&&r.y<-9e3}this.free[t]=a?zn.gate:i?Math.max(1.4,4.7*r.narrow-.4):r.narrow<.99?zn.street:zn.open,c[t]=a||i?1:0,this.wins.push(n({...r,x:this.path[t*G*4],z:this.path[t*G*4+1]},t).sort((e,t)=>e.from-t.from))}this.sides=Float32Array.from({length:s*2},(e,t)=>this.free[t>>1]);let l=[];for(let e=0;e<s;e++)if(c[e]){let t=e;for(;t+1<s&&c[t+1];)t++;let n=this.wins.slice(e,t+1).flat().sort((e,t)=>e.from-t.from),r=[];for(let e of n){let t=r.at(-1);t&&e.from<t[1]+45?t[1]=Math.max(t[1],e.to):r.push([e.from,e.to])}l.push({k0:Math.max(0,e-1),k1:Math.min(s-1,t+1),taken:r}),e=t}let u=new Map,d=(e,t,n,r)=>{let i=e*2+ +(t>0),a=u.get(i)??[];return c[e]||this.free[e]>zn.street+.01||a.some(([e,t])=>e<r&&t>n)?!1:(a.push([n,r]),u.set(i,a),!0)},p=Un.map(()=>new Float32Array(s).fill(-1e9)),m=Array.from({length:i},()=>new Float32Array(a).fill(-1e9)),h=r.map(()=>-1e9),g=r.map(()=>-1e9),_=[],v=this.until,y=v-this.from,b=t.parties/(y*.6),x=this.from,S=0;for(;x<v&&S<t.parties||_.length;){let e=_.length&&(_[0].t<=x||x>=v||S>=t.parties)?_.shift():null,n=this.trips.length,o=e?0:++S,u=e=>V(o*.7131+e*3.17),f=x;if(e)f=e.t;else{let e=(x-this.from)/y;x+=(.25+1.5*u(.1))/b/(.18+.82*Wn(e/.3)*(1-Wn((e-.5)/.35)))}let C=e?e.from.kind:u(.2)<Fn.litters?2:+(u(.2)<Fn.litters+Fn.pairs),w=C===2?Fn.litter:C===1?Fn.pair:Fn.alone,T=e?Un.indexOf(e.from.u):Math.floor(u(.3)*4)%4,E=e?e.from.v:w[0]+w[1]*u(.4),D=e?e.k:0,O=Un[T],ee=e?1:u(.5),k=`home`,A=s-1,j=null,M=-1;if(C===0&&Math.abs(O)===1&&ee<Fn.falls*2/.63?(k=`falls`,A=6+Math.floor(u(.6)*(s*.78-8))):C===0&&Math.abs(O)===1&&ee<(Fn.falls+Fn.rests)*2/.63&&(k=`wall`,A=6+Math.floor(u(.6)*(s*.78-8))),k!==`home`){for(;A<s-4&&(c[A]||c[A+1]||c[A-1]||this.free[A]>zn.street+.01);)A++;A>=s-4&&(k=`home`,A=s-1)}if(k===`home`&&r.length){for(let e=0;e<r.length;e++)r[e].side>0==O>0&&(M<0||h[e]<h[M])&&(M=e);M<0&&(M=0),j=r[M].way,A=Math.max(D+1,Math.min(s-1,Math.floor(r[M].s/G)))}let N=new Float32Array(A-D+1),P=p[T],te=In+(C===2?Rn:0),F=f+(e?3:0);for(let e=D;e<=A;e++){e>D&&(F+=G/(E*(.9+.2*V(o*1.37+e*.61))));let t=P[e],n=e+1<s?P[e+1]:t+4;F=Math.max(F,t+(n>t?Math.min(n-t,900)*Math.min(1,te/G):0)+Ln);for(let t of l)if(t.k0===e)for(let[e,n]of t.taken)F<n+2&&F+(t.k1-t.k0)*G/(E*.88)>e-8&&(F=n+2+5*u(.7));e===A&&j&&(F=Math.max(F,g[M],h[M]+3-(Jn(j)-6)/E)),N[e-D]=F}let ne=C+1,re=F+(j?Jn(j)/E:0),ie=e?e.row:Math.floor(u(.8)*i)%i,I=O>0?1:-1,L=e?e.who:[],ae=ie,R=0;if(k!==`home`&&(R=k===`wall`?F+260+900*u(.9):1/0,d(A,I,F-30,R+40)||(k=`home`)),k===`home`&&!j&&A<s-1){this.missed++;continue}for(let e=0;e<i&&L.length<ne;e++){ae=(ie+e)%i,L=[];let t=m[ae];for(let e=0;e<a&&L.length<ne;e++)t[e]<f-1&&L.push(e)}if(L.length<ne){this.missed++;continue}M>=0&&(h[M]=re,g[M]=F+(te+(C===2?Rn:0))/E+Ln);for(let e=D;e<=A;e++){let t=N[e-D];P[e]=t+(C===2?e<A?(N[e-D+1]-t)*Rn/G:Rn/E:0)}let oe={kind:C,u:O,v:E,h:V(o*.917+.3),k0:D,t:N,rises:!!e,end:k,up:R,home:j,last:k===`wall`?R:re};if(this.trips.push(oe),L.forEach((e,t)=>{this.of[ae][e].push({trip:n,role:C===0?V(o*.533+.7)<.62?Pn.staff:Pn.arm:C===1?t?Pn.holds:Pn.held:t===0?Pn.carried:t===1?Pn.first:Pn.second}),m[ae][e]=k===`wall`?1e9:oe.last}),k===`wall`){let e={t:R,from:oe,k:A,row:ae,who:L},t=_.length;for(;t>0&&_[t-1].t>e.t;)t--;_.splice(t,0,e)}if(this.until=Math.max(this.until,oe.last),k===`falls`){let e=this.goes(ae,L[0],F-.05);e&&this.hits.push({x:e.x,z:e.z,yaw:e.yaw,t:F,row:ae,man:L[0]})}}}widen(e){let t=this.nodes,n=this.free,r=this.sides,i=this.path,a=Math.floor(this.line.length);for(let o of[0,1]){let s=Float32Array.from({length:a+1},(t,n)=>{let r=i[n*4],s=i[n*4+1],c=Math.cos(i[n*4+2])*(o?1:-1),l=Math.sin(i[n*4+2])*(o?1:-1),u=3;for(;u<9.200000000000001&&!e(r+c*u,s+l*u);)u+=.3;let d=Math.abs(i[Math.min(a,n+3)*4+2]-i[Math.max(0,n-3)*4+2])/6;return Math.min(u-.8,Math.max(2.8,.3/Math.max(d,.001)))});for(let e=0;e<t;e++){let t=n[e];if(t>4.6){let n=Vn;for(let t=Math.max(0,e*G-G);t<=Math.min(a,e*G+G);t++)n=Math.min(n,s[t]);t=Math.max(2.4,n)}r[e*2+o]=t}}for(let e of[1,-1])for(let n=e>0?2:t*2-3;n>=0&&n<t*2;n+=e){let t=r[n-2*e];t!==void 0&&(r[n]=Math.min(r[n],t+2.4))}this.told=NaN}pressed(e,t){let n=0;for(let r of this.wins[e]){if(r.from>t+20)break;r.to<t-9||(n=Math.max(n,r.half*Wn((t-r.from+18)/12)*(1-Wn((t-r.to)/8))))}return n}at={x:0,z:0,yaw:0,y:0,own:0,role:0,sat:0,moving:0};goes(e,t,n){let r=this.of[e]?.[t];if(!r)return null;let i=null,a=0;for(let e of r){let t=this.trips[e.trip];if(n>=t.t[0]-(t.rises?3:0)&&n<t.last){i=t,a=e.role;break}}if(!i)return null;let o=this.at,s=i.t,c=s.length-1;if(o.role=a,o.sat=0,n>=s[c]&&i.end===`falls`)return null;let l=0,u=c;for(;u-l>1;){let e=l+u>>1;s[e]<=n?l=e:u=e}let d=Math.max(.1,s[l+1]-s[l]),f=Math.min(1,Math.max(0,(n-s[l])/d))*G,p=Math.max(1,.55/(G/d)),m=f/.5,h=(i.k0+l)*G+.5*(Math.floor(m)+Math.min(1,(m-Math.floor(m))*p));o.moving=+(n<s[c]&&n>s[0]&&(p<=1||(m-Math.floor(m))*p<1)),n>=s[c]&&(h=(i.k0+c)*G);let g=a===Pn.first?Rn:a===Pn.second?-1.12:0,_=a===Pn.held?.21:a===Pn.holds?-.21:0,v=n>s[c]?(n-s[c])*i.v:h-(i.k0+c)*G;if(i.home&&v+g>0){let e=this.on(i,i.k0+c,(i.k0+c)*G,s[c]),t=[{x:e.x,z:e.z},...i.home],n=v+g,r=0,l=Math.hypot(t[1].x-t[0].x,t[1].z-t[0].z);for(;n>l&&r<t.length-2;)n-=l,r++,l=Math.hypot(t[r+1].x-t[r].x,t[r+1].z-t[r].z);if(n>l)return null;let u=t[r],d=t[r+1],f=n/(l||1),p=Math.atan2(d.x-u.x,u.z-d.z),m=r?Math.atan2(u.x-t[r-1].x,t[r-1].z-u.z):e.yaw,h=r<t.length-2?Math.atan2(t[r+2].x-d.x,d.z-t[r+2].z):p,y=(e,t,n)=>e+(t-e-2*Math.PI*Math.floor((t-e+Math.PI)/(2*Math.PI)))*n;return o.yaw=n<.8?y(m,p,.5+.5*Wn(n/.8)):l-n<.8?y(p,h,.5*Wn(1-(l-n)/.8)):p,o.x=u.x+(d.x-u.x)*f+Math.cos(o.yaw)*_,o.z=u.z+(d.z-u.z)*f+Math.sin(o.yaw)*_,o.y=r===t.length-2?this.ground(o.x,o.z)+.5*Wn(n/1.2):-1e4,o.own=(i.k0+c)*G+v,o.moving=a===Pn.carried?0:1,o}let y=Math.min(this.line.length,Math.max(0,h+g)),b=Math.min(this.nodes-2,Math.floor(y/G)),x=this.on(i,b,y,n),{x:S,z:C,yaw:w}=x;if(a===Pn.carried&&(o.moving=0),i.end===`wall`&&n>s[c]){let e=n-s[c],t=i.up-n,r=x.way+(i.u>0?-Math.PI/2:Math.PI/2);w=x.way+(r-x.way)*Wn(e/1.6),o.sat=Wn((e-1.4)/2.8)*Wn((t-.3)/2.2),o.moving=0}else if(i.rises&&n<s[0]){let e=x.way+(i.u>0?-Math.PI/2:Math.PI/2);w=e+(x.way-e)*Wn((n-s[0]+3)/2),o.moving=0}return o.yaw=w,o.x=S+Math.cos(w)*_,o.z=C+Math.sin(w)*_,o.y=x.y,o.own=h+g+.6*Math.abs(x.lat),o}spot_={x:0,z:0,yaw:0,way:0,y:0,lat:0};on(e,t,n,r){let i=this.path,a=Math.min(i.length/4-2,Math.floor(n)),o=a*4,s=n-a,c=i[o+3],l=i[o+7],u=i[o]+(i[o+4]-i[o])*s,d=i[o+1]+(i[o+5]-i[o+1])*s,f=i[o+2]+(i[o+6]-i[o+2])*s,p=Math.min(this.nodes-1,t+1),m=Math.min(1,Math.max(0,n/G-t)),h=+(e.u>0),g=(e.k0+e.t.length-1)*G,_=e.end===`falls`?Wn((n-g+40)/34):0,v=Gn(this.free[t],this.free[p],m),y=Gn(Gn(this.sides[t*2+h],this.sides[p*2+h],m),v,_),b=Gn(this.pressed(t,r),this.pressed(p,r),m),x=+(Math.abs(e.u)===1),S=e.u>0?1:-1,C=y-1.05,w=Math.min(1,b/2),T=t=>Math.sin(t*.045+e.h*50)*.6+Math.sin(t*.11+e.h*90)*.4,E=Math.max(0,C/3-.42)*(1-w),D=t=>{let n=e.u*C+E*T(t);return n+(S*Math.max(Math.abs(n),Math.min(y-.35-.55*(1-x),b+.6+.6*x+Math.max(0,y-b-1.7)*(x*.5+.42*e.h)))-n)*w},O=D(n),ee=D(n+.5)-O,k=e.k0+e.t.length-1,A=S*(y-Bn),j=e.end===`home`?0:Wn((n-(k*G-7))/7),M=e.rises?1-Wn((n-e.k0*G)/7):0,N=Math.max(j,M);N>0&&(ee=ee*(1-N)+(A-O)*((j>0?6:-6)*N*(1-N))/14,O+=(A-O)*N);let P=this.spot_;return P.way=f,P.yaw=f+Math.atan2(ee,.5),P.x=u+Math.cos(f)*O,P.z=d+Math.sin(f)*O,P.y=c>-9e3&&l>-9e3?c+(l-c)*s:-1e4,P.lat=O,P}told=NaN;nearAt=new Float64Array(8);tell(e){if(e<this.from-1||e>this.until+1)return!1;if(e===this.told)return!0;this.told=e;for(let t=0;t<this.rows;t++)for(let n=0;n<this.men;n++){let r=(t*256*2+n*2)*4,i=this.goes(t,n,e),a=this.data;i?(a[r]=i.x,a[r+1]=i.z,a[r+2]=i.yaw,a[r+3]=i.y,a[r+4]=i.own,a[r+5]=i.role,a[r+6]=i.sat,a[r+7]=i.moving):a[r+5]=0}return this.texture.needsUpdate=!0,!0}man(e,t,n){let r=(e*256*2+t*2)*4,i=this.data;return i[r+5]?(n[0]=i[r],n[1]=i[r+1],i[r+3]):null}near(e,t,n){let r=1/0,i=this.data;for(let a=0,o=e*256*8;a<this.men;a++,o+=8)if(i[o+5]){let e=i[o]-t,a=i[o+1]-n,s=e*e+a*a;s<r&&(r=s)}return this.nearAt[e]=Math.sqrt(r)}dispose(){this.texture.dispose()}};function qn(e){let t=Math.ceil(e.length)+2,n=Array.from({length:t},(t,n)=>e.at(Math.min(n,e.length))),r=new Float64Array(t).fill(Hn),i=new Float64Array(t*4);for(let e=0;e<t;e++)if(e<2||e>t-4||n[e].narrow<.62||n[e].y>-9e3)for(let t=-10;t<=10;t++)r[e+t]!==void 0&&(r[e+t]=Math.min(r[e+t],Math.max(0,Math.abs(t)-2)));let a=n.map(e=>e.x),o=n.map(e=>e.z);for(let e=0;e<2;e++){let e=e=>e.map((t,n)=>{let i=Math.floor(r[n]),a=0;for(let t=-i;t<=i;t++)a+=e[n+t];return a/(2*i+1)});a=e(a),o=e(o)}let s=n[0].yaw;for(let e=0;e<t;e++){let r=Math.max(0,e-1),c=Math.min(t-2,e+1),l=a[c]-a[r],u=o[c]-o[r],d=Math.hypot(l,u)>.2?Math.atan2(l,-u):s;d=s+(d-s-2*Math.PI*Math.floor((d-s+Math.PI)/(2*Math.PI))),i.set([a[e],o[e],s=d,n[e].y],e*4)}return i}var Jn=e=>{let t=0;for(let n=1;n<e.length;n++)t+=Math.hypot(e[n].x-e[n-1].x,e[n].z-e[n-1].z);return t+6};function Yn(e,t,n){let r=t.line.p,i=n,a=-1;for(let t=1;t<r.length;t++){let n=r[t-1],o=r[t],s=o.x-n.x,c=o.z-n.z,l=s*s+c*c||1,u=Math.min(1,Math.max(0,((e.x-n.x)*s+(e.z-n.z)*c)/l)),d=Math.hypot(n.x+s*u-e.x,n.z+c*u-e.z);d<i&&(i=d,a=n.s+(o.s-n.s)*u)}if(a<0)return null;let o=t.off+Math.max(0,a-t.at)/t.v,s=t.off+(a-t.at+t.long)/t.v;return s>t.off&&o<t.came?{from:o,to:Math.min(s,t.came+30),off:i}:null}var Xn=`
uniform highp sampler2D uEach;
float gSat = 0.0, gShort = 1.0;
vec4 eachAt(float row, float n, int k) { return texelFetch(uEach, ivec2(int(n + 0.5) * 2 + k, int(row + 0.5)), 0); }
`,K={long:2.4,short:2,own:1.4,deep:2.2,ranks:1.4,tail:.25,open:.08,side:.4,man:.06,turn:1.1},Zn=K.long+K.short+K.own,Qn=Zn+K.deep*K.ranks,$n=e=>{let t=Math.min(1,Math.max(0,(e-.25)/.45));return t*t*(3-2*t)};function er(e){let t=e(-.9),n=e(-.45),r=e(0),i=e(.45),a=e(.9);return[(2*t+2*n+r)/5,(2*a+2*i+r)/5]}function tr(e,t,n,r,i,a,o,s){let c=Math.floor(e/(s*.5)+.5)*s*.5,l=Math.min(1,Math.max(0,c/o*.5+.5)),u=i+(a-i)*l,d=V(r*53.9)-.5,f=K.deep*(.5+.5*Math.sin(c*1.9+n*.7))*Math.min(K.ranks,Math.max(0,t))+K.tail*Math.max(0,t-K.ranks);return{x:u*(K.open*c+K.side*Math.sin(c*.45+n*.7)+K.man*d),z:u*(K.long*Math.sin(c*.21+n*1.3)+K.short*Math.sin(c*.63+n*2.9)+K.own*Math.sin(c*3.1+n*2.1)+f),turn:u*K.turn*d}}var nr=e=>e.toFixed(3),rr=`
vec3 tornOf(vec2 a, float row, float seed, vec2 shade, float half_, float file) {
 a.x = floor(a.x / (file * 0.5) + 0.5) * file * 0.5;
 float w = mix(shade.x, shade.y, clamp(a.x / half_ * 0.5 + 0.5, 0.0, 1.0)), h = hash11(seed * 53.9) - 0.5;
 float lag = ${nr(K.deep)} * (0.5 + 0.5 * sin(a.x * 1.9 + row * 0.7)) * min(${nr(K.ranks)}, max(0.0, a.y)) + ${nr(K.tail)} * max(0.0, a.y - ${nr(K.ranks)});
 return w * vec3(${nr(K.open)} * a.x + ${nr(K.side)} * sin(a.x * 0.45 + row * 0.7) + ${nr(K.man)} * h,
 ${nr(K.long)} * sin(a.x * 0.21 + row * 1.3) + ${nr(K.short)} * sin(a.x * 0.63 + row * 2.9) + ${nr(K.own)} * sin(a.x * 3.1 + row * 2.1) + lag, ${nr(K.turn)} * h);
}
`,ir=(e,t)=>Math.max(0,e)+Math.min(1,Math.max(0,t))*.98,ar=.34,or=.56,sr=4,cr=2.4,lr=.03;function ur(e,t){let n=Math.floor(t),r=Math.abs(e);return e<0&&n===0?Math.min(.5,.1*r):(ue[n===4&&r<9?6:n===5&&r>5.3?7:n]??0)*r*oe(t).stout}var dr=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function fr(e,t,n,r,i=n){let a=e+(t?or:ar),o=1-Math.abs(n)/(sr*(e+ar));return o<=0?0:a*Math.min(1,Math.max(-1,i/lr))*o*(1-dr(.7*a,e+cr,Math.abs(r)))}var pr=class{trees;data=new Float32Array(165888);texture=new g(this.data,576,72,u,a);at=new t(0,0,0,0);eye=new o;far=new Float32Array(41472);x=NaN;z=NaN;listed=-1;spilt=0;constructor(e){this.trees=e,this.texture.minFilter=this.texture.magFilter=f}update(e,t){if(this.at.z=1-dr(90*.7,112,t),this.eye.set(e.x,e.z),this.at.z<=0)return;this.trees.update(e);let n=Math.round(e.x/48)*48,r=Math.round(e.z/48)*48;(n!==this.x||r!==this.z||this.listed!==this.trees.listed)&&(this.x=n,this.z=r,this.listed=this.trees.listed,this.fill(n-144,r-144))}fill(e,t){let n=this.data.fill(0),r=this.far.fill(1/0),i=this.trees.list,a=0;this.spilt=0;for(let o=0;o<this.trees.count*4;o+=4){let s=i[o]-e,c=i[o+1]-t;if(s<-8||c<-8||s>296||c>296)continue;let l=ur(i[o+2],i[o+3]);if(l<=0)continue;let u=Math.hypot(sr*(l+ar),l+cr);for(let e=Math.max(0,Math.floor((s-u)/4));e<=Math.min(71,Math.floor((s+u)/4));e++)for(let t=Math.max(0,Math.floor((c-u)/4));t<=Math.min(71,Math.floor((c+u)/4));t++){let i=s-(e+.5)*4,o=c-(t+.5)*4,d=Math.hypot(Math.max(0,Math.abs(i)-2),Math.max(0,Math.abs(o)-2));if(d>=u)continue;let f=(t*72+e)*8,p=i,m=o,h=l,g=d-u;for(let e=0;e<8;e++){if(!(g<r[f+e]))continue;let t=(f+e)*4,i=r[f+e],a=n[t],o=n[t+1],s=n[t+2];if(n[t]=p,n[t+1]=m,n[t+2]=h,r[f+e]=g,p=a,m=o,h=s,g=i,g===1/0)break}g!==1/0&&this.spilt++,a=1}}this.at.set(e,t,this.at.z,a),this.texture.needsUpdate=!0}round(e,t,n,r,i,a=!1,o=0,s=0){i[0]=e,i[1]=t;let c=a?this.at.w:this.at.z*this.at.w*(1-dr(90,112,Math.hypot(e-this.eye.x,t-this.eye.y)));if(c<=0)return;let l=Math.floor((e-this.at.x)/4),u=Math.floor((t-this.at.y)/4);if(l<0||u<0||l>=72||u>=72)return;let d=e-this.at.x-(l+.5)*4,f=t-this.at.y-(u+.5)*4,p=Math.cos(n),m=Math.sin(n),h=0;for(let e=0,t=(u*72+l)*8*4;e<8&&this.data[t+2]>0;e++,t+=4){let e=d-this.data[t],n=f-this.data[t+1],i=e*p+n*m;h+=fr(this.data[t+2],r,i,e*m-n*p,i-o*p-s*m)}i[0]=e+p*h*c,i[1]=t+m*h*c}dispose(){this.texture.dispose()}},mr=e=>Number.isInteger(e)?e.toFixed(1):String(e),hr=`
uniform highp sampler2D uWoods; uniform vec4 uWoodsAt; uniform vec2 uWoodsEye;
vec2 roundTrunks(vec2 p, vec2 sway, float yaw, bool horse) {
 float how = uWoodsAt.z * uWoodsAt.w;
 if (how <= 0.0) return p;
 how *= 1.0 - smoothstep(${mr(90)}, ${mr(112)}, distance(p, uWoodsEye));
 vec2 q = (p - uWoodsAt.xy) / ${mr(4)}, c = floor(q);
 if (how <= 0.0 || c.x < 0.0 || c.y < 0.0 || c.x > ${mr(71)} || c.y > ${mr(71)}) return p;
 q = (q - c - 0.5) * ${mr(4)};
 vec2 side = vec2(cos(yaw), sin(yaw)); float by = 0.0, own = dot(sway, side);
 for (int j = 0; j < 8; j++) {
 vec4 t = texelFetch(uWoods, ivec2(int(c.x) * 8 + j, int(c.y)), 0);
 if (t.z <= 0.0) break;
 vec2 v = q - t.xy; float e = dot(v, side), a = abs(v.x * side.y - v.y * side.x);
 float w = t.z + (horse ? ${mr(or)} : ${mr(ar)}), u = 1.0 - abs(e) / (${mr(sr)} * (t.z + ${mr(ar)}));
 if (u > 0.0) by += w * clamp((e - own) / ${mr(lr)}, -1.0, 1.0) * u * (1.0 - smoothstep(0.7 * w, t.z + ${mr(cr)}, a));
 }
 return p + side * by * how;
}
`,gr={privates:[164.7,6.7],grenadiers:[170,5],jaegers:[161,5],strelki:[160,4],guard:[176,5],fusiliers:[164.5,6],frGrenadiers:[171,5],voltigeurs:[157,4],frLight:[162,5],frGuard:[173,5]};function _r(e,t=!1){let n=e.side===`russia`,r=/дивизия|корпус|арьергард|колонна/i.test(e.name),i=gr;return t?n?i.strelki:i.voltigeurs:e.arm===`guard`||/^гвардейская пехота/i.test(e.name)?n?i.guard:i.frGuard:e.arm===`grenadiers`||/гренад[её]рская дивизия/i.test(e.name)?n?i.grenadiers:i.frGrenadiers:e.arm===`light-infantry`||!r&&/егерск|л[её]гкий полк/i.test(e.name)?n?i.jaegers:i.frLight:n?i.privates:i.fusiliers}var vr={out:.3,loose:.08},yr=e=>{let t=Math.min(.992,Math.max(.008,e));return(t**.135-(1-t)**.135)/.1975};function br(e,t,n,r,[i,a]=gr.privates){let o=V(t*23.7);if(r&&e>=0&&V(t*29.3)>=vr.out){let t=Math.max(1,n.ranks),r=Math.max(1,n.columnFiles)*.5,i=(Math.floor(e/t)+.5)/r,a=e%t;o=((a<.5?2:+(a>1.5))+(i-Math.floor(i)))/3+(o-.5)*2*vr.loose}return(i+a*yr(o))/167}var xr=([e,t])=>Math.round(e*10)+t/20,Sr=e=>Number.isInteger(e)?e.toFixed(1):String(e),Cr=`
float statureOf(float n, float seed, vec4 g, vec4 h, bool companies, float tall) {
 float p = hash11(seed * 23.7);
 if (companies && n > -0.5 && hash11(seed * 29.3) >= ${Sr(vr.out)}) {
 float R = max(1.0, g.y), file = floor(n / R + 0.0001), r = n - file * R;
 p = ((r < 0.5 ? 2.0 : r > 1.5 ? 1.0 : 0.0) + fract((file + 0.5) / (max(1.0, h.x) * 0.5))) / 3.0 + (p - 0.5) * ${Sr(2*vr.loose)};
 }
 p = clamp(p, 0.008, 0.992);
 return (floor(tall) * 0.1 + fract(tall) * 20.0 * (pow(p, 0.135) - pow(1.0 - p, 0.135)) / 0.1975) / ${Sr(167)};
}
`,wr={grenadiers:.9,over22:.6,recruits:.15,young:.25,frGrenadiers:.95,voltigeurs:.3,fusiliers:.05};function Tr(e,t=!1){let n=_r(e,t),r=wr;return e.side===`russia`?{share:n===gr.grenadiers||n===gr.guard?r.grenadiers:r.over22*(1-r.young)+r.recruits*r.young,waxed:!0,right:!1}:n===gr.frGrenadiers||n===gr.frGuard?{share:r.frGrenadiers,waxed:!1,right:!1}:t?{share:r.voltigeurs,waxed:!1,right:!1}:{share:r.fusiliers,waxed:!1,right:!0}}var Er=e=>Math.round(e.share*100)+(e.waxed?128:0)+(e.right?256:0),Dr=(e,t)=>e>=0&&Math.floor(e/Math.max(1,t.ranks))+.5>t.files-Math.max(1,t.columnFiles)*.5,Or=`
bool onRight(float n, vec4 g, vec4 h, float lip) { return lip > 255.5 && n > -0.5 && floor(n / max(1.0, g.y) + 0.0001) + 0.5 > g.x - max(1.0, h.x) * 0.5; }
float tallOf(float n, vec4 g, vec4 h, vec4 own) { return onRight(n, g, h, own.y) ? ${xr(gr.frGrenadiers).toFixed(3)} : own.x; }
float waxOf(float lip) { return mod(floor(lip / 128.0 + 0.0001), 2.0); }
float lipOf(float n, float kind, vec4 g, vec4 h, float lip) {
 float share = mod(lip, 128.0) * 0.01;
 if (kind > 2.5) return kind < 3.5 ? 0.0 : waxOf(lip) > 0.5 ? ${wr.grenadiers.toFixed(2)} : share;
 return onRight(n, g, h, lip) ? ${wr.frGrenadiers.toFixed(2)} : share;
}
bool moustached(float seed, float share) { return hash11(seed * 47.3) < share; }
vec3 waxed(vec3 hair, float wax) { return mix(hair, vec3(0.085, 0.066, 0.055), 0.55 * wax); }
`,kr={dust:[.56,.5,.4,.85],mud:[.17,.125,.085,.95]},Ar=e=>e>=4&&e<=10?kr.dust:kr.mud,jr={from:.008,more:.045,band:.004,wound:.022,head:.45},Mr=e=>1-Math.exp(-Math.max(0,e)/45);function Nr(e,t){let n=V(e*61.7)<jr.from+jr.more*t,r=V(e*67.1),i=V(e*19.3);return{dust:.3+.7*V(e*13.1),soot:t*(.45+.55*V(e*17.9)),faded:i*i,hatless:n,band:n&&r<jr.head?1:r>1-jr.band-jr.wound*t?V(e*71.3)<.5?2:3:0}}var Pr=e=>Number.isInteger(e)?e.toFixed(1):String(e),Fr=`
vec3 hairOf(float h) { return h < 0.3 ? vec3(0.13, 0.095, 0.075) : h < 0.62 ? vec3(0.23, 0.155, 0.105) : h < 0.82 ? vec3(0.36, 0.25, 0.16) : h < 0.94 ? vec3(0.52, 0.4, 0.26) : vec3(0.47, 0.45, 0.43); }
`,Ir=`
vec4 marksOf(float seed, float fought) {
 bool lost = hash11(seed * 61.7) < ${Pr(jr.from)} + ${Pr(jr.more)} * fought; float w = hash11(seed * 67.1), old = hash11(seed * 19.3);
 float band = lost && w < ${Pr(jr.head)} ? 1.0 : w > 1.0 - ${Pr(jr.band)} - ${Pr(jr.wound)} * fought ? (hash11(seed * 71.3) < 0.5 ? 2.0 : 3.0) : 0.0;
 return vec4(0.3 + 0.7 * hash11(seed * 13.1), fought * (0.45 + 0.55 * hash11(seed * 17.9)), old * old, band + (lost ? 10.0 : 0.0));
}
`,Lr=(e,t)=>`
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
`,Rr={shoulder:0,levelled:1,aim:2,load:3,foot:4,none:5,right:6,trail:7,bare:8,muzzle:9,crook:10,prime:11,back:12,forth:13,knees:14},zr={up:.55,shot:2.4,down:3.2,primed:6.6,butt:7.6,loaded:17,done:17.9,slow:.9,spread:.2,ready:-12,over:40,late:9},Br=zr.shot+(zr.done-zr.shot)/zr.slow+.6,Vr={loaded:20,done:20.9,go:6,lift:.6},Hr={from:75,more:110,turn:1.3},Ur=[[.48,Rr.foot],[.72,Rr.muzzle],[.9,Rr.crook],[2,Rr.right]],Wr=[[.5,Rr.shoulder],[.82,Rr.right],[2,Rr.trail]],q=e=>Number.isInteger(e)?e.toFixed(1):String(e),J=zr,Gr=e=>e.map(([t,n],r)=>r===e.length-1?q(n):`h < ${q(t)} ? ${q(n)} : `).join(``),Kr=`
vec3 hdBetween(float a, float b, float k) { return vec3(a, b, smoothstep(0.0, 1.0, k)); }
float hdPick(float seed, float n, bool road) { float h = hash11(seed * 71.9 + mod(n, 64.0) * 0.377); return road ? (${Gr(Wr)}) : (${Gr(Ur)}); }
vec3 restAt(float time, float seed, bool road) {
 float P = ${q(Hr.from)} + ${q(Hr.more)} * hash11(seed * 37.9), u = time / P + hash11(seed * 53.1), n = floor(u);
 return hdBetween(hdPick(seed, n - 1.0, road), hdPick(seed, n, road), (u - n) * P / ${q(Hr.turn)});
}
float paceOf(float t, float seed) { return t < ${q(J.shot)} ? t : ${q(J.shot)} + (t - ${q(J.shot)}) * (${q(J.slow)} + ${q(J.spread)} * hash11(seed * 27.1)); }
vec3 hdLoad(float t) { return t < ${q(J.primed)} ? hdBetween(2.0, 11.0, (t - ${q(J.shot)}) / ${q(+(J.down-J.shot).toFixed(3))}) : hdBetween(11.0, 3.0, (t - ${q(J.primed)}) / ${q(+(J.butt-J.primed).toFixed(3))}); }
vec3 volleyAt(float tau, float seed) {
 float h = hash11(seed * 3.7), ready = ${q(J.ready)} + 3.0 * h, over = ${q(J.over)} + ${q(J.late)} * h, end = over + ${q(Hr.turn)};
 vec3 rest = restAt(tau < ready || tau > end ? uTime : tau < 0.0 ? uTime - tau + ready : uTime + end - tau, seed, false);
 if (tau < ready || tau > end) return rest;
 if (tau < 0.0) return hdBetween(rest.y, 0.0, (tau - ready) / ${q(Hr.turn)});
 if (tau < ${q(J.shot)}) return hdBetween(0.0, 2.0, tau / ${q(J.up)});
 float t = paceOf(tau, seed);
 if (t < ${q(J.loaded)}) return hdLoad(t);
 if (tau < over) return hdBetween(3.0, 0.0, (t - ${q(J.loaded)}) / ${q(+(J.done-J.loaded).toFixed(3))});
 return hdBetween(0.0, rest.y, (tau - over) / ${q(Hr.turn)});
}
vec3 roundAt(float c, float P, float seed) {
 float ready = hash11(seed * 2.9) < 0.5 ? 0.0 : 6.0, go = P - ${q(Vr.go)}, full = min(${q(Vr.loaded)}, go - 1.5);
 if (c < ${q(J.shot)}) return hdBetween(0.0, 2.0, c / ${q(J.up)});
 if (c < full) return hdLoad(c);
 if (c < go - ${q(Vr.lift)}) return hdBetween(3.0, ready, (c - full) / ${q(+(Vr.done-Vr.loaded).toFixed(3))});
 if (c < P - 1.0) return hdBetween(ready, 7.0, (c - go + ${q(Vr.lift)}) / ${q(Vr.lift)});
 return hdBetween(7.0, 0.0, (c - P + 1.0) / 0.8);
}
`,qr={step:1.9,front:23,frontMore:8,pair:28.5,pairMore:7,wait:2,rest:24},Jr={down:1.9,out:2.9,change:3.4,up:4.5,again:4.6,offer:1.7,hip:4.4},Y=e=>{let t=String(+e.toFixed(4));return t.includes(`.`)?t:`${t}.0`},Yr=qr,X=Jr,Xr=zr,Zr=`
float filesInto(float since, float span, float place, float file, float own, float every, float more) {
 float P = every + more * own, c = since - place * ${Y(Yr.step)} - 0.5 * file, n = floor(c / P), u = c - n * P - (n > 0.5 ? ${Y(Yr.wait)} * hash11(own * 17.3 + n * 3.7) : 0.0);
 return c < 0.0 || u < 0.0 || since - u > span ? -1.0 : u;
}
vec4 fileAt(float since, float span, float place, float rank, float seed, float file) {
 float t = 30.0; vec3 hands = vec3(0.0, 0.0, -1.0);
 if (since < 0.0) t = since;
 else if (since > span + ${Y(Yr.rest)}) t = since - span + 14.0;
 else {
 bool front = rank < 0.5;
 float u = filesInto(since, span, place, file, front ? hash11(seed * 19.7) : file, front ? ${Y(Yr.front)} : ${Y(Yr.pair)}, front ? ${Y(Yr.frontMore)} : ${Y(Yr.pairMore)});
 if (u >= 0.0) {
 if (front) t = u;
 else if (rank < 1.5) {
 if (u < ${Y(X.down)}) t = u;
 else if (u < ${Y(X.change)}) hands = vec3(${Y(Rr.aim)}, ${Y(Rr.back)}, (u - ${Y(X.down)}) / ${Y(X.out-X.down)});
 else if (u < ${Y(X.up)}) hands = vec3(${Y(Rr.back)}, ${Y(Rr.aim)}, (u - ${Y(X.change)}) / ${Y(X.up-X.change)});
 else t = max(${Y(Xr.up)}, u - ${Y(X.again)});
 }
 else if (u < ${Y(X.change)}) hands = vec3(${Y(Rr.shoulder)}, ${Y(Rr.forth)}, max(0.0, (u - ${Y(X.offer)}) / ${Y(X.out-X.offer)}));
 else if (u < ${Y(X.hip)}) { hands = vec3(${Y(Rr.forth)}, ${Y(Rr.prime)}, (u - ${Y(X.change)}) / ${Y(X.hip-X.change)}); t = ${Y(Xr.down)}; }
 else t = ${Y(Xr.shot)} + ${Y(Xr.down-Xr.shot)} / (${Y(Xr.slow)} + ${Y(Xr.spread)} * hash11(seed * 27.1)) + u - ${Y(X.hip)};
 }
 }
 return vec4(hands.z < 0.0 ? volleyAt(t, seed) : hdBetween(hands.x, hands.y, hands.z), t);
}
`,Qr=[ke.russia,ke.eagle,ke.ensign],$r={hero:[20,14],near:[12,8],far:[5,4],mark:[4,3]};function ei(e,t){let n=new re,{side:r,pole:i,under:a}=Qr[e],o=t===`hero`,s=t===`far`||t===`mark`,c=o?8:s?3:5,l=I.musket,u=e===0?.0175:e===1?.017:.013,d=(e,t,r,i,a)=>{n.sheet([[e,t],[r,i]].map(([e,t])=>[0,1,2].map(n=>{let r=n*Math.PI*2/3,i=Math.cos(r),a=Math.sin(r);return{p:[i*t,e,a*t],n:[i,0,a]}})),l,a)};if(s?d(0,u,i,u,P.wood):n.cap([0,0,0],[0,i,0],u,u*.86,l,P.wood,c,0),s)e===0?d(i,.045,i+.25,.002,P.metal):e===1&&(d(i,.045,i+.2,.03,P.metal),n.sheet([[.1,.09],[.22,.14]].map(([e,t])=>[-1,1].map(n=>({p:[n*t,i+e,0],n:[0,0,1]}))),l,P.metal,{closed:!1}));else if(e===0){n.cap([0,i-.01,0],[0,i+.05,0],.02,.016,l,P.metal,c,0),n.cap([0,i+.04,0],[0,i+.11,0],.012,.05,l,P.metal,8,0,[1,.22]).cap([0,i+.11,0],[0,i+.25,0],.05,.002,l,P.metal,8,0,[1,.22]);for(let[e,t]of[[.03,.5],[.045,.42]])n.cap([0,i+.02,-.012],[e*.7,i-t*.5,-.03],.005,.005,l,P.steel,4,0).cap([e*.7,i-t*.5,-.03],[e,i-t,-.026],.005,.005,l,P.steel,4,0),n.ell([e,i-t-.015,-.026],[.014,.018,.014],l,P.steel,6,4).cap([e,i-t-.03,-.026],[e,i-t-.1,-.026],.013,.018,l,P.steel,6,0)}else if(e===1){let e=i;n.box(.11,.045,.045,[0,e+.022,0],l,P.metal),n.ell([0,e+.125,0],[.034,.062,.03],l,P.metal,8,6).ell([.022,e+.205,-.004],[.018,.022,.018],l,P.metal,6,3).cap([.03,e+.203,-.004],[.056,e+.196,-.004],.008,.002,l,P.metal,4,0),n.cap([0,e+.1,.012],[0,e+.05,.03],.024,.03,l,P.metal,6,0,[1,.3]);for(let t of[-1,1]){n.cap([t*.022,e+.155,.006],[t*.085,e+.19,.01],.026,.024,l,P.metal,6,0,[1,.3]);for(let r=0;r<4;r++)n.cap([t*(.06+r*.012),e+.17+r*.006,.01],[t*(.07+r*.022),e+.07+r*.012,.014],.014,.005,l,P.metal,4,0,[1,.4]);n.cap([t*.018,e+.075,0],[t*.02,e+.045,-.004],.01,.012,l,P.metal,4,0)}}else n.cap([0,i,0],[0,i+.1,0],.016,.001,l,P.steel,c,0);let f=n.bone.length,[p,m]=$r[t];n.sheet(Array.from({length:m+1},(e,t)=>Array.from({length:p+1},(e,n)=>({p:[n/p*r,i-a-r+t/m*r,0],n:[0,0,1]}))),l,P.cloth,{closed:!1});let g=n.geometry(),_=g.getAttribute(`tint`),v=new Float32Array(n.bone.length);for(let t=0;t<n.bone.length;t++)v[t]=e+1+(t>=f?10:0),t>=f&&_.setXY(t,1,0);return g.setAttribute(`kit`,new h(v,1)),g}function ti(e,t,n=L){let i=e===`mark`,a=R(i?`far`:e,t,{cut:n}),o=a.getAttribute(`bone`),s=[],c=a.getIndex();if(!i)for(let e=0;e<c.count;e+=3)o.getX(c.getX(e))!==I.musket&&s.push(c.getX(e),c.getX(e+1),c.getX(e+2));let l=[...i?[]:[a],...Qr.map((t,n)=>ei(n,e))],u=new r,d=s;for(let[e,t]of[[`position`,3],[`normal`,3],[`bone`,1],[`part`,1],[`tint`,2],[`worn`,1],[`kit`,1]]){let n=new Float32Array(l.reduce((e,t)=>e+t.getAttribute(`position`).count,0)*t),r=0;for(let i of l){let a=i.getAttribute(e),o=i.getAttribute(`position`).count*t;a&&n.set(a.array.subarray(0,o),r),r+=o}u.setAttribute(e,new h(n,t))}let f=0;for(let e of l){if(e!==a){let t=e.getIndex();for(let e=0;e<t.count;e++)d.push(t.getX(e)+f)}f+=e.getAttribute(`position`).count}u.setIndex(d),a.dispose();for(let e of l)e.dispose();return u}var ni=e=>Number.isInteger(e)?e.toFixed(1):String(+e.toFixed(5)),ri=e=>`(k < 1.5 ? ${ni(e(Qr[0]))} : k < 2.5 ? ${ni(e(Qr[1]))} : ${ni(e(Qr[2]))})`,ii={own:`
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
 float mine = colourOf(aSlot) - 1.0, k = mine < ${ni(Ee.eagle*100-.5)} ? 1.0 : mine < ${ni(Ee.ensign*100-.5)} ? 2.0 : 3.0, off_ = distance(at, uEye);
 bool silk = kit > 9.5;
 if (kit > 0.5 && abs(mod(kit, 10.0) - k) > 0.5 || off_ > 3000.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 vCloth = vec3(0.0);
 if (silk) p.xz = vec2(0.0);
 else if (kit > 0.5 && part > ${ni(P.wood-.5)} && part < ${ni(P.wood+.5)}) p.xz *= max(1.0, off_ * 0.0125);
#endif
`,hold:`
#ifdef COLOURS
 {
 float on = smoothstep(0.0, 3.0, -U(9, row).z);
 mq.z = 0.0; mt = vec3(${We.heel.map(ni).join(`, `)});
 ma = mix(${ni(We.lean)}, ${ni(We.onward)}, on) + 0.012 * sin(uTime * 0.8 + seed * 50.0) + (goes ? 0.014 * sin(ph * 12.566) : 0.0);
 mr = ${ni(We.aside)} + 0.03 * (hash11(seed * 15.1) - 0.5) + 0.008 * sin(uTime * 0.57 + seed * 23.0);
 twist = 0.0; toL = sL; toR = sR; lowL = lowR = false;
 aR = armTo(rz(rx(vec3(0.0, ${ni(We.right)}, 0.0), ma), mr) + mt + vec3(0.02, 0.0, 0.012) - toR, 1.0, false);
 aL = armTo(rz(rx(vec3(0.0, ${ni(We.left)}, 0.0), ma), mr) + mt + vec3(-0.026, 0.0, 0.0) - toL, -1.0, false);
 flash = 0.0;
 }
#endif
`,hang:`
#ifdef COLOURS
 if (silk) {
 float side = ${ri(e=>e.side)}, foot_ = ${ri(e=>e.pole-e.under-e.side)}, s = position.x / side, v = (position.y - foot_) / side, go = U(8, row).w;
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
`},ai={own:`
#ifdef COLOURS
varying vec3 vCloth;
uniform sampler2D uCloths;
vec3 dyeOf(float i) { return ${De.slice(0,-1).map((e,t)=>`i < ${ni(t+.5)} ? ${oi(e)} : `).join(``)}${oi(De.at(-1))}; }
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
`};function oi(e){let t=parseInt(e.slice(1),16);return`vec3(${[t>>16,t>>8&255,t&255].map(e=>(e/255).toFixed(3)).join(`, `)})`}var si=`#d9ab45`,ci=`#8f6a22`,li=`#33583a`,ui=`#1d1a18`,di=`#c9732b`,fi=(e,t,n,r,i,a=0)=>{e.beginPath(),e.ellipse(t,n,r,i,a,0,Math.PI*2),e.fill()};function pi(e,t,n,r,i=.32){e.fillStyle=r,e.strokeStyle=r,e.lineWidth=n*.22;for(let r of[-1,1]){e.beginPath(),e.arc(0,0,t,Math.PI/2,r>0?-Math.PI/2+i:Math.PI*1.5-i,r>0),e.stroke();let a=Math.round((Math.PI-i)*t/(n*.95));for(let o=1;o<=a;o++){let s=Math.PI/2-r*((Math.PI-i)*o)/a;for(let i of[-1,1])fi(e,Math.cos(s)*(t+i*n*.42),Math.sin(s)*(t+i*n*.42),n*.62,n*.24,s-Math.PI/2*r+i*r*.62)}}}function mi(e,t,n,r){e.fillStyle=si,fi(e,t-r*.42,n,r*.42,r*.6,-.35),fi(e,t+r*.42,n,r*.42,r*.6,.35),e.fillRect(t-r*.72,n+r*.34,r*1.44,r*.3),fi(e,t,n-r*.72,r*.17,r*.17),e.fillStyle=ci,e.fillRect(t-r*.05,n-r*.5,r*.1,r*.82)}function hi(e,t,n){e.fillStyle=ui,e.strokeStyle=ui,e.lineCap=`round`;for(let n of[-1,1]){for(let r=0;r<8;r++){let i=(-18+r*14.5)*(Math.PI/180),a=t*(.5+.17*Math.sin(r/7*Math.PI));fi(e,n*(t*.13+Math.cos(i)*a*.55),-t*.06-Math.sin(i)*a*.55,a*.52,t*.055,n>0?-i:i)}fi(e,n*t*.24,-t*.2,t*.2,t*.13,n*-.9),e.lineWidth=t*.115,e.beginPath(),e.moveTo(0,-t*.05),e.quadraticCurveTo(n*t*.02,-t*.32,n*t*.14,-t*.45),e.stroke(),fi(e,n*t*.165,-t*.475,t*.075,t*.06,n*-.3),e.beginPath(),e.moveTo(n*t*.2,-t*.52),e.lineTo(n*t*.32,-t*.45),e.lineTo(n*t*.2,-t*.44),e.fill(),e.lineWidth=t*.06,e.beginPath(),e.moveTo(n*t*.08,t*.22),e.lineTo(n*t*.27,t*.36),e.stroke();for(let r of[-.5,0,.5])e.lineWidth=t*.025,e.beginPath(),e.moveTo(n*t*.27,t*.36),e.lineTo(n*t*(.35-.03*Math.abs(r)),t*(.38+r*.14)),e.stroke()}fi(e,0,t*.08,t*.15,t*.28);for(let n=-2;n<=2;n++)fi(e,Math.sin(n*.3)*t*.24,t*.28+Math.cos(n*.3)*t*.17,t*.045,t*.17,-n*.3);e.strokeStyle=si,e.lineWidth=t*.03,e.beginPath(),e.moveTo(-t*.26,t*.47),e.lineTo(-t*.42,t*.14),e.stroke(),e.fillStyle=si,fi(e,-t*.43,t*.12,t*.035,t*.035),fi(e,t*.36,t*.38,t*.06,t*.06);for(let n of[-1,1])mi(e,n*t*.16,-t*.61,t*.075);mi(e,0,-t*.77,t*.12),n&&(e.fillStyle=`#9c2b26`,e.beginPath(),e.moveTo(-t*.11,-t*.07),e.lineTo(t*.11,-t*.07),e.lineTo(t*.11,t*.12),e.quadraticCurveTo(0,t*.26,-t*.11,t*.12),e.fill(),e.fillStyle=`#e9e2d2`,fi(e,t*.005,t*.07,t*.065,t*.026),fi(e,-t*.02,0,t*.018,t*.045),fi(e,-t*.065,t*.035,t*.02,t*.03,.5),e.strokeStyle=si,e.lineWidth=t*.012,e.beginPath(),e.moveTo(t*.03,-t*.03),e.lineTo(-t*.07,t*.15),e.stroke())}var gi=(e,t,n,r,i)=>{e.font=`600 ${r}px "Playfair Display", Georgia, "Times New Roman", serif`,e.textAlign=`center`,e.textBaseline=`middle`;let a=e.measureText(t).width,o=Math.min(1,i/Math.max(1,a));e.save(),e.translate(0,n),e.scale(o,1),e.fillText(t,0,0),e.restore()};function _i(e=1024){let t=e/2,n=typeof document>`u`?null:document.createElement(`canvas`);n&&(n.width=n.height=e);let r=n?.getContext(`2d`);if(!n||!r)return vi();let i=(e,n,i)=>{r.save(),r.beginPath(),r.rect(e*t,n*t,t,t),r.clip(),r.translate((e+.5)*t,(n+.5)*t),i(t/2),r.restore()};for(let e of[!1,!0])i(+!!e,0,t=>{let n=t*.4;if(r.fillStyle=di,fi(r,0,0,n,n),e?pi(r,n*1.05,t*.052,si):pi(r,n*.86,t*.05,li),hi(r,n*(e?.98:.86),!e),e)for(let e=0;e<4;e++)r.save(),r.rotate(Math.PI/4+e*Math.PI/2),r.translate(0,-t*1.08),pi(r,t*.15,t*.036,si,.7),mi(r,0,-t*.17,t*.05),r.fillStyle=si,gi(r,`A`,t*.012,t*.2,t*.2),r.font=`600 ${t*.1}px Georgia, serif`,r.fillText(`I`,0,t*.045),r.restore()});let a=e=>{r.strokeStyle=si,r.lineWidth=e*.05,r.strokeRect(-e*.975,-e*.975,e*1.95,e*1.95),r.fillStyle=si};i(0,1,e=>{a(e),[`L’EMPEREUR`,`NAPOLÉON`,`AU`,`RÉGIMENT`].forEach((t,n)=>gi(r,t,e*(-.5+n*.32),e*(n===2?.13:.17),e*.6))}),i(1,1,e=>{a(e),[`ULM`,`AUSTERLITZ`,`JÉNA`,`EYLAU`,`FRIEDLAND`,`ECKMÜHL`,`ESSLING`,`WAGRAM`].forEach((t,n)=>gi(r,t,e*(-.72+n*.205),e*.135,e*.58))});let o=new c(n);return o.premultiplyAlpha=!0,o.anisotropy=4,o}function vi(){let e=new g(new Uint8Array(4),1,1);return e.needsUpdate=!0,e}var yi={man:[.7,.27],horse:[.95,.62],middle:.85},bi={tries:30,first:.5,step:.27,clear:.35,walks:1.4,pace:.9},xi=(e,t)=>e<-t?-t:e>t?t:e;function Si(e,t,n,r,i,a,o,s,c,l){let u=a-e,d=o-t,f=n*s+r*c,p=u*n+d*r,m=u*s+d*c,h=1-f*f,g=h>1e-6?xi((p-m*f)/h,i):0,_=xi(g*f-m,l);g=xi(_*f+p,i);let v=u+s*_-n*g,y=d+c*_-r*g;return v*v+y*y}var Ci=2,wi=10,Ti=1<<17,Ei=.32,Di=(e,t)=>(Math.imul(e,73856093)^Math.imul(t,19349663))>>>0&131071,Oi=(e,t)=>e<<16^t&65535,ki=[0,0,1,0,-1,0,0,1,0,-1,1,1,-1,-1,1,-1,-1,1],Ai=class{head=new Int32Array(Ti).fill(-1);next;at;count=0;held=new Map;tight=0;constructor(e=1024){this.next=new Int32Array(e*3),this.at=new Float32Array(e*3*6)}stands(e,t,n){let r={...se(e.x,e.z,e.yaw,e.hx+bi.clear,e.hz+bi.clear),from:t,to:n},i=Math.max(1,Math.ceil(r.hx*2/wi)),a=Math.max(1,Math.ceil(r.hz*2/wi)),o=new Set,s=Math.hypot(r.hx/i,r.hz/a);for(let e=0;e<i;e++)for(let t=0;t<a;t++){let n=(e+.5)/i*2*r.hx-r.hx,c=(t+.5)/a*2*r.hz-r.hz,l=r.x+r.c*n-r.s*c,u=r.z+r.s*n+r.c*c;for(let e=Math.floor((l-s)/wi);e<=Math.floor((l+s)/wi);e++)for(let t=Math.floor((u-s)/wi);t<=Math.floor((u+s)/wi);t++)o.add(Oi(e,t))}for(let e of o){let t=this.held.get(e);t?t.push(r):this.held.set(e,[r])}}under(e,t,n,r,i,a){let o=0;for(let s=-1;s<=1;s++){let c=e+n*i*s,l=t+r*i*s,u=this.held.get(Oi(Math.floor(c/wi),Math.floor(l/wi)));if(u){for(let e of u)if(e.to>a){let t=c-e.x,n=l-e.z;if(Math.abs(t*e.c+n*e.s)<e.hx&&Math.abs(n*e.c-t*e.s)<e.hz){o++;break}}}}return o}within(e,t,n,r,i,a,o){let s=Math.floor(e/Ci),c=Math.floor(t/Ci),l=this.at,u=0;for(let d=0;d<18;d+=2)for(let f=this.head[Di(s+ki[d],c+ki[d+1])];f>=0;f=this.next[f]){let s=f*6,c=l[s]-e,d=l[s+1]-t,p=a+l[s+5],m=p+i+l[s+4];if(c*c+d*d>=m*m)continue;let h=Si(0,0,n,r,i,c,d,l[s+2],l[s+3],l[s+4]);if(h<p*p&&(u+=p-Math.sqrt(h),u>=o))return u}return u}keep(e,t,n,r,i,a){let o=this.count++;if(o>=this.next.length){let e=new Int32Array(this.next.length*2),t=new Float32Array(this.at.length*2);e.set(this.next),t.set(this.at),this.next=e,this.at=t}let s=Di(Math.floor(e/Ci),Math.floor(t/Ci)),c=o*6,l=this.at;l[c]=e,l[c+1]=t,l[c+2]=n,l[c+3]=r,l[c+4]=i,l[c+5]=a,this.next[o]=this.head[s],this.head[s]=o}bad(e,t,n,r,i,a){let[o,s]=r?yi.man:yi.horse,c=o-Ei,l=Math.sin(n),u=-Math.cos(n),d=e+l*r*yi.middle,f=t+u*r*yi.middle,p=r?this.within(d,f,l,u,o,s,a):0;if(!r)for(let e=-1;e<=1&&p<a;e++)p+=this.within(d+l*c*e,f+u*c*e,l,u,Ei,s,a-p);return p<a?p+this.under(d,f,l,u,o,i)*.5:p}look(e,t,n){let r=t&&1+(t-1)%(bi.tries-1);if(n.x=e.x,n.z=e.z,n.yaw=e.yaw,!r)return;let i=bi.first+bi.step*r,a=(e.lot(t)-.5)*2.9,o=Math.cos(a),s=Math.sin(a),c=e.outX*o-e.outZ*s,l=e.outX*s+e.outZ*o;n.x+=c*i,n.z+=l*i,n.yaw=e.dir&&i>bi.walks?Math.atan2(c,-l)+(e.lot(t+.5)-.5)*1.8:e.yaw+(e.lot(t+.5)-.5)*2}lay(e){let t={x:0,z:0,yaw:0},n={x:0,z:0,yaw:0},r=!1;for(let n=0;n<bi.tries*3&&!r;n++)this.look(e,n,t),r=this.bad(t.x,t.z,t.yaw,e.dir,e.t,1e-6)<=0;if(!r){this.tight++;for(let r=0,i=1/0;r<bi.tries;r++){this.look(e,r,n);let a=this.bad(n.x,n.z,n.yaw,e.dir,e.t,i);a<i&&(i=a,t.x=n.x,t.z=n.z,t.yaw=n.yaw)}}let[i,a]=e.dir?yi.man:yi.horse,o=i-Ei,s=Math.sin(t.yaw),c=-Math.cos(t.yaw),l=t.x+s*e.dir*yi.middle,u=t.z+c*e.dir*yi.middle;if(e.dir)this.keep(l,u,s,c,i,a);else for(let e=-1;e<=1;e++)this.keep(l+s*o*e,u+c*o*e,s,c,Ei,a);return t}},ji=.36,Mi=e=>{let t=Math.sin(e)*43758.5453123;return t-Math.floor(t)},Ni=(e,t)=>Mi(e*2.63+t*1.379+5.1)<ji,Pi=(e,t)=>t?Pi(t,e%t):e;function Fi(e,t){let n=Math.floor(t*.4+1e-6);if(n<2)return{n,start:0,step:1,back:1};let r=Math.floor(Mi(e*9.17+1.3)*n),i=Math.max(1,Math.round(n*(.55+.14*Mi(e*4.41+2.9))));for(;Pi(i,n)!==1;)i++;i%=n;let a=1;for(;a*i%n!==1;)a++;return{n,start:r,step:i,back:a}}var Ii=(e,t)=>(e.start+t*e.step)%e.n,Li=(e,t,n)=>n>0&&t>=0&&t<e.n&&(t+e.n-e.start)*e.back%e.n<n,Ri=e=>e.start*4096+e.back,zi=`
bool riderless(vec2 q, float m, float men) {
 float n = floor(men * ${.4.toFixed(1)} + 0.001);
 if (q.x < 0.5 || n < 2.0 || m < -0.5 || m > n - 0.5) return false;
 float start = floor(q.y / 4096.0), back = q.y - start * 4096.0, v = (floor(m + 0.5) + n - start) * back;
 return v - n * floor((v + 0.5) / n) < q.x - 0.5;
}
`,Bi=(e,t)=>Math.min(99,Math.round(Math.hypot(e,t)*10))+100*(Math.round((Math.atan2(t,e)/(2*Math.PI)+1)*64)%64),Vi=e=>{let t=String(Math.round(e*1e5)/1e5);return/[.e]/.test(t)?t:`${t}.0`},Hi=e=>`
bool ofRider(int b) { return b == 40 || b == ${e.torso} || b == ${e.head} || (b >= ${e.upperArmL} && b <= ${e.musket}); }
bool reinEnd(int b, float part) { return b == ${e.foreArmL} && part > ${Vi(e.belts-.5)} && part < ${Vi(e.belts+.5)}; }
const vec3 POMMEL = vec3(0.07, 0.07, -0.2);
`,Ui=(e,t)=>`
${Hi(e)}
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
 vec3 K = fore ? vec3(0.0, ${Vi(t.fore.knee)}, ${Vi(t.fore.z)}) : vec3(0.0, ${Vi(t.hind.knee)}, ${Vi(t.hind.z+.09)}), T = fore ? vec3(0.0, ${Vi(t.fore.top)}, ${Vi(t.fore.z)}) : vec3(0.0, ${Vi(t.hind.top)}, ${Vi(t.hind.z)});
 if (b >= ${e.hoofFL}) bend(p, n, vec3(0.0, ${Vi(t.fore.fetlock)}, T.z), (fore ? -0.7 : -0.4) * slack);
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
 bool blade = b == ${e.musket}, sheath = b == 40 && part > ${Vi(e.steel-.5)} && part < ${Vi(e.steel+.5)};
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
`,Wi=`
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
`,Gi={after:1.5,spread:12,takes:5,before:2,gather:7},Ki={from:45,more:75,left:.4,right:.8,up:.035,fore:.07,toe:.62,croup:.036,over:.022,takes:1.1},qi={by:.075,lift:.055,takes:.7},Ji={of:.1,from:28,more:40,strokes:3,beat:1.1,first:.8,up:.24,fore:.26},Yi={low:-.3,high:.06,by:.11,down:-.44,up:.15,aside:.42,from:9,more:17,takes:1.8},Xi={from:40,more:90,lasts:1.9,beat:1.7,by:.15},Zi={from:5,more:11,lasts:1.5,by:.6},Qi={by:.95,from:5,more:12,takes:.7},$i={fore:-.17,back:.05,from:35,more:60,takes:2.2},ea={thigh:.56,from:45,more:90,takes:1.6},ta={from:70,more:140,lasts:4.2,of:.45,bend:-.3},Z=e=>Number.isInteger(e)?e.toFixed(1):String(+e.toFixed(6)),na=Ki,ra=qi,ia=Ji,aa=Yi,oa=Xi,sa=Qi,ca=$i,la=ea,ua=ta,da=Gi,fa=`
float stSmooth(float v) { return smoothstep(0.0, 1.0, v); }
vec2 stSpell(float seed, float key, float from, float more) { float P = from + more * hash11(seed * key), u = uTime / P + hash11(seed * (key + 6.3)), n = floor(u); return vec2(n, (u - n) * P); }
float stLot(float seed, float key, float n) { return hash11(seed * key + mod(n, 64.0) * 0.377); }
float settled(float from, float to, float seed) {
 return stSmooth((uTime - from - ${Z(da.after)} - ${Z(da.spread)} * hash11(seed * 11.9)) / ${Z(da.takes)}) * stSmooth((to - uTime - ${Z(da.before)} - ${Z(da.gather)} * hash11(seed * 14.3)) / ${Z(da.takes)});
}
float stSide(float seed, float n) { float h = stLot(seed, 29.3, n); return h < ${Z(na.left)} ? 0.0 : h < ${Z(na.right)} ? 1.0 : 2.0; }
vec2 slackAt(float seed, float rest) {
 vec2 q = stSpell(seed, 17.3, ${Z(na.from)}, ${Z(na.more)}); float was = stSide(seed, q.x - 1.0), now = stSide(seed, q.x);
 float goes = 1.0 - stSmooth(q.y / ${Z(na.takes)}), comes = stSmooth((q.y - ${Z(na.takes+4*ra.takes)}) / ${Z(na.takes)});
 float stands = 1.0;
 if (hash11(seed * 67.1) < ${Z(ia.of)}) { float t = stSpell(seed, 71.1, ${Z(ia.from)}, ${Z(ia.more)}).y; stands = 1.0 - stSmooth(t / ${Z(ia.first)}) * (1.0 - stSmooth((t - ${Z(ia.first+ia.strokes*ia.beat)}) / ${Z(ia.first)})); }
 return stands * max(vec2(was < 0.5 ? goes : 0.0, was > 0.5 && was < 1.5 ? goes : 0.0), vec2(now < 0.5 ? comes : 0.0, now > 0.5 && now < 1.5 ? comes : 0.0)) * stSmooth(rest * 2.0 - 1.0);
}
vec4 hoofAt(int leg, float seed, float rest, vec2 slack) {
 float i = float(leg); vec2 q = stSpell(seed, 17.3, ${Z(na.from)}, ${Z(na.more)});
 float k = clamp((q.y - ${Z(na.takes)} - i * ${Z(ra.takes)}) / ${Z(ra.takes)}, 0.0, 1.0), e = stSmooth(k), set = clamp(rest * 8.0 - i, 0.0, 1.0), w = stSmooth(set);
 float lift = max(sin(PI * k) * w, sin(PI * set)) * ${Z(ra.lift)}, z = leg == 2 ? slack.x : leg == 3 ? slack.y : 0.0, ka = 43.7 + i * 5.9, kb = 61.3 + i * 5.9;
 vec4 r = vec4((mix(stLot(seed, ka, q.x - 1.0), stLot(seed, ka, q.x), e) * 2.0 - 1.0) * ${Z(ra.by)} * w + ${Z(na.fore)} * z, (mix(stLot(seed, kb, q.x - 1.0), stLot(seed, kb, q.x), e) * 2.0 - 1.0) * ${Z(ra.by*.45)} * w, max(lift, z * ${Z(na.up)}), z);
 if (leg < 2 && hash11(seed * 67.1) < ${Z(ia.of)} && (hash11(seed * 83.3) < 0.5 ? 0 : 1) == leg) {
 vec2 p = stSpell(seed, 71.1, ${Z(ia.from)}, ${Z(ia.more)});
 if (p.y > ${Z(ia.first)} && p.y < ${Z(ia.first+ia.strokes*ia.beat)}) {
 float s = fract((p.y - ${Z(ia.first)}) / ${Z(ia.beat)}), g = stSmooth(rest * 4.0 - 3.0), down = 1.0 - stSmooth((s - 0.4) / 0.2);
 r.z = max(r.z, ${Z(ia.up)} * stSmooth(s / 0.32) * down * g);
 r.x += ${Z(ia.fore)} * stSmooth((s - 0.1) / 0.4) * (1.0 - stSmooth((s - 0.6) / 0.36)) * g; r.w = max(r.w, stSmooth(s / 0.3) * down * g);
 }
 }
 return r;
}
float stLevel(float seed, float n) { return clamp(mix(${Z(aa.low)}, ${Z(aa.high)}, hash11(seed * 23.9)) + (stLot(seed, 37.1, n) * 2.0 - 1.0) * ${Z(aa.by)}, ${Z(aa.down)}, ${Z(aa.up)}); }
float stAside(float seed, float key, float n, float still, float by) { float h = stLot(seed, key, n) * 2.0 - 1.0; return sign(h) * max(0.0, abs(h) - still) / (1.0 - still) * by; }
vec2 neckAt(float seed, float rest) {
 vec2 q = stSpell(seed, 31.7, ${Z(aa.from)}, ${Z(aa.more)}), s = stSpell(seed, 53.9, ${Z(oa.from)}, ${Z(oa.more)}); float k = stSmooth(q.y / ${Z(aa.takes)});
 float toss = s.y < ${Z(oa.lasts)} ? ${Z(oa.by)} * sin(${Z(2*Math.PI*oa.beat)} * s.y) * sin(PI * s.y / ${Z(oa.lasts)}) : 0.0;
 return vec2(mix(stLevel(seed, q.x - 1.0), stLevel(seed, q.x), k) + toss, mix(stAside(seed, 47.7, q.x - 1.0, 0.45, ${Z(aa.aside)}), stAside(seed, 47.7, q.x, 0.45, ${Z(aa.aside)}), k)) * rest;
}
float whisk(float seed, float along, float rest) {
 vec2 q = stSpell(seed, 109.1, ${Z(Zi.from)}, ${Z(Zi.more)}); float t = q.y - 0.28 * along;
 return t > 0.0 && t < ${Z(Zi.lasts)} ? ${Z(Zi.by)} * sin(${Z(2*Math.PI/Zi.lasts)} * t) * sin(PI * t / ${Z(Zi.lasts)}) * rest : 0.0;
}
vec4 riderAt(float seed, float rest) {
 vec2 q = stSpell(seed, 41.9, ${Z(sa.from)}, ${Z(sa.more)}), b = stSpell(seed, 73.3, ${Z(ca.from)}, ${Z(ca.more)}), a = stSpell(seed, 89.1, ${Z(la.from)}, ${Z(la.more)}), c = stSpell(seed, 101.3, ${Z(ua.from)}, ${Z(ua.more)});
 float look = mix(stAside(seed, 59.3, q.x - 1.0, 0.25, ${Z(sa.by)}), stAside(seed, 59.3, q.x, 0.25, ${Z(sa.by)}), stSmooth(q.y / ${Z(sa.takes)})) * rest;
 float bend = mix(${Z(ca.fore)}, ${Z(ca.back)}, mix(stLot(seed, 79.7, b.x - 1.0), stLot(seed, 79.7, b.x), stSmooth(b.y / ${Z(ca.takes)}))) * rest;
 float thigh = mix(stLot(seed, 97.9, a.x - 1.0) < ${Z(la.thigh)} ? 1.0 : 0.0, stLot(seed, 97.9, a.x) < ${Z(la.thigh)} ? 1.0 : 0.0, stSmooth(a.y / ${Z(la.takes)})) * rest;
 float pat = hash11(seed * 107.7) < ${Z(ua.of)} && c.y < ${Z(ua.lasts)} ? stSmooth(c.y / 1.1) * (1.0 - stSmooth((c.y - ${Z(ua.lasts-1.2)}) / 1.2)) * rest : 0.0;
 return vec4(look * (1.0 - pat), mix(bend, ${Z(ua.bend)}, pat), thigh, pat);
}
`,pa={count:8,reach:130,after:2.6},ma={low:4,off:60,side:[2.5,7.5],ends:5},ha={after:.1,spread:.24,in:.17,stay:.3,more:.65,out:.95,firm:.14},ga={count:8,reach:60,near:[3,5],after:.35,spread:.6,turns:.45,stay:1.8,more:2.6,back:.7,turn:1.25,blind:2.3},_a=ga.after+ga.spread+ga.turns+ga.stay+ga.more+ga.back;function va(e,t,n){e.forEach((e,r)=>{let i=n[r];e.set(i?.x??0,i?.z??0,i?.t??0,i?.v??0),t[r].set(i?.dx??0,i?.dz??0,i?.l??0)})}var Q=e=>{let t=+e.toFixed(6);return Number.isInteger(t)?t.toFixed(1):String(t)},ya=ga,ba=ma,xa=ha,Sa=`
uniform vec4 uPass[${pa.count}];
uniform vec3 uPassWay[${pa.count}];
uniform vec3 uDown[${ya.count}];
vec3 startled(vec2 at, float yaw, float seed) {
 vec3 r = vec3(0.0);
 for (int i = 0; i < ${pa.count}; i++) {
 vec4 q = uPass[i]; if (q.w <= 0.0) break;
 vec3 way = uPassWay[i]; vec2 e = at - q.xy; float along = dot(e, way.xy), side = abs(e.x * way.y - e.y * way.x);
 float near = (1.0 - smoothstep(${Q(ba.side[0])}, ${Q(ba.side[1])}, side)) * smoothstep(-${Q(ba.ends)}, 0.0, along) * (1.0 - smoothstep(way.z, way.z + ${Q(ba.ends)}, along));
 if (near <= 0.0) continue;
 float much = hash11(seed * 53.3 + mod(q.z, 97.0) * 0.71) < ${Q(xa.firm)} ? 0.0 : 0.4 + 0.6 * hash11(seed * 19.7 + 3.1);
 float t = uTime - q.z - along / q.w - ${Q(xa.after)} - ${Q(xa.spread)} * hash11(seed * 31.3), stay = ${Q(xa.in+xa.stay)} + ${Q(xa.more)} * hash11(seed * 67.9);
 r.x = max(r.x, min(1.0, near * 1.4) * much * smoothstep(0.0, ${Q(xa.in)}, t) * (1.0 - smoothstep(stay, stay + ${Q(xa.out)}, t)));
 }
 for (int i = 0; i < ${ya.count}; i++) {
 vec3 q = uDown[i]; if (q.z < 0.0) break;
 vec2 e = q.xy - at; float away = length(e); if (away > ${Q(ya.near[1])}) continue;
 float t = uTime - q.z - ${Q(ya.after)} - ${Q(ya.spread)} * hash11(seed * 43.7), stay = ${Q(ya.turns+ya.stay)} + ${Q(ya.more)} * hash11(seed * 29.9);
 float a = atan(e.x, -e.y) - yaw; a -= 2.0 * PI * floor((a + PI) / (2.0 * PI));
 float w = (1.0 - smoothstep(${Q(ya.near[0])}, ${Q(ya.near[1])}, away)) * (1.0 - smoothstep(${Q(ya.blind-.3)}, ${Q(ya.blind)}, abs(a))) * smoothstep(0.0, ${Q(ya.turns)}, t) * (1.0 - smoothstep(stay, stay + ${Q(ya.back)}, t));
 if (w > r.z) { r.z = w; r.y = clamp(a, -${Q(ya.turn)}, ${Q(ya.turn)}); }
 }
 r.y *= r.z;
 return r;
}
`,Ca={open:.5,work:.18,meet:.65,rounds:6,from:12,to:21,near:130,far:1350,clear:8,muzzle:25,short:45,masked:7},wa=e=>e-2*Math.PI*Math.floor((e+Math.PI)/(2*Math.PI)),Ta=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)};function Ea(e,t,n,r,i,a,o,s){let c=Math.sin(n),l=-Math.cos(n),u=Math.floor(a/Ca.rounds+V(i*17.3)),d=[],f=[];for(let i of s){let a=i.x-e,s=i.z-t,u=a*c+s*l;if(u<Ca.muzzle||u>Ca.far)continue;let p=Math.abs(a*l-s*c);if(i.side===r){p<u*o*1.2+i.half+Ca.clear&&f.push(i);continue}let m=Math.hypot(a,s),h=wa(Math.atan2(a,-s)-n);m>=Ca.near&&m<=Ca.far&&Math.abs(h)<=o&&d.push({m:i,d:m,a:h})}let p=null,m=1/0;for(let{m:n,d:r,a}of d){let o=r*n.worth*(.6+.8*V(i*5.1+n.id*.731+(u%97+97)%97*.377));if(o>=m)continue;let s=(n.x-e)/r,c=(n.z-t)/r,l=f.some(n=>{let i=n.x-e,a=n.z-t,o=i*s+a*c;return o>Ca.muzzle&&o<r-Ca.short&&Math.abs(i*c-a*s)<n.half+Ca.clear}),d=o*(l?Ca.masked:1);d<m&&(m=d,p={turn:a,meet:-Ca.meet/r,range:r,masked:l,id:n.id})}return p}function Da(e,t,n){let r=Ta((n-Ca.from)/(Ca.to-Ca.from)),i=e??{turn:0,meet:0},a=t??{turn:0,meet:0};return{turn:i.turn+(a.turn-i.turn)*r,meet:i.meet+(a.meet-i.meet)*r}}function Oa(e,t,n,r,i){let a=Math.cos(i),o=Math.sin(i),s=e-n,c=t-r;return{x:n+a*s-o*c,z:r+o*s+a*c}}var ka={stand:.3,first:40,last:540,down:2.6,up:1.9,late:4,round:700,more:800,share:.74},Aa=e=>Number.isInteger(e)?e.toFixed(1):String(e),ja=`
float sitsAt(float time, float since, float till, float seed) {
 if (hash11(seed * 61.7) < ${Aa(ka.stand)}) return 0.0;
 float P = ${Aa(ka.round)} + ${Aa(ka.more)} * hash11(seed * 43.3), u = fract(time / P + hash11(seed * 29.9)) * P;
 return smoothstep(0.0, 1.0, u / ${Aa(ka.down)}) * (1.0 - smoothstep(0.0, 1.0, (u - P * ${Aa(ka.share)}) / ${Aa(ka.up)})) * smoothstep(0.0, 1.0, (since - ${Aa(ka.first)} - ${Aa(ka.last-ka.first)} * hash11(seed * 67.3)) / ${Aa(ka.down)}) * smoothstep(0.0, 1.0, (till - ${Aa(ka.late)} * hash11(seed * 73.9)) / ${Aa(ka.up)});
}
`,Ma={near:[8,45],of:[.62,.2],after:.05,spread:.3,turns:.4,stay:.45,more:.75,back:.6,down:40,turn:1.15},Na={from:5.2,more:3.4,of:.1,cross:.6,bow:.3},Pa={from:4.4,more:3.6,of:.125,answered:.6,late:[.3,1],turn:.98},Fa={brow:.9,belt:1.8,right:2.5,left:3.1,down:4.2},Ia={from:3,more:3,of:.34,turn:1.12},La=[.27,.4],Ra=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},za=e=>Ra(La[0],La[1],e);Ma.after+Ma.spread+Ma.turns+Ma.stay+Ma.more+Ma.back;var $=e=>{let t=+e.toFixed(6);return Number.isInteger(t)?t.toFixed(1):String(t)},Ba=Ma,Va=Na,Ha=Pa,Ua=Fa,Wa=Ia,Ga=`
vec3 ufSpell(float seed, float key, float from, float more) { float P = from + more * hash11(seed * key), u = uTime / P + hash11(seed * (key + 6.3)), n = floor(u); return vec3(n, (u - n) * P, P); }
float ufLot(float seed, float key, float n) { return hash11(seed * key + mod(n, 64.0) * 0.377); }
float ufHeld(float t, float P, float a, float b) { return smoothstep(0.0, a, t) * (1.0 - smoothstep(P - b, P, t)); }
float hotOf(float loose) { return smoothstep(${$(La[0])}, ${$(La[1])}, loose); }
vec2 seesOff(vec2 at, float yaw, float seed) {
 vec2 r = vec2(0.0);
 for (int i = 0; i < ${pa.count}; i++) {
 vec4 q = uPass[i]; if (q.w <= 0.0) break;
 vec3 way = uPassWay[i]; vec2 e = at - q.xy; float along = clamp(dot(e, way.xy), 0.0, way.z), side = length(e - along * way.xy);
 if (side >= ${$(Ba.near[1])} || hash11(seed * 71.9 + mod(q.z, 97.0) * 0.53) > mix(${$(Ba.of[0])}, ${$(Ba.of[1])}, smoothstep(${$(Ba.near[0])}, ${$(Ba.near[1])}, side))) continue;
 float t = uTime - q.z - along / q.w - ${$(Ba.after)} - ${$(Ba.spread)} * hash11(seed * 47.1), stay = ${$(Ba.turns+Ba.stay)} + ${$(Ba.more)} * hash11(seed * 61.7);
 float w = smoothstep(0.0, ${$(Ba.turns)}, t) * (1.0 - smoothstep(stay, stay + ${$(Ba.back)}, t)) * (1.0 - smoothstep(${$(Ba.near[1]-6)}, ${$(Ba.near[1])}, side));
 if (w > r.y) {
 vec2 d = q.xy + way.xy * (along + ${$(Ba.down)}) - at; float a = atan(d.x, -d.y) - yaw; a -= 2.0 * PI * floor((a + PI) / (2.0 * PI));
 r = vec2(clamp(a, -${$(Ba.turn)}, ${$(Ba.turn)}), w);
 }
 }
 r.x *= r.y;
 return r;
}
`,Ka=`
bool handFree(float from, float seed) { vec3 a = restAt(from, seed, false), b = restAt(from + ${$(Ua.down+.8)}, seed, false); return a.z >= 1.0 && b.z >= 1.0 && abs(a.y - b.y) < 0.1 && a.y > ${$(Rr.muzzle-.5)} && a.y < ${$(Rr.crook+.5)}; }
vec3 waits(float seed, float pair, bool right, bool signs) {
 vec3 q = ufSpell(seed, 33.7, ${$(Va.from)}, ${$(Va.more)}), r = vec3(0.0, 0.0, -1.0); float own = 1.0;
 if (ufLot(seed, 91.3, q.x) < ${$(Va.of)}) {
 if (signs && ufLot(seed, 57.7, q.x) < ${$(Va.cross)} && handFree(uTime - q.y, seed)) { own = ufHeld(q.y, ${$(Ua.down+.8)}, 0.8, 0.9); r.yz = vec2(${$(Va.bow*.6)} * own, q.y); }
 else { own = ufHeld(q.y, q.z, 0.7, 0.8); r.y = ${$(Va.bow)} * own * (1.0 + 0.09 * sin(7.0 * uTime + seed * 40.0)); }
 own = 1.0 - own;
 }
 vec3 w = ufSpell(pair, 27.1, ${$(Ha.from)}, ${$(Ha.more)}); bool first = (ufLot(pair, 83.9, w.x) < 0.5) == right;
 if (ufLot(pair, 63.1, w.x) >= ${$(Ha.of)} || (!first && ufLot(pair, 19.3, w.x) >= ${$(Ha.answered)})) return r;
 float late = first ? 0.0 : ${$(Ha.late[0])} + ${$(Ha.late[1]-Ha.late[0])} * hash11(seed * 77.3);
 r.x = own * (right ? 1.0 : -1.0) * ${$(Ha.turn)} * (0.8 + 0.2 * hash11(seed * 9.7)) * ufHeld(w.y - late, w.z - ${$(Ha.late[1])}, 0.45, 0.6);
 return r;
}
float overShoulder(float seed) {
 vec3 q = ufSpell(seed, 45.7, ${$(Wa.from)}, ${$(Wa.more)});
 return ufLot(seed, 87.7, q.x) < ${$(Wa.of)} ? (hash11(seed * 9.1) < 0.5 ? 1.0 : -1.0) * ${$(Wa.turn)} * ufHeld(q.y, q.z, 0.5, 0.6) : 0.0;
}
vec4 crossing(float t) {
 vec3 h = vec3(0.012, 1.585, -0.172);
 h = mix(h, vec3(0.0, 1.13, -0.2), smoothstep(${$(Ua.brow+.25)}, ${$(Ua.belt)}, t));
 h = mix(h, vec3(0.15, 1.41, -0.165), smoothstep(${$(Ua.belt+.12)}, ${$(Ua.right)}, t));
 h = mix(h, vec3(-0.125, 1.41, -0.165), smoothstep(${$(Ua.right+.1)}, ${$(Ua.left)}, t));
 return vec4(h, smoothstep(0.0, ${$(Ua.brow)}, t) * (1.0 - smoothstep(${$(Ua.left+.25)}, ${$(Ua.down)}, t)));
}
`,qa={line:0,column:1,square:2,open:3,posts:3,march:4,crew:5,team:6,escort:7},Ja={halt:0,march:1,quick:2,charge:3,fire:4,crew:5,order:6,skirmish:7,melee:8,back:2.25},Ya=-9e3,Xa=(e,t,n,r)=>{let i=Math.cos(n),a=Math.sin(n),o=e*i+t*a,s=t*i-e*a;return Math.hypot(Math.max(r[0]-o,0,o-r[1]),Math.max(r[2]-s,0,s-r[3]))},Za=new Map;function Qa(e,t){let n=Za.get(t);if(n===void 0){let e=new re;e.takes=!0,ae(e,t),Za.set(t,n=e.bone.length)}let r=e.getAttribute(`bone`);for(let e=n;e<r.count;e++)r.getX(e)===I.body&&r.setX(e,40);return e}var $a=e=>e.kind===`gun`||!!e.team,eo=8,to=e=>(e.officers??0)+Ie(e.colours),no=(e,t)=>{let n=t-(e.officers??0);return n<0?t%6<3?3:4:n<e.colours.length?5:4},ro=`colours`,io={x:0,z:0,turn:0},ao=10,oo=400,so=110,co=260,lo=2800,uo=90,fo=26,po=95,mo=3,ho=8,go=2.5,_o=105.5,vo=300,yo=`
attribute float worn;
uniform vec4 uBare;
bool isBare(vec4 s) { return uBare.w > 0.5 && abs(s.x - uBare.x) < 0.5 && abs(s.y - uBare.y) < 0.5; }
bool goneFrom(bool bare, bool lost) { return worn < -0.5 ? !(lost || bare && uBare.z < 1.5) : lost && abs(worn - ${A.headgear.toFixed(1)}) < 0.5 || bare && worn > 0.5 && (abs(worn - uBare.z) < 0.5 || (abs(uBare.z - ${A.carried.toFixed(1)}) < 0.5 && abs(worn - ${A.bayonet.toFixed(1)}) < 0.5)); }
`,bo=`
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
${Fr}${Ir}vec4 coatOf(float seed) {
 float h = hash11(seed * 43.1), t = 0.88 + 0.24 * hash11(seed * 17.9);
 if (h < 0.4) return vec4(vec3(0.3, 0.185, 0.12) * t, 0.92);
 if (h < 0.62) return vec4(vec3(0.19, 0.13, 0.095) * t, 0.9);
 if (h < 0.83) return vec4(vec3(0.39, 0.235, 0.14) * t, 0.2);
 if (h < 0.94) return vec4(vec3(0.115, 0.1, 0.095) * t, 0.6);
 return vec4(vec3(0.62, 0.6, 0.57) * t, 0.7);
}
vec4 hideOf(float seed, float part, vec2 tint) {
 if (tint.y > 1.5) return vec4(0.1, 0.082, 0.07, 1.0);
 bool hair = part > ${P.boots-.5} && part < ${P.boots+.5} && tint.y > 0.5;
 if (!hair && (part < ${P.hide-.5} || part > ${P.hide+.5})) return vec4(0.0);
 vec4 c = coatOf(seed);
 if (hair) return vec4(c.w > 0.5 && c.w < 0.95 ? (c.w > 0.65 && c.w < 0.75 ? c.rgb * 0.6 : vec3(0.075, 0.065, 0.06)) : c.rgb * 0.85, 1.0);
 return vec4(mix(c.rgb, vec3(0.085, 0.072, 0.065), tint.y * c.w), 1.0);
}
vec4 manOf(float seed, float part, vec2 tint) {
 if (part > ${P.skin-.5} && part < ${P.skin+.5}) {
 float sunburnt = hash11(seed * 61.3);
 vec3 c = vec3(0.78, 0.624, 0.51) * mix(vec3(1.05, 1.03, 1.02), vec3(0.87, 0.8, 0.74), sunburnt * sunburnt);
 return vec4(mix(c, vec3(0.62, 0.33, 0.28), tint.y * 0.62), 1.0);
 }
 if (tint.y > ${3.5.toFixed(1)} && tint.y < ${4.5.toFixed(1)}) { float h = hash11(seed * 43.7); return vec4((h < 0.3 ? vec3(0.36, 0.13, 0.1) : h < 0.46 ? vec3(0.17, 0.2, 0.27) : h < 0.68 ? vec3(0.31, 0.24, 0.17) : h < 0.78 ? vec3(0.2, 0.25, 0.18) : vec3(0.52, 0.47, 0.39)) * (0.85 + 0.3 * hash11(seed * 11.9)), 1.0); }
 if (part < ${P.hide-.5} || part > ${P.hide+.5}) return vec4(0.0);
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
#if !defined(NAP_HORSE) && !defined(NAP_GUN) && !defined(COLOURS)
#define ON_FOOT
#endif
${At}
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
 return vec4(gx + (sd < 0.5 ? 0.62 : -0.62) + j1 * 0.04, (pr < 0.5 ? ${k[0].toFixed(2)} : ${k[1].toFixed(2)}) + j2 * 0.06, PI + j1 * 0.04, 0.0);
 }
#ifdef ON_FOOT
 float crew = max(h.y, 1.0);
 float gi = floor(n / crew), m = mod(n, crew);
 float gx = (gi - (g.x - 1.0) * 0.5) * sf;
 if (form > 6.5) {
 return vec4(gx + (mod(m, 2.0) < 0.5 ? -1.55 : 1.55) + j1 * 0.25, -0.6 - floor(m / 2.0) * 1.5 + j2 * 0.3, j1 * 0.1, 0.0);
 }
 if (m < 7.5) { vec3 o = CREW_REST[int(m + 0.5)] + easeOf(seed); return vec4(gx + o.x, o.yz, 0.0); }
 return vec4(gx + (mod(m, 2.0) < 0.5 ? -1.45 : 1.45) + j1 * 0.2, ${ie.toFixed(2)} - 0.6 + floor((m - 7.0) / 2.0) * 0.9 + j2 * 0.2, 0.0, 0.0);
#else
 return vec4(0.0);
#endif
}
${Ue}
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
 float f = floor(n / 2.0) - floor(ceil(p.x / 2.0) / 2.0), i = 2.0 * (flip ? -f : f) + mod(n, 2.0), col = floor((i + 0.5) / ${H.rows}.0), q = i - col * ${H.rows}.0, rw = q - ${((H.rows-1)/2).toFixed(1)};
 float u = 2.0 * col + 1.0, s = u < 0.0 ? -1.0 : 1.0, key = abs(u) * 11.0 + rw * s + 5.0, ka = hash11(key * 3.7), kb = hash11(key * 5.3), odd = mod(col, 2.0);
 vec2 c0 = vec2((col + 0.5) * ${H.wide} + s * (ka - 0.5) * 0.9, rw * ${H.deep} + (odd > 0.5 ? -0.8 : 0.8) + s * (kb - 0.5) * 0.5);
 vec2 c = c0 + vec2(2.6 * cos(p.y * 5.0) * sin(c0.y * 0.17), 3.2 * cos(p.y * 7.0) * sin(c0.x * 0.12) + 2.0 * sin(p.y * 9.0) * sin(c0.x * 0.23) - ${H.gap.toFixed(1)});
 float h = hash11(seed * 83.9), late = 1.6 * h, side = u > 0.0 ? 1.0 : -1.0;
 bool met = p.y > 0.0, flees = met && p.z <= p.y;
 float leaves = p.y + (flees ? (${H.rows-1}.0 - q) * 0.3 : 3.0 + q * 0.3), from = flees ? leaves : p.z + late, w = ${H.wheel}, R = ${H.radius}, out_ = flees ? ${H.out.toFixed(1)} : ${H.after.toFixed(1)};
 float A = PI * smoothstep(from, from + w, t), B = PI * smoothstep(p.w + late, p.w + late + w, t);
 vec2 d = vec2(side * R * (cos(B) - cos(A)), R * (sin(B) - sin(A)));
 float turn = side * (flees ? B : A + B), o1 = smoothstep(-13.0, -3.0, t), o2 = smoothstep(p.w + 6.0, p.w + 16.0, t), open_ = o1 * (1.0 - o2), gone = met ? smoothstep(leaves, leaves + out_, t) : 1.0;
 float zo = q * (${H.open} + 0.8 * hash11(u * 5.9 + row * 3.3 + 300.0)) + 6.0 * (hash11(u * 3.1 + row * 7.7 + 300.0) - 0.5) + 0.3 * (h - 0.5) + 3.4 * sin(at.x * 0.13 + row * 2.3) + 1.9 * sin(at.x * 0.31 + row * 4.1);
 vec2 o = open_ * vec2(3.0 * (hash11(seed * 71.3) - 0.5) * (1.0 - 0.6 * smoothstep(-6.0, 0.0, t) * (1.0 - gone)), zo - at.y);
 d += o;
 float own = R * (A + B) + (zo - at.y) * (o2 - o1);
 gHome = A > 1.5708 && B < 1.5708 ? -1.0 : 1.0;
 if (met) {
 float since = max(0.0, min(t, flees ? leaves : p.y + q * 0.3) - ${(H.into-2).toFixed(1)}), in_ = smoothstep(-${H.before.toFixed(1)}, ${H.into.toFixed(1)}, t);
 float ez = in_ * (1.0 - gone), ex = (q < 3.5 ? smoothstep(3.0, ${H.into.toFixed(1)}, t) : smoothstep(-${H.before.toFixed(1)}, 2.0, t)) * (1.0 - gone);
 float on = since * since / (since + 2.0), round_ = (0.2 + 0.4 * ka) * (on + 1.45 * (sin(on * 0.55 + 6.2832 * kb) - sin(6.2832 * kb)));
 float ring = ${H.ring} + 0.14 * sin(on * 0.4 + 6.2832 * ka) * min(1.0, since / 4.0), a = PI + round_, way = round_ - 2.0 * PI * floor((round_ + PI) / (2.0 * PI));
 vec2 far = c + ring * vec2(cos(a), sin(a)) - at - o;
 d += far * vec2(ex, ez);
 turn += flees ? way - (way > 0.5 * PI ? way - PI : way + PI) * (A / PI) : way * (1.0 - smoothstep(leaves, leaves + 3.0, t));
 own += ring * round_ + abs(far.y) * (in_ + (flees ? gone : -gone));
 gFight = smoothstep(1.0, 5.0, t) * (1.0 - smoothstep(leaves - 1.0, leaves + 1.0, t));
 gPace = t < ${(H.into-2).toFixed(1)} ? 3.0 : 1.0;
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
 return vec4(d, far, clamp((abs(w.w) - hash11(seed * 23.7) * ${Xt.late.toFixed(2)}) * (horse ? ${Xt.horse.toFixed(2)} : ${Xt.foot.toFixed(2)}) / max(far, 0.05), 0.0, 1.0));
}
${de}${me}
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
${Te}${Nn}${Xn}${hr}${rr}${Cr}${Or}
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
 if (u0.w > 7.5) {
 vec4 e0 = eachAt(u2.y, n, 0), e1 = eachAt(u2.y, n, 1);
 if (e1.y < 0.5) return false;
 vec2 q = e0.xy;
 at = vec3(q.x, e0.w > -9000.0 ? max(ground(q), e0.w - uCurve * dot(q, q)) : ground(q), q.y);
 yaw = e0.z; own = e1.x; moving = e1.w; rank = 0.0; gLed = e1.y; gSat = e1.z; gShort = e1.y > 6.5 ? 0.85 : 0.68;
 return true;
 }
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
 float file = floor(n / u1.y), lot = mod(file * file * 7.0 + file * 73.0 + float(row) * 151.0, ${U.of}.0);
 if (lot < ${U.lots}.0) {
 const float GO = ${U.go}.0, HOME = ${U.go+U.rest}.0, BACK = ${U.back}.0, FAR = ${U.far}.0;
 float c = mod(uTime + lot * ${(U.every/U.lots).toFixed(6)}, ${U.every}.0);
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
 if (gNook < 3.5) { p += r2(vec2(gNook > 2.5 ? ${un.side.toFixed(2)} : -${un.side.toFixed(2)}, ${un.back.toFixed(2)}) * gHide, yaw); own += gHide * ${Math.hypot(un.side,un.back).toFixed(3)}; if (gHide > 0.01 && gHide < 0.99) moving = 1.0; }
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
${he}
`,xo=`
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
`,So=`void limb(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rx(p - pivot, a) + pivot; n = rx(n, a); }
void limbZ(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rz(p - pivot, a) + pivot; n = rz(n, a); }
void limbY(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = ry(p - pivot, a) + pivot; n = ry(n, a); }`,Co=`
${bo}
${xo}
attribute float bone;
attribute float part;
attribute vec2 tint;
varying float vOpen;
varying vec4 vOwn;
attribute vec4 aSlot;
${yo}
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
varying float vTone;
varying vec4 vWorn;
varying vec4 vNap;
${So}
vec3 armTo(vec3 d, float side, bool low) {
 const float U = 0.291, F = 0.286;
 float x0 = 0.012 * side, q = low ? d.y : d.z, h = sqrt(max(1e-4, d.x * d.x + q * q - x0 * x0));
 vec2 to = low ? vec2(-h, d.z) : vec2(d.y, -h);
 float D = clamp(length(to), 0.09, U + F - 0.004);
 float bend = PI - acos(clamp((U * U + F * F - D * D) / (2.0 * U * F), -1.0, 1.0));
 return vec3(atan(-to.y, -to.x) - acos(clamp((U * U + D * D - F * F) / (2.0 * U * D), -1.0, 1.0)), bend, atan(q, d.x) - atan(-h, x0));
}
${Kr}${Zr}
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
 if (fore) limb(p, n, left ? vec3(${F.elbowL[0]}, ${F.elbowL[1]}, 0.0) : vec3(${F.elbowR[0]}, ${F.elbowR[1]}, 0.0), turn.y);
 limb(p, n, from, turn.x);
 if (low) limbZ(p, n, from, turn.z); else limbY(p, n, from, turn.z);
 p += to - from;
}
${jt(I)}${Sa}${Ga}${Ka}${ja}${ii.own}void main() {
 vec3 at; float yaw; float rank; float own; float walking;
 bool bare = isBare(aSlot);
 vec4 marks = marksOf(aSlot.z, foughtOf(int(aSlot.x + 0.5)));
 { vec4 u0 = U(0, int(aSlot.x + 0.5)); if (u0.w > 7.5) { float what = eachAt(U(2, int(aSlot.x + 0.5)).y, aSlot.y, 1).y, h = hash11(aSlot.z * 23.9); if (what < 1.5 || what > 3.5 && what < 6.5) marks.w = what > 4.5 && what < 5.5 ? (h < 0.6 ? 2.0 : 3.0) + (h > 0.8 ? 10.0 : 0.0) : h < 0.42 ? 11.0 : (h < 0.7 ? 3.0 : h < 0.9 ? 2.0 : 0.0) + (what > 5.5 || h > 0.8 ? 10.0 : 0.0); } }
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
 if (abs(tint.y - ${ee.toFixed(1)}) < 0.1 && !moustached(seed, lipOf(nth, slotKind(aSlot), U(1, row), u4, u9.y))) p -= n * 0.05;
${ii.start}
 bool unitWalks = gait > 0.5 && gait < 3.5;
 bool run = gait > 2.5 && gait < 3.5;
 bool goes = unitWalks || walking > 0.5;
 float step = (serving ? 0.55 : max(u2.z, 0.3)) * gShort, pace_ = serving ? smoothstep(0.0, 0.7, gGoes) : 1.0;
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
 float L1 = ${F.hipL[1]-F.kneeL[1]}, L2 = ${F.kneeL[1]-F.ankleL[1]}, reach = (L1 + L2) * 0.985;
 float hipY = ${F.hipL[1]};
 if (goes || melee || serving) {
 float hL = fL.y < 1e-4 ? sqrt(max(0.0, reach * reach - fL.x * fL.x)) : 9.0, hR = fR.y < 1e-4 ? sqrt(max(0.0, reach * reach - fR.x * fR.x)) : 9.0;
 float h = min(hL, hR);
 hipY = ${F.ankleL[1]} + (h > 8.0 ? reach * 0.995 : h);
 } else hipY = ${F.ankleL[1]} + reach;
 float sit = 0.0;
 if (idle > 0.5 && !goes && nth > -0.5 && u6.w > -0.5 && u6.w < 1.5 && u3.y <= 0.0) { vec4 rests = U(5, row); if (rests.w < 0.0) sit = sitsAt(uTime, rests.y, rests.z, seed); }
 if (sit > 0.0) {
 float far_ = 0.36 + (rank < 0.5 ? 0.3 : 0.1) * hash11(seed * 19.9), tuck = 0.03 + 0.1 * hash11(seed * 21.7), up = 0.05 * sin(PI * sit);
 fL = mix(fL, vec2(-far_, up), sit); fR = mix(fR, vec2(-far_ + tuck, up), sit); hipY = mix(hipY, 0.17, sit);
 }
 if (gSat > 0.0) { sit = gSat; fL = mix(fL, vec2(-0.62 - 0.12 * hash11(seed * 19.9), 0.05 * sin(PI * sit)), sit); fR = mix(fR, vec2(-0.36 - 0.2 * hash11(seed * 21.7), 0.05 * sin(PI * sit)), sit); hipY = mix(hipY, 0.17, sit); }
 bool hurt = gLed > 3.5 && gLed < 5.5, borne = gLed > 5.5 && gLed < 6.5, bears = gLed > 6.5;
 vec3 st = startled(at.xz, yaw, seed);
 float low = gNook > 3.5 && gNook < 4.5 ? gHide * (0.55 + 0.6 * hash11(seed * 61.3)) : 0.0; 
 hipY -= 0.085 * st.x * (1.0 - sit) + bent.y + ${dn.toFixed(2)} * low;
 float bob = hipY - ${F.hipL[1]};
 float lean = gLed > 0.5 && gLed < 1.5 ? 0.24 : hurt ? (gLed < 4.5 ? 0.2 + 0.26 * hash11(seed * 7.7) : 0.1 + 0.12 * hash11(seed * 7.7)) * (goes ? 1.0 : 0.7) + (goes ? 0.05 * sin(6.2831853 * ph) : 0.0) : bears ? 0.07 : borne ? 0.0 : run ? 0.28 : melee ? 0.1 + 0.22 * thrust : goes ? 0.05 : (hash11(seed * 29.1) - 0.5) * 0.06;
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
 if (gLed > 0.5) one = gLed < 1.5 ? 7.0 : gLed < 2.5 ? 0.0 : gLed < 3.5 ? 7.0 : gLed < 4.5 ? 4.0 : gLed < 5.5 ? (hash11(seed * 77.1) < 0.45 ? 5.0 : 7.0) : borne ? 5.0 : 4.0;
 if (slotKind(aSlot) > 3.5 && !run) one = 6.0;
 if (bare && abs(uBare.z - ${A.carried.toFixed(1)}) < 0.5) one = 8.0;
 if (one >= 0.0) { hd = vec3(one, one, 1.0); flash = 0.0; ram = 0.0; }
 float mp = hd.y;
 float work = gait > 4.5 && gait < 5.5 && !serving ? sin((uTime - u3.w) * 2.2 + seed * 6.0) : 0.0;
 for (int side = 0; side < 2; side++) {
 bool left = side == 0;
 if (!(b == (left ? ${I.thighL} : ${I.thighR}) || b == (left ? ${I.shinL} : ${I.shinR}) || b == (left ? ${I.footL} : ${I.footR}))) continue;
 vec2 f = left ? fL : fR;
 vec2 a = ik2(vec2(hipY, 0.0), vec2(${F.ankleL[1]} + f.y, f.x), L1, L2, false);
 float x = left ? ${F.hipL[0]} : ${F.hipR[0]};
 vec3 hip = vec3(x, ${F.hipL[1]}, 0.0), knee = vec3(x, ${F.kneeL[1]}, 0.0), ankle = vec3(x, ${F.ankleL[1]}, 0.0);
 if (b == (left ? ${I.footL} : ${I.footR})) {
 float s = fract(left ? ph : ph + 0.5), u = goes && s >= beta ? (s - beta) / (1.0 - beta) : 0.0;
 limb(p, n, ankle, -a.y + (goes ? -0.5 * sin(PI * u) * (1.0 - u) : 0.0));
 }
 if (b != (left ? ${I.thighL} : ${I.thighR})) limb(p, n, knee, a.y - a.x);
 limb(p, n, hip, a.x);
 p.y += bob;
 }
 bool off = slotKind(aSlot) > 2.5 && slotKind(aSlot) < 3.5;
 vec3 mt; vec4 mq; vec2 grip; holdOf(hd.y, seed, mt, mq, grip);
 if (hurt && gLed < 4.5 && goes) { float c_ = cos(6.2831853 * ph); mt += vec3(0.05, 0.07 * max(0.0, -sin(6.2831853 * ph)), -0.2 - 0.17 * c_); mq.x += 0.1 * c_; }
 if (bears) { float x_ = gLed < 7.5 ? 0.2 : -0.2; mt = vec3(x_, 0.76 - bob, gLed < 7.5 ? -0.2 : 0.2); mq = vec4(gLed < 7.5 ? 0.5 * PI : -0.5 * PI, 0.0, 0.0, 0.0); }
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
 if (b == ${I.head}) {
 vec3 pivot = vec3(0., ${F.neck[1]}, 0.);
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
 if (b == ${I.head}) limb(p, n, vec3(0.0, ${F.neck[1]}, 0.0), sit * (0.7 * lean - 0.34 * hash11(seed * 63.1)));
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
 vec3 sL = vec3(${F.shoulderL[0]}, ${F.shoulderL[1]}, 0.0), sR = vec3(${F.shoulderR[0]}, ${F.shoulderR[1]}, 0.0);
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
 bool implement = b == ${I.rammer} || b == ${I.pouch} || b == ${I.linstock} || b == ${I.charge}, handed = false;
 if (implement) {
 if (serving && b == ${I.pouch} && (post == 1 || post == 3)) p = post == 1 ? ry(p, 1.35) + vec3(-0.225, 0.93, 0.02) : p * 0.71 + vec3(0.04, 1.03, -0.2);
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
${ii.hold} 
 if (gLed > 0.5 && gLed < 1.5) { lowL = false; aL = armTo(vec3(-0.42, 1.47, 0.05) - toL, -1.0, false); }
 else if (gLed > 1.5 && gLed < 2.5) { lowR = true; aR = armTo(vec3(0.34, 1.05, 0.12) - toR, 1.0, true); }
 else if (hurt && sit < 0.5) {
 float h_ = hash11(seed * 7.7); lowL = true;
 aL = armTo(gLed < 4.5 ? vec3(-0.13 - 0.05 * h_, 1.02 + 0.22 * h_, -0.15) - toL : vec3(0.09, 1.16 + 0.1 * h_, -0.19) - toL, -1.0, true);
 if (mp < 5.5 && gLed > 4.5) { lowR = true; aR = armTo(vec3(-0.05, 1.1 + 0.1 * h_, -0.22) - toR, 1.0, true); }
 }
 else if (bears) { float z_ = gLed < 7.5 ? 0.07 : -0.09; lowL = lowR = true; aL = armTo(vec3(-0.21, 0.79, z_) - toL, -1.0, true); aR = armTo(vec3(0.21, 0.79, z_) - toR, 1.0, true); }
 else if (borne) { lowL = true; aL = armTo(vec3(0.05, 1.12, -0.17) - toL, -1.0, true); aR = hash11(seed * 7.7) < 0.5 ? vec3(0.05, 0.25, 0.0) : aR; }
 if (wait.z >= 0.0 && !off) { vec4 sign_ = crossing(wait.z); aR = mix(aR, armTo(sign_.xyz - toR, 1.0, false), sign_.w * hot); lowR = false; }
 bool armL = b == ${I.upperArmL} || b == ${I.foreArmL}, armR = b == ${I.upperArmR} || b == ${I.foreArmR};
 if (armL || armR) {
 vec3 from = armL ? sL : sR, to = armL ? toL : toR, p0 = p, n0 = n; bool fore = b == ${I.foreArmL} || b == ${I.foreArmR};
 arm(p, n, fore, armL, from, to, armL ? aL : aR, armL ? lowL : lowR);
 if (turns) { arm(p0, n0, fore, armL, from, to, armL ? aL0 : aR0, armL ? lowL0 : lowR0); p = mix(p0, p, hd.z); n = normalize(mix(n0, n, hd.z) + 1e-5); }
 }
 if (b == ${I.torso}) { float turn = twist * smoothstep(0.96, 1.12, p.y); p = ry(p, turn); n = ry(n, turn); }
 if (b == ${I.musket} && off) {
 vec3 e = vec3(${F.elbowR[0]}, ${F.elbowR[1]}, 0.0), sh = vec3(${F.shoulderR[0]}, ${F.shoulderR[1]}, 0.0);
 vec3 hand = rx(rx(vec3(${F.elbowR[0]}, 0.83, -0.035) - e, aR.y) + e - sh, aR.x) + sh;
 p = rx(p, sw) + hand; n = rx(n, sw);
 } else if (b == ${I.musket}) {
 if (mp > 4.5 && mp < 5.5) { p *= 0.0; }
 else {
 bool fl = part > ${P.flash-.5} && part < ${P.flash+.5};
 if (fl) {
 vec3 q = (p - vec3(0.0, 1.5, -0.036)) / 0.08; float far_ = q.y * 0.5 + 0.5, torn = hash11(dot(sign(q.xz), vec2(3.7, 7.9)) + seed * 90.0);
 q.xz = r2(q.xz, seed * 40.0) * mix(0.022, 0.05 + 0.07 * torn, far_);
 p = vec3(0.0, 1.5, -0.036) + vec3(q.x, far_ * (0.24 + 0.26 * torn), q.z) * flash;
 }
 if (bears) p.y *= 1.5;
 if (mq.z != 0.0) { p = ry(p, mq.z); n = ry(n, mq.z); }
 p = rz(rx(p, ma), mr) + mt; n = rz(rx(n, ma), mr);
 }
 }
 if (b == ${I.tails}) limb(p, n, vec3(0.0, 0.98, 0.1), 0.1 * swing + (run ? 0.25 : 0.0) - (0.98 - lean) * sit);
 if (b == ${I.head} && !goes && (gait < .5 || idle > .5) && distance(at, uEye) < 60.) {
 float pace = hash11(seed * 3.3);
 float look = sin(uTime * (.26 + .19 * pace) + seed * 40.);
 float turn = look * smoothstep(.76, .94, abs(look));
 vec3 neck = vec3(0., 1.47, 0.);
 turn *= 1. - .85 * hot;
 limbY(p, n, neck, turn * (.17 + .22 * idle));
 limb(p, n, neck, .009 * breath - .045 * abs(turn));
 }
 if (b == ${I.head} && st.x + st.z + after.y + abs(wait.x) + wait.y > 0.0) {
 vec3 neck = vec3(0.0, 1.47, 0.0); float else_ = (1.0 - st.z) * (1.0 - after.y);
 limb(p, n, neck, -0.55 * st.x - 0.2 * st.z - wait.y * else_); limbY(p, n, neck, st.y + (1.0 - st.z) * after.x + wait.x * else_);
 }
 if (b == ${I.head} && gAlone > 0.35 && goes) limbY(p, n, vec3(0., 1.47, 0.), (hash11(seed * 9.1) < 0.5 ? 1.0 : -1.0) * smoothstep(0.55, 0.85, sin(uTime * 0.5 + seed * 50.0)) * 1.1);
 if (b == ${I.head} && gLed > 0.5 && gLed < 1.5) limb(p, n, vec3(0., 1.47, 0.), -0.3);
 if (b == ${I.head} && hurt) { limb(p, n, vec3(0., 1.47, 0.), -0.12 - 0.34 * hash11(seed * 9.1)); limbZ(p, n, vec3(0., 1.47, 0.), 0.4 * (hash11(seed * 5.9) - 0.5)); }
 if (b == ${I.head} && borne) limbY(p, n, vec3(0., 1.47, 0.), 1.5 * (hash11(seed * 9.1) - 0.5));
 bool upper = implement && !handed || b == ${I.torso} || b == ${I.head} || b == ${I.tails} || (b >= ${I.upperArmL} && b <= ${I.musket});
 if (upper || b == ${I.root}) {
 if (upper) {
 if (waiting || carrying) limbZ(p,n,vec3(0.,.95,0.),list);
 if (b == ${I.torso} && p.y > 1.05) p.z *= 1.0 + 0.018 * breath * smoothstep(1.05, 1.3, p.y);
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
 if (upper || b == ${I.root}) p.z *= 1.0 + 0.09 * stout;
 if (!handed) p *= tall;
 p.z += 0.08 * sit;
 if (borne) { p = vec3(p.x, 0.9 - p.z, p.y - 0.95 * tall); n = vec3(n.x, -n.z, n.y); } 
 vec3 w = ry(p, yaw) + at;
 vN = ry(n, yaw);
 vW = w;
 vPart = part; vOpen = tint.x; vOwn = manOf(seed, part, tint);
 if (abs(tint.y - ${ee.toFixed(1)}) < 0.1) vOwn.rgb = waxed(vOwn.rgb, waxOf(u9.y));
 vRow = u2.w;
 vNap = vec4(position, float(b) + (tint.y > 4.5 ? floor(tint.y + 0.5) * 100.0 : 0.0));
 vFlash = flash;
 vTone = 0.9 + 0.2 * hash11(seed * 31.7);
 vWorn = marks; if (gLed > 0.5 && gLed < 1.5 && marks.w < 0.5) vWorn.w = 3.0;
 if (bare && uBare.z < 1.5 && marks.w < 9.5) vWorn.w += 10.0;
 if (vWorn.w > 9.5 && b == ${I.head}) vWorn.z = hash11(seed * 73.7); 
${ii.hang} fadeOf(aSlot, at);
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,wo=`
${bo}
${xo}
${zi}
${Hi({...I,belts:P.belts,steel:P.steel})}
${fa}
${Sa}${Ga}
attribute float bone;
attribute float part;
attribute vec2 tint;
varying float vOpen;
varying vec4 vOwn;
attribute vec4 aSlot;
${yo}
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
 if (reinEnd(b, part)) { p += POMMEL; b = ${I.body}; }
 else if (ofRider(b) || b == ${I.seat}) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 }
 if (b == 40) b = ${I.body};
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
 float over = (slack.x - slack.y) * ${Ki.over.toFixed(3)} + 0.007 * rest * sin(uTime * 0.37 + seed * 50.0);
 if (rest > 0.0) nod = max(nod + look.x, -0.52);
 vec3 st = startled(at.xz, yaw, seed);
 nod += (0.12 - min(nod, 0.0) * 0.6) * st.x;
 if (b >= ${I.legFL} && b <= ${I.legHRlow} || b >= ${I.hoofFL} && b <= ${I.hoofHR}) {
 int leg = b >= ${I.hoofFL} ? b - ${I.hoofFL} : (b - ${I.legFL}) / 2;
 bool low = b < ${I.hoofFL} && ((b - ${I.legFL}) - leg * 2) == 1, hoof = b >= ${I.hoofFL};
 bool fore = leg < 2;
 float o = leg == 0 ? off.x : leg == 1 ? off.y : leg == 2 ? off.z : off.w;
 float s = fract(ph - o);
 vec2 f = goes ? foot(s, beta, d, lift) : vec2(0.0);
 vec4 set = rest > 0.0 ? hoofAt(leg, seed, rest, slack) : vec4(0.0);
 f += vec2(-set.x, set.z);
 float zr = fore ? ${O.fore.z.toFixed(3)} : ${O.hind.z.toFixed(3)}, top = fore ? ${O.fore.top.toFixed(3)} : ${O.hind.top.toFixed(3)}, knee = fore ? ${O.fore.knee.toFixed(3)} : ${O.hind.knee.toFixed(3)};
 float kz = zr + (fore ? ${O.fore.kneeBack.toFixed(3)} : ${O.hind.hockBack.toFixed(3)});
 vec3 P0 = vec3(0.0, top, zr), K0 = vec3(0.0, knee, kz), F0 = vec3(0.0, 0.0, zr - 0.02);
 vec3 P1 = rx(P0 - piv, pitch) + piv + vec3(0.0, bob - (leg == 2 ? slack.x : leg == 3 ? slack.y : 0.0) * ${Ki.croup.toFixed(3)}, 0.0);
 float L1 = length(K0.yz - P0.yz), L2 = length(F0.yz - K0.yz);
 vec2 a = ik2(P1.yz, vec2(f.y, zr - 0.02 + f.x), L1, L2, !fore);
 float restU = atan(-(K0.z - P0.z), -(K0.y - P0.y)), restL = atan(-(F0.z - K0.z), -(F0.y - K0.y));
 float tu = a.x - restU, tl = a.y - restL;
 if (hoof) {
 float u = goes && s >= beta ? (s - beta) / (1.0 - beta) : 0.0;
 limb(p, n, vec3(0.0, ${O.fore.fetlock}, zr), -tl + (fore ? -1.0 : 0.6) * sin(PI * u) * 0.9 - set.w * (fore ? 0.95 : ${Ki.toe.toFixed(2)}));
 }
 if (low || hoof) limb(p, n, K0, tl - tu);
 limb(p, n, P0, tu);
 p += P1 - P0;
 if (rest > 0.0) p.x += mix(set.y, over, clamp(p.y / top, 0.0, 1.0));
 } else {
 if (b == ${I.hhead}) limb(p, n, vec3(0.0, 1.8, -1.0), nod * 0.6);
 if (rest > 0.0 && b == ${I.hhead} && position.y > 1.9 && part > ${P.hide-.5} && part < ${P.hide+.5}) limb(p, n, vec3(0.0, 1.9, -1.03), 0.5 * rest * smoothstep(0.75, 0.95, sin(uTime * 0.83 + seed * 90.0 + step(0.0, position.x) * 2.1)));
 if (b == ${I.neck} || b == ${I.hhead}) {
 vec3 w0 = vec3(0.0, 1.36, -0.58); float k = b == ${I.hhead} ? 1.0 : mix(1.0, stSmooth(dot(position - w0, vec3(0.0, 1.19, -1.136)) / 0.75), rest);
 limb(p, n, w0, nod * k);
 if (look.y != 0.0) { p = ry(p - w0, look.y * k) + w0; n = ry(n, look.y * k); }
 }
 if (b == ${I.body} && rest > 0.0) p.y -= ${Ki.croup.toFixed(3)} * smoothstep(-0.1, 0.6, position.z) * (slack.x * smoothstep(0.0, 0.2, -position.x) + slack.y * smoothstep(0.0, 0.2, position.x));
 if (b == ${I.tail} && rest > 0.0) { vec3 o = vec3(0.0, 1.36, 0.86); float a = whisk(seed, max(0.0, o.y - position.y), rest); p = rz(p - o, a) + o; n = rz(n, a); }
 if (b == ${I.tail}) limb(p, n, vec3(0.0, 1.36, 0.86), -0.35 * (g > 1.5 && goes ? 1.0 : 0.2) + 0.08 * sin(uTime * 0.8 + seed * 9.0));
 float charge = goes && g > 2.5 && gHome > 0.0 && gFight < 0.5 ? 1.0 : 0.0, ua = 0.3 + charge, fa = 0.9 + charge * 0.4, wa = charge > 0.5 ? -1.4 : -0.1, twist = 0.0;
 if (gFight > 0.0) {
 float c = fract(uTime / (2.3 + 1.5 * hash11(seed * 41.3)) + hash11(seed * 59.9)), up = smoothstep(0.0, 0.3, c) * (1.0 - smoothstep(0.36, 0.46, c)), cut = smoothstep(0.36, 0.46, c) * (1.0 - smoothstep(0.55, 0.85, c));
 vec3 to = U(6, row).z > 7.5 ? vec3(0.95 + 0.4 * cut - 0.3 * up, 1.4 - 1.0 * cut + 0.5 * up, -1.45) : vec3(1.35 + 1.3 * up - 0.3 * cut, 0.8 - 0.55 * cut, -0.35 + 1.3 * up - 1.5 * cut);
 ua = mix(ua, to.x, gFight); fa = mix(fa, to.y, gFight); wa = mix(wa, to.z, gFight); twist = gFight * (0.75 - 0.25 * up + 0.2 * cut);
 }
 vec4 man = rest > 0.0 && b != ${I.body} ? riderAt(seed, rest) : vec4(0.0);
 vec2 after = b == ${I.torso} || b == ${I.head} ? seesOff(at.xz, yaw, seed) * (1.0 - charge) * (1.0 - gFight) : vec2(0.0);
 man.x *= 1.0 - after.y;
 if (U(6, row).z > 7.5) man.z = 0.0;
 ua = mix(ua, 0.05, man.z); fa = mix(fa, 0.62, man.z); wa = mix(wa, 0.34, man.z);
 if (b == ${I.foreArmR}) limb(p, n, vec3(0.22, 1.88, 0.05), fa);
 if (b == ${I.upperArmR} || b == ${I.foreArmR}) limb(p, n, vec3(0.2, 2.15, 0.05), ua);
 if (b == ${I.foreArmL}) limb(p, n, vec3(-0.22, 1.88, 0.05), mix(1.25 + charge * 0.2, 0.45, man.w));
 if (b == ${I.upperArmL} || b == ${I.foreArmL}) limb(p, n, vec3(-0.2, 2.15, 0.05), mix(0.12 + charge * 0.3, 1.0 + 0.12 * sin(uTime * 7.0), man.w));
 if (b == ${I.musket}) {
 vec3 e = vec3(0.22, 1.88, 0.05), sh = vec3(0.2, 2.15, 0.05), t = rx(rx(vec3(0.225, 1.6, 0.03) - e, fa) + e - sh, ua) + sh;
 p = rx(rz(p, -0.15 * man.z), wa) + t; n = rx(rz(n, -0.15 * man.z), wa);
 }
 if (b == ${I.torso} || b == ${I.head} || (b >= ${I.upperArmL} && b <= ${I.musket})) {
 if (twist > 0.0) { vec3 o = vec3(0.0, 0.0, 0.05); float a = b == ${I.head} ? twist * 1.25 : b == ${I.upperArmL} || b == ${I.foreArmL} ? twist * 0.5 : twist; p = ry(p - o, a) + o; n = ry(n, a); }
 if (rest > 0.0) {
 vec3 o = vec3(0.0, 0.0, 0.05); float a = man.x * 0.25;
 if (b == ${I.head}) { limb(p, n, vec3(0.0, 2.2, 0.05), -0.6 * man.y); a = man.x; }
 p = ry(p - o, a) + o; n = ry(n, a);
 }
 if (b == ${I.head} && st.x + st.z + after.y > 0.0) { vec3 o = vec3(0.0, 0.0, 0.05); limb(p, n, vec3(0.0, 2.2, 0.05), -0.4 * st.x - 0.18 * st.z); float a = st.y + (1.0 - st.z) * after.x; p = ry(p - o, a) + o; n = ry(n, a); }
 float bent = -0.16 * charge + man.y - 0.42 * st.x;
 p = rx(p - vec3(0.0, 1.7, 0.05), bent) + vec3(0.0, 1.7, 0.05); n = rx(n, bent);
 }
 p = rx(p - piv, pitch) + piv; n = rx(n, pitch);
 p.y += bob; p.x += over;
 }
 vec3 w = ry(p, yaw) + at;
 vN = ry(n, yaw);
 vW = w;
 vPart = part; vOpen = tint.x; vOwn = b == ${I.head} || (part > ${P.skin-.5} && part < ${P.skin+.5}) ? manOf(seed, part, tint) : hideOf(seed, part, tint);
 vRow = u2.w;
 vNap = b == ${I.torso} || b == ${I.head} || b >= ${I.upperArmL} && b <= ${I.foreArmR} ? vec4(position - vec3(0.0, 0.76, 0.05), float(b)) : vec4(position, float(b));
 vFlash = 0.0;
 vTone = 0.85 + 0.3 * hash11(seed * 31.7);
 vWorn = marks; if (marks.w > 9.5 && b == ${I.head}) vWorn.z = hash11(seed * 73.7);
 fadeOf(aSlot, at);
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,To=`
${bo}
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
 if (part > ${P.flash-.5} && part < ${P.flash+.5}) {
 vec3 m = vec3(0.0, ${M.axis.toFixed(2)}, ${M.flash.toFixed(2)}), q = (p - m) / vec3(0.35, 0.35, 0.9); float ahead = -q.z, torn = hash11(dot(sign(q.xy), vec2(3.7, 7.9)) + aSlot.z * 90.0);
 q.xy = r2(q.xy, aSlot.z * 40.0) * mix(0.07, 0.24 + 0.3 * torn, ahead);
 p = m + vec3(q.xy, -ahead * (1.0 + 0.7 * torn)) * flash;
 }
 float dir = U(4, row).w > 0.5 ? -1.0 : 1.0, went = (u2.x > 0.5 && u2.x < 3.5 ? u2.y : 0.0) + own;
 bool low = b == ${I.lwheel};
 if (low || b == ${I.wheel}) {
 float r = low ? ${M.low.toFixed(3)} : ${M.wheel.toFixed(3)}, a = ((low ? 0.0 : back) - dir * went) / r;
 vec3 c = vec3(0.0, r, low ? ${ie.toFixed(2)} : 0.0);
 p = rx(p - c, a) + c; n = rx(n, a);
 }
 if (position.z < 4.5) {
 p.z += back;
 } else {
 yaw -= gAim; 
 const float axle = ${ie.toFixed(2)}, track = ${M.track.toFixed(3)};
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
 vOwn = b == ${I.barrel} && part > ${P.metal-.5} && part < ${P.metal+.5} ? vec4(0.62, 0.44, 0.2, 0.75) : vec4(0.0);
 vRow = u2.w;
 vNap = vec4(position, float(b));
 vFlash = flash;
 vTone = 1.0; vWorn = vec4(0.0);
 vFade = 0.0; vFadeMode = 0.0;
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,Eo=`
${bo}
${So}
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
${Ui({...I,belts:P.belts,steel:P.steel},O)}
void outOfRanks(inout vec3 p, inout vec3 n, int b, float seed, float gone, float much) {
 float ph = -gone * 5.4 + seed * 20.0, h = hash11(seed * 7.7);
 bool legL = b == ${I.thighL} || b == ${I.shinL} || b == ${I.footL}, legR = b == ${I.thighR} || b == ${I.shinR} || b == ${I.footR};
 if (legL || legR) {
 float x = legL ? -1.0 : 1.0, s = sin(ph + (legL ? 0.0 : PI)), c = cos(ph + (legL ? 0.0 : PI)), drag = (x > 0.0) == (h > 0.5) ? 0.55 : 1.0;
 if (b != ${I.thighL} && b != ${I.thighR}) limb(p, n, vec3(x * ${F.kneeR[0]}, ${F.kneeR[1]}, 0.0), -(0.22 + 0.55 * drag * max(0.0, c)) * much);
 limb(p, n, vec3(x * ${F.hipR[0]}, ${F.hipR[1]}, 0.0), (0.12 + 0.34 * drag * s) * much);
 p.y -= 0.02 * much;
 return;
 }
 if (b == ${I.musket}) {
 p = vec3(0.25 + p.x, p.y, p.z - 0.46 - 0.16 * sin(ph)); return;
 }
 if (b == ${I.upperArmR} || b == ${I.foreArmR}) {
 if (b == ${I.foreArmR}) limb(p, n, vec3(${F.elbowR[0]}, ${F.elbowR[1]}, 0.0), (1.2 + 0.12 * sin(ph)) * much);
 limb(p, n, vec3(${F.shoulderR[0]}, ${F.shoulderR[1]}, 0.0), (0.42 + 0.25 * sin(ph)) * much);
 } else if (b == ${I.upperArmL} || b == ${I.foreArmL}) {
 if (b == ${I.foreArmL}) { limbZ(p, n, vec3(${F.elbowL[0]}, ${F.elbowL[1]}, 0.0), (0.95 + 0.5 * h) * much); limb(p, n, vec3(${F.elbowL[0]}, ${F.elbowL[1]}, 0.0), 0.75 * much); }
 limb(p, n, vec3(${F.shoulderL[0]}, ${F.shoulderL[1]}, 0.0), 0.12 * much);
 } else if (b == ${I.head}) limb(p, n, vec3(0.0, ${F.neck[1]}, 0.0), -(0.2 + 0.25 * h) * much);
 float lean = (0.36 + 0.24 * h + 0.05 * sin(ph)) * much * (b == ${I.body} ? smoothstep(0.82, 1.06, p.y) : 1.0);
 limb(p, n, vec3(0.0, ${F.waist[1]}, 0.0), -lean); limbZ(p, n, vec3(0.0, ${F.waist[1]}, 0.0), 0.05 * sin(ph) * much);
}
void main() {
 if (worn < -0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } 
 float age = uTime - aBody.w;
 float outOf = 0.0, outTo = 0.0, onFeet = 0.0;
 if (aWho.w < 0.5) { float o = floor(aWho.y * 0.5), a = floor(o / 100.0) * 0.09817477; outOf = 0.1 * (o - 100.0 * floor(o / 100.0)); outTo = atan(-cos(a), sin(a)); }
 if (age < -outOf / ${bi.pace}) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 int b = int(bone + 0.5);
 vec3 n = normal, p = shaven(position, n, tint.y, aWho.z);
 float wax = step(0.21, aWho.w) * step(aWho.w, 0.5);
 if (abs(tint.y - ${ee.toFixed(1)}) < 0.1 && !moustached(aWho.z, (aWho.w - 0.22 * wax) * 5.0)) p -= n * 0.05;
 float seed = aWho.z, k = clamp(age / 0.75, 0.0, 1.0);
 float fall = k * k, air = 0.0;
 if (aWho.w > 0.5) {
 if (!downed(p, n, b, part, position, seed, age, aWho.w, mod(aWho.y, 2.0), air)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 if (b == 40 || reinEnd(b, part)) b = ${I.body};
 } else {
 if (outOf > 0.0 && k < 1.0) { onFeet = 1.0 - fall; outOfRanks(p, n, b, seed, -${bi.pace} * min(age, 0.0), onFeet); }
 if (b == ${I.pouch} || b == ${I.charge} || b == ${I.linstock}) { gl_Position = vec4(2.,2.,2.,1.); return; }
 if (b == ${I.rammer}) { p = vec3(-.43+p.x, .045-p.z, p.y-.65); n = vec3(n.x,-n.z,n.y); }
 else if (part > ${P.flash-.5} && part < ${P.flash+.5}) p *= 0.0;
 else if (b == ${I.musket}) {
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
 bool legL = b == ${I.thighL} || b == ${I.shinL} || b == ${I.footL};
 bool legR = b == ${I.thighR} || b == ${I.shinR} || b == ${I.footR};
 bool armL = b == ${I.upperArmL} || b == ${I.foreArmL};
 bool armR = b == ${I.upperArmR} || b == ${I.foreArmR};
 if (legL || legR) {
 float signX = legL ? -1. : 1.;
 float bend = (signX == side ? give : .09)*fall;
 vec3 hip = vec3(signX*${F.hipR[0]}, ${F.hipR[1]},0.);
 vec3 knee = vec3(hip.x, ${F.kneeR[1]},0.);
 if (b == ${I.footL} || b == ${I.footR})
 limbY(p,n,vec3(hip.x,${F.ankleR[1]},0.),signX*(prone ? 1.13 : .56)*fall);
 if (b != ${I.thighL} && b != ${I.thighR}) {
 limb(p,n,knee,prone ? 0. : -1.96*bend);
 limbZ(p,n,knee,-signX*bend*(prone ? 1.65 : .75));
 }
 limb(p,n,hip,prone ? 0. : bend);
 limbZ(p,n,hip,signX*(.07*fall + bend*(prone ? 1.19 : .62)));
 } else if (armL || armR) {
 float signX = armL ? -1. : 1.;
 if (b == ${I.foreArmL} || b == ${I.foreArmR}) {
 vec3 elbow = vec3(signX*${F.elbowR[0]},${F.elbowR[1]},0.);
 limbZ(p,n,elbow,signX*(signX == side ? .82 : -.35)*fall);
 }
 vec3 shoulder = vec3(signX*${F.shoulderR[0]},${F.shoulderR[1]},0.);
 limbZ(p,n,shoulder,signX*(signX == side ? give : .49)*fall);
 } else if (b == ${I.head}) {
 limbY(p,n,vec3(0.,${F.neck[1]},0.),-side*(prone ? 1.19 : .77)*fall);
 }
 float lie = (prone ? -1. : 1.) * 1.5707963 * fall;
 float support = mix(.051,prone ? .12 : .15,smoothstep(.13,.96,p.y));
 if (armL || armR) support = mix(.065,support,smoothstep(.88,1.41,position.y));
 p = rx(p,lie); n = rx(n,lie);
 p.y += support*fall;
 }
 }
 float build = hash11(seed * 23.7);
 p *= aWho.w > .5 ? 0.95 + 0.09 * build : statureOf(-1.0, seed, vec4(1.0), vec4(1.0), false, ${xr(gr.privates).toFixed(3)});
 vec3 w = ry(p, outOf > 0.0 ? mixA(outTo, aBody.z, smoothstep(-0.5, 0.75, age)) : aBody.z);
 vec2 stood = aBody.xy;
 if (age < 0.0) stood += vec2(-sin(outTo), cos(outTo)) * -age * ${bi.pace} + vec2(cos(outTo), sin(outTo)) * 0.09 * sin(age * 1.9 + seed * 40.0) * min(1.0, -age);
 if (air > 0.0) { float o = floor(aWho.y * 0.5), a = floor(o / 100.0) * 0.09817477; w.xz += vec2(cos(a), sin(a)) * (o - 100.0 * floor(o / 100.0)) * 0.1 * air; }
 if (aWho.w > 0.5) w.y += ground(aBody.xy + w.xz) - ground(aBody.xy);
 vec2 xz = stood + w.xz;
 vec2 contact = aWho.w > .5 ? aBody.xy : mix(stood, xz, fall);
 w = vec3(xz.x, ground(contact) + w.y, xz.y);
 vN = ry(n, aBody.z);
 vW = w;
 vPart = part; vOpen = tint.x; vOwn = aWho.w < 0.5 || b == ${I.head} || (part > ${P.skin-.5} && part < ${P.skin+.5}) ? manOf(seed, part, tint) : hideOf(seed, part, tint);
 if (abs(tint.y - ${ee.toFixed(1)}) < 0.1) vOwn.rgb = waxed(vOwn.rgb, wax);
 vRow = aWho.x;
 vNap = vec4(position, float(b) + (tint.y > 4.5 ? floor(tint.y + 0.5) * 100.0 : 0.0));
 vFlash = 0.0;
 vTone = 0.82 + 0.15 * hash11(seed * 31.7);
 vWorn = vec4(marksOf(seed, 0.5).xyz, 0.0);
 vFade = 0.0; vFadeMode = 0.0;
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,Do=`
uniform sampler2D uPalette;
uniform vec4 uRoad;
varying vec4 vWorn;
${Fr}uniform vec3 uSun;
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
${ai.own}${N(I,P)}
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
 if (vNap.w > ${I.barrel-.5} && vNap.w < ${I.wheel+.5} && vPart > ${P.steel-.5} && vPart < ${P.steel+.5}) base *= 0.55;
 base *= vTone;
 vec3 n = normalize(vN);
${w(I,P)}${Lr(I,P)}${ai.dye} float sun = max(dot(n, uSun), 0.0);
 vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5);
 float open = 0.3 + 0.7 * vOpen, d = length(vW - uEye);
 vec3 v = (uEye - vW) / max(d, 1e-3), light = uSunColour * sunShadow(vW + vN * 0.08) * sunlit(vW.xz);
 vec3 col = base * (amb * 1.12 * open + light * sun * 0.95 * (0.55 + 0.45 * vOpen) + edgeLight(n, vW) * sunlit(vW.xz));
 float near = 1.0 - smoothstep(45.0, 90.0, d);
 if (near > 0.0) {
 int part = int(vPart + 0.5);
 float h = max(dot(n, normalize(v + uSun)), 0.0), edge = pow(1.0 - max(dot(n, v), 0.0), 4.0);
 bool worsted = part == ${P.epaulettes} && vNap.w < 100.0;
 if (brass > 0.01 || vOwn.w < 0.9 && (part == ${P.steel} || part == ${P.metal} || part == ${P.armour} || worsted)) {
 vec3 r = reflect(-v, n);
 vec3 sky = mix(uGround * 0.4, uSky * (0.85 + 0.6 * max(r.y, 0.0)), smoothstep(-0.12, 0.22, r.y));
 vec3 bright = base * (0.25 * amb + 1.15 * sky) * open + light * (pow(h, 60.0) * (0.35 + base) * 1.4 + 0.25 * sun * base);
 col = mix(col, bright, (worsted ? 0.35 : brass > 0.01 ? 0.85 * brass : part == ${P.steel} && vNap.w > ${I.barrel-.5} && vNap.w < ${I.wheel+.5} ? 0.4 : 0.85) * near); 
 } else {
 bool hide = vOwn.w > 0.5, leather = part == ${P.boots} && !hide;
 col += near * open * (light * (hide ? 0.13 * pow(h, 18.0) : leather ? 0.2 * pow(h, 34.0) : 0.0) + uSky * edge * (hide ? 0.12 : leather ? 0.14 : 0.07));
 col += wet * open * (light * pow(h, 120.0) * 0.9 + uSky * 0.35 * smoothstep(0.35, 0.9, reflect(-v, n).y));
 }
 }
 if (vPart > ${P.flash-.5} && vPart < ${P.flash+.5}) {
#ifdef NAP_GUN
 float along = clamp((${M.flash.toFixed(2)} - vNap.z) / 0.9, 0.0, 1.0), grain = 5.0;
#else
 float along = clamp((vNap.y - 1.42) / 0.16, 0.0, 1.0), grain = 26.0;
#endif
 if (bayer4(gl_FragCoord.xy) > (1.25 - 1.15 * along) * (0.35 + 1.1 * npNoise(vW * grain))) discard;
 col = mix(vec3(1.0, 0.92, 0.72) * 2.0, vec3(1.0, 0.5, 0.16) * 1.5, smoothstep(0.1, 0.8, along));
 }
${ai.glow} col = inAir(col, vW, d);
 gl_FragColor = vec4(col, 1.0);
}`,Oo=`
${bo}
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
}`,ko=`
${bo}
${Wi}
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
}`,Ao=`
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
}`,jo=`
${bo}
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
}`,Mo=`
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
}`,No=`
${bo}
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
}`,Po=`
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
 vec4 pc = texelFetch(uPalette, ivec2(${P.coat}, int(vRowId + 0.5)), 0);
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
}`,Fo=e=>{let t=parseInt(e.slice(1),16);return[t>>16&255,t>>8&255,t&255]},Io=class{capacity;group=new _;units=[];poses=[];lines=[];data;tex;crews=(()=>{let{data:e,width:t,height:n}=Ot(),r=new g(e,t,n,u,a);return r.needsUpdate=!0,r})();noHouses=(()=>{let e=new g(new Float32Array(4),1,1,u,a);return e.needsUpdate=!0,e})();emptyAir;pal;palTex;buckets=new Map;lodOf=[];shown=[];alive=[];around=null;aroundRow=new Float64Array;aroundPerFrame=4;given=[];dist=[];order=[];splitRows=[];fill=new Map;byDistance=(e,t)=>this.dist[e]-this.dist[t]||e-t;materials;fallenMaterial;flagMaterial;spriteGeometry;blobMaterial;lainMaterial;lain;blockMesh;blockRows;dirty=!0;fallen=[];cells=new Map;fallenBuckets=new Map;fallenKey=``;uniforms;drawn={hero:0,near:0,mid:0,far:0,blocks:0,fallen:0};budget={hero:450,near:1600,mid:6e3,far:16e4};drawnStatic={near:0,mid:0,far:0};drawnSplit={hero:0,near:0,mid:0,far:0};hadSplit=!1;sRow=new Int32Array;sNum=new Int32Array;sKind=new Int8Array;sDist=new Float32Array;xz=new Float64Array(2);ways=new ce;setWays(e){this.uniforms.uWays.value.dispose(),this.ways=e,this.uniforms.uWays.value=e.texture()}bins=new Uint32Array(Math.ceil(_o*2)+1);constructor(n,c,f=512,_=64){this.capacity=f,this.data=new Float32Array(f*ao*4),this.tex=new g(this.data,ao,f,u,a),this.tex.needsUpdate=!0,this.pal=new Uint8Array(21*_*4),this.palTex=new g(this.pal,21,_,u,d),this.palTex.needsUpdate=!0,this.uniforms={uUnits:{value:this.tex},uCrew:{value:this.crews},uAround:{value:this.noHouses},uPosts:{value:this.posts.texture},uEach:{value:this.noHouses},uWoods:{value:this.noHouses},uWoodsAt:{value:new t},uWoodsEye:{value:new o},uWays:{value:this.ways.texture()},uHeight:{value:n},uHRect:{value:c},uCurve:{value:0},uTime:{value:0},uRoad:{value:new t(...kr.dust)},uBare:{value:new t(0,0,0,0)},uShade:{value:null},uShadeOn:{value:0},uPalette:{value:this.palTex},uSun:{value:new m(.6,.4,.5).normalize()},uSunColour:{value:new l(1,.93,.82)},uSky:{value:new l(.62,.68,.78)},uGround:{value:new l(.36,.32,.25)},uSkyHour:{value:new l},uGroundHour:{value:new l},uFog:{value:new l(.72,.75,.78)},uFogDensity:{value:22e-5},uEye:{value:new m},uLod:{value:new m},uCuts:{value:new t(0,mo,0,ho)},uSize:{value:.55},uCloths:{value:vi()},uAway:{value:new m},uPass:{value:Array.from({length:pa.count},()=>new t)},uPassWay:{value:Array.from({length:pa.count},()=>new m)},uDown:{value:Array.from({length:ga.count},()=>new m(0,0,-1))},uOpacity:{value:.32},uView:{value:new t(800,0,0,0)},...y()},this.emptyAir=this.uniforms.uPool.value;let v=(e,t={})=>new s({defines:t,vertexShader:e,fragmentShader:Do,uniforms:this.uniforms,side:2});this.materials={foot:v(Co),horse:v(wo,{NAP_HORSE:``}),gun:v(To,{NAP_GUN:``}),sprite:new s({vertexShader:jo,fragmentShader:Mo,uniforms:this.uniforms,side:2,alphaToCoverage:!0})},this.fallenMaterial=v(Eo,{NAP_HORSE:``}),this.flagMaterial=v(Co,{COLOURS:``}),this.spriteGeometry=new r,this.spriteGeometry.setAttribute(`position`,new h([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3)),this.spriteGeometry.setIndex([0,1,2,0,2,3]),this.blobMaterial=new s({vertexShader:Oo,fragmentShader:Ao,uniforms:this.uniforms,transparent:!0,depthWrite:!1}),this.lainMaterial=new s({vertexShader:ko,fragmentShader:Ao,uniforms:this.uniforms,transparent:!0,depthWrite:!1,side:2}),this.lain=new p(new r,this.lainMaterial),this.lain.geometry.setAttribute(`position`,new h([0,1].flatMap(e=>[-1,-1,e,1,-1,e,1,1,e,-1,1,e]),3)),this.lain.geometry.setIndex([0,2,1,0,3,2,4,6,5,4,7,6]),this.lain.geometry.instanceCount=0,this.lain.frustumCulled=!1,this.lain.renderOrder=-1,this.lain.visible=!1,this.group.add(this.lain);let b=new i(1,1,1),x=new r;x.setAttribute(`position`,b.getAttribute(`position`)),x.setAttribute(`normal`,b.getAttribute(`normal`)),x.setIndex(b.getIndex()),b.dispose(),this.blockRows=new e(new Float32Array(f),1),x.setAttribute(`aRow`,this.blockRows),x.instanceCount=0,this.blockMesh=new p(x,new s({vertexShader:No,fragmentShader:Po,uniforms:this.uniforms,side:2})),this.blockMesh.frustumCulled=!1,this.group.add(this.blockMesh)}warmables(){let t=new _,n=(n,i,a)=>{let o=new r;o.setAttribute(`position`,new h([0,0,0,0,0,0,0,0,0],3)),a&&o.setAttribute(`normal`,new h([0,1,0,0,1,0,0,1,0],3));for(let t of i)o.setAttribute(t,new e(new Float32Array(4),4));o.instanceCount=0;let s=new p(o,n);s.frustumCulled=!1,t.add(s)};for(let[e,t]of Object.entries(this.materials))n(t,[`aSlot`],e!==`sprite`);return n(this.blobMaterial,[`aSlot`],!1),n(this.fallenMaterial,[`aBody`,`aWho`],!0),n(this.flagMaterial,[`aSlot`],!0),n(this.lainMaterial,[`aBody`,`aWho`],!1),t}palette(e,t){for(let[n,r]of Object.entries(P)){let i=t[n],a=(e*21+r)*4,o=x[n]??`#6f6b64`;if(i){let[e,t,n]=Fo(i);this.pal.set([e,t,n,255],a)}else{let[e,t,n]=Fo(o);this.pal.set([e,t,n,128],a)}}this.palTex.needsUpdate=!0}add(e){let t=this.units.length;if(t>=this.capacity)throw Error(`crowd: no room for another unit`);e.colours?.length&&!this.units.some(e=>e.colours?.length)&&(this.uniforms.uCloths.value.dispose(),this.uniforms.uCloths.value=_i()),this.units.push(e),this.lines.push({...e,crewPerGun:e.crewPerGun??8});let n=-1;if(e.kind===`foot`&&e.crewPerGun)for(n=t-1;n>=0&&this.units[n].kind!==`gun`;)n--;return this.gunsOf.push(n),this.poses.push({x:0,z:0,yaw:0,form:`line`,gait:`halt`,odometer:0,alive:1}),this.lodOf.push(3),this.shown.push(!0),this.alive.push(e.men),this.dist.push(0),this.dirty=!0,t}set(e,t){this.poses[e]=t}pose(e){return this.poses[e]}lodFrom=null;take(e){this.uniforms.uBare.value.set(e?.row??0,e?.man??0,e?A[e.what]:0,+!!e)}setFallen(e){this.given=e;let t=this.around,n=this.fallen=t?e.map(e=>{let n=t.lying(e);return n?{...e,...n}:e}):e;this.cells.clear(),n.forEach((e,t)=>{let n=zo(e.x,e.z),r=this.cells.get(n);r||this.cells.set(n,r=[]),r.push(t)}),this.fallenKey=``}model(e){let t=ne(e.cut??L);return e.team?`team:${e.headgear}`:e.kind===`gun`?`gun:${e.calibre??`heavy`}`:e.kind===`horse`?`horse:${e.headgear}:${+!!e.cuirass}:${+!!e.lance}:${t}`:`foot:${e.headgear}:${t}:${+!!e.crewPerGun}${+!!e.pike}`}geometryOf(e,t,n=!1){let r=t===-1?`hero`:t===0?`near`:`far`,i=e.cut??L;return n?E(r,e.headgear,{cut:i}):e.team?T(r,e.headgear):e.kind===`gun`?j(e.calibre??`heavy`,t===1):e.kind===`horse`?Qa(D(r,e.headgear,{cuirass:e.cuirass,lance:e.lance,cut:i}),r):R(r,e.headgear,{cut:i,crew:!!e.crewPerGun,pike:e.pike})}bucket(t,i,a,o=!1){let s=i===2?o?`sprite|d`:`sprite`:`${t}|${i}${o?`|d`:``}`,c=this.buckets.get(s);if(c)return c;let l=i===2?`sprite`:a.kind===`gun`?`gun`:a.kind===`horse`?`horse`:`foot`,u=l===`sprite`?this.spriteGeometry.clone():t.startsWith(ro)?ti(t===ro?`mark`:i===-1?`hero`:i===0?`near`:`far`,a.headgear,i===1?L:a.cut??L):this.geometryOf(a,i,t.startsWith(`officer:`)),d=new e(new Float32Array(4096),4);d.setUsage(n),u.setAttribute(`aSlot`,d),u.instanceCount=0;let f=new p(u,t.startsWith(ro)?this.flagMaterial:this.materials[l]);if(f.frustumCulled=!1,this.group.add(f),c={key:s,model:l,lod:i,dyn:o,geometry:u,slots:d,mesh:f},l===`foot`||l===`horse`){let t=new r;t.setAttribute(`position`,new h([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),t.setIndex([0,2,1,0,3,2]);let n=new e(new Float32Array(4096),4);t.setAttribute(`aSlot`,n),t.instanceCount=0;let i=new p(t,this.blobMaterial);i.frustumCulled=!1,i.renderOrder=-1,this.group.add(i),c.blob=i,c.blobSlots=n}return this.buckets.set(s,c),c}fallenBucket(t,r,i){let a=`${t}|${i}`,o=this.fallenBuckets.get(a);if(o)return o;let s=this.geometryOf(r,i),c=new e(new Float32Array(1024),4),l=new e(new Float32Array(1024),4);c.setUsage(n),l.setUsage(n),s.setAttribute(`aBody`,c),s.setAttribute(`aWho`,l),s.instanceCount=0;let u=new p(s,this.fallenMaterial);return u.frustumCulled=!1,this.group.add(u),o={key:a,geometry:s,body:c,who:l,mesh:u},this.fallenBuckets.set(a,o),o}groundAt(e,t){let n=this.uniforms.uHeight.value,r=this.uniforms.uHRect.value,i=n?.image,a=this.uniforms.uCurve.value*(e*e+t*t);if(!i?.data||!i.width)return-a;let o=i.width,s=i.height,c=i.data,l=Math.min(Math.max((e-r.x)/r.z,0),o-1.001),u=Math.min(Math.max((t-r.y)/r.w,0),s-1.001),d=Math.floor(l),f=Math.floor(u),p=l-d,m=u-f,h=f*o+d,g=c[h],_=c[h+1],v=c[h+o],y=c[h+o+1];return(p+m<1?g+(_-g)*p+(v-g)*m:y+(v-y)*(1-p)+(_-y)*(1-m))-a}deckAt=Ya;manAt(e,t,n){this.deckAt=Ya;let r=this.serving(e,t);if(r)return n[0]=r.x,n[1]=r.z,!0;let i=this.units[e],a=this.poses[e],o=this.alive[e];if(a.each){let e=a.each.of.man(a.each.row,t,n);return e!==null&&(e>Ya&&(this.deckAt=e),!0)}let s=this.lines[e],c=Math.fround(t<0?Wo(e,7001+(-1-t)):Uo(i,e,t)),l=a.colours?.z??0,u=-1-t>=(i.officers??0)?0:Ie(i.colours),d=e=>t<0?sn(e,-1-t,to(i),o,s,l):Rt(e,t,c,o,s),f=a.post?this.atPost(e,!1,t,c):d(a.form);if(!f||f.z>5e4)return!1;let p=Math.fround(tn(a.loose??0,a.scatter??0,a.leave,a.last)),{loose:m,scatter:h,leave:g,last:_}=nn(p),v=this.uniforms.uTime.value,y=(n,r)=>p!==0&&n!==`posts`?zt(n,t<0?0:t,o,c,qa[n]>3.5?0:e,r.x,m,h,v):Vo,b=a.way===void 0?void 0:this.ways.lines[a.way],x=y(a.form,f),S=b&&a.on?le(b,a.s,i,a.form,t,{x:f.x+x.x,z:f.z+x.z},a.turned):null;S&&!(a.formTo&&(a.blend??0)>0)&&(this.deckAt=S.y);let C=Math.cos(a.yaw),w=Math.sin(a.yaw),T=Be(a.form,a.flip&&t>=0&&!a.post?on(a.form,t,f.x,s):f.x,f.z,o,s,S?0:u,l),E=C*x.x-w*x.z,D=w*x.x+C*x.z,O=S?io:this.torn(e,a.form,T,f.z,c),ee=T+O.x,k=f.z+O.z,A=a.formTo?a.blend??0:0,j=a.gate&&!a.formTo&&!S?$t(a.gate,a.form,o,s,ee,k,c,i.kind===`horse`):null,M=this.around?this.aroundRow[e*2]:0,N=this.around?this.aroundRow[e*2+1]:0,P=M>0&&!S?this.around.back(M,Ce(a.form),ee,k):0,te=ee+x.x+(j?j.x*j.gone:0),F=k+x.z+P+(j?j.z*j.gone:0),ne=a.bout&&!a.formTo&&!a.gate?qt(a.bout,e,t,!!a.flip,c,te,F,v-(a.volley??0)):null,re=te+(ne?ne.x:0),ie=F+(ne?ne.z:0),I=S?S.x:a.x+C*re-w*ie,L=S?S.z:a.z+w*re+C*ie,ae=S?S.yaw:a.yaw;if(A>0){let r=a.postTo?this.atPost(e,!0,t,c):d(a.formTo);if(!r||r.z>5e4)return!1;let p=a.yawTo??a.yaw,m=Math.cos(p),h=Math.sin(p);if($a(i)){let e=(Math.floor(t/(a.form===`team`?4:1))-(i.files-1)*.5)*i.fileSpacing,o=a.flip?-e:e,c=a.flipTo?-e:e,l=b&&(a.on||a.onTo)?pe(b,a.s,i,a.form,t):null,u=l&&a.on?l.yaw:a.yaw,d=l&&!a.on?l.yaw:p,g=N>0&&!(b&&a.onTo)?this.around.back(N,Ce(a.formTo),a.flipTo&&t>=0?on(a.formTo,t,r.x,s):r.x,r.z):0,_=l&&a.on?l.x:a.x+C*o-w*P,v=l&&a.on?l.z:a.z+w*o+C*P,y=l&&!a.on?l.x:a.x+(a.toX??0)+m*c-h*g,x=l&&!a.on?l.z:a.z+(a.toZ??0)+h*c+m*g,T=A*A*(3-2*A),E=d-u,D=u+(E-2*Math.PI*Math.floor((E+Math.PI)/(2*Math.PI)))*T,O=Math.cos(D),k=Math.sin(D),j=ee-o;if(n[0]=_*(1-T)+y*T+O*j-k*f.z,n[1]=v*(1-T)+x*T+k*j+O*f.z,l){let e=a.on?S:le(b,a.s,i,a.formTo,t,r),o=a.on?1-T:T,s=Math.cos(l.yaw),c=Math.sin(l.yaw);n[0]+=(e.x-l.x-s*j+c*f.z)*o,n[1]+=(e.z-l.z-c*j-s*f.z)*o}return!0}let g=Be(a.formTo,a.flipTo&&t>=0&&!a.postTo?on(a.formTo,t,r.x,s):r.x,r.z,o,s,b&&a.onTo?0:u,l),_=b&&a.onTo?io:this.torn(e,a.formTo,g,r.z,c),v=g+_.x,x=r.z+_.z,T=y(a.formTo,r),O=b&&a.onTo?le(b,a.s,i,a.formTo,t,{x:r.x+T.x,z:r.z+T.z}):null,k=N>0&&!O?this.around.back(N,Ce(a.formTo),v,x):0,j=O?O.x:a.x+(a.toX??0)+m*(v+T.x)-h*(x+T.z+k),M=O?O.z:a.z+(a.toZ??0)+h*(v+T.x)+m*(x+T.z+k),te=Math.hypot(j-I,M-L),F=Math.max(a.span??6,1),ne=A*F,re=V(c*19.3)*Math.min(20,.25*F),ie=Math.max(.85,te/Math.max(1,F-re-4)),R=te<.05?A:Math.min(1,Math.max(0,(ne-re)*ie/te));if(te>1.4){let e=Math.atan2(j-I,L-M),t=i.kind===`horse`?Math.min(4,te*.4):.7,n=R*te,r=ae,a=O?O.yaw:p;ae=n<t?Ho(r,e,n/t):te-n<t?Ho(e,a,1-(te-n)/t):e}else ae=Ho(ae,O?O.yaw:p,R);I+=(j-I)*R,L+=(M-L)*R,E+=(m*T.x-h*T.z-E)*R,D+=(h*T.x+m*T.z-D)*R}if(g>0&&t>=0&&A<=0&&a.form===`line`){let n=rn(t,i.ranks,t%i.ranks,e,v,g,_,i.rankSpacing);n&&(I+=C*n.x-w*n.z,L+=w*n.x+C*n.z)}if(a.gait===`melee`&&t>=0&&!a.bout){let e=Bt(c,t%i.ranks,v),n=v-(a.volley??0),r=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)},o=r(n/6)*(1-r((n-65+8)/8)),s=(C*e.x-w*e.z)*o,l=(w*e.x+C*e.z)*o;I+=s,L+=l,E+=s,D+=l}let R=A<=0&&!S?this.aimed(e,t,I,L,P):null;return R&&(I=R.x,L=R.z),this.woods&&qa[a.form]<4.5&&!(S&&S.y>Ya)?this.woods.round(I,L,ae,i.kind===`horse`,n,!1,E,D):(n[0]=I,n[1]=L),!0}gunsOf=[];serving(e,t,n=this.uniforms.uTime.value){if(t<0||this.gunsOf[e]<0)return null;let r=this.poses[e],i=this.units[e],a=i.crewPerGun,o=t%a;if(r.form!==`crew`||r.formTo||o>=8)return null;let s=Math.floor(t/a),c=(s-(i.files-1)*.5)*i.fileSpacing*(r.flip?-1:1),l=r.aim?r.aim.turn+r.aim.meet*c:0,u=tt(this.gunsOf[e],s),d=n-(r.volley??-1e6),f=et(o,it(d,r.rounds,u)),p=1-at(d,r.rounds,u),m=(V(u*91.7)-.5)*.14,h=(V(u*37.3)-.5)*.13,g=r.yaw+(V(u*13.1)-.5)*.05+l*st(o,f.z),_=Math.cos(r.yaw),v=Math.sin(r.yaw),y=Math.cos(r.yaw+l),b=Math.sin(r.yaw+l),x=Math.cos(g),S=Math.sin(g),{x:C,z:w,face:T}=f;if(p>0){let n=ot(Math.fround(Wo(e,t)));C+=n.x*p,w+=n.z*p,T+=n.turn*p}return{x:r.x+_*c+y*m-b*h+x*C-S*w,z:r.z+v*c+b*m+y*h+S*C+x*w,yaw:g+T}}aimed(e,t,n,r,i=0){let a=this.poses[e],o=this.units[e],s=a.aim;if(!s||t<0||a.formTo||o.kind!==`gun`||a.form!==`line`)return null;let c=(t-(o.files-1)*.5)*o.fileSpacing*(a.flip?-1:1),l=s.turn+s.meet*c,u=Math.cos(a.yaw),d=Math.sin(a.yaw);return{...Oa(n,r,a.x+u*c-d*i,a.z+d*c+u*i,l),by:l}}emptySaddle(e,t){let n=this.poses[e]?.riderless??0;return n>0&&Li(this.saddlesOf(e),t,n)}saddled=new Map;saddlesOf(e){let t=this.saddled.get(e);return t||this.saddled.set(e,t=Fi(e,this.units[e].men)),t}woods=null;trodden=null;underTrees(e){this.woods?.dispose();let t=this.woods=new pr(e);e.trodden=this.trodden,this.uniforms.uWoods.value=t.texture,this.uniforms.uWoodsAt.value=t.at,this.uniforms.uWoodsEye.value=t.eye,this.fallenKey=``}byTrunk(e,t,n){return this.woods&&qa[t]<4.5&&(this.woods.round(n.x,n.z,n.yaw,this.units[e].kind===`horse`,this.xz),n.x=this.xz[0],n.z=this.xz[1]),n}posts=new An;atPost(e,t,n,r,i=this.uniforms.uTime.value){let a=this.poses[e],o=t?a.postTo:a.post;if(!o)return null;let s=jn(o,n),c=a.cycle??0;if(!a.formTo&&a.gait===`skirmish`&&c>1&&(s.kind===ln.left||s.kind===ln.right)){let e=i+V(r*4.7)*c,t=mn(e-Math.floor(e/c)*c,c),n=(s.kind===ln.left?-un.side:un.side)*t,a=un.back*t,o=Math.cos(s.turn),l=Math.sin(s.turn);s.x+=o*n-l*a,s.z+=l*n+o*a}return s}follow(e){this.uniforms.uEach.value=e.texture}built=null;among(e){this.built=e,this.around?.dispose(),this.around=new we(e),this.uniforms.uAround.value=this.around.texture,this.setFallen(this.given)}torn(e,t,n,r,i){let a=this.poses[e].wood,o=this.units[e];return a&&qa[t]<1.5&&a[0]+a[1]>.004?tr(n,r,e,i,a[0],a[1],o.files*o.fileSpacing*.5,o.fileSpacing):io}behind(e,t,n,r,i){if(n===`posts`)return 0;let a=this.around?this.aroundRow[e*2+ +!!t]??0:0;return a>0?this.around.back(a,Ce(n),r,i):0}roundHouses(e,t,n,r,i,a){let o=this.around,s=e.kind===`horse`?`horse`:e.kind===`gun`?`gun`:`foot`;if(!t||!r||s===`gun`&&n!==`team`)return 0;let c=o.rowOf(t,n,s,i,o.made<(a<oo?3:1)*this.aroundPerFrame,n===`team`?{files:e.files,spacing:e.fileSpacing}:null);return c>0&&(i[3]+=o.most(c)),Math.max(0,c)}update(e,t){this.uniforms.uTime.value=t,this.uniforms.uEye.value.copy(e.position),this.woods?.update(e.position,e.position.y-this.groundAt(e.position.x,e.position.z));let n=this.data,r=this.lodFrom??e.position;this.uniforms.uLod.value.copy(r),this.posts.frame(),this.around&&(this.around.frame(),this.around.made=0,this.aroundRow.length<this.units.length*2&&(this.aroundRow=new Float64Array(this.units.length*2)));for(let e=0;e<this.units.length;e++){let t=this.units[e],i=this.poses[e],a=e*ao*4,o=Math.max(0,Math.min(t.men,Math.round(i.alive*t.men)));n[a]=i.x,n[a+1]=i.z,n[a+2]=i.yaw,n[a+3]=i.each?eo:qa[i.form],n[a+4]=t.files,n[a+5]=t.ranks,n[a+6]=t.fileSpacing,n[a+7]=t.rankSpacing,n[a+8]=Ja[i.gait],n[a+9]=i.odometer,n[a+10]=i.stride??t.stride,n[a+11]=t.palette,n[a+12]=qa[i.formTo??i.form],n[a+13]=i.formTo?i.blend??0:0,n[a+14]=o,n[a+15]=i.volley??-1e6,n[a+16]=this.gunsOf[e]<0?t.columnFiles:this.gunsOf[e]+rt(i.rounds),n[a+17]=t.crewPerGun??i.files??0,n[a+18]=t.men,n[a+19]=+!!i.free+.4*Math.min(1,Math.max(0,i.fought??0)),n[a+20]=i.yawTo??i.yaw,n[a+21]=i.toX??0,n[a+22]=i.toZ??0,n[a+23]=i.span??6,n[a+24]=i.cycle??0,n[a+25]=to(t),n[a+26]=+!!i.flip+($a(t)?2:0)+(t.kind===`horse`?4:0)+(t.lance?8:0),n[a+27]=+!!i.flipTo;let s=i.way!==void 0&&(i.on||i.onTo)?this.ways.lines[i.way]:void 0;if(n[a+28]=s?i.way+1:0,n[a+29]=i.s??0,n[a+30]=s?+!!i.on+(i.onTo?2:0)+(s.across?4+.4*(i.turned??0):0):0,n[a+31]=tn(i.loose??0,i.scatter??0,i.leave,i.last),i.sits&&!i.formTo&&!i.gate&&!i.bout&&(n[a+21]=i.sits.since,n[a+22]=i.sits.till,n[a+23]=-1),i.bout&&!i.formTo&&!i.gate){let e=i.bout;n[a+20]=e.count,n[a+21]=e.clash,n[a+22]=e.turn,n[a+23]=e.face,n[a+27]=-1}if(i.gate&&!i.formTo){let e=i.gate;n[a+20]=e.off,n[a+21]=e.half,n[a+22]=e.lean,n[a+23]=e.closing?-Math.max(e.t,.001):e.t,n[a+27]=Zt(e)}t.colours&&(n[a+34]=Fe(t.colours),n[a+35]=i.colours?.air??0,n[a+38]=i.colours?.z??0,n[a+39]=i.colours?.v??0),(t.kind===`gun`||t.crewPerGun)&&(n[a+38]=i.aim?.turn??0,n[a+39]=i.aim?.meet??0),t.kind===`foot`&&(n[a+36]=xr(t.height??gr.privates),n[a+37]=t.lip?Er(t.lip):0),t.kind===`horse`&&(n[a+34]=i.riderless??0,i.riderless&&(n[a+35]=Ri(this.saddlesOf(e))),n[a+36]=Math.max(-1e6,i.stood?.from??1e6),n[a+37]=Math.min(1e6,i.stood?.to??1e6));let c=i.post?[...i.post.box]:an(i.form,o,this.lines[e]),l=i.post?Mn+this.posts.rowOf(i.post):0,u=0,d=r.y-this.groundAt(i.x,i.z);if(this.around&&(this.aroundRow[e*2]=i.post?0:this.roundHouses(t,i.on?void 0:i.rest,i.form,o,c,Math.hypot(r.x-i.x,r.z-i.z))),i.bout&&!i.formTo&&!i.gate&&(c[0]-=4,c[1]+=4,i.bout.clash>0&&(c[2]-=H.gap+H.rows*H.deep*.5+6),c[3]+=H.rows*H.open),i.wood){let e=Math.max(i.wood[0],i.wood[1])*Zn,t=c[3];c[0]-=e,c[1]+=e,c[2]-=e,c[3]+=e+(Qn-Zn)+K.tail*Math.max(0,t)}let f=Xa(r.x-i.x,r.z-i.z,i.yaw,c);if(i.formTo){let n=i.postTo?i.postTo.box:an(i.formTo,o,this.lines[e]);i.postTo&&(u=Mn+this.posts.rowOf(i.postTo)),this.around&&(this.aroundRow[e*2+1]=i.postTo?0:this.roundHouses(t,i.onTo?void 0:i.restTo,i.formTo,o,n,Math.hypot(r.x-i.x,r.z-i.z)));let a=(i.yawTo??i.yaw)-i.yaw,s=a-2*Math.PI*Math.floor((a+Math.PI)/(2*Math.PI));for(let e=1;e<=4;e++){let t=e/4;f=Math.min(f,Xa(r.x-i.x-(i.toX??0)*t,r.z-i.z-(i.toZ??0)*t,i.yaw+s*t,c.map((e,r)=>e+(n[r]-e)*t)))}}if(n[a+32]=ir(l||(this.around?this.aroundRow[e*2]:0),i.wood?.[0]??0),n[a+33]=ir(u||(this.around?this.aroundRow[e*2+1]:0),i.wood?.[1]??0),s){i.on&&!i.formTo&&(f=1/0);let e=s.across?c[1]-c[0]:fe(t,i.on?i.form:i.formTo,c[3]-c[2]),n=(i.s??0)+(s.across?c[1]:0);s.across&&(d=r.y-Math.max(this.groundAt(i.x,i.z),s.at(i.s??0).y));for(let t=0,i=Math.max(1,Math.ceil(e/10));t<=i;t++){let a=s.at(n-e*t/i);f=Math.min(f,Math.max(0,Math.hypot(r.x-a.x,r.z-a.z)-8))}}i.each&&(n[a+9]=i.each.row,f=o?i.each.of.near(i.each.row,r.x,r.z):1/0),this.dist[e]=Math.hypot(f,d);let p=o>0;p!==this.shown[e]&&(this.shown[e]=p,this.dirty=!0),this.alive[e]=o}let i=this.order;i.length=0;for(let e=0;e<this.units.length;e++)this.shown[e]&&i.push(e);i.sort(this.byDistance);let a=0,o=0;for(let e of i){let t=this.lodOf[e],n=this.dist[e],r=this.units[e],i=r.men,s=r.kind===`gun`?n<uo?0:n<co?1:n<lo?2:3:n<_o?-2:n<co?1:n<lo?2:3;s===1&&r.kind!==`gun`&&a+i>this.budget.mid&&(s=2),s===2&&o+i>this.budget.far&&(s=3),s===3&&this.poses[e].each&&(s=2),s===1?a+=i:s===2&&(o+=i),s!==t&&(this.lodOf[e]=s,this.dirty=!0)}this.tex.needsUpdate=!0,this.dirty&&this.refill(),this.split(r),this.drawn.hero=this.drawnSplit.hero,this.drawn.near=this.drawnSplit.near+this.drawnStatic.near,this.drawn.mid=this.drawnSplit.mid+this.drawnStatic.mid,this.drawn.far=this.drawnStatic.far+this.drawnSplit.far,this.gatherFallen(e.position,t),this.tellFallen(e.position,t)}room(t,r){let i=t.slots.array;if(i.length<r*4){let a=i;i=new Float32Array(Math.ceil(r*1.5+16)*4),i.set(a),t.slots=new e(i,4),t.slots.setUsage(n),t.geometry.dispose(),t.geometry.setAttribute(`aSlot`,t.slots),t.blob&&(t.blobSlots=new e(new Float32Array(i.length),4),t.blobSlots.setUsage(n),t.blob.geometry.dispose(),t.blob.geometry.setAttribute(`aSlot`,t.blobSlots))}return i}close(e,t){e.geometry.instanceCount=t,e.slots.needsUpdate=!0,e.blob&&e.blobSlots&&(e.blobSlots.array.set(e.slots.array.subarray(0,t*4)),e.blobSlots.needsUpdate=!0,e.blob.geometry.instanceCount=e.lod<=0?t:0)}refill(){this.dirty=!1;let e=new Map,t=[],n=new Set;for(let r=0;r<this.units.length;r++){let i=this.units[r],a=this.lodOf[r];if(!this.shown[r]||a===-2)continue;if(i.colours?.length&&a>0){let t=this.bucket(a===1?`${ro}:${i.headgear}`:ro,1,i);n.add(t);let o=e.get(t);o||e.set(t,o=[]),o.push(r)}if(a===3){t.push(r);continue}let o=this.bucket(this.model(i),a,i),s=e.get(o);s||e.set(o,s=[]),s.push(r)}this.drawnStatic.near=0,this.drawnStatic.mid=0,this.drawnStatic.far=0;for(let t of this.buckets.values()){if(t.dyn)continue;let r=e.get(t)??[],i=t.lod===1&&t.model===`foot`,a=this.room(t,r.reduce((e,r)=>e+(n.has(t)?2:this.units[r].men+(i?to(this.units[r]):0)),0)),o=0;for(let e of r){let r=this.units[e],s=r.kind===`horse`?1:r.kind===`gun`?2:0;if(n.has(t))r.colours.forEach((t,n)=>{let i=(r.officers??0)+n;a[o*4]=e,a[o*4+1]=-1-i,a[o*4+2]=Wo(e,7001+i),a[o*4+3]=5,o++});else{for(let t=0;t<r.men;t++)a[o*4]=e,a[o*4+1]=t,a[o*4+2]=Uo(r,e,t),a[o*4+3]=s,o++;if(i)for(let t=0;t<to(r);t++){let n=no(r,t);n!==5&&(a[o*4]=e,a[o*4+1]=-1-t,a[o*4+2]=Wo(e,7001+t),a[o*4+3]=n,o++)}}}this.close(t,o),t.lod===0?this.drawnStatic.near+=o:t.lod===1?this.drawnStatic.mid+=o:this.drawnStatic.far+=o}let r=this.blockRows.array;t.forEach((e,t)=>{r[t]=e}),this.blockRows.needsUpdate=!0,this.blockMesh.geometry.instanceCount=t.length,this.drawn.blocks=t.reduce((e,t)=>e+this.units[t].men,0)}split(e){let t=this.splitRows;t.length=0;for(let e=0;e<this.units.length;e++)this.shown[e]&&this.lodOf[e]===-2&&t.push(e);if(!t.length&&!this.hadSplit)return;this.hadSplit=t.length>0;let n=0;for(let e of t)n+=this.alive[e]+(this.units[e].kind===`foot`?to(this.units[e]):0);if(this.sRow.length<n){let e=Math.ceil(n*1.5);this.sRow=new Int32Array(e),this.sNum=new Int32Array(e),this.sKind=new Int8Array(e),this.sDist=new Float32Array(e)}let r=this.xz,i=this.bins;i.fill(0);let a=0;for(let n of t){let t=this.units[n],o=+(t.kind===`horse`),s=this.alive[n],c=t.kind===`foot`?to(t):0;for(let l=-c;l<s;l++){let s=l<0?-1-(c+l):l;if(!this.manAt(n,s,r))continue;let u=Math.hypot(r[0]-e.x,Math.max(this.groundAt(r[0],r[1]),this.deckAt)-e.y,r[1]-e.z);this.sRow[a]=n,this.sNum[a]=s,this.sKind[a]=s<0?no(t,-1-s):o,this.sDist[a]=u;let d=Math.floor(u*2);d<i.length&&i[d]++,a++}}let o=Math.min(this.budget.hero,Math.round(this.budget.near*.3)),s=0,c=0;for(let e=0;e<i.length;e++){let t=(e+1)/2;if(t>fo||s+i[e]>o)break;s+=i[e],c=t}c<7&&(c=0);let l=0,u=c;for(let e=Math.floor(c*2);e<i.length;e++){let t=(e+1)/2;if(t>po||l+i[e]>this.budget.near)break;l+=i[e],u=t}let d=u;u-c<17&&(u=c);let f=1/0;if(a>this.budget.mid){let e=0;for(let t=0;t<i.length;t++)if(e+=i[t],e>this.budget.mid){f=t/2;break}f=Math.min(f,_o),u=Math.min(u,f)-ho-go,u<c+16+1&&(u=c)}let p=ho;if(c===0&&u===0&&l>0){p=1;let e=Math.min(d,f)-go-p;e>2*p&&(u=Math.min(6,e))}this.uniforms.uCuts.value.set(c,mo,u,p);let m=c-mo-go,h=c+mo+go,g=u-p-go,_=u+p+go,v=this.fill;for(let e of this.buckets.values())e.dyn&&v.set(e,0);let y=(e,t,n)=>{let r=v.get(e)??0,i=this.room(e,r+1),a=this.sRow[t],o=this.sNum[t];i[r*4]=a,i[r*4+1]=o,i[r*4+2]=o<0?Wo(a,7001+(-1-o)):Uo(this.units[a],a,o),i[r*4+3]=this.sKind[t]+10*n,v.set(e,r+1)},b=(e,t,n)=>{let r=this.units[e];return t===5?this.bucket(n<1?`${ro}:${r.headgear}:${ne(r.cut??L)}`:`${ro}:${r.headgear}`,n,r,!0):t===3&&n<1?this.bucket(`officer:${r.headgear}:${ne(r.cut??L)}`,n,r,!0):this.bucket(this.model(r),n,r,!0)};for(let e=0;e<a;e++){let t=this.sRow[e],n=this.sKind[e],r=this.sDist[e];c>0&&r<m?y(b(t,n,-1),e,0):c>0&&r<=h?(y(b(t,n,-1),e,1),y(b(t,n,0),e,u>c?2:0)):u>c&&r<g?y(b(t,n,0),e,0):u>c&&r<=_&&(p===ho||r<d)?(y(b(t,n,0),e,3),y(b(t,n,1),e,4)):y(r<f||n>=3?b(t,n,1):this.bucket(`sprite`,2,this.units[t],!0),e,0)}this.drawnSplit.hero=0,this.drawnSplit.near=0,this.drawnSplit.mid=0,this.drawnSplit.far=0;for(let[e,t]of v)this.close(e,t),e.lod===-1?this.drawnSplit.hero+=t:e.lod===0?this.drawnSplit.near+=t:e.lod===1?this.drawnSplit.mid+=t:this.drawnSplit.far+=t}near=[];tellFallen(e,t){let n=[];for(let r of this.near)if(r.t<=t&&r.t>t-_a){let t=Math.hypot(r.x-e.x,r.z-e.z);t<ga.reach&&n.push({f:r,d:t})}n.sort((e,t)=>e.d-t.d||e.f.t-t.f.t),this.uniforms.uDown.value.forEach((e,t)=>{let r=n[t];r?e.set(r.f.x,r.f.z,r.f.t):e.z=-1})}gatherFallen(t,r){if(!this.fallen.length){this.near=[];return}let i=Math.floor(r/30),a=`${Math.round(t.x/12)},${Math.round(t.z/12)},${i}`;if(a===this.fallenKey)return;this.fallenKey=a;let o=new Map,s=(i+1)*30,c=vo,l=Math.floor((t.x-c)/Lo),u=Math.floor((t.x+c)/Lo),d=Math.floor((t.z-c)/Lo),f=Math.floor((t.z+c)/Lo),p=0;for(let e=l;e<=u;e++)for(let n=d;n<=f;n++)for(let r of this.cells.get(Ro(e,n))??[]){let e=this.fallen[r];if(e.t>s+(e.from?12:0))continue;let n=Math.hypot(e.x-t.x,e.z-t.z);if(n>c)continue;let i=this.units[e.row],a=n<so?0:1,l=`${this.model(i)}|${a}`,u=o.get(l);u||o.set(l,u={spec:i,lod:a,items:[]}),this.woods?(this.woods.round(e.x,e.z,e.yaw,i.kind===`horse`,this.xz,!0),u.items.push(this.xz[0]===e.x&&this.xz[1]===e.z?e:{...e,x:this.xz[0],z:this.xz[1]})):u.items.push(e),p++}for(let e of this.fallenBuckets.values())e.geometry.instanceCount=0;for(let[t,r]of o){let i=this.fallenBucket(t.slice(0,t.lastIndexOf(`|`)),r.spec,r.lod);if(i.body.array.length<r.items.length*4){let t=Math.ceil(r.items.length*1.5)*4;i.body=new e(new Float32Array(t),4),i.who=new e(new Float32Array(t),4),i.body.setUsage(n),i.who.setUsage(n),i.geometry.dispose(),i.geometry.setAttribute(`aBody`,i.body),i.geometry.setAttribute(`aWho`,i.who)}let a=i.body.array,o=i.who.array;r.items.forEach((e,t)=>{a.set([e.x,e.z,e.yaw,e.t],t*4),o.set([this.units[e.row].palette,(e.variant&1)+2*(e.from??0),e.seed,r.spec.kind===`horse`?e.alone?2:1:(e=>e?e.share*.2+(e.waxed?.22:0):0)(this.units[e.row].lip)],t*4)}),i.body.needsUpdate=!0,i.who.needsUpdate=!0,i.geometry.instanceCount=r.items.length}this.drawn.fallen=p;let m=[...o.values()].filter(e=>e.lod===0).flatMap(e=>e.items),h=this.lain.geometry;if(this.near=m,this.lain.visible=m.length>0,(h.getAttribute(`aBody`)?.count??0)<m.length){let t=Math.ceil(m.length*1.5);h.dispose();for(let r of[`aBody`,`aWho`]){let i=new e(new Float32Array(t*4),4);i.setUsage(n),h.setAttribute(r,i)}}let g=0;for(let e of this.fallenBuckets.values()){let t=e.geometry.instanceCount;if(t&&e.key.endsWith(`|0`)){for(let n of[`aBody`,`aWho`])h.getAttribute(n).array.set((n===`aBody`?e.body:e.who).array.subarray(0,t*4),g*4);g+=t}}if(h.instanceCount=g,g)for(let e of[`aBody`,`aWho`])h.getAttribute(e).needsUpdate=!0}terrain(e,t){this.uniforms.uShade.value=e,this.uniforms.uShadeOn.value=+!!e,this.uniforms.uCurve.value=t}light(e,t,n,r,i){this.uniforms.uSun.value.copy(e).normalize();let a=Math.min(1,Math.max(0,(-.03-this.uniforms.uSun.value.y)/.2)),o=a*a*(3-2*a),s=this.uniforms.uSky.value,c=this.uniforms.uGround.value;s.copy(t),s.r*=1+1.75*o,s.g*=1+1.85*o,s.b*=1+1.15*o,c.copy(n),c.r*=1+1.75*o,c.g*=1+1.85*o,c.b*=1+1.15*o,this.uniforms.uSkyHour.value.copy(s),this.uniforms.uGroundHour.value.copy(c),this.uniforms.uFog.value.copy(r),this.uniforms.uFogDensity.value=i}dispose(){for(let e of this.buckets.values())e.geometry.dispose(),e.blob?.geometry.dispose();for(let e of this.fallenBuckets.values())e.geometry.dispose();this.posts.dispose(),this.around?.dispose(),this.woods?.dispose(),this.noHouses.dispose(),this.crews.dispose();for(let e of Object.values(this.materials))e.dispose();this.fallenMaterial.dispose(),this.flagMaterial.dispose(),this.uniforms.uCloths.value.dispose(),this.lainMaterial.dispose(),this.lain.geometry.dispose(),this.blobMaterial.dispose(),this.blockMesh.geometry.dispose(),this.spriteGeometry.dispose(),this.blockMesh.material.dispose(),this.tex.dispose(),this.palTex.dispose(),this.emptyAir.dispose(),this.uniforms.uWays.value.dispose()}},Lo=64,Ro=(e,t)=>(e+4096)*8192+(t+4096),zo=(e,t)=>Ro(Math.floor(e/Lo),Math.floor(t/Lo)),Bo=e=>e-Math.floor(e),Vo={x:0,z:0},Ho=(e,t,n)=>{let r=t-e;return e+(r-2*Math.PI*Math.floor((r+Math.PI)/(2*Math.PI)))*n},Uo=(e,t,n)=>e.kind===`gun`?tt(t,n):Wo(t,n),Wo=(e,t)=>Bo(Math.sin((e*7919+t*104729)*1e-4)*43758.5453),Go=`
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
}`,Ko=`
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
}`,qo=class{max;mesh;origin;puff;dir;geometry=new r;shown=``;uniforms;constructor(t,n=8e3){this.max=n;let r=this.geometry;r.setAttribute(`position`,new h([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),r.setIndex([0,1,2,0,2,3]),this.origin=new e(new Float32Array(n*4),4),this.puff=new e(new Float32Array(n*4),4),this.dir=new e(new Float32Array(n*2),2),r.setAttribute(`aOrigin`,this.origin),r.setAttribute(`aPuff`,this.puff),r.setAttribute(`aDir`,this.dir),r.instanceCount=0,this.uniforms={uTime:t.uTime,uSun:t.uSun,uSunColour:t.uSunColour,uSky:t.uSky,uFog:t.uFog,uFogDensity:t.uFogDensity,uEye:t.uEye,uPuffs:{value:S()},uWind:{value:new o(0,0)}},this.mesh=new p(r,new s({vertexShader:Go,fragmentShader:Ko,uniforms:this.uniforms,transparent:!0,depthWrite:!1})),this.mesh.name=`Пороховой дым`,this.mesh.frustumCulled=!1,this.mesh.renderOrder=5}update(e,t){let n=t.filter(t=>e>=t.t&&e-t.t<=t.life),r=n.map(e=>e.t.toFixed(2)+e.x.toFixed(0)).join(`|`);if(r===this.shown)return;this.shown=r;let i=this.origin.array,a=this.puff.array,o=this.dir.array,s=0;for(let e of n){let t=Math.sin(e.yaw),n=-Math.cos(e.yaw),r=Math.cos(e.yaw),c=Math.sin(e.yaw);for(let l=0;l<e.count&&s<this.max;l++,s++){let u=e.count>1?(l/(e.count-1)-.5)*e.width:0,d=Math.sin(e.t*12.9898+l*78.233+e.x)*43758.5453%1;i.set([e.x+r*u+t*1.5,e.y,e.z+c*u+n*1.5,e.t+Math.abs(d)*.4],s*4),a.set([Math.abs(d)*97,e.size,e.life,e.push],s*4),o.set([t,n],s*2)}}this.geometry.instanceCount=s,this.origin.needsUpdate=!0,this.puff.needsUpdate=!0,this.dir.needsUpdate=!0}dispose(){this.geometry.dispose(),this.mesh.material.dispose(),S().dispose()}};export{nt as $,$n as A,en as B,Ar as C,_r as D,gr as E,kn as F,Vt as G,cn as H,jn as I,on as J,an as K,Nt as L,Pn as M,Kn as N,br as O,Yn as P,tt as Q,Xt as R,Mr as S,Dr as T,Ft as U,Qt as V,It as W,Rt as X,Jt as Y,Wt as Z,bi as _,ka as a,zr as b,Ea as c,va as d,Le as et,Ni as f,Ai as g,Fi as h,za as i,Ie as it,tr as j,er as k,ma as l,Ii as m,Io as n,Pe as nt,Ca as o,Bi as p,V as q,Wo as r,Be as rt,Da as s,qo as t,Me as tt,pa as u,qr as v,Tr as w,Nr as x,Br as y,H as z};
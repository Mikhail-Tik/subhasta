import{B as e}from"./three-BsFlg8dS.js";import{Et as t,It as n,K as r,Mt as i,Q as a,R as o,Rt as s,Tt as c,X as l,Xt as u,Zt as d,at as f,bn as p,ln as m,ot as h,pn as g,vt as _}from"./index-CLBaKlXR.js";import{A as v,Et as y,M as b,P as x,Tt as S}from"./timemachine-CEYba-jY.js";import{A as C,D as w,T,_ as ee,a as E,c as D,d as te,f as O,h as k,i as A,k as j,l as M,n as ne,o as N,p as P,r as re,s as ie,t as F,u as I,v as L,y as ae}from"./geometry-fwJNzhYc.js";import{$t as R,Bt as oe,C as se,Ct as ce,E as le,Et as ue,Ft as de,Ht as fe,It as pe,J as me,Jt as he,Kt as ge,Lt as _e,Mt as ve,Nt as z,Pt as ye,Q as be,Rt as xe,St as B,Ut as Se,Wt as Ce,X as we,Xt as Te,Yt as Ee,Zt as De,an as Oe,bt as ke,c as Ae,cn as je,dt as Me,en as Ne,et as Pe,ft as Fe,gn as Ie,gt as Le,h as Re,hn as ze,ht as Be,jt as Ve,mn as He,mt as Ue,nn as We,nt as Ge,on as Ke,pn as qe,pt as Je,qt as Ye,rn as Xe,sn as Ze,t as Qe,tn as $e,tt as et,un as tt,ut as nt,vn as rt,vt as it,xt as at}from"./walk-8A7HH_r3.js";var ot=.5,st=.45,ct=1.4,lt=40,ut=.5,dt=2,ft=1e4,pt=e=>e===`open`?2*ot:ot,mt=class{built;data=new Float32Array(524288);texture=new f(this.data,512,256,g,d);rows=Array.from({length:256},()=>null);known=new Map;tick=0;made=0;constructor(e){this.built=e,this.texture.minFilter=this.texture.magFilter=m}frame(){this.tick++}rowOf(e,t,n,r,i,a=null){let o=`${e.x.toFixed(2)},${e.z.toFixed(2)},${e.yaw.toFixed(4)},${t===`open`?1:t===`team`?2:0}${n}`,s=this.known.get(o);if(s!==void 0&&(!s||this.rows[s-1]?.key===o))return s&&(this.rows[s-1].used=this.tick),s;if(!i)return-1;this.made++;let c=pt(t),l=t===`team`?this.teams(e,r,a??{files:1,spacing:0}):this.files(e,c,n,r);if(!l)return this.known.set(o,0),0;let u=0;for(let e=0;e<256;e++){let t=this.rows[e];if(!t){u=e;break}t.used<(this.rows[u]?.used??1/0)&&(u=e)}return this.rows[u]={key:o,used:this.tick,most:l.most},this.data.set(l.row,u*512*4),this.texture.needsUpdate=!0,this.known.set(o,u+1),u+1}most(e){return e>0?this.rows[e-1]?.most??0:0}back(e,t,n,r){if(e<=0)return 0;let i=((e-1)*512+Math.min(511,Math.max(0,Math.floor(n/t)+256)))*4,a=this.data,o=r;return o>=a[i]&&(o+=a[i+1]-a[i]),o>=a[i+2]&&(o+=a[i+3]-a[i+2]),o-r}solid(e,t,n,r,i){return this.built(e.x+t*r-n*i,e.z+n*r+t*i)}files(e,t,n,[r,i,,a]){let o=Math.cos(e.yaw),s=Math.sin(e.yaw),c=Math.max(-255,Math.floor((r-1)/t)),l=Math.min(254,Math.ceil((i+1)/t)),u=a+lt,d=Math.ceil((l-c+1)*t/dt)+1,f=Math.ceil((u- -4)/dt)+1,p=new Uint8Array(d*f),m=!1;for(let n=0;n<d;n++)for(let r=0;r<f;r++)if(this.solid(e,o,s,c*t+n*dt,-4+r*dt)){m=!0;for(let e=Math.max(0,n-1);e<=Math.min(d-1,n+1);e++)for(let t=Math.max(0,r-1);t<=Math.min(f-1,r+1);t++)p[e*f+t]=1}if(!m)return null;let h=Math.ceil((u- -4)/ut),g=l-c+1,_=new Uint8Array(g*h);for(let n=0;n<g;n++){let r=(c+n+.5)*t,i=Math.min(d-1,Math.round((r-c*t)/dt));for(let t=0;t<h;t++)p[i*f+Math.min(f-1,Math.round(t*ut/dt))]&&this.solid(e,o,s,r,-4+t*ut)&&(_[n*h+t]=1)}let v=new Float32Array(2048).fill(ft),y=n===`horse`?ct:st,b=Math.max(1,Math.round((n===`horse`?.6:st)/t)),x=t>ot,S=0,C=!1,w=[];for(let e=0;e<g;e++){w.length=0;for(let t=0,n=!1;t<=h;t++){let r=!1;if(t<h)for(let n=Math.max(0,e-b);n<=Math.min(g-1,e+b)&&!r;n++)r=_[n*h+t]===1;let i=-4+t*ut;r&&!n?(w.length&&i-ut/2-y-w.at(-1)<.8?w.pop():w.push(i-ut/2-y),n=!0):!r&&n&&(w.push(i-ut/2+y),n=!1)}for(w.length%2&&w.push(u);w.length&&w[1]<-.15;)w.splice(0,2);if(!w.length||w[0]>a+lt/2){x&&this.near(_,g,h,e,Math.round(4/t),-4,a)&&(v[(c+e+256)*4+2]=9e3);continue}let n=(c+e+256)*4;w[0]<=.1?(v[n]=-1e4,v[n+1]=-1e4+w[1]+.15):(v[n]=w[0],v[n+1]=w[1]),w.length>2&&(v[n+2]=w[2],v[n+3]=w[3]),w[0]<a+.2&&(C=!0,S=Math.max(S,v[n+1]-v[n]+(w.length>2?w[3]-w[2]:0)))}return C||x?{row:v,most:S}:null}near(e,t,n,r,i,a,o){for(let s=Math.max(0,r-i);s<=Math.min(t-1,r+i);s++)for(let t=0;t<Math.min(n,(o+4-a)/ut);t++)if(e[s*n+t])return!0;return!1}lying(e){let t=Math.sin(e.yaw),n=Math.cos(e.yaw),r=(e,r)=>[-.9,0,.9].some(i=>this.built(e+t*i,r-n*i));if(!r(e.x,e.z))return null;for(let t=.5;t<=24;t+=.5)for(let n=0;n<16;n++){let i=e.yaw+n*Math.PI/8,a=e.x+Math.sin(i)*t,o=e.z-Math.cos(i)*t;if(!r(a,o))return{x:a,z:o}}return null}teams(e,[,,t,n],r){let i=Math.cos(e.yaw),a=Math.sin(e.yaw),o=new Float32Array(2048).fill(ft),s=0,c=(r,o)=>{for(let s=t+o-1.5;s<=n+o+1.5;s+=1)for(let t of[-1.3,0,1.3])if(this.solid(e,i,a,r+t,s))return!1;return!0};for(let e=0;e<r.files;e++){let t=(e-(r.files-1)*.5)*r.spacing;if(c(t,0))continue;let n=0;for(let e=1;e<=lt&&!n;e++)c(t,e)&&(n=e);if(n){s=Math.max(s,n);for(let e=Math.floor((t-1.2)/ot);e<=Math.floor((t+1.2)/ot);e++){let t=(e+256)*4;t>=0&&t<o.length&&(o[t]=-1e4,o[t+1]=-1e4+n)}}}return s?{row:o,most:s}:null}dispose(){this.texture.dispose()}},ht=`
uniform highp sampler2D uAround;
vec2 aroundOf(float row, float form, vec2 a) {
 if (row < 0.5) return vec2(0.0, 1.0);
 float step_ = abs(form - 3.0) < 0.5 ? ${(2*ot).toFixed(1)} : ${ot.toFixed(1)};
 vec4 q = texelFetch(uAround, ivec2(clamp(int(floor(a.x / step_)) + 256, 0, 511), int(row + 0.5) - 1), 0);
 float z = a.y;
 if (z >= q.x) z += q.y - q.x;
 if (z >= q.z) z += q.w - q.z;
 return vec2(z - a.y, q.x > ${9999 .toFixed(1)} && q.z > ${9999 .toFixed(1)} ? 1.0 : 0.0);
}
`,gt={short:7,least:30,pace:1.9,run:3.2,late:22,within:32,most:60,rate:40,stays:6,sees:9};function _t(e,t,n){let r=n.x-e.x,i=n.z-e.z,a=e.c*r+e.s*i,o=e.s*r-e.c*i,s=Math.cos(n.yaw),c=Math.sin(n.yaw),l=e.c*s+e.s*c,u=e.s*s-e.c*c,d=1/0;for(let e=-2;e<=2;e++){let r=e/2*n.half,i=a+l*r,s=o+u*r;if(s<6)continue;let c=Math.max(0,Math.abs(i)-t);d=Math.min(d,(c*c+s*s)/(2*s))}return d-gt.short}function vt(e){let t=e.length,n=new Float32Array(t);for(let r=0;r<t;r++){let i=e[r];for(let n=1;n<=gt.sees&&r+n<t;n++)i=Math.min(i,e[r+n]+gt.rate*(n-1));n[r]=i}return n}var yt=e=>Math.min(gt.run,Math.max(gt.pace,e/gt.within)),bt=e=>gt.late+Math.abs(e)/yt(Math.abs(e)),xt=(e,t,n,r)=>Math.min(1,Math.max(0,(n-t(e*53.3)*gt.late)*yt(r)/Math.max(r,.01))),St=`
float paceOver(float way) { return min(${gt.run.toFixed(2)}, max(${gt.pace.toFixed(2)}, way / ${gt.within.toFixed(1)})); }
float goneOver(float seed, float since, float way) { return clamp((since - hash11(seed * 53.3) * ${gt.late.toFixed(1)}) * paceOver(way) / max(way, 0.01), 0.0, 1.0); }
`,Ct={none:0,held:1,holds:2,staff:4,arm:5,carried:6,first:7,second:8},wt={pairs:.27,litters:.1,rests:.07,falls:.012,alone:[.62,.34],pair:[.5,.2],litter:[.58,.16]},V=12,Tt=1.25,Et=1.1,Dt=1.12,Ot={street:4.65,gate:2.2,open:5.6},kt=.42,At=8.4,jt=8,Mt=[-1,-.34,.34,1],Nt=e=>{let t=e<=0?0:e>=1?1:e;return t*t*(3-2*t)},Pt=(e,t,n)=>e+(t-e)*n,Ft=class{line;rows;men;ground;nodes;trips=[];hits=[];missed=0;of;wins;free;sides;path;from;until;data=new Float32Array(16384);texture=new f(this.data,512,8,g,d);constructor(e,t,n,r,i,a,o=()=>0){this.line=e,this.rows=i,this.men=a,this.ground=o,this.texture.minFilter=this.texture.magFilter=m;let s=this.nodes=Math.max(2,Math.floor(e.length/V)+1);this.from=t.from*60,this.until=t.until*60,this.of=Array.from({length:i},()=>Array.from({length:a},()=>[])),this.path=It(e),this.free=new Float32Array(s),this.wins=[];let c=new Uint8Array(s);for(let t=0;t<s;t++){let r=e.at(t*V),i=r.y>-9e3,a=!1;if(!i)for(let n=-8;n<=8&&!a;n++){let r=e.at(Math.max(0,t*V+n));a=r.narrow<.62&&r.y<-9e3}this.free[t]=a?Ot.gate:i?Math.max(1.4,4.7*r.narrow-.4):r.narrow<.99?Ot.street:Ot.open,c[t]=a||i?1:0,this.wins.push(n({...r,x:this.path[t*V*4],z:this.path[t*V*4+1]},t).sort((e,t)=>e.from-t.from))}this.sides=Float32Array.from({length:s*2},(e,t)=>this.free[t>>1]);let l=[];for(let e=0;e<s;e++)if(c[e]){let t=e;for(;t+1<s&&c[t+1];)t++;let n=this.wins.slice(e,t+1).flat().sort((e,t)=>e.from-t.from),r=[];for(let e of n){let t=r.at(-1);t&&e.from<t[1]+45?t[1]=Math.max(t[1],e.to):r.push([e.from,e.to])}l.push({k0:Math.max(0,e-1),k1:Math.min(s-1,t+1),taken:r}),e=t}let u=new Map,d=(e,t,n,r)=>{let i=e*2+ +(t>0),a=u.get(i)??[];return c[e]||this.free[e]>Ot.street+.01||a.some(([e,t])=>e<r&&t>n)?!1:(a.push([n,r]),u.set(i,a),!0)},f=Mt.map(()=>new Float32Array(s).fill(-1e9)),p=Array.from({length:i},()=>new Float32Array(a).fill(-1e9)),h=r.map(()=>-1e9),g=r.map(()=>-1e9),_=[],v=this.until,y=v-this.from,b=t.parties/(y*.6),x=this.from,S=0;for(;x<v&&S<t.parties||_.length;){let e=_.length&&(_[0].t<=x||x>=v||S>=t.parties)?_.shift():null,n=this.trips.length,o=e?0:++S,u=e=>z(o*.7131+e*3.17),m=x;if(e)m=e.t;else{let e=(x-this.from)/y;x+=(.25+1.5*u(.1))/b/(.18+.82*Nt(e/.3)*(1-Nt((e-.5)/.35)))}let C=e?e.from.kind:u(.2)<wt.litters?2:+(u(.2)<wt.litters+wt.pairs),w=C===2?wt.litter:C===1?wt.pair:wt.alone,T=e?Mt.indexOf(e.from.u):Math.floor(u(.3)*4)%4,ee=e?e.from.v:w[0]+w[1]*u(.4),E=e?e.k:0,D=Mt[T],te=e?1:u(.5),O=`home`,k=s-1,A=null,j=-1;if(C===0&&Math.abs(D)===1&&te<wt.falls*2/.63?(O=`falls`,k=6+Math.floor(u(.6)*(s*.78-8))):C===0&&Math.abs(D)===1&&te<(wt.falls+wt.rests)*2/.63&&(O=`wall`,k=6+Math.floor(u(.6)*(s*.78-8))),O!==`home`){for(;k<s-4&&(c[k]||c[k+1]||c[k-1]||this.free[k]>Ot.street+.01);)k++;k>=s-4&&(O=`home`,k=s-1)}if(O===`home`&&r.length){for(let e=0;e<r.length;e++)r[e].side>0==D>0&&(j<0||h[e]<h[j])&&(j=e);j<0&&(j=0),A=r[j].way,k=Math.max(E+1,Math.min(s-1,Math.floor(r[j].s/V)))}let M=new Float32Array(k-E+1),ne=f[T],N=Tt+(C===2?Dt:0),P=m+(e?3:0);for(let e=E;e<=k;e++){e>E&&(P+=V/(ee*(.9+.2*z(o*1.37+e*.61))));let t=ne[e],n=e+1<s?ne[e+1]:t+4;P=Math.max(P,t+(n>t?Math.min(n-t,900)*Math.min(1,N/V):0)+Et);for(let t of l)if(t.k0===e)for(let[e,n]of t.taken)P<n+2&&P+(t.k1-t.k0)*V/(ee*.88)>e-8&&(P=n+2+5*u(.7));e===k&&A&&(P=Math.max(P,g[j],h[j]+3-(Lt(A)-6)/ee)),M[e-E]=P}let re=C+1,ie=P+(A?Lt(A)/ee:0),F=e?e.row:Math.floor(u(.8)*i)%i,I=D>0?1:-1,L=e?e.who:[],ae=F,R=0;if(O!==`home`&&(R=O===`wall`?P+260+900*u(.9):1/0,d(k,I,P-30,R+40)||(O=`home`)),O===`home`&&!A&&k<s-1){this.missed++;continue}for(let e=0;e<i&&L.length<re;e++){ae=(F+e)%i,L=[];let t=p[ae];for(let e=0;e<a&&L.length<re;e++)t[e]<m-1&&L.push(e)}if(L.length<re){this.missed++;continue}j>=0&&(h[j]=ie,g[j]=P+(N+(C===2?Dt:0))/ee+Et);for(let e=E;e<=k;e++){let t=M[e-E];ne[e]=t+(C===2?e<k?(M[e-E+1]-t)*Dt/V:Dt/ee:0)}let oe={kind:C,u:D,v:ee,h:z(o*.917+.3),k0:E,t:M,rises:!!e,end:O,up:R,home:A,last:O===`wall`?R:ie};if(this.trips.push(oe),L.forEach((e,t)=>{this.of[ae][e].push({trip:n,role:C===0?z(o*.533+.7)<.62?Ct.staff:Ct.arm:C===1?t?Ct.holds:Ct.held:t===0?Ct.carried:t===1?Ct.first:Ct.second}),p[ae][e]=O===`wall`?1e9:oe.last}),O===`wall`){let e={t:R,from:oe,k,row:ae,who:L},t=_.length;for(;t>0&&_[t-1].t>e.t;)t--;_.splice(t,0,e)}if(this.until=Math.max(this.until,oe.last),O===`falls`){let e=this.goes(ae,L[0],P-.05);e&&this.hits.push({x:e.x,z:e.z,yaw:e.yaw,t:P,row:ae,man:L[0]})}}}widen(e){let t=this.nodes,n=this.free,r=this.sides,i=this.path,a=Math.floor(this.line.length);for(let o of[0,1]){let s=Float32Array.from({length:a+1},(t,n)=>{let r=i[n*4],s=i[n*4+1],c=Math.cos(i[n*4+2])*(o?1:-1),l=Math.sin(i[n*4+2])*(o?1:-1),u=3;for(;u<9.200000000000001&&!e(r+c*u,s+l*u);)u+=.3;let d=Math.abs(i[Math.min(a,n+3)*4+2]-i[Math.max(0,n-3)*4+2])/6;return Math.min(u-.8,Math.max(2.8,.3/Math.max(d,.001)))});for(let e=0;e<t;e++){let t=n[e];if(t>4.6){let n=At;for(let t=Math.max(0,e*V-V);t<=Math.min(a,e*V+V);t++)n=Math.min(n,s[t]);t=Math.max(2.4,n)}r[e*2+o]=t}}for(let e of[1,-1])for(let n=e>0?2:t*2-3;n>=0&&n<t*2;n+=e){let t=r[n-2*e];t!==void 0&&(r[n]=Math.min(r[n],t+2.4))}this.told=NaN}pressed(e,t){let n=0;for(let r of this.wins[e]){if(r.from>t+20)break;r.to<t-9||(n=Math.max(n,r.half*Nt((t-r.from+18)/12)*(1-Nt((t-r.to)/8))))}return n}at={x:0,z:0,yaw:0,y:0,own:0,role:0,sat:0,moving:0};goes(e,t,n){let r=this.of[e]?.[t];if(!r)return null;let i=null,a=0;for(let e of r){let t=this.trips[e.trip];if(n>=t.t[0]-(t.rises?3:0)&&n<t.last){i=t,a=e.role;break}}if(!i)return null;let o=this.at,s=i.t,c=s.length-1;if(o.role=a,o.sat=0,n>=s[c]&&i.end===`falls`)return null;let l=0,u=c;for(;u-l>1;){let e=l+u>>1;s[e]<=n?l=e:u=e}let d=Math.max(.1,s[l+1]-s[l]),f=Math.min(1,Math.max(0,(n-s[l])/d))*V,p=Math.max(1,.55/(V/d)),m=f/.5,h=(i.k0+l)*V+.5*(Math.floor(m)+Math.min(1,(m-Math.floor(m))*p));o.moving=+(n<s[c]&&n>s[0]&&(p<=1||(m-Math.floor(m))*p<1)),n>=s[c]&&(h=(i.k0+c)*V);let g=a===Ct.first?Dt:a===Ct.second?-1.12:0,_=a===Ct.held?.21:a===Ct.holds?-.21:0,v=n>s[c]?(n-s[c])*i.v:h-(i.k0+c)*V;if(i.home&&v+g>0){let e=this.on(i,i.k0+c,(i.k0+c)*V,s[c]),t=[{x:e.x,z:e.z},...i.home],n=v+g,r=0,l=Math.hypot(t[1].x-t[0].x,t[1].z-t[0].z);for(;n>l&&r<t.length-2;)n-=l,r++,l=Math.hypot(t[r+1].x-t[r].x,t[r+1].z-t[r].z);if(n>l)return null;let u=t[r],d=t[r+1],f=n/(l||1),p=Math.atan2(d.x-u.x,u.z-d.z),m=r?Math.atan2(u.x-t[r-1].x,t[r-1].z-u.z):e.yaw,h=r<t.length-2?Math.atan2(t[r+2].x-d.x,d.z-t[r+2].z):p,y=(e,t,n)=>e+(t-e-2*Math.PI*Math.floor((t-e+Math.PI)/(2*Math.PI)))*n;return o.yaw=n<.8?y(m,p,.5+.5*Nt(n/.8)):l-n<.8?y(p,h,.5*Nt(1-(l-n)/.8)):p,o.x=u.x+(d.x-u.x)*f+Math.cos(o.yaw)*_,o.z=u.z+(d.z-u.z)*f+Math.sin(o.yaw)*_,o.y=r===t.length-2?this.ground(o.x,o.z)+.5*Nt(n/1.2):-1e4,o.own=(i.k0+c)*V+v,o.moving=a===Ct.carried?0:1,o}let y=Math.min(this.line.length,Math.max(0,h+g)),b=Math.min(this.nodes-2,Math.floor(y/V)),x=this.on(i,b,y,n),{x:S,z:C,yaw:w}=x;if(a===Ct.carried&&(o.moving=0),i.end===`wall`&&n>s[c]){let e=n-s[c],t=i.up-n,r=x.way+(i.u>0?-Math.PI/2:Math.PI/2);w=x.way+(r-x.way)*Nt(e/1.6),o.sat=Nt((e-1.4)/2.8)*Nt((t-.3)/2.2),o.moving=0}else if(i.rises&&n<s[0]){let e=x.way+(i.u>0?-Math.PI/2:Math.PI/2);w=e+(x.way-e)*Nt((n-s[0]+3)/2),o.moving=0}return o.yaw=w,o.x=S+Math.cos(w)*_,o.z=C+Math.sin(w)*_,o.y=x.y,o.own=h+g+.6*Math.abs(x.lat),o}spot_={x:0,z:0,yaw:0,way:0,y:0,lat:0};on(e,t,n,r){let i=this.path,a=Math.min(i.length/4-2,Math.floor(n)),o=a*4,s=n-a,c=i[o+3],l=i[o+7],u=i[o]+(i[o+4]-i[o])*s,d=i[o+1]+(i[o+5]-i[o+1])*s,f=i[o+2]+(i[o+6]-i[o+2])*s,p=Math.min(this.nodes-1,t+1),m=Math.min(1,Math.max(0,n/V-t)),h=+(e.u>0),g=(e.k0+e.t.length-1)*V,_=e.end===`falls`?Nt((n-g+40)/34):0,v=Pt(this.free[t],this.free[p],m),y=Pt(Pt(this.sides[t*2+h],this.sides[p*2+h],m),v,_),b=Pt(this.pressed(t,r),this.pressed(p,r),m),x=+(Math.abs(e.u)===1),S=e.u>0?1:-1,C=y-1.05,w=Math.min(1,b/2),T=t=>Math.sin(t*.045+e.h*50)*.6+Math.sin(t*.11+e.h*90)*.4,ee=Math.max(0,C/3-.42)*(1-w),E=t=>{let n=e.u*C+ee*T(t);return n+(S*Math.max(Math.abs(n),Math.min(y-.35-.55*(1-x),b+.6+.6*x+Math.max(0,y-b-1.7)*(x*.5+.42*e.h)))-n)*w},D=E(n),te=E(n+.5)-D,O=e.k0+e.t.length-1,k=S*(y-kt),A=e.end===`home`?0:Nt((n-(O*V-7))/7),j=e.rises?1-Nt((n-e.k0*V)/7):0,M=Math.max(A,j);M>0&&(te=te*(1-M)+(k-D)*((A>0?6:-6)*M*(1-M))/14,D+=(k-D)*M);let ne=this.spot_;return ne.way=f,ne.yaw=f+Math.atan2(te,.5),ne.x=u+Math.cos(f)*D,ne.z=d+Math.sin(f)*D,ne.y=c>-9e3&&l>-9e3?c+(l-c)*s:-1e4,ne.lat=D,ne}told=NaN;nearAt=new Float64Array(8);tell(e){if(e<this.from-1||e>this.until+1)return!1;if(e===this.told)return!0;this.told=e;for(let t=0;t<this.rows;t++)for(let n=0;n<this.men;n++){let r=(t*256*2+n*2)*4,i=this.goes(t,n,e),a=this.data;i?(a[r]=i.x,a[r+1]=i.z,a[r+2]=i.yaw,a[r+3]=i.y,a[r+4]=i.own,a[r+5]=i.role,a[r+6]=i.sat,a[r+7]=i.moving):a[r+5]=0}return this.texture.needsUpdate=!0,!0}man(e,t,n){let r=(e*256*2+t*2)*4,i=this.data;return i[r+5]?(n[0]=i[r],n[1]=i[r+1],i[r+3]):null}near(e,t,n){let r=1/0,i=this.data;for(let a=0,o=e*256*8;a<this.men;a++,o+=8)if(i[o+5]){let e=i[o]-t,a=i[o+1]-n,s=e*e+a*a;s<r&&(r=s)}return this.nearAt[e]=Math.sqrt(r)}dispose(){this.texture.dispose()}};function It(e){let t=Math.ceil(e.length)+2,n=Array.from({length:t},(t,n)=>e.at(Math.min(n,e.length))),r=new Float64Array(t).fill(jt),i=new Float64Array(t*4);for(let e=0;e<t;e++)if(e<2||e>t-4||n[e].narrow<.62||n[e].y>-9e3)for(let t=-10;t<=10;t++)r[e+t]!==void 0&&(r[e+t]=Math.min(r[e+t],Math.max(0,Math.abs(t)-2)));let a=n.map(e=>e.x),o=n.map(e=>e.z);for(let e=0;e<2;e++){let e=e=>e.map((t,n)=>{let i=Math.floor(r[n]),a=0;for(let t=-i;t<=i;t++)a+=e[n+t];return a/(2*i+1)});a=e(a),o=e(o)}let s=n[0].yaw;for(let e=0;e<t;e++){let r=Math.max(0,e-1),c=Math.min(t-2,e+1),l=a[c]-a[r],u=o[c]-o[r],d=Math.hypot(l,u)>.2?Math.atan2(l,-u):s;d=s+(d-s-2*Math.PI*Math.floor((d-s+Math.PI)/(2*Math.PI))),i.set([a[e],o[e],s=d,n[e].y],e*4)}return i}var Lt=e=>{let t=0;for(let n=1;n<e.length;n++)t+=Math.hypot(e[n].x-e[n-1].x,e[n].z-e[n-1].z);return t+6};function Rt(e,t,n){let r=t.line.p,i=n,a=-1;for(let t=1;t<r.length;t++){let n=r[t-1],o=r[t],s=o.x-n.x,c=o.z-n.z,l=s*s+c*c||1,u=Math.min(1,Math.max(0,((e.x-n.x)*s+(e.z-n.z)*c)/l)),d=Math.hypot(n.x+s*u-e.x,n.z+c*u-e.z);d<i&&(i=d,a=n.s+(o.s-n.s)*u)}if(a<0)return null;let o=t.off+Math.max(0,a-t.at)/t.v,s=t.off+(a-t.at+t.long)/t.v;return s>t.off&&o<t.came?{from:o,to:Math.min(s,t.came+30),off:i}:null}var zt=`
uniform highp sampler2D uEach;
float gSat = 0.0, gShort = 1.0;
vec4 eachAt(float row, float n, int k) { return texelFetch(uEach, ivec2(int(n + 0.5) * 2 + k, int(row + 0.5)), 0); }
`,H={a:3.4,ka:.09,b:1.2,kb:.27,c:.3,kc:.61,wander:.05,gap:4.2,close:.22,kg:.19,uneven:1.1,draw:.9,deep:.9,early:14,runs:12,grows:16,late:5,rest:8,falls:26,lapse:60,lap:3.2,laps:9,turn:.75},Bt=H.a+H.b+H.c+H.gap+H.deep*2,Vt=H.draw+.1,Ht=-H.early,Ut=e=>e+Math.max(H.rest+H.falls,H.lapse)+H.late+1,Wt=e=>e.side*(Math.max(1,Math.min(400,Math.round(e.foe)))+Math.floor(Math.min(.999,Math.max(0,e.seed))*1024)/1024),Gt=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)};function Kt(e,t,n,r,i,a,o){let s=e<0?-1:1,c=Math.abs(e),l=Math.floor(c),u=c-l,d=s*Math.floor(t/(r*.5)+.5)*r*.5,f=e=>{let t=e=>6.2831853*z(u*31.7+e),r=H.late*(.5+.5*Math.sin(d*.23+t(6))),a=s>0?1-Gt((e-o-H.rest-r)/H.falls):1-Gt((e-o)/H.lapse),c=Gt((e-r)/H.grows)*a,f=Gt(s>0?(e-r)/H.grows:(e+H.early)/H.runs)*a,p=d*H.ka+t(1),m=d*H.kb+t(2)+H.wander*Math.min(o,Math.max(0,e)),h=d*H.kc+t(3),g=d*H.kg+t(4)+H.uneven*Math.sin(d*.07+t(5)),_=H.a*Math.sin(p)+H.b*Math.sin(m)+H.c*Math.sin(h),v=H.a*H.ka*Math.cos(p)+H.b*H.kb*Math.cos(m)+H.c*H.kc*Math.cos(h),y=Math.min(1,Math.max(0,(Math.sin(g)-.1)/.75)),b=y*y*(3-2*y),x=Math.max(0,n)/i,S=Math.max(0,Math.abs(d)-l-1),C=Math.min(1,S/H.laps),w=d>0?-s:s;return{x:-s*H.draw*Math.cos(g)*f,z:-s*_*c+H.gap*b*f*(1-C)+H.deep*x*(.5+.5*Math.sin(d*1.3+t(7)))*f-(H.lap*C*(2-C)+H.close*(1-b))*c,turn:(-v-s*.35*Math.cos(g)*b)*c+w*H.turn*C*c,gap:b*f*(1-C)}},p=f(a),m=f(a+.5);return{...p,v:(p.z-m.z)*2}}var qt=(e,t)=>1-Gt((e+H.early)/H.runs)*(1-Gt((e-t-H.rest)/H.falls)),U=e=>e.toFixed(3),Jt=e=>`
float frayEase(float v) { float k = clamp(v, 0.0, 1.0); return k * k * (3.0 - 2.0 * k); }
float tornLeft(float t) { return 1.0 - frayEase((t + ${U(H.early)}) / ${U(H.runs)}) * (1.0 - frayEase((t - ${U(e)} - ${U(H.rest)}) / ${U(H.falls)})); }
vec4 frayAt(float side, float foe, vec4 pa, vec4 pb, float u, float back, float t) {
 float late = ${U(H.late)} * (0.5 + 0.5 * sin(u * 0.23 + pb.y));
 float falls = side > 0.0 ? 1.0 - frayEase((t - ${U(e)} - ${U(H.rest)} - late) / ${U(H.falls)}) : 1.0 - frayEase((t - ${U(e)}) / ${U(H.lapse)});
 float rise = frayEase((t - late) / ${U(H.grows)}) * falls, hang = (side > 0.0 ? frayEase((t - late) / ${U(H.grows)}) : frayEase((t + ${U(H.early)}) / ${U(H.runs)})) * falls;
 float wa = u * ${U(H.ka)} + pa.x, wb = u * ${U(H.kb)} + pa.y + ${U(H.wander)} * clamp(t, 0.0, ${U(e)}), wc = u * ${U(H.kc)} + pa.z, wg = u * ${U(H.kg)} + pa.w + ${U(H.uneven)} * sin(u * 0.07 + pb.x);
 float f = ${U(H.a)} * sin(wa) + ${U(H.b)} * sin(wb) + ${U(H.c)} * sin(wc), slope = ${U(H.a*H.ka)} * cos(wa) + ${U(H.b*H.kb)} * cos(wb) + ${U(H.c*H.kc)} * cos(wc);
 float gap = frayEase((sin(wg) - 0.1) / 0.75), over = max(0.0, abs(u) - foe - 1.0), lap = min(1.0, over / ${U(H.laps)}), to = u > 0.0 ? -side : side;
 return vec4(-side * ${U(H.draw)} * cos(wg) * hang,
 -side * f * rise + ${U(H.gap)} * gap * hang * (1.0 - lap) + ${U(H.deep)} * back * (0.5 + 0.5 * sin(u * 1.3 + pb.z)) * hang - (${U(H.lap)} * lap * (2.0 - lap) + ${U(H.close)} * (1.0 - gap)) * rise,
 (-slope - side * 0.35 * cos(wg) * gap) * rise + to * ${U(H.turn)} * lap * rise, gap * hang * (1.0 - lap));
}
vec4 frayed(float packed, vec2 a, float file, float rank, float since, out float v) {
 float side = packed < 0.0 ? -1.0 : 1.0, foe = floor(abs(packed)), seed = abs(packed) - foe, u = side * floor(a.x / (file * 0.5) + 0.5) * file * 0.5, back = max(0.0, a.y) / rank;
 float s = seed * 31.7;
 vec4 pa = 6.2831853 * vec4(hash11(s + 1.0), hash11(s + 2.0), hash11(s + 3.0), hash11(s + 4.0)), pb = 6.2831853 * vec4(hash11(s + 5.0), hash11(s + 6.0), hash11(s + 7.0), 0.0);
 vec4 q = frayAt(side, foe, pa, pb, u, back, since);
 v = (q.y - frayAt(side, foe, pa, pb, u, back, since + 0.5).y) * 2.0;
 return q;
}
`,W={long:2.4,short:2,own:1.4,deep:2.2,ranks:1.4,tail:.25,open:.08,side:.4,man:.06,turn:1.1},Yt=W.long+W.short+W.own,Xt=Yt+W.deep*W.ranks,Zt=e=>{let t=Math.min(1,Math.max(0,(e-.25)/.45));return t*t*(3-2*t)};function Qt(e){let t=e(-.9),n=e(-.45),r=e(0),i=e(.45),a=e(.9);return[(2*t+2*n+r)/5,(2*a+2*i+r)/5]}function $t(e,t,n,r,i,a,o,s){let c=Math.floor(e/(s*.5)+.5)*s*.5,l=Math.min(1,Math.max(0,c/o*.5+.5)),u=i+(a-i)*l,d=z(r*53.9)-.5,f=W.deep*(.5+.5*Math.sin(c*1.9+n*.7))*Math.min(W.ranks,Math.max(0,t))+W.tail*Math.max(0,t-W.ranks);return{x:u*(W.open*c+W.side*Math.sin(c*.45+n*.7)+W.man*d),z:u*(W.long*Math.sin(c*.21+n*1.3)+W.short*Math.sin(c*.63+n*2.9)+W.own*Math.sin(c*3.1+n*2.1)+f),turn:u*W.turn*d}}var en=e=>e.toFixed(3),tn=`
vec3 tornOf(vec2 a, float row, float seed, vec2 shade, float half_, float file) {
 a.x = floor(a.x / (file * 0.5) + 0.5) * file * 0.5;
 float w = mix(shade.x, shade.y, clamp(a.x / half_ * 0.5 + 0.5, 0.0, 1.0)), h = hash11(seed * 53.9) - 0.5;
 float lag = ${en(W.deep)} * (0.5 + 0.5 * sin(a.x * 1.9 + row * 0.7)) * min(${en(W.ranks)}, max(0.0, a.y)) + ${en(W.tail)} * max(0.0, a.y - ${en(W.ranks)});
 return w * vec3(${en(W.open)} * a.x + ${en(W.side)} * sin(a.x * 0.45 + row * 0.7) + ${en(W.man)} * h,
 ${en(W.long)} * sin(a.x * 0.21 + row * 1.3) + ${en(W.short)} * sin(a.x * 0.63 + row * 2.9) + ${en(W.own)} * sin(a.x * 3.1 + row * 2.1) + lag, ${en(W.turn)} * h);
}
`,nn=(e,t)=>Math.max(0,e)+Math.min(1,Math.max(0,t))*.98,rn=.34,an=.56,on=4,sn=2.4,cn=.03;function ln(e,t){let n=Math.floor(t),r=Math.abs(e);return e<0&&n===0?Math.min(.5,.1*r):(Re[n===4&&r<9?6:n===5&&r>5.3?7:n]??0)*r*se(t).stout}var un=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function dn(e,t,n,r,i=n){let a=e+(t?an:rn),o=1-Math.abs(n)/(on*(e+rn));return o<=0?0:a*Math.min(1,Math.max(-1,i/cn))*o*(1-un(.7*a,e+sn,Math.abs(r)))}var fn=class{trees;data=new Float32Array(165888);texture=new f(this.data,576,72,g,d);at=new i(0,0,0,0);eye=new s;far=new Float32Array(41472);x=NaN;z=NaN;listed=-1;spilt=0;constructor(e){this.trees=e,this.texture.minFilter=this.texture.magFilter=m}update(e,t){if(this.at.z=1-un(90*.7,112,t),this.eye.set(e.x,e.z),this.at.z<=0)return;this.trees.update(e);let n=Math.round(e.x/48)*48,r=Math.round(e.z/48)*48;(n!==this.x||r!==this.z||this.listed!==this.trees.listed)&&(this.x=n,this.z=r,this.listed=this.trees.listed,this.fill(n-144,r-144))}fill(e,t){let n=this.data.fill(0),r=this.far.fill(1/0),i=this.trees.list,a=0;this.spilt=0;for(let o=0;o<this.trees.count*4;o+=4){let s=i[o]-e,c=i[o+1]-t;if(s<-8||c<-8||s>296||c>296)continue;let l=ln(i[o+2],i[o+3]);if(l<=0)continue;let u=Math.hypot(on*(l+rn),l+sn);for(let e=Math.max(0,Math.floor((s-u)/4));e<=Math.min(71,Math.floor((s+u)/4));e++)for(let t=Math.max(0,Math.floor((c-u)/4));t<=Math.min(71,Math.floor((c+u)/4));t++){let i=s-(e+.5)*4,o=c-(t+.5)*4,d=Math.hypot(Math.max(0,Math.abs(i)-2),Math.max(0,Math.abs(o)-2));if(d>=u)continue;let f=(t*72+e)*8,p=i,m=o,h=l,g=d-u;for(let e=0;e<8;e++){if(!(g<r[f+e]))continue;let t=(f+e)*4,i=r[f+e],a=n[t],o=n[t+1],s=n[t+2];if(n[t]=p,n[t+1]=m,n[t+2]=h,r[f+e]=g,p=a,m=o,h=s,g=i,g===1/0)break}g!==1/0&&this.spilt++,a=1}}this.at.set(e,t,this.at.z,a),this.texture.needsUpdate=!0}round(e,t,n,r,i,a=!1,o=0,s=0){i[0]=e,i[1]=t;let c=a?this.at.w:this.at.z*this.at.w*(1-un(90,112,Math.hypot(e-this.eye.x,t-this.eye.y)));if(c<=0)return;let l=Math.floor((e-this.at.x)/4),u=Math.floor((t-this.at.y)/4);if(l<0||u<0||l>=72||u>=72)return;let d=e-this.at.x-(l+.5)*4,f=t-this.at.y-(u+.5)*4,p=Math.cos(n),m=Math.sin(n),h=0;for(let e=0,t=(u*72+l)*8*4;e<8&&this.data[t+2]>0;e++,t+=4){let e=d-this.data[t],n=f-this.data[t+1],i=e*p+n*m;h+=dn(this.data[t+2],r,i,e*m-n*p,i-o*p-s*m)}i[0]=e+p*h*c,i[1]=t+m*h*c}dispose(){this.texture.dispose()}},pn=e=>Number.isInteger(e)?e.toFixed(1):String(e),mn=`
uniform highp sampler2D uWoods; uniform vec4 uWoodsAt; uniform vec2 uWoodsEye;
vec2 roundTrunks(vec2 p, vec2 sway, float yaw, bool horse) {
 float how = uWoodsAt.z * uWoodsAt.w;
 if (how <= 0.0) return p;
 how *= 1.0 - smoothstep(${pn(90)}, ${pn(112)}, distance(p, uWoodsEye));
 vec2 q = (p - uWoodsAt.xy) / ${pn(4)}, c = floor(q);
 if (how <= 0.0 || c.x < 0.0 || c.y < 0.0 || c.x > ${pn(71)} || c.y > ${pn(71)}) return p;
 q = (q - c - 0.5) * ${pn(4)};
 vec2 side = vec2(cos(yaw), sin(yaw)); float by = 0.0, own = dot(sway, side);
 for (int j = 0; j < 8; j++) {
 vec4 t = texelFetch(uWoods, ivec2(int(c.x) * 8 + j, int(c.y)), 0);
 if (t.z <= 0.0) break;
 vec2 v = q - t.xy; float e = dot(v, side), a = abs(v.x * side.y - v.y * side.x);
 float w = t.z + (horse ? ${pn(an)} : ${pn(rn)}), u = 1.0 - abs(e) / (${pn(on)} * (t.z + ${pn(rn)}));
 if (u > 0.0) by += w * clamp((e - own) / ${pn(cn)}, -1.0, 1.0) * u * (1.0 - smoothstep(0.7 * w, t.z + ${pn(sn)}, a));
 }
 return p + side * by * how;
}
`,hn={privates:[164.7,6.7],grenadiers:[170,5],jaegers:[161,5],strelki:[160,4],guard:[176,5],fusiliers:[164.5,6],frGrenadiers:[171,5],voltigeurs:[157,4],frLight:[162,5],frGuard:[173,5]};function gn(e,t=!1){let n=e.side===`russia`,r=/дивизия|корпус|арьергард|колонна/i.test(e.name),i=hn;return t?n?i.strelki:i.voltigeurs:e.arm===`guard`||/^гвардейская пехота/i.test(e.name)?n?i.guard:i.frGuard:e.arm===`grenadiers`||/гренад[её]рская дивизия/i.test(e.name)?n?i.grenadiers:i.frGrenadiers:e.arm===`light-infantry`||!r&&/егерск|л[её]гкий полк/i.test(e.name)?n?i.jaegers:i.frLight:n?i.privates:i.fusiliers}var _n={out:.3,loose:.08},vn=e=>{let t=Math.min(.992,Math.max(.008,e));return(t**.135-(1-t)**.135)/.1975};function yn(e,t,n,r,[i,a]=hn.privates){let o=z(t*23.7);if(r&&e>=0&&z(t*29.3)>=_n.out){let t=Math.max(1,n.ranks),r=Math.max(1,n.columnFiles)*.5,i=(Math.floor(e/t)+.5)/r,a=e%t;o=((a<.5?2:+(a>1.5))+(i-Math.floor(i)))/3+(o-.5)*2*_n.loose}return(i+a*vn(o))/167}var bn=([e,t])=>Math.round(e*10)+t/20,xn=e=>Number.isInteger(e)?e.toFixed(1):String(e),Sn=`
float statureOf(float n, float seed, vec4 g, vec4 h, bool companies, float tall) {
 float p = hash11(seed * 23.7);
 if (companies && n > -0.5 && hash11(seed * 29.3) >= ${xn(_n.out)}) {
 float R = max(1.0, g.y), file = floor(n / R + 0.0001), r = n - file * R;
 p = ((r < 0.5 ? 2.0 : r > 1.5 ? 1.0 : 0.0) + fract((file + 0.5) / (max(1.0, h.x) * 0.5))) / 3.0 + (p - 0.5) * ${xn(2*_n.loose)};
 }
 p = clamp(p, 0.008, 0.992);
 return (floor(tall) * 0.1 + fract(tall) * 20.0 * (pow(p, 0.135) - pow(1.0 - p, 0.135)) / 0.1975) / ${xn(167)};
}
`,Cn={grenadiers:.9,over22:.6,recruits:.15,young:.25,frGrenadiers:.95,voltigeurs:.3,fusiliers:.05};function wn(e,t=!1){let n=gn(e,t),r=Cn;return e.side===`russia`?{share:n===hn.grenadiers||n===hn.guard?r.grenadiers:r.over22*(1-r.young)+r.recruits*r.young,waxed:!0,right:!1}:n===hn.frGrenadiers||n===hn.frGuard?{share:r.frGrenadiers,waxed:!1,right:!1}:t?{share:r.voltigeurs,waxed:!1,right:!1}:{share:r.fusiliers,waxed:!1,right:!0}}var Tn=e=>Math.round(e.share*100)+(e.waxed?128:0)+(e.right?256:0),En=(e,t)=>e>=0&&Math.floor(e/Math.max(1,t.ranks))+.5>t.files-Math.max(1,t.columnFiles)*.5,Dn=`
bool onRight(float n, vec4 g, vec4 h, float lip) { return lip > 255.5 && n > -0.5 && floor(n / max(1.0, g.y) + 0.0001) + 0.5 > g.x - max(1.0, h.x) * 0.5; }
float tallOf(float n, vec4 g, vec4 h, vec4 own) { return onRight(n, g, h, own.y) ? ${bn(hn.frGrenadiers).toFixed(3)} : own.x; }
float waxOf(float lip) { return mod(floor(lip / 128.0 + 0.0001), 2.0); }
float lipOf(float n, float kind, vec4 g, vec4 h, float lip) {
 float share = mod(lip, 128.0) * 0.01;
 if (kind > 2.5) return kind < 3.5 ? 0.0 : waxOf(lip) > 0.5 ? ${Cn.grenadiers.toFixed(2)} : share;
 return onRight(n, g, h, lip) ? ${Cn.frGrenadiers.toFixed(2)} : share;
}
bool moustached(float seed, float share) { return hash11(seed * 47.3) < share; }
vec3 waxed(vec3 hair, float wax) { return mix(hair, vec3(0.085, 0.066, 0.055), 0.55 * wax); }
`,On={dust:[.56,.5,.4,.85],mud:[.17,.125,.085,.95]},kn=e=>e>=4&&e<=10?On.dust:On.mud,An={from:.008,more:.045,band:.004,wound:.022,head:.45},jn=e=>1-Math.exp(-Math.max(0,e)/45);function Mn(e,t){let n=z(e*61.7)<An.from+An.more*t,r=z(e*67.1),i=z(e*19.3);return{dust:.3+.7*z(e*13.1),soot:t*(.45+.55*z(e*17.9)),faded:i*i,hatless:n,band:n&&r<An.head?1:r>1-An.band-An.wound*t?z(e*71.3)<.5?2:3:0}}var Nn=e=>Number.isInteger(e)?e.toFixed(1):String(e),Pn=`
vec3 hairOf(float h) { return h < 0.3 ? vec3(0.13, 0.095, 0.075) : h < 0.62 ? vec3(0.23, 0.155, 0.105) : h < 0.82 ? vec3(0.36, 0.25, 0.16) : h < 0.94 ? vec3(0.52, 0.4, 0.26) : vec3(0.47, 0.45, 0.43); }
`,Fn=`
vec4 marksOf(float seed, float fought) {
 bool lost = hash11(seed * 61.7) < ${Nn(An.from)} + ${Nn(An.more)} * fought; float w = hash11(seed * 67.1), old = hash11(seed * 19.3);
 float band = lost && w < ${Nn(An.head)} ? 1.0 : w > 1.0 - ${Nn(An.band)} - ${Nn(An.wound)} * fought ? (hash11(seed * 71.3) < 0.5 ? 2.0 : 3.0) : 0.0;
 return vec4(0.3 + 0.7 * hash11(seed * 13.1), fought * (0.45 + 0.55 * hash11(seed * 17.9)), old * old, band + (lost ? 10.0 : 0.0));
}
`,In=(e,t)=>`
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
`,G={shoulder:0,levelled:1,aim:2,load:3,foot:4,none:5,right:6,trail:7,bare:8,muzzle:9,crook:10,prime:11,back:12,forth:13,knees:14},Ln={up:.55,shot:2.4,down:3.2,primed:6.6,butt:7.6,loaded:17,done:17.9,slow:.9,spread:.2,ready:-12,over:40,late:9},Rn=Ln.shot+(Ln.done-Ln.shot)/Ln.slow+.6,zn={loaded:20,done:20.9,go:6,lift:.6},Bn={from:75,more:110,turn:1.3},Vn=[[.48,G.foot],[.72,G.muzzle],[.9,G.crook],[2,G.right]],Hn=[[.5,G.shoulder],[.82,G.right],[2,G.trail]],K=e=>Number.isInteger(e)?e.toFixed(1):String(e),q=Ln,Un=e=>e.map(([t,n],r)=>r===e.length-1?K(n):`h < ${K(t)} ? ${K(n)} : `).join(``),Wn=`
vec3 hdBetween(float a, float b, float k) { return vec3(a, b, smoothstep(0.0, 1.0, k)); }
float hdPick(float seed, float n, bool road) { float h = hash11(seed * 71.9 + mod(n, 64.0) * 0.377); return road ? (${Un(Hn)}) : (${Un(Vn)}); }
vec3 restAt(float time, float seed, bool road) {
 float P = ${K(Bn.from)} + ${K(Bn.more)} * hash11(seed * 37.9), u = time / P + hash11(seed * 53.1), n = floor(u);
 return hdBetween(hdPick(seed, n - 1.0, road), hdPick(seed, n, road), (u - n) * P / ${K(Bn.turn)});
}
float paceOf(float t, float seed) { return t < ${K(q.shot)} ? t : ${K(q.shot)} + (t - ${K(q.shot)}) * (${K(q.slow)} + ${K(q.spread)} * hash11(seed * 27.1)); }
vec3 hdLoad(float t) { return t < ${K(q.primed)} ? hdBetween(2.0, 11.0, (t - ${K(q.shot)}) / ${K(+(q.down-q.shot).toFixed(3))}) : hdBetween(11.0, 3.0, (t - ${K(q.primed)}) / ${K(+(q.butt-q.primed).toFixed(3))}); }
vec3 volleyAt(float tau, float seed) {
 float h = hash11(seed * 3.7), ready = ${K(q.ready)} + 3.0 * h, over = ${K(q.over)} + ${K(q.late)} * h, end = over + ${K(Bn.turn)};
 vec3 rest = restAt(tau < ready || tau > end ? uTime : tau < 0.0 ? uTime - tau + ready : uTime + end - tau, seed, false);
 if (tau < ready || tau > end) return rest;
 if (tau < 0.0) return hdBetween(rest.y, 0.0, (tau - ready) / ${K(Bn.turn)});
 if (tau < ${K(q.shot)}) return hdBetween(0.0, 2.0, tau / ${K(q.up)});
 float t = paceOf(tau, seed);
 if (t < ${K(q.loaded)}) return hdLoad(t);
 if (tau < over) return hdBetween(3.0, 0.0, (t - ${K(q.loaded)}) / ${K(+(q.done-q.loaded).toFixed(3))});
 return hdBetween(0.0, rest.y, (tau - over) / ${K(Bn.turn)});
}
vec3 roundAt(float c, float P, float seed) {
 float ready = hash11(seed * 2.9) < 0.5 ? 0.0 : 6.0, go = P - ${K(zn.go)}, full = min(${K(zn.loaded)}, go - 1.5);
 if (c < ${K(q.shot)}) return hdBetween(0.0, 2.0, c / ${K(q.up)});
 if (c < full) return hdLoad(c);
 if (c < go - ${K(zn.lift)}) return hdBetween(3.0, ready, (c - full) / ${K(+(zn.done-zn.loaded).toFixed(3))});
 if (c < P - 1.0) return hdBetween(ready, 7.0, (c - go + ${K(zn.lift)}) / ${K(zn.lift)});
 return hdBetween(7.0, 0.0, (c - P + 1.0) / 0.8);
}
`,Gn={step:1.9,front:23,frontMore:8,pair:28.5,pairMore:7,wait:2,rest:24},Kn={down:1.9,out:2.9,change:3.4,up:4.5,again:4.6,offer:1.7,hip:4.4},J=e=>{let t=String(+e.toFixed(4));return t.includes(`.`)?t:`${t}.0`},qn=Gn,Y=Kn,Jn=Ln,Yn=`
float filesInto(float since, float span, float place, float file, float own, float every, float more) {
 float P = every + more * own, c = since - place * ${J(qn.step)} - 0.5 * file, n = floor(c / P), u = c - n * P - (n > 0.5 ? ${J(qn.wait)} * hash11(own * 17.3 + n * 3.7) : 0.0);
 return c < 0.0 || u < 0.0 || since - u > span ? -1.0 : u;
}
vec4 fileAt(float since, float span, float place, float rank, float seed, float file) {
 float t = 30.0; vec3 hands = vec3(0.0, 0.0, -1.0);
 if (since < 0.0) t = since;
 else if (since > span + ${J(qn.rest)}) t = since - span + 14.0;
 else {
 bool front = rank < 0.5;
 float u = filesInto(since, span, place, file, front ? hash11(seed * 19.7) : file, front ? ${J(qn.front)} : ${J(qn.pair)}, front ? ${J(qn.frontMore)} : ${J(qn.pairMore)});
 if (u >= 0.0) {
 if (front) t = u;
 else if (rank < 1.5) {
 if (u < ${J(Y.down)}) t = u;
 else if (u < ${J(Y.change)}) hands = vec3(${J(G.aim)}, ${J(G.back)}, (u - ${J(Y.down)}) / ${J(Y.out-Y.down)});
 else if (u < ${J(Y.up)}) hands = vec3(${J(G.back)}, ${J(G.aim)}, (u - ${J(Y.change)}) / ${J(Y.up-Y.change)});
 else t = max(${J(Jn.up)}, u - ${J(Y.again)});
 }
 else if (u < ${J(Y.change)}) hands = vec3(${J(G.shoulder)}, ${J(G.forth)}, max(0.0, (u - ${J(Y.offer)}) / ${J(Y.out-Y.offer)}));
 else if (u < ${J(Y.hip)}) { hands = vec3(${J(G.forth)}, ${J(G.prime)}, (u - ${J(Y.change)}) / ${J(Y.hip-Y.change)}); t = ${J(Jn.down)}; }
 else t = ${J(Jn.shot)} + ${J(Jn.down-Jn.shot)} / (${J(Jn.slow)} + ${J(Jn.spread)} * hash11(seed * 27.1)) + u - ${J(Y.hip)};
 }
 }
 return vec4(hands.z < 0.0 ? volleyAt(t, seed) : hdBetween(hands.x, hands.y, hands.z), t);
}
`,Xn=[tt.russia,tt.eagle,tt.ensign],Zn={hero:[20,14],near:[12,8],far:[5,4],mark:[4,3]};function Qn(e,t){let n=new re,{side:r,pole:i,under:a}=Xn[e],o=t===`hero`,s=t===`far`||t===`mark`,c=o?8:s?3:5,l=F.musket,u=e===0?.0175:e===1?.017:.013,d=(e,t,r,i,a)=>{n.sheet([[e,t],[r,i]].map(([e,t])=>[0,1,2].map(n=>{let r=n*Math.PI*2/3,i=Math.cos(r),a=Math.sin(r);return{p:[i*t,e,a*t],n:[i,0,a]}})),l,a)};if(s?d(0,u,i,u,M.wood):n.cap([0,0,0],[0,i,0],u,u*.86,l,M.wood,c,0),s)e===0?d(i,.045,i+.25,.002,M.metal):e===1&&(d(i,.045,i+.2,.03,M.metal),n.sheet([[.1,.09],[.22,.14]].map(([e,t])=>[-1,1].map(n=>({p:[n*t,i+e,0],n:[0,0,1]}))),l,M.metal,{closed:!1}));else if(e===0){n.cap([0,i-.01,0],[0,i+.05,0],.02,.016,l,M.metal,c,0),n.cap([0,i+.04,0],[0,i+.11,0],.012,.05,l,M.metal,8,0,[1,.22]).cap([0,i+.11,0],[0,i+.25,0],.05,.002,l,M.metal,8,0,[1,.22]);for(let[e,t]of[[.03,.5],[.045,.42]])n.cap([0,i+.02,-.012],[e*.7,i-t*.5,-.03],.005,.005,l,M.steel,4,0).cap([e*.7,i-t*.5,-.03],[e,i-t,-.026],.005,.005,l,M.steel,4,0),n.ell([e,i-t-.015,-.026],[.014,.018,.014],l,M.steel,6,4).cap([e,i-t-.03,-.026],[e,i-t-.1,-.026],.013,.018,l,M.steel,6,0)}else if(e===1){let e=i;n.box(.11,.045,.045,[0,e+.022,0],l,M.metal),n.ell([0,e+.125,0],[.034,.062,.03],l,M.metal,8,6).ell([.022,e+.205,-.004],[.018,.022,.018],l,M.metal,6,3).cap([.03,e+.203,-.004],[.056,e+.196,-.004],.008,.002,l,M.metal,4,0),n.cap([0,e+.1,.012],[0,e+.05,.03],.024,.03,l,M.metal,6,0,[1,.3]);for(let t of[-1,1]){n.cap([t*.022,e+.155,.006],[t*.085,e+.19,.01],.026,.024,l,M.metal,6,0,[1,.3]);for(let r=0;r<4;r++)n.cap([t*(.06+r*.012),e+.17+r*.006,.01],[t*(.07+r*.022),e+.07+r*.012,.014],.014,.005,l,M.metal,4,0,[1,.4]);n.cap([t*.018,e+.075,0],[t*.02,e+.045,-.004],.01,.012,l,M.metal,4,0)}}else n.cap([0,i,0],[0,i+.1,0],.016,.001,l,M.steel,c,0);let f=n.bone.length,[p,m]=Zn[t];n.sheet(Array.from({length:m+1},(e,t)=>Array.from({length:p+1},(e,n)=>({p:[n/p*r,i-a-r+t/m*r,0],n:[0,0,1]}))),l,M.cloth,{closed:!1});let h=n.geometry(),g=h.getAttribute(`tint`),v=new Float32Array(n.bone.length);for(let t=0;t<n.bone.length;t++)v[t]=e+1+(t>=f?10:0),t>=f&&g.setXY(t,1,0);return h.setAttribute(`kit`,new _(v,1)),h}function $n(e,t,n=I){let r=e===`mark`,i=ae(r?`far`:e,t,{cut:n}),a=i.getAttribute(`bone`),s=[],c=i.getIndex();if(!r)for(let e=0;e<c.count;e+=3)a.getX(c.getX(e))!==F.musket&&s.push(c.getX(e),c.getX(e+1),c.getX(e+2));let l=[...r?[]:[i],...Xn.map((t,n)=>Qn(n,e))],u=new o,d=s;for(let[e,t]of[[`position`,3],[`normal`,3],[`bone`,1],[`part`,1],[`tint`,2],[`worn`,1],[`kit`,1]]){let n=new Float32Array(l.reduce((e,t)=>e+t.getAttribute(`position`).count,0)*t),r=0;for(let i of l){let a=i.getAttribute(e),o=i.getAttribute(`position`).count*t;a&&n.set(a.array.subarray(0,o),r),r+=o}u.setAttribute(e,new _(n,t))}let f=0;for(let e of l){if(e!==i){let t=e.getIndex();for(let e=0;e<t.count;e++)d.push(t.getX(e)+f)}f+=e.getAttribute(`position`).count}u.setIndex(d),i.dispose();for(let e of l)e.dispose();return u}var er=e=>Number.isInteger(e)?e.toFixed(1):String(+e.toFixed(5)),tr=e=>`(k < 1.5 ? ${er(e(Xn[0]))} : k < 2.5 ? ${er(e(Xn[1]))} : ${er(e(Xn[2]))})`,nr={own:`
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
 float mine = colourOf(aSlot) - 1.0, k = mine < ${er(Oe.eagle*100-.5)} ? 1.0 : mine < ${er(Oe.ensign*100-.5)} ? 2.0 : 3.0, off_ = distance(at, uEye);
 bool silk = kit > 9.5;
 if (kit > 0.5 && abs(mod(kit, 10.0) - k) > 0.5 || off_ > 3000.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 vCloth = vec3(0.0);
 if (silk) p.xz = vec2(0.0);
 else if (kit > 0.5 && part > ${er(M.wood-.5)} && part < ${er(M.wood+.5)}) p.xz *= max(1.0, off_ * 0.0125);
#endif
`,hold:`
#ifdef COLOURS
 {
 float on = smoothstep(0.0, 3.0, -U(9, row).z);
 mq.z = 0.0; mt = vec3(${Ze.heel.map(er).join(`, `)});
 ma = mix(${er(Ze.lean)}, ${er(Ze.onward)}, on) + 0.012 * sin(uTime * 0.8 + seed * 50.0) + (goes ? 0.014 * sin(ph * 12.566) : 0.0);
 mr = ${er(Ze.aside)} + 0.03 * (hash11(seed * 15.1) - 0.5) + 0.008 * sin(uTime * 0.57 + seed * 23.0);
 twist = 0.0; toL = sL; toR = sR; lowL = lowR = false;
 aR = armTo(rz(rx(vec3(0.0, ${er(Ze.right)}, 0.0), ma), mr) + mt + vec3(0.02, 0.0, 0.012) - toR, 1.0, false);
 aL = armTo(rz(rx(vec3(0.0, ${er(Ze.left)}, 0.0), ma), mr) + mt + vec3(-0.026, 0.0, 0.0) - toL, -1.0, false);
 flash = 0.0;
 }
#endif
`,hang:`
#ifdef COLOURS
 if (silk) {
 float side = ${tr(e=>e.side)}, foot_ = ${tr(e=>e.pole-e.under-e.side)}, s = position.x / side, v = (position.y - foot_) / side, go = U(8, row).w;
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
`},rr={own:`
#ifdef COLOURS
varying vec3 vCloth;
uniform sampler2D uCloths;
vec3 dyeOf(float i) { return ${Ke.slice(0,-1).map((e,t)=>`i < ${er(t+.5)} ? ${ir(e)} : `).join(``)}${ir(Ke.at(-1))}; }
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
`};function ir(e){let t=parseInt(e.slice(1),16);return`vec3(${[t>>16,t>>8&255,t&255].map(e=>(e/255).toFixed(3)).join(`, `)})`}var ar=`#d9ab45`,or=`#8f6a22`,sr=`#33583a`,cr=`#1d1a18`,lr=`#c9732b`,ur=(e,t,n,r,i,a=0)=>{e.beginPath(),e.ellipse(t,n,r,i,a,0,Math.PI*2),e.fill()};function dr(e,t,n,r,i=.32){e.fillStyle=r,e.strokeStyle=r,e.lineWidth=n*.22;for(let r of[-1,1]){e.beginPath(),e.arc(0,0,t,Math.PI/2,r>0?-Math.PI/2+i:Math.PI*1.5-i,r>0),e.stroke();let a=Math.round((Math.PI-i)*t/(n*.95));for(let o=1;o<=a;o++){let s=Math.PI/2-r*((Math.PI-i)*o)/a;for(let i of[-1,1])ur(e,Math.cos(s)*(t+i*n*.42),Math.sin(s)*(t+i*n*.42),n*.62,n*.24,s-Math.PI/2*r+i*r*.62)}}}function fr(e,t,n,r){e.fillStyle=ar,ur(e,t-r*.42,n,r*.42,r*.6,-.35),ur(e,t+r*.42,n,r*.42,r*.6,.35),e.fillRect(t-r*.72,n+r*.34,r*1.44,r*.3),ur(e,t,n-r*.72,r*.17,r*.17),e.fillStyle=or,e.fillRect(t-r*.05,n-r*.5,r*.1,r*.82)}function pr(e,t,n){e.fillStyle=cr,e.strokeStyle=cr,e.lineCap=`round`;for(let n of[-1,1]){for(let r=0;r<8;r++){let i=(-18+r*14.5)*(Math.PI/180),a=t*(.5+.17*Math.sin(r/7*Math.PI));ur(e,n*(t*.13+Math.cos(i)*a*.55),-t*.06-Math.sin(i)*a*.55,a*.52,t*.055,n>0?-i:i)}ur(e,n*t*.24,-t*.2,t*.2,t*.13,n*-.9),e.lineWidth=t*.115,e.beginPath(),e.moveTo(0,-t*.05),e.quadraticCurveTo(n*t*.02,-t*.32,n*t*.14,-t*.45),e.stroke(),ur(e,n*t*.165,-t*.475,t*.075,t*.06,n*-.3),e.beginPath(),e.moveTo(n*t*.2,-t*.52),e.lineTo(n*t*.32,-t*.45),e.lineTo(n*t*.2,-t*.44),e.fill(),e.lineWidth=t*.06,e.beginPath(),e.moveTo(n*t*.08,t*.22),e.lineTo(n*t*.27,t*.36),e.stroke();for(let r of[-.5,0,.5])e.lineWidth=t*.025,e.beginPath(),e.moveTo(n*t*.27,t*.36),e.lineTo(n*t*(.35-.03*Math.abs(r)),t*(.38+r*.14)),e.stroke()}ur(e,0,t*.08,t*.15,t*.28);for(let n=-2;n<=2;n++)ur(e,Math.sin(n*.3)*t*.24,t*.28+Math.cos(n*.3)*t*.17,t*.045,t*.17,-n*.3);e.strokeStyle=ar,e.lineWidth=t*.03,e.beginPath(),e.moveTo(-t*.26,t*.47),e.lineTo(-t*.42,t*.14),e.stroke(),e.fillStyle=ar,ur(e,-t*.43,t*.12,t*.035,t*.035),ur(e,t*.36,t*.38,t*.06,t*.06);for(let n of[-1,1])fr(e,n*t*.16,-t*.61,t*.075);fr(e,0,-t*.77,t*.12),n&&(e.fillStyle=`#9c2b26`,e.beginPath(),e.moveTo(-t*.11,-t*.07),e.lineTo(t*.11,-t*.07),e.lineTo(t*.11,t*.12),e.quadraticCurveTo(0,t*.26,-t*.11,t*.12),e.fill(),e.fillStyle=`#e9e2d2`,ur(e,t*.005,t*.07,t*.065,t*.026),ur(e,-t*.02,0,t*.018,t*.045),ur(e,-t*.065,t*.035,t*.02,t*.03,.5),e.strokeStyle=ar,e.lineWidth=t*.012,e.beginPath(),e.moveTo(t*.03,-t*.03),e.lineTo(-t*.07,t*.15),e.stroke())}var mr=(e,t,n,r,i)=>{e.font=`600 ${r}px "Playfair Display", Georgia, "Times New Roman", serif`,e.textAlign=`center`,e.textBaseline=`middle`;let a=e.measureText(t).width,o=Math.min(1,i/Math.max(1,a));e.save(),e.translate(0,n),e.scale(o,1),e.fillText(t,0,0),e.restore()};function hr(e=1024){let t=e/2,n=typeof document>`u`?null:document.createElement(`canvas`);n&&(n.width=n.height=e);let r=n?.getContext(`2d`);if(!n||!r)return gr();let i=(e,n,i)=>{r.save(),r.beginPath(),r.rect(e*t,n*t,t,t),r.clip(),r.translate((e+.5)*t,(n+.5)*t),i(t/2),r.restore()};for(let e of[!1,!0])i(+!!e,0,t=>{let n=t*.4;if(r.fillStyle=lr,ur(r,0,0,n,n),e?dr(r,n*1.05,t*.052,ar):dr(r,n*.86,t*.05,sr),pr(r,n*(e?.98:.86),!e),e)for(let e=0;e<4;e++)r.save(),r.rotate(Math.PI/4+e*Math.PI/2),r.translate(0,-t*1.08),dr(r,t*.15,t*.036,ar,.7),fr(r,0,-t*.17,t*.05),r.fillStyle=ar,mr(r,`A`,t*.012,t*.2,t*.2),r.font=`600 ${t*.1}px Georgia, serif`,r.fillText(`I`,0,t*.045),r.restore()});let o=e=>{r.strokeStyle=ar,r.lineWidth=e*.05,r.strokeRect(-e*.975,-e*.975,e*1.95,e*1.95),r.fillStyle=ar};i(0,1,e=>{o(e),[`L’EMPEREUR`,`NAPOLÉON`,`AU`,`RÉGIMENT`].forEach((t,n)=>mr(r,t,e*(-.5+n*.32),e*(n===2?.13:.17),e*.6))}),i(1,1,e=>{o(e),[`ULM`,`AUSTERLITZ`,`JÉNA`,`EYLAU`,`FRIEDLAND`,`ECKMÜHL`,`ESSLING`,`WAGRAM`].forEach((t,n)=>mr(r,t,e*(-.72+n*.205),e*.135,e*.58))});let s=new a(n);return s.premultiplyAlpha=!0,s.anisotropy=4,s}function gr(){let e=new f(new Uint8Array(4),1,1);return e.needsUpdate=!0,e}var _r={man:[.7,.27],horse:[.95,.62],middle:.85},vr={tries:30,first:.5,step:.27,clear:.35,walks:1.4,pace:.9},yr=(e,t)=>e<-t?-t:e>t?t:e;function br(e,t,n,r,i,a,o,s,c,l){let u=a-e,d=o-t,f=n*s+r*c,p=u*n+d*r,m=u*s+d*c,h=1-f*f,g=h>1e-6?yr((p-m*f)/h,i):0,_=yr(g*f-m,l);g=yr(_*f+p,i);let v=u+s*_-n*g,y=d+c*_-r*g;return v*v+y*y}var xr=2,Sr=10,Cr=1<<17,wr=.32,Tr=(e,t)=>(Math.imul(e,73856093)^Math.imul(t,19349663))>>>0&131071,Er=(e,t)=>e<<16^t&65535,Dr=[0,0,1,0,-1,0,0,1,0,-1,1,1,-1,-1,1,-1,-1,1],Or=class{head=new Int32Array(Cr).fill(-1);next;at;count=0;held=new Map;tight=0;constructor(e=1024){this.next=new Int32Array(e*3),this.at=new Float32Array(e*3*6)}stands(e,t,n){let r={...Ae(e.x,e.z,e.yaw,e.hx+vr.clear,e.hz+vr.clear),from:t,to:n},i=Math.max(1,Math.ceil(r.hx*2/Sr)),a=Math.max(1,Math.ceil(r.hz*2/Sr)),o=new Set,s=Math.hypot(r.hx/i,r.hz/a);for(let e=0;e<i;e++)for(let t=0;t<a;t++){let n=(e+.5)/i*2*r.hx-r.hx,c=(t+.5)/a*2*r.hz-r.hz,l=r.x+r.c*n-r.s*c,u=r.z+r.s*n+r.c*c;for(let e=Math.floor((l-s)/Sr);e<=Math.floor((l+s)/Sr);e++)for(let t=Math.floor((u-s)/Sr);t<=Math.floor((u+s)/Sr);t++)o.add(Er(e,t))}for(let e of o){let t=this.held.get(e);t?t.push(r):this.held.set(e,[r])}}under(e,t,n,r,i,a){let o=0;for(let s=-1;s<=1;s++){let c=e+n*i*s,l=t+r*i*s,u=this.held.get(Er(Math.floor(c/Sr),Math.floor(l/Sr)));if(u){for(let e of u)if(e.to>a){let t=c-e.x,n=l-e.z;if(Math.abs(t*e.c+n*e.s)<e.hx&&Math.abs(n*e.c-t*e.s)<e.hz){o++;break}}}}return o}within(e,t,n,r,i,a,o){let s=Math.floor(e/xr),c=Math.floor(t/xr),l=this.at,u=0;for(let d=0;d<18;d+=2)for(let f=this.head[Tr(s+Dr[d],c+Dr[d+1])];f>=0;f=this.next[f]){let s=f*6,c=l[s]-e,d=l[s+1]-t,p=a+l[s+5],m=p+i+l[s+4];if(c*c+d*d>=m*m)continue;let h=br(0,0,n,r,i,c,d,l[s+2],l[s+3],l[s+4]);if(h<p*p&&(u+=p-Math.sqrt(h),u>=o))return u}return u}keep(e,t,n,r,i,a){let o=this.count++;if(o>=this.next.length){let e=new Int32Array(this.next.length*2),t=new Float32Array(this.at.length*2);e.set(this.next),t.set(this.at),this.next=e,this.at=t}let s=Tr(Math.floor(e/xr),Math.floor(t/xr)),c=o*6,l=this.at;l[c]=e,l[c+1]=t,l[c+2]=n,l[c+3]=r,l[c+4]=i,l[c+5]=a,this.next[o]=this.head[s],this.head[s]=o}bad(e,t,n,r,i,a){let[o,s]=r?_r.man:_r.horse,c=o-wr,l=Math.sin(n),u=-Math.cos(n),d=e+l*r*_r.middle,f=t+u*r*_r.middle,p=r?this.within(d,f,l,u,o,s,a):0;if(!r)for(let e=-1;e<=1&&p<a;e++)p+=this.within(d+l*c*e,f+u*c*e,l,u,wr,s,a-p);return p<a?p+this.under(d,f,l,u,o,i)*.5:p}look(e,t,n){let r=t&&1+(t-1)%(vr.tries-1);if(n.x=e.x,n.z=e.z,n.yaw=e.yaw,!r)return;let i=vr.first+vr.step*r,a=(e.lot(t)-.5)*2.9,o=Math.cos(a),s=Math.sin(a),c=e.outX*o-e.outZ*s,l=e.outX*s+e.outZ*o;n.x+=c*i,n.z+=l*i,n.yaw=e.dir&&i>vr.walks?Math.atan2(c,-l)+(e.lot(t+.5)-.5)*1.8:e.yaw+(e.lot(t+.5)-.5)*2}lay(e){let t={x:0,z:0,yaw:0},n={x:0,z:0,yaw:0},r=!1;for(let n=0;n<vr.tries*3&&!r;n++)this.look(e,n,t),r=this.bad(t.x,t.z,t.yaw,e.dir,e.t,1e-6)<=0;if(!r){this.tight++;for(let r=0,i=1/0;r<vr.tries;r++){this.look(e,r,n);let a=this.bad(n.x,n.z,n.yaw,e.dir,e.t,i);a<i&&(i=a,t.x=n.x,t.z=n.z,t.yaw=n.yaw)}}let[i,a]=e.dir?_r.man:_r.horse,o=i-wr,s=Math.sin(t.yaw),c=-Math.cos(t.yaw),l=t.x+s*e.dir*_r.middle,u=t.z+c*e.dir*_r.middle;if(e.dir)this.keep(l,u,s,c,i,a);else for(let e=-1;e<=1;e++)this.keep(l+s*o*e,u+c*o*e,s,c,wr,a);return t}},kr=.36,Ar=e=>{let t=Math.sin(e)*43758.5453123;return t-Math.floor(t)},jr=(e,t)=>Ar(e*2.63+t*1.379+5.1)<kr,Mr=(e,t)=>t?Mr(t,e%t):e;function Nr(e,t){let n=Math.floor(t*.4+1e-6);if(n<2)return{n,start:0,step:1,back:1};let r=Math.floor(Ar(e*9.17+1.3)*n),i=Math.max(1,Math.round(n*(.55+.14*Ar(e*4.41+2.9))));for(;Mr(i,n)!==1;)i++;i%=n;let a=1;for(;a*i%n!==1;)a++;return{n,start:r,step:i,back:a}}var Pr=(e,t)=>(e.start+t*e.step)%e.n,Fr=(e,t,n)=>n>0&&t>=0&&t<e.n&&(t+e.n-e.start)*e.back%e.n<n,Ir=e=>e.start*4096+e.back,Lr=`
bool riderless(vec2 q, float m, float men) {
 float n = floor(men * ${.4.toFixed(1)} + 0.001);
 if (q.x < 0.5 || n < 2.0 || m < -0.5 || m > n - 0.5) return false;
 float start = floor(q.y / 4096.0), back = q.y - start * 4096.0, v = (floor(m + 0.5) + n - start) * back;
 return v - n * floor((v + 0.5) / n) < q.x - 0.5;
}
`,Rr=(e,t)=>Math.min(99,Math.round(Math.hypot(e,t)*10))+100*(Math.round((Math.atan2(t,e)/(2*Math.PI)+1)*64)%64),zr=e=>{let t=String(Math.round(e*1e5)/1e5);return/[.e]/.test(t)?t:`${t}.0`},Br=e=>`
bool ofRider(int b) { return b == 40 || b == ${e.torso} || b == ${e.head} || (b >= ${e.upperArmL} && b <= ${e.musket}); }
bool reinEnd(int b, float part) { return b == ${e.foreArmL} && part > ${zr(e.belts-.5)} && part < ${zr(e.belts+.5)}; }
const vec3 POMMEL = vec3(0.07, 0.07, -0.2);
`,Vr=(e,t)=>`
${Br(e)}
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
 vec3 K = fore ? vec3(0.0, ${zr(t.fore.knee)}, ${zr(t.fore.z)}) : vec3(0.0, ${zr(t.hind.knee)}, ${zr(t.hind.z+.09)}), T = fore ? vec3(0.0, ${zr(t.fore.top)}, ${zr(t.fore.z)}) : vec3(0.0, ${zr(t.hind.top)}, ${zr(t.hind.z)});
 if (b >= ${e.hoofFL}) bend(p, n, vec3(0.0, ${zr(t.fore.fetlock)}, T.z), (fore ? -0.7 : -0.4) * slack);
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
 bool blade = b == ${e.musket}, sheath = b == 40 && part > ${zr(e.steel-.5)} && part < ${zr(e.steel+.5)};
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
`,Hr=`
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
`,Ur={after:1.5,spread:12,takes:5,before:2,gather:7},Wr={from:45,more:75,left:.4,right:.8,up:.035,fore:.07,toe:.62,croup:.036,over:.022,takes:1.1},Gr={by:.075,lift:.055,takes:.7},Kr={of:.1,from:28,more:40,strokes:3,beat:1.1,first:.8,up:.24,fore:.26},qr={low:-.3,high:.06,by:.11,down:-.44,up:.15,aside:.42,from:9,more:17,takes:1.8},Jr={from:40,more:90,lasts:1.9,beat:1.7,by:.15},Yr={from:5,more:11,lasts:1.5,by:.6},Xr={by:.95,from:5,more:12,takes:.7},Zr={fore:-.17,back:.05,from:35,more:60,takes:2.2},Qr={thigh:.56,from:45,more:90,takes:1.6},$r={from:70,more:140,lasts:4.2,of:.45,bend:-.3},X=e=>Number.isInteger(e)?e.toFixed(1):String(+e.toFixed(6)),ei=Wr,ti=Gr,Z=Kr,ni=qr,ri=Jr,ii=Xr,ai=Zr,oi=Qr,si=$r,ci=Ur,li=`
float stSmooth(float v) { return smoothstep(0.0, 1.0, v); }
vec2 stSpell(float seed, float key, float from, float more) { float P = from + more * hash11(seed * key), u = uTime / P + hash11(seed * (key + 6.3)), n = floor(u); return vec2(n, (u - n) * P); }
float stLot(float seed, float key, float n) { return hash11(seed * key + mod(n, 64.0) * 0.377); }
float settled(float from, float to, float seed) {
 return stSmooth((uTime - from - ${X(ci.after)} - ${X(ci.spread)} * hash11(seed * 11.9)) / ${X(ci.takes)}) * stSmooth((to - uTime - ${X(ci.before)} - ${X(ci.gather)} * hash11(seed * 14.3)) / ${X(ci.takes)});
}
float stSide(float seed, float n) { float h = stLot(seed, 29.3, n); return h < ${X(ei.left)} ? 0.0 : h < ${X(ei.right)} ? 1.0 : 2.0; }
vec2 slackAt(float seed, float rest) {
 vec2 q = stSpell(seed, 17.3, ${X(ei.from)}, ${X(ei.more)}); float was = stSide(seed, q.x - 1.0), now = stSide(seed, q.x);
 float goes = 1.0 - stSmooth(q.y / ${X(ei.takes)}), comes = stSmooth((q.y - ${X(ei.takes+4*ti.takes)}) / ${X(ei.takes)});
 float stands = 1.0;
 if (hash11(seed * 67.1) < ${X(Z.of)}) { float t = stSpell(seed, 71.1, ${X(Z.from)}, ${X(Z.more)}).y; stands = 1.0 - stSmooth(t / ${X(Z.first)}) * (1.0 - stSmooth((t - ${X(Z.first+Z.strokes*Z.beat)}) / ${X(Z.first)})); }
 return stands * max(vec2(was < 0.5 ? goes : 0.0, was > 0.5 && was < 1.5 ? goes : 0.0), vec2(now < 0.5 ? comes : 0.0, now > 0.5 && now < 1.5 ? comes : 0.0)) * stSmooth(rest * 2.0 - 1.0);
}
vec4 hoofAt(int leg, float seed, float rest, vec2 slack) {
 float i = float(leg); vec2 q = stSpell(seed, 17.3, ${X(ei.from)}, ${X(ei.more)});
 float k = clamp((q.y - ${X(ei.takes)} - i * ${X(ti.takes)}) / ${X(ti.takes)}, 0.0, 1.0), e = stSmooth(k), set = clamp(rest * 8.0 - i, 0.0, 1.0), w = stSmooth(set);
 float lift = max(sin(PI * k) * w, sin(PI * set)) * ${X(ti.lift)}, z = leg == 2 ? slack.x : leg == 3 ? slack.y : 0.0, ka = 43.7 + i * 5.9, kb = 61.3 + i * 5.9;
 vec4 r = vec4((mix(stLot(seed, ka, q.x - 1.0), stLot(seed, ka, q.x), e) * 2.0 - 1.0) * ${X(ti.by)} * w + ${X(ei.fore)} * z, (mix(stLot(seed, kb, q.x - 1.0), stLot(seed, kb, q.x), e) * 2.0 - 1.0) * ${X(ti.by*.45)} * w, max(lift, z * ${X(ei.up)}), z);
 if (leg < 2 && hash11(seed * 67.1) < ${X(Z.of)} && (hash11(seed * 83.3) < 0.5 ? 0 : 1) == leg) {
 vec2 p = stSpell(seed, 71.1, ${X(Z.from)}, ${X(Z.more)});
 if (p.y > ${X(Z.first)} && p.y < ${X(Z.first+Z.strokes*Z.beat)}) {
 float s = fract((p.y - ${X(Z.first)}) / ${X(Z.beat)}), g = stSmooth(rest * 4.0 - 3.0), down = 1.0 - stSmooth((s - 0.4) / 0.2);
 r.z = max(r.z, ${X(Z.up)} * stSmooth(s / 0.32) * down * g);
 r.x += ${X(Z.fore)} * stSmooth((s - 0.1) / 0.4) * (1.0 - stSmooth((s - 0.6) / 0.36)) * g; r.w = max(r.w, stSmooth(s / 0.3) * down * g);
 }
 }
 return r;
}
float stLevel(float seed, float n) { return clamp(mix(${X(ni.low)}, ${X(ni.high)}, hash11(seed * 23.9)) + (stLot(seed, 37.1, n) * 2.0 - 1.0) * ${X(ni.by)}, ${X(ni.down)}, ${X(ni.up)}); }
float stAside(float seed, float key, float n, float still, float by) { float h = stLot(seed, key, n) * 2.0 - 1.0; return sign(h) * max(0.0, abs(h) - still) / (1.0 - still) * by; }
vec2 neckAt(float seed, float rest) {
 vec2 q = stSpell(seed, 31.7, ${X(ni.from)}, ${X(ni.more)}), s = stSpell(seed, 53.9, ${X(ri.from)}, ${X(ri.more)}); float k = stSmooth(q.y / ${X(ni.takes)});
 float toss = s.y < ${X(ri.lasts)} ? ${X(ri.by)} * sin(${X(2*Math.PI*ri.beat)} * s.y) * sin(PI * s.y / ${X(ri.lasts)}) : 0.0;
 return vec2(mix(stLevel(seed, q.x - 1.0), stLevel(seed, q.x), k) + toss, mix(stAside(seed, 47.7, q.x - 1.0, 0.45, ${X(ni.aside)}), stAside(seed, 47.7, q.x, 0.45, ${X(ni.aside)}), k)) * rest;
}
float whisk(float seed, float along, float rest) {
 vec2 q = stSpell(seed, 109.1, ${X(Yr.from)}, ${X(Yr.more)}); float t = q.y - 0.28 * along;
 return t > 0.0 && t < ${X(Yr.lasts)} ? ${X(Yr.by)} * sin(${X(2*Math.PI/Yr.lasts)} * t) * sin(PI * t / ${X(Yr.lasts)}) * rest : 0.0;
}
vec4 riderAt(float seed, float rest) {
 vec2 q = stSpell(seed, 41.9, ${X(ii.from)}, ${X(ii.more)}), b = stSpell(seed, 73.3, ${X(ai.from)}, ${X(ai.more)}), a = stSpell(seed, 89.1, ${X(oi.from)}, ${X(oi.more)}), c = stSpell(seed, 101.3, ${X(si.from)}, ${X(si.more)});
 float look = mix(stAside(seed, 59.3, q.x - 1.0, 0.25, ${X(ii.by)}), stAside(seed, 59.3, q.x, 0.25, ${X(ii.by)}), stSmooth(q.y / ${X(ii.takes)})) * rest;
 float bend = mix(${X(ai.fore)}, ${X(ai.back)}, mix(stLot(seed, 79.7, b.x - 1.0), stLot(seed, 79.7, b.x), stSmooth(b.y / ${X(ai.takes)}))) * rest;
 float thigh = mix(stLot(seed, 97.9, a.x - 1.0) < ${X(oi.thigh)} ? 1.0 : 0.0, stLot(seed, 97.9, a.x) < ${X(oi.thigh)} ? 1.0 : 0.0, stSmooth(a.y / ${X(oi.takes)})) * rest;
 float pat = hash11(seed * 107.7) < ${X(si.of)} && c.y < ${X(si.lasts)} ? stSmooth(c.y / 1.1) * (1.0 - stSmooth((c.y - ${X(si.lasts-1.2)}) / 1.2)) * rest : 0.0;
 return vec4(look * (1.0 - pat), mix(bend, ${X(si.bend)}, pat), thigh, pat);
}
`,ui={count:8,reach:130,after:2.6},di={low:4,off:60,side:[2.5,7.5],ends:5},fi={after:.1,spread:.24,in:.17,stay:.3,more:.65,out:.95,firm:.14},pi={count:8,reach:60,near:[3,5],after:.35,spread:.6,turns:.45,stay:1.8,more:2.6,back:.7,turn:1.25,blind:2.3},mi=pi.after+pi.spread+pi.turns+pi.stay+pi.more+pi.back;function hi(e,t,n){e.forEach((e,r)=>{let i=n[r];e.set(i?.x??0,i?.z??0,i?.t??0,i?.v??0),t[r].set(i?.dx??0,i?.dz??0,i?.l??0)})}var Q=e=>{let t=+e.toFixed(6);return Number.isInteger(t)?t.toFixed(1):String(t)},gi=pi,_i=di,vi=fi,yi=`
uniform vec4 uPass[${ui.count}];
uniform vec3 uPassWay[${ui.count}];
uniform vec3 uDown[${gi.count}];
vec3 startled(vec2 at, float yaw, float seed) {
 vec3 r = vec3(0.0);
 for (int i = 0; i < ${ui.count}; i++) {
 vec4 q = uPass[i]; if (q.w <= 0.0) break;
 vec3 way = uPassWay[i]; vec2 e = at - q.xy; float along = dot(e, way.xy), side = abs(e.x * way.y - e.y * way.x);
 float near = (1.0 - smoothstep(${Q(_i.side[0])}, ${Q(_i.side[1])}, side)) * smoothstep(-${Q(_i.ends)}, 0.0, along) * (1.0 - smoothstep(way.z, way.z + ${Q(_i.ends)}, along));
 if (near <= 0.0) continue;
 float much = hash11(seed * 53.3 + mod(q.z, 97.0) * 0.71) < ${Q(vi.firm)} ? 0.0 : 0.4 + 0.6 * hash11(seed * 19.7 + 3.1);
 float t = uTime - q.z - along / q.w - ${Q(vi.after)} - ${Q(vi.spread)} * hash11(seed * 31.3), stay = ${Q(vi.in+vi.stay)} + ${Q(vi.more)} * hash11(seed * 67.9);
 r.x = max(r.x, min(1.0, near * 1.4) * much * smoothstep(0.0, ${Q(vi.in)}, t) * (1.0 - smoothstep(stay, stay + ${Q(vi.out)}, t)));
 }
 for (int i = 0; i < ${gi.count}; i++) {
 vec3 q = uDown[i]; if (q.z < 0.0) break;
 vec2 e = q.xy - at; float away = length(e); if (away > ${Q(gi.near[1])}) continue;
 float t = uTime - q.z - ${Q(gi.after)} - ${Q(gi.spread)} * hash11(seed * 43.7), stay = ${Q(gi.turns+gi.stay)} + ${Q(gi.more)} * hash11(seed * 29.9);
 float a = atan(e.x, -e.y) - yaw; a -= 2.0 * PI * floor((a + PI) / (2.0 * PI));
 float w = (1.0 - smoothstep(${Q(gi.near[0])}, ${Q(gi.near[1])}, away)) * (1.0 - smoothstep(${Q(gi.blind-.3)}, ${Q(gi.blind)}, abs(a))) * smoothstep(0.0, ${Q(gi.turns)}, t) * (1.0 - smoothstep(stay, stay + ${Q(gi.back)}, t));
 if (w > r.z) { r.z = w; r.y = clamp(a, -${Q(gi.turn)}, ${Q(gi.turn)}); }
 }
 r.y *= r.z;
 return r;
}
`,bi={open:.5,work:.18,meet:.65,rounds:6,from:12,to:21,near:130,far:1350,clear:8,muzzle:25,short:45,masked:7},xi=e=>e-2*Math.PI*Math.floor((e+Math.PI)/(2*Math.PI)),Si=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)};function Ci(e,t,n,r,i,a,o,s){let c=Math.sin(n),l=-Math.cos(n),u=Math.floor(a/bi.rounds+z(i*17.3)),d=[],f=[];for(let i of s){let a=i.x-e,s=i.z-t,u=a*c+s*l;if(u<bi.muzzle||u>bi.far)continue;let p=Math.abs(a*l-s*c);if(i.side===r){p<u*o*1.2+i.half+bi.clear&&f.push(i);continue}let m=Math.hypot(a,s),h=xi(Math.atan2(a,-s)-n);m>=bi.near&&m<=bi.far&&Math.abs(h)<=o&&d.push({m:i,d:m,a:h})}let p=null,m=1/0;for(let{m:n,d:r,a}of d){let o=r*n.worth*(.6+.8*z(i*5.1+n.id*.731+(u%97+97)%97*.377));if(o>=m)continue;let s=(n.x-e)/r,c=(n.z-t)/r,l=f.some(n=>{let i=n.x-e,a=n.z-t,o=i*s+a*c;return o>bi.muzzle&&o<r-bi.short&&Math.abs(i*c-a*s)<n.half+bi.clear}),d=o*(l?bi.masked:1);d<m&&(m=d,p={turn:a,meet:-bi.meet/r,range:r,masked:l,id:n.id})}return p}function wi(e,t,n){let r=Si((n-bi.from)/(bi.to-bi.from)),i=e??{turn:0,meet:0},a=t??{turn:0,meet:0};return{turn:i.turn+(a.turn-i.turn)*r,meet:i.meet+(a.meet-i.meet)*r}}function Ti(e,t,n,r,i){let a=Math.cos(i),o=Math.sin(i),s=e-n,c=t-r;return{x:n+a*s-o*c,z:r+o*s+a*c}}var Ei={stand:.3,first:40,last:540,down:2.6,up:1.9,late:4,round:700,more:800,share:.74},Di=e=>Number.isInteger(e)?e.toFixed(1):String(e),Oi=`
float sitsAt(float time, float since, float till, float seed) {
 if (hash11(seed * 61.7) < ${Di(Ei.stand)}) return 0.0;
 float P = ${Di(Ei.round)} + ${Di(Ei.more)} * hash11(seed * 43.3), u = fract(time / P + hash11(seed * 29.9)) * P;
 return smoothstep(0.0, 1.0, u / ${Di(Ei.down)}) * (1.0 - smoothstep(0.0, 1.0, (u - P * ${Di(Ei.share)}) / ${Di(Ei.up)})) * smoothstep(0.0, 1.0, (since - ${Di(Ei.first)} - ${Di(Ei.last-Ei.first)} * hash11(seed * 67.3)) / ${Di(Ei.down)}) * smoothstep(0.0, 1.0, (till - ${Di(Ei.late)} * hash11(seed * 73.9)) / ${Di(Ei.up)});
}
`,ki={near:[8,45],of:[.62,.2],after:.05,spread:.3,turns:.4,stay:.45,more:.75,back:.6,down:40,turn:1.15},Ai={from:5.2,more:3.4,of:.1,cross:.6,bow:.3},ji={from:4.4,more:3.6,of:.125,answered:.6,late:[.3,1],turn:.98},Mi={brow:.9,belt:1.8,right:2.5,left:3.1,down:4.2},Ni={from:3,more:3,of:.34,turn:1.12},Pi=[.27,.4],Fi=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},Ii=e=>Fi(Pi[0],Pi[1],e);ki.after+ki.spread+ki.turns+ki.stay+ki.more+ki.back;var $=e=>{let t=+e.toFixed(6);return Number.isInteger(t)?t.toFixed(1):String(t)},Li=ki,Ri=Ai,zi=ji,Bi=Mi,Vi=Ni,Hi=`
vec3 ufSpell(float seed, float key, float from, float more) { float P = from + more * hash11(seed * key), u = uTime / P + hash11(seed * (key + 6.3)), n = floor(u); return vec3(n, (u - n) * P, P); }
float ufLot(float seed, float key, float n) { return hash11(seed * key + mod(n, 64.0) * 0.377); }
float ufHeld(float t, float P, float a, float b) { return smoothstep(0.0, a, t) * (1.0 - smoothstep(P - b, P, t)); }
float hotOf(float loose) { return smoothstep(${$(Pi[0])}, ${$(Pi[1])}, loose); }
vec2 seesOff(vec2 at, float yaw, float seed) {
 vec2 r = vec2(0.0);
 for (int i = 0; i < ${ui.count}; i++) {
 vec4 q = uPass[i]; if (q.w <= 0.0) break;
 vec3 way = uPassWay[i]; vec2 e = at - q.xy; float along = clamp(dot(e, way.xy), 0.0, way.z), side = length(e - along * way.xy);
 if (side >= ${$(Li.near[1])} || hash11(seed * 71.9 + mod(q.z, 97.0) * 0.53) > mix(${$(Li.of[0])}, ${$(Li.of[1])}, smoothstep(${$(Li.near[0])}, ${$(Li.near[1])}, side))) continue;
 float t = uTime - q.z - along / q.w - ${$(Li.after)} - ${$(Li.spread)} * hash11(seed * 47.1), stay = ${$(Li.turns+Li.stay)} + ${$(Li.more)} * hash11(seed * 61.7);
 float w = smoothstep(0.0, ${$(Li.turns)}, t) * (1.0 - smoothstep(stay, stay + ${$(Li.back)}, t)) * (1.0 - smoothstep(${$(Li.near[1]-6)}, ${$(Li.near[1])}, side));
 if (w > r.y) {
 vec2 d = q.xy + way.xy * (along + ${$(Li.down)}) - at; float a = atan(d.x, -d.y) - yaw; a -= 2.0 * PI * floor((a + PI) / (2.0 * PI));
 r = vec2(clamp(a, -${$(Li.turn)}, ${$(Li.turn)}), w);
 }
 }
 r.x *= r.y;
 return r;
}
`,Ui=`
bool handFree(float from, float seed) { vec3 a = restAt(from, seed, false), b = restAt(from + ${$(Bi.down+.8)}, seed, false); return a.z >= 1.0 && b.z >= 1.0 && abs(a.y - b.y) < 0.1 && a.y > ${$(G.muzzle-.5)} && a.y < ${$(G.crook+.5)}; }
vec3 waits(float seed, float pair, bool right, bool signs) {
 vec3 q = ufSpell(seed, 33.7, ${$(Ri.from)}, ${$(Ri.more)}), r = vec3(0.0, 0.0, -1.0); float own = 1.0;
 if (ufLot(seed, 91.3, q.x) < ${$(Ri.of)}) {
 if (signs && ufLot(seed, 57.7, q.x) < ${$(Ri.cross)} && handFree(uTime - q.y, seed)) { own = ufHeld(q.y, ${$(Bi.down+.8)}, 0.8, 0.9); r.yz = vec2(${$(Ri.bow*.6)} * own, q.y); }
 else { own = ufHeld(q.y, q.z, 0.7, 0.8); r.y = ${$(Ri.bow)} * own * (1.0 + 0.09 * sin(7.0 * uTime + seed * 40.0)); }
 own = 1.0 - own;
 }
 vec3 w = ufSpell(pair, 27.1, ${$(zi.from)}, ${$(zi.more)}); bool first = (ufLot(pair, 83.9, w.x) < 0.5) == right;
 if (ufLot(pair, 63.1, w.x) >= ${$(zi.of)} || (!first && ufLot(pair, 19.3, w.x) >= ${$(zi.answered)})) return r;
 float late = first ? 0.0 : ${$(zi.late[0])} + ${$(zi.late[1]-zi.late[0])} * hash11(seed * 77.3);
 r.x = own * (right ? 1.0 : -1.0) * ${$(zi.turn)} * (0.8 + 0.2 * hash11(seed * 9.7)) * ufHeld(w.y - late, w.z - ${$(zi.late[1])}, 0.45, 0.6);
 return r;
}
float overShoulder(float seed) {
 vec3 q = ufSpell(seed, 45.7, ${$(Vi.from)}, ${$(Vi.more)});
 return ufLot(seed, 87.7, q.x) < ${$(Vi.of)} ? (hash11(seed * 9.1) < 0.5 ? 1.0 : -1.0) * ${$(Vi.turn)} * ufHeld(q.y, q.z, 0.5, 0.6) : 0.0;
}
vec4 crossing(float t) {
 vec3 h = vec3(0.012, 1.585, -0.172);
 h = mix(h, vec3(0.0, 1.13, -0.2), smoothstep(${$(Bi.brow+.25)}, ${$(Bi.belt)}, t));
 h = mix(h, vec3(0.15, 1.41, -0.165), smoothstep(${$(Bi.belt+.12)}, ${$(Bi.right)}, t));
 h = mix(h, vec3(-0.125, 1.41, -0.165), smoothstep(${$(Bi.right+.1)}, ${$(Bi.left)}, t));
 return vec4(h, smoothstep(0.0, ${$(Bi.brow)}, t) * (1.0 - smoothstep(${$(Bi.left+.25)}, ${$(Bi.down)}, t)));
}
`,Wi={line:0,column:1,square:2,open:3,posts:3,march:4,crew:5,team:6,escort:7},Gi={halt:0,march:1,quick:2,charge:3,fire:4,crew:5,order:6,skirmish:7,melee:8,back:2.25},Ki=-9e3,qi=(e,t,n,r)=>{let i=Math.cos(n),a=Math.sin(n),o=e*i+t*a,s=t*i-e*a;return Math.hypot(Math.max(r[0]-o,0,o-r[1]),Math.max(r[2]-s,0,s-r[3]))},Ji=new Map;function Yi(e,t){let n=Ji.get(t);if(n===void 0){let e=new re;e.takes=!0,L(e,t),Ji.set(t,n=e.bone.length)}let r=e.getAttribute(`bone`);for(let e=n;e<r.count;e++)r.getX(e)===F.body&&r.setX(e,40);return e}var Xi=e=>e.kind===`gun`||!!e.team,Zi=8,Qi=e=>(e.officers??0)+ze(e.colours),$i=(e,t)=>{let n=t-(e.officers??0);return n<0?t%6<3?3:4:n<e.colours.length?5:4},ea=`colours`,ta={x:0,z:0,turn:0},na=10,ra=400,ia=110,aa=260,oa=2800,sa=90,ca=26,la=95,ua=3,da=8,fa=2.5,pa=105.5,ma=300,ha=`
attribute float worn;
uniform vec4 uBare;
bool isBare(vec4 s) { return uBare.w > 0.5 && abs(s.x - uBare.x) < 0.5 && abs(s.y - uBare.y) < 0.5; }
bool goneFrom(bool bare, bool lost) { return worn < -0.5 ? !(lost || bare && uBare.z < 1.5) : lost && abs(worn - ${O.headgear.toFixed(1)}) < 0.5 || bare && worn > 0.5 && (abs(worn - uBare.z) < 0.5 || (abs(uBare.z - ${O.carried.toFixed(1)}) < 0.5 && abs(worn - ${O.bayonet.toFixed(1)}) < 0.5)); }
`,ga=`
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
${Pn}${Fn}vec4 coatOf(float seed) {
 float h = hash11(seed * 43.1), t = 0.88 + 0.24 * hash11(seed * 17.9);
 if (h < 0.4) return vec4(vec3(0.3, 0.185, 0.12) * t, 0.92);
 if (h < 0.62) return vec4(vec3(0.19, 0.13, 0.095) * t, 0.9);
 if (h < 0.83) return vec4(vec3(0.39, 0.235, 0.14) * t, 0.2);
 if (h < 0.94) return vec4(vec3(0.115, 0.1, 0.095) * t, 0.6);
 return vec4(vec3(0.62, 0.6, 0.57) * t, 0.7);
}
vec4 hideOf(float seed, float part, vec2 tint) {
 if (tint.y > 1.5) return vec4(0.1, 0.082, 0.07, 1.0);
 bool hair = part > ${M.boots-.5} && part < ${M.boots+.5} && tint.y > 0.5;
 if (!hair && (part < ${M.hide-.5} || part > ${M.hide+.5})) return vec4(0.0);
 vec4 c = coatOf(seed);
 if (hair) return vec4(c.w > 0.5 && c.w < 0.95 ? (c.w > 0.65 && c.w < 0.75 ? c.rgb * 0.6 : vec3(0.075, 0.065, 0.06)) : c.rgb * 0.85, 1.0);
 return vec4(mix(c.rgb, vec3(0.085, 0.072, 0.065), tint.y * c.w), 1.0);
}
vec4 manOf(float seed, float part, vec2 tint) {
 if (part > ${M.skin-.5} && part < ${M.skin+.5}) {
 float sunburnt = hash11(seed * 61.3);
 vec3 c = vec3(0.78, 0.624, 0.51) * mix(vec3(1.05, 1.03, 1.02), vec3(0.87, 0.8, 0.74), sunburnt * sunburnt);
 return vec4(mix(c, vec3(0.62, 0.33, 0.28), tint.y * 0.62), 1.0);
 }
 if (tint.y > ${3.5.toFixed(1)} && tint.y < ${4.5.toFixed(1)}) { float h = hash11(seed * 43.7); return vec4((h < 0.3 ? vec3(0.36, 0.13, 0.1) : h < 0.46 ? vec3(0.17, 0.2, 0.27) : h < 0.68 ? vec3(0.31, 0.24, 0.17) : h < 0.78 ? vec3(0.2, 0.25, 0.18) : vec3(0.52, 0.47, 0.39)) * (0.85 + 0.3 * hash11(seed * 11.9)), 1.0); }
 if (part < ${M.hide-.5} || part > ${M.hide+.5}) return vec4(0.0);
 float h = hash11(seed * 73.7), t = 0.85 + 0.3 * hash11(seed * 11.9);
 return vec4(hairOf(h) * t, 1.0);
}
vec3 shaven(vec3 p, vec3 n, float mark, float seed) { return abs(mark - ${3 .toFixed(1)}) < 0.5 && hash11(seed * 19.7) > ${ne.toFixed(2)} ? p - n * 0.05 : p; }
vec3 rx(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z); }
vec3 ry(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x - s * v.z, v.y, s * v.x + c * v.z); }
vec3 rz(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x - s * v.y, s * v.x + c * v.y, v.z); }
vec2 r2(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
const float PI = 3.14159265;
float wrapA(float a) { return a - 6.2831853 * floor((a + PI) / 6.2831853); }
float mixA(float a, float b, float t) { return a + wrapA(b - a) * t; }
${le}float hAt(ivec2 c) { return texelFetch(uHeight, c, 0).r; }
float ground(vec2 xz) {
 vec2 size = vec2(textureSize(uHeight, 0));
 vec2 g = clamp((xz - uHRect.xy) / uHRect.zw, vec2(0.0), size - 1.001);
 vec2 i = floor(g), f = g - i;
 ivec2 c = ivec2(i);
 float h00 = hAt(c), h10 = hAt(c + ivec2(1, 0)), h01 = hAt(c + ivec2(0, 1)), h11 = hAt(c + ivec2(1, 1));
 float h = f.x + f.y < 1.0 ? h00 + (h10 - h00) * f.x + (h01 - h00) * f.y : h11 + (h01 - h11) * (1.0 - f.x) + (h10 - h11) * (1.0 - f.y);
 return h - uCurve * dot(xz, xz) + rise(xz);
}
#if !defined(NAP_HORSE) && !defined(NAP_GUN) && !defined(COLOURS)
#define ON_FOOT
#endif
${ge}${rt}
float pairStep(float men) { return min(${ce.pair.toFixed(1)}, ${ce.front.toFixed(1)} / max(1.0, ceil(men / 2.0) - 1.0)); }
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
 if (form < 2.5) return squareAt(n, alive, g, j1, j2);
 if (form < 3.5) {
 float k = sf / 0.62, pr = floor(n / 2.0), m = mod(n, 2.0), Pn = ceil(alive / 2.0);
 return vec4((pr - (Pn - 1.0) * 0.5) * pairStep(h.z) * k + (m - 0.5) * 1.3 * k + j1 * 2.5 * k, fract(pr * 0.618034) * ${ce.deep.toFixed(1)} * k + j2 * 3.0 * k, j1 * 0.4, m);
 }
 if (form < 4.5) {
 float f = mod(n, 8.0), r = floor(n / 8.0);
 return vec4((f - 3.5) * max(sf, 0.7) + j1 * 0.22, r * max(sr * 2.0, 1.3) + j2 * 0.3, j1 * 0.12, r);
 }
 if (form > 5.5 && form < 6.5) {
 float gi = floor(n / 4.0), k = mod(n, 4.0), pr = floor(k / 2.0), sd = mod(k, 2.0);
 float gx = (gi - (g.x - 1.0) * 0.5) * sf;
 return vec4(gx + (sd < 0.5 ? 0.62 : -0.62) + j1 * 0.04, (pr < 0.5 ? ${te[0].toFixed(2)} : ${te[1].toFixed(2)}) + j2 * 0.06, PI + j1 * 0.04, 0.0);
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
${je}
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
 if (form < 2.5) return squareOfficer((c + along) / C, inward, role, alive, g);
 if (form > 3.5 && form < 4.5) {
 float rows = ceil(alive / 8.0), dz = max(sr * 2.0, 1.3), len = rows * dz / C;
 return vec4((role < 0.5 || role > 2.5 && role < 3.5 ? 1.0 : -1.0) * (3.5 * max(sf, 0.7) + 1.1), c * len + (role < 0.5 ? 0.4 : (role / 6.0) * len), 0.0, 0.0);
 }
 return vec4(0.0, 0.0, 0.0, -1.0);
}
${Xe}
vec4 stray(float form, float n, float alive, float seed, float row, vec2 a, float both) {
 float lost = floor(abs(both)) * 0.01, loose = min(1.0, lost), k = lost - loose, scatter = both > 0.0 ? fract(both) / 0.99 : 0.0;
 float h1 = hash11(seed * 53.9) - 0.5, h2 = hash11(seed * 67.3), h3 = hash11(seed * 79.1);
 vec4 q = vec4(0.0);
 if (form < 1.5) {
 q.y = loose * (0.42 * sin(a.x * 0.09 + row * 1.7 + uTime * 0.011) + 0.2 * sin(a.x * 0.27 + row * 0.9)) + (h2 - 0.5) * 0.42 * loose;
 q.x = loose * (h1 * 0.24 + 0.05 * sin(uTime * (0.15 + 0.2 * h3) + seed * 9.0));
 q.z = loose * h1 * 0.22;
 } else if (form < 2.5) {
 q.y = loose * (h2 - 0.5) * 0.3; q.x = loose * h1 * 0.16; q.z = loose * h1 * 0.18;
 } else if (form > 3.5 && form < 4.5) {
 float last = max(0.0, (n + 1.0) / max(alive, 1.0) - 0.88) / 0.12;
 q.y = loose * (last * last * (6.0 + 34.0 * h2) + (h2 - 0.5) * 0.5); q.x = loose * h1 * 0.5;
 }
 if (k > 0.0) q.xy += form < 0.5 ? bentLine(a.x, row, k) : form < 1.5 || form > 3.5 && form < 4.5 ? woundColumn(a.y, row, k) : vec2(0.0);
 if (scatter > 0.0 && (form < 1.5 || form > 3.5 && form < 4.5)) {
 q.w = clamp(scatter * 1.5 - h3 * 0.75, 0.0, 1.0);
 q.x += q.w * h1 * 30.0; q.y += q.w * (h2 * h2 * 40.0 - 7.0); q.z += q.w * h1 * 0.5;
 }
 return q;
}
float gAlone = 0.0, gLed = 0.0;
float gPace = 0.0, gFight = 0.0, gHome = 1.0;
vec4 bouted(vec4 p, float row, float n, bool flip, float seed, vec2 at, float t, float around) {
 float f = floor(n / 2.0) - floor(ceil(p.x / 2.0) / 2.0), i = 2.0 * (flip ? -f : f) + mod(n, 2.0), col = floor((i + 0.5) / ${B.rows}.0), q = i - col * ${B.rows}.0, rw = q - ${((B.rows-1)/2).toFixed(1)};
 float u = 2.0 * col + 1.0, s = u < 0.0 ? -1.0 : 1.0, key = abs(u) * 11.0 + rw * s + 5.0, ka = hash11(key * 3.7), kb = hash11(key * 5.3), odd = mod(col, 2.0);
 vec2 c0 = vec2((col + 0.5) * ${B.wide} + s * (ka - 0.5) * 0.9, rw * ${B.deep} + (odd > 0.5 ? -0.8 : 0.8) + s * (kb - 0.5) * 0.5);
 vec2 c = c0 + vec2(2.6 * cos(p.y * 5.0) * sin(c0.y * 0.17), 3.2 * cos(p.y * 7.0) * sin(c0.x * 0.12) + 2.0 * sin(p.y * 9.0) * sin(c0.x * 0.23) - ${B.gap.toFixed(1)});
 float h = hash11(seed * 83.9), late = 1.6 * h, side = u > 0.0 ? 1.0 : -1.0;
 bool met = p.y > 0.0, flees = met && p.z <= p.y;
 float leaves = p.y + (flees ? (${B.rows-1}.0 - q) * 0.3 : 3.0 + q * 0.3), from = flees ? leaves : p.z + late, w = ${B.wheel}, R = ${B.radius}, out_ = flees ? ${B.out.toFixed(1)} : ${B.after.toFixed(1)};
 float A = PI * smoothstep(from, from + w, t), B = PI * smoothstep(p.w + late, p.w + late + w, t);
 vec2 d = vec2(side * R * (cos(B) - cos(A)), R * (sin(B) - sin(A)));
 float turn = side * (flees ? B : A + B), o1 = p.y < -500.0 ? t > 0.0 ? 1.0 : 1.0 - smoothstep(${(Ie.opens/2).toFixed(1)}, ${Ie.opens.toFixed(1)}, -1000.0 - p.y) : smoothstep(-13.0, -3.0, t), o2 = smoothstep(p.w + 6.0, p.w + 16.0, t), open_ = o1 * (1.0 - o2), gone = met ? smoothstep(leaves, leaves + out_, t) : 1.0;
 float zo = q * (${B.open} + 0.8 * hash11(u * 5.9 + row * 3.3 + 300.0)) + 6.0 * (hash11(u * 3.1 + row * 7.7 + 300.0) - 0.5) + 0.3 * (h - 0.5) + 3.4 * sin(at.x * 0.13 + row * 2.3) + 1.9 * sin(at.x * 0.31 + row * 4.1);
 vec2 o = open_ * vec2(3.0 * (hash11(seed * 71.3) - 0.5) * (1.0 - 0.6 * smoothstep(-6.0, 0.0, t) * (1.0 - gone)), zo - at.y);
 d += o;
 float own = R * (A + B) + (zo - at.y) * (o2 - o1);
 gHome = A > 1.5708 && B < 1.5708 ? -1.0 : 1.0;
 if (met) {
 float since = max(0.0, min(t, flees ? leaves : p.y + q * 0.3) - ${(B.into-2).toFixed(1)}), in_ = smoothstep(-${B.before.toFixed(1)}, ${B.into.toFixed(1)}, t);
 float ez = in_ * (1.0 - gone), ex = (q < 3.5 ? smoothstep(3.0, ${B.into.toFixed(1)}, t) : smoothstep(-${B.before.toFixed(1)}, 2.0, t)) * (1.0 - gone);
 float on = since * since / (since + 2.0), round_ = (0.2 + 0.4 * ka) * (on + 1.45 * (sin(on * 0.55 + 6.2832 * kb) - sin(6.2832 * kb)));
 float ring = ${B.ring} + 0.14 * sin(on * 0.4 + 6.2832 * ka) * min(1.0, since / 4.0), a = PI + round_, way = round_ - 2.0 * PI * floor((round_ + PI) / (2.0 * PI));
 vec2 far = c + ring * vec2(cos(a), sin(a)) - at - o;
 d += far * vec2(ex, ez);
 turn += flees ? way - (way > 0.5 * PI ? way - PI : way + PI) * (A / PI) : way * (1.0 - smoothstep(leaves, leaves + 3.0, t));
 own += ring * round_ + abs(far.y) * (in_ + (flees ? gone : -gone));
 gFight = smoothstep(1.0, 5.0, t) * (1.0 - smoothstep(leaves - 1.0, leaves + 1.0, t));
 gPace = t < ${(B.into-2).toFixed(1)} ? 3.0 : 1.0;
 }
 if (p.y < -500.0) { vec2 q = rounded(at.x + d.x, p.y + 1000.0 - at.y - d.y, around, at.x >= 0.0 ? 1.0 : -1.0); d.x += q.x; turn += q.y; }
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
 return vec4(d, far, clamp((abs(w.w) - hash11(seed * 23.7) * ${ke.late.toFixed(2)}) * (horse ? ${ke.horse.toFixed(2)} : ${ke.foot.toFixed(2)}) / max(far, 0.05), 0.0, 1.0));
}
${we}${me}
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
${ht}${Fe}${St}${zt}${mn}${tn}${Jt(65)}${Sn}${Dn}
float gBack = 0.0;
float gWild = 0.0;
float gAim = 0.0;
float gOver = 0.0;
float gDay = 0.0, gStep = 0.0;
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
 bool inSquare = u0.w > 1.5 && u0.w < 2.5, toSquare = u3.y > 0.0 && u3.x > 1.5 && u3.x < 2.5; float held = u3.y > 0.0 ? u5.y : u5.x, countA = inSquare ? held : u3.z;
 if (inSquare || toSquare) u5.y = 0.0;
 vec4 a = postA ? vec4(pA_.xyz, 0.0) : off ? oslot(u0.w, -n - 1.0, u6.y, countA, u1, u4, u9.z) : slot(u0.w, n, seed, countA, u1, u4);
 if (a.w < -0.5) return false;
 float both = U(7, row).w;
 vec4 st = both != 0.0 && !postA ? stray(u0.w, off ? 0.0 : n, u3.z, seed, float(row), a.xy, both) : vec4(0.0);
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
 bool frays = u7.z > 7.5 && u0.w < 0.5 && !onA;
 float ahead = 0.0, going = 0.0;
 if (frays) {
 float since = uTime - u7.x, v, left_ = tornLeft(since); vec4 q = frayed(u7.y, a.xy, u1.z, max(u1.w, 0.1), since, v);
 if (torn) { vec3 w = tornOf(a.xy, float(row), seed, shade, u1.x * u1.z * 0.5, u1.z); a.xyz += w * left_; ahead = w.y * (1.0 - left_); v -= w.y * (tornLeft(since + 0.5) - left_) * 2.0; }
 a.xyz += q.xyz; ahead -= q.y; going = abs(v); gDay = q.w;
 } else if (torn && u0.w < 1.5 && !onA) a.xyz += tornOf(a.xy, float(row), seed, shade, u1.x * u1.z * 0.5, u1.z);
 vec4 gate = u3.y <= 0.0 && u6.w > 1.5 && !onA ? gateOf(u5, u6.w, a.xy, u0.w, u3.z, seed, u6.z > 3.5, u1, u4) : vec4(0.0);
 vec2 ra = onA ? vec2(0.0, 1.0) : postA ? vec2(0.0, pA_.w < 0.5 ? 1.0 : 0.0) : aroundOf(floor(u8.x), u0.w, a.xy), rb = vec2(0.0, 1.0);
 if (postA) gNook = pA_.w;
 if (!onA) a.xyz += st.xyz;
 a.y += ra.x; gBack = ra.x;
 if (u6.w < -0.5) {
 float t = uTime - u3.w;
 vec4 b = bouted(u5, aSlot.x, n, flipA, seed, a.xy, t, -1.0 - u6.w);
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
 float countB = toSquare ? held : u3.z;
 vec4 b = postB ? vec4(pB_.xyz, 0.0) : off ? oslot(u3.x, -n - 1.0, u6.y, countB, u1, u4, u9.z) : slot(u3.x, n, seed, countB, u1, u4);
 if (b.w < -0.5) return false;
 vec4 sb = both != 0.0 && !postB ? stray(u3.x, off ? 0.0 : n, u3.z, seed, float(row), b.xy, both) : vec4(0.0);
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
 float file = floor(n / u1.y), lot = mod(file * file * 7.0 + file * 73.0 + float(row) * 151.0, ${at.of}.0);
 if (lot < ${at.lots}.0) {
 const float GO = ${at.go}.0, HOME = ${at.go+at.rest}.0, BACK = ${at.back}.0, FAR = ${at.far}.0;
 float c = mod(uTime + lot * ${(at.every/at.lots).toFixed(6)}, ${at.every}.0);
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
 if (frays && u3.y <= 0.0) { own += u2.x > 2.1 && u2.x < 2.4 ? -ahead : ahead; if (u2.x > 7.5) gStep = smoothstep(0.06, 0.2, going); else if (going > 0.12) moving = 1.0; }
 if (!off && u2.x > 7.5 && u6.w > -0.5) {
 float h1 = hash11(seed * 83.9), h2 = hash11(seed * 97.1), t = uTime - u3.w; 
 vec2 shoved = r2(vec2(0.34 * sin(t * (0.22 + 0.3 * h1) + h2 * 40.0), 0.4 + 0.42 * sin(t * (0.3 + 0.35 * h2) + h1 * 40.0) + a.w * (0.25 + 1.5 * h1 * h2)) * smoothstep(0.0, 6.0, uTime - u3.w) * (1.0 - smoothstep(${57 .toFixed(1)}, ${65 .toFixed(1)}, uTime - u3.w)), u0.z); p += shoved; sway += shoved;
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
 if (out_ && openA && u3.y <= 0.0 && u5.w > -0.5) {
 float way = length(u5.yz);
 if (way > 0.5) {
 float g = goneOver(seed, uTime - u3.w, way);
 p += u5.yz * (1.0 - g); own += g * way;
 if (g > 0.0 && g < 1.0) { moving = 1.0; gOver = paceOver(way); yaw = mixA(yaw, atan(-u5.y, u5.z), min(1.0, min(g, 1.0 - g) * way)); }
 }
 }
 if (out_ && gNook > 1.5 && gNook < 4.5) {
 gHide = hiddenAt(c, P);
 if (gNook < 3.5) { p += r2(vec2(gNook > 2.5 ? ${Me.side.toFixed(2)} : -${Me.side.toFixed(2)}, ${Me.back.toFixed(2)}) * gHide, yaw); own += gHide * ${Math.hypot(Me.side,Me.back).toFixed(3)}; if (gHide > 0.01 && gHide < 0.99) moving = 1.0; }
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
 gLift = (ground(u0.xy + gun_) - ground(u0.xy + p)) * (1.0 - smoothstep(2.5, 3.8, gMan.y));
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
${Qe}
`,_a=`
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
`,va=`void limb(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rx(p - pivot, a) + pivot; n = rx(n, a); }
void limbZ(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rz(p - pivot, a) + pivot; n = rz(n, a); }
void limbY(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = ry(p - pivot, a) + pivot; n = ry(n, a); }`,ya=`
${ga}
${_a}
attribute float bone;
attribute float part;
attribute vec2 tint;
varying float vOpen;
varying vec4 vOwn;
attribute vec4 aSlot;
${ha}
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
varying float vTone;
varying vec4 vWorn;
varying vec4 vNap;
${va}
vec3 armTo(vec3 d, float side, bool low) {
 const float U = 0.291, F = 0.286;
 float x0 = 0.012 * side, q = low ? d.y : d.z, h = sqrt(max(1e-4, d.x * d.x + q * q - x0 * x0));
 vec2 to = low ? vec2(-h, d.z) : vec2(d.y, -h);
 float D = clamp(length(to), 0.09, U + F - 0.004);
 float bend = PI - acos(clamp((U * U + F * F - D * D) / (2.0 * U * F), -1.0, 1.0));
 return vec3(atan(-to.y, -to.x) - acos(clamp((U * U + D * D - F * F) / (2.0 * U * D), -1.0, 1.0)), bend, atan(q, d.x) - atan(-h, x0));
}
${Wn}${Yn}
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
float within(vec3 from, vec3 dir, float want) {
 float b = dot(from, dir), c = dot(from, from) - 0.3, q = sqrt(max(0.0, b * b - c));
 return clamp(want, max(0.08, -b - q), max(0.08, -b + q));
}
void arm(inout vec3 p, inout vec3 n, bool fore, bool left, vec3 from, vec3 to, vec3 turn, bool low) {
 if (fore) limb(p, n, left ? vec3(${N.elbowL[0]}, ${N.elbowL[1]}, 0.0) : vec3(${N.elbowR[0]}, ${N.elbowR[1]}, 0.0), turn.y);
 limb(p, n, from, turn.x);
 if (low) limbZ(p, n, from, turn.z); else limbY(p, n, from, turn.z);
 p += to - from;
}
${Ye(F)}${yi}${Hi}${Ui}${Oi}${nr.own}void main() {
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
 if (abs(tint.y - ${D.toFixed(1)}) < 0.1 && !moustached(seed, lipOf(nth, slotKind(aSlot), U(1, row), u4, u9.y))) p -= n * 0.05;
${nr.start}
 bool unitWalks = gait > 0.5 && gait < 3.5;
 bool hastes = gOver > 0.5 && (gOver > 2.4 || hash11(seed * 23.7) < 0.7), run = gait > 2.5 && gait < 3.5 || hastes;
 bool goes = unitWalks || walking > 0.5;
 float step = (serving ? 0.55 : gOver > 0.5 ? (run ? 0.95 : 0.8) : max(u2.z, 0.3)) * gShort, pace_ = serving ? smoothstep(0.0, 0.7, gGoes) : 1.0;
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
 float thrust = melee ? smoothstep(0.0, 0.16, turnOf) * (1.0 - smoothstep(0.3, 0.62, turnOf)) * (rank < 0.5 ? 1.0 : 0.3) * (1.0 - 0.8 * gDay) : 0.0;
 float club = melee && rank < 0.5 && gDay < 0.35 && hash11(seed * 91.3) < 0.17 ? smoothstep(0.02, 0.2, turnOf) * (1.0 - smoothstep(0.42, 0.85, turnOf)) : 0.0;
 if (melee && rank < 0.5 && hash11(seed * 91.3) < 0.17) thrust = 0.6 * club;
 if (melee) { vec2 s1 = vec2(-0.24 - 0.14 * thrust, 0.0), s2 = vec2(0.26, 0.0); fL = mix(s1, foot(fract(ph), beta, d, lift), gStep); fR = mix(s2, foot(fract(ph + 0.5), beta, d, lift), gStep); }
 float L1 = ${N.hipL[1]-N.kneeL[1]}, L2 = ${N.kneeL[1]-N.ankleL[1]}, reach = (L1 + L2) * 0.985;
 float hipY = ${N.hipL[1]};
 if (goes || melee || serving) {
 float hL = fL.y < 1e-4 ? sqrt(max(0.0, reach * reach - fL.x * fL.x)) : 9.0, hR = fR.y < 1e-4 ? sqrt(max(0.0, reach * reach - fR.x * fR.x)) : 9.0;
 float h = min(hL, hR);
 hipY = ${N.ankleL[1]} + (h > 8.0 ? reach * 0.995 : h);
 } else hipY = ${N.ankleL[1]} + reach;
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
 hipY -= 0.085 * st.x * (1.0 - sit) + bent.y + ${nt.toFixed(2)} * low;
 float bob = hipY - ${N.hipL[1]};
 float lean = gLed > 0.5 && gLed < 1.5 ? 0.24 : hurt ? (gLed < 4.5 ? 0.2 + 0.26 * hash11(seed * 7.7) : 0.1 + 0.12 * hash11(seed * 7.7)) * (goes ? 1.0 : 0.7) + (goes ? 0.05 * sin(6.2831853 * ph) : 0.0) : bears ? 0.07 : borne ? 0.0 : run ? 0.28 : melee ? 0.02 + 0.16 * hash11(seed * 47.9) + 0.22 * thrust : goes ? 0.05 : (hash11(seed * 29.1) - 0.5) * 0.06;
 if (melee) yaw += (0.8 - 0.4 * gDay) * (hash11(seed * 55.7) - 0.5) + 0.12 * sin(uTime * 0.9 + seed * 40.0);
 if (!goes && !serving) yaw += (hash11(seed * 41.3) - 0.5) * 0.1;
 if (gOver > 0.5) lean += (run ? 0.0 : 0.12) + 0.16 * hash11(seed * 63.1);
 lean += bent.x + st.x * (0.14 + 0.36 * hash11(seed * 87.1));
 lean = mix(lean, 0.16 + 0.26 * hash11(seed * 47.9), sit) + 0.2 * low;
 float breath = sin(uTime * (1.25 + 0.5 * hash11(seed * 17.7)) + seed * 31.0) * (goes ? 0.4 : 1.0);
 float carry = hash11(seed * 2.9), flash = 0.0, ram = 0.0, calm = gait < 2.45 || idle > 0.5 ? 1.0 : 0.0;
 vec3 hd = vec3(run || melee ? 1.0 : gait > 4.5 && gait < 5.5 ? 5.0 : 0.0); hd.z = 1.0;
 if (gait > 5.5 && gait < 6.5) hd = restAt(uTime, seed, false);
 else if (u4.w > 0.5 && unitWalks && !run) hd = restAt(uTime, seed, true);
 else if (gait > 3.5 && gait < 4.5) {
 float tau = uTime - u3.w - hash11(seed * 3.1) * 0.35 - rank * 0.08, over = 0.0;
 if (U(0, row).w > 1.5 && U(0, row).w < 2.5) {
 vec4 u5 = U(5, row); float h = hash11(seed * 3.7), down = smoothstep(u5.y + 1.4 * h, u5.y + 1.4 * h + 1.1, uTime) * (1.0 - smoothstep(u5.z + 2.0 * h, u5.z + 2.0 * h + 1.4, uTime));
 tau = rank < 0.5 ? -1.0 : uTime - (rank < 1.5 ? u3.w : u5.w) - faceLate(faceOf(max(nth, 0.0), u5.x, U(1, row)), rank > 1.5) - hash11(seed * 3.1) * 0.9;
 hd = rank < 0.5 ? vec3(0.0, 1.0, down) : tau < 0.0 ? vec3(0.0, 0.0, 1.0) : volleyAt(min(tau, ${Ln.over.toFixed(1)}), seed); calm = 1.0 - down;
 } else if (u4.y > 0.5 && nth > -0.5) {
 vec4 u1 = U(1, row); float file = floor(nth / max(u1.y, 1.0)), right = mod(u6.z, 2.0) > 0.5 ? file : u1.x - 1.0 - file, since = uTime - u3.w;
 vec4 q = fileAt(since, u4.y, mod(right, max(4.0, floor(u4.x * 0.5))), nth - file * u1.y, seed, hash11(file * 0.317 + float(row) * 0.0719 + 0.13));
 hd = q.xyz; tau = q.w; over = u4.y; calm = 1.0 - smoothstep(-16.0, -12.5, since) + smoothstep(over + 37.0, over + 40.0, since);
 } else { hd = volleyAt(tau, seed); calm = 1.0 - smoothstep(-16.0, -12.5, tau) + smoothstep(51.0, 54.0, tau); }
 flash = smoothstep(1.2, 1.24, tau) * (1.0 - smoothstep(1.24, 1.36, tau)); ram = paceOf(tau, seed);
 } else if (gait > 6.5 && gait < 7.5) {
 float P = max(u6.x, 10.0), c = mod(uTime + hash11(seed * 4.7) * P, P);
 hd = roundAt(c, P, seed);
 flash = smoothstep(1.2, 1.24, c) * (1.0 - smoothstep(1.24, 1.36, c)) * (gOver > 0.5 ? 0.0 : 1.0); ram = c;
 }
 float one = -1.0;
 if (gAlone > 0.35 && unitWalks && run) one = 7.0;
 if (gait > 2.1 && gait < 2.4) one = carry < 0.7 ? 7.0 : 6.0;
 if (gOver > 0.5) one = 7.0;
 if (gLed > 0.5) one = gLed < 1.5 ? 7.0 : gLed < 2.5 ? 0.0 : gLed < 3.5 ? 7.0 : gLed < 4.5 ? 4.0 : gLed < 5.5 ? (hash11(seed * 77.1) < 0.45 ? 5.0 : 7.0) : borne ? 5.0 : 4.0;
 if (slotKind(aSlot) > 3.5 && !run) one = 6.0;
 if (bare && abs(uBare.z - ${O.carried.toFixed(1)}) < 0.5) one = 8.0;
 if (one >= 0.0) { hd = vec3(one, one, 1.0); flash = 0.0; ram = 0.0; }
 float mp = hd.y;
 float work = gait > 4.5 && gait < 5.5 && !serving ? sin((uTime - u3.w) * 2.2 + seed * 6.0) : 0.0;
 for (int side = 0; side < 2; side++) {
 bool left = side == 0;
 if (!(b == (left ? ${F.thighL} : ${F.thighR}) || b == (left ? ${F.shinL} : ${F.shinR}) || b == (left ? ${F.footL} : ${F.footR}))) continue;
 vec2 f = left ? fL : fR;
 vec2 a = ik2(vec2(hipY, 0.0), vec2(${N.ankleL[1]} + f.y, f.x), L1, L2, false);
 float x = left ? ${N.hipL[0]} : ${N.hipR[0]};
 vec3 hip = vec3(x, ${N.hipL[1]}, 0.0), knee = vec3(x, ${N.kneeL[1]}, 0.0), ankle = vec3(x, ${N.ankleL[1]}, 0.0);
 if (b == (left ? ${F.footL} : ${F.footR})) {
 float s = fract(left ? ph : ph + 0.5), u = goes && s >= beta ? (s - beta) / (1.0 - beta) : 0.0;
 limb(p, n, ankle, -a.y + (goes ? -0.5 * sin(PI * u) * (1.0 - u) : 0.0));
 }
 if (b != (left ? ${F.thighL} : ${F.thighR})) limb(p, n, knee, a.y - a.x);
 limb(p, n, hip, a.x);
 p.y += bob;
 }
 bool off = slotKind(aSlot) > 2.5 && slotKind(aSlot) < 3.5;
 vec3 mt; vec4 mq; vec2 grip; holdOf(hd.y, seed, mt, mq, grip);
 if (gOver > 0.5 || run && one > 6.5 && one < 7.5) mq.x -= 0.45 + 0.4 * hash11(seed * 67.9);
 if (hurt && gLed < 4.5 && goes) { float c_ = cos(6.2831853 * ph); mt += vec3(0.05, 0.07 * max(0.0, -sin(6.2831853 * ph)), -0.2 - 0.17 * c_); mq.x += 0.1 * c_; }
 if (bears) { float x_ = gLed < 7.5 ? 0.2 : -0.2; mt = vec3(x_, 0.76 - bob, gLed < 7.5 ? -0.2 : 0.2); mq = vec4(gLed < 7.5 ? 0.5 * PI : -0.5 * PI, 0.0, 0.0, 0.0); }
 bool turns = hd.z < 1.0 && hd.x != hd.y && !off; vec2 gripA = grip;
 if (turns) { vec3 t0; vec4 q0; holdOf(hd.x, seed, t0, q0, gripA); mt = mix(t0, mt, hd.z); mq = mix(q0, mq, hd.z); }
 if (melee && mp > 0.5 && mp < 1.5) {
 mt += vec3(0.0, 0.1 * thrust, -0.38 * thrust); mq.x += 0.12 * thrust; mq.y = 0.22 * sin(uTime * 2.3 + seed * 50.0) * (1.0 - thrust);
 mq.x += (hash11(seed * 63.7) - 0.4) * (0.5 + 0.4 * gDay) * (1.0 - thrust); mq.y += (hash11(seed * 27.1) - 0.5) * 0.5 * (1.0 - thrust);
 if (club > 0.0) { mt = mix(mt, vec3(0.04, 1.34, -0.7), club); mq = mix(mq, vec4(1.05, 0.72, PI, -0.3), club); grip = mix(grip, vec2(0.74, 0.36), club); }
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
 if (b == ${F.head}) {
 vec3 pivot = vec3(0., ${N.neck[1]}, 0.);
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
 if (b == ${F.head}) limb(p, n, vec3(0.0, ${N.neck[1]}, 0.0), sit * (0.7 * lean - 0.34 * hash11(seed * 63.1)));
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
 vec3 sL = vec3(${N.shoulderL[0]}, ${N.shoulderL[1]}, 0.0), sR = vec3(${N.shoulderR[0]}, ${N.shoulderR[1]}, 0.0);
 vec3 toL = ry(sL, twist), toR = ry(sR, twist);
 bool lowL = true, lowR = true, lowL0 = true, lowR0 = true;
 if (melee && mp > 0.5 && mp < 1.5) {
 vec3 dir = rz(rx(vec3(0.0, 1.0, 0.0), ma), mr);
 grip.x = within(mt + vec3(-0.012, -0.034, 0.0) - toL, dir, grip.x); grip.y = within(mt + vec3(0.028, -0.008, 0.0) - toR, dir, grip.y);
 }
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
 bool implement = b == ${F.rammer} || b == ${F.pouch} || b == ${F.linstock} || b == ${F.charge}, handed = false;
 if (implement) {
 if (serving && b == ${F.pouch} && (post == 1 || post == 3)) p = post == 1 ? ry(p, 1.35) + vec3(-0.225, 0.93, 0.02) : p * 0.71 + vec3(0.04, 1.03, -0.2);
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
${nr.hold} 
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
 bool armL = b == ${F.upperArmL} || b == ${F.foreArmL}, armR = b == ${F.upperArmR} || b == ${F.foreArmR};
 if (armL || armR) {
 vec3 from = armL ? sL : sR, to = armL ? toL : toR, p0 = p, n0 = n; bool fore = b == ${F.foreArmL} || b == ${F.foreArmR};
 arm(p, n, fore, armL, from, to, armL ? aL : aR, armL ? lowL : lowR);
 if (turns) { arm(p0, n0, fore, armL, from, to, armL ? aL0 : aR0, armL ? lowL0 : lowR0); p = mix(p0, p, hd.z); n = normalize(mix(n0, n, hd.z) + 1e-5); }
 }
 if (b == ${F.torso}) { float turn = twist * smoothstep(0.96, 1.12, p.y); p = ry(p, turn); n = ry(n, turn); }
 if (b == ${F.musket} && off) {
 vec3 e = vec3(${N.elbowR[0]}, ${N.elbowR[1]}, 0.0), sh = vec3(${N.shoulderR[0]}, ${N.shoulderR[1]}, 0.0);
 vec3 hand = rx(rx(vec3(${N.elbowR[0]}, 0.83, -0.035) - e, aR.y) + e - sh, aR.x) + sh;
 p = rx(p, sw) + hand; n = rx(n, sw);
 } else if (b == ${F.musket}) {
 if (mp > 4.5 && mp < 5.5) { p *= 0.0; }
 else {
 bool fl = part > ${M.flash-.5} && part < ${M.flash+.5};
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
 if (b == ${F.tails}) limb(p, n, vec3(0.0, 0.98, 0.1), 0.1 * swing + (run ? 0.25 : 0.0) - (0.98 - lean) * sit);
 if (b == ${F.head} && !goes && (gait < .5 || idle > .5) && distance(at, uEye) < 60.) {
 float pace = hash11(seed * 3.3);
 float look = sin(uTime * (.26 + .19 * pace) + seed * 40.);
 float turn = look * smoothstep(.76, .94, abs(look));
 vec3 neck = vec3(0., 1.47, 0.);
 turn *= 1. - .85 * hot;
 limbY(p, n, neck, turn * (.17 + .22 * idle));
 limb(p, n, neck, .009 * breath - .045 * abs(turn));
 }
 if (b == ${F.head} && st.x + st.z + after.y + abs(wait.x) + wait.y > 0.0) {
 vec3 neck = vec3(0.0, 1.47, 0.0); float else_ = (1.0 - st.z) * (1.0 - after.y);
 limb(p, n, neck, -0.55 * st.x - 0.2 * st.z - wait.y * else_); limbY(p, n, neck, st.y + (1.0 - st.z) * after.x + wait.x * else_);
 }
 if (b == ${F.head} && gAlone > 0.35 && goes) limbY(p, n, vec3(0., 1.47, 0.), (hash11(seed * 9.1) < 0.5 ? 1.0 : -1.0) * smoothstep(0.55, 0.85, sin(uTime * 0.5 + seed * 50.0)) * 1.1);
 if (b == ${F.head} && gLed > 0.5 && gLed < 1.5) limb(p, n, vec3(0., 1.47, 0.), -0.3);
 if (b == ${F.head} && hurt) { limb(p, n, vec3(0., 1.47, 0.), -0.12 - 0.34 * hash11(seed * 9.1)); limbZ(p, n, vec3(0., 1.47, 0.), 0.4 * (hash11(seed * 5.9) - 0.5)); }
 if (b == ${F.head} && borne) limbY(p, n, vec3(0., 1.47, 0.), 1.5 * (hash11(seed * 9.1) - 0.5));
 bool upper = implement && !handed || b == ${F.torso} || b == ${F.head} || b == ${F.tails} || (b >= ${F.upperArmL} && b <= ${F.musket});
 if (upper || b == ${F.root}) {
 if (upper) {
 if (waiting || carrying) limbZ(p,n,vec3(0.,.95,0.),list);
 if (b == ${F.torso} && p.y > 1.05) p.z *= 1.0 + 0.018 * breath * smoothstep(1.05, 1.3, p.y);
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
 if (upper || b == ${F.root}) p.z *= 1.0 + 0.09 * stout;
 if (!handed) p *= tall;
 p.z += 0.08 * sit;
 if (borne) { p = vec3(p.x, 0.9 - p.z, p.y - 0.95 * tall); n = vec3(n.x, -n.z, n.y); } 
 vec3 w = ry(p, yaw) + at;
 vN = ry(n, yaw);
 vW = w;
 vPart = part; vOpen = tint.x; vOwn = manOf(seed, part, tint);
 if (abs(tint.y - ${D.toFixed(1)}) < 0.1) vOwn.rgb = waxed(vOwn.rgb, waxOf(u9.y));
 vRow = u2.w;
 vNap = vec4(position, float(b) + (tint.y > 4.5 ? floor(tint.y + 0.5) * 100.0 : 0.0));
 vFlash = flash;
 vTone = 0.9 + 0.2 * hash11(seed * 31.7);
 vWorn = marks; if (gLed > 0.5 && gLed < 1.5 && marks.w < 0.5) vWorn.w = 3.0;
 if (bare && uBare.z < 1.5 && marks.w < 9.5) vWorn.w += 10.0;
 if (vWorn.w > 9.5 && b == ${F.head}) vWorn.z = hash11(seed * 73.7); 
${nr.hang} fadeOf(aSlot, at);
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,ba=`
${ga}
${_a}
${Lr}
${Br({...F,belts:M.belts,steel:M.steel})}
${li}
${yi}${Hi}
attribute float bone;
attribute float part;
attribute vec2 tint;
varying float vOpen;
varying vec4 vOwn;
attribute vec4 aSlot;
${ha}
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
 if (reinEnd(b, part)) { p += POMMEL; b = ${F.body}; }
 else if (ofRider(b) || b == ${F.seat}) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 }
 if (b == 40) b = ${F.body};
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
 float over = (slack.x - slack.y) * ${Wr.over.toFixed(3)} + 0.007 * rest * sin(uTime * 0.37 + seed * 50.0);
 if (rest > 0.0) nod = max(nod + look.x, -0.52);
 vec3 st = startled(at.xz, yaw, seed);
 nod += (0.12 - min(nod, 0.0) * 0.6) * st.x;
 if (b >= ${F.legFL} && b <= ${F.legHRlow} || b >= ${F.hoofFL} && b <= ${F.hoofHR}) {
 int leg = b >= ${F.hoofFL} ? b - ${F.hoofFL} : (b - ${F.legFL}) / 2;
 bool low = b < ${F.hoofFL} && ((b - ${F.legFL}) - leg * 2) == 1, hoof = b >= ${F.hoofFL};
 bool fore = leg < 2;
 float o = leg == 0 ? off.x : leg == 1 ? off.y : leg == 2 ? off.z : off.w;
 float s = fract(ph - o);
 vec2 f = goes ? foot(s, beta, d, lift) : vec2(0.0);
 vec4 set = rest > 0.0 ? hoofAt(leg, seed, rest, slack) : vec4(0.0);
 f += vec2(-set.x, set.z);
 float zr = fore ? ${E.fore.z.toFixed(3)} : ${E.hind.z.toFixed(3)}, top = fore ? ${E.fore.top.toFixed(3)} : ${E.hind.top.toFixed(3)}, knee = fore ? ${E.fore.knee.toFixed(3)} : ${E.hind.knee.toFixed(3)};
 float kz = zr + (fore ? ${E.fore.kneeBack.toFixed(3)} : ${E.hind.hockBack.toFixed(3)});
 vec3 P0 = vec3(0.0, top, zr), K0 = vec3(0.0, knee, kz), F0 = vec3(0.0, 0.0, zr - 0.02);
 vec3 P1 = rx(P0 - piv, pitch) + piv + vec3(0.0, bob - (leg == 2 ? slack.x : leg == 3 ? slack.y : 0.0) * ${Wr.croup.toFixed(3)}, 0.0);
 float L1 = length(K0.yz - P0.yz), L2 = length(F0.yz - K0.yz);
 vec2 a = ik2(P1.yz, vec2(f.y, zr - 0.02 + f.x), L1, L2, !fore);
 float restU = atan(-(K0.z - P0.z), -(K0.y - P0.y)), restL = atan(-(F0.z - K0.z), -(F0.y - K0.y));
 float tu = a.x - restU, tl = a.y - restL;
 if (hoof) {
 float u = goes && s >= beta ? (s - beta) / (1.0 - beta) : 0.0;
 limb(p, n, vec3(0.0, ${E.fore.fetlock}, zr), -tl + (fore ? -1.0 : 0.6) * sin(PI * u) * 0.9 - set.w * (fore ? 0.95 : ${Wr.toe.toFixed(2)}));
 }
 if (low || hoof) limb(p, n, K0, tl - tu);
 limb(p, n, P0, tu);
 p += P1 - P0;
 if (rest > 0.0) p.x += mix(set.y, over, clamp(p.y / top, 0.0, 1.0));
 } else {
 if (b == ${F.hhead}) limb(p, n, vec3(0.0, 1.8, -1.0), nod * 0.6);
 if (rest > 0.0 && b == ${F.hhead} && position.y > 1.9 && part > ${M.hide-.5} && part < ${M.hide+.5}) limb(p, n, vec3(0.0, 1.9, -1.03), 0.5 * rest * smoothstep(0.75, 0.95, sin(uTime * 0.83 + seed * 90.0 + step(0.0, position.x) * 2.1)));
 if (b == ${F.neck} || b == ${F.hhead}) {
 vec3 w0 = vec3(0.0, 1.36, -0.58); float k = b == ${F.hhead} ? 1.0 : mix(1.0, stSmooth(dot(position - w0, vec3(0.0, 1.19, -1.136)) / 0.75), rest);
 limb(p, n, w0, nod * k);
 if (look.y != 0.0) { p = ry(p - w0, look.y * k) + w0; n = ry(n, look.y * k); }
 }
 if (b == ${F.body} && rest > 0.0) p.y -= ${Wr.croup.toFixed(3)} * smoothstep(-0.1, 0.6, position.z) * (slack.x * smoothstep(0.0, 0.2, -position.x) + slack.y * smoothstep(0.0, 0.2, position.x));
 if (b == ${F.tail} && rest > 0.0) { vec3 o = vec3(0.0, 1.36, 0.86); float a = whisk(seed, max(0.0, o.y - position.y), rest); p = rz(p - o, a) + o; n = rz(n, a); }
 if (b == ${F.tail}) limb(p, n, vec3(0.0, 1.36, 0.86), -0.35 * (g > 1.5 && goes ? 1.0 : 0.2) + 0.08 * sin(uTime * 0.8 + seed * 9.0));
 float charge = goes && g > 2.5 && gHome > 0.0 && gFight < 0.5 ? 1.0 : 0.0, ua = 0.3 + charge, fa = 0.9 + charge * 0.4, wa = charge > 0.5 ? -1.4 : -0.1, twist = 0.0;
 if (gFight > 0.0) {
 float c = fract(uTime / (2.3 + 1.5 * hash11(seed * 41.3)) + hash11(seed * 59.9)), up = smoothstep(0.0, 0.3, c) * (1.0 - smoothstep(0.36, 0.46, c)), cut = smoothstep(0.36, 0.46, c) * (1.0 - smoothstep(0.55, 0.85, c));
 vec3 to = U(6, row).z > 7.5 ? vec3(0.95 + 0.4 * cut - 0.3 * up, 1.4 - 1.0 * cut + 0.5 * up, -1.45) : vec3(1.35 + 1.3 * up - 0.3 * cut, 0.8 - 0.55 * cut, -0.35 + 1.3 * up - 1.5 * cut);
 ua = mix(ua, to.x, gFight); fa = mix(fa, to.y, gFight); wa = mix(wa, to.z, gFight); twist = gFight * (0.75 - 0.25 * up + 0.2 * cut);
 }
 vec4 man = rest > 0.0 && b != ${F.body} ? riderAt(seed, rest) : vec4(0.0);
 vec2 after = b == ${F.torso} || b == ${F.head} ? seesOff(at.xz, yaw, seed) * (1.0 - charge) * (1.0 - gFight) : vec2(0.0);
 man.x *= 1.0 - after.y;
 if (U(6, row).z > 7.5) man.z = 0.0;
 ua = mix(ua, 0.05, man.z); fa = mix(fa, 0.62, man.z); wa = mix(wa, 0.34, man.z);
 if (b == ${F.foreArmR}) limb(p, n, vec3(0.22, 1.88, 0.05), fa);
 if (b == ${F.upperArmR} || b == ${F.foreArmR}) limb(p, n, vec3(0.2, 2.15, 0.05), ua);
 if (b == ${F.foreArmL}) limb(p, n, vec3(-0.22, 1.88, 0.05), mix(1.25 + charge * 0.2, 0.45, man.w));
 if (b == ${F.upperArmL} || b == ${F.foreArmL}) limb(p, n, vec3(-0.2, 2.15, 0.05), mix(0.12 + charge * 0.3, 1.0 + 0.12 * sin(uTime * 7.0), man.w));
 if (b == ${F.musket}) {
 vec3 e = vec3(0.22, 1.88, 0.05), sh = vec3(0.2, 2.15, 0.05), t = rx(rx(vec3(0.225, 1.6, 0.03) - e, fa) + e - sh, ua) + sh;
 p = rx(rz(p, -0.15 * man.z), wa) + t; n = rx(rz(n, -0.15 * man.z), wa);
 }
 if (b == ${F.torso} || b == ${F.head} || (b >= ${F.upperArmL} && b <= ${F.musket})) {
 if (twist > 0.0) { vec3 o = vec3(0.0, 0.0, 0.05); float a = b == ${F.head} ? twist * 1.25 : b == ${F.upperArmL} || b == ${F.foreArmL} ? twist * 0.5 : twist; p = ry(p - o, a) + o; n = ry(n, a); }
 if (rest > 0.0) {
 vec3 o = vec3(0.0, 0.0, 0.05); float a = man.x * 0.25;
 if (b == ${F.head}) { limb(p, n, vec3(0.0, 2.2, 0.05), -0.6 * man.y); a = man.x; }
 p = ry(p - o, a) + o; n = ry(n, a);
 }
 if (b == ${F.head} && st.x + st.z + after.y > 0.0) { vec3 o = vec3(0.0, 0.0, 0.05); limb(p, n, vec3(0.0, 2.2, 0.05), -0.4 * st.x - 0.18 * st.z); float a = st.y + (1.0 - st.z) * after.x; p = ry(p - o, a) + o; n = ry(n, a); }
 float bent = -0.16 * charge + man.y - 0.42 * st.x;
 p = rx(p - vec3(0.0, 1.7, 0.05), bent) + vec3(0.0, 1.7, 0.05); n = rx(n, bent);
 }
 p = rx(p - piv, pitch) + piv; n = rx(n, pitch);
 p.y += bob; p.x += over;
 }
 vec3 w = ry(p, yaw) + at;
 vN = ry(n, yaw);
 vW = w;
 vPart = part; vOpen = tint.x; vOwn = b == ${F.head} || (part > ${M.skin-.5} && part < ${M.skin+.5}) ? manOf(seed, part, tint) : hideOf(seed, part, tint);
 vRow = u2.w;
 vNap = b == ${F.torso} || b == ${F.head} || b >= ${F.upperArmL} && b <= ${F.foreArmR} ? vec4(position - vec3(0.0, 0.76, 0.05), float(b)) : vec4(position, float(b));
 vFlash = 0.0;
 vTone = 0.85 + 0.3 * hash11(seed * 31.7);
 vWorn = marks; if (marks.w > 9.5 && b == ${F.head}) vWorn.z = hash11(seed * 73.7);
 fadeOf(aSlot, at);
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,xa=`
${ga}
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
 if (part > ${M.flash-.5} && part < ${M.flash+.5}) {
 vec3 m = vec3(0.0, ${A.axis.toFixed(2)}, ${A.flash.toFixed(2)}), q = (p - m) / vec3(0.35, 0.35, 0.9); float ahead = -q.z, torn = hash11(dot(sign(q.xy), vec2(3.7, 7.9)) + aSlot.z * 90.0);
 q.xy = r2(q.xy, aSlot.z * 40.0) * mix(0.07, 0.24 + 0.3 * torn, ahead);
 p = m + vec3(q.xy, -ahead * (1.0 + 0.7 * torn)) * flash;
 }
 float dir = U(4, row).w > 0.5 ? -1.0 : 1.0, went = (u2.x > 0.5 && u2.x < 3.5 ? u2.y : 0.0) + own;
 bool low = b == ${F.lwheel};
 if (low || b == ${F.wheel}) {
 float r = low ? ${A.low.toFixed(3)} : ${A.wheel.toFixed(3)}, a = ((low ? 0.0 : back) - dir * went) / r;
 vec3 c = vec3(0.0, r, low ? ${ie.toFixed(2)} : 0.0);
 p = rx(p - c, a) + c; n = rx(n, a);
 }
 if (position.z < 4.5) {
 p.z += back;
 } else {
 yaw -= gAim; 
 const float axle = ${ie.toFixed(2)}, track = ${A.track.toFixed(3)};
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
 vOwn = b == ${F.barrel} && part > ${M.metal-.5} && part < ${M.metal+.5} ? vec4(0.62, 0.44, 0.2, 0.75) : vec4(0.0);
 vRow = u2.w;
 vNap = vec4(position, float(b));
 vFlash = flash;
 vTone = 1.0; vWorn = vec4(0.0);
 vFade = 0.0; vFadeMode = 0.0;
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,Sa=`
${ga}
${va}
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
${Vr({...F,belts:M.belts,steel:M.steel},E)}
void outOfRanks(inout vec3 p, inout vec3 n, int b, float seed, float gone, float much) {
 float ph = -gone * 5.4 + seed * 20.0, h = hash11(seed * 7.7);
 bool legL = b == ${F.thighL} || b == ${F.shinL} || b == ${F.footL}, legR = b == ${F.thighR} || b == ${F.shinR} || b == ${F.footR};
 if (legL || legR) {
 float x = legL ? -1.0 : 1.0, s = sin(ph + (legL ? 0.0 : PI)), c = cos(ph + (legL ? 0.0 : PI)), drag = (x > 0.0) == (h > 0.5) ? 0.55 : 1.0;
 if (b != ${F.thighL} && b != ${F.thighR}) limb(p, n, vec3(x * ${N.kneeR[0]}, ${N.kneeR[1]}, 0.0), -(0.22 + 0.55 * drag * max(0.0, c)) * much);
 limb(p, n, vec3(x * ${N.hipR[0]}, ${N.hipR[1]}, 0.0), (0.12 + 0.34 * drag * s) * much);
 p.y -= 0.02 * much;
 return;
 }
 if (b == ${F.musket}) {
 p = vec3(0.25 + p.x, p.y, p.z - 0.46 - 0.16 * sin(ph)); return;
 }
 if (b == ${F.upperArmR} || b == ${F.foreArmR}) {
 if (b == ${F.foreArmR}) limb(p, n, vec3(${N.elbowR[0]}, ${N.elbowR[1]}, 0.0), (1.2 + 0.12 * sin(ph)) * much);
 limb(p, n, vec3(${N.shoulderR[0]}, ${N.shoulderR[1]}, 0.0), (0.42 + 0.25 * sin(ph)) * much);
 } else if (b == ${F.upperArmL} || b == ${F.foreArmL}) {
 if (b == ${F.foreArmL}) { limbZ(p, n, vec3(${N.elbowL[0]}, ${N.elbowL[1]}, 0.0), (0.95 + 0.5 * h) * much); limb(p, n, vec3(${N.elbowL[0]}, ${N.elbowL[1]}, 0.0), 0.75 * much); }
 limb(p, n, vec3(${N.shoulderL[0]}, ${N.shoulderL[1]}, 0.0), 0.12 * much);
 } else if (b == ${F.head}) limb(p, n, vec3(0.0, ${N.neck[1]}, 0.0), -(0.2 + 0.25 * h) * much);
 float lean = (0.36 + 0.24 * h + 0.05 * sin(ph)) * much * (b == ${F.body} ? smoothstep(0.82, 1.06, p.y) : 1.0);
 limb(p, n, vec3(0.0, ${N.waist[1]}, 0.0), -lean); limbZ(p, n, vec3(0.0, ${N.waist[1]}, 0.0), 0.05 * sin(ph) * much);
}
void main() {
 if (worn < -0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } 
 float age = uTime - aBody.w;
 float outOf = 0.0, outTo = 0.0, onFeet = 0.0;
 if (aWho.w < 0.5) { float o = floor(aWho.y * 0.5), a = floor(o / 100.0) * 0.09817477; outOf = 0.1 * (o - 100.0 * floor(o / 100.0)); outTo = atan(-cos(a), sin(a)); }
 if (age < -outOf / ${vr.pace}) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 int b = int(bone + 0.5);
 vec3 n = normal, p = shaven(position, n, tint.y, aWho.z);
 float wax = step(0.21, aWho.w) * step(aWho.w, 0.5);
 if (abs(tint.y - ${D.toFixed(1)}) < 0.1 && !moustached(aWho.z, (aWho.w - 0.22 * wax) * 5.0)) p -= n * 0.05;
 float seed = aWho.z, k = clamp(age / 0.75, 0.0, 1.0);
 float fall = k * k, air = 0.0;
 if (aWho.w > 0.5) {
 if (!downed(p, n, b, part, position, seed, age, aWho.w, mod(aWho.y, 2.0), air)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 if (b == 40 || reinEnd(b, part)) b = ${F.body};
 } else {
 if (outOf > 0.0 && k < 1.0) { onFeet = 1.0 - fall; outOfRanks(p, n, b, seed, -${vr.pace} * min(age, 0.0), onFeet); }
 if (b == ${F.pouch} || b == ${F.charge} || b == ${F.linstock}) { gl_Position = vec4(2.,2.,2.,1.); return; }
 if (b == ${F.rammer}) { p = vec3(-.43+p.x, .045-p.z, p.y-.65); n = vec3(n.x,-n.z,n.y); }
 else if (part > ${M.flash-.5} && part < ${M.flash+.5}) p *= 0.0;
 else if (b == ${F.musket}) {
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
 bool legL = b == ${F.thighL} || b == ${F.shinL} || b == ${F.footL};
 bool legR = b == ${F.thighR} || b == ${F.shinR} || b == ${F.footR};
 bool armL = b == ${F.upperArmL} || b == ${F.foreArmL};
 bool armR = b == ${F.upperArmR} || b == ${F.foreArmR};
 if (legL || legR) {
 float signX = legL ? -1. : 1.;
 float bend = (signX == side ? give : .09)*fall;
 vec3 hip = vec3(signX*${N.hipR[0]}, ${N.hipR[1]},0.);
 vec3 knee = vec3(hip.x, ${N.kneeR[1]},0.);
 if (b == ${F.footL} || b == ${F.footR})
 limbY(p,n,vec3(hip.x,${N.ankleR[1]},0.),signX*(prone ? 1.13 : .56)*fall);
 if (b != ${F.thighL} && b != ${F.thighR}) {
 limb(p,n,knee,prone ? 0. : -1.96*bend);
 limbZ(p,n,knee,-signX*bend*(prone ? 1.65 : .75));
 }
 limb(p,n,hip,prone ? 0. : bend);
 limbZ(p,n,hip,signX*(.07*fall + bend*(prone ? 1.19 : .62)));
 } else if (armL || armR) {
 float signX = armL ? -1. : 1.;
 if (b == ${F.foreArmL} || b == ${F.foreArmR}) {
 vec3 elbow = vec3(signX*${N.elbowR[0]},${N.elbowR[1]},0.);
 limbZ(p,n,elbow,signX*(signX == side ? .82 : -.35)*fall);
 }
 vec3 shoulder = vec3(signX*${N.shoulderR[0]},${N.shoulderR[1]},0.);
 limbZ(p,n,shoulder,signX*(signX == side ? give : .49)*fall);
 } else if (b == ${F.head}) {
 limbY(p,n,vec3(0.,${N.neck[1]},0.),-side*(prone ? 1.19 : .77)*fall);
 }
 float lie = (prone ? -1. : 1.) * 1.5707963 * fall;
 float support = mix(.051,prone ? .12 : .15,smoothstep(.13,.96,p.y));
 if (armL || armR) support = mix(.065,support,smoothstep(.88,1.41,position.y));
 p = rx(p,lie); n = rx(n,lie);
 p.y += support*fall;
 }
 }
 float build = hash11(seed * 23.7);
 p *= aWho.w > .5 ? 0.95 + 0.09 * build : statureOf(-1.0, seed, vec4(1.0), vec4(1.0), false, ${bn(hn.privates).toFixed(3)});
 vec3 w = ry(p, outOf > 0.0 ? mixA(outTo, aBody.z, smoothstep(-0.5, 0.75, age)) : aBody.z);
 vec2 stood = aBody.xy;
 if (age < 0.0) stood += vec2(-sin(outTo), cos(outTo)) * -age * ${vr.pace} + vec2(cos(outTo), sin(outTo)) * 0.09 * sin(age * 1.9 + seed * 40.0) * min(1.0, -age);
 if (air > 0.0) { float o = floor(aWho.y * 0.5), a = floor(o / 100.0) * 0.09817477; w.xz += vec2(cos(a), sin(a)) * (o - 100.0 * floor(o / 100.0)) * 0.1 * air; }
 if (aWho.w > 0.5) w.y += ground(aBody.xy + w.xz) - ground(aBody.xy);
 vec2 xz = stood + w.xz;
 vec2 contact = aWho.w > .5 ? aBody.xy : mix(stood, xz, fall);
 w = vec3(xz.x, ground(contact) + w.y, xz.y);
 vN = ry(n, aBody.z);
 vW = w;
 vPart = part; vOpen = tint.x; vOwn = aWho.w < 0.5 || b == ${F.head} || (part > ${M.skin-.5} && part < ${M.skin+.5}) ? manOf(seed, part, tint) : hideOf(seed, part, tint);
 if (abs(tint.y - ${D.toFixed(1)}) < 0.1) vOwn.rgb = waxed(vOwn.rgb, wax);
 vRow = aWho.x;
 vNap = vec4(position, float(b) + (tint.y > 4.5 ? floor(tint.y + 0.5) * 100.0 : 0.0));
 vFlash = 0.0;
 vTone = 0.82 + 0.15 * hash11(seed * 31.7);
 vWorn = vec4(marksOf(seed, 0.5).xyz, 0.0);
 vFade = 0.0; vFadeMode = 0.0;
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,Ca=`
uniform sampler2D uPalette;
uniform vec4 uRoad;
varying vec4 vWorn;
${Pn}uniform vec3 uSun;
uniform vec3 uSunColour;
uniform vec3 uSky;
uniform vec3 uGround;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
${v}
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
${rr.own}${j(F,M)}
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
 if (vNap.w > ${F.barrel-.5} && vNap.w < ${F.wheel+.5} && vPart > ${M.steel-.5} && vPart < ${M.steel+.5}) base *= 0.55;
 base *= vTone;
 vec3 n = normalize(vN);
${C(F,M)}${In(F,M)}${rr.dye} float sun = max(dot(n, uSun), 0.0);
 vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5);
 float open = 0.3 + 0.7 * vOpen, d = length(vW - uEye);
 vec3 v = (uEye - vW) / max(d, 1e-3), light = uSunColour * sunShadow(vW + vN * 0.08) * sunlit(vW.xz);
 vec3 col = base * (amb * 1.12 * open + light * sun * 0.95 * (0.55 + 0.45 * vOpen) + edgeLight(n, vW) * sunlit(vW.xz));
 float near = 1.0 - smoothstep(45.0, 90.0, d);
 if (near > 0.0) {
 int part = int(vPart + 0.5);
 float h = max(dot(n, normalize(v + uSun)), 0.0), edge = pow(1.0 - max(dot(n, v), 0.0), 4.0);
 bool worsted = part == ${M.epaulettes} && vNap.w < 100.0;
 if (brass > 0.01 || vOwn.w < 0.9 && (part == ${M.steel} || part == ${M.metal} || part == ${M.armour} || worsted)) {
 vec3 r = reflect(-v, n);
 vec3 sky = mix(uGround * 0.4, uSky * (0.85 + 0.6 * max(r.y, 0.0)), smoothstep(-0.12, 0.22, r.y));
 vec3 bright = base * (0.25 * amb + 1.15 * sky) * open + light * (pow(h, 60.0) * (0.35 + base) * 1.4 + 0.25 * sun * base);
 col = mix(col, bright, (worsted ? 0.35 : brass > 0.01 ? 0.85 * brass : part == ${M.steel} && vNap.w > ${F.barrel-.5} && vNap.w < ${F.wheel+.5} ? 0.4 : 0.85) * near); 
 } else {
 bool hide = vOwn.w > 0.5, leather = part == ${M.boots} && !hide;
 col += near * open * (light * (hide ? 0.13 * pow(h, 18.0) : leather ? 0.2 * pow(h, 34.0) : 0.0) + uSky * edge * (hide ? 0.12 : leather ? 0.14 : 0.07));
 col += wet * open * (light * pow(h, 120.0) * 0.9 + uSky * 0.35 * smoothstep(0.35, 0.9, reflect(-v, n).y));
 }
 }
 if (vPart > ${M.flash-.5} && vPart < ${M.flash+.5}) {
#ifdef NAP_GUN
 float along = clamp((${A.flash.toFixed(2)} - vNap.z) / 0.9, 0.0, 1.0), grain = 5.0;
#else
 float along = clamp((vNap.y - 1.42) / 0.16, 0.0, 1.0), grain = 26.0;
#endif
 if (bayer4(gl_FragCoord.xy) > (1.25 - 1.15 * along) * (0.35 + 1.1 * npNoise(vW * grain))) discard;
 col = mix(vec3(1.0, 0.92, 0.72) * 2.0, vec3(1.0, 0.5, 0.16) * 1.5, smoothstep(0.1, 0.8, along));
 }
${rr.glow} col = inAir(col, vW, d);
 gl_FragColor = vec4(col, 1.0);
}`,wa=`
${ga}
attribute vec4 aSlot;
uniform float uSize;
uniform vec4 uFord; 
varying vec2 vUv;
varying vec3 vW;
varying float vRing; 
void main() {
 vec3 at; float yaw; float rank; float own; float walking;
 vRing = -1.0;
 if (!place(aSlot, at, yaw, rank, own, walking)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 float cd = slotCode(aSlot);
 if (cd > 1.5 && cd < 2.5 || cd > 3.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 bool horse = slotKind(aSlot) > 0.5 && slotKind(aSlot) < 2.5;
 float k = horse ? 2.4 : 1.0;
 vec3 p = vec3(position.x * uSize * (horse ? 1.1 : 1.0), 0.0, position.y * uSize * 1.4 * k);
 float deep = uFord.w > 0.5 && distance(at.xz, uFord.xy) < 90.0 ? uFord.z - at.y : 0.0;
 if (deep > 0.06) { p = vec3(position.x, 0.0, position.y) * mix(0.5, 1.25, smoothstep(0.1, 0.8, deep)); at.y = uFord.z + 0.01; vRing = fract(uTime * 0.8 + hash11(aSlot.x * 0.7391 + aSlot.y * 3.17)); }
 vec3 w = ry(p, yaw) + at + vec3(0.0, 0.04, 0.0);
 vUv = position.xy;
 vW = w;
 gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,Ta=`
${ga}
${Hr}
attribute vec4 aBody;
attribute vec4 aWho;
varying vec2 vUv;
varying vec3 vW;
varying float vRing;
void main() {
 vRing = -1.0;
 vec2 p; float age = uTime - aBody.w;
 if (age < 0.35 || !lain(position, aWho, age, p)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
 vec2 xz = aBody.xy + r2(p, aBody.z);
 vUv = position.xy;
 vW = vec3(xz.x, ground(xz) + 0.04, xz.y);
 gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
}`,Ea=`
varying vec2 vUv;
varying vec3 vW;
uniform float uOpacity;
uniform sampler2D uShade;
uniform vec4 uHRect;
uniform float uShadeOn;
uniform vec3 uSky; uniform vec3 uSunColour;
varying float vRing;
void main() {
 float lit = 1.0;
 if (uShadeOn > 0.5) { vec2 size = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / size).r; }
 float r = length(vUv);
 if (vRing > -0.5) {
 float a = atan(vUv.y, vUv.x), crest = 0.0;
 for (int i = 0; i < 2; i++) { float t = fract(vRing + 0.5 * float(i)), e = (r - 0.16 - 0.8 * t) / (0.05 + 0.05 * t); crest += (exp(-e * e) - 0.8 * exp(-(e + 1.7) * (e + 1.7))) * (1.0 - t) * smoothstep(0.0, 0.2, t) * (0.75 + 0.25 * sin(a * 3.0 + vRing * 6.283)); }
 float collar = exp(-pow((r - 0.2) / 0.06, 2.0)) * (0.5 + 0.5 * sin(a * 5.0 + vRing * 12.566)) * (0.6 + 0.4 * sin(a * 11.0 - vRing * 6.283)), up = max(0.0, crest) + 0.7 * collar, down = max(0.0, -crest);
 float cover = min(0.8, 0.62 * up + 0.5 * down) * (1.0 - smoothstep(0.85, 1.0, r));
 gl_FragColor = vec4(mix(vec3(0.05, 0.09, 0.11), uSky * 0.85 + uSunColour * 0.16 * lit, up / (up + down + 0.001)), cover);
 return;
 }
 gl_FragColor = vec4(0.05, 0.05, 0.04, uOpacity * (0.35 + 0.65 * lit) * (1.0 - smoothstep(0.35, 1.0, r)));
}`,Da=`
${ga}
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
}`,Oa=`
uniform sampler2D uPalette;
uniform vec4 uRoad;
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
${v}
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
}`,ka=`
${ga}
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
 if (form > 2.5 && form < 3.5) { w = ceil(alive / 2.0) * min(${ce.pair.toFixed(1)}, ${ce.front.toFixed(1)} / max(1.0, ceil(u4.z / 2.0) - 1.0)) * u1.z / 0.62; dd = ${ce.deep.toFixed(1)}; }
 if (form > 1.5 && form < 2.5) { w = 2.0 * halfSquare(alive, u1); dd = w; }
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
}`,Aa=`
uniform sampler2D uPalette;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround;
${v}
varying vec3 vLocal;
varying vec4 vDims;
varying float vRowId;
varying vec3 vW;
varying vec3 vN;
varying vec3 vNl;
float h1(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
void main() {
 vec4 pc = texelFetch(uPalette, ivec2(${M.coat}, int(vRowId + 0.5)), 0);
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
}`,ja=e=>{let t=parseInt(e.slice(1),16);return[t>>16&255,t>>8&255,t&255]},Ma=class{capacity;group=new t;units=[];poses=[];lines=[];data;tex;crews=(()=>{let{data:e,width:t,height:n}=he(),r=new f(e,t,n,g,d);return r.needsUpdate=!0,r})();noHouses=(()=>{let e=new f(new Float32Array(4),1,1,g,d);return e.needsUpdate=!0,e})();emptyAir;pal;palTex;buckets=new Map;lodOf=[];shown=[];alive=[];around=null;aroundRow=new Float64Array;aroundPerFrame=4;given=[];dist=[];order=[];splitRows=[];fill=new Map;byDistance=(e,t)=>this.dist[e]-this.dist[t]||e-t;materials;fallenMaterial;flagMaterial;spriteGeometry;blobMaterial;lainMaterial;lain;blockMesh;blockRows;dirty=!0;fallen=[];cells=new Map;fallenBuckets=new Map;fallenKey=``;uniforms;drawn={hero:0,near:0,mid:0,far:0,blocks:0,fallen:0};budget={hero:450,near:1600,mid:6e3,far:16e4};drawnStatic={near:0,mid:0,far:0};drawnSplit={hero:0,near:0,mid:0,far:0};hadSplit=!1;sRow=new Int32Array;sNum=new Int32Array;sKind=new Int8Array;sDist=new Float32Array;xz=new Float64Array(2);ways=new be;setWays(e){this.uniforms.uWays.value.dispose(),this.ways=e,this.uniforms.uWays.value=e.texture()}bins=new Uint32Array(Math.ceil(pa*2)+1);constructor(t,a,u=512,m=64){this.capacity=u,this.data=new Float32Array(u*na*4),this.tex=new f(this.data,na,u,g,d),this.tex.needsUpdate=!0,this.pal=new Uint8Array(21*m*4),this.palTex=new f(this.pal,21,m,g,p),this.palTex.needsUpdate=!0,this.uniforms={uUnits:{value:this.tex},uCrew:{value:this.crews},uAround:{value:this.noHouses},uPosts:{value:this.posts.texture},uEach:{value:this.noHouses},uWoods:{value:this.noHouses},uWoodsAt:{value:new i},uWoodsEye:{value:new s},uWays:{value:this.ways.texture()},uHeight:{value:t},uHRect:{value:a},uRise:{value:this.noHouses},uRiseAt:{value:new i},uRiseRow:{value:0},uCurve:{value:0},uTime:{value:0},uRoad:{value:new i(...On.dust)},uFord:{value:new i(0,0,0,0)},uBare:{value:new i(0,0,0,0)},uShade:{value:null},uShadeOn:{value:0},uPalette:{value:this.palTex},uSun:{value:new n(.6,.4,.5).normalize()},uSunColour:{value:new c(1,.93,.82)},uSky:{value:new c(.62,.68,.78)},uGround:{value:new c(.36,.32,.25)},uSkyHour:{value:new c},uGroundHour:{value:new c},uFog:{value:new c(.72,.75,.78)},uFogDensity:{value:22e-5},uEye:{value:new n},uLod:{value:new n},uCuts:{value:new i(0,ua,0,da)},uSize:{value:.55},uCloths:{value:gr()},uAway:{value:new n},uPass:{value:Array.from({length:ui.count},()=>new i)},uPassWay:{value:Array.from({length:ui.count},()=>new n)},uDown:{value:Array.from({length:pi.count},()=>new n(0,0,-1))},uOpacity:{value:.32},uView:{value:new i(800,0,0,0)},...x()},this.emptyAir=this.uniforms.uPool.value;let v=(e,t={})=>new r({defines:t,vertexShader:e,fragmentShader:Ca,uniforms:this.uniforms,side:2});this.materials={foot:v(ya),horse:v(ba,{NAP_HORSE:``}),gun:v(xa,{NAP_GUN:``}),sprite:new r({vertexShader:Da,fragmentShader:Oa,uniforms:this.uniforms,side:2,alphaToCoverage:!0})},this.fallenMaterial=v(Sa,{NAP_HORSE:``}),this.flagMaterial=v(ya,{COLOURS:``}),this.spriteGeometry=new o,this.spriteGeometry.setAttribute(`position`,new _([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3)),this.spriteGeometry.setIndex([0,1,2,0,2,3]),this.blobMaterial=new r({vertexShader:wa,fragmentShader:Ea,uniforms:this.uniforms,transparent:!0,depthWrite:!1}),this.lainMaterial=new r({vertexShader:Ta,fragmentShader:Ea,uniforms:this.uniforms,transparent:!0,depthWrite:!1,side:2}),this.lain=new h(new o,this.lainMaterial),this.lain.geometry.setAttribute(`position`,new _([0,1].flatMap(e=>[-1,-1,e,1,-1,e,1,1,e,-1,1,e]),3)),this.lain.geometry.setIndex([0,2,1,0,3,2,4,6,5,4,7,6]),this.lain.geometry.instanceCount=0,this.lain.frustumCulled=!1,this.lain.renderOrder=-1,this.lain.visible=!1,this.group.add(this.lain);let y=new l(1,1,1),b=new o;b.setAttribute(`position`,y.getAttribute(`position`)),b.setAttribute(`normal`,y.getAttribute(`normal`)),b.setIndex(y.getIndex()),y.dispose(),this.blockRows=new e(new Float32Array(u),1),b.setAttribute(`aRow`,this.blockRows),b.instanceCount=0,this.blockMesh=new h(b,new r({vertexShader:ka,fragmentShader:Aa,uniforms:this.uniforms,side:2})),this.blockMesh.frustumCulled=!1,this.group.add(this.blockMesh)}warmables(){let n=new t,r=(t,r,i)=>{let a=new o;a.setAttribute(`position`,new _([0,0,0,0,0,0,0,0,0],3)),i&&a.setAttribute(`normal`,new _([0,1,0,0,1,0,0,1,0],3));for(let t of r)a.setAttribute(t,new e(new Float32Array(4),4));a.instanceCount=0;let s=new h(a,t);s.frustumCulled=!1,n.add(s)};for(let[e,t]of Object.entries(this.materials))r(t,[`aSlot`],e!==`sprite`);return r(this.blobMaterial,[`aSlot`],!1),r(this.fallenMaterial,[`aBody`,`aWho`],!0),r(this.flagMaterial,[`aSlot`],!0),r(this.lainMaterial,[`aBody`,`aWho`],!1),n}palette(e,t){for(let[n,r]of Object.entries(M)){let i=t[n],a=(e*21+r)*4,o=b[n]??`#6f6b64`;if(i){let[e,t,n]=ja(i);this.pal.set([e,t,n,255],a)}else{let[e,t,n]=ja(o);this.pal.set([e,t,n,128],a)}}this.palTex.needsUpdate=!0}add(e){let t=this.units.length;if(t>=this.capacity)throw Error(`crowd: no room for another unit`);e.colours?.length&&!this.units.some(e=>e.colours?.length)&&(this.uniforms.uCloths.value.dispose(),this.uniforms.uCloths.value=hr()),this.units.push(e),this.lines.push({...e,crewPerGun:e.crewPerGun??8});let n=-1;if(e.kind===`foot`&&e.crewPerGun)for(n=t-1;n>=0&&this.units[n].kind!==`gun`;)n--;return this.gunsOf.push(n),this.poses.push({x:0,z:0,yaw:0,form:`line`,gait:`halt`,odometer:0,alive:1}),this.lodOf.push(3),this.shown.push(!0),this.alive.push(e.men),this.dist.push(0),this.dirty=!0,t}set(e,t){this.poses[e]=t}pose(e){return this.poses[e]}lodFrom=null;take(e){this.uniforms.uBare.value.set(e?.row??0,e?.man??0,e?O[e.what]:0,+!!e)}setFallen(e){this.given=e;let t=this.around,n=this.fallen=t?e.map(e=>{let n=t.lying(e);return n?{...e,...n}:e}):e;this.cells.clear(),n.forEach((e,t)=>{let n=Fa(e.x,e.z),r=this.cells.get(n);r||this.cells.set(n,r=[]),r.push(t)}),this.fallenKey=``}model(e){let t=P(e.cut??I);return e.team?`team:${e.headgear}`:e.kind===`gun`?`gun:${e.calibre??`heavy`}`:e.kind===`horse`?`horse:${e.headgear}:${+!!e.cuirass}:${+!!e.lance}:${t}`:`foot:${e.headgear}:${t}:${+!!e.crewPerGun}${+!!e.pike}`}geometryOf(e,t,n=!1){let r=t===-1?`hero`:t===0?`near`:`far`,i=e.cut??I;return n?T(r,e.headgear,{cut:i}):e.team?w(r,e.headgear):e.kind===`gun`?k(e.calibre??`heavy`,t===1):e.kind===`horse`?Yi(ee(r,e.headgear,{cuirass:e.cuirass,lance:e.lance,cut:i}),r):ae(r,e.headgear,{cut:i,crew:!!e.crewPerGun,pike:e.pike})}bucket(t,n,r,i=!1){let a=n===2?i?`sprite|d`:`sprite`:`${t}|${n}${i?`|d`:``}`,s=this.buckets.get(a);if(s)return s;let c=n===2?`sprite`:r.kind===`gun`?`gun`:r.kind===`horse`?`horse`:`foot`,l=c===`sprite`?this.spriteGeometry.clone():t.startsWith(ea)?$n(t===ea?`mark`:n===-1?`hero`:n===0?`near`:`far`,r.headgear,n===1?I:r.cut??I):this.geometryOf(r,n,t.startsWith(`officer:`)),d=new e(new Float32Array(4096),4);d.setUsage(u),l.setAttribute(`aSlot`,d),l.instanceCount=0;let f=new h(l,t.startsWith(ea)?this.flagMaterial:this.materials[c]);if(f.frustumCulled=!1,this.group.add(f),s={key:a,model:c,lod:n,dyn:i,geometry:l,slots:d,mesh:f},c===`foot`||c===`horse`){let t=new o;t.setAttribute(`position`,new _([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),t.setIndex([0,2,1,0,3,2]);let n=new e(new Float32Array(4096),4);t.setAttribute(`aSlot`,n),t.instanceCount=0;let r=new h(t,this.blobMaterial);r.frustumCulled=!1,r.renderOrder=-1,this.group.add(r),s.blob=r,s.blobSlots=n}return this.buckets.set(a,s),s}fallenBucket(t,n,r){let i=`${t}|${r}`,a=this.fallenBuckets.get(i);if(a)return a;let o=this.geometryOf(n,r),s=new e(new Float32Array(1024),4),c=new e(new Float32Array(1024),4);s.setUsage(u),c.setUsage(u),o.setAttribute(`aBody`,s),o.setAttribute(`aWho`,c),o.instanceCount=0;let l=new h(o,this.fallenMaterial);return l.frustumCulled=!1,this.group.add(l),a={key:i,geometry:o,body:s,who:c,mesh:l},this.fallenBuckets.set(i,a),a}groundAt(e,t){let n=this.uniforms.uHeight.value,r=this.uniforms.uHRect.value,i=n?.image,a=this.uniforms.uCurve.value*(e*e+t*t);if(!i?.data||!i.width)return-a;let o=i.width,s=i.height,c=i.data,l=Math.min(Math.max((e-r.x)/r.z,0),o-1.001),u=Math.min(Math.max((t-r.y)/r.w,0),s-1.001),d=Math.floor(l),f=Math.floor(u),p=l-d,m=u-f,h=f*o+d,g=c[h],_=c[h+1],v=c[h+o],y=c[h+o+1];return(p+m<1?g+(_-g)*p+(v-g)*m:y+(v-y)*(1-p)+(_-y)*(1-m))-a+this.over(e,t)}bank=null;banks(e){this.bank?.dispose(),this.bank=e,this.uniforms.uRise.value=e.texture,this.uniforms.uRiseAt.value.copy(e.at),this.uniforms.uRiseRow.value=e.row}over(e,t){return this.bank?this.bank.over(e,t):0}deckAt=Ki;manAt(e,t,n){this.deckAt=Ki;let r=this.serving(e,t);if(r)return n[0]=r.x,n[1]=r.z,!0;let i=this.units[e],a=this.poses[e],o=this.alive[e];if(a.each){let e=a.each.of.man(a.each.row,t,n);return e!==null&&(e>Ki&&(this.deckAt=e),!0)}let s=this.lines[e],c=Math.fround(t<0?Ba(e,7001+(-1-t)):za(i,e,t)),l=a.colours?.z??0,u=-1-t>=(i.officers??0)?0:ze(i.colours),d=e=>{let n=e===`square`?a.square?.count??o:o;return t<0?pe(e,-1-t,Qi(i),n,s,l):fe(e,t,c,n,s)},f=a.post?this.atPost(e,!1,t,c):d(a.form);if(!f||f.z>5e4)return!1;let p=Math.fround(xe(a.loose??0,a.scatter??0,a.leave,a.last)),{loose:m,scatter:h,leave:g,last:_}=Ce(p),v=this.uniforms.uTime.value,y=(n,r)=>p!==0&&n!==`posts`?Se(n,t<0?0:t,o,c,e,r.x,r.z,m,h,v):La,b=a.way===void 0?void 0:this.ways.lines[a.way],x=y(a.form,f),S=b&&a.on?Ge(b,a.s,i,a.form,t,{x:f.x+x.x,z:f.z+x.z},a.turned):null;S&&!(a.formTo&&(a.blend??0)>0)&&(this.deckAt=S.y);let C=Math.cos(a.yaw),w=Math.sin(a.yaw),T=qe(a.form,a.flip&&t>=0&&!a.post?de(a.form,t,f.x,s):f.x,f.z,o,s,S?0:u,l),ee=C*x.x-w*x.z,E=w*x.x+C*x.z,D=S?ta:this.torn(e,a.form,T,f.z,c),te=T+D.x,O=f.z+D.z,k=a.formTo?a.blend??0:0,A=a.gate&&!a.formTo&&!S?ve(a.gate,a.form,o,s,te,O,c,i.kind===`horse`):null,j=this.around?this.aroundRow[e*2]:0,M=this.around?this.aroundRow[e*2+1]:0,ne=j>0&&!S?this.around.back(j,pt(a.form),te,O):0,N=te+x.x+(A?A.x*A.gone:0),P=O+x.z+ne+(A?A.z*A.gone:0),re=a.bout&&!a.formTo&&!a.gate?ue(a.bout,e,t,!!a.flip,c,N,P,v-(a.volley??0)):null,ie=N+(re?re.x:0),F=P+(re?re.z:0),I=S?S.x:a.x+C*ie-w*F,L=S?S.z:a.z+w*ie+C*F,ae=S?S.yaw:a.yaw;if(k>0){let r=a.postTo?this.atPost(e,!0,t,c):d(a.formTo);if(!r||r.z>5e4)return!1;let p=a.yawTo??a.yaw,m=Math.cos(p),h=Math.sin(p);if(Xi(i)){let e=(Math.floor(t/(a.form===`team`?4:1))-(i.files-1)*.5)*i.fileSpacing,o=a.flip?-e:e,c=a.flipTo?-e:e,l=b&&(a.on||a.onTo)?Pe(b,a.s,i,a.form,t):null,u=l&&a.on?l.yaw:a.yaw,d=l&&!a.on?l.yaw:p,g=M>0&&!(b&&a.onTo)?this.around.back(M,pt(a.formTo),a.flipTo&&t>=0?de(a.formTo,t,r.x,s):r.x,r.z):0,_=l&&a.on?l.x:a.x+C*o-w*ne,v=l&&a.on?l.z:a.z+w*o+C*ne,y=l&&!a.on?l.x:a.x+(a.toX??0)+m*c-h*g,x=l&&!a.on?l.z:a.z+(a.toZ??0)+h*c+m*g,T=k*k*(3-2*k),ee=d-u,E=u+(ee-2*Math.PI*Math.floor((ee+Math.PI)/(2*Math.PI)))*T,D=Math.cos(E),O=Math.sin(E),A=te-o;if(n[0]=_*(1-T)+y*T+D*A-O*f.z,n[1]=v*(1-T)+x*T+O*A+D*f.z,l){let e=a.on?S:Ge(b,a.s,i,a.formTo,t,r),o=a.on?1-T:T,s=Math.cos(l.yaw),c=Math.sin(l.yaw);n[0]+=(e.x-l.x-s*A+c*f.z)*o,n[1]+=(e.z-l.z-c*A-s*f.z)*o}return!0}let g=qe(a.formTo,a.flipTo&&t>=0&&!a.postTo?de(a.formTo,t,r.x,s):r.x,r.z,o,s,b&&a.onTo?0:u,l),_=b&&a.onTo?ta:this.torn(e,a.formTo,g,r.z,c),v=g+_.x,x=r.z+_.z,T=y(a.formTo,r),D=b&&a.onTo?Ge(b,a.s,i,a.formTo,t,{x:r.x+T.x,z:r.z+T.z}):null,O=M>0&&!D?this.around.back(M,pt(a.formTo),v,x):0,A=D?D.x:a.x+(a.toX??0)+m*(v+T.x)-h*(x+T.z+O),j=D?D.z:a.z+(a.toZ??0)+h*(v+T.x)+m*(x+T.z+O),N=Math.hypot(A-I,j-L),P=Math.max(a.span??6,1),re=k*P,ie=z(c*19.3)*Math.min(20,.25*P),F=Math.max(.85,N/Math.max(1,P-ie-4)),R=N<.05?k:Math.min(1,Math.max(0,(re-ie)*F/N));if(N>1.4){let e=Math.atan2(A-I,L-j),t=i.kind===`horse`?Math.min(4,N*.4):.7,n=R*N,r=ae,a=D?D.yaw:p;ae=n<t?Ra(r,e,n/t):N-n<t?Ra(e,a,1-(N-n)/t):e}else ae=Ra(ae,D?D.yaw:p,R);I+=(A-I)*R,L+=(j-L)*R,ee+=(m*T.x-h*T.z-ee)*R,E+=(h*T.x+m*T.z-E)*R}if(a.over&&a.gait===`skirmish`&&!a.formTo){let e=1-xt(c,z,v-a.volley,Math.hypot(a.toX,a.toZ));I+=a.toX*e,L+=a.toZ*e}if(g>0&&t>=0&&k<=0&&a.form===`line`){let n=ye(t,i.ranks,t%i.ranks,e,v,g,_,i.rankSpacing);n&&(I+=C*n.x-w*n.z,L+=w*n.x+C*n.z)}let R=t>=0?this.pressed(e,c,t%i.ranks,v):null;if(R){let e=C*R.x-w*R.z,t=w*R.x+C*R.z;I+=e,L+=t,ee+=e,E+=t}let oe=k<=0&&!S?this.aimed(e,t,I,L,ne):null;return oe&&(I=oe.x,L=oe.z),this.woods&&Wi[a.form]<4.5&&!(S&&S.y>Ki)?this.woods.round(I,L,ae,i.kind===`horse`,n,!1,ee,E):(n[0]=I,n[1]=L),!0}gunsOf=[];serving(e,t,n=this.uniforms.uTime.value){if(t<0||this.gunsOf[e]<0)return null;let r=this.poses[e],i=this.units[e],a=i.crewPerGun,o=t%a;if(r.form!==`crew`||r.formTo||o>=8)return null;let s=Math.floor(t/a),c=(s-(i.files-1)*.5)*i.fileSpacing*(r.flip?-1:1),l=r.aim?r.aim.turn+r.aim.meet*c:0,u=Te(this.gunsOf[e],s),d=n-(r.volley??-1e6),f=De(o,$e(d,r.rounds,u)),p=1-Ne(d,r.rounds,u),m=(z(u*91.7)-.5)*.14,h=(z(u*37.3)-.5)*.13,g=r.yaw+(z(u*13.1)-.5)*.05+l*We(o,f.z),_=Math.cos(r.yaw),v=Math.sin(r.yaw),y=Math.cos(r.yaw+l),b=Math.sin(r.yaw+l),x=Math.cos(g),S=Math.sin(g),{x:C,z:w,face:T}=f;if(p>0){let n=Ee(Math.fround(Ba(e,t)));C+=n.x*p,w+=n.z*p,T+=n.turn*p}return{x:r.x+_*c+y*m-b*h+x*C-S*w,z:r.z+v*c+b*m+y*h+S*C+x*w,yaw:g+T}}aimed(e,t,n,r,i=0){let a=this.poses[e],o=this.units[e],s=a.aim;if(!s||t<0||a.formTo||o.kind!==`gun`||a.form!==`line`)return null;let c=(t-(o.files-1)*.5)*o.fileSpacing*(a.flip?-1:1),l=s.turn+s.meet*c,u=Math.cos(a.yaw),d=Math.sin(a.yaw);return{...Ti(n,r,a.x+u*c-d*i,a.z+d*c+u*i,l),by:l}}emptySaddle(e,t){let n=this.poses[e]?.riderless??0;return n>0&&Fr(this.saddlesOf(e),t,n)}saddled=new Map;saddlesOf(e){let t=this.saddled.get(e);return t||this.saddled.set(e,t=Nr(e,this.units[e].men)),t}woods=null;trodden=null;underTrees(e){this.woods?.dispose();let t=this.woods=new fn(e);e.trodden=this.trodden,this.uniforms.uWoods.value=t.texture,this.uniforms.uWoodsAt.value=t.at,this.uniforms.uWoodsEye.value=t.eye,this.fallenKey=``}byTrunk(e,t,n){return this.woods&&Wi[t]<4.5&&(this.woods.round(n.x,n.z,n.yaw,this.units[e].kind===`horse`,this.xz),n.x=this.xz[0],n.z=this.xz[1]),n}posts=new Be;atPost(e,t,n,r,i=this.uniforms.uTime.value){let a=this.poses[e],o=t?a.postTo:a.post;if(!o)return null;let s=it(o,n),c=a.cycle??0;if(!a.formTo&&a.gait===`skirmish`&&c>1&&(s.kind===Ue.left||s.kind===Ue.right)){let e=i+z(r*4.7)*c,t=Le(e-Math.floor(e/c)*c,c),n=(s.kind===Ue.left?-Me.side:Me.side)*t,a=Me.back*t,o=Math.cos(s.turn),l=Math.sin(s.turn);s.x+=o*n-l*a,s.z+=l*n+o*a}return s}follow(e){this.uniforms.uEach.value=e.texture}built=null;among(e){this.built=e,this.around?.dispose(),this.around=new mt(e),this.uniforms.uAround.value=this.around.texture,this.setFallen(this.given)}pressed(e,t,n,r=this.uniforms.uTime.value){let i=this.poses[e];if(i.gait!==`melee`||i.bout)return null;let a=r-(i.volley??0),o=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)},s=o(a/6)*(1-o((a-65+8)/8)),c=oe(t,n,a);return{x:c.x*s,z:c.z*s}}torn(e,t,n,r,i,a=this.uniforms.uTime.value){let{wood:o,fray:s}=this.poses[e],c=this.units[e],l=o&&Wi[t]<1.5&&o[0]+o[1]>.004?$t(n,r,e,i,o[0],o[1],c.files*c.fileSpacing*.5,c.fileSpacing):ta;if(!s||t!==`line`)return l;let u=a-s.at,d=Kt(Wt(s),n,r,c.fileSpacing,Math.max(c.rankSpacing,.1),u,65),f=qt(u,65);return{x:l.x*f+d.x,z:l.z*f+d.z,turn:l.turn*f+d.turn}}behind(e,t,n,r,i){if(n===`posts`)return 0;let a=this.around?this.aroundRow[e*2+ +!!t]??0:0;return a>0?this.around.back(a,pt(n),r,i):0}roundHouses(e,t,n,r,i,a){let o=this.around,s=e.kind===`horse`?`horse`:e.kind===`gun`?`gun`:`foot`;if(!t||!r||s===`gun`&&n!==`team`)return 0;let c=o.rowOf(t,n,s,i,o.made<(a<ra?3:1)*this.aroundPerFrame,n===`team`?{files:e.files,spacing:e.fileSpacing}:null);return c>0&&(i[3]+=o.most(c)),Math.max(0,c)}update(e,t){this.uniforms.uTime.value=t,this.uniforms.uEye.value.copy(e.position),this.woods?.update(e.position,e.position.y-this.groundAt(e.position.x,e.position.z));let n=this.data,r=this.lodFrom??e.position;this.uniforms.uLod.value.copy(r),this.posts.frame(),this.around&&(this.around.frame(),this.around.made=0,this.aroundRow.length<this.units.length*2&&(this.aroundRow=new Float64Array(this.units.length*2)));for(let e=0;e<this.units.length;e++){let t=this.units[e],i=this.poses[e],a=e*na*4,o=Math.max(0,Math.min(t.men,Math.round(i.alive*t.men)));n[a]=i.x,n[a+1]=i.z,n[a+2]=i.yaw,n[a+3]=i.each?Zi:Wi[i.form],n[a+4]=t.files,n[a+5]=t.ranks,n[a+6]=t.fileSpacing,n[a+7]=t.rankSpacing,n[a+8]=Gi[i.gait],n[a+9]=i.odometer,n[a+10]=i.stride??t.stride,n[a+11]=t.palette,n[a+12]=Wi[i.formTo??i.form],n[a+13]=i.formTo?i.blend??0:0,n[a+14]=o,n[a+15]=i.volley??-1e6,n[a+16]=this.gunsOf[e]<0?t.columnFiles:this.gunsOf[e]+R(i.rounds),n[a+17]=t.crewPerGun??i.files??0,n[a+18]=t.men,n[a+19]=+!!i.free+.4*Math.min(1,Math.max(0,i.fought??0)),n[a+20]=i.yawTo??i.yaw,n[a+21]=i.toX??0,n[a+22]=i.toZ??0,n[a+23]=i.span??6,n[a+24]=i.cycle??0,n[a+25]=Qi(t),n[a+26]=+!!i.flip+(Xi(t)?2:0)+(t.kind===`horse`?4:0)+(t.lance?8:0),n[a+27]=+!!i.flipTo;let s=i.way!==void 0&&(i.on||i.onTo)?this.ways.lines[i.way]:void 0;if(n[a+28]=s?i.way+1:0,n[a+29]=i.s??0,n[a+30]=s?+!!i.on+(i.onTo?2:0)+(s.across?4+.4*(i.turned??0):0):0,n[a+31]=xe(i.loose??0,i.scatter??0,i.leave,i.last),i.fray&&!s&&(n[a+28]=i.fray.at,n[a+29]=Wt(i.fray),n[a+30]=8),i.sits&&!i.formTo&&!i.gate&&!i.bout&&(n[a+21]=i.sits.since,n[a+22]=i.sits.till,n[a+23]=-1),i.bout&&!i.formTo&&!i.gate){let e=i.bout;n[a+20]=e.count,n[a+21]=e.round?-1e3-e.round.ahead:e.clash,n[a+22]=e.turn,n[a+23]=e.face,n[a+27]=-1-(e.round?.r??0)}if(i.square){let e=i.square;i.formTo?(n[a+21]=e.count,n[a+22]=0):(n[a+20]=e.count,n[a+21]=e.from,n[a+22]=e.till,n[a+23]=e.second)}if(i.gate&&!i.formTo){let e=i.gate;n[a+20]=e.off,n[a+21]=e.half,n[a+22]=e.lean,n[a+23]=e.closing?-Math.max(e.t,.001):e.t,n[a+27]=_e(e)}t.colours&&(n[a+34]=He(t.colours),n[a+35]=i.colours?.air??0,n[a+38]=i.colours?.z??0,n[a+39]=i.colours?.v??0),(t.kind===`gun`||t.crewPerGun)&&(n[a+38]=i.aim?.turn??0,n[a+39]=i.aim?.meet??0),t.kind===`foot`&&(n[a+36]=bn(t.height??hn.privates),n[a+37]=t.lip?Tn(t.lip):0),t.kind===`horse`&&(n[a+34]=i.riderless??0,i.riderless&&(n[a+35]=Ir(this.saddlesOf(e))),n[a+36]=Math.max(-1e6,i.stood?.from??1e6),n[a+37]=Math.min(1e6,i.stood?.to??1e6));let c=i.post?[...i.post.box]:Ve(i.form,i.form===`square`?i.square?.count??o:o,this.lines[e]),l=i.post?Je+this.posts.rowOf(i.post):0,u=0,d=r.y-this.groundAt(i.x,i.z);if(this.around&&(this.aroundRow[e*2]=i.post?0:this.roundHouses(t,i.on?void 0:i.rest,i.form,o,c,Math.hypot(r.x-i.x,r.z-i.z))),i.bout&&!i.formTo&&!i.gate&&(c[0]-=4,c[1]+=4,i.bout.clash>0&&(c[2]-=B.gap+B.rows*B.deep*.5+6),c[3]+=B.rows*B.open,i.bout.round&&(c[0]-=i.bout.round.r,c[1]+=i.bout.round.r)),i.over){let e=Math.hypot(i.toX,i.toZ);c[0]-=e,c[1]+=e,c[2]-=e,c[3]+=e}if(i.wood){let e=Math.max(i.wood[0],i.wood[1])*Yt,t=c[3];c[0]-=e,c[1]+=e,c[2]-=e,c[3]+=e+(Xt-Yt)+W.tail*Math.max(0,t)}i.fray&&(c[0]-=Vt,c[1]+=Vt,c[2]-=Bt,c[3]+=Bt);let f=qi(r.x-i.x,r.z-i.z,i.yaw,c);if(i.formTo){let n=i.postTo?i.postTo.box:Ve(i.formTo,i.formTo===`square`?i.square?.count??o:o,this.lines[e]);i.postTo&&(u=Je+this.posts.rowOf(i.postTo)),this.around&&(this.aroundRow[e*2+1]=i.postTo?0:this.roundHouses(t,i.onTo?void 0:i.restTo,i.formTo,o,n,Math.hypot(r.x-i.x,r.z-i.z)));let a=(i.yawTo??i.yaw)-i.yaw,s=a-2*Math.PI*Math.floor((a+Math.PI)/(2*Math.PI));for(let e=1;e<=4;e++){let t=e/4;f=Math.min(f,qi(r.x-i.x-(i.toX??0)*t,r.z-i.z-(i.toZ??0)*t,i.yaw+s*t,c.map((e,r)=>e+(n[r]-e)*t)))}}if(n[a+32]=nn(l||(this.around?this.aroundRow[e*2]:0),i.wood?.[0]??0),n[a+33]=nn(u||(this.around?this.aroundRow[e*2+1]:0),i.wood?.[1]??0),s){i.on&&!i.formTo&&(f=1/0);let e=s.across?c[1]-c[0]:et(t,i.on?i.form:i.formTo,c[3]-c[2]),n=(i.s??0)+(s.across?c[1]:0);s.across&&(d=r.y-Math.max(this.groundAt(i.x,i.z),s.at(i.s??0).y));for(let t=0,i=Math.max(1,Math.ceil(e/10));t<=i;t++){let a=s.at(n-e*t/i);f=Math.min(f,Math.max(0,Math.hypot(r.x-a.x,r.z-a.z)-8))}}i.each&&(n[a+9]=i.each.row,f=o?i.each.of.near(i.each.row,r.x,r.z):1/0),this.dist[e]=Math.hypot(f,d);let p=o>0;p!==this.shown[e]&&(this.shown[e]=p,this.dirty=!0),this.alive[e]=o}let i=this.order;i.length=0;for(let e=0;e<this.units.length;e++)this.shown[e]&&i.push(e);i.sort(this.byDistance);let a=0,o=0;for(let e of i){let t=this.lodOf[e],n=this.dist[e],r=this.units[e],i=r.men,s=r.kind===`gun`?n<sa?0:n<aa?1:n<oa?2:3:n<pa?-2:n<aa?1:n<oa?2:3;s===1&&r.kind!==`gun`&&a+i>this.budget.mid&&(s=2),s===2&&o+i>this.budget.far&&(s=3),s===3&&this.poses[e].each&&(s=2),s===1?a+=i:s===2&&(o+=i),s!==t&&(this.lodOf[e]=s,this.dirty=!0)}this.tex.needsUpdate=!0,this.dirty&&this.refill(),this.split(r),this.drawn.hero=this.drawnSplit.hero,this.drawn.near=this.drawnSplit.near+this.drawnStatic.near,this.drawn.mid=this.drawnSplit.mid+this.drawnStatic.mid,this.drawn.far=this.drawnStatic.far+this.drawnSplit.far,this.gatherFallen(e.position,t),this.tellFallen(e.position,t)}room(t,n){let r=t.slots.array;if(r.length<n*4){let i=r;r=new Float32Array(Math.ceil(n*1.5+16)*4),r.set(i),t.slots=new e(r,4),t.slots.setUsage(u),t.geometry.dispose(),t.geometry.setAttribute(`aSlot`,t.slots),t.blob&&(t.blobSlots=new e(new Float32Array(r.length),4),t.blobSlots.setUsage(u),t.blob.geometry.dispose(),t.blob.geometry.setAttribute(`aSlot`,t.blobSlots))}return r}close(e,t){e.geometry.instanceCount=t,e.slots.needsUpdate=!0,e.blob&&e.blobSlots&&(e.blobSlots.array.set(e.slots.array.subarray(0,t*4)),e.blobSlots.needsUpdate=!0,e.blob.renderOrder=this.uniforms.uFord.value.w>.5?3:-1,e.blob.geometry.instanceCount=e.lod<=0?t:0)}refill(){this.dirty=!1;let e=new Map,t=[],n=new Set;for(let r=0;r<this.units.length;r++){let i=this.units[r],a=this.lodOf[r];if(!this.shown[r]||a===-2)continue;if(i.colours?.length&&a>0){let t=this.bucket(a===1?`${ea}:${i.headgear}`:ea,1,i);n.add(t);let o=e.get(t);o||e.set(t,o=[]),o.push(r)}if(a===3){t.push(r);continue}let o=this.bucket(this.model(i),a,i),s=e.get(o);s||e.set(o,s=[]),s.push(r)}this.drawnStatic.near=0,this.drawnStatic.mid=0,this.drawnStatic.far=0;for(let t of this.buckets.values()){if(t.dyn)continue;let r=e.get(t)??[],i=t.lod===1&&t.model===`foot`,a=this.room(t,r.reduce((e,r)=>e+(n.has(t)?2:this.units[r].men+(i?Qi(this.units[r]):0)),0)),o=0;for(let e of r){let r=this.units[e],s=r.kind===`horse`?1:r.kind===`gun`?2:0;if(n.has(t))r.colours.forEach((t,n)=>{let i=(r.officers??0)+n;a[o*4]=e,a[o*4+1]=-1-i,a[o*4+2]=Ba(e,7001+i),a[o*4+3]=5,o++});else{for(let t=0;t<r.men;t++)a[o*4]=e,a[o*4+1]=t,a[o*4+2]=za(r,e,t),a[o*4+3]=s,o++;if(i)for(let t=0;t<Qi(r);t++){let n=$i(r,t);n!==5&&(a[o*4]=e,a[o*4+1]=-1-t,a[o*4+2]=Ba(e,7001+t),a[o*4+3]=n,o++)}}}this.close(t,o),t.lod===0?this.drawnStatic.near+=o:t.lod===1?this.drawnStatic.mid+=o:this.drawnStatic.far+=o}let r=this.blockRows.array;t.forEach((e,t)=>{r[t]=e}),this.blockRows.needsUpdate=!0,this.blockMesh.geometry.instanceCount=t.length,this.drawn.blocks=t.reduce((e,t)=>e+this.units[t].men,0)}split(e){let t=this.splitRows;t.length=0;for(let e=0;e<this.units.length;e++)this.shown[e]&&this.lodOf[e]===-2&&t.push(e);if(!t.length&&!this.hadSplit)return;this.hadSplit=t.length>0;let n=0;for(let e of t)n+=this.alive[e]+(this.units[e].kind===`foot`?Qi(this.units[e]):0);if(this.sRow.length<n){let e=Math.ceil(n*1.5);this.sRow=new Int32Array(e),this.sNum=new Int32Array(e),this.sKind=new Int8Array(e),this.sDist=new Float32Array(e)}let r=this.xz,i=this.bins;i.fill(0);let a=0;for(let n of t){let t=this.units[n],o=+(t.kind===`horse`),s=this.alive[n],c=t.kind===`foot`?Qi(t):0;for(let l=-c;l<s;l++){let s=l<0?-1-(c+l):l;if(!this.manAt(n,s,r))continue;let u=Math.hypot(r[0]-e.x,Math.max(this.groundAt(r[0],r[1]),this.deckAt)-e.y,r[1]-e.z);this.sRow[a]=n,this.sNum[a]=s,this.sKind[a]=s<0?$i(t,-1-s):o,this.sDist[a]=u;let d=Math.floor(u*2);d<i.length&&i[d]++,a++}}let o=Math.min(this.budget.hero,Math.round(this.budget.near*.3)),s=0,c=0;for(let e=0;e<i.length;e++){let t=(e+1)/2;if(t>ca||s+i[e]>o)break;s+=i[e],c=t}c<7&&(c=0);let l=0,u=c;for(let e=Math.floor(c*2);e<i.length;e++){let t=(e+1)/2;if(t>la||l+i[e]>this.budget.near)break;l+=i[e],u=t}let d=u;u-c<17&&(u=c);let f=1/0;if(a>this.budget.mid){let e=0;for(let t=0;t<i.length;t++)if(e+=i[t],e>this.budget.mid){f=t/2;break}f=Math.min(f,pa),u=Math.min(u,f)-da-fa,u<c+16+1&&(u=c)}let p=da;if(c===0&&u===0&&l>0){p=1;let e=Math.min(d,f)-fa-p;e>2*p&&(u=Math.min(6,e))}this.uniforms.uCuts.value.set(c,ua,u,p);let m=c-ua-fa,h=c+ua+fa,g=u-p-fa,_=u+p+fa,v=this.fill;for(let e of this.buckets.values())e.dyn&&v.set(e,0);let y=(e,t,n)=>{let r=v.get(e)??0,i=this.room(e,r+1),a=this.sRow[t],o=this.sNum[t];i[r*4]=a,i[r*4+1]=o,i[r*4+2]=o<0?Ba(a,7001+(-1-o)):za(this.units[a],a,o),i[r*4+3]=this.sKind[t]+10*n,v.set(e,r+1)},b=(e,t,n)=>{let r=this.units[e];return t===5?this.bucket(n<1?`${ea}:${r.headgear}:${P(r.cut??I)}`:`${ea}:${r.headgear}`,n,r,!0):t===3&&n<1?this.bucket(`officer:${r.headgear}:${P(r.cut??I)}`,n,r,!0):this.bucket(this.model(r),n,r,!0)};for(let e=0;e<a;e++){let t=this.sRow[e],n=this.sKind[e],r=this.sDist[e];c>0&&r<m?y(b(t,n,-1),e,0):c>0&&r<=h?(y(b(t,n,-1),e,1),y(b(t,n,0),e,u>c?2:0)):u>c&&r<g?y(b(t,n,0),e,0):u>c&&r<=_&&(p===da||r<d)?(y(b(t,n,0),e,3),y(b(t,n,1),e,4)):y(r<f||n>=3?b(t,n,1):this.bucket(`sprite`,2,this.units[t],!0),e,0)}this.drawnSplit.hero=0,this.drawnSplit.near=0,this.drawnSplit.mid=0,this.drawnSplit.far=0;for(let[e,t]of v)this.close(e,t),e.lod===-1?this.drawnSplit.hero+=t:e.lod===0?this.drawnSplit.near+=t:e.lod===1?this.drawnSplit.mid+=t:this.drawnSplit.far+=t}near=[];tellFallen(e,t){let n=[];for(let r of this.near)if(r.t<=t&&r.t>t-mi){let t=Math.hypot(r.x-e.x,r.z-e.z);t<pi.reach&&n.push({f:r,d:t})}n.sort((e,t)=>e.d-t.d||e.f.t-t.f.t),this.uniforms.uDown.value.forEach((e,t)=>{let r=n[t];r?e.set(r.f.x,r.f.z,r.f.t):e.z=-1})}gatherFallen(t,n){if(!this.fallen.length){this.near=[];return}let r=Math.floor(n/30),i=`${Math.round(t.x/12)},${Math.round(t.z/12)},${r}`;if(i===this.fallenKey)return;this.fallenKey=i;let a=new Map,o=(r+1)*30,s=ma,c=Math.floor((t.x-s)/Na),l=Math.floor((t.x+s)/Na),d=Math.floor((t.z-s)/Na),f=Math.floor((t.z+s)/Na),p=0;for(let e=c;e<=l;e++)for(let n=d;n<=f;n++)for(let r of this.cells.get(Pa(e,n))??[]){let e=this.fallen[r];if(e.t>o+(e.from?12:0))continue;let n=Math.hypot(e.x-t.x,e.z-t.z);if(n>s)continue;let i=this.units[e.row],c=n<ia?0:1,l=`${this.model(i)}|${c}`,u=a.get(l);u||a.set(l,u={spec:i,lod:c,items:[]}),this.woods?(this.woods.round(e.x,e.z,e.yaw,i.kind===`horse`,this.xz,!0),u.items.push(this.xz[0]===e.x&&this.xz[1]===e.z?e:{...e,x:this.xz[0],z:this.xz[1]})):u.items.push(e),p++}for(let e of this.fallenBuckets.values())e.geometry.instanceCount=0;for(let[t,n]of a){let r=this.fallenBucket(t.slice(0,t.lastIndexOf(`|`)),n.spec,n.lod);if(r.body.array.length<n.items.length*4){let t=Math.ceil(n.items.length*1.5)*4;r.body=new e(new Float32Array(t),4),r.who=new e(new Float32Array(t),4),r.body.setUsage(u),r.who.setUsage(u),r.geometry.dispose(),r.geometry.setAttribute(`aBody`,r.body),r.geometry.setAttribute(`aWho`,r.who)}let i=r.body.array,a=r.who.array;n.items.forEach((e,t)=>{i.set([e.x,e.z,e.yaw,e.t],t*4),a.set([this.units[e.row].palette,(e.variant&1)+2*(e.from??0),e.seed,n.spec.kind===`horse`?e.alone?2:1:(e=>e?e.share*.2+(e.waxed?.22:0):0)(this.units[e.row].lip)],t*4)}),r.body.needsUpdate=!0,r.who.needsUpdate=!0,r.geometry.instanceCount=n.items.length}this.drawn.fallen=p;let m=[...a.values()].filter(e=>e.lod===0).flatMap(e=>e.items),h=this.lain.geometry;if(this.near=m,this.lain.visible=m.length>0,(h.getAttribute(`aBody`)?.count??0)<m.length){let t=Math.ceil(m.length*1.5);h.dispose();for(let n of[`aBody`,`aWho`]){let r=new e(new Float32Array(t*4),4);r.setUsage(u),h.setAttribute(n,r)}}let g=0;for(let e of this.fallenBuckets.values()){let t=e.geometry.instanceCount;if(t&&e.key.endsWith(`|0`)){for(let n of[`aBody`,`aWho`])h.getAttribute(n).array.set((n===`aBody`?e.body:e.who).array.subarray(0,t*4),g*4);g+=t}}if(h.instanceCount=g,g)for(let e of[`aBody`,`aWho`])h.getAttribute(e).needsUpdate=!0}terrain(e,t){this.uniforms.uShade.value=e,this.uniforms.uShadeOn.value=+!!e,this.uniforms.uCurve.value=t}light(e,t,n,r,i){this.uniforms.uSun.value.copy(e).normalize();let a=Math.min(1,Math.max(0,(-.03-this.uniforms.uSun.value.y)/.2)),o=a*a*(3-2*a),s=this.uniforms.uSky.value,c=this.uniforms.uGround.value;s.copy(t),s.r*=1+1.75*o,s.g*=1+1.85*o,s.b*=1+1.15*o,c.copy(n),c.r*=1+1.75*o,c.g*=1+1.85*o,c.b*=1+1.15*o,this.uniforms.uSkyHour.value.copy(s),this.uniforms.uGroundHour.value.copy(c),this.uniforms.uFog.value.copy(r),this.uniforms.uFogDensity.value=i}own(e){this.owned.push(e),this.group.add(e.mesh)}owned=[];dispose(){for(let e of this.owned)e.dispose();this.bank?.dispose();for(let e of this.buckets.values())e.geometry.dispose(),e.blob?.geometry.dispose();for(let e of this.fallenBuckets.values())e.geometry.dispose();this.posts.dispose(),this.around?.dispose(),this.woods?.dispose(),this.noHouses.dispose(),this.crews.dispose();for(let e of Object.values(this.materials))e.dispose();this.fallenMaterial.dispose(),this.flagMaterial.dispose(),this.uniforms.uCloths.value.dispose(),this.lainMaterial.dispose(),this.lain.geometry.dispose(),this.blobMaterial.dispose(),this.blockMesh.geometry.dispose(),this.spriteGeometry.dispose(),this.blockMesh.material.dispose(),this.tex.dispose(),this.palTex.dispose(),this.emptyAir.dispose(),this.uniforms.uWays.value.dispose()}},Na=64,Pa=(e,t)=>(e+4096)*8192+(t+4096),Fa=(e,t)=>Pa(Math.floor(e/Na),Math.floor(t/Na)),Ia=e=>e-Math.floor(e),La={x:0,z:0},Ra=(e,t,n)=>{let r=t-e;return e+(r-2*Math.PI*Math.floor((r+Math.PI)/(2*Math.PI)))*n},za=(e,t,n)=>e.kind===`gun`?Te(t,n):Ba(t,n),Ba=(e,t)=>Ia(Math.sin((e*7919+t*104729)*1e-4)*43758.5453),Va=`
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
}`,Ha=`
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
${S}
void main() {
 vec4 b = puffBody(vUv, vSeed, vAge * 0.5, vAge * 1.6 * (vSeed - 0.5), vAge * 2.4);
 float a = min(0.96, vAlpha * 1.35) * b.w * smoothstep(0.0, 1.0, vFoot + (b.w - 0.5) * 0.9);
 if (a < 0.01) discard;
 vec3 sky = uSky * 0.72 + vec3(0.12);
 vec3 col = puffLight(vec3(0.95, 0.945, 0.93), b, vSunV, uSunColour * 0.85, sky, sky * 0.78);
 float d = length(vW - uEye);
 col = mix(col, uFog, clamp(1.0 - exp(-uFogDensity * uFogDensity * d * d), 0.0, 1.0));
 gl_FragColor = vec4(col, a);
}`,Ua=class{max;mesh;origin;puff;dir;geometry=new o;shown=``;uniforms;constructor(t,n=8e3){this.max=n;let i=this.geometry;i.setAttribute(`position`,new _([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),i.setIndex([0,1,2,0,2,3]),this.origin=new e(new Float32Array(n*4),4),this.puff=new e(new Float32Array(n*4),4),this.dir=new e(new Float32Array(n*2),2),i.setAttribute(`aOrigin`,this.origin),i.setAttribute(`aPuff`,this.puff),i.setAttribute(`aDir`,this.dir),i.instanceCount=0,this.uniforms={uTime:t.uTime,uSun:t.uSun,uSunColour:t.uSunColour,uSky:t.uSky,uFog:t.uFog,uFogDensity:t.uFogDensity,uEye:t.uEye,uPuffs:{value:y()},uWind:{value:new s(0,0)}},this.mesh=new h(i,new r({vertexShader:Va,fragmentShader:Ha,uniforms:this.uniforms,transparent:!0,depthWrite:!1})),this.mesh.name=`Пороховой дым`,this.mesh.frustumCulled=!1,this.mesh.renderOrder=5}update(e,t){let n=t.filter(t=>e>=t.t&&e-t.t<=t.life),r=n.map(e=>e.t.toFixed(2)+e.x.toFixed(0)).join(`|`);if(r===this.shown)return;this.shown=r;let i=this.origin.array,a=this.puff.array,o=this.dir.array,s=0;for(let e of n){let t=Math.sin(e.yaw),n=-Math.cos(e.yaw),r=Math.cos(e.yaw),c=Math.sin(e.yaw);for(let l=0;l<e.count&&s<this.max;l++,s++){let u=e.count>1?(l/(e.count-1)-.5)*e.width:0,d=Math.sin(e.t*12.9898+l*78.233+e.x)*43758.5453%1;i.set([e.x+r*u+t*1.5,e.y,e.z+c*u+n*1.5,e.t+Math.abs(d)*.4],s*4),a.set([Math.abs(d)*97,e.size,e.life,e.push],s*4),o.set([t,n],s*2)}}this.geometry.instanceCount=s,this.origin.needsUpdate=!0,this.puff.needsUpdate=!0,this.dir.needsUpdate=!0}dispose(){this.geometry.dispose(),this.mesh.material.dispose(),y().dispose()}};export{Zt as A,_t as B,kn as C,gn as D,hn as E,Ct as F,bt as H,Ft as I,Rt as L,Ht as M,Ut as N,yn as O,qt as P,gt as R,jn as S,En as T,vt as V,vr as _,Ei as a,Ln as b,Ci as c,hi as d,jr as f,Or as g,Nr as h,Ii as i,$t as j,Qt as k,di as l,Pr as m,Ma as n,bi as o,Rr as p,Ba as r,wi as s,Ua as t,ui as u,Gn as v,wn as w,Mn as x,Rn as y,xt as z};
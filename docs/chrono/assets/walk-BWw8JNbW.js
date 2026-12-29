import{Kt as e,cn as t,rt as n}from"./index-BRC_aRwa.js";import{l as r,o as i,t as a}from"./geometry-Dg1I6WgN.js";var o=[.03,.075,.11,.06,.05,.12],s=[.01,.034,.05,.024,.03,0],c=[.002,.007,.009,.005,.01,0],l=[.14,.34,.3,.26,.32,.3],u=[.0145,.0175,.0195,.0225,.0285,0,.034,.05],d=[.84,.86,.66,.56,.92,1],f=[.52,1.24],p=[.78,1.26],m={tall:6.5,whole:100,gone:134,cells:236},h=Math.PI*2,g=e=>e-Math.floor(e);function _(e){let t=Math.min(5,Math.floor(e)),n=g(e),r=g(n*97.3)*h,i=g(n*41.9),a=r+(g(n*59.1)-.5)*4,l=g(n*23.3),u=o[t]*i*i,m=s[t]*l;return{leanX:Math.cos(r)*u,leanZ:Math.sin(r)*u,bowX:Math.cos(a)*m,bowZ:Math.sin(a)*m,crook:c[t]*g(n*67.7),phase:n*h,stout:(f[0]+(f[1]-f[0])*g(n*13.7))*d[t],broad:(p[0]+(p[1]-p[0])*g(n*31.1))*(t===3?.72:1)}}var v=e=>Number.isInteger(e)?e.toFixed(1):String(e),y=e=>e.slice(0,5).reduceRight((e,t,n)=>`kind < ${n}.5 ? ${v(t)} : ${e}`,v(e[5])),b=`
vec2 leanOf(float kind, float s) { float a = fract(s * 97.3) * 6.2831853, u = fract(s * 41.9); return vec2(cos(a), sin(a)) * (${y(o)}) * u * u; }
float stoutOf(float kind, float s) { return (${v(f[0])} + ${v(Number((f[1]-f[0]).toFixed(4)))} * fract(s * 13.7)) * (${y(d)}); }
float girthOf(float kind, float H) { return kind < 4.5 ? (kind > 3.5 && H < 9.0 ? ${v(u[6])} : ${y(u.slice(0,5).concat(0))}) : H > 5.3 ? ${v(u[7])} : 0.0; }
float broadOf(float s) { return ${v(p[0])} + ${v(Number((p[1]-p[0]).toFixed(4)))} * fract(s * 31.1); }
float lowStands(float d) { return 1.0 - smoothstep(${v(m.whole)}, ${v(m.gone)}, d); }
`,x=`${b}
vec2 trunkOff(float kind, float s, float y) {
 float b = fract(s * 97.3) * 6.2831853 + (fract(s * 59.1) - 0.5) * 4.0, bow = (${y(s)}) * fract(s * 23.3) * 6.75 * y * y * (1.0 - y);
 float c = (${y(c)}) * fract(s * 67.7) * min(1.0, y * 5.0), ph = s * 6.2831853;
 return leanOf(kind, s) * y + vec2(cos(b), sin(b)) * bow + c * vec2(sin(y * 11.0 + ph), sin(y * 8.0 + ph * 1.7));
}
vec3 ownShape(vec3 p, float kind, float s, float r0, float H) {
 float r = length(p.xz), stout = stoutOf(kind, s), out_ = smoothstep(r0 * 1.1, r0 * 2.6 + 0.012, r);
 float th = atan(p.z, p.x), to = fract(s * 17.9) * 6.2831853, y = max(p.y, 0.0);
 float broad = broadOf(s) * (kind > 2.5 && kind < 3.5 ? 0.72 : 1.0) * (1.0 + (${y(l)}) * fract(s * 37.7) * cos(th - to));
 broad *= 1.0 - (kind < 1.5 ? 0.0 : kind < 3.5 ? 0.62 : 0.2) * smoothstep(0.72, 1.0, y);
 float foot = 1.0 + (0.34 + 0.16 * cos(th * 3.0 + s * 40.0) + 0.1 * cos(th * 5.0 + s * 90.0)) * exp(-max(p.y, 0.0) * H * 2.6);
 p.xz *= mix(stout * foot, broad, out_);
 p.y = p.y > 0.0 ? pow(p.y, 0.9 + 0.22 * fract(s * 47.1)) : p.y;
 if (fract(s * 77.7) > 0.5) p.x = -p.x;
 float a = fract(s * 71.3) * 6.2831853 + (fract(s * 53.9) - 0.5) * 2.2 * y, c = cos(a), n = sin(a);
 p.xz = mat2(c, n, -n, c) * p.xz;
 return p;
}
vec3 ownTurn(vec3 q, float s, float y) {
 if (fract(s * 77.7) > 0.5) q.x = -q.x;
 float a = fract(s * 71.3) * 6.2831853 + (fract(s * 53.9) - 0.5) * 2.2 * max(y, 0.0), c = cos(a), n = sin(a);
 q.xz = mat2(c, n, -n, c) * q.xz; return q;
}
`,S=(e,t)=>{let n=Math.imul(e^2654435769,2246822507)^Math.imul(t+2135587861|0,3266489909);return n=Math.imul(n^n>>>15,739982445),n=Math.imul(n^n>>>12,695872825),((n^n>>>15)>>>0)/4294967296},C=.95,w=.24,T=34,E=.46,D=[];function ee(e,t,n,r){D.length=0;let i=Math.floor((e-n/2)/T)-1,a=Math.floor((e+n/2)/T)+1,o=Math.floor((t-r/2)/T)-1,s=Math.floor((t+r/2)/T)+1;for(let e=i;e<=a;e++)for(let t=o;t<=s;t++)D.push((e+S(e,t*4+1))*T,(t+S(e,t*4+2))*T,S(e,t*4+3))}function O(e,t){let n=1/0,r=0;for(let i=0;i<D.length;i+=3){let a=D[i]-e,o=D[i+1]-t,s=a*a+o*o;s<n&&(n=s,r=D[i+2])}return r}function k(e,t,n,r,i,a,o=[]){t&&ee(n,r,i,a);let s=n-i*E,c=n+i*E,l=r-a*E,u=r+a*E;for(let i=0;i<t;i++){let t=n,a=r,d=-1,f=-1;for(let n=0;n<5;n++){let r=i*40+n*4,p=S(e,r),m=S(e,r+1),g=S(e,r+2),_=s+p*(c-s),v=l+m*(u-l),y=-1;if(i&&g<w){y=Math.floor(g/w*i);let e=p*h,t=C+2.3*m*m,n=o[y];_=Math.min(c,Math.max(s,n.x+Math.cos(e)*t)),v=Math.min(u,Math.max(l,n.z+Math.sin(e)*t))}let b=1/0;for(let e=0;e<i;e++){let t=o[e].x-_,n=o[e].z-v,r=t*t+n*n;r<b&&(b=r)}if(b>f&&(f=b,t=_,a=v,d=y),b>=C*C)break}let p=S(e,i*40+30),m=d>=0&&p<.7?o[d].lot:p<.62?O(t,a):S(e,i*40+31),g=o[i];g?(g.x=t,g.z=a,g.lot=m):o.push({x:t,z:a,lot:m})}return o}function A(e,t,n,r,i,a){let o=.5+.3*Math.sin(n*.031+1.7*Math.sin(r*.019))+.2*Math.sin(r*.043+n*.011),s=Math.round(t*Math.max(0,1.5*(o-.25))),c=(e,t)=>Math.max(-.5,Math.min(.5,(e-.5)*.8+(t-.5)*.34));return Array.from({length:s},(t,o)=>{let s=5e3+o*8,l=9e3+Math.floor(o/3)*2,u=S(e,s),d=S(e,s+1),f=n+c(S(e,l),S(e,s+2))*i,p=r+c(S(e,l+1),S(e,s+3))*a;return u<.44?{x:f,z:p,kind:0,height:.9+4.6*d*d}:u<.84?{x:f,z:p,kind:5,height:.9+1.7*d}:{x:f,z:p,kind:u<.94?2:3,height:2.6+(m.tall-2.6)*d}})}var j=40,M=.22,N=[3.5,10.5],P=.14,F=[];function I(e,t,n,r){F.length=0;let i=Math.floor((e-n/2)/j)-1,a=Math.floor((e+n/2)/j)+1,o=Math.floor((t-r/2)/j)-1,s=Math.floor((t+r/2)/j)+1;for(let e=i;e<=a;e++)for(let t=o;t<=s;t++)S(e,t*5+1)>=M&&F.push((e+.08+.84*S(e,t*5+2))*j,(t+.08+.84*S(e,t*5+3))*j,N[0]+(N[1]-N[0])*S(e,t*5+4)**1.4,S(e,t*5+5)*Math.PI)}function L(e,t,n,r){let i=2e4+t*4,a=1/0,o=-1;for(let e=0;e<F.length;e+=4){let t=F[e]-n,i=F[e+1]-r,s=t*t+i*i;s<a&&(a=s,o=e)}if(o<0||S(e,i)<P)return{x:n,z:r,out:.7};let s=Math.sqrt(S(e,i+1)),c=S(e,i+2)*h,l=F[o+2]*s,u=Math.cos(c)*l*1.4,d=Math.sin(c)*l*.72,f=Math.cos(F[o+3]),p=Math.sin(F[o+3]);return{x:F[o]+u*f-d*p,z:F[o+1]+u*p+d*f,out:s}}var R=(e,t)=>(2.4+2.8*t)*(1.06-.56*e.out*e.out);function z(e,t,n,r,i,a,o){let s=[],c=t<4?0:1+ +(S(e,3e4)<.42)+ +(S(e,30001)<.4);for(let l=0;l<c;l++){let c=30010+l*40,u=l===0&&S(e,c)<.42,d=S(e,c+1),f=S(e,c+2),p=u?S(e,c+3)<.55?0:1:2,m=d<.45?0:d<.6?1:2,h=[.17,.2,.13][m]*(.75+.6*S(e,c+4)),g=u?5.5+8.5*S(e,c+5):0,_=-1,v=r,y=i,b=0;for(let s=0;s<7;s++){let l=Math.PI/2+(S(e,c+8+s*3)-.5)*(p===0?1.3:4.4),u=r+(S(e,c+9+s*3)-.5)*a*.86,d=i+(S(e,c+10+s*3)-.5)*o*.86,f=Math.sin(l),m=-Math.cos(l),h=9;for(let e=0;e<t;e++){let t=n[e].x-u,r=n[e].z-d,i=Math.min(g,Math.max(0,t*f+r*m));h=Math.min(h,Math.hypot(t-f*i,r-m*i))}h>_&&(_=h,v=u,y=d,b=l)}_>(u?.55:.8)&&s.push({x:v,z:y,yaw:b,long:g,r:h,kind:m,what:p,old:f,lot:S(e,c+6)})}return s}function B(e,t){let n=t.to,r=Math.hypot(n.x-t.x,n.z-t.z)||1,i=(n.x-t.x)/r,a=(n.z-t.z)/r,o=(t,n)=>{let r=0;for(;r<120&&(e.waterAt?.(t.x+i*n*r,t.z+a*n*r)??0)>.36;)r+=3;return{x:t.x+i*n*r,z:t.z+a*n*r}},s=o(t,-1),c=o(n,1),l=Math.hypot(c.x-s.x,c.z-s.z),u=Math.max(e.heightAt(s.x,s.z),e.heightAt(c.x,c.z))+(l<45?.7:1.5),d=(t,n)=>{let r=Math.min(40,Math.max(8,(u-e.heightAt(t.x,t.z))*7));return{x:t.x+i*n*r,z:t.z+a*n*r}};return{a:s,b:c,fa:d(s,-1),fb:d(c,1),top:u,half:t.w/2,len:l,ux:i,uz:a}}var V=-1e4,H=3.7,U=e=>e-2*Math.PI*Math.floor((e+Math.PI)/(2*Math.PI)),W=(e,t)=>Math.atan2(t.x-e.x,-(t.z-e.z)),G=class{p=[];length;constructor(e){let t=e.filter((t,n)=>n===0||Math.hypot(t.x-e[n-1].x,t.z-e[n-1].z)>.5),n=(e,t,n,r,i)=>{let a=this.p.at(-1);this.p.push({x:e,z:t,s:a?a.s+Math.hypot(e-a.x,t-a.z):0,y:n,yaw:a?a.yaw+U(r-a.yaw):r,narrow:i})};for(t.forEach((e,r)=>{let i=t[r-1],a=t[r+1],o=e.y??V,s=e.narrow??1;if(!i||!a){n(e.x,e.z,o,i?W(i,e):a?W(e,a):0,s);return}let c=W(i,e),l=W(e,a),u=U(l-c);if(Math.abs(u)<.05||e.y!==void 0){n(e.x,e.z,o,c+u/2,s);return}let d=Math.hypot(e.x-i.x,e.z-i.z),f=Math.hypot(a.x-e.x,a.z-e.z),p=Math.min((s<.7?2.5:e.narrow===void 0?14:5)*Math.tan(Math.min(Math.abs(u),2.6)/2),d*.45,f*.45);if(s<1&&Math.abs(u)<.35){n(e.x,e.z,o,c+u/2,s);return}let m={x:e.x+(i.x-e.x)*p/d,z:e.z+(i.z-e.z)*p/d},h={x:e.x+(a.x-e.x)*p/f,z:e.z+(a.z-e.z)*p/f};n(m.x,m.z,o,c,s),n((m.x+2*e.x+h.x)/4,(m.z+2*e.z+h.z)/4,o,c+u/2,s),n(h.x,h.z,o,l,s)});this.p.length>128;){let e=-1,t=1/0;for(let n=1;n<this.p.length-1;n++){let r=this.p[n],i=r.y>-9e3?1/0:Math.abs(this.p[n+1].yaw-this.p[n-1].yaw)+ +(r.narrow<1);i<t&&(t=i,e=n)}this.p.splice(e,1),this.p.forEach((e,t)=>{let n=this.p[t-1];n&&(e.s=n.s+Math.hypot(e.x-n.x,e.z-n.z))})}this.length=this.p.at(-1)?.s??0}at(e){let t=this.p,n=0,r=t.length;for(;r-n>1;){let i=n+r>>1;t[i].s<=e?n=i:r=i}let i=t[n],a=t[n+1];if(e<0||!a){let t=e-i.s;return{x:i.x+Math.sin(i.yaw)*t,z:i.z-Math.cos(i.yaw)*t,yaw:i.yaw,y:V,narrow:i.narrow}}let o=(e-i.s)/(a.s-i.s),s=(e,t)=>e+(t-e)*o;return{x:s(i.x,a.x),z:s(i.z,a.z),yaw:s(i.yaw,a.yaw),y:i.y>-9e3&&a.y>-9e3?s(i.y,a.y):V,narrow:s(i.narrow,a.narrow)}}},K=class{lines=[];add(e){return this.lines.push(e),this.lines.length-1}texture(){let r=Math.max(1,this.lines.length)*2,i=new Float32Array(128*r*4);this.lines.forEach((e,t)=>{for(let n=0;n<128;n++){let r=e.p[n],a=(t*2*128+n)*4,o=a+512;r?(i.set([r.x,r.z,r.s,r.y],a),i.set([r.yaw,r.narrow,0,0],o)):i.set([0,0,1e9,V],a)}});let a=new n(i,128,r,t,e);return a.needsUpdate=!0,a}},q=`
uniform sampler2D uWays;
vec4 wayAt(float way, float s, out float y) {
 int r = int(way + 0.5) * 2, lo = 0, hi = 127;
 for (int k = 0; k < 7; k++) { int m = (lo + hi) / 2; if (texelFetch(uWays, ivec2(m, r), 0).z <= s) lo = m; else hi = m; }
 vec4 a = texelFetch(uWays, ivec2(lo, r), 0), b = texelFetch(uWays, ivec2(lo + 1, r), 0);
 vec2 ha = texelFetch(uWays, ivec2(lo, r + 1), 0).xy;
 y = ${V.toFixed(1)};
 if (s < 0.0 || b.z > 1e8) return vec4(a.xy + vec2(sin(ha.x), -cos(ha.x)) * (s - a.z), ha);
 vec2 hb = texelFetch(uWays, ivec2(lo + 1, r + 1), 0).xy;
 float k = (s - a.z) / (b.z - a.z);
 if (a.w > -9000.0 && b.w > -9000.0) y = mix(a.w, b.w, k);
 return vec4(mix(a.xy, b.xy, k), mix(ha, hb, k));
}`,J=(e,t)=>t===`team`?4:t===`escort`?Math.max(e.crewPerGun??8,1):+(e.kind===`gun`);function Y(e,t,n,r,i,a){let o=J(n,r),s=t-a.z,c=a.x,l=a.turn??0;if(o){let e=Math.floor(i/o),u=(e-(n.files-1)/2)*n.fileSpacing,d=r===`escort`?1:-1;s=t-e*15-d*a.z,c=d*(a.x-u),d<0&&(l+=Math.PI)}let u=e.at(s);return o||(c*=u.narrow),{...u,x:u.x+Math.cos(u.yaw)*c,z:u.z+Math.sin(u.yaw)*c,yaw:u.yaw+l}}function X(e,t,n,r,i){let a=e.at(t-Math.floor(i/J(n,r))*15);return{...a,yaw:a.yaw+Math.PI}}var te=(e,t,n)=>J(e,t)?e.files*15:n,Z=e=>Math.min(1,Math.max(.5,(e-.1)/H)),Q=1.6,ne=8,re=12,ie=24,$=12,ae=class e{decks;nodes=[];gates;wet;roads;constructor(e,t,n,r){this.roads=n.length,this.decks=r.map(t=>B(e,t)),this.wet=(t,n)=>{let r=Math.hypot(n.x-t.x,n.z-t.z),i=Math.ceil(r/8);for(let r=1;r<i;r++)if((e.waterAt?.(t.x+(n.x-t.x)*r/i,t.z+(n.z-t.z)*r/i)??0)>.36)return!0;return!1},this.walls=t.walls.map(e=>e.pts);let i=t.towers.filter(e=>e.gate).map(e=>{let t=1/0,n=0,r=1;for(let i of this.walls)for(let a=0;a<i.length-1;a++){let o=i[a],s=i[a+1],c=s.x-o.x,l=s.z-o.z,u=c*c+l*l||1,d=Math.min(1,Math.max(0,((e.x-o.x)*c+(e.z-o.z)*l)/u)),f=Math.hypot(o.x+c*d-e.x,o.z+l*d-e.z);f<t-.01&&(t=f,[n,r]=Math.abs(c)>Math.abs(l)?[0,1]:[1,0])}return{x:e.x,z:e.z,ax:n,az:r}}),a=(e,t,n)=>{this.nodes[e].out.push({to:t,cost:n}),this.nodes[t].out.push({to:e,cost:n})},o=this.walls.flat(),s=o.reduce((e,t)=>e+t.x,0)/(o.length||1),c=o.reduce((e,t)=>e+t.z,0)/(o.length||1);for(let e of i){let t=this.nodes.length,n=(s-e.x)*e.ax+(c-e.z)*e.az>0?1:-1;for(let t of[-24,$])this.nodes.push({x:e.x+e.ax*n*t,z:e.z+e.az*n*t,out:[]});a(t,t+1,36)}this.gates=this.nodes.length;let l=[];n.forEach((e,t)=>e.forEach((n,r)=>{let i=e[r-1],o=i?Math.hypot(n.x-i.x,n.z-i.z):0,s=i?Math.max(1,Math.round(o/12)):1;for(let e=i?1:s;e<=s;e++){let r=n.half??3.8000000000000003,c=i?.half??3.8000000000000003;this.nodes.push({x:i?i.x+(n.x-i.x)*e/s:n.x,z:i?i.z+(n.z-i.z)*e/s:n.z,narrow:Z(i?c+(r-c)*e/s:r),out:[]}),l.push(t),i&&a(this.nodes.length-2,this.nodes.length-1,o/s)}}));for(let e=0;e<this.nodes.length;e++)for(let t=Math.max(e+1,this.gates);t<this.nodes.length;t++){if(e>=this.gates&&l[e-this.gates]===l[t-this.gates])continue;let n=this.nodes[e],r=this.nodes[t],i=Math.hypot(n.x-r.x,n.z-r.z);(e<this.gates||i<re)&&!this.walled(n,r)&&a(e,t,i*this.off(n,r))}}walls;off(e,t){if(!this.roads)return Q;let n=(e.x+t.x)/2,r=(e.z+t.z)/2,i=this.walls.flat(),a=!1;for(let e=0,t=i.length-1;e<i.length;t=e++){let o=i[e],s=i[t];o.z>r!=s.z>r&&n<(s.x-o.x)*(r-o.z)/(s.z-o.z)+o.x&&(a=!a)}return a?ne:Q}static of(t,n,r=[]){let i=n?.buildings.filter(e=>e.kind===`bridge`&&e.to&&!e.logs)??[];return n&&i.length?new e(t,n,r,i):null}walled(e,t){let n=(e,t,n)=>(t.x-e.x)*(n.z-e.z)-(t.z-e.z)*(n.x-e.x);return this.walls.some(r=>r.some((i,a)=>{let o=r[a+1];return!!o&&n(e,t,i)*n(e,t,o)<0&&n(i,o,e)*n(i,o,t)<0}))}between(e,t){let n=this.nodes.length,r=[...this.nodes,{...e,out:[]},{...t,out:[]}],i=n,a=n+1,o=[e,t].map(e=>this.nodes.map(t=>this.walled(e,t)?1/0:Math.hypot(e.x-t.x,e.z-t.z)*this.off(e,t))),s=this.walled(e,t)?1/0:Math.hypot(e.x-t.x,e.z-t.z)*this.off(e,t),c=new Set;for(let e=0;e<24;e++){let e=new Float64Array(n+2).fill(1/0),t=new Int32Array(n+2).fill(-1),l=new Uint8Array(n+2);for(e[i]=0;;){let u=-1;for(let t=0;t<n+2;t++)!l[t]&&e[t]<1/0&&(u<0||e[t]<e[u])&&(u=t);if(u<0||u===a)break;l[u]=1;let d=(r,i)=>{e[u]+i<e[r]&&!c.has(u*(n+2)+r)&&(e[r]=e[u]+i,t[r]=u)};if(u===i){for(let e=0;e<n;e++)d(e,o[0][e]);d(a,s)}else{for(let e of r[u].out)d(e.to,e.cost);d(a,o[1][u])}}if(t[a]<0)return[];let u=[a];for(;u[0]!==i;)u.unshift(t[u[0]]);let d=u.findIndex((e,t)=>t>0&&this.wet(r[u[t-1]],r[e]));if(d>0){c.add(u[d-1]*(n+2)+u[d]);continue}let f=[];return u.slice(1,-1).forEach((e,t)=>{let n=r[e],i=u[t];if(e<this.gates&&i<this.gates&&(e^1)===i){let t=r[i],a=i<e?ie:$;for(let e of[a-9,a+9])f.push({x:t.x+(n.x-t.x)*e/36,z:t.z+(n.z-t.z)*e/36,narrow:Z(2.3)})}f.push({x:n.x,z:n.z,narrow:n.narrow})}),f.filter((e,t)=>{let n=f[t-1],r=f[t+1];return!n||!r||n.narrow!==e.narrow||r.narrow!==e.narrow||Math.abs(U(W(e,r)-W(n,e)))>.02})}return[]}deckNear(e){let t=null,n=80;for(let r of this.decks){let i=Math.hypot((r.a.x+r.b.x)/2-e.x,(r.a.z+r.b.z)/2-e.z);i<n&&(n=i,t=r)}return t}over(e,t,n,r,i){let[a,o,s,c,l]=Math.hypot(n.x-t.a.x,n.z-t.a.z)<=Math.hypot(n.x-t.b.x,n.z-t.b.z)?[t.fa,t.a,t.b,t.fb,1]:[t.fb,t.b,t.a,t.fa,-1],u=(e,n)=>({x:e.x+t.ux*l*n,z:e.z+t.uz*l*n}),d=Z(t.half),f=e=>i.heightAt(e.x,e.z)-.1,p=u(a,-16),m=u(c,8),h=new G([e,...this.between(e,p),p,{...a,y:f(a),narrow:d},{...o,y:t.top,narrow:d},{...s,y:t.top,narrow:d},{...c,y:f(c),narrow:d},m,...this.between(m,r),r]);return{line:h,foot:h.p.find(e=>e.y>-9e3).s}}},oe=1.16,se=.9;function ce(e,t){let n=Math.abs(t),r=Math.sin((.93+.069*n)*e+n*2.7)*Math.sign(t);return r*Math.abs(r)*(.66+.34*Math.cos(.57*e+n))}function le(e,t=!1){for(let n of[-1,1]){let i=n<0?a.footL:a.footR;e.ell([n*.095,.042,-.033],[.045,.041,.108],i,r.boots,t?5:7,3)}}var ue=`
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
 bool foot = b == ${a.footL}. || b == ${a.footR}.;
 if (!foot && (b < ${a.thighL}. || b > ${a.shinR}.)) return false;
 bool left = b == ${a.thighL}. || b == ${a.shinL}. || b == ${a.footL}.;
 float t = fract(cycle + (left ? 0. : .5));
 float swing = max(0., 2. * t - 1.);
 float bell = 4. * swing * (1. - swing);
 float lift = .068 * stride * bell * bell * (1.5 - swing);
 float travel = stride * (t - .25 - smoothstep(0., 1., swing));
 const float hip = ${i.hipL[1]}, knee = ${i.kneeL[1]}, ankle = ${i.ankleL[1]};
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
 bool thigh = b == ${a.thighL}. || b == ${a.thighR}.;
 vec2 axis = thigh ? upper : (target - a * upper) / l;
 mat2 turn = mat2(axis.x, axis.y, -axis.y, axis.x);
 p.yz = turn * (p.yz - vec2(thigh ? hip : knee, 0.)) + vec2(hip, 0.);
 if (!thigh) p.yz -= a * upper;
 n.yz = turn * n.yz;
 }
 return true;
}`,de=`
vec2 ik2(vec2 h, vec2 t, float L1, float L2, bool hock) {
 vec2 d = t - h;
 float D = clamp(length(d), abs(L1 - L2) + 1e-3, L1 + L2 - 1e-4);
 float phi = atan(1e-5 - d.y, -d.x);
 float b = PI - acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2.0 * L1 * L2), -1.0, 1.0));
 float psi = acos(clamp((L1 * L1 + D * D - L2 * L2) / (2.0 * L1 * D), -1.0, 1.0));
 return hock ? vec2(phi - psi, phi - psi + b) : vec2(phi + psi, phi + psi - b);
}
vec2 foot(float s, float beta, float d, float lift) {
 if (s < beta) return vec2(-0.5 * d + (s / beta) * d, 0.0);
 float u = (s - beta) / (1.0 - beta), e = u * u * (3.0 - 2.0 * u);
 return vec2(0.5 * d - e * d, lift * sin(PI * u));
}
`;export{_ as C,z as S,A as T,m as _,ce as a,R as b,q as c,B as d,X as f,b as g,u as h,ue as i,G as l,Y as m,se as n,le as o,te as p,oe as r,ae as s,de as t,K as u,x as v,k as w,I as x,L as y};
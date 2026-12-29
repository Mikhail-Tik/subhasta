import{Gt as e,et as t,zt as n}from"./index-CnofEO2m.js";import{c as r,o as i,t as a}from"./geometry-l0_Rt2qn.js";function o(e,t){let n=t.to,r=Math.hypot(n.x-t.x,n.z-t.z)||1,i=(n.x-t.x)/r,a=(n.z-t.z)/r,o=(t,n)=>{let r=0;for(;r<120&&(e.waterAt?.(t.x+i*n*r,t.z+a*n*r)??0)>.36;)r+=3;return{x:t.x+i*n*r,z:t.z+a*n*r}},s=o(t,-1),c=o(n,1),l=Math.hypot(c.x-s.x,c.z-s.z),u=Math.max(e.heightAt(s.x,s.z),e.heightAt(c.x,c.z))+(l<45?.7:1.5),d=(t,n)=>{let r=Math.min(40,Math.max(8,(u-e.heightAt(t.x,t.z))*7));return{x:t.x+i*n*r,z:t.z+a*n*r}};return{a:s,b:c,fa:d(s,-1),fb:d(c,1),top:u,half:t.w/2,len:l,ux:i,uz:a}}var s=-1e4,c=3.7,l=e=>e-2*Math.PI*Math.floor((e+Math.PI)/(2*Math.PI)),u=(e,t)=>Math.atan2(t.x-e.x,-(t.z-e.z)),d=class{p=[];length;constructor(e){let t=e.filter((t,n)=>n===0||Math.hypot(t.x-e[n-1].x,t.z-e[n-1].z)>.5),n=(e,t,n,r,i)=>{let a=this.p.at(-1);this.p.push({x:e,z:t,s:a?a.s+Math.hypot(e-a.x,t-a.z):0,y:n,yaw:a?a.yaw+l(r-a.yaw):r,narrow:i})};for(t.forEach((e,r)=>{let i=t[r-1],a=t[r+1],o=e.y??s,c=e.narrow??1;if(!i||!a){n(e.x,e.z,o,i?u(i,e):a?u(e,a):0,c);return}let d=u(i,e),f=u(e,a),p=l(f-d);if(Math.abs(p)<.05||e.y!==void 0){n(e.x,e.z,o,d+p/2,c);return}let m=Math.hypot(e.x-i.x,e.z-i.z),h=Math.hypot(a.x-e.x,a.z-e.z),g=Math.min((c<.7?2.5:e.narrow===void 0?14:5)*Math.tan(Math.min(Math.abs(p),2.6)/2),m*.45,h*.45);if(c<1&&Math.abs(p)<.35){n(e.x,e.z,o,d+p/2,c);return}let _={x:e.x+(i.x-e.x)*g/m,z:e.z+(i.z-e.z)*g/m},v={x:e.x+(a.x-e.x)*g/h,z:e.z+(a.z-e.z)*g/h};n(_.x,_.z,o,d,c),n((_.x+2*e.x+v.x)/4,(_.z+2*e.z+v.z)/4,o,d+p/2,c),n(v.x,v.z,o,f,c)});this.p.length>128;){let e=-1,t=1/0;for(let n=1;n<this.p.length-1;n++){let r=this.p[n],i=r.y>-9e3?1/0:Math.abs(this.p[n+1].yaw-this.p[n-1].yaw)+ +(r.narrow<1);i<t&&(t=i,e=n)}this.p.splice(e,1),this.p.forEach((e,t)=>{let n=this.p[t-1];n&&(e.s=n.s+Math.hypot(e.x-n.x,e.z-n.z))})}this.length=this.p.at(-1)?.s??0}at(e){let t=this.p,n=0,r=t.length;for(;r-n>1;){let i=n+r>>1;t[i].s<=e?n=i:r=i}let i=t[n],a=t[n+1];if(e<0||!a){let t=e-i.s;return{x:i.x+Math.sin(i.yaw)*t,z:i.z-Math.cos(i.yaw)*t,yaw:i.yaw,y:s,narrow:i.narrow}}let o=(e-i.s)/(a.s-i.s),c=(e,t)=>e+(t-e)*o;return{x:c(i.x,a.x),z:c(i.z,a.z),yaw:c(i.yaw,a.yaw),y:i.y>-9e3&&a.y>-9e3?c(i.y,a.y):s,narrow:c(i.narrow,a.narrow)}}},f=class{lines=[];add(e){return this.lines.push(e),this.lines.length-1}texture(){let r=Math.max(1,this.lines.length)*2,i=new Float32Array(128*r*4);this.lines.forEach((e,t)=>{for(let n=0;n<128;n++){let r=e.p[n],a=(t*2*128+n)*4,o=a+512;r?(i.set([r.x,r.z,r.s,r.y],a),i.set([r.yaw,r.narrow,0,0],o)):i.set([0,0,1e9,s],a)}});let a=new t(i,128,r,e,n);return a.needsUpdate=!0,a}},p=`
uniform sampler2D uWays;
vec4 wayAt(float way, float s, out float y) {
 int r = int(way + 0.5) * 2, lo = 0, hi = 127;
 for (int k = 0; k < 7; k++) { int m = (lo + hi) / 2; if (texelFetch(uWays, ivec2(m, r), 0).z <= s) lo = m; else hi = m; }
 vec4 a = texelFetch(uWays, ivec2(lo, r), 0), b = texelFetch(uWays, ivec2(lo + 1, r), 0);
 vec2 ha = texelFetch(uWays, ivec2(lo, r + 1), 0).xy;
 y = ${s.toFixed(1)};
 if (s < 0.0 || b.z > 1e8) return vec4(a.xy + vec2(sin(ha.x), -cos(ha.x)) * (s - a.z), ha);
 vec2 hb = texelFetch(uWays, ivec2(lo + 1, r + 1), 0).xy;
 float k = (s - a.z) / (b.z - a.z);
 if (a.w > -9000.0 && b.w > -9000.0) y = mix(a.w, b.w, k);
 return vec4(mix(a.xy, b.xy, k), mix(ha, hb, k));
}`,m=(e,t)=>t===`team`?4:t===`escort`?Math.max(e.crewPerGun??8,1):+(e.kind===`gun`);function h(e,t,n,r,i,a){let o=m(n,r),s=t-a.z,c=a.x,l=a.turn??0;if(o){let e=Math.floor(i/o),u=(e-(n.files-1)/2)*n.fileSpacing,d=r===`escort`?1:-1;s=t-e*15-d*a.z,c=d*(a.x-u),d<0&&(l+=Math.PI)}let u=e.at(s);return o||(c*=u.narrow),{...u,x:u.x+Math.cos(u.yaw)*c,z:u.z+Math.sin(u.yaw)*c,yaw:u.yaw+l}}function g(e,t,n,r,i){let a=e.at(t-Math.floor(i/m(n,r))*15);return{...a,yaw:a.yaw+Math.PI}}var _=(e,t,n)=>m(e,t)?e.files*15:n,v=e=>Math.min(1,Math.max(.5,(e-.1)/c)),y=1.6,b=8,x=12,S=24,C=12,w=class e{decks;nodes=[];gates;wet;roads;constructor(e,t,n,r){this.roads=n.length,this.decks=r.map(t=>o(e,t)),this.wet=(t,n)=>{let r=Math.hypot(n.x-t.x,n.z-t.z),i=Math.ceil(r/8);for(let r=1;r<i;r++)if((e.waterAt?.(t.x+(n.x-t.x)*r/i,t.z+(n.z-t.z)*r/i)??0)>.36)return!0;return!1},this.walls=t.walls.map(e=>e.pts);let i=t.towers.filter(e=>e.gate).map(e=>{let t=1/0,n=0,r=1;for(let i of this.walls)for(let a=0;a<i.length-1;a++){let o=i[a],s=i[a+1],c=s.x-o.x,l=s.z-o.z,u=c*c+l*l||1,d=Math.min(1,Math.max(0,((e.x-o.x)*c+(e.z-o.z)*l)/u)),f=Math.hypot(o.x+c*d-e.x,o.z+l*d-e.z);f<t-.01&&(t=f,[n,r]=Math.abs(c)>Math.abs(l)?[0,1]:[1,0])}return{x:e.x,z:e.z,ax:n,az:r}}),a=(e,t,n)=>{this.nodes[e].out.push({to:t,cost:n}),this.nodes[t].out.push({to:e,cost:n})},s=this.walls.flat(),c=s.reduce((e,t)=>e+t.x,0)/(s.length||1),l=s.reduce((e,t)=>e+t.z,0)/(s.length||1);for(let e of i){let t=this.nodes.length,n=(c-e.x)*e.ax+(l-e.z)*e.az>0?1:-1;for(let t of[-24,C])this.nodes.push({x:e.x+e.ax*n*t,z:e.z+e.az*n*t,out:[]});a(t,t+1,36)}this.gates=this.nodes.length;let u=[];n.forEach((e,t)=>e.forEach((n,r)=>{let i=e[r-1],o=i?Math.hypot(n.x-i.x,n.z-i.z):0,s=i?Math.max(1,Math.round(o/12)):1;for(let e=i?1:s;e<=s;e++){let r=n.half??3.8000000000000003,c=i?.half??3.8000000000000003;this.nodes.push({x:i?i.x+(n.x-i.x)*e/s:n.x,z:i?i.z+(n.z-i.z)*e/s:n.z,narrow:v(i?c+(r-c)*e/s:r),out:[]}),u.push(t),i&&a(this.nodes.length-2,this.nodes.length-1,o/s)}}));for(let e=0;e<this.nodes.length;e++)for(let t=Math.max(e+1,this.gates);t<this.nodes.length;t++){if(e>=this.gates&&u[e-this.gates]===u[t-this.gates])continue;let n=this.nodes[e],r=this.nodes[t],i=Math.hypot(n.x-r.x,n.z-r.z);(e<this.gates||i<x)&&!this.walled(n,r)&&a(e,t,i*this.off(n,r))}}walls;off(e,t){if(!this.roads)return y;let n=(e.x+t.x)/2,r=(e.z+t.z)/2,i=this.walls.flat(),a=!1;for(let e=0,t=i.length-1;e<i.length;t=e++){let o=i[e],s=i[t];o.z>r!=s.z>r&&n<(s.x-o.x)*(r-o.z)/(s.z-o.z)+o.x&&(a=!a)}return a?b:y}static of(t,n,r=[]){let i=n?.buildings.filter(e=>e.kind===`bridge`&&e.to&&!e.logs)??[];return n&&i.length?new e(t,n,r,i):null}walled(e,t){let n=(e,t,n)=>(t.x-e.x)*(n.z-e.z)-(t.z-e.z)*(n.x-e.x);return this.walls.some(r=>r.some((i,a)=>{let o=r[a+1];return!!o&&n(e,t,i)*n(e,t,o)<0&&n(i,o,e)*n(i,o,t)<0}))}between(e,t){let n=this.nodes.length,r=[...this.nodes,{...e,out:[]},{...t,out:[]}],i=n,a=n+1,o=[e,t].map(e=>this.nodes.map(t=>this.walled(e,t)?1/0:Math.hypot(e.x-t.x,e.z-t.z)*this.off(e,t))),s=this.walled(e,t)?1/0:Math.hypot(e.x-t.x,e.z-t.z)*this.off(e,t),c=new Set;for(let e=0;e<24;e++){let e=new Float64Array(n+2).fill(1/0),t=new Int32Array(n+2).fill(-1),d=new Uint8Array(n+2);for(e[i]=0;;){let l=-1;for(let t=0;t<n+2;t++)!d[t]&&e[t]<1/0&&(l<0||e[t]<e[l])&&(l=t);if(l<0||l===a)break;d[l]=1;let u=(r,i)=>{e[l]+i<e[r]&&!c.has(l*(n+2)+r)&&(e[r]=e[l]+i,t[r]=l)};if(l===i){for(let e=0;e<n;e++)u(e,o[0][e]);u(a,s)}else{for(let e of r[l].out)u(e.to,e.cost);u(a,o[1][l])}}if(t[a]<0)return[];let f=[a];for(;f[0]!==i;)f.unshift(t[f[0]]);let p=f.findIndex((e,t)=>t>0&&this.wet(r[f[t-1]],r[e]));if(p>0){c.add(f[p-1]*(n+2)+f[p]);continue}let m=[];return f.slice(1,-1).forEach((e,t)=>{let n=r[e],i=f[t];if(e<this.gates&&i<this.gates&&(e^1)===i){let t=r[i],a=i<e?S:C;for(let e of[a-9,a+9])m.push({x:t.x+(n.x-t.x)*e/36,z:t.z+(n.z-t.z)*e/36,narrow:v(2.3)})}m.push({x:n.x,z:n.z,narrow:n.narrow})}),m.filter((e,t)=>{let n=m[t-1],r=m[t+1];return!n||!r||n.narrow!==e.narrow||r.narrow!==e.narrow||Math.abs(l(u(e,r)-u(n,e)))>.02})}return[]}deckNear(e){let t=null,n=80;for(let r of this.decks){let i=Math.hypot((r.a.x+r.b.x)/2-e.x,(r.a.z+r.b.z)/2-e.z);i<n&&(n=i,t=r)}return t}over(e,t,n,r,i){let[a,o,s,c,l]=Math.hypot(n.x-t.a.x,n.z-t.a.z)<=Math.hypot(n.x-t.b.x,n.z-t.b.z)?[t.fa,t.a,t.b,t.fb,1]:[t.fb,t.b,t.a,t.fa,-1],u=(e,n)=>({x:e.x+t.ux*l*n,z:e.z+t.uz*l*n}),f=v(t.half),p=e=>i.heightAt(e.x,e.z)-.1,m=u(a,-16),h=u(c,8),g=new d([e,...this.between(e,m),m,{...a,y:p(a),narrow:f},{...o,y:t.top,narrow:f},{...s,y:t.top,narrow:f},{...c,y:p(c),narrow:f},h,...this.between(h,r),r]);return{line:g,foot:g.p.find(e=>e.y>-9e3).s}}},T=1.16,E=.9;function D(e,t){let n=Math.abs(t),r=Math.sin((.93+.069*n)*e+n*2.7)*Math.sign(t);return r*Math.abs(r)*(.66+.34*Math.cos(.57*e+n))}function O(e,t=!1){for(let n of[-1,1]){let i=n<0?a.footL:a.footR;e.ell([n*.095,.042,-.033],[.045,.041,.108],i,r.boots,t?5:7,3)}}var k=`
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
}`,A=`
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
`;export{D as a,p as c,o as d,g as f,k as i,d as l,h as m,E as n,O as o,_ as p,T as r,w as s,A as t,f as u};
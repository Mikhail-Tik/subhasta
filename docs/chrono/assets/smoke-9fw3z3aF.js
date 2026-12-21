<<<<<<<< HEAD:docs/chrono/assets/smoke-9fw3z3aF.js
import{Ct as e,E as t,F as n,Gt as r,H as i,Ht as a,Kt as o,M as s,Q as c,U as l,Wt as u,Z as d,jt as f,lt as p,q as m,z as h}from"./index-DAJgyYVJ.js";import{A as g,M as _,S as v,_ as y,a as ee,b,f as x,g as S,h as C,m as w,p as T,r as te,t as E,u as D,v as O,w as k}from"./common-3vgWS55w.js";var A=e=>e-Math.floor(e),j=e=>{let t=A(e*.1031);return t*=t+33.33,t*=t+t,A(t)},M=15.592,N=3*.65;function P(e,t,n,r,i){let a=Math.max(i.ranks,1),o=i.fileSpacing,s=i.rankSpacing,c=j(n*91.7)-.5,l=j(n*37.3)-.5;if(e===`line`){let e=Math.ceil(r/a),n=Math.floor(t/a),i=t%a;return{x:(n-(e-1)*.5)*o+c*.14,z:i*s+l*.13,turn:0,rank:i}}if(e===`column`){let e=Math.max(i.columnFiles,1),n=t%e,r=Math.floor(t/e);return{x:(n-(e-1)*.5)*o+c*.15,z:r*s+Math.floor(r/a)*N+l*.14,turn:0,rank:r%a}}if(e===`open`){let e=o/.62,n=Math.floor(t/2),i=t%2;return{x:(n-(Math.ceil(r/2)-1)*.5)*9*e+(i-.5)*1.3*e+c*2.5*e,z:n%2*6*e+l*3*e,turn:c*.4,rank:i}}if(e===`march`){let e=t%8,n=Math.floor(t/8);return{x:(e-3.5)*Math.max(o,.7)+c*.22,z:n*Math.max(s*2,1.3)+l*.3,turn:c*.12,rank:n}}if(e===`team`){let e=Math.floor(t/4),n=t%4,r=Math.floor(n/2),a=n%2;return{x:(e-(i.files-1)*.5)*o+(a===0?.62:-.62)+c*.04,z:(r===0?y[0]:y[1])+l*.06,turn:Math.PI+c*.04,rank:0}}if(e===`crew`||e===`escort`){let n=Math.max(i.crewPerGun,1),r=Math.floor(t/n),a=t%n,s=(r-(i.files-1)*.5)*o;if(e===`escort`)return{x:s+(a%2==0?-1.55:1.55)+c*.25,z:-.6-Math.floor(a/2)*1.5+l*.3,turn:c*.1,rank:0};let u=[[-.85,-2.3],[.85,-2.3],[-1.15,.3],[1.15,.3],[0,3.3],[-1.3,3.1],[1.3,3.1]][a]??[a%2==0?-1.45:1.45,6.9+Math.floor((a-7)/2)*.9];return{x:s+u[0]+c*.2,z:u[1]+l*.2,turn:0,rank:0}}return{x:0,z:0,turn:0,rank:0}}function F(e,t,n,r,i){let a=Math.max(i.ranks,1),o=i.fileSpacing,s=i.rankSpacing,c=Math.max(1,Math.floor(n/6+.01)),l=Math.min(Math.floor(t/6),c-1),u=t-6*Math.floor(t/6),d=[0,.75,.25,.5,1,.5][u],f=u<3?0:u===3?.5:-.5;if(e===`line`){let e=Math.ceil(r/a)*o,t=e/c,n=e*.5-l*t;return u===0?{x:n-.5*o,z:-.62,turn:0,rank:0}:{x:n-d*t-f*o,z:(a-1)*s+1.3,turn:0,rank:a}}if(e===`column`){let e=Math.max(i.columnFiles,1),t=e*o,n=Math.ceil(r/e),c=Math.max(1,Math.ceil(n/a)),p=Math.min(Math.floor(l/2),c-1),m=l%2,h=p*(a*s+N),g=t*.5-m*t*.5;return u===0?{x:g+(m===0?.75:-.5*o),z:m===0?h:h-.62,turn:0,rank:0}:{x:g-d*t*.5-f*o,z:h+(a-1)*s+.65,turn:0,rank:a}}if(e===`march`){let e=Math.ceil(r/8)*Math.max(s*2,1.3)/c;return{x:(u===0||u===3?1:-1)*(3.5*Math.max(o,.7)+1.1),z:l*e+(u===0?.4:u/6*e),turn:0,rank:0}}return null}function I(e,t,n){if(e===`line`)return Math.max(n.ranks,1)*n.rankSpacing;if(e===`column`){let e=Math.ceil(t/Math.max(n.columnFiles,1));return e*n.rankSpacing+Math.floor(e/Math.max(n.ranks,1))*N}return e===`march`?Math.ceil(t/8)*Math.max(n.rankSpacing*2,1.3):e===`team`?y[1]+1.5:8}var L={line:0,column:1,square:2,open:3,march:4,crew:5,team:6,escort:7},R={halt:0,march:1,quick:2,charge:3,fire:4,crew:5,order:6,skirmish:7},z=8,B=110,V=260,H=2800,ne=26,re=95,U=3,W=8,G=2.5,K=105.5,q=300,J=`
========
import{Et as e,F as t,G as n,Gt as r,H as i,Jt as a,K as o,Pt as s,R as c,X as l,Yt as u,et as d,ft as f,k as p,qt as m,tt as h}from"./index-C6OlXN1I.js";import{A as g,M as _,S as v,_ as y,a as ee,b,f as x,g as S,h as C,m as w,p as T,r as te,t as E,u as D,v as O,w as k}from"./common-DH7ZIiZQ.js";var A=e=>e-Math.floor(e),j=e=>{let t=A(e*.1031);return t*=t+33.33,t*=t+t,A(t)},M=15.592,N=3*.65;function P(e,t,n,r,i){let a=Math.max(i.ranks,1),o=i.fileSpacing,s=i.rankSpacing,c=j(n*91.7)-.5,l=j(n*37.3)-.5;if(e===`line`){let e=Math.ceil(r/a),n=Math.floor(t/a),i=t%a;return{x:(n-(e-1)*.5)*o+c*.14,z:i*s+l*.13,turn:0,rank:i}}if(e===`column`){let e=Math.max(i.columnFiles,1),n=t%e,r=Math.floor(t/e);return{x:(n-(e-1)*.5)*o+c*.15,z:r*s+Math.floor(r/a)*N+l*.14,turn:0,rank:r%a}}if(e===`open`){let e=o/.62,n=Math.floor(t/2),i=t%2;return{x:(n-(Math.ceil(r/2)-1)*.5)*9*e+(i-.5)*1.3*e+c*2.5*e,z:n%2*6*e+l*3*e,turn:c*.4,rank:i}}if(e===`march`){let e=t%8,n=Math.floor(t/8);return{x:(e-3.5)*Math.max(o,.7)+c*.22,z:n*Math.max(s*2,1.3)+l*.3,turn:c*.12,rank:n}}if(e===`team`){let e=Math.floor(t/4),n=t%4,r=Math.floor(n/2),a=n%2;return{x:(e-(i.files-1)*.5)*o+(a===0?.62:-.62)+c*.04,z:(r===0?y[0]:y[1])+l*.06,turn:Math.PI+c*.04,rank:0}}if(e===`crew`||e===`escort`){let n=Math.max(i.crewPerGun,1),r=Math.floor(t/n),a=t%n,s=(r-(i.files-1)*.5)*o;if(e===`escort`)return{x:s+(a%2==0?-1.55:1.55)+c*.25,z:-.6-Math.floor(a/2)*1.5+l*.3,turn:c*.1,rank:0};let u=[[-.85,-2.3],[.85,-2.3],[-1.15,.3],[1.15,.3],[0,3.3],[-1.3,3.1],[1.3,3.1]][a]??[a%2==0?-1.45:1.45,6.9+Math.floor((a-7)/2)*.9];return{x:s+u[0]+c*.2,z:u[1]+l*.2,turn:0,rank:0}}return{x:0,z:0,turn:0,rank:0}}function F(e,t,n,r,i){let a=Math.max(i.ranks,1),o=i.fileSpacing,s=i.rankSpacing,c=Math.max(1,Math.floor(n/6+.01)),l=Math.min(Math.floor(t/6),c-1),u=t-6*Math.floor(t/6),d=[0,.75,.25,.5,1,.5][u],f=u<3?0:u===3?.5:-.5;if(e===`line`){let e=Math.ceil(r/a)*o,t=e/c,n=e*.5-l*t;return u===0?{x:n-.5*o,z:-.62,turn:0,rank:0}:{x:n-d*t-f*o,z:(a-1)*s+1.3,turn:0,rank:a}}if(e===`column`){let e=Math.max(i.columnFiles,1),t=e*o,n=Math.ceil(r/e),c=Math.max(1,Math.ceil(n/a)),p=Math.min(Math.floor(l/2),c-1),m=l%2,h=p*(a*s+N),g=t*.5-m*t*.5;return u===0?{x:g+(m===0?.75:-.5*o),z:m===0?h:h-.62,turn:0,rank:0}:{x:g-d*t*.5-f*o,z:h+(a-1)*s+.65,turn:0,rank:a}}if(e===`march`){let e=Math.ceil(r/8)*Math.max(s*2,1.3)/c;return{x:(u===0||u===3?1:-1)*(3.5*Math.max(o,.7)+1.1),z:l*e+(u===0?.4:u/6*e),turn:0,rank:0}}return null}function I(e,t,n){if(e===`line`)return Math.max(n.ranks,1)*n.rankSpacing;if(e===`column`){let e=Math.ceil(t/Math.max(n.columnFiles,1));return e*n.rankSpacing+Math.floor(e/Math.max(n.ranks,1))*N}return e===`march`?Math.ceil(t/8)*Math.max(n.rankSpacing*2,1.3):e===`team`?y[1]+1.5:8}var L={line:0,column:1,square:2,open:3,march:4,crew:5,team:6,escort:7},R={halt:0,march:1,quick:2,charge:3,fire:4,crew:5,order:6,skirmish:7},z=8,B=110,V=260,H=2800,ne=26,re=95,U=3,W=8,G=2.5,K=105.5,q=300,J=`
>>>>>>>> cc9aa31 (docs: ChronoGlobe pack and website rebuilt on the new main):docs/chrono/assets/smoke-BQ29z58i.js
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
 return vec4(gx + (sd < 0.5 ? 0.62 : -0.62) + j1 * 0.04, (pr < 0.5 ? ${y[0].toFixed(2)} : ${y[1].toFixed(2)}) + j2 * 0.06, PI + j1 * 0.04, 0.0);
 }
 float crew = max(h.y, 1.0);
 float gi = floor(n / crew), m = mod(n, crew);
 float gx = (gi - (g.x - 1.0) * 0.5) * sf;
 if (form > 6.5) {
 return vec4(gx + (mod(m, 2.0) < 0.5 ? -1.55 : 1.55) + j1 * 0.25, -0.6 - floor(m / 2.0) * 1.5 + j2 * 0.3, j1 * 0.1, 0.0);
 }
 vec2 o = m < 0.5 ? vec2(-0.85, -2.3) : m < 1.5 ? vec2(0.85, -2.3) : m < 2.5 ? vec2(-1.15, 0.3) : m < 3.5 ? vec2(1.15, 0.3)
 : m < 4.5 ? vec2(0.0, 3.3) : m < 5.5 ? vec2(-1.3, 3.1) : m < 6.5 ? vec2(1.3, 3.1) : vec2(mod(m, 2.0) < 0.5 ? -1.45 : 1.45, ${w.toFixed(2)} - 0.6 + floor((m - 7.0) / 2.0) * 0.9);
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
`,Y=`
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
`,ie=`
${J}
${Y}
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
 float L1 = ${T.hipL[1]-T.kneeL[1]}, L2 = ${T.kneeL[1]-T.ankleL[1]}, reach = (L1 + L2) * 0.985;
 float hipY = ${T.hipL[1]};
 if (goes) {
 float hL = fL.y < 1e-4 ? sqrt(max(0.0, reach * reach - fL.x * fL.x)) : 9.0, hR = fR.y < 1e-4 ? sqrt(max(0.0, reach * reach - fR.x * fR.x)) : 9.0;
 float h = min(hL, hR);
 hipY = ${T.ankleL[1]} + (h > 8.0 ? reach * 0.995 : h);
 } else hipY = ${T.ankleL[1]} + reach;
 float bob = hipY - ${T.hipL[1]};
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
 if (!(b == (left ? ${D.thighL} : ${D.thighR}) || b == (left ? ${D.shinL} : ${D.shinR}) || b == (left ? ${D.footL} : ${D.footR}))) continue;
 vec2 f = left ? fL : fR;
 vec2 a = ik2(vec2(hipY, 0.0), vec2(${T.ankleL[1]} + f.y, f.x), L1, L2, false);
 float x = left ? ${T.hipL[0]} : ${T.hipR[0]};
 vec3 hip = vec3(x, ${T.hipL[1]}, 0.0), knee = vec3(x, ${T.kneeL[1]}, 0.0), ankle = vec3(x, ${T.ankleL[1]}, 0.0);
 if (b == (left ? ${D.footL} : ${D.footR})) {
 float s = fract(left ? ph : ph + 0.5), u = goes && s >= beta ? (s - beta) / (1.0 - beta) : 0.0;
 limb(p, n, ankle, -a.y + (goes ? -0.5 * sin(PI * u) * (1.0 - u) : 0.0));
 }
 if (b != (left ? ${D.thighL} : ${D.thighR})) limb(p, n, knee, a.y - a.x);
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
 if (b == ${D.foreArmL}) limb(p, n, vec3(${T.elbowL[0]}, ${T.elbowL[1]}, 0.0), fLa);
 if (b == ${D.upperArmL} || b == ${D.foreArmL}) { limb(p, n, vec3(${T.shoulderL[0]}, ${T.shoulderL[1]}, 0.0), uL); if (abL != 0.0) limbZ(p, n, vec3(${T.shoulderL[0]}, ${T.shoulderL[1]}, 0.0), abL); }
 if (b == ${D.foreArmR}) limb(p, n, vec3(${T.elbowR[0]}, ${T.elbowR[1]}, 0.0), fRa);
 if (b == ${D.upperArmR} || b == ${D.foreArmR}) { limb(p, n, vec3(${T.shoulderR[0]}, ${T.shoulderR[1]}, 0.0), uR); if (abR != 0.0) limbZ(p, n, vec3(${T.shoulderR[0]}, ${T.shoulderR[1]}, 0.0), abR); }
 if (b == ${D.musket} && off) {
 vec3 e = vec3(${T.elbowR[0]}, ${T.elbowR[1]}, 0.0), sh = vec3(${T.shoulderR[0]}, ${T.shoulderR[1]}, 0.0);
 vec3 hand = rx(rx(vec3(${T.elbowR[0]}, 0.83, -0.035) - e, fRa) + e - sh, uR) + sh;
 p = rx(p, sw) + hand; n = rx(n, sw);
 } else if (b == ${D.musket}) {
 if (mp > 4.5 && mp < 5.5) { p *= 0.0; }
 else {
 bool fl = part > ${C.flash-.5} && part < ${C.flash+.5};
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
 if (b == ${D.rammer}) {
 float crewN = max(U(4, row).y, 1.0);
 if (!(gait > 4.5 && gait < 5.5) || mod(aSlot.y, crewN) > 0.5) p *= 0.0;
 else { float a = 0.25 + 0.35 * max(0.0, work); p = rx(p, -a) + vec3(0.34, 0.15, -0.05); n = rx(n, -a); }
 }
 if (b == ${D.tails}) limb(p, n, vec3(0.0, 0.98, 0.1), 0.1 * swing + (run ? 0.25 : 0.0));
 if (b == ${D.head} && !goes && (gait < .5 || idle > .5) && distance(at, uEye) < 60.) {
 float pace = hash11(seed * 3.3);
 float look = sin(uTime * (.26 + .19 * pace) + seed * 40.);
 float turn = look * smoothstep(.76, .94, abs(look));
 vec3 neck = vec3(0., 1.47, 0.);
 limbY(p, n, neck, turn * (.17 + .22 * idle));
 limb(p, n, neck, .009 * breath - .045 * abs(turn));
 }
 bool upper = b == ${D.torso} || b == ${D.head} || b == ${D.tails} || (b >= ${D.upperArmL} && b <= ${D.musket});
 if (upper || b == ${D.root}) {
 if (upper) {
 if (b == ${D.torso} && p.y > 1.05) p.z *= 1.0 + 0.018 * breath * smoothstep(1.05, 1.3, p.y);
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
}`,ae=`
${J}
${Y}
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
 if (team && mod(aSlot.y, 2.0) > 0.5 && (b == ${D.seat} || b == ${D.torso} || b == ${D.head} || (b >= ${D.upperArmL} && b <= ${D.musket}))) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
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
 if (b >= ${D.legFL} && b <= ${D.legHRlow} || b >= ${D.hoofFL} && b <= ${D.hoofHR}) {
 int leg = b >= ${D.hoofFL} ? b - ${D.hoofFL} : (b - ${D.legFL}) / 2;
 bool low = b < ${D.hoofFL} && ((b - ${D.legFL}) - leg * 2) == 1, hoof = b >= ${D.hoofFL};
 bool fore = leg < 2;
 float o = leg == 0 ? off.x : leg == 1 ? off.y : leg == 2 ? off.z : off.w;
 float s = fract(ph - o);
 vec2 f = goes ? foot(s, beta, d, lift) : vec2(0.0);
 float zr = fore ? ${x.fore.z} : ${x.hind.z}, top = fore ? ${x.fore.top} : ${x.hind.top}, knee = fore ? ${x.fore.knee} : ${x.hind.knee};
 float kz = fore ? zr : zr + ${x.hind.hockBack};
 vec3 P0 = vec3(0.0, top, zr), K0 = vec3(0.0, knee, kz), F0 = vec3(0.0, 0.0, zr - 0.02);
 vec3 P1 = rx(P0 - piv, pitch) + piv + vec3(0.0, bob, 0.0);
 float L1 = length(K0.yz - P0.yz), L2 = length(F0.yz - K0.yz);
 vec2 a = ik2(P1.yz, vec2(f.y, zr - 0.02 + f.x), L1, L2, !fore);
 float restU = atan(-(K0.z - P0.z), -(K0.y - P0.y)), restL = atan(-(F0.z - K0.z), -(F0.y - K0.y));
 float tu = a.x - restU, tl = a.y - restL;
 if (hoof) {
 float u = goes && s >= beta ? (s - beta) / (1.0 - beta) : 0.0;
 limb(p, n, vec3(0.0, ${x.fore.fetlock}, zr), -tl + (fore ? -1.0 : 0.6) * sin(PI * u) * 0.9);
 }
 if (low || hoof) limb(p, n, K0, tl - tu);
 limb(p, n, P0, tu);
 p += P1 - P0;
 } else {
 if (b == ${D.hhead}) limb(p, n, vec3(0.0, 1.88, -0.98), nod * 0.6);
 if (b == ${D.neck} || b == ${D.hhead}) limb(p, n, vec3(0.0, 1.38, -0.6), nod);
 if (b == ${D.tail}) limb(p, n, vec3(0.0, 1.36, 0.86), -0.35 * (g > 1.5 && goes ? 1.0 : 0.2) + 0.08 * sin(uTime * 0.8 + seed * 9.0));
 float charge = goes && g > 2.5 ? 1.0 : 0.0;
 if (b == ${D.foreArmR}) limb(p, n, vec3(0.22, 1.88, 0.05), 0.9 + charge * 0.4);
 if (b == ${D.upperArmR} || b == ${D.foreArmR}) limb(p, n, vec3(0.2, 2.15, 0.05), 0.3 + charge * 1.0);
 if (b == ${D.foreArmL}) limb(p, n, vec3(-0.22, 1.88, 0.05), 1.15);
 if (b == ${D.upperArmL} || b == ${D.foreArmL}) limb(p, n, vec3(-0.2, 2.15, 0.05), 0.35);
 if (b == ${D.musket}) {
 float a = charge > 0.5 ? -1.4 : -0.12;
 vec3 t = charge > 0.5 ? vec3(0.27, 2.0, -0.42) : vec3(0.27, 1.66, -0.3);
 p = rx(p, a) + t; n = rx(n, a);
 }
 if (b == ${D.torso} || b == ${D.head} || (b >= ${D.upperArmL} && b <= ${D.musket})) { p = rx(p - vec3(0.0, 1.7, 0.05), -0.16 * charge) + vec3(0.0, 1.7, 0.05); n = rx(n, -0.16 * charge); }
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
}`,oe=`
${J}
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
 if (part > ${C.flash-.5} && part < ${C.flash+.5}) p = vec3(0.0, 1.05, -1.55) + (p - vec3(0.0, 1.05, -1.55)) * flash * 1.6;
 float dir = U(4, row).w > 0.5 ? -1.0 : 1.0, went = (u2.x > 0.5 && u2.x < 3.5 ? u2.y : 0.0) + own;
 if (b == ${D.lwheel}) { float a = -dir * went / 0.62; vec3 c = vec3(p.x < 0.0 ? -0.68 : 0.68, 0.62, ${w.toFixed(2)}); vec3 q = p - c; p = c + vec3(q.x, cos(a) * q.y - sin(a) * q.z, sin(a) * q.y + cos(a) * q.z); n = vec3(n.x, cos(a) * n.y - sin(a) * n.z, sin(a) * n.y + cos(a) * n.z); }
 if (b == ${D.wheel}) { float a = (back - dir * went) / 0.7; vec3 c = vec3(p.x < 0.0 ? -0.72 : 0.72, 0.7, 0.0); vec3 q = p - c; p = c + vec3(q.x, cos(a) * q.y - sin(a) * q.z, sin(a) * q.y + cos(a) * q.z); n = vec3(n.x, cos(a) * n.y - sin(a) * n.z, sin(a) * n.y + cos(a) * n.z); }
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
}`,se=`
${J}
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
 if (part > ${C.flash-.5} && part < ${C.flash+.5}) p *= 0.0;
 else if (b == ${D.musket}) { float dir = aWho.y > 0.5 ? -1.0 : 1.0; p = vec3(0.4 + p.x, 0.03 + p.z * 0.4, dir * (p.y - 0.25)); n = vec3(n.x, n.z, n.y); }
 else {
 float spread = (hash11(seed * 3.3) - 0.2) * fall;
 if (b == ${D.upperArmL} || b == ${D.foreArmL}) { p = rz(p - vec3(${T.shoulderL[0]}, ${T.shoulderL[1]}, 0.0), -spread * 1.4) + vec3(${T.shoulderL[0]}, ${T.shoulderL[1]}, 0.0); n = rz(n, -spread * 1.4); }
 if (b == ${D.upperArmR} || b == ${D.foreArmR}) { p = rz(p - vec3(${T.shoulderR[0]}, ${T.shoulderR[1]}, 0.0), spread * 1.1) + vec3(${T.shoulderR[0]}, ${T.shoulderR[1]}, 0.0); n = rz(n, spread * 1.1); }
 if (b == ${D.thighL} || b == ${D.shinL} || b == ${D.footL}) { p = rz(p - vec3(${T.hipL[0]}, ${T.hipL[1]}, 0.0), -0.15 * fall) + vec3(${T.hipL[0]}, ${T.hipL[1]}, 0.0); }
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
}`,ce=`
uniform sampler2D uPalette;
uniform vec3 uSun;
uniform vec3 uSunColour;
uniform vec3 uSky;
uniform vec3 uGround;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
${E}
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
 vec3 key = uSunColour * sun * 0.95 * sunShadow(vW + vN * 0.08);
 vec3 col = base * (amb * 1.05 + (key + edgeLight(n, vW)) * sunlit(vW.xz));
 if (vPart > ${C.flash-.5} && vPart < ${C.flash+.5}) col = vec3(1.0, 0.78, 0.38) * 1.6;
 float d = length(vW - uEye);
 col = inAir(col, vW, d);
 gl_FragColor = vec4(col, 1.0);
}`,le=`
${J}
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
}`,ue=`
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
}`,de=`
${J}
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
}`,fe=`
uniform sampler2D uPalette;
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
${E}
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
}`,pe=`
${J}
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
}`,me=`
uniform sampler2D uPalette;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround;
${E}
varying vec3 vLocal;
varying vec4 vDims;
varying float vRowId;
varying vec3 vW;
varying vec3 vN;
varying vec3 vNl;
float h1(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
void main() {
 vec4 pc = texelFetch(uPalette, ivec2(${C.coat}, int(vRowId + 0.5)), 0);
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
}`,X=e=>{let t=parseInt(e.slice(1),16);return[t>>16&255,t>>8&255,t&255]},he=class{capacity;group=new m;units=[];poses=[];lines=[];data;tex;emptyAir;pal;palTex;buckets=new Map;lodOf=[];shown=[];alive=[];dist=[];order=[];splitRows=[];fill=new Map;byDistance=(e,t)=>this.dist[e]-this.dist[t]||e-t;materials;fallenMaterial;spriteGeometry;blobMaterial;blockMesh;blockRows;dirty=!0;fallen=[];cells=new Map;fallenBuckets=new Map;fallenKey=``;uniforms;drawn={hero:0,near:0,mid:0,far:0,blocks:0,fallen:0};budget={hero:450,near:1600,mid:6e3,far:16e4};drawnStatic={near:0,mid:0,far:0};drawnSplit={hero:0,near:0,mid:0,far:0};hadSplit=!1;sRow=new Int32Array;sNum=new Int32Array;sKind=new Int8Array;sDist=new Float32Array;xz=new Float64Array(2);bins=new Uint32Array(Math.ceil(K*2)+1);constructor(u,m,h=512,g=64){this.capacity=h,this.data=new Float32Array(h*z*4),this.tex=new n(this.data,z,h,e,l),this.tex.needsUpdate=!0,this.pal=new Uint8Array(21*g*4),this.palTex=new n(this.pal,21,g,e,a),this.palTex.needsUpdate=!0,this.uniforms={uUnits:{value:this.tex},uHeight:{value:u},uHRect:{value:m},uCurve:{value:0},uTime:{value:0},uShade:{value:null},uShadeOn:{value:0},uPalette:{value:this.palTex},uSun:{value:new r(.6,.4,.5).normalize()},uSunColour:{value:new s(1,.93,.82)},uSky:{value:new s(.62,.68,.78)},uGround:{value:new s(.36,.32,.25)},uFog:{value:new s(.72,.75,.78)},uFogDensity:{value:22e-5},uEye:{value:new r},uCuts:{value:new o(0,U,0,W)},uSize:{value:.55},uOpacity:{value:.32},uView:{value:new o(800,0,0,0)},...ee()},this.emptyAir=this.uniforms.uPool.value;let _=e=>new f({vertexShader:e,fragmentShader:ce,uniforms:this.uniforms,side:2});this.materials={foot:_(ie),horse:_(ae),gun:_(oe),sprite:new f({vertexShader:de,fragmentShader:fe,uniforms:this.uniforms,side:2,alphaToCoverage:!0})},this.fallenMaterial=_(se),this.spriteGeometry=new c,this.spriteGeometry.setAttribute(`position`,new i([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3)),this.spriteGeometry.setIndex([0,1,2,0,2,3]),this.blobMaterial=new f({vertexShader:le,fragmentShader:ue,uniforms:this.uniforms,transparent:!0,depthWrite:!1});let v=new t(1,1,1),y=new c;y.setAttribute(`position`,v.getAttribute(`position`)),y.setAttribute(`normal`,v.getAttribute(`normal`)),y.setIndex(v.getIndex()),v.dispose(),this.blockRows=new d(new Float32Array(h),1),y.setAttribute(`aRow`,this.blockRows),y.instanceCount=0,this.blockMesh=new p(y,new f({vertexShader:pe,fragmentShader:me,uniforms:this.uniforms,side:2})),this.blockMesh.frustumCulled=!1,this.group.add(this.blockMesh)}palette(e,t){for(let[n,r]of Object.entries(C)){let i=t[n],a=(e*21+r)*4,o=te[n]??`#6f6b64`;if(i){let[e,t,n]=X(i);this.pal.set([e,t,n,255],a)}else{let[e,t,n]=X(o);this.pal.set([e,t,n,128],a)}}this.palTex.needsUpdate=!0}add(e){let t=this.units.length;if(t>=this.capacity)throw Error(`crowd: no room for another unit`);return this.units.push(e),this.lines.push({...e,crewPerGun:e.crewPerGun??8}),this.poses.push({x:0,z:0,yaw:0,form:`line`,gait:`halt`,odometer:0,alive:1}),this.lodOf.push(3),this.shown.push(!0),this.alive.push(e.men),this.dist.push(0),this.dirty=!0,t}set(e,t){this.poses[e]=t}pose(e){return this.poses[e]}setFallen(e){this.fallen=e,this.cells.clear(),e.forEach((e,t)=>{let n=ge(e.x,e.z),r=this.cells.get(n);r||this.cells.set(n,r=[]),r.push(t)}),this.fallenKey=``}model(e){let t=O(e.cut??S);return e.team?`team:${e.headgear}`:e.kind===`gun`?`gun:${e.calibre??`heavy`}`:e.kind===`horse`?`horse:${e.headgear}:${+!!e.cuirass}:${+!!e.lance}:${t}`:`foot:${e.headgear}:${t}:${+!!e.crewPerGun}`}geometryOf(e,t,n=!1){let r=t===-1?`hero`:t===0?`near`:`far`,i=e.cut??S;return n?g(r,e.headgear,{cut:i}):e.team?_(r,e.headgear):e.kind===`gun`?b(e.calibre??`heavy`):e.kind===`horse`?v(r,e.headgear,{cuirass:e.cuirass,lance:e.lance,cut:i}):k(r,e.headgear,{cut:i,crew:!!e.crewPerGun})}bucket(e,t,n,r=!1){let a=t===2?r?`sprite|d`:`sprite`:`${e}|${t}${r?`|d`:``}`,o=this.buckets.get(a);if(o)return o;let s=t===2?`sprite`:n.kind===`gun`?`gun`:n.kind===`horse`?`horse`:`foot`,l=s===`sprite`?this.spriteGeometry.clone():this.geometryOf(n,t,e.startsWith(`officer:`)),u=new d(new Float32Array(4096),4);u.setUsage(h),l.setAttribute(`aSlot`,u),l.instanceCount=0;let f=new p(l,this.materials[s]);if(f.frustumCulled=!1,this.group.add(f),o={key:a,model:s,lod:t,dyn:r,geometry:l,slots:u,mesh:f},s===`foot`||s===`horse`){let e=new c;e.setAttribute(`position`,new i([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),e.setIndex([0,2,1,0,3,2]);let t=new d(new Float32Array(4096),4);e.setAttribute(`aSlot`,t),e.instanceCount=0;let n=new p(e,this.blobMaterial);n.frustumCulled=!1,n.renderOrder=-1,this.group.add(n),o.blob=n,o.blobSlots=t}return this.buckets.set(a,o),o}fallenBucket(e,t,n){let r=`${e}|${n}`,i=this.fallenBuckets.get(r);if(i)return i;let a=this.geometryOf(t,n),o=new d(new Float32Array(1024),4),s=new d(new Float32Array(1024),4);o.setUsage(h),s.setUsage(h),a.setAttribute(`aBody`,o),a.setAttribute(`aWho`,s),a.instanceCount=0;let c=new p(a,this.fallenMaterial);return c.frustumCulled=!1,this.group.add(c),i={key:r,geometry:a,body:o,who:s,mesh:c},this.fallenBuckets.set(r,i),i}groundAt(e,t){let n=this.uniforms.uHeight.value,r=this.uniforms.uHRect.value,i=n?.image,a=this.uniforms.uCurve.value*(e*e+t*t);if(!i?.data||!i.width)return-a;let o=i.width,s=i.height,c=i.data,l=Math.min(Math.max((e-r.x)/r.z,0),o-1.001),u=Math.min(Math.max((t-r.y)/r.w,0),s-1.001),d=Math.floor(l),f=Math.floor(u),p=l-d,m=u-f,h=f*o+d,g=c[h],_=c[h+1],v=c[h+o],y=c[h+o+1];return(p+m<1?g+(_-g)*p+(v-g)*m:y+(v-y)*(1-p)+(_-y)*(1-m))-a}manAt(e,t,n){let r=this.units[e],i=this.poses[e],a=this.alive[e],o=this.lines[e],s=Math.fround($(e,t<0?7001+(-1-t):t)),c=e=>t<0?F(e,-1-t,r.officers??0,a,o):P(e,t,s,a,o),l=c(i.form);if(!l)return!1;let u=Math.cos(i.yaw),d=Math.sin(i.yaw),f=i.x+u*l.x-d*l.z,p=i.z+d*l.x+u*l.z,m=i.formTo?i.blend??0:0;if(m>0){let e=c(i.formTo);if(!e)return!1;let t=i.yawTo??i.yaw,n=Math.cos(t),r=Math.sin(t),a=i.x+(i.toX??0)+n*e.x-r*e.z,o=i.z+(i.toZ??0)+r*e.x+n*e.z,l=Math.hypot(a-f,o-p),u=Math.max(i.span??6,1),d=m*u,h=j(s*19.3)*Math.min(20,.25*u),g=Math.max(.85,l/Math.max(1,u-h-4)),_=l<.05?m:Math.min(1,Math.max(0,(d-h)*g/l));f+=(a-f)*_,p+=(o-p)*_}return n[0]=f,n[1]=p,!0}update(e,t){this.uniforms.uTime.value=t,this.uniforms.uEye.value.copy(e.position);let n=this.data,r=e.position;for(let e=0;e<this.units.length;e++){let t=this.units[e],i=this.poses[e],a=e*z*4,o=Math.max(0,Math.min(t.men,Math.round(i.alive*t.men)));n[a]=i.x,n[a+1]=i.z,n[a+2]=i.yaw,n[a+3]=L[i.form],n[a+4]=t.files,n[a+5]=t.ranks,n[a+6]=t.fileSpacing,n[a+7]=t.rankSpacing,n[a+8]=R[i.gait],n[a+9]=i.odometer,n[a+10]=i.stride??t.stride,n[a+11]=t.palette,n[a+12]=L[i.formTo??i.form],n[a+13]=i.formTo?i.blend??0:0,n[a+14]=o,n[a+15]=i.volley??-1e6,n[a+16]=t.columnFiles,n[a+17]=t.crewPerGun??8,n[a+18]=t.men,n[a+19]=+!!i.free,n[a+20]=i.yawTo??i.yaw,n[a+21]=i.toX??0,n[a+22]=i.toZ??0,n[a+23]=i.span??6,n[a+24]=i.cycle??0,n[a+25]=t.officers??0,n[a+26]=0,n[a+27]=0;let s=i.formTo?0:i.form===`line`?Math.ceil(o/Math.max(t.ranks,1))*t.fileSpacing*.5:i.form===`column`?t.columnFiles*t.fileSpacing*.5:0,c=r.x-i.x,l=r.z-i.z,u=Math.cos(i.yaw),d=Math.sin(i.yaw),f=Math.max(-s,Math.min(s,c*u+l*d));this.dist[e]=Math.hypot(c-u*f,r.y-this.groundAt(i.x,i.z),l-d*f);let p=o>0;p!==this.shown[e]&&(this.shown[e]=p,this.dirty=!0),this.alive[e]=o}let i=this.order;i.length=0;for(let e=0;e<this.units.length;e++)this.shown[e]&&i.push(e);i.sort(this.byDistance);let a=0,o=0;for(let e of i){let t=this.lodOf[e],n=this.dist[e],r=this.units[e],i=r.men,s=r.kind===`gun`?n<V?0:n<H?2:3:n<K?-2:n<V?1:n<H?2:3;s===1&&a+i>this.budget.mid&&(s=2),s===2&&o+i>this.budget.far&&(s=3),s===1?a+=i:s===2&&(o+=i),s!==t&&(this.lodOf[e]=s,this.dirty=!0)}this.tex.needsUpdate=!0,this.dirty&&this.refill(),this.split(r),this.drawn.hero=this.drawnSplit.hero,this.drawn.near=this.drawnSplit.near+this.drawnStatic.near,this.drawn.mid=this.drawnSplit.mid+this.drawnStatic.mid,this.drawn.far=this.drawnStatic.far+this.drawnSplit.far,this.gatherFallen(e.position,t)}room(e,t){let n=e.slots.array;if(n.length<t*4){let r=n;n=new Float32Array(Math.ceil(t*1.5+16)*4),n.set(r),e.slots=new d(n,4),e.slots.setUsage(h),e.geometry.dispose(),e.geometry.setAttribute(`aSlot`,e.slots),e.blob&&(e.blobSlots=new d(new Float32Array(n.length),4),e.blobSlots.setUsage(h),e.blob.geometry.dispose(),e.blob.geometry.setAttribute(`aSlot`,e.blobSlots))}return n}close(e,t){e.geometry.instanceCount=t,e.slots.needsUpdate=!0,e.blob&&e.blobSlots&&(e.blobSlots.array.set(e.slots.array.subarray(0,t*4)),e.blobSlots.needsUpdate=!0,e.blob.geometry.instanceCount=e.lod<=0?t:0)}refill(){this.dirty=!1;let e=new Map,t=[];for(let n=0;n<this.units.length;n++){let r=this.units[n],i=this.lodOf[n];if(!this.shown[n]||i===-2)continue;if(i===3){t.push(n);continue}let a=this.bucket(this.model(r),i,r),o=e.get(a);o||e.set(a,o=[]),o.push(n)}this.drawnStatic.near=0,this.drawnStatic.mid=0,this.drawnStatic.far=0;for(let t of this.buckets.values()){if(t.dyn)continue;let n=e.get(t)??[],r=t.lod===1&&t.model===`foot`,i=this.room(t,n.reduce((e,t)=>e+this.units[t].men+(r?this.units[t].officers??0:0),0)),a=0;for(let e of n){let t=this.units[e],n=t.kind===`horse`?1:t.kind===`gun`?2:0;for(let r=0;r<t.men;r++)i[a*4]=e,i[a*4+1]=r,i[a*4+2]=$(e,r),i[a*4+3]=n,a++;if(r)for(let n=0;n<(t.officers??0);n++)i[a*4]=e,i[a*4+1]=-1-n,i[a*4+2]=$(e,7001+n),i[a*4+3]=n%6<3?3:4,a++}this.close(t,a),t.lod===0?this.drawnStatic.near+=a:t.lod===1?this.drawnStatic.mid+=a:this.drawnStatic.far+=a}let n=this.blockRows.array;t.forEach((e,t)=>{n[t]=e}),this.blockRows.needsUpdate=!0,this.blockMesh.geometry.instanceCount=t.length,this.drawn.blocks=t.reduce((e,t)=>e+this.units[t].men,0)}split(e){let t=this.splitRows;t.length=0;for(let e=0;e<this.units.length;e++)this.shown[e]&&this.lodOf[e]===-2&&t.push(e);if(!t.length&&!this.hadSplit)return;this.hadSplit=t.length>0;let n=0;for(let e of t)n+=this.alive[e]+(this.units[e].kind===`foot`?this.units[e].officers??0:0);if(this.sRow.length<n){let e=Math.ceil(n*1.5);this.sRow=new Int32Array(e),this.sNum=new Int32Array(e),this.sKind=new Int8Array(e),this.sDist=new Float32Array(e)}let r=this.xz,i=this.bins;i.fill(0);let a=0;for(let n of t){let t=this.units[n],o=+(t.kind===`horse`),s=this.alive[n],c=t.kind===`foot`?t.officers??0:0;for(let t=-c;t<s;t++){let s=t<0?-1-(c+t):t;if(!this.manAt(n,s,r))continue;let l=Math.hypot(r[0]-e.x,this.groundAt(r[0],r[1])-e.y,r[1]-e.z);this.sRow[a]=n,this.sNum[a]=s,this.sKind[a]=s<0?(-1-s)%6<3?3:4:o,this.sDist[a]=l;let u=Math.floor(l*2);u<i.length&&i[u]++,a++}}let o=Math.min(this.budget.hero,Math.round(this.budget.near*.3)),s=0,c=0;for(let e=0;e<i.length;e++){let t=(e+1)/2;if(t>ne||s+i[e]>o)break;s+=i[e],c=t}c<7&&(c=0);let l=0,u=c;for(let e=Math.floor(c*2);e<i.length;e++){let t=(e+1)/2;if(t>re||l+i[e]>this.budget.near)break;l+=i[e],u=t}u-c<17&&(u=c);let d=1/0;if(a>this.budget.mid){let e=0;for(let t=0;t<i.length;t++)if(e+=i[t],e>this.budget.mid){d=t/2;break}d=Math.min(d,K),u=Math.min(u,d)-W-G,u<c+16+1&&(u=c)}this.uniforms.uCuts.value.set(c,U,u,W);let f=c-U-G,p=c+U+G,m=u-W-G,h=u+W+G,g=this.fill;for(let e of this.buckets.values())e.dyn&&g.set(e,0);let _=(e,t,n)=>{let r=g.get(e)??0,i=this.room(e,r+1),a=this.sRow[t],o=this.sNum[t];i[r*4]=a,i[r*4+1]=o,i[r*4+2]=$(a,o<0?7001+(-1-o):o),i[r*4+3]=this.sKind[t]+10*n,g.set(e,r+1)},v=(e,t,n)=>{let r=this.units[e];return t===3&&n<1?this.bucket(`officer:${r.headgear}:${O(r.cut??S)}`,n,r,!0):this.bucket(this.model(r),n,r,!0)};for(let e=0;e<a;e++){let t=this.sRow[e],n=this.sKind[e],r=this.sDist[e];c>0&&r<f?_(v(t,n,-1),e,0):c>0&&r<=p?(_(v(t,n,-1),e,1),_(v(t,n,0),e,u>c?2:0)):u>c&&r<m?_(v(t,n,0),e,0):u>c&&r<=h?(_(v(t,n,0),e,3),_(v(t,n,1),e,4)):_(r<d||n>=3?v(t,n,1):this.bucket(`sprite`,2,this.units[t],!0),e,0)}this.drawnSplit.hero=0,this.drawnSplit.near=0,this.drawnSplit.mid=0,this.drawnSplit.far=0;for(let[e,t]of g)this.close(e,t),e.lod===-1?this.drawnSplit.hero+=t:e.lod===0?this.drawnSplit.near+=t:e.lod===1?this.drawnSplit.mid+=t:this.drawnSplit.far+=t}gatherFallen(e,t){if(!this.fallen.length)return;let n=Math.floor(t/30),r=`${Math.round(e.x/12)},${Math.round(e.z/12)},${n}`;if(r===this.fallenKey)return;this.fallenKey=r;let i=new Map,a=(n+1)*30,o=q,s=Math.floor((e.x-o)/Z),c=Math.floor((e.x+o)/Z),l=Math.floor((e.z-o)/Z),u=Math.floor((e.z+o)/Z),f=0;for(let t=s;t<=c;t++)for(let n=l;n<=u;n++)for(let r of this.cells.get(Q(t,n))??[]){let t=this.fallen[r];if(t.t>a)continue;let n=Math.hypot(t.x-e.x,t.z-e.z);if(n>o)continue;let s=this.units[t.row],c=n<B?0:1,l=`${this.model(s)}|${c}`,u=i.get(l);u||i.set(l,u={spec:s,lod:c,items:[]}),u.items.push(t),f++}for(let e of this.fallenBuckets.values())e.geometry.instanceCount=0;for(let[e,t]of i){let n=this.fallenBucket(e.slice(0,e.lastIndexOf(`|`)),t.spec,t.lod);if(n.body.array.length<t.items.length*4){let e=Math.ceil(t.items.length*1.5)*4;n.body=new d(new Float32Array(e),4),n.who=new d(new Float32Array(e),4),n.body.setUsage(h),n.who.setUsage(h),n.geometry.dispose(),n.geometry.setAttribute(`aBody`,n.body),n.geometry.setAttribute(`aWho`,n.who)}let r=n.body.array,i=n.who.array;t.items.forEach((e,n)=>{r.set([e.x,e.z,e.yaw,e.t],n*4),i.set([this.units[e.row].palette,e.variant&1,e.seed,+(t.spec.kind===`horse`)],n*4)}),n.body.needsUpdate=!0,n.who.needsUpdate=!0,n.geometry.instanceCount=t.items.length}this.drawn.fallen=f}terrain(e,t){this.uniforms.uShade.value=e,this.uniforms.uShadeOn.value=+!!e,this.uniforms.uCurve.value=t}light(e,t,n,r,i){this.uniforms.uSun.value.copy(e).normalize(),this.uniforms.uSky.value.copy(t),this.uniforms.uGround.value.copy(n),this.uniforms.uFog.value.copy(r),this.uniforms.uFogDensity.value=i}dispose(){for(let e of this.buckets.values())e.geometry.dispose(),e.blob?.geometry.dispose();for(let e of this.fallenBuckets.values())e.geometry.dispose();for(let e of Object.values(this.materials))e.dispose();this.fallenMaterial.dispose(),this.blobMaterial.dispose(),this.blockMesh.geometry.dispose(),this.spriteGeometry.dispose(),this.blockMesh.material.dispose(),this.tex.dispose(),this.palTex.dispose(),this.emptyAir.dispose()}},Z=64,Q=(e,t)=>(e+4096)*8192+(t+4096),ge=(e,t)=>Q(Math.floor(e/Z),Math.floor(t/Z)),_e=e=>e-Math.floor(e),$=(e,t)=>_e(Math.sin((e*7919+t*104729)*1e-4)*43758.5453),ve=`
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
}`,ye=`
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
}`,be=class{max;mesh;origin;puff;dir;geometry=new c;shown=``;uniforms;constructor(e,t=8e3){this.max=t;let n=this.geometry;n.setAttribute(`position`,new i([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),n.setIndex([0,1,2,0,2,3]),this.origin=new d(new Float32Array(t*4),4),this.puff=new d(new Float32Array(t*4),4),this.dir=new d(new Float32Array(t*2),2),n.setAttribute(`aOrigin`,this.origin),n.setAttribute(`aPuff`,this.puff),n.setAttribute(`aDir`,this.dir),n.instanceCount=0,this.uniforms={uTime:e.uTime,uSun:e.uSun,uSunColour:e.uSunColour,uSky:e.uSky,uFog:e.uFog,uFogDensity:e.uFogDensity,uEye:e.uEye,uWind:{value:new u(0,0)}},this.mesh=new p(n,new f({vertexShader:ve,fragmentShader:ye,uniforms:this.uniforms,transparent:!0,depthWrite:!1})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=5}update(e,t){let n=t.filter(t=>e>=t.t&&e-t.t<=t.life),r=n.map(e=>e.t.toFixed(2)+e.x.toFixed(0)).join(`|`);if(r===this.shown)return;this.shown=r;let i=this.origin.array,a=this.puff.array,o=this.dir.array,s=0;for(let e of n){let t=Math.sin(e.yaw),n=-Math.cos(e.yaw),r=Math.cos(e.yaw),c=Math.sin(e.yaw);for(let l=0;l<e.count&&s<this.max;l++,s++){let u=e.count>1?(l/(e.count-1)-.5)*e.width:0,d=Math.sin(e.t*12.9898+l*78.233+e.x)*43758.5453%1;i.set([e.x+r*u+t*1.5,e.y,e.z+c*u+n*1.5,e.t+Math.abs(d)*.4],s*4),a.set([Math.abs(d)*97,e.size,e.life,e.push],s*4),o.set([t,n],s*2)}}this.geometry.instanceCount=s,this.origin.needsUpdate=!0,this.puff.needsUpdate=!0,this.dir.needsUpdate=!0}dispose(){this.geometry.dispose(),this.mesh.material.dispose()}};export{I as a,M as i,he as n,j as o,$ as r,P as s,be as t};
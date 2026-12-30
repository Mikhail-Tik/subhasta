import{Xt as e,gn as t,nn as n,on as r,yn as i,yt as a}from"./three-D7M2QiQq.js";import{D as o,t as s,u as c}from"./stand-r2hU61P5.js";var l=.34,u=.56,d=4,f=2.4,p=.03;function m(e,t){let n=Math.floor(t),r=Math.abs(e);return e<0&&n===0?Math.min(.5,.1*r):(s[n===4&&r<9?6:n===5&&r>5.3?7:n]??0)*r*c(t).stout}var h=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function g(e,t,n,r,i=n){let a=e+(t?u:l),o=1-Math.abs(n)/(d*(e+l));return o<=0?0:a*Math.min(1,Math.max(-1,i/p))*o*(1-h(.7*a,e+f,Math.abs(r)))}var _=class{trees;data=new Float32Array(165888);texture=new a(this.data,576,72,i,r);at=new e(0,0,0,0);eye=new n;far=new Float32Array(41472);x=NaN;z=NaN;listed=-1;spilt=0;constructor(e){this.trees=e,this.texture.minFilter=this.texture.magFilter=t}update(e,t){if(this.at.z=1-h(90*.7,112,t),this.eye.set(e.x,e.z),this.at.z<=0)return;this.trees.update(e);let n=Math.round(e.x/48)*48,r=Math.round(e.z/48)*48;(n!==this.x||r!==this.z||this.listed!==this.trees.listed)&&(this.x=n,this.z=r,this.listed=this.trees.listed,this.fill(n-144,r-144))}fill(e,t){let n=this.data.fill(0),r=this.far.fill(1/0),i=this.trees.list,a=0;this.spilt=0;for(let o=0;o<this.trees.count*4;o+=4){let s=i[o]-e,c=i[o+1]-t;if(s<-8||c<-8||s>296||c>296)continue;let u=m(i[o+2],i[o+3]);if(u<=0)continue;let p=Math.hypot(d*(u+l),u+f);for(let e=Math.max(0,Math.floor((s-p)/4));e<=Math.min(71,Math.floor((s+p)/4));e++)for(let t=Math.max(0,Math.floor((c-p)/4));t<=Math.min(71,Math.floor((c+p)/4));t++){let i=s-(e+.5)*4,o=c-(t+.5)*4,l=Math.hypot(Math.max(0,Math.abs(i)-2),Math.max(0,Math.abs(o)-2));if(l>=p)continue;let d=(t*72+e)*8,f=i,m=o,h=u,g=l-p;for(let e=0;e<8;e++){if(!(g<r[d+e]))continue;let t=(d+e)*4,i=r[d+e],a=n[t],o=n[t+1],s=n[t+2];if(n[t]=f,n[t+1]=m,n[t+2]=h,r[d+e]=g,f=a,m=o,h=s,g=i,g===1/0)break}g!==1/0&&this.spilt++,a=1}}this.at.set(e,t,this.at.z,a),this.texture.needsUpdate=!0}round(e,t,n,r,i,a=!1,o=0,s=0){i[0]=e,i[1]=t;let c=a?this.at.w:this.at.z*this.at.w*(1-h(90,112,Math.hypot(e-this.eye.x,t-this.eye.y)));if(c<=0)return;let l=Math.floor((e-this.at.x)/4),u=Math.floor((t-this.at.y)/4);if(l<0||u<0||l>=72||u>=72)return;let d=e-this.at.x-(l+.5)*4,f=t-this.at.y-(u+.5)*4,p=Math.cos(n),m=Math.sin(n),_=0;for(let e=0,t=(u*72+l)*8*4;e<8&&this.data[t+2]>0;e++,t+=4){let e=d-this.data[t],n=f-this.data[t+1],i=e*p+n*m;_+=g(this.data[t+2],r,i,e*m-n*p,i-o*p-s*m)}i[0]=e+p*_*c,i[1]=t+m*_*c}dispose(){this.texture.dispose()}},v=e=>Number.isInteger(e)?e.toFixed(1):String(e),y=`
uniform highp sampler2D uWoods; uniform vec4 uWoodsAt; uniform vec2 uWoodsEye;
vec2 roundTrunks(vec2 p, vec2 sway, float yaw, bool horse) {
 float how = uWoodsAt.z * uWoodsAt.w;
 if (how <= 0.0) return p;
 how *= 1.0 - smoothstep(${v(90)}, ${v(112)}, distance(p, uWoodsEye));
 vec2 q = (p - uWoodsAt.xy) / ${v(4)}, c = floor(q);
 if (how <= 0.0 || c.x < 0.0 || c.y < 0.0 || c.x > ${v(71)} || c.y > ${v(71)}) return p;
 q = (q - c - 0.5) * ${v(4)};
 vec2 side = vec2(cos(yaw), sin(yaw)); float by = 0.0, own = dot(sway, side);
 for (int j = 0; j < 8; j++) {
 vec4 t = texelFetch(uWoods, ivec2(int(c.x) * 8 + j, int(c.y)), 0);
 if (t.z <= 0.0) break;
 vec2 v = q - t.xy; float e = dot(v, side), a = abs(v.x * side.y - v.y * side.x);
 float w = t.z + (horse ? ${v(u)} : ${v(l)}), u = 1.0 - abs(e) / (${v(d)} * (t.z + ${v(l)}));
 if (u > 0.0) by += w * clamp((e - own) / ${v(p)}, -1.0, 1.0) * u * (1.0 - smoothstep(0.7 * w, t.z + ${v(f)}, a));
 }
 return p + side * by * how;
}
`,b={privates:[164.7,6.7],grenadiers:[170,5],jaegers:[161,5],strelki:[160,4],guard:[176,5],fusiliers:[164.5,6],frGrenadiers:[171,5],voltigeurs:[157,4],frLight:[162,5],frGuard:[173,5]};function x(e,t=!1){let n=e.side===`russia`,r=/дивизия|корпус|арьергард|колонна/i.test(e.name),i=b;return t?n?i.strelki:i.voltigeurs:e.arm===`guard`||/^гвардейская пехота/i.test(e.name)?n?i.guard:i.frGuard:e.arm===`grenadiers`||/гренад[её]рская дивизия/i.test(e.name)?n?i.grenadiers:i.frGrenadiers:e.arm===`light-infantry`||!r&&/егерск|л[её]гкий полк/i.test(e.name)?n?i.jaegers:i.frLight:n?i.privates:i.fusiliers}var S={out:.3,loose:.08},C=e=>{let t=Math.min(.992,Math.max(.008,e));return(t**.135-(1-t)**.135)/.1975};function w(e,t,n,r,[i,a]=b.privates){let s=o(t*23.7);if(r&&e>=0&&o(t*29.3)>=S.out){let t=Math.max(1,n.ranks),r=Math.max(1,n.columnFiles)*.5,i=(Math.floor(e/t)+.5)/r,a=e%t;s=((a<.5?2:+(a>1.5))+(i-Math.floor(i)))/3+(s-.5)*2*S.loose}return(i+a*C(s))/167}var T=([e,t])=>Math.round(e*10)+t/20,E=e=>Number.isInteger(e)?e.toFixed(1):String(e),D=`
float statureOf(float n, float seed, vec4 g, vec4 h, bool companies, float tall) {
 float p = hash11(seed * 23.7);
 if (companies && n > -0.5 && hash11(seed * 29.3) >= ${E(S.out)}) {
 float R = max(1.0, g.y), file = floor(n / R + 0.0001), r = n - file * R;
 p = ((r < 0.5 ? 2.0 : r > 1.5 ? 1.0 : 0.0) + fract((file + 0.5) / (max(1.0, h.x) * 0.5))) / 3.0 + (p - 0.5) * ${E(2*S.loose)};
 }
 p = clamp(p, 0.008, 0.992);
 return (floor(tall) * 0.1 + fract(tall) * 20.0 * (pow(p, 0.135) - pow(1.0 - p, 0.135)) / 0.1975) / ${E(167)};
}
`;export{w as a,g as c,T as i,m as l,D as n,y as o,x as r,_ as s,b as t};
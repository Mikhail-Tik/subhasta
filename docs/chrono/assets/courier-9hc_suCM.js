import{G as e,a as t,c as n,o as r}from"./three-Bov6R-17.js";import{B as i,Ct as a,Et as o,It as s,K as c,N as l,R as u,Rt as d,Y as f,Z as p,_t as m,ht as h,in as g,it as _,jt as v,kt as y,ot as b,vn as x,wt as S,xn as C,zt as w}from"./index-CTHQgxl5.js";import{C as T,D as E,E as D,S as O,T as ee,_ as k,a as A,b as j,d as M,f as N,g as P,h as F,i as te,m as I,n as L,o as R,p as z,r as B,s as V,t as ne,u as H,v as U,w as W,y as G}from"./rein-vSwb0inb.js";import{c as K}from"./timemachine-hBbI-NBi.js";var q=[`camp`,`hollow`,`halt`,`field`,`road`,`sentry`,`sleep`,`listen`];function J(e){return q.some(t=>t===e)}function Y(e,t,n){e.reset();let r=(t,n,r=0)=>{e.target=n;for(let n=0;n<t;n++)e.advance(k,r)};r(Math.ceil(I/k),0);let i=t===`hollow`||t===`listen`,a=t===`road`||t===`field`;r(a?130:t===`hollow`?152:i?167:115,0,1);let o=Math.round(n/k);a?(r(574,2),r(99,0),r(100,0,-1),e.look=t===`field`?-1.745-Math.min(n,3)*.22:.32,e.tilt=t===`field`?-.184:-.24,r(o,2)):t===`halt`?(e.look=-.87,r(346,1),e.changeSeat(),r(Math.min(o,424),0),o>424&&(e.changeSeat(),r(o-424,0))):(e.look=i?.266:-.933,e.tilt=i?-.074:-.084,r(o,i?2:1))}function X(e){return Object.hasOwn(z,e)}var re=class{obstacles;ride;target=0;progress=0;back=0;third=!1;side=!1;look=0;tilt=0;directionOfMount=1;stopping=!1;noRoom=!1;accumulator=0;buttons=new Set;elapsed=0;cameraPoint=new s;focusPoint=new s;direction=new s;up=new s(0,1,0);right=new s(1,0,0);constructor(e){this.obstacles=e,this.ride=new N(e)}reset(){this.target=this.progress=this.accumulator=this.elapsed=0,this.back=this.look=this.tilt=0,this.third=this.side=this.stopping=this.noRoom=!1,this.directionOfMount=1,this.buttons.clear(),this.ride=new N(this.obstacles)}start(e,t,n=``){this.reset(),this.progress=1,this.target=z[e],this.side=n===`side`,this.third=n===`rear`,this.back=+!!this.third,this.ride=F(e,t,this.obstacles),this.elapsed=I+this.ride.elapsed}get inSaddle(){return this.progress>=1}get eyes(){return this.progress>.775&&this.back<.31&&!this.side}get standing(){return this.progress===0&&this.ride.beside.side!==0}changeSeat(){this.standing?this.directionOfMount=1:this.inSaddle&&(this.stopping=!0,this.target=0)}get time(){return this.elapsed}bind(e,t,n){addEventListener(`keydown`,e=>{let r=e.code;r===`KeyR`?(this.reset(),n()):(r!==`KeyE`&&r!==`KeyW`&&r!==`ArrowUp`||e.repeat||(this.standing||r===`KeyE`&&this.inSaddle?this.changeSeat():t()),(this.progress||this.standing)&&((r.startsWith(`Arrow`)||r===`Space`)&&e.preventDefault(),this.buttons.add(r),e.repeat||(r===`KeyC`&&(this.look=this.tilt=0),this.standing||this.stopping||this.directionOfMount<0||((r===`KeyW`||r===`ArrowUp`)&&(this.target=Math.min(3,this.target+1)),(r===`KeyS`||r===`ArrowDown`)&&(this.target=Math.max(0,this.target-1)),r===`Space`&&(this.target=0),/^Digit[123]$/.test(r)&&(this.target=Number(r.slice(-1))),r===`KeyV`&&(this.third=!this.third)))))}),addEventListener(`keyup`,e=>this.buttons.delete(e.code)),addEventListener(`blur`,()=>{this.buttons.clear(),this.target=0}),e.addEventListener(`pointerdown`,t=>e.setPointerCapture(t.pointerId)),e.addEventListener(`pointermove`,t=>{(this.inSaddle||this.standing)&&e.hasPointerCapture(t.pointerId)&&(this.look=w.clamp(this.look-t.movementX*.006,-2.95,2.95),this.tilt=w.clamp(this.tilt+t.movementY*.004,-.83,.54))}),e.addEventListener(`dblclick`,()=>{this.look=this.tilt=0})}advance(e,t){this.accumulator+=e;let n=this.buttons.has(`KeyA`)||this.buttons.has(`ArrowLeft`),r=this.buttons.has(`KeyD`)||this.buttons.has(`ArrowRight`);for(;this.accumulator>=k;){this.accumulator-=k,this.elapsed+=k;let e=this.ride;if(e.beside.side)e.step(0,0),this.progress=w.clamp(this.progress+this.directionOfMount*k/I,0,1),this.progress===0&&(this.directionOfMount=0),this.inSaddle&&(e.beside.side=0);else if(this.progress=Math.min(1,this.elapsed/I),this.inSaddle){let i=this.stopping?0:t??Number(n)-Number(r);e.step(this.target,i),e.blocked&&(this.target=0),(e.speed||i)&&(this.noRoom=!1),this.back=w.clamp(this.back+(this.third?1:-1)*k/.81,0,1),this.stopping&&!e.speed&&!e.blend&&e.feet.every(e=>e.planted)&&(this.stopping=!1,this.noRoom=!e.landing(),this.noRoom||(this.directionOfMount=-1))}(this.inSaddle||this.standing)&&(this.buttons.has(`KeyQ`)&&(this.look=Math.min(2.84,this.look+k*3.5)),this.buttons.has(`KeyF`)&&(this.look=Math.max(-2.84,this.look-k*3.5)))}}frame(e,t){let n=this.ride,r=this.progress,i=this.cameraPoint,a=this.focusPoint;if(this.side)return i.set(-4.95,1.34,.81),a.set(0,1.226,-.19),i.applyAxisAngle(this.up,n.yaw),a.applyAxisAngle(this.up,n.yaw),i.add(t.position),a.add(t.position),e.position.copy(i),e.fov=35,e.lookAt(a),e.updateProjectionMatrix(),5;let o=P(this.back),s=P((this.back-.25)/.75),c=P(this.back*2.5),l=n.yaw+this.look,u=(t.rotation.x-n.pitch)*(1-o)*P(r),d=.437-.174*o+this.tilt+.15*n.pitch-u*Math.cos(this.look),f=this.direction.set(-Math.sin(l)*Math.cos(d),-Math.sin(d),-Math.cos(l)*Math.cos(d)),p=Math.sin(this.look)*.22;if(i.set(-p,2.297+n.seat-n.lean*.096,-.115-.68*n.lean-.21*Math.sin(this.look)**2),i.applyAxisAngle(this.right,u).applyAxisAngle(this.up,n.yaw).add(t.position),i.y+=c*.576+s*.213,i.x+=4.09*s*Math.sin(l),i.z+=4.09*s*Math.cos(l),a.copy(i).addScaledVector(f,4.6),r<1&&n.beside.side){let e=n.beside.side,o=P((1-r)/.74),s=n.yaw+e*1.24+this.look,c=3.98;f.set(n.x+c*Math.sin(s),t.position.y+1.49+this.tilt*2.2,n.z+c*Math.cos(s));let l=U(n.x,n.z),u=U(f.x,f.z),d=l+.28*(u-l),p=Math.min(d,u),m=Math.max(d,u),h=(e,t)=>P((t-p)/.78)*P((m-e)/.78),g=Math.max(h(-1.37,1.37),h(-4.05,-1.13));f.y+=g*(2.92-Math.min(0,this.tilt*2.2)),i.lerp(f,o),i.y+=1.4*Math.sin(o*Math.PI),a.lerp(f.set(n.x,t.position.y+1.22,n.z),o)}else if(r<1){let e=P(r/.71),t=1-P((r-.56)/.44);i.x+=t*(.87-.48*r),i.z+=t*(.81-.3*r),i.y+=t*.98,i.lerp(f.set(-.38,1.43,5.05),1-e),a.lerp(f.set(-.92,1.52,0),1-P((r-.19)/.81)),a.lerp(f.set(.12,1.04,0),1-P(r/.31))}e.fov=34+P(r)*(36-15*o)+(n.beside.side?9*(1-P(r)):0),e.position.copy(i),e.lookAt(a),e.updateProjectionMatrix();let m=w.clamp(d*.8,-.29,.35)*P(r)*(1-o);if(m){e.rotateX(m);let t=w.degToRad(e.fov*.5),n=Math.tan(t-m),r=Math.tan(t+m),i=e.projectionMatrix.elements;i[5]=2/(n+r),i[0]=i[5]/e.aspect,i[9]=(n-r)/(n+r),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}return 5.08-P(r)*(3.81-3.46*o)}},Z=[[-3.28,-.75,1.05,.49],[6.7,-7.43,1.54,-.32],[7.34,-8.5,1.04,-.12],[-5.5,-14,.94,-.6]];function ie(e,t){let n=14848,r=W(94),i=new m(new Float32Array(n*12),3),a=new m(new Float32Array(n*4),1),l=new m(new Uint16Array(n*6),1),u=0;function d(e,t,n,r,o=0){let s=u*4;i.setXYZ(s,e.x-n,e.y,e.z),i.setXYZ(s+1,e.x+n,e.y,e.z),i.setXYZ(s+2,t.x-r,t.y,t.z),i.setXYZ(s+3,t.x+r,t.y,t.z),a.array.fill(o,s,s+4),u++}function f(e,t,n,i){let a=new s(e,j(e,t)-.1,t),o=a;for(let e=1;e<17;e++){let t=a.clone().add(new s((i*e*.27+Math.sin(e*.6)*.075)*n,e*.44*n,Math.sin(e*.81)*.07*n));if(d(o,t,(.178-e*.009)*n,(.169-e*.009)*n),o=t,!(e<5))for(let i=0;i<3;i++){let a=e*2.4+i*2.08,o=n*(.72+1.35*r())*(1-e*.019),c=new s(Math.cos(a)*o,o*(.2+.5*r()),Math.sin(a)*o),l=t;for(let e=0;e<7;e++){let t=l.clone().addScaledVector(c,.18);if(t.y+=n*(.15-.045*e+r()*.12),t.x+=(r()-.5)*.25*n,d(l,t,n*(.04-.005*e),n*(.035-.005*e)),l=t,!(e<2))for(let e=0;e<3;e++){let e=l,t=(.15+1.3*r())*n,i=n*(r()-.5)*.086;for(let a=0;a<9;a++){let o=e.clone().add(new s(i+(r()-.5)*.048,-t*(a+1)/51,.018*n));d(e,o,.003*n,.002*n);let c=n*(.01+r()*.019),l=o.clone().add(new s(n*(r()-.5)*.052,-c*.86,.012)),u=l.clone().add(new s(l.x-o.x,-c*1.49,.006)),f=.35+.65*r();d(o,l,.002,c,f),d(l,u,c,8e-4,f),e=o}}}}}}for(let e=0;e<n;e++){let t=e*4;l.setXYZ(e*6,t,t+1,t+2),l.setXYZ(e*6+3,t+1,t+3,t+2)}let p=new c({uniforms:{...e,barkColor:{value:t.bark},barkRelief:{value:t[`bark-H`]},barkNR:{value:t[`bark-NR`]}},side:2,vertexShader:`
 uniform float time;
 varying vec3 pos;
 varying float green;
 attribute float leaf;
 void main(){
 pos=position;
 pos.x+=leaf*.02*sin(time*1.6+pos.z+pos.y*2.);
 green=leaf;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,fragmentShader:T+`
 varying float green;
 uniform sampler2D barkColor,barkRelief,barkNR;
 void main(){
 vec2 uv=vec2(pos.x+.34*pos.z,pos.y)*vec2(1.4,.82);
 vec3 rough=texture2D(barkNR,uv).rgb;
 vec3 bark=texture2D(barkColor,uv).rgb;
 float h=texture2D(barkRelief,uv).r;
 vec3 colour=vec3(.117,.137,.157)*(.28+h*1.35+.3*rough.x-.15*rough.z)+bark*.205;
 vec3 c=mix(colour,vec3(.032,.048,.05)+vec3(.12,.14,.087)*green,step(.01,green));
 paint(air(c,pos));
 }`}),g=new o;for(let[e,t,n,r]of Z){u=0,f(e,t,n,r);let o=new h;o.setAttribute(`position`,i.clone()),o.setAttribute(`leaf`,a.clone()),o.setIndex(l),o.computeBoundingSphere(),o.boundingSphere.radius+=.02,g.add(new b(o,p))}return g}function ae(){return[...E.map(([e,t,n])=>[t,n,e===`asleep`||e===`mend`?.59:.41,!0]),...R.map(([e,t])=>[e,t,.82,!0]),...Z.map(([e,t,n])=>[e,t,n*.209,!0]),...Z.map(([e,t,n,r])=>[e+r*.96,t,n*.16,!0]),...V,...M,[1.69,-2.55,.24],[2.2,-2.94,.24],[3.67,-13.16,.24],[4.23,-12.72,.24],[3.18,-1.14,.22],[3.67,-1.14,.24],[1.91,.57,.26],[1.88,.94,.19],[1.63,.93,.135],[2.22,.18,.12]]}var Q=[`Бородино  ·  27 августа (8 сентября) 1812 года`,`E · сесть или спешиться     W / S · ход     A / D · поворот     Пробел · стой     V · вид`,`Мышь · оглянуться     C · прямо     R · к началу     I · дальше`,`На рассвете Кутузов продиктовал донесение государю. Пакет у вас.`,`О победе в донесении нет ни слова. Армия отходит к Можайску.`,`Имя гонца неизвестно. Молодой офицер, его одежда и конь — допущение.`,`Место диктовки, расположение лагеря, дорога и погода — допущение.`,`Люди у огня, брошенные вещи, маршрут колонны и повозки — допущение.`,`Сломанные оси, деревья и следы боя на поле — допущение.`,`Жесты, голоса, посадка и путь гонца — допущение.`,`А. И. Михайловский-Данилевский. Описание Отечественной войны 1812 года. Ч. 2, 1840, с. 253.`,`М. И. Богданович. История Отечественной войны 1812 года. Т. 2, 1859, с. 229–230.`,`А. В. Висковатов. Ч. 16, рис. 2190 — профиль офицера. Ч. 10, рис. 1308 — сума гренадера.`];function oe(e){document.title=`Рассвет гонца · Бородино`;let t=document.createElement(`div`),n=document.createElement(`button`),r=document.createElement(`button`),i=window.frameElement,a=i?.getAttribute(`data-home`);t.append(n),a&&(r.textContent=`Esc · `+a,r.onclick=()=>i?.dispatchEvent(new Event(`return`)),t.append(r)),n.type=`button`,n.setAttribute(`aria-description`,`О донесении, источниках и допущениях. Нажмите для продолжения.`),t.style.cssText=`
    display:flex; align-items:baseline; gap:1.2em;
    position: absolute; bottom: 3.7vh; left: 50%; transform:translateX(-50%);
    color: #f6e9ce; font: 500 clamp(14px,1.2vw,30px) Georgia,serif;
    letter-spacing:.024em; text-shadow:0 1px 4px #0a0b12,0 2px 12px #020208;
    background:none; border:0; padding: .38em; white-space:nowrap; cursor:pointer;
  `,n.style.cssText=r.style.cssText=`padding:0;color:inherit;background:none;border:0;font:inherit;letter-spacing:inherit;cursor:pointer;text-shadow:inherit`,r.style.opacity=`.78`;let o=0,s=``,c=0;function l(e){o=e%Q.length,t.style.opacity=o||s?`1`:String(1-c),n.textContent=o===0&&s?s:Q[o],t.style.fontSize=`clamp(15px,1.16vw,30px)`,t.offsetWidth>innerWidth*.94&&(t.style.fontSize=parseFloat(getComputedStyle(t).fontSize)*innerWidth*.94/t.offsetWidth+`px`)}n.addEventListener(`click`,()=>l(o+1)),addEventListener(`keydown`,e=>{e.key===`Escape`&&(e.preventDefault(),o||!a?l(0):r.click()),e.code===`KeyI`&&l(o+1)}),addEventListener(`resize`,()=>l(o)),e.appendChild(t),l(0);let u=!1;return(e,n=!1,r=!1,i=0)=>{i!==c&&(c=i,!o&&!s&&(t.style.opacity=String(1-c)));let a=n?`Тесно. Для спуска нужно место сбоку.`:r?`E · снова в седло`:e?``:`Вы — гонец. Пакет для государя у вас.   E · в седло   I · о донесении`;a!==s&&(s=a,l(o)),u!==e&&(u=e,t.style.top=e?`2.5vh`:``,t.style.bottom=e?``:`3.7vh`,t.style.left=e?`2.4vw`:`50%`,t.style.transform=e?`none`:`translateX(-50%)`)}}function se(e,t){let n=new v(1,1,{colorSpace:x,generateMipmaps:!0,minFilter:g,depthTexture:new p(1,1,C)}),r={plate:{value:n.texture},zMap:{value:n.depthTexture},focus:{value:4.7},aperture:{value:1},arrival:{value:0},pixel:{value:new d},near:{value:t.near},far:{value:t.far}},a=new b(new f(2,2),new c({depthWrite:!1,depthTest:!1,uniforms:r,vertexShader:`
 varying vec2 v;
 void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
 `,fragmentShader:`
 uniform sampler2D plate,zMap;
 uniform vec2 pixel;
 uniform float near,far,focus,aperture,arrival;
 varying vec2 v;
 void main(){
 float z=texture2D(zMap,v).r;
 float d=near*far/(far+z*(near-far));
 float coc=abs(1.-focus/d);
 float l=log2(1.+aperture*max(0.,coc-.16)*min(15.,11./focus)*(.00092/pixel.y));
 vec3 raw=textureLod(plate,v,0.).rgb;
 vec3 c=textureLod(plate,v,clamp(l,0.,4.)).rgb;
 vec3 spread=textureLod(plate,v,4.).rgb;
 vec3 wide=textureLod(plate,v,6.).rgb;
 c+=.19*max(vec3(0.),spread-vec3(.14))+.24*max(vec3(0.),wide-vec3(.1));
 c+=.13*(raw-textureLod(plate,v,1.).rgb)*(1.-smoothstep(.0,1.,l));
 c=sqrt(max(c,vec3(.0001)));
 float grey=dot(c,vec3(.25,.6,.15));
 c=mix(vec3(grey),c,.82);
 vec2 e=2.*v-1.;
 c=c*vec3(.95,1.,1.065)*(1.-.17*dot(e,e))+.021*vec3(.48,.67,1.);
 c+=arrival*(c*.061*dot(e,e)+vec3(.046,.037,.028)*(1.+e.y)*.39);
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
 gl_FragColor=vec4(c+grain*.024,1.);
 }`}));return a.frustumCulled=!1,e.info.autoReset=!1,{async prepare(r){e.setRenderTarget(n),await e.compileAsync(r,t),e.setRenderTarget(null),await e.compileAsync(a,t),await K(e);let o=new i(96,1,.1,120);o.position.set(0,6,15),o.lookAt(0,0,-4),n.viewport.set(0,0,1,1),e.setRenderTarget(n),e.render(r,o),n.viewport.set(0,0,n.width,n.height),e.setRenderTarget(null)},depart(e){r.arrival.value=e},focus(e,t=1){r.focus.value=e,r.aperture.value=t},resize(e,t){n.setSize(e,t),r.pixel.value.set(1/e,1/t)},draw(r){e.info.reset(),e.setRenderTarget(n),e.render(r,t),e.setRenderTarget(null),e.render(a,t)}}}function ce(e){let t=Array.from({length:10},()=>({box:new a,count:0,end:0})),n=t[0],r=0,i=0,o=new s;function l(e,t,r,a,s){p.setXYZ(i,e,t,r),g.setXY(i,a,s),n.box.expandByPoint(o.fromBufferAttribute(p,i++))}function u(e,t,r){v[n.end++]=e,v[n.end++]=t,v[n.end++]=r}function d(e){let a=W(812);function o(t,a,o,s,c,d,f,p,m){if(e){r+=m?26:5,n.count+=m?30:9;return}let h=i;if(l(t-f,a,o,p,0),l(t+f,a,o,p,0),l(t+.38*s-f*.64,a+.61*d,o+c*.4,p,.59*d),l(t+.38*s+f*.64,a+.61*d,o+c*.4,p,.59*d),l(t+s,a+d,o+c,p,d),u(h,h+1,h+2),u(h+1,h+3,h+2),u(h+2,h+3,h+4),m)for(let e=0;e<7;e++){let n=i,r=e*.14,f=t+s*(.68+.3*r)+.004*r*r,m=a+d*(.81+.18*r);l(f-.003,m,o+c,p*.68,d*.72),l(f+.003,m,o+c,p*.63,d*.72),l(f+.009*(e%2?1:-1),m+.021,o+c,p*.8,d*.74),u(n,n+1,n+2)}}for(let e=0;e<25400;e++){let e=6.9-26.7*a()**2.3,r=(a()-.5)*(10+Math.max(0,-e)*2),i=.5+.23*Math.sin(5*r+2*e)+.15*Math.cos(7*e-r)+.19*Math.sin(9*r-8*e),s=Math.abs(r-.8-.5*Math.sin(e*.64)+.08*e),c=Math.min(s-.632,Math.hypot(r-2.8,e+2)-1.35,Math.hypot((r+.94)*.66,e)-.55);if(c<-.38||c<.09+a()*.54-i*.49&&a()>.08)continue;n=t[Math.max(0,Math.floor(e)+3)];let l=a()*.69+i*.57,u=(.023+.096*i+.07*a())*(c<.12?.26:1)*(e<-6?1.54:1),d=w.smoothstep(c+.14*i,-.13,.52),f=1.5*Math.sin(2.7*e+r)+Math.sin(8*r+e);for(let t=0;t<4+Math.floor(5*i);t++){let t=a()*6.28,n=a()*.11,i=r+Math.cos(t)*n,s=e+Math.sin(t)*n,p=a()<.018&&c>.13;o(i,j(i,s)-.007,s,(.21+Math.cos(t)*.67+.26*f)*u,(Math.sin(t)*.47+1.7*(1-d))*u,(.29+.71*d)*u*(p?2.1:.39+a()),p?.0015:.002+a()*.005,l+a()*.41,p)}}}d(!0);let f=0;for(let e of t)e.end=f,f+=e.count;let p=new m(new Float32Array(r*3),3),g=new m(new Float32Array(r*2),2),v=new Uint32Array(f);d(!1);for(let e of t)e.box.expandByVector(new s(.25,.01,.01));let x=new h;x.setAttribute(`position`,p),x.setAttribute(`stem`,g),x.setIndex(new m(v,1));let S=new b(x,new c({uniforms:e,side:2,vertexShader:`
 uniform float time;
 uniform vec4 mountFrame;
 attribute vec2 stem;
 varying vec3 pos;
 varying vec3 col;
 void main(){
 pos=position;
 float lane=abs(pos.z+.19*pos.x+17.41);
 float laid=(1.-smoothstep(2.87,3.62,lane));
 pos.y-=laid*.912*stem.y;
 pos.x+=laid*.77*stem.y;
 pos.x+=stem.y*stem.y*.27*sin(pos.z*2.+pos.x*3.-time*1.75+sin(pos.x*9.));
 col=mix(vec3(.095,.124,.103),vec3(.266,.256,.166),stem.x*.54)*(.36+min(1.,stem.y*5.));
 col*=.53+.19*stem.x;
 col*=1.-.61*exp(-length((pos.xz-mountFrame.xy)*vec2(.87,1.9)));
 vec2 d=pos.xz-vec2(2.8,-2.);
 col+=vec3(.62,.24,.062)*min(1.,stem.y*8.)/(.2+dot(d,d));
 vec2 e=pos.xz-vec2(-6.,-12.), f=pos.xz-vec2(5.4,-14.);
 float r2=min(dot(e,e),dot(f,f));
 col+=vec3(.55,.23,.049)*min(1.,stem.y*7.)*(1.-smoothstep(8.,14.,r2))/(.7+r2);
 float burnt=1.-smoothstep(.39,1.32,min(dot(d,d),r2)+.15*sin(pos.x*33.));
 pos.y-=.87*stem.y*burnt;
 col=mix(col,vec3(.111,.065,.033),burnt);
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,fragmentShader:T+`
 varying vec3 col;
 void main(){paint(air(col,pos));}`})),C=new _,E=new y;return S.onBeforeRender=(e,n,r)=>{C.setFromProjectionMatrix(E.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse));let i=t.length-1;for(;i>=0&&!C.intersectsBox(t[i].box);)i--;x.setDrawRange(0,i<0?0:t[i].end)},S}function le(e){let t=new u,n=new f(2,2);t.setIndex(n.index),t.setAttribute(`position`,n.attributes.position),t.instanceCount=32;let r=new c({uniforms:e,transparent:!0,depthWrite:!1,vertexShader:`
 uniform float time;
 varying vec3 pos;
 varying vec2 v;
 varying float age, density, seed;
 void main(){
 float side=float(gl_InstanceID%2)*2.-1.;
 float emission=float(gl_InstanceID/2)*.083;
 seed=float(gl_InstanceID)*.524;
 age=mod(time-.51-emission,3.52);
 float pulse=smoothstep(-.14,.21,emission)*(1.-smoothstep(.74,1.37,emission));
 density=pulse*(1.-smoothstep(.14,1.44,age));
 float jet=1.-exp(-3.1*age);
 vec3 centre=vec3(side*(.053+.14*jet)+.128*age*age,
 1.441-.202*jet+.163*age*age,-1.463-.43*jet-.085*age);
 centre.xz+=.034*age*vec2(sin(seed),cos(seed*1.4));
 pos=(modelMatrix*vec4(centre,1.)).xyz;
 v=position.xy;
 float radius=(.044+.249*age)*step(.001,density);
 vec4 eye=viewMatrix*vec4(pos,1.);
 gl_Position=projectionMatrix*(eye+vec4(v*radius,0.,0.));
 }`,fragmentShader:T+`
 varying vec2 v;
 varying float age, density, seed;
 void main(){
 vec2 p=v*(1.4+age)+vec2(seed-age,seed*.57+age*1.63);
 float mist=billow(p);
 float edge=1.-smoothstep(.03,1.,length(v)+.48-mist);
 float a=edge*mix(.22,.053,smoothstep(.03,.68,age))*density;
 gl_FragColor=vec4(.55,.61,.69,a*smoothstep(.22,.69,mist));
 #include <colorspace_fragment>
 }`}),i=new b(t,r);return i.frustumCulled=i.matrixAutoUpdate=!1,{mesh:i,update(e){i.matrix.copy(e),i.matrixWorldNeedsUpdate=!0}}}var $={main:[-.38,1.43,5.05,.12,1.04,0,34],head:[.52,1.65,1.41,.126,1.65,.28,36],hand:[.408,1.373,1.058,-.224,1.193,.515,17],far:[.25,1.66,8,0,1,0,36],side:[.44,1.47,.97,-.06,1.33,.425,31],face:[2.62,1.139,-1.78,2.11,1.19,-2.61,30],fire:[2.05,1.14,.78,2.95,.91,-2.69,38],horse:[-.01,1.14,-4.84,-1,1.01,0,28],sentry:[1.026,1.39,-2.99,3.39,1.076,-4.61,44],listen:[-7.43,.79,-11.01,-5.21,.834,-12.42,39],sleep:[3.49,1.23,-2.684,1.94,1.008,-2.748,39],warm:[2.39,1.316,-3.23,3.76,1.21,-2.17,40],call:[1.31,1.26,-10.82,3.08,1.27,-9.36,38],belt:[5.6,.74,-13.46,4.09,.347,-13.09,39],shoulder:[5.62,.753,-13.11,7.51,.613,-14.81,42],hear:[6.85,1.13,-9.06,5.48,.99,-10.58,39]};async function ue(a){let o=new l({antialias:!1}),s=new S,c=new i(36,1,.025,550),u=se(o,c);function d(){c.aspect=innerWidth/innerHeight,c.updateProjectionMatrix(),o.setSize(innerWidth,innerHeight),u.resize(innerWidth,innerHeight)}function f(e){let[t,n,r,i,a,o,s]=$[e]??$.main;c.position.set(t,n,r),c.lookAt(i,a,o),c.fov=s,c.updateProjectionMatrix(),u.focus(Math.hypot(t-i,n-a,r-o))}d(),f(`main`);let p={value:0},m=ee(p),h=await H(),g=B(m,h),_=L(A,h),v=ne(),y=le(m),b=te(s,m,h,c);s.add(g.mesh,_.mesh,v.mesh,y.mesh),s.fog=new e(8886200,.026),s.add(D(m),O(m),G(m,h.maps),ce(m),ie(m,h.maps));let x=new t(16769470,1.05);x.position.set(-1,1,-4);let C=new r(16753750,5,5);C.position.set(.57,.91,1.87),s.add(new n(11784703,6842742,.64),x,C);let w=new re(ae()),T=!1,E;function k(e){p.value=e;let t=T&&(w.inSaddle||w.ride.beside.side)?w.ride:void 0,n=g.pose(e,t);E?f(E):T&&u.focus(w.frame(c,g.mesh),w.side?.38:.026+.15*w.back);let r=_.pose(e,g.mesh,t,w.progress,!E&&w.eyes);m.mountFrame.value.set(g.mesh.position.x,g.mesh.position.z,Math.sin(g.mesh.rotation.y),Math.cos(g.mesh.rotation.y)),m.riderFrame.value.set(_.mesh.position.x,_.mesh.position.z,w.progress,w.ride.lean);for(let e=0;e<4;e++){let t=w.ride.feet[e];m.prints.value[e].set(t.x,t.z,t.lift)}v.update(n,r.right,e,r.left,r.split,r.reverse),y.update(n),b(e,t?.columnTime,!1,t?.reactions,t?.passage.motion)}function j(e){let t=P(w.ride.arrival);W?.(T,w.noRoom,w.standing,t),u.depart(t),k(e),u.draw(s)}let M=new URLSearchParams(location.search),N=M.has(`still`),F=M.get(`gait`)??``,R=2,z=0;function V(){E=void 0,T=!1,N=!1,f(`main`),R=2}function U(e,t=`main`){let[n,r]=t.split(`-`);w.reset(),N=!0,T=X(n)||J(n)||n===`mount`;let i=r||n;E=T&&Object.hasOwn($,i)?i:void 0,X(n)?w.start(n,e,r):J(n)?Y(w,n,e):n===`mount`?w.advance(e):f(t),R=T?2+w.time:e,j(R)}let W;k(2),b(2,2,!0);for(let e of Object.values(h.maps))o.initTexture(e);await u.prepare(s),b(2),j(2),(X(F)||F===`camp`||F===`road`)&&(U(F===`camp`?1.33:.04,F),N=M.has(`still`)||M.has(`hold`),M.has(`hold`)&&addEventListener(`courier-release`,()=>{N=!1},{once:!0})),a.appendChild(o.domElement),W=oe(a),W(T),w.bind(o.domElement,()=>{T||(T=!0,N=!1,w.ride.columnTime=R+I,w.progress=2**-52)},V),addEventListener(`resize`,()=>{d(),j(R)}),addEventListener(`keydown`,e=>{if(T)return;let t=Object.keys($)[Number(e.key)-1];t&&(f(t),j(R))}),window.frameElement&&await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(()=>e()))),window.__chrono={stage:{renderer:o},firstFrame:!0,seek(e,t=`main`){U(60*e,t)}};let K=window.frameElement;K?.addEventListener(`release`,()=>{o.setAnimationLoop(null),o.dispose(),o.forceContextLoss()},{once:!0}),K?.dispatchEvent(new Event(`ready`)),o.setAnimationLoop(e=>{let t=z?Math.min(.08,Math.max(0,e-z)/1e3):0;z=e,N||(T&&w.advance(t),R+=t,j(R))})}export{ue as startCourier};
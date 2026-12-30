import{C as e,D as t,E as n,S as r,T as i,_ as a,a as o,b as s,d as c,f as l,g as u,h as d,i as f,m as p,n as m,o as h,p as g,r as _,s as v,t as y,u as b,v as x,w as S,y as ee}from"./rein-CIblJCkV.js";import{$t as C,At as w,Cn as T,It as E,Kt as D,Lt as O,N as k,Ot as A,V as j,Vt as M,Wt as N,Zt as P,_ as F,bn as I,cn as L,d as R,en as z,ft as B,h as V,p as te,rt as H,t as ne,y as re,yt as U,zt as W}from"./three-BHmbyred.js";import{m as G}from"./timemachine-CV6zdjlS.js";var K=[`camp`,`hollow`,`halt`,`field`,`road`,`sentry`,`sleep`,`listen`];function q(e){return K.some(t=>t===e)}function J(e,t,n){e.reset();let r=(t,n,r=0)=>{e.target=n;for(let n=0;n<t;n++)e.advance(a,r)};r(Math.ceil(p/a),0);let i=t===`hollow`||t===`listen`,o=t===`road`||t===`field`;r(o?130:t===`hollow`?152:i?167:115,0,1);let s=Math.round(n/a);o?(r(574,2),r(99,0),r(100,0,-1),e.look=t===`field`?-1.745-Math.min(n,3)*.22:.32,e.tilt=t===`field`?-.184:-.24,r(s,2)):t===`halt`?(e.look=-.87,r(346,1),e.changeSeat(),r(Math.min(s,424),0),s>424&&(e.changeSeat(),r(s-424,0))):(e.look=i?.266:-.933,e.tilt=i?-.074:-.084,r(s,i?2:1))}function Y(e){return Object.hasOwn(g,e)}var X=class{obstacles;ride;target=0;progress=0;back=0;third=!1;side=!1;look=0;tilt=0;directionOfMount=1;stopping=!1;noRoom=!1;accumulator=0;buttons=new Set;elapsed=0;cameraPoint=new P;focusPoint=new P;direction=new P;up=new P(0,1,0);right=new P(1,0,0);constructor(e){this.obstacles=e,this.ride=new l(e)}reset(){this.target=this.progress=this.accumulator=this.elapsed=0,this.back=this.look=this.tilt=0,this.third=this.side=this.stopping=this.noRoom=!1,this.directionOfMount=1,this.buttons.clear(),this.ride=new l(this.obstacles)}start(e,t,n=``){this.reset(),this.progress=1,this.target=g[e],this.side=n===`side`,this.third=n===`rear`,this.back=+!!this.third,this.ride=d(e,t,this.obstacles),this.elapsed=p+this.ride.elapsed}get inSaddle(){return this.progress>=1}get eyes(){return this.progress>.775&&this.back<.31&&!this.side}get standing(){return this.progress===0&&this.ride.beside.side!==0}changeSeat(){this.standing?this.directionOfMount=1:this.inSaddle&&(this.stopping=!0,this.target=0)}get time(){return this.elapsed}bind(e,t,n){addEventListener(`keydown`,e=>{let r=e.code;r===`KeyR`?(this.reset(),n()):(r!==`KeyE`&&r!==`KeyW`&&r!==`ArrowUp`||e.repeat||(this.standing||r===`KeyE`&&this.inSaddle?this.changeSeat():t()),(this.progress||this.standing)&&((r.startsWith(`Arrow`)||r===`Space`)&&e.preventDefault(),this.buttons.add(r),e.repeat||(r===`KeyC`&&(this.look=this.tilt=0),this.standing||this.stopping||this.directionOfMount<0||((r===`KeyW`||r===`ArrowUp`)&&(this.target=Math.min(3,this.target+1)),(r===`KeyS`||r===`ArrowDown`)&&(this.target=Math.max(0,this.target-1)),r===`Space`&&(this.target=0),/^Digit[123]$/.test(r)&&(this.target=Number(r.slice(-1))),r===`KeyV`&&(this.third=!this.third)))))}),addEventListener(`keyup`,e=>this.buttons.delete(e.code)),addEventListener(`blur`,()=>{this.buttons.clear(),this.target=0}),e.addEventListener(`pointerdown`,t=>e.setPointerCapture(t.pointerId)),e.addEventListener(`pointermove`,t=>{(this.inSaddle||this.standing)&&e.hasPointerCapture(t.pointerId)&&(this.look=z.clamp(this.look-t.movementX*.006,-2.95,2.95),this.tilt=z.clamp(this.tilt+t.movementY*.004,-.83,.54))}),e.addEventListener(`dblclick`,()=>{this.look=this.tilt=0})}advance(e,t){this.accumulator+=e;let n=this.buttons.has(`KeyA`)||this.buttons.has(`ArrowLeft`),r=this.buttons.has(`KeyD`)||this.buttons.has(`ArrowRight`);for(;this.accumulator>=a;){this.accumulator-=a,this.elapsed+=a;let e=this.ride;if(e.beside.side)e.step(0,0),this.progress=z.clamp(this.progress+this.directionOfMount*a/p,0,1),this.progress===0&&(this.directionOfMount=0),this.inSaddle&&(e.beside.side=0);else if(this.progress=Math.min(1,this.elapsed/p),this.inSaddle){let i=this.stopping?0:t??Number(n)-Number(r);e.step(this.target,i),e.blocked&&(this.target=0),(e.speed||i)&&(this.noRoom=!1),this.back=z.clamp(this.back+(this.third?1:-1)*a/.81,0,1),this.stopping&&!e.speed&&!e.blend&&e.feet.every(e=>e.planted)&&(this.stopping=!1,this.noRoom=!e.landing(),this.noRoom||(this.directionOfMount=-1))}(this.inSaddle||this.standing)&&(this.buttons.has(`KeyQ`)&&(this.look=Math.min(2.84,this.look+a*3.5)),this.buttons.has(`KeyF`)&&(this.look=Math.max(-2.84,this.look-a*3.5)))}}frame(e,t){let n=this.ride,r=this.progress,i=this.cameraPoint,a=this.focusPoint;if(this.side)return i.set(-4.95,1.34,.81),a.set(0,1.226,-.19),i.applyAxisAngle(this.up,n.yaw),a.applyAxisAngle(this.up,n.yaw),i.add(t.position),a.add(t.position),e.position.copy(i),e.fov=35,e.lookAt(a),e.updateProjectionMatrix(),5;let o=u(this.back),s=u((this.back-.25)/.75),c=u(this.back*2.5),l=n.yaw+this.look,d=(t.rotation.x-n.pitch)*(1-o)*u(r),f=.437-.174*o+this.tilt+.15*n.pitch-d*Math.cos(this.look),p=this.direction.set(-Math.sin(l)*Math.cos(f),-Math.sin(f),-Math.cos(l)*Math.cos(f)),m=Math.sin(this.look)*.22;if(i.set(-m,2.297+n.seat-n.lean*.096,-.115-.68*n.lean-.21*Math.sin(this.look)**2),i.applyAxisAngle(this.right,d).applyAxisAngle(this.up,n.yaw).add(t.position),i.y+=c*.576+s*.213,i.x+=4.09*s*Math.sin(l),i.z+=4.09*s*Math.cos(l),a.copy(i).addScaledVector(p,4.6),r<1&&n.beside.side){let e=n.beside.side,o=u((1-r)/.74),s=n.yaw+e*1.24+this.look,c=3.98;p.set(n.x+c*Math.sin(s),t.position.y+1.49+this.tilt*2.2,n.z+c*Math.cos(s));let l=x(n.x,n.z),d=x(p.x,p.z),f=l+.28*(d-l),m=Math.min(f,d),h=Math.max(f,d),g=(e,t)=>u((t-m)/.78)*u((h-e)/.78),_=Math.max(g(-1.37,1.37),g(-4.05,-1.13));p.y+=_*(2.92-Math.min(0,this.tilt*2.2)),i.lerp(p,o),i.y+=1.4*Math.sin(o*Math.PI),a.lerp(p.set(n.x,t.position.y+1.22,n.z),o)}else if(r<1){let e=u(r/.71),t=1-u((r-.56)/.44);i.x+=t*(.87-.48*r),i.z+=t*(.81-.3*r),i.y+=t*.98,i.lerp(p.set(-.38,1.43,5.05),1-e),a.lerp(p.set(-.92,1.52,0),1-u((r-.19)/.81)),a.lerp(p.set(.12,1.04,0),1-u(r/.31))}e.fov=34+u(r)*(36-15*o)+(n.beside.side?9*(1-u(r)):0),e.position.copy(i),e.lookAt(a),e.updateProjectionMatrix();let h=z.clamp(f*.8,-.29,.35)*u(r)*(1-o);if(h){e.rotateX(h);let t=z.degToRad(e.fov*.5),n=Math.tan(t-h),r=Math.tan(t+h),i=e.projectionMatrix.elements;i[5]=2/(n+r),i[0]=i[5]/e.aspect,i[9]=(n-r)/(n+r),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}return 5.08-u(r)*(3.81-3.46*o)}},Z=[[-3.28,-.75,1.05,.49],[6.7,-7.43,1.54,-.32],[7.34,-8.5,1.04,-.12],[-5.5,-14,.94,-.6]];function ie(t,n){let r=14848,i=S(94),a=new w(new Float32Array(r*12),3),o=new w(new Float32Array(r*4),1),c=new w(new Uint16Array(r*6),1),l=0;function u(e,t,n,r,i=0){let s=l*4;a.setXYZ(s,e.x-n,e.y,e.z),a.setXYZ(s+1,e.x+n,e.y,e.z),a.setXYZ(s+2,t.x-r,t.y,t.z),a.setXYZ(s+3,t.x+r,t.y,t.z),o.array.fill(i,s,s+4),l++}function d(e,t,n,r){let a=new P(e,s(e,t)-.1,t),o=a;for(let e=1;e<17;e++){let t=a.clone().add(new P((r*e*.27+Math.sin(e*.6)*.075)*n,e*.44*n,Math.sin(e*.81)*.07*n));if(u(o,t,(.178-e*.009)*n,(.169-e*.009)*n),o=t,!(e<5))for(let r=0;r<3;r++){let a=e*2.4+r*2.08,o=n*(.72+1.35*i())*(1-e*.019),s=new P(Math.cos(a)*o,o*(.2+.5*i()),Math.sin(a)*o),c=t;for(let e=0;e<7;e++){let t=c.clone().addScaledVector(s,.18);if(t.y+=n*(.15-.045*e+i()*.12),t.x+=(i()-.5)*.25*n,u(c,t,n*(.04-.005*e),n*(.035-.005*e)),c=t,!(e<2))for(let e=0;e<3;e++){let e=c,t=(.15+1.3*i())*n,r=n*(i()-.5)*.086;for(let a=0;a<9;a++){let o=e.clone().add(new P(r+(i()-.5)*.048,-t*(a+1)/51,.018*n));u(e,o,.003*n,.002*n);let s=n*(.01+i()*.019),c=o.clone().add(new P(n*(i()-.5)*.052,-s*.86,.012)),l=c.clone().add(new P(c.x-o.x,-s*1.49,.006)),d=.35+.65*i();u(o,c,.002,s,d),u(c,l,s,8e-4,d),e=o}}}}}}for(let e=0;e<r;e++){let t=e*4;c.setXYZ(e*6,t,t+1,t+2),c.setXYZ(e*6+3,t+1,t+3,t+2)}let f=new k({uniforms:{...t,barkColor:{value:n.bark},barkRelief:{value:n[`bark-H`]},barkNR:{value:n[`bark-NR`]}},side:2,vertexShader:`
 uniform float time;
 varying vec3 pos;
 varying float green;
 attribute float leaf;
 void main(){
 pos=position;
 pos.x+=leaf*.02*sin(time*1.6+pos.z+pos.y*2.);
 green=leaf;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,fragmentShader:e+`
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
 }`}),p=new M;for(let[e,t,n,r]of Z){l=0,d(e,t,n,r);let i=new A;i.setAttribute(`position`,a.clone()),i.setAttribute(`leaf`,o.clone()),i.setIndex(c),i.computeBoundingSphere(),i.boundingSphere.radius+=.02,p.add(new U(i,f))}return p}function ae(){return[...t.map(([e,t,n])=>[t,n,e===`asleep`||e===`mend`?.59:.41,!0]),...h.map(([e,t])=>[e,t,.82,!0]),...Z.map(([e,t,n])=>[e,t,n*.209,!0]),...Z.map(([e,t,n,r])=>[e+r*.96,t,n*.16,!0]),...v,...c,[1.69,-2.55,.24],[2.2,-2.94,.24],[3.67,-13.16,.24],[4.23,-12.72,.24],[3.18,-1.14,.22],[3.67,-1.14,.24],[1.91,.57,.26],[1.88,.94,.19],[1.63,.93,.135],[2.22,.18,.12]]}var Q=[`Бородино  ·  27 августа (8 сентября) 1812 года`,`E · сесть или спешиться     W / S · ход     A / D · поворот     Пробел · стой     V · вид`,`Мышь · оглянуться     C · прямо     R · к началу     I · дальше`,`На рассвете Кутузов продиктовал донесение государю. Пакет у вас.`,`О победе в донесении нет ни слова. Армия отходит к Можайску.`,`Имя гонца неизвестно. Молодой офицер, его одежда и конь — допущение.`,`Место диктовки, расположение лагеря, дорога и погода — допущение.`,`Люди у огня, брошенные вещи, маршрут колонны и повозки — допущение.`,`Сломанные оси, деревья и следы боя на поле — допущение.`,`Жесты, голоса, посадка и путь гонца — допущение.`,`А. И. Михайловский-Данилевский. Описание Отечественной войны 1812 года. Ч. 2, 1840, с. 253.`,`М. И. Богданович. История Отечественной войны 1812 года. Т. 2, 1859, с. 229–230.`,`А. В. Висковатов. Ч. 16, рис. 2190 — профиль офицера. Ч. 10, рис. 1308 — сума гренадера.`];function oe(e){document.title=`Рассвет гонца · Бородино`;let t=document.createElement(`div`),n=document.createElement(`button`),r=document.createElement(`button`),i=window.frameElement,a=i?.getAttribute(`data-home`);t.append(n),a&&(r.textContent=`Esc · `+a,r.onclick=()=>i?.dispatchEvent(new Event(`return`)),t.append(r)),n.type=`button`,n.setAttribute(`aria-description`,`О донесении, источниках и допущениях. Нажмите для продолжения.`),t.style.cssText=`
    display:flex; align-items:baseline; gap:1.2em;
    position: absolute; bottom: 3.7vh; left: 50%; transform:translateX(-50%);
    color: #f6e9ce; font: 500 clamp(14px,1.2vw,30px) Georgia,serif;
    letter-spacing:.024em; text-shadow:0 1px 4px #0a0b12,0 2px 12px #020208;
    background:none; border:0; padding: .38em; white-space:nowrap; cursor:pointer;
  `,n.style.cssText=r.style.cssText=`padding:0;color:inherit;background:none;border:0;font:inherit;letter-spacing:inherit;cursor:pointer;text-shadow:inherit`,r.style.opacity=`.78`;let o=0,s=``,c=0;function l(e){o=e%Q.length,t.style.opacity=o||s?`1`:String(1-c),n.textContent=o===0&&s?s:Q[o],t.style.fontSize=`clamp(15px,1.16vw,30px)`,t.offsetWidth>innerWidth*.94&&(t.style.fontSize=parseFloat(getComputedStyle(t).fontSize)*innerWidth*.94/t.offsetWidth+`px`)}n.addEventListener(`click`,()=>l(o+1)),addEventListener(`keydown`,e=>{e.key===`Escape`&&(e.preventDefault(),o||!a?l(0):r.click()),e.code===`KeyI`&&l(o+1)}),addEventListener(`resize`,()=>l(o)),e.appendChild(t),l(0);let u=!1;return(e,n=!1,r=!1,i=0)=>{i!==c&&(c=i,!o&&!s&&(t.style.opacity=String(1-c)));let a=n?`Тесно. Для спуска нужно место сбоку.`:r?`E · снова в седло`:e?``:`Вы — гонец. Пакет для государя у вас.   E · в седло   I · о донесении`;a!==s&&(s=a,l(o)),u!==e&&(u=e,t.style.top=e?`2.5vh`:``,t.style.bottom=e?``:`3.7vh`,t.style.left=e?`2.4vw`:`50%`,t.style.transform=e?`none`:`translateX(-50%)`)}}function se(e,t){let n=new D(1,1,{colorSpace:I,generateMipmaps:!0,minFilter:L,depthTexture:new H(1,1,T)}),r={plate:{value:n.texture},zMap:{value:n.depthTexture},focus:{value:4.7},aperture:{value:1},arrival:{value:0},pixel:{value:new C},near:{value:t.near},far:{value:t.far}},i=new U(new j(2,2),new k({depthWrite:!1,depthTest:!1,uniforms:r,vertexShader:`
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
 }`}));return i.frustumCulled=!1,e.info.autoReset=!1,{async prepare(r){e.setRenderTarget(n),await e.compileAsync(r,t),e.setRenderTarget(null),await e.compileAsync(i,t),await G(e);let a=new F(96,1,.1,120);a.position.set(0,6,15),a.lookAt(0,0,-4),n.viewport.set(0,0,1,1),e.setRenderTarget(n),e.render(r,a),n.viewport.set(0,0,n.width,n.height),e.setRenderTarget(null)},depart(e){r.arrival.value=e},focus(e,t=1){r.focus.value=e,r.aperture.value=t},resize(e,t){n.setSize(e,t),r.pixel.value.set(1/e,1/t)},draw(r){e.info.reset(),e.setRenderTarget(n),e.render(r,t),e.setRenderTarget(null),e.render(i,t)}}}function ce(t){let n=Array.from({length:10},()=>({box:new E,count:0,end:0})),r=n[0],i=0,a=0,o=new P;function c(e,t,n,i,s){f.setXYZ(a,e,t,n),p.setXY(a,i,s),r.box.expandByPoint(o.fromBufferAttribute(f,a++))}function l(e,t,n){m[r.end++]=e,m[r.end++]=t,m[r.end++]=n}function u(e){let t=S(812);function o(t,n,o,s,u,d,f,p,m){if(e){i+=m?26:5,r.count+=m?30:9;return}let h=a;if(c(t-f,n,o,p,0),c(t+f,n,o,p,0),c(t+.38*s-f*.64,n+.61*d,o+u*.4,p,.59*d),c(t+.38*s+f*.64,n+.61*d,o+u*.4,p,.59*d),c(t+s,n+d,o+u,p,d),l(h,h+1,h+2),l(h+1,h+3,h+2),l(h+2,h+3,h+4),m)for(let e=0;e<7;e++){let r=a,i=e*.14,f=t+s*(.68+.3*i)+.004*i*i,m=n+d*(.81+.18*i);c(f-.003,m,o+u,p*.68,d*.72),c(f+.003,m,o+u,p*.63,d*.72),c(f+.009*(e%2?1:-1),m+.021,o+u,p*.8,d*.74),l(r,r+1,r+2)}}for(let e=0;e<25400;e++){let e=6.9-26.7*t()**2.3,i=(t()-.5)*(10+Math.max(0,-e)*2),a=.5+.23*Math.sin(5*i+2*e)+.15*Math.cos(7*e-i)+.19*Math.sin(9*i-8*e),c=Math.abs(i-.8-.5*Math.sin(e*.64)+.08*e),l=Math.min(c-.632,Math.hypot(i-2.8,e+2)-1.35,Math.hypot((i+.94)*.66,e)-.55);if(l<-.38||l<.09+t()*.54-a*.49&&t()>.08)continue;r=n[Math.max(0,Math.floor(e)+3)];let u=t()*.69+a*.57,d=(.023+.096*a+.07*t())*(l<.12?.26:1)*(e<-6?1.54:1),f=z.smoothstep(l+.14*a,-.13,.52),p=1.5*Math.sin(2.7*e+i)+Math.sin(8*i+e);for(let n=0;n<4+Math.floor(5*a);n++){let n=t()*6.28,r=t()*.11,a=i+Math.cos(n)*r,c=e+Math.sin(n)*r,m=t()<.018&&l>.13;o(a,s(a,c)-.007,c,(.21+Math.cos(n)*.67+.26*p)*d,(Math.sin(n)*.47+1.7*(1-f))*d,(.29+.71*f)*d*(m?2.1:.39+t()),m?.0015:.002+t()*.005,u+t()*.41,m)}}}u(!0);let d=0;for(let e of n)e.end=d,d+=e.count;let f=new w(new Float32Array(i*3),3),p=new w(new Float32Array(i*2),2),m=new Uint32Array(d);u(!1);for(let e of n)e.box.expandByVector(new P(.25,.01,.01));let h=new A;h.setAttribute(`position`,f),h.setAttribute(`stem`,p),h.setIndex(new w(m,1));let g=new U(h,new k({uniforms:t,side:2,vertexShader:`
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
 }`,fragmentShader:e+`
 varying vec3 col;
 void main(){paint(air(col,pos));}`})),_=new B,v=new N;return g.onBeforeRender=(e,t,r)=>{_.setFromProjectionMatrix(v.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse));let i=n.length-1;for(;i>=0&&!_.intersectsBox(n[i].box);)i--;h.setDrawRange(0,i<0?0:n[i].end)},g}function le(t){let n=new R,r=new j(2,2);n.setIndex(r.index),n.setAttribute(`position`,r.attributes.position),n.instanceCount=32;let i=new k({uniforms:t,transparent:!0,depthWrite:!1,vertexShader:`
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
 }`,fragmentShader:e+`
 varying vec2 v;
 varying float age, density, seed;
 void main(){
 vec2 p=v*(1.4+age)+vec2(seed-age,seed*.57+age*1.63);
 float mist=billow(p);
 float edge=1.-smoothstep(.03,1.,length(v)+.48-mist);
 float a=edge*mix(.22,.053,smoothstep(.03,.68,age))*density;
 gl_FragColor=vec4(.55,.61,.69,a*smoothstep(.22,.69,mist));
 #include <colorspace_fragment>
 }`}),a=new U(n,i);return a.frustumCulled=a.matrixAutoUpdate=!1,{mesh:a,update(e){a.matrix.copy(e),a.matrixWorldNeedsUpdate=!0}}}var $={main:[-.38,1.43,5.05,.12,1.04,0,34],head:[.52,1.65,1.41,.126,1.65,.28,36],hand:[.408,1.373,1.058,-.224,1.193,.515,17],far:[.25,1.66,8,0,1,0,36],side:[.44,1.47,.97,-.06,1.33,.425,31],face:[2.62,1.139,-1.78,2.11,1.19,-2.61,30],fire:[2.05,1.14,.78,2.95,.91,-2.69,38],horse:[-.01,1.14,-4.84,-1,1.01,0,28],sentry:[1.026,1.39,-2.99,3.39,1.076,-4.61,44],listen:[-7.43,.79,-11.01,-5.21,.834,-12.42,39],sleep:[3.49,1.23,-2.684,1.94,1.008,-2.748,39],warm:[2.39,1.316,-3.23,3.76,1.21,-2.17,40],call:[1.31,1.26,-10.82,3.08,1.27,-9.36,38],belt:[5.6,.74,-13.46,4.09,.347,-13.09,39],shoulder:[5.62,.753,-13.11,7.51,.613,-14.81,42],hear:[6.85,1.13,-9.06,5.48,.99,-10.58,39]};async function ue(e){let t=new ne({antialias:!1}),a=new O,s=new F(36,1,.025,550),c=se(t,s);function l(){s.aspect=innerWidth/innerHeight,s.updateProjectionMatrix(),t.setSize(innerWidth,innerHeight),c.resize(innerWidth,innerHeight)}function d(e){let[t,n,r,i,a,o,l]=$[e]??$.main;s.position.set(t,n,r),s.lookAt(i,a,o),s.fov=l,s.updateProjectionMatrix(),c.focus(Math.hypot(t-i,n-a,r-o))}l(),d(`main`);let h={value:0},g=i(h),v=await b(),x=_(g,v),S=m(o,v),C=y(),w=le(g),T=f(a,g,v,s);a.add(x.mesh,S.mesh,C.mesh,w.mesh),a.fog=new W(8886200,.026),a.add(n(g),r(g),ee(g,v.maps),ce(g),ie(g,v.maps));let E=new te(16769470,1.05);E.position.set(-1,1,-4);let D=new V(16753750,5,5);D.position.set(.57,.91,1.87),a.add(new re(11784703,6842742,.64),E,D);let k=new X(ae()),A=!1,j;function M(e){h.value=e;let t=A&&(k.inSaddle||k.ride.beside.side)?k.ride:void 0,n=x.pose(e,t);j?d(j):A&&c.focus(k.frame(s,x.mesh),k.side?.38:.026+.15*k.back);let r=S.pose(e,x.mesh,t,k.progress,!j&&k.eyes);g.mountFrame.value.set(x.mesh.position.x,x.mesh.position.z,Math.sin(x.mesh.rotation.y),Math.cos(x.mesh.rotation.y)),g.riderFrame.value.set(S.mesh.position.x,S.mesh.position.z,k.progress,k.ride.lean);for(let e=0;e<4;e++){let t=k.ride.feet[e];g.prints.value[e].set(t.x,t.z,t.lift)}C.update(n,r.right,e,r.left,r.split,r.reverse),w.update(n),T(e,t?.columnTime,!1,t?.reactions,t?.passage.motion)}function N(e){let t=u(k.ride.arrival);U?.(A,k.noRoom,k.standing,t),c.depart(t),M(e),c.draw(a)}let P=new URLSearchParams(location.search),I=P.has(`still`),L=P.get(`gait`)??``,R=2,z=0;function B(){j=void 0,A=!1,I=!1,d(`main`),R=2}function H(e,t=`main`){let[n,r]=t.split(`-`);k.reset(),I=!0,A=Y(n)||q(n)||n===`mount`;let i=r||n;j=A&&Object.hasOwn($,i)?i:void 0,Y(n)?k.start(n,e,r):q(n)?J(k,n,e):n===`mount`?k.advance(e):d(t),R=A?2+k.time:e,N(R)}let U;M(2),T(2,2,!0);for(let e of Object.values(v.maps))t.initTexture(e);await c.prepare(a),T(2),N(2),(Y(L)||L===`camp`||L===`road`)&&(H(L===`camp`?1.33:.04,L),I=P.has(`still`)||P.has(`hold`),P.has(`hold`)&&addEventListener(`courier-release`,()=>{I=!1},{once:!0})),e.appendChild(t.domElement),U=oe(e),U(A),k.bind(t.domElement,()=>{A||(A=!0,I=!1,k.ride.columnTime=R+p,k.progress=2**-52)},B),addEventListener(`resize`,()=>{l(),N(R)}),addEventListener(`keydown`,e=>{if(A)return;let t=Object.keys($)[Number(e.key)-1];t&&(d(t),N(R))}),window.frameElement&&await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(()=>e()))),window.__chrono={stage:{renderer:t},firstFrame:!0,seek(e,t=`main`){H(60*e,t)}};let G=window.frameElement;G?.addEventListener(`release`,()=>{t.setAnimationLoop(null),t.dispose(),t.forceContextLoss()},{once:!0}),G?.dispatchEvent(new Event(`ready`)),t.setAnimationLoop(e=>{let t=z?Math.min(.08,Math.max(0,e-z)/1e3):0;z=e,I||(A&&k.advance(t),R+=t,N(R))})}export{ue as startCourier};
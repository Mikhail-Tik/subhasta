import * as T from 'three';
import proof from './truscott.webp?url';
import north from './plate-0.bin?url&no-inline';
import middle from './plate-1.bin?url&no-inline';
import south from './plate-2.bin?url&no-inline';
import { W, H, unit, ease, onSheet, volga, peaks } from './route';

export function random(seed: number) {
  return () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
}
export function surface(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c.getContext('2d',{willReadFrequently:true})!;
}

// A dry, broken print: gaps between the pads, white lime caught in the creases.
function lime() {
  const c = surface(360,460), rng = random(75);
  c.fillStyle = '#fff';
  for (const [x,y,w,h,angle] of [[170,243,90,43,.1],[136,292,52,67,-.33],[222,305,37,59,.28],
    [75,262,23,59,-.81],[43,224,21,29,-.65],[109,153,18,50,-.22],[95,92,17,31,-.22],
    [165,126,19,51,-.05],[160,59,17,31,-.05],[216,142,18,52,.13],[225,79,16,30,.13],
    [259,180,15,40,.35],[277,132,14,22,.35]]) {
    c.beginPath(); c.ellipse(x,y,w,h,angle,0,7); c.fill();
  }
  c.globalCompositeOperation = 'destination-out';
  for (let i=0;i<550;i++) {
    const x=rng()*320, y=rng()*390;
    c.strokeStyle = 'rgba(0,0,0,.44)'; c.lineWidth=rng()*2;
    c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+8,y-4,x+30*rng(),y+rng()*8); c.stroke();
  }
  const d=c.getImageData(0,0,360,460);
  c.clearRect(0,0,360,460); c.globalCompositeOperation='source-over';
  for (let i=0;i<105000;i++) {
    const x=Math.floor(rng()*360), y=Math.floor(rng()*460);
    if (rng()<.994 && !d.data[(x+y*360)*4+3]) continue;
    c.globalAlpha=(.24+.44*rng())*(.60+.31*Math.sin(.097*x+.057*y)**2);
    c.fillRect(x+(rng()-.5)*6,y+(rng()-.5)*8,1+rng()*2,1+rng()*3);
  }
  return new T.CanvasTexture(c.canvas);
}

// Cast on both wood and paper, the light moves gently with leaves outside.
// Colour here and throughout the print shaders works in the scan's own sRGB.
export const morning = `
uniform float clock;
uniform vec3 tip, grip, cuff;
uniform float look;
float shade(vec2 p, vec3 a, vec3 b, float r, float s) {
  vec2 light=vec2(.76,.32), x=a.xz+a.y*light, v=b.xz+b.y*light-x;
  float t=clamp(dot(p-x,v)/max(.00000001,dot(v,v)),0.,1.);
  float h=mix(a.y,b.y,t), w=mix(r,s,t);
  return (1.-smoothstep(w*.45,w*1.15+h*.22,length(p-x-t*v))) * w/(w+.12*h);
}
vec3 morning(vec2 p) {
  float x=p.x-.72*p.y, y=p.y+.12*p.x;
  float drift=sin(clock*.8+p.y*16.)*.002;
  float sky=1.-smoothstep(.36,1.1,x);
  float pane=1.-smoothstep(.34,.45,abs(x+.18));
  pane*=.24+.76*smoothstep(.008,.060,abs(x+.13));
  pane*=.56+.44*smoothstep(.012,.08,abs(y-.12));
  float leaf=sin(x*34.+drift*87.)*sin(y*42.+x*36.)*.5+.45*sin(80.*(x+.6*y+drift));
  pane*=.94+leaf*.17;
  float rod=shade(p,tip,grip,.0016,.008);
  float hand=shade(p,grip,cuff,.045,.036);
  float arm=shade(p,cuff,cuff+(cuff-grip)*5.,.062,.085);
  float support=(1.-smoothstep(.04,.18,abs(look)))*shade(p,vec3(-.622,.008,.29),vec3(-.64,.026,.45),.04,.045);
  float guest=shade(p,vec3(-.066,.012,-.31),vec3(-.085,.03,-.47),.035,.045);
  float shadow=max(max(max(rod,hand),arm),max(guest,support)*.64);
  vec3 c=mix(vec3(.51,.505,.51),vec3(.84,.83,.79),sky)+vec3(.285,.23,.147)*pane;
  return c*(1.-shadow*vec3(.7,.77,.8));
}`;

const vert = `
attribute vec3 relief;
uniform float clock, awake;
uniform vec3 tip;
varying vec3 wp;
varying vec2 st;
varying float power;
void main() {
  vec3 q=position;
  float d=distance(q.xz,tip.xz);
  power=(1.-smoothstep(.009,.118,d))*awake;
  float curl=pow(max(0.,(abs(q.z)-.312)*23.),3.);
  q.y=relief.x+power*relief.y+.0018*curl*(.55+.45*sin(clock+.5*q.x*37.));
  q.y+=relief.z*power*.00135*sin(q.z*625.+q.x*150.-clock*2.8);
  wp=q; st=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
}`;
const frag = `
${morning}
uniform sampler2D lowMap, highMap, chalk;
uniform vec2 start;
uniform float detail;
varying vec3 wp;
varying vec2 st;
varying float power;
void main() {
  vec2 p=wp.xz;
  vec2 high=(st*vec2(17340.,8423.)-start+4.)/vec2(2898.,2816.);
  vec3 ink=texture2D(lowMap,st).rgb;
  if(detail>0.) ink=mix(ink,texture2D(highMap,high).rgb,detail);
  vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
  float light=dot(n,normalize(vec3(-.83,.77,-.35)));
  float ridge=clamp((light-.65)*(.64+.50*power),-.57,.38);
  // Shadows at the four weights, and beside the other hand.
  float occlusion=1.-.53*exp(-length((p-vec2(-.699,-.324))*vec2(18.,28.)))
                    -.76*exp(-length((p-vec2(.702,-.315))*vec2(12.,13.)))
                    -.66*exp(-length((p-vec2(.706,.318))*vec2(25.,29.)))
                    -.75*(1.-smoothstep(.04,.18,abs(look)))*exp(-length((p-vec2(-.646,.331))*vec2(21.,22.)))
                    -.72*exp(-length((p-vec2(-.09,-.326))*vec2(21.,19.)));
  vec2 q=mat2(.86,.51,-.51,.86)*(p-vec2(.49,.206));
  float lime=texture2D(chalk,q/vec2(.181,-.206)+.5).a;
  float hatch=sin((p.x+p.y*.42+wp.y*.26)*2900.);
  float etch=smoothstep(.1,.57,abs(n.x))*smoothstep(.12,.38,power)*.17;
  vec3 colour=ink*morning(p)*occlusion*(1.+ridge-etch*(1.+hatch));
  colour=mix(colour,vec3(.999,.992,.965),min(1.,lime*1.03));
  gl_FragColor=vec4(colour,1.);
}`;

const ranges = [
  [peaks, .168,.052,-.29], [onSheet(12750,2980),.154,.052,.54],
  [onSheet(5900,3980),.142,.027,-.74], [onSheet(6690,5300),.105,.062,.3],
  [onSheet(10120,4460),.17,.064,-.86], [onSheet(8820,6670),.19,.068,.11],
] as const;

export function level(x:number,z:number,k:number,t:number){
  const [paper,rise,sea]=height(x,z);
  return paper+k*(rise+sea*.00135*Math.sin(z*625+x*150-t*2.8))+.00056;
}

export function height(x: number,z: number) {
  let amp=0;
  for (const [[cx,cz],w,h,a] of ranges) {
    const u=(x-cx)*Math.cos(a)+(z-cz)*Math.sin(a), v=(z-cz)*Math.cos(a)-(x-cx)*Math.sin(a);
    amp=Math.max(amp,1-ease(Math.hypot(u/w,v/h)));
  }
  const crease = (s: number) => .00105*Math.exp(-Math.abs(s)*280)-.00042*Math.exp(-Math.abs(s-.004)*220);
  const folds = crease(x+.003)+crease(x-.371)+crease(x+.368)+crease(z-.008)
    +.00019*Math.sin(59*x+14*z)*Math.cos(37*z)+.00007*Math.sin(87*z-145*x);
  const rocks=Math.abs(Math.sin(237*x+136*z+.68*Math.cos(170*z)))*.55+.23*Math.cos(340*z-330*x)+.16*Math.sin(553*z+425*x);
  const ocean=(1-ease((z+.29)*15))*ease((x+.28)*9);
  return [folds,amp*(.013+.012*rocks)+.00043*(1-ocean)*(.65+rocks*.38),ocean];
}

export async function plate(scene: T.Scene) {
  const low = await new T.TextureLoader().loadAsync(proof);
  low.flipY=false;
  const light = { look:{value:0},clock:{value:0},tip:{value:new T.Vector3()},grip:{value:new T.Vector3()},cuff:{value:new T.Vector3()},awake:{value:0} };
  const shared = { ...light, lowMap:{value:low}, chalk:{value:lime()} };
  const bands = [north,middle,south];
  const pending = new Map<number,Promise<Blob[]>>();
  const squares: { mat: T.ShaderMaterial; centre: T.Vector3; status: string }[] = [];
  // Only decode a close-up where the reader is looking. Leave the proof on
  // screen until the sharper impression is ready, even on a slow connection.
  function band(row: number) {
    if (!pending.has(row)) pending.set(row, fetch(bands[row]).then(async r => {
      if (!r.ok) throw Error('plate');
      const b=await r.arrayBuffer(), dv=new DataView(b);
      let at=0;
      return Array.from({length:6},()=>{
        const n=dv.getUint32(at,true); at+=4;
        const blob=new Blob([new Uint8Array(b,at,n)],{type:'image/webp'}); at+=n;
        return blob;
      });
    }));
    return pending.get(row)!;
  }
  for (let r=0;r<3;r++) for (let col=0;col<6;col++) {
    const start = new T.Vector2(col*2890,r*2808);
    const mat=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,
      uniforms:{...shared, start:{value:start}, highMap:{value:low}, detail:{value:0}}});
    const g=new T.PlaneGeometry(1,1,col===4 && r===0?156:66,r===0?100:63);
    const pos=g.getAttribute('position'), uv=g.getAttribute('uv');
    const data=[];
    for (let i=0;i<pos.count;i++) {
      const u=start.x+2890*uv.getX(i), v=start.y+Math.min(H-start.y,2808)*(1-uv.getY(i));
      const [x,z]=onSheet(u,v);
      pos.setXYZ(i,x,0,z); uv.setXY(i,u/W,v/H); data.push(...height(x,z));
    }
    g.setAttribute('relief',new T.Float32BufferAttribute(data,3));
    g.computeBoundingSphere(); g.boundingSphere!.radius+=.035;
    scene.add(new T.Mesh(g,mat));
    squares.push({mat,centre:g.boundingSphere!.center,status:'proof'});
  }
  function detail(x: number,z: number,distance: number,dt: number) {
    for (const [i,s] of squares.entries()) {
      const u=s.mat.uniforms, centre=s.centre;
      const edge=Math.max(Math.abs(centre.x-x)-1445*unit, Math.abs(centre.z-z)-1404*unit);
      if (s.status==='proof' && distance<.47 && edge<Math.min(.09,distance*.66)) {
        s.status='wait';
        void band(Math.floor(i/6)).then(b=>createImageBitmap(b[i%6])).then(bitmap=>{
          const texture=new T.Texture(bitmap);
          texture.flipY=false; texture.needsUpdate=true;
          u.highMap.value=texture; s.status='ready';
        }).catch(()=>{ s.status='failed'; });
      }
      if (s.status==='ready') {
        if (edge>.11) {
          u.highMap.value.dispose(); u.highMap.value.image.close();
          u.highMap.value=low; s.status='proof'; u.detail.value=0;
        } else u.detail.value=Math.min(1,u.detail.value+dt*5);
      }
    }
    return squares.some(s=>s.status==='wait');
  }
  // A strip follows the actual engraving. Phase runs by arc length, never by screen y.
  const curve=new T.CatmullRomCurve3(volga.map(([x,z])=>new T.Vector3(x,0,z)));
  const line=new T.PlaneGeometry(1,1,1,420);
  const p=line.getAttribute('position'), u=line.getAttribute('uv');
  for(let i=0;i<p.count;i++){
    const t=1-u.getY(i), a=curve.getPointAt(t), b=curve.getTangentAt(t);
    const w=(u.getX(i)-.5)*(.00145+.0012*t);
    p.setXYZ(i,a.x+w*b.z,height(a.x,a.z)[0]+.00009,a.z-w*b.x);
  }
  const flow=new T.ShaderMaterial({uniforms:light, transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec2 st; varying vec3 wp; uniform vec3 tip; uniform float awake;
    void main(){st=uv;wp=position;float a=awake*(1.-smoothstep(.009,.118,distance(wp.xz,tip.xz)));
      wp.y+=a*.00058;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
    fragmentShader:`varying vec2 st; varying vec3 wp; uniform float clock,awake; uniform vec3 tip;
    void main(){float a=awake*(1.-smoothstep(.012,.065,distance(wp.xz,tip.xz)));
      float w=abs(st.x-.5)*2., h=sin((st.y*49.+clock*1.45)*6.283-w*w*2.3+sin(st.x*26.+st.y*73.));
      vec3 col=mix(vec3(.10,.285,.295),vec3(.43,.68,.62),.5+.4*h);
      col+=vec3(.49,.39,.25)*smoothstep(.82,1.,h);
      col=mix(col,vec3(.135,.102,.064),smoothstep(.66,.85,w));
      gl_FragColor=vec4(col,a*(1.-smoothstep(.86,1.,w)));}`});
  const stream=new T.Mesh(line,flow); scene.add(stream);
  return { light,detail,stream };
}

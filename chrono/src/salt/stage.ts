import * as T from 'three';
import { film } from '../alkali/film';
import { unfold } from '../alkali/plates';
import { CALM_PIXELS_4X, Calm } from '../field3d/shared/calm';
import airUrl from '../alkali/plates/air-dish.webp?url&no-inline';
import roomUrl from './room.webp?url&no-inline';
import flashUrl from './flash.webp?url&no-inline';
import { density, field } from './vapour';
import { mineral } from './mineral';
import { crystals } from './crystals';
import type { Bond } from './bond';
import { focusPoint,specimen } from './deposit';
import { Bench, pose, salt, ramp, type Pose } from './reaction';
import { spoon } from './spoon';

async function read(url: string,signal:AbortSignal) {
  const r=await fetch(url,{signal});
  if (!r.ok) throw new Error('Нет картины света');
  const raw = await r.blob();
  if (await raw.slice(0,4).text() === 'SBH2') throw new Error('Картина света осталась под замком');
  const image = await createImageBitmap(raw,{colorSpaceConversion:'none',imageOrientation:'flipY'});
  const map=new T.Texture(image as unknown as HTMLImageElement);
  map.flipY=false; map.needsUpdate=true;
  map.addEventListener('dispose', () => image.close());
  return map;
}

const vertexShader = /* glsl */ `
  uniform mat4 rays;
  varying vec3 dir;
  void main() {
    dir=(rays*vec4(position.xy,1.,1.)).xyz;
    gl_Position=vec4(position.xy,0.,1.);
  }`;
const table = /* glsl */ `
  varying vec3 dir;
  uniform mat4 plate;
  uniform sampler2D dark,lit;
  uniform float heat;
  uniform vec3 hue;
  uniform float shield, flick, zoom;
  vec3 linearLight(vec3 a) {return a*a*a*12.;}
  void main() {
    vec4 q=plate*vec4(dir,0.);
    vec2 st=q.xy/q.w*.5+.5;
    vec3 base=linearLight(texture2D(dark,st).rgb);
    vec3 flash=linearLight(texture2D(lit,st).rgb);
    float edge=max(abs(st.x-.5),abs(st.y-.5));
    vec2 at=(dir.xz/dir.y)*.48+vec2(0.,.205);
    float distanceToFlame=length(at-vec2(0.,.075));
    float area=1.-smoothstep(.069,.108,length((at-vec2(0.,.066))*vec2(1.,.86)));
    // Mask the spherical light source itself. The flame replaces it.
    vec3 c=mix(base,flash,heat*smoothstep(.011,.018,distanceToFlame));
    // The rear edge of the thick foot is refracted twice. The low,
    // grazing rays see light scattered by the glass and the tabletop.
    float foot=length((at-vec2(0.,.020))*vec2(.39,1.));
    float scattering=1.-smoothstep(.014,.026,foot);
    vec3 middle=linearLight(texture2D(lit,st+vec2(0.,.035)).rgb);
    c=mix(c,mix(c,middle,heat*.89),scattering);
    c*=mix(.50,.97,area)*flick;
    c=mix(c,vec3(.12,.081,.044)+base*.4,zoom*.63);
    c+=hue*heat*.081*exp(-distanceToFlame*25.);
    // A separate safety pane between the two front brass runners.
    vec2 pane=(dir.xz/dir.y)*.374+vec2(0.,.205);
    float bevel=min(.129-abs(pane.x),pane.y-shield);
    float line=exp(-abs(bevel)*4700.);
    float window=1.-smoothstep(.005,.022,abs(pane.x+.125-.19*pane.y));
    float edgeLight=smoothstep(.069,.115,abs(pane.x));
    c+=vec3(.43,.59,.69)*(.009*window+.12*line)*smoothstep(-.0003,.0001,bevel);
    c+=hue*heat*edgeLight*(.016*line+.003*window);
    c*=1.-smoothstep(.46,.5,edge);
    gl_FragColor=vec4(c,1.);
  }`;

export async function stage(root:HTMLElement, signal:AbortSignal, fixed=0) {
  const renderer=new T.WebGLRenderer({alpha:false,antialias:false,powerPreference:'high-performance'});
  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    root.dataset.drawing = 'lost';
  }, { signal });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    delete root.dataset.drawing;
    draw(current,aside,previous);
  }, { signal });
  renderer.outputColorSpace=T.LinearSRGBColorSpace;
  renderer.autoClear=false;
  renderer.info.autoReset=false;
  const [look,dark,lit,air]=await Promise.all([film(renderer,signal),read(roomUrl,signal),read(flashUrl,signal),read(airUrl,signal)]);
  const env=unfold(renderer,air);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(36.5,1.5,.01,3);
  camera.up.set(0,0,1); camera.position.set(0,-.48,.205);
  camera.lookAt(0,0,.106); camera.updateMatrixWorld();
  const plate=camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse);
  const shared={
    dark:{value:dark},lit:{value:lit},plate:{value:plate},rays:{value:new T.Matrix4()},
    airCut:{value:env.texture},airDish:{value:env.texture}, forward:{value:1},flick:{value:1},
    shield:{value:.003},time:{value:.48},heat:{value:1},mist:{value:.89},dust:{value:.61},gas:{value:1},
    tint:{value:new T.Vector3(...salt.tint)},hue:{value:new T.Vector3(...salt.hue)},
    saltMass:{value:0},glint:{value:0},wave:{value:0},spread:{value:0},zoom:{value:0},
    tip:{value:new T.Vector3(0,0,.075)},curls:{value:density()}
  };
  function layer(fragmentShader:string,front:boolean) {
    const mat=new T.ShaderMaterial({ uniforms:shared,vertexShader,fragmentShader,defines:{STEPS:36},
      depthTest:false,depthWrite:false,transparent:front,premultipliedAlpha:front });
    const q=new T.Mesh(new T.PlaneGeometry(2,2),mat);
    q.frustumCulled=false;
    q.renderOrder=front?10:-10;
    scene.add(q);
  }
  layer(table,false);
  const model=mineral(shared);
  const align=camera.quaternion.clone().invert().multiply(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().setFromMatrix3(specimen.box.rotation)));
  model.still(1.6);
  const tool=spoon(shared);
  const pile = crystals(shared);
  scene.add(tool.holder,pile);
  layer(field+`
    varying vec3 dir;
    uniform sampler2D dark;
    uniform mat4 plate;
    uniform float dust,zoom;
    void main(){
      vec3 ray=dir/dir.y;
      vec2 at=ray.xz*.48+vec2(0.,.205);
      if(abs(at.x)>.088 || abs(at.y-.082)>.092) discard;
      vec4 m=mist+gas+heat>.001 ? cloud(ray) : vec4(0.);
      vec4 q=plate*vec4(dir,0.);
      vec3 glint=texture2D(dark,q.xy/q.w*.5+.5).rgb;
      glint=glint*glint*glint*12.;
      m.rgb+=m.a*glint*smoothstep(.036,.14,max(glint.b,glint.g));
      float d=length(at-tip.xz);
      float above=smoothstep(-.002,.009,at.y-tip.z);
      float veil=.32+.68*above;
      m.rgb+=hue*heat*veil*(.46*exp(-d*97.)+.24*exp(-d*43.))*(1.-smoothstep(.059,.078,d));
      // The upper half of the flame is seen through the neck.
      // Keep specular highlights and a little of the front lip over the aerosol.
      float lip=smoothstep(.144,.15,at.y)*(1.-smoothstep(.155,.161,at.y));
      float wall=1.-smoothstep(.025,.032,abs(at.x));
      m*=1.-lip*wall*.52;
      // First granules on the inner surface. Project on the round shoulder,
      // keeping highlights off the air outside it.
      vec3 front=vec3(0.,-.48,.205)+ray*.43;
      float angle=asin(clamp(front.x/max(.001,radius(front.z)),-1.,1.));
      vec3 grain=vec3(angle*.07,front.z,.15);
      float flecks=turbulence(grain*75.);
      float crystal=swirl(grain*1600.);
      float coat=smoothstep(.055,.077,front.z)*(1.-smoothstep(.079,.102,front.z));
      coat*=smoothstep(.18,.84,abs(angle))*(1.-smoothstep(.98,1.29,abs(angle)));
      float powder=dust*coat*smoothstep(.09,.49,flecks*.51+crystal);
      m.rgb+=powder*(vec3(.45,.48,.49)+heat*hue*.56);
      m*=1.-.88*zoom;
      gl_FragColor=m;
    }`,true);
  let calm: Calm | undefined, w=1, h=1, aside=0, current=pose(new Bench());
  const screen = new T.Vector3();
  function resize() {
    w=Math.max(root.clientWidth,1); h=Math.max(root.clientHeight,1);
    renderer.setDrawingBufferSize(w,h,fixed || calm!.ratio(w,h));
    look.size(renderer.domElement.width,renderer.domElement.height);
  }
  let previous:Bond|undefined;
  function draw(m: Pose=current, shift=aside, bond?:Bond) {
    previous=bond;
    bond?.resize(w,h);
    const inside=bond?.inside;
    const dive=bond?.phase==='enter'?bond.intro:0;
    current=m; aside=shift;
    const u=shared;
    const t=m.time;
    u.time.value=t;
    u.flick.value=1+.021*Math.sin(t*7.74)*Math.cos(t*3.6);
    u.tip.value.set(m.x,0,m.z);
    u.shield.value=.003+.114*(1-m.shield);
    u.heat.value=m.heat;
    u.gas.value=m.gas;
    u.mist.value=m.mist;
    u.spread.value=m.spread;
    u.dust.value=m.dust;
    u.saltMass.value=m.solid;
    u.zoom.value=m.zoom;
    u.wave.value=m.wave;
    u.glint.value=m.glint;
    pile.visible=m.solid>.0001;
    tool.holder.position.copy(u.tip.value);
    tool.bead.scale.setScalar(Math.max(.001,Math.cbrt(m.metal))*(1+.14*m.pulse));
    tool.bead.visible=m.metal>.00001;
    tool.bead.rotation.y=.035*Math.sin(t*2.4)+m.pulse*.32;
    // Continuous change of focal length. All projections keep the same
    // optical centre as the two Cycles exposures, including behind a card.
    camera.clearViewOffset();
    camera.aspect=w/h;
    const portrait=w<h;
    const half=Math.max(.222,.177/camera.aspect);
    const mag=Math.pow(portrait?39:29,m.zoom)*(1+dive*dive*5)+1.35*m.drop;
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(half/mag));
    camera.updateProjectionMatrix();
    screen.copy(focusPoint).project(camera);
    const centre=ramp(0,.63,m.zoom);
    const dx=screen.x*.5*centre+(portrait?0:shift*.23);
    let dy=.061*(1-m.zoom)-screen.y*.5*centre;
    if (m.drop>0) {
      screen.copy(u.tip.value).project(camera);
      dy=dy*(1-m.drop)-screen.y*.5*m.drop;
    }
    if (portrait) dy+=shift*.32;
    camera.setViewOffset(w,h,w*dx,h*dy,w,h);
    camera.updateProjectionMatrix();
    u.rays.value.extractRotation(camera.matrixWorld).multiply(camera.projectionMatrixInverse);
    root.classList.toggle("magnified", m.zoom>.22 && !inside);
    renderer.info.reset();
    renderer.setRenderTarget(look.main);
    renderer.clear();
    if(!inside || bond.reveal<1 || m.pulse>0)renderer.render(scene,camera);
    if(inside && bond.reveal>0) {
      const depth=-screen.copy(focusPoint).applyMatrix4(camera.matrixWorldInverse).z;
      model.update(bond,align,4*half*depth/(mag*specimen.side),shift,m.pulse);
      renderer.clearDepth();
      renderer.render(model.scene,model.camera);
    }
    look.develop(shared.time.value*60%97,calm?.spare??0);
  }
  if(!fixed) calm=new Calm(renderer.getContext() as WebGL2RenderingContext,{resize,pixels:CALM_PIXELS_4X,signal});
  resize();
  root.prepend(renderer.domElement);
  renderer.setRenderTarget(look.main);
  await renderer.compileAsync(scene,camera);
  await renderer.compileAsync(model.scene,model.camera);
  draw();
  addEventListener('resize',()=>{resize();draw(current,aside,previous);},{signal});
  signal.addEventListener('abort', () => {
    calm?.dispose();
    look.dispose();
    env.dispose();
    for (const map of [dark, lit, air, shared.curls.value]) map.dispose();
    const materials = new Set<T.Material>();
    for (const root of [scene,model.scene]) root.traverse(o => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        materials.add(o.material);
      }
    });
    materials.forEach(m => m.dispose());
    renderer.dispose();
  }, {once:true});
  return {
    renderer, draw, canvas:renderer.domElement,
    still(){
      model.still(w/h);
      renderer.info.reset(); renderer.setRenderTarget(look.main); renderer.clear();
      renderer.render(model.scene,model.camera);
      look.develop(0,0);
    },
    target() {
      screen.copy(shared.tip.value).project(camera);
      return {x:(1+screen.x)*w*.5,y:(1-screen.y)*h*.5};
    },
    wake:()=>calm?.wake(), rest:()=>calm?.rest(),
    begin:(now:number)=>calm ? calm.begin(now) : 1/60,
    end:()=>calm?.end()
  };
}

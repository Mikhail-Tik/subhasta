import * as T from 'three';
import { model } from './flintModel';
import { barrel, shotAt, reportAt, strikeAt } from './flintMotion';

// Grain, oxide and smoke use the same repeatable 64 KiB noise tile.
function grain() {
  const bytes = new Uint8Array(256*256);
  let seed=1812;
  for(let i=0; i<bytes.length; ++i) {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    bytes[i] = seed>>>24;
  }
  const map=new T.DataTexture(bytes,256,256,T.RedFormat);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.generateMipmaps = map.needsUpdate = true;
  map.minFilter = T.LinearMipMapLinearFilter;
  map.magFilter = T.LinearFilter;
  return map;
}

function finish(map: T.Texture, depth: T.DepthTexture, shadow: T.Matrix4) {
  return new T.ShaderMaterial({
    uniforms: { grain: {value:map}, depth:{value:depth}, shadow:{value:shadow}, pan:{value:0}, blast:{value:0} },
    vertexShader: /* glsl */ `
      attribute vec3 color;
      attribute float glow;
      varying vec3 albedo, N, local, eye, lightPos;
      uniform mat4 shadow;
      varying float kind;
      void main(){
        albedo=color;kind=glow;
        N=normalize(normalMatrix*normal);
        local=position;
        lightPos=(shadow*modelMatrix*vec4(position,1.)).xyz*.5+.5;
        vec4 p=modelViewMatrix*vec4(position,1.);
        eye=-p.xyz;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D grain;
      uniform float pan, blast;
      varying vec3 albedo,N,local,eye,lightPos;
      uniform sampler2D depth;
      varying float kind;
      float soft(vec2 p){return texture2D(grain,p/256.).r;}
      float ridge(float x,float width){return exp(-x*x/(width*width));}
      float contact(vec2 p, float r){return smoothstep(.5*r,r,length(p));}

      float receiveShadow(float lit){
        vec2 p=lightPos.xy;
        if(any(greaterThan(abs(p-.5),vec2(.5))))return 1.;
        float bias=.00112+.00238*(1.-lit);
        float shade=0.;
        for(int i=-1;i<2;i++)for(int j=-1;j<2;j++) {
          float d=lightPos.z-texture2D(depth,p+vec2(i,j)*.0019).r;
          shade+=smoothstep(bias,bias+.00065,d);
        }
        return 1.-.106*shade*(1.-smoothstep(.39,.5,max(abs(p.x-.5),abs(p.y-.5))));
      }
      void main(){
        vec3 n=normalize(N), v=normalize(eye);
        vec2 p=local.xy+vec2(.075,.82)*local.z;
        vec3 col=albedo;
        float pores=soft(p*3.1), grainy=soft(p*.65);
        float jitter=soft(p*.21)+.5*soft(p*1.3)+.25*pores-.875;
        float finish=.87, ao=1., bump=0.;
        if(kind>.5 && kind<1.5){
          // Curl of the grain in the wrist, end grain on the lower bevel.
          vec2 q=vec2(local.x,local.y+.2*local.z);
          q.y+=.7*jitter+3.4*soft(q*.032)+.075*q.x+3.6*sin(q.x*.028);
          float rings=soft(q*vec2(.011,.48));
          float fibres=soft(q*vec2(.053,1.8));
          float wood=soft(q*vec2(.006,.09));
          float stain=.41+.45*rings+.47*wood+.24*fibres+.13*pores;
          col*=stain*stain*(.82+.35*grainy);
          col*=mix(vec3(.54,.38,.31),vec3(1.17,1.11,1.08),rings);
          finish=.096;
          bump=.18*(fibres+rings-1.)+.044*jitter;
          if (local.z>0.) {
            vec2 f=vec2((local.x+14.)*.24,local.y+23.);
            ao*=.44+.56*smoothstep(15.,25.,length(f));
          }
        }else if(kind>1.5){
          finish=kind>2.5?.29:.074;
          col*=.65+.43*pores+.27*jitter;
          bump=.125*jitter;
        }else{
          // Fine parallel marks soften the reflected edge on the barrel.
          float score=soft(p*vec2(.052,6.4))-.5;
          float oxide=soft(p*.073);
          col*=.76+.33*oxide+.33*jitter+.25*score;
          col*=mix(vec3(1.),vec3(.34,.19,.13),smoothstep(.68,1.18,pores*grainy+.25*oxide));
          bump=.063*jitter+.081*score;
          if(local.z>24. && local.z<30.) {
            ao*=.39+.61*contact(local.xy-vec2(-41.,-17.),23.);
            ao*=.46+.54*contact(local.xy-vec2(25.,-13.),24.);
          }
        }
        n=normalize(n+vec3(bump*.38,bump,.25*bump));
        vec3 r=reflect(-v,n);
        float fresnel=pow(max(0.,1.-abs(dot(v,n))),4.);
        // Broad amber key and cooler overhead reflection. Specular highlights
        // move with the object's surface as it turns in the observer's hand.
        vec3 key=normalize(vec3(-.67,.85,.61));
        float direct=max(0.,dot(n,key));
        float sun=receiveShadow(direct);
        vec3 day=vec3(.58,.7,.92);
        vec3 lamp=vec3(1.,.706,.43);
        vec3 ambient=vec3(.132,.112,.097)+.28*day*max(0.,n.y);
        vec3 diffuse=col*(ambient+1.64*lamp*direct*sun);
        float sky=ridge(r.y-.74,.28);
        float strip=ridge(r.y+.21*r.x-.44,.068);
        float beam=ridge(r.y-.28*r.x-.51,.13)*ridge(r.x+.55,.51);
        float coal=ridge(r.y+.57,.12);
        vec3 reflection=day*(.79*sky+1.29*strip+.21*max(0.,r.y)) + lamp*(2.93*beam+.46*coal);
        vec3 shade=mix(diffuse,diffuse*.29+col*reflection*1.49,finish);
        shade+=(fresnel+.054)*reflection*.51+lamp*pow(max(0.,dot(r,key)),48.)*.48;
        // Light from the pan falls off on the stock; the muzzle lights its fittings.
        float glow = pan/(.128+dot(p,p)*.0018)+blast/(.14+pow(abs(local.x-1142.)*.011,2.));
        shade=shade*ao*(.46+.54*sun)+vec3(1.,.27,.023)*glow*(.87+col);
        gl_FragColor=vec4(shade/(shade+vec3(.83)),1.);
        #include <colorspace_fragment>
      }`,
  });
}

function powder(texture: T.Texture, muzzle: boolean) {
  const amount = muzzle ? 14 : 9;
  const plane = new T.PlaneGeometry(1,1);
  const geo = new T.InstancedBufferGeometry();
  geo.setIndex(plane.index);
  geo.setAttribute('position',plane.attributes.position);
  geo.instanceCount = amount;
  const seed = Array.from({length:amount},(_,i)=>i);
  geo.setAttribute('particle',new T.InstancedBufferAttribute(new Float32Array(seed),1));
  const material = new T.ShaderMaterial({
    uniforms: { grain:{ value:texture }, age:{ value:-1 }, scale:{value:muzzle ? .27 : .058} },
    depthWrite:false, transparent:true,
    vertexShader: /* glsl */ `
      uniform float age,scale;
      attribute float particle;
      varying vec2 v;
      varying float heat, a, idx, time;
      void main(){
        idx=particle;
        vec2 d=vec2(sin(idx*17.813),cos(idx*21.0421));
        float i=fract(idx*.61803), t=max(0.,age-i*.103);
        time=t;
        v=position.xy;
        heat=exp(-t*19.);
        bool jet=scale>.1;
        float drift=1.-exp(-3.3*t);
        vec3 offset=vec3(jet?drift*(1.+i*2.1):drift*.32, .74*t + .35*t*t, drift*.66);
        offset+=vec3(d.x*(jet?.78:1.),d.y,sin(idx*8.))*(.08+drift*(.29+i*.39));
        vec4 p=modelViewMatrix*vec4(offset*scale,1.);
        float diameter=scale*(.12+i*.29+1.51*drift+t*.88);
        p.xy+=v*diameter;
        gl_Position=projectionMatrix*p;
        a=step(i*.103,age)*(.71-.17*i)*exp(-t*1.24)*(1.-smoothstep(1.5,2.65,t));
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 v;
      varying float heat, a, idx, time;
      uniform sampler2D grain;
      float mist(vec2 p){return texture2D(grain,p/256.).r;}
      void main(){
        vec2 q=v*4.6+vec2(7.31*idx,time+11.4*idx);
        float n=mist(q)+.5*mist(2.1*q)+.23*mist(4.42*q)+.19*mist(q*10.);
        float cloud=1.-smoothstep(.03,.495,length(v)+.24*(n-.8));
        vec3 soot=mix(vec3(.69,.675,.63),vec3(.19,.18,.17),smoothstep(.34,1.58,n+v.y));
        gl_FragColor=vec4(mix(soot,vec3(1.,.47,.09),heat),a*cloud);
        #include <colorspace_fragment>
      }`,
  });
  const mist = new T.Mesh(geo,material);
  mist.frustumCulled = false;
  mist.renderOrder = 1;
  const flame = new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    uniforms:{energy:{value:0}},
    depthWrite:false, transparent:true, blending:T.CustomBlending, blendSrc:T.SrcAlphaFactor, blendDst:T.OneFactor, blendSrcAlpha:T.ZeroFactor, blendDstAlpha:T.OneFactor, side:T.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec2 v;
      void main(){
        v=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 v;
      uniform float energy;
      void main(){
        float r=length(v)*2.;
        float glow=exp(-6.*r)+.31*exp(-2.8*r);
        gl_FragColor=vec4(vec3(1.,.48,.09)*glow+vec3(1.,1.,.8)*exp(-r*20.),energy*2.28*(1.-smoothstep(.72,1.,r)));
      }`,
  }));
  flame.renderOrder=2;
  flame.scale.set(muzzle?.71:.18,muzzle?.34:.16,1);
  flame.position.set(muzzle?.05:0,muzzle?0:.007,.023);
  mist.add(flame);
  return {mist, tick(age:number, energy:number) {
    mist.visible = age>=0 && age<2.76;
    material.uniforms.age.value = age;
    flame.material.uniforms.energy.value = energy;
    flame.visible = energy>.002;
  }};
}

function sparks() {
  const arcs=new T.BufferGeometry();
  const points=new T.BufferAttribute(new Float32Array(18*2*3),3);
  arcs.setAttribute('position',points);
  const material=new T.LineBasicMaterial({color:0xffe292,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const lines=new T.LineSegments(arcs,material);
  lines.frustumCulled=false;
  lines.renderOrder=3;
  return {lines, tick(t:number){
    lines.visible=t>=0 && t<.212;
    if (!lines.visible) return;
    for(let i=0;i<18;i++) for(let j=0;j<2;j++){
      const age=Math.max(0,t-.012*j);
      const x=Math.sin(i*13.8)*.36*age, y=(.15+.32*Math.cos(i*13.2))*age-2.43*age*age;
      points.setXYZ(i*2+j,x,y,.014+age*.14);
    }
    points.needsUpdate=true;
    material.opacity=1-T.MathUtils.smoothstep(t,.062,.212);
  }};
}

export function exhibition() {
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(29,1,.02,12);
  // Only the lock needs a resolved moving shadow. One small depth pass
  // from the key light keeps the hammer, hinge and pan attached in close-up.
  const key = new T.OrthographicCamera(-.17,.17,.17,-.17,.25,1.23);
  const shadow = new T.Matrix4(), depth=new T.DepthTexture(512,512);
  const target = new T.WebGLRenderTarget(512,512,{depthTexture:depth,generateMipmaps:false});
  const caster = new T.MeshDepthMaterial();
  const map = grain(), material=finish(map,depth,shadow);
  const gun=model(material), pivot=new T.Group(), rest=new T.Group();
  const pan=powder(map,false), muzzle=powder(map,true), sparksAtPan=sparks();
  pan.mist.position.set(.012,-.004,.043);
  sparksAtPan.lines.position.copy(pan.mist.position);
  muzzle.mist.position.set(barrel,0,0);
  pivot.add(gun.group);
  rest.add(pivot,pan.mist,muzzle.mist,sparksAtPan.lines);
  scene.add(rest);
  key.layers.set(1);
  gun.group.children.forEach(o=>o.layers.enable(1));
  let ready=true;
  return {scene,camera,pose(t:number,whole:number,tilt:number,turn:number,reduced=false) {
    const motion=shotAt(t);
    const {cock,steelFace,trigger,strap}=gun;
    cock.rotation.z=motion.cock;
    steelFace.rotation.z=motion.steel;
    trigger.rotation.z=motion.trigger;
    strap.rotation.z=motion.strap*.012;
    material.uniforms.pan.value=motion.pan;
    material.uniforms.blast.value=motion.blast;
    pan.tick(t-strikeAt,motion.pan);
    muzzle.tick(t-reportAt,motion.blast);
    sparksAtPan.tick(t-strikeAt);
    const portrait=1-T.MathUtils.smoothstep(camera.aspect,.51,1.27);
    const diagonal=whole*(.111+portrait*.812)+.061;
    const factor=reduced?.16:1;
    pivot.rotation.z=motion.raise*factor;
    pivot.position.set(-motion.recoil*.042*factor,motion.recoil*.005*factor,0);
    rest.rotation.set(-.155+tilt,.154+turn,diagonal,'ZXY');
    const height=T.MathUtils.lerp(Math.max(.246,.26/camera.aspect),
      Math.max(.68,1.92*Math.cos(diagonal)/camera.aspect,2.04*Math.sin(diagonal)),whole);
    rest.position.set(-.47*whole,.011+.02*whole,-.026*(1-whole)).applyQuaternion(rest.quaternion);
    camera.position.z=height/(2*Math.tan(camera.fov*Math.PI/360));
    const centre=rest.position;
    key.position.set(-.67,.85,.61).normalize().multiplyScalar(.76).add(centre);
    key.lookAt(centre);
    key.updateMatrixWorld();
    shadow.multiplyMatrices(key.projectionMatrix,key.matrixWorldInverse);
  },draw(renderer:T.WebGLRenderer){
    scene.overrideMaterial=caster;
    renderer.setRenderTarget(target);
    renderer.render(scene,key);
    renderer.setRenderTarget(null);
    scene.overrideMaterial=null;
    renderer.render(scene,camera);
  },dispose(){
    if (!ready) return;
    ready=false;
    scene.traverse(o=>{
      if(o instanceof T.Mesh || o instanceof T.LineSegments) {
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    map.dispose(); caster.dispose(); target.dispose();
  }};
}

import * as T from 'three';
import { linked } from '../field3d/shared/linked';
import type { Earth } from '../globe/earth';

type View = [T.Object3D, T.Camera];
type Program = NonNullable<T.WebGLRenderer['info']['programs']>[number];
const checked = new WeakSet<Program>();
const modified = new WeakSet<T.Material>();

// Keep the shared globe intact. On these instances only, guard the grazing ray
// and the half vector at sunset. Reversed smoothstep edges are undefined in GLSL.
function guard(m:T.Material) {
  if (!(m instanceof T.ShaderMaterial) || modified.has(m)) return;
  const u=m.uniforms;
  if (!u.baked && !u.shell && !u.shadeStep) return;
  modified.add(m);
  m.fragmentShader='vec3 unitOrZero(vec3 v){return v/max(length(v),1.e-7);}\n'+m.fragmentShader
    .replaceAll('normalize(', 'unitOrZero(')
    .replaceAll('smoothstep(1., .92, p.', 'smoothstep(0., .08, 1. - p.')
    .replace('smoothstep(.075, .02, dev)', '(1.-smoothstep(.02, .075, dev))')
    .replace('1. - max(dot(n, v), 0.)','1. - clamp(dot(n, v), 0., 1.)')
    .replace('pow(l, 1.5)','pow(max(l, 0.), 1.5)')
    .replace('/ (shell - 1.0)','/ max(shell - 1.0, .00001)')
    .replace('/ (shadeWorld.zw - shadeWorld.xy)','/ max(shadeWorld.zw - shadeWorld.xy, vec2(1.e-7))')
    .replace('/ (r.zw - r.xy)','/ max(r.zw - r.xy, vec2(1.e-7))')
    .replace('log2(shadeStep.x * 16384.)','log2(max(shadeStep.x * 16384., 1.e-7))');
}

// A bad material keeps its own uniforms, transparency and place in the scene.
// The spare program has no PBR, derivatives, dynamic indexing or extra pass.
// Keep skinning and instances even when a standard material did not link.
function spare(m:T.Material) {
  const u=m instanceof T.ShaderMaterial?m.uniforms:{};
  const atlas=!!u.mapRect || (m instanceof T.ShaderMaterial && !Object.keys(u).length && !m.depthTest);
  const sky=!!u.dusk && !m.depthTest;
  const orchard=!!u.canopy?.value && !u.farms;
  const fields=!!u.farms && !u.loft && !m.vertexColors;
  const trail=!!u.screen && !!u.progress;
  const vertex=/* glsl */ `
    varying vec2 st; varying vec3 tint;
    ${orchard?'attribute vec3 detail;':''}
    ${trail?'attribute vec3 other;':''}
    #include <skinning_pars_vertex>
    void main(){
      st=uv; tint=vec3(1.);
      ${orchard?'st=.5+.5*detail.xy;':''}
      ${fields?'st=position.xz*.00061;':''}
      ${u.seed?'st=.5+.5*(normalMatrix*normal).xy;':''}
      #ifdef USE_COLOR
        tint=color.rgb;
      #endif
      vec3 transformed=position;
      #include <skinbase_vertex>
      #include <skinning_vertex>
      #include <project_vertex>
      gl_PointSize=2.;
      ${atlas?'gl_Position=vec4(position.xy,0.,1.);':''}
      ${sky?'gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w;':''}
      ${m instanceof T.SpriteMaterial?'gl_Position=projectionMatrix*modelViewMatrix*vec4(0.,0.,0.,1.); gl_Position.xy+=(uv-.5)*.035*gl_Position.w;':''}
      ${trail?`
        vec4 q=projectionMatrix*modelViewMatrix*vec4(other,1.);
        vec2 d=q.xy*gl_Position.w-gl_Position.xy*q.w;
        gl_Position.xy+=vec2(-d.y,d.x)/max(length(d),1.e-8)*uv.x*.0023*gl_Position.w;
      `:''}
    }`;
  let body='gl_FragColor=vec4(tint*vec3(.97,.86,.64),1.);', uniforms='';
  if (atlas) {
    uniforms='uniform sampler2D map; uniform vec4 mapRect;';
    body=u.mapRect?'gl_FragColor=vec4(texture2D(map,mix(mapRect.xy,mapRect.zw,st)).rgb,.25);':'gl_FragColor=vec4(0.);';
  } else if (u.baked) {
    uniforms='uniform sampler2D baked;';
    body='vec4 c=texture2D(baked,st);gl_FragColor=vec4(.12+1.6*c.rgb+vec3(.0,.08,.23)*c.a,1.);';
  } else if (trail) {
    uniforms='uniform float progress;';
    body='if(st.y>progress)discard; gl_FragColor=vec4(1.,.84,.44,.82);';
  } else if (u.dem) {
    uniforms='uniform sampler2D colour;';
    body='if(length(st-.5)>.5||st.x<.5)discard; gl_FragColor=vec4(.35+texture2D(colour,st).rgb,1.);';
  } else if (sky) {
    uniforms='uniform float dusk;';
    body='gl_FragColor=vec4(mix(vec3(.34,.53,.75),vec3(.035,.064,.14),dusk),1.);';
  } else if (u.shell || u.visibility) body='gl_FragColor=vec4(.15,.28,.51,.14);';
  else if (u.canopy?.value) {
    uniforms='uniform sampler2D canopy;'+(orchard?'':'uniform float weight;');
    body='if(texture2D(canopy,st).a<.4)discard;gl_FragColor=vec4(tint,'+(orchard?'1.':'weight')+');';
  } else if (fields) {
    uniforms='uniform sampler2D farms; uniform float weight;';
    body='gl_FragColor=vec4(texture2D(farms,st).rgb*.81+vec3(.11,.11,.10),weight);';
  } else if (u.farms) {
    uniforms='uniform float weight;';
    body=u.loft?'gl_FragColor=vec4(.91,.94,1.,weight*.09);':'gl_FragColor=vec4(tint*vec3(.56,.59,.34),weight);';
  }
  else if (u.seed) body='gl_FragColor=vec4(mix(vec3(.4,.06,.04),vec3(1.,.4,.09),clamp(.65*st.x+.35*st.y,0.,1.)),1.);';
  else if (u.throwTime) body='if(st.y>.3||st.x<.5)discard; gl_FragColor=vec4(.49,.38,.29,1.);';
  else if (!(m instanceof T.ShaderMaterial)) {
    uniforms='uniform vec3 diffuse;uniform float opacity;';
    body='gl_FragColor=vec4(.04+.96*tint*diffuse,opacity);\n#include <colorspace_fragment>\n';
  }
  if (u.night) {
    uniforms+='uniform float night;';
    body+='gl_FragColor.rgb*=mix(vec3(1.),vec3(.16,.24,.52),night);';
  }
  m.dispose();
  m.onBeforeCompile=p=>{
    p.vertexShader=vertex;
    p.fragmentShader='varying vec3 tint; varying vec2 st; '+uniforms+' void main(){'+body+'}';
  };
  m.customProgramCacheKey=()=>'newton-spare-'+m.type;
  m.needsUpdate=true;
}

/** Check every variant, including materials on hidden meshes. Three's
 * compileAsync waits for completion, but a failed link also counts as done.
 * Inspect before getUniforms would try to use such a program. */
export function prepare(r:T.WebGLRenderer,...views:View[]) {
  return prepareViews(r, views);
}

async function prepareViews(r:T.WebGLRenderer,views:View[],target?:T.WebGLRenderTarget) {
  const gl=r.getContext(),materials=new Set<T.Material>();
  for (const [scene] of views)scene.traverse(obj=>{
    const group=(obj as T.Mesh).material;
    if(group)for (const m of Array.isArray(group)?group:[group]) materials.add(m);
  });
  materials.forEach(guard);
  for (let attempt=0;attempt<2;attempt++) {
    // The garden can be drawing meanwhile. Restore its target before yielding.
    const before=r.getRenderTarget();
    const programs=views.map(([scene,camera])=>{
      if(target)r.setRenderTarget(target);
      try {return r.compileAsync(scene,camera);}
      finally {if(target)r.setRenderTarget(before);}
    });
    await Promise.all(programs);
    const failed=new Set<T.Material>();
    let start=performance.now(),fresh=false;
    for (const m of materials) {
      const entry=r.properties.get(m) as {programs?:Map<string,Program>};
      for (const p of entry.programs?.values() ?? []) {
        if (checked.has(p))continue;
        // Checking the result can itself block on a driver without KHR.
        if (performance.now()-start>3) {
          await new Promise(resolve=>setTimeout(resolve,0));
          start=performance.now();
        }
        fresh=true;
        const program=p.program as WebGLProgram;
        if(gl.getProgramParameter(program,gl.LINK_STATUS))checked.add(p);
        else {
          console.warn('Физика · не собралась программа',m.name||m.type,gl.getProgramInfoLog(program));
          failed.add(m);
        }
      }
    }
    if (!failed.size) {if(fresh)await linked(r); return;}
    if (attempt || gl.isContextLost()) break;
    failed.forEach(spare);
  }
  throw new Error('Видеокарта не смогла отобразить даже простые материалы.');
}

/** The two offscreen materials are used inside Earth.build, before the camera
 * sees the globe. Compile in the same colour space as the map tiles. */
export async function prepareAtlas(r:T.WebGLRenderer,earth:Earth) {
  const mats=Object.values(earth).filter((m):m is T.ShaderMaterial=>m instanceof T.ShaderMaterial && !m.depthTest);
  const quad=new T.PlaneGeometry(2,2),scene=new T.Scene();
  scene.add(new T.Mesh(quad,mats));
  const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  try {
    await prepareViews(r,[[scene,new T.Camera()]],target);
  } finally {
    target.dispose();quad.dispose();
  }
}

// Metres in grove.ts. At eye height the trunk is narrower than the canopy.
// Leave the opening to the house clear, including on the way back.
function clear(x:number,y:number,z:number) {
  if(x< -19.6 || x>9.05 || z< -13.5 || z>10.1 || y<.4 || y>26)return false;
  if(y<2.88 && z< -10.38 && z> -12.78 && (x< -14.16||x> -11.84))return false;
  const r=y>8.1?0:Math.min(3.85,.82+Math.max(0,y-1.75)*3.55);
  return Math.hypot(x+2.55,z+9)>=r;
}

/** Test every short stretch, including a click whose destination lies on
 * the far side of a fence. Split the axes so we can slide along the wood. */
export function gardenStep(eye:T.Vector3,goal:T.Vector3,limit:number,homeward=false) {
  if(limit<=0||eye.equals(goal))return 0;
  const next=goal.clone();
  if(homeward && eye.z< -4.8) {
    // Approach the central lane before descending or pointing at the fruit.
    if(eye.y<2.88 && eye.z<=-12.78 && Math.abs(eye.x+13)>1){
      if(eye.z> -13.01)next.set(eye.x,eye.y,-13.12);
      else next.set(-13,eye.y,eye.z);
    }
    else if(eye.z< -9 && Math.abs(eye.x+2.55)<3.88)next.set(eye.x< -2.55?-6.5:1.4,eye.y,eye.z);
    else next.set(eye.x,eye.y,-4.75);
  }
  const start=eye.clone(),delta=next.sub(start).clampLength(0,limit);
  const n=Math.max(1,Math.ceil(delta.length()/.07));
  delta.divideScalar(n);
  for(let i=0;i<n;i++){
    if(clear(eye.x+delta.x,eye.y,eye.z))eye.x+=delta.x;
    if(clear(eye.x,eye.y,eye.z+delta.z))eye.z+=delta.z;
    if(clear(eye.x,eye.y+delta.y,eye.z))eye.y+=delta.y;
  }
  return eye.distanceTo(start);
}

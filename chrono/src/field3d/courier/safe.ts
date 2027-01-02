import * as T from 'three';
import { linked } from '../shared/linked';

// Even a one-byte part number needs a four-byte step on the way to Metal.
// Only static sub-word attributes need expanding. The same vertex streams
// occur on several levels of detail, so expand each source just once.
export function alignVertices(scene: T.Object3D) {
  const expanded = new Map<T.BufferAttribute, T.BufferAttribute>();
  scene.traverse(object => {
    const g = (object as T.Mesh).geometry;
    if (!g) return;
    for (const [key, a] of Object.entries(g.attributes)) {
      if (!(a instanceof T.BufferAttribute) || (a.array.BYTES_PER_ELEMENT * a.itemSize) % 4 === 0) continue;
      let replacement = expanded.get(a);
      if (!replacement) {
        const data = new Float32Array(a.count * a.itemSize);
        for (let i = 0; i < a.count; i++)
          for (let j = 0; j < a.itemSize; j++) data[i * a.itemSize + j] = a.getComponent(i, j);
        replacement = a instanceof T.InstancedBufferAttribute
          ? new T.InstancedBufferAttribute(data, a.itemSize, false, a.meshPerAttribute)
          : new T.BufferAttribute(data, a.itemSize);
        expanded.set(a, replacement);
      }
      g.setAttribute(key, replacement);
    }
  });
}

// A zero-length interpolated normal or a light exactly at a vertex must
// not put a NaN into the colour pyramid. Leave Three's includes alone.
const normal = [2,3,4].map(n =>
  'vec'+n+' unitOrZero(vec'+n+' v){return v*inversesqrt(max(dot(v,v),1.e-12));}').join('\n')+'\n';

function guard(source: string) {
  return source.includes('normalize(') ? normal+source.replace(/\bnormalize\(/g,'unitOrZero(') : source;
}

function visit(scene: T.Object3D, at: (m: T.Material) => void) {
  const seen = new Set<T.Material>();
  scene.traverse(o => {
    const list = (o as T.Mesh).material;
    if (!list) return;
    for (const m of Array.isArray(list) ? list : [list]) {
      if (seen.has(m)) continue;
      seen.add(m);
      at(m);
    }
  });
}

function protect(m: T.Material) {
  const key = m.customProgramCacheKey(), prepare = m.onBeforeCompile.bind(m);
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (s,r) => {
    prepare(s,r);
    s.vertexShader = guard(s.vertexShader);
    s.fragmentShader = guard(s.fragmentShader);
  };
}

// First keep the actual vertex shader (including the road's instanced
// skeletons). A small diffuse fragment program uses the original silhouette.
// A vertex failure gets Three's stock skinning and instancing path instead.
function diffuse(m: T.Material) {
  const key = m.customProgramCacheKey(), prepare = m.onBeforeCompile.bind(m);
  m.customProgramCacheKey = () => 'courier-diffuse-'+key;
  m.onBeforeCompile = (s,r) => {
    prepare(s,r);
    s.vertexShader = 'varying vec3 simpleTint;\n'+s.vertexShader.replace(/void\s+main\s*\([^)]*\)\s*\{/, head => head+`
      simpleTint=vec3(.116,.082,.057);
      #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
        simpleTint=mix(simpleTint,clamp(color.rgb,vec3(.03),vec3(.95)),.76);
      #endif
      simpleTint*=.77+.36*abs((normalMatrix*normal).y);
    `);
    s.fragmentShader = `varying vec3 simpleTint;
      void main(){gl_FragColor=vec4(simpleTint,${m.transparent ? '.16' : '1.'});
        #include <colorspace_fragment>
      }`;
  };
  m.needsUpdate = true;
}

type Program = NonNullable<T.WebGLRenderer['info']['programs']>[number];
export async function preparePrograms(renderer: T.WebGLRenderer, scene: T.Scene,
    camera: T.Camera, screen: T.Mesh, target: T.WebGLRenderTarget) {
  alignVertices(scene);
  visit(scene, protect);
  const gl = renderer.getContext(), tried = new Set<Program>();
  const rejected = new Set<WebGLProgram>();
  renderer.debug.checkShaderErrors = true;
  renderer.debug.onShaderError = (ctx,p,v,f) => {
    console.warn('Гонец · программа света', ctx.getProgramInfoLog(p),ctx.getShaderInfoLog(v),ctx.getShaderInfoLog(f));
  };
  for (let attempt=0; attempt<3; attempt++) {
    renderer.setRenderTarget(target);
    await renderer.compileAsync(scene,camera);
    renderer.setRenderTarget(null);
    await renderer.compileAsync(screen,camera);
    for (const program of renderer.info.programs ?? []) {
      if (tried.has(program)) continue;
      tried.add(program);
      const handle = program.program as WebGLProgram;
      if (!gl.getProgramParameter(handle,gl.LINK_STATUS)) rejected.add(handle);
    }
    if (!rejected.size) {
      await linked(renderer);
      renderer.domElement.dataset.programs = String(tried.size);
      return;
    }
    const bad = (m:T.Material) => {
      const props = renderer.properties.get(m) as { programs?: Map<string,Program> };
      return Array.from(props.programs?.values() ?? []).some(p => rejected.has(p.program as WebGLProgram));
    };
    if (bad(screen.material as T.Material)) {
      (screen.material as T.Material).dispose();
      screen.material = new T.ShaderMaterial({
        uniforms: { page: { value: target.texture } }, depthTest:false, depthWrite:false,
        vertexShader:'varying vec2 p; void main(){p=uv; gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader:'uniform sampler2D page; varying vec2 p; void main(){gl_FragColor=vec4(1.74*sqrt(max(texture2D(page,p).rgb,vec3(.002))),1.);}',
      });
    }
    const broken = new Set<T.Material>();
    visit(scene, m => {if(bad(m)) broken.add(m)});
    if (!attempt) {
      for (const m of broken) {m.dispose(); diffuse(m)}
    } else {
      const replace = (m:T.Material) => broken.has(m) ? new T.MeshBasicMaterial({
        color:0x99836d, side:T.DoubleSide, transparent:m.transparent, opacity:m.transparent?.17:1,
      }) : m;
      scene.traverse(o => {
        const mesh = o as T.Mesh;
        if (mesh.material) mesh.material = Array.isArray(mesh.material) ? mesh.material.map(replace) : replace(mesh.material);
      });
      for (const m of broken) m.dispose();
    }
    renderer.domElement.dataset.fallback = String(attempt+1);
    console.warn('Гонец · запасная программа',attempt+1,rejected.size);
    rejected.clear();
  }
  // Stay behind the opening photograph if the context itself is unusable.
  throw new Error('Не удалось собрать программы дороги');
}

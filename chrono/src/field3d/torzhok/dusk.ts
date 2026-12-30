import * as T from 'three';

// Keep radiance until after the lantern and the pale sky have bled into
// neighbouring pixels. Warm the lights, leaving blue in the open shadows.
export function dusk(continuous=false, actors?:T.Group) {
  const target = new T.WebGLRenderTarget(1, 1, {type: T.HalfFloatType, samples:4});
  const screen = new T.Scene(), ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const dim = new T.Vector2();
  // Bloom is filtered at quarter resolution. This keeps the double
  // candlestick from throwing sixteen separate images of each flame.
  const glow=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false});
  const small=new T.Scene();
  const spread=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,
    uniforms:{light:{value:target.texture}, pixels:{value:dim}},
    vertexShader:'varying vec2 v; void main(){ v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
      varying vec2 v;
      uniform sampler2D light;
      uniform vec2 pixels;
      void main(){
        vec3 halo=vec3(0.);
        for(int x=0;x<4;x++)for(int y=0;y<4;y++){
          vec3 c=texture2D(light,v+(vec2(float(x),float(y))-1.5)/pixels).rgb;
          float wick=smoothstep(.83,2.1,c.r)*smoothstep(.48,1.3,c.g);
          halo+=mix(clamp(c-.39,0.,1.95),vec3(1.85,.658,.118),wick);
        }
        gl_FragColor=vec4(halo/16.,1.);
      }`
  });
  const material = new T.ShaderMaterial({
    uniforms:{light:{value:target.texture}, shine:{value:glow.texture}, pixels:{value:dim}},
    depthTest:false, depthWrite:false,
    vertexShader:`varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:/* glsl */ `
      varying vec2 v;
      uniform sampler2D light;
      uniform vec2 pixels;
      void main() {
        vec2 d=v-.5;
        float edge=dot(d,d);
        vec3 c=texture2D(light,v).rgb;
        vec3 halo=vec3(0.);
        vec2 dir=vec2(.726,.688);
        for(int i=1;i<=16;i++){
          float f=float(i)/16.;
          vec2 q=dir*pixels.y/pixels*(.002+.048*f*f);
          vec3 s=texture2D(light,v+q).rgb;
          halo+=clamp(s-.39,0.,1.95);
          dir=mat2(-.737,.675,-.675,-.737)*dir;
        }
        c+=halo*.027*vec3(1.,.88,.65);
        c*=max(.36,1.1-1.48*edge);
        float l=dot(c,vec3(.21,.71,.08));
        c=mix(vec3(l),c,.89);
        c*=mix(vec3(.86,.98,1.17),vec3(1.09,.95,.81),smoothstep(.0,.27,l));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
        gl_FragColor.rgb=.98*gl_FragColor.rgb+vec3(.017,.019,.026)+.023*grain;
      }`
  });
  if(continuous){
    // A continuous filter around the same wick at three scales. Scattered
    // offset taps were leaving recognisable copies against dark timber.
    glow.texture.generateMipmaps=true;
    glow.texture.minFilter=T.LinearMipmapLinearFilter;
    material.fragmentShader=material.fragmentShader.replace('uniform sampler2D light;','uniform sampler2D light,shine;')
      .replace(/vec2 dir=[\s\S]*?c\+=halo/, `
        halo=4.1*textureLod(shine,v,1.25).rgb+5.9*textureLod(shine,v,2.35).rgb+
          7.6*textureLod(shine,v,3.55).rgb;
        c+=halo`);
  }
  const plane = new T.PlaneGeometry(2, 2);
  small.add(new T.Mesh(plane,spread));
  function fit(){
    target.setSize(dim.x,dim.y);
    if(continuous)glow.setSize(Math.ceil(dim.x/4),Math.ceil(dim.y/4));
  }
  screen.add(new T.Mesh(plane, material));
  return {
    compile(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera) {
      renderer.getDrawingBufferSize(dim);
      fit();
      const previous = renderer.getRenderTarget();
      let yard: Promise<unknown>;
      renderer.setRenderTarget(target);
      try {
        yard = renderer.compileAsync(scene, camera);
        if(continuous){
          renderer.setRenderTarget(glow);
          yard=Promise.all([yard,renderer.compileAsync(small,ortho)]);
        }
      }
      finally { renderer.setRenderTarget(previous); }
      return Promise.all([yard, renderer.compileAsync(screen, ortho)]);
    },
    // Mesa defers native code generation until a program first draws.
    // Exercise the actual target, light set and skinned meshes offscreen
    // while the entrance is loading. Do not touch the visible framebuffer.
    prepare(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.Camera) {
      const prev=renderer.getRenderTarget(),curve=renderer.toneMapping;
      try {
        renderer.toneMapping=T.ACESFilmicToneMapping;
        target.scissor.set(0,0,4,4);target.scissorTest=true;
        renderer.setRenderTarget(target);
        renderer.render(scene,camera);
        if(continuous&&actors){
          // The first view has already populated the shadow map. Upload
          // the other skins before motion, on the same offscreen target.
          warmActors(actors,camera,()=>renderer.render(scene,camera));
        }
        if(continuous){
          renderer.setRenderTarget(glow);
          renderer.render(small,ortho);
        }
      } finally {
        target.scissorTest=false;
        renderer.setRenderTarget(prev);
        renderer.toneMapping=curve;
      }
    },
    paint(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera) {
      renderer.getDrawingBufferSize(dim);
      fit();
      const previous = renderer.getRenderTarget();
      renderer.setRenderTarget(target);
      try {
        renderer.render(scene, camera);
        if(continuous){
          renderer.setRenderTarget(glow);
          renderer.render(small,ortho);
        }
      }
      finally { renderer.setRenderTarget(previous); }
      renderer.render(screen, ortho);
    },
    dispose() {target.dispose();glow.dispose();spread.dispose();material.dispose();plane.dispose();}
  };
}

// Three compiles hidden actors but sends their vertex and index buffers
// on first draw. On the turn out of the yard that used to mean four people,
// a vehicle and a horse on one frame. Warm one triangle per geometry inside
// the loading pass. Leave every camera, light and animation clock untouched.
export function warmActors(root:T.Group,camera:T.Camera,draw:()=>void){
  const layer=30;
  const save=new Map<T.Object3D,boolean>();
  const masks=new Map<T.Object3D,number>();
  const culling=new Map<T.Mesh,boolean>();
  const ranges=new Map<T.BufferGeometry,{start:number;count:number}>();
  const mask=camera.layers.mask;
  const show=(o:T.Object3D)=>{
    if(masks.has(o))return;
    masks.set(o,o.layers.mask);o.layers.enable(layer);
  };
  try{
    root.traverse(o=>{
      if(!(o instanceof T.Mesh)||o.geometry.groups.length||Array.isArray(o.material))return;
      const g=o.geometry as T.BufferGeometry;
      if(!g.index||g.index.count<4096||ranges.has(g)||g.drawRange.count<3)return;
      ranges.set(g,{...g.drawRange});g.setDrawRange(g.drawRange.start,3);
      for(let node:T.Object3D|null=o;node;node=node.parent){
        if(!node.visible){save.set(node,false);node.visible=true;}
        if(node===root)break;
      }
      show(o);culling.set(o,o.frustumCulled);o.frustumCulled=false;
    });
    let scene:T.Object3D=root;
    while(scene.parent)scene=scene.parent;
    scene.traverseVisible(o=>{if(o instanceof T.Light&&o.layers.test(camera.layers))show(o);});
    camera.layers.set(layer);
    draw();
  }finally{
    camera.layers.mask=mask;
    for(const [object,was] of masks)object.layers.mask=was;
    for(const [object,was] of save)object.visible=was;
    for(const [mesh,was] of culling)mesh.frustumCulled=was;
    for(const [g,r] of ranges)g.setDrawRange(r.start,r.count);
  }
}

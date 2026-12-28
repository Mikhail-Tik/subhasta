import * as T from 'three';

// Fixed exposure and fine grain. The sun is right of the camera, behind us.
export function daylight(scene:T.Scene,renderer:T.WebGLRenderer) {
  scene.fog=new T.FogExp2(0xb7c5cf,.00104);
  scene.add(new T.HemisphereLight(0xc2d9ff,0xc2aca0,1.34));
  const sun=new T.DirectionalLight(0xffefd2,3.11);
  sun.position.set(17,17,17);
  sun.target.position.set(0,0,-16);
  scene.add(sun,sun.target);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-22,right:22,top:15,bottom:-15,near:1,far:72});
  sun.shadow.normalBias=.018;
  sun.shadow.bias=-.00012;
  const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 v;
      void main(){ v=uv;gl_Position=vec4(position.xy,1.,1.); }`,
    fragmentShader:`varying vec2 v;
      void main(){
        float h=clamp((v.y-.29)*1.39,0.,1.);
        vec3 c=mix(vec3(.74,.78,.81),vec3(.235,.405,.64),pow(h,.66));
        c+=vec3(.088,.068,.04)*v.x;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled=false;sky.renderOrder=-4;
  scene.add(sky);
  // One resolved linear view, with a narrow halation around the lit stone.
  const view=new T.WebGLRenderTarget(1,1,{samples:4,colorSpace:T.SRGBColorSpace});
  const pixel=new T.Vector2();
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{plate:{value:view.texture},pixel:{value:pixel}},
    vertexShader:`varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`uniform sampler2D plate;uniform vec2 pixel;varying vec2 v;
      void main(){
        vec3 c=texture2D(plate,v).rgb;
        vec3 halo=vec3(0.);
        for(int i=0;i<6;i++){
          float a=1.0472*float(i);
          halo+=max(vec3(0.),texture2D(plate,v+vec2(cos(a),sin(a))*pixel*4.).rgb-.56);
        }
        c+=halo*.017;
        c=sqrt(c);
        vec2 d=(v-.5)*2.;
        c=mix(vec3(dot(c,vec3(.27,.58,.15))),c,.89);
        c=vec3(.024,.034,.055)+c*vec3(1.01,.989,.973)*(1.-.11*dot(d,d));
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
        gl_FragColor=vec4(c+.035*grain,1.);
      }`
  }));
  quad.frustumCulled=false;
  renderer.info.autoReset=false;
  return (camera:T.Camera)=>{
    const {width,height}=renderer.domElement;
    view.setSize(width,height);
    pixel.set(1/width,1/height);
    renderer.info.reset();
    renderer.setRenderTarget(view); renderer.render(scene,camera);
    renderer.setRenderTarget(null); renderer.render(quad,camera);
  };
}

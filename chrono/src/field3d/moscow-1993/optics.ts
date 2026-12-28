import * as T from 'three';

// Fixed exposure and fine grain. The sun is right of the camera, behind us.
export function daylight(scene:T.Scene,renderer:T.WebGLRenderer) {
  scene.fog=new T.FogExp2(0xb7c5cf,.00104);
  scene.add(new T.HemisphereLight(0xbcd7ff,0xb4a39e,1.08));
  const sun=new T.DirectionalLight(0xffeac6,3.28);
  sun.position.set(23,16,14);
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
        vec3 c=mix(vec3(.74,.78,.81),vec3(.173,.337,.56),pow(h,.66));
        c+=vec3(.115,.082,.036)*v.x;
        c+=vec3(.055,.044,.036)*sin(5.*v.x+v.y)*sin(6.1*v.y+v.x)*.28;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled=false;sky.renderOrder=-4;
  scene.add(sky);
  // One resolved linear view, with a narrow halation around the lit stone.
  const view=new T.WebGLRenderTarget(1,1,{samples:4,colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
  const pixel=new T.Vector2();
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{plate:{value:view.texture},depthMap:{value:view.depthTexture},pixel:{value:pixel}},
    vertexShader:`varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`uniform sampler2D plate,depthMap;uniform vec2 pixel;varying vec2 v;
      float metres(vec2 uv){return .13/(1.-.99989167*texture2D(depthMap,uv).r);}
      void main(){
        vec3 c=texture2D(plate,v).rgb;
        vec3 halo=vec3(0.), soft=vec3(0.);
        float z=metres(v), shade=0.;
        // Contact shade between nearby surfaces, fading out at depth breaks.
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
        for(int i=0;i<6;i++){
          float a=1.0472*float(i)+grain;
          vec2 dir=vec2(cos(a),sin(a))*pixel;
          float dz=(z-metres(v+dir*(3.+float(i)*1.7)))/z;
          shade+=smoothstep(.001,.029,dz)*(1.-smoothstep(.03,.23,dz));
          vec3 nearby=texture2D(plate,v+dir*mix(2.1,4.,smoothstep(1.,6.,z))).rgb;
          halo+=max(vec3(0.),nearby-.56);
          soft+=nearby;
        }
        c=mix(c,soft/6.,.54*(1.-smoothstep(1.,3.2,z)));
        c*=1.-.12*shade;
        c+=halo*.021;
        // Fine exhaust haze over the road, with warm light from the east.
        float mist=.095*smoothstep(8.,39.,z)*(1.-smoothstep(40.,158.,z));
        c=mix(c,vec3(.53,.58,.65),mist);
        c*=mix(vec3(.86,.94,1.07),vec3(1.065,1.02,1.),smoothstep(.0,.32,c.g));
        c=sqrt(c);
        vec2 d=(v-.5)*2.;
        c=mix(vec3(dot(c,vec3(.27,.58,.15))),c,.89);
        c=vec3(.024,.034,.055)+c*vec3(1.01,.989,.973)*(1.-.11*dot(d,d));
        c+=vec3(.036,.022,.006)*pow(v.x,4.);
        gl_FragColor=vec4(c+.044*grain,1.);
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

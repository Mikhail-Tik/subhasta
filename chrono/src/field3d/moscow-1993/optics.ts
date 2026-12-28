import * as T from 'three';
import { exposure, shock } from './moment';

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
    uniforms:{flare:{value:0},after:{value:0},focus:{value:0},plate:{value:view.texture},depthMap:{value:view.depthTexture},pixel:{value:pixel}},
    vertexShader:`varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`uniform float focus,flare,after; uniform sampler2D plate,depthMap;uniform vec2 pixel;varying vec2 v;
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
        c=mix(c,soft/6.,(focus==.75?.08:.43)*(1.-smoothstep(1.,3.2,z)));
        c*=1.-.12*shade;
        if(focus>0. && z>focus*1.19){
          float blur=1.-focus/z;
          vec3 pool=vec3(0.);
          float total=0.;
          for(int j=0;j<24;j++){
            float angle=2.4*float(j)+grain*.42;
            vec2 offset=vec2(sin(angle),cos(angle))*vec2(pixel.x/pixel.y,1.)*sqrt(float(j)+.5)*.004*blur;
            float weight=step(focus*1.15,metres(v+offset));
            pool+=texture2D(plate,v+offset).rgb*weight;
            total+=weight;
          }
          c=mix(c,pool/max(1.,total),smoothstep(.19,.43,blur)*step(1.,total));
        }
        c+=halo*.021;
        c=mix(c,soft/6.,after*.63);
        c*=1.-after*.38;
        // Fine exhaust haze over the road, with warm light from the east.
        float mist=.095*smoothstep(8.,39.,z)*(1.-smoothstep(40.,158.,z));
        c=mix(c,vec3(.53,.58,.65),mist);
        c*=mix(vec3(.86,.94,1.07),vec3(1.065,1.02,1.),smoothstep(.0,.32,c.g));
        c=sqrt(c);
        vec2 d=(v-.5)*2.;
        c=mix(vec3(dot(c,vec3(.27,.58,.15))),c,.89);
        c=vec3(.024,.034,.055)+c*vec3(1.01,.989,.973)*(1.-.11*dot(d,d));
        c+=vec3(.036,.022,.006)*pow(v.x,4.);
        // The exposure washes out the entire field for only a few frames.
        c=mix(c,vec3(1.07,1.045,1.),flare*(.63+.15*(1.-v.y)));
        gl_FragColor=vec4(c+.044*grain,1.);
      }`
  }));
  quad.frustumCulled=false;
  renderer.info.autoReset=false;
  let cold=true;
  let cold=true;
  function prime(camera:T.Camera){
    const changed:T.Object3D[]=[];
    // Upload small, initially hidden effects before the viewer presses play.
    // A compile alone leaves the buffers until the first visible frame.
    scene.traverse(o=>{
      if(!(o instanceof T.Mesh)||o instanceof T.SkinnedMesh)return;
      if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
      if(!o.visible){o.visible=true;changed.push(o);}
    });
    view.setSize(8,8);renderer.setRenderTarget(view);
    renderer.compile(scene,camera);
    renderer.render(scene,camera);
    for(const o of changed)o.visible=false;
    renderer.setRenderTarget(null);
    cold=false;
  }
  return (camera:T.Camera,focus=0,dt=-1)=>{
    quad.material.uniforms.focus.value=focus;
    quad.material.uniforms.flare.value=exposure(dt);
    quad.material.uniforms.after.value=shock(dt-.095);
    if(cold)prime(camera);
    const {width,height}=renderer.domElement;
    view.setSize(width,height);
    pixel.set(1/width,1/height);
    renderer.info.reset();
    renderer.setRenderTarget(view);
    renderer.render(scene,camera);
    renderer.setRenderTarget(null); renderer.render(quad,camera);
  };
}

// Photographic details use the same camera and faces as the main view.
export function lookAtFace(scene:T.Scene,camera:T.PerspectiveCamera,id:number){
  const joint=scene.getObjectByName('witness-'+id)!;
  const target=joint.localToWorld(new T.Vector3(0,.098,-.035));
  const direction=new T.Vector3(0,.04,-1).applyQuaternion(joint.getWorldQuaternion(new T.Quaternion()));
  direction.y=.064;
  direction.applyAxisAngle(new T.Vector3(0,1,0),id===3?-.39:id===4?.4:.38);
  camera.position.copy(target).addScaledVector(direction,.83);
  camera.lookAt(target.x,target.y-.027,target.z);
  camera.fov=28;
  camera.updateProjectionMatrix();
}

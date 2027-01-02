import * as T from 'three';

// Physical scale in this miniature theatre is arbitrary. A fixed tile keeps
// exposed wood grain and tiny wear marks in place as each part moves.
function noise(){
  const bytes=new Uint8Array(256*256);
  let state=1721;
  for(let i=0;i<bytes.length;i++){
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    bytes[i]=state>>>24;
  }
  const texture=new T.DataTexture(bytes,256,256,T.RedFormat);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.minFilter=T.LinearMipMapLinearFilter;texture.magFilter=T.LinearFilter;
  texture.needsUpdate=texture.generateMipmaps=true;
  return texture;
}
export const light=new T.Vector3(-.72,1,.69).normalize();
const shade=/* glsl */`
  uniform sampler2D grain, depth;
  uniform vec3 lamp;
  varying vec3 S;
  float castShade(float bias){
    if(any(greaterThan(abs(S-.5),vec3(.499)))) return 1.;
    float s=0.;
    for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){
      float d=S.z-texture2D(depth,S.xy+vec2(i,j)*.00108).r;
      s+=smoothstep(bias,bias+.00026,d);
    }
    return 1.-s/9.;
  }
`;
export function glaze(){
  const block=new T.DepthTexture(1024,1024);
  block.magFilter=block.minFilter=T.NearestFilter;
  const grain=noise(),shadow=new T.Matrix4();
  const target=new T.WebGLRenderTarget(1024,1024,{depthTexture:block,generateMipmaps:false});
  const uniforms={grain:{value:grain},depth:{value:block},shadow:{value:shadow},lamp:{value:light}};
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms,
    vertexShader:/* glsl */`
      attribute vec4 surface;
      uniform mat4 shadow;
      varying vec4 base;
      varying vec3 local,normalW,ray,S;
      void main(){
        local=position;
        base=surface;
        vec4 p=modelMatrix*vec4(position,1.);
        ray=cameraPosition-p.xyz;
        normalW=(vec4(normalMatrix*normal,0.)*viewMatrix).xyz;
        S=(shadow*p).xyz*.5+.5;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:shade+/* glsl */`
      varying vec4 base;
      varying vec3 local,normalW,ray;
      float hash2(vec2 p){return texture2D(grain,p/256.).r;}
      float soft(float d,float w){return exp(-(d*d)/(w*w));}
      void main(){
        vec3 n=normalize(normalW);
        if(!gl_FrontFacing)n=-n;
        vec3 v=normalize(ray);
        vec2 p=local.xy+vec2(.29,.84)*local.z;
        float pores=hash2(p*317.);
        float fleck=hash2(p*75.);
        float spots=hash2(p*12.);
        float grainy=.65*fleck+.4*spots+.25*pores-.65;
        vec3 col=base.rgb;
        int kind=int(base.a+.5);
        float metal=0.,shine=.11,brilliance=.18,rugose=.009;
        if(kind==1||kind==10){
          // quarter-sawn walnut and oak, two cuts for rails and uprights
          vec2 q=kind==1?p:p.yx;
          q.y+=.057*hash2(q*vec2(.5,5.))+.022*hash2(q*vec2(3.,8.))+.054*sin(q.x*1.4+q.y*3.)+.004*grainy;
          float rivers=hash2(q*vec2(.69,29.));
          float fibres=hash2(q*vec2(3.,181.));
          float rays=hash2(q*vec2(8.,520.));
          float wood=.57*rivers+.36*fibres+.16*rays+.09*pores-.59;
          col*=mix(vec3(.49,.29,.20),vec3(1.31,1.18,1.13),rivers)*(1.17+wood);
          grainy+=.58*(fibres-.5)+.19*(rays-.5);
          rugose=.049;shine=.16;
        }else if(kind==2||kind==3){
          // soft abrasion on bright rims and oxidation on the brass
          metal=kind==2?.93:.85;
          shine=kind==2?.92:.68;
          brilliance=kind==2?.93:.65;
          float scoring=hash2(p*vec2(9.,690.));
          float stain=smoothstep(.52,.88,spots*(.52+.48*fleck));
          col=mix(col,kind==2?vec3(.147,.114,.064):vec3(.084,.051,.036),stain*.73);
          col*=1.+.47*grainy+.14*(scoring-.5);
          grainy+=.145*(scoring-.5);
          rugose=.045;
        }else if(kind==4||kind==5||kind==8){
          float weft=hash2(p*vec2(3.,190.))+hash2(p*vec2(170.,4.))-1.;
          col*=.974+.36*grainy+.11*weft;
          if(kind==8)col*=.45+.4*abs(n.y)+1.53*pow(1.-abs(dot(n,v)),2.);
          rugose=.036;
          shine=kind==8?.087:.025;brilliance=.025;
        }else if(kind==6||kind==7){
          shine=1.1;brilliance=1.22;metal=.87;
          vec3 facing=reflect(-v,n);
          col*=kind==6?(.63+.53*spots):(.75+1.62*abs(facing.y));
          rugose=.004;
        }else if(kind==9){
          shine=.43;brilliance=.52;metal=.29;
        }
        n=normalize(n+rugose*vec3(.7*grainy,grainy,-.73*grainy));
        vec3 r=reflect(-v,n);
        float diff=max(0.,dot(n,lamp));
        float sun=castShade(.00068+.00268*(1.-diff));
        float fresnel=pow(1.-abs(dot(n,v)),4.);
        vec3 white=vec3(1.,.78,.53),blue=vec3(.68,.80,1.);
        float top=soft(r.y-.55,.21);
        float lintel=soft(r.y+.18*r.x-.5,.061);
        float door=soft(r.x+.61,.095)*soft(r.y-.36,.40)*smoothstep(-.35,.50,r.z);
        float rim=soft(r.x-.6,.11)*soft(r.y-.33,.58);
        float floorGlow=soft(r.y+.49,.18);
        float back=pow(max(0.,dot(vec3(.81,.37,-.45),n)),5.);
        float highlight=pow(max(0.,dot(r,lamp)),62.);
        vec3 reflections=blue*(.51*top+2.26*lintel+.89*rim)+white*(3.51*door+.68*floorGlow)+vec3(.09,.061,.036);
        vec3 bounce=vec3(.116,.089,.078)+blue*.24*max(0.,n.y)+vec3(.16,.069,.027)*max(0.,-n.y);
        vec3 shade=col*(bounce+2.03*white*diff*sun)*mix(1.,.29,metal);
        shade+=reflections*col*(metal*1.71);
        shade+=(fresnel*.29+shine*.083)*reflections+brilliance*white*highlight*(1.4+1.4*metal)*sun;
        shade+=blue*back*(.165+.27*shine)+.14*vec3(1.,.51,.24)*fresnel;
        shade*=.63+.37*sun;
        if(kind==6)shade+=vec3(.042,.088,.18)*soft(r.y+.2,.33);
        if(kind==7)shade+=col*(.08+.5*fresnel);
        shade=shade*(1.26+shade*.13)/(shade+vec3(1.04));
        gl_FragColor=vec4(shade,1.);
        #include <colorspace_fragment>
      }`,
  });
  const ground=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms,
    vertexShader:`
      uniform mat4 shadow;
      varying vec3 S;
      varying vec2 local;
      void main(){
        local=position.xy;
        vec4 p=modelMatrix*vec4(position,1.);
        S=.5+.5*(shadow*p).xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:shade+`
      varying vec2 local;
      void main(){
        float d=dot(local,local);
        float a=exp(-5.3*d);
        a+=.22*(1.-castShade(.0018))*(1.-smoothstep(.21,.8,d));
        gl_FragColor=vec4(.004,.002,.001,min(.84,a*.72));
        #include <colorspace_fragment>
      }`,
  });
  const caster=new T.MeshDepthMaterial({side:T.DoubleSide});
  const lamp=new T.OrthographicCamera();
  lamp.layers.set(1);
  return {material,ground,
    project(center:T.Vector3,r:number){
      lamp.left=lamp.bottom=-r;lamp.top=lamp.right=r;
      lamp.near=r*.32;lamp.far=r*2.8;
      lamp.position.copy(light).multiplyScalar(r*1.57).add(center);
      lamp.lookAt(center);lamp.updateProjectionMatrix();lamp.updateMatrixWorld();
      shadow.multiplyMatrices(lamp.projectionMatrix,lamp.matrixWorldInverse);
    },
    cast(scene:T.Scene,renderer:T.WebGLRenderer){
      scene.overrideMaterial=caster;
      renderer.setRenderTarget(target);
      renderer.render(scene,lamp);
      renderer.setRenderTarget(null);
      scene.overrideMaterial=null;
    },
    dispose(){material.dispose();ground.dispose();caster.dispose();grain.dispose();target.dispose()},
  };
}

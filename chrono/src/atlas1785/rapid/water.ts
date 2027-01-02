import {
  Float32BufferAttribute, Matrix4, Mesh, ShaderMaterial, UniformsLib, UniformsUtils,
  type Texture, Vector3,
} from 'three'
import { grid } from './workshop'
import { ripples } from './ripple'
import { bend, section } from './channel'

export function water(mirror: Texture, projection: Matrix4, stones: Texture, sun: Vector3) {
  const flow: number[] = []
  const g = grid(282,380,(u,v) => {
    const s = -12+33*v+74*v**6, x = (u-.5)*38+bend(s)
    const {h,foam,cross,breaker,margin} = section(x,s)
    flow.push(foam,cross,breaker,margin)
    return [x,h,-s]
  })
  g.setAttribute('stream',new Float32BufferAttribute(flow,4))
  const material = new ShaderMaterial({
    uniforms: {
      ...UniformsUtils.clone(UniformsLib.lights),
      bumps: {value:ripples()}, reflected: {value:mirror}, mirrorMatrix:{value:projection},
      ground:{value:stones}, lightDir:{value:sun.clone().normalize()},
    },
    lights:true,
    vertexShader:`
      #include <common>
      #include <shadowmap_pars_vertex>
      attribute vec4 stream;
      varying vec4 current;
      varying vec3 point, slope;
      void main(){
        point = position;
        slope = normal;
        current = stream;
        vec4 worldPosition = vec4(position,1.);
        vec4 mvPosition = viewMatrix*worldPosition;
        vec3 transformedNormal = normalMatrix*normal;
        gl_Position = projectionMatrix*mvPosition;
        #include <shadowmap_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <packing>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      #include <shadowmask_pars_fragment>
      uniform sampler2D bumps, reflected, ground;
      uniform mat4 mirrorMatrix;
      uniform vec3 lightDir;
      varying vec4 current;
      varying vec3 point, slope;
      void main(){
        vec3 ray = point-cameraPosition, eye = -normalize(ray);
        float range = length(ray);
        vec2 p = point.xz;
        vec2 drift = vec2(current.y,-1.);
        vec4 a = texture2D(bumps, p*vec2(.169,.097));
        vec2 eddy = (a.rg-.5)*.044 + (a.ba-.5)*.23;
        vec2 uv = p + eddy + drift*.11;
        vec4 b = texture2D(bumps,uv*vec2(.56,.38));
        vec4 c = texture2D(bumps,p.yx*vec2(1.09,1.55) + eddy*.19);
        vec4 micro = texture2D(bumps,p*vec2(2.8,2.1)+b.ba*.04);
        vec4 curl = texture2D(bumps,uv*vec2(.32,.24)+.11*a.bg);
        float wake = exp(-pow2((abs(p.x)-min(2.,1.24+.27*p.y))/.24))*smoothstep(-.4,1.2,p.y);
        float choppy = current.z+.48*wake;
        vec2 capillary = (a.rg-.5)+.53*(b.rg-.5)+.27*(c.rg-.5)+.11*(micro.rg-.5);
        vec3 N = normalize(slope+vec3(capillary.x,0.,capillary.y)*(.076+.27*choppy));
        vec3 r = reflect(-eye,N);
        float shadow = getShadowMask();
        float facing = clamp(dot(eye,N),.0,1.);
        float fresnel = .038+.88*pow(1.-facing,4.7);
        // Project the reflected point onto the virtual camera plane. The long
        // waves displace the contour of the bank, the ripples break it up.
        vec4 projected = mirrorMatrix*vec4(point.x,0.,point.z,1.);
        vec2 screen = projected.xy/projected.w*.5+.5;
        vec2 shift = vec2(-N.x*.21,N.z*.15+N.x*eye.x*.12);
        vec3 reflectedLight = texture2D(reflected,clamp(screen+shift,.003,.997)).rgb;
        vec3 sky = vec3(.43,.565,.68)+.84*vec3(1.,.89,.67)*pow(max(0.,dot(r,lightDir)),7.);
        reflectedLight *= vec3(.68,.78,.81);
        reflectedLight = mix(reflectedLight,sky,smoothstep(.4,.79,r.y));
        vec3 bed = texture2D(ground,p*.46+N.xz*.11).rgb;
        vec3 peat = mix(vec3(.006,.012,.01),vec3(.012,.056,.049),min(1.,choppy*.66));
        peat = mix(peat,bed*vec3(.67,.57,.32),.72*(1.-smoothstep(.2,3.7,current.w)));
        vec3 col = mix(peat*(.51+.49*shadow),reflectedLight,fresnel);
        float spark = max(0.,dot(r,lightDir));
        col += vec3(.015,.035,.033)*smoothstep(.42,.76,a.b)*smoothstep(.06,.31,choppy);
        float clearSky = pow(saturate(dot(r,normalize(lightDir+vec3(.03,-.3,0.)))),38.);
        col += shadow*vec3(1.,.91,.73)*clearSky*(.11+.5*fresnel);
        col += shadow*vec3(1.,.93,.78)*(.56*pow(spark,94.)+6.*pow(spark,760.));
        // Long filaments over the crest, then microbubbles in the eddy.
        float streak = texture2D(bumps,vec2(p.x*.47+eddy.x*.54,p.y*.073)+drift*.09).b;
        float lace = (a.b-.5)*.39+(b.b-.5)*.57+(c.b-.5)*.44+(curl.b-.5)*.42;
        float aerated = current.x*(.84+.24*streak)+wake*.68;
        float fringe = smoothstep(.6,.89,streak+lace+.48*(c.a-.5));
        float crown = smoothstep(.61,.92,aerated+lace+.21*(micro.b-.5));
        float teeth = .28*(micro.a-.5)+.35*(micro.b-.5)+.22*(c.a-.5);
        float bubbles = smoothstep(.37,.61,aerated+lace+teeth)*smoothstep(.08,.45,aerated);
        float mist = smoothstep(.04,1.36,aerated+lace*.86);
        float film = .28*mist+.29*bubbles+.3*fringe*min(1.,aerated*1.6)+.53*crown;
        vec3 foam = vec3(.8,.903,.934)*(.56+.44*shadow)*(.71+.24*N.y+teeth*.7+.36*dot(N,lightDir));
        col = mix(col,foam,clamp(film,0.,1.));
        col = mix(col,vec3(.36,.455,.49),1.-exp(-.00022*range*range));
        gl_FragColor = vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new Mesh(g,material)
  mesh.receiveShadow = true
  return mesh
}

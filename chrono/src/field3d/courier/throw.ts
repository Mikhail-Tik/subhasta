import * as T from 'three';
import { atmosphere, dice, type Air } from './air';
import type { Ride } from './ride';

// One small fan per hoof, anchored to the last impact, independent of
// subsequent leg motion. Grains fall ballistically, fine dust drifts.
export function hoofSpray(u:Air){
  const hits=Array.from({length:4},()=>new T.Vector4()), soil=new T.Vector4();
  const g=new T.InstancedBufferGeometry(), rect=new T.PlaneGeometry(2,2);
  g.setIndex(rect.index);g.setAttribute('position',rect.attributes.position);
  g.instanceCount=72;
  const rand=dice(871);
  g.setAttribute('scatter',new T.InstancedBufferAttribute(Float32Array.from({length:g.instanceCount*4},()=>rand()),4));
  const material=new T.ShaderMaterial({
    uniforms:{...u,hits:{value:hits},soft:{value:soil}},
    transparent:true,depthWrite:false,
    vertexShader:`
      uniform vec4 hits[4],soft;
      attribute vec4 scatter;
      varying vec3 pos;
      varying vec2 v;
      varying float dust,wet,fade,light;
      void main(){
        int id=gl_InstanceID%4;
        float age=hits[id].w;
        wet=smoothstep(.85,.96,soft[id]);
        dust=gl_InstanceID<16?1.-wet:0.;
        float a=max(0.,age-scatter.x*.037);
        vec3 velocity=vec3(-.45+scatter.x*1.82, .73+scatter.y*1.79,
          (id%2==0?1.:-1.)*(.49+scatter.z*1.47));
        velocity.y+=wet*(.38+.39*scatter.y);
        pos=hits[id].xyz+velocity*a;
        pos.y-=4.905*a*a;
        pos=mix(pos,hits[id].xyz+vec3(.64*a,.068+.46*a,a*(scatter.z-.4)),dust);
        fade=step(0.,age)*(1.-smoothstep(.24,.47,a))*smoothstep(.0,.055,pos.y-hits[id].y);
        fade*=1.-dust*smoothstep(.16,.85,soft[id]);
        float radius=mix(.004+.014*scatter.w,.053+.42*a,dust);
        v=position.xy;
        light=scatter.w;
        vec4 p=viewMatrix*vec4(pos,1.);
        gl_Position=projectionMatrix*(p+vec4(v*radius*step(.001,fade),0.,0.));
      }`,
    fragmentShader:atmosphere+`
      varying vec2 v;
      varying float dust,wet,fade,light;
      void main(){
        float edge=dot(v,v);
        if(edge>1.)discard;
        float sunlit=dawn(normalize(pos-cameraPosition));
        vec3 drop=mix(vec3(.084,.052,.022),vec3(.43,.51,.57),wet);
        drop+=vec3(1.,.62,.29)*pow(max(0.,1.-length(v+vec2(.26,.38))),4.)*(.31+.69*wet);
        float opacity=fade*(1.-smoothstep(.42,1.,edge));
        if(dust>.0){
          drop=vec3(.51,.323,.14)+sunlit*vec3(.45,.29,.09);
          opacity*=.16*billow(v*2.3+light*7.);
        }
        gl_FragColor=vec4(drop,opacity);
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(g,material);mesh.frustumCulled=false;
  return {mesh,update(r?:Ride){
    mesh.visible=!!r&&r.speed>2&&r.surface==='mud';
    if(!r)return;
    for(let i=0;i<4;i++){
      const h=r.feet[i].hit;
      hits[i].set(h.x,h.y,h.z,r.elapsed-h.t);
      soil.setComponent(i,h.wet);
    }
  }};
}

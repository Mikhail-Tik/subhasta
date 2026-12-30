import * as T from 'three';
import { group, painted, part, randomSequence, tau } from './workshop';

const ramp=T.MathUtils.smoothstep;
const fract=(x:number)=>x-Math.floor(x);

// Each plume consists of offset, translucent eddies. A tile contains optical
// density only; it is never used as a picture of a flame or of the ground.
function mist(){
  const rand=randomSequence(716);
  return painted(256,256,c=>{
    for(let k=0;k<550;k++){
      const a=tau*rand(),r=Math.sqrt(rand())*95;
      const x=128+r*Math.sin(a),y=128+r*Math.cos(a);
      const b=c.createRadialGradient(x,y,0,x,y,8+rand()*23);
      b.addColorStop(0,'rgba(255,255,255,'+(.10+.21*rand())*(1-r/120)+')');
      b.addColorStop(1,'rgba(255,255,255,0)');
      c.fillStyle=b;c.fillRect(x-32,y-32,64,64);
    }
  });
}
export function plume(scene:T.Scene){
  const root=group(scene),cloud=mist(),random=randomSequence(88);
  const effect=(count:number)=>{
    const geo=new T.PlaneGeometry(1,1);
    const alpha=new T.InstancedBufferAttribute(new Float32Array(count),1);
    geo.setAttribute('density',alpha);
    const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
      uniforms:{map:{value:cloud}},
      vertexShader:`attribute float density;varying vec4 tint; varying vec2 st;
        void main(){tint=vec4(instanceColor,density);st=uv;
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform sampler2D map;varying vec4 tint;varying vec2 st;
        void main(){gl_FragColor=vec4(tint.rgb,texture2D(map,st).a*tint.a);
        #include <colorspace_fragment>
        }`});
    const dust=new T.InstancedMesh(geo,mat,count);
    dust.frustumCulled=false;root.add(dust);
    const p=new T.Object3D(),color=new T.Color();
    const phases=Array.from({length:count},()=>[random(),random(),random(),random()]);
    return (camera:T.Camera,t:number,launch:boolean)=>{
      for(let i=0;i<count;i++){
        const [a,b,c,d]=phases[i];
        const jet=i<32, side=i%2===0?1:-1;
        const u=fract(d+t*(jet?.46+.11*a:.27+.11*a));
        let r=0,opacity=0;
        if(jet){
          r=(.43+2.55*u)*(.55+.65*c);
          p.position.set(side*1.85+u*(3+b*2),side===1?12.9-1.25*u:4.84-.72*u,1+c*u);
          opacity=.58*(1-u)**2*ramp(u,0,.13)*(1-ramp(t,98,99.5));
          color.setRGB(.92,.978,1);
        }else{
          const age=t-93;
          const spread=(9+29*a)*u;
          r=(5+10*u)*(.47+b);
          p.position.set((a-.43)*26+side*spread,-9+u*(12+7*b)-c*3,3+3*b+8*u);
          opacity=launch?.69*ramp(u,0,.13)*(1-u**2)*ramp(age-2.9*u,0,2):0;
          const fire=Math.exp(-Math.abs(p.position.x)*.081)*(1-u)*2.3;
          color.setRGB(.43+fire+.23*d,.35+.32*fire+.2*d,.3+.08*fire+.17*d);
        }
        p.quaternion.copy(camera.quaternion);p.rotateZ(a*tau+u*(d-.5));
        p.scale.set(r*1.3,r,1);p.updateMatrix();
        dust.setMatrixAt(i,p.matrix);dust.setColorAt(i,color);alpha.setX(i,opacity);
      }
      dust.count=launch?count:32;
      alpha.needsUpdate=true;dust.instanceMatrix.needsUpdate=true;dust.instanceColor!.needsUpdate=true;
    };
  };
  const update=effect(176);
  const flame=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    uniforms:{seconds:{value:0}},
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st; uniform float seconds;
      void main(){
        float h=st.y;
        float f=sin(30.*h+seconds*31.+2.*sin(18.85*st.x+seconds*7.));
        float hot=clamp(h*.88+.09*f+.13*sin(44.*st.x+seconds),0.,1.);
        gl_FragColor=vec4(1.,.17+.81*hot*hot,.026+.74*pow(hot,4.),
          smoothstep(0.,.82,h+.12*f)*.8);
        #include <colorspace_fragment>
      }`});
  const fires=group(scene);
  for(let i=0;i<5;i++){
    const a=(i+.5)*tau/4;
    part(fires,flame,new T.CylinderGeometry(.98,2.49,1,24,1,true),i===4?0:2.84*Math.sin(a),-.5,i===4?0:2.84*Math.cos(a));
  }
  const flash=new T.PointLight(0xff9446,0,45,1.68);
  flash.position.set(0,1,3);scene.add(flash);
  const glow=painted(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#fffde8');g.addColorStop(.21,'#ffc06abb');g.addColorStop(1,'#f34d0b00');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  const halo=new T.Sprite(new T.SpriteMaterial({map:glow,depthWrite:false,blending:T.AdditiveBlending,transparent:true}));
  scene.add(halo);
  return (t:number,camera:T.Camera,rise:number)=>{
    const launch=t>=93;
    update(camera,t,launch);
    const thrust=ramp(t,93,99);
    const flare=1+.11*Math.sin(t*47)+.091*Math.sin(28*t);
    flame.uniforms.seconds.value=t;
    fires.visible=halo.visible=launch;
    fires.position.y=rise-2.8;
    fires.scale.y=flare*(2+15*thrust);
    flash.intensity=281*thrust*flare;
    halo.material.opacity=.57*flare*thrust;
    halo.position.set(0,rise-2,6);
    halo.scale.set(29*flare,24,1);
  };
}

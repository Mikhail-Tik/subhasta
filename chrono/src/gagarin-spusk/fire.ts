import * as T from 'three';
import {batch,group,part} from '../gagarin-1961/workshop';
import {descentBall} from '../gagarin-1961/return';
import type {makeSky} from '../gagarin-1961/sky';
import type {Look} from '../gagarin-1961/outdoors';
import {ease} from '../gagarin-zhizn/route';
import {ms} from '../gagarin-zhizn/flight';
import {type ReturnState} from './course';

type Sky=Awaited<ReturnType<typeof makeSky>>;
// Cross-section of a bow shock and an expanding wake. Evaluate the same
// turbulent front on concentric shells. All vertices live in wind axes.
function layer(root:T.Group,index:number){
  const time={value:0},amount={value:0},depth={value:index};
  const gas=new T.ShaderMaterial({
    uniforms:{time,amount,depth},side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      uniform float time,depth,amount; varying vec3 local; varying float rim;
      void main(){
        float u=uv.x,theta=uv.y*6.2831853;
        float x=8.6*u*u;
        float a=acos(clamp(1.-x/1.35,0.,1.));
        float radius=(1.23+.044*depth)*sin(a)+.19*max(0.,x-1.35);
        float wave=.016*sin(7.*theta+3.4*x-time*7.5+sin(x*9.3-8.4*time))
          +.013*sin(17.*theta-2.2*x+9.5*time)+.018*cos(6.*theta-x*.83+time*.92+depth);
        radius+=wave*min(x,3.)*amount;
        local=vec3(x,cos(theta),sin(theta));
        vec3 p=vec3(x-1.29-depth*.035,radius*local.y,radius*local.z);
        vec3 n=vec3(-cos(a),sin(a)*local.y,sin(a)*local.z);
        rim=1.-abs(dot(normalize(normalMatrix*n),normalize((modelViewMatrix*vec4(p,1.)).xyz)));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 local; varying float rim; uniform float time,depth,amount;
      float hash(vec2 q){vec3 p=fract(q.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      float f(vec2 q){
        vec2 u=fract(q);u=u*u*(3.-2.*u);vec2 i=floor(q);
        return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
      }
      void main(){
        float x=local.x;
        vec2 p=vec2(1.07*x-3.96*time,22.*local.y+18.*local.z+depth*5.);
        p.y+=1.28*f(p*.52+time*.44);
        float noise=.54*f(p)+.29*f(2.43*p)+.17*f(p*6.5);
        float cut=smoothstep(-.32,.27,noise+.16-x*.123);
        float line=pow(max(0.,rim),2.7);
        float hot=exp(-x*1.27);
        float flux=(.093+.94*line+1.13*hot)*cut*(.23+noise*noise*1.23);
        vec3 c=mix(vec3(1.,.062,.006),vec3(1.,.36,.052),noise*noise+hot*.57);
        c+=vec3(.67,.79,1.)*(line*hot+.48*pow(noise,7.));
        gl_FragColor=vec4(c,amount*flux*(.57-depth*.115)*(1.-smoothstep(4.2,8.4,x)));
      }`,
  });
  const mesh=part(root,gas,new T.PlaneGeometry(2,2,128,92),0,0,0);
  mesh.frustumCulled=false;
  return (s:number,k:number)=>{time.value=s;amount.value=k;};
}
export function ablating(sky:Sky){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.03,40);
  const assembly=group(scene),ball=group(assembly),cloud=group(assembly);
  descentBall(ball,true);batch(ball);
  const layers=[0,1,2].map(i=>layer(cloud,i));
  const flank=new T.DirectionalLight(0xbad9ff,2.6);
  flank.position.set(1.1,2,.9);
  const plasma=new T.PointLight(0xff4817,1,5);
  plasma.position.set(-1.73,.16,1.44);
  const background=sky.surroundings();
  scene.add(flank,plasma,new T.HemisphereLight(0x98cfff,0x345381,1.29),background.sky);
  return (renderer:T.WebGLRenderer,q:ReturnState,look:Look,quiet:boolean)=>{
    const {s,heat}=q;
    const km=q.h/1000,dip=Math.acos(6371/(6371+km));
    sky.draw(q.clock-ms(9,21),0,0,{km,lat:q.lat,lng:q.lng,dip},2);
    sky.material.uniforms.tumble.value=0;
    assembly.rotation.z=-.22;
    // Air damps the angle between the displaced centre of mass and
    // the forward stagnation point. Small residual rocking remains.
    const settle=ease(s,28,41);
    ball.rotation.set(.14*Math.cos(s*1.86),.49+q.rocking*.39,
      Math.PI*(.5+.84*(1-settle))+.24*Math.sin(s*2.06));
    plasma.intensity=.64+heat*(15.8+.6*Math.sin(27*s));
    for(const wind of layers)wind(s,heat);
    const angle=look.yaw-.42+.31*settle,elevation=look.pitch+.09;
    const dist=(6.7-1.48*settle)/look.zoom;
    camera.position.set(Math.sin(angle)*Math.cos(elevation),Math.sin(elevation),Math.cos(angle)*Math.cos(elevation)).multiplyScalar(dist);
    camera.lookAt(.65,.025+(quiet?0:.011*heat*Math.sin(s*53)),0);
    camera.aspect=renderer.domElement.width/renderer.domElement.height;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    const t=Math.tan(camera.fov*Math.PI/360);
    background.lens.set(t*camera.aspect,t);
    background.orientation.setFromMatrix4(new T.Matrix4().makeRotationZ(.27).multiply(new T.Matrix4().makeRotationX(.136))).multiply(new T.Matrix3().setFromMatrix4(camera.matrixWorld));
    renderer.render(scene,camera);
  };
}

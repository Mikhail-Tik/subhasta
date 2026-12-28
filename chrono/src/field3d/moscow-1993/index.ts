import { armour } from './armour';
import * as T from 'three';
import { bank, house } from './house';
import { bridge } from './bridge';
import { daylight } from './optics';
import { smoke, discharge } from './smoke';

const canvas=document.querySelector('canvas')!;
const renderer=new T.WebGLRenderer({canvas,alpha:false});
const camera=new T.PerspectiveCamera(28.8,16/9,.13,1200);
const scene=new T.Scene();
const draw=daylight(scene,renderer);
house(scene); bank(scene); bridge(scene);
const billow=smoke(scene);
const tanks=armour(scene), shot=discharge(scene,tanks.muzzle);

function render(seconds:number){
  camera.position.set(0,1.65,0);
  camera.rotation.x=.082;
  billow(seconds);
  tanks.update(seconds-2);shot(seconds-2);
  draw(camera);
}
function resize(){
  camera.aspect=innerWidth/innerHeight;
  camera.fov=2*Math.atan(Math.tan(14.4*Math.PI/180)*Math.max(1,1.52/camera.aspect))*180/Math.PI;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight,false);
  render(0);
}
window.addEventListener('resize',resize);
resize();

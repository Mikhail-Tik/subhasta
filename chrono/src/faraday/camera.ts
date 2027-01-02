import { PerspectiveCamera, Vector2, Vector3 } from 'three';

// World in mm, projected distances in widths of the corresponding plate.
// Both cameras have vertical Z and unrolled horizons. See room.py.
export function optics(tall: boolean) {
  const eye=tall ? new Vector3(658,-89,656) : new Vector3(234,-416,434);
  const aim=tall ? new Vector3(38,43,63) : new Vector3(20,21,66);
  const lens=tall ? 3.22 : 51/36;
  const front=aim.clone().sub(eye).normalize();
  const right=front.clone().cross(new Vector3(0,0,1)).normalize();
  const down=front.clone().cross(right).normalize();
  const dial=tall ? new Vector2(-80,128) : new Vector2(23,184);
  const zero=Math.atan2(dial.x-eye.x,dial.y-eye.y);
  const uv=tall ? new Vector2(-.24,.91) : new Vector2(.48,.40);
  const size=tall ? new Vector2(1.38,1.38*1.6) : new Vector2(1.12,1.12);
  const plate=new Vector2(1,tall?2.2:9/16);
  function project(x:number,y:number,z:number) {
    const r=new Vector3(x,y,z).sub(eye);
    return new Vector2(r.dot(right),r.dot(down)).multiplyScalar(lens/r.dot(front));
  }
  const wick=tall ? project(-248,103,96) : project(-157,63,96);
  const middle=project(dial.x,dial.y,49.5);
  const axis=project(151,0,61).sub(project(0,0,61)).normalize();
  const along=(x:number)=>project(x,0,61).dot(axis);
  const a=along(100)-along(0), b=along(-100)-along(0);
  const slope=50*(1/a-1/b), depth=-.5*(1/a+1/b);
  function offset(p:Vector2) {
    const x=p.dot(axis)-along(0);
    return slope*x/(1+depth*x);
  }
  const camera=new PerspectiveCamera(50,1,10,2200);
  camera.position.copy(eye);
  camera.up.set(0,0,1);
  camera.lookAt(aim);
  function fit(w:number,h:number) {
    const span=new Vector2(w,h).multiplyScalar(Math.min(plate.x/w,plate.y/h));
    camera.fov=360/Math.PI*Math.atan(span.y/(2*lens));
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    return span;
  }
  return {project,zero,dial,middle,wick,eye,front,right,down,plate,uv,size,lens,axis,along,offset,tall,camera,fit};
}
export type Lens=ReturnType<typeof optics>;

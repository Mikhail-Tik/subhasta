import * as T from 'three';
import { random } from './light';

// A branch seen through the others. Draw once at load, let the mip levels
// carry the gaps and fine stems right through to the last line of trees.
export function sprays() {
  const rand=random(312),canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=canvas.getContext('2d')!;
  c.lineCap='round';
  function shoot(x:number,y:number,len:number,a:number,depth:number){
    const dx=len*Math.sin(a),dy=-len*Math.cos(a);
    c.strokeStyle='#483823';c.lineWidth=depth*.94+1;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.57+len*.08,y+dy*.42,x+dx,y+dy);c.stroke();
    for(let i=0;i<(depth===3?9:4);i++){
      const t=.23+.77*rand(),u=x+t*dx,v=y+dy*t;
      if(depth>0)shoot(u,v,len*(.51+.32*rand()),a+(rand()-.5)*2.23,depth-1);
      else for(let j=0;j<9;j++){
        const b=rand()*6.28,r=rand()*22,k=Math.floor(82+rand()*171);
        c.fillStyle='rgb('+k+','+k+','+Math.floor(.83*k)+')';
        c.beginPath();c.ellipse(u+Math.cos(b)*r,v+Math.sin(b)*r,4+rand()*7,2.6+rand()*3,b,0,6.29);c.fill();
      }
    }
  }
  for(let i=-2;i<=2;i++)shoot(252,416,120+rand()*27,i*.39,3);
  const tex=new T.CanvasTexture(canvas);tex.anisotropy=4;
  return tex;
}

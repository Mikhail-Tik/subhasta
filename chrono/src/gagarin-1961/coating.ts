import * as T from 'three';
import { painted, randomSequence, tau } from './workshop';

// The cylindrical UVs wrap at a weld. Diffuse and relief are independent:
// the pigment below frost does not emboss the oxide layer or the stencils.
function patina(c:CanvasRenderingContext2D, seed:number, intensity:number){
  const rand=randomSequence(seed);
  for(let size=128;size>=1;size/=2) {
    const tile=document.createElement('canvas');
    tile.width=1024/size;tile.height=512/size;
    const ctx=tile.getContext('2d')!, pixels=ctx.createImageData(tile.width,tile.height);
    for(let j=0;j<pixels.data.length;j+=4){
      const k=rand()>.5?255:0;
      pixels.data[j]=pixels.data[j+1]=pixels.data[j+2]=k;
      pixels.data[j+3]=rand()*intensity;
    }
    ctx.putImageData(pixels,0,0);
    c.drawImage(tile,0,0,c.canvas.width,c.canvas.height);
  }
}

export function plating(frost=false){
  const map=painted(2048,1024,c=>{
    const rand=randomSequence(617);
    c.fillStyle=frost?'#d4dfe6':'#959fa0';c.fillRect(0,0,2048,1024);
    for(let i=0;i<8;i++){
      const x=i*256;
      c.fillStyle=i%2?'#4556670c':'#eef5fd14';c.fillRect(x,0,256,1024);
      c.fillStyle='#3c464f80';c.fillRect(x,0,1.6,1024);
      c.fillStyle='#e7f1f5a2';c.fillRect(x+2,0,1.3,1024);
    }
    for(const y of [4,507,1012]){
      c.fillStyle='#3e4952';c.fillRect(0,y,2048,2);
      c.fillStyle='#f1f7fc';c.fillRect(0,y+2,2048,3);
      for(let x=4;x<2048;x+=16){
        c.fillStyle='#364655c0';c.fillRect(x,y+8,3.1,3.4);
        c.fillStyle='#dde6ec';c.fillRect(x,y+7,3,1.6);
      }
    }
    patina(c,120,frost?30:10);
    if(frost)for(let i=0;i<6900;i++){
      const x=rand()*2048,y=rand()*1024;
      c.fillStyle='#ffffff39';c.fillRect(x,y,rand()*5,rand()*6);
    }
  });
  const mat=new T.MeshStandardMaterial({color:frost?0xfffefe:0xadb4ac,map,metalness:frost?.07:.39,
    roughness:frost?.73:.38,bumpMap:map,bumpScale:.002});
  return mat;
}

// A cellular ablative shell (Pillet's cutaway, fig. 15). A new surface and
// a carbonised one share the seams; the colour and scars are interpretive.
export function shield(burnt:boolean){
  const map=painted(2048,1024,c=>{
    const rand=randomSequence(421);
    c.fillStyle=burnt?'#181615':'#373f44';c.fillRect(0,0,2048,1024);
    for(let j=-1;j<22;j++){
      const lat=(j/20-.5)*Math.PI;
      const nx=Math.max(5,Math.round(Math.cos(lat)*35));
      const w=2048/nx;
      for(let i=-1;i<=nx;i++){
        const x=(i+.5*(j&1))*w,y=51.2*j;
        const light=rand();
        c.beginPath();
        for(let n=0;n<6;n++){
          const a=n*tau/6;
          c.lineTo(x+.564*w*Math.sin(a),y+33.6*Math.cos(a));
        }
        c.closePath();
        c.fillStyle=burnt?'hsl(23 9% '+(13+light*6)+'%)':'hsl(201 8% '+(54+light*9)+'%)';
        c.fill();c.strokeStyle=burnt?'#171719af':'#262d344a';c.lineWidth=1.7;c.stroke();
        c.fillStyle=burnt?'#5a4836':'#474f56';c.fillRect(x-1.2,y-1.2,2.4,2.4);
      }
    }
    patina(c,832,burnt?49:18);
    if(burnt){
      c.globalCompositeOperation='multiply';
      const g=c.createLinearGradient(0,0,0,1024);
      g.addColorStop(0,'#ac9e91');g.addColorStop(.58,'#53463a');g.addColorStop(1,'#141215');
      c.fillStyle=g;c.fillRect(0,0,2048,1024);
    }
  });
  return new T.MeshStandardMaterial({map,roughness:burnt?.87:.47,bumpMap:map,bumpScale:burnt?.011:.0025,metalness:burnt?.06:.21});
}

// Small sources, dark sky and the broad reflection of the Earth. No baked
// background in the view, only the specular response of the skin and glass.
export function orbitLight(scene:T.Scene){
  const map=painted(512,256,c=>{
    const g=c.createLinearGradient(0,0,0,256);
    for(const [u,tint] of [[0,'#050711'],[.47,'#192536'],[.49,'#c1ddff'],[.55,'#6391bc'],[.83,'#193451'],[1,'#071021']] as const)
      g.addColorStop(u,tint);
    c.fillStyle=g;c.fillRect(0,0,512,256);
    c.fillStyle='#fff6de';c.fillRect(335,56,38,18);
  });
  map.mapping=T.EquirectangularReflectionMapping;
  scene.environment=map;
  scene.environmentIntensity=1.08;
}

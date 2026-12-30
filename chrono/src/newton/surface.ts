import * as T from 'three';
import { random } from './light';
import modelUrl from './surface.dat?url&no-inline';

// Cover classes and tone, derived from Reto Stöckli's Blue Marble Next
// Generation, August 2004 (NASA Earth Observatory/GSFC). See the lesson's
// sources and surface.py for the three grids, classification and packing.
const colour=[
  [11,40,80], [137,205,123], [201,212,120], [232,209,125],
  [255,196,136], [255,177,117], [212,219,219], [241,248,255]
];

function ramp(){
  const bytes=new Uint8ClampedArray(256*4);
  for(let c=0;c<256;c++){
    const kind=c>>5,level=(c&31)/31;
    const light=kind===0?1:kind===7?level:.016+.996*level**1.82;
    for(let i=0;i<3;i++)bytes[4*c+i]=colour[kind][i]*light;
    bytes[4*c+3]=kind===0?255:0;
  }
  return new Uint32Array(bytes.buffer);
}

function filtered(texture:T.DataTexture,repeat:boolean){
  texture.magFilter=T.LinearFilter;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.wrapS=repeat?T.RepeatWrapping:T.ClampToEdgeWrapping;
  texture.generateMipmaps=texture.needsUpdate=true;
  return texture;
}

// Older Safari and small GPUs retain the project's Natural Earth atlas.
// Finish decoding BEFORE the first frame of Earth. Never swap a texture
// during a flight even when the lesson was opened from a slow drive.
export async function surface(renderer:T.WebGLRenderer){
  if(renderer.capabilities.maxTextureSize<4096||typeof DecompressionStream==='undefined')return;
  try{
    const res=await fetch(modelUrl);
    const file=new Uint8Array(await res.arrayBuffer());
    if(!res.ok||String.fromCharCode(...file.subarray(0,4))!=='BG01')throw Error('Не прочитана модель Земли');
    const stream=new Blob([file.subarray(4)]).stream().pipeThrough(new DecompressionStream('gzip'));
    const grid=new Uint8Array(await new Response(stream).arrayBuffer());
    if(grid.length!==4096*2048+1080*960+1920*1440+512*512)throw Error('Неполная сетка Земли');
    const table=ramp();
    let offset=0;
    const map=(w:number,h:number,repeat=false)=>{
      const rgba=new Uint32Array(w*h);
      for(let i=0;i<rgba.length;i++)rgba[i]=table[grid[offset+i]];
      offset+=rgba.length;
      return filtered(new T.DataTexture(new Uint8Array(rgba.buffer),w,h),repeat);
    };
    const globe=map(4096,2048,true),district=map(1080,960),home=map(1920,1440);
    const field=filtered(new T.DataTexture(grid.slice(offset),512,512,T.RedFormat),true);
    field.wrapT=T.RepeatWrapping;
    for(const texture of [globe,district,home,field])renderer.initTexture(texture);
    return {globe,district,home,field};
  }catch(e){
    console.warn('Земля показана по карте Natural Earth',e);
  }
}
export type Surface=Awaited<ReturnType<typeof surface>>;

// If the numerical grids cannot be decoded, the glint and cloud layers
// still need an isotropic field. Smooth periodic white noise with repeated
// binomial filters, once at load. No extra file or program.
export function spareField(){
  const rand=random(19294),n=256;
  let input=Float32Array.from({length:n*n},()=>rand()-.5),output=new Float32Array(n*n);
  for(let i=0;i<6;i++){
    const stride=i%2?n:1;
    for(let k=0;k<input.length;k++){
      const y=k>>8,x=k&255;
      const before=stride===n?((y-1)&255)*n+x:y*n+((x-1)&255);
      const after=stride===n?((y+1)&255)*n+x:y*n+((x+1)&255);
      output[k]=.5*input[k]+.25*(input[before]+input[after]);
    }
    [input,output]=[output,input];
  }
  const data=Uint8ClampedArray.from(input,x=>128+610*x);
  const noise=filtered(new T.DataTexture(new Uint8Array(data.buffer),n,n,T.RedFormat),true);
  noise.wrapT=T.RepeatWrapping;
  return noise;
}

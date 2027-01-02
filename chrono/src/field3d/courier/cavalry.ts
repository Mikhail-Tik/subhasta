import { openBytes } from './cadence';

// The compact twin of bay.glb, camp.glb and march.glb. Written by
// tools/courier-pack.py: see there for the steps and the byte order.
type Accessor={count:number; type:string; componentType:number; bufferView:number; byteOffset?:number};
type Head={models:{gltf:{accessors:Accessor[]}&Record<string,unknown>; views:[planes:number,step:number][]}[]; light:[string,number][][]; maps:[string,number][]};
const width:Record<string,number>={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
const arrays={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array} as const;

export async function inflate(bytes:ArrayBuffer):Promise<Uint8Array> {
  openBytes(bytes);
  let b=new Uint8Array(bytes);
  // The dev server may already have opened the gzip on the way.
  if(b[0]===0x1f&&b[1]===0x8b)
    b=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  if(String.fromCharCode(b[0],b[1],b[2],b[3])!=='CGR1')throw new Error('Неизвестный формат моделей гонца');
  return b;
}

export function unfold(b:Uint8Array) {
  const size=new DataView(b.buffer,b.byteOffset).getUint32(4,true);
  const head=JSON.parse(new TextDecoder().decode(b.subarray(8,8+size))) as Head;
  let at=8+size;
  const models=head.models.map(({gltf,views})=>{
    const data=gltf.accessors.map((a,i)=>{
      const n=width[a.type],[planes,step]=views[i];
      const out=new arrays[a.componentType as keyof typeof arrays](a.count*n);
      if(!planes) {
        const raw=new Uint8Array(out.buffer);
        raw.set(b.subarray(at,at+raw.length));at+=raw.length;
        return out;
      }
      for(let c=0;c<n;c++){
        let last=0;
        for(let k=0;k<a.count;k++){
          let z=0;
          for(let p=0;p<planes;p++)z|=b[at+p*a.count+k]<<(8*p);
          last+=(z>>>1)^-(z&1);
          out[k*n+c]=last/step;
        }
        at+=planes*a.count;
      }
      if(step===511)for(let k=0;k<out.length;k+=3){
        const l=Math.hypot(out[k],out[k+1],out[k+2])||1;
        out[k]/=l;out[k+1]/=l;out[k+2]/=l;
      }
      return out;
    });
    return glb(gltf,data);
  });
  // Fewer faces over the very same vertices, by the name of the mesh.
  const light=head.light.map(list=>new Map(list.map(([name,count])=>{
    const out=new Uint32Array(count);
    let last=0;
    for(let k=0;k<count;k++){
      const z=b[at+k]|b[at+count+k]<<8|b[at+2*count+k]<<16;
      last+=(z>>>1)^-(z&1);
      out[k]=last;
    }
    at+=3*count;
    return [name,out];
  })));
  const maps=head.maps.map(([name,length])=>{
    const bytes=b.slice(at,at+length);at+=length;
    return {name,bytes};
  });
  if(at!==b.length)throw new Error('Повреждена модель гонца');
  return {models,light,maps};
}

// Hand the loader an ordinary binary glTF, so everything after it, the
// rig, the names and the seams, goes through the same path as before.
function glb(gltf:Head['models'][number]['gltf'],data:ArrayBufferView[]) {
  const pad=(n:number)=>n+3&~3;
  let length=0;
  const bufferViews=data.map(d=>{const v={buffer:0,byteOffset:length,byteLength:d.byteLength};length=pad(length+d.byteLength);return v});
  const accessors=gltf.accessors.map((a,i)=>({...a,bufferView:i,byteOffset:0}));
  const text=new TextEncoder().encode(JSON.stringify({...gltf,accessors,bufferViews,buffers:[{byteLength:length}]}));
  const json=pad(text.length), out=new ArrayBuffer(28+json+length), v=new DataView(out), u=new Uint8Array(out);
  v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,out.byteLength,true);
  v.setUint32(12,json,true);v.setUint32(16,0x4e4f534a,true);
  u.fill(32,20,20+json);u.set(text,20);
  v.setUint32(20+json,length,true);v.setUint32(24+json,0x004e4942,true);
  data.forEach((d,i)=>u.set(new Uint8Array(d.buffer,d.byteOffset,d.byteLength),28+json+bufferViews[i].byteOffset));
  return out;
}

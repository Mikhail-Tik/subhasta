import * as T from 'three';
import bin from './things.bin?url&no-inline';
import info from './things.json';

export interface Portion { item: string; kind: string; geometry: T.BufferGeometry }
interface Raw { item: string; kind: string; min: number[]; size: number[]; vertices: number; indices: number; position: number; normal: number; paint: number; index: number }

/** the portions, as tools/mendeleev/things.py wrote them: the page's unit is ten centimetres */
const parts = info.parts as Raw[];
const size = Math.max(...parts.map(p => p.index + p.indices * 2));
const split = parts.findIndex(p => p.item === 'Be');
export const firstBytes = parts[split].position;

function read(b:ArrayBuffer,parts:Raw[]):Portion[]{
  if (b.byteLength !== size || new TextDecoder().decode(new Uint8Array(b,0,4)) === 'SBH2')
    throw new Error('Не удалось прочитать образцы веществ');
  return parts.map((p) => {
    const g = new T.BufferGeometry(), q = new Uint16Array(b, p.position, p.vertices * 3), at = new Float32Array(p.vertices * 3);
    for (let i = 0; i < p.vertices; i++) for (let k = 0; k < 3; k++) at[i * 3 + k] = p.min[k]! + q[i * 3 + k]! / 65535 * p.size[k]!;
    g.setAttribute('position', new T.BufferAttribute(at, 3));
    /* packed tight in the file, by fours in memory, as graphics cards like it */
    const nn = new Int8Array(b, p.normal, p.vertices * 3), c = new Uint8Array(b, p.paint, p.vertices * 7), way = new Int8Array(p.vertices * 4), tone = new Uint8Array(p.vertices * 4), gloss = new Uint8Array(p.vertices * 4);
    for (let i = 0; i < p.vertices; i++) for (let k = 0; k < 4; k++) { tone[i * 4 + k] = c[i * 7 + k]!; if (k < 3) { way[i * 4 + k] = nn[i * 3 + k]!; gloss[i * 4 + k] = c[i * 7 + 4 + k]!; } }
    g.setAttribute('normal', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(way, 4), 3, 0, true));
    g.setAttribute('tone', new T.BufferAttribute(tone, 4, true));                   // colour, and how open to the air
    g.setAttribute('gloss', new T.BufferAttribute(gloss, 4, true));                 // rough, metal, cut by the knife
    const indices = new Uint16Array(b, p.index, p.indices);
    for (const vertex of indices) if (vertex >= p.vertices) throw new Error('Повреждён образец ' + p.item);
    g.setIndex(new T.BufferAttribute(indices, 1));
    return { item: p.item, kind: p.kind, geometry: g };
  });
}

/** The original binary is ordered by cut. Li and Na (including their hinged
 * slivers) precede the other meshes. Use one stream, including on a static
 * server with no Range support. Stop decoding after the first four objects. */
export async function opening(signal?:AbortSignal,request=fetch) {
  const response=await request(bin,{signal});
  if(!response.ok)throw new Error('Не загрузились образцы');
  const reader=response.body?.getReader();
  if(!reader){
    const b=await response.arrayBuffer();
    return {first:read(b,parts),later:async()=>[] as Portion[]};
  }
  const buffer=new Uint8Array(size);
  let offset=0;
  async function fill(end:number){
    while(offset<end){
      const {done,value}=await reader!.read();
      if(done||value.length>size-offset)throw new Error('Повреждён файл образцов');
      buffer.set(value,offset);offset+=value.length;
    }
  }
  await fill(firstBytes);
  return {first:read(buffer.buffer,parts.slice(0,split)),async later(){
    await fill(size);
    if(!(await reader.read()).done)throw new Error('Лишние данные в файле образцов');
    return read(buffer.buffer,parts.slice(split));
  }};
}
export async function portions(signal?:AbortSignal):Promise<Portion[]>{
  const batch=await opening(signal);
  return batch.first.concat(await batch.later());
}

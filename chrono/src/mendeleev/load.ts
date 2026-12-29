import * as T from 'three';
import bin from './things.bin?url&no-inline';
import info from './things.json';

export interface Portion { item: string; kind: string; geometry: T.BufferGeometry }
interface Raw { item: string; kind: string; min: number[]; size: number[]; vertices: number; indices: number; position: number; normal: number; paint: number; index: number }

/** the portions, as tools/mendeleev/things.py wrote them: the page's unit is ten centimetres */
export async function portions(): Promise<Portion[]> {
  const r = await fetch(bin); if (!r.ok) throw new Error(bin);
  const b = await r.arrayBuffer();
  return (info.parts as Raw[]).map((p) => {
    const g = new T.BufferGeometry(), q = new Uint16Array(b, p.position, p.vertices * 4), at = new Float32Array(p.vertices * 3);
    for (let i = 0; i < p.vertices; i++) for (let k = 0; k < 3; k++) at[i * 3 + k] = p.min[k]! + q[i * 4 + k]! / 65535 * p.size[k]!;
    g.setAttribute('position', new T.BufferAttribute(at, 3));
    g.setAttribute('normal', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(b, p.normal, p.vertices * 4), 4), 3, 0, true));
    const c = new T.InterleavedBuffer(new Uint8Array(b, p.paint, p.vertices * 8), 8);
    g.setAttribute('tone', new T.InterleavedBufferAttribute(c, 4, 0, true));        // colour, and how open to the air
    g.setAttribute('gloss', new T.InterleavedBufferAttribute(c, 2, 4, true));       // rough, metal
    g.setIndex(new T.BufferAttribute(new Uint32Array(b, p.index, p.indices), 1));
    return { item: p.item, kind: p.kind, geometry: g };
  });
}

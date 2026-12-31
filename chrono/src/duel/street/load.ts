import * as T from 'three';
import bin from './street.bin?url&no-inline';
import json from './street.json?url&no-inline';
import skyUrl from './sky.webp?url&no-inline';

interface Raw { name: string; n: number; min: number[]; size: number[]; position: number; normal: number; colour: number; light: number; index: number; wide: boolean; count: number }
export interface Place { gamma: number; light: number; sky: { range: number; low: number }; sun: number[]; eye: number[]; parts: Raw[] }
export interface Part { name: string; geometry: T.BufferGeometry }

/** street.bin is packed; the browser unpacks it as it comes */
const unpack = async (r: Response): Promise<ArrayBuffer> => {
  const a = await r.arrayBuffer(), h = new Uint8Array(a, 0, 2);
  return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : a;
};

function shape(p: Raw, b: ArrayBuffer): Part {
  const g = new T.BufferGeometry(), at = new Float32Array(p.n * 3), q = new Uint16Array(b, p.position, p.n * 4), kind = new Uint8Array(p.n);
  for (let i = 0; i < p.n; i++) { for (let k = 0; k < 3; k++) at[i * 3 + k] = p.min[k]! + q[i * 4 + k]! / 65535 * p.size[k]!; kind[i] = q[i * 4 + 3]!; }
  g.setAttribute('position', new T.BufferAttribute(at, 3));
  g.setAttribute('kind', new T.BufferAttribute(kind, 1));
  g.setAttribute('facing', new T.BufferAttribute(new Int8Array(b, p.normal, p.n * 4), 4, true));
  g.setAttribute('tint', new T.BufferAttribute(new Uint8Array(b, p.colour, p.n * 4), 4, true));
  g.setAttribute('lit', new T.BufferAttribute(new Uint8Array(b, p.light, p.n * 4), 4, true));
  g.setIndex(new T.BufferAttribute(p.wide ? new Uint32Array(b, p.index, p.count) : new Uint16Array(b, p.index, p.count), 1));
  g.computeBoundingSphere();
  return { name: p.name, geometry: g };
}

/** `web`: the same place in another cut (duel/sleigh rides through a lighter one) */
export async function files(done?: (share: number) => void, web = { bin, json }) {
  let n = 0;
  const tick = <X>(x: X): X => { done?.(++n / 3); return x; }, get = async (u: string): Promise<Response> => { const r = await fetch(u); if (!r.ok) throw new Error(u); return r; };
  const [place, bytes, sky] = await Promise.all([get(web.json).then((r) => r.json() as Promise<Place>).then(tick), get(web.bin).then(unpack).then(tick), new T.TextureLoader().loadAsync(skyUrl).then(tick)]);
  sky.wrapS = T.RepeatWrapping; sky.minFilter = T.LinearMipmapLinearFilter; sky.generateMipmaps = true; sky.colorSpace = T.NoColorSpace;
  return { place, sky, parts: place.parts.map((p) => shape(p, bytes)) };
}
export type Files = Awaited<ReturnType<typeof files>>;

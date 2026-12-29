import * as T from 'three';
import farUrl from './far.webp?url&no-inline';
import darchiac from './light-darchiac.webp?url&no-inline';
import dantes from './light-dantes.webp?url&no-inline';
import greatcoat from './light-greatcoat.webp?url&no-inline';
import groundLight from './light-ground.webp?url&no-inline';
import pushkin from './light-pushkin.webp?url&no-inline';
import second from './light-second.webp?url&no-inline';
import needlesUrl from './needles.webp?url&no-inline';
import bin from './place.bin?url&no-inline';
import placeUrl from './place.json?url&no-inline';
import type { Joints } from './tread';

export type Who = 'pushkin' | 'dantes' | 'darchiac';
interface Raw { kind: 'solid' | 'hair' | 'eye' | 'needles' | 'bark'; name: string; min: number[]; size: number[]; n: number; position: number; normal?: number; uv?: number; colour?: number; range?: number; index?: number; count: number; wide?: number; strip?: number; bones?: number; weights?: number; who?: Who; head?: number; at?: number[] }
export interface Part extends Raw { geometry: T.BufferGeometry }
export interface Place {
  gamma: number; parts: Raw[]; ranges: Record<string, number>; eye: number[];
  ground: { nx: number; ny: number; x: number; y: number; z: number; lo: number; span: number; u: number[]; v: number[] };
  people: Record<Who, { neck: number[]; eyes: number[]; way: number; joints?: Joints; sole?: number }>;
  /** crumbs of snow: x, z, half the size */
  clods: { at: number; n: number };
}
const vec = (a: number[]): T.Vector3 => new T.Vector3(a[0], a[1], a[2]);

/** hairs and twigs of needles lie one after another, each `rungs` pairs of points long */
function ribbons(n: number, rungs: number): Uint16Array | Uint32Array {
  const each = rungs * 2, many = n / each, ix = new (n > 65535 ? Uint32Array : Uint16Array)(many * (rungs - 1) * 6);
  for (let i = 0, k = 0; i < many; i++) for (let j = 0; j < rungs - 1; j++) { const a = i * each + j * 2; ix[k++] = a; ix[k++] = a + 1; ix[k++] = a + 3; ix[k++] = a; ix[k++] = a + 3; ix[k++] = a + 2; }
  return ix;
}

function shape(p: Raw, b: ArrayBuffer): Part {
  const g = new T.BufferGeometry(), place = new T.InterleavedBuffer(new Uint16Array(b, p.position, p.n * 4), 4);
  g.setAttribute('position', new T.InterleavedBufferAttribute(place, 3, 0, true));
  g.setAttribute('extra', new T.InterleavedBufferAttribute(place, 1, 3, true));
  if (p.normal !== undefined) g.setAttribute('moved', new T.BufferAttribute(new Int8Array(b, p.normal, p.n * 4), 4, true));
  if (p.uv !== undefined) g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(b, p.uv, p.n * 2), 2, true));
  if (p.colour !== undefined) g.setAttribute('lit', new T.BufferAttribute(new Uint8Array(b, p.colour, p.n * 4), 4, true));
  if (p.bones !== undefined) { g.setAttribute('bones', new T.BufferAttribute(new Uint8Array(b, p.bones, p.n * 4), 4)); g.setAttribute('weights', new T.BufferAttribute(new Uint8Array(b, p.weights, p.n * 4), 4, true)); }
  g.setIndex(new T.BufferAttribute(p.strip ? ribbons(p.n, p.strip) : p.wide === 4 ? new Uint32Array(b, p.index, p.count) : new Uint16Array(b, p.index, p.count), 1));
  g.boundingSphere = new T.Sphere(vec(p.min).addScaledVector(vec(p.size), .5), vec(p.size).length() / 2 + .3);
  return { ...p, geometry: g };
}

/** the snow as one web, fine by the viewer; its light lies in the threads' own numbers */
function snow(p: Place, b: ArrayBuffer): T.BufferGeometry {
  const { nx, ny, lo, span, u, v } = p.ground, x = new Float32Array(b, p.ground.x, nx), y = new Float32Array(b, p.ground.y, ny), z = new Uint16Array(b, p.ground.z, nx * ny);
  const at = new Float32Array(nx * ny * 3), uv = new Float32Array(nx * ny * 2), ix = new Uint32Array((nx - 1) * (ny - 1) * 6);
  for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) {
    at[k * 3] = x[i]!; at[k * 3 + 1] = lo + z[k]! / 65535 * span; at[k * 3 + 2] = -y[j]!;
    uv[k * 2] = u[0]! + i * u[1]!; uv[k * 2 + 1] = v[0]! + j * v[1]!;
  }
  for (let j = 0, k = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    /* the fold of a square goes along the slope, not across it, or a steep wall shows teeth */
    const a = j * nx + i, b = a + 1, c = a + nx + 1, d = a + nx;
    if (Math.abs(z[a]! - z[c]!) <= Math.abs(z[b]! - z[d]!)) { ix[k++] = a; ix[k++] = b; ix[k++] = c; ix[k++] = a; ix[k++] = c; ix[k++] = d; }
    else { ix[k++] = a; ix[k++] = b; ix[k++] = d; ix[k++] = b; ix[k++] = c; ix[k++] = d; }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(at, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(ix, 1));
  g.computeVertexNormals();
  return g;
}

export async function files(renderer: T.WebGLRenderer, done?: (share: number) => void) {
  const lights = { pushkin, greatcoat, dantes, darchiac, second, ground: groundLight };
  let n = 0;
  const all = Object.keys(lights).length + 4, tick = <X>(x: X): X => { done?.(++n / all); return x; };
  const get = async (url: string): Promise<Response> => { const r = await fetch(url); if (!r.ok) throw new Error(url); return r; };
  const image = async (url: string): Promise<T.Texture> => {
    const t = await new T.TextureLoader().loadAsync(url);
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return tick(t);
  };
  const [place, bytes, needles, far, ...maps] = await Promise.all([
    get(placeUrl).then((r) => r.json() as Promise<Place>).then(tick), get(bin).then((r) => r.arrayBuffer()).then(tick), image(needlesUrl), image(farUrl), ...Object.values(lights).map(image)]);
  return { place, needles, far, clods: new Float32Array(bytes, place.clods.at, place.clods.n * 3), light: Object.fromEntries(Object.keys(lights).map((k, i) => [k, maps[i]!])) as Record<keyof typeof lights, T.Texture>, parts: place.parts.map((p) => shape(p, bytes)), snow: snow(place, bytes) };
}
export type Files = Awaited<ReturnType<typeof files>>;

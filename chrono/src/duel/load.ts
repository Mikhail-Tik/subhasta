import * as T from 'three';
import farUrl from './far.webp?url&no-inline';
import darchiac from './light-darchiac.webp?url&no-inline';
import dantes from './light-dantes.webp?url&no-inline';
import greatcoat from './light-greatcoat.webp?url&no-inline';
import bare from './light-bare.webp?url&no-inline';
import laid from './light-laid.webp?url&no-inline';
import trodden from './light-way.webp?url&no-inline';
import pushkin from './light-pushkin.webp?url&no-inline';
import second from './light-second.webp?url&no-inline';
import needlesUrl from './needles.webp?url&no-inline';
import bin from './place.bin?url&no-inline';
import placeUrl from './place.json?url&no-inline';
import type { Joints } from './gait';

export type Who = 'pushkin' | 'dantes' | 'darchiac';
interface Raw { kind: 'solid' | 'hair' | 'eye' | 'needles' | 'bark' | 'own'; name: string; min: number[]; size: number[]; n: number; position: number; normal?: number; uv?: number; colour?: number; range?: number; index?: number; count: number; wide?: number; strip?: number; /** fewer faces, for when it is lowAt metres away */ low?: number; lowCount?: number; lowWide?: number; lowAt?: number; bones?: number; weights?: number; grip?: number; who?: Who; head?: number; at?: number[] }
export interface Part extends Raw { geometry: T.BufferGeometry; /** both lists of faces, near and far */ lists?: [T.BufferAttribute, T.BufferAttribute] }
export interface Place {
  gamma: number; parts: Raw[]; ranges: Record<string, number>; eye: number[];
  /** the web of the snow in three states: as they found it, with the way trodden, with his coat on it (that one only round the coat: `patch` in threads, `rect` in the picture) */
  ground: { nx: number; ny: number; x: number; y: number; bare: number; way: number; laid: number; patch: [number, number, number, number]; rect: number[]; lo: number; span: number; u: number[]; v: number[] };
  own: { joints: Joints; eye: number[]; sole: number; buttons: number[][]; finger: number[]; palm: number[]; /** the lying coat's collar and hem */ lie: number[][] };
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
  if (p.grip !== undefined) g.setAttribute('grip', new T.BufferAttribute(new Int16Array(b, p.grip, p.n * 4), 4, true));
  g.setIndex(new T.BufferAttribute(p.strip ? ribbons(p.n, p.strip) : p.wide === 4 ? new Uint32Array(b, p.index, p.count) : new Uint16Array(b, p.index, p.count), 1));
  g.boundingSphere = new T.Sphere(vec(p.min).addScaledVector(vec(p.size), .5), vec(p.size).length() / 2 + .3);
  if (p.kind === 'hair' && p.strip && p.count > 60000) {              // every other hair is enough across the clearing
    const all = g.getIndex()!.array, one = (p.strip - 1) * 6, few = new (all.constructor as Uint32ArrayConstructor)(Math.ceil(all.length / one / 2) * one);
    for (let i = 0, k = 0; i < all.length; i += one * 2) for (let j = 0; j < one; j++) few[k++] = all[i + j]!;
    return { ...p, geometry: g, lowAt: 6, lists: [g.getIndex()!, new T.BufferAttribute(few, 1)] };
  }
  const low = p.low === undefined ? undefined : new T.BufferAttribute(p.lowWide === 4 ? new Uint32Array(b, p.low, p.lowCount) : new Uint16Array(b, p.low, p.lowCount), 1);
  return { ...p, geometry: g, ...(low ? { lists: [g.getIndex()!, low] as [T.BufferAttribute, T.BufferAttribute] } : {}) };
}

/** the snow as one web, fine by the viewer; its light lies in the threads' own numbers */
function snow(p: Place, b: ArrayBuffer): { tiles: T.BufferGeometry[]; x: Float32Array; z: Float32Array; bare: Float32Array; way: Float32Array; laid: Float32Array } {
  const { nx, ny, lo, span, u, v, patch: [pi, pj, pn, pm] } = p.ground, x = new Float32Array(b, p.ground.x, nx), y = new Float32Array(b, p.ground.y, ny), z = y.map((q) => -q), n = nx * ny;
  const real = (at: number, m: number): Float32Array => { const q = new Uint16Array(b, at, m), out = new Float32Array(m); for (let i = 0; i < m; i++) out[i] = lo + q[i]! / 65535 * span; return out; };
  const bare = real(p.ground.bare, n), way = real(p.ground.way, n), laid = way.slice(), own = real(p.ground.laid, pn * pm);
  for (let j = 0; j < pm; j++) laid.set(own.subarray(j * pn, (j + 1) * pn), (pj + j) * nx + pi);
  const at = new Float32Array(n * 2), high = new Float32Array(n * 3), uv = new Float32Array(n * 2), lean = [new Int8Array(n * 4), new Int8Array(n * 4)] as const;
  for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) {
    at[k * 2] = x[i]!; at[k * 2 + 1] = z[j]!; high[k * 3] = bare[k]!; high[k * 3 + 1] = way[k]!; high[k * 3 + 2] = laid[k]!;
    uv[k * 2] = u[0]! + i * u[1]!; uv[k * 2 + 1] = v[0]! + j * v[1]!;
  }
  /* the slopes across and along of each state, half a unit to the byte */
  const slope = (h: Float32Array, out: Int8Array, c: number): void => {
    for (let j = 0, k = 0; j < ny; j++) { const a = Math.max(0, j - 1), e = Math.min(ny - 1, j + 1), dz = z[e]! - z[a]!; for (let i = 0; i < nx; i++, k++) { const l = Math.max(0, i - 1), r = Math.min(nx - 1, i + 1), f = (q: number): number => Math.max(-127, Math.min(127, Math.round(q / (1 + Math.abs(q)) * 127))); out[k * 4 + c] = f((h[j * nx + r]! - h[j * nx + l]!) / (x[r]! - x[l]!)); out[k * 4 + c + 1] = f((h[e * nx + i]! - h[a * nx + i]!) / dz); } }
  };
  slope(bare, lean[0], 0); slope(way, lean[0], 2); slope(laid, lean[1], 0);
  /* laid out in patches, so that what is behind the viewer is not drawn */
  const web = new T.BufferGeometry(), tiles: T.BufferGeometry[] = [], M = 58;
  web.setAttribute('position', new T.BufferAttribute(at, 2)); web.setAttribute('high', new T.BufferAttribute(high, 3)); web.setAttribute('uv', new T.BufferAttribute(uv, 2));
  web.setAttribute('leanA', new T.BufferAttribute(lean[0], 4, true)); web.setAttribute('leanB', new T.BufferAttribute(lean[1], 4, true));
  for (let J = 0; J < ny - 1; J += M) for (let I = 0; I < nx - 1; I += M) {
    const j1 = Math.min(ny - 1, J + M), i1 = Math.min(nx - 1, I + M), ix = new Uint32Array((j1 - J) * (i1 - I) * 6); let k = 0, low = 9, top = -9;
    for (let j = J; j < j1; j++) for (let i = I; i < i1; i++) {
      /* the fold of a square goes along the slope, not across it, or a steep wall shows teeth */
      const a = j * nx + i, b = a + 1, c = a + nx + 1, d = a + nx; low = Math.min(low, way[a]!, way[c]!); top = Math.max(top, bare[a]!, bare[c]!);
      if (Math.abs(laid[a]! - laid[c]!) <= Math.abs(laid[b]! - laid[d]!)) { ix[k++] = a; ix[k++] = b; ix[k++] = c; ix[k++] = a; ix[k++] = c; ix[k++] = d; }
      else { ix[k++] = a; ix[k++] = b; ix[k++] = d; ix[k++] = b; ix[k++] = c; ix[k++] = d; }
    }
    const t = new T.BufferGeometry(); for (const n of ['position', 'high', 'uv', 'leanA', 'leanB']) t.setAttribute(n, web.getAttribute(n));
    t.setIndex(new T.BufferAttribute(ix, 1));
    const p = new T.Vector3(x[I]!, low - .5, z[J]!), q = new T.Vector3(x[i1]!, top + .3, z[j1]!); t.boundingSphere = new T.Sphere(p.clone().add(q).multiplyScalar(.5), p.distanceTo(q) / 2); tiles.push(t);
  }
  return { tiles, x, z, bare, way, laid };
}

/** place.bin is packed; the browser unpacks it as it comes */
const unpack = async (r: Response): Promise<ArrayBuffer> => {
  const a = await r.arrayBuffer(), h = new Uint8Array(a, 0, 2);
  return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : a;
};

export async function files(renderer: T.WebGLRenderer, done?: (share: number) => void) {
  const lights = { pushkin, greatcoat, dantes, darchiac, second, bare, way: trodden, laid };
  let n = 0;
  const all = Object.keys(lights).length + 4, tick = <X>(x: X): X => { done?.(++n / all); return x; };
  const get = async (url: string): Promise<Response> => { const r = await fetch(url); if (!r.ok) throw new Error(url); return r; };
  const image = async (url: string): Promise<T.Texture> => {
    const t = await new T.TextureLoader().loadAsync(url);
    t.anisotropy = Math.min(url === bare ? 1 : 4, renderer.capabilities.getMaxAnisotropy());      // the untouched snow is smooth, it needs no sharper look
    return tick(t);
  };
  const [place, bytes, needles, far, ...maps] = await Promise.all([
    get(placeUrl).then((r) => r.json() as Promise<Place>).then(tick), get(bin).then(unpack).then(tick), image(needlesUrl), image(farUrl), ...Object.values(lights).map(image)]);
  return { place, needles, far, clods: new Float32Array(bytes, place.clods.at, place.clods.n * 3), light: Object.fromEntries(Object.keys(lights).map((k, i) => [k, maps[i]!])) as Record<keyof typeof lights, T.Texture>, parts: place.parts.map((p) => shape(p, bytes)), snow: snow(place, bytes) };
}
export type Files = Awaited<ReturnType<typeof files>>;

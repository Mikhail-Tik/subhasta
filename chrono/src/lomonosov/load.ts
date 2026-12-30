import * as T from 'three';
import airBin from './air.bin?url&no-inline';
import grids from './air.json';
import forgeBin from './forge.bin?url&no-inline';
import forge from './forge.json';
import bin from './bench.bin?url&no-inline';
import bench from './bench.json';
import liveBin from './live.bin?url&no-inline';
import live from './live.json';
import colourA from './lab-colour-a.webp?url&no-inline';
import colourB from './lab-colour-b.webp?url&no-inline';
import colourC from './lab-colour-c.webp?url&no-inline';
import dayC from './lab-day-c.webp?url&no-inline';
import fireC from './lab-fire-c.webp?url&no-inline';
import roughC from './lab-rough-c.webp?url&no-inline';
import colourOwn from './lab-colour-own.webp?url&no-inline';
import dayA from './lab-day-a.webp?url&no-inline';
import dayB from './lab-day-b.webp?url&no-inline';
import fireA from './lab-fire-a.webp?url&no-inline';
import fireB from './lab-fire-b.webp?url&no-inline';
import colourForge from './lab-colour-forge.webp?url&no-inline';
import normalForge from './lab-normal-forge.webp?url&no-inline';
import roughForge from './lab-rough-forge.webp?url&no-inline';
import normalOwn from './lab-normal-own.webp?url&no-inline';
import probe from './lab-probe.webp?url&no-inline';
import roughA from './lab-rough-a.webp?url&no-inline';
import roughB from './lab-rough-b.webp?url&no-inline';
import roughOwn from './lab-rough-own.webp?url&no-inline';
import yard from './lab-yard.webp?url&no-inline';

export interface Part { kind: string; set: string; item: string; mat: string; tint?: string; /** the year it came into the room, if later than 1752 */ year?: number; geometry: T.BufferGeometry }
export interface Maps { colour: T.Texture; rough: T.Texture; day: T.Texture; fire: T.Texture }
export interface Air { map: T.Data3DTexture; lo: T.Vector3; step: number; n: T.Vector3 }
interface Raw { kind: string; year?: number; set?: string; item?: string; mat?: string; tint?: string; min: number[]; size: number[]; vertices: number; indices: number; position: number; normal: number; uv: number; index: number; joints?: number; weights?: number }

const vec = (a: number[]): T.Vector3 => new T.Vector3(a[0], a[1], a[2]);

function shape(p: Raw, buffer: ArrayBuffer): Part {
  const g = new T.BufferGeometry(), v = p.vertices;
  g.setAttribute('position', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Uint16Array(buffer, p.position, v * 4), 4), 3, 0, true));
  /* the fourth byte says what grows, was woven or fired there (bake.py grain_of): the shader draws its fine grain */
  const normal = new T.InterleavedBuffer(new Int8Array(buffer, p.normal, v * 4), 4);
  g.setAttribute('normal', new T.InterleavedBufferAttribute(normal, 3, 0, true));
  g.setAttribute('grain', new T.InterleavedBufferAttribute(normal, 1, 3, false));
  g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(buffer, p.uv, v * 2), 2, true));
  if (p.joints !== undefined && p.weights !== undefined) {
    g.setAttribute('joint', new T.BufferAttribute(new Uint8Array(buffer, p.joints, v * 4), 4, false));
    g.setAttribute('weight', new T.BufferAttribute(new Uint8Array(buffer, p.weights, v * 4), 4, true));
  }
  g.setIndex(new T.BufferAttribute(new Uint32Array(buffer, p.index, p.indices), 1));
  /* the box the positions are counted in goes to the shader (finish.ts `lo`, `span`) */
  g.userData = { lo: vec(p.min), span: vec(p.size) };
  g.boundingSphere = new T.Sphere(vec(p.min).addScaledVector(vec(p.size), .5), vec(p.size).length() / 2);
  return { kind: p.kind, set: p.set ?? '', item: p.item ?? '', mat: p.mat ?? '', ...(p.tint ? { tint: p.tint } : {}), ...(p.year ? { year: p.year } : {}), geometry: g };
}

/* one great shape cut into pieces a metre or so wide, so that what is behind the viewer or beyond the frame is not drawn */
function pieces(p: Part, wide: number): Part[] {
  const g = p.geometry, ix = g.index!.array as Uint32Array, at = g.getAttribute('position'), lo = g.userData.lo as T.Vector3, span = g.userData.span as T.Vector3;
  const cells = new Map<number, number[]>(), v = new T.Vector3();
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i]!, k = Math.floor((lo.x + at.getX(a) * span.x) / wide) * 73 + Math.floor((lo.z + at.getZ(a) * span.z) / wide) * 7919;
    (cells.get(k) ?? cells.set(k, []).get(k)!).push(a, ix[i + 1]!, ix[i + 2]!);
  }
  return [...cells.values()].map((list) => {
    const c = new T.BufferGeometry(), box = new T.Box3();
    for (const [n, x] of Object.entries(g.attributes)) c.setAttribute(n, x);
    c.setIndex(new T.BufferAttribute(new Uint32Array(list), 1));
    c.userData = g.userData;
    for (const i of list) box.expandByPoint(v.set(at.getX(i), at.getY(i), at.getZ(i)).multiply(span).add(lo));
    c.boundingSphere = box.getBoundingSphere(new T.Sphere());
    return { ...p, geometry: c };
  });
}

/* The laboratory is modelled and its light reckoned in Blender (tools/lomonosov/). What stands still carries its light in maps, the
   windows' and the fires' apart; what moves takes its light from a lattice of the air (`air`). */
/** the files read into the browser's own store while the viewer still looks about the hall: sitting down then waits for nothing */
let ahead: Promise<void> | null = null;
export const aheadOf = (): Promise<void> => (ahead ??= Promise.all([bin, liveBin, airBin, colourA, roughA, dayA, fireA, colourB, roughB, dayB, fireB, colourC, roughC, dayC, fireC, colourOwn, roughOwn, normalOwn, probe, yard, forgeBin, colourForge, roughForge, normalForge]
  .map((url) => fetch(url, { priority: 'low' } as RequestInit).then((r) => r.arrayBuffer()))).then(() => undefined, () => { ahead = null; }));

const reader = (renderer: T.WebGLRenderer) => ({
  async image(url: string, srgb = false, up = true): Promise<T.Texture> {
    const t = await new T.TextureLoader().loadAsync(url);
    t.flipY = up;
    if (srgb) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = Math.min(new URLSearchParams(location.search).has('plain') ? 1 : 8, renderer.capabilities.getMaxAnisotropy());
    return t;
  },
  async bytes(url: string): Promise<ArrayBuffer> {
    const r = await fetch(url); if (!r.ok) throw new Error(url);
    const b = await r.arrayBuffer();
    /* a file the site's lock has left sealed is noise: better no room than one without walls (vite.config.ts, assetFileNames) */
    if (new TextDecoder().decode(b.slice(0, 4)) === 'SBH2') throw new Error(`sealed: ${url}`);
    return b;
  },
});

export async function laboratoryFiles(renderer: T.WebGLRenderer) {
  const { image, bytes } = reader(renderer);
  const [still, moving, lattice, ...m] = await Promise.all([
    bytes(bin), bytes(liveBin), bytes(airBin),
    image(colourA, true), image(roughA), image(dayA), image(fireA),
    image(colourB, true), image(roughB), image(dayB), image(fireB),
    image(colourOwn, true), image(roughOwn), image(normalOwn), image(probe, false, false), image(yard, true, false),
    image(colourC, true), image(roughC), image(dayC), image(fireC),
  ]);
  const set = (i: number): Maps => ({ colour: m[i]!, rough: m[i + 1]!, day: m[i + 2]!, fire: m[i + 3]! });
  m[11]!.wrapS = T.RepeatWrapping;
  m[11]!.minFilter = T.LinearMipmapLinearFilter;
  let at = 0;
  const air: Air[] = grids.map((g) => {
    const [x, y, z] = g.n as [number, number, number], count = x * y * z * 6 * 4;
    const t = new T.Data3DTexture(new Uint16Array(lattice, at, count), x, y, z * 6);
    at += count * 2;
    t.type = T.HalfFloatType; t.format = T.RGBAFormat; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
    return { map: t, lo: vec(g.lo), step: g.step, n: new T.Vector3(x, y, z) };
  });
  return {
    still: (bench.parts as Raw[]).map((p) => shape(p, still)).flatMap((p) => p.kind === 'solid' || p.kind === 'metal' ? pieces(p, p.set === 'a' ? .5 : 1.25) : [p]), moving: (live.parts as Raw[]).map((p) => rounder(shape(p, moving))),
    a: set(0), b: set(4), /* the study and what of wood stands in the hall */ c: set(13), own: { colour: m[8]!, rough: m[9]!, normal: m[10]! }, probe: m[11]!, yard: m[12]!, air,
    places: bench.places, items: live.items as Record<string, { origin: number[]; gran?: number; r?: number }>, rig: live.rig as Rig,
  };
}
/** the crucibles of the Hessian kind are three-cornered at the lip, so that they pour; modelled too sharp they looked cut out of paper: here less than half of it is left */
function rounder(p: Part): Part {
  if (p.item !== 'pot' && p.item !== 'pen') return p;
  const at = p.geometry.getAttribute('position') as T.InterleavedBufferAttribute, lo = p.geometry.userData.lo as T.Vector3, span = p.geometry.userData.span as T.Vector3, v: T.Vector3[] = [], box = new T.Box3();
  for (let i = 0; i < at.count; i++) {
    const q = new T.Vector3(at.getX(i), at.getY(i), at.getZ(i)).multiply(span).add(lo);
    /* a goose quill is cut slanting to a narrow nib */
    if (p.item === 'pen') { const k = Math.min(1, .16 + .84 * Math.max(0, -q.z / .017) ** .75); q.x *= k; q.y *= k; v.push(q); box.expandByPoint(q); continue; }
    const up = Math.max(0, q.y - .030) / .055, c = up * up * Math.cos(3 * Math.atan2(q.z, q.x)), k = (1 + .048 * c) / (1 + .115 * c);
    q.x *= k; q.z *= k; v.push(q); box.expandByPoint(q);
  }
  lo.copy(box.min); box.getSize(span);
  for (let i = 0; i < at.count; i++) { const q = v[i]!.sub(lo).divide(span); at.setXYZ(i, q.x, q.y, q.z); }
  return p;
}
/** the things of the glass experiment of 1752, each about its own middle, with maps of their own (tools/lomonosov/forge.py) */
export async function forgeFiles(renderer: T.WebGLRenderer) {
  const { image, bytes } = reader(renderer), [b, colour, rough, normal] = await Promise.all([bytes(forgeBin), image(colourForge, true), image(roughForge), image(normalForge)]);
  return { parts: (forge.parts as Raw[]).map((p) => rounder(shape(p, b))), own: { colour, rough, normal }, items: forge.items as unknown as Record<string, { origin: number[]; open?: number; want?: [number, number, number][] }> };
}
export type ForgeFiles = Awaited<ReturnType<typeof forgeFiles>>;

export interface Pose { turns: number[][]; at?: number[]; turn?: number[] }
export interface Rig { fingers: string[]; joints: Record<'L' | 'R', number[][]>; poses: Record<'L' | 'R', Record<string, Pose>> }
export type Files = Awaited<ReturnType<typeof laboratoryFiles>>;

/* field3d/room/surfaces.ts — the painted surfaces delivered to the scene: a small pool of workers paints them one by one after the
   first frame (field3d/room/textures.ts), the buffers are kept for the next visit (painting is the slow part; uploading is not),
   and each visit makes its own textures from them and disposes of them when it leaves (CLAUDE.md §6). */

import * as THREE from 'three';
import type { Material } from '../../types/sandbox';
import { paintSurface, type Surface } from './textures';
import Painter from './texworker?worker&inline';

const cache = new Map<string, Surface>();
const pending = new Map<string, ((s: Surface | null) => void)[]>();
let pool: Worker[] | null = null, next = 0;
const busy = new Map<Worker, Set<string>>();   // what each painter has been asked for and not yet answered

function workers(): Worker[] {
  if (pool) return pool;
  pool = [];
  try {
    const n = Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 2) - 1));
    for (let i = 0; i < n; i++) {
      const w = new Painter();
      w.onmessage = (e: MessageEvent<Surface & { none?: boolean }>) => { busy.get(w)?.delete(e.data.kind + '@' + e.data.size); settle(e.data.kind, e.data.size, e.data.none ? null : e.data); };
      /* a painter that broke (its script not read, a crash) leaves the pool, and what it was painting is painted here instead,
         in an idle slice: a surface asked for is always answered */
      w.onerror = (e) => {
        e.preventDefault?.();
        pool = pool!.filter((x) => x !== w);
        const left = busy.get(w) ?? new Set<string>();
        busy.delete(w);
        for (const key of left) {
          const [kind, size] = key.split('@') as [Material, string];
          setTimeout(() => settle(kind, Number(size), paintSurface(kind, Number(size))), 0);
        }
        try { w.terminate(); } catch { /* gone already */ }
      };
      busy.set(w, new Set());
      pool.push(w);
    }
  } catch { pool = []; }
  return pool;
}
function settle(kind: Material, size: number, s: Surface | null) {
  const key = kind + '@' + size;
  /* one size of a material is kept (8 MB at 1024): a change of tier replaces it, so a long show through every scene stays bounded */
  if (s) { for (const k of cache.keys()) if (k.startsWith(kind + '@')) cache.delete(k); cache.set(key, s); }
  for (const f of pending.get(key) ?? []) f(s);
  pending.delete(key);
}

/** The surface of a material at a size: at once from the cache, else painted in a worker (or, without workers, in an idle slice). */
export function requestSurface(kind: Material, size: number): Promise<Surface | null> {
  const key = kind + '@' + size, hit = cache.get(key);
  if (hit) return Promise.resolve(hit);
  return new Promise((resolve) => {
    const list = pending.get(key);
    if (list) { list.push(resolve); return; }
    pending.set(key, [resolve]);
    const pool = workers();
    if (pool.length) { const w = pool[next++ % pool.length]!; busy.get(w)?.add(key); w.postMessage({ kind, size }); }
    else setTimeout(() => settle(kind, size, paintSurface(kind, size)), 0);
  });
}

/** Textures of a painted surface: the albedo (sRGB; alpha = roughness) and the normal map, repeating, mip-mapped. */
export function texturesOf(s: Surface): { map: THREE.DataTexture; normalMap: THREE.DataTexture } {
  const make = (data: Uint8Array, srgb: boolean) => {
    const t = new THREE.DataTexture(data, s.size, s.size, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.needsUpdate = true;
    return t;
  };
  return { map: make(s.albedo, true), normalMap: make(s.normal, false) };
}

/** Pixels a side for the quality tier: 1024 at high, 512 balanced, 256 lite. */
export const surfaceSize = (tier: string): number => (tier === 'high' ? 1024 : tier === 'low' ? 256 : 512);

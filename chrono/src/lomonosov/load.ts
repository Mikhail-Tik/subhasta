import * as T from 'three';
import bin from './bench.bin?url&no-inline';
import parts from './bench.json';
import colour from './lab-colour.webp?url&no-inline';
import rough from './lab-rough.webp?url&no-inline';
import day from './lab-day.webp?url&no-inline';
import fire from './lab-fire.webp?url&no-inline';
import probe from './lab-probe.webp?url&no-inline';
import yard from './lab-yard.webp?url&no-inline';

export interface Part { kind: string; group: string; mat: string; tint?: string; geometry: T.BufferGeometry }

/* The bench is modelled and its light reckoned in Blender (tools/lomonosov/). The page reads one file of shapes (positions in 16 bits
   within each part's own box) and the maps: colour, roughness, the light of the windows and the light of the fires apart. */
export async function bench(renderer: T.WebGLRenderer) {
  const image = async (url: string, srgb = false, up = true): Promise<T.Texture> => {
    const t = await new T.TextureLoader().loadAsync(url);
    t.flipY = up;
    if (srgb) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return t;
  };
  const [buffer, ...maps] = await Promise.all([
    fetch(bin).then((r) => { if (!r.ok) throw new Error(bin); return r.arrayBuffer(); }),
    image(colour, true), image(rough), image(day), image(fire), image(yard, true, false), image(probe, false, false),
  ]);
  const list: Part[] = parts.parts.map((p) => {
    const g = new T.BufferGeometry(), v = p.vertices;
    g.setAttribute('position', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Uint16Array(buffer, p.position, v * 4), 4), 3, 0, true));
    /* the fourth byte says what grows, was woven or fired there (bake.py grain_of): the shader draws its fine grain */
    const normal = new T.InterleavedBuffer(new Int8Array(buffer, p.normal, v * 4), 4);
    g.setAttribute('normal', new T.InterleavedBufferAttribute(normal, 3, 0, true));
    g.setAttribute('grain', new T.InterleavedBufferAttribute(normal, 1, 3, false));
    g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(buffer, p.uv, v * 2), 2, true));
    g.setIndex(new T.BufferAttribute(new Uint32Array(buffer, p.index, p.indices), 1));
    /* the box the positions are counted in goes to the shader (finish.ts `lo`, `span`); culling is not worth a pass: all of it is in view */
    g.userData = { lo: new T.Vector3(...(p.min as [number, number, number])), span: new T.Vector3(...(p.size as [number, number, number])) };
    g.boundingSphere = new T.Sphere(new T.Vector3(), 100);
    return { kind: p.kind, group: p.group, mat: p.mat, ...('tint' in p && p.tint ? { tint: p.tint } : {}), geometry: g };
  });
  const [col, rgh, dayMap, fireMap, yardMap, probeMap] = maps as [T.Texture, T.Texture, T.Texture, T.Texture, T.Texture, T.Texture];
  probeMap.wrapS = T.RepeatWrapping;
  probeMap.minFilter = T.LinearMipmapLinearFilter;
  return { list, colour: col, rough: rgh, day: dayMap, fire: fireMap, yard: yardMap, probe: probeMap };
}
export type Bench = Awaited<ReturnType<typeof bench>>;

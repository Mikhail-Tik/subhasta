/* BOARD L-34: what the people of a 1:1 scene are made of (field3d/room/cloth.ts) — every piece of every dress names its stuff, metal is
   metal and boots are leather, and the shader reads it in the near figure and in the far one alike. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { BROW, CLOTH_METAL, CLOTH_ROUGH, FOLD, STUFF, stuffOf } from '../src/field3d/room/cloth';
import { buildPeople, DRESSES } from '../src/field3d/room/people';
import type { Dress, Figure } from '../src/types/sandbox';

const person = (dress: Dress, over: Partial<Figure> = {}): Figure => ({ id: dress, dress, pose: 'stand', at: [0, 0], space: 'x', basis: '', ...over }) as unknown as Figure;
/** the stuffs of a dress with their share of the figure's vertices, and the ways its cloth lies */
const made = (dress: Dress): { stuffs: Set<number>; folds: Set<number>; count: number } => {
  const p = buildPeople([person(dress)])!, at = p.mesh.geometry.getAttribute('aStuff'), stuffs = new Set<number>(), folds = new Set<number>();
  for (let i = 0; i < at.count; i++) {
    const stuff = at.getX(i), lies = at.getY(i); stuffs.add(stuff); expect(at.getZ(i)).toBeGreaterThan(0.85);
    /* L-62: hair says there how thin it grows, a face where its eyes are (cloth.ts): their own test is hairline.test.ts */
    if (stuff === STUFF.hair) { if (!(lies >= 0 && lies <= BROW + 1)) throw new Error(`${dress}: hair ${lies}`); } else if (!(stuff === STUFF.skin && lies > 1000)) folds.add(lies);
  }
  p.dispose();
  return { stuffs, folds, count: at.count };
};

describe('the stuff of a dress', () => {
  it('is named for every piece of every dress, skin, hair or fur and eyes among them', () => {
    const known = new Set<number>(Object.values(STUFF)), lies = new Set<number>(Object.values(FOLD));
    for (const dress of Object.keys(DRESSES) as Dress[]) {
      const { stuffs, folds } = made(dress);
      for (const s of stuffs) expect(known.has(s), `${dress}: ${s}`).toBe(true);
      for (const f of folds) expect(lies.has(f), `${dress}: ${f}`).toBe(true);
      expect(stuffs.has(STUFF.skin) && stuffs.has(STUFF.eye) && (stuffs.has(STUFF.wool) || stuffs.has(STUFF.linen)), dress).toBe(true);
    }
  });
  it('gives a general gold thread, brass, leather and linen; a grenadier of the Guard his fur; a warrior of Rus his steel', () => {
    const general = made('general-1812').stuffs;
    for (const s of [STUFF.braid, STUFF.metal, STUFF.leather, STUFF.linen, STUFF.wool, STUFF.hair]) expect(general.has(s), String(s)).toBe(true);
    expect(made('fr-guard-grenadier').stuffs.has(STUFF.fur)).toBe(true);
    expect(made('rus-warrior').stuffs.has(STUFF.metal)).toBe(true);
    expect(made('peasant-19c').stuffs.has(STUFF.metal)).toBe(false);
  });
  it('lets a cloak and a toga fall in their own way', () => {
    expect(made('rus-prince').folds.has(FOLD.cloak)).toBe(true); expect(made('roman-toga').folds.has(FOLD.toga)).toBe(true); expect(made('general-1812').folds.has(FOLD.cloak)).toBe(false);
  });
  it('is told by the colour where a piece does not say it', () => {
    expect(stuffOf(0x24211f, 'low', 1)).toBe(STUFF.leather); expect(stuffOf(0x24211f, 'head', 1)).toBe(STUFF.wool);
    expect(stuffOf(0xe6e0d2, 'body', 1)).toBe(STUFF.linen); expect(stuffOf(0x1b2c23, 'body', 1)).toBe(STUFF.wool); expect(stuffOf(0xc99b7c, 'body', 0xc99b7c)).toBe(STUFF.skin);
  });
});

describe('the shader of the people', () => {
  const p = buildPeople([person('general-1812')])!, far = p.mesh.children.find((c) => c.name === 'Люди вдали') as THREE.Mesh;
  const program = (m: THREE.Material): { vertexShader: string; fragmentShader: string } => {
    const std = THREE.ShaderLib.standard, shader = { uniforms: {}, vertexShader: std.vertexShader, fragmentShader: std.fragmentShader };
    m.onBeforeCompile(shader as never, undefined as never);
    return shader;
  };
  it('has the shine of each stuff near and far, the folds only near', () => {
    for (const mesh of [p.mesh, far]) {
      const { vertexShader, fragmentShader } = program(mesh.material as THREE.Material);
      expect(vertexShader).toContain('attribute vec3 aStuff'); expect(vertexShader).toContain('vRest = position / aStuff.z');
      expect(fragmentShader).toContain(CLOTH_ROUGH); expect(fragmentShader).toContain(CLOTH_METAL); expect(fragmentShader.includes('clHeight')).toBe(mesh === p.mesh);
    }
    expect(new Set([p.mesh, far].map((m) => (m.material as THREE.Material).customProgramCacheKey())).size).toBe(2);
  });
  it('needs no more attributes than any graphics card has', () => expect(Object.keys(p.mesh.geometry.attributes).length).toBeLessThanOrEqual(16));
});

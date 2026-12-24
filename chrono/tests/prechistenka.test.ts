/* S-2: Ivan Morozov's house on two days of 1919 (scenes prechistenka-1919 and -06, schema 2.20): the pictures hang on walls, clear of
   doors and of one another, in the proportions of their photographs; the statues are whole bodies; the house is one on both days. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { prechistenka1919 as winter, prechistenka1919june as june } from '../src/data/eras/timemachine/prechistenka-1919';
import { FRAME, pictureCanvas, pictureGeometry } from '../src/field3d/room/pictures';
import { standingBronze } from '../src/field3d/room/sculpt';

const DIR = join(__dirname, '..', 'src', 'data', 'eras', 'timemachine', 'prechistenka');
const hung = winter.items.filter((i) => i.picture);
/** the pixels of a lossy WebP, from its header */
const webp = (f: string): [number, number] => { const b = new Uint8Array(readFileSync(f)); let i = 0; while (b[i] !== 0x9d || b[i + 1] !== 0x01 || b[i + 2] !== 0x2a) i++; return [(b[i + 3]! | (b[i + 4]! << 8)) & 0x3fff, (b[i + 5]! | (b[i + 6]! << 8)) & 0x3fff]; };

describe('the pictures', () => {
  it('are photographs that exist, as wide to their height as the canvas they hang on', () => {
    expect(hung).toHaveLength(9);
    for (const i of hung) {
      const file = join(DIR, i.picture!.src.split('/').pop()!.split('?')[0]!);
      expect(existsSync(file), i.id).toBe(true);
      const [w, h] = webp(file), [cw, ch] = i.picture!.size;
      expect(Math.abs(w / h / (cw / ch) - 1), `${i.id}: ${w}×${h} on ${cw}×${ch}`).toBeLessThan(0.07);
    }
  });
  it('do not overlap on a wall, nor hang over a doorway', () => {
    const span = (i: (typeof hung)[number]) => { const [w, h] = i.picture!.size, f = FRAME[i.picture!.frame]; return { x0: i.at[0] - w / 2 - f, x1: i.at[0] + w / 2 + f, y0: i.at[1], y1: i.at[1] + h + 2 * f, z: i.at[2] }; };
    const back = hung.filter((i) => i.turn === 180).map((i) => ({ id: i.id, ...span(i) }));
    for (const a of back) for (const b of back) if (a.id < b.id && Math.abs(a.z - b.z) < 0.1) expect(a.x1 < b.x0 || b.x1 < a.x0, `${a.id} / ${b.id}`).toBe(true);
    for (const a of back.filter((k) => k.z > -6)) expect(a.x1 < 0.3 || a.x0 > 2.0, a.id).toBe(true);
  });
  it('have a frame of the canvas’s size and a canvas that faces the room before its wall', () => {
    for (const i of hung) {
      const g = pictureGeometry(i.picture!), f = FRAME[i.picture!.frame], c = pictureCanvas(i.picture!, () => {});
      g.computeBoundingBox();
      expect(g.boundingBox!.max.x - g.boundingBox!.min.x).toBeCloseTo(i.picture!.size[0] + 2 * f, 2);
      expect(g.boundingBox!.min.y).toBeCloseTo(0, 2);
      expect(g.getAttribute('position').count / 3).toBeLessThan(200);
      expect(c.mesh.position.z).toBeLessThan(0);
      expect(c.mesh.geometry.getAttribute('normal').getZ(0)).toBeCloseTo(-1, 5);
      g.dispose(); c.dispose();
    }
  });
});

describe('the bronzes', () => {
  it('are closed skins with their normals outwards', () => {
    for (const pose of [0, 1, 2, 3] as const) {
      const g = standingBronze(pose), p = g.getAttribute('position'), idx = g.getIndex()!;
      const edges = new Map<string, number>();
      let volume = 0;
      const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
      for (let i = 0; i < idx.count; i += 3) {
        const t = [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)];
        a.fromBufferAttribute(p, t[0]!); b.fromBufferAttribute(p, t[1]!); c.fromBufferAttribute(p, t[2]!);
        volume += a.dot(b.cross(c)) / 6;
        for (let k = 0; k < 3; k++) { const key = `${t[k]}>${t[(k + 1) % 3]}`; edges.set(key, (edges.get(key) ?? 0) + 1); }
      }
      expect(volume, `pose ${pose}`).toBeGreaterThan(0.04);
      expect([...edges.keys()].filter((k) => { const [x, y] = k.split('>'); return !edges.has(`${y}>${x}`); }), `pose ${pose}`).toEqual([]);
      expect(idx.count / 3).toBeLessThan(8000);
      g.dispose();
    }
  });
});

describe('the two days', () => {
  it('stand in one house: the same rooms, the same walls, the same pictures', () => {
    expect(june.spaces.map((s) => s.id)).toEqual(winter.spaces.map((s) => s.id));
    expect(june.items.filter((i) => i.picture).map((i) => i.id)).toEqual(hung.map((i) => i.id));
    expect(winter.fabric.parts.some((p) => p.material === 'snow')).toBe(true);
    expect(june.fabric.parts.some((p) => p.material === 'snow')).toBe(false);
  });
  it('lay no thing on the floor', () => {
    for (const s of [winter, june]) for (const i of s.items) expect(i.at[1] - (s.spaces.find((k) => k.id === i.space)!.floor ?? 0), i.id).toBeGreaterThan(0.4);
  });
});

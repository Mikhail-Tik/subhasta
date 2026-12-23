/* The measured ground: its files are the ones the manifest describes, and the land drawn, the land the figures stand on and
   the land the page measures are the same surface. */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { Ground, readGrounds } from '../src/field3d/ground';
import { groundOf } from './relief';

const dir = join(__dirname, '..', '..', 'docs', 'img', 'relief');
const borodino = await groundOf(readGrounds(GROUNDS['war-1812'])[0]!);

describe('measured ground', () => {
  const [m] = readGrounds(GROUNDS['war-1812']);
  it('has a whole manifest for Borodino, with the licence notice', () => {
    expect(m?.battleId).toBe('borodino');
    expect(m!.source.notice).toMatch(/^produced using Copernicus WorldDEM-30 ©/);
  });
  const { heights, marks } = borodino;
  it('ships the files the manifest describes, byte for byte', () => {
    for (const [k, f] of [['ground', m!.files.ground], ['streams', m!.files.streams]] as const) {
      expect(createHash('sha256').update(readFileSync(join(dir, f))).digest('hex')).toBe(m!.sha256[k]);
    }
    expect(createHash('sha256').update(new Uint8Array(heights)).digest('hex')).toBe(m!.sha256.heights);
    expect(createHash('sha256').update(new Uint8Array(marks)).digest('hex')).toBe(m!.sha256.marks);
  });
  it('names a ground\'s life only where the file is there (the page asks for none otherwise)', () => {
    const all = readGrounds(GROUNDS['war-1812']);
    const named = all.filter((x) => x.files.life);
    expect(named.map((x) => x.battleId)).toEqual(expect.arrayContaining(['moscow', 'petersburg']));
    for (const x of named) expect(readFileSync(join(dir, x.files.life!)).length).toBeGreaterThan(100);
    /* the Senate square stands on the same ground in another year: no summer street of 1812 in its December */
    for (const id of ['senate-1825', 'smolensk', 'paris', 'bastille']) expect(all.find((x) => x.battleId === id)?.files.life).toBeUndefined();
  });
  const g = new Ground(m!, heights, marks);
  it('puts the field centre at the origin, and back', () => {
    const o = g.toLocal(m!.origin.lat, m!.origin.lng);
    expect(Math.hypot(o.x, o.z)).toBeLessThan(1e-6);
    const p = g.toLatLng(1234.5, -2345.6), q = g.toLocal(p.lat, p.lng);
    expect(q.x).toBeCloseTo(1234.5, 6); expect(q.z).toBeCloseTo(-2345.6, 6);
  });
  it('has the land of the mesh, of heightAt and of the grid at every point', () => {
    const geo = g.surface(), pos = geo.getAttribute('position');
    for (const [i, j] of [[0, 0], [10, 7], [g.cols - 1, g.rows - 1], [200, 300], [333, 111]] as const) {
      const k = j * g.cols + i, x = pos.getX(k), z = pos.getZ(k);
      expect(g.heightAt(x, z)).toBeCloseTo(pos.getY(k), 4);
      expect(pos.getY(k)).toBeCloseTo(g.h[k]! - g.curve * (x * x + z * z), 4);
    }
  });
  it('is continuous across the cells and their diagonals', () => {
    for (let s = 0; s < 400; s++) {
      const x = g.x0 + 40 * g.dx + s * 7.3, z = g.z0 + 30 * g.dz + s * 5.1;
      expect(Math.abs(g.heightAt(x + 0.01, z) - g.heightAt(x, z))).toBeLessThan(0.02);
      expect(Math.abs(g.heightAt(x, z + 0.01) - g.heightAt(x, z))).toBeLessThan(0.02);
    }
  });
  it('stands between the heights the manifest gives', () => {
    expect(g.altitude(0, 0)).toBeGreaterThan(m!.heights.min - 0.01);
    expect(g.altitude(0, 0)).toBeLessThan(m!.heights.max + 0.01);
  });
  it('finds the ground under a ray from the eye', () => {
    const down = g.pick(new THREE.Vector3(150, 3000, -220), new THREE.Vector3(0, -1, 0));
    expect(down!.y).toBeCloseTo(g.heightAt(150, -220), 3);
    const slant = new THREE.Vector3(1, -0.2, 0.3).normalize(), from = new THREE.Vector3(-2000, 400, 0);
    const hit = g.pick(from, slant)!;
    expect(Math.abs(hit.y - g.heightAt(hit.x, hit.z))).toBeLessThan(0.05);
    expect(g.pick(new THREE.Vector3(0, 500, 0), new THREE.Vector3(0, 1, 0))).toBeNull();
  });
});

/* The grids of the measured grounds in their grid files (tools/gridfile.py, field3d/gridfile.ts): every ground's heights and marks
   read back to the very bytes the manifest's hashes name (nothing rounded), and every far land reads whole. */
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { readGrounds } from '../src/field3d/ground';
import { isGridFile, readGridFile } from '../src/field3d/gridfile';
import { readFar } from '../src/field3d/horizon';
import { groundOf, relief } from './relief';

const grounds = readGrounds(GROUNDS['war-1812']);

describe.each(grounds.map((m) => [m.battleId, m] as const))('the ground of %s', (_, m) => {
  it('is a grid file whose heights and marks are the manifest\'s, byte for byte', async () => {
    expect(m.files.ground).toMatch(/-ground\.png$/);
    const raw = relief(m.files.ground) as ArrayBuffer;
    expect(isGridFile(raw)).toBe(true);
    const { heights, marks } = await groundOf(m);
    expect(heights.byteLength).toBe(m.grid.rows * m.grid.cols * 2);
    expect(createHash('sha256').update(new Uint8Array(heights)).digest('hex')).toBe(m.sha256.heights);
    expect(createHash('sha256').update(new Uint8Array(marks)).digest('hex')).toBe(m.sha256.marks);
    /* the header says what the file is; a second reading gives the same bytes */
    const again = await readGridFile(raw);
    expect(again.meta.format).toBe('chronoglobe grid v1');
    expect(new Uint8Array(again.layers.get('heights')!.data.buffer)).toEqual(new Uint8Array(heights));
  });

  it('has its far land, both grids whole and point for point as tools/horizon.py made them', async () => {
    const raw = relief(m.files.ground.replace(/-ground\.png$/, '-far.png')) as ArrayBuffer;
    const far = await readFar(raw), head = (await readGridFile(raw)).meta as Record<'near' | 'far', { sha256: string }>;
    expect(far).not.toBeNull();
    for (const name of ['near', 'far'] as const) {
      const g = far![name];
      expect(g.q.length).toBe(g.rows * g.cols);
      expect(g.rows).toBeGreaterThan(50);
      expect(createHash('sha256').update(new Uint8Array(g.q.buffer)).digest('hex'), name).toBe(head[name].sha256);
    }
    expect(far!.notice).toMatch(/Copernicus/);
  });
});

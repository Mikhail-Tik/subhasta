/* S-6: the first night of «The Cherry Orchard» (scene cherry-orchard-1904): the witnesses who disagree both have their say, nobody is put
   there whom no source puts there, the paper leaves its doors free, the people stand clear of the furniture. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { cherryOrchard1904 as scene } from '../src/data/eras/timemachine/cherry-orchard-1904';
import { DRAWING_ROOM, orchardPaperGeometry } from '../src/field3d/room/orchard';
import { throngOf } from '../src/field3d/room/throng';
import { likenessOf } from '../src/field3d/room/likeness';

describe('the evening', () => {
  it('lets both sides speak about the armchair, and calls neither right', () => {
    const c = scene.choice!;
    expect(c.options.map((o) => o.id)).toEqual(['kreslo', 'kriknut', 'molchat']);
    expect(c.options[0]!.reveal.evidence).toBe('mentioned');
    expect(c.options[0]!.reveal.provenance[0]!.sourceId).toBe('izmailov1916');
    for (const o of c.options.slice(1)) expect(o.reveal.provenance[0]!.sourceId).toBe('tikhonov1986');
  });
  it('has no Savva Morozov in it, and says why', () => {
    expect(scene.people!.some((p) => p.id === 'savva')).toBe(false);
    expect(scene.gaps!.some((g) => g.includes('Савву Морозова'))).toBe(true);
  });
  it('has the players’ own faces', () => {
    for (const id of ['chekhov', 'knipper', 'lilina', 'kachalov', 'leonidov', 'gribunin', 'moskvin', 'artem', 'aleksandrov', 'nemirovich', 'stanislavsky', 'gorky']) { expect(scene.people!.some((p) => p.id === id), id).toBe(true); expect(likenessOf(id), id).toBeDefined(); }
  });
});

describe('the stage', () => {
  it('keeps everyone out of the furniture and apart from one another', () => {
    for (const f of scene.people!) {
      const s = scene.spaces.find((x) => x.id === f.space)!;
      for (const [x0, x1, z0, z1] of s.blocks ?? []) expect(f.at[0] > x0 && f.at[0] < x1 && f.at[1] > z0 && f.at[1] < z1, `${f.id} in ${x0},${z0}`).toBe(false);
      for (const g of scene.people!) if (g !== f && g.space === f.space) expect(Math.hypot(g.at[0] - f.at[0], g.at[1] - f.at[1]), `${f.id} ${g.id}`).toBeGreaterThan(0.55);
    }
  });
  it('has leaves on the paper and none across a door', () => {
    const g = orchardPaperGeometry(), p = g.getAttribute('position'), v = new THREE.Vector3();
    let n = 0;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); n++; for (const d of DRAWING_ROOM.doors) expect(v.x > d.x0 && v.x < d.x1 && v.y < d.y1, `${v.x} ${v.y}`).toBe(false); }
    expect(n).toBeGreaterThan(4000);
  });
  it('is played to a full house', () => {
    const { souls } = throngOf(scene);
    expect(souls.filter((s) => s.sit).length).toBeGreaterThan(380);
  });
});

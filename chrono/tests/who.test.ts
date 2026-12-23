/* Who stands under a touch (field3d/room/who.ts; task F-10): the figure of a 1:1 scene a ray from the eye falls on first, at any
   second of the scene's clock — and every figure of every scene has something to say when it is found. */
import { describe, expect, it } from 'vitest';
import type { Figure, RoomScene } from '../src/types/sandbox';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { placeAt } from '../src/field3d/room/gait';
import { figureAt, meets, postOf } from '../src/field3d/room/who';

const note = { text: 'Кто-то.', provenance: [], evidence: 'reconstruction' as const, basis: 'проба' };
const man = (id: string, x: number, z: number, more: Partial<Figure> = {}): Figure => ({ id, space: 'yard', dress: 'peasant-1812' as Figure['dress'], pose: 'stand', at: [x, z], note, ...more });
const unit = (x: number, y: number, z: number) => { const l = Math.hypot(x, y, z); return { x: x / l, y: y / l, z: z / l }; };
const eye = { x: 0, y: 1.7, z: 0 };
const all = (): boolean => true;

describe('a touch on a figure', () => {
  it('finds the one the eye looks at, by its body and not by the air beside it', () => {
    const a = man('a', 0, -5);
    /* at the chest, at the knees, at the head: found; over the head, past the shoulder: not */
    for (const y of [1.3, 0.5, 1.6]) expect(figureAt([a], 0, eye, unit(0, y - 1.7, -5), all)?.figure.id).toBe('a');
    expect(figureAt([a], 0, eye, unit(0, 2.1 - 1.7, -5), all)).toBeNull();
    expect(figureAt([a], 0, eye, unit(0.6, -0.4, -5), all)).toBeNull();
    /* how far: to the near side of the figure, not to its axis */
    expect(figureAt([a], 0, eye, unit(0, -0.4, -5), all)!.distance).toBeCloseTo(Math.hypot(4.64, 0.4 * 4.64 / 5), 2);
  });

  it('of two in a line takes the nearer; one out of reach, behind a wall or not drawn is not found', () => {
    const near = man('near', 0, -4), far = man('far', 0, -9), look = unit(0, -0.3, -5);
    expect(figureAt([far, near], 0, eye, look, all)?.figure.id).toBe('near');
    expect(figureAt([far], 0, eye, look, all)?.figure.id).toBe('far');
    expect(figureAt([far], 0, eye, look, all, undefined, 6)).toBeNull();                 // nine metres off, six of reach
    expect(figureAt([far], 0, eye, look, all, undefined, 16, 7)).toBeNull();              // a wall seven metres off
    expect(figureAt([near, far], 0, eye, look, (f) => f.id !== 'near')?.figure.id).toBe('far');   // the near one is in another room
  });

  it('a seated figure is lower than a standing one, and one seen from above is found by its crown', () => {
    const sitter = man('s', 0, -4, { pose: 'sit', height: 1.7 });
    expect(postOf(sitter, 0).y1).toBeCloseTo(1.7 * 0.78, 6);
    /* a look at where a standing head would be passes over a seated one */
    expect(figureAt([sitter], 0, eye, unit(0, 1.55 - 1.7, -4), all)).toBeNull();
    expect(figureAt([sitter], 0, eye, unit(0, 1.0 - 1.7, -4), all)?.figure.id).toBe('s');
    /* from a flight thirty metres up, looking almost straight down at a man */
    const up = { x: 0.1, y: 30, z: -4.05 }, post = postOf(man('m', 0, -4), 0);
    expect(meets(post, up, unit(-0.002, -1, 0.001))).toBeCloseTo(30 - post.y1, 1);
    /* a slanting look that drifts out of his round before it comes down to his head passes him by */
    expect(meets(post, up, unit(-0.05, -1, 0.02))).toBe(Infinity);
    expect(meets(post, { x: 3, y: 30, z: -4 }, unit(0, -1, 0))).toBe(Infinity);
    expect(meets(post, { x: 0, y: 30, z: -4 }, { x: 0, y: -1, z: 0 })).toBeCloseTo(30 - post.y1, 6);
    /* a figure in water stands lower by its depth */
    expect(postOf(man('w', 0, -4, { depth: 0.4 }), 0).y0).toBeCloseTo(-0.4, 6);
  });

  it('across a square: a figure far off is a target half a degree wide, found within the reach given', () => {
    const far = man('far', 0, -50);
    /* 0.45 m beside his axis at fifty metres: past his shoulder, within a finger's width at that distance */
    expect(figureAt([far], 0, eye, unit(0.45, 1.0 - 1.7, -50), all, undefined, 70)?.figure.id).toBe('far');
    expect(figureAt([far], 0, eye, unit(0.9, 1.0 - 1.7, -50), all, undefined, 70)).toBeNull();
    /* the same miss of 0.45 m at five metres is a miss: near by, a figure is as wide as it is */
    expect(figureAt([man('near', 0, -5)], 0, eye, unit(0.45, 1.0 - 1.7, -5), all, undefined, 70)).toBeNull();
    /* beyond the reach he is not found, however well aimed */
    expect(figureAt([man('away', 0, -80)], 0, eye, unit(0, 1.0 - 1.7, -80), all, undefined, 70)).toBeNull();
    expect(figureAt([far], 0, eye, unit(0, 1.0 - 1.7, -50), all, undefined, 16)).toBeNull();
  });

  it('follows a walker: at each second he is found where he is then, and no longer where he was', () => {
    const walker = man('w', -6, -8, { pose: 'walk', path: [[6, -8]] });
    let moved = 0;
    for (const t of [0, 3, 7, 12, 20]) {
      const p = placeAt(walker, t), at = unit(p.x - eye.x, 1.0 - eye.y, p.z - eye.z);
      expect(figureAt([walker], t, eye, at, all)?.figure.id, `second ${t}`).toBe('w');
      moved = Math.max(moved, Math.hypot(p.x + 6, p.z + 8));
    }
    expect(moved).toBeGreaterThan(2);
    /* where he stood at the start he is no more once he has walked on */
    const then = placeAt(walker, 0), late = [3, 7, 12].find((t) => Math.hypot(placeAt(walker, t).x - then.x, placeAt(walker, t).z - then.z) > 1.5)!;
    expect(figureAt([walker], late, eye, unit(then.x, 1.0 - eye.y, then.z), all)).toBeNull();
  });
});

describe('the people of the scenes', () => {
  it('every figure of every scene has words for its card and a ground for them', async () => {
    let people = 0;
    for (const [id, load] of Object.entries(ROOM_SCENES)) {
      const scene = (await load()) as RoomScene;
      for (const f of scene.people ?? []) {
        people++;
        expect(f.note.text.trim().length, `${id}/${f.id}`).toBeGreaterThan(3);
        expect(['confirmed', 'mentioned', 'reconstruction'], `${id}/${f.id}`).toContain(f.note.evidence);
        /* a figure that no document places has its ground said: what its dress and its place were checked against */
        if (f.note.evidence !== 'confirmed') expect((f.note.basis ?? '').length + f.note.provenance.length, `${id}/${f.id}`).toBeGreaterThan(0);
        for (const p of f.note.provenance) expect(scene.sources.some((s) => s.id === p.sourceId), `${id}/${f.id}: ${p.sourceId}`).toBe(true);
        /* and it can be found at the scene's first second from two metres in front of it */
        const at = placeAt(f, 0), post = postOf(f, 0), from = { x: at.x, y: post.y0 + 1.0, z: at.z + 2 };
        expect(figureAt([f], 0, from, { x: 0, y: 0, z: -1 }, all)?.figure.id, `${id}/${f.id}`).toBe(f.id);
      }
    }
    expect(people).toBeGreaterThan(100);
  });
});

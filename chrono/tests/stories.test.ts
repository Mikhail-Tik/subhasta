/* BOARD H-25 — small stories that go on by themselves: everyone comes in time, nobody walks through a wall or a person, the round closes. */
import { describe, expect, it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { checkScene } from '../src/core/sandbox';
import { ROOM_SCENES, TALES } from '../src/data/eras/timemachine';
import { inScene } from '../src/field3d/room/people';
import { beatAt, gaitAt, lateOf, placeAt, shownAt } from '../src/field3d/room/gait';
import { doingAt } from '../src/field3d/room/heed';

const STORIES = Object.fromEntries(await Promise.all(Object.entries(TALES).map(async ([id, read]) => [id, (await read()).STORIES[id]!] as const)));
const scenes = await Promise.all(Object.keys(STORIES).map(async (id) => (await ROOM_SCENES[id]!())));

describe.each(scenes.map((s) => [s.id, s] as const))('the stories of %s', (id, scene) => {
  const people = scene.people!, all = inScene(id, people), played = all.filter((f) => f.part), tales = STORIES[id]!;
  it('keeps the schema, and every source is one of the scene', () => {
    expect(checkScene(scene, 'draft').filter((e) => /part|does/.test(JSON.stringify(e)))).toEqual([]);
    const known = new Set(scene.sources.map((s) => s.id));
    for (const f of people.filter((q) => q.part)) for (const n of [f.note, f.part!.tells, ...f.does!.map((d) => d.note)]) {
      for (const p of n.provenance) expect(known.has(p.sourceId), `${f.id} ${p.sourceId}`).toBe(true);
      if (n.evidence !== 'confirmed') expect('basis' in n && n.basis, `${f.id}: ${n.text}`).toBeTruthy();
    }
  });
  it('has two or three of them, and nobody loses a doing they had', () => {
    expect(tales.stories.length).toBeGreaterThanOrEqual(2);
    for (const s of tales.stories) expect(played.filter((f) => f.part!.story === s.id)).toHaveLength(Object.keys(s.cast).length);
  });
  it('everyone is in time and comes home; the doing of a beat goes on when they are there', () => {
    for (const f of played) {
      expect(lateOf(f), `${f.id} is late`).toBeLessThan(0.01);
      const R = f.part!.round, a = placeAt(f, 0), b = placeAt(f, R - 1e-4);
      /* 2.33: the round of one who is out at its end is closed out of sight; the two seconds agree about it */
      expect(shownAt(f, 0) > 0, f.id).toBe(shownAt(f, R - 1e-4) > 0);
      expect(Math.hypot(a.x - b.x, a.z - b.z), f.id).toBeLessThan(0.02);
      expect(Math.abs(Math.sin((a.heading - b.heading) / 2)), f.id).toBeLessThan(0.02);
      const did = new Set<number>();
      for (let t = 0; t < R; t += 0.25) { const n = beatAt(f, t); if (n && n.since > 2 && n.left > 2) did.add(n.does); if (n) expect(doingAt(f, t)).toBe(f.does![n.does]); }
      for (const q of f.part!.beats) if (q.does !== undefined) expect(did.has(q.does), `${f.id}: ${f.does![q.does]!.note.text}`).toBe(true);
    }
  });
  it('a foot never slides or jumps, and a body turns no faster than a body does', () => {
    for (const f of played) for (let t = 0, was = gaitAt(f, 0, null); t < f.part!.round * 2; t += 1 / 30) {
      const now = gaitAt(f, t, null);
      /* 2.33: one who has gone out of the door is not seen: the way is theirs again from where they come in, and they come in and go out little by little */
      if (shownAt(f, t) <= 0 || shownAt(f, t - 1 / 30) <= 0) { expect(shownAt(f, t), `${f.id} pops ${t}`).toBeLessThan(0.12); expect(shownAt(f, t - 1 / 30), `${f.id} pops ${t}`).toBeLessThan(0.12); was = now; continue; }
      expect(Math.hypot(now.x - was.x, now.z - was.z), `${f.id} ${t}`).toBeLessThan(0.08);
      for (const k of [0, 1] as const) { expect(Math.hypot(now.feet[k].x - was.feet[k].x, now.feet[k].z - was.feet[k].z), `${f.id} foot ${t}`).toBeLessThan(0.2); if (was.feet[k].planted && now.feet[k].planted) expect(Math.hypot(now.feet[k].x - was.feet[k].x, now.feet[k].z - was.feet[k].z), `${f.id} slides ${t}`).toBeLessThan(0.02); }
      was = now;
    }
  });
  it('nobody goes through a wall, a table or another person', () => {
    const hits: string[] = [], tracks: Record<string, [number, number][]> = {};
    const goers = new Set(all.filter((f) => f.path?.length).map((f) => f.id));
    for (const s of tales.stories) for (let t = 0; t < s.round; t += 0.2) {
      const cast = played.filter((f) => f.part!.story === s.id), at = new Map(all.map((f) => [f.id, placeAt(f, t)]));
      for (const f of cast) {
        const p = at.get(f.id)!, walls = scene.spaces.find((q) => q.id === f.space)!.blocks ?? [];
        (tracks[f.id] ??= []).push([p.x, p.z]);
        if (p.walking > 0.02) for (const [x0, x1, z0, z1] of walls) if (p.x > x0 - 0.15 && p.x < x1 + 0.15 && p.z > z0 - 0.15 && p.z < z1 + 0.15) hits.push(`${f.id} in a wall at ${t.toFixed(1)} (${p.x.toFixed(2)}, ${p.z.toFixed(2)})`);
        /* a fence is six metres of poles along its own way */
        for (const c of scene.clutter ?? []) if (c.kind === 'fence') for (const [x, z, turn = 0] of c.at) {
          const a = (turn * Math.PI) / 180, dx = p.x - x, dz = p.z - z, along = dx * Math.cos(a) - dz * Math.sin(a), off = dx * Math.sin(a) + dz * Math.cos(a);
          if (Math.abs(along) < 3.2 && Math.abs(off) < 0.22) hits.push(`${f.id} in a fence at ${t.toFixed(1)}`);
        }
        for (const g of all) if (g !== f && g.space === f.space && !goers.has(g.id) && (!g.part || g.part.story === s.id)) {
          const q = at.get(g.id)!, far = Math.hypot(p.x - q.x, p.z - q.z);
          if (p.walking > 0.02 && far < 0.48) hits.push(`${f.id} and ${g.id} ${far.toFixed(2)} at ${t.toFixed(1)}`);
        }
      }
    }
    /* the stories have rounds of their own, so their ways must not touch at any second of either */
    for (const a of played) for (const b of played) if (a.id < b.id && a.space === b.space && a.part!.story !== b.part!.story) {
      const near = Math.min(...tracks[a.id]!.map(([x, z]) => Math.min(...tracks[b.id]!.map(([u, v]) => Math.hypot(x - u, z - v)))));
      if (near < 0.48) hits.push(`${a.id} and ${b.id} may meet: ${near.toFixed(2)}`);
    }
    if (process.env.TRACKS) writeFileSync(`/tmp/tracks-${id}.json`, JSON.stringify(tracks));
    expect([...new Set(hits.map((h) => h))].slice(0, 12)).toEqual([]);
  });
});

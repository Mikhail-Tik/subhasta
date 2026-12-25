import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import * as FILI from '../src/data/eras/timemachine/fili-1812';
import { doingAt } from '../src/field3d/room/heed';
import type { RoomScene } from '../src/types/sandbox';
import { buildPeople, looksOf } from '../src/field3d/room/people';
import { NECK, regards } from '../src/field3d/room/regard';
import type { Figure } from '../src/types/sandbox';

/* L-42: the people of a 1:1 scene are unlike each other, sit with their hands at rest and look at the one who speaks */
const man = (id: string, over: Partial<Figure>): Figure => ({ id, space: 'a', dress: 'general-1812', pose: 'stand', at: [0, 0], turn: 0, ...over } as Figure);
const council = async (): Promise<Figure[]> => ((await ROOM_SCENES['fili-1812']!()).people ?? []).filter((f) => f.space === 'izba');

describe('the council at Fili', () => {
  it('has no two of one look, and the elders are the grey ones', async () => {
    const all = await council(), looks = new Map(all.map((f) => [f.id, looksOf(f)!]));
    expect(new Set([...looks.values()].map((l) => l.hair)).size).toBe(all.length);
    const g = (id: string): number => looks.get(id)!.grey;
    for (const old of ['kutuzov', 'bennigsen', 'dokhturov']) for (const young of ['ermolov', 'toll', 'raevsky']) expect(g(old), `${old}, ${young}`).toBeGreaterThan(g(young) + 0.3);
    /* the same in every scene: from the name alone */
    expect(looksOf(man('kutuzov', { at: [5, 5], pose: 'talk' }))).toEqual(looks.get('kutuzov'));
  });

  it('listens to Bennigsen: most of the time a head is turned to him, as far as a neck lets it', async () => {
    /* the scene as its file has it: Bennigsen has the floor and nobody else (H-46 gives the council its turns, below) */
    const all = ((Object.values(FILI).find((v) => (v as RoomScene).id === 'fili-1812') as RoomScene).people ?? []).filter((f) => f.space === 'izba'), look = regards(all, 0.345), him = all.find((f) => f.id === 'bennigsen')!;
    for (const [i, f] of all.entries()) {
      if (f.pose !== 'sit' && f.pose !== 'stand') continue;
      let held = 0, right = 0;
      for (let t = 0; t < 120; t += 0.25) {
        const r = look(i, t); expect(Math.abs(r.yaw)).toBeLessThanOrEqual(NECK);
        if (r.hold < 0.95) continue;
        held++;
        const h = ((f.turn ?? 0) * Math.PI) / 180 + r.yaw, dx = him.at[0] - f.at[0], dz = him.at[1] - f.at[1];
        if ((-Math.sin(h) * dx - Math.cos(h) * dz) / Math.hypot(dx, dz) > (Math.abs(r.yaw) === NECK ? 0.6 : 0.99)) right++;
      }
      expect(held / 480, f.id).toBeGreaterThan(0.5); expect(held / 480, f.id).toBeLessThan(0.95); expect(right, f.id).toBe(held);
    }
  });

  it('takes its turns: one speaks at a time, the others are turned to him within three seconds (H-46)', async () => {
    const all = await council(), round = all.find((f) => f.id === 'kutuzov')!.part!.round, spoke = new Set<string>();
    let since = 0, was = '';
    for (let t = 0.5; t < round; t += 0.5) {
      const now = all.map((f) => ({ f, d: doingAt(f, t) })), voices = now.filter((q) => q.d?.says);
      expect(voices.length, `${t}`).toBeLessThanOrEqual(1);
      const who = voices[0]?.f.id ?? ''; if (who !== was) { was = who; since = t; }
      if (!who) continue; spoke.add(who);
      if (t - since > 3 && t < 130) for (const q of now) if (q.f.id !== who && q.d?.act === 'listen' && q.f.id !== 'toll') expect(q.d.with, `${q.f.id} at ${t}`).toBe(who);
    }
    expect([...spoke].sort()).toEqual(['barclay', 'bennigsen', 'kutuzov', 'ostermann', 'raevsky']);
  });

  it('no two neighbours on the bench sit alike', async () => {
    const all = await council(), p = buildPeople(all)!, shader = { uniforms: {} as Record<string, { value: { x: number }[] }>, vertexShader: '', fragmentShader: '' };
    (p.mesh.material as unknown as { onBeforeCompile(s: unknown): void }).onBeforeCompile(shader); p.update(0, 'izba', new Set());
    const ways = all.map((f, i) => (f.pose === 'sit' ? shader.uniforms.uMove!.value[i]!.x : -1)).filter((x) => x >= 0); p.dispose();
    expect(ways.length).toBe(7); for (let i = 1; i < ways.length; i++) expect(ways[i]).not.toBe(ways[i - 1]);
  });

  it('Bennigsen speaks to Kutuzov', async () => {
    const all = await council(), i = all.findIndex((f) => f.id === 'bennigsen'), [f, to] = [all[i]!, all.find((q) => q.id === 'kutuzov')!];
    const h = ((f.turn ?? 0) * Math.PI) / 180 + regards(all, 0.345)(i, 3).yaw;
    expect(-Math.sin(h) * (to.at[0] - f.at[0]) - Math.cos(h) * (to.at[1] - f.at[1])).toBeGreaterThan(0.99 * Math.hypot(to.at[0] - f.at[0], to.at[1] - f.at[1]));
  });
});

describe('who looks at whom', () => {
  it('a speaker passes from one listener to the next, smoothly and the same at every seeking', () => {
    const list = [man('speaker', { pose: 'talk' }), ...[-2, -0.7, 0.8, 2.2].map((x, k) => man(`l${k}`, { at: [x, -2.5], turn: 180 }))];
    const look = regards(list, 0.345), again = regards(list, 0.345), seen = new Set<string>();
    let last = look(0, 0).yaw, most = 0;
    for (let k = 0; k < 2700; k++) { const y = look(0, k / 30).yaw; most = Math.max(most, Math.abs(y - last)); last = y; if (k % 90 === 0) seen.add(y.toFixed(2)); }
    expect(seen.size).toBeGreaterThan(3); expect(most).toBeLessThan(0.12);
    expect(look(0, 41.7)).toEqual(again(0, 41.7));
  });
  it('two in talk look at each other; one under arms, one who walks and one who hears nobody keep their own eyes', () => {
    const list = [man('a', { pose: 'talk' }), man('b', { pose: 'talk', at: [0, -1.2], turn: 90 }), man('c', { at: [1, -0.5], turn: 90 }), man('d', { at: [2, -2], path: [[2, -2], [6, -2]], pose: 'walk' }), man('e', { at: [40, 0] })];
    const look = regards(list, 0.345, (f) => f.id === 'c');
    let a = 0, b = 0;
    for (let t = 0; t < 60; t += 0.5) { a = Math.max(a, look(0, t).hold); b = Math.max(b, look(1, t).hold); for (const i of [2, 3, 4]) expect(look(i, t).hold).toBe(0); }
    expect(a).toBe(1); expect(b).toBe(1);
    expect(Math.abs(look(0, 5).yaw)).toBeLessThan(0.01); expect(look(1, 5).yaw).toBeCloseTo(Math.PI / 2 > NECK ? NECK : Math.PI / 2, 5);
  });
  it('one who sits looks up to one who stands', () => {
    const look = regards([man('low', { pose: 'sit' }), man('high', { pose: 'talk', at: [0, -2] })], 0.345);
    expect(look(0, 3).pitch).toBeGreaterThan(0.1);
  });
});

/* BOARD H-25 — what is heard in passing: only the record's own words, near by and before the eyes, one at a time. */
import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { calledAs, createOverheard, type Heard } from '../src/field3d/room/overheard';
import { inScene } from '../src/field3d/room/people';

const scene = await ROOM_SCENES['tarutino-1812']!(), list = inScene(scene.id, scene.people!), street = new Set(['street', 'bivouac']);
const by = (x: number, z: number, tx: number, tz: number) => { const d = Math.hypot(tx - x, tz - z); return { x, z, fx: (tx - x) / d, fz: (tz - z) / d, space: 'street', open: street }; };

describe('what is overheard in Tarutino', () => {
  it('tells once what goes on, then gives the words of the source to the one who says them', () => {
    const hear = createOverheard(list), got: Heard[] = [];
    for (let t = 0; t < 184; t += 0.25) { const h = hear(by(3.4, 15.8, 4.4, 12.2), t); if (h && got[got.length - 1]?.text !== h.text) got.push(h); }
    expect(got.filter((h) => h.kind === 'story').map((h) => h.text)).toEqual([scene.people!.find((f) => f.id === 'kutuzov')!.part!.tells.text]);
    const words = got.filter((h) => h.kind === 'words');
    expect(words.map((h) => h.text).join(' ')).toMatch(/Требуйте, Светлейший Князь.*тысячи препон/s);
    const said = new Set(scene.people!.flatMap((f) => (f.does ?? []).map((d) => d.says)));
    for (const h of words) expect(said.has(h.text)).toBe(true);
    expect(words.find((h) => h.text.includes('препон'))!.who).toMatch(/Кутузов/);
  });
  it('says nothing far off, behind the back or in flight, and is the same for the same visit', () => {
    const hear = createOverheard(list);
    for (let t = 0; t < 92; t += 0.5) { expect(hear(by(-12, 45, -14, 60), t)).toBeNull(); expect(hear(null, t)).toBeNull(); }
    const a = createOverheard(list), b = createOverheard(list);
    for (let t = 0; t < 92; t += 0.5) expect(a(by(3.4, 15.8, 4.4, 12.2), t)).toEqual(b(by(3.4, 15.8, 4.4, 12.2), t));
  });
  it('calls everyone who speaks by a short name', async () => {
    for (const load of Object.values(ROOM_SCENES)) for (const f of inScene('x', (await load()).people ?? [])) if (f.does?.some((d) => d.says)) { const n = calledAs(f); expect(n.length, f.id).toBeGreaterThan(2); expect(n.length, n).toBeLessThan(48); if (process.env.SHOW) console.log(f.id, '|', n); }
  });
});

/* The doings of the research records on the figures of the scenes (core/doings.ts, tools/gen_doings.py, board R-13 → H-2). */
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkScene } from '../src/core/sandbox';
import { thingOf, withDoings, type DoingRow } from '../src/core/doings';
import rows from '../src/data/doings/people.generated.json';
import { ROOM_SCENES } from '../src/data/eras/timemachine';

const all = rows as unknown as Record<string, DoingRow[]>;

describe('the doings of the records', () => {
  it('are the records as they stand', () => { expect(String(execFileSync('python3', [join(__dirname, '..', '..', 'tools', 'gen_doings.py'), '--check']))).toContain('up to date'); });
  it('reach their figures, each with the source of its scene, and the scene stands its checks', async () => {
    for (const [id, list] of Object.entries(all)) {
      const scene = await ROOM_SCENES[id]!(), ids = new Set(scene.people!.map((f) => f.id)), known = new Set(scene.sources.map((s) => s.id));
      for (const r of list) { expect(known.has(r.source.sourceId), `${id}: ${r.source.sourceId}`).toBe(true); for (const w of r.who) expect(ids.has(w), `${id}: ${w}`).toBe(true); }
      const busy = scene.people!.filter((f) => f.does);
      /* those of the record are busy; a figure may have its doings in the scene's own file besides (H-8, the tavern on the Sennaya) */
      const at = new Set(busy.map((f) => f.id));
      expect(list.flatMap((r) => r.who).filter((w) => !at.has(w)), id).toEqual([]);
      expect(checkScene(scene, 'draft').filter((e) => JSON.stringify(e).includes('.does.')), id).toEqual([]);
      /* a guess says that it is one, and on what it stands */
      for (const f of busy) for (const d of f.does!) if (d.note.evidence !== 'confirmed') expect(d.note.basis, `${id} ${f.id}`).toBeTruthy();
    }
  });
  it('the words in the record give the thing in the hand, and hands without their thing do not hold the air', () => {
    expect(thingOf({ act: 'smoke', holds: 'самокрутка' })).toBe('cigarette'); expect(thingOf({ act: 'play', holds: 'гармоника' })).toBe('accordion'); expect(thingOf({ act: 'hold', holds: 'veer' })).toBeUndefined();
  });
  it('a listener’s row does not put the speaker’s words into the listener’s mouth; a figure’s own doings stay', async () => {
    const z = await ROOM_SCENES['zurich-1917']!();
    expect(z.people!.find((f) => f.id === 'lenin')!.does!.every((d) => !d.says)).toBe(true);
    const own = { ...z, people: z.people!.map((f) => ({ ...f, does: [{ act: 'smoke' as const, note: f.note }] })) };
    expect(withDoings(own, all['zurich-1917']).people!.every((f) => f.does!.length === 1 && f.does![0]!.act === 'smoke')).toBe(true);
  });
});

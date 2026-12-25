/* H-47: whoever can be seen is drawn. The engine draws the people of the space one stands in and of those it `sees`; a theatre's stage was empty from the hall because nobody had written it down.
   The table is made by the rays of field3d/room/looks.ts: `SEES=write npx vitest run sees` after a scene's walls or people have changed. */
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { SEES } from '../src/data/eras/timemachine/sees.generated';
import { seesOf } from '../src/field3d/room/looks';

describe('whoever can be seen is drawn (H-47)', () => {
  const made: Record<string, Record<string, string[]>> = {};
  for (const [id, load] of Object.entries(ROOM_SCENES)) it(id, async () => {
    const s = await load(), table = SEES[id] ?? {};
    /* the scene as its file has it, without the table */
    const bare = { ...s, spaces: s.spaces.map((q) => ({ ...q, sees: q.sees?.filter((x) => !table[q.id]?.includes(x)) })) };
    const now = seesOf(bare); if (Object.keys(now).length) made[id] = now;
    if (process.env.SEES === 'write') return;
    for (const [from, l] of Object.entries(now)) for (const to of l) expect(s.spaces.find((q) => q.id === from)!.sees ?? [], `${id}: из «${from}» видно людей в «${to}» — SEES=write npx vitest run sees`).toContain(to);
  }, 60000);
  it('is written down', () => {
    if (process.env.SEES === 'write') writeFileSync('src/data/eras/timemachine/sees.generated.ts', `/* made by tests/sees.test.ts (SEES=write): from each space, the spaces whose people are seen (H-47) */\nexport const SEES: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> = ${JSON.stringify(made, null, 1).replace(/\[\s+/g, '[').replace(/\s+\]/g, ']').replace(/",\s+"/g, '", "')};\n`);
    expect(Object.keys(process.env.SEES === 'write' ? made : SEES).length).toBeGreaterThan(20);
  });
});

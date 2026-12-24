import { it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { likenessOf } from '../src/field3d/room/likeness';
it('dump', async () => {
  const rows: string[] = [];
  for (const [id, load] of Object.entries(ROOM_SCENES)) {
    const s = await load();
    for (const f of s.people ?? []) rows.push([id, s.year, f.id, f.dress, likenessOf(f.id) ? 'L' : '-', JSON.stringify(f.note ?? '').slice(0, 90).replace(/\s+/g, ' ')].join('\t'));
  }
  writeFileSync('/tmp/audit-room.tsv', rows.join('\n'));
});

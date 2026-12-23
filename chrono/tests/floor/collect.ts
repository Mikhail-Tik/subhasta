/* What the guard counts (tests/no-removal.test.ts): the things one can take, press or find, scene by scene. */
import { ROOM_SCENES } from '../../src/data/eras/timemachine';
import { era1812 } from '../../src/data/eras/1812';
import type { SynchronyCartridge } from '../../src/types/chronoglobe';
import finds from '../../src/data/eras/1812/finds.generated.json';
import { loadEra } from '../../src/core/load';
import { spotsOf } from '../../src/globe/spots';

export interface Floor {
  /** each 1:1 scene: the ids of its things to take up, and the counts of the rest one can meet there */
  rooms: Record<string, { items: string[]; eggs: number; people: number; clutter: number; sametime: number }>;
  /** the cartridge of 1812: the arms on the shelf by id; scenes, finds, voices and chronicle by count */
  era1812: { equipment: string[]; spots: number; uniforms: number; beats: number; finds: number; synchrony: number; chronicle: number; people: number; battles: number };
}

export async function collect(): Promise<Floor> {
  const rooms: Floor['rooms'] = {};
  for (const [id, load] of Object.entries(ROOM_SCENES)) {
    const s = await load();
    rooms[id] = { items: s.items.map((i) => i.id).sort(), eggs: s.eggs.length, people: s.people?.length ?? 0, clutter: s.clutter?.length ?? 0, sametime: s.sametime.length };
  }
  const e = era1812 as unknown as SynchronyCartridge & Record<string, unknown[] | undefined>;
  const n = (k: string): number => (Array.isArray(e[k]) ? e[k]!.length : 0);
  return {
    rooms,
    era1812: {
      equipment: (e.equipment ?? []).map((x) => (x as { id: string }).id).sort(),
      spots: spotsOf(loadEra(era1812)).length, uniforms: n('uniforms'), beats: e.chapters.reduce((a, c) => a + c.narrativeBeats.length, 0), finds: (finds as { finds: unknown[] }).finds.length,
      synchrony: e.synchrony.length, chronicle: n('chronicle'), people: n('people'), battles: n('battles'),
    },
  };
}

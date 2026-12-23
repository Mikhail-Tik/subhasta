/* A picture of the epoch for every scene of the chapters of 1812 (BOARD N-6; data/research/v77/scene_pics_1812.json, written into
   docs/img/relief/field/pictures-war-1812.json by tools/wire_pics_1812.py): every scene of «Неман» … «Березина» has at least one picture,
   marked with its scene and opening the chapter's «Картины» in the order of the scenes; two neighbouring scenes never open on the same
   picture; each file lies beside the page, and the rights line is the institution's own, as for every museum picture. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { picturesOf, sane } from '../src/core/pictures';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import { RELIEF } from './relief';

const path = join(RELIEF, 'field/pictures-war-1812.json');
const raw: unknown = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
const file = sane(raw);
const CORE = ['neman', 'smolensk', 'borodino', 'moscow', 'tarutino', 'maloyaroslavets', 'berezina'];
const keyOf = (ch: string, b: { date?: { start: string; time?: string } }): string => `${ch}@${b.date!.start}${b.date!.time ? `T${b.date!.time}` : ''}`;

describe.runIf(!!raw)('a picture of the epoch for every scene of 1812', () => {
  const chapters = loadEra(era1812).chapters.filter((c) => CORE.includes(c.id));

  it('the seven chapters are all there', () => { expect(chapters.map((c) => c.id).sort()).toEqual([...CORE].sort()); });

  it('every scene has its picture, marked with the scene, and the file lies beside the page', () => {
    for (const c of chapters) {
      const list = picturesOf(file, c.id);
      for (const b of c.narrativeBeats) {
        const own = list.filter((p) => p.beat === keyOf(c.id, b));
        expect(own.length, `${c.id}: ${b.what}`).toBeGreaterThan(0);
        expect(own[0]!.event).toBe(`Сцена: ${b.what}`);
        for (const p of own) expect(existsSync(join(RELIEF, p.src)), p.src).toBe(true);
      }
    }
  });

  it('a chapter\'s «Картины» open with its scenes\' pictures, in the order of the scenes', () => {
    for (const c of chapters) {
      const list = picturesOf(file, c.id), order = c.narrativeBeats.map((b) => keyOf(c.id, b));
      const marks = list.filter((p) => p.beat && order.includes(p.beat)).map((p) => order.indexOf(p.beat!));
      expect(marks, c.id).toEqual([...marks].sort((a, b) => a - b));
      const firstOther = list.findIndex((p) => !(p.beat && order.includes(p.beat)));
      expect(firstOther === -1 || firstOther === marks.length, c.id).toBe(true);
    }
  });

  it('two neighbouring scenes never open on the same picture', () => {
    for (const c of chapters) {
      const list = picturesOf(file, c.id);
      const lead = c.narrativeBeats.map((b) => list.find((p) => p.beat === keyOf(c.id, b))!.key);
      for (let i = 1; i < lead.length; i++) expect(lead[i], `${c.id}: ${c.narrativeBeats[i]!.what}`).not.toBe(lead[i - 1]);
    }
  });
});

/* BOARD N-39: the prologue and the epilogue (1789–1811, 1813–1815) get a picture of their own for every scene too, by the same rules;
   only the scenes named in WITHOUT have none yet (no open-collection picture of them was found). A new scene there, or a scene
   that loses its picture, makes this fail. */
const FRAME = ['roots', 'austerlitz', 'tilsit', 'finland', 'eve', 'campaign-1813', 'leipzig', 'paris', 'vienna'];
const WITHOUT: string[] = [];   // since N-42 every scene of the frame has its own picture («Штурм Корфу», «Записка Карамзина» were the last)

describe.runIf(!!raw)('a picture of the epoch for every scene of the prologue and the epilogue (N-39)', () => {
  const chapters = loadEra(era1812).chapters.filter((c) => FRAME.includes(c.id));

  it('the nine chapters are all there', () => { expect(chapters.map((c) => c.id).sort()).toEqual([...FRAME].sort()); });

  it('every scene but the named ones has its picture, marked with the scene, and the file lies beside the page', () => {
    for (const c of chapters) {
      const list = picturesOf(file, c.id);
      for (const b of c.narrativeBeats) {
        const id = keyOf(c.id, b), own = list.filter((p) => p.beat === id);
        if (WITHOUT.includes(id)) { expect(own, `${id} is named as without a picture`).toEqual([]); continue; }
        expect(own.length, `${c.id}: ${b.what}`).toBeGreaterThan(0);
        expect(own[0]!.event).toBe(`Сцена: ${b.what}`);
        for (const p of own) expect(existsSync(join(RELIEF, p.src)), p.src).toBe(true);
      }
    }
  });

  it('a chapter\'s «Картины» open with its scenes\' pictures, in the order of the scenes', () => {
    for (const c of chapters) {
      const list = picturesOf(file, c.id), order = c.narrativeBeats.map((b) => keyOf(c.id, b));
      const marks = list.filter((p) => p.beat && order.includes(p.beat)).map((p) => order.indexOf(p.beat!));
      expect(marks, c.id).toEqual([...marks].sort((a, b) => a - b));
      const firstOther = list.findIndex((p) => !(p.beat && order.includes(p.beat)));
      expect(firstOther === -1 || firstOther === marks.length, c.id).toBe(true);
    }
  });

  it('two neighbouring scenes never open on the same picture', () => {
    for (const c of chapters) {
      const list = picturesOf(file, c.id);
      const lead = c.narrativeBeats.map((b) => list.find((p) => p.beat === keyOf(c.id, b))?.key);
      for (let i = 1; i < lead.length; i++) if (lead[i] && lead[i - 1]) expect(lead[i], `${c.id}: ${c.narrativeBeats[i]!.what}`).not.toBe(lead[i - 1]);
    }
  });
});

/* The questions of a battlefield: «найди на поле» from the features' own points, «чьими глазами» from the line of sight over
   the measured relief. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { type See, eyesPausesOf, fieldPausesOf } from '../src/core/fieldpauses';
import { loadEra } from '../src/core/load';
import { judgeTouch, pausesOf } from '../src/core/pauses';
import { era1812 } from '../src/data/eras/1812';
import { GROUNDS } from '../src/data/eras';
import { Ground, groundBytes, readGrounds } from '../src/field3d/ground';
import { sight, where } from '../src/field3d/sight';

const ix = loadEra(era1812);
const [m] = readGrounds(GROUNDS['war-1812']);
const { heights, marks } = groundBytes(JSON.parse(new TextDecoder().decode(readFileSync(join(__dirname, '..', '..', 'docs', 'img', 'relief', m!.files.ground)))) as unknown);
const g = new Ground(m!, heights, marks);
const see: See = (eye, target) => {
  const a = g.toLocal(eye.lat, eye.lng), b = g.toLocal(target.lat, target.lng);
  if (!g.contains(a.x, a.z) || !g.contains(b.x, b.z)) return null;
  const s = sight(g, null, a.x, a.z, eye.above, b.x, b.z, target.above);
  return { visible: s.visible, blocker: s.blocker, where: where(s), hiddenAt: `${Math.round(s.at / 10) * 10} м` };
};

describe('questions of a battlefield', () => {
  it('asks to find the field\'s own features, each from its record, the same every time', () => {
    const list = fieldPausesOf(ix, 'borodino');
    expect(list.length).toBeGreaterThanOrEqual(4);
    expect(fieldPausesOf(ix, 'borodino').map((p) => p.id)).toEqual(list.map((p) => p.id));
    const b = ix.battles.get('borodino')!;
    for (const p of list) {
      expect(p.kind).toBe('on-the-field'); expect(p.field).toBe('borodino');
      if (p.quiz.type !== 'geo-sniper') throw new Error('not a place question');
      const f = b.features.find((x) => `field-borodino-${x.id}` === p.id)!;
      expect(p.quiz.targetCoord).toEqual({ lat: f.point!.lat, lng: f.point!.lng });
      expect(p.answer.provenance[0]).toEqual(f.provenance);
      expect(judgeTouch(p.quiz, f.point!).right).toBe(true);
      expect(judgeTouch(p.quiz, { lat: f.point!.lat + 0.02, lng: f.point!.lng }).right).toBe(false);
    }
    expect(fieldPausesOf(ix, 'nowhere')).toEqual([]);
  });

  it('asks whose eyes saw what, by the line of sight over the measured relief', () => {
    const list = eyesPausesOf(ix, 'borodino', see);
    expect(list.length).toBeGreaterThanOrEqual(1);
    const b = ix.battles.get('borodino')!;
    for (const p of list) {
      if (!('options' in p.quiz)) throw new Error('no options');
      expect(p.quiz.options.filter((o) => o.isCorrect).length).toBe(1);
      const i = Number(p.id.split('-').pop()), h = b.hq[i]!;
      const hidden = /закрывает рельеф/.test(p.quiz.question);
      for (const o of p.quiz.options) {
        const f = b.features.find((x) => x.name === o.text)!;
        const s = see({ lat: h.coord.lat, lng: h.coord.lng, above: 1.7 }, { lat: f.point!.lat, lng: f.point!.lng, above: 3 })!;
        /* the right answer is the one the relief treats differently from the rest */
        expect(s.visible, `${p.id}: ${o.text}`).toBe(hidden ? !o.isCorrect : o.isCorrect);
      }
      expect(p.answer.text).toMatch(/Леса не учтены/);
      expect(p.answer.provenance[0]).toEqual(h.provenance);
    }
    expect(eyesPausesOf(ix, 'borodino', see).map((p) => p.quiz)).toEqual(list.map((p) => p.quiz));
  });

  it('brings the cartridge\'s questions to forty and more, of seven kinds', () => {
    const all = [...pausesOf(ix), ...[...ix.battles.keys()].flatMap((id) => fieldPausesOf(ix, id)), ...eyesPausesOf(ix, 'borodino', see)];
    expect(all.length).toBeGreaterThanOrEqual(40);
    expect(new Set(all.map((p) => p.kind)).size).toBe(7);
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    console.log(`questions: ${all.length} — ` + [...new Set(all.map((p) => p.kind))].map((k) => `${k} ${all.filter((p) => p.kind === k).length}`).join(', '));
    for (const p of eyesPausesOf(ix, 'borodino', see)) console.log(p.quiz.question, '\n  →', p.answer.text);
  });
});

/* «Как смотреть» (ui/contents.ts) is built from the shared table of keys (field3d/shared/keys.ts): the same words as a scene's
   «Управление» and the pilot's guide, and no keys of its own (board task A-6). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { howTo } from '../src/ui/contents';
import { controlsOf } from '../src/field3d/shared/keys';

const src = readFileSync(join(__dirname, '..', 'src', 'ui', 'contents.ts'), 'utf8');
/* the rows that are buttons, not keys: the camera's chip on the globe and the field's «Только поле» */
const BUTTONS = new Set(['Камера', 'Только поле']);

describe('«Как смотреть»', () => {
  for (const coarse of [false, true]) {
    it(`on the globe: the table's rows (${coarse ? 'finger' : 'keyboard'})`, () => {
      const rows = howTo('globe', coarse).filter(([what]) => !BUTTONS.has(what));
      expect(rows).toEqual(controlsOf('globe', coarse));
    });
    it(`at 1:1: a field's rows, then what only a scene has (${coarse ? 'finger' : 'keyboard'})`, () => {
      const rows = howTo('ground', coarse).filter(([what]) => !BUTTONS.has(what));
      const field = controlsOf('field', coarse);
      expect(rows.slice(0, field.length)).toEqual(field);
      for (const [what, how] of rows.slice(field.length)) {
        expect(how.startsWith('в сценах 1:1 — ')).toBe(true);
        expect(controlsOf('scene', coarse)).toContainEqual([what, how.slice('в сценах 1:1 — '.length)]);
      }
      expect(rows.map(([what]) => what)).toContain('Взять в руки');
    });
  }
  it('a finger is not told to press a key', () => {
    for (const [, how] of howTo('ground', true).concat(howTo('globe', true))) expect(how).not.toMatch(/[A-Za-z]|пробел/);
  });
  it('the page keeps no words of its own about keys', () => {
    expect(src).toContain("controlsOf('globe'");
    expect(src).not.toMatch(/W и S|Ctrl \+ колесо|Esc — закрыть|PageUp/);
  });
});

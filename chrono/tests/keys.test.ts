/* The one table of keys and gestures (field3d/shared/keys.ts; task F-7): no key changes its meaning between a field, the Paris
   pilot and a 1:1 scene, every key the engines take is in the table, and the hints are built from it. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EYE_CODES } from '../src/field3d/shared/eye';
import { CONTROLS, controlsOf, meaning, say, stancesOf, type Place, type Stance } from '../src/field3d/shared/keys';

const PLACES: Place[] = ['globe', 'field', 'pilot', 'scene'], AT_1TO1: Place[] = ['field', 'pilot', 'scene'];
const CODES = [...new Set(CONTROLS.flatMap((c) => c.codes))];
/* how a key is written in a hint */
const label = (code: string): string => code === 'Space' ? 'пробел' : code === 'Escape' ? 'Esc' : code.startsWith('Shift') ? 'Shift'
  : code === 'ArrowLeft' ? '←' : code === 'ArrowRight' ? '→' : code === 'ArrowUp' ? '↑' : code === 'ArrowDown' ? '↓' : code.replace(/^Key/, '');
const words = (w: string | Partial<Record<Place, string>>): string[] => (typeof w === 'string' ? [w] : Object.values(w));
const src = (file: string): string => readFileSync(join(__dirname, '..', 'src', file), 'utf8');

describe('one table of keys', () => {
  it('a key means one thing at most wherever one stands', () => {
    for (const place of PLACES) for (const stance of stancesOf(place)) for (const code of CODES)
      expect(meaning(code, place, stance).length, `${code} in ${place}, ${stance}: ${meaning(code, place, stance).join(' / ')}`).toBeLessThanOrEqual(1);
  });

  it('no key changes its meaning between a field, the pilot and a scene', () => {
    for (const stance of ['foot', 'air'] as Stance[]) for (const code of CODES) {
      const said = AT_1TO1.map((p) => meaning(code, p, stance)[0]).filter(Boolean);
      expect(new Set(said).size, `${code}, ${stance}: ${said.join(' / ')}`).toBeLessThanOrEqual(1);
    }
  });

  it('the page keeps its own keys away from the hands of a place: only S and space mean something else on the globe', () => {
    const differs: string[] = [];
    for (const code of CODES) {
      const globe = meaning(code, 'globe', 'above')[0];
      const there = new Set(AT_1TO1.flatMap((p) => stancesOf(p).flatMap((s) => meaning(code, p, s))));
      if (globe && there.size && !there.has(globe)) differs.push(code);
    }
    /* S: «В это же время» over the globe, a step back on the ground; space: the film's play there, the battle's clock or the
       height of a flight here — the hints say so in each place */
    expect(differs.sort()).toEqual(['KeyS', 'Space']);
  });

  it('every key the eye takes is in the table, for the pilot and for a scene, and the eye takes no other', () => {
    for (const code of EYE_CODES) for (const place of ['pilot', 'scene'] as Place[])
      expect(stancesOf(place).some((s) => meaning(code, place, s).length === 1), `${code} in ${place}`).toBe(true);
    /* the phases of a battle are stepped by PageUp and PageDown everywhere: the eye leaves them alone */
    expect(EYE_CODES).not.toContain('PageUp');
    expect(EYE_CODES).not.toContain('PageDown');
    expect(meaning('PageDown', 'field', 'foot')).toEqual(['phase']);
    expect(meaning('PageDown', 'scene', 'air')).toEqual([]);
    /* E is the hand's and H the projector's: neither is the eye's */
    expect(EYE_CODES).not.toContain('KeyE');
    expect(EYE_CODES).not.toContain('KeyH');
    expect(src('field3d/shared/eye.ts')).toContain('EYE_KEYS.has(e.code)');
  });

  it('F is the flight and E the hand in every place that has them', () => {
    expect(meaning('KeyF', 'scene', 'foot')).toEqual(['fly']);
    expect(meaning('KeyF', 'pilot', 'air')).toEqual(['fly']);
    expect(meaning('KeyF', 'field', 'foot')).toEqual(['fly']);
    /* over a field the same key brings one down to the ground */
    expect(meaning('KeyF', 'field', 'above')).toEqual(['stand']);
    expect(meaning('KeyE', 'scene', 'foot')).toEqual(['hand']);
    expect(meaning('KeyH', 'field', 'above')).toEqual(['projector']);
    expect(meaning('KeyH', 'scene', 'foot')).toEqual([]);
    /* and the engines' own handlers stand on those keys */
    expect(src('field3d/room/index.ts')).toMatch(/e\.code === 'KeyE'[^\n]*holding/);
    expect(src('field3d/room/index.ts')).toMatch(/e\.code === 'KeyF'/);
    expect(src('field3d/pilot/camera.ts')).toMatch(/e\.code !== 'KeyF'/);
  });
});

describe('the hints built from the table', () => {
  it('every row names the keys it stands on', () => {
    for (const c of CONTROLS) for (const code of c.codes)
      expect(words(c.fine).some((w) => w.includes(label(code))), `${c.id}: ${label(code)}`).toBe(true);
  });

  it('a finger is never told to press a key', () => {
    for (const c of CONTROLS) for (const w of words(c.coarse)) expect(w, c.id).not.toMatch(/[A-Za-z]|пробел/);
    for (const place of PLACES) for (const [, how] of controlsOf(place, true)) expect(how).not.toMatch(/[A-Za-z]|пробел/);
  });

  it('every place has its rows, and a place is told only what works there', () => {
    for (const place of PLACES) {
      const fine = controlsOf(place, false), coarse = controlsOf(place, true);
      expect(fine.length, place).toBeGreaterThanOrEqual(5);
      expect(coarse.length, place).toBeGreaterThanOrEqual(3);
      expect(coarse.length).toBeLessThanOrEqual(fine.length);
      for (const [what, how] of fine) { expect(what.length).toBeGreaterThan(2); expect(how.length).toBeGreaterThan(2); }
    }
    const scene = controlsOf('scene', false).map(([what]) => what), pilot = controlsOf('pilot', false).map(([what]) => what);
    expect(scene).toContain('Взять в руки');
    /* nothing is taken in hand in the pilot yet (task F-4), no battle's clock runs in a scene */
    expect(pilot).not.toContain('Взять в руки');
    expect(scene).not.toContain('Фазы боя');
    expect(controlsOf('field', false).map(([what]) => what)).toEqual(expect.arrayContaining(['Встать на землю', 'Идти', 'Лететь', 'Время', 'Фазы боя', 'Проектор']));
    /* a row's words that differ by place: the scene has a button for the flight, the pilot a view from above, a field neither */
    expect(controlsOf('scene', true).find(([what]) => what === 'Лететь')?.[1]).toContain('«Полёт»');
    expect(controlsOf('pilot', true).find(([what]) => what === 'Лететь')?.[1]).toContain('«С высоты»');
    expect(controlsOf('field', true).find(([what]) => what === 'Лететь')).toBeUndefined();
  });

  it('a scene and the pilot show the table, not words of their own', () => {
    expect(src('field3d/room/ui.ts')).toContain("controlsOf('scene', coarse)");
    expect(src('field3d/pilot/guide.ts')).toContain("controlsOf('pilot'");
    expect(src('field3d/pilot/guide.ts')).not.toContain('Стрелки и WASD');
  });

  it('a field\'s buttons speak the table\'s words too (F-17)', () => {
    const view = src('field3d/view.ts');
    expect(view).toContain("say('field', coarse, 'walk', 'run', 'fly')");
    expect(view).toContain("say('field', coarse, 'stand')");
    expect(view).not.toMatch(/шаг — WASD/);
    /* and the field hands the eye exactly the eye's own keys */
    expect(view).toContain('EYE_CODES.includes(e.code)');
    /* a title is the rows asked for, in that order; with a finger no key is named and a row with nothing for a finger is left out */
    expect(say('field', false, 'stand')).toMatch(/^Встать на землю: F или кнопка «Встать на землю»;.*\.$/);
    expect(say('field', false, 'walk', 'run', 'fly')).toMatch(/^Идти: .*\. Бегом: Shift — .*\. Лететь: F — .*\.$/);
    expect(say('field', true, 'walk', 'run', 'fly')).toBe('Идти: коснитесь земли — пойдёте туда шагом.');
    expect(say('scene', false, 'phase', 'nothing')).toBe('');
  });

  it('a scene\'s own buttons name their keys with a mouse only (F-19)', () => {
    const ui = src('field3d/room/ui.ts');
    /* the key is added to a label by one function that knows the kind of pointer; no label spells « · F» or «(клавиша F)» itself */
    expect(ui).toContain("const key = (k: string): string => (finger ? '' : ` · ${k}`)");
    expect(ui).not.toMatch(/'[^'`]* · [FE]'/);
    expect(ui).not.toMatch(/'[^'`]*\(клавиша [FE]\)'/);
    expect(ui).toContain("`Полёт${key('F')}`");
    expect(ui).toContain("`Взять в руки${key('E')}`");
  });

  it('the ids are one each and every row is for some place', () => {
    expect(new Set(CONTROLS.map((c) => c.id)).size).toBe(CONTROLS.length);
    for (const c of CONTROLS) { expect(c.where.length, c.id).toBeGreaterThan(0); for (const s of c.when ?? []) expect(c.where.some((p) => stancesOf(p).includes(s)), c.id).toBe(true); }
  });
});

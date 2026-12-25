/* Схема 2.8 (F-33, 24 декабря 2026, по слову автора проекта: «Вещи поля должны лежать и быть на людях естественно, а не просто на
   полу… Главный вопрос к каждой вещи: как было на самом деле?»): у вещи поля — у кого и как она была (`kept`). */
import { describe, expect, it } from 'vitest';
import { era1812 as era } from '../src/data/eras/1812';
import { checkEra } from '../src/core/validate';
import type { FieldThing, SynchronyCartridge } from '../src/types/chronoglobe';

const era1812 = era as unknown as SynchronyCartridge;
const things = era1812.fieldThings ?? [];
const copy = (): Record<string, unknown> & { fieldThings: FieldThing[] } => JSON.parse(JSON.stringify(era)) as never;
const edit = (id: string, change: (t: FieldThing) => void): string => { const c = copy(); change(c.fieldThings.find((t) => t.id === id)!); return checkEra(c).errors.join('\n'); };

describe('схема 2.8: где вещь была на самом деле', () => {
  it('картридж 1812 года — схема не ниже 2.8 и проходит проверку', () => {
    /* 2.9 (L-74) только добавила место поля «до какого часа оно есть»: всё, что ввела 2.8, читается как было */
    expect(['2.8', '2.9']).toContain(era1812.schemaVersion);
    expect(checkEra(era).errors).toEqual([]);
  });

  it('у каждой вещи записано, где она была, и на чём это стоит', () => {
    expect(things.length).toBeGreaterThanOrEqual(29);
    for (const t of things) {
      expect(t.kept, t.id).toBeTruthy();
      expect(t.kept!.where.length, t.id).toBeGreaterThan(5);
      expect(t.kept!.basis.length, t.id).toBeGreaterThan(30);
      /* what the source does not say is called what it is */
      if (!t.kept!.provenance) expect(t.kept!.basis, `${t.id}: без страницы — сказано, чьё это допущение`).toMatch(/редакци|реконструкци|не говор|Музей армии|Фёдоров|Брюн|положение 1801/);
    }
  });

  it('то, что носят и держат, — на человеке своей части; на земле остаётся то, что и было ни на ком', () => {
    const by = new Map(things.map((t) => [t.id, t.kept!]));
    expect(by.get('borodino-kiver-1812')).toMatchObject({ how: 'head', by: 'ru-2-gren-div' });
    expect(by.get('borodino-ranets-1808')).toMatchObject({ how: 'back', by: 'ru-1-gren-div' });
    expect(by.get('borodino-musket-1808')).toMatchObject({ how: 'hands', by: 'ru-2-comb-gren' });
    expect(by.get('borodino-pistol-1809')).toMatchObject({ how: 'saddle', by: 'ru-2-cuir-div' });
    expect(by.get('moscow-bearskin-guard')).toMatchObject({ how: 'head', by: 'mos-fr-guard' });
    expect(by.get('austerlitz-fr-musket-1777')).toMatchObject({ how: 'hands', by: 'pratzen-soult' });
    /* the Kremlin's sabre is no one's by its record; the furs' camp lies beyond the ground; the jägers are not in the field's roll */
    for (const id of ['moscow-sabre-klingenthal', 'moscow-furs', 'borodino-jaeger-rifle-1805']) { expect(by.get(id)!.how, id).toBe('ground'); expect(by.get(id)!.by, id).toBeUndefined(); }
    /* every kiver, bearskin, knapsack, musket and bayonet that has a unit is on a man, not on the grass */
    for (const t of things) if (/kiver|bearskin|ranets|suma|tesak|palash|musket-1808|fr-musket|bayonet|pike|pistol/.test(t.id)) expect(t.kept!.by, t.id).toBeTruthy();
    /* a shot is at a gun: by a unit's gun where the roll has the unit, else at the battery's spot */
    for (const t of things) if (/shot|canister/.test(t.id)) expect(t.kept!.how, t.id).toBe('gun');
  });

  it('часть, чей человек держит вещь, стоит на той же земле, и недалеко от места вещи', () => {
    const battles = new Map((era1812.battles ?? []).map((b) => [b.id, b]));
    const metres = (a: { lat: number; lng: number }, c: { lat: number; lng: number }): number => Math.hypot((a.lat - c.lat) * 111320, (a.lng - c.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180));
    for (const t of things) {
      if (!t.kept!.by) continue;
      const u = battles.get(t.battleId)!.units.find((x) => x.id === t.kept!.by);
      expect(u, `${t.id}: часть «${t.kept!.by}»`).toBeTruthy();
      expect(Math.min(...u!.positions.map((p) => metres(p.coord, t.at))), `${t.id}: место вещи — у места части`).toBeLessThan(450);
    }
  });

  it('проверка ловит чужую часть и вещь «на земле», которую кто-то держит', () => {
    expect(edit('borodino-kiver-1812', (t) => { t.kept!.by = 'smol-ru-2gren'; })).toMatch(/вещь поля «borodino-kiver-1812»: нет части «smol-ru-2gren» на земле «borodino»/);
    expect(edit('moscow-furs', (t) => { t.kept!.by = 'mos-fr-guard'; })).toMatch(/вещь на земле никем не держится/);
    expect(edit('borodino-kiver-1812', (t) => { (t.kept as { how: string }).how = 'pocket'; })).not.toBe('');
    expect(edit('borodino-kiver-1812', (t) => { t.kept!.where = 'я'.repeat(81); })).not.toBe('');
  });

  it('прежние картриджи читаются как были: поле необязательно', () => {
    const c = copy();
    for (const t of c.fieldThings) delete t.kept;
    (c as Record<string, unknown>).schemaVersion = '2.7';
    for (const b of c.battles as { features: { gone?: unknown }[] }[]) for (const f of b.features) delete f.gone;          // a field of 2.9
    expect(checkEra(c).errors).toEqual([]);
  });
});

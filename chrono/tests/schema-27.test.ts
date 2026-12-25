/* Схема 2.7 (F-4, 23 декабря 2026, по решению автора проекта: «Да, вводим предметы поля в схему картриджа, начни с Бородина.
   Предметы бери по источникам, ничего прежнего не убирай»): вещи на земле сражений — `fieldThings`. */
import { describe, expect, it } from 'vitest';
import { era1812 as era } from '../src/data/eras/1812';
import { checkEra } from '../src/core/validate';
import { loadEra } from '../src/core/load';
import { SHELVES, cutCartridge } from '../src/core/shelves';
import { SHAPES, FEEL } from '../src/field3d/room/props';
import type { FieldThing, SynchronyCartridge } from '../src/types/chronoglobe';

const era1812 = era as unknown as SynchronyCartridge;
const things = era1812.fieldThings ?? [];
const copy = (): Record<string, unknown> & { fieldThings: FieldThing[] } => JSON.parse(JSON.stringify(era)) as never;
/** the first error the check gives a cartridge whose first thing was changed */
const edit = (change: (t: Record<string, unknown>) => void): string => {
  const c = copy();
  change(c.fieldThings[0] as unknown as Record<string, unknown>);
  return checkEra(c).errors.join('\n');
};

describe('схема 2.7: вещи поля', () => {
  it('картридж 1812 года — схема не ниже 2.7 и проходит проверку', () => {
    /* 2.8 (F-33) только добавила вещи поля «у кого и как»: всё, что ввела 2.7, читается как было */
    expect(['2.7', '2.8', '2.9']).toContain(era1812.schemaVersion);
    expect(checkEra(era).errors).toEqual([]);
    expect(loadEra(era).pkg.fieldThings?.length).toBe(things.length);
  });

  it('ничего не убираем: первые вещи Бородина остаются, каждая под своим id', () => {
    const ids = new Set(things.map((t) => t.id));
    for (const id of ['borodino-musket-1808', 'borodino-bayonet-1808', 'borodino-tesak-1807', 'borodino-shot-12pdr', 'borodino-canister', 'borodino-shot-6pdr',
      'borodino-fr-musket-1777', 'borodino-jaeger-rifle-1805', 'borodino-cossack-pike', 'borodino-pistol-1809']) expect(ids.has(id), id).toBe(true);
    expect(things.filter((t) => t.battleId === 'borodino').length).toBeGreaterThanOrEqual(10);
    /* F-23: Smolensk and Moscow */
    for (const id of ['smolensk-musket-1808', 'smolensk-shot-12pdr', 'smolensk-fr-musket-1777', 'smolensk-dragoon-musket-1809', 'moscow-fr-musket-1777', 'moscow-sabre-klingenthal']) expect(ids.has(id), id).toBe(true);
    expect(things.filter((t) => t.battleId === 'smolensk').length).toBeGreaterThanOrEqual(4);
    expect(things.filter((t) => t.battleId === 'moscow').length).toBeGreaterThanOrEqual(2);
    /* F-29: the grenadier's kit, after Viskovatov (lane B's record B-47) */
    for (const id of ['borodino-kiver-1812', 'borodino-ranets-1808']) expect(ids.has(id), id).toBe(true);
    /* F-30: and the pouch */
    expect(ids.has('borodino-suma-1808')).toBe(true);
    /* things the shelf of weapons does not have: the kit (F-29, F-30), dress and goods (F-31) */
    for (const id of ['borodino-kiver-1812', 'borodino-ranets-1808', 'borodino-suma-1808']) expect(things.find((t) => t.id === id)?.equipmentId, id).toBeUndefined();
    /* F-31: Moscow — the Guard's bearskin in the Kremlin, the furs of the trading rows */
    for (const id of ['moscow-bearskin-guard', 'moscow-furs']) expect(ids.has(id), id).toBe(true);
    /* F-31: Smolensk — the jägers' bayonet, a grenadier's kiver, a Cossack pike, a dragoon's broadsword */
    for (const id of ['smolensk-bayonet-1808', 'smolensk-kiver-1812', 'smolensk-cossack-pike', 'smolensk-palash']) expect(ids.has(id), id).toBe(true);
    /* F-31: Austerlitz */
    for (const id of ['austerlitz-fr-musket-1777', 'austerlitz-fr-shot-4pdr']) expect(ids.has(id), id).toBe(true);
    /* F-27: Paris, 1814 */
    for (const id of ['paris-shot-12pdr', 'paris-shot-6pdr']) expect(ids.has(id), id).toBe(true);
  });

  it('вещь не добавляет фактов: её слова стоят на записи полки о той же вещи, место — на ориентире или месте части', () => {
    const kit = new Map((era1812.equipment ?? []).map((e) => [e.id, e]));
    const battles = new Map((era1812.battles ?? []).map((b) => [b.id, b]));
    const library = new Set(era1812.sources.map((x) => x.id));
    for (const t of things) {
      if (t.equipmentId) {
        const e = kit.get(t.equipmentId);
        expect(e, `${t.id}: запись полки`).toBeTruthy();
        const own = new Set([e!.provenance.sourceId, ...e!.specs.map((s) => s.provenance.sourceId)]);
        expect(own.has(t.provenance[0]!.sourceId), `${t.id}: первая ссылка — из записи полки`).toBe(true);
      } else {
        /* a thing the shelf of weapons does not have (a soldier's kit): every citation is an edition of the cartridge's
           library read on the page (F-29) */
        /* …or, for a piece of dress, the uniforms shelf's plate: the same source one of its parts stands on */
        const dress = (era1812.uniforms ?? []).some((u) => u.parts.some((q) => q.provenance.sourceId === t.provenance[0]!.sourceId));
        for (const p of t.provenance) {
          expect(library.has(p.sourceId), t.id).toBe(true);
          if (!dress) { expect(p.certainty, `${t.id}: сверено по странице`).toBe('V'); expect(p.citationDetail, t.id).toMatch(/с\. \d|лист \d+ скана/); }   /* a page of an edition — or, for a plan, the leaf of its scan */
        }
      }
      /* the place: a provenance the battle's own records carry (a landmark's, a unit's place's) stands first — and the thing
         lies by that very landmark or place, not merely on a ground that cites the same book (a few hundred metres at most:
         an anchor given in the research record by hand is held to the cartridge here) */
      const b = battles.get(t.battleId)!;
      const first = JSON.stringify(t.placedBy[0]);
      const spots = [...b.features.filter((f) => f.point).map((f) => ({ at: f.point!, by: JSON.stringify(f.provenance) })),
        ...b.units.flatMap((u) => u.positions.map((p) => ({ at: p.coord, by: JSON.stringify(p.provenance) })))];
      const metres = (a: { lat: number; lng: number }, c: { lat: number; lng: number }): number => Math.hypot((a.lat - c.lat) * 111320, (a.lng - c.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180));
      const by = spots.filter((x) => x.by === first);
      expect(by.length, `${t.id}: место — запись ориентира или части`).toBeGreaterThan(0);
      expect(Math.min(...by.map((x) => metres(x.at, t.at))), `${t.id}: лежит у своего ориентира`).toBeLessThan(400);
      for (const p of [...t.provenance, ...t.placedBy]) expect(p.certainty, t.id).not.toBe('U');
    }
  });

  it('что вещь лежала именно здесь, источники не говорят: метка «реконструкция» и основание места', () => {
    for (const t of things) {
      expect(t.evidence, t.id).toBe('reconstruction');
      expect(t.placed, t.id).toMatch(/редакци/);
      expect(t.caption.length, t.id).toBeLessThanOrEqual(140);
    }
  });

  it('каждая вещь лежит на своей земле и в стороне от соседних', () => {
    const battles = new Map((era1812.battles ?? []).map((b) => [b.id, b]));
    const metres = (a: FieldThing, b: FieldThing): number => Math.hypot((a.at.lat - b.at.lat) * 111320, (a.at.lng - b.at.lng) * 111320 * Math.cos((a.at.lat * Math.PI) / 180));
    for (const t of things) {
      const b = battles.get(t.battleId)!;
      expect(Math.abs(t.at.lat - b.centre.lat) * 111.32, t.id).toBeLessThan(b.extentKm / 2);
      for (const o of things) if (o !== t && o.battleId === t.battleId) expect(metres(t, o), `${t.id} и ${o.id}`).toBeGreaterThan(8);
    }
  });

  it('у каждой вещи есть объём: движок строит её форму, а у действия — второе состояние', () => {
    for (const t of things) {
      const shape = SHAPES[t.shape];
      expect(shape, `${t.id}: форма «${t.shape}»`).toBeTypeOf('function');
      const g = shape!(0);
      g.computeBoundingBox();
      const size = g.boundingBox!.max.clone().sub(g.boundingBox!.min);
      expect(Math.max(size.x, size.y, size.z), t.id).toBeGreaterThan(0.08);
      expect(Math.max(size.x, size.y, size.z), t.id).toBeLessThan(3.5);
      expect(g.boundingBox!.min.y, `${t.id}: лежит на земле`).toBeGreaterThan(-0.02);
      expect(t.feel ?? FEEL[t.shape], t.id).toBeTruthy();
      if (t.action) {
        const done = shape!(1), a = Array.from(g.getAttribute('position').array as Float32Array), b = Array.from(done.getAttribute('position').array as Float32Array);
        expect(a.length !== b.length || a.some((v, i) => Math.abs(v - b[i]!) > 1e-4), `${t.id}: «${t.action.label}» меняет вещь`).toBe(true);
        done.dispose();
      }
      g.dispose();
    }
  });

  it('размеры форм — по записям полки: ствол ружья, штык, тесак, штуцер с кортиком', () => {
    const span = (shape: string, state = 0): number => { const g = SHAPES[shape]!(state); g.computeBoundingBox(); const b = g.boundingBox!; const d = b.max.x - b.min.x; g.dispose(); return d; };
    /* the musket with its bayonet is longer by the blade and a part of the socket (Фёдоров, с. 349: 14 дм. 8½ лин. от трубки) */
    expect(span('field-musket', 1) - span('field-musket', 0)).toBeGreaterThan(0.377);
    expect(span('field-musket', 1) - span('field-musket', 0)).toBeLessThan(0.377 + 0.068);
    /* the tesak: 913 mm in all (Петрова, кат. № 3) */
    expect(span('field-tesak')).toBeGreaterThan(0.88); expect(span('field-tesak')).toBeLessThan(0.94);
    /* the rifle with its sword-bayonet: 5 фут. 5,25 дм. = 1,657 м (Фёдоров, с. 348) */
    expect(span('field-rifle')).toBeGreaterThan(1.62); expect(span('field-rifle')).toBeLessThan(1.69);
    /* the pouch's lid: 5¾ vershoks long at the top — 25,6 cm (Висковатов, ч. 10, с. 211); the widest part of the shape */
    expect(span('field-pouch')).toBeGreaterThan(0.25); expect(span('field-pouch')).toBeLessThan(0.3);
    /* the Kremlin's sabre: 105 cm in its scabbard, 102 cm drawn (Музеи Московского Кремля, Ор-4539) */
    expect(span('field-sabre', 0)).toBeGreaterThan(1.02); expect(span('field-sabre', 0)).toBeLessThan(1.08);
    /* the dragoon musket is shorter than the infantry's by the difference of the barrels (Фёдоров, с. 349–350) */
    expect(span('field-musket') - span('field-dragoon-musket')).toBeGreaterThan(0.15);
    /* the French musket with its bayonet: 1,92 м (Musée de l'Armée) */
    expect(span('pokl-musket', 1)).toBeGreaterThan(1.88); expect(span('pokl-musket', 1)).toBeLessThan(1.96);
  });

  it('проверка ловит вещь без земли, без записи полки, за краем поля и с длинной подписью', () => {
    expect(edit((t) => { t.battleId = 'nowhere'; })).toMatch(/вещь поля «borodino-musket-1808»: нет сражения «nowhere»/);
    expect(edit((t) => { t.equipmentId = 'no-such-thing'; })).toMatch(/нет оружия «no-such-thing»/);
    expect(edit((t) => { (t.at as { lat: number }).lat += 0.2; })).toMatch(/лежит за краем земли «borodino»/);
    expect(edit((t) => { (t.provenance as { sourceId: string }[])[0]!.sourceId = 'no-such-book'; })).toMatch(/нет записи источника «no-such-book»/);
    expect(edit((t) => { t.caption = 'я'.repeat(141); })).not.toBe('');
    expect(edit((t) => { t.placedBy = []; })).not.toBe('');
    const twice = copy(); twice.fieldThings.push(twice.fieldThings[0]!);
    expect(checkEra(twice).errors.join('\n')).toMatch(/fieldThings: повторяется идентификатор/);
  });

  it('прежние картриджи читаются как были: поле необязательно', () => {
    const c = copy() as Record<string, unknown>;
    delete c.fieldThings; c.schemaVersion = '2.6';
    for (const b of c.battles as { features: { gone?: unknown }[] }[]) for (const f of b.features) delete f.gone;          // a field of 2.9
    expect(checkEra(c).errors).toEqual([]);
  });

  it('вещи стоят на полке сражений, а не в ядре первого экрана', () => {
    expect(SHELVES.battles).toContain('fieldThings');
    const { core, shelves } = cutCartridge(JSON.parse(JSON.stringify(era)) as Record<string, unknown>);
    expect(JSON.stringify(core)).not.toContain('borodino-musket-1808');
    expect(JSON.stringify(shelves.battles)).toContain('borodino-musket-1808');
  });
});

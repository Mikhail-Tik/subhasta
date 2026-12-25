/* Схема 2.9 (L-74, 25 декабря 2026, по слову автора проекта: «Да, пусть добавит час»): место поля, которое есть только до часа (`gone`), —
   мост на Колоче у Бородина, разобранный после боя за село. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 as era } from '../src/data/eras/1812';
import grounds from '../src/data/eras/1812/grounds.generated.json';
import { goneLine, standsAt } from '../src/core/battle';
import { loadEra } from '../src/core/load';
import { fieldPausesOf } from '../src/core/fieldpauses';
import { checkEra } from '../src/core/validate';
import { courses, crossings } from '../src/field3d/brook';
import { Ground, type GroundManifest } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { buildWorks } from '../src/field3d/works';
import type { FieldFeature, SynchronyCartridge, TacticalBattle } from '../src/types/chronoglobe';
import { groundOf, planOf, relief } from './relief';

const era1812 = era as unknown as SynchronyCartridge;
const field = (p: SynchronyCartridge): TacticalBattle => p.battles!.find((b) => b.id === 'borodino')!;
const bridge = (p: SynchronyCartridge): FieldFeature => field(p).features.find((f) => f.id === 'kolocha-bridge')!;
const edit = (change: (p: SynchronyCartridge, f: FieldFeature) => void): string => { const c = JSON.parse(JSON.stringify(era)) as SynchronyCartridge; change(c, bridge(c)); return checkEra(c).errors.join('\n'); };

describe('схема 2.9: место, которое есть до часа', () => {
  it('картридж 1812 года — схема 2.9; мост стоит в шесть утра, а в половине седьмого его нет, и назад он возвращается', () => {
    expect(era1812.schemaVersion).toBe('2.9');
    expect(checkEra(era).errors).toEqual([]);
    const b = field(era1812), f = bridge(era1812);
    for (const [minute, there] of [[-600, true], [360, true], [389, true], [390, false], [1200, false], [365, true]] as const) expect(standsAt(b, f, minute), String(minute)).toBe(there);
    expect(goneLine(b, f, 360)).toBe('Стоит примерно до 06:30');
    expect(goneLine(b, f, 600)).toBe('Примерно с 06:30 — разобран по приказанию Барклая');
    /* the source gives no hour: the card says so, and the page is there for the story and for the hour */
    expect(f.gone!.timeLabel).toContain('источник не называет');
    for (const p of [f.provenance, f.told!.provenance, f.gone!.provenance]) { expect(p.sourceId).toBe('m-i-bogdanovich-3cb636'); expect(p.citationDetail).toMatch(/с\. 1(79|80)/); }
  });

  it('прежние картриджи читаются как были, а час без схемы 2.9 или без источника не проходит', () => {
    expect(edit((p, f) => { delete f.gone; (p as { schemaVersion: string }).schemaVersion = '2.8'; })).toBe('');
    expect(edit((p) => { (p as { schemaVersion: string }).schemaVersion = '2.8'; })).toMatch(/поле схемы 2\.9/);
    expect(edit((_, f) => { f.gone!.time = '6:30'; })).not.toBe('');
    expect(edit((_, f) => { delete (f.gone as { provenance?: unknown }).provenance; })).not.toBe('');
    expect(edit((_, f) => { f.gone!.provenance.sourceId = 'no-such-book'; })).toMatch(/no-such-book/);
  });

  it('«Найди на поле» не спрашивает о месте, которого весь день нет', () => {
    for (const q of fieldPausesOf(loadEra(era), 'borodino', 99)) expect(q.id).not.toContain('kolocha-bridge');
  });

  it('мост на земле — тот, что ставит дорога плана; без настила остаются берега и сваи', async () => {
    const m = (grounds.grounds as unknown as GroundManifest[]).find((q) => q.battleId === 'borodino')!, { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
    const run = courses(g.streams(relief(m.files.streams))), plan = readPlan(relief(planOf(m.files.ground)), g)!, at = bridge(era1812).point!, p = g.toLocal(at.lat, at.lng);
    const near = crossings(run, plan.roads.map((r) => ({ pts: r.pts, width: 12 }))).filter((c) => Math.hypot((c.x + c.to.x) / 2 - p.x, (c.z + c.to.z) / 2 - p.z) < 40);
    expect(near.length).toBe(1);
    const c = near[0]!, box = (logs: 'whole' | 'left' | 'taken'): { n: number; b: THREE.Box3; mid: number } => {
      const q = buildWorks(g, [], [], null, [{ ...c, logs }]).getAttribute('position'), b = new THREE.Box3().setFromBufferAttribute(q as THREE.BufferAttribute);
      /* the greatest height over the middle of the water */
      let mid = -Infinity; for (let k = 0; k < q.count; k++) if (Math.hypot(q.getX(k) - (c.x + c.to.x) / 2, q.getZ(k) - (c.z + c.to.z) / 2) < 7) mid = Math.max(mid, q.getY(k));
      return { n: q.count, b, mid };
    };
    const whole = box('whole'), left = box('left'), taken = box('taken');
    expect(left.n + taken.n).toBe(whole.n);
    expect(whole.b.max.y - left.b.max.y).toBeGreaterThan(0.9);          // the rails went with the deck
    expect(taken.b.max.y).toBeCloseTo(whole.b.max.y, 3);
    expect(left.mid).toBeLessThan(whole.mid - 0.85); expect(left.mid).toBeGreaterThan(g.heightAt(p.x, p.z) + 0.3);          // the piles stand out of the river
  });
});

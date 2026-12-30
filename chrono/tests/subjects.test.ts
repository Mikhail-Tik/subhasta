/* The school subjects over the globe (src/subjects, board SCI-2): every door leads to a scene that is there, by the scene's own way in;
   the sciences are not mixed; people stand in the order of time, classes in the order of the school; a formula is a blank slip until it
   is earned; the hand writes every equation of the record and never twice alike; nothing is gone from the menu. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import record from '../../data/research/chemistry/sheets.json';
import { GROUND_BUNDLES, GROUND_ROUTES } from '../src/data/eras';
import { OF, pair, SHEETS, type What } from '../src/lomonosov/pairs';
import { Trial as Copper } from '../src/lomonosov/trial';
import { canWrite, seedOf, signs } from '../src/subjects/hand';
import { doneNow } from '../src/subjects/kept';
import { sheetOf, written, type Sheet } from '../src/subjects/sheet';
import { byGrade, canOpen, openSubjects, SUBJECTS, subjectOf } from '../src/subjects/list';

const src = join(__dirname, '..', 'src');
const read = (f: string): string => readFileSync(join(src, f), 'utf8');
const all = SUBJECTS.flatMap((s) => s.stops.flatMap((p) => p.trials.map((t) => ({ s, p, t }))));

describe('the school subjects', () => {
  it('are branches of their own, in the order of time', () => {
    expect(SUBJECTS.map((s) => s.id)).toEqual(['chemistry', 'literature']);
    for (const s of SUBJECTS) { const y = s.stops.map((p) => p.year); expect(y, s.id).toEqual([...y].sort((a, b) => a - b)); }
    expect(new Set(all.map((x) => x.t.id)).size).toBe(all.length);
  });
  it('open only what can be entered', () => {
    for (const { t } of all) expect(existsSync(join(src, 'subjects', 'pictures', `${t.picture}.webp`)), t.id).toBe(true);
    expect(canOpen('sky')).toBe(existsSync(join(src, 'austerlitz', 'index.ts')));
    const open = openSubjects();
    expect(open.map((s) => s.id)).toContain('chemistry');
    for (const s of open) for (const p of s.stops) for (const t of p.trials) expect(canOpen(t.way), t.id).toBe(true);
    /* a stop with nothing to enter yet has no button either */
    for (const s of SUBJECTS) for (const p of s.stops) expect(!!p.call, p.id).toBe(p.trials.length > 0);
  });
  it('seat the viewer at the very table, and copy no scene', () => {
    const code = read('subjects/index.ts');
    expect(code).toContain("import('../lomonosov')");
    expect(code).toContain("hearth: t.way === 'lab-hearth'");
    /* the viewer's own table: a trial is named by its sheet there and here, and the table's equation is the sheet's */
    const own = all.filter((x) => x.t.way === 'lab-free');
    expect(own.map((x) => x.t.id).sort()).toEqual(Object.keys(SHEETS).sort());
    for (const { t } of own) {
      expect(t.sheet).toBe(t.id);
      const q = pair(...SHEETS[t.id]!.of).equation!, side = (l: readonly (readonly unknown[])[]): string => l.map((x) => `${(x[1] as number) > 1 ? x[1] : ''}${OF[x[0] as What].says}${x[2] ?? ''}`).join(' + ').replace(/[₀-₉]/g, (c) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c)));
      const whole = (l: string): string[] => l.split(' + ').sort(), [a, b] = written(sheetOf(t.id)!).split(' = ') as [string, string];
      expect([whole(side(q.left)), whole(side(q.right))], t.id).toEqual([whole(a), whole(b)]);
    }
    /* the same scene is still reached from Petersburg, by its own place in the city's row and in the bundle */
    const era = GROUND_ROUTES['war-1812']!, lab = era.find((r) => r.id === 'lomonosov-lab-1752');
    expect(lab?.place).toBe('Петербург');
    expect(GROUND_BUNDLES['war-1812']!.find((b) => b.id === 'science')!.routes).toContain('lomonosov-lab-1752');
    expect(SUBJECTS[0]!.stops[0]!.at).toEqual(lab!.at);
  });
  it('sort by the class of the school', () => {
    for (const s of SUBJECTS) { const g = byGrade(s); expect(g.map((x) => x.grade)).toEqual([...new Set(g.map((x) => x.grade))].sort((a, b) => a - b)); for (const x of g) { expect(x.grade).toBeGreaterThanOrEqual(8); expect(x.grade).toBeLessThanOrEqual(11); } }
  });
  it('have addresses of their own', () => {
    expect(subjectOf('#chemistry')?.subject.id).toBe('chemistry');
    expect(subjectOf('#chemistry-copper')?.trial?.id).toBe('copper');
    expect(subjectOf('#lomonosov')).toBeNull();
    expect(subjectOf('#physics')).toBeNull();
  });
});

describe('the sheets', () => {
  it('stand in the record of the project, class and all', () => {
    for (const { t } of all) if (t.sheet) { const s = record.sheets.find((x) => x.id === t.sheet); expect(s, t.id).toBeDefined(); expect(s!.grade, t.id).toBe(t.grade); expect(s!.title).toBe(t.title); }
  });
  it('are written by a hand that knows every sign of them', () => {
    for (const s of record.sheets as Sheet[]) {
      expect(canWrite(written(s)), s.equation).toBe(true);
      /* every arrow stands by something the trial gives */
      const gives = s.equation.split(' = ')[1]!.split(' + ').map((t) => t.replace(/^\d+/, ''));
      for (const f of Object.keys(s.marks ?? {})) expect(gives, s.id).toContain(f);
    }
    expect(signs('2Cu(OH)2 + C6H12O6').filter((x) => /\d/.test(x.sign)).map((x) => x.sign + (x.low ? 'v' : ''))).toEqual(['2', '2v', '6v', '1v', '2v', '6v']);
    expect(seedOf('a')).not.toBe(seedOf('b'));
  });
  it('come only after the trial', () => {
    const t = new Copper(), lab = { bench: { trial: t } };
    expect(doneNow(undefined)).toEqual([]);
    expect(doneNow(lab)).toEqual([]);
    const e = (burnt: boolean, hot: boolean, vessel?: 'sealed' | 'fired'): void => { t.notes.push({ grains: 100, burnt, hot, ...(vessel ? { vessel } : {}) }); };
    e(false, false); expect(doneNow(lab)).toEqual([]);
    e(true, true); expect(doneNow(lab), 'a hot dish is not weighed yet').toEqual([]);
    e(true, false); expect(doneNow(lab)).toEqual(['copper']);
    e(false, false, 'sealed'); expect(doneNow(lab)).toEqual(['copper']);
    e(true, false, 'fired'); expect(doneNow(lab)).toEqual(['copper', 'vessel']);
    expect(doneNow({ bench: { melt: { done: true } } })).toEqual(['glass']);
  });
});

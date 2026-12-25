import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { checkEra } from '../src/core/validate';
import { type EraIndex, indexEra, strengthAt, progressAt } from '../src/core/era';
import { loadEra } from '../src/core/load';
import { distanceKm, slerp, vecToLl } from '../src/core/math';

/** Where the head of a line stands at a place on the timeline. */
function headOf(ix: EraIndex, id: string, t: number): { lat: number; lng: number } {
  const k = ix.tracks.find((x) => x.id === id)!;
  const p = progressAt(k, ix.dayOfT(t));
  let i = 0;
  while (i < k.along.length - 2 && k.along[i + 1]! <= p) i++;
  const span = k.along[i + 1]! - k.along[i]!;
  return vecToLl(slerp(k.points[i]!, k.points[i + 1]!, span > 0 ? Math.min(1, Math.max(0, (p - k.along[i]!) / span)) : 0));
}

const verdict = checkEra(era1812);

describe('the 1812 package', () => {
  it('passes the check', () => {
    if (verdict.errors.length) console.error(verdict.errors.join('\n'));
    expect(verdict.errors).toEqual([]);
    expect(verdict.pkg).not.toBeNull();
  });
  it('says what is still open: unverified marks, gaps in the rule of three, the textbook', () => {
    expect(verdict.warnings.every((w) => /учебник|не сверено|правило трёх свидетельств|не из белого списка|не назван активным|weatherRecord|далека от главы/.test(w))).toBe(true);
  });
  it('rests on no crowd-written source and names an authority for every node', () => {
    const pkg = verdict.pkg!;
    expect(JSON.stringify(pkg.sources)).not.toMatch(/wikipedia|википеди|wikimedia|wikisource/i);
    expect(pkg.sources.every((s) => s.authorOrInstitution && s.title)).toBe(true);
    expect(verdict.marks.V + verdict.marks.S + verdict.marks.U).toBeGreaterThan(40);
  });
  it('ships no layout proof: every voice in the grid is a real one', () => {
    const all = JSON.stringify(era1812);
    expect(all).not.toMatch(/"dev-|ПРОБА|Проба вёрстки/);
    const pkg = verdict.pkg!;
    for (const n of pkg.synchrony ?? []) expect(pkg.sources.some((s) => s.id === n.provenance.sourceId), n.id).toBe(true);
  });
  it('has the seven chapters of 1812 inside a wider frame — a prologue from 1789, an epilogue to 1815 — and they tile the timeline', () => {
    const ix = indexEra(verdict.pkg!);
    const ids = ix.chapters.map((c) => c.id), first = ids.indexOf('neman');
    expect(ids.slice(first, first + 7)).toEqual(['neman', 'smolensk', 'borodino', 'moscow', 'tarutino', 'maloyaroslavets', 'berezina']);
    expect(ids.slice(0, first)).toEqual(['roots', 'austerlitz', 'tilsit', 'finland', 'eve']);
    expect(ids.slice(first + 7)).toEqual(['campaign-1813', 'leipzig', 'paris', 'vienna']);
    expect(ix.beats.length).toBe(194);
    /* every scene of the frame is an event of the chronicle that names the cartridge's people by id */
    const frame = ix.chronicle.filter((e) => e.id.startsWith('frame-'));
    expect(frame.length).toBe(121);
    for (const e of frame) for (const id of e.personIds ?? []) expect(ix.people.has(id), `${e.id}: ${id}`).toBe(true);
    expect(ix.seconds).toBeGreaterThan(200);
  });
  it('counts the Grande Armée as Minard did', () => {
    const ix = loadEra(era1812);
    const ch = (id: string) => ix.chapters.find((c) => c.id === id)!;
    const from = ch('neman').timelineStart, to = ch('berezina').timelineEnd;
    expect(strengthAt(ix, from)).toEqual({ total: 422000, main: 340000 });
    expect(strengthAt(ix, to - 1e-6)).toEqual({ total: 10000, main: 4000 });
    const fili = ix.beats.find((b) => b.chapter.id === 'moscow')!, fire = ix.beats[fili.index + 1]!;
    expect(strengthAt(ix, fili.t + (fire.t - fili.t) * 0.3)!.main).toBe(100000);
    /* outside the counted war the counter is not shown: no count of 1812 stands over 1805 or 1814 */
    expect(strengthAt(ix, 0)).toBeNull(); expect(strengthAt(ix, ch('eve').timelineStart)).toBeNull();
    expect(strengthAt(ix, ch('campaign-1813').timelineStart + 1e-6)).toBeNull(); expect(strengthAt(ix, 1)).toBeNull();
    let last = Infinity;                                    // the count never grows, but for Minard's own bump at Smorgon
    for (let i = 0; i <= 400; i++) { const s = strengthAt(ix, from + (to - from - 1e-6) * i / 400)!; expect(s.total).toBeLessThanOrEqual(last + 2500); last = s.total; }
  });
  it('keeps every line still while the date on the screen stands still', () => {
    const ix = loadEra(era1812);
    ix.beats.forEach((key, n) => {
      const next = ix.beats[n + 1];
      if (!next) return;
      const takeoff = next.t - (next.t - key.t) * key.travel;
      const a = key.t + 1e-6, b = takeoff - 1e-6;
      expect(ix.dayOfT(a)).toBe(ix.dayOfT(b));
      for (const k of ix.tracks) expect(progressAt(k, ix.dayOfT(b))).toBe(progressAt(k, ix.dayOfT(a)));
    });
  });
  it('has the Grande Armée where it was on the day of a scene', () => {
    const ix = loadEra(era1812);
    const scene = (what: string): number => ix.beats.find((b) => b.what === what)!.t + 1e-6;
    const place = (id: string): { lat: number; lng: number } => ix.places.find((p) => p.id === id)!.coord;
    /* going in: at Smolensk on the days of the battle, on the field of Borodino on the day of the battle, in Moscow on 2 (14) September */
    expect(distanceKm(headOf(ix, 'grande-armee-1-in', scene('Смоленское сражение')), place('smolensk'))).toBeLessThan(5);
    expect(distanceKm(headOf(ix, 'grande-armee-1-in', scene('Бородинское сражение')), place('borodino'))).toBeLessThan(3);
    expect(distanceKm(headOf(ix, 'grande-armee-1-in', scene('Оставление Москвы. Пожар')), place('moscow'))).toBeLessThan(1);
    /* coming out: before Maloyaroslavets on 12 (24) October, at the crossing at Studyonka, over the Niemen at Kovno */
    expect(distanceKm(headOf(ix, 'grande-armee-1-out', scene('Сражение под Малоярославцем')), place('maloyaroslavets'))).toBeLessThan(5);
    expect(distanceKm(headOf(ix, 'grande-armee-1-out', scene('Переправа через Березину')), place('studyonka'))).toBeLessThan(2);
    expect(distanceKm(headOf(ix, 'grande-armee-1-out', scene('Остатки армии за Неманом')), place('kovno'))).toBeLessThan(1);
    /* and every town a ribbon is pinned to lies on the ribbon itself: the line is drawn through its towns, not past them */
    const main = ix.tracks.find((k) => k.id === 'grande-armee-1-out')!;
    for (const id of ['maloyaroslavets', 'mozhaisk', 'vyazma', 'smolensk', 'orsha', 'studyonka', 'vilna', 'kovno']) {
      const c = place(id);
      expect(Math.min(...main.points.map((v) => distanceKm(vecToLl(v), c))), id).toBeLessThan(4);
    }
  });
  it('moves every line forwards only', () => {
    const ix = loadEra(era1812);
    for (const k of ix.tracks) {
      expect(k.keys.length).toBeGreaterThanOrEqual(2);
      k.keys.forEach((key, i) => { if (i) { expect(key.day).toBeGreaterThanOrEqual(k.keys[i - 1]!.day); expect(key.along).toBeGreaterThanOrEqual(k.keys[i - 1]!.along); } });
      let last = -1;
      for (let i = 0; i <= 200; i++) { const p = progressAt(k, ix.dayOfT(i / 200)); expect(p).toBeGreaterThanOrEqual(last - 1e-9); last = p; }
    }
  });
  it('refuses a misspelt field and a date that does not agree with itself', () => {
    const broken = JSON.parse(JSON.stringify(era1812));
    broken.chapters[2].dateDisplay = '26 августа (8 сентября) 1812 г.';
    expect(checkEra(broken).errors.join(' ')).toMatch(/расходится с датой/);
    const typo = JSON.parse(JSON.stringify(era1812));
    typo.chapters[0].titel = 'Неман';
    expect(checkEra(typo).errors.length).toBeGreaterThan(0);
  });
  /* schema 2.4 (a proposal): the look of a person */
  it('draws a person only from the sources: a colour needs the words for it, a rider a horse, a suite its battle', () => {
    const pkg = verdict.pkg!;
    const nap = pkg.people!.find((p) => p.id === 'napoleon')!, kut = pkg.people!.find((p) => p.id === 'kutuzov')!;
    expect(nap.figure?.drawing.headgear).toBe('bicorne');
    expect(kut.figure?.drawing.coat).toBe('unknown');           // no witness names the colour of his frock coat
    for (const p of pkg.people!) for (const q of p.figure?.parts ?? []) expect(['documented', 'mentioned', 'reconstruction']).toContain(q.evidence);
    for (const id of ['francis-i', 'frederick-william-iii', 'charles-xiii', 'karl-johan', 'mahmud-ii', 'prince-regent', 'madison']) expect(pkg.people!.find((p) => p.id === id)?.realm, id).toBeTruthy();
    const edit = (f: (p: Record<string, any>) => void): string => { const c = JSON.parse(JSON.stringify(era1812)); f(c.people.find((p: { id: string }) => p.id === 'kutuzov')); return checkEra(c).errors.join(' '); };
    expect(edit((p) => { p.figure.drawing.coat = '#1f3d2b'; p.figure.parts = p.figure.parts.filter((q: { part: string }) => q.part !== 'coat'); })).toMatch(/цвет мундира без слов источника/);
    expect(edit((p) => { delete p.figure.horse; })).toMatch(/верхом, а конь не описан/);
    expect(edit((p) => { p.figure.suite[0].battleId = 'nowhere'; })).toMatch(/нет сражения «nowhere»/);
    expect(edit((p) => { p.figure.postures[0].to = '04:00'; })).toMatch(/конец не позже начала/);
    expect(edit((p) => { p.figure.parts[0].provenance.sourceId = 'no-such-book'; })).not.toBe('');
  });
  it('still reads a cartridge of 2.3 without a look', () => {
    const c = JSON.parse(JSON.stringify(era1812));
    c.schemaVersion = '2.3';
    for (const b of c.battles) for (const f of b.features) delete f.gone;          // a field of 2.9
    for (const p of c.people) { delete p.figure; delete p.realm; }
    expect(checkEra(c).errors).toEqual([]);
    expect(loadEra(c).people.size).toBe(c.people.length);
  });
});

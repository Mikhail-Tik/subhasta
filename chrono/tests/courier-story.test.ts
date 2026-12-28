/* F-45: the courier's lived story — what he can have seen (story/courier/facts.ts), what the world remembers (memory.ts), how he
   is asked (asking.ts), and his own report beside the real one (report.ts). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createHeed, TALK, TALK_CHEST, TALK_NECK } from '../src/field3d/room/heed';
import type { Figure } from '../src/types/sandbox';
import { era1812 } from '../src/data/eras/1812';
import { ASKING_BASIS, answer, rumours, TORZHOK, turn } from '../src/story/courier/asking';
import { EXAM, factOf, FACTS } from '../src/story/courier/facts';
import { decode, encode, errand, fresh, has, saw, sawAt, tell, unseen } from '../src/story/courier/memory';
import { compare, REAL, STANDING } from '../src/story/courier/report';
import { asking, deskOf, forget, fromAddress, recall, withMemory } from '../src/story/courier/station';
import { torzhok1812 } from '../src/data/eras/timemachine/torzhok-1812';
import type { SynchronyCartridge } from '../src/types/chronoglobe';

const pkg = era1812 as unknown as SynchronyCartridge, whole = JSON.stringify(pkg);
const master = TORZHOK.find((a) => a.id === 'torzhok-master')!, driver = TORZHOK.find((a) => a.id === 'torzhok-driver')!, traveller = TORZHOK.find((a) => a.id === 'torzhok-traveller')!;

describe('what the courier can have seen', () => {
  it('every fact stands on a citation the cartridge itself carries: the same source, the same place, the same mark', () => {
    const library = new Set(pkg.sources.map((s) => s.id));
    expect(FACTS.length).toBeGreaterThanOrEqual(9);
    expect(new Set(FACTS.map((f) => f.id)).size).toBe(FACTS.length);
    for (const f of FACTS) {
      expect(f.said.length, f.id).toBeLessThanOrEqual(70);
      if (!f.provenance.length) { expect(f.basis, f.id).toMatch(/допущение редакции/); continue; }
      for (const p of f.provenance) {
        expect(library.has(p.sourceId), `${f.id}: ${p.sourceId}`).toBe(true);
        expect(p.certainty, f.id).not.toBe('U');
        expect(whole.includes(JSON.stringify(p.citationDetail).slice(1, -1)), `${f.id}: ${p.citationDetail}`).toBe(true);
      }
    }
    /* the words taken from the report are the report's own, as the cartridge has them */
    const node = pkg.synchrony.find((n) => n.id === REAL.node)!;
    expect(node.excerpt!.text).toBe(REAL.text);
    expect(node.provenance).toMatchObject(REAL.provenance);
    for (const id of ['all-day', 'losses', 'batteries']) expect(REAL.text.toLowerCase()).toContain(factOf(id)!.said.replace(/\.$/, '').split(' ').slice(-2).join(' ').toLowerCase());
    expect(node.context).toContain('без строк об отступлении за Можайск');
  });

  it('the exam\'s item is the codifier\'s own, as the chapters cite it', () => {
    expect(whole).toContain(EXAM.wording); expect(EXAM.provenance).toMatchObject({ sourceId: 'fipi-oge-2026-history', certainty: 'V' });
    expect(pkg.sources.some((s) => s.id === EXAM.provenance.sourceId)).toBe(true);
  });
});

describe('what the world remembers', () => {
  it('a thing seen twice is seen once; a thing unknown is not seen; the code gives the memory back', () => {
    let m = fresh();
    m = saw(saw(m, 'retreat'), 'retreat'); expect(m.seen).toEqual(['retreat']);
    expect(saw(m, 'no-such')).toBe(m);
    m = tell(tell(m, 'torzhok-master', 'who', null), 'torzhok-driver', 'bagration', 'retreat');
    const back = decode(encode(m));
    expect(back).toEqual(m);
    expect(decode('')).toEqual(fresh()); expect(decode('zz_x.y')).toEqual(fresh());
    /* an answer given again replaces the first */
    expect(tell(m, 'torzhok-master', 'who', 'retreat').told.filter((t) => t.to === 'torzhok-master')).toHaveLength(1);
  });

  it('a first pass has what the errand and the camp give; the field and the road are left to come back for', () => {
    const m = errand();
    expect(has(m, 'commander')).toBe(true); expect(has(m, 'sealed')).toBe(true); expect(has(m, 'all-day')).toBe(true);
    expect(has(m, 'left-wing')).toBe(false); expect(has(m, 'retreat')).toBe(false);
    expect(unseen(m)).toEqual([{ at: 'field', count: 4 }, { at: 'road', count: 1 }]);
    expect(unseen(sawAt(sawAt(m, 'field'), 'road'))).toEqual([]);
  });
});

describe('the courier is asked', () => {
  it('he can answer only with what he has seen, or keep silent', () => {
    const m = errand(), t = turn(master, m);
    expect(t.kind).toBe('ask');
    if (t.kind !== 'ask') return;
    expect(t.line).toBe(master.questions[0]!.ask);
    /* his lines are this question's own, and only those whose fact he has seen */
    expect(t.options.map((o) => o.fact)).toEqual(['commander', 'first-army', 'sealed', null]);
    expect(t.options.map((o) => o.label)).toEqual(['От главнокомандующего, князя Кутузова.', 'Из армии. Первой армией командует Барклай-де-Толли.', 'Государю. А что в нём — не знаю: запечатан.', 'Промолчать']);
    expect(t.options.some((o) => o.fact === 'left-wing')).toBe(false);
    expect(answer(master, m, 'left-wing')).toBeNull();
  });

  it('an answer to the point is taken as said; one beside it is asked about once more; a second such is taken his own way — and heard again as a rumour', () => {
    let m = errand();
    const exact = answer(master, m, 'commander')!;
    expect(exact).toMatchObject({ exact: true, mis: false }); expect(exact.line).toMatch(/князя Кутузова/);
    m = exact.memory;
    /* the next question; an answer beside the point */
    const beside = answer(master, m, 'sealed')!;
    expect(beside).toMatchObject({ exact: false, mis: false }); expect(beside.line).toBe(master.questions[1]!.again);
    const again = turn(master, beside.memory);
    expect(again.kind === 'ask' && again.again).toBe(true);
    const mis = answer(master, beside.memory, 'commander')!;
    expect(mis).toMatchObject({ exact: false, mis: true }); expect(mis.line).toMatch(/наша взяла/);
    expect(turn(master, mis.memory)).toEqual({ kind: 'done' });
    expect(rumours(TORZHOK, mis.memory)).toEqual([{ from: 'torzhok-master', text: 'Смотритель сказывал: под Можайском наша взяла.' }]);
    /* asked once more and answered to the point: no rumour */
    const mended = answer(master, beside.memory, 'all-day')!;
    expect(mended.exact).toBe(true); expect(rumours(TORZHOK, mended.memory)).toEqual([]);
    /* silence closes a question without a rumour */
    const hush = answer(traveller, errand(), null)!;
    expect(hush.line).toBe('Не смею настаивать.'); expect(turn(traveller, hush.memory)).toEqual({ kind: 'done' }); expect(rumours(TORZHOK, hush.memory)).toEqual([]);
  });

  it('what he has not seen he cannot tell: the driver\'s question is answered only by one who has been on the field', () => {
    const first = errand();
    expect(driver.questions[0]!.wants).toEqual(['left-wing']);
    expect(turn(driver, first).kind === 'ask' && turn(driver, first)).toMatchObject({ options: expect.not.arrayContaining([expect.objectContaining({ fact: 'left-wing' })]) });
    const beenThere = sawAt(first, 'field');
    expect(answer(driver, beenThere, 'left-wing')).toMatchObject({ exact: true });
    expect(answer(driver, beenThere, 'left-wing')!.line).toMatch(/Ранен, тяжело/);
  });

  it('the askers\' words are ours and state no fact of their own: every fact they want is a fact of the list, and the basis says whose words they are', () => {
    expect(ASKING_BASIS).toMatch(/реконструкция/); expect(ASKING_BASIS).toMatch(/не цитаты/);
    const ids = new Set(FACTS.map((f) => f.id));
    for (const a of TORZHOK) for (const q of a.questions) {
      for (const w of q.wants) { expect(ids.has(w), `${a.id}/${q.id}`).toBe(true); expect(q.takes[w], `${a.id}/${q.id}/${w}`).toBeTruthy(); }
      for (const line of [q.ask, q.again, q.silent, q.mis.heard, q.mis.rumour, ...Object.values(q.takes), ...q.replies.map((r) => r.say)]) { expect(line.length, line).toBeLessThanOrEqual(110); expect(line, line).not.toMatch(/\d{2,}/); }
      /* the rider's lines to this question: each made of a fact of the list; every fact that answers it has its line; at least one line is beside the point */
      for (const r of q.replies) expect(ids.has(r.fact), `${a.id}/${q.id}/${r.fact}`).toBe(true);
      for (const w of q.wants) expect(q.replies.some((r) => r.fact === w), `${a.id}/${q.id}/${w}`).toBe(true);
      expect(q.replies.some((r) => !q.wants.includes(r.fact)), `${a.id}/${q.id}`).toBe(true);
      expect(new Set(q.replies.map((r) => r.fact)).size).toBe(q.replies.length);
    }
    expect(new Set(TORZHOK.map((a) => a.id)).size).toBe(3);
  });
});

describe('his own report beside the real one', () => {
  it('each thing he chose is laid beside the report: in it, cut when it was printed, or not in the part the cartridge carries', () => {
    for (const f of FACTS) expect(STANDING[f.id], f.id).toBeTruthy();
    const c = compare(['retreat', 'all-day', 'left-wing', 'retreat']);
    expect(c.rows.map((r) => [r.fact, r.standing])).toEqual([['retreat', 'cut-in-print'], ['all-day', 'in-report'], ['left-wing', 'not-in-excerpt']]);
    expect(c.rows[0]!.word).toMatch(/выпущено при печати в «Северной почте»/);
    expect(c.rows[2]!.word).toMatch(/в выдержке рапорта, которая есть в пакете, этого нет/);
    /* what the report says and his does not */
    expect(c.missing.map((r) => r.fact)).toEqual(['losses', 'batteries']);
    expect(compare([]).missing.map((r) => r.fact)).toEqual(['all-day', 'losses', 'batteries', 'retreat']);
    expect(REAL.after).toMatch(/30 августа \(11 сентября\)/); expect(REAL.provenance.certainty).toBe('S');
  });
});

describe('at the station of the scene', () => {
  it('the people who ask are people of the scene; the others ask nothing', () => {
    const ids = new Set((torzhok1812.people ?? []).map((f) => f.id));
    for (const a of TORZHOK) expect(ids.has(a.id), a.id).toBe(true);
    forget();
    expect(asking('torzhok-1812', 'torzhok-groom', () => undefined)).toBeNull();
    expect(asking('fili-1812', 'torzhok-master', () => undefined)).toBeNull();
    /* the scene says what in it is a tale's, and whose the people's words are */
    expect(torzhok1812.gaps.join(' ')).toMatch(/Слова людей станции сочинены редакцией/);
    expect(torzhok1812.lede.evidence).toBe('reconstruction');
    for (const it of torzhok1812.items) if (it.caption.evidence === 'mentioned') expect(it.caption.basis, it.id).toMatch(/Повесть 1830 года/);
  });

  it('a card asks, takes an answer, says what was made of it, and is shown anew; the stationmaster then lays the report beside the real one', () => {
    forget();
    let shown = 0;
    const card = () => asking('torzhok-1812', 'torzhok-master', () => { shown++; })!;
    let c = card();
    expect(c.who).toBe('Станционный смотритель'); expect(c.reply).toBe(''); expect(c.report).toBeNull();
    expect(c.question!.line).toMatch(/От кого пакет/);
    expect(c.left).toMatch(/Вы не видели: поле сражения, дорогу за Можайском/);
    expect(c.basis).toMatch(/реконструкция/); expect(c.basis).toMatch(/ОГЭ, история, 4\.2/);
    c.pick('commander'); expect(shown).toBe(1);
    c = card(); expect(c.reply).toMatch(/князя Кутузова/); expect(c.question!.line).toMatch(/большое дело/);
    c.pick('sealed'); c = card(); expect(c.question!.line).toMatch(/Само дело — было/); expect(c.reply).toBe('');
    c.pick('sealed'); c = card();
    expect(c.question).toBeNull(); expect(c.reply).toMatch(/наша взяла/);
    /* the rumour is heard from the others, not from the man who made it */
    expect(c.rumours).toEqual([]);
    expect(asking('torzhok-1812', 'torzhok-traveller', () => undefined)!.rumours).toEqual(['Смотритель сказывал: под Можайском наша взяла.']);
    /* the report: only what he has seen can go into it */
    const rep = c.report!;
    expect(rep.facts.map((f) => f.id)).toEqual(recall().seen.map((id) => id).sort((a, b) => FACTS.findIndex((f) => f.id === a) - FACTS.findIndex((f) => f.id === b)));
    expect(rep.compared).toBeNull();
    rep.toggle('all-day'); card().report!.lay();
    const laid = card().report!;
    expect(laid.facts.find((f) => f.id === 'all-day')!.on).toBe(true);
    expect(laid.compared!.rows.map((r) => r.standing)).toEqual(['in-report']);
    expect(laid.compared!.missing.map((r) => r.fact)).toEqual(['losses', 'batteries', 'retreat']);
    expect(laid.real.text).toBe(REAL.text); expect(laid.real.source.provenance[0]).toMatchObject({ sourceId: 'c10-bogdanovich-t2-1859-doc', certainty: 'S' });
    forget();
    expect(card().reply).toBe(''); expect(card().question!.line).toMatch(/От кого пакет/);
  });
});

describe('the rider in the page\'s address', () => {
  it('the memory rides in the address beside the scene\'s route, and a link gives it back', () => {
    const m = tell(sawAt(errand(), 'field'), 'torzhok-driver', 'bagration', 'left-wing'), code = encode(m);
    const href = withMemory('https://example.org/chrono/index.html?lang=ru#ground-torzhok-1812', code);
    const u = new URL(href);
    /* the path, the other parameters and the scene's route are as they were */
    expect(u.pathname).toBe('/chrono/index.html'); expect(u.searchParams.get('lang')).toBe('ru'); expect(u.hash).toBe('#ground-torzhok-1812');
    /* (the code keeps what was seen, not the order it was seen in) */
    const back = decode(fromAddress(u.search));
    expect([...back.seen].sort()).toEqual([...m.seen].sort()); expect(back.told).toEqual(m.told);
    expect(fromAddress('')).toBe(''); expect(fromAddress('?other=1')).toBe('');
    /* set again, it is replaced, not doubled */
    expect(new URL(withMemory(href, encode(errand()))).searchParams.getAll('courier')).toHaveLength(1);
  });
});

describe('the talk in the scene (no card, no test)', () => {
  const src = (p: string): string => readFileSync(join(__dirname, '..', 'src', p), 'utf8');
  const master = (torzhok1812.people ?? []).find((f) => f.id === 'torzhok-master') as Figure;
  const rules = { armed: () => false, named: () => false, seat: 0.45 };
  const own = { yaw: 0, pitch: 0, chest: 0, hold: 0 };

  it('one spoken with turns to the rider — head, and the chest after it — and keeps his eyes on him, whatever he was busy with', () => {
    /* the rider stands two metres off, well to the stationmaster's side */
    const stand = (heed: ReturnType<typeof createHeed>, steps = 60): { yaw: number; chest: number } => {
      const side = { x: master.at[0] + 0.4, z: master.at[1] - 2.0 };
      let r = own;
      for (let i = 0; i <= steps; i++) { heed.see({ ...side, space: master.space, open: new Set([master.space]), afoot: true }); r = heed.look(master, own, 100 + i * 0.1); }
      return { yaw: r.yaw, chest: r.chest };
    };
    const busy = createHeed(rules), spoken = createHeed(rules);
    spoken.address(master.id);
    const a = stand(busy), b = stand(spoken);
    /* at his book he gives a glance at most; spoken with, he has turned: the head far round, the chest with it */
    expect(Math.abs(b.yaw)).toBeGreaterThan(0.6); expect(Math.abs(b.yaw)).toBeLessThanOrEqual(TALK_NECK + 1e-6);
    expect(Math.abs(b.chest)).toBeGreaterThan(0.25); expect(Math.abs(b.chest)).toBeLessThanOrEqual(TALK_CHEST + 1e-6);
    expect(Math.abs(b.yaw)).toBeGreaterThan(Math.abs(a.yaw) + 0.2);
    expect(spoken.attention(master.id)).toBeGreaterThan(0.95);
    /* the talk over, he goes back to his book */
    spoken.address(null);
    expect(Math.abs(stand(spoken, 120).yaw)).toBeLessThan(Math.abs(b.yaw));
    expect(TALK).toBe(5);
  });

  it('the stationmaster faces the one who comes in at the door; his book lies before him', () => {
    const room = torzhok1812.spaces.find((s) => s.id === 'room')!, door = room.doors[0]!.at;
    /* he stands beyond the table from the door, and the way he faces is towards it (turn −90: east) */
    expect(master.at[0]).toBeLessThan(door[0] - 2); expect(master.turn).toBe(-90);
    const book = torzhok1812.items.find((i) => i.id === 'book')!;
    expect(book.at[0]).toBeGreaterThan(master.at[0]); expect(book.at[0] - master.at[0]).toBeLessThan(1.0);
    /* the eye of one who enters looks at him */
    expect(room.aim[0]).toBeCloseTo(master.at[0] + 0.24, 1);
  });

  it('one who asks is spoken with in the scene: his words by his head, the answers as lines of speech, the card one touch away', () => {
    const index = src('field3d/room/index.ts'), ui = src('field3d/room/ui.ts'), css = src('field3d/room/room.css');
    expect(index).toMatch(/if \(asking\(data\.id, who\.id, \(\) => undefined\)\) \{ ui\.hideFigure\(\); talkWith = who; left\.delete\(who\.id\); talkView\(\); return; \}/);
    expect(index).toContain('heed?.address(who.id);');
    expect(index).toContain('ui.talk(a, { source: () => showCard(who, true), close: () => endTalk(), report: () => openDesk(who) });');
    /* he speaks first when the rider comes up on foot; the talk ends when the rider walks off */
    expect(index).toMatch(/else if \(far < \(held \? 2\.6 : 2\.3\) && turned && \(!held \|\| before\(p\.x, p\.z, far\) > 0\.7\) && !left\.has\(f\.id\) && !mute\.has\(f\.id\)\) \{\s+const a = asking\(data\.id, f\.id, \(\) => undefined\);\s+if \(a\?\.question \|\| a\?\.report\) \{ talkWith = f; talkView\(\); break; \}\s+mute\.add\(f\.id\);/);
    /* the talk passes on only when the rider has turned from the one he speaks with */
    expect(index).toMatch(/const turned = !held \|\| before\(held\.x, held\.z, heldFar\) < 0\.3;/);
    /* one the rider has walked off from, or sent away, does not speak again till the rider has been well away */
    expect(index).toMatch(/const endTalk = \(\): void => \{ if \(talkWith\) \{ left\.add\(talkWith\.id\); talkWith = null; talkView\(\); \} \};/);
    expect(index).toMatch(/if \(!afoot \|\| talkWith\.space !== state\.space \|\| Math\.hypot\(p\.x - x, p\.z - z\) > TALK\) endTalk\(\);/);
    expect(index).toMatch(/ui\.talkAt\(\(headAt\.x \* 0\.5 \+ 0\.5\) \* host\.clientWidth/);
    /* the answers read as speech, not as boxes: a dash before each, no border but one hairline beside them */
    expect(ui).toMatch(/o\.fact \? `— \$\{tie\(o\.label\)\}` : o\.label/);
    expect(css).toMatch(/\.rm-talk-opt\{pointer-events:auto;text-align:left;min-height:32px;padding:5px 0;border:0;background:none;/);
    expect(css).toMatch(/\.rm-talk-opts\{[^}]*border-left:1px solid rgba\(255,255,255,\.14\)\}/);
    expect(ui).toMatch(/button\('rm-talk-src', 'Источник', 'Источник: на чём стоят ответы и чьи это слова', on\.source\)/);
  });
});

describe('each asks about his own, and the rider answers that very question', () => {
  it('no two questions offer the same lines; a line is the rider\'s only when he has seen its fact', () => {
    const all = TORZHOK.flatMap((a) => a.questions);
    const sets = all.map((q) => q.replies.map((r) => r.say).join('|'));
    expect(new Set(sets).size).toBe(all.length);
    /* no line of the rider's is said to two different questions */
    const lines = all.flatMap((q) => q.replies.map((r) => r.say));
    expect(new Set(lines).size).toBe(lines.length);
    /* the traveller's question: a first pass has no answer to the point — the road was not looked at */
    const first = turn(traveller, errand());
    expect(first.kind === 'ask' && first.options.map((o) => o.fact)).toEqual(['commander', 'all-day', null]);
    const seenRoad = turn(traveller, sawAt(errand(), 'road'));
    expect(seenRoad.kind === 'ask' && seenRoad.options[0]).toEqual({ fact: 'retreat', label: 'Отходит за Можайск.' });
    /* a line that is not this question's cannot be given to it */
    expect(answer(traveller, sawAt(errand(), 'field'), 'losses')).toBeNull();
  });

  it('the report is written on the table: the scene names the thing it lies by, and the real report\'s edition is among the sources', () => {
    forget();
    expect(deskOf('torzhok-1812')).toBe('book'); expect(deskOf('fili-1812')).toBe('');
    expect(torzhok1812.items.some((i) => i.id === 'book' && i.space === 'room')).toBe(true);
    const c0 = asking('torzhok-1812', 'torzhok-master', () => undefined)!;
    c0.pick('commander'); asking('torzhok-1812', 'torzhok-master', () => undefined)!.pick('all-day');
    const done = asking('torzhok-1812', 'torzhok-master', () => undefined)!;
    expect(done.question).toBeNull(); expect(done.report).not.toBeNull();
    expect(done.sources.at(-1)!.provenance[0]).toMatchObject({ sourceId: 'c10-bogdanovich-t2-1859-doc' });
    const index = readFileSync(join(__dirname, '..', 'src', 'field3d', 'room', 'index.ts'), 'utf8'), ui = readFileSync(join(__dirname, '..', 'src', 'field3d', 'room', 'ui.ts'), 'utf8'), css = readFileSync(join(__dirname, '..', 'src', 'field3d', 'room', 'room.css'), 'utf8');
    expect(index).toContain('report: () => openDesk(who) });');
    expect(index).toMatch(/eye\.enter\(boundsOf\(sp\.id\), deskStand\.clone\(\), deskPoint\.clone\(\), 58, false\);/);
    expect(index).toMatch(/if \(eye\.flying \|\| inHand \|\| deskWith\.space !== state\.space \|\| \(!eye\.arriving && Math\.hypot\(deskStand\.x - x, deskStand\.z - z\) > 1\.1\)\) closeDesk\(\);/);
    /* two sheets of the package's parchment, ink on them; the real one is laid only when asked for */
    expect(css).toMatch(/\.rm-paper\{[^}]*background:#F2ECE1;color:#2b2622;/);
    expect(ui).toContain("deskBox.replaceChildren(own, ...(rep.compared ? [real] : []), say);");
    /* while one is spoken with or the sheet is written, the bar, the titles and the page's switch are put away — and come back after */
    expect(css).toMatch(/\[data-talk\] \.rm-coach,\[data-talk\] \.rm-toast,\[data-talk\] \.rm-head,\[data-talk\] \.rm-quest,\[data-talk\] \.rm-bar,\[data-talk\] \.rm-marks\{opacity:0;pointer-events:none;/);
    expect(ui).toMatch(/if \(!a \|\| !on\) \{ talkBox\.replaceChildren\(\); if \(deskBox\.hidden\) away\(false\); return; \}/);
    /* the lines stand on a soft dusk of their own: readable on a window as on dark logs */
    expect(css).toMatch(/\.rm-talk::before\{content:'';position:absolute;inset:-34px -52px -30px -46px;z-index:-1;/);
    forget();
  });
});

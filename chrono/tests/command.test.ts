/* BOARD F-44, a draft: the viewer commands as Count Воронцов — the first order, hold the fire or give the volley (field3d/command.ts;
   data/stories/command-borodino-1812.ts; chrono/briefs/voroncov.md §2). What is kept: nothing aims at his own; the order changes only what is near
   (the second of the volley, who of the enemy's nearest fall — falls the day was to have anyway); an order takes its seconds to become a volley;
   every word on the screen says it is a reconstruction; and the draft is entered by its address alone. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as D from '../src/data/stories/command-borodino-1812';
import { battalionOf, courseAt, giveOrder, ordersFrom, poseOf, reckon, screenAt, volleySound } from '../src/field3d/command';
import { EFFECTIVE, SURE } from '../src/field3d/musket';
import { SOUND_SPEED } from '../src/field3d/ranksound';
import { VOLLEY_AT } from '../src/field3d/shared/hold';

const src = (...p: string[]): string => readFileSync(join(__dirname, '..', 'src', ...p), 'utf8');
const at = { x: 1000, z: -200 };

describe('the count\'s first order: the data', () => {
  it('the battalion stands in line before him to the right, its front to where the column comes from; an order moves nobody', () => {
    const b = battalionOf(D, at), f = (D.FRONT * Math.PI) / 180;
    expect(b.files).toBe(Math.ceil(D.BATTALION.men / D.BATTALION.ranks)); expect(b.width).toBeCloseTo(b.files * 0.62, 6); expect(b.yaw).toBeCloseTo(f, 9);
    /* the left flank: so far to his right and ahead of him; the centre half a front farther to the right */
    const ahead = (p: { x: number; z: number }): number => (p.x - at.x) * Math.sin(f) - (p.z - at.z) * Math.cos(f), right = (p: { x: number; z: number }): number => (p.x - at.x) * Math.cos(f) + (p.z - at.z) * Math.sin(f);
    expect(ahead(b.left)).toBeCloseTo(D.BATTALION.ahead, 6); expect(right(b.left)).toBeCloseTo(D.BATTALION.right, 6); expect(right(b.centre)).toBeCloseTo(D.BATTALION.right + b.width / 2, 6);
    const rest = poseOf(D, at, null, 5000), hold = poseOf(D, at, { kind: 'hold', at: 4990 }, 5000), fire = poseOf(D, at, { kind: 'volley', at: 4990 }, 5000);
    for (const p of [rest, hold, fire]) { expect([p.x, p.z, p.yaw, p.form, p.gait, p.alive]).toEqual([b.centre.x, b.centre.z, b.yaw, 'line', 'fire', 1]); }
    /* at rest and with the fire held, its volley is far ahead: the field's drill keeps the muskets at rest (shared/hold.ts: before `ready`) */
    expect(rest.volley! - 5000).toBeGreaterThan(1000); expect(hold.volley! - 5000).toBeGreaterThan(1000);
    /* the volley: the muskets are levelled `present` seconds after the word and fired with the field's own delay after that */
    expect(fire.volley).toBe(4990 + D.CHAIN.present);
    expect(D.CHAIN.fire - D.CHAIN.present).toBeCloseTo(1.2, 6);
    expect(src('field3d', 'crowd.ts')).toContain('flash = smoothstep(1.2, 1.24, tau) * (1.0 - smoothstep(1.24, 1.36, tau));');
    /* when the word is given no musket has yet left its rest: nothing jumps (the first comes to the shoulder 12 s before the muskets are levelled) */
    expect(-D.CHAIN.present).toBeLessThan(-16); expect(VOLLEY_AT.ready).toBe(-12);
    expect(D.CHAIN.ready).toBeCloseTo(D.CHAIN.present + VOLLEY_AT.ready, 6);
  });

  it('the sheet\'s distances are the musket\'s own, and what falls goes by them', () => {
    expect([D.SURE, D.EFFECTIVE]).toEqual([SURE, EFFECTIVE]);
    expect(D.fallsAt(300)).toBe(D.FALL.luck); expect(D.fallsAt(250.1)).toBe(D.FALL.luck); expect(D.fallsAt(249)).toBe(D.FALL.effect); expect(D.fallsAt(150)).toBe(D.FALL.sure); expect(D.fallsAt(60)).toBe(D.FALL.sure);
    expect(D.FALL.luck).toBeLessThan(D.FALL.effect); expect(D.FALL.effect).toBeLessThan(D.FALL.sure);
    expect(D.volleyLine(262)).toMatch(/^Залп на 260 м\. Дальше двухсот пятидесяти пуля ложится как придётся/);
    expect(D.volleyLine(233)).toMatch(/^Залп на 235 м: огонь действительный, но не верный/);
    expect(D.volleyLine(120)).toMatch(/на верный выстрел/);
    /* those who fall are falls the day was to have anyway (army.ts `strike`): the card says so, and says the share is ours */
    expect(D.BASIS.join(' ')).toMatch(/Сколько падает от залпа — допущение: источника на долю попаданий у нас нет\. Падают те, кому по реконструкции потерь предстояло выбыть в этот день: потери дня не меняются\./);
    expect(src('field3d', 'view.ts')).toMatch(/fell: \(n\) => \{ let done = 0; for \(const man of before\(\)\.foes\) \{ if \(done >= n\) break; if \(army\.strike\(man\.row, whereFallen\(man, /);
  });

  it('the officers\' story: three courses, each from its own second; every step in its order; nobody is given a name or a sourced word', () => {
    const v = D.VIGNETTE, story = v.tales.stories[0]!;
    expect(v.people.map((p) => p.id)).toEqual(['kombat', 'adjutant']);
    expect([D.COURSE.wait, D.COURSE.volley, D.COURSE.hold]).toEqual([0, 100, 200]);
    for (const [who, part] of Object.entries(story.cast)) {
      expect(part.steps[0]!.t, who).toBe(0);
      for (let n = 1; n < part.steps.length; n++) expect(part.steps[n]!.t, `${who} ${n}`).toBeGreaterThan(part.steps[n - 1]!.t);
      /* each course begins with a step of its own, at its first second */
      for (const c of [D.COURSE.volley, D.COURSE.hold]) expect(part.steps.some((s) => s.t === c), `${who} ${c}`).toBe(true);
      /* and the waiting ends well before the next course begins */
      expect(Math.max(...part.steps.filter((s) => s.t < D.COURSE.volley).map((s) => s.t)), who).toBeLessThan(30);
    }
    for (const p of v.people) { expect(p.note!.evidence).toBe('reconstruction'); expect(p.note!.basis).toMatch(/Кто командовал батальоном, не найдено: человек без имени/); expect(p.note!.text).not.toMatch(/[А-Я][а-я]+ [А-Я]\. [А-Я]\./); }
    const notes = [story.tells, ...v.people.flatMap((p) => p.does ?? []).map((d) => d.note), ...Object.values(story.cast).flatMap((r) => r.steps.map((s) => (typeof s.does === 'object' ? s.does.note : undefined)))].filter((n): n is NonNullable<typeof n> => !!n);
    expect(notes.length).toBeGreaterThan(15);
    for (const n of notes) { expect(n.evidence, n.text).toBe('reconstruction'); expect(n.basis!.length, n.text).toBeGreaterThan(20); }
    /* the place and the minute are a draft's, and the card says where his own note puts him */
    expect(story.tells.basis).toMatch(/Место и минута — допущение черновика\. По записке самого Воронцова он «почти в 8 часов утра» был «лично в центре»/);
  });

  it('what is said: the words of command say where they are from and that the page was not read; the rest are ours; the count is given no sourced word', () => {
    const commands = D.SAID.filter((q) => q.kind === 'command').map((q) => q.text);
    expect(commands).toEqual(['«Батальон — товьсь!»', '«Кладьсь!»', '«Пли!»', '«Жай!»']);
    for (const q of D.SAID) {
      expect(q.basis.length, q.text).toBeGreaterThan(15);
      if (q.kind === 'command') expect(q.basis, q.text).toMatch(/устава 1811 года, как их сообщил поток источников .*с\. 224 и 226.*Страница в базе не записана и здесь не сверена: реконструкция\./);
      else expect(q.basis, q.text).toMatch(/наши|не записано/);
      expect(q.text.length, q.text).toBeLessThan(45);
    }
    expect(D.SAID.filter((q) => q.who === 'count').map((q) => q.text)).toEqual(['— Залп.', '— Ждать.']);
    /* the words come at the seconds of the chain */
    const v = (text: string): number => D.SAID.find((q) => q.course === 'volley' && q.text === text)!.t;
    expect(v('«Батальон — товьсь!»')).toBe(D.CHAIN.word); expect(v('«Кладьсь!»')).toBeLessThan(D.CHAIN.present); expect(D.CHAIN.present - v('«Кладьсь!»')).toBeLessThan(1);
    expect(v('«Пли!»')).toBeLessThan(D.CHAIN.fire); expect(D.CHAIN.fire - v('«Пли!»')).toBeLessThan(0.5); expect(v('«Жай!»')).toBeGreaterThan(D.CHAIN.fire);
    /* and the screen says of every word that it is a reconstruction */
    expect(src('field3d', 'command.ts')).toContain("mk('p', 'cg-g-cmd-tag', 'слова — реконструкция')");
    expect(D.BASIS.join(' ')).toMatch(/Звук — реконструкция из шумов: барабана и голосов в нём нет\./);
  });
});

describe('the count\'s first order: the reckoning', () => {
  const from = 28610;
  it('no word before he is asked; the volley once; the fire held may be followed by the volley', () => {
    const s = ordersFrom(from);
    expect(giveOrder(D, s, 'volley', from + D.ASKS - 0.5, 0)).toBe('no'); expect(s.order).toBeNull();
    expect(giveOrder(D, s, 'hold', from + 6, 0)).toBe('given'); expect(s.order).toEqual({ kind: 'hold', at: from + 6 });
    expect(giveOrder(D, s, 'hold', from + 8, 0)).toBe('no');
    expect(giveOrder(D, s, 'volley', from + 20, 0)).toBe('given'); expect(s.order).toEqual({ kind: 'volley', at: from + 20 });
    expect(giveOrder(D, s, 'volley', from + 25, 0)).toBe('no'); expect(giveOrder(D, s, 'hold', from + 25, 0)).toBe('no');
  });

  it('nothing aims at his own: with any of them before the front the volley is not given, and the screen says why', () => {
    const s = ordersFrom(from);
    expect(giveOrder(D, s, 'volley', from + 7, 3)).toBe('friends'); expect(s.order).toBeNull();
    const v = screenAt(D, s, from + 8, 270);
    expect(v.lines).toEqual([{ who: 'kombat', text: '«Свои перед фронтом, ваше сиятельство!»', kind: 'ours' }]); expect(v.foot).toBe('Перед фронтом свои. По своим не стреляют: залп не дан.'); expect(v.steps).toEqual([]);
    /* the word may be given again; with the front clear it is taken */
    expect(v.ask).toEqual(['volley', 'hold']);
    expect(giveOrder(D, s, 'volley', from + 14, 0)).toBe('given');
    /* and there is no order in the data that turns the battalion on anyone but the enemy before its front */
    const view = src('field3d', 'view.ts');
    expect(view).toContain("if (man.unit.u.side === 'russia') own++; else foes.push({ ...man, ahead });");
    expect(src('field3d', 'command.ts')).toContain("if (kind === 'volley' && own > 0) { s.refused = sec; return 'friends'; }");
  });

  it('an order takes its seconds: the word, the commander, the muskets to the shoulder, levelled, fired; what falls is reckoned once, at the shot', () => {
    const s = ordersFrom(from), given = from + 7;
    expect(giveOrder(D, s, 'volley', given, 0)).toBe('given');
    const on = (t: number, far = 270): string[] => { reckon(D, s, given + t, far); return screenAt(D, s, given + t, far).steps.filter((q) => q.on).map((q) => q.name); };
    expect(on(0.1)).toEqual(['слово графа']); expect(on(2)).toEqual(['слово графа', 'батальонный']); expect(on(5)).toEqual(['слово графа', 'батальонный', 'ружья к плечу']);
    expect(on(16.5)).toEqual(['слово графа', 'батальонный', 'ружья к плечу', 'кладьсь']);
    /* until the shot nothing has fallen */
    expect(s.farAtFire).toBeNull(); expect(reckon(D, s, given + 17.39, 262).fell).toBe(0);
    expect(reckon(D, s, given + D.CHAIN.fire, 262).fell).toBe(D.FALL.luck); expect(s.farAtFire).toBe(262);
    /* once: the next frames reckon nothing more */
    expect(reckon(D, s, given + 17.5, 261).fell).toBe(0); expect(reckon(D, s, given + 30, 250).fell).toBe(0);
    expect(on(18)).toEqual(['слово графа', 'батальонный', 'ружья к плечу', 'кладьсь', 'пли']);
    expect(screenAt(D, s, given + 18, 261).foot).toMatch(/^Залп на 260 м\. Дальше двухсот пятидесяти/);
    expect(screenAt(D, s, given + D.CHAIN.fire + 10, 255).foot).toBe('Дым. Колонны не видно. Батальон заряжает.');
    /* the same order a little later, the column nearer: more fall */
    const t = ordersFrom(from); giveOrder(D, t, 'volley', from + 20, 0);
    expect(reckon(D, t, from + 20 + D.CHAIN.fire, 244).fell).toBe(D.FALL.effect); expect(screenAt(D, t, from + 20 + 18, 243).foot).toMatch(/огонь действительный, но не верный/);
    /* the muskets are loaded again when the field's drill says the last man is done */
    expect(D.CHAIN.loaded - D.CHAIN.fire).toBeGreaterThanOrEqual((VOLLEY_AT.done - VOLLEY_AT.shot) / VOLLEY_AT.slow);
  });

  it('the officers go by the field\'s second; the clock moved back before the order takes the order back', () => {
    const s = ordersFrom(from);
    expect(courseAt(s, from + 3)).toEqual({ course: 'wait', t: 3 });
    giveOrder(D, s, 'volley', from + 9, 0);
    expect(courseAt(s, from + 12)).toEqual({ course: 'volley', t: 3 });
    reckon(D, s, from + 9 + D.CHAIN.fire + 1, 260); expect(s.farAtFire).toBe(260);
    expect(reckon(D, s, from + 6, 275)).toEqual({ back: true, fell: 0 }); expect(s.order).toBeNull(); expect(s.farAtFire).toBeNull();
    expect(courseAt(s, from + 6)).toEqual({ course: 'wait', t: 6 }); expect(screenAt(D, s, from + 6, 275).ask).toEqual(['volley', 'hold']);
    /* the view sets their clock from it each frame, and the battalion's pose from the same second */
    const command = src('field3d', 'command.ts'), view = src('field3d', 'view.ts');
    expect(command).toContain('const c = courseAt(this.s, sec); this.h.course(d.COURSE[c.course] + c.t);');
    expect(view).toContain('course: (clock) => this.vignettes?.ownAt(clock, this.told), front: () => before(),');
    expect(view).toContain("if (this.commandRow >= 0) crowd.set(this.commandRow, this.command ? this.command.pose(this.sec) : { x: 0, z: 0, yaw: 0, form: 'line', gait: 'halt', odometer: 0, alive: 0 });");
  });

  it('he is asked, the fire held is told what it waits for, and the draft says where it ends and what it does not change', () => {
    const s = ordersFrom(from);
    expect(screenAt(D, s, from + 2, 283).foot).toBe('Колонна Нея идёт на вас скорым шагом.'); expect(screenAt(D, s, from + 2, 283).far).toBe('до неприятеля 283 м');
    expect(screenAt(D, s, from + 6, 280).lines.map((q) => q.text)).toEqual(['«Прикажете стрелять, ваше сиятельство?»']);
    giveOrder(D, s, 'hold', from + 7, 0); reckon(D, s, from + 17, 268);
    expect(screenAt(D, s, from + 17, 268).foot).toBe('Батальон стоит. До неприятеля 270 м; верный выстрел — со ста пятидесяти.');
    expect(screenAt(D, s, from + 17, 268).steps.map((q) => q.name)).toEqual(['слово графа', 'батальонный', 'батальон ждёт']);
    expect(screenAt(D, s, from + D.RUNS + 1, 243).foot).toMatch(/^Черновик первого приказа кончается здесь\. Около восьми колонны Нея дойдут до северного люнета и будут выбиты: этого приказ не меняет\.$/);
    /* a volley given late is heard out first: its distance, the smoke, and only then the draft's last line */
    const late = ordersFrom(from); giveOrder(D, late, 'volley', from + 20, 0); reckon(D, late, from + 20 + D.CHAIN.fire, 245);
    expect(screenAt(D, late, from + 41, 244).foot).toMatch(/^Залп на 245 м: огонь действительный/); expect(screenAt(D, late, from + 50, 240).foot).toBe('Дым. Колонны не видно. Батальон заряжает.');
    expect(screenAt(D, late, from + 20 + D.CHAIN.fire + 16.5, 236).foot).toMatch(/^Черновик первого приказа кончается здесь/);
  });
});

describe('the count\'s first order: what is heard, and how one comes to it', () => {
  it('a volley is so many muskets along the front, each at its own instant, later by the distance; the same every time', () => {
    const front = Array.from({ length: 9 }, (_, k) => ({ x: 10 + k * 8, z: -5 })), a = volleySound(500, front, { x: 0, z: 0 }, 294), b = volleySound(500, front, { x: 0, z: 0 }, 294);
    expect(b).toEqual(a); expect(a.length).toBe(25);
    for (const e of a) { expect(e.kind).toBe('musket'); expect(e.at).toBeGreaterThanOrEqual(500); expect(e.at).toBeLessThan(500.45); expect(e.late).toBeCloseTo(e.far / SOUND_SPEED, 6); expect(Math.abs(e.pan)).toBeLessThanOrEqual(1); expect(e.level!).toBeGreaterThan(0.5); }
    /* twenty-four muskets and, once, the roll of the whole volley */
    expect(a.filter((e) => e.level! > 1.5).length).toBe(1); expect(a.filter((e) => e.level! <= 1).length).toBe(24);
    const sound = src('field3d', 'ranksound.ts');
    expect(sound).toContain("} else if (e.kind === 'musket') {"); expect(sound).toContain('also(list: readonly SoundEvent[]): void { this.asked.push(...list); }');
    expect(sound).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance/);
  });

  it('a draft: entered by its address alone, nothing in the menus leads to it; he is as tall as the count; the sources of the scenes about are not touched', () => {
    const view = src('field3d', 'view.ts');
    expect(view).toContain("if (typeof location !== 'undefined' && new URLSearchParams(location.search).has('count')) void this.standAsCount();");
    expect(view.match(/standAsCount\(/g)!.length).toBe(2);
    for (const f of ['main.ts', 'field3d/atlasView.ts']) expect(src(...f.split('/'))).not.toMatch(/standAsCount|command-borodino/);
    expect(D.EYE).toBe(1.69); expect(src('field3d', 'room', 'likeness.ts')).toMatch(/id: 'vorontsov', name: 'М\. С\. Воронцов', born: 1782, seen: 1812, died: 1856, height: 1\.8,/);
    expect(view).toContain('this.rig.eye = this.commandEye = d.EYE;');
    /* the place is reckoned from the private's post, and the minute is before eight */
    expect(D.FROM_POST).toBe('north-lunette'); expect(D.MINUTE).toBeGreaterThan(7 * 60 + 50); expect(D.MINUTE).toBeLessThan(8 * 60);
  });
});

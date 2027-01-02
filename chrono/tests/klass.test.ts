/* «8 класс» (src/klass): тексты уроков целы, числа сходятся, код результата ловит опечатку, порядок учителя обратим, а страница
   стоит за `?all` и не тянет за собой глобус, фильм и сцены. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { inside, prepCode, readEnd, readMessage, readNumber, readResult, resultCode, workAt } from '../src/klass/codes';
import { nb } from '../src/klass/html';
import { ALL, byId, isLesson, KEPT, LESSONS, PROGRAMME } from '../src/klass/lessons';
import { arrange, type Move, moved, packMoves, readMoves, unpackMoves } from '../src/klass/order';
import { readSaved } from '../src/klass/store';
import { questions } from '../src/gallium/questions';
import { onShelf, SCENES, sceneOf } from '../src/klass/scenes';
import { kaliy } from '../src/znat/kaliy';
import { litiy } from '../src/znat/litiy';
import { natriy } from '../src/znat/natriy';
import { klassAt, PLACES } from '../src/open/places';

const base = PROGRAMME.map(({ id, q }) => ({ id, q }));
const quarter = (moves: Move[], q: number): string[] => arrange(base, moves).slots.filter((s) => s.q === q).map((s) => s.id);

describe('уроки', () => {
  it('адреса, номера и коды не повторяются, уроки стоят по четвертям', () => {
    expect(new Set(PROGRAMME.map((x) => x.id)).size).toBe(PROGRAMME.length);
    expect(new Set(ALL.map((x) => x.n)).size).toBe(ALL.length);
    expect(new Set(ALL.map((x) => x.code)).size).toBe(ALL.length);
    expect(ALL.every((x) => /^4\d{3}$/.test(x.code) && x.n >= 1 && x.n <= 12)).toBe(true);
    expect(PROGRAMME.map((x) => x.q)).toEqual([...PROGRAMME.map((x) => x.q)].sort());
  });
  it('законченный урок: пять заданий с подсказкой и разбором; есть бумаги — две контрольные и лист на 40 минут', () => {
    for (const x of ALL) {
      expect(x.tasks, x.id).toHaveLength(5);
      for (const k of x.tasks) {
        expect(!!k.a !== !!k.o, k.q).toBe(true);
        expect(k.hint && k.why, k.q).toBeTruthy();
        if (k.o) expect(k.o[k.r!], k.q).toBeTruthy(); else expect(k.a![0]).toBeLessThanOrEqual(k.a![1]);
      }
      if (!x.paper) continue;
      expect(x.paper.control).toHaveLength(2);
      const times = x.paper.sheet.plan.map(([a]) => a.split('–').map(Number));
      expect(times[0]![0]).toBe(0);
      expect(times.at(-1)![1]).toBe(40);
      times.slice(1).forEach((v, i) => expect(v[0]).toBe(times[i]![1]));
      expect(x.paper.sheet.sources.length).toBeGreaterThan(3);
      expect(x.paper.sheet.plan.some(([, b]) => b.includes(x.code))).toBe(true);
    }
  });
  it('картинкой в каталоге стоит только урок, у которого есть сцена', () => {
    const cards = PROGRAMME.filter((x) => onShelf(x));
    expect(cards.map((x) => x.id)).toEqual(['gallij', 'gonets', 'shchelochnye', 'litiy', 'kalij']);
    for (const x of cards) expect(sceneOf(x), x.id).toBeDefined();
    /* убрали сцену — картинка ушла, остались ли у урока задания, не важно */
    for (const x of LESSONS) expect(onShelf(x, { ...SCENES, [x.id]: undefined }), x.id).toBe(false);
    expect(LESSONS.every((x) => !onShelf(x, {}))).toBe(true);
    const page = readFileSync(join(__dirname, '..', 'src', 'klass', 'index.ts'), 'utf8');
    expect(page.match(/class="kl-card"/g)).toHaveLength(1);
    expect(page).toContain('here.filter((x) => onShelf(x))');
  });
  it('спрятанный урок цел: в каталоге его нет, а адрес, сцена и розданный код работают', () => {
    expect(KEPT.map((x) => x.id)).toEqual(['element']);
    for (const x of KEPT) {
      expect(PROGRAMME.some((y) => y.id === x.id)).toBe(false);
      expect(byId(x.id)).toBe(x);
      expect(sceneOf(x)).toBeDefined();
      expect(workAt(x.code)!.lesson).toBe(x);
    }
    expect(arrange(base, [{ id: 'element', q: 1, after: 'copper' }]).slots).toEqual(base);
  });
  it('сцена рамкой открывается своим адресом: с первого экрана или с `?all`', () => {
    for (const [id, s] of Object.entries(SCENES)) if (s && 'hash' in s) expect(PLACES.some((p) => p.hash === s.hash && p.open), id).toBe(!s.all);
    expect(readFileSync(join(__dirname, '..', 'src', 'klass', 'stage.ts'), 'utf8')).toContain("scene.all ? '?all' : ''");
  });
  it('«Натрий»: числа заданий те же, что на карточке металла', () => {
    const k = LESSONS.find((x) => x.id === 'shchelochnye')!.tasks, [a, b, c] = natriy.cell!.shells, own = natriy.must.figures[0]!.value;
    expect(inside(natriy.cell!.number - a! - b!, k[0]!.a!) && c === 1).toBe(true);
    expect(k[2]!.q).toContain(own);
    expect(inside(Number(own.replace(',', '.')) * 10, k[2]!.a!)).toBe(true);
    expect(k[3]!.q).toContain(natriy.must.formula!.text);
    expect(inside(4 / 2, k[3]!.a!)).toBe(true);
  });
  it('«Литий»: числа заданий те же, что на карточке металла', () => {
    const k = LESSONS.find((x) => x.id === 'litiy')!.tasks, [dens, melt] = litiy.must.figures.map((f) => f.value), n = (s: string): number => Number(s.replace(',', '.'));
    expect(k[0]!.q).toContain(melt); expect(inside(n(melt!) - 100, k[0]!.a!)).toBe(true);
    expect(k[2]!.q).toContain(dens); expect(k[2]!.q).toContain(natriy.must.figures[0]!.value); expect(n(dens!) < .8 && n(natriy.must.figures[0]!.value) > .8).toBe(true);
    expect(k[3]!.q).toContain(litiy.must.formula!.text); expect(inside(2 * Math.round(n(litiy.cell!.mass)), k[3]!.a!)).toBe(true);
  });
  it('«Калий»: числа заданий те же, что на карточке металла', () => {
    const k = LESSONS.find((x) => x.id === 'kalij')!.tasks, { shells, mass } = kaliy.cell!, m = Math.round(Number(mass.replace(',', '.')));
    expect(k[0]!.q).toContain(shells.join(', ')); expect(inside(shells.length, k[0]!.a!)).toBe(true); expect(k[2]!.hint).toContain(natriy.cell!.shells.join(', '));
    expect(k[3]!.q).toContain(kaliy.must.formula!.text); expect(k[3]!.q).toContain(`${2 * m} г`); expect(inside(2, k[3]!.a!)).toBe(true);
  });
  it('«Галлий»: вопросы и подсказки урока слово в слово из сцены, ответы те же', () => {
    const own = LESSONS.find((x) => x.id === 'gallij')!.tasks, from = (['oxide', 'hand', 'mass', 'period', 'outer'] as const).map((k) => questions[k]!);
    expect(own.map((k) => [k.q, k.hint])).toEqual(from.map((k) => [k.ask, k.common]));
    own.forEach((k, i) => { expect(inside(from[i]!.answer(), k.a!), k.q).toBe(true); expect(k.why).toContain(from[i]!.explain.split('. ').at(-1)!); });
  });
  it('числа заданий пересчитаны', () => {
    const g = LESSONS.find((x) => x.id === 'gonets')!.tasks, e = KEPT.find((x) => x.id === 'element')!.tasks;
    expect(inside(30 - 27, g[0]!.a!)).toBe(true);
    expect(inside(Math.round(728 / 12), g[1]!.a!)).toBe(true);
    expect(new Date(Date.UTC(1812, 7, 30 + 3)).toISOString().slice(5, 10)).toBe('09-02');
    expect(g[3]!.o![g[3]!.r!]).toBe('2 сентября');
    expect(inside(12 + 12, g[4]!.a!)).toBe(true);
    const step = (75 - 65) / 3;
    expect(inside(Math.round(65 + step), e[1]!.a!) && inside(69.7, e[1]!.a!)).toBe(true);
    expect(inside(Math.round(65 + 2 * step), e[2]!.a!) && inside(72.6, e[2]!.a!)).toBe(true);
    expect(e[4]!.o![e[4]!.r!]).toContain(String((40 + 48) / 2));
    expect((140 / 188) * 100).toBeCloseTo(74.5, 1);
  });
});

describe('коды', () => {
  it('код результата читается обратно, опечатка в одной цифре не проходит', () => {
    expect(resultCode('4812', 31)).toBe('4812-31-9');
    for (const x of LESSONS) for (let bits = 0; bits < 32; bits++) expect(readResult(resultCode(x.code, bits))).toMatchObject({ bits, work: { code: x.code } });
    for (const bad of ['4812-31-8', '4812-30-9', '4813-31-9', '4812-32-0', '4812-331', '', '9999-1-7']) expect(readResult(bad), bad).toBeUndefined();
  });
  it('подготовка к контрольной узнаёт свои уроки по коду', () => {
    expect(prepCode(LESSONS)).toBe('5061');
    expect(workAt('5007')!.tasks).toHaveLength(15);
    expect(workAt('5003')!.tasks).toHaveLength(10);
    expect(workAt('5002')!.tasks.every((k) => k.from.id === 'element')).toBe(true);
    for (const no of ['5000', '5064', '9999', '1234', '481']) expect(workAt(no), no).toBeUndefined();
    expect(readResult(resultCode('5003', 1023))!.bits).toBe(1023);
  });
  it('число пишут и через запятую; пустое и слова не ответ', () => {
    expect([readNumber('60,5'), readNumber(' 1 200 '), readNumber('24'), readNumber('24 минуты'), readNumber('')]).toEqual([60.5, 1200, 24, undefined, undefined]);
  });
  it('запись сцены: берём свою, чужую и непонятную нет', () => {
    const r = readEnd({ v: 1, id: 'gonets', done: true, sec: 214, data: { put_min: 4320, other: 'x' } }, 'gonets')!;
    const l = byId('gonets')!;
    expect(isLesson(l) && l.echo!(r.data)).toBe('Пакет ехал до государя 3 суток.');
    expect(isLesson(l) && l.echo!({ put_min: 1500 })).toBe('Пакет ехал до государя 1 сутки 1 час.');
    expect(isLesson(l) && l.echo!({ put_min: 'x' })).toBe('');
    expect([readEnd(null, 'gonets'), readEnd({ v: 2, id: 'gonets' }, 'gonets'), readEnd({ v: 1, id: 'element' }, 'gonets')]).toEqual([undefined, undefined, undefined]);
    const own = { v: 1, id: 'gonets', done: false, sec: 9 };
    expect(readMessage(own, 'gonets')).toEqual(readMessage({ type: 'urok-konec', detail: own }, 'gonets'));
    expect([readMessage('x', 'gonets'), readMessage(undefined, 'gonets'), readMessage({ type: 'drugoe', detail: own }, 'gonets')]).toEqual([undefined, undefined, undefined]);
  });
});

describe('порядок учителя', () => {
  it('без правок порядок программы', () => expect(arrange(base, []).slots).toEqual(base));
  it('перенос в другую четверть: после соседа, первым и в конец', () => {
    expect(quarter([{ id: 'shchelochnye', q: 1, after: 'copper' }], 1)).toEqual(['nalog', 'tulup', 'polden', 'copper', 'shchelochnye', 'girya']);
    expect(quarter([{ id: 'shchelochnye', q: 1, after: '' }], 1)[0]).toBe('shchelochnye');
    expect(quarter([{ id: 'shchelochnye', q: 1, after: 'gonets' }], 1).at(-1)).toBe('shchelochnye');
    expect(quarter([{ id: 'nalog', q: 4 }], 4).at(-1)).toBe('nalog');
    expect(quarter([{ id: 'shchelochnye', q: 1 }], 4)).not.toContain('shchelochnye');
  });
  it('перенос туда и обратно не оставляет следов, лишние правки не копятся', () => {
    let m = moved(base, [], { id: 'shchelochnye', q: 1, after: 'copper' });
    m = moved(base, m, { id: 'shchelochnye', q: 4, after: 'gonets' });
    expect(m).toEqual([]);
    for (let i = 0; i < 40; i++) m = moved(base, m, { id: 'gonets', q: ((i % 3) + 1) as 1 | 2 | 3, after: '' });
    expect(m).toHaveLength(1);
  });
  it('скрытый урок возвращается', () => {
    const m = moved(base, [], { id: 'gallij', hide: true });
    expect(arrange(base, m).hidden).toEqual(['gallij']);
    expect(arrange(base, moved(base, m, { id: 'gallij', q: 4 })).hidden).toEqual([]);
  });
  it('порядок проходит через ссылку; испорченная ссылка ничего не ломает', () => {
    const m: Move[] = [{ id: 'shchelochnye', q: 1, after: 'copper' }, { id: 'gallij', hide: true }], s = packMoves(m);
    expect(s).toMatch(/^[\w-]+$/);
    expect(unpackMoves(s)).toEqual(m);
    for (const bad of ['', 'xxx', s.slice(0, -5), btoa('{"v":2,"moves":[]}')]) expect(unpackMoves(bad)).toEqual([]);
    expect(readMoves({ v: 1, moves: [{ id: '<img>' }, null, 7, { id: 'net-takogo', q: 9 }] })).toEqual([{ id: 'net-takogo' }]);
    expect(arrange(base, [{ id: 'net-takogo', q: 1 }]).slots).toEqual(base);
  });
  it('испорченная память браузера читается как пустая', () => {
    expect(readSaved('{')).toEqual({ given: [], res: {}, moves: [] });
    expect(readSaved(JSON.stringify({ given: ['4812', '4812', '1', 5], res: { 4812: [31, -1, 'x'], 7: [1] }, moves: [] }))).toEqual({ given: ['4812'], res: { 4812: [31] }, moves: [] });
  });
});

describe('страница', () => {
  it('сцена открывается сразу, а крестик и сама сцена не зависят друг от друга', () => {
    const dir = join(__dirname, '..', 'src', 'klass'), page = readFileSync(join(dir, 'index.ts'), 'utf8'), st = readFileSync(join(dir, 'stage.ts'), 'utf8');
    expect(page).toContain('href="${to(`scena-${x.id}`)}">Начать</a>');
    expect(page).toContain("{ label: 'К заданиям', go: tasks }, { label: 'Закрыть урок', go: home }");
    expect(st.indexOf('document.body.append(box)')).toBeLessThan(st.indexOf('scene.open()'));   // крестик стоит до загрузки сцены
  });
  it('адрес узнаётся, соседние адреса нет', () => {
    expect(['#8-klass', '#8-klass/kod'].every(klassAt)).toBe(true);
    expect(['', '#8-klassy', '#ground-borodino'].some(klassAt)).toBe(false);
  });
  it('не тянет ни прежнюю страницу, ни движок, ни сеть', () => {
    const dir = join(__dirname, '..', 'src', 'klass'), text = readdirSync(dir).filter((f) => f.endsWith('.ts')).map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
    const taken = new Set([...text.matchAll(/(?:from |import |import\()['"]([^'"]+)['"]/g)].map((x) => x[1]!).filter((p) => !p.startsWith('./')));
    expect([...taken].sort()).toEqual(['../brand', '../open/gallij.webp', '../open/gonets.webp', '../open/places']);
    /* сцена читается только по нажатию: отложенный glob, а не import */
    expect(text).toContain("import.meta.glob<{ mendeleev: Open }>('../mendeleev/index.ts')");
    expect(text).not.toMatch(/eager/);
    expect(text).not.toMatch(/fetch\(|XMLHttpRequest|https?:\/\/|setInterval/);
  });
  it('короткие слова и числа не отрываются', () => {
    expect(nb('Весть в 1812 году и с ним')).toBe('Весть в\u00a01812\u00a0году и\u00a0с\u00a0ним');
    expect(nb('12 вёрст — мало')).toBe('12\u00a0вёрст\u00a0— мало');
  });
});

/* BOARD F-44: a rumour comes to the viewer along the rank (story/ranks/rumour.ts): he may pass it on or keep it, and answers a question about it only
   with what he has seen or heard. The screen's side of it: field3d/ranklife.ts. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { answersOf, choose, decode, encode, fresh, hears, nowOf, type Rumour, sees, turnOf } from '../src/story/ranks/rumour';

const r: Rumour = { id: 'count', fact: 'count', round: 600, heard: 48.6,
  pass: { who: 'right', from: 49, to: 60, say: '— Граф обходит. Передай.', keep: 'Промолчать' },
  after: [{ who: 'right', from: 60.5, to: 65.5, passed: '«Граф идёт. Передай.»', kept: '«Что слева говорили? Не слыхал?»' }, { who: 'r2', from: 64.5, to: 68.6, passed: '«Граф идёт.»', kept: '«Не слыхал.»' }],
  ask: { who: 'right', from: 70.5, to: 84, line: '«А сам-то видал его?»', answers: [{ id: 'saw', needs: 'seen', say: '— Видел.', reply: '«Ну, значит, с нами.»' }, { id: 'heard', needs: 'heard', say: '— Не видал. Слышал только.', reply: '«Слышал… Все слышали.»' }], silent: { say: 'Промолчать', reply: '«Молчишь. Ну, молчи.»' } },
  sight: { who: 'vorontsov', within: 10 } };

describe('what a private knows', () => {
  it('he has heard a thing once his neighbour has said it to him — not a second before; he has seen it when he has looked himself', () => {
    expect(hears(r, fresh(), 48)).toEqual(fresh()); expect(hears(r, fresh(), -1)).toEqual(fresh());
    const m = hears(r, fresh(), 49);
    expect(m.heard).toEqual(['count']); expect(hears(r, m, 200)).toBe(m);
    expect(sees(r, m).seen).toEqual(['count']); expect(sees(r, sees(r, m)).seen).toEqual(['count']);
    expect(turnOf(r, 650)).toEqual({ turn: 1, u: 50 });
  });

  it('his turn comes when it has reached him; passed on, the men on his right carry it; kept, they ask what was said', () => {
    expect(nowOf(r, fresh(), 30)).toEqual({ lines: [], choice: null }); expect(nowOf(r, fresh(), -1)).toEqual({ lines: [], choice: null });
    const m = hears(r, fresh(), 50), c = nowOf(r, m, 50).choice!;
    expect(c).toEqual({ kind: 'pass', who: 'right', options: [{ id: 'pass', label: '— Граф обходит. Передай.' }, { id: 'keep', label: 'Промолчать' }] });
    const passed = choose(r, m, 50, 'pass')!, kept = choose(r, m, 50, 'keep')!;
    /* the choice is made once */
    expect(nowOf(r, passed, 52).choice).toBeNull(); expect(choose(r, passed, 52, 'keep')).toBeNull();
    expect(nowOf(r, passed, 62).lines).toEqual([{ who: 'right', text: '«Граф идёт. Передай.»' }]);
    expect(nowOf(r, passed, 65).lines).toEqual([{ who: 'right', text: '«Граф идёт. Передай.»' }, { who: 'r2', text: '«Граф идёт.»' }]);
    expect(nowOf(r, kept, 62).lines).toEqual([{ who: 'right', text: '«Что слева говорили? Не слыхал?»' }]);
    expect(nowOf(r, kept, 66).lines).toEqual([{ who: 'r2', text: '«Не слыхал.»' }]);
    /* to let the time pass is to keep it */
    expect(nowOf(r, m, 62).lines).toEqual(nowOf(r, kept, 62).lines); expect(choose(r, m, 62, 'pass')).toBeNull();
    /* the field is not his to change: nothing here but words */
    expect(Object.keys(passed).sort()).toEqual(['answered', 'heard', 'passed', 'seen']);
  });

  it('asked, he answers only with what he has: seen it — heard of it — nothing', () => {
    const heard = hears(r, fresh(), 50), seen = sees(r, heard);
    expect(answersOf(r, fresh())).toEqual([]); expect(answersOf(r, heard).map((a) => a.id)).toEqual(['heard']); expect(answersOf(r, seen).map((a) => a.id)).toEqual(['saw', 'heard']);
    const n = nowOf(r, heard, 72);
    expect(n.lines).toEqual([{ who: 'right', text: '«А сам-то видал его?»' }]);
    expect(n.choice).toEqual({ kind: 'ask', who: 'right', options: [{ id: 'heard', label: '— Не видал. Слышал только.' }, { id: '', label: 'Промолчать' }] });
    /* what he has not seen he cannot say he saw */
    expect(choose(r, heard, 72, 'saw')).toBeNull();
    expect(nowOf(r, seen, 72).choice!.options.map((o) => o.id)).toEqual(['saw', 'heard', '']);
    const a = choose(r, seen, 72, 'saw')!, b = choose(r, heard, 72, 'heard')!, s = choose(r, heard, 72, '')!;
    expect(nowOf(r, a, 74)).toEqual({ lines: [{ who: 'right', text: '«Ну, значит, с нами.»' }], choice: null });
    expect(nowOf(r, b, 74).lines[0]!.text).toBe('«Слышал… Все слышали.»'); expect(nowOf(r, s, 74).lines[0]!.text).toBe('«Молчишь. Ну, молчи.»');
    /* the reply stands a little after the question's time; an unanswered question is dropped when its time is out */
    expect(nowOf(r, a, 88).lines.length).toBe(1); expect(nowOf(r, a, 90).lines).toEqual([]); expect(nowOf(r, heard, 85)).toEqual({ lines: [], choice: null });
    /* it comes round again as a new turn: what he did the first time stands for the first */
    expect(nowOf(r, a, 650).choice!.kind).toBe('pass');
  });

  it('the session keeps what he remembers; what cannot be read is a fresh memory', () => {
    const m = choose(r, sees(r, hears(r, fresh(), 50)), 50, 'pass')!;
    expect(decode(encode(m))).toEqual(m);
    for (const bad of [null, undefined, '', 'x', '[]', '{"seen":1}', '[1,2,3,4]']) expect(decode(bad).seen).toEqual([]);
    expect(decode('[["count",7],["a"],{"k":true,"j":"x"},{"k":"saw","j":2}]')).toEqual({ seen: ['count'], heard: ['a'], passed: { k: true }, answered: { k: 'saw' } });
  });
});

describe('on the screen', () => {
  const life = readFileSync(join(__dirname, '..', 'src', 'field3d', 'ranklife.ts'), 'utf8'), view = readFileSync(join(__dirname, '..', 'src', 'field3d', 'view.ts'), 'utf8'), css = readFileSync(join(__dirname, '..', 'src', 'field3d', 'view.css'), 'utf8'), vignettes = readFileSync(join(__dirname, '..', 'src', 'field3d', 'vignettes.ts'), 'utf8');
  it('a line said out of his sight, within earshot, stands at the edge it comes from; his own turn is lines of speech', () => {
    expect(life).toMatch(/export const EARSHOT = 2\.6;/);
    expect(life).toMatch(/if \(Math\.hypot\(s\.x - eye\.x, s\.z - eye\.z\) <= EARSHOT\) out\.push\(\{ text: s\.text, who: s\.who, at \}\);/);
    expect(life).toMatch(/side: cz > 0 && Math\.abs\(cx\) < Math\.abs\(cz\) \* 0\.45 \? 'behind' : cx < 0 \? 'left' : 'right'/);
    expect(css).toMatch(/\.cg-g-rank-line\[data-side=left\]\{translate:0 -50%;text-align:left;/);
    /* written once: a point is on the picture by the same rule as the field's own said words */
    expect(life).toMatch(/if \(this\.v\.z <= 1 && this\.v\.z >= -1 && px >= -40 && px <= w \+ 40\) return \{ on: true, x: px, y: \(-this\.v\.y \* 0\.5 \+ 0\.5\) \* h \};/);
    expect(view).toMatch(/if \(v\.z > 1 \|\| v\.z < -1\) return null;/); expect(view).toMatch(/if \(s\[0\] < -40 \|\| s\[0\] > w \+ 40 \|\| !free\(/);
    expect(css).toMatch(/\.cg-g-rank-say\{all:unset;cursor:pointer;/);
    expect(css).not.toMatch(/\.cg-g-rank-choice\{[^}]*background/);
  });

  it('he has seen a thing when he has looked straight at it for half a second; the session remembers', () => {
    expect(life).toMatch(/this\.looked = this\.v\.dot\(this\.fwd\) > Math\.cos\(\(r\.sight\.within \* Math\.PI\) \/ 180\) \? this\.looked \+ dt : 0;\s+if \(this\.looked > 0\.5\) this\.keep\(sees\(r, this\.memory\)\);/);
    expect(life).toMatch(/const KEY = 'cg-ranks';/); expect(life).toMatch(/sessionStorage\.setItem\(KEY, encode\(m\)\)/);
  });

  it('under the words, one touch to whose they are: composed, or the novel\'s', () => {
    expect(life).toContain("const label = `${novel && ours ? `${this.o.life.composed}; ${this.o.life.quoted}` : novel ? this.o.life.quoted : this.o.life.composed} · источник`;");
    expect(life).toMatch(/this\.tag\.addEventListener\('click', \(\) => \{ if \(this\.tagFor\) this\.o\.open\(this\.tagFor\); \}\);/);
    expect(view).toMatch(/open: \(id\) => \{ this\.picked = \{ kind: 'near', id \}; this\.drawPick\(\); \} \}\);/);
  });

  it('the men about him begin their doings when they first stand, and the life of the ranks goes by the same clock', () => {
    expect(vignettes).toMatch(/this\.ownFrom \?\?= t; s\.mesh\.visible = true; s\.update\(t - this\.ownFrom\);/);
    expect(vignettes).toMatch(/ownClock\(t: number\): number \{ return this\.own && this\.ownFrom !== null && this\.stands\.has\(this\.own\.v\.id\) \? t - this\.ownFrom : -1; \}/);
    expect(view).toMatch(/this\.rankLife\?\.update\(r\.there && this\.vignettes \? this\.vignettes\.ownClock\(this\.told\) : -1\);/);
    expect(view).toMatch(/this\.rankLife\?\.dispose\(\); this\.rankLife = null;/);
  });
});

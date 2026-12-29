/* BOARD F-44: a rumour comes to the viewer along the rank (story/ranks/rumour.ts): he may pass it on or keep it, and answers a question about it only
   with what he has seen or heard. The screen's side of it: field3d/ranklife.ts. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { answersOf, choose, decode, encode, fresh, hears, nowOf, type Rumour, sees, turnOf } from '../src/story/ranks/rumour';
import { beside } from '../src/field3d/ranklife';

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
  it('a line stands beside the speaker\'s head, never over the face; said out of his sight, within earshot, at the edge it comes from', () => {
    /* a head left of the middle: the line runs to its right, clear of it; right of the middle: to its left */
    expect(beside({ x: 400, y: 300, r: 60 }, 1920, 1080)).toEqual({ anchor: 'head-right', left: 480, top: 270 });
    expect(beside({ x: 1500, y: 300, r: 60 }, 1920, 1080)).toEqual({ anchor: 'head-left', left: 1420, top: 270 });
    for (const x of [100, 700, 1200, 1800]) for (const r of [20, 90, 200]) {
      const b = beside({ x, y: 400, r }, 1920, 1080);
      if (b.anchor === 'head-right') expect(b.left).toBeGreaterThanOrEqual(Math.min(x + r + 20, 1920 - 300) - 1e-9);
      if (b.anchor === 'head-left') expect(b.left).toBeLessThanOrEqual(Math.max(x - r - 20, 300) + 1e-9);
      expect(b.top).toBeGreaterThanOrEqual(74); expect(b.top).toBeLessThanOrEqual(1080 - 240);
    }
    /* a head that fills the picture: the line goes over the top of it */
    expect(beside({ x: 960, y: 500, r: 520 }, 1920, 1080)).toEqual({ anchor: 'over', left: 960, top: 74 });
    expect(life).toMatch(/export const EARSHOT = 2\.6;/);
    expect(life).toMatch(/else if \(Math\.hypot\(x - eye\.x, z - eye\.z\) <= EARSHOT \|\| now\.lines\.some\(\(l\) => l\.who === who\)\) out\.push\(\{ text, who, at: \{ anchor: at\.side, left: 0, top: 0 \} \}\);/);
    expect(life).toMatch(/side: cz > 0 && Math\.abs\(cx\) < Math\.abs\(cz\) \* 0\.45 \? 'behind' : cx < 0 \? 'left' : 'right'/);
    /* written once: the field's own hand leaves his men's words to this one */
    expect(view).toMatch(/if \(this\.rankLife\?\.owns\(q\.who\)\) continue;/);
    expect(css).toMatch(/\.cg-g-rank-line\{position:absolute;margin:0;max-width:19rem;padding:\.3rem \.2rem;font:600 max\(19px,2\.5vh\)\/1\.22 /);
    /* a soft dusk behind the words, no panel */
    expect(css).toMatch(/\.cg-g-rank-line::before,\.cg-g-rank-choice::before\{content:'';position:absolute;inset:-14px -30px;z-index:-1;border-radius:46%;background:radial-gradient\(/);
    expect(css).toMatch(/\.cg-g-rank-say\{all:unset;cursor:pointer;/);
    /* words come softly, and not at all for one who asked for no motion */
    expect(css).toContain('.cg-g-rank-line,.cg-g-rank-choice{animation:cg-rank-in .26s ease-out both}');
    expect(css).toContain('@keyframes cg-rank-in{from{opacity:0}to{opacity:1}}');
    expect(css).toContain('@media (prefers-reduced-motion:reduce){.cg-g-rank-line,.cg-g-rank-choice{animation:none}}');
    expect(css).not.toMatch(/\.cg-g-rank-choice\{[^}]*background/);
  });

  it('he has seen a thing when he has looked straight at it for half a second; the session remembers', () => {
    expect(life).toContain('const within = r.sight.near && Math.hypot(whom.x - eye.x, whom.z - eye.z) < r.sight.near.reach ? r.sight.near.within : r.sight.within;');
    expect(life).toMatch(/this\.looked = this\.v\.dot\(this\.fwd\) > Math\.cos\(\(within \* Math\.PI\) \/ 180\) \? this\.looked \+ dt : 0;\s+if \(this\.looked > 0\.5\) this\.keep\(sees\(r, this\.memory\)\);/);
    expect(life).toMatch(/const KEY = 'cg-ranks';/); expect(life).toMatch(/sessionStorage\.setItem\(KEY, encode\(m\)\)/);
  });

  it('under the words, one touch to whose they are: composed, or the novel\'s', () => {
    expect(life).toContain("const label = `${novel && ours ? `${this.o.life.composed}; ${this.o.life.quoted}` : novel ? this.o.life.quoted : this.o.life.composed} · источник`;");
    expect(life).toMatch(/this\.tag\.addEventListener\('click', \(\) => \{ if \(this\.tagFor\) this\.o\.open\(this\.tagFor\); \}\);/);
    expect(view).toMatch(/open: \(id\) => \{ this\.picked = \{ kind: 'near', id \}; this\.drawPick\(\); \} \}\);/);
  });

  it('the men about him begin their doings when they first stand, and the life of the ranks goes by the same clock', () => {
    expect(vignettes).toMatch(/this\.ownFrom \?\?= t - \(this\.own\.lead\?\.\(\) \?\? 0\); s\.mesh\.visible = true; s\.update\(t - this\.ownFrom\);/);
    expect(vignettes).toMatch(/ownClock\(t: number\): number \{ return this\.own && this\.ownFrom !== null && this\.stands\.has\(this\.own\.v\.id\) \? t - this\.ownFrom : -1; \}/);
    expect(view).toMatch(/const own = r\.there && this\.vignettes \? this\.vignettes\.ownClock\(this\.told\) : -1;\s+this\.rankLife\?\.update\(own\);/);
    expect(view).toMatch(/this\.rankLife\?\.dispose\(\); this\.rankLife = null;/);
  });
});

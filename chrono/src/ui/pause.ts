/* ui/pause.ts — a question between two scenes.

   While the film plays and leaves a scene, it may stop for a breath and ask about what it has just shown (core/pauses.ts makes
   the questions from the cartridge's records). The card takes the place the scene's caption has just left: a narrow glass label,
   a hair line that runs out with the time. Any answer — right, wrong, or none in time — opens what the record says, with its
   source; then the film goes on by itself. A hand on the timeline or the wheel sends the card away at once: the film is never
   held hostage. The picture stays a function of the film's time; the card and the score are the viewer's, like a page's scroll.
   With the lesson on, two teams at one screen answer in turn (the same two teams as the lesson on the ground): no network. */
import './styles/links.css';
import { tie } from './format';
import type { EraIndex } from '../core/era';
import { type See, eyesPausesOf, fieldPausesOf } from '../core/fieldpauses';
import type { BattleHq } from '../types/chronoglobe';
import type { Frame } from '../core/frame';
import type { EntityRef } from '../core/links';
import type { LatLng } from '../core/math';
import { type Pause, type Score, PAUSE_NAME, award, judgeTouch, newScore, pauseBetween, pausesOf } from '../core/pauses';
import { men } from './format';
import { sourceButton } from './source';

export interface PauseActions {
  /** Stop and start the film. */
  pause(): void;
  play(): void;
  /** The next touch on the globe is an answer: the page gives its place; `null` gives the globe back. */
  pickOnGlobe(take: ((at: LatLng) => void) | null): void;
  /** Look at a place; a hair line from a touch to the true place. */
  glance(lat: number, lng: number): void;
  mark(from: LatLng | null, to: LatLng | null): void;
  /** «Связи» of what the question was about. */
  links(ref: EntityRef): void;
  /** The lesson is on: two teams at one screen, a question after every scene. */
  lesson(): boolean;
  touched(): void;
}
export interface PausePanel {
  readonly element: HTMLElement;
  readonly list: Pause[];
  readonly open: Pause | null;
  enabled: boolean;
  /** Each turn of the page's loop: the frame and whether the film is playing. */
  update(frame: Frame, playing: boolean): void;
  show(p: Pause): void;
  /** A question about what is on the screen now: on a battle — «найди на поле» and, where the relief is measured, «чьими глазами»;
      on the globe — the film's question nearest behind its moment. */
  next(here: { t: number; battleId?: string | null; see?: See | null; eyeAbove?: (h: BattleHq) => number }): Pause | null;
  hide(resume?: boolean): void;
}

const KEY = 'chrono.pauses.off';
const TEAM = ['Команда А', 'Команда Б'];
const AFTER_MS = 9000;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = tie(text);
  return e;
}

export function mountPauses(host: HTMLElement, ix: EraIndex, act: PauseActions): PausePanel {
  const list = pausesOf(ix);
  const root = el('section', 'cg-pause');
  root.hidden = true;
  root.setAttribute('aria-live', 'polite');
  host.append(root);
  let enabled = true;
  try { enabled = localStorage.getItem(KEY) !== '1'; } catch { /* a page without storage asks its questions */ }
  let open: Pause | null = null, lastT = Number.NaN, wasPlaying = false, resumeTo = false;
  let timer = 0, answered = false, startedAt = 0, shownT = Number.NaN;
  let solo: Score = newScore(1), teams: Score = newScore(2);
  const asked = new Set<string>();

  const stop = (): void => { if (timer) { clearTimeout(timer); timer = 0; } };
  function hide(resume = false): void {
    if (!open) return;
    stop();
    open = null; root.hidden = true; root.replaceChildren();
    host.classList.remove('cg-pause-on');
    act.pickOnGlobe(null); act.mark(null, null);
    if (resume) act.play();
  }
  const scoreLine = (lesson: boolean): string => (lesson
    ? `${TEAM[0]} ${men(teams.points[0]!)} — ${men(teams.points[1]!)} ${TEAM[1]}`
    : solo.points[0] ? `${men(solo.points[0])} очков${solo.streak[0]! > 1 ? ` · серия ${solo.streak[0]}` : ''}` : '');

  /** What the record says, after any answer; then the film goes on. */
  const reveal = (p: Pause, right: boolean, verdict: string): void => {
    if (answered) return;
    answered = true; stop();
    const lesson = act.lesson(), left = Math.max(0, p.quiz.timeLimitSec - (performance.now() - startedAt) / 1000);
    if (lesson) teams = award(teams, p.quiz.points ?? 1000, right, left, p.quiz.timeLimitSec); else solo = award(solo, p.quiz.points ?? 1000, right, left, p.quiz.timeLimitSec);
    root.classList.add('cg-pause-done'); root.classList.toggle('cg-pause-right', right);
    root.querySelector('.cg-pause-clock')?.remove();
    for (const b of root.querySelectorAll<HTMLButtonElement>('.cg-pause-opt')) { b.disabled = true; if (b.dataset.right === '1') b.classList.add('cg-pause-true'); }
    const out = el('div', 'cg-pause-answer');
    out.append(el('p', 'cg-pause-verdict', verdict), el('p', 'cg-pause-truth', p.answer.text));
    /* the answer's sources: one «Источник» under it, the editions and the marks behind it */
    if (p.answer.provenance.length) { const src = el('p', 'cg-pause-src'); src.append(sourceButton(ix, { about: p.answer.text, provenance: p.answer.provenance })); out.append(src); }
    const acts = el('div', 'cg-pause-acts'), next = el('button', 'cg-pause-next', 'Дальше'), ties = el('button', 'cg-pause-link', 'Связи'), off = el('button', 'cg-pause-link', 'Без вопросов');
    for (const b of [next, ties, off]) b.type = 'button';
    next.addEventListener('click', () => { act.touched(); hide(resumeTo); });
    ties.addEventListener('click', () => { act.touched(); const about = p.about; hide(false); act.links(about); });
    off.addEventListener('click', () => { enabled = false; try { localStorage.setItem(KEY, '1'); } catch { /* the choice lasts the session */ } hide(resumeTo); });
    acts.append(next, ties, off);
    const score = scoreLine(lesson);
    if (score) acts.append(el('span', 'cg-pause-score', score));
    out.append(acts);
    root.append(out);
    /* the film does not wait for a hand: it goes on by itself, unless the reader is in the card */
    const go = (): void => { if (root.matches(':hover') || root.contains(document.activeElement)) { timer = window.setTimeout(go, 2500); return; } hide(resumeTo); };
    timer = window.setTimeout(go, AFTER_MS);
    next.focus({ preventScroll: true });
  };

  function show(p: Pause): void {
    hide(false);
    open = p; answered = false; startedAt = performance.now(); shownT = Number.NaN;
    const lesson = act.lesson(), q = p.quiz;
    root.className = `cg-pause cg-pause-${p.kind}`;
    const kick = el('p', 'cg-pause-kick', `${p.mechanic} · ${PAUSE_NAME[p.kind]}${lesson ? ` · отвечает ${TEAM[teams.turn]}` : ''}`);
    const clock = el('i', 'cg-pause-clock');
    clock.style.animationDuration = `${q.timeLimitSec}s`;
    root.append(kick, clock, el('h3', 'cg-pause-q', q.question));
    if (p.quote) root.append(el('blockquote', 'cg-pause-quote', p.quote));
    if ('options' in q) {
      const box = el('div', 'cg-pause-opts');
      for (const o of q.options) {
        const b = el('button', 'cg-pause-opt', o.text);
        b.type = 'button'; b.dataset.right = o.isCorrect ? '1' : '0';
        b.addEventListener('click', () => { act.touched(); if (!o.isCorrect) b.classList.add('cg-pause-false'); reveal(p, o.isCorrect, o.isCorrect ? 'Верно' : 'На самом деле'); });
        box.append(b);
      }
      root.append(box);
    } else if (q.type === 'geo-sniper') {
      root.append(el('p', 'cg-pause-hint', p.field ? 'Коснитесь этого места на поле — на плане или на земле.' : 'Коснитесь глобуса в этом месте.'));
      act.pickOnGlobe((at) => {
        const j = judgeTouch(q, at), target = { lat: q.targetCoord.lat, lng: q.targetCoord.lng };
        act.pickOnGlobe(null); act.mark(at, target); act.glance(target.lat, target.lng);
        const far = j.km < 3 ? `${men(Math.round(j.km * 100) * 10)} м` : `${men(j.km)} км`;
        reveal(p, j.right, j.right ? `Верно: ${far} от места` : `Мимо на ${far}. На самом деле`);
      });
    }
    root.hidden = false;
    host.classList.add('cg-pause-on');
    timer = window.setTimeout(() => {
      if (q.type === 'geo-sniper') { act.pickOnGlobe(null); act.glance(q.targetCoord.lat, q.targetCoord.lng); act.mark(null, { lat: q.targetCoord.lat, lng: q.targetCoord.lng }); }
      reveal(p, false, 'Время вышло. На самом деле');
    }, q.timeLimitSec * 1000);
  }

  root.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') { hide(resumeTo); e.stopPropagation(); } });

  return {
    element: root, list,
    get open() { return open; },
    get enabled() { return enabled; },
    set enabled(on: boolean) { enabled = on; try { if (on) localStorage.removeItem(KEY); else localStorage.setItem(KEY, '1'); } catch { /* the session keeps it */ } if (!on) hide(false); },
    update(frame: Frame, playing: boolean): void {
      /* a hand that moves the film away from the question's moment sends the card away */
      if (open && Number.isNaN(shownT)) shownT = frame.t;
      if (open && Math.abs(frame.t - shownT) > 0.004) hide(false);
      if (enabled && !open && playing && wasPlaying && !Number.isNaN(lastT)) {
        const every = act.lesson();
        const p = pauseBetween(list, lastT, frame.t, (x) => every || x.chapterEnd);
        if (p) { resumeTo = true; act.pause(); show(p); }
      }
      lastT = frame.t; wasPlaying = playing;
    },
    show(p: Pause): void { resumeTo = false; show(p); },
    next(here): Pause | null {
      const pool = here.battleId ? [...fieldPausesOf(ix, here.battleId), ...(here.see ? eyesPausesOf(ix, here.battleId, here.see, here.eyeAbove) : [])] : list.filter((x) => x.t <= here.t + 1e-6);
      if (!pool.length) return null;
      /* on a field the two kinds take turns; on the globe — the question nearest behind the film's moment; none twice until all are asked */
      const order = here.battleId ? [...pool].sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.kind.localeCompare(b.kind)) : [...pool].reverse();
      if (order.every((x) => asked.has(x.id))) for (const x of order) asked.delete(x.id);
      const p = order.find((x) => !asked.has(x.id))!;
      asked.add(p.id); resumeTo = false; show(p);
      return p;
    },
    hide,
  };
}

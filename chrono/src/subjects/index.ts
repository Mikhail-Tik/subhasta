/* subjects/index.ts — a school subject opened over the globe (board SCI-2): its people and works in the order of time or by the class of
   the school, each with the picture of what is seen there; the light stands on the globe where it was; one touch comes down there and
   seats the viewer at the very table, and standing up brings him back to the same page. A formula in the list is a blank slip until it
   is earned at the table; for the exam all are open. Read only when a subject is asked for. */
import './subjects.css';
import { hand, seedOf } from './hand';
import { keep, kept, watch } from './kept';
import { byGrade, openSubjects, sky, type Stop, type Subject, type Trial } from './list';
import { desk, el, press, sheetOf, written, type Leaf } from './sheet';
import blue from './pictures/subject-blue.webp?url&no-inline';
import copper from './pictures/subject-copper.webp?url&no-inline';
import crimson from './pictures/subject-crimson.webp?url&no-inline';
import glass from './pictures/subject-glass.webp?url&no-inline';
import nail from './pictures/subject-nail.webp?url&no-inline';
import above from './pictures/subject-sky.webp?url&no-inline';
import vessel from './pictures/subject-vessel.webp?url&no-inline';
import wide from './pictures/way-wide.mp4?url&no-inline';
import tall from './pictures/way-tall.mp4?url&no-inline';

const PICTURES: Record<string, string> = { 'subject-blue': blue, 'subject-nail': nail, 'subject-crimson': crimson, 'subject-copper': copper, 'subject-glass': glass, 'subject-sky': above, 'subject-vessel': vessel };
type Order = 'time' | 'grade' | 'exam';
interface Place { leave(): void }

/** what a subject asks of the page (main.ts): the globe's camera, the haze, and the page's own silence while a place is open over it */
export interface SubjectOps {
  host: HTMLElement;
  fly(pose: Subject['sight']): void;
  /** a point of the globe on the screen now; null behind the Earth */ point(lat: number, lng: number): [number, number] | null;
  /** how far the dive has come, 0 to 1 */ depth(): number;
  /** down to a point; settles when the haze has closed */ into(at: [number, number], title: string, note: string): Promise<void>;
  mist(): Promise<void>; clear(ms?: number): void;
  took(layer: HTMLElement, place: Place): void; gave(): void;
  rise(at: [number, number], pose: Subject['sight']): void;
  address(hash: string): void;
  /** the subject that is open, for the switch at the top */ mark(id: string): void;
}
export interface Subjects { open(id: string): void; close(): void; enter(subject: string, trial: string): void; readonly current: string }

export function subjects(ops: SubjectOps): Subjects {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, upright = matchMedia('(max-width:959px),(max-height:550px)');
  let subject: Subject | null = null, order: Order = 'time', panel: HTMLElement | null = null, marks: { e: HTMLElement; at: [number, number] }[] = [], frame = 0, asked = 0;
  let inside: { trial: Trial; stop: Stop; bar: HTMLElement; off: () => void } | null = null;
  const look = (s: Subject): Subject['sight'] => (upright.matches ? s.tall : s.sight);
  /** the sheets in the notebook, whatever subject is open: in the order they were earned */
  const leaves = (): Leaf[] => {
    const all = openSubjects().flatMap((s) => s.stops.flatMap((stop) => stop.trials.map((trial) => ({ trial, stop, sheet: sheetOf(trial.sheet) }))));
    return kept().flatMap((id) => { const l = all.find((x) => x.sheet?.id === id); return l ? [l as Leaf] : []; });
  };

  const slip = (t: Trial, where: string): HTMLElement | null => {
    const s = sheetOf(t.sheet);
    if (!s) return null;
    const open = order === 'exam' || kept().includes(s.id), p = el('span', open ? 'sj-paper sj-slip' : 'sj-paper sj-slip sj-blank');
    if (open) p.append(hand(written(s), seedOf(`${s.id} ${where}`)));
    else { p.setAttribute('role', 'img'); p.setAttribute('aria-label', 'Пустой листок: формулу запишешь после опыта'); }
    return p;
  };
  const picture = (t: Trial): HTMLElement => { const p = el('span', 'sj-picture'), i = el('img'); i.src = PICTURES[t.picture] ?? ''; i.alt = ''; i.decoding = 'async'; p.append(i); if (t.words) p.append(el('q', '', t.words)); return p; };
  const go = (t: Trial, stop: Stop) => (): void => { void enter(t, stop); };

  const tile = (t: Trial, stop: Stop): HTMLElement => {
    const b = press('', 'sj-tile', go(t, stop)), pic = picture(t), s = slip(t, 'on the tile'), name = el('span', 'sj-name');
    if (s) pic.append(s);
    name.append(el('b', '', t.title), el('small', '', t.by ?? `${t.grade} класс`));
    b.append(pic, name); b.dataset.trial = t.id;
    return b;
  };
  const row = (t: Trial, stop: Stop): HTMLElement => {
    const s = sheetOf(t.sheet), exam = order === 'exam' && s, words = el('span', 'sj-name'), note = slip(t, 'in the row');
    const b = press('', 'sj-row', exam ? () => study({ trial: t, stop, sheet: s }) : go(t, stop));
    words.append(el('b', '', t.title), el('small', '', exam ? s.exam.join(' · ') : t.way === 'lab-free' ? 'ваш стол у Ломоносова' : `${stop.mark === stop.name ? stop.name : stop.name.replace(/^\S+ (?=\S+$)/, '')}, ${t.way === 'lab-table' ? 1756 : stop.year}`));
    if (note) words.append(note);
    b.append(picture(t), words); b.dataset.trial = t.id;
    return b;
  };
  const person = (stop: Stop): HTMLElement => {
    const box = el('section', 'sj-stop'), head = el('header'), name = el('div');
    name.append(el('h3', '', stop.name), el('p', '', stop.trials.length ? stop.where : `${stop.where} · скоро`));
    head.append(el('time', '', stop.years), name);
    if (!stop.trials.length) { box.classList.add('sj-soon'); box.append(head); return box; }
    if (stop.call) head.append(press(stop.call, 'sj-go', go(stop.trials[0]!, stop)));
    box.append(head);
    /* what he did himself, and what the viewer does at a table of his own there, are not told as one */
    const own = stop.trials.filter((t) => t.way === 'lab-free'), his = stop.trials.filter((t) => t.way !== 'lab-free');
    for (const [trials, name] of [[his, own.length ? 'Его опыты' : ''], [own, 'Ваш стол: опыты по школьной программе']] as [Trial[], string][]) if (trials.length) {
      const tiles = el('div', `sj-tiles${trials.length % 2 ? ' sj-lead' : ''}${trials.length === 1 ? ' sj-one' : ''}`);
      tiles.append(...trials.map((t) => tile(t, stop)));
      if (name) box.append(el('h4', 'sj-kick', name));
      box.append(tiles);
    }
    return box;
  };

  /** the desk of the notebook, over the globe */
  const study = (l: Leaf): void => {
    const mine = leaves(), all = mine.some((x) => x.sheet.id === l.sheet.id) ? mine : [l, ...mine];
    desk(all, l.sheet.id, { enter: (x) => void enter(x.trial, x.stop), close: () => {} });
  };
  const body = (): HTMLElement[] => {
    if (!subject) return [];
    if (order === 'time') return subject.stops.map(person);
    return byGrade(subject).flatMap(({ grade, trials }) => {
      const some = order === 'exam' ? trials.filter((x) => sheetOf(x.trial.sheet)) : trials;
      if (!some.length) return [];
      const box = el('section', 'sj-grade'); box.append(el('h3', 'sj-kick', `${grade} класс`), ...some.map((x) => row(x.trial, x.stop)));
      return [box];
    });
  };
  const paint = (): void => {
    if (!panel || !subject) return;
    const s = subject, head = el('header', 'sj-head'), tabs = el('div', 'sj-tabs'), list = el('div', 'sj-list');
    const exam = s.stops.some((p) => p.trials.some((t) => sheetOf(t.sheet)));
    for (const [id, text] of [['time', 'По времени'], ['grade', 'По классам'], ...(exam ? [['exam', 'К экзамену']] : [])] as [Order, string][]) {
      const b = press(text, '', () => { order = id; paint(); panel?.querySelector<HTMLElement>('.sj-tabs [aria-pressed=true]')?.focus({ preventScroll: true }); }); b.setAttribute('aria-pressed', String(order === id)); tabs.append(b);
    }
    head.append(el('h2', '', s.title), tabs);
    list.append(...body());
    const book = leaves(), note = book.length && exam ? press('', 'sj-note', () => study(book[book.length - 1]!)) : null;
    if (note) {
      const stack = el('span', 'sj-stack'), n = book.length;
      book.slice(-2).forEach((l, i) => { const p = el('span', 'sj-paper'); p.append(hand(written(l.sheet), seedOf(`${l.sheet.id} in the stack ${i}`))); stack.append(p); });
      const words = el('span', 'sj-name'); words.append(el('b', '', 'Тетрадь'), el('small', '', `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'лист' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 'листа' : 'листов'} · открыть`));
      note.append(stack, words);
    }
    panel.replaceChildren(head, list, ...(note ? [note] : []));
    if (!calm) list.animate([{ opacity: 0, transform: 'translateY(.6rem)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' });
  };

  /* the lights on the globe: where the people of the subject stood */
  const lights = (): void => {
    for (const m of marks) m.e.remove();
    marks = [];
    for (const stop of subject?.stops ?? []) if (stop.trials.length) {
      const b = press('', 'sj-mark', go(stop.trials[0]!, stop)); b.append(el('i'), el('span', '', stop.mark), el('small', '', String(stop.year))); b.setAttribute('aria-label', `${stop.mark}, ${stop.year}: войти`);
      ops.host.append(b); marks.push({ e: b, at: stop.at });
    }
    cancelAnimationFrame(frame);
    const step = (): void => {
      if (!marks.length) return;
      frame = requestAnimationFrame(step);
      const edge = panel?.getBoundingClientRect();
      for (const m of marks) {
        const p = ops.point(...m.at), on = !!p && !inside && !!edge && !(p[0] > edge.left - 20 && p[0] < edge.right + 20 && p[1] > edge.top - 20) && p[0] > 0 && p[0] < innerWidth && p[1] > 0;
        m.e.classList.toggle('sj-on', on);
        if (p) m.e.style.transform = `translate3d(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px,0)`;
      }
    };
    if (marks.length) step();
  };

  const open = (id: string): void => {
    const s = openSubjects().find((x) => x.id === id);
    if (!s) return;
    if (inside) return;
    if (subject?.id === id) { close(); return; }
    const first = !subject;
    subject = s; order = 'time';
    document.documentElement.classList.add('cg-subject');
    if (!panel) { panel = el('section', 'sj'); ops.host.append(panel); }
    panel.setAttribute('aria-label', s.title); panel.scrollTop = 0;
    paint(); lights();
    if (first && !calm) panel.animate([{ opacity: 0, transform: upright.matches ? 'translateY(2.4rem)' : 'translateX(-2.4rem)' }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.2,.7,.2,1)' });
    ops.fly(look(s)); ops.address(`#${s.id}`); ops.mark(s.id);
    if (!calm && s.stops.some((p) => p.trials.some((t) => t.way !== 'sky'))) reel().catch(() => {});
  };
  /* before the page's own Escape, which gives the camera back to the film; a sheet on the desk is shut first, by itself */
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel && !panel.hidden && !inside && !document.querySelector('.sj-desk')) { e.stopImmediatePropagation(); close(); } }, { capture: true });
  const fold = (): void => { panel?.remove(); panel = null; for (const m of marks) m.e.remove(); marks = []; cancelAnimationFrame(frame); };
  function close(): void {
    if (inside) { leaveHere(); }
    if (!subject) return;
    asked++; subject = null; fold();
    document.documentElement.classList.remove('cg-subject');
    ops.mark('');
  }
  function leaveHere(): void { if (!inside) return; inside.off(); inside.bar.remove(); inside = null; document.documentElement.classList.remove('cg-subject-in'); ops.gave(); }

  /** Back to the page one left. From the sky, through the haze it is made of; from the table, no white: the room goes dark, or the
   *  sheet itself (`sheet`) stays, and the globe comes up from under it. */
  async function back(sheet?: HTMLElement): Promise<void> {
    const was = inside;
    if (!was || !subject) { sheet?.remove(); return; }
    const mine = ++asked, sky = was.trial.way === 'sky';
    let veil: HTMLElement | null = null;
    if (sheet && !calm) { veil = sheet; veil.inert = true; /* the paper slips off the desk first: two texts never lie over each other */ for (const e of veil.querySelectorAll('.sj-place,.sj-book,.sj-plain')) e.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(9vh)' }], { duration: 380, easing: 'ease-in', fill: 'forwards' }); }
    else if (sky) await ops.mist();
    else if (!calm) { veil = el('div', 'sj-veil'); document.body.append(veil); await veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-in' }).finished.catch(() => {}); }
    if (calm) sheet?.remove();
    if (veil) { const v = veil; void v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 950, delay: 260, easing: 'ease-in-out', fill: 'both' }).finished.then(() => v.remove(), () => v.remove()); }
    if (mine !== asked || !subject) return;
    leaveHere();
    ops.rise(was.stop.at, look(subject)); ops.address(`#${subject.id}`);
    /* to the very card one went in by: its slip is written now */
    if (panel) { panel.hidden = false; paint(); panel.querySelector(`[data-trial="${was.trial.id}"]`)?.scrollIntoView({ block: 'center' }); }
    if (sky) ops.clear();
  }

  /** a trial is done: its blank slip comes to the edge of the table, and the hand may take it */
  const earned = (id: string): void => {
    const here = inside, t = here?.stop.trials.find((x) => x.id === id), s = sheetOf(t?.sheet);
    if (!here || !t || !s) return;
    const fresh = keep(s.id);
    if (t.way === 'lab-free') { laid(t, s.id); return; }
    if (!fresh) return;
    const b = press('', 'sj-earned', () => { b.remove(); const all = leaves(); desk(all, s.id, { fresh: true, enter: (l) => { if (l.trial.way !== here.trial.way) void enter(l.trial, l.stop); }, close: () => {}, home: { text: 'К опытам', go: (sheet) => void back(sheet) } }); });
    const p = el('span', 'sj-paper sj-slip sj-blank'); b.append(p, el('span', '', 'Записать формулой'));
    here.bar.append(b);
    if (!calm) b.animate([{ transform: 'translateX(calc(100% + 3rem)) rotate(5deg)' }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };

  /** At the viewer's own table the line is written already, with a quill on the leaf: that leaf goes from the table into the notebook,
   *  and one touch opens it there, with the task under the line. Each time the trial is done, not the first time only. */
  const laid = (t: Trial, id: string): void => {
    const here = inside;
    setTimeout(() => {
      if (!here || inside !== here) return;
      here.bar.querySelector('.sj-earned')?.remove();
      const b = press('', 'sj-earned sj-laid', () => {
        b.remove();
        desk(leaves(), id, { laid: true, enter: (l) => { if (l.trial.way !== t.way || l.trial.id !== here.trial.id) void enter(l.trial, l.stop); }, close: () => {}, home: { text: 'К опытам', go: (sheet) => void back(sheet) } });
      });
      const s = sheetOf(id)!, stack = el('span', 'sj-pile'), p = el('span', 'sj-paper sj-slip'), words = el('span'); p.append(hand(written(s), seedOf(`${s.id} from the table`)));
      stack.append(el('i', 'sj-paper'), p); words.append(el('b', '', 'Лист в тетради'), el('small', '', 'под формулой задача'));
      b.append(stack, words); here.bar.append(b);
      if (!calm) {
        p.animate([{ transform: 'translate(-46vw,-16vh) rotate(-9deg) scale(1.25)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'none', opacity: 1 }], { duration: 1300, easing: 'cubic-bezier(.3,.05,.2,1)' });
        for (const e of [stack.firstElementChild!, words]) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: e === words ? 1100 : 0, fill: 'backwards', easing: 'ease-out' });
      }
    }, 1500);
  };

  /** The way down to Lomonosov's house: from the town over the snow to the roof and up to its window, filmed in the project's own yard
   *  of 1752 (data/eras/timemachine/lomonosov-1752.ts, tools/subjects/way.mjs). It is read when the subject opens, comes over the globe
   *  before the globe is too near to be sharp, and stands at the window until the room is ready. Without it the haze does what it did. */
  let film: Promise<HTMLVideoElement> | null = null;
  const reel = (): Promise<HTMLVideoElement> => (film ??= fetch(innerHeight > innerWidth ? tall : wide).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); }).then((b) => new Promise<HTMLVideoElement>((done, no) => {
    const v = el('video', 'sj-way'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('aria-hidden', 'true');
    v.addEventListener('canplaythrough', () => done(v), { once: true }); v.addEventListener('error', () => no(new Error('the way down')), { once: true });
    v.src = URL.createObjectURL(b); v.load();
  })).catch((e: unknown) => { film = null; throw e; }));
  const over = async (name: string, year: string, on: () => boolean): Promise<{ gone(): void } | null> => {
    if (calm || !film) return null;
    const v = await Promise.race([film, new Promise<null>((r) => setTimeout(() => r(null), 1200))]).catch(() => null);
    if (!v) return null;
    const cue = await new Promise<boolean>((r) => { const t0 = performance.now(), look = (): void => { if (!on()) r(false); else if (ops.depth() >= .41 || performance.now() - t0 > 6000) r(true); else requestAnimationFrame(look); }; look(); });
    if (!cue) return null;
    const words = el('p', 'sj-way-name', `${name}, ${year}`);
    v.currentTime = 0; document.body.append(v, words);
    for (const e of [v, words]) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 560, easing: 'ease-in-out', fill: 'forwards' });
    await v.play().catch(() => {});
    await new Promise<void>((r) => { if (v.ended || v.paused) r(); else { v.addEventListener('ended', () => r(), { once: true }); setTimeout(r, 4000); } });
    return { gone: () => { for (const e of [v, words]) void e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1000, delay: 260, easing: 'ease-in-out', fill: 'forwards' }).finished.then(() => e.remove(), () => e.remove()); } };
  };

  /** down to the place and to the very table: one curve of the camera, the haze, and the eyes sit down by themselves */
  async function enter(t: Trial, stop: Stop): Promise<void> {
    const mine = ++asked, from = !!inside, year = String(t.way === 'lab-table' ? 1756 : stop.year);
    /* the part is read while the globe comes down */
    const place = t.way === 'sky' ? sky!().then((m) => (host: HTMLElement): Promise<Place> => Promise.resolve(m.lie(host)))
      : import('../lomonosov').then((m) => (host: HTMLElement): Promise<Place> => m.laboratory(host, { hearth: t.way === 'lab-hearth' || t.way === 'lab-free', ...(t.way === 'lab-free' ? { free: true, sheet: t.sheet } : {}), up: () => void back(), ...(t.way === 'lab-table' ? { from: { x: 2.2, y: 2.9, z: .6, yaw: .85, pitch: -.55 }, seconds: 3 } : {}) }));
    place.catch(() => {});
    if (panel && !panel.hidden) {
      const p = panel;
      if (!calm) await p.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: upright.matches ? 'translateY(2rem)' : 'translateX(-2rem)' }], { duration: 320, easing: 'ease-in' }).finished.catch(() => {});
      p.hidden = true;
    }
    document.documentElement.classList.add('cg-subject-in');
    let way: Awaited<ReturnType<typeof over>> = null;
    if (from) await ops.mist();
    else {
      const down = ops.into(stop.at, stop.mark, year);
      if (t.way !== 'sky') way = await over('Васильевский остров', year, () => mine === asked);
      await down;
    }
    if (mine !== asked) { way?.gone(); return; }
    if (from) { leaveHere(); document.documentElement.classList.add('cg-subject-in'); }
    const layer = el('div', 'cg-lab-host sj-layer'); document.body.append(layer);
    try {
      const h = await (await place)(layer);
      if (mine !== asked) { h.leave(); layer.remove(); way?.gone(); return; }
      ops.took(layer, h);
      /* the table has its own way to stand up; the sky has none, so it gets one */
      const bar = el('nav', 'sj-bar'); if (t.way === 'sky') bar.append(press(subject?.title ?? '', 'sj-back', () => void back())); document.body.append(bar);
      /* the table's own way out leads here to the page one came from, and says so */
      const out = layer.querySelector('.lm-out'); if (out) out.textContent = 'К опытам';
      /* a narrow page shows less of the table: the head turns to the bottles, so that all five stand in the picture */
      if (t.way === 'lab-free' && innerWidth < innerHeight) window.__lab?.walk.look(-.17, -.13);
      const seen = watch(earned);
      const key = (e: KeyboardEvent): void => { if (e.key === 'Escape' && !e.defaultPrevented && t.way === 'sky') void back(); };
      addEventListener('keydown', key);
      inside = { trial: t, stop, bar, off: () => { seen(); removeEventListener('keydown', key); } };
      ops.address(`#${subject?.id ?? 'chemistry'}-${t.id}`);
      if (way) { ops.clear(1); way.gone(); } else ops.clear();
    } catch (e) {
      console.error(e); layer.remove(); way?.gone();
      if (mine !== asked) return;
      document.documentElement.classList.remove('cg-subject-in');
      if (subject) { ops.rise(stop.at, look(subject)); if (panel) { panel.hidden = false; paint(); panel.prepend(el('p', 'sj-wrong', 'Сцена не открылась. Попробуйте ещё раз.')); } }
      ops.clear();
    }
  }
  return {
    open, close, get current() { return subject?.id ?? ''; },
    enter(id, trial) {
      const s = openSubjects().find((x) => x.id === id), stop = s?.stops.find((p) => p.trials.some((t) => t.id === trial)), t = stop?.trials.find((x) => x.id === trial);
      if (!s) return;
      if (subject?.id !== id) open(id);
      if (stop && t) void enter(t, stop);
    },
  };
}

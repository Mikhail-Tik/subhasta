/* field3d/room/ui.ts — the titles of a 1:1 scene: what is on the screen at once is the story (a title, a date, a line); every
   source, edition, page and V/S/U is one touch away under «Источник +» (owner's rule of 8 Dec 2026). The bar is one thin line at
   the foot; the scene keeps the screen. Every control is a button a finger can hit (44 px). */

import type { Heard } from './overheard';
import type { Figure, Lens, RoomItem, RoomScene, Sourced } from '../../types/sandbox';
import { LENSES, LENS_NAMES } from '../../types/sandbox';
import type { Horizon, SandboxState } from '../../core/sandbox';
import { choiceOpen, eggsFound, hourAt, questOf, questStep } from '../../core/sandbox';
import { controlsOf } from '../shared/keys';
import { doorDistance, neighbourLine, type Neighbour } from '../shared/doors';
import { tie } from '../../ui/format';
import { WOMEN } from './people';
import { likenessOf, type Likeness } from './likeness';
import { fateOf, type Fate } from './fates';
import { weatherLine } from './weather';
/* the styles travel inside the scene's script: one file fewer in the preview artifact */
import css from './room.css?inline';
import type { Asked, Report } from '../../story/courier/station';

export interface RoomUiOps {
  /** H-25: the card of a person of the scene is asked for */
  figure(f: Figure): void;
  lens(l: Lens | ''): void;
  horizon(h: Horizon): void;
  hour(h: number): void;
  space(id: string): void;
  take(id: string): void;
  act(id: string): void;
  /** 2.20: an answer to the scene's question, or the same one again to take it back */
  choose(id: string): void;
  drop(): void;
  /** «Взять в руки» ↔ back to looking at it in its place */
  hand(): void;
  /** «Полёт» ↔ «Пешком» (F) */
  fly(): void;
  sound(on: boolean): void;
  /** an old recording begins (its file under docs/audio/) or is put away (null); `over` is called when it ends by itself */
  recording(file: string | null, over?: () => void): void;
  quality(q: string): void;
  /** on to a neighbour of the scene: a town's ground, another scene (the page makes the way there) */
  go?(id: string): void;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  /* A-10: a scene's words set as a Russian page sets them (ui/format.ts tie): the data keeps plain spaces */
  if (text) e.textContent = tie(text);
  return e;
};
const button = (cls: string, text: string, label: string, on: () => void): HTMLButtonElement => {
  const b = el('button', cls, text);
  b.type = 'button';
  b.setAttribute('aria-label', label);
  b.title = label;
  b.onclick = on;
  return b;
};
const EVIDENCE: Record<Sourced['evidence'], string> = { confirmed: 'подтверждено', mentioned: 'упоминается', reconstruction: 'реконструкция' };
const yearOf = (y: number) => (y < 0 ? `${-y} до н. э.` : String(y));
const fmtHour = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;

// In Tarutino the evening belongs to the event. Moving the sun only
// changes the hour of the visit, including when entering the hut.
export function roomTimes(scene: Pick<RoomScene, 'id' | 'dateLine'>, hour: number) {
  const event = scene.id === 'tarutino-1812';
  return {
    date: event ? `Событие · ${scene.dateLine}` : scene.dateLine,
    clock: event ? `Осмотр ${fmtHour(hour)}` : fmtHour(hour),
    label: event ? 'Время осмотра' : 'Час дня',
  };
}

/** The «Источник +» reading of a line: its evidence label, its places in the editions, and for a reconstruction its basis. */
function sourcesOf(scene: RoomScene, line: Sourced): HTMLElement {
  const box = el('div', 'rm-src');
  const tag = el('p', 'rm-src-tag', EVIDENCE[line.evidence]);
  tag.dataset.evidence = line.evidence;
  box.append(tag);
  if (line.basis) box.append(el('p', 'rm-src-basis', (line.evidence === 'mentioned' ? 'Подтверждений нет, кроме: ' : 'Основание: ') + line.basis));
  for (const p of line.provenance) {
    const s = scene.sources.find((x) => x.id === p.sourceId);
    if (!s) continue;
    const row = el('p', 'rm-src-row');
    const who = el('span', '', `${s.authorOrInstitution}. ${s.title}${s.year ? ', ' + s.year : ''}. ${p.citationDetail}`);
    const mark = el('b', 'rm-src-mark', p.certainty);
    mark.title = p.certainty === 'V' ? 'сверено по изданию первоисточника' : p.certainty === 'S' ? 'по надёжной вторичной литературе' : 'не проверено';
    row.append(mark, who);
    if (s.url) { const a = el('a', '', '→'); a.href = s.url; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'Открыть источник'); row.append(a); }
    box.append(row);
  }
  return box;
}

/** H-2: what a figure of the scene is busy with, where it is going and why, what is on its mind, what it says — as the sources have it;
 *  a doing that is our guess says so beside it. */
function dayOf(f: Figure): HTMLElement[] {
  if (!f.does?.length) return [];
  const box = el('dl', 'rm-day'), row = (k: string, v: string, ours = false): void => {
    const dd = el('dd', '', v);
    if (ours) dd.append(' ', el('span', 'rm-ours', 'реконструкция'));
    box.append(el('dt', '', k), dd);
  };
  if (f.part) row('Что происходит', f.part.tells.text, f.part.tells.evidence === 'reconstruction');
  f.does.forEach((d, i) => row(i ? '' : WOMEN.has(f.dress) ? 'Чем занята' : 'Чем занят', d.note.text, d.note.evidence === 'reconstruction'));
  const all = (k: 'goal' | 'mind' | 'says'): string[] => [...new Set(f.does!.map((d) => d[k]).filter((x): x is string => !!x))];
  for (const x of all('goal')) row('Куда и зачем', x);
  for (const x of all('mind')) row('Что на душе', x);
  for (const x of all('says')) row('Говорит', x);
  return [box];
}

/** H-12: what became of a historical person after the scene's hour (room/fates.ts), and the book it is read in */
function fateLine(fate: Fate): HTMLElement {
  const box = el('div', 'rm-fate');
  box.dataset.fate = fate.id;
  box.append(el('p', 'rm-fate-k', 'Чем кончилось'), el('p', '', fate.text));
  return box;
}
function fateSource(fate: Fate): HTMLElement[] {
  const row = el('p', 'rm-src-row'), mark = el('b', 'rm-src-mark', fate.grade), a = el('a', '', '→');
  mark.title = fate.grade === 'V' ? 'сверено по изданию первоисточника' : 'по надёжной вторичной литературе';
  a.href = fate.url; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'Открыть источник');
  row.append(mark, el('span', '', fate.source), a);
  return [el('p', 'rm-src-of', 'Чем кончилось'), row];
}

/** lane P: what a historical person's face, hair and build are drawn from — the portraits and photographs of the likeness record
 *  (room/likeness.ts), with their marks, under «Облик +» in the card «Кто это». */
function lookOf(like: Likeness): HTMLElement {
  const d = el('details', 'rm-more');
  d.dataset.look = like.id;
  const box = el('div', 'rm-src');
  box.append(el('p', 'rm-src-basis', 'Облик: ' + like.basis));
  for (const s of like.sources) {
    const row = el('p', 'rm-src-row'), mark = el('b', 'rm-src-mark', s.grade);
    mark.title = s.grade === 'V' ? 'сверено по изданию первоисточника' : s.grade === 'S' ? 'по надёжной вторичной литературе' : 'не проверено';
    row.append(mark, el('span', '', tie(s.text)));
    if (s.url) { const a = el('a', '', '→'); a.href = s.url; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'Открыть портрет'); row.append(a); }
    box.append(row);
  }
  d.append(el('summary', '', 'Облик +'), box);
  return d;
}

/** A stop of the time machine, for the line of epochs in «В это же время». */
export interface Stop { id: string; title: string; year: number; place: string }

export function roomUi(host: HTMLElement, scene: RoomScene, signal: AbortSignal, ops: RoomUiOps, stops: Stop[] = [], heavy = new Set<string>(), near: Neighbour[] = []) {
  const root = el('div', 'rm');
  const style = el('style');
  style.textContent = css;
  root.append(style);
  /* the title: serif name, mono date, a lede of one breath */
  const head = el('header', 'rm-head');
  /* A-28: the small lines carry their words in a span, so each line of them gets its own soft shade (room.css): legible over a white
     sky or sunlit leaves with no cloud over the picture */
  const lined = <E extends HTMLElement>(e: E, text: string): E => { e.replaceChildren(el('span', 'rm-ink', text)); return e; };
  const times = roomTimes(scene, scene.hour);
  const kick = lined(el('p', 'rm-kick'), `${scene.place} · ${times.date}`);
  const title = el('h1', 'rm-title', scene.title);
  const lede = lined(el('p', 'rm-lede'), scene.lede.text);
  head.append(kick, title, lede);
  const whose = el('p', 'rm-person'), person = (p: RoomScene['person']): void => { whose.hidden = !p; if (p) lined(whose, `${p.name} · ${p.life}`); };
  person(scene.person); head.append(whose);
  /* H-23: a house one goes into is a place of its own: while one is inside, the head says where one is (`RoomSpace.about`) */
  const headOf = (space: string): void => {
    const own = scene.spaces.find((s) => s.id === space)?.about;
    if (head.dataset.of === (own ? space : '')) return;
    head.dataset.of = own ? space : '';
    lined(kick, tie(`${own?.place ?? scene.place} · ${own?.when ?? times.date}`));
    person(own?.person ?? scene.person);
    title.textContent = tie(own?.title ?? scene.title);
    lined(lede, tie(own?.lede.text ?? scene.lede.text));
  };
  /* the item's mark: a small caption over the thing, shown under its lens or when pointed at */
  const marks = el('div', 'rm-marks');
  const markOf = new Map<string, HTMLButtonElement>();
  /** each caption's measured width and height, read while it is shown (U-16: the captions that would lie on each other) */
  const size = new Map<string, [number, number]>();
  for (const item of scene.items) {
    const m = button('rm-mark', item.name, `${item.name}: взять в руки`, () => ops.take(item.id));
    m.dataset.item = item.id;
    m.hidden = true;
    marks.append(m);
    markOf.set(item.id, m);
  }
  /* the quest: one line, its step and what the step revealed */
  const quest = el('section', 'rm-quest');
  quest.setAttribute('aria-live', 'polite');
  /* the bar */
  const bar = el('nav', 'rm-bar');
  bar.setAttribute('aria-label', 'Сцена 1:1');
  const horizon = el('div', 'rm-seg');
  horizon.setAttribute('role', 'group');
  horizon.setAttribute('aria-label', 'Горизонт времени');
  const hz: [Horizon, string, string][] = [['then', 'Тогда', `${yearOf(scene.year)}: эпоха 1:1`], ['today', 'Сегодня', 'Этот же адрес сегодня (ON VIEW)'],
    ['vector', 'Вектор', 'Прогноз, сделанный тогда, и что из него вышло']];
  const hzButtons = hz.filter(([h]) => h !== 'vector' || scene.horizon.vector).map(([h, text, label]) => {
    const b = button('', text, label, () => ops.horizon(h));
    b.dataset.h = h;
    horizon.append(b);
    return b;
  });
  const clock = el('label', 'rm-clock');
  const clockText = el('span', 'rm-mono', times.clock);
  const slider = el('input');
  slider.type = 'range'; slider.min = '0'; slider.max = '23.75'; slider.step = '0.25'; slider.value = String(scene.hour);
  slider.setAttribute('aria-label', times.label);
  slider.addEventListener('input', () => ops.hour(Number(slider.value)), { signal });
  clock.append(clockText, slider);
  const lenses = el('div', 'rm-seg rm-lenses');
  lenses.setAttribute('role', 'group');
  lenses.setAttribute('aria-label', 'Линза знаний');
  const lensButtons = LENSES.map((l) => {
    const short: Record<Lens, string> = { history: 'История', society: 'Общество', science: 'Наука', art: 'ИЗО' };
    const b = button('', short[l], `Линза: ${LENS_NAMES[l]}`, () => ops.lens(current.lens === l ? '' : l));
    b.dataset.lens = l;
    lenses.append(b);
    return b;
  });
  const doors = el('div', 'rm-seg rm-doors');
  doors.setAttribute('aria-label', 'Пространства сцены');
  const doorButtons = scene.spaces.map((s) => {
    const b = button('', s.name, `Перейти: ${s.name}`, () => ops.space(s.id));
    b.dataset.space = s.id;
    doors.append(b);
    return b;
  });
  /* the eye: walking at 1.7 m or flying over the roofs (F); the height shown while in the air */
  const flyBox = el('div', 'rm-seg rm-fly');
  /* a finger is never told to press a key (field3d/shared/keys.ts): on a touch screen a button is named without its key */
  const finger = matchMedia('(pointer: coarse)').matches;
  const key = (k: string): string => (finger ? '' : ` · ${k}`), pressed = (k: string): string => (finger ? '' : ` (клавиша ${k})`);
  const flyBtn = button('', `Полёт${key('F')}`, `Полёт: взлететь над сценой${pressed('F')}`, () => ops.fly());
  flyBtn.setAttribute('aria-pressed', 'false');
  const alt = el('span', 'rm-mono rm-alt');
  alt.hidden = true;
  flyBox.append(flyBtn, alt);
  const tools = el('div', 'rm-seg rm-tools');
  let soundOn = false;
  const sound = button('', 'Звук', 'Звук эпохи', () => { soundOn = !soundOn; sound.setAttribute('aria-pressed', String(soundOn)); ops.sound(soundOn); });
  sound.setAttribute('aria-pressed', 'false');
  const same = button('', 'В это же время', 'В это же время', () => open('same'));
  const src = button('', 'Источник +', 'Источники сцены', () => open('sources'));
  /* «Управление»: the keys and the gestures of this place, from the page's one table (field3d/shared/keys.ts) */
  const hands = button('', 'Управление', 'Управление: клавиши и жесты', () => open('keys'));
  const quality = el('select');
  quality.setAttribute('aria-label', 'Качество картинки');
  for (const [v, t] of [['auto', 'Авто'], ['high', 'High'], ['mid', 'Balanced'], ['low', 'Lite']]) quality.add(new Option(t, v));
  quality.addEventListener('change', () => ops.quality(quality.value), { signal });
  tools.append(same, src, hands, sound, quality);
  bar.append(horizon, clock, lenses, doors, flyBox, tools);
  /* the sheet: the thing in hand, the horizon, «В это же время», the sources — one at a time, on the right or from below */
  const sheet = el('aside', 'rm-sheet');
  sheet.hidden = true;
  sheet.setAttribute('aria-live', 'polite');
  const toast = el('p', 'rm-toast');
  /* the first seconds: one line that says what to do; it goes once the first thing is taken */
  const coarse = finger;
  const coach = el('p', 'rm-coach', scene.spaces.some((s) => s.seat) ? 'Сядьте за стол у окна: там весы, медь и огонь' : coarse ? 'Коснитесь золотой точки — вещь можно взять в руки' : 'Нажмите на золотую точку — вещь можно взять в руки');
  coach.setAttribute('aria-live', 'polite');
  toast.hidden = true;
  /* 2.9: a field glass raised to the eye: the round field of the lens, what it is laid on, and the hand that lowers it */
  const sight = el('div', 'rm-sight');
  sight.hidden = true;
  const sightLabel = el('p', 'rm-sight-label');
  let sightId = '';
  const lower = button('rm-sight-lower', 'Опустить трубу', 'Опустить подзорную трубу', () => { if (sightId) ops.act(sightId); });
  const sightRow = el('div', 'rm-sight-row');
  sightRow.append(sightLabel, lower);
  sight.append(sightRow);
  /* the scene's neighbours on its horizon (field3d/shared/doors.ts): the ground of its town, the scenes near it — the globe's own
     mark of a place with something to see, its name and how far it is; a touch goes there. The scene says each frame where each
     stands in the picture (`nearby`); under a roof, or with a thing held, none is shown. */
  const nearLayer = el('div', 'rm-near');
  nearLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1';
  const nearMarks = near.map((n) => {
    const b = button('cg-spot', '', `${n.title}: перейти туда`, () => ops.go?.(n.id));
    const far = el('em', '', doorDistance(n.km * 1000));
    far.style.cssText = 'font:500 max(.6rem,9px)/1 var(--mono);font-style:normal;letter-spacing:.14em;color:rgba(242,236,225,.72)';
    b.append(el('i'), el('span', '', n.title), far);
    b.dataset.near = n.id;
    b.hidden = true;
    nearLayer.append(b);
    return { b, at: '', w: 0, h: 0 };
  });
  /* V-1: the song of the scene while it is heard: its words, who sings, and that it is made from notes; a touch opens its card */
  const sung = button('rm-song', '', '', () => open('song'));
  sung.hidden = true;
  const sungWho = el('b', ''), sungLine = el('span', ''), sungMark = el('em', '', 'реконструкция по нотам');
  sung.append(sungWho, sungLine, sungMark);
  let sungNow = '', playing = '';
  /* H-25: what is said near by, in the source's words; a touch opens the card of the one who says it */
  const said = button('rm-song rm-said', '', '', () => { const f = scene.people?.find((q) => q.id === saidBy || `${scene.id}/${q.id}` === saidBy); if (f) ops.figure(f); });
  said.hidden = true;
  const saidWho = el('b', ''), saidLine = el('span', ''), saidMark = el('em', '');
  said.append(saidWho, saidLine, saidMark);
  let saidNow = '', saidBy = '';
  /* F-45: a talk in the scene itself: the words of the one spoken with stand by his head, the rider's answers under them — no panel */
  const talkBox = el('div', 'rm-talk');
  talkBox.hidden = true;
  /* F-45: the rider's own report: a sheet of paper on the table, and the real report laid beside it */
  const deskBox = el('div', 'rm-desk');
  deskBox.hidden = true;
  /* while one is spoken with, or the sheet is written, the scene's own bar, titles and the page's switch are put away */
  const away = (on: boolean): void => {
    if (on) { root.dataset.talk = ''; document.documentElement.dataset.rmTalk = ''; } else { delete root.dataset.talk; delete document.documentElement.dataset.rmTalk; }
  };
  root.append(sight, head, marks, nearLayer, quest, sheet, toast, coach, sung, said, talkBox, deskBox, bar);
  let shields: { l: number; t: number; r: number; b: number }[] = [], shieldAge = 0;
  /* the bar's height (one row or two) keeps the line of the first seconds just above it */
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => root.style.setProperty('--bar-h', `${bar.offsetHeight}px`)).observe(bar);
  /* on a narrow screen the words of the song stand over the question, whatever its height */
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => root.style.setProperty('--quest-h', `${quest.offsetHeight}px`)).observe(quest);
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => root.style.setProperty('--song-h', `${sung.offsetHeight}px`)).observe(sung);
  /* a scene of many rooms (the Ipatiev house: six) would set its bar in two rows on a wide screen: the bar tightens its buttons
     first, and wraps only when even that does not fit (board A-18) */
  const fit = () => { delete bar.dataset.dense; if (bar.offsetHeight > 60) bar.dataset.dense = ''; };
  requestAnimationFrame(fit);
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => requestAnimationFrame(fit)).observe(root);
  host.append(root);

  let current: SandboxState = { space: scene.spaces[0]!.id, lens: '', horizon: 'then', hour: null, acts: {}, looked: [] };
  let held = '', showing: '' | 'item' | 'same' | 'sources' | 'keys' | 'horizon' | 'figure' | 'song' = '';
  const seenEggs = new Set<string>();

  /** an old recording goes with the card it was asked for on */
  function hush() { if (playing) { playing = ''; ops.recording(null); } }
  function close() { hush(); showing = ''; sheet.hidden = true; sheet.replaceChildren(); }
  /** the card of the song: what is heard and what it is made from; under it the old recordings, each with its place and year, silent
   *  until asked for */
  function songCard(): void {
    const s = scene.song;
    if (s) sheet.append(header(s.title, close), badge('Реконструкция по нотам', 'made'), el('p', 'rm-cap', s.note.text), el('p', 'rm-detail', s.how.text), more(s.note, s.how));
    if (!scene.recordings?.length) return;
    sheet.append(el('h3', '', 'Подлинные записи · не из этой сцены'));
    for (const r of scene.recordings) {
      const row = el('div', 'rm-record'), mm = `${Math.floor(r.seconds / 60)}:${String(Math.round(r.seconds % 60)).padStart(2, '0')}`;
      const play = button('rm-act', '', '', () => {
        const on = playing !== r.id;
        hush();
        if (on) { playing = r.id; ops.recording(r.file, () => { playing = ''; label(); }); }
        label();
      });
      const label = (): void => { const on = playing === r.id; play.textContent = on ? 'Остановить' : `Слушать · ${mm}`; play.setAttribute('aria-label', `${on ? 'Остановить' : 'Слушать'}: ${r.title}`); play.setAttribute('aria-pressed', String(on)); };
      label();
      row.append(badge(`Подлинная запись · ${r.where}`, 'true'), el('p', 'rm-cap', r.title), el('p', 'rm-detail', `${r.who}. ${r.note.text}`), play, more(r.note), el('p', 'rm-src-basis', r.rights));
      sheet.append(row);
    }
  }
  const badge = (text: string, kind: 'made' | 'true'): HTMLElement => { const b = el('p', 'rm-badge', text); b.dataset.kind = kind; return b; };
  function header(text: string, onClose: () => void) {
    const h = el('div', 'rm-sheet-head');
    h.append(el('h2', '', text), button('rm-x', '×', 'Закрыть', onClose));
    return h;
  }
  function more(line: Sourced, ...rest: Sourced[]): HTMLElement {
    const d = el('details', 'rm-more');
    d.append(el('summary', '', 'Источник +'), sourcesOf(scene, line));
    /* a person's doings are vouched for one by one, under their own words */
    for (const r of rest) d.append(el('p', 'rm-src-of', r.text), sourcesOf(scene, r));
    return d;
  }
  function open(what: 'same' | 'sources' | 'keys' | 'song') {
    if (showing === what) { close(); return; }
    hush();
    if (held) ops.drop();
    showing = what;
    sheet.replaceChildren();
    sheet.hidden = false;
    if (what === 'song') songCard();
    else if (what === 'keys') {
      sheet.append(header('Управление', close));
      for (const [what, how] of controlsOf('scene', coarse)) {
        const row = el('div', 'rm-same');
        row.append(el('p', 'rm-mono', what), el('p', '', how));
        sheet.append(row);
      }
    } else if (what === 'same') {
      sheet.append(header(`В это же время · ${yearOf(scene.year)}`, close));
      for (const s of scene.sametime) {
        const row = el('div', 'rm-same');
        row.append(el('p', 'rm-mono', `${s.date.replace(/^-0*(\d+).*/, '$1 до н. э.')} · ${s.place}`), el('p', '', s.line.text), more(s.line));
        sheet.append(row);
      }
      /* the neighbours: where one can go on from here in the same year — the town's ground, the scenes near by */
      if (near.length) {
        /* a scene that stands alone names the way on, not what is near */
        sheet.append(el('h3', '', near.every((n) => n.far) ? 'Куда идти дальше' : 'Рядом · куда идти дальше'));
        const row = el('div', 'rm-epochs');
        for (const n of near) {
          const a = el('a', 'rm-epoch');
          a.href = '#ground-' + n.id;
          a.append(el('b', 'rm-mono', n.kind === 'ground' ? 'земля 1:1' : 'сцена 1:1'), el('span', '', neighbourLine(n)));
          row.append(a);
        }
        sheet.append(row);
      }
      /* the line of epochs: every stop of the time machine, oldest first, this one marked; a touch goes there */
      const line = stops.filter((s) => s.id !== scene.id).sort((a, b) => a.year - b.year);
      if (line.length) {
        sheet.append(el('h3', '', 'Машина времени · строка эпох'));
        const row = el('div', 'rm-epochs');
        for (const s of [...line, { id: scene.id, title: scene.title, year: scene.year, place: scene.place }].sort((a, b) => a.year - b.year)) {
          const a = el('a', s.id === scene.id ? 'rm-epoch rm-epoch-here' : 'rm-epoch');
          a.href = '#ground-' + s.id;
          a.append(el('b', 'rm-mono', yearOf(s.year)), el('span', '', `${s.place} · ${s.title}`));
          if (s.id === scene.id) a.setAttribute('aria-current', 'page');
          row.append(a);
        }
        sheet.append(row);
      }
    } else {
      sheet.append(header('Источники сцены', close));
      sheet.append(el('p', 'rm-note', 'Что здесь подтверждено документом, что упоминается одним свидетелем и что реконструировано — у каждой строки сцены.'));
      sheet.append(el('h3', '', 'Мера здания'), sourcesOf(scene, scene.fabric.measure));
      const day = weatherLine(scene);
      sheet.append(el('h3', '', 'Погода'), el('p', '', day.text), sourcesOf(scene, day));
      if (scene.fabric.reconstructed.length) {
        sheet.append(el('h3', '', 'Реконструировано'));
        const ul = el('ul', 'rm-list');
        for (const r of scene.fabric.reconstructed) ul.append(el('li', '', r));
        sheet.append(ul);
      }
      const found = eggsFound(scene, current);
      if (found.length) {
        sheet.append(el('h3', '', 'Ваши находки'));
        for (const e of found) { const row = el('div', 'rm-same'); row.append(el('p', '', `${e.title}. ${e.reveal.text}`), more(e.reveal)); sheet.append(row); }
      }
      sheet.append(el('h3', '', 'Чего сцена не показывает'));
      const gaps = el('ul', 'rm-list');
      for (const g of scene.gaps) gaps.append(el('li', '', g));
      sheet.append(gaps, el('h3', '', 'Библиотека сцены'));
      for (const s of scene.sources) {
        const p = el('p', 'rm-src-row', `${s.authorOrInstitution}. ${s.title}${s.year ? ', ' + s.year : ''}.`);
        if (s.url) { const a = el('a', '', ' →'); a.href = s.url; a.target = '_blank'; a.rel = 'noopener'; p.append(a); }
        sheet.append(p);
      }
    }
  }
  /** 2.22: what comes out of a book is called an invention first */
  const invented = (text: string): HTMLElement => { const p = el('p', 'rm-fiction', text); p.prepend(el('b', '', 'Вымысел')); return p; };
  function showItem(item: RoomItem, inHand: boolean) {
    showing = 'item';
    sheet.replaceChildren();
    sheet.hidden = false;
    sheet.append(header(item.name, () => ops.drop()));
    if (item.fiction) sheet.append(invented(`Вещь из ${item.fiction}.`));
    /* the four steps of a thing: look at it where it lies, take it into the hand, turn it, use it */
    const steps = el('div', 'rm-steps');
    steps.setAttribute('role', 'group');
    steps.setAttribute('aria-label', 'Что сделать с предметом');
    const look = button('', 'Наблюдать', 'Рассмотреть на месте', () => { if (inHand) ops.hand(); });
    look.setAttribute('aria-pressed', String(!inHand));
    const take = button('', `Взять в руки${key('E')}`, `Взять в руки и покрутить${pressed('E')}`, () => { if (!inHand) ops.hand(); });
    take.setAttribute('aria-pressed', String(inHand));
    steps.append(look);
    if (!heavy.has(item.id)) steps.append(take);
    if (item.action) {
      const on = (current.acts[item.id] ?? 0) > 0;
      const b = button('rm-act', on ? item.action.done : `Применить: ${item.action.verb.toLowerCase()}`, item.action.verb, () => ops.act(item.id));
      b.setAttribute('aria-pressed', String(on));
      steps.append(b);
    }
    sheet.append(steps);
    sheet.append(el('p', 'rm-hint', inHand ? 'Покрутите: перетаскивание во все стороны; ближе — колесо' : 'Обход — перетаскивание, ближе — колесо или щипок'));
    sheet.append(el('p', 'rm-cap', item.caption.text));
    if (item.detail) sheet.append(el('p', 'rm-detail', item.detail.text));
    sheet.append(more(item.detail ?? item.caption));
    const egg = scene.eggs.find((e) => e.item === item.id);
    if (egg) {
      const box = el('div', 'rm-egg');
      box.append(el('p', 'rm-kick', 'Для внимательных'), el('p', '', `${egg.title}. ${egg.reveal.text}`), more(egg.reveal));
      sheet.append(box);
    }
  }
  function showHorizon(h: Horizon) {
    if (h === 'then') { if (showing === 'horizon') close(); return; }
    showing = 'horizon';
    sheet.replaceChildren();
    sheet.hidden = false;
    if (h === 'today') {
      const t = scene.horizon.today;
      sheet.append(header(`Этот же адрес · ${t.asof.slice(0, 4)}`, () => ops.horizon('then')), el('p', 'rm-cap', t.text));
      if (t.venueId) {
        const a = el('a', 'rm-act', 'Открыть в ON VIEW →');
        a.href = `../#onview/plan/${t.venueId}`;
        sheet.append(a);
      }
      sheet.append(more(t));
    } else if (scene.horizon.vector) {
      const v = scene.horizon.vector;
      sheet.append(header('Вектор в будущее', () => ops.horizon('then')));
      sheet.append(el('p', 'rm-kick', 'Тогда задумано'), el('p', 'rm-cap', v.forecast.text), more(v.forecast));
      sheet.append(el('p', 'rm-kick', 'Что из этого вышло'), el('p', 'rm-cap', v.outcome.text), more(v.outcome));
    }
  }
  function flash(text: string) {
    toast.textContent = tie(text);
    toast.hidden = false;
    toast.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' });
    setTimeout(() => { toast.hidden = true; }, 4200);
  }
  function renderQuest() {
    const n = questStep(scene, current), q = questOf(scene, current.space), steps = q.steps;
    quest.replaceChildren();
    const kick = el('p', 'rm-kick', `${q.title} · ${Math.min(n + 1, 3)}/3`);
    if (n >= 3) {
      lined(kick, `${q.title} · разгадано`);
      quest.append(kick, el('p', 'rm-quest-line', q.finale.text));
    } else {
      quest.append(kick, el('p', 'rm-quest-line', steps[n]!.prompt));
      if (n > 0) quest.append(el('p', 'rm-quest-was', steps[n - 1]!.reveal.text));
    }
    quest.dataset.step = String(n);
    /* the question of the moment: what each did, and what came of it; a second touch takes the answer back */
    /* the scene's question belongs to the scene: a house with an investigation of its own does not ask it */
    const c = q === scene.quest ? scene.choice : undefined;
    quest.dataset.choice = String(!!c && choiceOpen(scene, current));
    if (c && choiceOpen(scene, current)) {
      const box = el('div', 'rm-choice'), mine = c.options.find((o) => o.id === current.choice);
      const row = el('div', 'rm-choice-row');
      row.setAttribute('role', 'group'); row.setAttribute('aria-label', c.prompt.text);
      for (const o of c.options) {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = tie(o.label); b.className = 'rm-choice-b';
        b.setAttribute('aria-pressed', String(o === mine));
        b.addEventListener('click', () => ops.choose(o.id), { signal });
        row.append(b);
      }
      box.append(el('p', 'rm-choice-q', c.prompt.text), row);
      if (mine) box.append(el('p', 'rm-choice-is', mine.reveal.text), el('p', 'rm-choice-after', c.after.text));
      if (mine && n < 3) quest.replaceChildren(kick, box); else quest.append(box);
    }
  }
  let lastStep = -1, lastQuest = scene.quest, lastChoice: string | undefined;
  return {
    /** the state changed: the bar, the marks, the quest, the sheet follow */
    show(state: SandboxState, holding: string, inHand = false) {
      const prevLooked = current.looked;
      current = state;
      for (const b of hzButtons) b.setAttribute('aria-pressed', String(b.dataset.h === state.horizon));
      for (const b of lensButtons) b.setAttribute('aria-pressed', String(b.dataset.lens === state.lens));
      for (const b of doorButtons) b.setAttribute('aria-pressed', String(b.dataset.space === state.space));
      headOf(state.space);
      const h = state.hour ?? hourAt(scene, state.space);
      clockText.textContent = roomTimes(scene, h).clock;
      if (Number(slider.value) !== h) slider.value = String(h);
      root.dataset.lens = state.lens;
      const n = questStep(scene, state);
      if (questOf(scene, state.space) !== lastQuest) { lastQuest = questOf(scene, state.space); lastStep = -1; }
      if (n !== lastStep) { if (lastStep >= 0 && n > lastStep) flash(n >= 3 ? 'Расследование разгадано' : `Шаг ${n} из 3`); lastStep = n; renderQuest(); }
      if (state.choice !== lastChoice) { lastChoice = state.choice; renderQuest(); }
      for (const e of eggsFound(scene, state)) {
        if (!seenEggs.has(e.id)) { seenEggs.add(e.id); if (prevLooked.length < state.looked.length) flash(`Находка: ${e.title}`); }
      }
      held = holding;
      coach.hidden = state.looked.length > 0 || !!holding;
      const item = scene.items.find((i) => i.id === holding);
      root.dataset.hand = String(inHand);
      if (item) showItem(item, inHand);
      else if (showing === 'item') close();
      if (!holding) showHorizon(state.horizon);
    },
    /** the marks follow their things on the screen; under a lens only the lens's own, always the one pointed at */
    project(points: Map<string, { x: number; y: number; visible: boolean; seen?: boolean; glow: number }>, hover: string) {
      /* the panels of text over the picture, measured every so many frames: a point that falls under the title, the quest, the
         hint or the bar would read as a stain on the words, so it waits until the thing comes out from under them */
      if (shieldAge-- <= 0) {
        const o = marks.getBoundingClientRect();
        shields = [head, quest, coach, bar, sheet].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0)
          .map((r) => ({ l: r.left - o.left - 8, t: r.top - o.top - 8, r: r.right - o.left + 8, b: r.bottom - o.top + 8 }));
        shieldAge = 15;
      }
      const under = (x: number, y: number) => shields.some((r) => x >= r.l && x <= r.r && y >= r.t && y <= r.b);
      /* U-16: two captions over things that lie side by side (the spyglass and the watch on Napoleon's table) printed one over the
         other; the nearer to the bottom of the screen keeps its place, the next one stands a row above it on a longer stem */
      const placed: { l: number; r: number; y: number }[] = [];
      const lifted = new Map<string, number>();
      const labels = [...markOf].filter(([id]) => { const p = points.get(id); return !!p?.visible && !held && (id === hover || (p?.glow ?? 0) >= 1); })
        .sort(([a], [b]) => points.get(b)!.y - points.get(a)!.y);
      for (const [id, m] of labels) {
        const p = points.get(id)!;
        if (!size.has(id) && !m.hidden && !m.dataset.dot && m.offsetWidth) size.set(id, [m.offsetWidth, m.offsetHeight]);
        const [w, h] = size.get(id) ?? [m.textContent!.length * 7 + 20, 30];
        const row = h + 4;
        let lift = 0;
        while (lift < row * 3 && placed.some((o) => p.x + w / 2 > o.l && p.x - w / 2 < o.r && Math.abs(p.y - lift - o.y) < row)) lift += row;
        placed.push({ l: p.x - w / 2, r: p.x + w / 2, y: p.y - lift });
        lifted.set(id, lift);
      }
      for (const [id, m] of markOf) {
        const p = points.get(id);
        const label = !!p?.visible && !held && (id === hover || (p?.glow ?? 0) >= 1);
        /* a thing not yet looked at keeps a small gold point over it: what can be taken is seen at once, and the points that are
           left say what is still to find */
        const dot = !label && !!(p?.seen ?? p?.visible) && !held && !current.looked.includes(id) && !under(p!.x, p!.y);
        m.hidden = !label && !dot;
        if (dot) m.dataset.dot = ''; else delete m.dataset.dot;
        const lift = label ? lifted.get(id) ?? 0 : 0;
        if (label || dot) m.style.transform = `translate(${p!.x.toFixed(1)}px,${(p!.y - lift).toFixed(1)}px)`;
        if (lift) m.style.setProperty('--lift', `${lift}px`); else m.style.removeProperty('--lift');
      }
    },
    /** 2.9: the glass raised (what it shows) or lowered (null) */
    sight(glass: { id: string; label: string } | null) {
      sightId = glass?.id ?? '';
      sight.hidden = !glass;
      sightLabel.textContent = glass?.label ?? '';
      if (glass) { root.dataset.sight = ''; sight.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 650, easing: 'ease-out' }); }
      else delete root.dataset.sight;
    },
    setQuality(q: string) { quality.value = q; },
    setFlying(up: boolean) {
      flyBtn.textContent = (up ? 'Пешком' : 'Полёт') + key('F');
      flyBtn.setAttribute('aria-pressed', String(up));
      flyBtn.setAttribute('aria-label', (up ? 'Спуститься и идти пешком, 1,7 м' : 'Полёт: взлететь над сценой') + pressed('F'));
    },
    /** the height of the eye in flight, metres; null on foot */
    altitude(h: number | null) {
      alt.hidden = h === null;
      if (h !== null) { const t = `↑ ${Math.round(h)} м`; if (alt.textContent !== t) alt.textContent = t; }
    },
    /** A figure of the scene was touched: who it is in a line or two, and on what ground under «Источник +» (the document, the
     *  witness, the iconography its dress was checked against). The scene and its clock go on. */
    showFigure(f: Figure, heed?: string, ask?: Asked | null) {
      if (held) return;
      showing = 'figure';
      sheet.replaceChildren();
      sheet.hidden = false;
      sheet.dataset.figure = f.id;
      const src = more(f.note, ...(f.part ? [f.part.tells] : []), ...(f.does ?? []).map((d) => d.note));
      /* how the figure answers the viewer is ours, and is said so where the sources are (F-34) */
      if (heed) src.append(el('p', 'rm-heed', heed));
      const like = likenessOf(f.id), fate = like && fateOf(like.id, scene.id);
      if (fate) src.append(...fateSource(fate));
      sheet.append(header(ask?.report ? 'Ваше донесение' : 'Кто это', () => { delete sheet.dataset.figure; close(); }), ...(f.fiction ? [invented(`Герой ${f.fiction}. Такого человека не было.`)] : []), el('p', 'rm-cap', f.note.text), ...dayOf(f), ...(fate ? [fateLine(fate)] : []), src);
      /* F-45: one who asks the rider (story/courier/station.ts): what he made of the last answer, his open question with what the
         rider may answer, what is said about the station since; when he has no more questions and keeps the book — the rider's
         own report beside the real one. Whose words these are stands where the sources are. */
      if (ask) {
        const box = el('div', 'rm-ask');
        if (ask.reply) box.append(el('p', 'rm-ask-reply', `«${tie(ask.reply)}»`));
        if (ask.question) {
          box.append(el('p', 'rm-ask-line', `«${tie(ask.question.line)}»`));
          const row = el('div', 'rm-ask-opts');
          for (const o of ask.question.options) row.append(button(o.fact ? 'rm-ask-opt' : 'rm-ask-opt rm-ask-hush', o.label, o.label, () => ask.pick(o.fact)));
          box.append(row);
        }
        for (const r of ask.rumours) box.append(el('p', 'rm-ask-rumour', tie(r)));
        if (ask.left) box.append(el('p', 'rm-ask-left', tie(ask.left)));
        const rep = ask.report;
        if (rep) {
          box.append(el('p', 'rm-ask-head', 'Ваше донесение: что вы написали бы государю?'));
          const row = el('div', 'rm-ask-opts');
          for (const x of rep.facts) { const b = button('rm-ask-opt', x.label, x.label, () => rep.toggle(x.id)); b.setAttribute('aria-pressed', String(x.on)); row.append(b); }
          box.append(row, button('rm-act', 'Положить рядом с настоящим', 'Положить своё донесение рядом с настоящим', () => rep.lay()));
          if (rep.compared) {
            for (const r of rep.compared.rows) box.append(el('p', 'rm-ask-row', tie(`${r.yours} — ${r.word}.`)));
            if (rep.compared.missing.length) box.append(el('p', 'rm-ask-row rm-ask-miss', tie(`В рапорте есть, у вас нет: ${rep.compared.missing.map((r) => r.yours.replace(/\.$/, '')).join('; ')}.`)));
            box.append(el('p', 'rm-ask-head', rep.real.by), el('p', 'rm-ask-real', `«${tie(rep.real.text)}…»`), el('p', 'rm-ask-left', tie(rep.real.after)));
            src.append(more(rep.real.source));
          }
        }
        sheet.append(box);
        src.append(el('p', 'rm-heed', ask.basis));
        if (ask.sources.length) src.append(more(ask.sources[0]!, ...ask.sources.slice(1)));
      }
      if (like) sheet.append(lookOf(like));
      /* V-1: one of those who sing or play leads on to the song itself */
      if (scene.song && (scene.song.sings[f.id] || scene.song.players.some((p) => p.who === f.id))) sheet.append(button('rm-act', 'О песне', `О песне: ${scene.song.title}`, () => { delete sheet.dataset.figure; open('song'); }));
    },
    /** V-1: what is sung at this moment; null — nothing is heard */
    sung(line: { who: string; text: string } | null) {
      const next = line ? `${line.who}|${line.text}` : '';
      if (next === sungNow) return;
      sungNow = next;
      sung.hidden = !line;
      if (line) root.dataset.song = ''; else delete root.dataset.song;
      if (!line) return;
      sungWho.textContent = line.who === 'intro' ? 'Гармонь' : line.who === 'choir' ? 'Хор' : 'Запевала';
      sungLine.textContent = tie(line.text || scene.song?.title || '');
      sung.setAttribute('aria-label', `Поют: ${line.text || scene.song?.title}. О песне`);
      if (typeof sungLine.animate === 'function') sungLine.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
    },
    /** H-25: what is heard near by at this moment (overheard.ts); null — nothing */
    said(line: Heard | null) {
      const on = line && !held ? line : null, next = on ? `${on.who}|${on.text}` : '';
      if (next === saidNow) return;
      saidNow = next; said.hidden = !on;
      if (on) root.dataset.said = ''; else delete root.dataset.said;
      if (!on) return;
      saidBy = on.figure;
      said.dataset.kind = on.kind;
      saidWho.textContent = on.who; saidLine.textContent = tie(on.text); saidMark.textContent = on.kind === 'words' ? 'слова по источнику' : on.ours ? 'реконструкция' : 'по источнику';
      said.setAttribute('aria-label', `${on.who}: ${on.text} Кто это`);
      if (typeof said.animate === 'function') said.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, easing: 'ease-out' });
    },
    /** where each neighbour stands in the picture this frame, in the order they were given; null — not in the picture */
    nearby(points: ({ x: number; y: number } | null)[]) {
      /* U-16: two neighbours in nearly the same direction (Fili and the Poklonnaya Gora from the Petrovsky palace) printed one over
         the other; the nearer keeps its place on the horizon, the farther stands a row above it (both stay, both can be pressed) */
      const placed: { l: number; r: number; y: number }[] = [];
      const order = nearMarks.map((_, i) => i).sort((a, b) => near[a]!.km - near[b]!.km);
      for (const i of order) {
        const m = nearMarks[i]!, p = points[i] ?? null;
        if (m.b.hidden !== !p) { m.b.hidden = !p; m.b.classList.toggle('cg-spot-on', !!p); }
        if (!p) continue;
        if (!m.w) { m.w = m.b.offsetWidth; m.h = m.b.offsetHeight || 22; }
        const row = m.h + 6;
        let y = p.y;
        for (let k = 0; k < 4 && placed.some((o) => p.x < o.r && p.x + m.w > o.l && Math.abs(y - o.y) < row); k++) y -= row;
        placed.push({ l: p.x, r: p.x + m.w, y });
        const at = `translate3d(${p.x}px,${y}px,0)`;
        if (at !== m.at) { m.at = at; m.b.style.transform = at; }
      }
    },
    /** the touch fell on no one: a figure's card is put away (any other sheet stays) */
    hideFigure() { if (showing === 'figure') { delete sheet.dataset.figure; close(); } },
    /** F-45: the talk with a person of the scene (null — none): what he made of the rider's last answer, his question, the rider's
     *  possible answers as lines of speech; «Источник» opens his card with the editions and with whose words these are */
    talk(a: Asked | null, on?: { source(): void; close(): void; report(): void }) {
      talkBox.hidden = !a;
      if (!a || !on) { talkBox.replaceChildren(); if (deskBox.hidden) away(false); return; }
      away(true);
      const says = el('div', 'rm-talk-says'), opts = el('div', 'rm-talk-opts'), foot = el('div', 'rm-talk-foot');
      if (a.reply) says.append(el('p', 'rm-talk-reply', `«${tie(a.reply)}»`));
      if (a.question) says.append(el('p', 'rm-talk-line', `«${tie(a.question.line)}»`));
      for (const r of a.rumours) says.append(el('p', 'rm-talk-rumour', tie(r)));
      if (a.question) for (const o of a.question.options) opts.append(button(o.fact ? 'rm-talk-opt' : 'rm-talk-opt rm-talk-hush', o.fact ? `— ${tie(o.label)}` : o.label, o.label, () => a.pick(o.fact)));
      else if (a.report) opts.append(button('rm-talk-opt rm-talk-go', 'Сложить своё донесение', 'Сложить своё донесение и положить рядом с настоящим', on.report));
      foot.append(el('span', 'rm-talk-who', a.who), button('rm-talk-src', 'Источник', 'Источник: на чём стоят ответы и чьи это слова', on.source), button('rm-talk-src', 'Отойти', 'Закончить разговор', on.close));
      talkBox.replaceChildren(says, ...(opts.childElementCount ? [opts] : []), foot);
    },
    /** F-45: the rider's report on the table (null — put away): his own sheet with the lines he has written, the things he has
     *  seen and may write, and — laid beside it — the real report with what stands in it and what does not */
    desk(rep: Report | null, on?: { source(): void; close(): void }) {
      deskBox.hidden = !rep;
      if (!rep || !on) { deskBox.replaceChildren(); if (talkBox.hidden) away(false); return; }
      away(true);
      const own = el('article', 'rm-paper rm-paper-own'), real = el('article', 'rm-paper rm-paper-real'), say = el('div', 'rm-desk-say');
      own.append(el('h4', '', 'Донесение'));
      const written = rep.facts.filter((f) => f.on), free = rep.facts.filter((f) => !f.on);
      if (!written.length) own.append(el('p', 'rm-paper-empty', 'Лист чист. Что вы написали бы государю?'));
      for (const f of written) {
        const row = rep.compared?.rows.find((r) => r.fact === f.id);
        const line = button('rm-paper-line', tie(f.label), `Вычеркнуть: ${f.label}`, () => rep.toggle(f.id));
        own.append(line);
        if (row) own.append(el('p', `rm-paper-note rm-paper-${row.standing}`, tie(row.word)));
      }
      if (rep.compared) {
        real.append(el('h4', '', 'Рапорт Кутузова'), el('p', 'rm-paper-text', `«${tie(rep.real.text)}…»`), el('p', 'rm-paper-by', tie(rep.real.by)));
        if (rep.compared.missing.length) say.append(el('p', 'rm-desk-miss', tie(`В рапорте есть, у вас нет: ${rep.compared.missing.map((r) => r.yours.replace(/\.$/, '')).join('; ')}.`)));
        say.append(el('p', 'rm-desk-after', tie(rep.real.after)));
      } else {
        for (const f of free) say.append(button('rm-talk-opt', `— ${tie(f.label)}`, `Написать: ${f.label}`, () => rep.toggle(f.id)));
        if (written.length) say.append(button('rm-talk-opt rm-talk-go', 'Положить рядом рапорт Кутузова', 'Положить рядом настоящий рапорт', () => rep.lay()));
      }
      const foot = el('div', 'rm-talk-foot');
      foot.append(el('span', 'rm-talk-who', 'На столе смотрителя'), button('rm-talk-src', 'Источник', 'Источник: издание и страницы рапорта', on.source), button('rm-talk-src', 'Оставить лист', 'Оставить лист и отойти от стола', on.close));
      say.append(foot);
      deskBox.replaceChildren(own, ...(rep.compared ? [real] : []), say);
      if (rep.compared) deskBox.dataset.laid = ''; else delete deskBox.dataset.laid;
    },
    /** where the table's top is on the screen now */
    deskAt(x: number, y: number, on: boolean) {
      deskBox.style.visibility = on ? 'visible' : 'hidden';
      const w = root.clientWidth || 1, h = root.clientHeight || 1;
      deskBox.style.left = `${Math.round(Math.max(w * 0.3, Math.min(x, w * 0.7)))}px`; /* on the table where it is seen — and never so low that the last line and the way out leave the picture */
      deskBox.style.top = `${Math.round(Math.max(h * 0.08, Math.min(y - 40, h - deskBox.offsetHeight - 18)))}px`;
    },
    /** where his head is on the screen now (pixels of the scene's host); `on` false — he is out of the picture */
    talkAt(x: number, y: number, on: boolean) {
      const w = root.clientWidth || 1, right = x < w * 0.56;
      talkBox.style.visibility = on ? 'visible' : 'hidden';
      /* beside his head, beginning a little over it, and never under the scene's bar or over its top line */
      const top = Math.max(64, Math.min(y - 70, (root.clientHeight || 1) - talkBox.offsetHeight - 118));
      talkBox.style.left = `${Math.round(right ? x + 54 : x - 54)}px`; talkBox.style.top = `${Math.round(top)}px`;
      talkBox.dataset.side = right ? 'right' : 'left';
    },
    get open() { return !sheet.hidden; },
  };
}

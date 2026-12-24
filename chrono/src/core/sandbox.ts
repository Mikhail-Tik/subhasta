/* core/sandbox.ts — the sandbox of a 1:1 scene as pure functions: its state in the address, the quest, the eggs, the lenses, and the
   check of a scene against the package's rules. No DOM, no Three: tested in tests/sandbox.test.ts.

   Determinism (CLAUDE.md §10). Everything a reader has done in the scene — the space they stand in, the lens, the things lit or set,
   the things looked at — is written in the address after «~». A link gives the same scene in the same state; nothing lives anywhere
   else. The time of day is the scene's own (`RoomScene.hour`) unless the address carries `h=`. */

import type { Quest, Lens, RoomItem, RoomScene, Sourced } from '../types/sandbox';
import { LENSES, MAX_PEOPLE, ROOM_SCHEMA_READS, ROOM_SCHEMA_VERSION } from '../types/sandbox';
import { judgeHost, namesBannedSource } from './whitelist';

export type Horizon = 'then' | 'today' | 'vector';

export interface SandboxState {
  space: string;
  lens: Lens | '';
  horizon: Horizon;
  hour: number | null;
  /** item id → its state (0 = as found) */
  acts: Record<string, number>;
  /** items taken up and turned, in the order they were first looked at */
  looked: string[];
  /** the answer given to the scene's question (RoomScene.choice), '' — none yet */
  choice?: string;
}

export const emptyState = (scene: RoomScene): SandboxState =>
  ({ space: scene.spaces[0]!.id, lens: '', horizon: 'then', hour: null, acts: {}, looked: [] });

const ID = /^[a-z0-9-]+$/;

/** `#ground-<id>~s=lab&l=science&a=furnace.1,flask.2&k=balance,smalt&h=14.5&z=today` → the scene's state. Anything unknown is
 *  dropped, so an old or hand-made link opens the scene as close to its words as the scene allows. */
export function readState(scene: RoomScene, hash: string): SandboxState {
  const state = emptyState(scene);
  const tail = hash.split('~')[1];
  if (!tail) return state;
  const items = new Map(scene.items.map((i) => [i.id, i]));
  for (const part of tail.split('&')) {
    const [key, raw = ''] = part.split('=');
    const value = decodeURIComponent(raw);
    if (key === 's' && scene.spaces.some((s) => s.id === value)) state.space = value;
    else if (key === 'l' && (LENSES as readonly string[]).includes(value)) state.lens = value as Lens;
    else if (key === 'z' && (value === 'today' || value === 'vector' || value === 'then')) state.horizon = value;
    else if (key === 'h') { const h = Number(value); if (Number.isFinite(h) && h >= 0 && h < 24) state.hour = Math.round(h * 4) / 4; }
    else if (key === 'a') {
      for (const pair of value.split(',')) {
        const [id = '', n = ''] = pair.split('.');
        const item = items.get(id), k = Number(n);
        if (item?.action && Number.isInteger(k) && k > 0 && k < item.action.states) state.acts[id] = k;
      }
    } else if (key === 'c' && scene.choice?.options.some((o) => o.id === value)) state.choice = value;
    else if (key === 'k') {
      for (const id of value.split(',')) if (items.has(id) && !state.looked.includes(id)) state.looked.push(id);
    }
  }
  return state;
}

/** The state written back, in a fixed order so that one state has one address. */
export function writeState(scene: RoomScene, state: SandboxState): string {
  const parts: string[] = [];
  if (state.space !== scene.spaces[0]!.id) parts.push('s=' + state.space);
  if (state.lens) parts.push('l=' + state.lens);
  if (state.horizon !== 'then') parts.push('z=' + state.horizon);
  if (state.hour !== null) parts.push('h=' + state.hour);
  const acts = scene.items.filter((i) => state.acts[i.id]).map((i) => `${i.id}.${state.acts[i.id]}`);
  if (acts.length) parts.push('a=' + acts.join(','));
  if (state.looked.length) parts.push('k=' + state.looked.join(','));
  if (state.choice) parts.push('c=' + state.choice);
  return '#ground-' + scene.id + (parts.length ? '~' + parts.join('&') : '');
}

/** The next state of an item's action: off → on → … → off. */
export function act(scene: RoomScene, state: SandboxState, id: string): SandboxState {
  const item = scene.items.find((i) => i.id === id);
  if (!item?.action) return state;
  const next = ((state.acts[id] ?? 0) + 1) % item.action.states;
  const acts = { ...state.acts };
  if (next) acts[id] = next; else delete acts[id];
  return { ...state, acts };
}

export function look(state: SandboxState, id: string): SandboxState {
  return state.looked.includes(id) ? state : { ...state, looked: [...state.looked, id] };
}

/** H-30: the investigation of the place one is in: a house's own (`about.quest`), else the scene's. */
export const questOf = (scene: RoomScene, space: string): Quest => scene.spaces.find((s) => s.id === space)?.about?.quest ?? scene.quest;
/** The hour a place stands at until the reader moves the clock: a house's own (`about.hour`), else the scene's. */
export const hourAt = (scene: RoomScene, space: string): number => scene.spaces.find((s) => s.id === space)?.about?.hour ?? scene.hour;

/** How far the quest has gone: the steps are taken in order, each by its own need. */
export function questStep(scene: RoomScene, state: SandboxState, quest: Quest = questOf(scene, state.space)): number {
  let n = 0;
  for (const step of quest.steps) {
    const need = step.need;
    const met = 'looked' in need ? state.looked.includes(need.looked)
      : 'lens' in need ? state.lens === need.lens
      : (state.acts[need.item] ?? 0) === (need.state ?? 1);
    if (!met) break;
    n++;
  }
  return n;
}

/** The scene's question stands when its step of the investigation is reached; an answer given earlier (a link) stands by itself. */
export const choiceOpen = (scene: RoomScene, state: SandboxState): boolean => !!scene.choice && (!!state.choice || questStep(scene, state, scene.quest) >= scene.choice.step);
/** The answer given, or taken back (the same one twice). */
export function choose(scene: RoomScene, state: SandboxState, id: string): SandboxState {
  const { choice, ...rest } = state;
  return scene.choice?.options.some((o) => o.id === id) && choice !== id ? { ...rest, choice: id } : rest;
}

/** The eggs a reader has found: an egg shows once its item has been taken up and looked at. */
export const eggsFound = (scene: RoomScene, state: SandboxState) => scene.eggs.filter((e) => state.looked.includes(e.item));

/** How strongly an item glows under the lens: 1 its own lens, .25 another (still findable), 0 no lens chosen (the scene is clean). */
export function glow(item: RoomItem, lens: Lens | ''): number {
  if (!lens) return 0;
  return item.lenses.includes(lens) ? 1 : 0.25;
}

/* ———— the check ———— */

export interface Issue { level: 'error' | 'warning'; where: string; message: string }

/** The scene against the package's rules. In a release every warning of a host and every U is an error (CLAUDE.md §8). */
export function checkScene(scene: RoomScene, mode: 'draft' | 'release'): Issue[] {
  const out: Issue[] = [];
  const err = (where: string, message: string) => out.push({ level: 'error', where, message });
  const warn = (where: string, message: string) => out.push({ level: mode === 'release' ? 'error' : 'warning', where, message });
  if (!ID.test(scene.id)) err(scene.id, 'id: только строчные латинские буквы, цифры и дефис');
  if (!scene.schemaVersion || !(ROOM_SCHEMA_READS as readonly string[]).includes(scene.schemaVersion)) warn('schemaVersion', `схема сцены ${scene.schemaVersion ?? '—'}, утверждена ${ROOM_SCHEMA_VERSION}`);
  const sources = new Map(scene.sources.map((s) => [s.id, s]));
  for (const s of scene.sources) {
    if (namesBannedSource(`${s.title} ${s.note ?? ''} ${s.authorOrInstitution}`)) err(s.id, 'запрещённый источник (Википедия и подобные)');
    if (s.url) {
      const verdict = judgeHost(s.url);
      if (verdict === 'banned') err(s.id, `запрещённый узел: ${s.url}`);
      else if (verdict === 'unknown') warn(s.id, `узел не в белом списке: ${s.url}`);
    }
  }
  const lines: [string, Sourced][] = [['lede', scene.lede], ['horizon.then', scene.horizon.then], ['horizon.today', scene.horizon.today],
    ['quest.finale', scene.quest.finale], ['fabric.measure', scene.fabric.measure]];
  if (scene.horizon.vector) lines.push(['horizon.vector.forecast', scene.horizon.vector.forecast], ['horizon.vector.outcome', scene.horizon.vector.outcome]);
  for (const i of scene.items) { lines.push([`${i.id}.caption`, i.caption]); if (i.detail) lines.push([`${i.id}.detail`, i.detail]); }
  for (const s of scene.spaces) if (s.about) lines.push([`${s.id}.about`, s.about.lede]);
  scene.quest.steps.forEach((s, n) => lines.push([`quest.${n + 1}`, s.reveal]));
  for (const s of scene.spaces) if (s.about?.quest) { s.about.quest.steps.forEach((q, n) => lines.push([`${s.id}.quest.${n + 1}`, q.reveal])); lines.push([`${s.id}.quest.finale`, s.about.quest.finale]); }
  for (const e of scene.eggs) lines.push([`egg.${e.id}`, e.reveal]);
  for (const s of scene.sametime) lines.push([`sametime.${s.id}`, s.line]);
  for (const s of scene.sound) lines.push([`sound.${s.id}`, s.note]);
  for (const f of scene.people ?? []) lines.push([`people.${f.id}`, f.note]);
  if (scene.choice) lines.push(['choice.prompt', scene.choice.prompt], ...scene.choice.options.map((o): [string, Sourced] => [`choice.${o.id}`, o.reveal]), ['choice.after', scene.choice.after]);
  if (scene.song) lines.push(['song.note', scene.song.note], ['song.how', scene.song.how]);
  for (const r of scene.recordings ?? []) lines.push([`recording.${r.id}`, r.note]);
  if (scene.weather) lines.push(['weather', scene.weather.note]);
  for (const k of scene.skyline ?? []) lines.push([`skyline.${k.label}`, k.note]);
  for (const [where, line] of lines) {
    if (!line.text.trim()) err(where, 'пустая строка');
    if (!line.provenance.length && line.evidence !== 'reconstruction') err(where, 'строка без источника');
    if (line.evidence === 'reconstruction' && !line.basis) err(where, 'реконструкция без основания (basis)');
    if (line.evidence === 'mentioned' && !line.basis) err(where, '«упоминается» без перечня, где именно (basis)');
    for (const p of line.provenance) {
      if (!sources.has(p.sourceId)) err(where, `нет источника ${p.sourceId} в библиотеке сцены`);
      if (!p.citationDetail.trim()) err(where, `нет места в издании (${p.sourceId})`);
      if (p.certainty === 'U') warn(where, `отметка U: не сверено (${p.sourceId})`);
    }
    if (/без объявления войны|коренн\w+ перелом/i.test(line.text)) err(where, 'формула, отклонённая автором проекта (§8)');
  }
  /* the song (2.21): made by us from notes, so it never passes for a sound of its day; its voices belong to people of the scene. An old
     recording names its place, its year and its terms */
  if (scene.song) {
    const folk = new Set((scene.people ?? []).map((f) => f.id));
    if (scene.song.how.evidence !== 'reconstruction') err('song.how', 'песня собрана нами: пометка «реконструкция»');
    if (!scene.song.note.provenance.length) err('song.note', 'песня без источника');
    for (const p of scene.song.players) if (p.who ? !folk.has(p.who) : !p.at) err('song.players', `${p.part}: нет ни человека, ни места`);
    for (const id of Object.keys(scene.song.sings)) if (!folk.has(id)) err('song.sings', `нет человека ${id}`);
  }
  for (const r of scene.recordings ?? []) {
    if (!/\d{4}/.test(r.where)) err(`recording.${r.id}`, 'подлинная запись без года');
    if (!r.rights.trim()) err(`recording.${r.id}`, 'подлинная запись без условий использования');
    if (!r.note.provenance.length) err(`recording.${r.id}`, 'подлинная запись без источника');
  }
  /* the weather (2.18): its measures within their scales; what falls comes out of a cloud, and snow does not lie under a summer rain */
  const w = scene.weather;
  if (w) {
    if (scene.schemaVersion === '2.17') err('weather', 'погода сцены — поле схемы 2.18');
    for (const [name, v] of [['cover', w.cover], ['falls.k', w.falls?.k], ['haze', w.haze], ['wind.k', w.wind?.k]] as const) if (v !== undefined && !(v >= 0 && v <= 1)) err('weather', `${name}: от 0 до 1`);
    if (w.wind?.from !== undefined && !(w.wind.from >= 0 && w.wind.from < 360)) err('weather', 'wind.from: азимут 0–360°');
    if (w.falls && w.falls.kind !== 'rime' && w.cover < 0.5) err('weather', 'дождь или снег при ясном небе');
  }
  /* the screen: a caption read in five to eight seconds */
  for (const i of scene.items) if (i.caption.text.length > 140) err(`${i.id}.caption`, `подпись ${i.caption.text.length} знаков (> 140)`);
  if (scene.lede.text.length > 200) err('lede', `вступление ${scene.lede.text.length} знаков (> 200)`);
  for (const s of scene.spaces) if (s.about && s.about.lede.text.length > 200) err(s.id, `вступление места ${s.about.lede.text.length} знаков (> 200)`);
  /* the sandbox's own shape */
  for (const i of scene.items) if (i.sight && (!i.action || i.sight.fov < 2 || i.sight.fov > 20)) err(i.id, 'подзорная труба без действия или с полем зрения вне 2–20°');
  /* B-43: six things at least, and up to ten for each space (owner's rule of 23 Dec 2026: things are only ever added) */
  const most = 10 * Math.max(1, scene.spaces.length);
  if (scene.items.length < 6 || scene.items.length > most) err('items', `предметов ${scene.items.length}: нужно от 6 до ${most}`);
  if (scene.eggs.length < 2 || scene.eggs.length > 3) err('eggs', `пасхалок ${scene.eggs.length}: нужно 2–3`);
  if (scene.quest.steps.length !== 3) err('quest', 'квест — ровно три шага');
  for (const s of scene.spaces) if (s.about?.quest && s.about.quest.steps.length !== 3) err(s.id, 'квест места — ровно три шага');
  for (const s of scene.spaces) if (s.about?.hour !== undefined && !(s.about.hour >= 0 && s.about.hour < 24)) err(s.id, 'час места 0–24');
  if (scene.choice) {
    const { step, options, prompt } = scene.choice;
    if (options.length < 2 || options.length > 4 || new Set(options.map((o) => o.id)).size !== options.length) err('choice', 'выбор: от двух до четырёх разных ответов');
    if (!(step >= 0 && step <= 3)) err('choice', 'выбор открывается после шага 0–3');
    if (prompt.text.length > 140) err('choice.prompt', `вопрос ${prompt.text.length} знаков (> 140)`);
    for (const o of options) { if (!ID.test(o.id)) err(`choice.${o.id}`, 'id ответа'); if (o.label.length > 40) err(`choice.${o.id}`, 'ответ длиннее 40 знаков'); }
  }
  const spaces = new Set(scene.spaces.map((s) => s.id)), items = new Set(scene.items.map((i) => i.id));
  for (const i of scene.items) {
    if (!spaces.has(i.space)) err(i.id, `нет пространства ${i.space}`);
    if (!i.lenses.length) err(i.id, 'предмет вне линз');
    const sp = scene.spaces.find((s) => s.id === i.space);
    if (sp) {
      const [x0, x1, z0, z1] = sp.bounds, [x, , z] = i.at;
      /* within an arm's reach of where one walks; a thing hung on a wall or set up on a stage (its foot 1.2 m or more above the
         floor) is looked at across the floor before it, from up to 7 m (B-43: the empty frame behind the dais) */
      const r = i.at[1] >= 1.2 ? 7 : 3;
      if (x < x0 - r || x > x1 + r || z < z0 - r || z > z1 + r) err(i.id, 'предмет вне досягаемости из своего пространства');
    }
  }
  for (const lens of LENSES) if (!scene.items.some((i) => i.lenses.includes(lens))) warn('lenses', `линза «${lens}» ничего не подсвечивает`);
  for (const s of scene.spaces) for (const d of s.doors) if (!spaces.has(d.to)) err(s.id, `дверь в несуществующее пространство ${d.to}`);
  for (const [of, quest, space] of [['quest', scene.quest, ''], ...scene.spaces.filter((s) => s.about?.quest).map((s) => [`${s.id}.quest`, s.about!.quest!, s.id] as const)] as const) quest.steps.forEach((step, n) => {
    const need = step.need;
    const id = 'looked' in need ? need.looked : 'item' in need ? need.item : '';
    if (space && scene.items.find((i) => i.id === id)?.space !== space) err(`${of}.${n + 1}`, `предмет ${id} стоит не здесь: расследование места о его вещах`);
    if (id && !items.has(id)) err(`${of}.${n + 1}`, `нет предмета ${id}`);
    if ('item' in need) {
      const item = scene.items.find((i) => i.id === need.item);
      if (item && (!item.action || (need.state ?? 1) >= item.action.states)) err(`${of}.${n + 1}`, `у ${need.item} нет такого состояния`);
    }
  });
  for (const e of scene.eggs) if (!items.has(e.item)) err(`egg.${e.id}`, `нет предмета ${e.item}`);
  /* people: in a space of the scene, on its floor, a few at most (one draw for all of them) */
  const people = scene.people ?? [];
  if (people.length > MAX_PEOPLE) err('people', `людей ${people.length}: не больше ${MAX_PEOPLE}`);
  for (const f of people) {
    const sp = scene.spaces.find((s) => s.id === f.space);
    if (!sp) { err(`people.${f.id}`, `нет пространства ${f.space}`); continue; }
    const [x0, x1, z0, z1] = sp.bounds;
    for (const [x, z] of [f.at, ...(f.path ?? [])]) if (x < x0 - 2 || x > x1 + 2 || z < z0 - 2 || z > z1 + 2) err(`people.${f.id}`, 'фигура вне своего пространства');
    if (f.note.evidence === 'confirmed' && !f.note.provenance.length) err(`people.${f.id}`, 'фигура без источника');
    /* 2.19: what a person is busy with: with somebody of the same space, a line for each, a source where it is told as known */
    (f.does ?? []).forEach((d, n) => {
      const where = `people.${f.id}.does.${n + 1}`;
      if (!d.note.text.trim()) err(where, 'занятие без слов');
      if (d.note.evidence === 'confirmed' && !d.note.provenance.length) err(where, 'занятие без источника');
      if (d.for !== undefined && !(d.for >= 3)) err(where, 'занятие короче трёх секунд');
      if (d.with !== undefined && !people.some((p) => p.id === d.with && p.id !== f.id && p.space === f.space)) err(where, `рядом нет человека ${d.with}`);
      if (d.at && (d.at[0] < x0 - 4 || d.at[0] > x1 + 4 || d.at[1] < z0 - 4 || d.at[1] > z1 + 4)) err(where, 'занят тем, что вне пространства');
    });
  }
  /* 2.29: the parts of the small stories: one story, one round and one telling for all its people; the beats in order, their doings and points there */
  const told = new Map<string, { round: number; text: string }>();
  for (const f of people) if (f.part) {
    const where = `people.${f.id}.part`, p = f.part, b = scene.spaces.find((s) => s.id === f.space)?.bounds, had = told.get(p.story);
    if (!had) told.set(p.story, { round: p.round, text: p.tells.text }); else if (had.round !== p.round || had.text !== p.tells.text) err(where, 'у сценки один круг и один рассказ на всех');
    if (!p.tells.text.trim() || !p.tells.provenance.length) err(where, 'сценка без рассказа или источника');
    if (!p.beats.length || p.beats[0]!.t !== 0) err(where, 'первый шаг начинается в ноль');
    p.beats.forEach((q, n) => {
      if (n && q.t <= p.beats[n - 1]!.t || q.t >= p.round) err(where, `шаг ${n + 1} не по порядку`);
      if (q.does !== undefined && !f.does?.[q.does]) err(where, `у шага ${n + 1} нет занятия ${q.does}`);
      if (b) for (const [x, z] of q.by ?? []) if (x < b[0] - 2 || x > b[1] + 2 || z < b[2] - 2 || z > b[3] + 2) err(where, `шаг ${n + 1} вне пространства`);
    });
  }
  for (const k of scene.skyline ?? []) {
    if (!(k.bearing >= 0 && k.bearing < 360) || k.distanceKm <= 0 || k.heightM <= 0 || k.spread <= 0) err(`skyline.${k.label}`, 'азимут 0–360°, расстояние, высота и ширина больше нуля');
  }
  if (scene.horizon.today.venueId !== undefined && !/^[a-z0-9-]+$/.test(scene.horizon.today.venueId)) err('horizon.today', 'venueId ON VIEW');
  const lastYear = (d: string) => Number(d.slice(0, 4));
  for (const s of scene.sametime) if (lastYear(s.date) > 2022) err(`sametime.${s.id}`, 'после 2022 года — вне рамки проекта');
  if (scene.year > 2022) err('year', 'после 2022 года — вне рамки проекта');
  return out;
}

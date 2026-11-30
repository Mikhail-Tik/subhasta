/* core/validate.ts — the check an era package must pass before it is built into a page (`npm run check:era`).

   Two layers. The shapes mirror src/types/chronoglobe.ts and refuse unknown keys, so a misspelt field is an error and not a silent
   default. The rules look at what a compiler cannot see: chapters that tile the timeline, a screen date that agrees with the machine
   date, a calendar that never runs backwards, a source behind every title and every number, captions a reader can finish.
   Not part of the page: the page trusts a package that has passed here. */
import { z } from 'zod';
import type { ClockTime, HexColor, HistoricalEraPackage, IsoDate } from '../types/chronoglobe';
import { formatDual, formatMonths, isoToJdn, jdnToIso } from './calendar';
import { dayOfDate, indexEra } from './era';

const unit = z.number().min(0).max(1);
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'идентификатор: латиница, цифры, дефис');
const text = z.string().min(1);
const realDate = (v: string): boolean => { try { return jdnToIso(isoToJdn(v)) === v; } catch { return false; } };
const isoDate = z.custom<IsoDate>((v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && realDate(v), 'дата по новому стилю: ГГГГ-ММ-ДД');
const clock = z.custom<ClockTime>((v) => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v), 'время: ЧЧ:ММ');
const hex = z.custom<HexColor>((v) => typeof v === 'string' && /^#[0-9A-Fa-f]{6}$/.test(v), 'цвет: #RRGGBB');
const https = z.string().regex(/^https:\/\/\S+$/, 'адрес начинается с https://');
const certainty = z.enum(['V', 'S', 'U']);
const palette = z.enum(['obsidian', 'parchment', 'gold', 'vermilion', 'lazurite']);

const geo = z.strictObject({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180), altitude: z.number().optional() });
const hdate = z.strictObject({ start: isoDate, end: isoDate.optional(), time: clock.optional(), precision: z.enum(['hour', 'day', 'month', 'season']) });
const placeRef = z.strictObject({ name: text, modernName: text.optional(), coord: geo });
const placeLabel = placeRef.extend({
  id, kind: z.enum(['city', 'village', 'river', 'field', 'fortress', 'region']), rank: z.union([z.literal(1), z.literal(2), z.literal(3)]), emphasis: z.boolean().optional(),
});
const camera = z.strictObject({
  target: geo, distance: z.number().min(30).max(40000), pitch: z.number().min(0).max(80), bearing: z.number().min(-360).max(360),
  transitionMs: z.number().min(0).max(20000), fov: z.number().min(10).max(90).optional(),
});
const mood = z.strictObject({
  id: text, label: text,
  air: z.strictObject({ haze: hex, rim: hex, exposure: z.number().min(0.2).max(2) }),
  ground: z.strictObject({ tint: hex, snow: unit, saturation: z.number().min(0).max(2) }),
  particles: z.strictObject({ smoke: unit, embers: unit, snowfall: unit, rain: unit, dust: unit, windBearing: z.number().min(0).max(360), windForce: unit }),
  audio: z.partialRecord(z.enum(['wind', 'forest', 'river', 'cannonade', 'fire', 'blizzard', 'camp']), unit),
});
const citation = z.strictObject({
  title: text, editor: text.optional(), place: text.optional(), year: z.number().int().optional(), volume: text.optional(), pages: text.optional(),
  archive: text.optional(), url: https.optional(),
});
const bibliography = z.strictObject({
  id, kind: z.enum(['primary', 'monograph', 'textbook', 'standard', 'dataset', 'map']), citation, certainty, note: text.optional(),
});
const image = z.strictObject({ src: text, alt: text, credit: text, licence: z.enum(['PD', 'CC0', 'CC BY', 'CC BY-SA']), sourceUrl: https });
const source = z.strictObject({
  id, author: text, role: text, dateLabel: text, locationName: text, quote: text, archiveRef: text, sensoryTags: z.array(text),
  kind: z.enum(['order', 'report', 'letter', 'diary', 'memoir', 'bulletin', 'manifesto', 'newspaper', 'record']),
  bibliographyId: id, certainty, date: hdate.optional(), location: geo.optional(), timeOffset: unit.optional(),
  original: z.strictObject({ lang: z.enum(['fr', 'de', 'en', 'pl', 'it']), text, translator: text }).optional(), image: image.optional(),
});
const routePoint = geo.extend({ at: unit.optional(), date: isoDate.optional(), place: text.optional() });
const trajectoryBase = { id, label: text, path: z.array(routePoint).min(2), progressStart: unit, progressEnd: unit, bibliographyId: id.optional() };
const army = z.strictObject({
  ...trajectoryBase, faction: id, style: z.enum(['solid-advance', 'flank-maneuver', 'retreat-dashed', 'partisan-raid', 'supply-train']),
  commander: text.optional(),
  strength: z.array(z.strictObject({ along: unit, men: z.number().min(0), bibliographyId: id, certainty })).optional(),
});
const culture = z.strictObject({
  ...trajectoryBase, subject: z.enum(['person', 'character', 'expedition', 'movement', 'object']),
  style: z.enum(['journey', 'character-path', 'expedition', 'diffusion', 'provenance']), who: text, work: text.optional(),
  fictional: z.boolean().optional(), color: palette.optional(),
});
const trajectory = z.union([army, culture]);
const examTask = z.strictObject({ exam: z.enum(['ОГЭ', 'ЕГЭ']), taskType: text });
const fgos = z.strictObject({
  datesToMemorize: z.array(text), keyFigures: z.array(text), terms: z.array(text), examTakeaway: text,
  textbookRefs: z.array(z.strictObject({ textbook: text, grade: z.number().int().min(1).max(11), paragraph: text.optional(), pages: text.optional(), wording: text.optional(), verified: z.boolean() })),
  standardRef: text.optional(), causeEffect: z.array(z.strictObject({ cause: text, effect: text })).optional(),
  glossary: z.array(z.strictObject({ term: text, definition: text })).optional(), examTasks: z.array(examTask).optional(),
});
const artwork = z.strictObject({
  id, kind: z.enum(['painting', 'manuscript', 'drawing', 'print', 'map', 'object']),
  label: z.strictObject({ maker: text, title: text, dateLabel: text, medium: text, dimensions: text.optional(), collection: text, inventory: text.optional(), city: text.optional() }),
  image: z.strictObject({
    src: text, width: z.number().int().positive(), height: z.number().int().positive(),
    tiles: z.strictObject({ template: text, tileSize: z.number().int().positive(), levels: z.number().int().positive() }).optional(),
    licence: z.enum(['PD', 'CC0', 'CC BY']), credit: text, sourceUrl: https, permission: text.optional(),
  }),
  focusPoints: z.array(z.strictObject({ id, x: unit, y: unit, zoom: z.number().min(1).max(64), title: text, note: z.string().min(1).max(280), bibliographyIds: z.array(id).optional(), certainty })),
  bibliographyIds: z.array(id), certainty, timeOffset: unit.optional(),
});
const option = z.strictObject({ id, text, isCorrect: z.boolean(), consequenceCamera: camera.optional(), consequenceCaption: text.optional() });
const quizBase = {
  id, timeLimitSec: z.number().min(3).max(600), question: text, hint: text.optional(), curiosityFact: text, explanation: text,
  bibliographyIds: z.array(id), points: z.number().positive().optional(), difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(), exam: examTask.optional(),
};
const quiz = z.discriminatedUnion('type', [
  z.strictObject({ ...quizBase, type: z.literal('geo-sniper'), targetCoord: geo, toleranceKm: z.number().positive(), revealLabel: text }),
  z.strictObject({ ...quizBase, type: z.literal('commander-choice'), options: z.array(option).min(2) }),
  z.strictObject({ ...quizBase, type: z.literal('archive-detective'), sourceId: id, options: z.array(option).min(2) }),
  z.strictObject({ ...quizBase, type: z.literal('blitz-duel'), options: z.array(option).min(2) }),
  z.strictObject({ ...quizBase, type: z.literal('artwork-detail'), artworkId: id, target: z.strictObject({ x: unit, y: unit }), toleranceFraction: unit, revealFocusPointId: id.optional() }),
]);
const capsule = z.strictObject({
  id, kind: z.enum(['uniform', 'weapon', 'ration', 'price', 'object', 'weather', 'daily-life', 'construction', 'artwork']), title: text,
  text: z.string().min(1).max(180), timeOffset: unit,
  facts: z.array(z.strictObject({ label: text, value: text, bibliographyId: id, certainty })), image: image.optional(), artworkId: id.optional(),
});
const beat = z.strictObject({
  timeOffset: unit, caption: z.string().min(1).max(180), what: text.optional(), where: placeRef.optional(), date: hdate.optional(),
  camera: camera.optional(), durationSec: z.number().min(12).max(20).optional(), bibliographyIds: z.array(id).optional(),
});
const chapter = z.strictObject({
  id, order: z.number().int().positive(), title: text, subtitle: text, dateDisplay: text, timelineStart: unit, timelineEnd: unit, mood: text,
  sensorySummary: z.strictObject({
    weather: z.string(), smellAndSound: z.string(), colorPaletteHex: z.array(hex),
    weatherRecord: z.strictObject({
      sky: z.enum(['clear', 'cloud', 'overcast', 'fog', 'rain', 'sleet', 'snow', 'blizzard']),
      tempC: z.strictObject({ min: z.number().optional(), max: z.number().optional() }).optional(), wind: text.optional(), bibliographyId: id.optional(), certainty,
    }).optional(),
    details: z.array(z.strictObject({ sense: z.enum(['smell', 'sound', 'sight', 'touch', 'taste']), text, basis: z.enum(['source', 'reconstruction']), bibliographyId: id.optional() })).optional(),
  }),
  camera, vectors: z.array(trajectory), narrativeBeats: z.array(beat).min(1), primarySources: z.array(source), fgosMarker: fgos, quizzes: z.array(quiz),
  date: hdate, place: placeRef, places: z.array(placeLabel).optional(), capsules: z.array(capsule).optional(), artworks: z.array(artwork).optional(),
});
const quizType = z.enum(['geo-sniper', 'commander-choice', 'archive-detective', 'blitz-duel', 'artwork-detail']);
export const eraSchema = z.strictObject({
  schemaVersion: z.literal('1.0'), eraId: id, title: text, curriculumStandard: text,
  globalTimelineRange: z.strictObject({ startDate: isoDate, endDate: isoDate }),
  chapters: z.array(chapter).min(1), locale: z.literal('ru'),
  factions: z.array(z.strictObject({ id, label: text, role: z.enum(['home', 'enemy', 'irregular', 'ally', 'neutral']), color: palette })).min(1),
  moods: z.array(mood).optional(), vectors: z.array(trajectory).optional(), bibliography: z.array(bibliography),
  quizLabels: z.partialRecord(quizType, text).optional(),
  curators: z.array(z.strictObject({
    role: z.enum(['museum', 'gallery', 'foundation', 'archive', 'library', 'university', 'patron']), name: text, line: text.optional(), city: text.optional(),
    url: https.optional(), logo: z.strictObject({ src: text, alt: text, permission: text }).optional(), agreementRef: text.optional(),
  })).optional(),
});

/* the mirror must not drift from the types: what the check lets through is a package the engine's types accept */
type Mirror = z.infer<typeof eraSchema>;
const _mirrorFitsTypes = (m: Mirror): HistoricalEraPackage => m;
void _mirrorFitsTypes;

export interface Verdict { pkg: HistoricalEraPackage | null; errors: string[]; warnings: string[] }

/** Shapes first; the rules only if the shapes hold. `release` makes an unverified mark an error instead of a warning. */
export function checkEra(input: unknown, opts: { release?: boolean } = {}): Verdict {
  const parsed = eraSchema.safeParse(input);
  if (!parsed.success) {
    return { pkg: null, warnings: [], errors: parsed.error.issues.map((i) => `${i.path.join('.') || 'пакет'}: ${i.message}`) };
  }
  const pkg: HistoricalEraPackage = parsed.data;
  const errors: string[] = [], warnings: string[] = [];
  const err = (m: string): void => { errors.push(m); };
  const unverified = (m: string): void => { (opts.release ? errors : warnings).push(m); };
  const bib = new Map(pkg.bibliography.map((b) => [b.id, b]));
  if (bib.size !== pkg.bibliography.length) err('bibliography: повторяется идентификатор');
  const cite = (where: string, ids: string[] | undefined, shown = true): void => {
    for (const i of ids ?? []) {
      const b = bib.get(i);
      if (!b) err(`${where}: нет записи библиографии «${i}»`);
      else if (shown && b.certainty === 'U') unverified(`${where}: источник «${i}» с отметкой U`);
    }
  };
  const factions = new Set(pkg.factions.map((f) => f.id));
  const moods = new Set((pkg.moods ?? []).map((m) => m.id));
  const chapters = [...pkg.chapters].sort((a, b) => a.order - b.order);

  /* the chapters tile the timeline */
  if (Math.abs(chapters[0]!.timelineStart) > 1e-9) err('первая глава начинается не с нуля таймлайна');
  if (Math.abs(chapters[chapters.length - 1]!.timelineEnd - 1) > 1e-9) err('последняя глава кончается не в единице таймлайна');
  chapters.forEach((c, i) => {
    const at = `глава ${c.order} «${c.id}»`;
    if (c.order !== i + 1) err(`${at}: порядок глав идёт не подряд`);
    if (!(c.timelineEnd > c.timelineStart)) err(`${at}: конец не позже начала`);
    const next = chapters[i + 1];
    if (next && Math.abs(next.timelineStart - c.timelineEnd) > 1e-9) err(`${at}: между главами разрыв или наложение на таймлайне`);
    if (!moods.has(c.mood)) err(`${at}: настроение «${c.mood}» не описано в пакете`);
    /* two independent writings of one date must agree */
    const made = c.date.precision === 'day' || c.date.precision === 'hour' ? formatDual(c.date.start, c.date.end) : null;
    if (made && made !== c.dateDisplay) err(`${at}: dateDisplay «${c.dateDisplay}» расходится с датой — должно быть «${made}»`);
    if (!made && c.dateDisplay !== formatMonths(c.date.start, c.date.end)) warnings.push(`${at}: dateDisplay «${c.dateDisplay}» не совпадает с месяцами даты «${formatMonths(c.date.start, c.date.end)}»`);
    if (c.date.end && isoToJdn(c.date.end) < isoToJdn(c.date.start)) err(`${at}: конец даты раньше начала`);
    if (c.narrativeBeats[0]!.timeOffset !== 0) err(`${at}: первая сцена начинается не с начала главы`);
    c.narrativeBeats.forEach((b, k) => {
      const here = `${at}, сцена ${k + 1}`;
      if (k && b.timeOffset <= c.narrativeBeats[k - 1]!.timeOffset) err(`${here}: смещение не растёт`);
      if (b.timeOffset >= 1) err(`${here}: смещение должно быть меньше единицы`);
      if (!b.bibliographyIds?.length) unverified(`${here}: титр без источника`);
      cite(here, b.bibliographyIds);
    });
    for (const v of c.vectors) checkLine(`${at}, линия «${v.id}»`, v);
    for (const s of c.primarySources) { cite(`${at}, источник «${s.id}»`, [s.bibliographyId]); if (s.certainty === 'U') unverified(`${at}: цитата «${s.id}» не сверена`); }
    for (const k of c.capsules ?? []) for (const f of k.facts) { cite(`${at}, капсула «${k.id}»`, [f.bibliographyId]); if (f.certainty === 'U') unverified(`${at}: факт капсулы «${k.id}» не сверен`); }
    for (const q of c.quizzes) cite(`${at}, вопрос «${q.id}»`, q.bibliographyIds);
    for (const q of c.quizzes) if ('options' in q && q.options.filter((o) => o.isCorrect).length !== 1) err(`${at}, вопрос «${q.id}»: верный ответ должен быть один`);
    for (const a of c.artworks ?? []) cite(`${at}, полотно «${a.id}»`, a.bibliographyIds);
    for (const d of c.sensorySummary.details ?? []) if (d.basis === 'source' && !d.bibliographyId) err(`${at}: сенсорная деталь из источника без ссылки`);
    if (c.fgosMarker.textbookRefs.some((r) => !r.verified)) warnings.push(`${at}: формулировки не сверены со страницей учебника`);
  });

  /* the calendar never runs backwards from scene to scene */
  const days = chapters.flatMap((c) => c.narrativeBeats.map((b) => ({ at: `глава ${c.order}`, day: dayOfDate(b.date ?? c.date) })));
  days.forEach((d, i) => { if (i && d.day <= days[i - 1]!.day) err(`${d.at}: календарь идёт назад или стоит между сценами (${jdnToIso(Math.floor(d.day))})`); });
  const first = isoToJdn(pkg.globalTimelineRange.startDate), last = isoToJdn(pkg.globalTimelineRange.endDate);
  if (days.some((d) => Math.floor(d.day) < first || Math.floor(d.day) > last)) err('сцена выходит за даты globalTimelineRange');
  if (jdnToIso(last) > '2022-12-31') err('рамка проекта заканчивается 2022 годом');

  function checkLine(where: string, v: HistoricalEraPackage['chapters'][number]['vectors'][number]): void {
    cite(where, v.bibliographyId ? [v.bibliographyId] : [], false);
    if ('faction' in v) {
      if (!factions.has(v.faction)) err(`${where}: нет стороны «${v.faction}»`);
      const s = v.strength ?? [];
      s.forEach((p, i) => { if (i && p.along < s[i - 1]!.along) err(`${where}: численность записана не по ходу пути`); if (p.certainty === 'U') unverified(`${where}: численность не сверена`); });
      cite(where, s.map((p) => p.bibliographyId));
    } else if (v.subject === 'character' && v.fictional !== true) err(`${where}: путь героя книги должен быть помечен fictional: true`);
    const stamped = v.path.filter((p) => p.date !== undefined).map((p) => isoToJdn(p.date!));
    stamped.forEach((d, i) => { if (i && d < stamped[i - 1]!) err(`${where}: даты в точках маршрута идут назад`); });
  }
  for (const v of pkg.vectors ?? []) checkLine(`линия «${v.id}»`, v);
  const lineIds = [...(pkg.vectors ?? []), ...chapters.flatMap((c) => c.vectors)].map((v) => v.id);
  if (new Set(lineIds).size !== lineIds.length) err('идентификатор линии повторяется');
  /* every line keeps its timetable: the head never goes back along its path or back in time */
  if (!errors.length) {
    for (const k of indexEra(pkg).tracks) {
      if (k.keys.length < 2) err(`линия «${k.id}»: нужны начало и конец во времени`);
      k.keys.forEach((key, i) => { if (i && (key.day < k.keys[i - 1]!.day || key.along < k.keys[i - 1]!.along)) err(`линия «${k.id}»: расписание идёт назад у точки ${i + 1}`); });
    }
  }
  return { pkg, errors, warnings };
}

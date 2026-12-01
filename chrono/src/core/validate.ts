/* core/validate.ts — the check a cartridge must pass before it is built into a page (`npm run check:era`).

   Two layers. The shapes mirror src/types/chronoglobe.ts and refuse unknown keys, so a misspelt field is an error and not a silent
   default. The rules look at what a compiler cannot see: chapters that tile the timeline, a screen date that agrees with the machine
   date, a calendar that never runs backwards, and — the editorial standard — a provenance behind every node of content, no
   crowd-written source anywhere, an address only on a trusted host, and three kinds of evidence for every active region.
   Not part of the page: the page trusts a cartridge that has passed here. */
import { z } from 'zod';
import type { ClockTime, HexColor, IsoDate, Provenance, SynchronyCartridge, Trajectory } from '../types/chronoglobe';
import { formatDual, formatMonths, isoToJdn, jdnToIso } from './calendar';
import { dayOfDate, indexEra } from './era';
import { judgeHost, namesBannedSource } from './whitelist';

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
const hdate = z.strictObject({ start: isoDate, end: isoDate.optional(), time: clock.optional(), precision: z.enum(['hour', 'day', 'month', 'season', 'year']) });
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

/* provenance */
const sourceType = z.enum(['memoir', 'archival_doc', 'academic_monograph', 'fipi_codifier', 'museum_catalog', 'literary_work', 'state_standard', 'map_dataset']);
const sourceRecord = z.strictObject({
  id, sourceType, authorOrInstitution: text, title: text, year: z.number().int().optional(), url: https.optional(),
  host: z.enum(['academic_edition', 'facsimile', 'state_archive', 'museum', 'library', 'official_site']).optional(), note: text.optional(),
});
const provenance = z.strictObject({ sourceId: id, citationDetail: text, certainty });
const image = z.strictObject({ src: text, alt: text, credit: text, licence: z.enum(['PD', 'CC0', 'CC BY', 'CC BY-SA']), sourceUrl: https });

/* regions and the synchrony grid */
const lens = z.enum(['geopolitics', 'literature', 'arts', 'everyday', 'exam']);
const region = z.strictObject({
  id, name: text, kind: z.enum(['capital', 'city', 'front', 'province', 'abroad']), place: placeRef,
  stands: z.array(z.strictObject({ chapterId: id, place: placeRef })).optional(), activeIn: z.array(id),
  state: z.array(z.strictObject({ chapterId: id, text: z.string().min(1).max(200), provenance })).optional(),
});
const excerpt = z.strictObject({
  text: z.string().min(1).max(360), lang: z.enum(['ru', 'fr', 'de', 'en', 'pl', 'it']), speaker: text.optional(), addressee: text.optional(),
  translation: z.strictObject({ text, translator: text }).optional(),
});
const node = z.strictObject({
  id, chapterId: id, date: hdate, regionId: id, lens: z.enum(['geopolitics', 'literature', 'arts', 'everyday']),
  kind: z.enum(['official', 'witness', 'reflection', 'context']),
  form: z.enum(['order', 'report', 'letter', 'diary', 'memoir', 'bulletin', 'manifesto', 'broadsheet', 'newspaper', 'record', 'poem', 'fable', 'song', 'prose', 'print', 'painting', 'drawing', 'portrait', 'object', 'medal', 'building']),
  headline: z.string().min(1).max(70), context: z.string().min(1).max(260), excerpt: excerpt.optional(), provenance,
  place: placeRef.optional(), artworkId: id.optional(), later: z.boolean().optional(),
});

/* lines on the map */
const routePoint = geo.extend({ at: unit.optional(), date: isoDate.optional(), place: text.optional() });
const trajectoryBase = { id, label: text, path: z.array(routePoint).min(2), progressStart: unit, progressEnd: unit, provenance };
const army = z.strictObject({
  ...trajectoryBase, faction: id, style: z.enum(['solid-advance', 'flank-maneuver', 'retreat-dashed', 'partisan-raid', 'supply-train']),
  commander: text.optional(), strength: z.array(z.strictObject({ along: unit, men: z.number().min(0), provenance })).optional(),
});
const culture = z.strictObject({
  ...trajectoryBase, subject: z.enum(['person', 'character', 'expedition', 'movement', 'object']),
  style: z.enum(['journey', 'character-path', 'expedition', 'diffusion', 'provenance']), who: text, work: text.optional(),
  fictional: z.boolean().optional(), color: palette.optional(),
});
const trajectory = z.union([army, culture]);

/* the exam lens */
const examTask = z.strictObject({ exam: z.enum(['ОГЭ', 'ЕГЭ']), taskType: text });
const fgos = z.strictObject({
  datesToMemorize: z.array(text), keyFigures: z.array(text), terms: z.array(text), examTakeaway: text,
  textbookRefs: z.array(z.strictObject({ textbook: text, grade: z.number().int().min(1).max(11), paragraph: text.optional(), pages: text.optional(), wording: text.optional(), verified: z.boolean() })),
  curriculumRefs: z.array(z.strictObject({ exam: z.enum(['ОГЭ', 'ЕГЭ']).optional(), subject: z.enum(['история', 'литература']).optional(), code: text.optional(), wording: text, provenance })).optional(),
  causeEffect: z.array(z.strictObject({ cause: text, effect: text })).optional(),
  glossary: z.array(z.strictObject({ term: text, definition: text })).optional(), examTasks: z.array(examTask).optional(),
  provenance: z.array(provenance).optional(),
});

/* artworks */
const artwork = z.strictObject({
  id, kind: z.enum(['painting', 'manuscript', 'drawing', 'print', 'map', 'object', 'sculpture', 'building']),
  label: z.strictObject({ maker: text, title: text, dateLabel: text, medium: text, dimensions: text.optional(), collection: text, inventory: text.optional(), city: text.optional() }),
  provenance,
  image: z.strictObject({
    src: text, width: z.number().int().positive(), height: z.number().int().positive(),
    tiles: z.strictObject({ template: text, tileSize: z.number().int().positive(), levels: z.number().int().positive() }).optional(),
    licence: z.enum(['PD', 'CC0', 'CC BY']), credit: text, sourceUrl: https, permission: text.optional(),
  }).optional(),
  focusPoints: z.array(z.strictObject({ id, x: unit, y: unit, zoom: z.number().min(1).max(64), title: text, note: z.string().min(1).max(280), provenance })).optional(),
});

/* games */
const option = z.strictObject({ id, text, isCorrect: z.boolean(), consequenceCamera: camera.optional(), consequenceCaption: text.optional() });
const quizBase = {
  id, timeLimitSec: z.number().min(3).max(600), question: text, hint: text.optional(), curiosityFact: text, explanation: text,
  provenance: z.array(provenance).min(1), points: z.number().positive().optional(), difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(), exam: examTask.optional(),
};
const quiz = z.discriminatedUnion('type', [
  z.strictObject({ ...quizBase, type: z.literal('geo-sniper'), targetCoord: geo, toleranceKm: z.number().positive(), revealLabel: text }),
  z.strictObject({ ...quizBase, type: z.literal('commander-choice'), options: z.array(option).min(2) }),
  z.strictObject({ ...quizBase, type: z.literal('archive-detective'), nodeId: id, options: z.array(option).min(2) }),
  z.strictObject({ ...quizBase, type: z.literal('blitz-duel'), options: z.array(option).min(2) }),
  z.strictObject({ ...quizBase, type: z.literal('artwork-detail'), artworkId: id, target: z.strictObject({ x: unit, y: unit }), toleranceFraction: unit, revealFocusPointId: id.optional() }),
]);
const capsule = z.strictObject({
  id, kind: z.enum(['uniform', 'weapon', 'ration', 'price', 'object', 'weather', 'daily-life', 'construction', 'artwork']), title: text,
  text: z.string().min(1).max(180), timeOffset: unit,
  facts: z.array(z.strictObject({ label: text, value: text, provenance })), image: image.optional(), artworkId: id.optional(),
});

/* the spine */
const beat = z.strictObject({
  timeOffset: unit, caption: z.string().min(1).max(180), what: text.optional(), where: placeRef.optional(), date: hdate.optional(),
  camera: camera.optional(), durationSec: z.number().min(12).max(20).optional(), provenance: z.array(provenance).min(1), pullQuoteNodeId: id.optional(),
});
const chapter = z.strictObject({
  id, order: z.number().int().positive(), title: text, subtitle: text, dateDisplay: text, timelineStart: unit, timelineEnd: unit, mood: text,
  sensorySummary: z.strictObject({
    weather: z.string(), smellAndSound: z.string(), colorPaletteHex: z.array(hex),
    weatherRecord: z.strictObject({
      sky: z.enum(['clear', 'cloud', 'overcast', 'fog', 'rain', 'sleet', 'snow', 'blizzard']).optional(),
      tempC: z.strictObject({ min: z.number().optional(), max: z.number().optional() }).optional(), wind: text.optional(), provenance,
    }).optional(),
    details: z.array(z.strictObject({ sense: z.enum(['smell', 'sound', 'sight', 'touch', 'taste']), text, basis: z.enum(['source', 'reconstruction']), provenance: provenance.optional() })).optional(),
  }),
  camera, vectors: z.array(trajectory), narrativeBeats: z.array(beat).min(1), fgosMarker: fgos, quizzes: z.array(quiz),
  date: hdate, place: placeRef, places: z.array(placeLabel).optional(), capsules: z.array(capsule).optional(),
});
const quizType = z.enum(['geo-sniper', 'commander-choice', 'archive-detective', 'blitz-duel', 'artwork-detail']);

export const eraSchema = z.strictObject({
  schemaVersion: z.literal('2.0'), eraId: id, title: text, curriculumStandard: text,
  globalTimelineRange: z.strictObject({ startDate: isoDate, endDate: isoDate }),
  locale: z.literal('ru'), calendar: z.enum(['julian-gregorian', 'gregorian']),
  chapters: z.array(chapter).min(1), regions: z.array(region), synchrony: z.array(node), artworks: z.array(artwork),
  lensLabels: z.partialRecord(lens, text).optional(), sources: z.array(sourceRecord).min(1),
  factions: z.array(z.strictObject({ id, label: text, role: z.enum(['home', 'enemy', 'irregular', 'ally', 'neutral']), color: palette, frostColor: palette.optional() })).min(1),
  moods: z.array(mood).optional(), vectors: z.array(trajectory).optional(),
  strengthCounter: z.strictObject({ factionId: id, label: text, mainLabel: text }).optional(),
  methodNotes: z.array(z.string().min(1).max(240)).optional(),
  quizLabels: z.partialRecord(quizType, text).optional(),
  curators: z.array(z.strictObject({
    role: z.enum(['museum', 'gallery', 'foundation', 'archive', 'library', 'university', 'patron']), name: text, line: text.optional(), city: text.optional(),
    url: https.optional(), logo: z.strictObject({ src: text, alt: text, permission: text }).optional(), agreementRef: text.optional(),
  })).optional(),
});

/* the mirror must not drift from the types: what the check lets through is a cartridge the engine's types accept */
type Mirror = z.infer<typeof eraSchema>;
const _mirrorFitsTypes = (m: Mirror): SynchronyCartridge => m;
void _mirrorFitsTypes;

/** One cell of the rule of three: an active region in a chapter, and what evidence it has. */
export interface Coverage { regionId: string; chapterId: string; official: number; witness: number; reflection: number; complete: boolean }

export interface Verdict {
  pkg: SynchronyCartridge | null;
  errors: string[];
  warnings: string[];
  coverage: Coverage[];
  /** How many provenances carry each mark: the honest state of the cartridge. */
  marks: { V: number; S: number; U: number };
}

/** Which kinds of source may stand behind which kind of evidence. */
const FITS: Record<string, readonly string[]> = {
  official: ['archival_doc'],
  witness: ['memoir'],
  reflection: ['literary_work', 'museum_catalog', 'archival_doc', 'memoir'],
  context: ['academic_monograph', 'state_standard', 'map_dataset', 'museum_catalog', 'archival_doc', 'fipi_codifier'],
};

/** Shapes first; the rules only if the shapes hold. `release` turns what is unverified or incomplete from a warning into an error. */
export function checkEra(input: unknown, opts: { release?: boolean } = {}): Verdict {
  const marks = { V: 0, S: 0, U: 0 };
  const parsed = eraSchema.safeParse(input);
  if (!parsed.success) {
    return { pkg: null, warnings: [], coverage: [], marks, errors: parsed.error.issues.map((i) => `${i.path.join('.') || 'картридж'}: ${i.message}`) };
  }
  const pkg: SynchronyCartridge = parsed.data;
  const errors: string[] = [], warnings: string[] = [];
  const err = (m: string): void => { errors.push(m); };
  const open = (m: string): void => { (opts.release ? errors : warnings).push(m); };

  /* the library of sources: no crowd-written source, an address only on a trusted host */
  const sources = new Map(pkg.sources.map((s) => [s.id, s]));
  if (sources.size !== pkg.sources.length) err('sources: повторяется идентификатор');
  for (const s of pkg.sources) {
    const at = `источник «${s.id}»`;
    if ([s.authorOrInstitution, s.title, s.note ?? ''].some(namesBannedSource)) err(`${at}: краудсорсинговый пересказ источником быть не может`);
    if (s.url) {
      const host = judgeHost(s.url);
      if (host === 'banned') err(`${at}: адрес ${s.url} — запрещённый источник`);
      else if (host === 'unknown') open(`${at}: адрес ${s.url} не из белого списка хостов (core/whitelist.ts) — нужен взгляд редактора`);
    }
  }
  /* every provenance names a record of the library and a place in it */
  const cite = (where: string, list: readonly Provenance[]): void => {
    for (const p of list) {
      marks[p.certainty]++;
      const s = sources.get(p.sourceId);
      if (!s) { err(`${where}: нет записи источника «${p.sourceId}»`); continue; }
      if (namesBannedSource(p.citationDetail)) err(`${where}: краудсорсинговый пересказ источником быть не может`);
      if (p.certainty === 'U') open(`${where}: не сверено (отметка U, «${p.sourceId}»)`);
      if (p.certainty === 'V' && s.host === undefined && s.url) warnings.push(`${where}: отметка V требует указать, где прочитан текст (host у «${s.id}»)`);
    }
  };

  const factions = new Set(pkg.factions.map((f) => f.id));
  const moods = new Set((pkg.moods ?? []).map((m) => m.id));
  const chapters = [...pkg.chapters].sort((a, b) => a.order - b.order);
  const chapterIds = new Set(chapters.map((c) => c.id));
  const nodes = new Map(pkg.synchrony.map((n) => [n.id, n]));
  const artworks = new Map(pkg.artworks.map((a) => [a.id, a]));
  if (nodes.size !== pkg.synchrony.length) err('synchrony: повторяется идентификатор узла');
  if (artworks.size !== pkg.artworks.length) err('artworks: повторяется идентификатор');
  if (pkg.strengthCounter && !factions.has(pkg.strengthCounter.factionId)) err(`strengthCounter: нет стороны «${pkg.strengthCounter.factionId}»`);
  const dual = pkg.calendar === 'julian-gregorian';

  /* the chapters tile the timeline */
  if (Math.abs(chapters[0]!.timelineStart) > 1e-9) err('первая глава начинается не с нуля ленты времени');
  if (Math.abs(chapters[chapters.length - 1]!.timelineEnd - 1) > 1e-9) err('последняя глава кончается не в единице ленты времени');
  chapters.forEach((c, i) => {
    const at = `глава ${c.order} «${c.id}»`;
    if (c.order !== i + 1) err(`${at}: порядок глав идёт не подряд`);
    if (!(c.timelineEnd > c.timelineStart)) err(`${at}: конец не позже начала`);
    const next = chapters[i + 1];
    if (next && Math.abs(next.timelineStart - c.timelineEnd) > 1e-9) err(`${at}: между главами разрыв или наложение на ленте времени`);
    if (!moods.has(c.mood)) err(`${at}: настроение «${c.mood}» не описано в картридже`);
    /* two independent writings of one date must agree */
    const made = c.date.precision === 'day' || c.date.precision === 'hour' ? formatDual(c.date.start, c.date.end, ' г.', dual) : null;
    if (made && made !== c.dateDisplay) err(`${at}: dateDisplay «${c.dateDisplay}» расходится с датой — должно быть «${made}»`);
    if (!made && c.dateDisplay !== formatMonths(c.date.start, c.date.end, ' г.', dual)) warnings.push(`${at}: dateDisplay «${c.dateDisplay}» не совпадает с месяцами даты «${formatMonths(c.date.start, c.date.end, ' г.', dual)}»`);
    if (c.date.end && isoToJdn(c.date.end) < isoToJdn(c.date.start)) err(`${at}: конец даты раньше начала`);
    if (c.narrativeBeats[0]!.timeOffset !== 0) err(`${at}: первая сцена начинается не с начала главы`);
    c.narrativeBeats.forEach((b, k) => {
      const here = `${at}, сцена ${k + 1}`;
      if (k && b.timeOffset <= c.narrativeBeats[k - 1]!.timeOffset) err(`${here}: смещение не растёт`);
      if (b.timeOffset >= 1) err(`${here}: смещение должно быть меньше единицы`);
      cite(`${here}, титр`, b.provenance);
      if (b.pullQuoteNodeId) {
        const n = nodes.get(b.pullQuoteNodeId);
        if (!n) err(`${here}: нет узла «${b.pullQuoteNodeId}» для цитаты на экране`);
        else if (!n.excerpt) err(`${here}: у узла «${n.id}» нет выдержки`);
        else if ((n.excerpt.translation?.text ?? n.excerpt.text).length > 170) err(`${here}: цитата на экране длиннее 170 знаков — «${n.id}»`);
      }
    });
    for (const v of c.vectors) checkLine(`${at}, линия «${v.id}»`, v);
    const s = c.sensorySummary;
    if (s.weather && !s.weatherRecord) open(`${at}: строка погоды без записи с источником (weatherRecord)`);
    if (s.weatherRecord) cite(`${at}, погода`, [s.weatherRecord.provenance]);
    for (const d of s.details ?? []) { if (d.basis === 'source' && !d.provenance) err(`${at}: сенсорная деталь из источника без происхождения`); if (d.provenance) cite(`${at}, сенсорная деталь`, [d.provenance]); }
    for (const k of c.capsules ?? []) { cite(`${at}, капсула «${k.id}»`, k.facts.map((f) => f.provenance)); if (k.artworkId && !artworks.has(k.artworkId)) err(`${at}, капсула «${k.id}»: нет полотна «${k.artworkId}»`); }
    for (const q of c.quizzes) {
      cite(`${at}, вопрос «${q.id}»`, q.provenance);
      if ('options' in q && q.options.filter((o) => o.isCorrect).length !== 1) err(`${at}, вопрос «${q.id}»: верный ответ должен быть один`);
      if (q.type === 'archive-detective' && !nodes.has(q.nodeId)) err(`${at}, вопрос «${q.id}»: нет узла «${q.nodeId}»`);
      if (q.type === 'artwork-detail' && !artworks.has(q.artworkId)) err(`${at}, вопрос «${q.id}»: нет полотна «${q.artworkId}»`);
    }
    const g = c.fgosMarker;
    cite(`${at}, экзаменационный слой`, g.provenance ?? []);
    if (!g.provenance?.length) open(`${at}: экзаменационный слой без происхождения`);
    for (const r of g.curriculumRefs ?? []) {
      cite(`${at}, опора «${r.code ?? r.wording.slice(0, 24)}»`, [r.provenance]);
      const kind = sources.get(r.provenance.sourceId)?.sourceType;
      if (kind && kind !== 'fipi_codifier' && kind !== 'state_standard') err(`${at}: опора в документе должна ссылаться на кодификатор или стандарт, а не на «${kind}»`);
    }
    if (g.textbookRefs.some((r) => !r.verified)) warnings.push(`${at}: формулировки не сверены со страницей учебника`);
    if (g.textbookRefs.some((r) => !r.verified && r.wording)) err(`${at}: формулировка учебника приведена без сверки со страницей`);
  });

  /* the calendar never runs backwards from scene to scene */
  const days = chapters.flatMap((c) => c.narrativeBeats.map((b) => ({ at: `глава ${c.order}`, day: dayOfDate(b.date ?? c.date) })));
  days.forEach((d, i) => { if (i && d.day <= days[i - 1]!.day) err(`${d.at}: календарь идёт назад или стоит между сценами (${jdnToIso(Math.floor(d.day))})`); });
  const first = isoToJdn(pkg.globalTimelineRange.startDate), last = isoToJdn(pkg.globalTimelineRange.endDate);
  if (days.some((d) => Math.floor(d.day) < first || Math.floor(d.day) > last)) err('сцена выходит за даты globalTimelineRange');
  if (jdnToIso(last) > '2022-12-31') err('рамка проекта заканчивается 2022 годом');

  function checkLine(where: string, v: Trajectory): void {
    cite(where, [v.provenance]);
    if ('faction' in v) {
      if (!factions.has(v.faction)) err(`${where}: нет стороны «${v.faction}»`);
      const s = v.strength ?? [];
      s.forEach((p, i) => { if (i && p.along < s[i - 1]!.along) err(`${where}: численность записана не по ходу пути`); });
      /* one mark for the whole column of numbers: they come from one table */
      if (s.length) cite(`${where}, численность`, [s[0]!.provenance]);
      for (const p of s) if (!sources.has(p.provenance.sourceId)) err(`${where}: нет записи источника «${p.provenance.sourceId}»`);
    } else if (v.subject === 'character' && v.fictional !== true) err(`${where}: путь героя книги должен быть помечен fictional: true`);
    const stamped = v.path.filter((p) => p.date !== undefined).map((p) => isoToJdn(p.date!));
    stamped.forEach((d, i) => { if (i && d < stamped[i - 1]!) err(`${where}: даты в точках маршрута идут назад`); });
  }
  for (const v of pkg.vectors ?? []) checkLine(`линия «${v.id}»`, v);
  const lineIds = [...(pkg.vectors ?? []), ...chapters.flatMap((c) => c.vectors)].map((v) => v.id);
  if (new Set(lineIds).size !== lineIds.length) err('идентификатор линии повторяется');

  /* regions, artworks and the synchrony grid */
  const regions = new Map(pkg.regions.map((r) => [r.id, r]));
  if (regions.size !== pkg.regions.length) err('regions: повторяется идентификатор');
  for (const r of pkg.regions) {
    const at = `регион «${r.id}»`;
    for (const c of [...r.activeIn, ...(r.stands ?? []).map((s) => s.chapterId), ...(r.state ?? []).map((s) => s.chapterId)]) if (!chapterIds.has(c)) err(`${at}: нет главы «${c}»`);
    cite(`${at}, состояние`, (r.state ?? []).map((s) => s.provenance));
  }
  for (const a of pkg.artworks) {
    const at = `полотно «${a.id}»`;
    cite(at, [a.provenance, ...(a.focusPoints ?? []).map((f) => f.provenance)]);
    if (a.image && !a.image.permission) open(`${at}: изображение без записи о разрешении собрания (permission)`);
    if (a.image && judgeHost(a.image.sourceUrl) === 'banned') err(`${at}: изображение взято с запрещённого адреса`);
  }
  const span = new Map(chapters.map((c) => [c.id, { from: Math.min(...c.narrativeBeats.map((b) => dayOfDate(b.date ?? c.date))), to: Math.max(...c.narrativeBeats.map((b) => dayOfDate(b.date ?? c.date)), isoToJdn(c.date.end ?? c.date.start)) }]));
  for (const n of pkg.synchrony) {
    const at = `узел «${n.id}»`;
    cite(at, [n.provenance]);
    const r = regions.get(n.regionId);
    if (!r) err(`${at}: нет региона «${n.regionId}»`);
    if (!chapterIds.has(n.chapterId)) { err(`${at}: нет главы «${n.chapterId}»`); continue; }
    if (r && !r.activeIn.includes(n.chapterId)) warnings.push(`${at}: регион «${n.regionId}» не назван активным в главе «${n.chapterId}»`);
    if ((n.kind === 'official' || n.kind === 'witness') && !n.excerpt) err(`${at}: документу и свидетельству нужна дословная выдержка`);
    if (n.excerpt && n.excerpt.lang !== 'ru' && !n.excerpt.translation) err(`${at}: иноязычной выдержке нужен перевод с именем переводчика или пометкой «перевод редакции»`);
    if (n.artworkId && !artworks.has(n.artworkId)) err(`${at}: нет полотна «${n.artworkId}»`);
    const kind = sources.get(n.provenance.sourceId)?.sourceType;
    /* a work of art or a building may be described by scholarship where the museum's own record could not be read; a text may not */
    const scholarlyRecordOfAThing = n.kind === 'reflection' && kind === 'academic_monograph' && !!n.artworkId && !n.excerpt;
    if (kind && !FITS[n.kind]!.includes(kind) && !scholarlyRecordOfAThing) err(`${at}: роду свидетельства «${n.kind}» не отвечает род источника «${kind}»`);
    /* a date is a span: a year or a month counts as a whole, so «1812 год» stands near every chapter of that year */
    const w = span.get(n.chapterId)!, y = n.date.start.slice(0, 4), m = n.date.start.slice(5, 7);
    const lastOfMonth = (iso: string): string => { const d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7), 0)); return d.toISOString().slice(0, 10); };
    const [a, b] = n.date.precision === 'year' ? [`${y}-01-01`, `${y}-12-31`]
      : n.date.precision === 'month' || n.date.precision === 'season' ? [`${y}-${m}-01`, lastOfMonth(n.date.end ?? n.date.start)]
      : [n.date.start, n.date.end ?? n.date.start];
    const near = isoToJdn(b) >= w.from - 45 && isoToJdn(a) <= w.to + 45;
    /* later: the text was written after the events; its date is then either the day it tells of or the day it was written */
    if (!near && !n.later) warnings.push(`${at}: дата ${n.date.start} далека от главы «${n.chapterId}» — если текст написан позже, поставьте later: true`);
    if (!near && n.later && isoToJdn(a) < w.from) warnings.push(`${at}: дата ${n.date.start} раньше главы «${n.chapterId}»`);
  }

  /* the rule of three: an active region has a document, a witness and a reflection in every chapter it is active in */
  const coverage: Coverage[] = [];
  for (const r of pkg.regions) {
    for (const chapterId of r.activeIn) {
      const here = pkg.synchrony.filter((n) => n.regionId === r.id && n.chapterId === chapterId);
      const count = (k: string): number => here.filter((n) => n.kind === k).length;
      const cell = { regionId: r.id, chapterId, official: count('official'), witness: count('witness'), reflection: count('reflection'), complete: false };
      cell.complete = cell.official > 0 && cell.witness > 0 && cell.reflection > 0;
      coverage.push(cell);
      if (!cell.complete) {
        const lacks = [cell.official ? '' : 'документа', cell.witness ? '' : 'свидетеля', cell.reflection ? '' : 'отклика в слове или образе'].filter(Boolean).join(', ');
        open(`правило трёх свидетельств: у региона «${r.id}» в главе «${chapterId}» нет ${lacks}`);
      }
    }
  }

  /* every line keeps its timetable: the head never goes back along its path or back in time */
  if (!errors.length) {
    for (const k of indexEra(pkg).tracks) {
      if (k.keys.length < 2) err(`линия «${k.id}»: нужны начало и конец во времени`);
      k.keys.forEach((key, i) => { if (i && (key.day < k.keys[i - 1]!.day || key.along < k.keys[i - 1]!.along)) err(`линия «${k.id}»: расписание идёт назад у точки ${i + 1}`); });
    }
  }
  return { pkg, errors, warnings, coverage, marks };
}

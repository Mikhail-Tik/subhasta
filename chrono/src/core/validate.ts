/* core/validate.ts — the check a cartridge must pass before it is built into a page (`npm run check:era`).

   Two layers. The shapes mirror src/types/chronoglobe.ts and refuse unknown keys, so a misspelt field is an error and not a silent
   default. The rules look at what a compiler cannot see: chapters that tile the timeline, a screen date that agrees with the machine
   date, a calendar that never runs backwards, and — the editorial standard — a provenance behind every node of content, no
   crowd-written source anywhere, an address only on a trusted host, and three kinds of evidence for every active region.
   Not part of the page: the page trusts a cartridge that has passed here. */
import { z } from 'zod';
import type { ClockTime, HexColor, IsoDate, Provenance, SynchronyCartridge, Trajectory } from '../types/chronoglobe';
import { formatMonths, formatSpan, isoToJdn, jdnToIso } from './calendar';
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
const evidence = z.enum(['documented', 'mentioned', 'reconstruction']);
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
const sourceType = z.enum(['memoir', 'archival_doc', 'academic_monograph', 'encyclopedia', 'web_page', 'fipi_codifier', 'museum_catalog', 'literary_work', 'state_standard', 'map_dataset']);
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
  text: z.string().min(1).max(360), lang: z.enum(['ru', 'fr', 'de', 'en', 'pl', 'it', 'es', 'sv']), speaker: text.optional(), addressee: text.optional(),
  translation: z.strictObject({ text, translator: text }).optional(),
});
const node = z.strictObject({
  id, chapterId: id, date: hdate, regionId: id, lens: z.enum(['geopolitics', 'literature', 'arts', 'everyday']),
  kind: z.enum(['official', 'witness', 'reflection', 'context']),
  form: z.enum(['order', 'report', 'letter', 'diary', 'memoir', 'bulletin', 'manifesto', 'broadsheet', 'newspaper', 'record', 'poem', 'fable', 'song', 'prose', 'print', 'painting', 'drawing', 'portrait', 'object', 'medal', 'building']),
  headline: z.string().min(1).max(70), context: z.string().min(1).max(260), excerpt: excerpt.optional(), provenance,
  place: placeRef.optional(), artworkId: id.optional(), later: z.boolean().optional(), people: z.array(id).optional(),
});

/* lines on the map */
const routePoint = geo.extend({ at: unit.optional(), date: isoDate.optional(), place: text.optional() });
const trajectoryBase = { id, label: text, path: z.array(routePoint).min(2), progressStart: unit, progressEnd: unit, provenance };
const army = z.strictObject({
  ...trajectoryBase, faction: id, style: z.enum(['solid-advance', 'flank-maneuver', 'retreat-dashed', 'partisan-raid', 'supply-train']),
  commander: text.optional(), strength: z.array(z.strictObject({ along: unit, men: z.number().min(0), provenance })).optional(),
  scale: z.enum(['strategic', 'operational']).optional(), unitId: id.optional(),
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
  dateStyle: z.strictObject({ start: z.enum(['dual', 'gregorian']), end: z.enum(['dual', 'gregorian']) }).optional(),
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

/* 2.1 — the depth of the epoch */
const arm = z.enum(['infantry', 'light-infantry', 'grenadiers', 'guard', 'cavalry', 'heavy-cavalry', 'light-cavalry', 'cossacks', 'artillery', 'horse-artillery', 'engineers', 'militia', 'staff']);
const figure = z.strictObject({ date: isoDate.optional(), men: z.number().int().min(0).optional(), guns: z.number().int().min(0).optional(), what: text, provenance });
const colour = z.string().regex(/^(#[0-9a-f]{6}(\/#[0-9a-f]{6})?|unknown)$/, 'цвет рисунка: #rrggbb, «#rrggbb/#rrggbb» или unknown');
const uniformDrawing = z.strictObject({
    basis: z.literal('reconstruction'), body: z.enum(['coatee', 'lapelled-coat', 'kolet', 'dolman', 'kaftan', 'surtout']),
    headgear: z.enum(['shako', 'kiver', 'bicorne', 'bearskin', 'helmet-crest', 'czapka', 'busby', 'colpack', 'cossack-cap', 'forage-cap', 'militia-cap', 'none']),
    coat: colour, facing: colour, collar: colour.optional(), cuffs: colour.optional(), lapels: colour.optional(), piping: colour.optional(),
    trousers: colour, metal: z.enum(['gold', 'silver']), headgearColour: colour.optional(), plume: colour.optional(), belts: colour.optional(),
    armour: z.enum(['cuirass-steel', 'cuirass-brass', 'cuirass-black']).optional(), weapon: z.enum(['musket', 'rifle', 'sabre', 'lance', 'sword', 'rammer', 'none']).optional(),
    epaulettes: z.boolean().optional(), epaulettesColour: colour.optional(), frogging: colour.optional(), pelisse: colour.optional(),
  });
const uniformPartName = ['coat', 'collar', 'cuffs', 'lapels', 'turnbacks', 'piping', 'shoulder-straps', 'epaulettes', 'buttons', 'waistcoat', 'trousers', 'headgear', 'plume', 'cords', 'plate', 'belts', 'cartridge-box', 'footwear', 'rank-marks', 'armour', 'other'] as const;
/* 2.4 (proposal) — a person's look: the drawing, what is worn over it, the horse, the build; who stood by him and how he was, by the hour */
const hours = { battleId: id, from: clock, to: clock };
const personFigure = z.strictObject({
  basis: z.literal('reconstruction'), drawing: uniformDrawing,
  over: z.strictObject({ kind: z.enum(['redingote', 'surtout', 'greatcoat', 'cloak']), colour }).optional(),
  sash: z.strictObject({ colour, worn: z.enum(['waist', 'shoulder']) }).optional(),
  stars: z.number().int().min(1).max(6).optional(), carried: z.enum(['nagaika', 'telescope', 'cane']).optional(),
  hair: z.strictObject({ colour, style: z.enum(['short', 'thin', 'bald', 'long']) }).optional(),
  build: z.strictObject({ heightCm: z.number().min(140).max(210).optional(), tall: z.boolean().optional(), girth: z.enum(['slender', 'average', 'stout']).optional() }).optional(),
  horse: z.strictObject({ coat: text, colour, name: text.optional(), marks: text.optional(), bridle: z.enum(['snaffle', 'curb']).optional(), saddlecloth: colour.optional() }).optional(),
  postures: z.array(z.strictObject({ ...hours, pose: z.enum(['mounted', 'standing', 'seated']), text: z.string().min(1).max(320), evidence, provenance })).optional(),
  suite: z.array(z.strictObject({ ...hours, name: text, personId: id.optional(), count: z.number().int().min(1).max(8).optional(), text: z.string().min(1).max(320), evidence, provenance })).optional(),
  parts: z.array(z.strictObject({ part: z.enum([...uniformPartName, 'overcoat', 'sash', 'orders', 'hair', 'face', 'build', 'horse', 'saddlecloth']), text: z.string().min(1).max(600), evidence, provenance })).min(1),
  provenance: z.array(provenance).min(1),
});
const personRealm = z.strictObject({ title: text, realm: text, seat: placeRef, provenance });
const person = z.strictObject({
  id, name: text, short: text, nameOriginal: text.optional(), side: id, born: text.optional(), died: text.optional(), rank: text.optional(),
  role: z.string().min(1).max(450), roleProvenance: provenance,
  posts: z.array(z.strictObject({ from: isoDate.optional(), to: isoDate.optional(), post: text, unitId: id.optional(), provenance })).optional(),
  stops: z.array(z.strictObject({ from: isoDate, to: isoDate.optional(), place: placeRef, what: z.string().min(1).max(120), provenance })).optional(),
  portrait: z.strictObject({ maker: text, title: text, date: text.optional(), collection: text, inventory: text.optional(), url: https.optional(), provenance }).optional(),
  figure: personFigure.optional(), realm: personRealm.optional(),
  provenance: z.array(provenance).min(1),
});
const force = z.strictObject({
  id, side: id, name: text, nameOriginal: text.optional(),
  level: z.enum(['army', 'corps', 'cavalry-corps', 'division', 'brigade', 'regiment', 'guard', 'detachment', 'militia']), parentId: id.optional(),
  commanders: z.array(z.strictObject({ personId: id.optional(), name: text, from: isoDate.optional(), to: isoDate.optional(), provenance })),
  composition: text.optional(), arms: z.array(arm).optional(), strength: z.array(figure), uniformIds: z.array(id).optional(), provenance,
});
const armRecord = z.strictObject({ id, side: id, arm, name: text, nameOriginal: text.optional(), role: z.string().min(1).max(600), numbers: text.optional(), provenance });
const equipment = z.strictObject({
  id, sides: z.array(id).min(1),
  kind: z.enum(['musket', 'rifle', 'carbine', 'pistol', 'sabre', 'sword', 'sidearm', 'lance', 'bayonet', 'cannon', 'unicorn', 'howitzer', 'mortar']),
  name: text, nameOriginal: text.optional(), system: text.optional(), year: text.optional(), description: z.string().min(1).max(500), usedBy: text.optional(),
  specs: z.array(z.strictObject({ what: text, value: text, unit: text.optional(), provenance })),
  museumObject: z.strictObject({ museum: text, title: text, inventory: text.optional(), url: https.optional() }).optional(),
  drawing: z.strictObject({ barrelCalibres: z.number().positive().optional(), calibreMm: z.number().positive().optional(), lengthMm: z.number().positive().optional(), bladeMm: z.number().positive().optional(), curve: z.number().min(0).max(1).optional() }).optional(),
  provenance,
});
const uniform = z.strictObject({
  id, side: id, army: text, arm, rank: text, name: text, year: text,
  parts: z.array(z.strictObject({ part: z.enum(['coat', 'collar', 'cuffs', 'lapels', 'turnbacks', 'piping', 'shoulder-straps', 'epaulettes', 'buttons', 'waistcoat', 'trousers', 'headgear', 'plume', 'cords', 'plate', 'belts', 'cartridge-box', 'footwear', 'rank-marks', 'armour', 'other']), text, provenance })).min(1),
  drawing: uniformDrawing,
  provenance,
});
const fieldKind = z.enum(['village', 'river', 'stream', 'road', 'wood', 'height', 'redoubt', 'fleche', 'battery', 'bridge', 'ravine', 'town']);
const sideFigure = figure.extend({ side: id });
const battle = z.strictObject({
  id, name: text, chapterId: id, date: hdate, centre: geo, extentKm: z.number().min(1).max(80),
  features: z.array(z.strictObject({ id, kind: fieldKind, name: text, point: geo.optional(), line: z.array(geo).min(2).optional(), placed: text, evidence: evidence.optional(), provenance,
    what: z.string().min(1).max(40).optional(), told: z.strictObject({ text: z.string().min(1).max(320), provenance }).optional(),
    quarters: z.array(z.array(geo).min(3)).optional(), streets: z.array(z.array(geo).min(2)).optional(),
    held: z.array(z.strictObject({ time: clock, timeLabel: text.optional(), side: id, provenance })).min(1).optional(),
    gone: z.strictObject({ time: clock, timeLabel: z.string().min(1).max(120).optional(), date: isoDate.optional(), what: z.string().min(1).max(80), evidence, provenance }).optional(), closeKm: z.number().min(0.4).max(4).optional() })),
  phases: z.array(z.strictObject({ time: clock, timeLabel: text.optional(), date: isoDate.optional(), title: z.string().min(1).max(90), text: z.string().min(1).max(320), evidence: evidence.optional(), provenance })),
  units: z.array(z.strictObject({
    id, side: id, name: text, unitId: id.optional(), level: z.enum(['army', 'corps', 'division', 'brigade', 'regiment', 'detachment', 'battery']), arm,
    commander: text.optional(), commanderId: id.optional(), note: text.optional(),
    /* B-67: an artillery unit's guns by its record (what its work held) */
    guns: z.number().int().min(1).max(24).optional(),
    positions: z.array(z.strictObject({ time: clock, timeLabel: text.optional(), date: isoDate.optional(), coord: geo, state: z.enum(['deployed', 'attacking', 'defending', 'reserve', 'withdrawing']), placed: text, evidence: evidence.optional(), provenance })).min(1),
  })),
  hq: z.array(z.strictObject({ personId: id.optional(), who: text, time: clock, timeLabel: text.optional(), date: isoDate.optional(), coord: geo, place: text, placed: text, evidence: evidence.optional(), provenance })),
  strengths: z.array(sideFigure), losses: z.array(sideFigure), method: text,
  atmosphere: z.array(z.strictObject({
    id, kind: z.enum(['fog', 'haze', 'smoke', 'rain']), where: z.enum(['valleys', 'field']), date: isoDate, from: clock, to: clock,
    rise: z.number().min(0).max(360), fall: z.number().min(0).max(720), strength: z.number().min(0).max(1),
    text: z.string().min(1).max(160), timing: z.string().min(1).max(320), evidence, provenance: z.array(provenance),
  })).optional(),
  literature: z.array(z.strictObject({
    id, date: isoDate.optional(), from: clock, to: clock, text: z.string().min(1).max(320), author: text, work: text,
    year: z.number().int().min(800).max(2022), timing: z.string().min(1).max(320), provenance,
  })).optional(),
  provenance: z.array(provenance).min(1),
});
const chronicle = z.strictObject({
  id, date: hdate, place: placeRef.optional(), kind: z.enum(['battle', 'combat', 'siege', 'movement', 'decision', 'diplomacy', 'people', 'culture']),
  title: z.string().min(1).max(90), text: z.string().min(1).max(400),
  sides: z.array(z.strictObject({ side: id, commanders: z.array(text).optional(), forces: z.array(figure).optional(), losses: z.array(figure).optional() })).optional(),
  personIds: z.array(id).optional(), unitIds: z.array(id).optional(), battleId: id.optional(), provenance,
});

/* 2.3 — lessons, fires, archive sheets */
const lesson = z.strictObject({
  id, kind: z.enum(['ground', 'route']), title: text, battleId: id.optional(), minute: clock.optional(),
  perspectives: z.array(z.strictObject({ id, label: text, who: text.optional(), featureId: id.optional(), back: z.number().min(0).max(2000).optional(), eye: z.number().min(0.5).max(30), placed: z.string().min(1).max(300), evidence })).optional(),
  steps: z.array(z.strictObject({ nodeId: id.optional(), fireId: id.optional(), title: z.string().min(1).max(90), note: z.string().max(240).optional() })).optional(),
  questions: z.strictObject({ middle: z.string().min(1).max(300), senior: z.string().min(1).max(300) }),
  archive: z.array(id).optional(),
  map: z.strictObject({ title: text, copies: z.array(z.strictObject({ holder: text, callNumber: text.optional(), url: z.string().url(), note: text })).min(1), status: text.optional(), legendTasks: z.array(text) }).optional(),
});
const fire = z.strictObject({
  id, kind: z.enum(['observation', 'damage-tally']), place: z.strictObject({ name: text, coord: geo.optional(), area: z.array(geo).min(3).optional() }),
  localisation: z.enum(['point', 'quarter', 'district', 'city', 'unknown']),
  when: z.strictObject({ calendar: z.enum(['julian', 'gregorian']), start: isoDate, end: isoDate.optional(), label: text }), date: hdate,
  observed: z.string().min(1).max(400), observer: z.strictObject({ name: text, coord: geo, placed: z.string().min(1).max(300) }).optional(),
  evidence, note: z.string().max(300).optional(), provenance,
});
const archiveSheet = z.strictObject({
  id, title: text, titleOriginal: text, creator: text, date: text, shot: z.string().min(1).max(300), institution: text, callNumber: text,
  itemUrl: z.string().url(), rights: text, rightsUrl: z.string().url(), file: text, featureId: id.optional(), place: text.optional(), provenance,
});

/* 2.7 — a thing on a battle's or a town's ground: what it is stands on a record, where it lies on a landmark or a unit's place */
const fieldThing = z.strictObject({
  id, battleId: id, name: text, shape: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), feel: z.enum(['wood', 'metal', 'glass', 'paper', 'stone', 'cloth', 'clay']).optional(),
  at: geo, turn: z.number().min(-360).max(360).optional(), near: text, placed: z.string().min(1).max(400), placedBy: z.array(provenance).min(1), evidence,
  equipmentId: id.optional(), caption: z.string().min(1).max(140), detail: z.string().min(1).max(600).optional(), provenance: z.array(provenance).min(1),
  action: z.strictObject({ label: z.string().min(1).max(40), undo: z.string().min(1).max(40), text: z.string().min(1).max(140) }).optional(),
  /* 2.8 — whose man keeps it and how: on his head, in his hands, on his back, at a gun, or truly on the ground */
  kept: z.strictObject({
    how: z.enum(['head', 'hands', 'back', 'belt', 'side', 'saddle', 'gun', 'ground']), by: id.optional(),
    where: z.string().min(1).max(80), basis: z.string().min(1).max(320), provenance: z.array(provenance).min(1).optional(),
  }).optional(),
});

export const eraSchema = z.strictObject({
  schemaVersion: z.enum(['2.0', '2.1', '2.2', '2.3', '2.4', '2.5', '2.6', '2.7', '2.8', '2.9']), eraId: id, title: text, curriculumStandard: text,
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
  people: z.array(person).optional(), forces: z.array(force).optional(), arms: z.array(armRecord).optional(), equipment: z.array(equipment).optional(),
  uniforms: z.array(uniform).optional(), battles: z.array(battle).optional(), chronicle: z.array(chronicle).optional(),
  lessons: z.array(lesson).optional(), fires: z.array(fire).optional(), archive: z.array(archiveSheet).optional(),
  fieldThings: z.array(fieldThing).optional(),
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
  context: ['academic_monograph', 'encyclopedia', 'web_page', 'state_standard', 'map_dataset', 'museum_catalog', 'archival_doc', 'fipi_codifier'],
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
    const made = c.date.precision === 'day' || c.date.precision === 'hour' ? formatSpan(c.date.start, c.date.end, ' г.', dual, c.dateStyle) : null;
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
    const scholarlyRecordOfAThing = n.kind === 'reflection' && (kind === 'academic_monograph' || kind === 'encyclopedia') && !!n.artworkId && !n.excerpt;
    /* a detail of daily life read in a memoir (who ate what, what it cost): background that counts for no rule, and its provenance says it is a memoir */
    const everydayFromAMemoir = n.kind === 'context' && n.lens === 'everyday' && kind === 'memoir';
    if (kind && !FITS[n.kind]!.includes(kind) && !scholarlyRecordOfAThing && !everydayFromAMemoir) err(`${at}: роду свидетельства «${n.kind}» не отвечает род источника «${kind}»`);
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

  /* 2.1 — the depth of the epoch: every record cites, every reference resolves, every date and place is a real one */
  const uniq = (what: string, ids: readonly string[]): void => { if (new Set(ids).size !== ids.length) err(`${what}: повторяется идентификатор`); };
  const people = new Map((pkg.people ?? []).map((x) => [x.id, x]));
  const forces = new Map((pkg.forces ?? []).map((x) => [x.id, x]));
  const kit = new Map((pkg.equipment ?? []).map((x) => [x.id, x]));
  const plates = new Map((pkg.uniforms ?? []).map((x) => [x.id, x]));
  const battles = new Map((pkg.battles ?? []).map((x) => [x.id, x]));
  uniq('people', (pkg.people ?? []).map((x) => x.id));
  uniq('forces', (pkg.forces ?? []).map((x) => x.id)); uniq('equipment', (pkg.equipment ?? []).map((x) => x.id));
  uniq('uniforms', (pkg.uniforms ?? []).map((x) => x.id)); uniq('battles', (pkg.battles ?? []).map((x) => x.id)); uniq('chronicle', (pkg.chronicle ?? []).map((x) => x.id));
  const sideOk = (where: string, side: string, civil = false): void => { if (!factions.has(side) && !(civil && side === 'civil')) err(`${where}: нет стороны «${side}»`); };
  const span2 = (where: string, from?: string, to?: string): void => { if (from && to && isoToJdn(to) < isoToJdn(from)) err(`${where}: конец раньше начала`); };
  for (const x of pkg.people ?? []) {
    const at = `человек «${x.id}»`;
    sideOk(at, x.side, true);
    cite(at, [...x.provenance, x.roleProvenance, ...(x.posts ?? []).map((q) => q.provenance), ...(x.stops ?? []).map((q) => q.provenance), ...(x.portrait ? [x.portrait.provenance] : [])]);
    for (const q of x.posts ?? []) { span2(`${at}, должность`, q.from, q.to); if (q.unitId && !forces.has(q.unitId)) err(`${at}: нет соединения «${q.unitId}»`); }
    (x.stops ?? []).forEach((q, i, all) => {
      span2(`${at}, остановка ${i + 1}`, q.from, q.to);
      if (i && isoToJdn(q.from) < isoToJdn(all[i - 1]!.from)) err(`${at}: остановки маршрута идут не по датам (${q.from})`);
    });
    if (x.portrait?.url && judgeHost(x.portrait.url) === 'banned') err(`${at}: портрет со запрещённого адреса`);
    if (x.realm) cite(`${at}, держава`, [x.realm.provenance]);
    const f = x.figure;
    if (f) {
      /* 2.4 — the look: every reference in the library; a colour only where a part gives the source's words for it */
      cite(`${at}, облик`, [...f.provenance, ...f.parts.map((q) => q.provenance), ...(f.postures ?? []).map((q) => q.provenance), ...(f.suite ?? []).map((q) => q.provenance)]);
      const has = (...names: string[]): boolean => f.parts.some((q) => names.includes(q.part));
      const named = (c?: string): boolean => !!c && c !== 'unknown';
      const need = (ok: boolean, what: string, part: string): void => { if (!ok) err(`${at}, облик: ${what} без слов источника (нет части «${part}»)`); };
      const d = f.drawing;
      need(!named(d.coat) || has('coat'), 'цвет мундира', 'coat');
      need(!named(d.trousers) || has('trousers', 'waistcoat'), 'цвет панталон', 'trousers');
      need(!named(d.headgearColour) || has('headgear'), 'цвет головного убора', 'headgear');
      need(!f.over || has('overcoat', 'coat'), 'верхнее платье', 'overcoat');
      need(!f.sash || has('sash'), 'шарф', 'sash');
      need(!f.stars || has('orders'), 'звёзды', 'orders');
      need(!f.hair || !named(f.hair.colour) || has('hair'), 'цвет волос', 'hair');
      need(!f.build || has('build') || !(f.build.heightCm || f.build.tall), 'рост', 'build');
      need(!f.horse || has('horse'), 'конь', 'horse');
      for (const q of [...(f.postures ?? []), ...(f.suite ?? [])]) {
        if (!battles.has(q.battleId)) err(`${at}, облик: нет сражения «${q.battleId}»`);
        if (q.to <= q.from) err(`${at}, облик: часы ${q.from}–${q.to} — конец не позже начала`);
      }
      for (const q of f.suite ?? []) if (q.personId && !people.has(q.personId)) err(`${at}, свита: нет человека «${q.personId}»`);
      if ((f.postures ?? []).some((q) => q.pose === 'mounted') && !f.horse) err(`${at}, облик: верхом, а конь не описан`);
    }
  }
  for (const x of pkg.forces ?? []) {
    const at = `соединение «${x.id}»`;
    sideOk(at, x.side);
    cite(at, [x.provenance, ...x.commanders.map((c) => c.provenance), ...x.strength.map((f) => f.provenance)]);
    if (x.parentId && !forces.has(x.parentId)) err(`${at}: нет старшего соединения «${x.parentId}»`);
    for (const c of x.commanders) { if (c.personId && !people.has(c.personId)) err(`${at}: нет человека «${c.personId}»`); span2(`${at}, командир`, c.from, c.to); }
    for (const u of x.uniformIds ?? []) if (!plates.has(u)) err(`${at}: нет мундира «${u}»`);
  }
  uniq('arms', (pkg.arms ?? []).map((x) => x.id));
  for (const x of pkg.arms ?? []) { sideOk(`род войск «${x.id}»`, x.side); cite(`род войск «${x.id}»`, [x.provenance]); }
  for (const x of pkg.equipment ?? []) {
    const at = `оружие «${x.id}»`;
    for (const sd of x.sides) sideOk(at, sd);
    cite(at, [x.provenance, ...x.specs.map((q) => q.provenance)]);
    if (x.museumObject?.url && judgeHost(x.museumObject.url) === 'banned') err(`${at}: предмет музея со запрещённого адреса`);
  }
  /* 2.7 — the things of the grounds: each lies on a ground the cartridge has and within its square, names a record of the shelf
     that is there, and cites both what it is and where it lies */
  uniq('fieldThings', (pkg.fieldThings ?? []).map((x) => x.id));
  for (const x of pkg.fieldThings ?? []) {
    const at = `вещь поля «${x.id}»`, b = battles.get(x.battleId);
    if (!b) { err(`${at}: нет сражения «${x.battleId}»`); continue; }
    const half = b.extentKm / 2, north = (x.at.lat - b.centre.lat) * 111.32, east = (x.at.lng - b.centre.lng) * 111.32 * Math.cos((b.centre.lat * Math.PI) / 180);
    if (Math.abs(north) > half || Math.abs(east) > half) err(`${at}: лежит за краем земли «${x.battleId}»`);
    if (x.equipmentId && !kit.has(x.equipmentId)) err(`${at}: нет оружия «${x.equipmentId}»`);
    /* 2.8 — the unit whose man keeps the thing stands on this very ground; what lies on the ground is kept by no one */
    if (x.kept?.by && !b.units.some((u) => u.id === x.kept!.by)) err(`${at}: нет части «${x.kept.by}» на земле «${x.battleId}»`);
    if (x.kept?.how === 'ground' && x.kept.by) err(`${at}: вещь на земле никем не держится`);
    cite(at, [...x.provenance, ...x.placedBy, ...(x.kept?.provenance ?? [])]);
  }
  for (const x of pkg.uniforms ?? []) {
    const at = `мундир «${x.id}»`;
    sideOk(at, x.side);
    cite(at, [x.provenance, ...x.parts.map((q) => q.provenance)]);
  }
  /* 2.3: every lesson, fire and archive sheet says where it was read; a lesson names only what the package holds */
  const sheets = new Set((pkg.archive ?? []).map((a) => a.id)), fireIds = new Set((pkg.fires ?? []).map((f) => f.id));
  cite('пожары', (pkg.fires ?? []).map((f) => f.provenance)); cite('архив', (pkg.archive ?? []).map((a) => a.provenance));
  uniq('уроки', (pkg.lessons ?? []).map((l) => l.id)); uniq('пожары', [...fireIds]); uniq('архив', [...sheets]);
  for (const l of pkg.lessons ?? []) {
    for (const a of l.archive ?? []) if (!sheets.has(a)) err(`урок «${l.id}»: нет архивного листа «${a}»`);
    for (const s of l.steps ?? []) {
      if (s.fireId && !fireIds.has(s.fireId)) err(`урок «${l.id}»: нет записи пожара «${s.fireId}»`);
      if (s.nodeId && !pkg.synchrony.some((n) => n.id === s.nodeId)) err(`урок «${l.id}»: нет записи синхронии «${s.nodeId}»`);
    }
    if (l.kind === 'ground' && !(pkg.battles ?? []).some((b) => b.id === l.battleId)) err(`урок «${l.id}»: нет сражения «${l.battleId}»`);
  }
  for (const f of pkg.fires ?? []) if (f.kind === 'observation' && !f.observer && f.localisation === 'unknown') err(`пожар «${f.id}»: наблюдение без наблюдателя и без места`);
  for (const x of pkg.battles ?? []) {
    /* 2.9: the hour from which a place is gone */
    if (x.features.some((f) => f.gone) && /^2\.[0-8]$/.test(pkg.schemaVersion)) err(`сражение «${x.id}»: час, с которого места нет, — поле схемы 2.9`);
    const at = `сражение «${x.id}»`;
    if (!chapterIds.has(x.chapterId)) err(`${at}: нет главы «${x.chapterId}»`);
    cite(at, [...x.provenance, ...x.features.flatMap((f) => [f.provenance, ...(f.told ? [f.told.provenance] : []), ...(f.gone ? [f.gone.provenance] : []), ...(f.held ?? []).map((h) => h.provenance)]), ...x.phases.map((f) => f.provenance), ...x.hq.map((f) => f.provenance),
      ...x.units.flatMap((u) => u.positions.map((q) => q.provenance)), ...x.strengths.map((f) => f.provenance), ...x.losses.map((f) => f.provenance),
      ...(x.atmosphere ?? []).flatMap((a) => a.provenance), ...(x.literature ?? []).map((l) => l.provenance)]);
    uniq(`${at}, воздух`, (x.atmosphere ?? []).map((a) => a.id));
    uniq(`${at}, строки`, (x.literature ?? []).map((l) => l.id));
    for (const l of x.literature ?? []) if (l.from >= l.to) err(`${at}, строки «${l.id}»: ${l.from}–${l.to} — конец раньше начала`);
    for (const a of x.atmosphere ?? []) {
      /* a detail on the screen says where it was read: only our own reconstruction may stand on no source, and it says so */
      if (a.evidence !== 'reconstruction' && !a.provenance.length) err(`${at}, воздух «${a.id}»: метка «${a.evidence}» без источника`);
      if (a.from >= a.to) err(`${at}, воздух «${a.id}»: ${a.from}–${a.to} — конец раньше начала`);
    }
    uniq(`${at}, части`, x.units.map((u) => u.id)); uniq(`${at}, поле`, x.features.map((f) => f.id));
    for (const f of x.features) if (!f.point && !f.line) err(`${at}: у «${f.id}» нет ни точки, ни линии`);
    for (const u of x.units) {
      sideOk(`${at}, «${u.id}»`, u.side);
      if (u.unitId && !forces.has(u.unitId)) err(`${at}: нет соединения «${u.unitId}»`);
      if (u.commanderId && !people.has(u.commanderId)) err(`${at}: нет человека «${u.commanderId}»`);
    }
    for (const h of x.hq) if (h.personId && !people.has(h.personId)) err(`${at}: нет человека «${h.personId}»`);
    for (const f of [...x.strengths, ...x.losses]) sideOk(at, f.side);
    /* the field is a square of extentKm around the centre: a unit far outside it was placed by mistake */
    const far = (c: { lat: number; lng: number }): boolean => Math.abs(c.lat - x.centre.lat) * 111 > x.extentKm || Math.abs(c.lng - x.centre.lng) * 111 * Math.cos(x.centre.lat * Math.PI / 180) > x.extentKm;
    for (const u of x.units) for (const q of u.positions) if (far(q.coord)) warnings.push(`${at}: часть «${u.id}» в ${q.time} стоит за краем поля`);
  }
  for (const x of pkg.chronicle ?? []) {
    const at = `событие «${x.id}»`;
    cite(at, [x.provenance, ...(x.sides ?? []).flatMap((q) => [...(q.forces ?? []), ...(q.losses ?? [])].map((f) => f.provenance))]);
    for (const q of x.sides ?? []) sideOk(at, q.side);
    for (const pid of x.personIds ?? []) if (!people.has(pid)) err(`${at}: нет человека «${pid}»`);
    for (const uid of x.unitIds ?? []) if (!forces.has(uid)) err(`${at}: нет соединения «${uid}»`);
    if (x.battleId && !battles.has(x.battleId)) err(`${at}: нет сражения «${x.battleId}»`);
    span2(at, x.date.start, x.date.end);
  }
  for (const n of pkg.synchrony) for (const pid of n.people ?? []) if (!people.has(pid)) err(`узел «${n.id}»: нет человека «${pid}»`);
  for (const v of [...(pkg.vectors ?? []), ...chapters.flatMap((c) => c.vectors)]) if ('unitId' in v && v.unitId && !forces.has(v.unitId)) err(`линия «${v.id}»: нет соединения «${v.unitId}»`);
  void kit;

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

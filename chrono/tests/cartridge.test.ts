/* The cartridge standard (schema 2.0, the v3 blueprint): a provenance behind every node, no crowd-written source, an address only
   on a trusted host, three kinds of evidence for an active region — and an engine that plays a cartridge it has never seen. */
import { describe, expect, it } from 'vitest';
import { Clock } from '../src/core/clock';
import { loadEra } from '../src/core/load';
import { restOfScroll, scrollOfT, tOfScroll } from '../src/core/scroll';
import { sampleFrame } from '../src/core/frame';
import { checkEra } from '../src/core/validate';
import { judgeHost, namesBannedSource } from '../src/core/whitelist';
import { era1812 } from '../src/data/eras/1812';
import { CARTRIDGES, DEFAULT_CARTRIDGE } from '../src/data/eras';

const P = (sourceId: string, certainty = 'V'): object => ({ sourceId, citationDetail: 'с. 1', certainty });

/** The smallest cartridge that is not 1812: two scenes in one chapter, one region, one line. Nothing in the engine knows it. */
function tiny(): Record<string, unknown> {
  const camera = { target: { lat: 59.94, lng: 30.31 }, distance: 600, pitch: 50, bearing: 0, transitionMs: 1200 };
  return {
    schemaVersion: '2.0', eraId: 'test-1825', title: 'Проба', curriculumStandard: 'проба', locale: 'ru', calendar: 'julian-gregorian',
    globalTimelineRange: { startDate: '1825-12-01', endDate: '1826-01-31' },
    sources: [
      { id: 'doc', sourceType: 'archival_doc', authorOrInstitution: 'Архив', title: 'Документ' },
      { id: 'mem', sourceType: 'memoir', authorOrInstitution: 'Свидетель', title: 'Записки' },
      { id: 'poem', sourceType: 'literary_work', authorOrInstitution: 'Поэт', title: 'Стихи' },
    ],
    regions: [{ id: 'capital', name: 'Петербург', kind: 'capital', place: { name: 'Петербург', coord: { lat: 59.94, lng: 30.31 } }, activeIn: ['square'] }],
    synchrony: [
      { id: 'n-doc', chapterId: 'square', date: { start: '1825-12-26', precision: 'day' }, regionId: 'capital', lens: 'geopolitics', kind: 'official', form: 'manifesto', headline: 'Документ', context: 'Что это.', excerpt: { text: 'Слова документа.', lang: 'ru' }, provenance: P('doc') },
      { id: 'n-mem', chapterId: 'square', date: { start: '1825-12-26', precision: 'day' }, regionId: 'capital', lens: 'geopolitics', kind: 'witness', form: 'memoir', headline: 'Свидетель', context: 'Кто это.', excerpt: { text: 'Слова свидетеля.', lang: 'ru' }, provenance: P('mem') },
      { id: 'n-poem', chapterId: 'square', date: { start: '1827-01-01', precision: 'year' }, regionId: 'capital', lens: 'literature', kind: 'reflection', form: 'poem', headline: 'Стихи', context: 'О чём.', later: true, provenance: P('poem') },
    ],
    artworks: [],
    factions: [{ id: 'guards', label: 'Гвардия', role: 'home', color: 'gold' }],
    moods: [{ id: 'frost', label: 'Мороз', air: { haze: '#8899AA', rim: '#AABBCC', exposure: 1 }, ground: { tint: '#99A0A8', snow: 0.8, saturation: 0.7 }, particles: { smoke: 0, embers: 0, snowfall: 0.2, rain: 0, dust: 0, windBearing: 0, windForce: 0.2 }, audio: {} }],
    vectors: [{ id: 'march', label: 'Полк идёт на площадь', faction: 'guards', style: 'solid-advance', progressStart: 0, progressEnd: 0.9, provenance: P('doc'),
      path: [{ lat: 59.93, lng: 30.36 }, { lat: 59.936, lng: 30.302 }] }],
    chapters: [{
      id: 'square', order: 1, title: 'Площадь', subtitle: 'Проба', dateDisplay: '14 (26) декабря 1825 г.', timelineStart: 0, timelineEnd: 1, mood: 'frost',
      sensorySummary: { weather: '', smellAndSound: '', colorPaletteHex: ['#07090D'] }, camera, vectors: [], quizzes: [],
      narrativeBeats: [
        { timeOffset: 0, caption: 'Утро.', date: { start: '1825-12-26', precision: 'hour', time: '09:00' }, provenance: [P('doc')], pullQuoteNodeId: 'n-mem' },
        { timeOffset: 0.5, caption: 'Вечер.', date: { start: '1825-12-26', precision: 'hour', time: '17:00' }, provenance: [P('doc')] },
      ],
      fgosMarker: { datesToMemorize: [], keyFigures: [], terms: [], examTakeaway: 'Проба.', textbookRefs: [], provenance: [P('doc')] },
      date: { start: '1825-12-26', precision: 'day' }, place: { name: 'Петербург', coord: { lat: 59.94, lng: 30.31 } },
    }],
  };
}

describe('the cartridge standard', () => {
  it('lets a cartridge the engine has never seen pass the check and play', () => {
    const verdict = checkEra(tiny(), { release: true });
    expect(verdict.errors).toEqual([]);
    const ix = loadEra(tiny());
    expect(ix.beats.length).toBe(2);
    expect(ix.nodesOf(0).map((n) => n.id)).toEqual(['n-doc', 'n-mem', 'n-poem']);
    const first = sampleFrame(ix, 0), last = sampleFrame(ix, 1);
    expect(first.when).toBe('14 (26) декабря 1825');
    expect(first.quote?.id).toBe('n-mem');
    expect(first.hour).toBe('09:00');           // the hour is shown where the record gives it
    expect(first.strength).toBeNull();
    expect(last.lines[0]!.progress).toBeGreaterThan(0.99);
    const clock = new Clock(ix);
    clock.play();
    for (let i = 0; i < 4000 && clock.playing; i++) clock.update(0.05);
    expect(clock.t).toBe(1);
  });
  it('shows a date in one style when the cartridge says so', () => {
    const c = tiny();
    c.calendar = 'gregorian';
    (c.chapters as { dateDisplay: string }[])[0]!.dateDisplay = '26 декабря 1825 г.';
    expect(checkEra(c).errors).toEqual([]);
    expect(sampleFrame(loadEra(c), 0).when).toBe('26 декабря 1825');
  });
  it('unfolds a provenance into the four fields of the blueprint', () => {
    const ix = loadEra(tiny());
    expect(ix.provenance(ix.nodes.get('n-mem')!.provenance)).toEqual({ source_type: 'memoir', author_or_institution: 'Свидетель', title: 'Записки', citation_detail: 'с. 1', certainty: 'V' });
  });
  it('refuses a node of content without a provenance', () => {
    const c = tiny();
    delete (c.synchrony as Record<string, unknown>[])[0]!.provenance;
    expect(checkEra(c).errors.join(' ')).toMatch(/synchrony\.0\.provenance/);
    const d = tiny();
    ((d.chapters as { narrativeBeats: Record<string, unknown>[] }[])[0]!.narrativeBeats[0]!).provenance = [];
    expect(checkEra(d).errors.length).toBeGreaterThan(0);
  });
  it('accepts a Commons file page for a credited reproduction with independent historical provenance', () => {
    const cartridge = tiny();
    const filePage = 'https://commons.wikimedia.org/wiki/File:1813_moscow-pozar.jpg';
    const image = { src: 'archive/Moscow-fire-plan-1813.jpg', width: 9200, height: 7533,
      licence: 'PD', credit: 'Wikimedia Commons, Public Domain Mark', sourceUrl: filePage };
    cartridge.artworks = [{ id: 'damage-plan', kind: 'map', provenance: P('doc'), image,
      label: { maker: 'Чертёжник неизвестен', title: 'План Москвы', dateLabel: '1813', medium: 'Гравюра', collection: 'Цифровая копия' } }];
    expect(checkEra(cartridge).errors).toEqual([]);
    expect(judgeHost(filePage)).toBe('banned');
    expect(judgeHost('https://parismuseescollections.paris.fr/en/node/123310')).toBe('trusted');
    image.sourceUrl = 'https://commons.wikimedia.org/wiki/Category:Maps';
    expect(checkEra(cartridge).errors.join(' ')).toContain('изображение взято с запрещённого адреса');
  });
  it('refuses a crowd-written source, by its address or by its name', () => {
    expect(judgeHost('https://ru.wikipedia.org/wiki/1812')).toBe('banned');
    expect(judgeHost('https://feb-web.ru/feb/zhukovsky/')).toBe('trusted');
    expect(judgeHost('https://doc.histrf.ru/19/')).toBe('trusted');
    expect(judgeHost('https://example.org/')).toBe('unknown');
    expect(namesBannedSource('Wikipedia (en): Battle of Borodino')).toBe(true);
    const c = tiny();
    (c.sources as Record<string, unknown>[])[0]!.url = 'https://en.wikipedia.org/wiki/Decembrist_revolt';
    expect(checkEra(c).errors.join(' ')).toMatch(/запрещённый источник/);
    const d = tiny();
    (d.sources as Record<string, unknown>[])[1]!.title = 'По Википедии';
    expect(checkEra(d).errors.join(' ')).toMatch(/краудсорсинговый/);
    const e = tiny();
    (e.sources as Record<string, unknown>[])[2]!.url = 'https://example.org/poem';
    expect(checkEra(e).errors).toEqual([]);
    expect(checkEra(e).warnings.join(' ')).toMatch(/не из белого списка/);
    expect(checkEra(e, { release: true }).errors.join(' ')).toMatch(/не из белого списка/);
  });
  it('holds an active region to the rule of three', () => {
    const full = checkEra(tiny());
    expect(full.coverage).toEqual([{ regionId: 'capital', chapterId: 'square', official: 1, witness: 1, reflection: 1, complete: true }]);
    const c = tiny();
    c.synchrony = (c.synchrony as { kind: string }[]).filter((n) => n.kind !== 'reflection');
    const draft = checkEra(c);
    expect(draft.errors).toEqual([]);
    expect(draft.coverage[0]!.complete).toBe(false);
    expect(draft.warnings.join(' ')).toMatch(/правило трёх свидетельств.*отклика/);
    expect(checkEra(c, { release: true }).errors.join(' ')).toMatch(/правило трёх свидетельств/);
  });
  it('keeps the kind of evidence and the kind of source together, and asks a foreign text for its translation', () => {
    const c = tiny();
    (c.synchrony as { provenance: object }[])[1]!.provenance = P('doc');
    expect(checkEra(c).errors.join(' ')).toMatch(/роду свидетельства «witness» не отвечает род источника «archival_doc»/);
    const d = tiny();
    (d.synchrony as { excerpt: object }[])[0]!.excerpt = { text: 'La santé de Sa Majesté n’a jamais été meilleure.', lang: 'fr' };
    expect(checkEra(d).errors.join(' ')).toMatch(/нужен перевод/);
  });
  it('counts an unverified mark as open in a draft and as an error in a release', () => {
    const c = tiny();
    (c.synchrony as { provenance: object }[])[0]!.provenance = P('doc', 'U');
    expect(checkEra(c).errors).toEqual([]);
    expect(checkEra(c).marks.U).toBe(1);
    expect(checkEra(c, { release: true }).errors.join(' ')).toMatch(/не сверено/);
  });
});

describe('the registry', () => {
  it('holds the 1812 cartridge under its own name', () => {
    expect(CARTRIDGES[DEFAULT_CARTRIDGE]).toBe(era1812);
    expect((era1812 as { eraId: string }).eraId).toBe(DEFAULT_CARTRIDGE);
  });
});

describe('the scroll (Track A)', () => {
  const ix = loadEra(era1812);
  it('counts in scenes and comes back to the same place', () => {
    for (let k = 0; k <= 340; k++) {
      const u = (ix.beats.length - 1) * k / 340;
      expect(scrollOfT(ix, tOfScroll(ix, u))).toBeCloseTo(u, 6);
    }
    ix.beats.forEach((b, i) => { expect(tOfScroll(ix, i)).toBeCloseTo(b.t, 9); expect(scrollOfT(ix, b.t)).toBeCloseTo(i, 9); });
  });
  it('never runs backwards, and gives the flight most of the travel', () => {
    let last = -1;
    for (let k = 0; k <= 2000; k++) { const t = tOfScroll(ix, (ix.beats.length - 1) * k / 2000); expect(t).toBeGreaterThanOrEqual(last); last = t; }
    /* a quarter of a scene's scroll is already in flight: the calendar has begun to move */
    expect(ix.dayOfT(tOfScroll(ix, 0.25))).toBeGreaterThan(ix.dayOfT(tOfScroll(ix, 0)));
  });
  it('rests on the scene the hand was heading for', () => {
    expect(restOfScroll(ix, 3.28, 1)).toBe(4);       // one notch of a wheel is enough to go on
    expect(restOfScroll(ix, 3.1, 1)).toBe(3);
    expect(restOfScroll(ix, 3.65, -1)).toBe(3);
    expect(restOfScroll(ix, 3.9, -1)).toBe(4);
    expect(restOfScroll(ix, 0, -1)).toBe(0);
    expect(restOfScroll(ix, ix.beats.length - 1, 1)).toBe(ix.beats.length - 1);
  });
  it('glides to the scene by the film\'s own road and lands on it', () => {
    const clock = new Clock(ix);
    clock.scrubTo(tOfScroll(ix, 2.6));
    for (let i = 0; i < 80; i++) clock.update(0.016);
    clock.glideTo(ix.beats[3]!.t);
    let last = clock.t;
    for (let i = 0; i < 200 && clock.busy; i++) { clock.update(0.016); expect(clock.t).toBeGreaterThanOrEqual(last - 1e-12); last = clock.t; }
    expect(clock.t).toBe(ix.beats[3]!.t);
    expect(clock.frame.titles).toBe(1);
  });
});

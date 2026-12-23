/* The 1812 cartridge, assembled. The facts are JSON; this file only puts the pieces side by side:

     era.json                 the cartridge's own lines: title, calendar, sides, moods, the counter, the notes on the map
     chapters/0*.json         chronology_spine — the seven chapters of 1812 and their scenes
     sources.json             the library the film's own lines point into: Minard's chart and its tables, the manifesto, the relief
     vectors.json             the Russian armies' lines, written by hand
     vectors.generated.json   the Grande Armée's ribbons: written by tools/gen_era_1812.py from Minard's tables
   and, written by tools/gen_synchrony_1812.py from the checked research of data/research/v39/:
     regions.generated.json     regional_nodes — the places the same moment is seen from
     synchrony.generated.json   primary_sources — the grid: time × region × lens
     artworks.generated.json    visual_artifacts — museum records of prints and paintings
     sources.generated.json     the library records the grid points into
   and, written by tools/gen_depth_1812.py from the research of data/research/v40/ (schema 2.1, the depth of the epoch):
     people · forces · arms · equipment · uniforms · battles · chronicle · columns .generated.json, and depth.sources.generated.json
   and, written by tools/apply_claims_1812.py from the check of every caption against an authority:
     sources.authorities.generated.json   the encyclopaedias, museums, libraries and state documents the captions rest on
   and, written by tools/gen_frame_1812.py from the research of data/research/v54/ (the frame: what led to 1812 and what came of it):
     chapters/p*.generated.json, chapters/e*.generated.json   the prologue (1789–1812) and the epilogue (1813–1815)
     sources.frame.generated.json · chronicle.frame.generated.json   their library records; one chronicle event a scene, naming people by id
   and, written by tools/gen_stops_1812.py from the battles and the chronicle: people.stops.generated.json — where a person whose road
   was not recorded is named on a field or in an event.
   and, written by tools/gen_things_1812.py from the research of data/research/v82/ (schema 2.7, the things of the grounds):
     things.generated.json   what lies on a field to be taken up: each cites the shelf's record of the thing and the landmark it lies by
   A generated file is never edited by hand. The page reads the cartridge cut into its core and shelves (core/shelves.ts). */
import era from './era.json';
import battles from './battles.generated.json';
import sources from './sources.json';
import gridSources from './sources.generated.json';
import authorities from './sources.authorities.generated.json';
import depthSources from './depth.sources.generated.json';
import peopleRecorded from './people.generated.json';
import peopleStops from './people.stops.generated.json';
import forces from './forces.generated.json';
import arms from './arms.generated.json';
import equipment from './equipment.generated.json';
import fieldThings from './things.generated.json';
import uniforms from './uniforms.generated.json';
import chronicle from './chronicle.generated.json';
import columns from './columns.generated.json';
import regions from './regions.generated.json';
import synchrony from './synchrony.generated.json';
import artworks from './artworks.generated.json';
import generated from './vectors.generated.json';
import authored from './vectors.json';
import lessonPack from './lessons.generated.json';
import lessonSources from './lessons.sources.generated.json';
import frameSources from './sources.frame.generated.json';
import frameChronicle from './chronicle.frame.generated.json';
import { senate, senateSources } from '../europe/senate';
import { austerlitz, austerlitzSources } from '../europe/austerlitz';
import p0 from './chapters/p0-roots.generated.json';
import p1 from './chapters/p1-austerlitz.generated.json';
import p2 from './chapters/p2-tilsit.generated.json';
import p3 from './chapters/p3-finland.generated.json';
import p4 from './chapters/p4-eve.generated.json';
import e1 from './chapters/e1-campaign-1813.generated.json';
import e2 from './chapters/e2-leipzig.generated.json';
import e3 from './chapters/e3-paris.generated.json';
import e4 from './chapters/e4-vienna.generated.json';
import c1 from './chapters/01-neman.json';
import c2 from './chapters/02-smolensk.json';
import c3 from './chapters/03-borodino.json';
import c4 from './chapters/04-moscow.json';
import c5 from './chapters/05-tarutino.json';
import c6 from './chapters/06-maloyaroslavets.json';
import c7 from './chapters/07-berezina.json';

/* a person whose road the research did not record gets the stops the cartridge's own records give him (battles, chronicle:
   tools/gen_stops_1812.py); a recorded road is never mixed with them */
const stopsOf = peopleStops as Record<string, unknown[]>;
const people = peopleRecorded.map((p) => ((p as { stops?: unknown[] }).stops?.length || !stopsOf[p.id] ? p : { ...p, stops: stopsOf[p.id] }));

// A dated city study parallel to the campaign. Reuse only landmarks identified
// in the older plan, never the order of battle or itinerary from March 1814.
const river = battles.find(b => b.id === 'paris')!.features.filter(f => ['louvre', 'tuileries', 'notre-dame'].includes(f.id));
const parisDay = {
  id: 'paris-1812', name: 'Париж · вдоль Сены', chapterId: 'borodino', date: { start: '1812-09-07', precision: 'day' },
  centre: { lat: 48.860913, lng: 2.337134 }, extentKm: 4, features: river,
  units: [], hq: [], strengths: [], losses: [],
  phases: river.map((f, i) => ({
    time: ['09:00', '12:00', '16:00'][i], timeLabel: 'условный час осмотра', title: f.name,
    text: 'На плане де Фера можно отыскать этот ориентир. Час выбран для осмотра города, события в этот час не установлены.',
    evidence: 'reconstruction', provenance: f.provenance,
  })),
  method: 'Городской этюд на день Бородинского сражения. План 1705 года даёт ориентиры. Застройка между ними и часы осмотра условны (U).',
  provenance: river.map(f => f.provenance),
};

/** Untyped on purpose: JSON becomes a SynchronyCartridge only by passing through the loader. */
export const era1812: unknown = {
  ...era, schemaVersion: '2.7', sources: [...sources, ...authorities, ...gridSources, ...depthSources, ...lessonSources, ...frameSources, ...senateSources, ...austerlitzSources], regions, synchrony, artworks,
  vectors: [...generated, ...authored, ...columns], chapters: [p0, p1, p2, p3, p4, c1, c2, c3, c4, c5, c6, c7, e1, e2, e3, e4],
  people, forces, arms, equipment, uniforms, chronicle: [...chronicle, ...frameChronicle],
  lessons: lessonPack.lessons, fires: lessonPack.fires, archive: lessonPack.archive, battles: [...battles, austerlitz, senate, parisDay],
  fieldThings,
};

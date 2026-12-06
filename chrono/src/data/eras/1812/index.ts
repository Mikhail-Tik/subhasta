/* The 1812 cartridge, assembled. The facts are JSON; this file only puts the pieces side by side:

     era.json                 the cartridge's own lines: title, calendar, sides, moods, the counter, the notes on the map
     chapters/*.json          chronology_spine — the seven chapters and their scenes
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
   A generated file is never edited by hand. */
import era from './era.json';
import sources from './sources.json';
import gridSources from './sources.generated.json';
import authorities from './sources.authorities.generated.json';
import depthSources from './depth.sources.generated.json';
import people from './people.generated.json';
import forces from './forces.generated.json';
import arms from './arms.generated.json';
import equipment from './equipment.generated.json';
import uniforms from './uniforms.generated.json';
import battles from './battles.generated.json';
import chronicle from './chronicle.generated.json';
import columns from './columns.generated.json';
import regions from './regions.generated.json';
import synchrony from './synchrony.generated.json';
import artworks from './artworks.generated.json';
import generated from './vectors.generated.json';
import authored from './vectors.json';
import lessonPack from './lessons.generated.json';
import lessonSources from './lessons.sources.generated.json';
import c1 from './chapters/01-neman.json';
import c2 from './chapters/02-smolensk.json';
import c3 from './chapters/03-borodino.json';
import c4 from './chapters/04-moscow.json';
import c5 from './chapters/05-tarutino.json';
import c6 from './chapters/06-maloyaroslavets.json';
import c7 from './chapters/07-berezina.json';

/** Untyped on purpose: JSON becomes a SynchronyCartridge only by passing through the loader. */
export const era1812: unknown = {
  ...era, schemaVersion: '2.3', sources: [...sources, ...authorities, ...gridSources, ...depthSources, ...lessonSources], regions, synchrony, artworks,
  vectors: [...generated, ...authored, ...columns], chapters: [c1, c2, c3, c4, c5, c6, c7],
  people, forces, arms, equipment, uniforms, battles, chronicle,
  lessons: lessonPack.lessons, fires: lessonPack.fires, archive: lessonPack.archive,
};

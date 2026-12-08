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
   A generated file is never edited by hand. */
import battles from './battles.generated.json';
import { era1812Base } from './base';

/** Untyped on purpose: JSON becomes a SynchronyCartridge only by passing through the loader. */
export const era1812: unknown = { ...era1812Base, battles };

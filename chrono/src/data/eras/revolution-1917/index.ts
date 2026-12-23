/* The revolution-1917 cartridge (lane R): «Путь к революции и Великая российская революция, 1867–1922». The pattern is
   ../1812/index.ts, the guide — chrono/ERA_TEMPLATE.md; the frame — data/research/v90/plan.md.

     era.json                    the cartridge's own lines: title, calendar, sides, moods, quiz names
     sources.json                the skeleton's record (kept for the lines that still point to it: none in the film)
   and, written by tools/gen_chapters_revolution.py from the research of data/research/v90/raw/ (every scene with its edition and
   page, every voice checked on the leaf's image):
     chapters/NN-*.generated.json   the twelve chapters, 1867–1922
     sources.generated.json         the library the scenes and voices point into
     chronicle.generated.json       one event a scene, with the people it names
     people.generated.json          everyone named (stops and roles: task R-6)
     regions.generated.json · synchrony.generated.json   «В это же время»: the voices and each scene's detail of daily life
   A generated file is never edited by hand. */
import era from './era.json';
import artworks from './artworks.json';
import forces from './forces.json';
import battles from './battles.json';
import lessons from './lessons.json';
import sources from './sources.generated.json';
import regions from './regions.generated.json';
import synchrony from './synchrony.generated.json';
import people from './people.generated.json';
import chronicle from './chronicle.generated.json';

import c01 from './chapters/01-p0-capital.generated.json';
import c02 from './chapters/02-p1-empire.generated.json';
import c03 from './chapters/03-1-japan.generated.json';
import c04 from './chapters/04-2-1905.generated.json';
import c05 from './chapters/05-3-duma.generated.json';
import c06 from './chapters/06-4-war.generated.json';
import c07 from './chapters/07-5-february.generated.json';
import c08 from './chapters/08-6-train.generated.json';
import c09 from './chapters/09-7-october.generated.json';
import c10 from './chapters/10-8-brest.generated.json';
import c11 from './chapters/11-9-yekaterinburg.generated.json';
import c12 from './chapters/12-e1-after.generated.json';

const chapters = [c01, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11, c12];

/** Untyped on purpose: JSON becomes a SynchronyCartridge only by passing through the loader. */
export const eraRevolution1917: unknown = {
  ...era, sources, regions, synchrony, artworks, vectors: [], chapters,
  people, forces, battles, chronicle, lessons: lessons.lessons, fires: lessons.fires, archive: lessons.archive,
};

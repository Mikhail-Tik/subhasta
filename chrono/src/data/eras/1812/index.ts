/* The 1812 package, assembled. The facts are JSON; this file only puts the pieces side by side.
   vectors.generated.json is written by tools/gen_era_1812.py from Minard's tables and the research record — never by hand. */
import era from './era.json';
import bibliography from './bibliography.json';
import generated from './vectors.generated.json';
import authored from './vectors.json';
import c1 from './chapters/01-neman.json';
import c2 from './chapters/02-smolensk.json';
import c3 from './chapters/03-borodino.json';
import c4 from './chapters/04-moscow.json';
import c5 from './chapters/05-tarutino.json';
import c6 from './chapters/06-maloyaroslavets.json';
import c7 from './chapters/07-berezina.json';

/** Untyped on purpose: JSON becomes a HistoricalEraPackage only by passing through the loader. */
export const era1812: unknown = { ...era, bibliography, vectors: [...generated, ...authored], chapters: [c1, c2, c3, c4, c5, c6, c7] };

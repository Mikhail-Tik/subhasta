/* types/sandbox.ts — a scene at 1:1 as a sandbox: the time machine's stops beyond the 1812 cartridge.

   Schema 2.6 — approved by the project's author on 16 Dec 2026 (the second decision of the day) as the standing standard of the time machine's 1:1 scenes: the
   architecture's dressing and orders, water, groves, the streets' things, roads and smoke, the baroque garden's materials; additive
   over 2.5 (approved earlier that day) — every new field is optional, a 2.5 scene reads as before once it names 2.6.
   Schema 2.7 (21 Dec 2026, under the full autonomy the author gave that day for the visual finish of 1812): two dresses of the Russian
   army of 1812 — a general's coat with epaulettes and a grenadier in greatcoat and kiver, after Viskovatov's plates; additive over
   2.6 — a 2.6 scene reads as before once it names 2.7. Schema 2.8 (the same day): what a figure carries in its hands (`holds`),
   so that nobody in a scene carries air; optional, additive over 2.7. Schema 2.9 (the same day): three French dresses of 1812 for
   «Поклонная гора» — a foot grenadier of the Imperial Guard, the green coat of a colonel of the Guard's mounted chasseurs with the
   plain hat, a general's blue coat with scarlet collar and gold oak leaves (Musée de l'Armée records in the 1812 cartridge); a field glass to
   look through (`sight`); a Russian city on the skyline: onion churches, a tiered bell tower, walls with towers, flat ground far
   off (`onion-church`, `bell-tower`, `walls`, `town`, `ground`); additive. Schema 2.10 (22 Dec 2026): a quarter on fire on the
   skyline (`blaze`: flames that give their own light, smoke leaning with the wind), for Moscow burning seen from the Petrovsky
   palace; additive. Schema 2.11 (22 Dec 2026): a bivouac fire that burns by day and night and a soldiers' shelter of boughs and
   straw on the streets' things (`campfire`, `shalash`), for the Tarutino camp; additive. Schema 2.12 (22 Dec 2026): the dress of a warrior of the Moscow
   militia of 1812 (`militia-1812`: grey kaftan, the cloth cap with its brass cross, the sheepskin rolled on the back, a pike), for the
   Tarutino camp; additive. Schema 2.13 (22 Dec 2026): the Guard horse artillery of 1812 (Viskovatov, part 16, p. 19; plates 2189 and
   2190): a gunner (`guard-horse-gunner-1812`: the dark-green double-breasted coat with black collar and cuffs, red straps, the kiver
   of 1812 with its tall white plume, dark-green trousers with red stripes, the pouch belt, the sabre) and an officer
   (`guard-horse-officer-1812`), for Kozen's guns at Maloyaroslavets; additive. Schema 2.14 (22 Dec 2026): a horse among the
   streets' things (`horse`: standing at rest in a halter, its coat by its place, the head nodding and the tail swishing), for the
   camps, staffs and carts of 1812; additive. Schema 2.15 (22 Dec 2026): an open droshky among the streets' things (`droshky`: a
   long padded bench on the drogi, footboards, four low wheels under splash-guards, shafts and the bow), a horse set in its shafts by
   the scene, for Volkonsky's droshky at Tarutino and the towns of the 19th century; additive. Schema 2.16 (23 Dec 2026): a crowd and
   its light among the streets' things — `sitter` and `stander` (a seated and a standing person in a long coat, no face, one draw for
   hundreds, the coat's colour by its place), for an assembly too large for the 32 living figures, and `chandelier` (an electric
   chandelier with its lamps lit at night); additive. Schema 2.17 (23 Dec 2026): the backs of books on their shelves as a painted
   material (`books`) and a stack of books carried in both hands (`holds: 'books'`), for the Reading Room of the British Museum;
   additive. Schema 2.18 (23 Dec 2026, approved by the project's author the same day): the weather of the scene's day (`weather`: how much
   of the sky is clouded, what falls, mist, the wind, whether snow lies, and the line that says what it rests on) and the sound of rain
   (`rain`); additive — a scene of 2.17 is read as before (ROOM_SCHEMA_READS) and has no weather of its own. Schema 2.19
   (24 Dec 2026; the author gave schema decisions of this kind over on 23 Dec): what a person is busy with (`Figure.does`: one doing after
   another — warming the hands, smoking, crossing oneself, counting money — with whom, for what, what is on their mind, each with its source
   or marked a reconstruction); additive — a figure without it stands, talks and walks as before. Schema 2.20
   (24 Dec 2026, S-2; 2.19 is lane H's): a mill's looms, gas, beds and peat (`Clutter`), a room's lamplight (`RoomSpace.lamps`), a hall whose
   work stops by a thing's action (`RoomScene.halt`), the sounds of looms and of a clapper; additive. Schema 2.21
   (24 Dec 2026, under the same leave): a song of the scene (`song`: who begins, who joins, where each voice is heard from, the notes it is
   sung from) and old recordings (`recordings`: heard only when asked for, each with its place, year and rights);
   a stall's trade and roof, a tent's cut (`Clutter`, H-13); additive. Schema 2.22 (24 Dec 2026, H-8): a person or a thing out
   of a book says so (`fiction`: the book), and its card opens with it; leather boots under another dress (`Wears.feet`); a dim, smoky room
   (`RoomSpace.gloom`), its soiled walls (`FabricPart.soiled`); a stone church of old Rus (`dress.style: 'rus-early'`); additive. Schema 2.23 (24 Dec 2026, R-16; the
   author gave schema decisions of this kind over on 23 Dec): the furniture of a town house of 1900–1918 and a fence of upright boards
   (`Clutter`, field3d/room/furniture.ts), four quiet wallpapers (`Material`); additive. Schema 2.24 (24 Dec 2026, S-11): the side a thing is looked
   at from (`RoomItem.seen`), a thing of the scene that lies in somebody's hands (`Prop` 'casket'); additive. Schema 2.25
   (24 Dec 2026, H-22; the same leave): a person's years, where a source gives them (`Figure.years`), a sabre at the side of one whose dress has none
   (`Wears.sabre`), 52 figures in a scene; additive. Schema 2.26 (24 Dec 2026, R-18, under the same
   leave): the furniture of the Tauride palace's halls and rooms of 1906–1918 (`Clutter`, field3d/room/halls.ts); additive. Schema 2.27 (24 Dec 2026,
   H-21; the same leave): the worn furniture of a communal flat of 1922 (`Clutter` 'sofa-worn', 'armchair-worn', 'chair-vienna', 'coats-hung',
   'wash-set'); additive. Schema 2.28 (24 Dec 2026, H-23; the same leave): a title and a line of its own for a house one goes into
   (`RoomSpace.about`); additive. Schema 2.29 (24 Dec 2026, H-25; the same leave): small stories that go on by themselves (`Figure.part`); additive. Schema 2.30
   (24 Dec 2026, H-26; the same leave): furniture of a rich house of 1812 by a soldiers' fire (`Clutter` 'armchair-empire', 'sofa-empire', 'door-gilt', 'shawl-heap', 'chair-sheeted'), a bandage
   (`Wears.bound`), a gun's charge in the hands (`Prop` 'charge'), what is seen from a room's windows (`RoomSpace.sees`); additive. Schema 2.31 (24 Dec 2026, H-29; the same leave): bare feet (`Wears.feet` 'bare'), a house's own hour, master and investigation (`RoomSpace.about` when, hour, person, quest); additive. A module
   beside the cartridge (the 1812 cartridge and its schemaVersion 2.2 are untouched). One file of data per scene under
   src/data/eras/timemachine/. The engine (field3d/room) knows no scene by name: it reads a RoomScene.

   The rules of the package hold here as everywhere (CLAUDE.md §8): every line a reader sees rests on a Provenance into the scene's own
   sources; a reconstruction says so (`evidence: 'reconstruction'` and a `basis`); V/S/U stays beside the evidence label; U never
   reaches a release. What a reader does in the sandbox is a state in the page's address (core/sandbox.ts), so a link gives the same
   frame — there is no state a link cannot reach. */

import type { Certainty, Id, Provenance, SourceRecord } from './chronoglobe';

/** The schema of the time machine's scenes: 2.16 (2.6 approved 16 Dec 2026, plus the dresses of 1812, Russian and French, and what a figure carries). A scene file names it; a scene of another version is refused. */
export const ROOM_SCHEMA_VERSION = '2.36' as const;
/** The versions the engine reads as they stand: 2.18, 2.19 (lane H: what people are busy with, their winter clothes), 2.20 (S-2) and 2.21 (V-1), 2.22 (H-8), 2.23 (R-16), 2.24 (S-11), 2.25 (H-22), 2.26 (R-18), 2.27 (H-21), 2.28 (H-23), 2.29 (H-25), 2.30 (H-26) and 2.31 (H-29) only add to 2.17. */
export const ROOM_SCHEMA_READS = ['2.17', '2.18', '2.19', '2.20', '2.21', '2.22', '2.23', '2.24', '2.25', '2.26', '2.27', '2.28', '2.29', '2.30', '2.31', '2.32', '2.33', '2.34', '2.35', ROOM_SCHEMA_VERSION] as const;

/** The four lenses of the scene's own bar. */
export type Lens = 'history' | 'society' | 'science' | 'art';
export const LENSES: readonly Lens[] = ['history', 'society', 'science', 'art'];
export const LENS_NAMES: Record<Lens, string> = {
  history: 'История', society: 'Обществознание', science: 'Наука и окружающий мир', art: 'ИЗО и литература',
};

/** The evidence label (owner's rule of 2 Dec 2026). */
export type Evidence = 'confirmed' | 'mentioned' | 'reconstruction';

/** A line the reader sees and the place it rests on. `basis` says, for a reconstruction, what the assumption rests on; for a
 *  «mentioned» line, where it is mentioned (the card lists it: «Подтверждений нет, кроме: …»). */
export interface Sourced {
  text: string;
  provenance: Provenance[];
  evidence: Evidence;
  basis?: string;
}

/** A space of the scene: the street, the yard, a room. Local metres, x east, z south, y up; the floor at y = 0 of its own level. */
export interface RoomSpace {
  id: Id;
  name: string;
  kind: 'street' | 'yard' | 'interior';
  /** walkable rectangle [minX, maxX, minZ, maxZ] at eye height 1.7 m */
  bounds: [number, number, number, number];
  /** the height under the ceiling (an interior) or the sky's limit for a flight (outdoors), metres */
  ceiling: number;
  /** what one cannot walk through inside the rectangle (a hearth, a house): [minX, maxX, minZ, maxZ] */
  blocks?: [number, number, number, number][];
  /** the height of this space's walking level above the scene's zero (a garden's lower parterre, a palace's main floor); 0 if absent */
  floor?: number;
  /** the camera's first pose in this space: eye, aim (metres) and lens (degrees of vertical field) */
  eye: [number, number, number];
  aim: [number, number, number];
  fov: number;
  /** 2.20: the lamplight of an interior after dark (gas, kerosene, candles): its colour, how much it adds to the room's light (0..1), and
   *  up to three places it comes from, metres of the scene */
  lamps?: {
    color: number; level: number; at: [number, number, number][];
    /** the lamps' tones by the state of a thing (a stage's coloured light): the colour and the level for each of its states */
    tones?: { item: Id; list: { color: number; level: number }[] };
  };
  /** 2.22: a dim and smoky room (a cellar): how much of the daylight it keeps (0..1; its lamps burn by day for the rest), the colour of the smoke that
   *  hangs in it and how far one sees through it, metres */
  gloom?: { light: number; smoke: number; reach: number };
  /** 2.28: the title and the line one reads on entering, where this space is a place of its own (a house one goes into from a square): in place of the
   *  scene's title and lede while one is here; `place` where it is not the scene's;
   *  2.31: `when` its own date and hour in words, `hour` the hour its light and its clock stand at, `person` whose place it is, `quest` the short
   *  investigation of its own things: a house names nobody and asks nothing that belongs to the square before it */
  about?: { title: string; place?: string; when?: string; hour?: number; person?: { name: string; life: string }; quest?: Quest; lede: Sourced };
  /** 2.30: the open spaces under the windows of an interior: from the room their people are seen too */
  sees?: Id[];
  /** a seat (LAB-6, field3d/room/seat.ts): a place of the room where one sits down to a work of one's own hands. `work` names it, `mark` is where its
   *  words stand, `eye`, `aim` and `fov` are the view on sitting down, `light` how much more of the window's day falls there (0 if absent) */
  seat?: { work: string; label: string; note: string; mark: [number, number, number]; eye: [number, number, number]; aim: [number, number, number]; fov: number; light?: { at: [number, number, number]; level: number };
    /** LAB-9: another work of the same room, at a place of its own: its words come in after the first look, once the viewer has done something */
    also?: { work: string; label: string; note: string; mark: [number, number, number]; eye: [number, number, number]; aim: [number, number, number]; fov: number } };
  /** doors to other spaces: where one stands to pass, and which space it opens */
  doors: { to: Id; at: [number, number]; label: string }[];
}

/** A thing one can light, take up, turn and set in its place. */
export interface RoomItem {
  id: Id;
  name: string;
  /** the geometry the engine builds for it (field3d/room/props.ts) */
  shape: string;
  space: Id;
  at: [number, number, number];
  /** turn about y, degrees */
  turn?: number;
  lenses: Lens[];
  /** under 140 characters: read in five to eight seconds */
  caption: Sourced;
  /** what the «Источник +» sheet adds: the longer reading, the edition, the evidence */
  detail?: Sourced;
  /** 2.22: a thing out of a book (as Figure.fiction) */
  fiction?: string;
  /** 2.5: what it is made of, for the sound of taking it up and the light of the hand view */
  feel?: 'wood' | 'metal' | 'glass' | 'paper' | 'stone' | 'cloth' | 'clay';
  /** a state the reader can set: off → on (a burner lit, a crucible on the fire, a card in its row) */
  action?: { verb: string; done: string; states: number };
  /** 2.9: a glass to look through (a field spyglass): while its action stands in state 1, the eye turns to `at` (scene metres; may lie
   *  far beyond the spaces) and its lens narrows to `fov` degrees, in a round mask; `label` names what the glass is laid on; `from` is
   *  where one steps to look (x, z on the space's floor), clear of the people about */
  sight?: { at: [number, number, number]; fov: number; label: string; from?: [number, number] };
  /** 2.24: the side the eye takes when the thing is looked at up close, where the side it comes from would not do (a thing on a wall, on a seat with
   *  a high back): degrees counted as `turn` (0 — from −z of the scene, 90 — from −x), and how far from above, degrees */
  seen?: [number, number];
  /** 2.20: the thing is a picture in its frame */
  picture?: WallPicture;
}

/** 2.20: a picture on a wall: the thing's shape is 'picture', its base the middle of the frame's lower edge, its face to −z. `src` is an
 *  open photograph of that very work (a museum's, or a plate of an old edition), entered in the rights register; `tone` is the
 *  photograph's mean colour, shown until it is in; `size` is the canvas in metres, width and height. */
export interface WallPicture {
  src: string;
  size: [number, number];
  frame: 'gilt' | 'plain' | 'panel';
  tone: number;
}

/** A step of the scene's short investigation. `need` is met by a state of the sandbox (core/sandbox.ts questStep). */
export interface QuestStep {
  prompt: string;
  need: { item: Id; state?: number } | { looked: Id } | { lens: Lens };
  reveal: Sourced;
}

/** three steps and what they come to */
export interface Quest { title: string; steps: [QuestStep, QuestStep, QuestStep]; finale: Sourced }

/** 2.20: a moment when the people of the scene had to choose, put to the reader as a question. None of the answers is called right:
 *  each shows what became of those who did so, then `after` tells what came of it all. It is asked in the investigation's place when
 *  `step` of its steps have been taken; the answer goes into the address and can be taken back. */
export interface SceneChoice {
  step: number;
  prompt: Sourced;
  options: { id: Id; label: string; reveal: Sourced }[];
  after: Sourced;
}

/** A detail for the attentive: hidden until the reader looks at its item from close by. */
export interface EasterEgg {
  id: Id;
  item: Id;
  title: string;
  reveal: Sourced;
}

/** The scale of time on the timeline: the scene's moment, the same address today, and the forecast made at that moment.
 *  The project's frame ends in 2022 (CLAUDE.md §9): «Вектор» is a forecast someone made then, in a document, and what came of
 *  it by 2022 — never our own prophecy. */
export interface Horizon {
  then: Sourced;
  today: Sourced & { venueId?: string; asof: string };
  vector?: { forecast: Sourced; outcome: Sourced };
}

/** «В это же время»: one line of the world at the scene's year. */
export interface SameTime {
  id: Id;
  date: string;            // ISO, as precise as the source: '1748', '1748-07', '1748-07-19'
  place: string;
  line: Sourced;
}

/** A layer of the scene's sound: procedural, labelled as a reconstruction unless a source describes it. */
export interface SoundLayer {
  id: 'fire' | 'quill' | 'wind' | 'clock' | 'glass' | 'bells' | 'steps' | 'crowd' | 'water' | 'bellows' | 'rain'
    /* 2.20: a weaving hall at work (it falls silent when the work stops), a watchman's wooden clapper */
    | 'looms' | 'clapper'
    /* 2.20: joiners at work: axes and hammers, near and far */
    | 'hammers';
  space: Id | '*';
  gain: number;
  note: Sourced;
}

/** 2.21: one voice or group of the song and the place it is heard from (field3d/room/song.ts). */
export interface SongPlayer {
  /** the part of the song's file: a garmon, the leader, the men… */
  part: string;
  /** the figure it comes from, or a point of the scene [x, height, z] */
  who?: Id; at?: [number, number, number];
  gain: number;
  /** metres within which it is heard at its full strength */
  reach?: number;
  /** heard late, as sound comes from a neighbouring fire */
  late?: true;
  /** `always` — a bed that goes round without an end (the murmur); `rest` — only between the rounds of the song */
  plays?: 'always' | 'rest';
}
/** 2.21: a song sung in the scene. It is a reconstruction made from printed notes, and says so; `note` says why this one. */
export interface SceneSong {
  title: string;
  /** the folder of its files under docs/audio/ */
  dir: string;
  note: Sourced;
  /** what is known of how it was sung, and what is ours */
  how: Sourced;
  players: SongPlayer[];
  /** whose lines a figure of the scene sings (it is seen to sing them): the leader `tenor`, the chorus `choir` */
  sings: Record<Id, string[]>;
  /** seconds of rest before it is begun again */
  rest?: number;
}
/** 2.21: an old recording: not a sound of the scene. It is heard only when the reader asks, with its place and year in view. */
export interface Recording {
  id: Id;
  title: string;
  /** «Нью-Йорк, 18 мая 1922 года» — always on the screen beside its button */
  where: string;
  /** who sings, plays or speaks */
  who: string;
  file: string;
  seconds: number;
  /** what it is to this scene, and what it is not */
  note: Sourced;
  /** the terms it is used on, and the credit the holder asks for */
  rights: string;
}

/** The building and its ground, at 1:1: primitives in local metres, merged by material into a handful of draws. The measures rest on
 *  `fabric.measure`; a part whose shape no document gives says so in `fabric.reconstructed`. */
export type Material = 'plaster' | 'brick' | 'timber' | 'board' | 'iron' | 'copper' | 'glass' | 'stone' | 'snow' | 'roof' | 'cobble'
  | 'earth' | 'cloth' | 'paper' | 'water' | 'gilt' | 'ice'
  /* 2.5: surfaces with their own procedural PBR texture (field3d/room/textures.ts) */
  | 'tuff' | 'mudbrick' | 'marble' | 'travertine' | 'wallpaper' | 'parquet' | 'oak' | 'fresco' | 'bronze' | 'grass' | 'tile'
  /* 2.6: a log house's walls, shingles (тёс), thatch, white limestone (белый камень), river sand */
  | 'log' | 'shingle' | 'thatch' | 'limestone' | 'sand'
  /* the Baroque garden (field3d/room/baroque.ts): clipped box and yew, the raked gravel of the walks */
  | 'foliage' | 'gravel'
  /* 2.17: the backs of books on their shelves (field3d/room/textures.ts) */
  | 'books'
  /* 2.23: the wallpapers of a town house of the 1910s, quiet, coloured by the part's tint (textures.ts): one-colour stripes, thick paper
     embossed in a small net, a pale ground strewn with sprigs of flowers, an embossed urn on a half-drop */
  | 'paper-stripe' | 'paper-emboss' | 'paper-sprig' | 'paper-vase';
/** 2.6: how the engine dresses a box as a building (field3d/room/architecture.ts): the stepped plinth, the cornice, the windows with
 *  their surrounds, the roof with its ridge, merlons on a wall, pilasters, a porch. The box stays the building's mass (and its block
 *  for walking); the dressing is drawn around it, merged into the per-material meshes (no draw a building). */
export interface Dressing {
  /** roman (A-30): a row of shops — wide openings on the ground storey, small windows without glass above */
  style: 'classical' | 'urartian' | 'rus-wood' | 'rus-stone' | 'rus-early' | 'baroque' | 'tenement' | 'manor' | 'hanseatic' | 'plain' | 'roman';
  /** storeys (the windows' rows); 0 — a blank wall */
  floors?: number;
  /** windows on the long side per storey; the short side gets its share */
  bays?: number;
  /** the roof over the box; 'none' — the box's own top (a terrace, a wall walk) */
  roof?: 'gable' | 'hip' | 'tent' | 'flat' | 'none';
  roofMaterial?: Material;
  /** merlons along the top (a fortress wall, a tower) */
  crenels?: boolean;
  /** a stepped plinth, metres high (default by style) */
  plinth?: number;
  /** a porch or a portico on the side facing +z (after the part's turn): a stair and, for classical, columns with a pediment */
  porch?: boolean;
  /** B-55 (additive, read as before): a log house one walks into: its log courses break at the windows, so from the room inside
   *  one looks out through the panes, not at the logs. The room's own walls, floor and ceiling are the scene's fabric. */
  open?: boolean;
}

/** 2.6: the classical orders and their kin, for columns drawn with a base, a shaft and a capital */
export type Order = 'tuscan' | 'doric' | 'ionic' | 'corinthian' | 'urartian' | 'post';

export interface FabricPart {
  /** 2.6 adds: a column (size: diameter, height, diameter; `order`); a colonnade (size: length along x, height, column diameter;
   *  `count` columns on a stylobate, with an entablature); an arcade (size: length, height, depth; `count` arches on piers); a stair
   *  (size: width, rise, run; `count` steps); a mound — a hill with a smooth crown (size: diameter x, height, diameter z); a wall of
   *  logs or a palisade (size: length, height, thickness; kind 'palisade'). 2.19 adds lettering: one line of `words` written by hand,
   *  as tall as fits width by height, to be read from the part's own −z (field3d/room/brush.ts: Russian capitals, those before 1918 too) */
  kind: 'box' | 'gable' | 'cylinder' | 'cone' | 'dome' | 'pyramid' | 'column' | 'colonnade' | 'arcade' | 'stair' | 'mound' | 'palisade' | 'lettering';
  /** 2.19: a lettering's words, and its brush in heights of a letter (0.135 a broad brush, 0.09 a sign painter's) */
  words?: string; bold?: number;
  at: [number, number, number];          // centre of the base
  size: [number, number, number];        // width (x), height (y), depth (z); a cylinder: diameter, height, diameter
  turn?: number;                         // degrees about y
  /** degrees about the part's own z before its turn: a cylinder rolled 90 stands on edge, a wheel or a drum on its side (A-24) */
  roll?: number;
  material: Material;
  /** glass and fire give light: a window's pane by the sky, a furnace's mouth by its fire (0..1) */
  glow?: number;
  /** 2.6: a box dressed as a building */
  dress?: Dressing;
  /** 2.6: a colour the surface is washed with, hex (a yellow ochre façade, a red-painted wall); default the material's own */
  tint?: number;
  /** 2.22: a box long lived with (0..1): smoke settled towards its top, damp and grease in patches, drips; never one flat colour */
  soiled?: number;
  /** 2.6: a column's or a colonnade's order */
  order?: Order;
  /** 2.6: columns of a colonnade, arches of an arcade, steps of a stair */
  count?: number;
}
export interface Fabric {
  parts: FabricPart[];
  /** the parametric features of a large building and its garden (field3d/room/baroque.ts), beside the primitives */
  features?: Feature[];
  measure: Sourced;
  reconstructed: string[];
}

/** The dress of a figure, after the iconography of its time (field3d/room/people.ts builds each from rounded pieces). */
export type Dress =
  | 'urartian-warrior' | 'urartian-court' | 'urartian-worker'
  | 'roman-toga' | 'roman-tunic' | 'roman-stola'
  | 'kaftan-18c' | 'peasant-18c' | 'student-18c'
  | 'frockcoat-19c' | 'gown-19c' | 'worker-19c'
  | 'greatcoat-1917' | 'worker-1917' | 'sailor-1917' | 'suit-1917' | 'dress-1917'
  /* 2.6 */
  | 'rus-prince' | 'rus-warrior' | 'rus-man' | 'rus-woman' | 'byzantine-clergy'
  | 'novgorod-merchant' | 'hanse-merchant' | 'tailcoat-1820s' | 'gown-1820s' | 'peasant-19c' | 'navy-officer-19c' | 'sailor-19c'
  | 'blouse-1880s'
  /* 2.7: the Russian army of 1812 (Viskovatov, part 10, plates 1307 and 1314) */
  | 'general-1812' | 'grenadier-1812'
  /* 2.9: the Grande Armée of 1812 (Musée de l'Armée; J.-F. Brun, Fondation Napoléon) */
  | 'fr-guard-grenadier' | 'fr-guard-chasseur' | 'fr-general'
  /* 2.12: a warrior of the Moscow militia of 1812 (Viskovatov, part 18; the Statute of 15 July 1812) */
  | 'militia-1812'
  /* 2.13: a gunner and an officer of the Guard horse artillery, 1812 (Viskovatov, part 16, p. 19; plates 2189, 2190) */
  | 'guard-horse-gunner-1812' | 'guard-horse-officer-1812'
  /* 2.32: the same grenadier in his coat, as he stood in battle (Viskovatov, part 10, pp. 196, 209) */
  | 'grenadier-coat-1812'
  /* 2.34: an officer or a soldier of 1907–1918 without his greatcoat: the khaki tunic with its stand collar, breast pockets and shoulder boards, belt, tall boots */
  | 'tunic-1914'
  /* 2.34: the long coat of the Caucasus and its Cossacks: cartridge tubes on the breast, a narrow belt, the dagger */
  | 'cherkeska-1917';

/** 2.8: the things a figure can carry. */
export type Holds = 'bundle' | 'sack' | 'infant' | 'bricks' | 'jar' | 'basket' | 'firewood' | 'buckets'
  /* 2.17: a stack of books in both hands */
  | 'books'
  /* 2.35: a lacquered box of wood with a slot in its lid, for the ballots of an election */
  | 'ballot-box';

/** The most figures a scene may hold: the engine draws them in one call with their places in uniform arrays of this length
 *  (raised from 16 on 21 Dec 2026, from 48 on 24 Dec: 208 vectors of the shade's program, under the 256 that WebGL 2 grants everywhere). */
export const MAX_PEOPLE = 52;

/** What a figure does. Each pose is a loop of a few seconds, a function of the scene's clock only (no state). */
export type Pose = 'stand' | 'walk' | 'talk' | 'work' | 'read' | 'sit' | 'carry'
  /* 2.6 */ | 'pray' | 'row' | 'write';

/** A person in the scene: not a portrait (no face of a named person is drawn), a figure of the time in its dress, at its work.
 *  `note` says what the dress and the work rest on: a figure is a reconstruction unless a document puts someone there. */
export interface Figure {
  id: Id;
  space: Id;
  dress: Dress;
  pose: Pose;
  /** feet on the floor of the space: x, z in metres; a walker walks the loop `path` from here and back */
  at: [number, number];
  turn?: number;
  path?: [number, number][];
  /** cloth colours [outer, under, accent], hex; the default is the dress's own */
  palette?: [number, number, number];
  /** height in metres (1.55–1.85); default 1.68 */
  height?: number;
  /** 2.25: how old they are, where a source says it or the note guesses it: the hair and the face follow; without it the years come of the name */
  years?: number;
  /** 2.6: standing in water this deep (metres): the feet go down below the floor of the space */
  depth?: number;
  /** 2.8: what the figure carries: in its arms when it carries (pose `carry`; a cloth bundle if none is named), or the buckets on a
   *  yoke over its shoulders whatever its pose */
  holds?: Holds;
  /** 2.19: what is worn over the dress or on the head for the weather and the walk of life (field3d/room/people.ts WINTER) */
  wears?: Wears;
  /** 2.19: what the person is busy with, one doing after another; who they are is `note` */
  does?: Doing[];
  /** 2.29: the part the person has in a small story of the scene that goes on by itself: they meet, speak and part (gait.ts, acts.ts) */
  part?: Part;
  /** 2.22: a person out of a book, who never lived: the book, in the genitive after «герой» or «из» («романа Ф. М. Достоевского…»). The card says so
   *  before anything else, so that invention and fact are told apart at once */
  fiction?: string;
  /** F-44 / H-53 (an addition on its branch; the version is raised at the merge): the figure's own bearing at rest. Without it the bearing is
   *  the habit of the name, as before (field3d/room/poses.ts) */
  bearing?: Bearing;
  note: Sourced;
}
/** How one carries the back, the shoulders and the head, standing: small numbers over the habit of the name. Radians, but for the shoulders. */
export interface Bearing {
  /** the upper back rounded (0.05 is seen, 0.3 is bowed) */
  stoop?: number;
  /** both shoulders raised (+) or let down (−), metres */
  shoulders?: number;
  /** the line of the shoulders: + the right one lower (0.025–0.05 is one to two centimetres between them) */
  roll?: number;
  /** the head cocked to its right (+) or its left (−); carried higher (+) or lower (−) */
  cock?: number; nod?: number;
  /** a soldier: how far he lets the square of the drill go, 0 (as on parade) … 1 (as anyone): the weight goes from foot to foot, the back gives */
  ease?: number;
}

/** 2.19: outer clothes over a dress: `overcoat` a town coat with a curled-lamb collar, `poddyovka` the hooked, waisted long coat of merchants and
 *  artisans, `tulup` a sheepskin with the wool inside, `shuba` a cloth coat on fur with a broad fur collar, `salop` a woman's wadded winter coat. */
export interface Wears {
  coat?: 'overcoat' | 'poddyovka' | 'tulup' | 'shuba' | 'salop';
  /** its colour, hex; the fur or lamb of its collar */
  color?: number; fur?: number;
  hat?: 'bare' | 'cap' | 'peakcap' | 'lamb' | 'furcap' | 'bowler' | 'tophat' | 'shawl' | 'kerchief' | 'forage'
    /* 2.32: a two-cornered hat, on one whose dress is bareheaded in a room */ | 'bicorne'
    /* 2.34: a lady's wide hat of the 1900s and 1910s, straw or felt, with a plume or flowers */ | 'wide';
  hatColor?: number;
  /** wadded mittens or gloves; felt boots; 2.22: leather boots in place of the shoes or the bast shoes of the dress; 2.31: barefoot */
  hands?: 'mittens' | 'gloves'; feet?: 'valenki' | 'boots' | 'bare';
  /** a sash over the coat, its colour */
  sash?: number;
  /** `off`: a soldier off duty — his musket or pike, pack and belts are laid by (a stack of arms stands near); the coat stays */
  kit?: 'off';
  /** 2.25: a sabre in its scabbard at the left hip, on a waist belt */
  sabre?: true;
  /** 2.34: the broad ribbon of an order over the right shoulder to the left hip, its colour (St Andrew's is pale blue) */
  ribbon?: number;
  /** 2.30: bandaged: a strip of linen wound round the head (under no hat) or round the left arm above the elbow */
  bound?: ('head' | 'arm')[];
}
/** 2.19: the doings a figure knows how to move in (field3d/room/acts.ts); one it has no movement for is done by standing and looking on. */
export type Act = 'wait' | 'stand-guard' | 'walk' | 'carry' | 'carry-two' | 'hold' | 'read' | 'read-aloud' | 'listen' | 'write' | 'type' | 'phone' | 'argue' | 'talk'
  | 'shout' | 'applaud' | 'sing' | 'pray' | 'cross-self' | 'bow' | 'kneel' | 'warm' | 'smoke' | 'drink' | 'eat' | 'sleep' | 'doze' | 'sell' | 'buy' | 'count' | 'point'
  | 'look-out' | 'knock' | 'sweep' | 'stoke' | 'sit-idle' | 'dress' | 'weep' | 'hand' | 'rise' | 'vote' | 'embrace' | 'signal' | 'sew' | 'make' | 'play' | 'mend' | 'link' | 'pick'
  /* 2.32: drives the charge home in a gun: stands before the muzzle to its left, half turned to it; the bore runs from the body forward and to the left */
  | 'ram'
  /* 2.33: laughs aloud: the head goes back, the shoulders shake */
  | 'laugh'
  /* 2.34: inclines the head, the body nearly upright: a sovereign's answer to a crowd */
  | 'nod'
  /* 2.35: holds up a card, voting */
  | 'raise-card'
  /* 2.35: holds back a laugh: the hand before the mouth, the head down, the shoulders shaking */
  | 'stifle'
  /* F-44 / H-53 (an addition on its branch; the version is raised at the merge, with the author's word): starts at a shot or at a ball
     overhead: the head goes down between the shoulders at once and comes back slowly. A doing of a second or two (`for`) */
  | 'flinch'
  /* the same addition: yawns, and cannot help it: the head goes back, the shoulders come up, the free hand before the mouth */
  | 'yawn'
  /* the same addition: draws himself up before a senior: the back straight, the chin up, the shoulders square; the eyes go with whom it is done
     for (`with`) as he passes */
  | 'draw-up';
/** 2.19: what is in the hands while a doing lasts; `banner`, `cross`, `poles` stand in the scene by themselves and the hands go to them; a `horugv` is a church banner and a `fonar` a church lantern, borne upright before one. */
export type Prop = 'cigarette' | 'pipe' | 'cup' | 'glass' | 'spoon' | 'bread' | 'pen' | 'coins' | 'knife' | 'hammer' | 'broom' | 'poker' | 'receiver' | 'cap' | 'needle' | 'tray'
  | 'book' | 'paper' | 'newspaper' | 'icon' | 'accordion' | 'flag' | 'banner' | 'cross' | 'poles' | 'portrait' | 'portrait-lady' | 'horugv' | 'fonar' | 'rifle' | 'watch' | 'valenki' | 'charka' | 'none'
  /* 2.24: nothing is drawn: a casket of the scene's own things lies in both hands, one under it, one at its side */
  | 'casket'
  /* 2.30: a round of canister with its bag of powder, carried in both hands before the breast */
  | 'charge'
  /* 2.32: a gunner's sponge staff (банник), its foot on the ground, both hands on it */
  | 'sponge'
  /* 2.32: the same staff level in the hands, its head in the bore (for `ram`) */
  | 'rammer'
  /* 2.33: a bunch of flowers in paper, held before the breast */
  | 'bouquet'
  /* 2.35: a delegate's card of pasteboard */
  | 'card'
  /* 2.36: a present from home tied up in a kerchief, held by its knot */
  | 'gift';
export interface Doing {
  act: Act;
  /** what is done, in a line, with its source; a guess from the surroundings says so (`evidence: 'reconstruction'`) */
  note: Sourced;
  /** how long it takes before the next one, seconds */
  for?: number;
  /** whom it is done with or turned to (a figure of the scene), or a point of the floor (a fire, a door) */
  with?: Id; at?: [number, number];
  holds?: Prop;
  /** where they are going and why; what is on their mind: in the source's words or close to them, and only where the source shows it */
  goal?: string; mind?: string;
  /** what is said, if a source has it */
  says?: string;
}

/** 2.29: a small story of the scene, played again and again by its own people on the scene's clock: each has a part, and all the parts of a story
 *  have the same `story`, `tells` and `round`. A story is a reconstruction unless a source tells it; `tells` says which it is. */
export interface Part {
  story: Id;
  /** who comes, from where, to whom and why, in a line or two, with its source */
  tells: Sourced;
  /** the seconds of the story, after which it begins anew; everyone is by then back at `Figure.at`, turned as there */
  round: number;
  beats: Beat[];
}
/** 2.35: a whole hall rises or a square kneels, each a little before or after the next one: from the second `from` of the round to the second `to`; without `low` they stay as
 *  they are and only do it: raise their cards, clap */
export interface Swell { space: string; round: number; from: number; to: number; low?: 'up' | 'kneel'; act?: Act; note: Sourced }
export interface Beat {
  /** the second of the story at which it begins; one who is still on the way sets off as soon as they are there */
  t: number;
  /** the way on foot, point after point (m), from where the last one ended */
  by?: [number, number][];
  /** the point of the floor they turn to when they are there */
  face?: [number, number];
  /** which of the person's doings (`Figure.does`, from 0) goes on there until the next beat; a thing carried (`carry`, `carry-two`) or a walk is done
   *  from the first step on */
  does?: number;
  /** the hat is in the hand while it lasts, as before someone greater */
  bare?: true;
  /** 2.33: they go out of the space at the end of the way (`by`) and are not in it while it lasts; when the next beat calls they come in from this point */
  away?: [number, number];
  /** 2.35: from this beat on, until another says otherwise, they sit, kneel or stand up: one who sits gets up before they go; one who comes sits down or kneels when they are
   *  there, turned as they stand (a chair is behind them). Without it they are as their pose has them. The round ends as it began. */
  low?: 'up' | 'sit' | 'kneel';
}

/** 2.33: a ray of a searchlight at night: from the lamp to where it falls (m), its half width at both, how bright (0..1); `sweep`: it turns to and fro about
 *  the upright so many degrees in so many seconds; `lights`: this one also lights what it falls on (one of a scene) */
export interface Searchlight {
  from: [number, number, number]; to: [number, number, number]; radius: [number, number];
  color: number; level: number;
  sweep?: { degrees: number; period: number };
  lights?: true;
  note: Sourced;
}

/** 2.6: water — a river, a canal, a pond, a bay: a moving surface with ripples, the sky in it, foam at its shore. */
export interface Water {
  id: Id;
  kind: 'river' | 'canal' | 'pond' | 'sea';
  /** the rectangle of the surface [minX, maxX, minZ, maxZ], local metres; the surface at y = `level` */
  bounds: [number, number, number, number];
  level: number;
  /** the current's direction, degrees from north clockwise, and its speed in m/s (0 — still water) */
  flow?: [number, number];
  /** the shore lines along which foam is drawn: the rectangle's sides that are land ('n' | 's' | 'e' | 'w') */
  shores?: ('n' | 's' | 'e' | 'w')[];
  /** the water's own colour, hex (default by kind) */
  tint?: number;
  note: Sourced;
}

/** 2.6: trees and bushes, drawn as one instanced draw per kind, the crowns swaying in the wind (a function of time). */
export type Tree = 'oak' | 'birch' | 'pine' | 'spruce' | 'lime' | 'apple' | 'willow' | 'poplar' | 'cypress' | 'stone-pine' | 'olive'
  | 'shrub' | 'reed';
export interface Grove {
  tree: Tree;
  /** single trees at [x, z] (or [x, z, height]), or `area` filled by a seeded scatter */
  at?: [number, number, number?][];
  area?: { bounds: [number, number, number, number]; count: number; seed?: number };
  /** height of a grown tree, metres (default by kind) */
  height?: number;
  /** the ground the trees stand on, metres above the scene's floor (a plain below a citadel hill is negative); default 0 */
  y?: number;
  note: Sourced;
}

/** 2.6: what lies about a street, a quay, a yard: drawn as one instanced draw per kind. Not things one takes into the hand. */
export type Clutter = 'cart' | 'barrel' | 'amphora' | 'stele' | 'lantern' | 'torch' | 'crate' | 'sack' | 'haystack' | 'woodpile'
  | 'boat' | 'longship' | 'cog' | 'cross' | 'bench' | 'well' | 'bollard' | 'fence' | 'tent' | 'bell'
  | 'ship' | 'anchor' | 'cannon' | 'jetty' | 'cartwheel' | 'stall'
  /* 2.11: a bivouac fire (its flames burn by day and night) and a soldiers' shelter of boughs and straw */
  | 'campfire' | 'shalash'
  /* 2.14: a horse standing at rest in a halter (its coat by its place; the head nods, the tail swishes) */
  | 'horse'
  /* 2.15: an open droshky (long bench on the drogi, four low wheels, shafts and the bow); a horse is set in its shafts by the scene */
  | 'droshky'
  /* 2.16: a seated and a standing person of a crowd (still, no face; the coat's colour by its place), and an electric chandelier.
     Their hair and headwear (bare head, peaked cap, papakha, headscarf) are of the early 20th century: a crowd of another age needs
     its own kind */
  | 'sitter' | 'stander' | 'chandelier'
  /* 2.20: a cotton mill and its barrack (field3d/room/mill.ts): a power loom at work under its line shaft, a gas pendant with two flat
     flames (lit after dark; its burners' level is the thing's y), a family's plank bed, a stack of peat under snow, a kerosene lamp on a wall */
  | 'loom' | 'gas-jet' | 'bunk' | 'peat' | 'wall-lamp'
  /* 2.20: a theatre of the 1900s (field3d/room/theatre.ts): the portal with its round arch and the curtain drawn aside (one of each,
     at the portal's middle), a seat of the stalls, a floodlight on its rail, the hall's cube of milky glass */
  | 'portal' | 'stage-curtain' | 'theatre-seat' | 'floodlight' | 'hall-lamp'
  /* 2.20: a collector's hall (field3d/room/gallery.ts): bronzes on their pedestals, a grand piano, a bent-wood chair */
  | 'bronze-garland' | 'bronze-apples' | 'bronze-still' | 'bronze-raised' | 'piano' | 'chair'
  /* 2.20: the plaster women and the painted vases of Maurice Denis's hall */ | 'caryatid' | 'vase-denis'
  /* S-6: the settings of «The Cherry Orchard» (field3d/room/orchard.ts): the drawing-room's paper of branches and leaves (one, at the wall's
     middle), a twisted column with ivy, an armchair with lace on its back, a ring of candles, the portal's curtain drawn right back, a
     window of the nursery with its shutters to */
  | 'orchard-paper' | 'ivy-column' | 'lace-chair' | 'candle-ring' | 'curtain-open' | 'nursery-window'
  /* 2.19: soldiers' arms at a bivouac: muskets with their bayonets leant together, the packs laid about them */
  | 'arms-stack'
  /* 2.23: the furniture of a town house of 1900–1918 (field3d/room/furniture.ts; after the inventory of the Ipatiev house and the
     photographs of its rooms, Sokolov 1925): soft armchairs and a sofa with a fringe, chairs and armchairs with woven seats, a birch chair,
     chairs and armchairs in red cretonne on black carved frames (one with a linen cover over its back), a «modern» armchair, a cane garden couch, a Turkish divan, an iron
     bedstead and a folding camp bed, tables (a long dining table on carved legs, a plain oak one, a small one, round ones on a pillar and on
     six legs, an octagonal one, a card table, one under a cloth), desks on two pedestals, on four legs and a lady's, a buffet, a low cupboard,
     a wardrobe, a glazed bookcase, an étagère, a dressing table, a washstand, a flower stand, an invalid chair, a pier glass, the surround of
     a fireplace, a grand piano under its canvas cover, and a section of a fence of upright boards */
  | 'armchair-silk' | 'sofa-silk' | 'armchair-modern' | 'chair-cane' | 'armchair-cane' | 'chair-birch' | 'chair-cretonne' | 'armchair-cretonne' | 'armchair-covered'
  | 'couch-cane' | 'divan-turkish' | 'bed-iron' | 'camp-bed' | 'table-dining' | 'table-oak' | 'table-small' | 'table-round' | 'table-round6'
  | 'table-octagon' | 'table-card' | 'table-cloth' | 'desk-pedestal' | 'desk-office' | 'desk-lady' | 'buffet' | 'cupboard-low' | 'wardrobe'
  | 'bookcase' | 'etagere' | 'dressing-table' | 'washstand' | 'flower-stand' | 'wheelchair' | 'trumeau' | 'fireplace' | 'piano-covered'
  | 'plank-fence'
  /* 2.27: an old sofa and an armchair in torn oilcloth, a bentwood chair, coats on nails, a basin and a jug (a communal flat of 1922) */
  | 'sofa-worn' | 'armchair-worn' | 'chair-vienna' | 'coats-hung' | 'wash-set'
  /* 2.30: carried out of the houses of Moscow in 1812 to the soldiers' fires (Ségur, 1826, t. II, p. 59): a mahogany armchair, a silk sofa, a gilded door
     with one end in the fire, a heap of shawls and furs */
  | 'armchair-empire' | 'sofa-empire' | 'door-gilt' | 'shawl-heap'
  /* 2.30: a chair of a palace under its linen cover */ | 'chair-sheeted'
  /* 2.21: pictures on a wall painted by us in a general way (furniture.ts): a forest landscape in a gilt frame or a black carved one, a canvas
     of unnamed subject under dark varnish */
  | 'painting-wood' | 'painting-wood-black' | 'painting-varnish'
  /* 2.26: the furniture of a parliament's house, the Tauride palace of the State Duma in 1906–1918 (field3d/room/halls.ts; after the
     memoirs of Shulgin, Sukhanov, Mstislavsky and Tyrkova-Williams, which each scene cites): a deputy's fixed armchair and his desk (one
     with a clean notepad and a pencil on it), the chairman's high armchair and his desk with its bell, the orator's tribune, an oak
     railing of turned balusters, a bench of the gallery, a big wall clock, a full-length portrait in a wide gilt frame and the same frame
     empty, a long table and the committee's table under green cloth, a half-round table, leather armchairs, a leather sofa and chairs,
     a red silk bench, a great mirror, a board laid on stools and a stool, a desk's telephone with its inkstand and papers, a heap of
     papers, three rifles stood together and a soldier asleep under his greatcoat */
  | 'duma-seat' | 'duma-desk' | 'duma-desk-pad' | 'chairman-chair' | 'chairman-desk' | 'kafedra' | 'rail-oak' | 'gallery-bench' | 'wall-clock'
  | 'portrait-full' | 'frame-empty' | 'table-baize' | 'table-committee' | 'table-halfround' | 'armchair-leather' | 'sofa-leather' | 'chair-leather'
  | 'bench-silk' | 'mirror-great' | 'board-bench' | 'stool' | 'desk-set' | 'paper-heap' | 'rifle-stack' | 'greatcoat-sleeper';
export interface Scatter {
  kind: Clutter;
  /** [x, z] or [x, z, turn°] or [x, z, turn°, y] (a thing on a terrace or afloat) */
  at: [number, number, number?, number?][];
  /** scale (1 — the thing's own size) */
  scale?: number;
  /** 2.21, a `stall` only: what is sold, one trade a counter in the order of `at` (from the first again when they run out), and the roof
     over it (field3d/room/trades.ts). Without it the stall is the plain one with apples and onions */
  stall?: { goods: Goods[]; roof: StallRoof };
  /** 2.21, a `tent` only: its cut; without it the round pavilion in red and white stripes */
  tent?: TentCut;
  /** 2.36, `stander` and `sitter`: dressed after this person of the scene, not after whoever stands nearest (sellers among soldiers) */
  as?: Id;
  note: Sourced;
}
/** 2.21: the trades of a market stall */
export type Goods = 'fish' | 'crocks' | 'furs' | 'greens' | 'bronze' | 'fruit' | 'cloth' | 'thread' | 'bread' | 'gingerbread' | 'relics' | 'garments' | 'books';
/** 2.21: a ridge tent of an army, a market booth put up for a day, a round tent of undyed cloth */
export type TentCut = 'army' | 'booth' | 'plain';
/** 2.21: a lean-to of boards, a sheet of undyed cloth on four poles, or a table under the sky */
export type StallRoof = 'planks' | 'canvas' | 'open';

/** 2.6: a road or a street: a ribbon on the ground with its kerbs and its ruts. */
export interface Road {
  /** the middle line, [x, z] points */
  line: [number, number][];
  width: number;
  surface: 'paved' | 'cobble' | 'dirt' | 'timber' | 'flagstone';
  kerbs?: boolean;
  ruts?: boolean;
  /** the level of the road, metres above the scene's floor (a road on the plain below a hill is negative); default 0 */
  y?: number;
  note: Sourced;
}

/** A distant landform on the horizon (a mountain seen from a hill): drawn on a ring at its true bearing and angular height. */
export interface Skyline {
  label: string;
  /** degrees from north, clockwise, as seen from the scene */
  bearing: number;
  distanceKm: number;
  /** height of the summit above the scene's ground, metres */
  heightM: number;
  /** half-width of the massif at its foot, degrees of the horizon */
  spread: number;
  snow?: boolean;
  note: Sourced;
}

export type V2 = [number, number];
export type V3 = [number, number, number];

/** Near/far detail: the feature's fine work (surrounds, mouldings, sculpture) is drawn only while the eye is nearer than `far` metres
 *  to the feature's box; features of one `group` share their meshes and switch together. A pure function of the eye's position. */
export interface Lod { far: number; group?: string }

/** One opening of a storey: its clear width and height, the sill above the storey's floor. */
export interface WindowSpec {
  width: number;
  height: number;
  sill: number;
  /** a round head (an arcade, a sala terrena) */
  arch?: boolean;
  /** the head over the surround; 'alternate' gives triangles and segments axis by axis */
  pediment?: 'none' | 'triangle' | 'segment' | 'alternate';
  /** the architrave's width; 0: no surround (a rusticated storey) */
  surround?: number;
  keystone?: boolean;
  /** an open arch without glass (a passage) */
  open?: boolean;
}
export interface StoreySpec {
  height: number;
  window: WindowSpec;
  /** horizontal banded rustication over the storey's wall, the band's height in metres */
  rustic?: number;
}
/** A projecting pavilion within a front (a risalit): its centre along the front (from the block's centre), width, projection. */
export interface Risalit {
  side: 'front' | 'back';
  offset: number;
  width: number;
  project: number;
  /** window axes on its face */
  axes: number;
  pediment?: 'none' | 'triangle' | 'segment';
  /** the middle axis of the ground storey as an open arched portal of this width */
  portal?: number;
}
export interface FacadeFeature {
  kind: 'facade';
  id?: string;
  /** the centre of the block's footprint at the ground */
  at: V3;
  turn?: number;
  length: number;
  depth: number;
  /** corners cut at 45° by this much along each side (an octagonal pavilion) */
  chamfer?: number;
  /** the base course's height (and the step from the ground to the first floor) */
  plinth: number;
  storeys: StoreySpec[];
  /** the spacing of window axes along a plain front; a front shorter than 1.4 bays stays blind */
  bay: number;
  /** explicit window axes of the long fronts (front and back), when the bay should not decide */
  axes?: number;
  risalits?: Risalit[];
  /** the order on the piers: pilasters with base and capital, plain lesenes, or none; from the storey `from` upward,
   *  one storey each or one giant order to the cornice */
  order?: { kind: 'pilaster' | 'lesene' | 'none'; width: number; from?: number; giant?: boolean };
  /** the main cornice: its height and projection */
  cornice: { height: number; project: number };
  /** an attic storey above the cornice (metres; 0: none) and a balustrade on the parapet */
  attic?: number;
  balustrade?: boolean;
  /** figures on the parapet's posts over the piers */
  figures?: 'statue' | 'vase' | 'none';
  wall?: Material;
  trim?: Material;
  wallThickness?: number;
  lod?: Lod;
}

/** A roof on a footprint: a profile of [inset, height] pairs lifts the eaves ring to the ridge — a hip, a mansard's break, a bell's
 *  curve, a dome. The named shapes give a profile; `profile` overrides it. */
export interface RoofFeature {
  kind: 'roof';
  id?: string;
  /** the centre of the footprint at the eaves */
  at: V3;
  turn?: number;
  length: number;
  depth: number;
  chamfer?: number;
  shape: 'hipped' | 'mansard' | 'pavilion' | 'bell' | 'dome' | 'ogee' | 'flat';
  height: number;
  overhang?: number;
  profile?: V2[];
  material?: Material;
  /** the covering's own colour within its material (copper as weathered verdigris, as new metal, as lead) */
  color?: number;
  /** a lantern on the top: an octagonal drum with its own cap and a gilt finial */
  lantern?: { width: number; height: number; cap: 'dome' | 'ogee'; capHeight: number };
  /** oval dormers (oeils-de-bœuf) on the lower slope of the long sides */
  dormers?: number;
  /** chimney stacks: [x, z] in the roof's own axes, rising this far above the ridge's foot */
  chimneys?: V2[];
  chimneyHeight?: number;
  /** a finial on the top (a ball and a spike of gilt), metres high */
  finial?: number;
  lod?: Lod;
}

export interface ParterreBed {
  /** a polygon in the parterre's axes, or a rectangle [x0, z0, x1, z1] */
  shape: V2[] | [number, number, number, number];
  fill: 'grass' | 'gravel' | 'earth' | 'brick';
  /** a box-hedge border around the bed */
  border?: boolean;
  /** box scrolls in the bed: a broderie drawn from a seed (deterministic), mirrored about the bed's axis */
  broderie?: { seed: number; density?: number };
}
export interface ParterreFeature {
  kind: 'parterre';
  id?: string;
  at: V3;
  turn?: number;
  /** the gravel ground the beds lie in, [width, depth] */
  size: V2;
  beds: ParterreBed[];
  /** free box-hedge lines in the parterre's axes */
  curves?: V2[][];
  hedge?: { height: number; width: number };
  lod?: Lod;
}

/** A hedge along a polyline: a low box border or a tall clipped palisade (instanced segments). */
export interface HedgeFeature { kind: 'hedge'; id?: string; path: V3[]; height: number; width: number; lod?: Lod }

export interface BasinFeature {
  kind: 'basin';
  id?: string;
  at: V3;
  turn?: number;
  shape: 'circle' | 'oval' | 'rect' | 'quatrefoil';
  /** the water's outline, [width, depth] */
  size: V2;
  rim: { width: number; height: number };
  /** fountain jets: their height and count (one in the middle, or a ring) */
  jets?: { height: number; count: number; ring?: number };
  lod?: Lod;
}
/** Water falling down a flight of stone steps between two points, with side walls. */
export interface CascadeFeature {
  kind: 'cascade';
  id?: string;
  from: V3;
  to: V3;
  width: number;
  steps: number;
  wall?: { height: number; width: number };
  lod?: Lod;
}
/** A flight of steps from `from` (the top step's front edge, centre) down to `to` (the foot), with cheek walls. */
export interface StairFeature { kind: 'stair'; id?: string; from: V3; to: V3; width: number; riser?: number; cheeks?: boolean; balustrade?: boolean; lod?: Lod }
/** A level platform on an outline, its retaining wall down to `bottom`; a batter turns the wall into a grass slope. */
export interface TerraceFeature {
  kind: 'terrace';
  id?: string;
  outline: V2[];
  top: number;
  bottom: number;
  surface: Material;
  wall: Material;
  /** the slope's horizontal run (0: a vertical wall with a coping) */
  batter?: number;
  /** a vertical wall's piers at this spacing (metres), blind arched niches between them */
  piers?: number;
  /** edges (index i: outline[i] → outline[i+1]) that carry a balustrade */
  balustrade?: number[];
  lod?: Lod;
}
export interface BalustradeFeature { kind: 'balustrade'; id?: string; path: V3[]; height?: number; closed?: boolean; figures?: 'vase' | 'statue' | 'none'; lod?: Lod }
export interface ObeliskFeature { kind: 'obelisk'; id?: string; at: V3; height: number; base: number; material?: Material; lod?: Lod }
/** Sculpture: one stylised figure, instanced at every place; on a plinth of the given size. */
export interface SculptureFeature {
  kind: 'sculpture';
  id?: string;
  /** victory: a winged figure with a wreath and a palm branch; chariot: a triumphal car with its wheels, pole and yoke (A-25) */
  figure: 'statue' | 'sphinx' | 'vase' | 'putto' | 'victory' | 'chariot' | 'warrior';
  /** what it is cast or cut in (stone by default): a chariot's Glory is metal (A-23) */
  material?: Material;
  places: { at: V3; turn?: number }[];
  scale?: number;
  plinth?: V3;
  lod?: Lod;
}
export interface TreeFeature {
  kind: 'tree';
  id?: string;
  form: 'cone' | 'ball' | 'column' | 'avenue';
  places?: V3[];
  /** a row of trees from → to */
  rows?: { from: V3; to: V3; count: number }[];
  height: number;
  width: number;
  lod?: Lod;
}
/** Distant silhouettes, placed by bearing (degrees from north, clockwise) and distance (metres) from the scene's origin, or at local
 *  metres; drawn at a nearer proxy distance scaled to the same angle, hazed by their true distance. */
export type SkylineItem =
  | { type: 'gothic'; bearing: number; distance: number; base?: number; turn?: number; tower: number; nave: V3; northTower?: number }
  | { type: 'baroque-church'; bearing: number; distance: number; base?: number; turn?: number; dome: number; drum: number; front: number; columns?: number }
  | { type: 'dome-church'; bearing: number; distance: number; base?: number; turn?: number; dome: number; width: number }
  | { type: 'blocks'; bearing: [number, number]; distance: [number, number]; base?: number; count: number; height: V2; seed: number }
  | { type: 'hills'; bearing: [number, number]; distance: number; base?: number; height: V2; seed: number }
  /* 2.9: a Russian city seen from a hill (Moscow from the Poklonnaya Gora, 1812; field3d/room/russian.ts) */
  /** a parish church or a cathedral: a cubic body, one or five drums under onion domes (gilt or green), and a bell tower to the west */
  | { type: 'onion-church'; bearing: number; distance: number; base?: number; turn?: number; height: number; width: number; heads: 1 | 5; gilt?: boolean; belfry?: number }
  /** a free-standing tiered bell tower (the Ivan the Great kind): octagons stepping in, a drum, a gilt onion */
  | { type: 'bell-tower'; bearing: number; distance: number; base?: number; turn?: number; height: number; width: number }
  /** a walled precinct: the wall along `outline` (local metres about the placed point, x east, z south) with towers at its corners;
   *  `towers` are [index into outline, height] for the tall tented towers */
  | { type: 'walls'; bearing: number; distance: number; base?: number; outline: V2[]; height: number; towers?: [number, number][] }
  /** low houses of a town scattered over a sector (wooden and stone, one or two storeys), with their yards and gardens */
  | { type: 'town'; bearing: [number, number]; distance: [number, number]; base?: number; count: number; seed: number; height?: V2 }
  /** flat ground between two distances: fields, meadows or a river's glint, laid ring by ring so that it keeps its true angle */
  | { type: 'ground'; bearing: [number, number]; distance: [number, number]; base?: number; tint: number }
  /** 2.10: a quarter on fire: flames over `size` metres across that give their own light, and the smoke rising from them to `height`
   *  metres, leaning `lean` degrees off the vertical towards the bearing `wind` */
  | { type: 'blaze'; bearing: number; distance: number; base?: number; size: number; height: number; wind: number; lean: number; seed: number };
export interface SkylineFeature { kind: 'skyline'; id?: string; items: SkylineItem[]; /** the nearest proxy distance, metres (default 700) */ proxy?: number; visibility?: number }

export type Feature = FacadeFeature | RoofFeature | ParterreFeature | HedgeFeature | BasinFeature | CascadeFeature | StairFeature
  | TerraceFeature | BalustradeFeature | ObeliskFeature | SculptureFeature | TreeFeature | SkylineFeature;

/** The weather of a scene's day (2.18). What no record gives stays out of the numbers or is named in the note's `basis`. */
export interface SceneWeather {
  /** the share of the sky under cloud: 0 clear, about 0.35 a fair day, 1 overcast */
  cover: number;
  /** what falls and how thickly, 0..1; `rime` is the glitter of ice needles in hard frost */
  falls?: { kind: 'rain' | 'snow' | 'rime'; k: number };
  /** mist, 0 clear air … 1 thick fog */
  haze?: number;
  /** how strong the wind is, 0 still … 1 storm (0.4 a light wind), and the bearing it blows from (degrees from north), if a source names it */
  wind?: { k: number; from?: number };
  /** whether snow lies on the ground; without it the engine judges by the date and the latitude */
  snow?: boolean;
  /** the day in one line, with what it rests on */
  note: Sourced;
}

export interface RoomScene {
  /** '2.5' — the approved schema of the time machine's scenes */
  schemaVersion?: (typeof ROOM_SCHEMA_READS)[number];
  id: Id;
  /** the city the time machine groups the stop under; the switcher shows its years side by side */
  place: string;
  title: string;
  year: number;
  /** ISO date of the moment shown (Gregorian), and its local hour */
  date: string;
  hour: number;
  lat: number;
  lng: number;
  /** the true bearing (degrees from north, clockwise) of the scene's −z axis; 0 when −z is north. The sun and the skyline turn by it */
  north?: number;
  /** what the dates of the scene's own sources are in (Julian in Russia before 1918) */
  calendar: 'julian' | 'gregorian';
  dateLine: string;        // «1748 год, осень» as the screen shows it
  person?: { name: string; life: string };
  lede: Sourced;
  spaces: RoomSpace[];
  fabric: Fabric;
  items: RoomItem[];
  quest: Quest;
  eggs: EasterEgg[];
  horizon: Horizon;
  sametime: SameTime[];
  sound: SoundLayer[];
  /** 2.21: a song somebody begins and the neighbours take up; old recordings, heard only when asked for */
  song?: SceneSong;
  recordings?: Recording[];
  sources: SourceRecord[];
  /** 2.5: people of the time, at work in the scene */
  people?: Figure[];
  /** 2.5: distant mountains or a skyline at their true bearing */
  skyline?: Skyline[];
  /** 2.20: the thing by which the work of a hall stops (its action in state 1): the looms of that space stand, its lamps go out, it falls
   *  silent; back in state 0 the work goes on. Without an item the hall stands from the beginning */
  halt?: { item?: Id; space: Id };
  /** 2.20: the moment of choice */
  choice?: SceneChoice;
  /** 2.20: a turning stage: a disc whose middle is at [x, y, z], with what is built on it (its parts in metres from that middle). While
   *  the action of `item` stands in state 1 the disc has come round by half a turn. What one cannot walk through is written once in the
   *  space's `blocks`, so the two halves are built alike underfoot; people and loose things do not stand on it */
  turntable?: { item: Id; at: [number, number, number]; parts: FabricPart[]; note: Sourced };
  /** 2.5: what a window shows: the view painted on the panes' texture */
  view?: 'city' | 'steppe' | 'mountains' | 'garden' | 'river' | 'street';
  /** 2.6: rivers, canals, ponds */
  water?: Water[];
  /** 2.6: trees, bushes, reeds */
  groves?: Grove[];
  /** 2.6: carts, barrels, boats, lanterns… */
  clutter?: Scatter[];
  /** 2.6: roads and streets */
  roads?: Road[];
  /** 2.35: what the whole crowd of a space does together at a moment of a story: it rises from its seats, it goes down on its knees */
  swells?: Swell[];
  /** 2.33: the rays of searchlights over an open space after dark */
  searchlights?: Searchlight[];
  /** 2.6: smoke rising from a hearth, a chimney, a fire: [x, y, z] of each mouth */
  smoke?: [number, number, number][];
  /** 2.18: the weather of the day shown; without it the engine gives a fair sky and, in a northern winter, snow, and says that it is ours */
  weather?: SceneWeather;
  /** what the scene does not show and why: the honest edge of the reconstruction */
  gaps: string[];
}

export type { Certainty };

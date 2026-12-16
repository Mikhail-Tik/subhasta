/* types/sandbox.ts — a scene at 1:1 as a sandbox: the time machine's stops beyond the 1812 cartridge.

   Schema 2.6 (16 Dec 2026, built at the author's request for architecture, water, trees and streets; additive over 2.5 — every new
   field is optional, a 2.5 scene reads as before once it names 2.6). Schema 2.5 — approved by the project's author on 16 Dec 2026 as
   the standing standard of the time machine's 1:1 scenes: a module
   beside the cartridge (the 1812 cartridge and its schemaVersion 2.2 are untouched). One file of data per scene under
   src/data/eras/timemachine/. The engine (field3d/room) knows no scene by name: it reads a RoomScene.

   The rules of the package hold here as everywhere (CLAUDE.md §8): every line a reader sees rests on a Provenance into the scene's own
   sources; a reconstruction says so (`evidence: 'reconstruction'` and a `basis`); V/S/U stays beside the evidence label; U never
   reaches a release. What a reader does in the sandbox is a state in the page's address (core/sandbox.ts), so a link gives the same
   frame — there is no state a link cannot reach. */

import type { Certainty, Id, Provenance, SourceRecord } from './chronoglobe';

/** The schema of the time machine's scenes, approved 16 Dec 2026. A scene file names it; a scene of another version is refused. */
export const ROOM_SCHEMA_VERSION = '2.6' as const;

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
  /** the camera's first pose in this space: eye, aim (metres) and lens (degrees of vertical field) */
  eye: [number, number, number];
  aim: [number, number, number];
  fov: number;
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
  /** 2.5: what it is made of, for the sound of taking it up and the light of the hand view */
  feel?: 'wood' | 'metal' | 'glass' | 'paper' | 'stone' | 'cloth' | 'clay';
  /** a state the reader can set: off → on (a burner lit, a crucible on the fire, a card in its row) */
  action?: { verb: string; done: string; states: number };
}

/** A step of the scene's short investigation. `need` is met by a state of the sandbox (core/sandbox.ts questStep). */
export interface QuestStep {
  prompt: string;
  need: { item: Id; state?: number } | { looked: Id } | { lens: Lens };
  reveal: Sourced;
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
  id: 'fire' | 'quill' | 'wind' | 'clock' | 'glass' | 'bells' | 'steps' | 'crowd' | 'water' | 'bellows';
  space: Id | '*';
  gain: number;
  note: Sourced;
}

/** The building and its ground, at 1:1: primitives in local metres, merged by material into a handful of draws. The measures rest on
 *  `fabric.measure`; a part whose shape no document gives says so in `fabric.reconstructed`. */
export type Material = 'plaster' | 'brick' | 'timber' | 'board' | 'iron' | 'copper' | 'glass' | 'stone' | 'snow' | 'roof' | 'cobble'
  | 'earth' | 'cloth' | 'paper' | 'water' | 'gilt' | 'ice'
  /* 2.5: surfaces with their own procedural PBR texture (field3d/room/textures.ts) */
  | 'tuff' | 'mudbrick' | 'marble' | 'travertine' | 'wallpaper' | 'parquet' | 'oak' | 'fresco' | 'bronze' | 'grass' | 'tile'
  /* 2.6: a log house's walls, shingles (тёс), thatch, white limestone (белый камень), river sand */
  | 'log' | 'shingle' | 'thatch' | 'limestone' | 'sand';
/** 2.6: how the engine dresses a box as a building (field3d/room/architecture.ts): the stepped plinth, the cornice, the windows with
 *  their surrounds, the roof with its ridge, merlons on a wall, pilasters, a porch. The box stays the building's mass (and its block
 *  for walking); the dressing is drawn around it, merged into the per-material meshes (no draw a building). */
export interface Dressing {
  style: 'classical' | 'urartian' | 'rus-wood' | 'rus-stone' | 'baroque' | 'tenement' | 'manor' | 'hanseatic' | 'plain';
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
}

/** 2.6: the classical orders and their kin, for columns drawn with a base, a shaft and a capital */
export type Order = 'tuscan' | 'doric' | 'ionic' | 'corinthian' | 'urartian' | 'post';

export interface FabricPart {
  /** 2.6 adds: a column (size: diameter, height, diameter; `order`); a colonnade (size: length along x, height, column diameter;
   *  `count` columns on a stylobate, with an entablature); an arcade (size: length, height, depth; `count` arches on piers); a stair
   *  (size: width, rise, run; `count` steps); a mound — a hill with a smooth crown (size: diameter x, height, diameter z); a wall of
   *  logs or a palisade (size: length, height, thickness; kind 'palisade') */
  kind: 'box' | 'gable' | 'cylinder' | 'cone' | 'dome' | 'pyramid' | 'column' | 'colonnade' | 'arcade' | 'stair' | 'mound' | 'palisade';
  at: [number, number, number];          // centre of the base
  size: [number, number, number];        // width (x), height (y), depth (z); a cylinder: diameter, height, diameter
  turn?: number;                         // degrees about y
  material: Material;
  /** glass and fire give light: a window's pane by the sky, a furnace's mouth by its fire (0..1) */
  glow?: number;
  /** 2.6: a box dressed as a building */
  dress?: Dressing;
  /** 2.6: a colour the surface is washed with, hex (a yellow ochre façade, a red-painted wall); default the material's own */
  tint?: number;
  /** 2.6: a column's or a colonnade's order */
  order?: Order;
  /** 2.6: columns of a colonnade, arches of an arcade, steps of a stair */
  count?: number;
}
export interface Fabric {
  parts: FabricPart[];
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
  | 'blouse-1880s';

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
  /** 2.6: standing in water this deep (metres): the feet go down below the floor of the space */
  depth?: number;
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
  | 'ship' | 'anchor' | 'cannon' | 'jetty' | 'cartwheel' | 'stall';
export interface Scatter {
  kind: Clutter;
  /** [x, z] or [x, z, turn°] or [x, z, turn°, y] (a thing on a terrace or afloat) */
  at: [number, number, number?, number?][];
  /** scale (1 — the thing's own size) */
  scale?: number;
  note: Sourced;
}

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

export interface RoomScene {
  /** '2.5' — the approved schema of the time machine's scenes */
  schemaVersion?: typeof ROOM_SCHEMA_VERSION;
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
  /** what the dates of the scene's own sources are in (Julian in Russia before 1918) */
  calendar: 'julian' | 'gregorian';
  dateLine: string;        // «1748 год, осень» as the screen shows it
  person?: { name: string; life: string };
  lede: Sourced;
  spaces: RoomSpace[];
  fabric: Fabric;
  items: RoomItem[];
  quest: { title: string; steps: [QuestStep, QuestStep, QuestStep]; finale: Sourced };
  eggs: EasterEgg[];
  horizon: Horizon;
  sametime: SameTime[];
  sound: SoundLayer[];
  sources: SourceRecord[];
  /** 2.5: people of the time, at work in the scene */
  people?: Figure[];
  /** 2.5: distant mountains or a skyline at their true bearing */
  skyline?: Skyline[];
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
  /** 2.6: smoke rising from a hearth, a chimney, a fire: [x, y, z] of each mouth */
  smoke?: [number, number, number][];
  /** what the scene does not show and why: the honest edge of the reconstruction */
  gaps: string[];
}

export type { Certainty };

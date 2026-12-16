/* types/sandbox.ts — a scene at 1:1 as a sandbox: the time machine's stops beyond the 1812 cartridge.

   Schema 2.5 (proposal, a module beside the cartridge; the 1812 cartridge and its schemaVersion are untouched). One file of data per
   scene under src/data/eras/timemachine/. The engine (field3d/room) knows no scene by name: it reads a RoomScene.

   The rules of the package hold here as everywhere (CLAUDE.md §8): every line a reader sees rests on a Provenance into the scene's own
   sources; a reconstruction says so (`evidence: 'reconstruction'` and a `basis`); V/S/U stays beside the evidence label; U never
   reaches a release. What a reader does in the sandbox is a state in the page's address (core/sandbox.ts), so a link gives the same
   frame — there is no state a link cannot reach. */

import type { Certainty, Id, Provenance, SourceRecord } from './chronoglobe';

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
  | 'earth' | 'cloth' | 'paper' | 'water' | 'gilt' | 'ice';
export interface FabricPart {
  kind: 'box' | 'gable' | 'cylinder' | 'cone' | 'dome' | 'pyramid';
  at: [number, number, number];          // centre of the base
  size: [number, number, number];        // width (x), height (y), depth (z); a cylinder: diameter, height, diameter
  turn?: number;                         // degrees about y
  material: Material;
  /** glass and fire give light: a window's pane by the sky, a furnace's mouth by its fire (0..1) */
  glow?: number;
}
export interface Fabric {
  parts: FabricPart[];
  measure: Sourced;
  reconstructed: string[];
}

export interface RoomScene {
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
  /** what the scene does not show and why: the honest edge of the reconstruction */
  gaps: string[];
}

export type { Certainty };

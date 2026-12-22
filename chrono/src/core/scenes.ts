/* core/scenes.ts — scenes after paintings: the layer beside the page and what the page asks of it.

   A cartridge's scenes lie beside the page as one file (`field/scenes-<eraId>.json`, written by its generator — for 1812
   tools/gen_scenes_1812.py from data/research/v60/scenes_1812.json); the cartridge itself holds each painting as an archive sheet
   (schema 2.3) and is not changed. The page reads the file once, when the globe first draws its marks, and asks it: which scenes
   fall on this day, which belong to a person (his «главные сцены»), where a scene stands. The engine knows no era by name. */
import { fetchRetry } from './retry';

export interface SceneRef { who: string; work: string; place: string; mark: string; url?: string; record?: string }
export interface SceneGroup {
  kind: 'foot' | 'horse' | 'fallen' | 'gun' | 'smoke' | 'debris' | 'civil';
  n?: number; at: [number, number]; spread?: [number, number]; facing?: number; lift?: number;
  pose?: 'fire' | 'ready' | 'swing' | 'stand' | 'walk' | 'carry' | 'climb' | 'kneel' | 'push'; gait?: 'charge' | 'rear' | 'stand' | 'fall';
  hat?: 'shako' | 'kiver' | 'bearskin' | 'bicorne' | 'helmet' | 'none'; plate?: string; coat?: string; person?: string; plume?: boolean; horses?: number;
  size?: number; height?: number; mix?: ('man' | 'woman' | 'child')[]; note?: string;
  /** what townspeople carry, in turn (a crowd of 1789: pikes, muskets, axes): none — empty hands */
  arms?: ('pike' | 'musket' | 'axe' | 'none')[];
  /** townspeople's dress: the European coat of the sheets of Paris (default), or Moscow's kaftan (the streets' life, field3d/life.ts) */
  dress?: 'european' | 'russian';
  /** the bearing of the spread's first axis (degrees from north; east when none): a line across the view */
  angle?: number;
}
export type Verdict = 'follows' | 'differs' | 'artist' | 'ours';
export interface SceneRecord {
  id: string; title: string; lead: string; date: string; time?: string; place: { name: string; lat: number; lng: number };
  painting: { id: string; title: string; titleOriginal: string; creator: string; date: string; shot: string; institution: string; callNumber: string; itemUrl: string; rights: string; rightsUrl: string; file: string; rightsLabel?: string };
  ground: string | null; groundWanted?: string; groundDate?: string; groundTime?: string; minute?: number;
  anchor?: { lat: number; lng: number; placed: string; feature?: string; street?: string; groundAnchor?: string };
  artist?: { e: number; n: number; eye: number; bearing: number | null; turn?: number; tilt: number; fov: number; placed: string };
  orbit?: { dist: number; pitch: number; at?: [number, number]; bearing?: number };
  /** the painting's eye: the sheet's aspect (width / height), its horizon line (a share of its height from the top) and the
      horizontal field of view the artist's place gives; `artist.fov` and `artist.tilt` are written from them by the generator */
  frame?: { aspect: number; horizon: number; hfov: number; how: string;
    /** where the artist's eye was found from: places of the ground's manifest and their x on the sheet (a share of its width) */
    marks?: { anchor: string; name: string; lat: number; lng: number; x: number }[] };
  groups?: SceneGroup[];
  people: { id: string; name: string; role: string; text: string; refs: SceneRef[] }[];
  claims: { verdict: Verdict; evidence: 'documented' | 'mentioned' | 'reconstruction'; text: string; refs: SceneRef[] }[];
}
export interface SceneFile { scenes: SceneRecord[] }

export const VERDICT: Record<Verdict, string> = { follows: 'Как в документах', differs: 'Расходится', artist: 'Только у художника', ours: 'Наше допущение' };

/** The file of a cartridge's scenes, read once; null where it has none (or the page has no files beside it). */
let asked: Promise<SceneFile | null> | null = null, askedFor = '';
let told: (v: { eraId: string; file: SceneFile | null }) => void = () => undefined;
const read = new Promise<{ eraId: string; file: SceneFile | null }>((r) => { told = r; });
export function loadScenes(textures: string, eraId: string): Promise<SceneFile | null> {
  if (asked && askedFor === eraId) return asked;
  askedFor = eraId;
  /* a file the server says it has not (404) is remembered as none; a read that broke (no connection, a cut file) is not, so the
     next scene asked for tries again */
  const ask: Promise<SceneFile | null> = fetchRetry(`${textures}field/scenes-${eraId}.json`).then((r) => (r.ok ? (r.json() as Promise<SceneFile>) : null))
    .catch(() => { if (asked === ask) asked = null; return null; });
  asked = ask;
  void ask.then((file) => told({ eraId, file }));
  return ask;
}
/** The scenes once the page has read them (after its first frame, or when a scene is opened): the marks on the globe and on the
    line of time and the person's card wait for this and never ask themselves, so the first screen does not carry the file. */
export function scenesRead(eraId: string): Promise<SceneFile | null> { return read.then((r) => (r.eraId === eraId ? r.file : null)); }

/** A person's scenes: where he is in the picture, or leads the men in it, or was in the town that day. */
export function scenesOf(file: SceneFile | null, personId: string): { scene: SceneRecord; role: string }[] {
  return (file?.scenes ?? []).flatMap((s) => s.people.filter((p) => p.id === personId).map((p) => ({ scene: s, role: p.role })));
}

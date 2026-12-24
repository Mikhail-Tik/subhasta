/* core/stories.ts — small stories of a 1:1 scene that go on by themselves (BOARD H-25, schema 2.29 `Figure.part`): people of the scene meet,
   speak and part on the scene's clock. The words, the sources and the ways on foot are the scene's (data/stories); here they are laid on the
   figures: who has a part keeps every doing they had and gets those of the story after them, so nothing told before is lost. Pure functions. */
import type { Beat, Doing, Figure, Part, Pose, RoomScene, Sourced, Swell } from '../types/sandbox';

type Spot = [number, number];
/** A step of a part as it is written: the way, whom or what they turn to, and what they do there: a doing of the story, or one they had (its number, from 0). */
export interface Step { t: number; by?: Spot[]; face?: Spot | string; does?: Doing | number; bare?: true; /** out of the room while it lasts, and where they come in from after it (schema 2.33) */ away?: Spot; /** sits, kneels or stands from here on (schema 2.35) */ low?: Beat['low'] }
export interface Role { steps: Step[]; pose?: Pose; turn?: number; at?: Spot }
export interface Story { id: string; tells: Sourced; round: number; cast: Record<string, Role>; /** what the crowd of the space does with them (schema 2.35) */ all?: Omit<Swell, 'round'>[] }
export interface Tales { stories: Story[]; people?: Figure[] }

const facing = (a: Spot, b: Spot): number => (Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])) * 180) / Math.PI;

/** The scene with its stories: those whom a story adds, and the parts of all. */
export function withStories(scene: RoomScene, tales: Tales | undefined): RoomScene {
  if (!tales) return scene;
  const people = [...(scene.people ?? []), ...(tales.people ?? [])], parts = new Map<string, Figure>(), by = new Map(people.map((f) => [f.id, f]));
  /* where everyone of the story stands at a second of it, once they are there: whom one turns to may have come from elsewhere */
  const spotAt = (s: Story, id: string, t: number): Spot => {
    const f = by.get(id), role = s.cast[id];
    if (!f) throw new Error(`${scene.id}/${s.id}: нет человека ${id}`);
    let at = role?.at ?? f.at;
    for (const b of role?.steps ?? []) if (b.t <= t) at = b.away ?? b.by?.[b.by.length - 1] ?? at;
    return at;
  };
  for (const s of tales.stories) for (const [id, role] of Object.entries(s.cast)) {
    const f = by.get(id);
    if (!f) throw new Error(`${scene.id}/${s.id}: нет человека ${id}`);
    const does = [...(f.does ?? [])], at = role.at ?? f.at;
    const beats = role.steps.map((b, i): Beat => {
      let n: number | undefined;
      if (typeof b.does === 'number') n = b.does; else if (b.does) { n = does.findIndex((d) => d === b.does); if (n < 0) n = does.push(b.does) - 1; }
      const till = role.steps[i + 1]?.t ?? s.round;
      return { t: b.t, ...(b.by ? { by: b.by } : {}), ...(b.face ? { face: typeof b.face === 'string' ? spotAt(s, b.face, (b.t + till) / 2) : b.face } : {}), ...(n === undefined ? {} : { does: n }), ...(b.low ? { low: b.low } : {}), ...(b.bare ? { bare: true as const } : {}), ...(b.away ? { away: b.away } : {}) };
    });
    const part: Part = { story: s.id, tells: s.tells, round: s.round, beats };
    const { path: _path, ...rest } = f;
    /* the hands follow the doings now, not a pose held for the whole hour */
    parts.set(id, { ...rest, at, pose: role.pose ?? (f.pose === 'walk' || f.pose === 'carry' ? f.pose : 'stand'), ...(role.turn === undefined ? {} : { turn: role.turn }), does, part });
  }
  const swells = tales.stories.flatMap((s) => (s.all ?? []).map((a): Swell => ({ ...a, round: s.round })));
  return { ...scene, people: people.map((f) => parts.get(f.id) ?? f), ...(swells.length ? { swells: [...(scene.swells ?? []), ...swells] } : {}) };
}
export const towards = facing;

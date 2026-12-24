/* field3d/room/overheard.ts — what the viewer hears in passing (BOARD H-25): the words a source gives to someone of the scene, shown while they are
   said, to one who stands near and looks that way; and, the first time one comes up to people who are playing out a small story (Figure.part),
   what is going on there. Nothing is said here that is not in the scene's record (`Doing.says`, `Part.tells`). A pure function of the viewer
   and the second, but for what has already been told once in this visit. */
import type { Figure } from '../../types/sandbox';
import { placeAt } from './gait';
import { doingAt } from './heed';
import { likenessOf } from './likeness';

export interface Ear { x: number; z: number; /** the way one looks, a unit vector on the plan */ fx: number; fz: number; space: string; open: ReadonlySet<string> }
export interface Heard { kind: 'words' | 'story'; who: string; text: string; ours: boolean; figure: string }

/** within so many metres, and before the eyes */
const NEAR = 6.5, KEEP = 8, AHEAD = 0.45, TELLS = 9;

/** who speaks, in two or three words: the name of a known person, else what the card opens with */
export const calledAs = (f: Figure): string => likenessOf(f.id)?.name ?? (f.note.text.split(/[,:;(«]|(?<!(?:^|\s)[А-ЯЁ])\.|\s—\s/)[0] ?? '').trim().split(/\s+/).slice(0, 5).join(' ');

export function createOverheard(list: readonly Figure[]): (ear: Ear | null, t: number) => Heard | null {
  const told = new Map<string, number>();
  let last = '';
  return (ear, t) => {
    if (!ear) { last = ''; return null; }
    let best: Heard | null = null, at = Infinity;
    for (const f of list) {
      if (f.space !== ear.space && !ear.open.has(f.space)) continue;
      const p = placeAt(f, t), dx = p.x - ear.x, dz = p.z - ear.z, far = Math.hypot(dx, dz);
      if (far > KEEP || (dx * ear.fx + dz * ear.fz) / Math.max(0.3, far) < AHEAD) continue;
      const story = f.part && f.part.story, since = story ? told.get(story) : undefined, does = doingAt(f, t), words = does?.says;
      const tells = !!story && (since === undefined ? far < NEAR : t - since < TELLS && t >= since);
      if (!tells && !words) continue;
      const key = tells ? `story:${story}` : f.id, held = key === last ? KEEP : NEAR, rank = (key === last ? 0 : far) + (tells ? 0 : 1);
      if (far > held || rank >= at) continue;
      at = rank;
      best = tells ? { kind: 'story', who: 'Рядом', text: f.part!.tells.text, ours: f.part!.tells.evidence === 'reconstruction', figure: f.id } : { kind: 'words', who: calledAs(f), text: words!, ours: false, figure: f.id };
      if (tells) last = key; else last = f.id;
    }
    if (!best) last = '';
    else if (best.kind === 'story') { const s = list.find((f) => f.id === best!.figure)!.part!.story; last = `story:${s}`; if (!told.has(s)) told.set(s, t); }
    else last = best.figure;
    return best;
  };
}

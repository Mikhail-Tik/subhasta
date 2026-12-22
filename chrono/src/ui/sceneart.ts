/* ui/sceneart.ts — which picture of a chapter's list is a scene's own (board A-8). Small and apart from ui/pictures.ts, so the
   first screen can ask it before the viewer of pictures is read. */
import type { MuseumPicture } from '../core/pictures';

/** A scene of the film as the file of pictures names it (tools/wire_pics_1812.py): «neman@1812-06-24T05:00». */
export function sceneIdOf(chapterId: string, date: { start: string; time?: string } | undefined): string | null {
  return date ? `${chapterId}@${date.start}${date.time ? `T${date.time}` : ''}` : null;
}
/** The place in a chapter's list of the picture given to this scene; -1 where the scene has none of its own. */
export function sceneArtIndex(list: readonly MuseumPicture[], sceneId: string | null): number {
  return sceneId ? list.findIndex((p) => p.beat === sceneId) : -1;
}

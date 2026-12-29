import type { RoomScene } from '../../../types/sandbox';

// The scene opts in from its own lazy data module. Stories and occupations copy the
// record, but keep this plan. No new cartridge fields or scene names in the engine.
type Builder=typeof import('./index').confluence;
export const riverPlans = new WeakMap<RoomScene['fabric'],Builder>();

// Only the data module that owns a river imports its builder. The engine
// and unrelated rooms keep this lookup, never the river's code and cast.
export function confluence(scene:RoomScene){
  return riverPlans.get(scene.fabric)?.(scene);
}

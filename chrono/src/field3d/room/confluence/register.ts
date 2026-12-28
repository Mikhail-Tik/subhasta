import type { RoomScene } from '../../../types/sandbox';

// The scene opts in from its own lazy data module. Stories and occupations copy the
// record, but keep this plan. No new cartridge fields or scene names in the engine.
export const riverPlans = new WeakSet<RoomScene['fabric']>();

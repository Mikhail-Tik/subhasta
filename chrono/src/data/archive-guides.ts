import { archive1812 } from './eras/1812/archive-guide';

interface ReadingGroup {
  title: string;
  readings: readonly { sourceId: string; label: string; question: string }[];
}

/** Optional reading guides, like the ground and lesson companions to a cartridge. */
export const ARCHIVE_GUIDES: Readonly<Partial<Record<string, readonly ReadingGroup[]>>> = {
  'war-1812': archive1812,
};

/* Every cartridge the page can play. The engine knows none of them by name: a new era is a folder of JSON by the schema and
   one line here. */
import { era1812 } from './1812';
import type { ReadingInserts } from '../../ui/lesson';
import type { ReadingLesson } from '../../core/lesson';
import { filiComparison } from '../../ui/lesson-comparison';
import { moscowArtwork } from './1812/moscow-artwork';
import septemberReading from './1812/lesson.json';
import grounds1812 from './1812/grounds.generated.json';

export const CARTRIDGES: Readonly<Record<string, unknown>> = { 'war-1812': era1812 };
/** The measured ground of a cartridge's battlefields (relief files and how they were made), beside the cartridge: the schema
 *  of the cartridge itself is not touched until its owner approves the next version. */
export const GROUNDS: Readonly<Record<string, unknown>> = { 'war-1812': grounds1812 };
export const DEFAULT_CARTRIDGE = 'war-1812';

/** Optional guided readings travel with their era, outside the versioned cartridge schema. */
export const LESSONS: Readonly<Record<string, ReadingLesson | undefined>> = { 'war-1812': septemberReading };

export const LESSON_INSERTS: Readonly<Record<string, ReadingInserts | undefined>> = {
  'war-1812': {
    'volkonsky-diary-fili-1-sept': filiComparison,
    'volkonsky-diary-moscow-2-sept': moscowArtwork,
  },
};

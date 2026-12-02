/* Every cartridge the page can play. The engine knows none of them by name: a new era is a folder of JSON by the schema and
   one line here. */
import { era1812 } from './1812';
import grounds1812 from './1812/grounds.generated.json';

export const CARTRIDGES: Readonly<Record<string, unknown>> = { 'war-1812': era1812 };
/** The measured ground of a cartridge's battlefields (relief files and how they were made), beside the cartridge: the schema
 *  of the cartridge itself is not touched until its owner approves the next version. */
export const GROUNDS: Readonly<Record<string, unknown>> = { 'war-1812': grounds1812 };
export const DEFAULT_CARTRIDGE = 'war-1812';

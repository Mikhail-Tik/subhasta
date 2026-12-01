/* Every cartridge the page can play. The engine knows none of them by name: a new era is a folder of JSON by the schema and
   one line here. */
import { era1812 } from './1812';

export const CARTRIDGES: Readonly<Record<string, unknown>> = { 'war-1812': era1812 };
export const DEFAULT_CARTRIDGE = 'war-1812';

/* Every cartridge the page can play. The engine knows none of them by name: a new era is a folder of JSON by the schema and
   one line here. */
import { era1812 } from './1812';
import grounds1812 from './1812/grounds.generated.json';

export const CARTRIDGES: Readonly<Record<string, unknown>> = { 'war-1812': era1812 };
/** The measured ground of a cartridge's battlefields (relief files and how they were made), beside the cartridge: the schema
 *  of the cartridge itself is not touched until its owner approves the next version. */
export const GROUNDS: Readonly<Record<string, unknown>> = { 'war-1812': grounds1812 };
export const DEFAULT_CARTRIDGE = 'war-1812';

/** Ground addresses are independent of the film's calendar. Vite ships only
 * this small directory with the shell. A new location needs a real ground and
 * an entry here, never a separate HTML player or a fictitious film. */
export interface GroundRoute {
  id: string;
  title: string;
  year: number;
  engine: 'field' | 'paris';
  secondary?: boolean;
  /** For multi-year and night-opening records, choose an existing phase. */
  arrival?: { date: string; time: string };
  view?: { landmark: string; bearing: number; pitch: number; distance: number };
  aliases?: string[];
}
export const GROUND_ROUTES: Record<string, GroundRoute[]> = {
  'war-1812': [
    { id: 'bastille-1789', title: 'Париж', year: 1789, engine: 'paris', aliases: ['notre-dame-1789'] },
    { id: 'borodino', title: 'Бородино', year: 1812, engine: 'field',
      arrival: { date: '1812-09-07', time: '0600' } },
    { id: 'smolensk', title: 'Смоленск', year: 1812, engine: 'field' },
    { id: 'moscow', title: 'Москва', year: 1812, engine: 'field',
      view: { landmark: 'kremlin', bearing: 342, pitch: 11, distance: 850 } },
    { id: 'petersburg', title: 'Петербург', year: 1812, engine: 'field',
      arrival: { date: '1812-08-01', time: '1100' },
      view: { landmark: 'winter-palace', bearing: 160, pitch: 16, distance: 590 } },
    { id: 'bastille', title: 'Бастилия · план', year: 1789, engine: 'field', secondary: true },
    { id: 'paris', title: 'Париж', year: 1814, engine: 'field', secondary: true },
  ],
};

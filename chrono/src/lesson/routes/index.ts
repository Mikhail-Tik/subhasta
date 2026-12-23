/* lesson/routes — the routes that come with each cartridge, by its id (data/eras/index.ts CARTRIDGES). A new era adds its file
   and one line here; a cartridge with none shows only the teacher's own routes. */
import type { LessonRoute } from '../route';
import { ROUTES_1917 } from './revolution-1917';
import { ROUTES_1812 } from './war-1812';

export const LESSON_ROUTES: Readonly<Record<string, readonly LessonRoute[]>> = { 'war-1812': ROUTES_1812, 'revolution-1917': ROUTES_1917 };

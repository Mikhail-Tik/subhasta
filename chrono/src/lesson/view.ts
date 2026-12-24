/* lesson/view.ts — the view a stop records, as one short string (U-5, chrono/LESSONS.md §2): where the camera stood when the
   teacher pressed «Записать вид», on whichever place it was — the globe in free flight, a field or a town, a 1:1 scene, the
   Paris pilot. The places read and write their own views (field3d/shared/sight.ts, globe/stage.ts `freeSight`); this file
   only tells the four apart by their first letter and makes a code read from outside safe. Pure: tests/lesson-view.test.ts. */
import { pilotSightCode, pilotSightFrom, roomSightCode, roomSightFrom, sightCode, sightFrom, type GroundSight, type PilotSight, type RoomSight } from '../field3d/shared/sight';

/** The globe's free flight as a stop keeps it: the point under the camera, kilometres, the tilt and the bearing (degrees). */
export interface GlobeView { lat: number; lng: number; km: number; pitch: number; bearing: number }

/** A view of one of the places, read back from its code. */
export type StopView =
  | { on: 'globe'; view: GlobeView }
  | { on: 'ground'; view: GroundSight }
  | { on: 'room'; view: RoomSight }
  | { on: 'pilot'; view: PilotSight };

export const VIEW_MAX = 120;
const fix = (v: number, d: number): number => Number(v.toFixed(d));

export function globeViewCode(v: GlobeView): string {
  return ['g', fix(v.lat, 4), fix(v.lng, 4), fix(v.km, v.km < 100 ? 2 : 0), fix(v.pitch, 1), fix(((v.bearing % 360) + 360) % 360, 1)].join(',');
}
export function viewCode(v: StopView): string {
  switch (v.on) {
    case 'globe': return globeViewCode(v.view);
    case 'ground': return sightCode(v.view);
    case 'room': return roomSightCode(v.view);
    case 'pilot': return pilotSightCode(v.view);
  }
}
/** A view's code read from a route (a link, a file): null for anything that is not one of the four, or out of the world. */
export function readView(code: unknown): StopView | null {
  if (typeof code !== 'string' || code.length > VIEW_MAX || !/^[gowrp],[\w.,-]+$/.test(code)) return null;
  switch (code[0]) {
    case 'g': {
      const v = code.split(',').slice(1).map(Number);
      if (v.length !== 5 || v.some((x) => !Number.isFinite(x))) return null;
      const [lat, lng, km, pitch, bearing] = v as [number, number, number, number, number];
      if (Math.abs(lat) > 90 || Math.abs(lng) > 180 || km <= 0 || km > 40000 || pitch < 0 || pitch > 90) return null;
      return { on: 'globe', view: { lat, lng, km, pitch, bearing: fix(((bearing % 360) + 360) % 360, 1) } };
    }
    case 'o': case 'w': { const s = sightFrom(code); return s ? { on: 'ground', view: s } : null; }
    case 'r': { const s = roomSightFrom(code); return s ? { on: 'room', view: s } : null; }
    case 'p': { const s = pilotSightFrom(code); return s ? { on: 'pilot', view: s } : null; }
  }
  return null;
}
/** The view in words for the teacher's list. */
export function describeView(v: StopView): string {
  switch (v.on) {
    case 'globe': return `вид над глобусом, ${Math.round(v.view.km)} км`;
    case 'ground': return v.view.mode === 'walk' ? 'вид с земли, с места человека' : `вид сверху, ${Math.round(v.view.dist)} м`;
    case 'room': case 'pilot': return 'вид глаза в сцене';
  }
}

/** U-18: whether the eye has left a stop's view — gone into another space, walked or flown off, turned away — so that the band
 *  offers the way back to it. A few steps or a small turn are the class looking about, not leaving. */
export function viewsApart(a: StopView | null, b: StopView | null): boolean {
  if (!a || !b) return false;
  if (a.on !== b.on) return true;
  const turned = (x: number, y: number): boolean => Math.abs(((x - y + 540) % 360) - 180) > 30;
  switch (a.on) {
    case 'globe': {
      const v = a.view, w = (b as typeof a).view, rad = Math.PI / 180;
      const km = 2 * 6371 * Math.asin(Math.sqrt(Math.sin(((w.lat - v.lat) * rad) / 2) ** 2 + Math.cos(v.lat * rad) * Math.cos(w.lat * rad) * Math.sin(((w.lng - v.lng) * rad) / 2) ** 2));
      return km > Math.max(150, v.km * 0.3) || Math.abs(Math.log(w.km / v.km)) > Math.log(1.6) || turned(v.bearing, w.bearing);
    }
    case 'ground': {
      const v = a.view, w = (b as typeof a).view;
      if (v.mode !== w.mode) return true;
      if (v.mode === 'orbit' && w.mode === 'orbit') return Math.hypot(v.x - w.x, v.z - w.z) > Math.max(30, v.dist * 0.25) || Math.abs(Math.log(w.dist / v.dist)) > Math.log(1.5) || turned(v.bearing, w.bearing);
      return Math.hypot(v.x - w.x, v.z - w.z) > 2 || turned(v.bearing, w.bearing);
    }
    case 'room': case 'pilot': {
      const v = a.view, w = (b as typeof a).view;
      return v.space !== w.space || Math.hypot(v.x - w.x, v.y - w.y, v.z - w.z) > 2 || turned(v.bearing, w.bearing);
    }
  }
}

/* ───────── a field's thing in hand (U-7, on F-25) ───────── */

/** A thing of a field or a town as a stop keeps it: its id, whether it is in the hand, whether its action is done. The same short
 *  form as field3d/things.ts `thingCode` («borodino-musket-1808», «…,h», «…,u»), read here so the lesson's part needs no part of
 *  the ground's engine; tests/lesson-view.test.ts holds the two together. */
export interface HandState { id: string; hand: boolean; used: boolean }
export function handCode(s: HandState): string { return [s.id, ...(s.hand ? ['h'] : []), ...(s.used ? ['u'] : [])].join(','); }
export function readHand(code: unknown): HandState | null {
  if (typeof code !== 'string' || code.length > 80) return null;
  const [id, ...flags] = code.split(',');
  if (!id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || flags.length > 2 || flags.some((f) => f !== 'h' && f !== 'u') || new Set(flags).size !== flags.length) return null;
  return { id, hand: flags.includes('h'), used: flags.includes('u') };
}

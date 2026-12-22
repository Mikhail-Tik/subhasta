/* core/frame.ts — one moment of the film.

   sampleFrame(era, t) is a pure function: the same t gives the same frame, whether the film is playing or a hand has dragged the
   timeline there. The camera, the calendar, the sun, the air, every line on the map and the titles are all read from it; nothing
   keeps a state of its own between frames. */
import type { PlaceRef, SynchronyNode } from '../types/chronoglobe';
import { formatDualDay, formatHour, formatMonths, jdnToIso, dayOfYear } from './calendar';
import { type BeatKey, type EraIndex, progressAt, strengthAt } from './era';
import { type Vec3, EARTH_KM, angleBetween, clamp, hexToRgb, lerp, lerpAngle, llToVec, mix3, smoother, smoothstep, slerp, vecToLl } from './math';
import { WHITE, sceneSnow } from './season';

export interface Pose { lat: number; lng: number; distance: number; pitch: number; bearing: number; fov: number }

export interface Air { haze: Vec3; rim: Vec3; exposure: number; tint: Vec3; snow: number; snowLine: number; saturation: number; embers: number }

export interface Frame {
  t: number;
  key: BeatKey;                 // the scene whose titles are on the screen
  chapterIndex: number;
  flight: number;               // 0 while a scene is held, 0–1 through the flight to the next one
  held: number;                 // 0–1 through the time the scene is held; 1 from then on
  quote: SynchronyNode | null;  // the scene's own words on the main stage: an excerpt from the synchrony grid
  titles: number;               // opacity of the scene's titles: they leave before the flight and come back on arrival
  chapterTitles: number;        // the same for the chapter's own title: it only leaves when the flight crosses into another chapter
  pose: Pose;
  day: number;                  // Julian day number, hour as a fraction
  when: string;                 // the calendar in both styles
  hour: string | null;          // only where the source gives the hour and the scene is held
  what: string;
  where: PlaceRef;
  at: { lat: number; lng: number };   // the coordinates under "where": the place's own while its name is up, the camera's in flight
  caption: string;
  sun: { dayOfYear: number; hour: number; lng: number };
  air: Air;
  lines: { id: string; progress: number }[];
  strength: { total: number; main: number } | null;
}

const DEFAULT_FOV = 35;
const NEUTRAL: Air = { haze: [0.72, 0.62, 0.5], rim: [1, 0.8, 0.55], exposure: 1, tint: [0.56, 0.52, 0.42], snow: 0, snowLine: 90, saturation: 1, embers: 0 };
/** the air of deep winter, for a scene whose date and place are under snow while its chapter's mood says nothing of it */
const WINTER: Air = { haze: [0.62, 0.72, 0.84], rim: [0.62, 0.78, 1], exposure: 1, tint: [0.65, 0.7, 0.76], snow: 0, snowLine: 90, saturation: 0.65, embers: 0 };

export function poseOf(key: BeatKey): Pose {
  const c = key.camera;
  return { lat: c.target.lat, lng: c.target.lng, distance: c.distance, pitch: c.pitch, bearing: c.bearing, fov: c.fov ?? DEFAULT_FOV };
}
/** While a scene is held the camera is never quite still: it leans in a little and turns a little. */
function held(p: Pose, s: number): Pose {
  const e = smoothstep(0, 1, s);
  return { ...p, distance: p.distance * (1 - 0.045 * e), bearing: p.bearing + 2.4 * e };
}
/** A flight between two poses: along the great circle, rising in the middle by the length of the hop and looking further down
    from up there, then stooping to the place. */
export function flyPose(a: Pose, b: Pose, e: number): Pose {
  const va = llToVec(a.lat, a.lng), vb = llToVec(b.lat, b.lng);
  const hopKm = angleBetween(va, vb) * EARTH_KM;
  const arc = Math.sin(Math.PI * e);
  const lift = Math.min(2600, hopKm * 0.42 + Math.abs(a.distance - b.distance) * 0.12);
  const target = vecToLl(slerp(va, vb, e));
  return {
    lat: target.lat, lng: target.lng,
    distance: lerp(a.distance, b.distance, e) + lift * arc,
    pitch: lerp(a.pitch, b.pitch, e) - Math.min(14, hopKm / 90) * arc,
    bearing: lerpAngle(a.bearing, b.bearing, e),
    fov: lerp(a.fov, b.fov, e),
  };
}

function airOf(ix: EraIndex, moodId: string): Air {
  const m = ix.moods.get(moodId);
  if (!m) return NEUTRAL;
  return { haze: hexToRgb(m.air.haze), rim: hexToRgb(m.air.rim), exposure: m.air.exposure, tint: hexToRgb(m.ground.tint), snow: m.ground.snow, snowLine: 90, saturation: m.ground.saturation, embers: m.particles.embers };
}
const mixAir = (a: Air, b: Air, e: number): Air => ({
  haze: mix3(a.haze, b.haze, e), rim: mix3(a.rim, b.rim, e), exposure: lerp(a.exposure, b.exposure, e),
  tint: mix3(a.tint, b.tint, e), snow: lerp(a.snow, b.snow, e), snowLine: lerp(a.snowLine, b.snowLine, e), saturation: lerp(a.saturation, b.saturation, e), embers: lerp(a.embers, b.embers, e),
});

/** The air of a scene: its chapter's mood, with the snow — and the ice in the colours — that its own date and place allow. */
function airOfBeat(ix: EraIndex, k: BeatKey): Air {
  const mood = airOf(ix, k.moodId), { target } = k.camera;
  const { line, cover } = sceneSnow(dayOfYear(jdnToIso(Math.floor(k.day))), target.lat, target.lng, mood.snow);
  const says = clamp(mood.snow / WHITE), icy = mood.snow >= 0.3;
  const air = icy ? mixAir(NEUTRAL, mood, clamp(cover / says)) : mixAir(mood, WINTER, 0.75 * clamp(cover - says));
  return { ...air, embers: mood.embers, snow: WHITE * cover, snowLine: line };
}
const airs = new WeakMap<EraIndex, Air[]>();
function airAt(ix: EraIndex, i: number): Air {
  let list = airs.get(ix);
  if (!list) airs.set(ix, (list = ix.beats.map((k) => airOfBeat(ix, k))));
  return list[i]!;
}

function whenOf(day: number, key: BeatKey, exact: boolean, dual: boolean): string {
  const iso = jdnToIso(Math.floor(day));
  if (exact && (key.precision === 'month' || key.precision === 'season' || key.precision === 'year')) return formatMonths(iso, undefined, '', dual);
  return formatDualDay(iso, '', dual);
}

/** The index of the scene that holds t: the last one that has begun. */
export function keyAt(ix: EraIndex, t: number): number {
  const b = ix.beats;
  let i = 0;
  while (i < b.length - 1 && b[i + 1]!.t <= t) i++;
  return i;
}

export function sampleFrame(ix: EraIndex, time: number): Frame {
  const t = clamp(time);
  const i = keyAt(ix, t), a = ix.beats[i]!, b = ix.beats[i + 1] ?? null;
  const end = b ? b.t : 1;
  const takeoff = b ? end - (end - a.t) * a.travel : end;
  const holding = t < takeoff || !b;
  const s = takeoff > a.t ? clamp((t - a.t) / (takeoff - a.t)) : 1;
  const linear = b && !holding ? clamp((t - takeoff) / (end - takeoff)) : 0;
  const e = smoother(linear);

  const from = held(poseOf(a), s);
  const pose = b && !holding ? flyPose(from, poseOf(b), e) : from;

  /* the calendar and the light stand still while a scene is held and run while the camera flies */
  const day = ix.dayOfT(t);
  const hour = b ? lerp(a.hour, b.hour, e) : a.hour;
  const front = b && e >= 0.5 ? b : a;                       // whose titles are up
  const titles = holding ? 1 : e < 0.5 ? 1 - smoothstep(0.02, 0.3, e) : smoothstep(0.7, 0.98, e);
  const sameDay = b !== null && Math.floor(a.day) === Math.floor(b.day);
  const exact = holding || e > 0.92;
  const air = b ? mixAir(airAt(ix, i), airAt(ix, i + 1), e) : airAt(ix, i);
  /* a name on the screen always stands with its own coordinates; between two names the figures run with the camera */
  const place = front.where.coord;
  const at = titles >= 1 ? { lat: place.lat, lng: place.lng } : vecToLl(slerp(llToVec(pose.lat, pose.lng), llToVec(place.lat, place.lng), titles));

  return {
    t, key: front, chapterIndex: front.chapterIndex, flight: linear, held: s, titles,
    quote: front.beat.pullQuoteNodeId ? ix.nodes.get(front.beat.pullQuoteNodeId) ?? null : null,
    chapterTitles: b && !holding && a.chapterIndex !== b.chapterIndex ? titles : 1, pose, day,
    when: whenOf(holding ? a.day : day, front, exact, ix.dual),
    hour: (holding && a.precision === 'hour') || (sameDay && a.precision === 'hour' && b!.precision === 'hour') ? formatHour(hour) : null,
    what: front.what, where: front.where, at, caption: front.beat.caption,
    sun: { dayOfYear: dayOfYear(jdnToIso(Math.floor(day))), hour, lng: pose.lng },
    air,
    lines: ix.tracks.map((k) => ({ id: k.id, progress: progressAt(k, day) })),
    strength: strengthAt(ix, t),
  };
}

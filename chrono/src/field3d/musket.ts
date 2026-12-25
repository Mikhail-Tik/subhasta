/* field3d/musket.ts — a musket of 1812 in the viewer's own hands (board F-39; the author's word of 24 Dec 2026: «…буквально
   брать ружьё и стрелять»): what the weapon is by its records, how it is loaded, when it misses fire, how its ball flies.

   Pure: no scene, no clock, no chance. The view (field3d/view.ts) feeds it the viewer's touches and draws what it says; a pull
   of the trigger is counted, and whether that pull misses fire and where its ball strays is a function of the count alone — the
   same touches give the same shots.

   What stands on a record and what is ours (data/research/v96/musket_1812.json holds the same, with the editions):
   - the ball of 6¼ lines, the bore of 7 lines, the charge of 2⅓ zolotniks (the dragoon musket: 2¼): В. Г. Фёдоров, «Вооружение
     русской армии за XIX столетие» (1911), прилож. № 2, с. 349–350 — checked (V);
   - «le tir est juste jusqu'à 150 m, efficace jusqu'à 200 ou 250 m et très imprécis au-delà», «sujette aux ratés (1 coup sur
     quinze en moyenne)»: Musée de l'Armée, the sheet of the infantry musket of 1777, Inv. M 459 — checked (V). They are said of
     the French musket; for the Russian one of 1808 the cartridge's library has no such figures, and the same are taken — ours;
   - the speed at the muzzle, the drag of a round ball and the scatter in angle are OURS: the scatter is set so that the sheet's
     three words hold (see SPREAD); the speed is an assumption, no record of the package measures it;
   - the motions of loading follow from what the weapon is — a flintlock, loaded by the muzzle with a paper cartridge; the words of
     command of the regulations of 1811 and their count are not given: their page is not checked (an open question on the board). */

/** a line (1⁄10 inch) and a zolotnik, as Fyodorov's tables measure */
export const LINE_MM = 2.54, ZOLOTNIK_G = 4.2658;
const LEAD = 11.34;            // g/cm³
const AIR = 1.225, G = 9.81;   // kg/m³, m/s²

export interface Firearm {
  /** the thing's shape (field3d/room/shapes/field1812.ts) and its record on the weapons shelf */
  shape: string;
  equipmentId: string;
  /** as the card names it */
  name: string;
  /** V: the ball, the bore (mm), the powder of one cartridge (g) */
  ballMm: number;
  boreMm: number;
  chargeG: number;
  /** ours: the speed at the muzzle, m/s */
  speed: number;
  /** in the shape's own frame: the butt plate, the muzzle, and which way is up when the piece is at the shoulder */
  butt: readonly [number, number, number];
  muzzle: readonly [number, number, number];
  up: readonly [number, number, number];
}

/** One shot in fifteen misses fire — the sheet's mean (V, of the French musket of 1777). */
export const MISFIRE = 1 / 15;
/** The scatter of a smooth barrel, radians, one sigma on each axis — OURS, set to the sheet's words: at 150 m half the balls
 *  pass within 0,53 m of the point aimed at (a man is hit more often than not), at 250 m within 0,88 m (one in five or so),
 *  beyond that the shot is a matter of luck. */
export const SPREAD = 0.003;
/** the sheet's own distances, m */
export const SURE = 150, EFFECTIVE = 250;

export const FIREARMS: Readonly<Record<string, Firearm>> = {
  'field-musket': {
    shape: 'field-musket', equipmentId: 'ru-musket-1808', name: 'пехотное ружьё образца 1808 г.',
    ballMm: 6.25 * LINE_MM, boreMm: 7 * LINE_MM, chargeG: (7 / 3) * ZOLOTNIK_G, speed: 420,
    butt: [-0.73, 0.022, 0.07], muzzle: [0.73, 0.022, 0.004], up: [0, 0, -1],
  },
  'field-dragoon-musket': {
    shape: 'field-dragoon-musket', equipmentId: 'ru-dragoon-musket-1809', name: 'драгунское ружьё образца 1809 г.',
    ballMm: 6.25 * LINE_MM, boreMm: 7 * LINE_MM, chargeG: 2.25 * ZOLOTNIK_G, speed: 390,
    butt: [-0.635, 0.022, 0.07], muzzle: [0.635, 0.022, 0.004], up: [0, 0, -1],
  },
};
export const firearmOf = (thing: { shape: string }): Firearm | null => FIREARMS[thing.shape] ?? null;

/** the ball's weight, g: a sphere of lead of the table's diameter (a reckoning from a V figure) */
export const ballGrams = (f: Pick<Firearm, 'ballMm'>): number => (Math.PI / 6) * (f.ballMm / 10) ** 3 * LEAD;

/* ─── loading ─── */

export type StepId = 'half' | 'bite' | 'prime' | 'charge' | 'ram' | 'cock';
export interface Step { id: StepId; label: string; text: string }
/** The motions of loading, in the order the weapon itself sets (a reconstruction; see the head of the file). */
export const STEPS: Readonly<Record<StepId, Step>> = {
  half: { id: 'half', label: 'Курок на первый взвод, открыть полку', text: 'Курок с кремнём отведён на предохранительный взвод. Крышка полки — огниво — откинута.' },
  bite: { id: 'bite', label: 'Достать патрон, скусить', text: 'Патрон — бумажная гильза: в ней отмеренный порох и свинцовая пуля. Верх гильзы скусывают зубами.' },
  prime: { id: 'prime', label: 'Порох на полку, закрыть огниво', text: 'Щепоть пороха — на полку замка: это затравка. Огниво закрыто, чтобы она не просыпалась.' },
  charge: { id: 'charge', label: 'Порох и пулю — в ствол', text: 'Ружьё прикладом к земле. Остальной порох — в дуло, следом пуля в бумаге: бумага служит пыжом.' },
  ram: { id: 'ram', label: 'Прибить шомполом', text: 'Шомпол вынут из ложи; пуля и пыж дожаты до пороха. Шомпол — обратно на место.' },
  cock: { id: 'cock', label: 'Курок на боевой взвод', text: 'Курок взведён до конца. Теперь спуск ударит кремнём по огниву, и искра упадёт на полку.' },
};
/** a fresh load; and what is done after a miss — the charge is still in the barrel, only the priming is made anew */
export const LOAD: readonly StepId[] = ['half', 'bite', 'prime', 'charge', 'ram', 'cock'];
export const REPRIME: readonly StepId[] = ['half', 'prime', 'cock'];
export const STEPS_BASIS = 'Приёмы показаны по устройству ружья: кремнёвый замок, заряжание с дула, бумажный патрон. Слова команд и счёт темпов устава 1811 года не приводятся — их страница не сверена.';

export interface Gun {
  /** the motions of this load and how many of them are done */
  queue: readonly StepId[];
  done: number;
  /** how many times the trigger was pulled on a loaded piece, and how many of those went off */
  pulls: number;
  shots: number;
}
export const freshGun = (): Gun => ({ queue: LOAD, done: 0, pulls: 0, shots: 0 });
export const loaded = (g: Gun): boolean => g.done >= g.queue.length;
/** the motion to make now; null when the piece is loaded and cocked */
export const stepNow = (g: Gun): Step | null => (loaded(g) ? null : STEPS[g.queue[g.done]!]);
/** the motion just made; null before the first */
export const stepDone = (g: Gun): Step | null => (g.done > 0 ? STEPS[g.queue[g.done - 1]!] : null);
/** one motion more */
export const doStep = (g: Gun): Gun => (loaded(g) ? g : { ...g, done: g.done + 1 });

/* a number in 0…1 from a name and a count: the same pull, the same luck */
function luck(name: string, n: number, salt: number): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < name.length; i++) { h ^= name.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= n + 0x9e3779b9 + (h << 6) + (h >>> 2); h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** does pull № `n` of this piece miss fire */
export const missesFire = (name: string, n: number): boolean => luck(name, n, 1) < MISFIRE;
/** how far the ball of pull № `n` strays from the line of the barrel: to the right and up, radians (two bell curves) */
export function stray(name: string, n: number): { right: number; up: number } {
  const r = Math.sqrt(-2 * Math.log(Math.max(1e-9, luck(name, n, 2)))), a = 2 * Math.PI * luck(name, n, 3);
  return { right: SPREAD * r * Math.cos(a), up: SPREAD * r * Math.sin(a) };
}

export interface Pull { gun: Gun; fired: boolean; misfire: boolean; n: number }
/** The trigger is pulled. Unloaded — nothing; a miss — the charge stays, the priming is to be made anew; a shot — the piece is
 *  empty and is loaded from the first motion. */
export function pull(g: Gun, name: string): Pull {
  if (!loaded(g)) return { gun: g, fired: false, misfire: false, n: g.pulls };
  const n = g.pulls + 1;
  if (missesFire(name, n)) return { gun: { ...g, queue: REPRIME, done: 0, pulls: n }, fired: false, misfire: true, n };
  return { gun: { queue: LOAD, done: 0, pulls: n, shots: g.shots + 1 }, fired: true, misfire: false, n };
}

/* ─── the ball's flight ─── */

export interface V3 { x: number; y: number; z: number }
export interface Flight {
  /** where it came to earth (or where it was lost sight of), how far from the muzzle over the ground, how long it flew, how
   *  fast it still went */
  at: V3;
  metres: number;
  seconds: number;
  speed: number;
  /** true: it struck the ground; false: it was still in the air at the end of the reckoning */
  struck: boolean;
  /** true: something stood in its way (`meets`) and it went no farther — `at` is where */
  met?: boolean;
}
/** the drag of a round ball: about 0,47 well under the speed of sound, about 0,95 over it (ours, a textbook sphere) */
const drag = (v: number): number => { const m = v / 340; return m <= 0.7 ? 0.47 : m >= 1.2 ? 0.95 : 0.47 + ((m - 0.7) / 0.5) * 0.48; };

/** The ball's way from the muzzle along `dir` (a unit vector) at the piece's speed, in still air, down to the land (`ground`
 *  gives its height at a place): gravity and the drag of a round ball, stepped 240 times a second. */
export function flight(f: Firearm, from: V3, dir: V3, ground: (x: number, z: number) => number, far = 1500, meets?: (a: V3, b: V3) => V3 | null): Flight {
  const m = ballGrams(f) / 1000, area = Math.PI * (f.ballMm / 2000) ** 2, h = 1 / 240;
  let x = from.x, y = from.y, z = from.z, vx = dir.x * f.speed, vy = dir.y * f.speed, vz = dir.z * f.speed, t = 0;
  for (; t < 14; t += h) {
    const v = Math.hypot(vx, vy, vz), k = (0.5 * AIR * drag(v) * area * v) / m;
    vx -= k * vx * h; vy -= (k * vy + G) * h; vz -= k * vz * h;
    const nx = x + vx * h, ny = y + vy * h, nz = z + vz * h, land = ground(nx, nz);
    /* what stands in the way of this step (F-40: a man of the ranks) stops the ball where it stands */
    const stop = meets?.({ x, y, z }, { x: nx, y: ny, z: nz });
    if (stop) return { at: stop, metres: Math.hypot(stop.x - from.x, stop.z - from.z), seconds: t + h, speed: Math.hypot(vx, vy, vz), struck: false, met: true };
    if (ny <= land) {
      /* the step that crosses the land: the point where it does */
      const above = y - ground(x, z), s = above <= 0 ? 0 : above / Math.max(1e-6, above + (land - ny));
      x += (nx - x) * s; z += (nz - z) * s; y = ground(x, z);
      return { at: { x, y, z }, metres: Math.hypot(x - from.x, z - from.z), seconds: t + h * s, speed: Math.hypot(vx, vy, vz), struck: true };
    }
    x = nx; y = ny; z = nz;
    if (Math.hypot(x - from.x, z - from.z) > far) break;
  }
  return { at: { x, y, z }, metres: Math.hypot(x - from.x, z - from.z), seconds: t, speed: Math.hypot(vx, vy, vz), struck: false };
}

/** Where the line of the barrel itself meets the land (the point aimed at); null when it meets none within `far`. */
export function lineMeets(from: V3, dir: V3, ground: (x: number, z: number) => number, far = 1500): V3 | null {
  const over = (s: number): number => from.y + dir.y * s - ground(from.x + dir.x * s, from.z + dir.z * s);
  let a = 0;
  for (let s = 2; s <= far; s += 2) {
    if (over(s) <= 0) {
      let b = s;
      for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (over(m) <= 0) b = m; else a = m; }
      return { x: from.x + dir.x * b, y: ground(from.x + dir.x * b, from.z + dir.z * b), z: from.z + dir.z * b };
    }
    a = s;
  }
  return null;
}

/** How far below the line of the barrel the ball has fallen at `metres` over level ground, m (a help for the card: where to
 *  aim). */
export function dropAt(f: Firearm, metres: number): number {
  const m = ballGrams(f) / 1000, area = Math.PI * (f.ballMm / 2000) ** 2, h = 1 / 240;
  let x = 0, y = 0, vx = f.speed, vy = 0;
  while (x < metres && vx > 1) {
    const v = Math.hypot(vx, vy), k = (0.5 * AIR * drag(v) * area * v) / m;
    vx -= k * vx * h; vy -= (k * vy + G) * h; x += vx * h; y += vy * h;
  }
  return -y;
}

/** The barrel's line turned by the ball's stray: `dir` a unit vector, `right` and `up` the eye's own. */
export function strayed(dir: V3, right: V3, up: V3, s: { right: number; up: number }): V3 {
  const x = dir.x + right.x * s.right + up.x * s.up, y = dir.y + right.y * s.right + up.y * s.up, z = dir.z + right.z * s.right + up.z * s.up, n = Math.hypot(x, y, z);
  return { x: x / n, y: y / n, z: z / n };
}

const ru = (n: number, d = 0): string => n.toFixed(d).replace('.', ',');
/** What is said after a shot: how far the ball went and how it lay to the point aimed at. `from` — the muzzle; `aim` — where
 *  the line of the barrel itself met the land (null: it met none in reach — the piece was laid over the horizon). */
export function shotLine(fl: Flight, from: V3, aim: V3 | null): string {
  if (!fl.struck) return `Выстрел. Пуля ушла за ${ru(Math.round(fl.metres / 10) * 10)} м и потерялась из виду.`;
  const head = `Выстрел. Пуля легла в ${ru(Math.round(fl.metres))} м`;
  if (!aim) return `${head}.`;
  const ax = aim.x - from.x, az = aim.z - from.z, d = Math.hypot(ax, az);
  if (d < 1) return `${head}.`;
  const fx = ax / d, fz = az / d, dx = fl.at.x - aim.x, dz = fl.at.z - aim.z;
  const along = dx * fx + dz * fz, side = dx * -fz + dz * fx;
  const parts: string[] = [];
  if (Math.abs(along) >= 1) parts.push(`на ${ru(Math.round(Math.abs(along)))} м ${along < 0 ? 'ближе' : 'дальше'} точки прицела`);
  if (Math.abs(side) >= 0.3) parts.push(`на ${ru(Math.abs(side), 1)} м ${side > 0 ? 'правее' : 'левее'}`);
  return parts.length ? `${head}: ${parts.join(', ')}.` : `${head} — в точку прицела.`;
}
/** What is said after a miss of fire. */
export const MISFIRE_LINE = 'Осечка: искра не зажгла затравку. Заряд остался в стволе — курок на первый взвод и новая затравка.';
/** What the card says of the weapon's reach, from the sheet's own words and the fall of the ball. */
export function reachLine(f: Firearm): string {
  return `Точный огонь — до ${SURE} м, действительный — до ${EFFECTIVE} м; дальше пуля ложится как придётся. На ${SURE} м она падает на ${ru(dropAt(f, SURE), 1)} м ниже линии ствола: цельтесь выше.`;
}

/** What of all this stands on a checked page (the card's «Источник» shows it), and what is ours. */
export const GUN_PROVENANCE = [{
  sourceId: 'mus-e-de-l-arm-e-paris-0b5a51',
  citationDetail: 'Inv. M 459; «le tir est juste jusqu\'à 150 m, efficace jusqu\'à 200 ou 250 m et très imprécis au-delà»; «sujette aux ratés (1 coup sur quinze en moyenne)»',
  certainty: 'V',
}] as const;
export const GUN_BASIS = 'Дальности огня и осечка раз на пятнадцать выстрелов — по листу Музея армии (Париж) о французском ружье образца 1777 года; для русского ружья те же цифры приняты редакцией. Скорость пули у дула и рассеивание — допущение редакции: источники пакета их не измеряют.';

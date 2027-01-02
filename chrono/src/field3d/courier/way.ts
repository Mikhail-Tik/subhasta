// Distances are stage metres. The printed sources describe the order of
// places, not the line of the road. No geographical precision is implied.
import { asideOf, trunkOf } from '../shared/woods';

export type Turn = {
  site: { x: number; side: number; reach: number };
  lure: string;
  person: { id: string; work: string; first: string; late: string; returning: string };
  action: string;
  find: { name: string; source: string };
  memory: { after: number; onReturn: string };
  basis: 'reconstruction';
};
export const lookout: Turn = {
  site: { x: 133, side: 28, reach: 4.25 },
  lure: 'Струя дыма и отблеск на оправе над примятой травой',
  person: { id: 'field-watch-g7', work: 'Греет руки у огня',
    first: 'Отсюда видна дорога. Взгляни.', late: 'Наши уже за низиной. Видишь, кто остался?',
    returning: 'Оставь трубу здесь. Я ещё посмотрю.' },
  action: 'Поднять трубу',
  find: { name: 'Зрительная труба', source: '«при помощи зрительной трубки» · Михайловский-Данилевский, ч. 2, 1840, с. 268' },
  memory: { after: 55, onReturn: 'За дымом ещё видны всадники прикрытия.' },
  basis: 'reconstruction',
};
export const town = 1040, bridge = 463, span = 8, deckHeight = -5.722;
export const bearing = -Math.atan2(1, .19);
export const centre = (x: number) => -16.28 - .19 * x;
export const roadOffset = (x: number, z: number) => z - centre(x);
export function ease(a: number, b: number, x: number) {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
const mound = (x: number, r: number) => Math.exp(-(x * x) / (r * r));
export const spur = (x: number) => 2 + 24.15 * ease(67, 132, x) * (1 - ease(138, 203, x));
export const topZ = centre(lookout.site.x) + lookout.site.side;
export const fork = (x: number) => -2.6 - Math.max(0, 965 - x) * .48;
export const stream = (x: number, side: number) => x - bridge - .16 * side - .009 * side * Math.sin(side * .27)
  - ease(6,26,Math.abs(side))*(2.37*Math.sin(side*.17)+.61*Math.sin(side*.76));
export const onDeck = (x: number, d: number) => Math.abs(x - bridge) <= span && d > -6.45 && d < 4.52;
export function footing(x: number, z: number) {
  const d = roadOffset(x, z);
  if (onDeck(x, d)) return 'wood';
  if ((x>589 && x<665 && Math.abs(d-yard(x))<1.31) || Math.abs(d + 1) < 4.86 || (x > 65 && x < 203 && Math.abs(d - spur(x)) < 1.45) ||
      (x > 855 && Math.abs(d - fork(x)) < 3.1)) return 'mud';
  return 'grass';
}
export function grade(x: number) {
  const low = -2.55 + 2.62 * Math.sin(x * .021 - .24) - 1.21 * Math.sin(x * .055)
    + 4.3 * Math.sin(.0093 * x - 1.04) + 4.4 * ease(722, 831, x);
  const valley = ease(365, 455, x) * (1 - ease(471, 550, x));
  return low * (1 - valley) - 5.75 * valley - 12.6 * ease(941, 1037, x);
}
export function relief(x: number, z: number) {
  const d = roadOffset(x, z), v = ease(4, 37, Math.abs(d + 1));
  const peak = 9.8 * mound(x - 133, 35) * mound(d - 29, 21);
  const clearing = mound(x - 132, 97) * mound(d - 18, 37);
  let slope = (1 - clearing) * (3.7 * Math.sin(z * .037 + x * .047)
    + 1.86 * Math.sin(z * .105 - x * .037) + 6.1 * Math.sin(.0141 * x - .025 * z));
  slope += 11 * ease(60, 191, Math.abs(d)) + .36 * Math.sin(d * .32 + x * .11);
  slope *= 1 - .87 * ease(956, 1025, x);
  const crown = .092 * ease(5.6, 2, Math.abs(d + .95));
  const cut = 1.27 * (1 - ease(3, 10, Math.abs(stream(x, d))));
  const bank = 1 - ease(15, 52, Math.abs(x - bridge));
  slope+=ease(9,24,Math.abs(d))*mound(x-131,75)*(.55*Math.cos(x*.37+.16*z)+.33*Math.cos(x*.47-z*.4));
  const ground=grade(x) + (slope * v + peak * ease(2, 13, d)) * (1 - bank) + crown * (1 - bank) - cut
    + .03 * Math.sin(2.35 * d + .74 * x) * (1 - bank) * ease(4, 8, Math.abs(d + .82));
  // Carry the road up to both ends of the planking. The cut follows the
  // river at an angle, but the last step before a board must be flush
  // across its full width, for both the foot contacts and the saddle.
  const end = Math.abs(x - bridge) - span;
  if (end > -2.7 && end < 4 && Math.abs(d+.97)<7) {
    const bankSeat=ease(4,0,end)*ease(-2.7,-.72,end)*ease(7,5.55,Math.abs(d+.97));
    const below = .024 * ease(0,-.72,end);
    return ground + (deckHeight - below - ground)*bankSeat;
  }
  if(x<612||x>670||d<4)return ground;
  const flat=ease(4,12,d)*(1-ease(27,35,d))*ease(615,632,x)*(1-ease(644,670,x));
  return ground+flat*(grade(638)+.23-ground);
}
export function hillDistance(x: number, z: number) {
  return Math.hypot(x - lookout.site.x, z - topZ);
}
// The same trunks bend the walking files in the drawing and collision
// solver. L-100 supplies stem widths, the lead-in and the return distance.
export const roadside = [211, 303, 405, 585, 621, 762, 808, 912].map((x, i) =>
  ({x, z: centre(x) - 3.96, h: 9 + i % 3, species: 2.42, w: 2.35, r: trunkOf(9 + i % 3, 2.42)}));
export function fileBend(x: number, side: number) {
  // The march follows the far verge leaving camp. Split the ranks at
  // the birches and reunite them before the first bend. The horse is on
  // the other shoulder, about two metres to the right of the cart.
  if (x < 143) {
    const span = ease(3.5, 12.5, x) * (1 - ease(103, 143, x));
    const verge = 8.91 - .66 * ease(16, 27, x) - .74 * ease(29, 48, x);
    const guns = ease(63, 73, x) * (1 - ease(85, 103, x));
    const shift = side < -2.7 ? verge + 5.87 * guns
      : verge - 3.04 * ease(66, 76, x) * (1 - ease(81, 103, x));
    return -span * shift;
  }
  if (x < 203 || x > 920) return 0;
  for (const t of roadside) if (Math.abs(x - t.x) < 5)
    return asideOf(t.r, false, side + 3.96, x - t.x);
  return 0;
}
export function limits(x: number, z: number) {
  const d = roadOffset(x, z);
  if (x > town || x < -137 || Math.abs(d) > 149 - 94 * ease(15, 96, x)) return false;
  if (Math.abs(stream(x, d)) < 5.7 && (d < -5.67 || d > 3.82)) return false;
  return true;
}
export const daylight = (seconds: number) => ease(6, 282, seconds);

// Wheel marks pass the yard on the right and rejoin before the fence.
// No names for the houses or the water source survive in the accounts.
export const well: Turn = {
  site: {x: 638, side: 11.4, reach: 4.35},
  lure: 'Деревянный ворот, вода в корыте, примятая трава у двора',
  person: {id: 'yard-at-dawn', work: 'Связывает пожитки',
    first: 'Ведро оставь, я зачерпну.', late: 'К вечеру уйду. В лес, к своим.',
    returning: 'Допил? Дай и мне ведро.'},
  action: 'Зачерпнуть',
  find: {name: 'Клёпаное ведро', source: '«Большая часть крестьян разбежалась по лесам» · Михайловский-Данилевский, ч. 2, с. 269'},
  memory: {after: 28, onReturn: 'Колодец и эта встреча — реконструкция.'},
  basis: 'reconstruction',
};
export const wellZ = centre(well.site.x)+well.site.side;
export const yard = (x: number) => 2.03+9.37*ease(589,637,x)*(1-ease(640,664,x));
export const yardDistance = (x: number, z: number) => Math.hypot(x-well.site.x,z-wellZ);

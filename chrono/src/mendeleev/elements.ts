import type { Known } from './order';

/* The fourteen of the dream and the rest of the cards. In the dream a portion of each solid is one size, twelve cubic centimetres (GRAMS in
   hours.ts), so the blow tells its density; the number in chalk is its atomic weight. `volume` is another thing, the gram-atom's own size in
   cubic centimetres, today's weight over the density (data/research/mendeleev/veshchestva.json; Mendeleev's own volumes of 23 August 1869 lie close). */
export interface Element extends Known { name: string; volume: number | null; /** by what it is known, one short line */ does: string }
const e = (sign: string, name: string, weight: number, atomicity: Known['atomicity'], hydride: boolean, volume: number | null, does: string): Element =>
  ({ sign, name, weight, atomicity, hydride, volume, does });

export const FIRST: readonly Element[] = [
  e('Li', 'Литий', 7, 1, false, 13.0, 'плавает и ровно шипит на воде'),
  e('Be', 'Бериллий', 9.4, 2, false, 4.87, 'порошок вспыхивает, остаётся белая земля'),
  e('B', 'Бор', 11, 3, false, 4.62, 'бурый порошок, водой не меняется'),
  e('C', 'Углерод', 12, 4, true, 5.46, 'тлеет и уходит невидимым газом'),
  e('N', 'Азот', 14, 3, true, null, 'гасит огонь'),
  e('O', 'Кислород', 16, 2, true, null, 'тлеющая лучинка вспыхивает'),
  e('F', 'Фтор', 19, 1, true, null, 'его ещё никто не видел: от него мутнеет стекло'),
  e('Na', 'Натрий', 23, 1, false, 23.7, 'бегает по воде шариком и шипит'),
  e('Mg', 'Магний', 24, 2, false, 14.0, 'горит белым, остаётся белая земля'),
  e('Al', 'Алюминий', 27.4, 3, false, 10.0, 'лёгкий, белый, не тускнеет'),
  e('Si', 'Кремний', 28, 4, true, 12.06, 'раскалился и остыл прежним'),
  e('P', 'Фосфор', 31, 3, true, 17.0, 'светится в темноте'),
  e('S', 'Сера', 32, 2, true, 15.5, 'горит синим огнём'),
  e('Cl', 'Хлор', 35.5, 1, true, null, 'жёлто-зелёный, стелется по земле'),
];
/** what lies on the desk besides: the four after zinc, and the pair of the second round */
export const LATER: readonly Element[] = [
  e('Zn', 'Цинк', 65.2, 2, false, null, ''),
  e('As', 'Мышьяк', 75, 3, true, null, 'берёт водород, как фосфор'),
  e('Se', 'Селен', 79.4, 2, true, null, ''),
  e('Br', 'Бром', 80, 1, true, null, ''),
];
export const PAIR: readonly Element[] = [e('Te', 'Теллур', 128, 2, true, null, ''), e('I', 'Иод', 127, 1, true, null, '')];

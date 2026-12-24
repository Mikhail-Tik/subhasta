/* Петербург, Петергофское шоссе перед Нарвскими воротами, воскресенье 9 (22) января 1905 года, около половины двенадцатого:
   шествие рабочих Нарвского отдела гапоновского «Собрания» — путиловцы с жёнами и детьми — идёт к Зимнему дворцу с иконами,
   хоругвями, портретами царя и петицией. У ворот поперёк мостика стоит цепь солдат. Сцена — о минутах до залпа: кто шёл, что
   несли, что было написано в петиции, кто что видел. Стрельбы и раненых в сцене нет: итог — словами, с числами по источникам и
   их расхождением (квест, «Вектор», gaps). Рамка — Первая российская революция 1905—1907 гг.; факты, без оценок; даты в двух стилях.

   Источники, прочитанные 23 декабря 2026 года по снимкам и распознанному тексту страниц archive.org (отметка V — слова прочитаны
   на странице первоисточника; S — научная литература или очерк по чужим свидетельствам):
   брошюра «Кровавое воскресенье в Петербурге 9/22 января 1905 г.» (Берлин, 1905) — текст петиции (с. 6—12), письмо Гапона царю
   (с. 12—13), рассказ безымянного очевидца у Нарвских ворот (с. 16—18; с. 17 сверена по снимку); «Записки Георгия Гапона» (М., 1918),
   с. 32, 69—72, 86 (с. 71 сверена по снимку); Л. Я. Гуревич, «Народное движение в Петербурге 9-го января 1905 г.» (Берлин, 1906),
   с. 39—40, 49, 58—63 (с. 60 сверена по снимку; S); дневник Николая II (М., 1991), с. 202, 208—209, 239; С. Ю. Витте,
   «Воспоминания», т. 1 (Пг., 1923), с. 280—282; сборник «Путиловец в трёх революциях» (сост. С. Б. Окунь, 1933) — записка
   директора департамента полиции от 13 января 1905 г. (с. 69—71), сообщение «Искры» № 84 (с. 74), список убитых, поданный царю
   29 января 1905 г. (с. 75—78; с. 75 сверена по снимку), правила внутреннего распорядка Путиловского завода 1908 г. (с. 165,
   сверена по снимку); Л. Д. Троцкий, «1905» (М., 1922), с. 76 (S: его не было в Петербурге); путеводитель К. Бедекера по России
   (1914), с. 129, 183; В. В. Кавторин, «Первый шаг к катастрофе. 9 января 1905 года» (Л., 1992), с. 374, 377 (S).

   Шоссе, дома, мостик и цвет ворот — реконструкция (fabric.reconstructed, gaps): ни плана этого места на 1905 год, ни его снимка в
   прочитанном нет. Названные люди (Гапон, его телохранители, помощник пристава Жолткевич) в сцене не изображены: лиц названных
   людей сцена не рисует, их облик — потом из полосы «Портреты». */

import type { Doing, FabricPart, Figure, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';
import { OTDEL_CLUTTER, OTDEL_DOOR, OTDEL_FABRIC, OTDEL_HOUSE, OTDEL_ITEMS, OTDEL_PEOPLE, OTDEL_SPACE } from './narva-otdel-1905';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the ground: x east, z south, y up; −z points along the march, to the gate (true bearing about 20°, `north`) ————
   The Peterhof highway runs down the middle (RW wide), the trodden snow of its sides to the house fronts (FW). Across it, in front of
   the gate, the frozen stream under a little bridge (z SN…SS); the gate stands beyond it (z GN…GS). */
const RW = 12, FW = 22;                                 // half-width of the roadway; the house fronts
const SN = -52.5, SS = -43.5;                           // the stream's banks
const GN = -66, GS = -58;                               // the gate's back and front faces
const PX = 4.6, PW = 9;                                 // the arch's half-span; a pylon's width
const OCHRE = 0xcfa456, STRAW = 0xd9bf86, PALE = 0xdcd0b4, GREY = 0xb7ad9c, ROSE = 0xc4977c, BRICK = 0x9a5440;
const GATE = 0xd8cdb2, GATE_DARK = 0xb9ad92;

const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, material: FabricPart['material'], extra: Partial<FabricPart> = {}): FabricPart =>
  ({ kind: 'box', at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], size: [x1 - x0, y1 - y0, z1 - z0], material, ...extra });
/** a house along the highway: a box dressed with storeys of windows, a cornice and an iron roof (its long side along z) */
const house = (x0: number, x1: number, z0: number, z1: number, h: number, floors: number, tint: number, style: 'tenement' | 'plain' | 'rus-wood' = 'tenement', material: FabricPart['material'] = 'plaster'): FabricPart =>
  ({ kind: 'box', at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], size: [x1 - x0, h, z1 - z0], material, tint, turn: 0,
    dress: { style, floors, bays: Math.max(3, Math.round((Math.max(x1 - x0, z1 - z0)) / 3.4)), roof: style === 'rus-wood' ? 'gable' : 'hip', roofMaterial: style === 'rus-wood' ? 'shingle' : 'iron', plinth: 0.5 } });
/* a cab's sledge at the kerb, its horse in the shafts (the horse is among the streets' things): two runners turned up in front, a low body
   with a seat and its rug, the shafts rising to the horse's shoulders and the bow over its withers. A slope and a curve are laid of
   short pieces: a part of the fabric turns only about the upright */
const SLED = { x: 14.6, z: 17.8 };
function sledge(x: number, horse: number): FabricPart[] {
  const z = horse + 2.95, DARK = { tint: 0x6e4a34 }, OAK = { tint: 0xa07a50 }, out: FabricPart[] = [];
  const bit = (cx: number, cy: number, cz: number, w: number, h: number, d: number, extra: Partial<FabricPart>): void => { out.push(box(cx - w / 2, cx + w / 2, cy - h / 2, cy + h / 2, cz - d / 2, cz + d / 2, 'timber', extra)); };
  for (const s of [-1, 1]) {
    bit(x + s * 0.36, 0.03, z + 0.05, 0.05, 0.06, 1.9, DARK);
    for (let i = 0; i <= 14; i++) { const a = (i / 14) * 1.75; bit(x + s * 0.36, 0.03 + 0.26 * (1 - Math.cos(a)), z - 0.9 - 0.3 * Math.sin(a), 0.05, 0.065, 0.075, DARK); }
    for (const d of [-0.7, 0, 0.7]) bit(x + s * 0.36, 0.18, z + d, 0.05, 0.28, 0.06, DARK);
    bit(x + s * 0.36, 0.33, z - 0.12, 0.05, 0.05, 2.1, DARK);
    bit(x + s * 0.43, 0.5, z + 0.45, 0.035, 0.3, 1.1, DARK);
    /* the shaft, from the runner's head to the shoulder */
    for (let i = 0; i <= 64; i++) { const k = i / 64; bit(x + s * (0.38 + 0.05 * k), 0.36 + 0.66 * k, z - 1.1 - 2.55 * k, 0.045, 0.055, 0.05, OAK); }
  }
  /* the bow: each piece as large as the step it covers, so the curve has no gaps */
  const bow = (i: number): [number, number] => { const a = (i / 48) * Math.PI; return [-0.43 * Math.cos(a), 1.0 + 0.82 * Math.sin(a) ** 0.72]; };
  for (let i = 0; i < 48; i++) { const [x0, y0] = bow(i), [x1, y1] = bow(i + 1); bit(x + (x0 + x1) / 2, (y0 + y1) / 2, horse - 0.7, Math.abs(x1 - x0) + 0.045, Math.abs(y1 - y0) + 0.045, 0.05, { tint: 0x9a3a2a }); }
  bit(x, 0.37, z - 0.05, 0.84, 0.035, 2.0, DARK);
  bit(x, 0.66, z + 1.0, 0.86, 0.6, 0.04, DARK);
  bit(x, 0.55, z - 0.95, 0.78, 0.38, 0.035, DARK);
  bit(x, 0.52, z - 0.55, 0.74, 0.28, 0.3, DARK);
  out.push(box(x - 0.4, x + 0.4, 0.38, 0.62, z + 0.5, z + 0.97, 'cloth', { tint: 0x6a2a3a }), box(x - 0.42, x + 0.42, 0.62, 0.66, z + 0.18, z + 0.62, 'cloth', { tint: 0x2e241c }), box(x - 0.42, x + 0.42, 0.39, 0.64, z + 0.16, z + 0.2, 'cloth', { tint: 0x2e241c }));
  return out;
}

/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;

/** the Narva triumphal gate (reconstruction of its mass after Baedeker's description, p. 129): two pylons, the arch between them,
 *  free-standing paired columns before and behind each pylon, the entablature, the attic, the chariot of Glory with six horses on it
 *  (the horses are clutter), warriors between the columns and genii on the attic (sculpture) */
function gate(): FabricPart[] {
  const out: FabricPart[] = [];
  const H = 16.5, E = 18.6, A = 23.2;                    // the columns' entablature foot, its top, the attic's top
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -PX - PW : PX, x1 = s < 0 ? -PX : PX + PW;
    out.push(box(x0, x1, 0, H, GN, GS, 'plaster', { tint: GATE }));
    out.push(box(x0 - 0.15, x1 + 0.15, 0, 1.2, GN - 0.15, GS + 0.15, 'stone', { tint: 0x8d877c }));
    /* the pedestals and the paired columns before (z > GS) and behind (z < GN) the pylon */
    for (const z of [GS + 1.3, GN - 1.3]) for (const cx of [s * (PX + 1.4), s * (PX + PW - 1.4)]) {
      out.push(box(cx - 1.0, cx + 1.0, 0, 3.2, z - 1.0, z + 1.0, 'stone', { tint: GATE_DARK }));
      out.push({ kind: 'column', at: [cx, 3.2, z], size: [1.25, H - 3.2, 1.25], material: 'plaster', tint: GATE, order: 'corinthian' });
    }
    /* the pedestals of the warriors between the columns */
    for (const [z0, z1] of [[GS, GS + 1.75], [GN - 1.75, GN]] as const) out.push(box(s * (PX + PW / 2) - 0.95, s * (PX + PW / 2) + 0.95, 0, 4.6, z0, z1, 'stone', { tint: GATE_DARK }));
    /* the entablature breaking forward over the columns */
    for (const z of [GS + 1.3, GN - 1.3]) out.push(box(x0 - 0.3, x1 + 0.3, H, E, z - 1.1, z + 1.1, 'plaster', { tint: GATE_DARK }));
  }
  /* the arch over the passage: the spandrel block with its keystone, the vault's soffit */
  out.push(box(-PX, PX, 12.6, H, GN, GS, 'plaster', { tint: GATE }));
  out.push(box(-0.7, 0.7, 11.8, 13.4, GS - 0.05, GS + 0.25, 'plaster', { tint: GATE_DARK }));
  out.push(box(-PX - PW - 0.3, PX + PW + 0.3, H, E, GN, GS, 'plaster', { tint: GATE_DARK }));
  /* the attic, narrower, and the plinth of the chariot on it */
  out.push(box(-PX - PW + 0.6, PX + PW - 0.6, E, A, GN + 0.4, GS - 0.4, 'plaster', { tint: GATE }));
  out.push(box(-PX - PW + 0.4, PX + PW - 0.4, A, A + 0.35, GN + 0.2, GS - 0.2, 'plaster', { tint: GATE_DARK }));
  out.push(box(-3.6, 3.6, A + 0.35, A + 1.4, GN + 1.2, GS - 1.2, 'stone', { tint: 0x7a7468 }));
  /* the chariot of Glory, its car, wheels, pole and yoke, is the sculpture `chariot` among the features (A-25: it was a box on two discs) */
  /* Glory herself stands in the car as a robed figure with her arm raised (the sculpture `glory` among the features, A-23): before, a
     post with a cone for a head and a bar for arms read as a rocket on the attic */
  return out;
}

/** block letters on a cloth that looks to −z (to the soldiers): each five squares by seven, its rows as runs; `x` the middle, `y` the foot */
const LETTERS: Record<string, string> = {
  А: '01110 10001 10001 11111 10001 10001 10001', В: '11110 10001 10001 11110 10001 10001 11110', Д: '00110 01010 01010 01010 01010 11111 10001', Е: '11111 10000 10000 11110 10000 10000 11111',
  Й: '01010 00100 10001 10011 10101 11001 10001', Л: '00111 01001 01001 01001 01001 01001 10001', Н: '10001 10001 10001 11111 10001 10001 10001', О: '01110 10001 10001 10001 10001 10001 01110',
  Р: '11110 10001 10001 11110 10000 10000 10000', С: '01110 10001 10000 10000 10000 10001 01110', Т: '11111 00100 00100 00100 00100 00100 00100', Ы: '10001 10001 10001 11101 10011 10011 11101',
  Я: '01111 10001 10001 01111 00101 01001 10001', '!': '00100 00100 00100 00100 00100 00000 00100',
};
function lettered(words: string, x: number, y: number, z: number, d: number): FabricPart[] {
  const out: FabricPart[] = [], wide = words.length * 6 * d - d;
  [...words].forEach((c, n) => LETTERS[c]?.split(' ').forEach((row, j) => {
    for (const run of row.matchAll(/1+/g)) { const right = x + wide / 2 - (n * 6 + run.index) * d; out.push(box(right - run[0].length * d, right, y + (6 - j) * d, y + (7 - j) * d, z - 0.012, z + 0.004, 'cloth', { tint: 0x26262a })); }
  }));
  return out;
}

const fabric: FabricPart[] = [
  /* the ground: snow beyond the highway, cut by the frozen stream before the gate; the trodden snow of the roadway; the stream's
     ice down in its bed; the bridge's deck and its iron railings */
  box(-320, 320, -1.6, -0.1, SS, 320, 'snow', { tint: 0xe1e5ea }),
  box(-320, 320, -1.6, -0.1, -320, SN, 'snow', { tint: 0xe1e5ea }),
  box(-320, 320, -1.9, -1.15, SN, SS, 'ice', { tint: 0xc8d6de }),
  box(-RW, RW, -0.1, 0, SS - 0.5, 240, 'snow', { tint: 0xcfcdc6 }),
  box(-RW, RW, -0.1, 0, -150, SN + 0.5, 'snow', { tint: 0xcfcdc6 }),
  box(-RW, RW, -0.32, 0.05, SN, SS, 'stone', { tint: 0x8a857c }),
  ...[-1, 1].flatMap((s): FabricPart[] => [
    box(s * RW - 0.06, s * RW + 0.06, 0.05, 1.05, SN, SS, 'iron', { tint: 0x2a2b2d }),
    box(s * RW - 0.05, s * RW + 0.05, 0.05, 0.12, SN, SS, 'iron', { tint: 0x2a2b2d }),
    ...[SN, (SN + SS) / 2, SS].map((z) => box(s * RW - 0.12, s * RW + 0.12, 0.05, 1.15, z - 0.12, z + 0.12, 'stone', { tint: 0x77746e })),
  ]),
  /* the ruts of sledges in the roadway */
  ...[-6.2, -5.1, 4.8, 5.9].map((x) => box(x - 0.09, x + 0.09, 0, 0.012, SS, 240, 'snow', { tint: 0xb4b0a6 })),

  /* ———— the west side of the highway: wooden houses and a factory's wall with its chimney (the works stand: no smoke) ———— */
  house(-46, -FW, -36, -8, 8.4, 2, 0x8a6a48, 'rus-wood', 'log'),
  house(-48, -FW, -8, 18, 14, 3, BRICK, 'plain', 'brick'),
  box(-FW - 0.4, -FW, 0, 3.2, 18, 40, 'brick', { tint: 0x8a4a38 }),
  house(-50, -26, 40, 70, 15.5, 4, OCHRE),
  /* the house of the Narva section: its ground floor is the hall one can walk into (narva-otdel-1905.ts), its upper storey and its roof over it */
  { ...house(OTDEL_HOUSE.x0, OTDEL_HOUSE.x1, OTDEL_HOUSE.z0, OTDEL_HOUSE.z1, 4.2, 1, 0x7a5e40, 'rus-wood', 'log'), dress: { style: 'rus-wood', floors: 1, bays: 7, roof: 'gable', roofMaterial: 'shingle', plinth: 0.05 }, at: [(OTDEL_HOUSE.x0 + OTDEL_HOUSE.x1) / 2, OTDEL_HOUSE.top, (OTDEL_HOUSE.z0 + OTDEL_HOUSE.z1) / 2] },
  ...OTDEL_FABRIC,
  house(-52, -FW, 92, 130, 15.5, 4, STRAW),
  house(-52, -FW, 130, 170, 12, 3, PALE),
  { kind: 'cylinder', at: [-38, 0, 30], size: [2.8, 34, 2.8], material: 'brick', tint: 0x8a4a38 },
  { kind: 'cylinder', at: [-38, 34, 30], size: [3.2, 0.9, 3.2], material: 'brick', tint: 0x6a3a2a },
  /* ———— the east side: tenements and a low wooden house ———— */
  house(FW, 48, -36, -6, 15.5, 4, PALE),
  house(FW, 44, -6, 14, 8.2, 2, 0x8f6c4a, 'rus-wood', 'log'),
  house(FW, 50, 14, 46, 19, 5, GREY),
  house(FW, 48, 46, 76, 15.5, 4, ROSE),
  house(FW, 50, 76, 110, 15.5, 4, STRAW),
  house(FW, 48, 110, 150, 19, 5, OCHRE),
  /* fences between the houses, of boards */
  box(-FW - 0.08, -FW, 0, 2.4, -42, -36, 'board', { tint: 0x5e4a36 }),
  box(FW, FW + 0.08, 0, 2.4, -42, -36, 'board', { tint: 0x5e4a36 }),

  /* ———— beyond the stream: the Narva square and the gate ———— */
  ...gate(),
  house(-70, -30, -120, -80, 19, 5, OCHRE),
  house(30, 72, -122, -82, 19, 5, PALE),
  house(-72, -34, -76, -70, 15.5, 4, GREY),
  house(34, 70, -76, -70, 15.5, 4, ROSE),

  /* what the front rows carry is in their hands: the portraits, the banners, the icons (people, items; H-3) */
  ...sledge(SLED.x, SLED.z),
  /* the white flag «Солдаты! Не стреляйте в народ» on two poles in the third row; its words are Gurevich's (p. 60), the hand that wrote them ours */
  box(1.5, 1.55, 0.72, 3.6, 26.4, 26.45, 'timber', { tint: 0x4a3020 }),
  box(5.25, 5.3, 0.72, 3.6, 26.4, 26.45, 'timber', { tint: 0x4a3020 }),
  box(1.55, 5.25, 2.2, 3.45, 26.41, 26.44, 'cloth', { tint: 0xf2efe6 }),
  ...lettered('СОЛДАТЫ!', 3.4, 2.99, 26.4, 0.047), ...lettered('НЕ СТРЕЛЯЙТЕ В НАРОД', 3.4, 2.46, 26.4, 0.029),
];

/* the crowd: the procession's tail filling the highway behind the living figures, still, facing the gate; the onlookers along the
   house fronts. They wear what the living figures nearest to them wear (throng.ts): the procession goes bareheaded, the women in scarfs */
const hash = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
const TAIL: [number, number, number][] = [];
for (let row = 0; row < 26; row++) for (let i = 0; i < 16; i++) {
  const x = -10.6 + i * 1.42 + (hash(row * 31 + i) - 0.5) * 0.7, z = 29.2 + row * 1.5 + (hash(row * 17 + i * 3.1) - 0.5) * 0.6;
  if (hash(row * 7.3 + i * 1.9) < 0.12) continue;
  TAIL.push([Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round((hash(i * 2.2 + row) - 0.5) * 24)]);
}
const ALONG: [number, number, number][] = [-1, 1].flatMap((s) => Array.from({ length: 26 }, (_, i): [number, number, number] => {
  const z = -30 + i * 3.1 + (hash(i * 4.1 + s) - 0.5) * 1.4, x = s * (15.6 + hash(i * 2.9 + s * 5) * 4.2);
  return [Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round(s * 90 + (hash(i + s * 3) - 0.5) * 70)];
})).filter(([x, z]) => !(Math.abs(x) < 19 && z > 5 && z < 13))
  /* nobody stands between the shafts of the cart */
  .map(([x, z, turn]): [number, number, number] => (x < -16 && x > -18.4 && z > 1.4 && z < 8 ? [-19.7, z, turn] : [x, z, turn]));

const TAIL_NOTE = 'Гапон: за первыми рядами шла толпа «около 20-ти тыс. человек мужчин, женщин, старых и молодых» («Записки», с. 71); очевидец в берлинской брошюре — «в 18 000 до 20 000 человек» (с. 17). Число фигур, их места и одежда — наши.';

const clutter: Scatter[] = [
  ...OTDEL_CLUTTER,
  { kind: 'stander', at: TAIL,
    note: once('Хвост шествия до самого поворота шоссе.', TAIL_NOTE + ' По Гапону и Гуревич, шли без шапок — так идёт и дальняя толпа; платки на женщинах — наше.',
      at('gapon1918', 'с. 71'), at('krov1905', 'с. 17')) },
  { kind: 'stander', at: ALONG,
    note: once('Зеваки вдоль домов.', 'Витте видел в толпе «много из любопытных» (Воспоминания, т. 1, с. 281) — на Каменноостровском проспекте; кто стоял здесь, у Нарвских ворот, не записано.',
      at('witte1923', 'т. 1, с. 281')) },
  { kind: 'lantern', at: [[-13.2, -36, 0], [13.2, -36, 0], [-13.2, -12, 0], [13.2, -12, 0], [-13.2, 14, 0], [13.2, 14, 0], [-13.2, 40, 0], [13.2, 40, 0], [-13.2, 66, 0], [13.2, 66, 0]],
    note: ours('Уличные фонари по сторонам шоссе.', 'Облик улицы наш: снимков этого места 1905 года мы не читали.') },
  { kind: 'fence', at: [[-20, 22, 90], [-20, 26, 90], [-20, 30, 90], [20, -20, 90], [20, -24, 90]],
    note: ours('Заборы между домами.', 'Свидетель у Гуревич видел объявление градоначальника «на заборах до Нарвских ворот» (с. 39); где стояли заборы, наше.', at('gurevich1906', 'с. 39', 'S')) },
  { kind: 'cart', at: [[-17.2, 6.4, 0]],
    note: ours('Телега у обочины.', 'Мелочь улицы, наше допущение.') },
  { kind: 'horse', at: [[-17.2, 3.0, 0]],
    note: ours('Лошадь у телеги.', 'Наше допущение, как и телега.') },
  { kind: 'horse', at: [[SLED.x, SLED.z, 0]],
    note: once('Извозчичьи сани у обочины: лошадь застоялась на морозе и бьёт копытом снег.', 'Гапон: «Всюду были остановлены трамваи, но движение на санях и пешее продолжалось» («Записки», с. 71). Эти сани, лошадь и их место — наши.', at('gapon1918', 'с. 71')) },
  { kind: 'bench', at: [[16.8, 9.2, -90]],
    note: ours('Скамья у ворот дома.', 'Мелочь улицы, наше допущение.') },
  { kind: 'woodpile', at: [[-21, -30, 90], [21.2, 2, -90]],
    note: ours('Дрова у домов.', 'Мелочь улицы, наше допущение: стоял мороз, дома топили печи.') },
  { kind: 'horse', at: [-2.55, -1.53, -0.51, 0.51, 1.53, 2.55].map((x, i): [number, number, number, number] => [x, -60.35 - 0.1 * Math.abs(i - 2.5), 180, A_TOP()]), scale: 1.35,
    note: yes('Шестёрка коней колесницы Славы на аттике ворот.', at('baedeker1914', 'с. 129')) },
];
/** the top of the chariot's plinth on the attic, for the six horses (kept beside gate(): A + 1.4) */
function A_TOP(): number { return 23.2 + 1.4; }

/* ———— what each has on and is busy with (schema 2.19, H-3) ————
   The clothes are ours, after Gapon's «одетые по праздничному» (p. 71) and the frost; the men are bareheaded, their caps in their hands.
   Each doing says where it is from; the goal and the thought are the source's own or are left out. A staff stands 0.185 m before its bearer. */
const NO_HAT = 'Шапка в руке: шли «без шапок» — Гапон (с. 71—72), Гуревич (с. 60—61).';
const COATS = { black: 0x26252a, brown: 0x3c2c22, navy: 0x252c3c, grey: 0x4c4a46, green: 0x2e362e, sheep: 0x8c6b48, plum: 0x3a2c36, ash: 0x565a60 } as const;
const cold = (coat: NonNullable<Figure['wears']>['coat'], color: number, more: Figure['wears'] = {}): Pick<Figure, 'wears'> => ({ wears: { coat, color, hat: 'bare', ...more } });
const SINGS = (basis = 'Пели, по Гуревич (с. 61) и Гапону (с. 72); Троцкий пишет «без песен», но его там не было. Кто именно пел, не сказано.'): Doing =>
  ({ act: 'sing', for: 24, note: once('Поёт со всеми «Спаси, Господи, люди Твоя».', basis, at('gurevich1906', 'с. 61', 'S'), at('gapon1918', 'с. 72')) });
const CROSSES: Doing = { act: 'cross-self', note: ours('Крестится на ходу.', 'Шли крестным ходом, с иконами и крестом (Гуревич, с. 60—61); кто крестился и когда, не записано.', at('gurevich1906', 'с. 60—61', 'S')) };
const BARE: Doing = { act: 'stand-guard', holds: 'cap', for: 20, note: once('Стоит с шапкой в руке.', NO_HAT, at('gapon1918', 'с. 71—72'), at('gurevich1906', 'с. 60—61', 'S')) };
const DAY: Record<string, Partial<Figure>> = {
  'pristav-1': { ...cold('overcoat', COATS.black), does: [
    { act: 'signal', for: 9, goal: 'Расчищает шествию дорогу.', note: once('Машет встречным: дайте дорогу.', 'Гапон: два полицейских офицера, «также без шапок», шли впереди, расчищая дорогу (с. 72). Жест — наш.', at('gapon1918', 'с. 72')) }, BARE] },
  'pristav-2': { ...cold('overcoat', COATS.black), does: [BARE, { act: 'look-out', for: 14, note: ours('Смотрит на цепь солдат у ворот.', 'Мостик с солдатами перед шествием — Гуревич, с. 62; куда он глядел, не записано.', at('gurevich1906', 'с. 62', 'S')) }] },
  'starik-1': { ...cold('poddyovka', COATS.navy), at: [-0.7, 19.685], does: [{ act: 'hold', holds: 'poles', goal: 'Несёт портрет к царю, в Зимний дворец.', note: once('Держит шест: портрет вдвоём не опускают.', 'Царские портреты несли старики — Гуревич, с. 62; рама широкая — Гапон, с. 71. Шесты — наши.', at('gurevich1906', 'с. 62', 'S'), at('gapon1918', 'с. 71')) }] },
  'starik-2': { ...cold('overcoat', COATS.brown), at: [0.7, 19.68], does: [{ act: 'hold', holds: 'poles', goal: 'Несёт портрет к царю, в Зимний дворец.', note: once('Держит второй шест.', 'Как и первый старик: Гуревич, с. 62.', at('gurevich1906', 'с. 62', 'S')) }] },
  yunosha: { ...cold('overcoat', COATS.navy, { hands: 'gloves' }), does: [{ act: 'hold', holds: 'none', goal: 'Мать поставила его в первый ряд: пусть увидит царя.', note: once('Держит икону перед собой обеими руками.', 'Гапон: старушка дала икону 17-летнему сыну и поставила его в первый ряд (с. 71).', at('gapon1918', 'с. 71')) }] },
  'pervyi-ryad-1': { ...cold('overcoat', COATS.black), at: [-6.2, 20.25] }, 'pervyi-ryad-2': { ...cold('tulup', COATS.sheep, { sash: 0x6a2a22 }), at: [-5.52, 20.2] },
  'pervyi-ryad-3': { ...cold('poddyovka', COATS.navy), at: [5.4, 20.1] }, 'pervyi-ryad-4': { ...cold('overcoat', COATS.green), at: [6.06, 20.15] },
  'zhenshchina-1': { ...cold('salop', COATS.plum, { hat: 'shawl', hatColor: 0x8a2e28, hands: 'mittens' }), does: [
    { act: 'link', for: 22, goal: 'Просилась в первый ряд: «чтобы своими телами защищать» Гапона.', note: once('Стоит в первом ряду плечом к плечу с мужчинами.', 'Слова женщин передаёт Гапон (с. 72).', at('gapon1918', 'с. 72')) }, CROSSES] },
  'zhenshchina-2': { ...cold('salop', 0x2c3c4c, { hat: 'shawl', hatColor: 0x77736c }), does: [SINGS(), CROSSES] },
  horugvenosets: { ...cold('overcoat', COATS.brown), does: [{ act: 'hold', holds: 'banner', mind: 'Гапон предупреждал: кто понесёт хоругви, может пасть первым.', note: once('Держит древко хоругви.', 'Гапон, с. 71: желающих нести было больше, чем хоругвей. Кто этот человек, не сказано.', at('gapon1918', 'с. 71')) }] },
  'portret-maly-1': { ...cold('overcoat', COATS.black), does: [{ act: 'hold', holds: 'portrait', note: once('Держит малый портрет царя.', 'Гуревич, с. 60: кроме большого, достали два небольших портрета — царя и царицы.', at('gurevich1906', 'с. 60', 'S')) }] },
  'portret-maly-2': { ...cold('poddyovka', COATS.grey), does: [{ act: 'hold', holds: 'portrait-lady', note: once('Держит малый портрет царицы.', 'Гуревич, с. 60.', at('gurevich1906', 'с. 60', 'S')) }] },
  chitatel: { ...cold('overcoat', COATS.grey), pose: 'stand', does: [{ act: 'read', holds: 'none', goal: 'Хочет сам прочесть, что подают царю.', note: once('Читает петицию по дороге.', 'Гапон: кто ещё не знал содержания петиции, брали, чтобы прочесть её (с. 70).', at('gapon1918', 'с. 70')) }] },
  putilovets: { ...cold('tulup', COATS.sheep, { sash: 0x3a3a44 }), does: [{ act: 'read', holds: 'none', mind: 'Чернорабочему платят 60 копеек в день, а просят рубль.', note: once('Смотрит в расчётную книжку.', 'Требования путиловцев от 4 января — в записке департамента полиции (сборник «Путиловец…», с. 69); книжка у него в руках — наша.', at('okun1933', 'с. 69')) }] },
  'flag-1': { ...cold('overcoat', COATS.black), at: [1.525, 26.62], does: [{ act: 'hold', holds: 'poles', goal: '«Солдаты! Не стреляйте в народ».', note: once('Держит древко белого флага.', 'Надпись на флаге — Гуревич, с. 60; кто нёс, не сказано.', at('gurevich1906', 'с. 60—61', 'S')) }] },
  'flag-2': { ...cold('poddyovka', COATS.brown), at: [5.275, 26.61], does: [{ act: 'hold', holds: 'poles', goal: '«Солдаты! Не стреляйте в народ».', note: once('Держит второе древко.', 'Как и первый: Гуревич, с. 60.', at('gurevich1906', 'с. 60—61', 'S')) }] },
  'rebenok-1': { wears: { coat: 'poddyovka', color: COATS.grey, hat: 'cap', feet: 'valenki' } }, 'rebenok-2': { wears: { coat: 'tulup', color: 0x7c6248, hat: 'furcap', feet: 'valenki', sash: 0x7a3a2a } },
  dvornik: { wears: { coat: 'tulup', color: 0x84674a, hat: 'cap', hands: 'mittens', feet: 'valenki', sash: 0x4a4238 }, does: [
    { act: 'sweep', for: 12, note: ours('Сметает снег от ворот.', 'Обычное занятие петербургского дворника; здесь — наше допущение.') }, { act: 'look-out', for: 18, note: ours('Оставил метлу и смотрит на шествие.', 'Наше допущение.') }] },
  baryshnya: { dress: 'dress-1917', wears: { coat: 'salop', color: 0x4a2c34, fur: 0x2a201c, hat: 'shawl', hatColor: 0xcfc8b8, hands: 'gloves' }, does: [{ act: 'look-out', note: ours('Остановилась посмотреть.', 'Любопытных в толпе видел Витте — на другом конце города (т. 1, с. 281).', at('witte1923', 'т. 1, с. 281')) }] },
  izvozchik: { wears: { coat: 'poddyovka', color: 0x26324a, hat: 'furcap', hands: 'mittens', sash: 0x8a2e28, feet: 'valenki' }, does: [
    { act: 'cross-self', note: ours('Снял рукавицу и крестится на иконы.', 'Наше допущение: мимо несут иконы и хоругви.') }, { act: 'warm', for: 14, goal: 'Ждёт, пока шествие пройдёт.', note: once('Греет руки: сани стоят.', 'Гапон: «движение на санях и пешее продолжалось» (с. 71); что этот возчик ждал, — наше.', at('gapon1918', 'с. 71')) }] },
  ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`soldat-${i + 1}`, { wears: { hat: 'lamb' as const, hatColor: 0x1c1a19 },
    does: [{ act: 'stand-guard' as const, holds: 'rifle' as const, ...(i === 2 ? { mind: 'Привезён этой ночью из Пскова.' } : {}), note: once('Стоит в цепи с винтовкой у ноги.', 'Пехота поперёк мостика — Гуревич, с. 62; солдат «нарочно привезли в эту ночь из Пскова» — она же, с. 49. Винтовка — пехотная трёхлинейная, барашковая шапка — зимняя: наше допущение.', at('gurevich1906', 'с. 49, 62', 'S')) }] }])),
  ofitser: { wears: { hat: 'lamb', hatColor: 0x2a2826, hands: 'gloves' }, does: [{ act: 'shout', goal: 'Приказывает остановиться и мирно разойтись: «иначе он будет принужден стрелять».', note: once('Кричит толпе громким голосом.', 'Очевидец в берлинской брошюре: толпа была в 80 шагах от цепи (с. 17).', at('krov1905', 'с. 17')) }] },
};
/** the bearers and singers of the second and the third row, added with their things (H-3) */
const BEARERS: Figure[] = [
  ...([[-2.9, 21.9, COATS.green, 'overcoat', 1.7], [2.3, 22.4, COATS.black, 'poddyovka', 1.74], [-0.4, 22.7, COATS.ash, 'overcoat', 1.68]] as const).map(([x, z, c, coat, h], i): Figure => ({
    id: `obraz-${i + 1}`, space: 'shosse', dress: i === 1 ? 'blouse-1880s' : 'suit-1917', pose: 'stand', at: [x, z], turn: (1 - i) * 5, palette: [c, 0x2a2826, 0xd8d0c0], height: h, ...cold(coat, c),
    note: once('Рабочий с образом во втором ряду.', 'Гапон: «во втором ряду несли хоругви и образа» (с. 71). Кто нёс, не сказано.', at('gapon1918', 'с. 71')),
    does: [{ act: 'hold', holds: 'icon', note: once('Держит образ перед грудью.', 'Гапон, с. 71; иконы принесли около десяти утра — Гуревич, с. 61.', at('gapon1918', 'с. 71'), at('gurevich1906', 'с. 60—61', 'S')) }],
  })),
  ...([[-1.9, 24.785, 0x7c1f1c, COATS.navy, 1.77], [6.2, 25.385, 0x27406a, COATS.brown, 1.73]] as const).map(([x, z, cloth, c, h], i): Figure => ({
    id: `horugv-${i + 2}`, space: 'shosse', dress: i ? 'blouse-1880s' : 'suit-1917', pose: 'stand', at: [x, z], turn: 0, palette: [c, 0x2a2826, cloth], height: h, ...cold(i ? 'tulup' : 'overcoat', i ? COATS.sheep : c),
    note: once('Хоругвеносец.', 'Гапон: «во втором ряду несли хоругви и образа» (с. 71). Кто нёс и сколько было хоругвей, не сказано.', at('gapon1918', 'с. 71')),
    does: [{ act: 'hold', holds: 'horugv', note: once('Держит хоругвь.', 'Гапон, с. 71; цвет полотна и образ на нём — наши.', at('gapon1918', 'с. 71')) }],
  })),
  { id: 'fonar', space: 'shosse', dress: 'worker-1917', pose: 'stand', at: [-1.35, 21.3], turn: 0, palette: [0x3a3632, 0x3a3632, 0x6a2a2a], height: 1.5, wears: { coat: 'poddyovka', color: 0x3c3a44, hat: 'bare', feet: 'valenki' },
    note: once('Мальчик с церковным фонарём.', 'Гуревич называет его среди убитых в первых рядах: «мальчик, несший церковный фонарь» (с. 62). Имени она не даёт; облик — наш.', at('gurevich1906', 'с. 62', 'S')),
    does: [{ act: 'hold', holds: 'fonar', note: once('Держит фонарь обеими руками.', 'Гуревич, с. 62.', at('gurevich1906', 'с. 62', 'S')) }] },
  { id: 'starushka', space: 'shosse', dress: 'dress-1917', pose: 'stand', at: [4.1, 21.0], turn: 8, palette: [0x34302e, 0xcfc4ae, 0x5e4736], height: 1.56, wears: { coat: 'salop', color: 0x2e2a2c, hat: 'shawl', hatColor: 0x4a4038, hands: 'mittens', feet: 'valenki' },
    note: once('Старушка, мать юноши с иконой.', 'Гапон: «Одна старушка… дала ему в руки икону и поставила в первый ряд» (с. 71). Шла ли она сама и где, не сказано: место — наше.', at('gapon1918', 'с. 71')),
    does: [{ act: 'pray', for: 20, mind: 'Пусть сын увидит царя.', note: once('Шепчет молитву и не сводит глаз с сына.', 'Зачем она поставила его вперёд, пишет Гапон (с. 71); остальное — наше.', at('gapon1918', 'с. 71')) }, CROSSES] },
  { id: 'pevchiy', space: 'shosse', dress: 'frockcoat-19c', pose: 'stand', at: [-3.4, 26.4], turn: 6, palette: [COATS.ash, 0x2a2826, 0xe0dcd2], height: 1.76, ...cold('overcoat', COATS.ash),
    note: once('Рабочий поёт со всеми.', 'Гуревич, с. 61; Гапон, с. 72. Облик — наш.', at('gurevich1906', 'с. 61', 'S'), at('gapon1918', 'с. 72')), does: [SINGS(), BARE] },
  { id: 'pozhiloy', space: 'shosse', dress: 'peasant-19c', pose: 'stand', at: [-9.2, 26.8], turn: 10, palette: [COATS.sheep, 0x3a3632, 0x7a3a2a], height: 1.66, wears: { coat: 'tulup', color: 0x7e6044, hat: 'bare', sash: 0x7a3a2a, feet: 'valenki' },
    note: ours('Пожилой рабочий, вчерашний крестьянин.', 'Многие путиловцы в полицейском списке — крестьяне Псковской, Тверской, Смоленской губерний (сборник «Путиловец…», с. 75—78); сам он — собирательный.', at('okun1933', 'с. 75—78')), does: [CROSSES, BARE] },
  { id: 'zhena', space: 'shosse', dress: 'dress-1917', pose: 'stand', at: [-10.0, 26.5], turn: 4, palette: [0x40353f, 0xcfc4ae, 0xa07c42], height: 1.6, ...cold('salop', 0x3a3a44, { hat: 'shawl', hatColor: 0xa07c42 }),
    note: once('Работница идёт рядом с мужем.', 'Гапон: в толпе были «мужчины, женщины, старые и молодые» (с. 71); что эти двое — муж и жена, — наше.', at('gapon1918', 'с. 71')), does: [SINGS(), { act: 'listen', for: 15, with: 'pozhiloy', note: ours('Слушает мужа.', 'Наше допущение.') }] },
];

export const bloodySunday1905: RoomScene = {
  schemaVersion: '2.19',
  id: 'bloody-sunday-1905',
  place: 'Петербург',
  title: 'Кровавое воскресенье: у Нарвских ворот',
  year: 1905,
  date: '1905-01-22',
  hour: 11.55,
  lat: 59.9008,
  lng: 30.2747,
  north: 20,
  calendar: 'julian',
  dateLine: '9 (22) января 1905 года, воскресенье, около половины двенадцатого',
  lede: yes('Воскресенье, 9 (22) января 1905 года, мороз и солнце. Путиловцы идут к царю с иконами, хоругвями и его портретами — все без шапок. Впереди, у Нарвских ворот, стоит цепь солдат.',
    at('gapon1918', 'с. 71'), at('gurevich1906', 'с. 60—61', 'S'), at('krov1905', 'с. 14, 16')),
  spaces: [
    { id: 'shosse', name: 'Петергофское шоссе у Нарвских ворот', kind: 'street', bounds: [-FW + 0.6, FW - 0.6, -76, 112], ceiling: 60,
      blocks: [[-FW, -RW, SN, SS], [RW, FW, SN, SS], [-PX - PW - 1.2, -PX, GN - 2.4, GS + 2.4], [PX, PX + PW + 1.2, GN - 2.4, GS + 2.4],
        [-18.6, -15.8, -1.0, 8.4], [13.9, 15.3, 16.1, 21.9], [-FW, -FW + 0.6, 18, 40]],
      eye: [-6.8, 1.7, 9.6], aim: [2.4, 2.1, 24.0], fov: 54,
      doors: [OTDEL_DOOR] },
    OTDEL_SPACE,
  ],
  fabric: {
    parts: fabric,
    features: [
      /* the warriors in old Russian dress between the paired columns, the genii with wreaths on the attic (Baedeker, p. 129) */
      { kind: 'sculpture', id: 'warriors', figure: 'statue', scale: 1.9, plinth: [1.6, 1.2, 1.2],
        places: [{ at: [-PX - PW / 2, 4.6, GS + 1.0] }, { at: [PX + PW / 2, 4.6, GS + 1.0] }, { at: [-PX - PW / 2, 4.6, GN - 1.0], turn: 180 }, { at: [PX + PW / 2, 4.6, GN - 1.0], turn: 180 }] },
      /* Glory with her wreath in the chariot (Baedeker, p. 129), in the chariot's dark metal */
      { kind: 'sculpture', id: 'chariot', figure: 'chariot', material: 'bronze', places: [{ at: [0, A_TOP(), GN + 3.4] }] },
      /* Glory, a winged Victory with a palm branch and a laurel wreath, standing on the car's floor (A-25) */
      { kind: 'sculpture', id: 'glory', figure: 'victory', material: 'bronze', scale: 1.6, places: [{ at: [0, A_TOP() + 0.62, GN + 3.3] }] },
      /* the eight winged genii with laurel wreaths, four on each side of the attic (Baedeker 1914, p. 129), in the chariot's metal (A-25) */
      { kind: 'sculpture', id: 'genii', figure: 'victory', material: 'bronze', scale: 1.05,
        places: [-11.6, -9.6, -7.4, -5.2, 5.2, 7.4, 9.6, 11.6].map((x) => ({ at: [x, 23.55, GS - 0.6] as [number, number, number] })) },
      { kind: 'skyline', id: 'narva', items: [
        { type: 'blocks', bearing: [330, 70], distance: [180, 900], base: -0.1, count: 110, height: [12, 22], seed: 41 },
        { type: 'onion-church', bearing: 12, distance: 1400, base: -0.1, height: 46, width: 26, heads: 5, gilt: false },
        { type: 'blocks', bearing: [100, 180], distance: [200, 800], base: -0.1, count: 60, height: [6, 16], seed: 43 },
        { type: 'blocks', bearing: [190, 300], distance: [220, 900], base: -0.1, count: 70, height: [6, 14], seed: 47 },
      ] },
    ],
    measure: once('Петергофское шоссе у Нарвских триумфальных ворот: по сторонам — дома и фабрики, перед воротами — мостик, на нём цепь солдат.',
      'Бедекер: шоссе выходит из города через Нарвские ворота, «и сначала по сторонам его дома и фабрики» (1914, с. 183); ворота — с двумя воинами по сторонам проезда, Славой на колеснице шестёрки коней работы барона Клодта и гениями с венками на аттике (с. 129). Гуревич: пехота стояла «на мостике — поперёк его и по бокам» (с. 62). Мер ворот, ширины шоссе и речки источники не дают: всё построено как допущение.',
      at('baedeker1914', 'с. 129, 183'), at('gurevich1906', 'с. 62', 'S')),
    reconstructed: [
      'Ворота наши по массам: два пилона, проезд около 9 м, по паре колонн перед и за каждым пилоном, аттик и колесница — по описанию Бедекера (с. 129), без чертежа; высота около 26 м и цвет — допущение. Бедекер называет ворота гранитными постройки Кваренги 1814 года, перестроенными Стасовым в 1834-м; из чего они были в 1905 году, мы не сверили.',
      'Скульптура по массам, без обмеров: Бедекер называет Победу на колеснице шестёрки коней и по четыре гения с лавровыми венками с каждой стороны аттика (с. 129); крылья, пальмовая ветвь и венок в руках Славы, восемь крылатых гениев и кованая медь колесницы и коней — по современным описаниям ворот («Коммерсантъ» о конях Клодта, фотоочерк enlight.ru, peterburg2.ru), не по источнику 1905 года. Кузов колесницы, упряжь и тёмный цвет меди — допущение; воины — общие фигуры каркаса; кони — общие кони сцен, крупнее обычных, стоят в один ряд и смотрят на заставу, навстречу шествию — допущение.',
      'Шоссе шириной 24 м, укатанный санями снег и колеи — допущение. Стороны света приблизительные: ворота к северо-северо-востоку от шествия.',
      'Речка перед воротами подо льдом и каменный мостик с железными перилами — допущение: в источниках только «мостик» (Гуревич, с. 62) и «решётка за Нарвской заставой» (Гапон, с. 70); названия речки в прочитанном нет.',
      'Нарвский отдел: «большой дом у Нарвской заставы» с залом на две тысячи человек (Гапон, с. 49) стоит у начала шествия, в деревянном доме на западной стороне; место, облик и обстановка — наши, что в нём делали утром 9 января — по Гапону (с. 43—44, 66—67, 70—71) и Гуревич (с. 12, 60).',
      'Дома и фабрика по сторонам — допущение по общему облику окраины (Бедекер, с. 183); фабричная труба не дымит: заводы стояли (дневник Николая II, с. 208).',
      'Портреты, хоругви и иконы — в руках у людей, как их и несли. Что было написано на портретах, источники не говорят: большой — поясной Николай II в мундире, малые — условные. Слова на белом флаге — по Гуревич (с. 60), буквы — наши. Размеры — наши.',
      'Зимняя одежда — наша по слову Гапона «одетые по праздничному» (с. 71): пальто с мерлушковым воротником, поддёвки, тулупы, салопы и шали. Шапки мужчины держат в руках: «без шапок» пишут Гапон (с. 71—72) и Гуревич (с. 60—61). Кто чем занят в эту минуту — по строкам источников у каждого человека; где источника нет, это сказано.',
      'Час — около 11:35: очевидец увидел толпу в 11:15, а первые выстрелы раздались в 11:40 (брошюра, с. 17—18). В сцене миг, когда толпа «на мгновение приостановилась» (с. 17).',
    ],
  },
  items: [
    {
      id: 'petitsiya', name: 'Петиция рабочих', shape: 'petr-letter', space: 'shosse', at: [8.61, 1.23, 24.83], turn: 200, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Восемь часов, рубль в день, Учредительное собрание. «У нас только два пути: или к свободе и счастью, или в могилу».',
        at('krov1905', 'с. 7, 10—12')),
      detail: yes('Начало: «Государь! Мы, рабочие г. Петербурга, наши жены, дети и беспомощные старцы-родители пришли к тебе, Государь, искать правды и защиты». Те, кто ещё не знал петиции, брали её прочесть (Гапон).',
        at('krov1905', 'с. 6'), at('gapon1918', 'с. 70')),
      action: { verb: 'Сложить петицию', done: 'Её несут царю', states: 2 },
    },
    {
      id: 'ikona', name: 'Икона в руках юноши', shape: 'narva-ikona', space: 'shosse', at: [3.3, 1.07, 19.27], turn: 0, feel: 'metal', lenses: ['art', 'history'],
      caption: once('Старушка дала икону своему 17-летнему сыну и поставила его в первый ряд: пусть увидит царя.',
        'Рассказ Гапона («Записки», с. 71); имени юноши и того, какая это была икона, он не пишет. Образ на доске — наш.', at('gapon1918', 'с. 71')),
      detail: yes('Около половины десятого рабочие спросили Гапона, можно ли поднять иконы и крест, чтобы идти крестным ходом. «У нас нет икон», — ответил он. Через сорок минут хоругви, крест и иконы принесли.',
        at('gurevich1906', 'с. 60—61', 'S')),
    },
    {
      id: 'portret', name: 'Портрет царя в широкой раме', shape: 'narva-portret', space: 'shosse', at: [0, 0.8, 19.5], turn: 0, feel: 'wood', lenses: ['history', 'art'],
      caption: once('Большой портрет царя идёт впереди, его несут старики: шествие мирное, идут просить.',
        'Гапон: в первом ряду — «несшие царский портрет в широкой раме» (с. 71); Гуревич: большой портрет достали приближённые Гапона (с. 60), царские портреты несли старики (с. 62). Что было написано на холсте, не сказано: поясной портрет Николая II в мундире, рама и шесты — наши.',
        at('gapon1918', 'с. 71'), at('gurevich1906', 'с. 60, 62', 'S')),
      detail: once('Одного из несших Гапон называет: старик Лаврентьев. В полицейском списке убитых — Прокофий Лаврентьев, 46 лет, пильщик Путиловского завода.',
        'Гапон, «Записки», с. 73; список, поданный царю 29 января (сборник «Путиловец…», с. 78). Что это один человек, прямо нигде не сказано: совпадают фамилия, день и место.',
        at('gapon1918', 'с. 73'), at('okun1933', 'с. 78')),
    },
    {
      id: 'horugv', name: 'Хоругвь', shape: 'narva-horugv', space: 'shosse', at: [-2.4, 0.74, 22.81], turn: 0, feel: 'cloth', lenses: ['art', 'history'],
      caption: once('Хоругви несли во втором ряду, за портретом царя. Гапон предупреждал: кто понесёт их, может пасть первым.',
        'Гапон, «Записки», с. 71: «во втором ряду несли хоругви и образа»; желающих нести было больше, чем хоругвей.', at('gapon1918', 'с. 71')),
      detail: once('Откуда хоругви, источники расходятся: по Гуревич, их взяли в часовне Болдыревской дачи; Гапон пишет, что в ближайшей церкви отказали и он послал сто человек взять их силой.',
        'Два рассказа одного утра: Гуревич (с. 61, по записи хозяина квартиры, где ночевал Гапон) и сам Гапон (с. 71). Который верен, не установлено.',
        at('gurevich1906', 'с. 61', 'S'), at('gapon1918', 'с. 71')),
      action: { verb: 'Развернуть хоругвь', done: 'Хоругвь поднята', states: 2 },
    },
    {
      id: 'objavlenie', name: 'Объявление градоначальника на заборе', shape: 'smolny-sign', space: 'shosse', at: [-19.92, 1.55, 25.2], turn: -90, feel: 'paper', lenses: ['history', 'society'],
      caption: once('Градоначальник Фуллон предупреждает: не собираться толпами. Что будут стрелять, в объявлении не сказано.',
        'Брошюра: «Всюду видны объявления градоначальника Фуллона, предупреждающего население не покидать свои квартиры и не собираться толпами» (с. 16). Гуревич: о стрельбе прямо сказано не было, лишь что поступят «по закону» (с. 40). Где висел этот лист, наше.',
        at('krov1905', 'с. 16'), at('gurevich1906', 'с. 39—40', 'S')),
      detail: once('Свидетель у Гуревич видел такие объявления на заборах до Нарвских ворот, а за воротами, до самой Алафузовской больницы, — ни одного. Рабочие из-за Нарвской заставы говорили ей: «Не все и видели это объявление».',
        'Очерк Гуревич, составленный в 1905 г. по свидетельствам участников (с. 39—40).', at('gurevich1906', 'с. 39—40', 'S')),
    },
    {
      id: 'gazeta', name: 'Газета, которой сегодня нет', shape: 'newspaper', space: 'shosse', at: [16.8, 0.47, 9.6], turn: -80, feel: 'paper', lenses: ['society', 'history'],
      caption: yes('Свежих газет нет: с 7 января бастуют типографии столичных газет. Новости ходят слухами и листками.',
        at('okun1933', 'с. 70')),
      detail: once('Через девять дней «Искра» (№ 84, 18 января) напишет: «С Путиловского завода двинулись все рабочие, во главе со священником Гапоном. Их не пропустили войска…»',
        'Заметка «Искры» по слухам из Петербурга, перепечатанная в сборнике «Путиловец в трёх революциях» (с. 74); номер этой старой газеты на скамье — наш.', at('okun1933', 'с. 74')),
      action: { verb: 'Развернуть газету', done: 'Номер от 7 января — последний', states: 2 },
    },
    {
      id: 'knizhka', name: 'Расчётная книжка и рабочий номер', shape: 'smolny-pamphlet', space: 'shosse', at: [-7.55, 1.23, 24.63], turn: 160, feel: 'paper', lenses: ['science', 'society'],
      caption: once('Путиловец получал расчётную книжку, металлический рабочий номер и пропуск. Сегодня номер не нужен: завод бастует.',
        'Правила внутреннего распорядка Путиловского завода утверждены 11 марта 1908 г. (сборник «Путиловец…», с. 165); были ли номер и книжка такими же в 1905 г., мы не читали. Забастовка — с 3 января (записка департамента полиции, там же, с. 69).',
        at('okun1933', 'с. 165, 69')),
      detail: yes('Полиция записала требования путиловцев 4 января: восемь часов, три смены, без сверхурочных, чернорабочим мужчинам — рубль вместо 60 копеек в день, женщинам — 75 копеек вместо 40. Директор отказал.',
        at('okun1933', 'с. 69')),
      action: { verb: 'Открыть книжку', done: 'Условия найма', states: 2 },
    },
    {
      id: 'listok', name: 'Листок с призывом идти к дворцу', shape: 'fili-afisha', space: 'shosse', at: [17.2, 0.47, 8.8], turn: -100, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Гектографированный листок: в воскресенье, к двум часам дня, — на Дворцовую площадь, подать царю петицию через Гапона.',
        at('okun1933', 'с. 70')),
      detail: yes('Такие листки 7 января раздал в Нарвском отделе секретарь Собрания Алексей Рожков, пишет директор департамента полиции Лопухин. Объявление на двери отдела висело два дня, и полиция его не трогала (Гапон).',
        at('okun1933', 'с. 70—71'), at('gapon1918', 'с. 70')),
      action: { verb: 'Сложить листок', done: 'Листок сложен', states: 2 },
    },
    ...OTDEL_ITEMS,
  ],
  quest: {
    title: 'Минуты до залпа',
    steps: [
      { prompt: 'Зачем они идут? Прочтите петицию в руках рабочего.', need: { looked: 'petitsiya' },
        reveal: yes('Просят немногого — «того, без чего не жизнь, а каторга»: восьмичасового дня, рубля в день чернорабочим и женщинам, мастерских без сквозняков. И главное — Учредительного собрания.',
          at('krov1905', 'с. 7, 10')) },
      { prompt: 'Знали ли они, чем рискуют? Найдите объявление на заборе.', need: { looked: 'objavlenie' },
        reveal: once('Ясно не знали. В объявлении — «по закону», без слова о стрельбе. Но Гапон советовал матерям идти домой: «может быть, будут стрелять».',
          'Гуревич, с. 40 (объявление) и с. 60 (слова Гапона — по сообщениям свидетелей).', at('gurevich1906', 'с. 40, 60', 'S')) },
      { prompt: 'Почему это крестный ход? Поднимите хоругвь.', need: { item: 'horugv', state: 1 },
        reveal: yes('Чтобы подчеркнуть мирный характер шествия, Гапон велел принести из отдела царский портрет. Полиция шла впереди без шапок, расчищая дорогу.',
          at('gapon1918', 'с. 71—72')) },
    ],
    finale: once('Офицер велел разойтись. Гапон просил передать петицию царю — отказ. В 11:40 — выстрелы. Сколько погибло, источники расходятся: полицейский список для царя — 130 человек по всему городу, из них 42 путиловца; Витте вспоминал о «больше 200» убитых и раненых; Гапон насчитал 600—900 убитых.',
      'Ход событий у ворот — по безымянному очевидцу в берлинской брошюре (с. 17—18); список, поданный царю 29 января (сборник «Путиловец…», с. 75—76; составитель считает его преуменьшенным, В. И. Невский — 150—200 убитых); Витте, т. 1, с. 281; Гапон, с. 86. Брошюра даёт у одних Нарвских ворот «около 300 убитых», Гуревич — «несколько десятков» (с. 63), рапорт генерала Рудановского — «более 40 человек убитыми и ранеными» (Кавторин, с. 377).',
      at('krov1905', 'с. 17—18'), at('okun1933', 'с. 75—76'), at('witte1923', 'т. 1, с. 281'), at('gapon1918', 'с. 86')),
  },
  eggs: [
    { id: 'gudok', item: 'knizhka', title: 'Три гудка',
      reveal: yes('По правилам завода гудок звал на работу трижды: в 5.50, в 6.20 и в 6.40 утра — после третьего опоздавших штрафовали. Сегодня гудков нет.',
        at('okun1933', 'с. 165')) },
    { id: 'magniy', item: 'petitsiya', title: 'Снимок при магнии',
      reveal: yes('Накануне вечером Гапон с товарищами пошли сниматься. Первый фотограф оказался тем, кто когда-то снимал их с градоначальником Фуллоном, — его отослали и снялись у другого, при свете магния.',
        at('gapon1918', 'с. 69')) },
    { id: 'konsierzh', item: 'gazeta', title: 'Парижский консьерж',
      reveal: once('Троцкий: телеграф оповещал мир о каждом шаге стачки, и «парижский консьерж знал за три дня», что в воскресенье, в два часа дня, в Петербурге будет революция.',
        'Л. Д. Троцкий, «1905», с. 76. В январе 1905 г. его не было в Петербурге: это оценка участника эпохи, не свидетельство.', at('trotsky1922', 'с. 76', 'S')) },
  ],
  horizon: {
    then: yes('В Петербурге — свыше 200 тысяч рабочих. Заработок — 14 рублей в месяц и больше, лишь лучшие получают до 35, пишет Гапон.',
      at('gapon1918', 'с. 32')),
    today: {
      ...yes('В 1992 году ленинградский историк В. В. Кавторин назовёт свою книгу об этом дне «Первый шаг к катастрофе».',
        at('kavtorin1992', 'заглавие', 'S')),
      asof: '1992',
    },
    vector: {
      forecast: yes('Накануне Гапон написал царю: если он не покажется народу, «на этом месте между тобой и народом прольется невинная кровь».',
        at('krov1905', 'с. 13')),
      outcome: yes('Царь был в Царском Селе и записал: «Тяжелый день!… Войска должны были стрелять». Витте назовёт этот день первой кровью революции 1905 года; 17 (30) октября царь подпишет манифест о свободах и Думе.',
        at('nicholas1991', 'с. 209, 239'), at('witte1923', 'т. 1, с. 282')),
    },
  },
  sametime: [
    { id: 'tsar', date: '1905-01-22', place: 'Царское Село',
      line: yes('Царь не в городе. «Мама приехала к нам из города прямо к обедне. Завтракали со всеми. Гулял с Мишей», — запишет он вечером.', at('nicholas1991', 'с. 209')) },
    { id: 'witte', date: '1905-01-22', place: 'Петербург, Каменноостровский проспект',
      line: yes('Витте с утра видит из окна толпу рабочих «с хоругвями, образами и флагами», много женщин и детей; поднявшись на балкон, слышит выстрелы у моста.', at('witte1923', 'т. 1, с. 281')) },
    { id: 'gavan', date: '1905-01-22', place: 'Петербург, Васильевский остров',
      line: yes('Гаваньский отдел соединяется с Василеостровским: толпа запружает всю линию от Малого до Среднего проспекта и медленно двигается вперёд.', at('gurevich1906', 'с. 58', 'S')) },
    { id: 'shlisselburg', date: '1905-01-22', place: 'Петербург, Шлиссельбургский тракт',
      line: once('У заставы казаки хотят врезаться в толпу, но женщины выходят вперёд и ложатся на землю: пусть едут по ним. Казаки не решаются.',
        'Так сообщила «Искра» (№ 84, 18 января 1905 г.) — по слухам, в перепечатке сборника «Путиловец…» (с. 74).', at('okun1933', 'с. 74')) },
    { id: 'portarthur', date: '1905-01-03', place: 'Порт-Артур',
      line: yes('Три недели назад пал Порт-Артур. Царь получил ночью «потрясающее известие от Стесселя о сдаче Порт-Артура японцам».', at('nicholas1991', 'с. 202')) },
    { id: 'strike', date: '1905-01-21', place: 'Петербург',
      line: yes('Накануне царь записывает: «Со вчерашнего дня в Петербурге забастовали все заводы и фабрики… Количество их определяется в 120.000 чел. Во главе союза какой-то священник-социалист Гапон».', at('nicholas1991', 'с. 208—209')) },
  ],
  sound: [
    { id: 'crowd', space: 'shosse', gain: 0.26, note: once('Пение «Спаси, Господи, люди Твоя».',
      'Пели, по Гуревич (с. 61) и Гапону (с. 72); Троцкий пишет, что шли «без песен» (с. 76) — его там не было. Звук синтезирован, это гул, а не напев.', at('gurevich1906', 'с. 61', 'S'), at('gapon1918', 'с. 72')) },
    { id: 'steps', space: 'shosse', gain: 0.18, note: once('Шаги по снегу: на морозе он скрипит.', 'Гапон ночью слышал шаги солдат по пустым улицам и прохожего, «боязливо» шагавшего по снегу (с. 69); скрип — наше допущение по морозу, звук синтезирован.', at('gapon1918', 'с. 69')) },
    { id: 'wind', space: 'shosse', gain: 0.16, note: once('Морозный воздух.', 'Утро было «сухое, морозное» (Гапон, с. 71); Кавторин — «с легким морозцем» (с. 374). Температуры в прочитанном нет; звук синтезирован.', at('gapon1918', 'с. 71'), at('kavtorin1992', 'с. 374', 'S')) },
  ],
  people: ([
    /* the two police officers walking ahead of the procession bareheaded (Gapon, p. 72) */
    ...([[-3.0, 16.6, 1.78], [3.2, 16.9, 1.74]] as const).map(([x, z, h], i) => ({
      id: `pristav-${i + 1}`, space: 'shosse', dress: 'frockcoat-19c' as const, pose: 'stand' as const, at: [x, z] as [number, number], turn: i ? -8 : 10,
      palette: [0x1c1d22, 0x24262c, 0xd8d0c0] as [number, number, number], height: h,
      note: once('Полицейский чин впереди шествия, без шапки.', 'Гапон: два полицейских офицера, «также без шапок», шли впереди, расчищая дорогу (с. 72); Гуревич — шествие шло, «предшествуемое полицией» (с. 61). Шинели полиции модель не передаёт: тёмное пальто — наше.',
        at('gapon1918', 'с. 72'), at('gurevich1906', 'с. 61', 'S')),
    })),
    /* the first row: the old men under the tsar's portrait, the youth with the icon, men arm in arm, two women */
    { id: 'starik-1', space: 'shosse', dress: 'blouse-1880s', pose: 'stand', at: [-0.7, 19.9], turn: 0, palette: [0x4a4038, 0x3a3430, 0x2a2420], height: 1.7,
      note: once('Старик несёт царский портрет.', 'Гуревич: царские портреты несли старики (с. 62); Гапон: в первом ряду шли «несшие царский портрет в широкой раме» (с. 71). Кто эти двое, не сказано.', at('gurevich1906', 'с. 62', 'S'), at('gapon1918', 'с. 71')) },
    { id: 'starik-2', space: 'shosse', dress: 'blouse-1880s', pose: 'stand', at: [0.7, 19.95], turn: 0, palette: [0x3e3a36, 0x2e2a26, 0x4a3a2e], height: 1.67,
      note: once('Второй старик у портрета.', 'Гапон называет одного из несших портрет — старика Лаврентьева (с. 73); в полицейском списке — Прокофий Лаврентьев, 46 лет, пильщик Путиловского завода (сборник «Путиловец…», с. 78). Фигура — не он: лица названных людей сцена не рисует.', at('gapon1918', 'с. 73'), at('okun1933', 'с. 78')) },
    { id: 'yunosha', space: 'shosse', dress: 'suit-1917', pose: 'stand', at: [3.3, 19.6], turn: 0, palette: [0x2c2e34, 0x24262a, 0xe0dcd2], height: 1.66,
      note: once('Юноша с иконой в первом ряду.', 'Гапон: старушка поставила 17-летнего сына с иконой в первый ряд (с. 71). Праздничный пиджак — по его же словам: шли, «одетые по праздничному».', at('gapon1918', 'с. 71')) },
    ...([[-6.2, 20.3, 0x2a2622, 1.76], [-5.4, 20.2, 0x3a3430, 1.71], [5.4, 20.1, 0x262830, 1.8], [6.2, 20.3, 0x34302a, 1.73]] as const).map(([x, z, c, h], i) => ({
      id: `pervyi-ryad-${i + 1}`, space: 'shosse', dress: (i % 2 ? 'frockcoat-19c' : 'suit-1917') as 'suit-1917', pose: 'stand' as const, at: [x, z] as [number, number], turn: (i - 1.5) * 4,
      palette: [c, 0x2c2a28, 0xd8d0c0] as [number, number, number], height: h,
      note: once('Первый ряд: самые смелые, взявшись под руки.', 'Гуревич: «В первых рядах, крепко взявшись под руки, шли, окружая Гапона, самые смелые, самые восторженные» (с. 61). Одежда — праздничная, по Гапону (с. 71); лица и рост — наши.',
        at('gurevich1906', 'с. 61', 'S'), at('gapon1918', 'с. 71')),
    })),
    ...([[-8.0, 20.6, 0x2c2a30, 0xa83a30], [8.0, 20.7, 0x3a2e2a, 0x2c3e5a]] as const).map(([x, z, c, a], i) => ({
      id: `zhenshchina-${i + 1}`, space: 'shosse', dress: 'dress-1917' as const, pose: 'stand' as const, at: [x, z] as [number, number], turn: i ? -6 : 6,
      palette: [c, 0xcfc4ae, a] as [number, number, number], height: 1.6 + i * 0.04,
      note: once('Работница пробилась в первый ряд.', 'Гапон: некоторые женщины настаивали идти в первом ряду, «чтобы своими телами защищать меня» (с. 72). Её облик — платок и пальто — наш.', at('gapon1918', 'с. 72')),
    })),
    /* the second row: the banner bearers, the men with the small portraits, a reader with the petition, a Putilov man */
    { id: 'horugvenosets', space: 'shosse', dress: 'suit-1917', pose: 'stand', at: [-2.4, 23.0], turn: 0, palette: [0x30302e, 0x262624, 0xe0dcd2], height: 1.75,
      note: once('Хоругвеносец во втором ряду.', 'Гапон: «во втором ряду несли хоругви и образа» (с. 71). Кто нёс, не сказано.', at('gapon1918', 'с. 71')) },
    { id: 'portret-maly-1', space: 'shosse', dress: 'frockcoat-19c', pose: 'stand', at: [-4.3, 21.8], turn: 4, palette: [0x2a2a2e, 0x3a3a3e, 0xe8e4da], height: 1.72,
      note: once('Рабочий с малым портретом.', 'Гуревич: приближённые Гапона достали большой портрет царя и два небольших — царя и царицы (с. 60).', at('gurevich1906', 'с. 60', 'S')) },
    { id: 'portret-maly-2', space: 'shosse', dress: 'frockcoat-19c', pose: 'stand', at: [4.4, 22.2], turn: -4, palette: [0x2e2a26, 0x3a3632, 0xe8e4da], height: 1.69,
      note: once('Рабочий с малым портретом царицы.', 'Гуревич, с. 60; облик — наш.', at('gurevich1906', 'с. 60', 'S')) },
    { id: 'chitatel', space: 'shosse', dress: 'suit-1917', pose: 'read', at: [8.7, 25.2], turn: facing([8.7, 25.2], [8.4, 24.0]), palette: [0x3a3c40, 0x2c2e32, 0xe8e4da], height: 1.74,
      note: once('Рабочий перечитывает петицию.', 'Гапон: кто ещё не знал содержания петиции, брали, чтобы прочесть её (с. 70). Место и облик — наши.', at('gapon1918', 'с. 70')) },
    { id: 'putilovets', space: 'shosse', dress: 'blouse-1880s', pose: 'stand', at: [-7.5, 25.0], turn: 8, palette: [0x3a3a40, 0x2e2e30, 0x2a2420], height: 1.73,
      note: once('Путиловец с расчётной книжкой.', 'По полицейскому списку, среди путиловцев, бывших здесь, — чернорабочие, слесари, токари, клепальщики, фрезеровщик пушечной мастерской, многие — крестьяне Псковской, Тверской, Смоленской губерний (сборник «Путиловец…», с. 75—78). Кто он, — наше.', at('okun1933', 'с. 75—78')) },
    /* the third row: the white flag on its two poles */
    ...([[1.5, 26.8], [5.3, 26.8]] as const).map(([x, z], i) => ({
      id: `flag-${i + 1}`, space: 'shosse', dress: (i ? 'frockcoat-19c' : 'suit-1917') as 'suit-1917', pose: 'stand' as const, at: [x, z] as [number, number], turn: 0,
      palette: [i ? 0x262628 : 0x34302c, 0x2a2826, 0xd8d0c0] as [number, number, number], height: 1.78 - i * 0.05,
      note: once('Несут белый флаг.', 'Гуревич: сделали «большой белый флаг, на котором написали крупными буквами: „Солдаты! Не стреляйте в народ“» (с. 60); впереди шествия несли и его (с. 61). Кто нёс — не сказано.', at('gurevich1906', 'с. 60—61', 'S')),
    })),
    /* children running along the sides (Gapon, p. 72) */
    ...([[-11.4, 30, [[-11.2, 21.5], [-10.6, 34]]], [11.2, 26, [[10.8, 18.5], [11.4, 33]]]] as const).map(([x, z, path], i) => ({
      id: `rebenok-${i + 1}`, space: 'shosse', dress: 'worker-1917' as const, pose: 'walk' as const, at: [x, z] as [number, number], path: path.map((p) => [p[0], p[1]] as [number, number]),
      palette: [i ? 0x4a3a2e : 0x3a342e, 0x4a443e, 0x3a342e] as [number, number, number], height: 1.55,
      note: once('Мальчишка бежит сбоку шествия.', 'Гапон: «По сторонам толпы бежали дети» (с. 72). Картуз — от облика модели; дети в шествие не входили и шапок могли не снимать.', at('gapon1918', 'с. 72')),
    })),
    /* onlookers at the house fronts */
    { id: 'dvornik', space: 'shosse', dress: 'peasant-19c', pose: 'stand', at: [17.6, 4.8], turn: facing([17.6, 4.8], [4, 14]), palette: [0x8a7656, 0x6a5a44, 0xe6dfcf], height: 1.7,
      note: ours('Дворник у ворот дома смотрит на шествие.', 'Наше допущение: кто стоял у домов здесь, не записано; облик дворника — общий для петербургских сцен.') },
    { id: 'baryshnya', space: 'shosse', dress: 'gown-19c', pose: 'stand', at: [-15.6, 14.6], turn: facing([-15.6, 14.6], [-2, 20]), palette: [0x2c2a34, 0x4a4040, 0x6a2a3a], height: 1.64,
      note: once('Горожанка у забора.', 'Витте: среди шедших и смотревших «много из любопытных» (т. 1, с. 281) — на другом конце города. Облик — наш.', at('witte1923', 'т. 1, с. 281')) },
    { id: 'izvozchik', space: 'shosse', dress: 'peasant-19c', pose: 'stand', at: [-16.0, 8.2], turn: facing([-16.0, 8.2], [-2, 18]), palette: [0x2a3040, 0x3a3a38, 0x6a5a40], height: 1.72,
      note: once('Возчик остановил лошадь и смотрит на шествие.', 'Гапон: движение на санях и пешее продолжалось (с. 71). Возчик и его телега — наши.', at('gapon1918', 'с. 71')) },
    /* the cordon on the bridge, facing the procession, and its officer */
    ...[-9.6, -7.2, -4.8, -2.4, 2.4, 4.8, 7.2, 9.6].map((x, i) => ({
      id: `soldat-${i + 1}`, space: 'shosse', dress: 'greatcoat-1917' as const, pose: 'stand' as const, at: [x, -48.2 + (i % 2) * 0.25] as [number, number], turn: 180,
      palette: [0x5e5c50, 0x4a4a40, 0x3a2a22] as [number, number, number], height: 1.7 + (i % 3) * 0.04,
      note: once('Солдат в цепи на мостике.', 'Гуревич: пехота стояла «на мостике — поперёк его и по бокам» (с. 62); солдат «нарочно привезли в эту ночь из Пскова» (с. 49); генерал Рудановский в рапорте называет две роты 93-го пехотного Иркутского полка (Кавторин, с. 377); очевидец брошюры — гвардию и Измайловский полк (с. 16). Шинель и фуражка фигуры — облик 1910-х годов, форма 1905 года не сверена; винтовок модель не держит.',
        at('gurevich1906', 'с. 49, 62', 'S'), at('kavtorin1992', 'с. 377', 'S'), at('krov1905', 'с. 16')),
    })),
    { id: 'ofitser', space: 'shosse', dress: 'greatcoat-1917', pose: 'talk', at: [0, -45.4], turn: 180, palette: [0x4a4a46, 0x2a2a2c, 0x8a6a2a], height: 1.8,
      note: once('Начальник команды кричит толпе остановиться.', 'Очевидец: когда толпа была в 80 шагах от цепи, начальник команды «громким голосом приказал остановиться и мирно разойтись, так как иначе он будет принужден стрелять» (брошюра, с. 17). Имя офицера — капитан фон Гейн — даёт рапорт (Кавторин, с. 377); облик — наш.',
        at('krov1905', 'с. 17'), at('kavtorin1992', 'с. 377', 'S')) },
  ] as Figure[]).map((f) => ({ ...f, ...DAY[f.id] })).concat(BEARERS, OTDEL_PEOPLE),
  view: 'street',
  clutter,
  smoke: [[-36, 9.6, -24], [36, 16.4, -26], [-38, 16.4, 56], [36, 20, 30], [-40, 9.2, 82], [34, 16.4, 92]],
  sources: [
    { id: 'krov1905', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Анонимная брошюра',
      title: 'Кровавое воскресенье в Петербурге 9/22 января 1905 г. Berlin, [1905] (текст петиции рабочих, письма Г. А. Гапона, рассказ очевидца)', year: 1905,
      url: 'https://archive.org/details/krovavoevoskresenevpeterburge922janvar17',
      note: 'Номер страницы — по колонтитулу (лист копии = странице); с. 17 сверена по снимку 23.12.2026, с. 7 и 12 — по записям исследовательской базы (data/research/v90/raw/B.json, life.json). Петиция (с. 6—12) и письмо Гапона царю (с. 12—13) — тексты эпохи (V). Рассказ очевидца (с. 16—18) безымянный: его числа (18—20 тыс. в толпе, около 300 убитых у ворот) — «упоминается». Орфография осовременена.' },
    { id: 'gapon1918', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Г. А. Гапон',
      title: 'Записки Георгия Гапона (Очерк рабочего движения в России 1900-х годов). М.: тип. Вильде, 1918', year: 1918,
      url: 'https://archive.org/details/gapongazapiskigeorgijagaponam191864',
      note: 'Перевод воспоминаний, проданных Гапоном журналу «Strand Magazine». С. 32, 69—73, 86 прочитаны 23.12.2026 по распознанному тексту; с. 71 сверена по снимку л. 74. Рассказ участника о себе: где он хвалит себя, это его слова.' },
    { id: 'gurevich1906', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Л. Я. Гуревич',
      title: 'Народное движение в Петербурге 9-го января 1905 г. Берлин, [1906] (Собрание лучших русских произведений; ч. 126)', year: 1906,
      url: 'https://archive.org/details/gurevichljanarodnoedvizhenievpeterburg88',
      note: 'Очерк современницы, составленный в 1905 г. по свидетельствам участников (отметка S). С. 39—40, 49, 58—63 прочитаны 23.12.2026 (лист копии = страница + 5); с. 60 сверена по снимку л. 65, с. 61 — по записи исследовательской базы (B.json).' },
    { id: 'nicholas1991', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Николай II',
      title: 'Дневник императора Николая II. 1890—1906 гг. М.: Полистар, 1991', year: 1991,
      url: 'https://archive.org/details/B-001-052-663-ALL',
      note: 'Файл B-001-052-663-06-photo, распознанный текст. Записи 21 декабря 1904 г. (с. 202), 8 и 9 января 1905 г. (с. 208—209) прочитаны 23.12.2026; с. 209 и запись 17 октября (с. 239) сверены по снимкам исследовательской базой (B.json). Даты записей — по старому стилю.' },
    { id: 'witte1923', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'С. Ю. Витте',
      title: 'Воспоминания. Т. 1. Царствование Николая II. Пг.: Гос. изд-во, 1923', year: 1923,
      url: 'https://archive.org/details/vospominanijat1tsarstvovanienikolajai96',
      note: 'Глава «9 января», с. 280—282, прочитана 23.12.2026 по распознанному тексту. Витте — председатель Комитета министров, жил на Каменноостровском проспекте; число убитых и раненых он даёт «насколько я помню».' },
    { id: 'okun1933', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Сост. С. Б. Окунь; Ин-т истории Ленингр. отд-ния Комакадемии, Ленингр. отд-ние Центр. ист. архива РСФСР',
      title: 'Путиловец в трёх революциях: сборник материалов по истории Путиловского завода. [М.; Л.]: Гос. изд-во, 1933', year: 1933,
      url: 'https://archive.org/details/okunsbputilovetsvtrehrevoljutsijahsb38',
      note: 'Документы в сборнике (V): записка директора департамента полиции А. А. Лопухина от 13 января 1905 г. (с. 69—71), заметка «Искры» № 84 (с. 74), список убитых 9 января с письмом Булыгина царю от 29 января 1905 г. (с. 75—78; с. 75 сверена по снимку л. 127), правила внутреннего распорядка завода 1908 г. (с. 165, сверена по снимку л. 217). Пояснения составителя (например, что список преуменьшен и что Невский считает 150—200 убитых) — отметка S. Прочитано 23.12.2026.' },
    { id: 'trotsky1922', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Л. Д. Троцкий',
      title: '1905. М.: Гос. изд-во, 1922', year: 1922,
      url: 'https://archive.org/details/190501trot',
      note: 'С. 76 прочитана 23.12.2026 по распознанному тексту. 9 января 1905 г. Троцкого не было в Петербурге: для этого дня — отметка S.' },
    { id: 'baedeker1914', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'K. Baedeker',
      title: 'Russia, with Teheran, Port Arthur, and Peking. Handbook for Travellers. Leipzig: Karl Baedeker, 1914', year: 1914,
      url: 'https://archive.org/details/russiawithtehera00baed',
      note: 'Путеводитель эпохи: Нарвские триумфальные ворота (с. 129), Петергофское шоссе (с. 183). Прочитано 23.12.2026 по распознанному тексту; перевод редакции. Описание — 1914 года, не 1905-го.' },
    { id: 'kavtorin1992', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'В. В. Кавторин',
      title: 'Первый шаг к катастрофе. 9 января 1905 года. Л.: Лениздат, 1992', year: 1992,
      url: 'https://archive.org/details/B-001-035-532-ALL',
      note: 'Файл B-001-035-532-05-06, распознанный текст, прочитан 23.12.2026: с. 374 (утро, оценка числа жертв в примечании — около 500 убитых и тяжело раненых), с. 377 (рапорт генерал-майора Рудановского). Научно-популярная книга историка — отметка S.' },
  ],
  weather: { cover: 0.12, falls: { kind: 'rime', k: 0.5 }, wind: { k: 0.2 }, snow: true,
    note: { ...yes('Сухое морозное утро, «на небе сияло солнце»; лежит снег.', at('gapon1918', 'с. 71'), at('gurevich1906', 'с. 60—61', 'S'), at('krov1905', 'с. 14')),
      basis: 'мороз — Гапон, солнце — Гуревич и брошюра 1905 года; слабый ветер, блёстки инея в воздухе и пар от дыхания — наше допущение.' } },
  gaps: [
    'Гапон, его телохранители и помощник пристава Жолткевич в сцене не изображены: лица названных людей сцена не рисует.',
    'Стрельбы, раненых и убитых сцена не показывает: о них — только слова источников в квесте и «Векторе».',
    'Каким был портрет царя, в прочитанном не сказано: наш поясной портрет в мундире — реконструкция по облику, а не копия картины.',
    'Числа не сходятся. Полицейский список, поданный царю 29 января, — 130 убитых по всему городу, из них 42 путиловца (составитель сборника считает его преуменьшенным; В. И. Невский — 150—200 убитых и 450—800 раненых); Витте — «больше 200» убитых и раненых; Кавторин — около 500 убитых и тяжело раненых; Гапон — 600—900 убитых и не меньше 5 тысяч раненых. У одних Нарвских ворот: рапорт генерала — «более 40» убитыми и ранеными, Гуревич — несколько десятков убитых и больше сотни раненых, безымянный очевидец брошюры — около 300 убитых и столько же раненых. Официального сообщения правительства мы не нашли.',
    'Кто стоял в цепи, источники называют по-разному: роты 93-го Иркутского полка (рапорт, у Кавторина), солдаты, привезённые ночью из Пскова (Гуревич), гвардия и Измайловский полк (очевидец брошюры).',
    'Шло ли шествие с пением: да — по Гуревич и Гапону; «без песен, без знамён» — по Троцкому, которого в Петербурге не было.',
    'Погода: «сухое, морозное» утро и «сильный холод» у Гапона, «легкий морозец» у Кавторина, «светлое солнечное воскресенье» в брошюре. Температуры 9 января в прочитанном нет.',
    'О снегопаде 9 января источники не пишут: утро ясное и солнечное, снег в сцене только лежит. Блёстки инея в воздухе, пар от дыхания людей и лошадей, снежная пыль из-под копыта — наше допущение: так бывает в мороз, но в прочитанном этого нет.',
    'Дальняя толпа одета так же, как ближайшие к ней живые фигуры: мужчины с обнажёнными головами, как и пишут источники; платки на женщинах, лица, цвета одежды — наши.',
    'Кавалерии, что вылетела из-за ворот перед залпом (Гуревич, с. 62; Гапон, с. 72), в сцене нет.',
    'Рабочий номер Путиловского завода описан по правилам 1908 года; номера 1905 года мы не видели — в руки дана расчётная книжка.',
  ],
};

/* Ясная Поляна, 23 сентября (5 октября) 1873 года: кабинет Л. Н. Толстого в пристройке 1871 года, полдень.

   Источники — Полное собрание сочинений Толстого в 90 томах (PDF Государственного музея Л. Н. Толстого: т. 20, 34, 62, 83),
   три тома «Материалов к биографии» Н. Н. Гусева (1954, 1957, 1963) и «Л. Н. Толстой в воспоминаниях современников», т. 1 (1978),
   на ФЭБ. Каждая строка прочитана на странице издания 16 декабря 2026 года.

   Почему 1873 год, а не «конец XIX века». «Война и мир» и «Анна Каренина» сходятся на столе только осенью 1873 года: Толстой
   «скорее кончает начатой роман» (Фету, 23 сентября) и в тот же день благодарит Страхова за правку «Войны и мира» для третьего
   издания (ПСС, т. 62, с. 48—49). Крамской тогда же «ездит каждый день» и пишет два портрета сразу. Осень выбрана и потому,
   что летом Толстой работал мало (С. Л. Толстой, с. 211). Деревья усадьбы окрашены по дате сцены: начало октября — осень.

   Какой кабинет. С. Л. Толстой: сначала комната наверху «с большим итальянским окном», потом «вниз — в комнату под залой»,
   ещё позднее — «в комнату под сводами»; «не помню, в какие годы» (Т. в восп., т. 1, с. 211). Пристройка 1871 года дала «залу
   в верхнем этаже, кабинет и переднюю в нижнем» (Гусев, 1963, с. 31); «внизу в кабинете» в письме С. А. Толстой 8 ноября
   1874 года (ПСС, т. 62, с. 127, прим. 2). Сцена показывает комнату под залой — по Гусеву; что Толстой писал здесь именно
   осенью 1873 года, не доказано, и сцена так и говорит. «Под сводами» он перешёл в октябре 1885 года (ПСС, т. 83, с. 511,
   прим. 4) — эту комнату пишет Репин в 1891 году; её здесь нет.

   Карта — схема: x вдоль усадьбы, +z к «прешпекту» и Киевской дороге, −z к липовым «клиньям» и прудам. Стороны света не
   сверены; ни одного обмера дома мы не нашли. */

import type { FabricPart, RoomScene, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the extension of 1871, 1:1 (reconstruction of every measure) ————
   The ground storey of the extension holds the study (west) and the передняя (east); the зала is above it. */
const X0 = -34, X1 = -22, Z0 = -6, Z1 = 2;                 // outer walls of the extension
const T = 0.6, H = 3.6;                                    // wall (stone, as the flügel's lower storey) and storey height
const PX = -27.075, PT = 0.25;                             // the partition between the study and the передняя
const SILL = 0.9, WIN = 1.8;
const DOOR = { x: -24.5 };                                 // the door from the передняя to the terrace (south) and to the house (north)

type Opening = [number, number, 'window' | 'door' | 'gap'];
/** A wall along x or z as pieces around its openings: [centre, width, kind] in metres along the wall. */
function wall(axis: 'x' | 'z', fixed: number, from: number, to: number, openings: Opening[], thick = T, height = H): FabricPart[] {
  const parts: FabricPart[] = [];
  const piece = (a: number, b: number, y0: number, y1: number, material: FabricPart['material'], th = thick, glow?: number) => {
    if (b - a < 0.01 || y1 - y0 < 0.01) return;
    const c = (a + b) / 2, len = b - a;
    parts.push(axis === 'x'
      ? { kind: 'box', at: [c, y0, fixed], size: [len, y1 - y0, th], material, ...(glow ? { glow } : {}) }
      : { kind: 'box', at: [fixed, y0, c], size: [th, y1 - y0, len], material, ...(glow ? { glow } : {}) });
  };
  let cursor = from;
  for (const [c, w, kind] of [...openings].sort((a, b) => a[0] - b[0])) {
    const a = c - w / 2, b = c + w / 2;
    piece(cursor, a, 0, height, 'plaster');
    if (kind === 'window') {
      piece(a, b, 0, SILL, 'plaster');
      piece(a, b, SILL + WIN, height, 'plaster');
      piece(a, b, SILL, SILL + WIN, 'glass', 0.06, 1);
      piece(a - 0.05, b + 0.05, SILL - 0.06, SILL, 'board', thick + 0.1);            // the sill
    } else {
      piece(a, b, 2.3, height, 'plaster');
      if (kind === 'door') piece(a, b, 0, 2.3, 'timber', 0.08);
    }
    cursor = b;
  }
  piece(cursor, to, 0, height, 'plaster');
  return parts;
}

/* the furniture (its form is ours; no inventory of 1873 was found) */
const desk = { x: -31.0, z: -1.0, w: 1.6, d: 0.85, h: 0.76 };
const shelf = { x: -33.15, z: -4.1, w: 0.45, d: 1.6, h: 2.1 };
const side = { x: -32.3, z: -2.9, w: 0.6, d: 0.5, h: 0.7 };
const copyTable = { x: -24.0, z: -2.6, w: 0.8, d: 1.4, h: 0.75 };
const OAK_T = 0x5e4026;

const legs = (x: number, z: number, w: number, d: number, h: number, inset = 0.05): FabricPart[] =>
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => ({ kind: 'box' as const, at: [x + sx! * (w / 2 - inset), 0, z + sz! * (d / 2 - inset)] as [number, number, number], size: [0.06, h - 0.04, 0.06] as [number, number, number], material: 'oak' as const, tint: OAK_T }));

/* the estate (Гусев, 1954, с. 34—35): two identical stone flügels, the site of the big house between them, the lawn before it
   (later the apple orchard), the «прешпект» from the round towers of the gate; the lime «клинья» above, the three ponds beyond */
const HOUSE = { x: -28, z: -14, w: 12, d: 16 };            // Tolstoy's flügel (the house), its old body north of the extension
const WING = { x: 28, z: -14, w: 12, d: 16 };              // the second flügel
const BRICK = { x: 0, z: -44, w: 30, d: 11 };              // «большое кирпичное здание» behind the site of the big house
const SHED = { x: -48, z: -10, w: 10, d: 6 };              // the woodshed (Крамской found Tolstoy chopping wood «в сарае»)
const GATE = { z: 113, x: 6 };                             // the two round brick towers of the gate

const fabric: FabricPart[] = [
  /* the ground */
  { kind: 'box', at: [0, -0.06, 0], size: [200, 0.05, 262], material: 'grass' },
  /* the floor of the extension (oak boards: reconstruction) and its plinth */
  { kind: 'box', at: [(X0 + X1) / 2, -0.3, (Z0 + Z1) / 2], size: [X1 - X0 + 0.3, 0.3, Z1 - Z0 + 0.3], material: 'stone' },
  { kind: 'box', at: [(X0 + X1) / 2, -0.02, (Z0 + Z1) / 2], size: [X1 - X0 - 0.4, 0.02, Z1 - Z0 - 0.4], material: 'parquet', tint: 0x8a6a48 },
  /* the walls of the ground storey: the study's two south windows and its west window; the передняя's door to the terrace,
     its east window, its door into the old house */
  ...wall('x', Z1 - T / 2, X0, X1, [[-32.2, 1.1, 'window'], [-29.4, 1.1, 'window'], [DOOR.x, 1.2, 'door']]),
  ...wall('x', Z0 + T / 2, X0, X1, [[DOOR.x, 1.1, 'door']]),
  ...wall('z', X0 + T / 2, Z0 + T, Z1 - T, [[-1.5, 1.3, 'window']]),
  ...wall('z', X1 - T / 2, Z0 + T, Z1 - T, [[-2.5, 1.1, 'window']]),
  /* the partition between the study and the передняя, an open doorway in it */
  ...wall('z', PX, Z0 + T, Z1 - T, [[-3.5, 1.0, 'gap']], PT),
  /* the ceiling (under the зала) */
  { kind: 'box', at: [(X0 + X1) / 2, H - 0.2, (Z0 + Z1) / 2], size: [X1 - X0 - 2 * T, 0.2, Z1 - Z0 - 2 * T], material: 'plaster' },
  /* the зала above: the upper storey of the extension, dressed as a manor storey under a hip roof */
  { kind: 'box', at: [(X0 + X1) / 2, H, (Z0 + Z1) / 2], size: [X1 - X0, 4.0, Z1 - Z0], material: 'plaster', tint: 0xefeae0,
    dress: { style: 'manor', floors: 1, bays: 4, roof: 'hip', roofMaterial: 'roof', plinth: 0 } },
  /* the old body of the house: two storeys, lower of stone, under a hip roof */
  { kind: 'box', at: [HOUSE.x, 0, HOUSE.z], size: [HOUSE.w, 8.4, HOUSE.d], material: 'plaster', tint: 0xefeae0,
    dress: { style: 'manor', floors: 2, bays: 4, roof: 'hip', roofMaterial: 'roof', plinth: 0.6 } },
  { kind: 'box', at: [HOUSE.x - 3, 8.4, HOUSE.z], size: [0.8, 3.2, 0.8], material: 'brick' },
  { kind: 'box', at: [HOUSE.x + 3, 8.4, HOUSE.z + 2], size: [0.8, 3.2, 0.8], material: 'brick' },
  /* the summer terrace of 1871 along the south front, boards on posts, a railing */
  { kind: 'box', at: [-28, 0, 3.75], size: [10, 0.08, 3.5], material: 'board' },
  ...[-32.8, -30.2, -27.6, -25.8, -23.2].map((x) => ({ kind: 'box' as const, at: [x, 0, 5.4] as [number, number, number], size: [0.1, 0.95, 0.1] as [number, number, number], material: 'timber' as const })),
  { kind: 'box', at: [-30.5, 0.9, 5.42], size: [5.0, 0.06, 0.08], material: 'timber' },
  { kind: 'box', at: [-24.5, 0.9, 5.42], size: [1.4, 0.06, 0.08], material: 'timber' },
  /* the study: the desk with two pedestals, the chair, the bookcase, the side table */
  { kind: 'box', at: [desk.x, desk.h - 0.04, desk.z], size: [desk.w, 0.04, desk.d], material: 'oak', tint: OAK_T },
  { kind: 'box', at: [desk.x - 0.58, 0, desk.z], size: [0.42, desk.h - 0.04, desk.d - 0.08], material: 'oak', tint: 0x55391f },
  { kind: 'box', at: [desk.x + 0.58, 0, desk.z], size: [0.42, desk.h - 0.04, desk.d - 0.08], material: 'oak', tint: 0x55391f },
  { kind: 'box', at: [desk.x, 0.58, desk.z + 0.38], size: [0.72, 0.14, 0.04], material: 'oak', tint: 0x55391f },
  { kind: 'box', at: [desk.x, 0, desk.z - 0.75], size: [0.46, 0.46, 0.44], material: 'cloth', tint: 0x3a2a20 },
  { kind: 'box', at: [desk.x, 0.46, desk.z - 0.95], size: [0.46, 0.5, 0.05], material: 'oak', tint: 0x5a3a22 },
  { kind: 'box', at: [shelf.x, 0, shelf.z], size: [shelf.w, shelf.h, shelf.d], material: 'oak', tint: 0x4e3420 },
  /* B-32: the books' backs on four shelves (rows of 35 cm from 0.35 m, as the material's own) — not pages of handwriting */
  { kind: 'box', at: [shelf.x + shelf.w / 2 + 0.005, 0.35, shelf.z], size: [0.03, 1.4, shelf.d - 0.1], material: 'books' },
  { kind: 'box', at: [side.x, side.h - 0.03, side.z], size: [side.w, 0.03, side.d], material: 'oak', tint: OAK_T },
  ...legs(side.x, side.z, side.w, side.d, side.h),
  /* the передняя: the table by the east window, a chair, a bench along the partition, pegs with coats */
  { kind: 'box', at: [copyTable.x, copyTable.h - 0.04, copyTable.z], size: [copyTable.w, 0.04, copyTable.d], material: 'board', tint: 0x8a6a46 },
  ...legs(copyTable.x, copyTable.z, copyTable.w, copyTable.d, copyTable.h),
  { kind: 'box', at: [copyTable.x - 0.75, 0, copyTable.z], size: [0.42, 0.46, 0.44], material: 'board', tint: 0x6a4a2c },
  { kind: 'box', at: [copyTable.x - 0.95, 0.46, copyTable.z], size: [0.05, 0.5, 0.44], material: 'board', tint: 0x6a4a2c },
  { kind: 'box', at: [-26.75, 0.42, -0.5], size: [0.38, 0.05, 2.6], material: 'board' },
  { kind: 'box', at: [-26.75, 0, -1.6], size: [0.34, 0.42, 0.08], material: 'board' }, { kind: 'box', at: [-26.75, 0, 0.6], size: [0.34, 0.42, 0.08], material: 'board' },
  ...[-4.6, -4.1].map((z) => ({ kind: 'box' as const, at: [-22.85, 0.55, z] as [number, number, number], size: [0.12, 1.2, 0.42] as [number, number, number], material: 'cloth' as const, tint: 0x4a4038 })),
  /* the second flügel, the brick building, the woodshed */
  { kind: 'box', at: [WING.x, 0, WING.z], size: [WING.w, 8.4, WING.d], material: 'plaster', tint: 0xefeae0,
    dress: { style: 'manor', floors: 2, bays: 4, roof: 'hip', roofMaterial: 'roof', plinth: 0.6, porch: true } },
  { kind: 'box', at: [BRICK.x, 0, BRICK.z], size: [BRICK.w, 8.2, BRICK.d], material: 'brick',
    dress: { style: 'manor', floors: 2, bays: 9, roof: 'hip', roofMaterial: 'roof', plinth: 0.4 } },
  { kind: 'box', at: [SHED.x, 0, SHED.z], size: [SHED.w, 3.0, SHED.d], material: 'timber' },
  { kind: 'gable', at: [SHED.x, 3.0, SHED.z], size: [SHED.w + 0.6, 1.8, SHED.d + 0.6], material: 'shingle' },
  /* the gate: two round brick towers with their caps, the iron gate between them */
  ...[-GATE.x, GATE.x].flatMap((x): FabricPart[] => [
    { kind: 'cylinder', at: [x, 0, GATE.z], size: [3.2, 6.5, 3.2], material: 'brick' },
    { kind: 'box', at: [x, 6.5, GATE.z], size: [3.5, 0.3, 3.5], material: 'plaster', tint: 0xe8e2d4 },
    { kind: 'cone', at: [x, 6.8, GATE.z], size: [3.0, 3.2, 3.0], material: 'roof' },
  ]),
  ...Array.from({ length: 15 }, (_, i): FabricPart => ({ kind: 'box', at: [-4.2 + i * 0.6, 0, GATE.z], size: [0.05, 2.4, 0.05], material: 'iron' })),
  { kind: 'box', at: [0, 2.3, GATE.z], size: [8.8, 0.08, 0.08], material: 'iron' },
  { kind: 'box', at: [0, 0.2, GATE.z], size: [8.8, 0.08, 0.08], material: 'iron' },
];

const PEOPLE_BASIS = 'Фигура эпохи, не портрет: лица не изображены. ';
const MAP_BASIS = 'Взаимное расположение — по описанию усадьбы у Гусева (1954, с. 34—35); расстояния и стороны света на нашей карте — схема.';

export const yasnayaPolyana: RoomScene = {
  schemaVersion: '2.31',
  id: 'yasnaya-polyana-1873',
  place: 'Ясная Поляна',
  title: 'Ясная Поляна: «скорее кончаю начатой роман»',
  year: 1873,
  date: '1873-10-05',
  hour: 12.5,
  lat: 54.072993,
  lng: 37.530206,
  calendar: 'julian',
  dateLine: '23 сентября (5 октября) 1873 года',
  person: { name: 'Лев Николаевич Толстой', life: 'писатель; пишет «Анну Каренину» с 18 (30) марта 1873 года' },
  lede: yes('Осень 1873 года. Толстой дописывает первую редакцию «Анны Карениной», Страхов правит «Войну и мир», а Крамской каждый день пишет его портрет.',
    at('pss62', 'т. 62, № 34—35, с. 48—50')),
  spaces: [
    { id: 'study', name: 'Кабинет', kind: 'interior', bounds: [X0 + T + 0.3, PX - PT / 2 - 0.3, Z0 + T + 0.3, Z1 - T - 0.3], ceiling: H - 0.2,
      blocks: [[desk.x - desk.w / 2, desk.x + desk.w / 2, desk.z - desk.d / 2, desk.z + desk.d / 2], [desk.x - 0.26, desk.x + 0.26, desk.z - 1.0, desk.z - 0.5],
        [shelf.x - shelf.w / 2, shelf.x + shelf.w / 2, shelf.z - shelf.d / 2, shelf.z + shelf.d / 2], [side.x - side.w / 2, side.x + side.w / 2, side.z - side.d / 2, side.z + side.d / 2],
        [-31.25, -29.15, Z0 + T, -4.5], [-29.95, -28.85, -1.45, -0.5], [-32.85, -32.35, Z0 + T, -4.8]],
      eye: [-27.85, 1.7, 0.75], aim: [-31.4, 1.05, -2.8], fov: 60,
      doors: [{ to: 'front', at: [PX - 0.35, -3.5], label: 'В переднюю' }] },
    { id: 'front', name: 'Передняя', kind: 'interior', bounds: [PX + PT / 2 + 0.3, X1 - T - 0.3, Z0 + T + 0.3, Z1 - T - 0.3], ceiling: H - 0.2,
      blocks: [[copyTable.x - copyTable.w / 2, copyTable.x + copyTable.w / 2, copyTable.z - copyTable.d / 2, copyTable.z + copyTable.d / 2],
        [copyTable.x - 1.0, copyTable.x - 0.5, copyTable.z - 0.25, copyTable.z + 0.25], [-26.95, -26.55, -1.85, 0.85]],
      eye: [-26.35, 1.7, 0.85], aim: [-23.6, 1.0, -2.8], fov: 60,
      doors: [{ to: 'study', at: [PX + 0.35, -3.5], label: 'В кабинет' }, { to: 'yard', at: [DOOR.x, Z1 - T - 0.35], label: 'На террасу, в сад' }] },
    { id: 'yard', name: 'Усадьба: сад, «прешпект», пруды', kind: 'yard', bounds: [-95, 95, -124, 128], ceiling: 60,
      blocks: [[X0 - 0.4, X1 + 0.4, HOUSE.z - HOUSE.d / 2 - 0.4, Z1 + 0.1], [WING.x - WING.w / 2 - 0.4, WING.x + WING.w / 2 + 0.4, WING.z - WING.d / 2 - 0.4, WING.z + WING.d / 2 + 1.5],
        [BRICK.x - BRICK.w / 2 - 0.4, BRICK.x + BRICK.w / 2 + 0.4, BRICK.z - BRICK.d / 2 - 0.4, BRICK.z + BRICK.d / 2 + 0.4],
        [SHED.x - SHED.w / 2 - 0.3, SHED.x + SHED.w / 2 + 0.3, SHED.z - SHED.d / 2 - 0.3, SHED.z + SHED.d / 2 + 0.3],
        [-GATE.x - 1.8, -GATE.x + 1.8, GATE.z - 1.8, GATE.z + 1.8], [GATE.x - 1.8, GATE.x + 1.8, GATE.z - 1.8, GATE.z + 1.8]],
      eye: [-24.5, 1.7, 6.6], aim: [-4, 3.5, 60], fov: 62,
      doors: [{ to: 'front', at: [DOOR.x, 2.6], label: 'В дом — в переднюю' }] },
  ],
  fabric: {
    parts: fabric,
    measure: yes('В 1871 году к дому пристроили с юга залу наверху, кабинет и переднюю внизу и летнюю террасу. Сам дом — один из двух одинаковых каменных двухэтажных флигелей Волконского.',
      at('gusev63', 'с. 31', 'S'), at('gusev54', 'с. 34—35', 'S')),
    reconstructed: [
      'Что Толстой писал осенью 1873 года именно в комнате под залой, не доказано: С. Л. Толстой называет три кабинета подряд и пишет «не помню, в какие годы» (Т. в восп., т. 1, с. 211). Нижний кабинет назван у Гусева (1963, с. 31) и в письме С. А. Толстой 8 ноября 1874 года (ПСС, т. 62, с. 127, прим. 2).',
      'Размеры пристройки (12 × 8 м), высота этажа (3,6 м), толщина стен, число и места окон и дверей, перегородка между кабинетом и передней — наше допущение: обмеров дома мы не нашли.',
      'Мебель кабинета (стол на двух тумбах, стул, шкаф, столик) и передней — по общему облику помещичьего дома 1870-х годов; описи 1873 года мы не нашли.',
      'Старая часть дома (12 × 16 м), второй флигель, кирпичное здание, сарай и ворота расставлены по описанию Гусева (1954, с. 34—35) приблизительно; «итальянские» окна флигелей не нарисованы — окна дал движок.',
      'Отделка, цвет стен и кровли, терраса на столбах — допущение.',
      'Погода: суточной записи за 23 сентября 1873 года нет; осенняя листва дана по времени года (начало октября), а не по записи этого дня.',
      'Час (12:30) выбран для света: Толстой работал с утра до обеда в пять (С. Л. Толстой, с. 210—211).',
    ],
  },
  items: [
    {
      id: 'manuscript', name: 'Рукопись романа', shape: 'tol-manuscript', space: 'study', at: [desk.x, desk.h, desk.z - 0.05], turn: 180, lenses: ['art', 'history'],
      caption: yes('Черновик «Анны Карениной»: листы в четвёрку, исписанные с обеих сторон, с поправками и заметками на полях.', at('pss20', 'т. 20, с. 644—646')),
      detail: yes('Ненужные страницы Толстой перечёркивал «поперечной чертой» или писал поперёк: «не нужно». Самое раннее начало романа называлось «Молодец-баба».',
        at('pss20', 'т. 20, с. 579, 645; текст начала — с. 14')),
      action: { verb: 'Перевернуть лист', done: 'Лист перевёрнут', states: 2 },
    },
    {
      id: 'pushkin', name: 'Пушкин, том пятый', shape: 'tol-pushkin', space: 'study', at: [desk.x + 0.55, desk.h, desk.z + 0.2], turn: 180, lenses: ['art'],
      caption: yes('Пятый том Пушкина в издании Анненкова, с «Повестями Белкина». С него, по записи Софьи Андреевны, весной и начался роман.', at('pss20', 'т. 20, с. 577—578')),
      detail: yes('«Многому я учусь у Пушкина, он мой отец, и у него надо учиться», — сказал Толстой за утренним кофе, листая этот том (запись С. А. Толстой, март 1873 года).',
        at('pss20', 'т. 20, с. 578')),
      action: { verb: 'Открыть', done: 'Том открыт', states: 2 },
    },
    {
      id: 'letter', name: 'Письмо Страхова', shape: 'tol-letter', space: 'study', at: [desk.x + 0.5, desk.h, desk.z - 0.25], turn: 180, lenses: ['science', 'history'],
      caption: yes('Из Петербурга пишет Страхов: он выправил «Войну и мир» для нового издания. Толстой отвечает 23—24 сентября.', at('pss62', 'т. 62, № 35, с. 49—50')),
      detail: yes('В том же ответе — о науке: статью Страхова «О развитии организмов» Толстой советует печатать отдельно, а не «похоронить» в журнале «Природа».',
        at('pss62', 'т. 62, № 35, с. 49; прим. 3, с. 50')),
      action: { verb: 'Развернуть', done: 'Письмо развёрнуто', states: 2 },
    },
    {
      id: 'inkwell', name: 'Чернильница', shape: 'inkwell', space: 'study', at: [desk.x - 0.55, desk.h, desk.z + 0.25], turn: 180, lenses: ['art'],
      caption: ours('Чернильница и перо: Толстой правил роман и пером, и карандашом.', 'Корректуры романа Толстой правил чернилами и карандашом (описание рукописей: ПСС, т. 20, с. 670); сама чернильница — допущение, её форма не сверена.',
        at('pss20', 'т. 20, с. 670')),
      action: { verb: 'Обмакнуть перо', done: 'Перо в чернилах', states: 2 },
    },
    {
      id: 'warpeace', name: '«Война и мир»', shape: 'books', space: 'study', at: [side.x, side.h, side.z], turn: 90, lenses: ['history', 'art'],
      caption: yes('«Война и мир» выходит третьим изданием «в исправленном виде»: объявление — 14 ноября 1873 года, 3600 экземпляров.', at('gusev63', 'с. 154', 'S')),
      detail: ours('Тома на столике — наше допущение: какие издания стояли в кабинете, не известно.', 'Правка романа для третьего издания — ПСС, т. 62, с. 49; описи книг кабинета 1873 года мы не нашли.',
        at('pss62', 'т. 62, № 35, с. 49')),
      action: { verb: 'Открыть том', done: 'Том открыт', states: 2 },
    },
    {
      id: 'easel', name: 'Мольберт Крамского', shape: 'tol-easel', space: 'study', at: [-29.3, 0, -0.9], turn: 243, lenses: ['art', 'society'],
      caption: yes('Крамской пишет два портрета сразу: один для галереи Третьякова, другой — для семьи. «Ездит каждый день», — пишет Толстой.', at('pss62', 'т. 62, № 34—35, с. 48, 50')),
      detail: yes('Иногда во время сеансов Толстой вместо беседы писал «Анну Каренину». Один портрет теперь в Третьяковской галерее, другой — в Ясной Поляне.',
        at('gusev63', 'с. 150', 'S'), at('pss62', 'т. 62, прим. 6 к № 34, с. 49')),
      action: { verb: 'Поставить второй холст', done: 'Оба портрета рядом', states: 2 },
    },
    {
      id: 'sofa', name: 'Кожаный диван', shape: 'tol-sofa', space: 'study', at: [-30.2, 0, -4.95], turn: 180, lenses: ['history'],
      caption: once('Старый кожаный диван: по семейному преданию, на нём родились дети Толстых — и сам Лев Николаевич.',
        'Подтверждений нет, кроме: Гусев (1954, прим. 1 к с. 62) — «Все их дети появлялись на свет на кожаном диване»; воспоминания И. М. Ивакина о первом приезде В. В. Стасова: его уложили в нижней комнате дома «на том самом диване, на котором родился Лев Николаевич» (Гусев, 1963, с. 647). Метрической записи о месте рождения нет.',
        at('gusev54', 'прим. 1 к с. 62', 'S'), at('gusev63', 'с. 647', 'S')),
      detail: once('В детстве Толстой помнил отца в кабинете «с трубкой» на кожаном диване. Тот ли это диван, документ не говорит.',
        'Воспоминания Толстого (ПСС, т. 34, с. 357); тождество дивана — предание.', at('pss34', 'т. 34, с. 357')),
    },
    {
      id: 'weights', name: 'Чугунные гири', shape: 'tol-kettlebells', space: 'study', at: [-32.6, 0, -5.0], turn: 90, lenses: ['society', 'science'],
      caption: once('«В кабинете его лежали чугунные гири для упражнения». Пять пудов Толстой поднимал одной рукой — так пишет его шурин.',
        'Один очевидец — С. А. Берс (Т. в восп., т. 1, с. 177, 179), без года; вес гирь на нашей полке — допущение.', at('vosp1', 'т. 1, с. 177, 179')),
    },
    {
      id: 'schopenhauer', name: 'Гравюра: Шопенгауэр', shape: 'tol-engraving', space: 'study', at: [-30.2, 1.45, -5.385], turn: 180, lenses: ['history', 'science'],
      caption: once('Гравированный портрет философа Шопенгауэра висел в кабинете: под ним спал гостивший шурин Толстого.',
        'Один очевидец — С. А. Берс (Т. в восп., т. 1, с. 174), без года; Берс отличает этот «кабинет» от «особой комнаты», где Толстой писал. Повесить гравюру здесь — наше допущение.',
        at('vosp1', 'т. 1, с. 174')),
      detail: yes('Эпиграф романа «Мне отмщение, и Аз воздам» восходит к немецкому «Mein ist die Rache», который Толстой читал у Шопенгауэра.', at('pss20', 'т. 20, с. 586—587')),
    },
    {
      id: 'copy', name: 'Переписка набело', shape: 'tol-fair-copy', space: 'front', at: [copyTable.x, copyTable.h, copyTable.z], turn: 270, lenses: ['society', 'history'],
      caption: yes('Софья Андреевна переписывает роман набело: зимой 1873/74 года — «очень много», а муж «перемарывает без конца».',
        at('gusev63', 'с. 159', 'S'), at('pss20', 'т. 20, с. 591')),
      detail: yes('Переписывая, она заменила одно грубое слово на «с....». «Русский вестник» выкинул и эту букву — остались четыре точки.',
        at('gusev63', 'прим. 122 к с. 329', 'S')),
      action: { verb: 'Переписать лист', done: 'Лист переписан', states: 2 },
    },
  ],
  quest: {
    title: 'Как начинался роман',
    steps: [
      { prompt: 'С какой книги всё началось? Найдите на столе том Пушкина.', need: { looked: 'pushkin' },
        reveal: yes('19 марта 1873 года Софья Андреевна записала слова мужа: «А я написал полтора листочка, и, кажется, хорошо».', at('pss20', 'т. 20, с. 577')) },
      { prompt: 'Переверните лист рукописи: каким было самое первое начало?', need: { item: 'manuscript', state: 1 },
        reveal: yes('Первый приступ назывался «Молодец-баба»: «Гости после оперы съезжались к молодой Княгине Врасской». Облонских ещё нет.',
          at('pss20', 'т. 20, с. 14, 579, 645')) },
      { prompt: 'Разверните письмо: когда Толстой надеется кончить?', need: { item: 'letter', state: 1 },
        reveal: yes('«Я в своей работе очень подвинулся, но едва ли кончу раньше зимы — декабря или около того».', at('pss62', 'т. 62, № 35, с. 49')) },
    ],
    finale: yes('Кончил он только через четыре года: роман шёл в «Русском вестнике» с 1875 года, восьмая часть вышла особой книжкой в 1877-м, весь роман в трёх томах — в 1878-м.',
      at('pss20', 'т. 20, с. 616, 636, 641')),
  },
  eggs: [
    { id: 'seven-copies', item: 'warpeace', title: 'Семь раз?',
      reveal: yes('Шурин Толстого писал, что Софья Андреевна «семь раз переписала» «Войну и мир». Гусев проверил рукописи: «Семь раз ни одна из частей… никогда не переписывалась».',
        at('gusev57', 'прим. 84 к с. 665', 'S')) },
    { id: 'stuffed-blouse', item: 'easel', title: 'Блуза без хозяина',
      reveal: yes('Толстой позировал Крамскому только для головы. Грудь художник писал с блузы, набитой бельём и подпоясанной ремнём.',
        at('gusev63', 'прим. 120 к с. 150', 'S')) },
    { id: 'levin-sofa', item: 'sofa', title: 'Диван Левиных',
      reveal: yes('В черновике «Анны Карениной» у Левина тот же диван: «на которомъ родились всѣ Левины».', at('pss20', 'т. 20, с. 403')) },
  ],
  horizon: {
    then: yes('Осень 1873 года: первая редакция «Анны Карениной» почти дописана, третье издание «Войны и мира» в типографии Каткова, Крамской кончает два портрета.',
      at('pss62', 'т. 62, № 34—35, с. 48—50'), at('gusev63', 'с. 150—154', 'S')),
    today: {
      ...yes('По изданиям 1953—1963 годов: дом сохранил вид 1871 года, кожаный диван — в кабинете, второй портрет Крамского — в доме, башни у въезда стоят; на месте газона — яблоневый сад.',
        at('gusev63', 'с. 31, 150', 'S'), at('gusev54', 'с. 34—35; прим. 1 к с. 62', 'S'), at('pss62', 'т. 62, прим. 6 к № 34, с. 49')),
      asof: '2026-12-16',
    },
    vector: {
      forecast: yes('«…едва ли кончу раньше зимы — декабря или около того», — Страхову, 23—24 сентября 1873 года.', at('pss62', 'т. 62, № 35, с. 49')),
      outcome: yes('Роман печатался в «Русском вестнике» с 1875 года; восьмая часть — особой книжкой в 1877-м, весь роман — в трёх томах в 1878-м.',
        at('pss20', 'т. 20, с. 616, 636, 641')),
    },
  },
  sametime: [
    { id: 'samara', date: '1873-09-18', place: 'Самара',
      line: yes('После письма Толстого о голоде в Самарской губернии в земскую управу поступает первое пожертвование — 2300 рублей.', at('gusev63', 'с. 145', 'S')) },
    { id: 'grazhdanin', date: '1873', place: 'Петербург',
      line: yes('Газета «Гражданин», которую в 1873 году редактирует Достоевский, пишет о письме Толстого: оно пробудило общество к самарскому голоду.', at('gusev63', 'с. 144', 'S')) },
    { id: 'third-edition', date: '1873-11-14', place: 'Москва',
      line: yes('«Московские ведомости» объявляют третье издание сочинений Толстого: «Война и мир» — «в исправленном виде».', at('gusev63', 'с. 154', 'S')) },
    { id: 'priroda', date: '1874', place: 'Москва',
      line: yes('Статья Страхова «О развитии организмов» выходит всё-таки в журнале «Природа», 1874, кн. 1.', at('pss62', 'т. 62, прим. 3 к № 35, с. 50')) },
    { id: 'repin', date: '1874-02-23', place: 'Петербург',
      line: yes('Крамской пишет Репину о Толстом: «интересный человек, даже удивительный… На гения смахивает».', at('gusev63', 'с. 150', 'S')) },
  ],
  sound: [
    { id: 'wind', space: '*', gain: 0.45, note: once('Ветер в берёзах «прешпекта».',
      'Толстой — жене, 3 мая 1897 года: «Маханье берез прешпекта такое же, как было… 60 лет тому назад» (Гусев, 1954, с. 77); звук синтезирован.', at('gusev54', 'с. 77', 'S')) },
    { id: 'quill', space: 'study', gain: 0.35, note: ours('Скрип пера по листу.', 'Роман пишется от руки (ПСС, т. 20, с. 644—646); звук синтезирован.', at('pss20', 'т. 20, с. 644')) },
    { id: 'clock', space: 'study', gain: 0.22, note: ours('Часы в тишине кабинета.', 'Часов в описаниях кабинета мы не нашли; тишина — по С. Л. Толстому: к работающему отцу «никто не смел входить» (с. 211).',
      at('vosp1', 'т. 1, с. 211')) },
    { id: 'steps', space: 'yard', gain: 0.4, note: ours('Шаги по сухой листве и по аллее.', 'Осень; погоды дня нет — допущение.') },
    { id: 'water', space: 'yard', gain: 0.18, note: ours('Плеск у прудов в глубине сада.', 'Три пруда «аглицкого» сада (Гусев, 1954, с. 35); звук синтезирован.', at('gusev54', 'с. 35', 'S')) },
  ],
  sources: [
    { id: 'pss20', sourceType: 'literary_work', host: 'academic_edition', authorOrInstitution: 'Л. Н. Толстой; ред. и коммент. Н. К. Гудзия и др.',
      title: 'Полное собрание сочинений. Т. 20: Анна Каренина. Черновые редакции и варианты. М.: ГИХЛ', year: 1939,
      url: 'https://tolstoy.ru/creativity/90-volume-collection-of-the-works/696/', note: 'PDF Государственного музея Л. Н. Толстого; страница издания = страница PDF − 10.' },
    { id: 'pss34', sourceType: 'memoir', host: 'academic_edition', authorOrInstitution: 'Л. Н. Толстой',
      title: 'Полное собрание сочинений. Т. 34: Произведения 1900—1903. М.: ГИХЛ (Воспоминания, с. 345—399)', year: 1952,
      url: 'https://tolstoy.ru/creativity/90-volume-collection-of-the-works/1002/' },
    { id: 'pss62', sourceType: 'archival_doc', host: 'academic_edition', authorOrInstitution: 'Л. Н. Толстой; коммент. Н. Н. Гусева и др.',
      title: 'Полное собрание сочинений. Т. 62: Письма 1873—1879. М.: ГИХЛ', year: 1953,
      url: 'https://tolstoy.ru/creativity/90-volume-collection-of-the-works/1027/' },
    { id: 'kramskoy1953', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'И. Н. Крамской; П. М. Третьяков',
      title: 'Переписка И. Н. Крамского: в 2 т. Т. 1: И. Н. Крамской и П. М. Третьяков. 1869—1887. М.: Искусство', year: 1953,
      url: 'https://archive.org/details/1953-1954.-.-1', note: '№ 53 и 55 прочитаны 24.12.2026 в тексте копии archive.org.' },
    { id: 'pss83', sourceType: 'archival_doc', host: 'academic_edition', authorOrInstitution: 'Л. Н. Толстой',
      title: 'Полное собрание сочинений. Т. 83: Письма к С. А. Толстой, 1862—1886. М.: ГИХЛ', year: 1938,
      url: 'https://tolstoy.ru/creativity/90-volume-collection-of-the-works/1041/', note: 'Использовано прим. 4 на с. 511: переход в кабинет «под сводами», октябрь 1885 года.' },
    { id: 'gusev54', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Н. Н. Гусев',
      title: 'Лев Николаевич Толстой. Материалы к биографии с 1828 по 1855 год. М.: Изд-во АН СССР', year: 1954,
      url: 'https://feb-web.ru/feb/tolstoy/chronics/g54/g54.htm', note: 'Сноски на ФЭБ собраны после текста; ссылаемся «прим. N к с. M» по изданию.' },
    { id: 'gusev57', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Н. Н. Гусев',
      title: 'Лев Николаевич Толстой. Материалы к биографии с 1855 по 1869 год. М.: Изд-во АН СССР', year: 1957,
      url: 'https://feb-web.ru/feb/tolstoy/chronics/g57/g57.htm' },
    { id: 'gusev63', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Н. Н. Гусев',
      title: 'Лев Николаевич Толстой. Материалы к биографии с 1870 по 1881 год. М.: Изд-во АН СССР', year: 1963,
      url: 'https://feb-web.ru/feb/tolstoy/chronics/g63/g63.htm' },
    { id: 'vosp1', sourceType: 'memoir', host: 'academic_edition', authorOrInstitution: 'Сост. Г. В. Краснов и др.',
      title: 'Л. Н. Толстой в воспоминаниях современников. Т. 1. М.: Художественная литература (С. А. Берс, с. 174—193; С. Л. Толстой, с. 206—225; комментарии, с. 497—618)', year: 1978,
      url: 'https://feb-web.ru/feb/tolstoy/critics/vs1/vs1.html' },
  ],
  view: 'garden',
  water: [
    { id: 'upper-pond', kind: 'pond', bounds: [-34, -8, -100, -86], level: -0.03, shores: ['n', 's', 'e', 'w'], tint: 0x34403a,
      note: ours('Верхний из трёх прудов «аглицкого» сада.', 'Три пруда за липовыми «клиньями», берега обсажены розами (Гусев, 1954, с. 35). ' + MAP_BASIS, at('gusev54', 'с. 35', 'S')) },
    { id: 'middle-pond', kind: 'pond', bounds: [-2, 24, -110, -96], level: -0.03, shores: ['n', 's', 'e', 'w'], tint: 0x34403a,
      note: ours('Средний пруд.', 'По Гусеву (1954, с. 35). ' + MAP_BASIS, at('gusev54', 'с. 35', 'S')) },
    { id: 'lower-pond', kind: 'pond', bounds: [-26, 6, -122, -112], level: -0.03, shores: ['n', 's', 'e', 'w'], tint: 0x34403a,
      note: ours('Нижний пруд — любимое место матери Толстого, по его словам.', 'Гольденвейзер, запись 10 июля 1907 года, по Гусеву (1954, прим. 49 к с. 60); ' + MAP_BASIS, at('gusev54', 'прим. 49 к с. 60', 'S')) },
  ],
  groves: [
    { tree: 'birch', at: [...Array.from({ length: 11 }, (_, i): [number, number] => [-6, 44 + i * 6.8]), ...Array.from({ length: 11 }, (_, i): [number, number] => [6, 44 + i * 6.8])], height: 22,
      note: yes('«Прешпект» — широкая берёзовая аллея от ворот к дому, «рассчитанная на проезд тройкой или четверней».', at('gusev54', 'с. 34', 'S')) },
    { tree: 'birch', at: [...Array.from({ length: 10 }, (_, i): [number, number] => [-18, 46 + i * 7]), ...Array.from({ length: 10 }, (_, i): [number, number] => [18, 46 + i * 7])], height: 18,
      note: yes('По бокам — две неширокие берёзовые аллеи, параллельно «прешпекту».', at('gusev54', 'с. 35', 'S')) },
    { tree: 'apple', area: { bounds: [-20, 20, 8, 40], count: 64, seed: 1873 }, height: 5,
      note: ours('Яблоневый сад на месте старого газона перед домом.', 'Газон «в том месте, где теперь яблоневый сад» (Гусев, 1954, с. 35); «разбил яблоневые сады» — С. А. Берс о Толстом, без года (Т. в восп., т. 1, с. 187). Что сад стоял уже в 1873 году — допущение.',
        at('gusev54', 'с. 35', 'S'), at('vosp1', 'т. 1, с. 187')) },
    { tree: 'lime', at: [...Array.from({ length: 8 }, (_, i): [number, number] => [-30 + i * 8.5, -58]), ...Array.from({ length: 8 }, (_, i): [number, number] => [-30 + i * 8.5, -80]),
      ...Array.from({ length: 3 }, (_, i): [number, number] => [-30, -63.5 - i * 5.5]), ...Array.from({ length: 3 }, (_, i): [number, number] => [29.5, -63.5 - i * 5.5]),
      ...Array.from({ length: 6 }, (_, i): [number, number] => [-24 + i * 9.6, -61 - i * 3.6]), ...Array.from({ length: 6 }, (_, i): [number, number] => [24 - i * 9.6, -61 - i * 3.6])], height: 20,
      note: ours('Липовые аллеи «клиньев» — квадрат и звезда.', 'Липовые аллеи «в виде квадрата и звезды, носившие название «клинов»» (Гусев, 1954, с. 35); рисунок аллей на нашей карте — схема.', at('gusev54', 'с. 35', 'S')) },
    { tree: 'oak', area: { bounds: [52, 94, -70, -6], count: 34, seed: 1878 }, height: 18,
      note: ours('Чепыж — дубовая посадка усадьбы.', '«Дубовая посадка в усадьбе» (комментарий к С. Л. Толстому: Т. в восп., т. 1, с. 555, прим. 7); избушку там Толстой поставил в 1878 году (с. 211). Место на нашей карте — схема.',
        at('vosp1', 'т. 1, с. 211; с. 555, прим. 7')) },
    { tree: 'spruce', at: [[-10, -8], [-6, -18], [-12, -26], [8, -10], [12, -22], [4, -28]], height: 16,
      note: ours('Хвойные деревья между домом и флигелем — посадка Толстого 1857 года.', 'Деревья 1857 года «между главным домом и флигелем» (Гусев, 1957, с. 238); их порода там не названа — ель наша.',
        at('gusev57', 'с. 238', 'S')) },
  ],
  clutter: [
    { kind: 'woodpile', at: [[-44.5, -5.6, 0], [-47.5, -5.6, 0], [-51, -6.2, 90]],
      note: ours('Дрова у сарая.', '5 сентября 1873 года Крамской застал Толстого «в сарае» за рубкой дров (Гусев, 1963, с. 148); поленницы — допущение.', at('gusev63', 'с. 148', 'S')) },
    { kind: 'cart', at: [[-12, 8, 35], [9, 31, 100]],
      note: ours('Экипаж у дома и телега в саду.', 'Крамской жил на Козловой Засеке и ездил в Ясную каждый день (ПСС, т. 62, с. 49—50); вид экипажа не известен.', at('pss62', 'т. 62, № 35, с. 50; прим. 6 к № 34, с. 49')) },
    { kind: 'barrel', at: [[7.4, 29.3, 0], [8.2, 30.3, 0], [6.6, 30.5, 0]],
      note: ours('Бочки для яблок.', 'Сбор яблок в начале октября — допущение по садовому году.') },
    { kind: 'sack', at: [[10.6, 29.6, 20], [11.2, 30.4, 70]],
      note: ours('Мешки с яблоками у телеги.', 'Допущение.') },
    { kind: 'bench', at: [[-20, -84, 0], [10, -93, 180]],
      note: ours('Скамьи у прудов.', 'Дорожки у нижнего пруда упоминает Гольденвейзер (Гусев, 1954, прим. 49 к с. 60); скамьи — допущение.', at('gusev54', 'прим. 49 к с. 60', 'S')) },
  ],
  roads: [
    { line: [[0, 124], [0, 42]], width: 7, surface: 'dirt', ruts: true,
      note: yes('«Прешпект» от ворот к дому.', at('gusev54', 'с. 34', 'S')) },
    { line: [[-95, 125], [95, 125]], width: 14, surface: 'dirt', ruts: true,
      note: once('Киевская большая дорога перед въездом.', 'Ширина «в тридцать сажен» (около 64 м) у Гусева (1954, с. 54); мы рисуем только наезженную полосу.', at('gusev54', 'с. 54', 'S')) },
    { line: [[-18, 112], [-18, 44]], width: 2.5, surface: 'dirt', note: yes('Боковая берёзовая аллея.', at('gusev54', 'с. 35', 'S')) },
    { line: [[18, 112], [18, 44]], width: 2.5, surface: 'dirt', note: yes('Боковая берёзовая аллея.', at('gusev54', 'с. 35', 'S')) },
    { line: [[0, 42], [-14, 41], [-24.5, 30], [-24.5, 6]], width: 3, surface: 'dirt',
      note: ours('Дорожка от «прешпекта» к дому.', 'Допущение.') },
    { line: [[-24.5, -6], [-20, -30], [0, -52], [-8, -84], [-10, -110]], width: 2.4, surface: 'dirt',
      note: ours('Дорожка через «клинья» к прудам.', MAP_BASIS, at('gusev54', 'с. 35', 'S')) },
  ],
  smoke: [[HOUSE.x - 3, 12.2, HOUSE.z], [HOUSE.x + 3, 12.2, HOUSE.z + 2], [WING.x, 11.6, WING.z]],
  people: [
    { id: 'tolstoy', space: 'study', dress: 'blouse-1880s', pose: 'write', at: [desk.x, desk.z - 0.72], turn: 180, palette: [0x6e6a64, 0x3a3632, 0x4a3a2c], height: 1.78,
      note: ours('Толстой за столом пишет роман.', PEOPLE_BASIS + 'Блуза: «зимой — в серую фланелевую, летом — в парусинную» (С. Л. Толстой, с. 210); что 23 сентября он писал здесь, в полдень, — допущение по распорядку дня (с. 210—211) и письму Фету того же дня (ПСС, т. 62, с. 48). Рост — допущение.',
        at('vosp1', 'т. 1, с. 210—211'), at('pss62', 'т. 62, № 34, с. 48')) },
    { id: 'kramskoy', space: 'study', dress: 'frockcoat-19c', pose: 'work', at: [-28.4, -0.45], turn: 63, palette: [0x2a2622, 0x3a342e, 0xe6e0d4], height: 1.72,
      note: ours('Крамской у мольберта.', PEOPLE_BASIS + 'Крамской «ездит каждый день» и кончает оба портрета (ПСС, т. 62, с. 50); в какой комнате шли сеансы, не известно; сюртук — общий облик эпохи.',
        at('pss62', 'т. 62, № 35, с. 50')) },
    { id: 'sofia', space: 'front', dress: 'gown-19c', pose: 'write', at: [copyTable.x - 0.75, copyTable.z], turn: 270, palette: [0x3a3440, 0x5a4a5a, 0xe8e2d6], height: 1.6,
      note: ours('Софья Андреевна переписывает роман.', PEOPLE_BASIS + 'Переписку «Анны Карениной» её письма называют с декабря 1873 года (ПСС, т. 20, с. 591; Гусев, 1963, с. 159); в сентябре она «хлопочет, учит и носит» (ПСС, т. 62, с. 48). Переписка здесь 23 сентября и место за столом в передней — допущение.',
        at('pss20', 'т. 20, с. 591'), at('pss62', 'т. 62, № 34, с. 48'), at('gusev63', 'с. 159', 'S')) },
    { id: 'picker', space: 'yard', dress: 'peasant-19c', pose: 'work', at: [5, 22], turn: 30, palette: [0xd6caae, 0x5a5048, 0x9a3a2a], height: 1.7,
      note: ours('Работник снимает яблоки.', PEOPLE_BASIS + 'Сад — по Гусеву (1954, с. 35) и Берсу (с. 187); сбор яблок в этот день — допущение.', at('gusev54', 'с. 35', 'S')) },
    { id: 'picker-2', space: 'yard', dress: 'peasant-19c', pose: 'carry', at: [8, 26], path: [[8, 26], [8.5, 29.2], [-2, 24], [8, 26]], palette: [0x8a3a2a, 0xe2d8c0, 0x4a4038], height: 1.6,
      note: ours('Работница носит яблоки к бочкам.', PEOPLE_BASIS + 'Допущение.') },
    { id: 'carrier', space: 'yard', dress: 'peasant-19c', pose: 'carry', at: [-44, -4.2], path: [[-44, -4.2], [-34, 2.2], [-25.5, 6.2], [-34, 2.2]], palette: [0xcfc2a4, 0x4e463e, 0x8a3a2a], height: 1.72,
      note: ours('Дворовый носит дрова к дому.', PEOPLE_BASIS + 'Дом отапливался печами; поленницы у сарая — см. Гусев (1963, с. 148). Допущение.', at('gusev63', 'с. 148', 'S')) },
    { id: 'woodcutter', space: 'yard', dress: 'peasant-19c', pose: 'work', at: [-46, -4.6], turn: 180, palette: [0xd8ccb2, 0x5a4a3a, 0x6a2a22], height: 1.7,
      note: ours('Работник колет дрова у сарая.', PEOPLE_BASIS + 'В сарае за колкой дров Крамской застал 5 сентября самого Толстого (Гусев, 1963, с. 148); здесь — работник, допущение.', at('gusev63', 'с. 148', 'S')) },
    { id: 'coachman', space: 'yard', dress: 'peasant-19c', pose: 'stand', at: [-13.5, 9.6], turn: 200, palette: [0x3a342e, 0x2e2a26, 0x7a2a22], height: 1.74,
      note: ours('Кучер Крамского ждёт у экипажа.', PEOPLE_BASIS + 'Крамской ездил в Ясную каждый день с Козловой Засеки (ПСС, т. 62, с. 49—50); кучер — допущение.', at('pss62', 'т. 62, прим. 6 к № 34, с. 49')) },
    { id: 'walker', space: 'yard', dress: 'peasant-19c', pose: 'walk', at: [1.5, 104], path: [[1.5, 104], [1.5, 46], [1.5, 104]], palette: [0x6a5a48, 0x3e3832, 0x8a7a5a], height: 1.68,
      note: ours('Крестьянин идёт по «прешпекту» от ворот.', PEOPLE_BASIS + '«Прешпект» — Гусев (1954, с. 34); допущение.', at('gusev54', 'с. 34', 'S')) },
  ],
  weather: { cover: 0.42, wind: { k: 0.3 },
    note: ours('Сухой осенний день.', 'Погода 23 сентября (5 октября) 1873 года не записана: облака и ветер — наше допущение.') },
  gaps: [
    'Лица не изображены: Толстой, Софья Андреевна и Крамской — фигуры эпохи, не портреты. Холст на мольберте — тоже без черт лица.',
    'Комната показана одна из двух возможных: в 1873 году кабинет мог быть ещё наверху, в комнате «с большим итальянским окном» (С. Л. Толстой, с. 211). Верхний этаж в сцене не ходовой: движок держит глаз на первом этаже.',
    'Кабинета «под сводами» (с октября 1885 года, портрет Репина 1891 года) в сцене нет — это другая остановка.',
    'Свечи, лампы, косы и сапожного инструмента нет: для 1873 года документа о них мы не нашли (сапоги Толстой шил в 1880-х). Фотографий в сцене нет.',
    'Грачей нет: у движка нет слоя птичьих голосов.',
    'Осенняя окраска деревьев — по времени года, а не по записи: погода 23 сентября (5 октября) 1873 года не записана.',
    'Музей-усадьба «Ясная Поляна» (ypmuseum.ru) не ответил: «сегодня» сказано по изданиям 1953—1963 годов, а не по нынешнему описанию музея; инвентарных номеров дивана и гравюры нет.',
  ],
};

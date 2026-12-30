/* Every cartridge the page can play. The engine knows none of them by name: a new era is a folder of JSON by the schema and
   one line here. */
import { era1812 } from './1812';
import grounds1812 from './1812/grounds.generated.json';
import epoch1812 from './1812/epoch.generated.json';
import { eraRevolution1917 } from './revolution-1917';

export const CARTRIDGES: Readonly<Record<string, unknown>> = { 'war-1812': era1812, 'revolution-1917': eraRevolution1917 };
/** The measured ground of a cartridge's battlefields (relief files and how they were made), beside the cartridge: the schema
 *  of the cartridge itself is not touched until its owner approves the next version. */
// One terrain survey serves both periods. Date filtering is applied when the
// city plan is decoded. The summer activity file must not run in December.
const neva = grounds1812.grounds.find(g => g.battleId === 'petersburg')!;
const seine = grounds1812.grounds.find(g => g.battleId === 'paris')!;
const campaign = { ...grounds1812, grounds: [...grounds1812.grounds,
  { ...seine, battleId: 'paris-1812', name: 'Париж · Сена и дворцы', door: false },
  { ...neva, battleId: 'senate-1825', name: 'Петербург · Сенатская площадь', door: false, files: { ...neva.files, life: undefined } },
] };
export const GROUNDS: Readonly<Record<string, unknown>> = { 'war-1812': campaign };
export const DEFAULT_CARTRIDGE = 'war-1812';
/** The epoch beside a cartridge: its threads and its passages «привело к» (core/epoch.ts), like the grounds not of its schema. */
export const EPOCHS: Readonly<Record<string, unknown>> = { 'war-1812': epoch1812 };

/** Ground addresses are independent of the film's calendar. Vite ships only
 * this small directory with the shell. A new location needs a real ground and
 * an entry here, never a separate HTML player or a fictitious film. */
export interface GroundRoute {
  id: string;
  title: string;
  year: number;
  /** 'field' — a measured ground of the cartridge; 'paris' — the 1789 pilot; 'room' — a 1:1 scene of the time machine (field3d/room) */
  engine: 'field' | 'paris' | 'room';
  secondary?: boolean;
  /** the city the time machine groups the stop under: its years stand side by side under the switcher, a click apart */
  place?: string;
  /** For multi-year and night-opening records, choose an existing phase. */
  arrival?: { date: string; time: string };
  /** Local metres. Bearing clockwise from north, tilt in degrees. */
  eye?: { x: number; z: number; bearing: number; tilt: number };
  views?: { title: string; x: number; z: number; bearing: number; tilt: number; fov: number }[];
  view?: { landmark: string; bearing: number; pitch: number; distance: number };
  aliases?: string[];
  /** a 1:1 scene of the time machine: where it stands on the globe (latitude, longitude) */
  at?: [number, number];
}
/** The time machine's historical bundles: the stops of the switcher grouped by theme, in the order of the school course. A route id
 *  that the era does not have is skipped; a route in no bundle stands under «Другие места». */
export interface GroundBundle { id: string; title: string; routes: string[] }
export const GROUND_BUNDLES: Record<string, GroundBundle[]> = {
  'war-1812': [
    { id: 'war-1812', title: 'Отечественная война 1812 года',
      routes: ['austerlitz', 'smolensk', 'borodino', 'fili-1812', 'poklonnaya-1812', 'petrovsky-1812', 'moscow', 'tarutino-1812', 'maloyaroslavets-1812', 'torzhok-1812', 'berezina-1812', 'petersburg', 'paris-1812', 'paris'] },
    { id: 'old-rus', title: 'Крещение Руси и Древняя Русь', routes: ['kyiv-988', 'novgorod-1270'] },
    { id: 'antiquity', title: 'Античный мир', routes: ['erebuni-782bc', 'rome-forum'] },
    { id: 'science', title: 'Рождение русской науки',
      routes: ['lomonosov-lab-1752', 'moscow-university-1755', 'vienna-belvedere-1759', 'mendeleev-1869'] },
    { id: 'literature', title: 'Золотой век русской литературы',
      routes: ['pushkin-mikhailovskoe-1825', 'dostoevsky-1866', 'yasnaya-polyana-1873'] },
    { id: 'revolutions', title: 'Век революций и экспедиций',
      routes: ['bastille-1789', 'bastille', 'kronstadt-1803', 'senate-1825', 'marx-london', 'petrograd-1917'] },
  ],
  /* lane R: the 1:1 scenes the film of the revolution opens on its globe (the scenes themselves belong to the immersion lane) */
  'revolution-1917': [
    { id: 'road-to-revolution', title: 'Путь к революции', routes: ['dostoevsky-1866', 'marx-london', 'mendeleev-1869', 'yasnaya-polyana-1873', 'nikolskoe-1885', 'nikolskoe-1885-01-11', 'khodynka-1896', 'mkht-1902', 'cherry-orchard-1904', 'bloody-sunday-1905', 'portsmouth-1905', 'tauride-duma-1906', 'winter-palace-1914', 'vyborg-bread-1917', 'tauride-february-1917', 'zurich-1917', 'pskov-1917', 'sealed-train-1917', 'finland-station-1917', 'petrograd-1917', 'winter-palace-1917', 'constituent-1918', 'brest-1918', 'ipatiev-1918', 'prechistenka-1919', 'prechistenka-1919-06', 'sukharevka-1922'] },
  ],
};
/* Z-9. Деревянный настил пешеходного моста Искусств ведёт к Лувру.
   Marchant de Beaumont, 1814, с. 118 (data/research/v81/paris_bridges_1814.json).
   Ось моста и точка осмотра — допущение. Прежний двор доступен в видах города. */
const parisWalk = () => ({
  eye: { x: 826.5, z: 119.8, bearing: 18.2, tilt: -3 },
  views: [{ title: 'У лавки', x: 580, z: -174, bearing: 109, tilt: 6, fov: 57 }],
});

export const GROUND_ROUTES: Record<string, GroundRoute[]> = {
  'war-1812': [
    { id: 'vienna-belvedere-1759', title: 'Вена', year: 1759, engine: 'room', place: 'Вена', at: [48.1915, 16.3809] },
    { id: 'bastille-1789', title: 'Париж', year: 1789, engine: 'paris', place: 'Париж', aliases: ['notre-dame-1789'] },
    { id: 'borodino', title: 'Бородино', year: 1812, engine: 'field', place: 'Бородино',
      /* B-67 (24 Dec): on foot among one's own — inside the northern lunette of the flèches, behind the guns of Colonel Boguslavsky's
         artillery («картечью артиллерии… занимавшей флеши», Bogdanovich t. 2, p. 178; the lunette held 7 guns, Novitsky 1902), at
         half past seven (a recorded phase of the field: a door lands on one): the guns face the attack, Vorontsov's grenadiers about
         them, and at eight Razout's division bursts in (the field's phase of 08:00, Zemtsov and Popov). The two views before it stay as views: before the flèches looking west at the
         French lines (B-62, 08:00) and by Utitsa looking south (the first, 06:00); the night of the bivouac stays on the line. */
      /* A-38, L-124: seven guns now occupy both faces of the lunette. Start
         behind the gap between two poles on one face, looking down the aisle. */
      arrival: { date: '1812-09-07', time: '0730' }, eye: { x: 1143.5, z: -36.5, bearing: 230, tilt: -6 },
      views: [
        { title: 'Перед флешами', x: 1000, z: 250, bearing: 265, tilt: 2, fov: 45 },
        { title: 'У Утицы', x: 951, z: 1594, bearing: 205, tilt: 2, fov: 45 },
      ] },
    { id: 'smolensk', title: 'Смоленск', year: 1812, engine: 'field', place: 'Смоленск',
      arrival: { date: '1812-08-16', time: '0930' }, eye: { x: 23, z: -965, bearing: 184, tilt: 6 } },
    { id: 'moscow', title: 'Москва', year: 1812, engine: 'field', place: 'Москва',
      /* B-61 (24 Dec): 4 (16) September, six in the evening — the day the wind carried the fire over the town (the field's phases
         «Ветер» 05:30 and «Наполеон у Петровского дворца» 18:00, Labaume): smoke over half the sky, the glow under it, the rows still
         standing as the square's card says. It was at noon of that day; the night of 2 (14) September before the fire stays on the line. */
      arrival: { date: '1812-09-16', time: '1800' }, eye: { x: 177, z: -242, bearing: 166, tilt: 11 } },
    { id: 'petersburg', title: 'Петербург', year: 1812, engine: 'field', place: 'Петербург',
      arrival: { date: '1812-08-01', time: '1100' },
      eye: { x: 52, z: 110, bearing: 351, tilt: 14 },
      views: [
        { title: 'Нева', x: -327, z: 29, bearing: 11, tilt: -4, fov: 45 },
        { title: 'Собор', x: 111, z: -342, bearing: 20, tilt: 1, fov: 28 },
      ] },
    { id: 'paris-1812', title: 'Париж', year: 1812, engine: 'field', place: 'Париж',
      arrival: { date: '1812-09-07', time: '1200' }, ...parisWalk() },
    { id: 'austerlitz', title: 'Аустерлиц', year: 1805, engine: 'field', secondary: true, place: 'Аустерлиц',
      arrival: { date: '1805-12-02', time: '0900' }, eye: { x: -873, z: -667, bearing: 245, tilt: 2 } },
    { id: 'senate-1825', title: 'Сенатская площадь', year: 1825, engine: 'field', secondary: true, place: 'Петербург',
      arrival: { date: '1825-12-26', time: '1300' }, eye: { x: -334, z: 76, bearing: 78, tilt: 8 },
      views: [
        { title: 'Сенат', x: -343, z: 42, bearing: 226, tilt: 5, fov: 42 },
        { title: 'Нева', x: -327, z: 29, bearing: 24, tilt: 2, fov: 50 },
      ] },
    { id: 'lomonosov-lab-1752', title: 'Лаборатория Ломоносова', year: 1752, engine: 'room', secondary: true, place: 'Петербург', at: [59.941, 30.281] },
    { id: 'erebuni-782bc', title: 'Эребуни', year: -782, engine: 'room', secondary: true, place: 'Ереван', at: [40.14, 44.536] },
    { id: 'rome-forum', title: 'Римский форум', year: 90, engine: 'room', secondary: true, place: 'Рим', at: [41.8916, 12.4866] },
    { id: 'moscow-university-1755', title: 'Главная аптека', year: 1755, engine: 'room', secondary: true, place: 'Москва', at: [55.7553, 37.6178] },
    { id: 'marx-london', title: 'Читальный зал', year: 1867, engine: 'room', secondary: true, place: 'Лондон', at: [51.5194, -0.1269] },
    { id: 'mendeleev-1869', title: 'Кабинет Менделеева', year: 1869, engine: 'room', secondary: true, place: 'Петербург', at: [59.9415, 30.2995] },
    { id: 'tauride-duma-1906', title: 'Первая Дума', year: 1906, engine: 'room', secondary: true, place: 'Петербург', at: [59.9458, 30.3780] },
    { id: 'winter-palace-1914', title: 'Манифест о войне', year: 1914, engine: 'room', secondary: true, place: 'Петербург', at: [59.9399, 30.3146] },
    { id: 'nikolskoe-1885', title: 'Никольская мануфактура', year: 1885, engine: 'room', secondary: true, place: 'Орехово-Зуево', at: [55.803, 38.97] },
    { id: 'nikolskoe-1885-01-11', title: 'Никольская: пятый день стачки', year: 1885, engine: 'room', secondary: true, place: 'Орехово-Зуево', at: [55.803, 38.97] },
    { id: 'khodynka-1896', title: 'Ходынское поле', year: 1896, engine: 'room', secondary: true, place: 'Москва', at: [55.7895, 37.5340] },
    { id: 'mkht-1902', title: 'Художественный театр', year: 1902, engine: 'room', secondary: true, place: 'Москва', at: [55.7602, 37.6129] },
    { id: 'cherry-orchard-1904', title: 'Премьера «Вишнёвого сада»', year: 1904, engine: 'room', secondary: true, place: 'Москва', at: [55.7602, 37.6129] },
    { id: 'petrograd-1917', title: 'Петроград', year: 1917, engine: 'room', secondary: true, place: 'Петербург', at: [59.9464, 30.3964] },
    { id: 'bloody-sunday-1905', title: 'Кровавое воскресенье', year: 1905, engine: 'room', secondary: true, place: 'Петербург', at: [59.9008, 30.2747] },
    { id: 'portsmouth-1905', title: 'Портсмут: мир с Японией', year: 1905, engine: 'room', secondary: true, place: 'Портсмут', at: [43.0806, -70.7441] },
    { id: 'zurich-1917', title: 'Цюрих: весть о революции', year: 1917, engine: 'room', secondary: true, place: 'Цюрих', at: [47.3722, 8.5442] },
    { id: 'pskov-1917', title: 'Отречение во Пскове', year: 1917, engine: 'room', secondary: true, place: 'Псков', at: [57.8128, 28.3498] },
    { id: 'sealed-train-1917', title: 'Пломбированный вагон', year: 1917, engine: 'room', secondary: true, place: 'Германия', at: [52.5250, 13.3690] },
    { id: 'finland-station-1917', title: 'Финляндский вокзал', year: 1917, engine: 'room', secondary: true, place: 'Петроград', at: [59.9556, 30.3560] },
    { id: 'vyborg-bread-1917', title: 'Хлебный хвост', year: 1917, engine: 'room', secondary: true, place: 'Петроград', at: [59.9590, 30.3490] },
    { id: 'tauride-february-1917', title: 'Таврический: два правительства', year: 1917, engine: 'room', secondary: true, place: 'Петроград', at: [59.9458, 30.3780] },
    { id: 'winter-palace-1917', title: 'Зимний дворец', year: 1917, engine: 'room', secondary: true, place: 'Петроград', at: [59.9405, 30.3135] },
    { id: 'constituent-1918', title: 'Учредительное собрание', year: 1918, engine: 'room', secondary: true, place: 'Петроград', at: [59.9458, 30.3780] },
    { id: 'brest-1918', title: 'Брест-Литовск: ни мира, ни войны', year: 1918, engine: 'room', secondary: true, place: 'Брест-Литовск', at: [52.0833, 23.6540] },
    { id: 'ipatiev-1918', title: 'Дом особого назначения', year: 1918, engine: 'room', secondary: true, place: 'Екатеринбург', at: [56.8445, 60.6090] },
    { id: 'prechistenka-1919', title: 'Дом Ивана Морозова: зима', year: 1919, engine: 'room', secondary: true, place: 'Москва', at: [55.7431, 37.5968] },
    { id: 'prechistenka-1919-06', title: 'Дом Ивана Морозова: июнь', year: 1919, engine: 'room', secondary: true, place: 'Москва', at: [55.7431, 37.5968] },
    { id: 'sukharevka-1922', title: 'Сухаревка: рынок нэпа', year: 1922, engine: 'room', secondary: true, place: 'Москва', at: [55.7720, 37.6328] },
    { id: 'dostoevsky-1866', title: 'Петербург Достоевского', year: 1866, engine: 'room', secondary: true, place: 'Петербург', at: [59.92691, 30.31821] },
    { id: 'novgorod-1270', title: 'Новгород', year: 1270, engine: 'room', secondary: true, place: 'Великий Новгород', at: [58.51841, 31.284312] },
    { id: 'kyiv-988', title: 'Крещение Руси', year: 988, engine: 'room', secondary: true, place: 'Киев', at: [50.4592, 30.5253] },
    { id: 'pushkin-mikhailovskoe-1825', title: 'Пушкин в Михайловском', year: 1825, engine: 'room', secondary: true, place: 'Михайловское', at: [57.0603, 28.9207] },
    { id: 'yasnaya-polyana-1873', title: 'Ясная Поляна', year: 1873, engine: 'room', secondary: true, place: 'Ясная Поляна', at: [54.072993, 37.530206] },
    { id: 'fili-1812', title: 'Совет в Филях', year: 1812, engine: 'room', secondary: true, place: 'Фили', at: [55.7395, 37.5137] },
    { id: 'poklonnaya-1812', title: 'Поклонная гора', year: 1812, engine: 'room', secondary: true, place: 'Москва', at: [55.7317, 37.5067] },
    { id: 'petrovsky-1812', title: 'Петровский дворец', year: 1812, engine: 'room', secondary: true, place: 'Москва', at: [55.7943, 37.5441] },
    { id: 'tarutino-1812', title: 'Тарутинский лагерь', year: 1812, engine: 'room', secondary: true, place: 'Тарутино', at: [55.1636, 36.9686] },
    { id: 'maloyaroslavets-1812', title: 'Малоярославец', year: 1812, engine: 'room', secondary: true, place: 'Малоярославец', at: [55.006, 36.455] },
    { id: 'torzhok-1812', title: 'Торжок: гонец на станции', year: 1812, engine: 'room', secondary: true, place: 'Торжок', at: [57.041, 34.96] },
    { id: 'berezina-1812', title: 'Березина', year: 1812, engine: 'room', secondary: true, place: 'Студянка на Березине', at: [54.33, 28.35] },
    { id: 'kronstadt-1803', title: 'Кронштадт: вокруг света', year: 1803, engine: 'room', secondary: true, place: 'Кронштадт', at: [59.98529, 29.77091] },
    { id: 'bastille', title: 'Бастилия · план', year: 1789, engine: 'field', secondary: true,
      eye: { x: 3014, z: 785, bearing: 62, tilt: 10 } },
    { id: 'paris', title: 'Париж', year: 1814, engine: 'field', secondary: true, place: 'Париж',
      ...parisWalk() },
  ],
  /* lane R: the same scenes as the 1812 film lists, by the same ids — one scene, two films */
  'revolution-1917': [
    { id: 'dostoevsky-1866', title: 'Петербург Достоевского', year: 1866, engine: 'room', secondary: true, place: 'Петербург', at: [59.92691, 30.31821] },
    { id: 'marx-london', title: 'Читальный зал', year: 1867, engine: 'room', place: 'Лондон', at: [51.5194, -0.1269] },
    { id: 'mendeleev-1869', title: 'Кабинет Менделеева', year: 1869, engine: 'room', secondary: true, place: 'Петербург', at: [59.9415, 30.2995] },
    { id: 'yasnaya-polyana-1873', title: 'Ясная Поляна', year: 1873, engine: 'room', secondary: true, place: 'Ясная Поляна', at: [54.072993, 37.530206] },
    { id: 'tauride-duma-1906', title: 'Первая Дума', year: 1906, engine: 'room', place: 'Петербург', at: [59.9458, 30.3780] },
    { id: 'nikolskoe-1885', title: 'Никольская мануфактура', year: 1885, engine: 'room', place: 'Орехово-Зуево', at: [55.803, 38.97] },
    { id: 'nikolskoe-1885-01-11', title: 'Никольская: пятый день стачки', year: 1885, engine: 'room', place: 'Орехово-Зуево', at: [55.803, 38.97] },
    { id: 'khodynka-1896', title: 'Ходынское поле', year: 1896, engine: 'room', place: 'Москва', at: [55.7895, 37.5340] },
    { id: 'mkht-1902', title: 'Художественный театр', year: 1902, engine: 'room', place: 'Москва', at: [55.7602, 37.6129] },
    { id: 'cherry-orchard-1904', title: 'Премьера «Вишнёвого сада»', year: 1904, engine: 'room', place: 'Москва', at: [55.7602, 37.6129] },
    { id: 'bloody-sunday-1905', title: 'Кровавое воскресенье', year: 1905, engine: 'room', place: 'Петербург', at: [59.9008, 30.2747] },
    { id: 'portsmouth-1905', title: 'Портсмут: мир с Японией', year: 1905, engine: 'room', place: 'Портсмут', at: [43.0806, -70.7441] },
    { id: 'winter-palace-1914', title: 'Манифест о войне', year: 1914, engine: 'room', place: 'Петербург', at: [59.9399, 30.3146] },
    { id: 'vyborg-bread-1917', title: 'Хлебный хвост', year: 1917, engine: 'room', place: 'Петроград', at: [59.9590, 30.3490] },
    { id: 'tauride-february-1917', title: 'Таврический: два правительства', year: 1917, engine: 'room', place: 'Петроград', at: [59.9458, 30.3780] },
    { id: 'zurich-1917', title: 'Цюрих: весть о революции', year: 1917, engine: 'room', place: 'Цюрих', at: [47.3722, 8.5442] },
    { id: 'pskov-1917', title: 'Отречение во Пскове', year: 1917, engine: 'room', place: 'Псков', at: [57.8128, 28.3498] },
    { id: 'sealed-train-1917', title: 'Пломбированный вагон', year: 1917, engine: 'room', place: 'Германия', at: [52.5250, 13.3690] },
    { id: 'finland-station-1917', title: 'Финляндский вокзал', year: 1917, engine: 'room', place: 'Петроград', at: [59.9556, 30.3560] },
    { id: 'petrograd-1917', title: 'Смольный', year: 1917, engine: 'room', place: 'Петроград', at: [59.9464, 30.3964] },
    { id: 'winter-palace-1917', title: 'Зимний дворец', year: 1917, engine: 'room', place: 'Петроград', at: [59.9405, 30.3135] },
    { id: 'constituent-1918', title: 'Учредительное собрание', year: 1918, engine: 'room', place: 'Петроград', at: [59.9458, 30.3780] },
    { id: 'brest-1918', title: 'Брест-Литовск: ни мира, ни войны', year: 1918, engine: 'room', place: 'Брест-Литовск', at: [52.0833, 23.6540] },
    { id: 'ipatiev-1918', title: 'Дом особого назначения', year: 1918, engine: 'room', place: 'Екатеринбург', at: [56.8445, 60.6090] },
    { id: 'prechistenka-1919', title: 'Дом Ивана Морозова: зима', year: 1919, engine: 'room', place: 'Москва', at: [55.7431, 37.5968] },
    { id: 'prechistenka-1919-06', title: 'Дом Ивана Морозова: июнь', year: 1919, engine: 'room', place: 'Москва', at: [55.7431, 37.5968] },
    { id: 'sukharevka-1922', title: 'Сухаревка: рынок нэпа', year: 1922, engine: 'room', place: 'Москва', at: [55.7720, 37.6328] },
  ],
};

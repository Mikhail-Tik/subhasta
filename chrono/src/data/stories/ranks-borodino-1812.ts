/* data/stories/ranks-borodino-1812.ts — BOARD F-44, a private's day at Borodino, 26 August (7 September) 1812: the men who stand about the viewer
   when he takes a man's place in the ranks (field3d/ranks.ts finds the place and the men; field3d/vignettes.ts sets them on the ground).

   No one wrote down who stood beside whom in a battalion of Vorontsov's division, what a private of it did at half past seven or what he said.
   So every man here is ours. What each does is a guess from what the witnesses of that day tell of other soldiers (Любенков, с. 37: «солдаты
   перекрестились»), and every note says so.

   What they say is of two kinds, and each line's note says which:
   - short everyday phrases composed for them — the author's leave of 28 December 2026 («Да, можно говорить», through the coordinator, to the
     question whether soldiers in the ranks at Borodino may speak short composed phrases marked «реконструкция»). They tell no fact of the battle;
   - words out of «Война и мир» (Л. Н. Толстой, ПСС в 90 т., т. 11, М.: ГИХЛ, 1940, с. 234 — read against the facsimile of the printed volume,
     tolstoy.ru, on 28 December 2026): what soldiers say on Raevsky's battery in the novel, brought here by us and called the novel's.
   A rumour goes along the rank to the viewer (story/ranks/rumour.ts): that the count is walking round his grenadiers — which is the small scene
   of data/stories/borodino-1812.ts, itself a reconstruction (Богданович, с. 183, has the count's words on his division, not that minute).

   The sources are those of data/stories/borodino-1812.ts, read there, and Tolstoy's volume. */
import type { Bearing, Doing, Figure } from '../../types/sandbox';
import type { Role, Step, Story } from '../../core/stories';
import type { Rumour } from '../../story/ranks/rumour';
import { type Around, type Company, mateAt, own01, type Place, type Post } from '../../field3d/ranks';
import { at, once, ours } from './tell';
import { SOURCES, VIGNETTES as FIELD } from './borodino-1812';

const BOG = at('bogdanovich1859', 'с. 183'), LYU = at('lyubenkov1837', 'с. 37'), TOL = at('tolstoy-pss-11', 'с. 234');
const NOR = at('norov-1903', 'с. 45'), RAD = at('radozhitsky-1835', 'с. 153'), DUST = at('radozhitsky-1835', 'с. 125');
/** The sources of the table «кто служил в армиях 1812 года» (data/research/armies-1812/demography.json, where each page is marked as read on its
 *  image or in its recognised text) that the men here stand by; tests/ranks.test.ts holds these lines and the numbers below to the table. */
export const TABLE = [
  { id: 'norov-1903', title: 'Норов А. С. Война и мир (1805–1812), изд. 1903', url: 'https://archive.org/details/voinaimir1805181008800' },
  { id: 'radozhitsky-1835', title: 'Радожицкий И. Т. Походные записки артиллериста, ч. 1, 1835', url: 'https://archive.org/details/pohodnyezapiskiartilleristas1812po1816go34' },
  { id: 'tselorungo-2017', title: 'Целорунго Д. Г. Офицеры и солдаты российской армии эпохи Отечественной войны 1812 года. Бородино, 2017', url: 'https://www.borodino.ru/wp-content/uploads/2018/02/BORODINO-Monografiya-2017-Text_210917_print.pdf' },
  { id: 'finland-1906', title: 'История лейб-гвардии Финляндского полка, ч. 1, 1906', url: 'https://archive.org/details/istorijalejbgvardiifinljandskagopolka130' },
] as const;
/** grenadiers, m: the table's reconstruction (no measure of grenadiers was found; the lists' privates are 165 cm in the mean) */
export const HEIGHT = { mean: 1.7, sd: 0.05 } as const;
/** the three ranks by height, first to third (the table's `line_order.ranks_by_height`) */
export const RANKS = ['tallest', 'shortest', 'middle'] as const;
/** the privates' ages, % by band of years (the table's `russia.age.privates_pct`) */
export const AGES: readonly (readonly [number, number, number])[] = [[16, 18, 7], [19, 20, 8], [21, 25, 27], [26, 30, 23], [31, 35, 14], [36, 40, 9], [41, 45, 6], [46, 50, 7.4]];
/** a rank under fire, shares (the table's `line_under_fire_share`, its own reconstruction) */
export const UNDER_FIRE = { still: 0.6, follow: 0.2, whisper: 0.1, look: 0.1 } as const;
/** a man's eye is so far under the crown of his head, m */
const EYE_UNDER = 0.11;
/** the standard normal's quantile (Acklam's approximation): the height that so many in a hundred fall under */
function probit(p: number): number {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const lo = 0.02425;
  if (p < lo) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0]! * q + c[1]!) * q + c[2]!) * q + c[3]!) * q + c[4]!) * q + c[5]!) / ((((d[0]! * q + d[1]!) * q + d[2]!) * q + d[3]!) * q + 1); }
  if (p > 1 - lo) return -probit(1 - p);
  const q = p - 0.5, r = q * q;
  return ((((((a[0]! * r + a[1]!) * r + a[2]!) * r + a[3]!) * r + a[4]!) * r + a[5]!) * q) / (((((b[0]! * r + b[1]!) * r + b[2]!) * r + b[3]!) * r + b[4]!) * r + 1);
}
/** Tolstoy's volume: a novel, not a witness — its words are called its own wherever they stand */
export const TOLSTOY = { id: 'tolstoy-pss-11', title: 'Л. Н. Толстой. Полное собрание сочинений: в 90 т. Т. 11: Война и мир. Том третий. М.: ГИХЛ, 1940', url: 'https://tolstoy.ru/creativity/90-volume-collection-of-the-works/683/',
  note: 'Роман (1863–1869), не свидетельство. Страница 234 сверена по снимку печатного тома.' } as const;
const NOBODY = 'Лицо ни с кого не списано. ';
const WHERE = 'Богданович, с. 183: гренадерские батальоны Воронцова стояли во флешах. Кто стоял в этой шеренге, не записано: место — по расстановке поля, человек — наш.';
const OURS = 'Что делал и говорил рядовой этого батальона, не записано. Место и жест — наши.';
const WORN = ' Сукно у каждого выгорело и запылилось по-своему: это наше допущение; о пыли похода пишет Радожицкий (с. 125).';
const BORNE = ' Осанка у каждого своя — тоже наше допущение: одно плечо ниже на сантиметр-два, голова и спина по усталости.';
/** the coat and the summer trousers as issued (field3d/room/people.ts, `grenadier-coat-1812`), and what a summer of marching makes of them */
const CLOTH = { coat: 0x1f3a2a, faded: 0x44503f, linen: 0xe6e0d2, dusty: 0xb7aa8f, brass: 0xb89a4c } as const;
const mix = (a: number, b: number, k: number): number => {
  const ch = (sh: number): number => Math.round(((a >> sh) & 255) + (((b >> sh) & 255) - ((a >> sh) & 255)) * k);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
};
const SAID = 'Слова сочинены нами: что говорили в этой шеренге, никто не записал.';
const NOVEL = 'Слова из романа: так говорит солдат на батарее Раевского у Л. Н. Толстого («Война и мир», т. 3, ч. 2, гл. XXXI; ПСС, т. 11, с. 234). Роман, не свидетельство; сюда перенесено нами.';
/** a battery of the field fires a volley every so many seconds (field3d/army.ts SHOT; tests/ranks.test.ts holds the two together) */
export const EVERY = 40;
const COUNT = 'Что граф обходил гренадер в эту минуту, не записано: сценка у флешей — реконструкция (у Богдановича, с. 183, — слова графа о его дивизии). ' + SAID;
/** the count, as the field's small scene by the gorge names him (and as his likeness is found: field3d/room/likeness.ts) */
const COUNT_ID = 'vorontsov';
const PASSING = 'Где граф был в эту минуту, источники не говорят: что он прошёл перед этой шеренгой — наша реконструкция. ';

/** The company in the northern lunette of the flèches from six to eight: four metres behind where the route's door sets the eye, ten west of the
 *  small scene of Vorontsov and his grenadiers (data/stories/borodino-1812.ts `borodino-fleches`) — behind the limbers of Boguslavsky's guns, in
 *  the lane between two of them (the door's own point is on a limber's pole). The field's record gathers the
 *  division into battalions behind the works; Богданович (с. 183) has its grenadier battalions in the flèches themselves. Three ranks, seven files:
 *  as many as are seen from a place in them, not a count of the company. */
export const POSTS: readonly Post[] = [
  { id: 'north-lunette', at: { lat: 55.50834, lng: 35.82633 }, east: -9.5, south: 0.9, bearing: 228, from: 6 * 60, to: 8 * 60, files: 7, ranks: 3, me: [3, 1], unit: 'ru-2-comb-gren',
    /* the people by the gorge of the lunette (data/stories/borodino-1812.ts), the count among them, stand some fourteen metres behind this company */
    covers: 'borodino-fleches' },
];

/** The men about the viewer's place, each where the army has him, and what goes on among them. */
export function company(place: Place, o: { unit: string; files: number; ranks: number; shots: readonly number[]; post?: string }): Company {
  const { me, mates, turn } = place, c = Math.cos(me.yaw), s = Math.sin(me.yaw);
  /* a spot of the viewer's frame (m to his right, m behind him) in metres to the east and to the south of him */
  const spot = (right: number, behind: number): [number, number] => [right * c - behind * s, right * s + behind * c];
  const ahead = spot(0, -160), id = (m: Around): string => `r${m.row}m${m.man}`, here: [number, number] = [0, 0];
  const wait = (text: string, secs?: number): Doing => ({ act: 'wait', note: ours(text, OURS, BOG), ...(secs ? { for: secs } : {}) });
  /* a composed phrase and the novel's word: each with its note */
  const says = (text: string, to: string | undefined, what: string, basis = SAID): Doing => ({ act: 'talk', ...(to ? { with: to } : {}), says: text, note: ours(what, basis, BOG) });
  const M = (files: number, ranks: number): Around | null => mateAt(mates, files * 0.62, ranks * 0.66);
  const left = M(-1, 0), l2 = M(-2, 0), l3 = M(-3, 0), right = M(1, 0), r2 = M(2, 0), r3 = M(3, 0), front = M(0, -1), frontL = M(-1, -1), frontR = M(1, -1), fl2 = M(-2, -1), fl3 = M(-3, -1);
  /* ── by height, as the lists and the regulations have it (data/research/armies-1812, the rule of AGENTS.md «Солдаты 1812 года строятся по
        таблице»). A company in three ranks: the tallest in the first, the shortest in the second, those between in the third, and in each rank the
        height falls from the right flank to the left (История л.-гв. Финляндского полка, ч. 1, 1906, с. 154, by the regulations of 1811 — read in
        the page's recognised text). How tall: privates of the army's lists are 165 cm in the mean (Целорунго, 2017, с. 176, табл. 49); for
        grenadiers no measure was found, and the table's own reconstruction is taken — 170 cm in the mean, 5 cm of spread. So many men as stand here
        are given the heights such a spread has, in their order; each a few millimetres off, his own. The viewer is one of the second rank. ── */
  const everyone = [...mates, { ...me, right: 0, behind: 0, far: 0 } as Around], rankOf = (m: Around): number => ((m.rank % 3) + 3) % 3;
  const spread = everyone.map((_, i) => HEIGHT.mean + HEIGHT.sd * probit((i + 0.5) / everyone.length)).sort((a, b) => b - a);
  const byRank = (k: number): Around[] => everyone.filter((m) => rankOf(m) === k).sort((a, b) => b.right - a.right);
  const order = [...byRank(RANKS.indexOf('tallest')), ...byRank(RANKS.indexOf('middle')), ...byRank(RANKS.indexOf('shortest'))];
  const heights = new Map(order.map((m, i) => [m.man * 1000 + m.row, +(spread[i]! + 0.006 * (own01(m.row, m.man, 1) - 0.5)).toFixed(3)]));
  const tallOf = (m: { row: number; man: number }): number => Math.min(1.85, Math.max(1.55, heights.get(m.man * 1000 + m.row) ?? HEIGHT.mean));
  /* how old: the privates of the lists (Целорунго, с. 184–185, табл. 54). So many men as stand here are given the ages those shares have: the
     youngest go to the two who start at a shot, the oldest to the old soldier beside them, the rest to each by his own number */
  const ageAt = (q: number): number => {
    let sum = 0;
    for (const [from, to, pct] of AGES) { if (q < sum + pct) return Math.round(from + ((q - sum) / pct) * (to - from)); sum += pct; }
    return AGES[AGES.length - 1]![1];
  };
  const total = AGES.reduce((a, b) => a + b[2], 0), ages = mates.map((_, i) => ageAt(((i + 0.5) / mates.length) * total));
  /* ── a shot of the battery before them: two young soldiers start at it, the old one beside them does not. Who is young and who is old among these
        men is ours ── */
  const fr2 = M(2, -1), fr3 = M(3, -1), bl2 = M(-2, 1), young = new Set([fr2, bl2].filter((m): m is Around => !!m)), old = fr3;
  /* (the one who yawns stands in the third rank, behind and to the left: the viewer sees him when he looks round for the count) */
  const bl1 = M(-1, 1);
  const cast = new Set([left, l2, l3, right, r2, front, frontL, frontR, fl2, fl3, fr2, fr3, bl2, bl1].filter((m): m is Around => !!m));
  const years = new Map<Around, number>(), rest = mates.filter((m) => !young.has(m) && m !== old && m !== fl2 && m !== fl3).sort((a, b) => own01(a.row, a.man, 2) - own01(b.row, b.man, 2));
  /* (the one who bows to a ball is young too, the one who checks him is old) */
  const pool = [...ages];
  for (const m of [...young, fl2].filter((m): m is Around => !!m)) years.set(m, pool.shift()!);
  for (const m of [old, fl3].filter((m): m is Around => !!m)) years.set(m, pool.pop()!);
  for (const m of rest) years.set(m, pool.splice(Math.floor(own01(m.row, m.man, 6) * pool.length), 1)[0]!);
  const yearsOf = (m: Around): number => years.get(m) ?? 29;
  const people: Figure[] = mates.map((m): Figure => {
    const tall = tallOf(m), years = yearsOf(m);
    /* each man's cloth has had its own summer: the coat faded a little or more, the linen trousers dusty a little or more */
    const palette: [number, number, number] = [mix(CLOTH.coat, CLOTH.faded, 0.5 * own01(m.row, m.man, 7)), mix(CLOTH.linen, CLOTH.dusty, 0.08 + 0.5 * own01(m.row, m.man, 8)), CLOTH.brass];
    /* and each stands his own way after a night without sleep (the table of the armies, §3: one shoulder a centimetre or two lower, small shifts,
       nothing misshapen — its own reconstruction). The front rank, under the non-commissioned officer's eye, keeps squarer; the young draw the
       head in, the old soldiers carry it level; how tired a man is, is his own number */
    const tired = own01(m.row, m.man, 9), fresh = young.has(m) || m === fl2, seasoned = m === old || m === fl3;
    const bearing: Bearing = {
      ease: +(rankOf(m) === 0 ? 0.2 + 0.25 * tired : 0.35 + 0.4 * tired).toFixed(3),
      stoop: +(0.015 + 0.06 * tired + (years > 38 ? 0.025 : 0)).toFixed(3),
      shoulders: +(fresh ? 0.007 : -0.003 - 0.01 * tired).toFixed(4),
      roll: +((own01(m.row, m.man, 10) < 0.5 ? 1 : -1) * (0.022 + 0.026 * own01(m.row, m.man, 11))).toFixed(4),
      cock: +(0.09 * (own01(m.row, m.man, 12) - 0.5)).toFixed(4),
      nod: +(seasoned ? 0.01 : -0.015 - 0.07 * tired).toFixed(4),
    };
    const f: Figure = { id: id(m), space: 'field', dress: 'grenadier-coat-1812', pose: 'stand', at: [m.x - me.x, m.z - me.z], turn, height: tall, years, palette, bearing,
      note: ours(m === left ? 'Сосед слева. Гренадер сводной дивизии Воронцова.' : m === right ? 'Сосед справа. Гренадер сводной дивизии Воронцова.' : 'Гренадер сводной дивизии Воронцова.', NOBODY + WHERE + WORN + BORNE, BOG, DUST) };
    if (cast.has(m)) return f;
    /* a rank under fire, by the table's shares (its own reconstruction): six in ten stand still, two follow a ball with their eyes, one whispers or
       crosses himself, one looks at a neighbour or at the non-commissioned officer. Each at his own minute: no two stand alike */
    const k = own01(m.row, m.man, 3), long = 16 + 22 * own01(m.row, m.man, 4), side = own01(m.row, m.man, 5) < 0.5 ? -1 : 1;
    const own: Doing = k < UNDER_FIRE.still ? { act: 'wait', at: spot(m.right, m.behind - 3), note: ours('Стоит не шевелясь. Смотрит под ноги.', OURS, BOG), for: 4 + 3 * k }
      : k < UNDER_FIRE.still + UNDER_FIRE.follow ? { act: 'look-out', at: spot(m.right + side * 40, m.behind - 60), note: ours('Провожает глазами ядро.', 'Радожицкий, с. 153: «почти каждый солдат провожает ядро глазами» — о драгунах и артиллеристах того же дня. Сюда перенесено нами.', RAD), for: 5 + 4 * k }
        : k < UNDER_FIRE.still + UNDER_FIRE.follow + UNDER_FIRE.whisper ? { act: 'cross-self', note: ours('Крестится.', 'Любенков, с. 37, — о других солдатах того же боя. Место и жест — наши.', LYU) }
          : { act: 'wait', at: spot(m.right + side * 0.62, m.behind), note: ours('Глянул на соседа.', OURS, BOG), for: 4 + 4 * k };
    return { ...f, does: [wait('Ждёт в шеренге.', long), own] };
  });
  /* the non-commissioned officer who walks before the front: not a man of the army's ranks, one added */
  const lane = -0.66 - 1.35, unter: Figure = { id: 'unter', space: 'field', dress: 'grenadier-coat-1812', pose: 'stand', at: spot(-7.5, lane), turn, height: 1.79, years: 39,
    note: ours('Унтер-офицер. Проходит перед шеренгой.', NOBODY + 'Кто проходил перед этим батальоном, не записано. Нашивок унтер-офицера фигура не передаёт. Человек и его путь — наши.', BOG) };
  const stories: Story[] = [];
  const ROUND = 600, LOOP = 96, loops = [0, 1, 2, 3, 4, 5];
  /* ── the rank the viewer stands in: the neighbour on the left crosses himself, looks at him, says a word; then a rumour comes along from the left,
        is said to the viewer, and goes on to the right — or does not (what the men on the right say is his doing: story/ranks/rumour.ts) ── */
  const rumoured = !!(left && l2 && right && r2), parts: Story['cast'] = {};
  /* ── at this post the people of the field's small scene by the gorge stand with the company (Post.covers), the count among them: while the viewer
        is here they are people of this set and go by its clock, so that the one who was told of along the rank can come to him. (The author's word
        of 29 December 2026, through the coordinator: «графа так и не видно, о нём только говорят» — the rumour ends with a meeting.) ── */
  const post = POSTS.find((p) => p.id === o.post), scene = post?.covers ? FIELD.find((v) => v.id === post.covers && v.at.lat === post.at.lat && v.at.lng === post.at.lng) : undefined;
  /* (a point of that scene, metres east and south of its zero, as metres east and south of the viewer) */
  const from = (q: readonly [number, number]): [number, number] => [q[0] - (post?.east ?? 0), q[1] - (post?.south ?? 0)];
  const walk = scene?.tales.stories.find((q) => q.id === 'count');
  const meets = !!(scene && walk?.cast[COUNT_ID] && scene.people.some((f) => f.id === COUNT_ID) && rumoured && front && frontR);
  /* the seconds of his passing, of the long round: he leaves the gorge, rounds the left flank, stops before the viewer's file, goes on past the right
     flank and comes back behind the ranks. In those seconds the men have nothing else to do */
  const HOLE: [number, number] = [86, 120];
  const drawn = (text: string): Doing => ({ act: 'draw-up', with: COUNT_ID, note: ours(text, PASSING + OURS, BOG) });
  const glance = (text: string): Doing => ({ act: 'wait', with: COUNT_ID, note: ours(text, PASSING + OURS, BOG) });
  /* a small round told again and again through the long one, the seconds of the passing kept for `then` (and taken up again at `on`); with no count
     to come it is the small round, as before */
  const through = (period: number, each: (b: number) => Step[], then: Step[] = [], on = HOLE[1]): { round: number; steps: Step[] } => {
    if (!meets) return { round: period, steps: each(0) };
    const steps: Step[] = [];
    for (let b = 0; b + period <= HOLE[0]; b += period) steps.push(...each(b));
    steps.push(...then);
    for (let b = on; b + period <= ROUND; b += period) steps.push(...each(b));
    return { round: ROUND, steps };
  };
  /* (the loops of the long round after the first begin when he has gone by) */
  const loopAt = (k: number): number => (k === 0 ? 0 : k * LOOP + (meets ? 30 : 0));
  if (left) {
    const silent = wait('Молчит. Смотрит перед собой.'), cross: Doing = { act: 'cross-self', note: ours('Крестится.', 'Любенков, с. 37, — о других солдатах того же боя. Место и жест — наши.', LYU) };
    const looks = wait('Глянул на вас.'), word = says('«Ну, с Богом.»', undefined, 'Говорит вам.'), out: Doing = { act: 'look-out', at: ahead, note: ours('Снова смотрит вперёд, на дым.', OURS, BOG) };
    /* the lips move, no word is written: a whispered prayer is not ours to compose */
    const whisper: Doing = { act: 'talk', note: ours('Шепчет молитву. Слов не слышно.', 'Любенков, с. 37: «солдаты перекрестились» — о других солдатах того же боя. Что он шептал, не записано. Место и жест — наши.', LYU) };
    const steps: Step[] = [];
    for (const k of loops) {
      const b = loopAt(k);
      steps.push({ t: b, face: ahead, does: silent }, { t: b + 9, does: cross }, { t: b + 15, face: ahead, does: whisper }, { t: b + 21, face: here, does: k === 0 ? word : looks }, { t: b + 27, face: ahead, does: out });
      if (k === 0 && rumoured) steps.push({ t: 44, face: id(l2!), does: wait('Слушает соседа.') }, { t: 48, face: here, does: says('«Граф обходит. Передай дальше.»', undefined, 'Передаёт вам то, что услышал.', COUNT) }, { t: 54.5, face: ahead, does: silent });
      if (k === 0 && meets) steps.push({ t: 95.5, does: drawn('Подтянулся: идёт граф.') }, { t: 113, face: ahead, does: silent });
    }
    parts[id(left)] = { steps };
  }
  if (right) {
    const out: Doing = { act: 'look-out', at: ahead, note: ours('Всматривается в дым.', OURS, BOG) }, turned = wait('Повернул голову на звук справа.'), waits = wait('Ждёт.');
    const steps: Step[] = [];
    for (const k of loops) {
      const b = loopAt(k);
      steps.push({ t: b, face: ahead, does: out }, { t: b + 15, face: spot(6, -6), does: turned }, { t: b + 24, face: ahead, does: waits });
      if (k === 0 && rumoured) steps.push({ t: 50, face: here, does: wait('Слушает, что вам сказали.') },
        { t: 60, face: id(r2!), does: { act: 'talk', with: id(r2!), note: ours('Говорит соседу справа. Что именно — зависит от того, передали ли вы слух.', COUNT, BOG) } },
        { t: 66, face: ahead, does: waits },
        { t: 70, face: here, does: { act: 'talk', note: ours('Спрашивает вас. Ответить можно только тем, что вы видели или слышали сами.', SAID, BOG) } },
        { t: 89.5, face: ahead, does: waits });
      /* the count comes by; and after, a word to the viewer about it (what word: story/ranks/rumour.ts `met`) */
      if (k === 0 && meets) steps.push({ t: 97.5, does: drawn('Вытянулся: граф идёт вдоль фронта.') },
        { t: 116, face: here, does: { act: 'talk', note: ours('Говорит вам о графе. Что именно — зависит от того, что вы ответили и видели ли его сами.', SAID, BOG) } },
        { t: 122.6, face: ahead, does: waits });
    }
    parts[id(right)] = { steps };
  }
  if (rumoured) {
    const starts = l3 ?? l2!;
    if (l3) parts[id(l3)] = { steps: [{ t: 0, face: ahead, does: wait('Ждёт.') }, { t: 40, face: id(l2!), does: says('«Слышь, граф по рядам идёт.»', id(l2!), 'Говорит соседу.', COUNT) }, { t: 44.5, face: ahead, does: 0 }, ...(meets ? [{ t: 92.5, does: drawn('Подтянулся: с левого фланга идёт граф.') }, { t: 110.5, face: ahead, does: 0 }] : []), { t: 210, does: { act: 'look-out', at: ahead, note: ours('Всматривается в дым.', OURS, BOG) } }, { t: 222, does: 0 }] };
    parts[id(l2!)] = { steps: [{ t: 0, face: ahead, does: wait('Ждёт.') }, ...(l3 ? [{ t: 40, face: id(starts), does: wait('Слушает.') }] : []), { t: 44, face: id(left!), does: says('«Граф идёт. Передай.»', id(left!), 'Передаёт дальше.', COUNT) }, { t: 48.5, face: ahead, does: 0 }, ...(meets ? [{ t: 93.5, does: glance('Косится на графа, не поворачивая головы.') }, { t: 111, face: ahead, does: 0 }] : []), { t: 300, does: { act: 'look-out', at: ahead, note: ours('Всматривается в дым.', OURS, BOG) } }, { t: 311, does: 0 }] };
    parts[id(r2!)] = { steps: [{ t: 0, face: ahead, does: wait('Ждёт.') }, { t: 60, face: id(right!), does: wait('Слушает.') }, { t: 64, face: r3 ? id(r3) : spot(8, 0), does: { act: 'talk', note: ours('Говорит дальше по шеренге. Что именно — зависит от того, передали ли вы слух.', COUNT, BOG) } }, { t: 69, face: ahead, does: 0 }, ...(meets ? [{ t: 98.5, does: drawn('Вытянулся.') }, { t: 116, face: ahead, does: 0 }] : [])] };
  }
  if (Object.keys(parts).length) stories.push({ id: 'rank', round: ROUND,
    tells: ours(rumoured ? 'По шеренге идёт слух: граф обходит гренадер.' : 'Сосед слева крестится.', 'О гренадерах Воронцова так никто не написал. Любенков пишет о своих солдатах в этом бою: «солдаты перекрестились» (с. 37). ' + (rumoured ? COUNT : 'Место и жест — наши.'), LYU, BOG),
    cast: parts });
  /* the man before the neighbour crosses himself a little after him: from behind it is his bowed head and his hand at the shoulder that are seen */
  if (frontL) {
    const waits = wait('Ждёт.'), cross: Doing = { act: 'cross-self', note: ours('Крестится.', 'Любенков, с. 37, — о других солдатах того же боя. Место и жест — наши.', LYU) };
    const q = through(58, (b) => [{ t: b, face: ahead, does: waits }, { t: b + 30, does: cross }, { t: b + 41, face: ahead, does: waits }],
      [{ t: 96.5, does: glance('Скосил глаза на графа.') }, { t: 112.5, face: ahead, does: waits }]);
    stories.push({ id: 'cross-too', round: q.round,
      tells: ours('Глядя на соседа, крестится и гренадер первой шеренги.', 'Любенков, с. 37: «солдаты перекрестились» — о других солдатах того же боя. Место и жест — наши.', LYU),
      cast: { [id(frontL)]: { steps: q.steps } } });
  }
  if (frontR && front) {
    const waits = wait('Ждёт.'), asks = says('«Сухарь остался?»', id(front), 'Спрашивает соседа.'), till = wait('Ждёт, пока тот достанет.');
    const hears = wait('Слушает, не поворачиваясь всем телом.'), gives: Doing = { act: 'hand', holds: 'bread', with: id(frontR), says: '«Держи.»', note: ours('Отдаёт сухарь.', SAID + ' Жест — наш.', BOG) };
    const a = through(66, (b) => [{ t: b, face: ahead, does: waits }, { t: b + 12, face: id(front), does: asks }, { t: b + 16.5, face: id(front), does: till }, { t: b + 24, face: ahead, does: waits }],
      [{ t: 97.5, does: drawn('Подтянулся: граф в двух шагах.') }, { t: 114, face: ahead, does: waits }]);
    const b = through(66, (b) => [{ t: b, face: ahead, does: waits }, { t: b + 13, face: id(frontR), does: hears }, { t: b + 16, face: id(frontR), does: gives }, { t: b + 23, face: ahead, does: waits }],
      [{ t: 97, does: drawn('Вытянулся: граф остановился прямо перед ним.') }, { t: 113.5, face: ahead, does: waits }]);
    stories.push({ id: 'rusk', round: a.round,
      tells: ours('Двое в первой шеренге делят сухарь.', SAID + ' Место и жест — наши.', BOG),
      cast: { [id(frontR)]: { steps: a.steps }, [id(front)]: { steps: b.steps } } });
  }
  /* the young bow to a ball, the old tell them not to (Норов, с. 45 — of the first balls of that morning); the old one's word is the novel's */
  if (fl2 && fl3) {
    const waits = wait('Ждёт.'), bows: Doing = { act: 'bow', note: once('Поклонился ядру: голова в плечи.', 'Норов, с. 45: новички кланяются ядрам — о гвардейской артиллерии в то же утро; здесь это наш гренадер. Ядра в полёте у людей вблизи сцена не показывает.', NOR), for: 2.6 };
    /* said without a laugh: a rank that waits under fire does not smile (the table, «чего рисовать нельзя») */
    const word: Doing = { act: 'talk', with: id(fl2), says: '«Что, знакомая?»', note: once('Одёргивает молодого, не улыбаясь.', NOVEL, TOL) };
    const a = through(74, (b) => [{ t: b, face: ahead, does: waits }, { t: b + 30, does: bows }, { t: b + 33, face: ahead, does: waits }],
      [{ t: 94, does: glance('Косится на графа.') }, { t: 110.5, face: ahead, does: waits }]);
    const b = through(74, (b) => [{ t: b, face: ahead, does: waits }, { t: b + 31.4, face: id(fl2), does: word }, { t: b + 36.5, face: ahead, does: waits }],
      [{ t: 94.5, does: drawn('Подтянулся.') }, { t: 110.6, face: ahead, does: waits }]);
    stories.push({ id: 'duck', round: a.round,
      tells: once('Молодой поклонился ядру. Старый одёрнул его.', 'Норов, с. 45: новички кланяются ядрам, старые бойцы велят не кланяться — о гвардейской артиллерии в то же утро. ' + NOVEL, NOR, TOL),
      cast: { [id(fl2)]: { steps: a.steps }, [id(fl3)]: { steps: b.steps } } });
  }
  /* the battery's shots: the men's clock is in step with its volleys (field3d/view.ts sets it so), and a volley comes every EVERY seconds */
  const starts = [...young].filter(() => o.shots.length > 0);
  if (starts.length) {
    const first = o.shots[0]!, second = o.shots.find((q) => q > first + 1.1), flinch = (text: string): Doing => ({ act: 'flinch', note: ours(text, 'Что молодые вздрагивают на выстрел своей батареи, а старые нет — наше предположение о людях этой шеренги; выстрелы — те, что видны у орудий.', BOG), for: 0.7 });
    const parts: Story['cast'] = {};
    /* (the volleys go on while the count passes: the seconds 80…120 are told with what the men of the front rank do for him) */
    const waits = wait('Ждёт. Плечи подняты.'), again1 = flinch('Вздрогнул на выстрел.'), again2 = flinch('Вздрогнул снова.'), peers: Doing = { act: 'look-out', at: ahead, note: ours('Всматривается в дым.', OURS, BOG) };
    starts.forEach((m, i) => {
      /* a start takes a second and a third to pass; one who starts a second time before the first has passed goes from the one into the other */
      const lag = 0.16 + 0.09 * i, LASTS = 1.35, again = second !== undefined && i === 0 ? second + lag : null;
      const each = (b: number, plain = false): Step[] => {
        const steps: Step[] = [{ t: b, face: ahead, does: waits }, { t: b + first + lag, does: again1 }];
        if (again === null || again > first + lag + LASTS) steps.push({ t: b + first + lag + LASTS, face: ahead, does: waits });
        if (again !== null) steps.push({ t: b + again, does: again2 }, { t: b + again + LASTS, face: ahead, does: waits });
        if (!plain) steps.push({ t: b + 14 + 5 * i, does: peers }, { t: b + 24 + 5 * i, face: ahead, does: waits });
        return steps;
      };
      const front1 = rankOf(m) === 0, q = through(EVERY, (b) => each(b), front1 ? [...each(80, true), { t: 99, does: drawn('Вытянулся: мимо идёт граф.') }, { t: 116.5, face: ahead, does: waits }] : each(80), 120);
      parts[id(m)] = { steps: q.steps };
    });
    if (old) {
      const calm = wait('Старый солдат. На выстрел не оглядывается.'), eyes = wait('Покосился на молодого.');
      const each = (b: number): Step[] => [{ t: b, face: ahead, does: calm }, { t: b + first + 1.4, face: id(starts[0]!), does: eyes }, { t: b + first + 4.2, face: ahead, does: calm }];
      parts[id(old)] = { steps: through(EVERY, each, [...each(80), { t: 99.5, does: drawn('Стоит как на смотру.') }, { t: 117, face: ahead, does: calm }], 120).steps };
    }
    stories.push({ id: 'shot', round: meets ? ROUND : EVERY,
      tells: ours('Батарея бьёт. Молодой вздрагивает, старый — нет.', 'Кто из этих людей молод и кто стар, не записано; выстрелы — те, что видны у орудий. Место и жест — наши.', BOG),
      cast: parts });
  }
  /* one yawns and cannot help it: it is the waiting, not the hour */
  if (bl1) stories.push({ id: 'yawn', round: 150,
    tells: ours('Зевнул в кулак. Это не скука: так бывает, когда долго ждёшь.', 'Зевок перед делом — наше допущение: свидетели этого утра о нём не пишут. Человек и место — наши.', BOG),
    cast: { [id(bl1)]: { steps: [
      { t: 0, face: ahead, does: wait('Ждёт.') },
      { t: 21, does: { act: 'yawn', note: ours('Зевает в кулак.', 'Зевок перед делом — наше допущение: свидетели этого утра о нём не пишут.', BOG), for: 4.6 } },
      { t: 25.8, face: ahead, does: 0 },
      { t: 75, does: 1 },
      { t: 79.8, face: ahead, does: 0 }] } } });
  {
    const walks = wait('Идёт вдоль шеренги и оглядывает её.'), goes = wait('Идёт дальше, к правому флангу.'), back = wait('Возвращается.'), stands = wait('Стоит на левом фланге.');
    const points: Doing = { act: 'point', at: spot(-0.62, -0.66), says: '«Третий, не выпирай. Ровней.»', note: ours('Показывает, кому подровняться.', SAID + ' Это не уставная команда.', BOG) };
    const novel: Doing = { act: 'talk', says: '«Своё дело гляди.»', note: once('Одёргивает тех, кто засмотрелся на дым.', 'Слова из романа: так старый унтер-офицер одёргивает солдат, глядящих через вал, у Л. Н. Толстого («Война и мир», т. 3, ч. 2, гл. XXXI; ПСС, т. 11, с. 234). Роман, не свидетельство; сюда перенесено нами.', TOL) };
    const looks: Doing = { act: 'look-out', at: ahead, note: ours('Смотрит, что делается у флешей.', OURS, BOG) };
    /* when the count comes he is at the left flank, where his round has brought him: he stands fast, drawn up, and his eyes go with the count */
    const q = through(84, (b) => [
      { t: b, by: [spot(0.9, lane)], face: spot(0.9, 0), does: walks },
      { t: b + 13, face: spot(-0.62, -0.66), does: points },
      { t: b + 19.5, face: spot(-1.6, -0.66), does: novel },
      { t: b + 25, by: [spot(7.5, lane)], face: spot(7.5, 0), does: goes },
      { t: b + 44, face: ahead, does: looks },
      { t: b + 56, by: [spot(-7.5, lane)], face: spot(-7.5, 0), does: back }],
      [{ t: 88, face: spot(-6, 4), does: drawn('Замер и вытянулся: идёт граф.') }, { t: 98, face: spot(1, lane), does: drawn('Стоит не шевелясь, провожает графа глазами.') }, { t: 116, face: spot(-7.5, 0), does: stands }], 132);
    stories.push({ id: 'unter', round: q.round,
      tells: ours('Унтер-офицер проходит перед шеренгой и ровняет её.', 'Кто и как проходил перед этим батальоном, не записано. Человек, его путь и жест — наши.', BOG),
      cast: { unter: { steps: q.steps } } });
  }
  /* ── the people by the gorge, in this set: where they stand and go, counted from the viewer; their own stories as they are, but the count's ── */
  const others: Figure[] = [], theirs: Story[] = [];
  if (scene) {
    /* a part of theirs as steps of this set: the ways and the spots moved over, a doing kept as it is (or with its spot moved), one that was named
       by its number given as itself; `dt` seconds later */
    const roleIn = (role: Role): ((dt: number) => Step[]) => {
      const list: Doing[] = [], memo = new Map<Doing, Doing>();
      for (const b of role.steps) if (typeof b.does === 'object' && !list.includes(b.does)) list.push(b.does);
      const own = (d: Doing): Doing => { let k = memo.get(d); if (!k) { k = d.at ? { ...d, at: from(d.at) } : d; memo.set(d, k); } return k; };
      return (dt) => role.steps.map((b): Step => { const d = typeof b.does === 'number' ? list[b.does] : b.does;
        return { ...b, t: b.t + dt, ...(b.by ? { by: b.by.map(from) } : {}), ...(Array.isArray(b.face) ? { face: from(b.face) } : {}), ...(b.away ? { away: from(b.away) } : {}), ...(d ? { does: own(d) } : {}) }; });
    };
    others.push(...scene.people.map((f): Figure => ({ ...f, at: from(f.at), ...(f.does ? { does: f.does.map((d) => (d.at ? { ...d, at: from(d.at) } : d)) } : {}) })));
    for (const q of scene.tales.stories) if (q !== walk || !meets) theirs.push({ ...q, cast: Object.fromEntries(Object.entries(q.cast).map(([who, role]) => [who, { ...role, ...(role.at ? { at: from(role.at) } : {}), steps: roleIn(role)(0) }])) });
    if (meets && walk) {
      /* the count's own round by the gorge (data/stories/borodino-1812.ts: he looks out, speaks to one grenadier, shows another where the blow will come
         from, listens to the cannonade, goes back) is told here on the men's clock: once quicker, so that he stands where the viewer can find him between
         two shakos while he is asked «А сам-то видал его?»; then he comes; then his round again, four times */
      const his = roleIn(walk.cast[COUNT_ID]!), [looksOut, talks, shows, hears, home] = his(0) as [Step, Step, Step, Step, Step];
      const comes: Doing = { act: 'wait', note: ours('Идёт вдоль фронта своих гренадер.', PASSING + 'Путь и минута — наши.', BOG) };
      /* (his eyes are on the viewer's face: a spot far behind the viewer on the same line, since a spot near by is looked at on the ground) */
      const past = spot(1 - 8.9, lane + 17.9);
      const sees: Doing = { act: 'look-out', at: past, note: ours('Остановился перед шеренгой и оглядывает её. Взгляд задержался на вас.', PASSING + 'Жест — наш.', BOG) };
      const guns: Doing = { act: 'look-out', at: spot(4.6, -30), note: ours('Смотрит на батарею у бруствера.', PASSING + 'Жест — наш.', BOG) };
      const cast: Story['cast'] = { [COUNT_ID]: { steps: [
        { ...looksOut, t: 0 }, { ...talks, t: 14 }, { ...shows, t: 32 }, { ...hears, t: 48 },
        /* round the three grenadiers by their north, to the left flank of the company and along its front, to the gap before the viewer's file */
        { t: 85, by: [from([2.6, 0.2]), from([0.4, 0.1]), spot(-5.2, 3), spot(-4.4, lane), spot(1, lane)], face: spot(1, 0), does: comes },
        { t: 103, face: past, does: sees },
        { t: 110.5, by: [spot(4.6, lane)], face: spot(4.6, -30), does: guns },
        /* and back behind the ranks, wide of the grenadiers */
        { t: 119, by: [spot(4.9, 2.5), spot(-3.6, 2.5), spot(-5.5, 9.5), home.by![home.by!.length - 1]!], face: home.face!, does: looksOut.does! },
        ...[144, 240, 336, 432].flatMap((b) => his(b))] } };
      const g1 = walk.cast['gren-1'], g2 = walk.cast['gren-2'];
      if (g1) { const r = roleIn(g1), [a, b, c] = r(0) as [Step, Step, Step]; cast['gren-1'] = { steps: [{ ...a, t: 0 }, { ...b, t: 16 }, { ...c, t: 31 }, ...[144, 240, 336, 432].flatMap((k) => r(k))] }; }
      if (g2) { const r = roleIn(g2), [a, b, c] = r(0) as [Step, Step, Step]; cast['gren-2'] = { steps: [{ ...a, t: 0 }, { ...b, t: 34 }, { ...c, t: 47 }, ...[144, 240, 336, 432].flatMap((k) => r(k))] }; }
      theirs.push({ id: walk.id, round: ROUND,
        tells: once(walk.tells.text, `${walk.tells.basis ?? ''} ${PASSING}`.trim(), ...walk.tells.provenance),
        cast });
    }
  }
  /* the rumour as it concerns the viewer: his turn, what is said after by what he did, and the question he may answer only with what he has */
  const rumour: Rumour | null = rumoured ? { id: 'count', fact: 'count', round: ROUND, heard: 48.6,
    pass: { who: id(right!), from: 49, to: 60, say: '— Граф обходит. Передай.', keep: 'Промолчать' },
    after: [
      { who: id(right!), from: 60.5, to: 65.5, passed: '«Граф идёт. Передай.»', kept: '«Что слева говорили? Не слыхал?»' },
      { who: id(r2!), from: 64.5, to: 68.6, passed: '«Граф идёт.»', kept: '«Не слыхал.»' }],
    ask: { who: id(right!), from: 70.5, to: 84, line: '«А сам-то видал его?»',
      answers: [
        { id: 'saw', needs: 'seen', say: '— Видел. Позади стоит, с гренадерами говорит.', reply: '«Ну, значит, с нами.»' },
        { id: 'heard', needs: 'heard', say: '— Не видал. Слышал только.', reply: '«Слышал… Все слышали.»' }],
      silent: { say: 'Промолчать', reply: '«Молчишь. Ну, молчи.»' } },
    /* the count himself: a figure of the small scene at the flèches, some fourteen metres behind and to the left */
    sight: { who: COUNT_ID, within: 10, ...(meets ? { near: { reach: 5, within: 32 } } : {}) },
    /* and then he comes by himself (the count's own story below): the neighbour's word after it */
    ...(meets ? { met: { who: id(right!), from: 116.5, to: 122.5, saw: '«Он самый. Верно ты говорил.»', heard: '«Вот. Теперь и видал.»', silent: '«Видал? Сам граф.»', missed: '«Проглядел? Граф прошёл.»' } } : {}) } : null;
  return {
    v: { id: `ranks/${o.unit}/${me.row}/${me.man}`, at: { lat: 0, lng: 0 }, from: 0, to: 24 * 60, people: [...people, unter, ...others], tales: { stories: [...stories, ...theirs] },
      ...(scene?.things ? { things: scene.things.map((q) => ({ ...q, at: from(q.at) })) } : {}), ...(scene?.borne ? { borne: scene.borne } : {}) },
    ...(scene ? { covers: [scene.id] } : {}),
    books: [...SOURCES, TOLSTOY, ...TABLE],
    /* the infantry musket of 1808 (field3d/musket.ts); the coat and its red cuff as the men about him wear them (room/people.ts `grenadier-coat-1812`) */
    own: { piece: 'field-musket', cloth: 0x1f3a2a, cuff: 0xa3302a, eye: +(tallOf(me) - EYE_UNDER).toFixed(3) },
    life: { rumour, novel: ['«Что, знакомая?»', '«Своё дело гляди.»'], composed: 'слова — реконструкция', quoted: 'слова из романа Л. Н. Толстого' },
    every: EVERY,
  };
}

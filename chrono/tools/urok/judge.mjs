/* Суждения приёмки урока (tools/urok.mjs): только числа, без браузера и файлов. Проверены в tests/urok.test.ts. */

/** пределы: одно место на всю команду */
export const LIMIT = { ratio: 2.5, level: 1, big: 0.35, triangles: 1_300_000, calls: 200, programs: 110, black: 0.45, clear: 0.4, sec: 5 };

const sorted = (xs) => [...xs].sort((a, b) => a - b);
/** три значения до кадра и три после */
const around = (xs, i) => [1, 2, 3].flatMap((k) => [xs[i - k], xs[i + k]]).filter((x) => x !== undefined);

/** Скачок: кадр отличается от прошлого в `ratio` раз сильнее, чем соседние (наибольшее из трёх до и трёх после).
 *  `area` — доля картинки, которая при этом сменилась: меньше `big` — это надпись или вещь, а не прыжок всего кадра.
 *  Два прыжка подряд прячут друг друга от «наибольшего», поэтому второе по величине берётся, когда наибольшее стоит вплотную. */
export function jumps(diff, area, { ratio = LIMIT.ratio, level = LIMIT.level } = {}) {
  const out = [];
  for (let i = 1; i < diff.length; i++) {
    if (!(diff[i] > level)) continue;
    const near = around(diff, i);
    if (near.length < 4) continue;
    const s = sorted(near), most = s.at(-1);
    const beside = most === diff[i - 1] || most === diff[i + 1];
    const base = beside && most > ratio * s.at(-2) ? s.at(-2) : most;
    const times = diff[i] / Math.max(base, 0.01);
    if (times < ratio) continue;
    out.push({ i, diff: diff[i], times, area: area?.[i] ?? 1 });
  }
  return out;
}

/** Прыжки ближе `gap` кадров друг к другу — одно место: остаётся сильнейший, рядом число. */
export function group(list, gap = 5) {
  const out = [];
  for (const j of list) {
    const last = out.at(-1);
    if (last && j.i - last.to <= gap) { last.to = j.i; last.n++; if (j.diff > last.diff) Object.assign(last, { i: j.i, diff: j.diff, times: j.times, area: j.area }); }
    else out.push({ ...j, to: j.i, n: 1 });
  }
  return out;
}

/** Разница кадров и доля сменившейся площади; кадры серые, подряд, по w*h байт. */
export function differences(raw, size) {
  const n = Math.floor(raw.length / size), diff = new Array(n).fill(0), area = new Array(n).fill(0);
  for (let f = 1; f < n; f++) {
    let sum = 0, moved = 0;
    const a = (f - 1) * size, b = f * size;
    for (let k = 0; k < size; k++) { const d = Math.abs(raw[a + k] - raw[b + k]); sum += d; if (d > 10) moved++; }
    diff[f] = sum / size; area[f] = moved / size;
  }
  return { diff, area };
}

/** Пустота: большая часть кадра чёрная или ровно цвета очистки. rgb — байты кадра, clears — цвета очистки [r,g,b] 0..255. */
export function hollow(rgb, clears = []) {
  const n = rgb.length / 3;
  let black = 0;
  const hit = clears.map(() => 0);
  for (let i = 0; i < rgb.length; i += 3) {
    const r = rgb[i], g = rgb[i + 1], b = rgb[i + 2];
    if (r < 5 && g < 5 && b < 5) black++;
    clears.forEach((c, k) => { if (Math.abs(r - c[0]) < 3 && Math.abs(g - c[1]) < 3 && Math.abs(b - c[2]) < 3) hit[k]++; });
  }
  if (black / n > LIMIT.black) return `чёрное ${Math.round(100 * black / n)} % кадра`;
  const k = hit.findIndex((x) => x / n > LIMIT.clear);
  return k < 0 ? null : `цвет очистки (${clears[k].join(', ')}) на ${Math.round(100 * hit[k] / n)} % кадра`;
}

/** Запись конца занятия (format.md): одна, ровно эти поля, в data только числа и да/нет. Возвращает список причин. */
export function ending(records, { id, seconds } = {}) {
  if (!records.length) return ['запись urok-konec не пришла'];
  const why = [];
  if (records.length > 1) why.push(`запись urok-konec пришла ${records.length} раза, нужна одна`);
  const r = records[0];
  if (!r || typeof r !== 'object' || Array.isArray(r)) return [...why, 'в событии urok-konec нет записи (detail)'];
  const want = ['v', 'id', 'done', 'sec', 'data'];
  const extra = Object.keys(r).filter((k) => !want.includes(k)), missing = want.filter((k) => !(k in r));
  if (extra.length) why.push(`лишние поля: ${extra.join(', ')}`);
  if (missing.length) why.push(`нет полей: ${missing.join(', ')}`);
  if ('v' in r && r.v !== 1) why.push('v должно быть 1');
  if ('id' in r && r.id !== id) why.push(`id «${r.id}», а урок «${id}»`);
  if ('done' in r && typeof r.done !== 'boolean') why.push('done должно быть true или false');
  if ('sec' in r && !(Number.isInteger(r.sec) && r.sec >= 0)) why.push('sec должно быть целым числом секунд');
  else if (seconds !== undefined && 'sec' in r && Math.abs(r.sec - seconds) > LIMIT.sec) why.push(`sec ${r.sec}, а человек играл ${Math.round(seconds)} с`);
  if ('data' in r) {
    if (!r.data || typeof r.data !== 'object' || Array.isArray(r.data)) why.push('data должно быть объектом');
    else for (const [k, v] of Object.entries(r.data)) if (typeof v !== 'boolean' && !(typeof v === 'number' && Number.isFinite(v))) why.push(`data.${k}: только число или да/нет, свободного текста нет`);
  }
  return why;
}

/** Куски, которых эта страница не должна была просить. `foreign` — имена кусков других мест. */
export function strangers(files, foreign) {
  const name = (f) => f.split('/').pop().replace(/-[\w-]{8}\.\w+$/, '');
  return [...new Set(files.filter((f) => /\.(js|css)$/.test(f) && foreign.includes(name(f))).map(name))];
}

/** Сдвиг картинки от одного взгляда камеры к другому, в долях высоты кадра: точки на трёх глубинах. view, proj — как их шлёт three. */
export function flow(a, b) {
  if (!a?.view || !a.proj || !b?.view || !b.proj) return 0;
  let sum = 0, n = 0;
  for (const depth of [3, 12, 60]) for (const [x, y] of [[0, 0], [-.6, -.5], [.6, -.5], [-.6, .5], [.6, .5]]) {
    const p = a.proj, v = a.view;
    /* точка в глазах первой камеры, потом в мире (поворот ортогонален), потом на экране второй */
    const e = [depth * (x + p[8]) / p[0], depth * (y + p[9]) / p[5], -depth];
    const d = [e[0] - v[12], e[1] - v[13], e[2] - v[14]];
    const w = [0, 1, 2].map((r) => v[r * 4] * d[0] + v[r * 4 + 1] * d[1] + v[r * 4 + 2] * d[2]);
    const q = b.view, o = [0, 1, 2].map((r) => q[r] * w[0] + q[4 + r] * w[1] + q[8 + r] * w[2] + q[12 + r]);
    const z = Math.max(0.1, -o[2]), sx = b.proj[0] * o[0] / z - b.proj[8], sy = b.proj[5] * o[1] / z - b.proj[9];
    const aspect = p[5] / p[0];
    sum += Math.min(2, Math.hypot((sx - x) * aspect, sy - y) / 2); n++;
  }
  return sum / n;
}

export const clock = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;

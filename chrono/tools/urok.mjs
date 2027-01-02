/* Приёмка урока одной командой, одна на всех, кто строит уроки.

     npm run pack && npm run urok -- gallij                      живая сцена из собранного сайта
     npm run urok -- gonets --film zapis.mp4                     она же и готовая запись, кадр за кадром
     npm run urok -- zapis.mp4                                   только запись

   --sec 300        сколько занятия прожить, если запись urok-konec не пришла раньше
   --acts d.json    что нажать: [{"t":12.5,"key":"e"},{"t":20,"click":[0.5,0.8]},{"t":31,"click":".knopka"}], t в секундах занятия
   --docs путь      другой собранный сайт        --out папка   куда положить страницу (иначе shots-urok/<урок>)
   --mest 20        сколько подозрительных мест рисовать

   Урок ставит `data-ready="true"` на свой корень, когда нарисован первый кадр. Нарочную склейку объявляет в тот же кадр:
   dispatchEvent(new CustomEvent('urok-skleyka', { detail: 'почта' })). Конец занятия: событие `urok-konec` с записью в detail.
   Для записи склейки лежат рядом: zapis.skleyki.json, [{"t":63.9,"what":"почта"}].
   Выход 0 — годится, 1 — не годится, 2 — проверить не удалось. Нужны ffmpeg и браузер (CHROME_PATH). */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { film as look, three } from './urok/film.mjs';
import { built, scene } from './urok/scene.mjs';
import { BLIND, judge, sheet, sort } from './urok/sheet.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2);
const arg = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const first = args[0] && !args[0].startsWith('--') ? args[0] : '';
if (!first) { console.error('npm run urok -- <урок или запись.mp4> [--film запись.mp4] [--sec 300] [--acts действия.json]'); process.exit(2); }
const alone = /\.(mp4|webm|mov)$/i.test(first), filmFile = alone ? first : arg('--film', '');

/** место по id или адресу из открытого списка; нет в списке — адрес как есть, через ?all */
export function placeOf(word, list) {
  for (const m of list.matchAll(/id: '([\w-]+)', hash: '([\w-]+)', name: '([^']+)'[\s\S]*?open: ([^\n]+)/g)) {
    if (m[1] !== word && m[2] !== word) continue;
    const folder = (m[4].match(/import\('[^']*?([\w-]+)'\)/) ?? [])[1] ?? (list.match(new RegExp(`const ${(m[4].match(/^(\w+) &&/) ?? [])[1]} = [^\\n]*?/([\\w-]+)/index\\.ts`)) ?? [])[1] ?? m[2];
    return { id: m[1], hash: m[2], name: m[3], folder, open: true };
  }
  /* уроки раздела «8 класс», которых нет среди открытых мест. Их проход пальцем и клавишей: tools/urok/acts/<урок>.json */
  if (word === 'element') return { id: 'element', hash: 'mendeleev-son', name: 'Поймай элемент', folder: 'mendeleev', open: false };
  if (word === 'shchelochnye') return { id: 'shchelochnye', hash: 'shchelochnye', name: 'Натрий и вода', folder: 'alkali', open: false };
  if (word === 'kalij') return { id: 'kalij', hash: 'kalij', name: 'Калий и вода', folder: 'alkali', open: false };
  if (word === 'litiy') return { id: 'litiy', hash: 'litiy', name: 'Литий и вода', folder: 'alkali', open: false };
  return { id: word, hash: word, name: word, folder: word, open: false };
}

try {
  const place = alone ? null : placeOf(first, readFileSync(join(root, 'src/open/places.ts'), 'utf8')), title = place?.name ?? basename(first);
  const out = resolve(arg('--out', join(root, 'shots-urok', place?.id ?? basename(first).replace(/\.\w+$/, '')))), notes = [], t0 = Date.now();
  let live = null, film = null;
  if (place) {
    const docs = resolve(arg('--docs', join(root, '..', 'docs')));
    if (!built(docs)) throw new Error(`нет собранного сайта в ${docs}: сначала npm run pack`);
    if (!args.includes('--docs') && spawnSync(process.execPath, [join(root, 'tools/fresh.mjs')]).status) notes.push('Сборка старее исходников: сначала npm run pack, потом проверка.');
    const acts = arg('--acts', '') ? JSON.parse(readFileSync(arg('--acts', ''), 'utf8')) : [];
    live = await scene({ docs, root, place, sec: Number(arg('--sec', 300)), acts, windows: Number(arg('--mest', 20)), samples: 7 }, (s) => console.log(`  ${s}`)).catch((e) => ({ error: `сцену проверить не удалось: ${String(e.message ?? e).split('\n')[0].slice(0, 200)}` }));
  }
  if (filmFile) {
    film = await look(filmFile);
    const cuts = filmFile.replace(/\.\w+$/, '.skleyki.json'); film.cuts = existsSync(cuts) ? JSON.parse(readFileSync(cuts, 'utf8')) : [];
    for (const j of sort(film.found, film.cuts).red) j.picture = three(filmFile, j.i, film.fps);
    for (const e of film.empty.slice(0, 4)) e.picture = three(filmFile, Math.round((e.t + .5) * film.fps), film.fps);
  }
  const parts = judge({ id: place?.id, live, film }), good = parts.every((p) => !p.bad.length);
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'otchet.html'), sheet({ id: place?.id, title, parts, notes, when: `${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC${filmFile ? ` · запись ${basename(filmFile)}` : ''}${place ? ` · адрес #${place.hash}` : ''}` }));
  writeFileSync(join(out, 'otchet.json'), JSON.stringify({ id: place?.id ?? null, film: filmFile || null, good, notes, parts: parts.map(({ name, bad, notes: n }) => ({ name, bad, notes: n })) }, null, 1));
  console.log(`\n${title}: ${good ? 'ГОДИТСЯ' : 'НЕ ГОДИТСЯ'}`);
  for (const n of notes) console.log(`  ! ${n}`);
  for (const p of parts) { console.log(`${p.bad.length ? '✗' : '✓'} ${p.name}`); for (const b of p.bad) console.log(`    ${b}`); for (const n of p.notes) console.log(`    · ${n}`); }
  console.log(`\n${BLIND}\n${join(out, 'otchet.html')} · ${Math.round((Date.now() - t0) / 1000)} с`);
  process.exit(live?.error ? 2 : good ? 0 : 1);
} catch (e) { console.error(`Проверить не удалось: ${e.message}`); process.exit(2); }

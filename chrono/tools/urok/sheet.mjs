/* Страница приёмки: вердикт, причины, кадры. Один файл, картинки внутри. */
import { clock, ending, LIMIT } from './judge.mjs';

const mb = (b) => `${(b / 1e6).toFixed(1)} МБ`, mln = (n) => `${(n / 1e6).toFixed(2)} млн`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const times = (n) => (n > 50 ? 'из неподвижности' : `в ${n.toFixed(1)} раза сильнее соседних`);

/** Скачки одного источника: красные, объявленные самой сценой и мелкие смены. */
export function sort(found, cuts = []) {
  const said = (j) => cuts.find((c) => Math.abs(c.t - j.t) < .25);
  return { red: found.filter((j) => j.area >= LIMIT.big && !said(j)), allowed: found.filter((j) => j.area >= LIMIT.big && said(j)).map((j) => ({ ...j, what: said(j).what })), small: found.filter((j) => j.area < LIMIT.big) };
}

/** Разделы страницы: { name, bad: [], notes: [], pictures: [{ src, text }] } */
export function judge({ id, live, film }) {
  const parts = [], add = (name, bad, notes = [], pictures = []) => parts.push({ name, bad: bad.filter(Boolean), notes: notes.filter(Boolean), pictures });
  const leaps = (name, found, cuts, extra) => {
    const { red, allowed, small } = sort(found, cuts);
    add(name, red.length ? [`${red.length} ${red.length === 1 ? 'место' : 'мест'}, где картинка меняется за один кадр: ${red.map((j) => clock(j.t)).join(', ')}`] : [],
      [allowed.length && `объявленные склейки: ${allowed.map((j) => `${clock(j.t)} ${j.what}`).join(', ')}`,
        small.length && `мелкие смены (надпись, лист, вещь), не считаются: ${small.map((j) => clock(j.t)).join(', ')}`, ...extra],
      red.map((j) => ({ src: j.picture, text: `${clock(j.t)} · ${times(j.times)} · сменилось ${Math.round(100 * j.area)} % кадра` })));
  };
  if (film) {
    leaps('Скачки в записи', film.found, film.cuts, [`просмотрены все ${film.frames} кадров подряд, ${clock(film.seconds)}`, film.fps < 24 && `в записи ${film.fps} кадров/с: снимайте 30, иначе рывок теряется`]);
    add('Пустоты в записи', film.empty.length ? [`${film.empty.length} с: ${film.empty.slice(0, 8).map((e) => `${clock(e.t)} ${e.why}`).join('; ')}`] : [], ['смотрел один кадр в секунду', film.empty.length && 'тёмная сцена может быть замыслом: посмотрите кадр сами'], film.empty.slice(0, 4).map((e) => ({ src: e.picture, text: `${clock(e.t)} · ${e.why}` })));
  }
  if (live?.error) add('Живая сцена', [live.error]);
  else if (live) {
    leaps('Скачки в живой сцене', live.found, live.cuts, [`прожито ${clock(live.seconds)} (${live.stopped}); подозрительных мест ${live.suspects}, нарисовано и сверено ${live.looked}`,
      live.off > 0 && `в ${live.off} кадрах второй проход разошёлся с первым: сцена каждый раз идёт чуть иначе`, !film && 'живой проход видит рывок взгляда и смену вида; вещь или человека, прыгнувших при спокойной камере, ищите по записи: --film']);
    add('Вес', [live.heavy.triangles > LIMIT.triangles && `самый тяжёлый кадр ${mln(live.heavy.triangles)} треугольников на ${clock(live.heavy.t)}, предел ${mln(LIMIT.triangles)}; выше предела ${Math.round(100 * live.over)} % занятия`,
      live.busy.calls > LIMIT.calls && `вызовов ${live.busy.calls} на ${clock(live.busy.t)}, предел ${LIMIT.calls}`, live.programs > LIMIT.programs && `программ ${live.programs}, предел ${LIMIT.programs}`],
    [`самый тяжёлый кадр: ${mln(live.heavy.triangles)} треугольников (${clock(live.heavy.t)}), до ${live.busy.calls} вызовов, программ ${live.programs}; считаны все проходы кадра`,
      `загрузка урока ${mb(live.load.bytes)}, файлов ${live.load.files}; крупнейшие: ${live.load.heavy.map(([n, b]) => `${n} ${mb(b)}`).join(', ')}`]);
    add('Пустоты и ошибки', [live.empty.length && `пустые кадры: ${live.empty.map((e) => `${clock(e.t)} ${e.why}`).join('; ')}`, live.broken.length && `программа видеокарты не собралась: ${live.broken[0]}`, live.lost && 'холст потерян', live.errors.length && `ошибки страницы (${live.errors.length}): ${live.errors[0]}`],
      [`смотрел ${live.sampled} кадров по всему занятию`], (live.empty.length ? live.empty : live.views).map((v) => ({ src: v.picture, text: v.why ? `${clock(v.t)} · ${v.why}` : clock(v.t), small: true })));
    add('Вход и возврат', live.back, [`холодный вход ${live.cold.toFixed(1)} с, второй ${live.second.toFixed(1)} с (процессор вместо видеокарты, на Mac числа другие)`, 'проверены скрытая вкладка на 20 секунд и смена размера окна']);
    add('Конец занятия', ending(live.konec.map((k) => k.d), { id, seconds: live.konec[0]?.t }), [live.konec.length && `пришло на ${clock(live.konec[0].t)}: ${JSON.stringify(live.konec[0].d)}`]);
    add('Спрятанное не загружается', [live.first.strangers.length && `первый экран просит: ${live.first.strangers.join(', ')}`, live.first.canvas && 'на первом экране есть холст', live.strangers?.length && `урок просит чужие сцены: ${live.strangers.join(', ')}`],
      [`первый экран: файлов ${live.first.files.length}, ${mb(live.first.bytes)}`, live.strangers === null && 'урока нет в списке открытых мест, он открыт через ?all: чужие сцены при входе не сверялись']);
  }
  return parts;
}

export const BLIND = 'Команда не видит: живые ли люди и движения, хороша ли картинка на вкус, верна ли история и наука, слышен ли звук, плавно ли на настоящем Mac. Это смотрит человек: запись целиком, крупные планы и #proverka на Mac.';

export function sheet({ id, title, parts, notes, when }) {
  const good = parts.every((p) => !p.bad.length), pic = (p) => `<figure${p.small ? ' class="s"' : ''}><img src="data:image/jpeg;base64,${p.src.toString('base64')}" alt="Кадр ${esc(p.text)}"><figcaption>${esc(p.text)}</figcaption></figure>`;
  return `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Приёмка: ${esc(title)}</title><style>
:root{color-scheme:light dark}body{font:16px/1.5 system-ui,sans-serif;max-width:1100px;margin:0 auto;padding:32px 20px}h1{font-size:30px;margin:0}h1 b{color:#b3261e}h1 b.g{color:#1c7a3d}
@media(prefers-color-scheme:dark){h1 b,.bad{color:#ff8a80!important}h1 b.g,h2 i{color:#7bd99a!important}}
section{border-top:1px solid #8886;padding:14px 0}h2{font-size:18px;margin:0 0 4px}h2 i{font-style:normal;color:#1c7a3d}h2 i.n{color:inherit}.bad{color:#b3261e}ul{margin:4px 0;padding-left:20px}li.q{opacity:.72;font-size:14px}
.p{display:flex;flex-wrap:wrap;gap:10px}figure{margin:8px 0;width:100%}figure.s{width:220px}img{width:100%;display:block}figcaption{font-size:13px;opacity:.75}</style>
<h1>${esc(title)}: <b class="${good ? 'g' : ''}">${good ? 'годится' : 'не годится'}</b></h1><p>${esc(when)}${notes.map((n) => `<br><span class="bad">${esc(n)}</span>`).join('')}</p>
${parts.map((p) => `<section><h2>${p.bad.length ? '<span class="bad">✗</span>' : '<i>✓</i>'} ${esc(p.name)}</h2><ul>${p.bad.map((b) => `<li class="bad">${esc(b)}</li>`).join('')}${p.notes.map((n) => `<li class="q">${esc(n)}</li>`).join('')}</ul><div class="p">${p.pictures.filter((x) => x.src?.length).map(pic).join('')}</div></section>`).join('\n')}
<section><h2>Чего команда не видит</h2><p>${esc(BLIND)}</p></section></html>`;
}

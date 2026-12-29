/* ui/about.ts — «О проекте и источниках»: the layer of knowledge for the whole page.

   What the screen no longer says over the picture is said here, once and in full: how the sources are marked and how firm each
   fact is, how the film is made and how its time runs, where the map and the relief come from with the notices their licences ask
   for (the relief of the fields: the notice and the disclaimer of the Copernicus licence, word for word), the images, the fonts
   and the code. The sheet is drawn on its first opening from the cartridge and the grounds' manifests: a new ground or a new
   source of relief brings its own lines. */
import { PRODUCT_NAME } from '../brand';
import type { EraIndex } from '../core/era';
import type { GroundManifest } from '../field3d/manifest';

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

export class About {
  readonly element = el('section', 'cg-about');
  private drawn = false;

  constructor(private readonly ix: EraIndex, private readonly grounds: GroundManifest[]) {
    this.element.setAttribute('aria-label', 'О проекте и источниках');
  }

  /** Drawn once, when the sheet is first opened. */
  draw(): void {
    if (this.drawn) return;
    this.drawn = true;
    const e = this.element, ix = this.ix;
    const head = el('header', 'cg-about-head');
    head.append(el('p', 'cg-about-kick', PRODUCT_NAME), el('h2', '', ix.pkg.title),
      el('p', 'cg-about-lead', 'На экране — только история: картина, заголовок, короткий текст. Всё, на чём она стоит, — здесь и под каждой строкой: «Источник» открывает издание, страницу, отметку сверки и метку достоверности.'));
    e.append(head);

    this.section('Как читать источники', [
      'Каждый факт, цитата и запись погоды ссылаются на запись библиотеки пакета и на точное место в издании; вся библиотека — в «Библиотеке». Википедия, сборники цитат и пересказы источником не служат.',
      'Отметка сверки: V — сверено по изданию первоисточника; S — по надёжной вторичной литературе; U — не сверено, в выпуск такие строки не попадают.',
      'Метка достоверности: «подтверждено» — документ эпохи, два независимых очевидца или вещественное свидетельство; «упоминается» — один очевидец, поздний пересказ или художественный текст, и карточка перечисляет, где именно; «реконструкция» — допущение редакции с основанием.',
      'Иноязычный текст на экране — в переводе редакции, если издание не называет переводчика; оригинал — в издании, указанном в «Источнике».',
    ]);
    this.section('Как сделан фильм', [
      'Планы фильма боя и фильма города выбраны редакцией по фазам сражения и записям города; слова и источники — пакета. Час фазы — так, как его называет источник.',
      'Время в фильме сжато и идёт неровно: где события часты — медленнее, между ними — быстрее; на паузе часы стоят. Камеру можно взять пальцем или мышью — фильм подождёт; «▶» возвращает её фильму.',
      'Места частей и укреплений на плане и на земле — по описаниям источников, а не съёмка местности: они приблизительны, и карточка записи говорит, насколько.',
    ]);

    const map = this.section('Карта и рельеф', [
      'Глобус: рельеф и вода — Natural Earth II и серый рельеф Natural Earth; реки и берега — векторные данные Natural Earth. Общественное достояние.',
      'Рельеф крупным планом (до ≈150 м на пиксель у мест эпохи): высоты ETOPO1 (NOAA), SRTM и GMTED2010 (U.S. Geological Survey) — общественное достояние; в Европе EU-DEM: produced using Copernicus data and information funded by the European Union — EU-DEM layers. На равнинах теневая отмывка усилена, чтобы долины и холмы были видны; их места — по данным высот. Высоты прочитаны из AWS Terrain Tiles (Tilezen); цвет — Natural Earth.',
      'Вода у Петербурга на глобусе (Нева, рукава дельты, Ладога, Финский залив): ESA WorldCover 10 m 2021 v200, CC BY 4.0 — © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium. Слой изменён: взяты только постоянные воды, мелкие реки нарисованы шире, как на карте, дамба 2011 года снята. Берег показан нынешний: намывы XX–XXI веков на западе Васильевского острова ещё не исправлены по плану 1753 года.',
    ]);
    /* the relief of the fields, by its source: the notice and the disclaimer its licence asks for, word for word */
    const bySource = new Map<string, GroundManifest[]>();
    for (const g of this.grounds) {
      const k = `${g.source.title}|${g.source.notice}`;
      bySource.set(k, [...(bySource.get(k) ?? []), g]);
    }
    for (const gs of bySource.values()) {
      const s = gs[0]!.source, box = el('div', 'cg-about-licence');
      box.append(el('p', '', `Рельеф полей 1:1 — ${gs.map((g) => g.name).join('; ')}: ${s.title.replace(/,\s*тайл.*$/, '')}, данные переработаны.`));
      const notice = el('p', 'cg-about-quote'); notice.lang = 'en'; notice.textContent = s.notice;
      const disclaimer = el('p', 'cg-about-quote'); disclaimer.lang = 'en'; disclaimer.textContent = s.disclaimer;
      box.append(el('p', 'cg-about-small', 'Уведомление, которого требует лицензия:'), notice, el('p', 'cg-about-small', 'Оговорка лицензии:'), disclaimer);
      box.append(el('p', 'cg-about-small', 'Лицензия бесплатная, всемирная и бессрочная: воспроизведение, распространение и переработка разрешены с этими уведомлениями, которые переходят ко всякому, кто получает данные; поставщик данных продукт не одобряет и не рекомендует.'));
      if (s.licence) box.append(this.link('Текст лицензии', s.licence));
      map.append(box);
    }
    map.append(el('p', '', 'Числа Великой армии на ленте похода — по карте Ш. Ж. Минара «Carte figurative…» (Париж, 1869), общественное достояние; её оцифровка — пакет R HistData (М. Френдли), GPL.'));

    this.section('Изображения', [
      'Портреты, полотна, гравюры, фотографии и листы архива созданы в XVIII — начале XX века: это общественное достояние по возрасту работы либо открытые лицензии (CC0, CC BY, CC BY-SA). Для части листов из собрания Энн С. К. Браун (Библиотека Университета Брауна) и из Библиотеки Конгресса США хранитель указывает, что в США они не охраняются авторским правом («No Copyright – United States») или что ограничений на публикацию ему не известно («No known restrictions on publication»). Автор, собрание и права каждого изображения — в его карточке.',
    ]);
    const fonts = this.section('Шрифты и код', [
      'Cormorant Garamond, Manrope и JetBrains Mono — SIL Open Font License 1.1; файлы шрифтов и тексты лицензии лежат рядом со страницей. three.js — лицензия MIT, её текст — в начале скрипта страницы. Во время показа страница не обращается в сеть.',
    ]);
    const row = el('p', 'cg-about-links');
    row.append(this.link('Cormorant Garamond, Manrope, JetBrains Mono — OFL', 'assets/fonts-OFL.txt'));
    fonts.append(row);
  }

  private section(title: string, lines: string[]): HTMLElement {
    const s = el('section', 'cg-about-sect');
    s.append(el('h3', '', title));
    for (const l of lines) s.append(el('p', '', l));
    this.element.append(s);
    return s;
  }
  private link(text: string, href: string): HTMLAnchorElement {
    const a = el('a', 'cg-about-a', text) as HTMLAnchorElement;
    a.href = href; a.target = '_blank'; a.rel = 'noopener';
    return a;
  }
}

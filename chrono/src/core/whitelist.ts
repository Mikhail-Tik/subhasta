/* core/whitelist.ts — where a cartridge may send its reader to check a fact.

   The editorial standard (CLAUDE.md, section 8; the v3 blueprint's zero-Wikipedia mandate): a fact rests on an academic, archival,
   museum or state educational authority. Crowd-written summaries are not sources, however right they happen to be.
   Two lists. A banned host is an error in any build. A host on neither list is a question for the editor: a warning in a working
   build and an error in a release, until someone has looked at the site and put it on the trusted list here — with a word on who
   stands behind it. A source with no address at all (a printed book) is fine: the citation is the address. */

/** Never a source: crowd-written encyclopaedias and their mirrors, answer and essay banks, blogs. */
export const BANNED_HOSTS: readonly string[] = [
  'wikipedia.org', 'wikisource.org', 'wikimedia.org', 'wikiquote.org', 'wikidata.org', 'wikibooks.org', 'wiktionary.org',
  'fandom.com', 'wikia.com', 'ruwiki.ru', 'wikireading.ru', 'wiki2.org', 'dic.academic.ru', 'academic.ru',
  'livejournal.com', 'dzen.ru', 'zen.yandex.ru', 'pikabu.ru', 'otvet.mail.ru', 'znanija.com', 'studfile.net', 'studopedia.ru',
  'referat.ru', 'allbest.ru', 'infourok.ru', 'citaty.info', 'quora.com', 'reddit.com',
];

/** Words that give away a banned source in a title or a note. */
export const BANNED_WORDS: readonly RegExp[] = [/википеди/i, /wikipedia/i, /викитек/i, /wikisource/i, /викицитат/i, /wikiquote/i, /wikimedia/i, /fandom/i];

/** Institutions whose own pages may be cited. Each line says who stands behind the host. */
export const TRUSTED_HOSTS: readonly string[] = [
  /* the state's educational documents */
  'catalogue.bnf.fr',          // Catalogue général de la BnF
  'opernprojekt.uni-mainz.de', // Венская афиша, Университет Майнца
  'old.sgu.ru',                // Саратовский государственный университет, журнал «История и историческая память»
  'nbpublish.com',             // Научный журнал «Национальная безопасность / nota bene»
  'archeologickyatlas.cz',      // Археологический атлас Чешской академии наук
  'fipi.ru',                    // ФИПИ: кодификаторы, спецификации, открытый банк
  'edsoo.ru',                   // Единое содержание общего образования: федеральные рабочие программы
  'edu.gov.ru',                 // Министерство просвещения
  'publication.pravo.gov.ru',   // официальное опубликование правовых актов
  /* academies, encyclopaedias, academic editions */
  'bigenc.ru',                  // Большая российская энциклопедия
  'vle.lt',                     // Visuotinė lietuvių enciklopedija: государственная энциклопедия Литвы
  'dlib.si',                    // Digitalna knjižnica Slovenije (Национальная и университетская библиотека Словении): факсимиле
  'feb-web.ru',                 // ФЭБ «Русская литература и фольклор» (ИМЛИ РАН)
  'rvb.ru',                     // Русская виртуальная библиотека: академические издания
  'pushkinskijdom.ru',          // Пушкинский Дом (ИРЛИ РАН)
  'gramoty.ru',                 // «Древнерусские берестяные грамоты»: корпус ИСл РАН и НИУ ВШЭ (А. А. Зализняк, В. Л. Янин)
  /* libraries and archives */
  'prlib.ru',                   // Президентская библиотека
  'runivers.ru',                // Руниверс: факсимиле изданий
  'rusneb.ru',                  // Национальная электронная библиотека
  'rsl.ru',                     // Российская государственная библиотека
  'nlr.ru',                     // Российская национальная библиотека
  'shpl.ru',                    // Государственная публичная историческая библиотека
  'histrf.ru', 'history.ru',    // Российское военно-историческое общество: портал «История.РФ»; doc.histrf.ru — «100 главных документов»
  'historyrussia.org',          // Российское историческое общество; docs.historyrussia.org — электронная библиотека исторических документов
  'esb.univ-lyon1.fr',          // Université Claude Bernard Lyon 1, daily Paris temperature series
  'lameteorologie.fr',          // La Météorologie, method and station history
  'persee.fr',                  // Archives parlementaires, Bibliothèque de la Sorbonne
  'parismuseescollections.paris.fr', // Paris Musées, musée Carnavalet
  'archives.senat.fr',          // Bibliothèque du Sénat, Dusaulx
  'history.dartmouth.edu',      // Dartmouth, Révolutions de Paris
  'bibliotekanauki.pl',         // ICM, Uniwersytet Warszawski
  'notredamedeparis.fr',        // Cathédrale Notre-Dame de Paris
  'www2.assemblee-nationale.fr', // Assemblée nationale, notices parlementaires
  'gallica.bnf.fr',             // Национальная библиотека Франции: факсимиле
  'digitale-sammlungen.de',     // Баварская государственная библиотека (BSB, MDZ): факсимиле изданий и газет
  'geschichtewiki.wien.gv.at',  // Wien Geschichte Wiki: справочник магистрата Вены и Венского городского архива (по Ф. Чайке)
  'khm.at',                     // Музей истории искусств, Вена: записи собрания
  'belvedere.at',               // Австрийская галерея Бельведер: музей во дворце
  'europeana.eu',               // Europeana: записи европейских музеев и библиотек (сверять по самому держателю)
  'archive.org',                // факсимиле изданий
  'hathitrust.org',             // факсимиле изданий
  'books.google.com', 'books.google.ru',   // факсимиле изданий
  'booksite.ru',                // Вологодская областная универсальная научная библиотека: электронные копии изданий
  'publications.hse.ru',        // НИУ «Высшая школа экономики»: публикации сотрудников
  'herzen.spb.ru',              // РГПУ им. А. И. Герцена: научные журналы университета
  'cheminsdememoire.gouv.fr',   // Министерство вооружённых сил Франции: «Пути памяти»
  'artsandculture.google.com',  // записи музеев, опубликованные самими музеями (Musée de l'Armée и др.)
  'imwerden.de',                // библиотека ImWerden (Мюнхен): постраничные копии изданий
  'napoleon.org',               // Fondation Napoléon (Париж): документы эпохи
  'institutcoppet.org',         // Institut Coppet (Париж): электронные издания классических текстов
  /* museums */
  'hermitagemuseum.org',        // Государственный Эрмитаж
  'tretyakovgallery.ru',        // Государственная Третьяковская галерея
  'rusmuseum.ru', 'rusmuseumvrm.ru',       // Государственный Русский музей
  'shm.ru',                     // Государственный исторический музей и Музей Отечественной войны 1812 года
  'pushkinmuseum.art',          // ГМИИ им. А. С. Пушкина
  'goskatalog.ru',              // Государственный каталог Музейного фонда
  '1812panorama.ru',            // Музей-панорама «Бородинская битва»
  'borodino.ru',                // Бородинский военно-исторический музей-заповедник
  'tolstoy.ru',                 // Государственный музей Л. Н. Толстого: Полное собрание сочинений в 90 томах (PDF)
  'kreml.ru',                   // Музеи Московского Кремля; collectiononline.kreml.ru — их собрание онлайн
  'musee-armee.fr',             // Musée de l'Armée (Париж): карточки предметов собрания
  'vladmuseum.ru',              // Владимиро-Суздальский музей-заповедник: каталоги собрания
  'alabin.ru',                  // Самарский областной историко-краеведческий музей им. П. В. Алабина: издания музея
  /* open collections (решение автора проекта 6 декабря 2026 г.): each image keeps its item card, call number and the terms of its copy */
  'vangoghletters.org',         // Письма Ван Гога: издание Музея Ван Гога и Института Гюйгенса (КНАВ)
  'artgallery.yale.edu',        // Yale University Art Gallery: записи собрания
  'newestmuseum.ru',            // Виртуальный музей нового западного искусства: ГМИИ им. А. С. Пушкина и Эрмитаж
  'loc.gov',                    // Library of Congress (США): Prints and Photographs, Geography and Map Division
  'repository.library.brown.edu', // Brown University Library: Anne S. K. Brown Military Collection, записи предметов (Brown Digital Repository)
  'rijksmuseum.nl',             // Rijksmuseum (Амстердам): открытый доступ
  'nga.gov',                    // National Gallery of Art (Вашингтон): открытый доступ
  'metmuseum.org',              // The Metropolitan Museum of Art: Open Access
  'britishmuseum.org',          // The British Museum (Лондон): страницы собрания и истории музея
  'rmg.co.uk',                  // Royal Museums Greenwich (Национальный морской музей, Лондон): хроники и записи собрания
  'mjp.univ-perp.fr',           // Digithèque MJP (Université de Perpignan, J.-P. Maury): тексты конституций и хартий
  'nam.ac.uk',                  // National Army Museum (Лондон): биографии и статьи музея
  'spbu.ru',                    // Санкт-Петербургский государственный университет: Музей-архив Д. И. Менделеева
  'doi.org',                    // DOI Foundation: постоянная ссылка на статью рецензируемого журнала у её издателя
  'culture.ru',                 // «Культура.РФ», портал Министерства культуры: музейные предметы
  /* maps and data named as such */
  'naturalearthdata.com', 'github.com', 'raw.githubusercontent.com', 'cran.r-project.org',
  'geonames.nga.mil',           // GEOnet Names Server, National Geospatial-Intelligence Agency (США): государственный газетир
];

const hostOf = (url: string): string => { try { return new URL(url).hostname.toLowerCase().replace(/^www\./, ''); } catch { return ''; } };
const under = (host: string, list: readonly string[]): boolean => list.some((h) => host === h || host.endsWith(`.${h}`));

export type HostVerdict = 'trusted' | 'banned' | 'unknown';

export function judgeHost(url: string): HostVerdict {
  const host = hostOf(url);
  if (!host || under(host, BANNED_HOSTS)) return 'banned';
  return under(host, TRUSTED_HOSTS) ? 'trusted' : 'unknown';
}

/** A banned source named in words: «по Википедии», "Wikipedia (en)". */
export const namesBannedSource = (text: string): boolean => BANNED_WORDS.some((w) => w.test(text));

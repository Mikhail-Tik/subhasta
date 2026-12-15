/** Local reading matter for the pilot, never fetched at runtime.
 * The letter qualifies the headline claim. U in the body marks a conjectural
 * detail within a documented scene. A marker is not a geolocated PersonStop. */
import type { Certainty, Person, Provenance, SourceRecord } from '../../types/chronoglobe';

export interface GroundNote {
  id: string;
  category: string;
  title: string;
  brief: string;
  text: string;
  evidence: Certainty;
  sourceIds: string[];
}

const museum = (id: string, title: string, path: string, note: string): SourceRecord => ({
  id, sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Paris Musées · Musée Carnavalet',
  title, url: 'https://www.parismuseescollections.paris.fr/' + path, note,
});
const chassin = (id: string, pages: string, note: string): SourceRecord => ({
  id, sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Ch.-L. Chassin (éd.)',
  year: 1889, title: 'Les élections et les cahiers de Paris en 1789. Paris, Jouaust, 1889, III, с. ' + pages,
  url: 'https://archive.org/details/leslectionsetl03chasuoft/page/' + pages.split('–')[0] + '/mode/1up', note,
});
const dusaulx = (id: string, pages: string, note: string): SourceRecord => ({
  id, sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'J. Dusaulx · Bibliothèque du Sénat',
  title: 'De l’insurrection parisienne et de la prise de la Bastille. Paris, Debure, 1790, с. ' + pages,
  year: 1790, url: 'https://archives.senat.fr/pdf/Pixerecourt/FR_SENAT_3FPX001.116_1850.pdf', note,
});
const notreDame = (id: string, title: string, path: string, note: string): SourceRecord => ({
  id, sourceType: 'academic_monograph', host: 'official_site', authorOrInstitution: 'Cathédrale Notre-Dame de Paris',
  title, url: 'https://www.notredamedeparis.fr/comprendre/architecture/' + path + '/', note,
});

export const sources: SourceRecord[] = [
  {
    id: 'weather', sourceType: 'map_dataset', host: 'academic_edition', authorOrInstitution: 'Daniel Rousseau · Université Lyon 1',
    title: 'La série des températures journalières à Paris de 1658 à 2023. Tjour, A47891:F47891 · ODS',
    year: 2025, url: 'https://esb.univ-lyon1.fr/donnees/tdr4R/RousseauD2024.ods',
    note: 'За 14 июля 1789 г. в таблице показаны минимум 15,3 °C, максимум 22,3 °C и среднее 18,8 °C. Округление до десятых.',
  },
  {
    id: 'thermometers', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Daniel Rousseau',
    title: 'La Météorologie, № 127, 2024, с. 33–42, особенно с. 39',
    year: 2024, url: 'https://lameteorologie.fr/admin/api/public/api/meteo/website/downloadArticlePDF/meteo_2024_127_33#page=7',
    note: 'С мая 1788 г. Journal de Paris публиковал суточные экстремумы по наблюдениям Парижской обсерватории.',
  },
  {
    id: 'perray', sourceType: 'map_dataset', host: 'facsimile', authorOrInstitution: 'Brossais Du Perray · Newberry Library',
    title: 'Remarques historiques, et anecdotes sur le château de la Bastille. Paris, Le Clere, 1789, с. 3, 7, 19 и план n54',
    year: 1789, url: 'https://archive.org/details/case_frc_15446/page/n54/mode/1up',
    note: 'S · Основа модели по обмеру листа в парижском досье v63. Перенос башен с плана на землю даёт погрешность около 1,3 м.',
  },
  {
    id: 'journal', sourceType: 'archival_doc', host: 'library', authorOrInstitution: 'Dartmouth College Library · M. H. Darrow (éd.)',
    title: 'Révolutions de Paris, № 1, 12–17 juillet 1789, с. 12, 20, 23',
    year: 1789, url: 'https://history.dartmouth.edu/sites/history.dartmouth.edu/files/rev1789french.pdf#page=14',
    note: 'На с. 20 буквы A–H обозначают восемь башен. Q и V обозначают разные подъёмные мосты.',
  },
  museum('cathala', 'Cathala. Plan de la Bastille levé en août 1789, D.12577', 'en/node/173294',
    'Августовский чертёж, выполненный уже после взятия крепости.'),
  {
    id: 'fer', sourceType: 'map_dataset', host: 'library', authorOrInstitution: 'Nicolas de Fer · Library of Congress',
    title: 'Huitieme plan de Paris divisé en ses vingts quartiers, G5834.P3 1705 .F4',
    year: 1705, url: 'https://www.loc.gov/resource/g5834p.ct000646/',
    note: 'Сена и остров Сите. Для привязки в v63 использовано русло реки. Этот лист на 84 года старше сцены.',
  },
  chassin('hardy', '522', 'Дневник книготорговца С.-П. Арди, т. VIII, л. 388. Утро 14 июля на улице Сен-Жак.'),
  chassin('mission', '523–524', 'Донесение Тюрио. Изложение протокола выборщиков, включая встречу с часовым.'),
  chassin('couriers', '531–532', 'Решение Постоянного комитета от 14 июля о посылке двух представителей в Национальное собрание.'),
  chassin('flue', '535–536', 'Примечание 2. Свидетельство швейцарского офицера де Флю в переводе, приводимом издателем.'),
  chassin('return', '548–549', 'Банкаль дез Иссар и Ганиль сообщают о возвращении из Версаля в Париж.'),
  chassin('shutters', '553–554', 'Об остановке торговли и работы в мастерских во время волнений.'),
  chassin('hymn', '558', 'Te Deum в соборе 15 июля. Дневник С.-П. Арди, т. VIII, л. 391.'),
  chassin('loaf', '597', 'Постановление парижских выборщиков о снижении цены с 22 июля и запись Арди. День недели в дневнике расходится с числом.'),
  {
    id: 'pay', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Krzysztof Derejski',
    title: 'Unfulfilled Dreams? The Financial Situation of Workers in Paris and the Department of Loir-et-Cher between 1789 and 1795, с. 18–20, табл. 1',
    url: 'https://bibliotekanauki.pl/articles/55995725.pdf#page=10',
    note: 'Master bricklayer, Apprentice bricklayer. Сноска 2 оговаривает данные за 1790 г. Для датировки снижения цены хлеба приоритет у постановления, опубликованного Шассеном.',
  },
  {
    id: 'bancal', sourceType: 'archival_doc', host: 'academic_edition', authorOrInstitution: 'J.-H. Bancal des Issarts · Persée',
    title: 'Discours… séance du 14 juillet 1789. Archives parlementaires, Iʳᵉ série, VIII, 1875, с. 233–234',
    year: 1875, url: 'https://www.persee.fr/doc/arcpa_0000-0000_1875_num_8_1_4668_t2_0233_0000_8',
    note: 'Выступление от имени представителей парижской ратуши, с. 233.',
  },
  dusaulx('entry', '74', 'Примечание 2. Отряд с Гревской площади и вступление Улена в крепость.'),
  dusaulx('summons', '80', 'Тюрио обращается к губернатору крепости и солдатам, поднимается на башни.'),
  dusaulx('list', '161–162', 'Tableau des vainqueurs. Комиссия ещё проверяла свидетельства. В итог включены вдовы и сироты.'),
  museum('garrison', 'M. Vagné et Cie. La prise de la Bastille, G.27791', 'fr/musee-carnavalet/oeuvres/la-prise-de-la-bastille-2',
    'Легенда печатного листа второй половины XIX века. Поздняя версия состава гарнизона.'),
  museum('portrait', 'Bernard-René Jourdan de Launay, gouverneur de la Bastille, G.41425', 'en/node/731031',
    'Имя и должность по каталогу. Сходство лица в сцене условно.'),
  museum('arrest', 'Prise de la Bastille avec l’arrestation de M. de Launay, P1559',
    'fr/musee-carnavalet/oeuvres/prise-de-la-bastille-avec-l-arrestation-de-m-de-launay-le-14-juillet-1789',
    'Неизвестный автор, около 1789 г. События разного времени сведены в одну картину.'),
  museum('stone', 'Pierre de la Bastille… donnée à Joseph Louvot par Pierre-Augustin Hulin, OM647',
    'fr/musee-carnavalet/oeuvres/pierre-de-la-bastille-avec-un-sceau-portant-l-embleme-de-la-republique',
    'Камень из Бастилии с печатью и эмблемой Республики.'),
  {
    id: 'deputy', sourceType: 'academic_monograph', host: 'official_site', authorOrInstitution: 'Assemblée nationale · Sycomore',
    title: 'Jacques, Alexis Thuriot de la Rosière, notice 11116',
    url: 'https://www2.assemblee-nationale.fr/sycomore/fiche/11116?legislature=3',
    note: 'Современная форма имени. В тексте Дюсо встречается Roziere.',
  },
  museum('palais', 'J.-L. Prieur, P.-G. Berthault. Motion faite au Palais Royal… le 12 juillet 1789, G.27679',
    'en/node/110460', 'Лист 3 из серии Tableaux historiques de la Révolution française. Дата в заглавии относится к событию.'),
  museum('buckets', 'Edmé Bouchardon. Porteur d’eau, D.13403', 'fr/musee-carnavalet/oeuvres/porteur-d-eau-0',
    'Рисунок XVIII века. Фигура со спины, в руках два ведра.'),
  museum('demachy', 'P.-A. Demachy. Démolition de la Bastille, le 17 juillet 1789, P705',
    'de/node/173080', 'Около 1789 г., масло по дереву. В описании музея отмечены повозка и лошади.'),
  notreDame('dimensions', 'Plans et élévations', 'plans', 'Обмеры собора, разделы о фасаде, нефе и розах.'),
  {
    id: 'front', sourceType: 'academic_monograph', host: 'official_site', authorOrInstitution: 'Cathédrale Notre-Dame de Paris',
    title: 'The Western Facade', url: 'https://www.notredamedeparis.fr/en/understand/architecture/the-western-facade/',
    note: 'В описании указаны ширина фасада 41 м и диаметр розы 9,60 м. Этим размерам следует этюд.',
  },
  museum('roger', 'L. Roger. Vue de l’extérieur de l’église de Notre Dame de Paris, G.3917',
    'fr/musee-carnavalet/oeuvres/vue-de-l-exterieur-de-l-eglise-de-notre-dame-de-paris',
    'Акватинта, 1787–1789. CC0 Paris Musées / Musée Carnavalet – Histoire de Paris.'),
  museum('festival', 'Révolutions de Paris, № 215. Fête de la Raison, G.28911', 'en/node/351208',
    'На листе напечатано P.210, в описании музея указана с. 201. Дата события по подписи — 20 брюмера II года.'),
  {
    id: 'convention', sourceType: 'archival_doc', host: 'academic_edition', authorOrInstitution: 'Archives parlementaires · Persée',
    title: 'Séance du 20 brumaire an II (10 novembre 1793), Iʳᵉ série, LXXVIII, 1911, с. 724, III',
    year: 1911, url: 'https://www.persee.fr/doc/arcpa_0000-0000_1911_num_78_1_42001_t1_0724_0000_1',
    note: 'Отчёт о заседании Конвента по Journal de Perlet, № 415, 11 ноября 1793, с. 331. Выступление Тюрио.',
  },
  notreDame('door', 'Le portail du jugement dernier', 'le-portail-du-jugement-dernier', 'Расширение центрального прохода в 1771 г.'),
  notreDame('spire', 'La flèche de Notre-Dame', 'la-fleche', 'Первый шпиль разобрали между 1786 и 1792 гг.'),
  notreDame('glass', 'Les vitraux de Notre-Dame', 'les-vitraux', 'Рассказ о витражах и их реставрации.'),
];

function person(id: string, name: string, short: string, nameOriginal: string, side: Person['side'], role: string,
                sourceId: string, citationDetail: string, identity: string, detail: string): Person {
  const roleProvenance: Provenance = { sourceId, citationDetail, certainty: 'V' };
  return {
    id, name, short, nameOriginal, side, role, roleProvenance,
    provenance: [roleProvenance, { sourceId: identity, citationDetail: detail, certainty: identity === 'deputy' ? 'S' : 'V' }],
  };
}

export const people: Person[] = [
  person('launay', 'Бернар-Рене Журдан де Лоне', 'Маркиз де Лоне', 'Bernard-René Jourdan de Launay', 'garrison',
    'Комендант Бастилии принимает делегации. По рассказу де Флю, к концу осады Лоне пишет записку с условиями сдачи. Офицер передаёт её за ворота.',
    'flue', 'Т. III, с. 535–536, прим. 2', 'portrait', 'Musée Carnavalet, G.41425'),
  person('thuriot', 'Жак-Алексис Тюрио де Ла Розьер', 'Ж. Тюрио', 'Jacques-Alexis Thuriot de la Rosière', 'civil',
    'Адвокат и выборщик от парижского округа идёт на переговоры с Лоне. С башни он видит людей в саду Арсенала. Когда Тюрио показывается им, снизу раздаются аплодисменты.',
    'mission', 'Т. III, с. 523–524', 'deputy', 'Sycomore, 11116'),
  person('hulin', 'Пьер-Огюстен Улен', 'П.-О. Улен', 'Pierre-Augustin Hulin', 'insurgents',
    'Горожане и солдаты на Гревской площади выбирают Улена своим командиром. По Дюсо, он входит в Бастилию одним из первых. Позже Улен подарит депутату Жозефу Луво камень из крепости.',
    'entry', 'С. 74, прим. 2', 'stone', 'Musée Carnavalet, OM647'),
  person('desmoulins', 'Камиль Демулен', 'К. Демулен', 'Camille Desmoulins', 'civil',
    'За два дня до штурма, 12 июля, Демулен выступает перед толпой в саду Пале-Рояля. Гравюра по рисунку Приёра показывает собравшихся среди стульев в саду.',
    'palais', 'Musée Carnavalet, G.27679, название и описание', 'palais', 'Tableaux historiques, лист 3'),
];

function note(id: string, category: string, title: string, brief: string, text: string,
              evidence: Certainty, ...sourceIds: string[]): GroundNote {
  return { id, category, title, brief, text, evidence, sourceIds };
}

const episodes: Record<string, string> = {
  launay: 'U · Положение фигур в 15:30 условно. На картине уже показан арест.',
  thuriot: 'U · Метка напоминает об утренней миссии. Где Тюрио в 15:30, неизвестно. V · В 1793 году мы снова встретим его в рассказе о соборе.',
  hulin: 'U · Точное место Улена в 15:30 неизвестно.',
  desmoulins: 'U · Фигура здесь напоминает о другой сцене. Присутствие Демулена у Бастилии в 15:30 не установлено.',
};
const portraits = people.map(p => {
  const refs = p.provenance.map(r => r.sourceId);
  if (p.id === 'launay') refs.push('arrest');
  if (p.id === 'thuriot') refs.push('summons', 'convention');
  return note(p.id, 'Люди', p.name, p.nameOriginal ?? p.short, p.role + ' ' + episodes[p.id],
    p.roleProvenance.certainty, ...new Set(refs));
});

export const notes: GroundNote[] = [
  note('plan', 'План', 'Восемь башен', 'Четыре с каждой стороны',
    'Сравните башни с буквами A–H на плане в газете. Буквы Q и V обозначают два разных подъёмных моста. S · Контур модели взят с плана Броссе дю Перре. U · Высота 24 м, низкий парапет и опущенный мост у закрытых ворот в 15:30 условны. В рассказе де Флю внутренние мосты опускают в конце осады.',
    'V', 'journal', 'perray', 'cathala', 'flue'),
  note('water', 'Ощущения', 'Что было во рву?', 'Вода и мокрый камень',
    'В рассказе де Флю человек ступает на доску над рвом, чтобы принять записку. Сколько под ним воды и есть ли она вообще, рассказ не уточняет. Рябь, блеск мостовой, запах застоявшейся воды и сырого известняка мы добавили для этой версии сцены.',
    'U', 'flue', 'perray'),
  note('bread', 'Цены', 'Сколько стоил хлеб?', '14½ су за четыре фунта',
    'Четыре фунта здесь означают вес одной буханки. V · Парижские выборщики называют действующую цену в 14 су 6 денье и снижают её с 22 июля до 13 су 6 денье. Арди пишет, что прежнюю цену платили давно. Для 14 июля это обоснованная оценка. U · Цена именно в этой лавке неизвестна.',
    'S', 'loaf'),
  note('wage', 'Заработок', 'Рабочий день каменщика', 'Мастер — 60 су, ученик — 40–45',
    'В парижской таблице мастер получает за день 3 ливра, ученик — от 2 до 2¼. В ливре 20 су. Дневную ставку платили за отработанные дни. Для некоторых профессий исследователь дополнил сведения за 1789 год данными 1790-го. U · Выплата в день штурма неизвестна.',
    'S', 'pay', 'shutters'),
  note('guard', 'Числа', 'Кто в гарнизоне?', '82 ветерана и 32 швейцарца',
    'Эти числа в подписи к литографии XIX века дают в сумме 114 человек. В примечании к рассказу де Флю указаны 32 швейцарца. Тюрио насчитал во дворе 36. Цифры расходятся. U · Число людей на каждой башне в 15:30 неизвестно.',
    'S', 'garrison', 'flue', 'mission'),
  note('crowd', 'Числа', 'Кого записали в победители?', '654 участника без ранений',
    'Это одна строка таблицы Дюсо. В ней отдельно учтены погибшие и раненые. В общий итог попали даже вдовы и сироты, а проверка свидетельств ещё шла. U · Сколько осаждавших одновременно стояло у стен в 15:30, таблица не говорит. Число фигур в сцене условно.',
    'V', 'list'),
  note('dispatch', 'Связь', 'Вести из ратуши', 'Париж → Версаль',
    '14 июля Банкаль дез Иссар и Ганиль везут в Национальное собрание известия из Парижа. Посланцы ещё не знают исхода третьих переговоров. На обратном пути их задерживают под Севром. До Пасси они добираются по воде. U · Сколько минут заняла дорога, установить не удалось.',
    'V', 'couriers', 'bancal', 'return'),
  note('weather', 'Числа', 'Термометр Парижа', '15,3–22,3 °C за день',
    'В ряду Даниэля Руссо за 14 июля среднесуточная температура равна 18,8 °C. Наблюдения для Journal de Paris вела Парижская обсерватория. U · Какая температура была у моста в 15:30, из этих данных узнать нельзя.',
    'V', 'weather', 'thermometers'),
  note('air', 'Ощущения', 'Воздух над двором', 'Густой дым и запах гари',
    'V · По словам де Флю, горел дом коменданта. Густой дым закрывал людей от взгляда. В сцене можно представить резкий сернистый запах пороха и дым горящего дерева. U · Сила ветра, запахи, звон колоколов именно в 15:30 и температура у моста не установлены.',
    'U', 'flue', 'hardy'),
  note('carrier', 'Ремесло', 'Водонос', 'По ведру в каждой руке',
    'На рисунке Бушардона водонос повёрнут к нам спиной. Прикиньте, сколько места занимают два ведра. Как разойтись с телегой на узкой улице? U · У нас нет сведений о пути водоноса и времени его прихода к этой булочной.',
    'V', 'buckets'),
  note('press', 'Печать', 'Как читатель увидит Бастилию', 'Первый номер Révolutions de Paris',
    'В номере за 12–17 июля читатель найдёт изображение взятия крепости, план с буквами и вид разборки стен. Сравните страницы 12, 20 и 23. На первой крепость ещё цела, на последней её уже разбирают. U · Какой лист продавали на этой улице в день штурма, неизвестно.',
    'V', 'journal'),
  note('horse', 'Улица', 'Всадник перед лавками', 'Утро на другом берегу',
    'Из окна на улице Сен-Жак книготорговец Арди видел молодого всадника во главе отряда. Всадник велел открыть лавки. Патрули останавливали экипажи. U · Конь у Бастилии напоминает об этом утре. Его масть и путь по предместью условны.',
    'V', 'hardy'),
  note('cart', 'Улица', 'Повозка у стен', 'Здесь уже через три дня',
    'На картине Пьера-Антуана Демаши к Бастилии подведены лошади, рядом телега. Художник показывает разборку крепости 17 июля. U · Мы заимствовали образ повозки для улицы 14 июля. Время проезда, груз и точная конструкция неизвестны.',
    'V', 'demachy'),
  note('artillery', 'Живопись', 'Где художник ставит зрителя?', 'Первый план картины',
    'На картине из музея Карнавале рядом с раненым и священником видны пушки. В глубине толпа окружает Лоне. U · Движение, звук и облик предметов в сцене условны. Калибр, модели и местные цены на ружья и порох здесь не установлены.',
    'V', 'arrest'),
  note('sentry', 'Караул', 'Часовой на башне', 'Взгляд в сад Арсенала',
    'Когда Тюрио поднялся с комендантом на башни, часовой предложил ему показаться собравшимся внизу. Так передан рассказ выборщика. U · Длительность смены и состав караула в 15:30 не установлены.',
    'V', 'mission'),
  note('routine', 'Распорядок', 'Когда закрываются ставни?', 'До семи и вскоре после одиннадцати',
    '14 июля ещё до семи утра Арди слышит набат с нескольких церквей. Вскоре после одиннадцати новая тревога заставляет лавочников на улице Сен-Жак закрыться. Выборщики упоминают опустевшие мастерские. U · Расписание отдельной мастерской в Сент-Антуанском предместье неизвестно.',
    'V', 'hardy', 'shutters'),
  ...portraits,
  note('cathedral', 'Фасад', 'Почему средний вход шире?', 'Две башни по 69 м',
    'Сравните вход с акватинтой Л. Роже. В 1771 году Суффло убрал центральную опору, чтобы в проём проходила процессия с балдахином. Ширина фасада в описании собора — 41 м, на странице обмеров — 43,5 м. В этюде принят первый размер. Старый шпиль разбирали между 1786 и 1792 годами. U · Его состояние в этот день неизвестно.',
    'S', 'roger', 'front', 'dimensions', 'door', 'spire'),
  note('rose', 'Витраж', 'Западная роза', 'Диаметр в этюде — 9,60 м',
    'Посмотрите на круг над входом, затем обернитесь к нему из нефа. С улицы виднее каменные переплёты, в помещении проступает цвет. Собор даёт два диаметра. В описании фасада — 9,60 м, в таблице обмеров — 9,70 м. Причина расхождения не указана. U · Узор, оттенки и цветные пятна на полу условны.',
    'S', 'front', 'dimensions', 'glass'),
  note('nave', 'Объём', 'Под сводами', '33 м до свода',
    'Ширина центрального нефа — 13 м, длина — 60 м. V · 15 июля 1789 года здесь прозвучит Te Deum. А 10 ноября 1793 года собор станет храмом Разума. Когда праздник Разума уже закончится, Тюрио, тот самый переговорщик у Бастилии, предложит Конвенту пойти сюда и спеть гимн Свободе. U · Свет и звук в этюде условны.',
    'S', 'dimensions', 'hymn', 'festival', 'convention'),
  note('seine', 'Город', 'Сите между рукавами Сены', 'План Никола де Фера, 1705',
    'Найдите на плане остров Сите и собор, затем проследите путь к Бастилии на правом берегу. Между планом и штурмом прошло 84 года. U · Линия набережной, очертания домов и запах речного ила в этом этюде условны.',
    'S', 'fer'),
];

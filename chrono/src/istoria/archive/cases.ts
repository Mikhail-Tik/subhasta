// Сверены именно фрагменты первичных текстов. Орфография оригинала сохранена.
// У одностраничных электронных изданий без пагинации указаны статья, глава
// и абзац либо дата записи. Внешние адреса для повторной сверки, без загрузок.
// Учебная часть и русские переводы написаны для этого занятия.
type Source={
  kind:'Закон'|'Сатира'|'Дневник'|'Воспоминания';
  by:string; name:string; place:string; edition:string; where:string;
  certainty:'Документ'|'Свидетельство автора'|'Литературный вымысел';
  verified:'V'; lang:'en'|'fr';
  excerpts:readonly (readonly [part:string,original:string,ru:string])[];
};
type Correction={
  caption:string; choices:readonly string[]; correct:number; clue:string;
};
export type Case={
  n:number; tool:'seal'|'rope'|'type'|'strike'|'chart'|'label';
  basis:'reconstruction'; source:Source;
  problem:string; task:string; submit:string; rows:readonly Correction[];
  result:string; discuss:string;
};
export const files:readonly Case[]=[
  {
    n:5,tool:'seal',basis:'reconstruction',
    // https://avalon.law.yale.edu/17th_century/england.asp
    source:{
      kind:'Закон',by:'Парламент Англии',name:'Билль о правах',place:'Англия · 1689 год',
      edition:'English Bill of Rights 1689. Йельский университет, юридическая библиотека Лилиан Голдман, проект «Авалон».',
      where:'Электронная страница документа. В перечне прав после слов «do in the first place» пункты 1, 5 и 6.',
      certainty:'Документ',verified:'V',lang:'en',
      excerpts:[
        ['Пункт 1','That the pretended power of suspending the laws or the execution of laws by regal authority without consent of Parliament is illegal;',
          'Притязание короны на право приостанавливать действие законов или их исполнение без согласия парламента незаконно.'],
        ['Пункт 5','That it is the right of the subjects to petition the king, and all commitments and prosecutions for such petitioning are illegal;',
          'Подданные вправе обращаться с прошениями к королю. За такое обращение незаконно заключать под стражу или преследовать по суду.'],
        ['Пункт 6','That the raising or keeping a standing army within the kingdom in time of peace, unless it be with consent of Parliament, is against law;',
          'В мирное время набирать или содержать в королевстве постоянную армию без согласия парламента противозаконно.'],
      ],
    },
    problem:'На чём поставить печать?',
    task:'В королевской канцелярии три приказа. Пропусти только те, которые не нарушают приведённых пунктов.',
    submit:'Приложить печать',
    rows:[
      {caption:'Не исполнять закон до весны. Парламент не спрашивали.',choices:['Пропустить','Задержать'],correct:1,clue:'Перечитай первый пункт. Имеет ли значение, надолго ли приостановили закон?'},
      {caption:'В мирное время содержать постоянное войско. Парламент дал согласие.',choices:['Пропустить','Задержать'],correct:0,clue:'В шестом пункте есть оговорка. Сравни её с последней строкой приказа.'},
      {caption:'Арестовать жителей за подачу прошения королю.',choices:['Пропустить','Задержать'],correct:1,clue:'В пятом пункте проверь, в чём именно обвиняют жителей.'},
    ],
    result:'Проходит один приказ из трёх. На содержание войска согласие получено. Молчание парламента не даёт короне права отложить закон, а за само прошение арестовывать нельзя.',
    discuss:'Каким документом ты проверишь, что согласие парламента действительно было получено?',
  },
  {
    n:13,tool:'rope',basis:'reconstruction',
    // https://www.gutenberg.org/files/829/829-h/829-h.htm#part01
    source:{
      kind:'Сатира',by:'Джонатан Свифт',name:'Путешествия Гулливера',place:'Лилипутия · роман XVIII века',
      edition:'Jonathan Swift. Gulliver’s Travels. Project Gutenberg, электронное издание № 829.',
      where:'Часть I, «Путешествие в Лилипутию», глава III. Абзац «This diversion is only practised», предложения 1, 3 и 4.',
      certainty:'Литературный вымысел',verified:'V',lang:'en',
      excerpts:[
        ['О танцах на канате','This diversion is only practised by those persons who are candidates for great employments, and high favour at court.',
          'Этой забавой занимаются лишь те, кто добивается важных должностей и большой милости при дворе.'],
        ['Условие победы','[…] and whoever jumps the highest, without falling, succeeds in the office.',
          '[…] и кто прыгнет выше всех, не упав, тот и получает должность.'],
        ['После назначения','Very often the chief ministers themselves are commanded to show their skill, and to convince the emperor that they have not lost their faculty.',
          'Очень часто даже первым министрам приказывают показать своё искусство и убедить императора, что они не утратили былой ловкости.'],
      ],
    },
    problem:'Кто получит казну?',
    task:'Казначей нужен сегодня. Назначь победителя по правилам Свифта. Затем доверь проверку казны тому, кто нашёл больше ошибок в счетах.',
    submit:'Сравнить назначения',
    rows:[
      {caption:'Должность по правилам двора',choices:['А','Б','В'],correct:2,clue:'Самый высокий прыжок ещё ничего не решает. Как заканчивается второе предложение на листе?'},
      {caption:'Проверка счетов',choices:['А','Б','В'],correct:1,clue:'Для сверки счетов важнее число найденных ошибок. Сравни последнюю строку.'},
    ],
    result:'При дворе побеждает В. Участник А прыгнул выше, но упал. Лучше всех проверил счета Б. Свифт доводит до нелепости отбор по умению угодить правителю.',
    discuss:'Что в этой истории помогает судить о взглядах Свифта? Доказывает ли она, что министров Англии выбирали на канате?',
  },
  {
    n:17,tool:'type',basis:'reconstruction',
    // https://www.archives.gov/founding-docs/constitution-transcript
    source:{
      kind:'Закон',by:'Конституционный конвент',name:'Конституция США',place:'США · редакция 1787 года',
      edition:'The Constitution of the United States. A Transcription. Национальный архив США. Первоначальная редакция, без позднейших поправок.',
      where:'Электронная страница рукописи в расшифровке. Статья I, разделы 1, 2 и 3, в каждом первое предложение.',
      certainty:'Документ',verified:'V',lang:'en',
      excerpts:[
        ['Статья I · раздел 1','All legislative Powers herein granted shall be vested in a Congress of the United States, which shall consist of a Senate and House of Representatives.',
          'Все предоставленные здесь законодательные полномочия принадлежат Конгрессу Соединённых Штатов, который состоит из Сената и Палаты представителей.'],
        ['Раздел 2','The House of Representatives shall be composed of Members chosen every second Year by the People of the several States, […]',
          'Палата представителей состоит из членов, которых население отдельных штатов избирает каждые два года, […]'],
        ['Раздел 3','The Senate of the United States shall be composed of two Senators from each State, chosen by the Legislature thereof, for six Years; and each Senator shall have one Vote.',
          'Сенат Соединённых Штатов состоит из двух сенаторов от каждого штата, избранных его законодательным собранием на шесть лет. У каждого сенатора один голос.'],
      ],
    },
    problem:'Перепутанные колонки',
    task:'Наборщик перепутал строки в таблице о Конгрессе. Нажимай на пары, чтобы менять их местами. Одна строка уже стоит правильно.',
    submit:'Дать в печать',
    rows:[
      {caption:'Кто избирает',choices:['Собрание штата','Избиратели штата'],correct:1,clue:'В первоначальной редакции только одну из палат напрямую избирало население.'},
      {caption:'Срок по общему правилу',choices:['Два года','Шесть лет'],correct:0,clue:'Найди, какую палату избирали каждые два года.'},
      {caption:'Два места от каждого штата',choices:['Указано','Не сказано в отрывке'],correct:1,clue:'Найди слово «двух» в разделе 3. Распространяется ли эта фраза на обе палаты?'},
    ],
    result:'В 1787 году в тексте Конституции закрепили два пути в Конгресс. Палату представителей выбирали граждане с правом голоса, сенаторов — законодательные собрания штатов.',
    discuss:'Из отрывка известно, что представителей избирает население. Достаточно ли этого, чтобы узнать, кто именно мог голосовать?',
  },
  {
    n:18,tool:'strike',basis:'reconstruction',
    // https://www.elysee.fr/la-presidence/la-declaration-des-droits-de-l-homme-et-du-citoyen
    source:{
      kind:'Закон',by:'Учредительное собрание Франции',name:'Декларация прав человека и гражданина',place:'Франция · 1789 год',
      edition:'Déclaration des droits de l’homme et du citoyen. Публикация Елисейского дворца, официальный сайт президента Франции.',
      where:'Электронная страница Декларации 1789 года, статья 11 полностью. Внутреннее деление на три части сделано для разбора.',
      certainty:'Документ',verified:'V',lang:'fr',
      excerpts:[
        ['Статья 11 · право',"La libre communication des pensées et des opinions est un des droits les plus précieux de l'homme ;",
          'Свободное выражение мыслей и мнений — одно из самых драгоценных прав человека.'],
        ['Носитель права','tout citoyen peut donc parler, écrire, imprimer librement,',
          'Поэтому каждый гражданин может свободно говорить, писать, печатать,'],
        ['Оговорка',"sauf à répondre de l'abus de cette liberté dans les cas déterminés par la loi.",
          'отвечая за злоупотребление этой свободой в случаях, предусмотренных законом.'],
      ],
    },
    problem:'Что вычеркнуть из заметки?',
    task:'Печатник добавил к статье свои слова. Коснись лишних вставок в заметке, чтобы зачеркнуть их. Сохрани все три смысла статьи.',
    submit:'Сверить корректуру',
    rows:[
      {caption:'Свободное выражение мнений',choices:['одно из прав человека'],correct:0,clue:'Проверь, как названо выражение мыслей в начале статьи.'},
      {caption:'Каждый гражданин',choices:['с разрешения чиновника'],correct:1,clue:'Появляется ли в статье тот, у кого заранее спрашивают разрешение?'},
      {caption:'может свободно говорить, писать',choices:['и печатать'],correct:0,clue:'Сколько разных действий охватывает статья?'},
      {caption:'За злоупотребление свободой отвечают в случаях, определённых законом',choices:['или по желанию чиновника'],correct:1,clue:'Кто определяет случаи ответственности? Вернись к последней строке статьи.'},
    ],
    result:'Статья 11 защищает в том числе печатное слово и допускает ответственность по закону. Предварительного разрешения чиновника и наказания по его желанию в ней нет.',
    discuss:'Что ещё надо найти, чтобы выяснить, мог ли конкретный автор в 1789 году свободно напечатать свою статью?',
  },
  {
    n:26,tool:'chart',basis:'reconstruction',
    // https://www.gutenberg.org/files/8106/8106-h/8106-h.htm
    source:{
      kind:'Дневник',by:'Джеймс Кук',name:'Журнал первого плавания',place:'У берегов Австралии · 1770 год',
      edition:'James Cook. Captain Cook’s Journal During the First Voyage Round the World. Ред. У. Уортон. Лондон, Elliot Stock, 1893. Project Gutenberg, № 8106.',
      where:'Запись за 22 августа 1770 года, рубрика «Land upon Possession Island». Абзацы «Wednesday, 22nd» и «Having satisfied myself». В указателе издания присвоение названия отнесено к с. 312.',
      certainty:'Свидетельство автора',verified:'V',lang:'en',
      excerpts:[
        ['С палубы',"Before and after we Anchor'd we saw a Number of People upon this Island, […]",
          'До и после того, как мы бросили якорь, мы видели на этом острове немало людей, […]'],
        ['Перед высадкой','From the appearance of the people we expected they would have opposed our landing; but as we approached the shore they all made off, […]',
          'По виду людей мы ожидали, что они воспротивятся нашей высадке, но, когда мы приблизились к берегу, они все ушли, […]'],
        ['На берегу','[…] I now once More hoisted English Colours, and in the Name of His Majesty King George the Third took possession of the whole Eastern coast from the above Latitude down to this place […]',
          '[…] я теперь вновь поднял английский флаг и от имени Его Величества короля Георга Третьего вступил во владение всем восточным побережьем от указанной выше широты до этого места […]'],
      ],
    },
    problem:'Остров на пустой карте',
    task:'Составь легенду к карте. Для каждой пометы укажи, откуда она взялась. Кук мог видеть одно, а предполагать другое.',
    submit:'Сверить с журналом',
    rows:[
      {caption:'Высадке окажут сопротивление',choices:['Наблюдение','Ожидание','Нет в тексте'],correct:1,clue:'Заметь, какой глагол Кук поставил перед этими словами.'},
      {caption:'Люди ушли при приближении моряков',choices:['Наблюдение','Ожидание','Нет в тексте'],correct:0,clue:'Что произошло, когда моряки приблизились к берегу?'},
      {caption:'Жители согласились передать землю королю',choices:['Наблюдение','Ожидание','Нет в тексте'],correct:2,clue:'Кто совершает действие в последнем отрывке? Приведён ли в нём ответ жителей?'},
    ],
    result:'Кук видел людей, ожидал сопротивления и сам объявил о вступлении во владение берегом. Журнал свидетельствует о действиях капитана. Согласия жителей эта запись не доказывает.',
    discuss:'Чей голос отсутствует на карте? Что ты хотел бы узнать у людей, которые в тот день были на берегу?',
  },
  {
    n:32,tool:'label',basis:'reconstruction',
    // https://www.gutenberg.org/cache/epub/15399/pg15399-images.html
    source:{
      kind:'Воспоминания',by:'Олауда Эквиано',name:'Рассказ о моей жизни',place:'Лондон · 1789 год',
      edition:'Olaudah Equiano. The Interesting Narrative of the Life of Olaudah Equiano, or Gustavus Vassa, the African. Лондон, издание автора. Project Gutenberg, № 15399.',
      where:'Электронное издание. Обращение к парламенту от 24 марта 1789 года, заголовок и первый абзац. Глава II, абзац «The first object», предложения 1–2. Название на русском сокращено.',
      certainty:'Свидетельство автора',verified:'V',lang:'en',
      excerpts:[
        ['Обращение','To the Lords Spiritual and Temporal, and the Commons of the Parliament of Great Britain.',
          'Духовным и светским лордам и общинам парламента Великобритании.'],
        ['Обращение','[…] the chief design of which is to excite in your august assemblies a sense of compassion for the miseries which the Slave-Trade has entailed on my unfortunate countrymen.',
          '[…] главная цель этого рассказа — пробудить в ваших высоких собраниях сострадание к бедствиям, которые работорговля навлекла на моих несчастных соотечественников.'],
        ['Глава II','The first object which saluted my eyes when I arrived on the coast was the sea, and a slave ship, which was then riding at anchor, and waiting for its cargo. These filled me with astonishment, which was soon converted into terror when I was carried on board.',
          'Когда я прибыл на побережье, первым делом я увидел море и невольничий корабль, который стоял на якоре в ожидании груза. Меня охватило изумление, вскоре сменившееся ужасом, когда меня доставили на борт.'],
      ],
    },
    problem:'Кому он писал?',
    task:'Собери пояснение к книге для выставки. Прикрепи к каждой мысли подтверждающий её фрагмент. Нажми номер на листе, затем строку пояснения.',
    submit:'Проверить подпись',
    rows:[
      {caption:'Личный опыт. Автор вспоминает перемену своих чувств.',choices:['I','II','III'],correct:2,clue:'Где в центре рассказа сам Эквиано в момент прибытия на корабль?'},
      {caption:'Адресат. Автор напрямую обращается к британскому парламенту.',choices:['I','II','III'],correct:0,clue:'Ищи имена тех, к кому обращён текст, в самом начале книги.'},
      {caption:'Замысел. Автор хочет вызвать сочувствие к пострадавшим от работорговли.',choices:['I','II','III'],correct:1,clue:'Сравни чувства, которые автор испытал сам, с теми, которые он надеется пробудить у читателей.'},
    ],
    result:'Эквиано обращается к парламенту и объясняет, зачем пишет. В самой книге он возвращается к собственным переживаниям. Это разные части одного свидетельства.',
    discuss:'Какой ещё документ помог бы узнать, как члены парламента отозвались на книгу? Можем ли мы судить об этом по одному обращению?',
  },
];

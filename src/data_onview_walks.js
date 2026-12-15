// Editorial walks have durable slugs. A user route resolves only public venue IDs.
// A prompt can be played outside, even when a gallery is closed.
/** @type {OnViewLens[]} */
const OV_LENSES=[
  {lensId:'art',name:['Искусство','Art'],prompts:[
    ['Выберите на фасаде цвет величиной с ладонь. Пусть друг найдёт его по одному описанию.','Pick a palm-sized patch of colour on the façade. Can a friend locate it from your description alone?'],
    ['Сложите пальцы в рамку. Какой фрагмент улицы вы оставите за краем кадра? Поменяйтесь местами.','Frame the street with your hands. What will you leave outside the picture? Swap places.'],
    ['Сверьте афишу со страницей площадки. Назовите деталь, которая отличает выставку от постоянного собрания.','Compare a poster with the venue page. Find one detail that distinguishes an exhibition from the collection.']]},
  {lensId:'books',name:['Литература','Literature'],prompts:[
    ['Найдите на улице слово, которое звучит как заглавие рассказа. Прочтите его вслух.','Read out a word on the street that sounds like the title of a story.'],
    ['Один ведёт рассказ от лица здания, второй — прохожего. В чём расходятся версии?','One of you speaks as the building, the other as a passer-by. Where do the accounts diverge?'],
    ['Опишите последнюю остановку в шести словах. Друзья должны узнать место без адреса.','Describe the last stop in six words. Can your friends recognise it without an address?']]},
  {lensId:'history',name:['Архитектура и история','Architecture & history'],prompts:[
    ['Найдите след переделки на фасаде. Отделите наблюдение от догадки о дате.','Find a sign of alteration on a façade. Separate what you see from your guess about its date.'],
    ['Сравните ритм окон у двух зданий. В каком месте симметрия нарушена?','Compare the rhythm of windows on two buildings. Where does symmetry break?'],
    ['Сверьте табличку с сайтом площадки. Какие даты относятся к зданию, а какие к учреждению?','Compare a plaque with the venue website. Which dates describe the building and which the institution?']]},
  {lensId:'hidden',name:['Нишевые места','Hidden places'],prompts:[
    ['Найдите знак входа, который легко пропустить. Опишите его тому, кто идёт позади.','Spot an easily missed entrance sign. Describe it to the person behind you.'],
    ['На минуту остановитесь. Сколько звуков здесь нельзя услышать на первой остановке?','Pause for a minute. How many sounds were missing at the first stop?'],
    ['Сравните вывеску с адресом на сайте. Что нужно добавить к приглашению, чтобы друг нашёл вход?','Compare the sign with the official address. Which clue would help a friend find the door?']]}
];
/** @type {OnViewRoute[]} */
const OV_WALKS=[
  {routeId:"three-doors",title:["Три входа в Третьяковку","Three doors to the Tretyakov"],lensId:"art",stops:["msk-tretyakov-kadashi","msk-tretyakov-lavrushinsky","msk-tretyakov-engineering"]},
  {routeId:"before-the-bell",title:["До третьего звонка","Before the curtain rises"],lensId:"history",stops:["spb-mariinsky","spb-mariinsky-2","spb-mariinsky-concert"]},
  {routeId:"bakst-ny",title:["Русские балеты в Нью-Йорке","Ballets Russes in New York"],lensId:"art",stops:["new-york-met-fifth-avenue","new-york-isaw"]},
  {routeId:'volkhonka',title:['По следам Щукина и Морозова','In the footsteps of Shchukin and Morozov'],lensId:'art',stops:['msk-pushkin-museum','msk-pushkin-gallery','msk-ges-2']},
  {routeId:'palace-square',title:['Вокруг Дворцовой','Around Palace Square'],lensId:'history',stops:['spb-hermitage-winter-palace','spb-hermitage-general-staff','spb-manege']},
  {routeId:'krymsky',title:['Два берега парка','Along Krymsky Val'],lensId:'hidden',stops:['msk-tretyakov-krymsky','msk-garage']},
  {routeId:'ink',title:['Город между строк','Between the lines'],lensId:'books',stops:['spb-rusmuseum-benois','spb-rusmuseum-mikhailovsky','spb-rusmuseum-marble']},
  {routeId:'nn-kremlin',title:['От Арсенала до сцены','From Arsenal to the stage'],lensId:'history',stops:['nn-arsenal', 'nn-art-xx', 'nn-gorky-drama']},
  {routeId:'kazan-light',title:['Казанский свет','Kazan light'],lensId:'art',stops:['kzn-opera', 'kzn-sandetsky', 'kzn-modern']},
  {routeId:'ural-collectors',title:['Как собирали Урал','Collecting the Urals'],lensId:'hidden',stops:['ekb-hermitage', 'ekb-fine-arts', 'ekb-naive']},
  {routeId:'nsk-prospect',title:['Три адреса Красного проспекта','Three stops on Krasny Prospekt'],lensId:'history',stops:['nsk-art', 'nsk-local', 'nsk-novat']},
  {routeId:'saransk-theatre',title:['От скульптуры к опере','From sculpture to opera'],lensId:'art',stops:['srn-erzia', 'srn-opera']},
  {routeId:'paris-gardens',title:['Искусство в Булонском лесу','Art in the Bois de Boulogne'],lensId:'hidden',stops:['paris-fondation-louis-vuitton', 'paris-jardin-acclimatation']},
  {routeId:'tate-thames',title:['Две галереи на Темзе','Two galleries on the Thames'],lensId:'art',stops:['london-tate-britain', 'london-tate-modern']},
  {routeId:'after-brodsky',title:['Полторы комнаты и две галереи','One and a half rooms and two galleries'],lensId:'books',stops:['spb-brodsky', 'spb-myth-gallery', 'spb-anna-nova']},
  {routeId:'moscow-stage',title:['От Камергерского до Большого','From Kamergersky to the Bolshoi'],lensId:'books',stops:['msk-mhat-chekhov', 'msk-theatre-of-nations', 'msk-bolshoi-historic']},
  {routeId:'moscow-avant-garde',title:['Архитектурный авангард Москвы','Moscow’s architectural avant-garde'],lensId:'history',stops:['msk-melnikov-house', 'msk-shchusev', 'msk-ges-2']},
  {routeId:'winzavod',title:['Соседи по Винзаводу','Neighbours at Winzavod'],lensId:'hidden',stops:['msk-ovcharenko-winzavod', 'msk-pop-off-art-winzavod']},
  {routeId:'spb-fontanka',title:['С Фонтанки к Новой Голландии','From the Fontanka to New Holland'],lensId:'history',stops:['spb-bdt-fontanka', 'spb-marina-gisich', 'spb-mariinsky', 'spb-new-holland']}
];

// A document question stays attached to its sources, not to the visitor's location.
/** @type {Record<string,OnViewQuiz[]>} */
const OV_QUIZZES={
  volkhonka:[
    {works:['ru-gauguin-nave-nave-moe'],question:['Главное здание. Кто купил «Чудесный источник» Гогена на торгах в 1895 году?','Main building. Who bought Gauguin’s Nave nave moe at the 1895 auction?'],
      choices:[['Иван Морозов','Ivan Morozov'],['Эмиль Шуффенекер','Émile Schuffenecker']],correct:1,
      why:['Париж, 18 февраля. Шуффенекер заплатил 340 франков за лот 23. В собрание Морозова картина вошла позднее.','Paris, 18 February. Schuffenecker paid 340 francs for lot 23. Morozov owned the painting later.']},
    {works:['ru-vangogh-arles-arena'],question:['У Галереи нового искусства. Чьей была «Арена в Арле» до Эрмитажа?','At the Gallery of Modern Art. Whose collection included The Arena at Arles before the Hermitage?'],
      choices:[['Сергея Щукина','Sergei Shchukin’s'],['Ивана Морозова','Ivan Morozov’s']],correct:0,
      why:['Холст из собрания Щукина поступил в Эрмитаж в 1931 году. Место московского показа ищите в документах выставки.','The Shchukin canvas entered the Hermitage in 1931. The exhibition record gives the Moscow venue.']},
    {works:['ru-monet-waterloo-fog'],question:['У ГЭС-2 откройте путеводитель на странице 39. Какой год у моста Моне?','At GES-2, check page 39 of the guide. What is the date of Monet’s bridge?'],
      choices:[['1906','1906'],['1903','1903']],correct:1,
      why:['В подписи 2.4 стоит 1903 год. В 1906 году Морозов купил работу у Дюран-Рюэля.','Entry 2.4 gives 1903. Morozov bought the canvas from Durand-Ruel in 1906.']}
  ],
  'three-doors':[
    {works:['ru-repin-unexpected-return'],question:['Кадашёвская набережная. Мог ли Третьяков купить «Не ждали» до окончания работы Репина?','Kadashevskaya Embankment. Could Tretyakov have bought They Did Not Expect Him before Repin finished it?'],
      choices:[['Да, в 1885 году','Yes, in 1885'],['Только после 1888 года','Only after 1888']],correct:0,
      why:['Репин продолжал писать фигуру ссыльного и после продажи. У картины две даты создания и отдельная дата приобретения.','Repin continued painting the exile after the sale. The creation span and the acquisition date answer different questions.']},
    {works:['ru-korovin-chaliapin-tretyakov','ru-korovin-chaliapin'],question:['Лаврушинский переулок. Два портрета Шаляпина высотой 65 см. Какой из них московский?','Lavrushinsky Lane. Both Chaliapin portraits measure 65 cm in height. Which one belongs to the Moscow collection?'],
      choices:[['Горизонтальный','Landscape format'],['Вертикальный','Portrait format']],correct:1,
      why:['В Москве полотно 1905 года шириной 46,1 см. В Петербурге — 1911 года, шириной 81 см.','Moscow holds the 1905 canvas, 46.1 cm wide. The 1911 picture in St Petersburg measures 81 cm across.']},
    {works:['ru-bakst-gritsenko-costume','ru-bakst-gritsenko-portrait'],question:['Инженерный корпус. Что совпало на двух репродукциях Бакста?','Engineering Building. Which details match across the Bakst reproductions?'],
      choices:[['Шляпа, воротник и подпись на эскизе','The hat, collar and signature on the design'],['Чёрное платье на портрете','The black dress in the portrait']],correct:0,
      why:['Портрет из каталога погрудный. В материалах выставки женщина в белом стоит у балюстрады. Зато эскиз Р-2663 узнаётся по трём деталям.','The catalogue portrait is a bust. The exhibition shows a woman in white at a balustrade. Three details identify design Р-2663.']}
  ],
  'before-the-bell':[
    {works:['ru-golovin-seville','ru-golovin-tavern'],question:['Какая декорация Головина появляется раньше в «Кармен»?','Which Golovin set appears first in Carmen?'],
      choices:[['Кабачок','The tavern'],['Улица Севильи','The street in Seville']],correct:1,
      why:['Головин оформил «Кармен» для Мариинского театра в 1908 году. Улица открывает первое действие, интерьер относится ко второму.','Golovin designed the 1908 Mariinsky production. The street opens Act I and the interior belongs to Act II.']},
    {works:['ru-bakst-soldier-doll'],question:['На эскизе балет «Фея кукол». Какую премьеру вы датируете 1888 годом?','The costume is for The Fairy Doll. Which premiere took place in 1888?'],
      choices:[['Венскую','Vienna'],['Петербургскую','St Petersburg']],correct:0,
      why:['Для постановки в Петербурге Бакст рисовал костюмы в 1903 году. Разница составляет 15 лет.','Bakst designed the costumes for St Petersburg in 1903, fifteen years later.']},
    {works:['ru-serebryakova-snowflakes'],question:['Кто помог Серебряковой попасть за кулисы?','Who helped Serebryakova get backstage?'],
      choices:[['Лев Бакст','Léon Bakst'],['Александр Бенуа','Alexandre Benois']],correct:1,
      why:['Бенуа приходился художнице дядей. В 1966 году Русский музей купил «Снежинки» у её сына.','Benois was her uncle. The Russian Museum acquired Snowflakes from her son in 1966.']}
  ],
  'bakst-ny':[
    {works:['met-335002'],question:['Какой лист к «Дафнису и Хлое» предоставил The Met?','Which Daphnis and Chloé design did The Met lend?'],
      choices:[['Графит, 27 × 40 см','Graphite, 27 × 40 cm'],['Акварель, 33,3 × 50,2 см','Watercolour, 33.3 × 50.2 cm']],correct:1,
      why:['Номер 22.226.2 относится к «Пейзажу с пастухами» 1911 года. Год 1912 в названии — дата постановки.','22.226.2 identifies Landscape with Shepherds, 1911. The year 1912 in the title dates the production.']},
    {works:['met-492558'],question:['Высота эскиза Делоне у The Met 34,6 см, у NYU 34,9 см. Что запишем?','The Met gives 34.6 cm for Delaunay’s design and NYU gives 34.9 cm. What should we record?'],
      choices:[['Один лист, два измерения','One sheet, two measurements'],['Два разных листа','Two different sheets']],correct:0,
      why:['Совпали инвентарный номер 2007.49.35, ширина 47,3 см и постановка. Причина разницы в 3 мм неизвестна.','The accession number 2007.49.35, the 47.3 cm width and the production match. The cause of the 3 mm difference is unknown.']},
    {works:['met-335002','met-492558'],question:['Что можно обещать друзьям у дома 15 по Восточной 84-й улице?','What can you tell friends at 15 East 84th Street?'],
      choices:[['Оба листа можно увидеть сейчас','Both designs are on view now'],['Их показывали вместе в 2019 году','They were shown together in 2019']],correct:1,
      why:['Выставка NYU «Гимн Аполлону» шла с 6 марта по 2 июня 2019 года. Нынешний показ требует нового документа.','Hymn to Apollo ran at NYU from 6 March to 2 June 2019. Present display requires a new record.']}
  ]
};

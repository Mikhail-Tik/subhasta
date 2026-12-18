/* ---- v67: the platform's shared registry — the 1:1 scenes of ChronoGlobe, the School's subjects, and the bridges between the
   sections (World ↔ Eye ↔ School ↔ On View ↔ Navigator). Plain data and two pure helpers; every section reads it, none owns it.
   A scene's address is chrono/#ground-<id> (ChronoGlobe's GROUND_ROUTES, chrono/src/data/eras/index.ts); `at` is the scene's own
   point there. `subject` is the School's subject the scene serves best. Inside a Claude artifact ChronoGlobe is not beside the
   page, so plScene() returns null and the bridge is not drawn. */
const PL_SCENES=[
  {id:'erebuni-782bc',ru:'Эребуни',en:'Erebuni',year:-782,city:'yerevan',at:[40.14,44.536],subject:'history',ruWhat:'Крепость царя Аргишти I: двор и храм Халди, Арарат на горизонте',enWhat:'King Argishti I’s fortress: the court, the temple of Haldi, Ararat on the horizon'},
  {id:'rome-forum',ru:'Римский форум',en:'The Roman Forum',year:90,city:'rome',at:[41.8916,12.4866],subject:'history',ruWhat:'Священная дорога к арке Тита, Колизей в конце',enWhat:'The Sacred Way to the Arch of Titus, the Colosseum beyond'},
  {id:'kyiv-988',ru:'Крещение Руси',en:'The Baptism of Rus’',year:988,city:'kyiv',at:[50.4592,30.5253],subject:'history',ruWhat:'Киев 988 года по «Повести временных лет»',enWhat:'Kyiv in 988, after the Primary Chronicle'},
  {id:'novgorod-1270',ru:'Великий Новгород',en:'Novgorod the Great',year:1270,city:'novgorod',at:[58.51841,31.284312],subject:'history',ruWhat:'Торг и Ярославово дворище, берестяные грамоты',enWhat:'The market and Yaroslav’s Court, the birch-bark letters'},
  {id:'lomonosov-lab-1752',ru:'Лаборатория Ломоносова',en:'Lomonosov’s laboratory',year:1752,city:'spb',at:[59.941,30.281],subject:'science',ruWhat:'Химическая лаборатория на Васильевском острове, первая смальта',enWhat:'The chemical laboratory on Vasilyevsky Island, the first smalt'},
  {id:'moscow-university-1755',ru:'Главная аптека: открытие университета',en:'The Main Apothecary: the university opens',year:1755,city:'moscow',at:[55.7553,37.6178],subject:'history',ruWhat:'26 апреля (7 мая) 1755 года, у Воскресенских ворот',enWhat:'7 May (26 April) 1755, by the Resurrection Gate'},
  {id:'vienna-belvedere-1759',ru:'Вена с Бельведера',en:'Vienna from the Belvedere',year:1759,city:'vienna',at:[48.1915,16.3809],subject:'art',ruWhat:'19 (8) августа 1759 года: весть о Кунерсдорфе',enWhat:'19 (8) August 1759: the news of Kunersdorf'},
  {id:'bastille-1789',ru:'Париж: Бастилия',en:'Paris: the Bastille',year:1789,city:'paris',at:[48.8532,2.3692],subject:'history',ruWhat:'14 июля 1789 года',enWhat:'14 July 1789'},
  {id:'kronstadt-1803',ru:'Кронштадт: вокруг света',en:'Kronstadt: round the world',year:1803,city:'kronstadt',at:[59.98529,29.77091],subject:'geography',ruWhat:'«Надежда» и «Нева» уходят в первое русское кругосветное плавание',enWhat:'Nadezhda and Neva leave on the first Russian circumnavigation'},
  {id:'austerlitz',ru:'Аустерлиц',en:'Austerlitz',year:1805,city:null,at:[49.128,16.762],subject:'history',ruWhat:'Сражение трёх императоров, 20 ноября (2 декабря) 1805 года',enWhat:'The battle of the three emperors, 2 December (20 November) 1805'},
  {id:'smolensk',ru:'Смоленск',en:'Smolensk',year:1812,city:null,at:[54.782,32.045],subject:'history',ruWhat:'Оборона города, 4—5 (16—17) августа 1812 года',enWhat:'The defence of the city, 16–17 (4–5) August 1812'},
  {id:'borodino',ru:'Бородинское поле',en:'The field of Borodino',year:1812,city:null,at:[55.523,35.82],subject:'history',ruWhat:'26 августа (7 сентября) 1812 года: флеши и батарея Раевского',enWhat:'7 September (26 August) 1812: the flèches and Raevsky’s battery'},
  {id:'moscow',ru:'Москва 1812 года',en:'Moscow, 1812',year:1812,city:'moscow',at:[55.752,37.617],subject:'history',ruWhat:'Город в сентябре 1812 года, пожар по дням',enWhat:'The city in September 1812, the fire day by day'},
  {id:'petersburg',ru:'Петербург 1812 года',en:'Petersburg, 1812',year:1812,city:'spb',at:[59.939,30.316],subject:'history',ruWhat:'Столица летом 1812 года: Нева и собор',enWhat:'The capital in the summer of 1812: the Neva and the cathedral'},
  {id:'paris',ru:'Париж 1814 года',en:'Paris, 1814',year:1814,city:'paris',at:[48.857,2.352],subject:'history',ruWhat:'Русская армия в Париже, 19 (31) марта 1814 года',enWhat:'The Russian army in Paris, 31 (19) March 1814'},
  {id:'pushkin-mikhailovskoe-1825',ru:'Пушкин в Михайловском',en:'Pushkin at Mikhailovskoye',year:1825,city:null,at:[57.0603,28.9207],subject:'literature',ruWhat:'7 (19) ноября 1825 года: окончен «Борис Годунов»',enWhat:'19 (7) November 1825: Boris Godunov is finished'},
  {id:'senate-1825',ru:'Сенатская площадь',en:'Senate Square',year:1825,city:'spb',at:[59.9364,30.3022],subject:'history',ruWhat:'14 (26) декабря 1825 года: восстание декабристов',enWhat:'26 (14) December 1825: the Decembrist rising'},
  {id:'dostoevsky-1866',ru:'Петербург Достоевского',en:'Dostoevsky’s Petersburg',year:1866,city:'spb',at:[59.92691,30.31821],subject:'literature',ruWhat:'Июль 1866 года: город «Преступления и наказания»',enWhat:'July 1866: the city of Crime and Punishment'},
  {id:'marx-london',ru:'Читальный зал Британского музея',en:'The British Museum Reading Room',year:1867,city:'london',at:[51.5194,-0.1269],subject:'social',ruWhat:'Год выхода первого тома «Капитала»',enWhat:'The year the first volume of Capital came out'},
  {id:'mendeleev-1869',ru:'Кабинет Менделеева',en:'Mendeleev’s study',year:1869,city:'spb',at:[59.9415,30.2995],subject:'science',ruWhat:'17 февраля (1 марта) 1869 года: первая таблица элементов',enWhat:'1 March (17 February) 1869: the first table of the elements'},
  {id:'yasnaya-polyana-1873',ru:'Ясная Поляна',en:'Yasnaya Polyana',year:1873,city:null,at:[54.072993,37.530206],subject:'literature',ruWhat:'Осень 1873 года: Толстой пишет «Анну Каренину»',enWhat:'Autumn 1873: Tolstoy at work on Anna Karenina'},
  {id:'petrograd-1917',ru:'Смольный, октябрь 1917',en:'Smolny, October 1917',year:1917,city:'spb',at:[59.9464,30.3964],subject:'history',ruWhat:'Ночь 25—26 октября (7—8 ноября) 1917 года',enWhat:'The night of 7–8 November (25–26 October) 1917'},
];
/* the School's main subjects (v67): ids are the School's addresses #school/<id>; `art-market` is the separate, additional tab */
const PL_SUBJECTS=[
  {id:'history',ru:'История',en:'History'},
  {id:'geography',ru:'География',en:'Geography'},
  {id:'literature',ru:'Литература',en:'Literature'},
  {id:'social',ru:'Обществознание',en:'Social studies'},
  {id:'art',ru:'Искусство и МХК',en:'Art and world culture'},
  {id:'science',ru:'Естественные науки',en:'Natural sciences'},
];
const PL_ART_MARKET={id:'art-market',ru:'Арт-рынок и провенанс',en:'Art market and provenance'};
const plScene=id=>PL_SCENES.find(s=>s.id===id)||null;
/* the address of a 1:1 scene beside this page, or null where ChronoGlobe is not reachable (inside an artifact) */
function plSceneHref(id){if(!plScene(id))return null;try{const ia=window.__plInArtifact;if(typeof ia==='function'?ia():(window.__hosted===true||(typeof window.claude==='object'&&window.claude&&typeof window.claude.use==='function')||/claudeusercontent\.com$|\.claude\.ai$/.test(location.hostname)))return null;}catch(e){}return 'chrono/#ground-'+id;}
/* the scenes nearest a point, within km kilometres, nearest first */
function plScenesNear(lat,lon,km){const R=6371,rad=Math.PI/180;return PL_SCENES.map(s=>{const a=s.at;const d=2*R*Math.asin(Math.sqrt(Math.sin((a[0]-lat)*rad/2)**2+Math.cos(lat*rad)*Math.cos(a[0]*rad)*Math.sin((a[1]-lon)*rad/2)**2));return {s,d};}).filter(x=>x.d<=km).sort((a,b)=>a.d-b.d).map(x=>x.s);}
const plLang=()=>{try{if(typeof L10N==='object'&&L10N)return L10N.lang==='ru'?'ru':'en';}catch(e){}const d=typeof document!=='undefined'&&document.documentElement.dataset.lang;return d==='ru'||(window.__L10N&&window.__L10N.lang==='ru')?'ru':'en';};
const plT=o=>o?(plLang()==='ru'?(o.ru||o.en):(o.en||o.ru)):'';
/* ---- v67: the cities the World opens to street scale. A city's ring on the globe parts, as the globe comes closer, into its quarters
   (from ~40×), then its embankments, museums, theatres and sights (from ~150×), each a point with its own coordinates; the 1:1 scenes of
   PL_SCENES stand among them as gold diamonds. `ov` names the city in On View's venues (OV_VENUES: their own recorded latitude and
   longitude, bilingual names and addresses, `#onview/plan/<venueId>`), which the World adds to `sights` at run time; a sight here
   within 120 m of a venue gives way to it. Coordinates are WGS84 [lat, lon]; quarters' points are label anchors, not boundaries. No street
   geometry is drawn: at this scale the map's rivers and coasts (Natural Earth) are kilometres out, so the deep plan is the points alone. */
const PL_CITIES={
  moscow:{ru:'Москва',en:'Moscow',at:[55.7520,37.6175],ov:'Moscow',
    quarters:[['Китай-город','Kitay-gorod',55.7565,37.6280],['Замоскворечье','Zamoskvorechye',55.7375,37.6275],['Арбат','Arbat',55.7500,37.5930],['Волхонка','Volkhonka',55.7462,37.6040],['Тверская','Tverskaya',55.7640,37.6060],['Хамовники','Khamovniki',55.7295,37.5800],['Якиманка','Yakimanka',55.7355,37.6135]],
    sights:[['Кремль','The Kremlin',55.7520,37.6175,'sight'],['Красная площадь','Red Square',55.7539,37.6208,'sight'],['Большой театр','The Bolshoi Theatre',55.7601,37.6186,'theatre'],['Пречистенская набережная','Prechistenskaya Embankment',55.7442,37.6020,'embankment'],['Кремлёвская набережная','Kremlin Embankment',55.7487,37.6140,'embankment'],['Крымская набережная','Krymskaya Embankment',55.7350,37.6050,'embankment']]},
  spb:{ru:'Санкт-Петербург',en:'St Petersburg',at:[59.9390,30.3160],ov:'Saint Petersburg',
    quarters:[['Адмиралтейская часть','Admiralty quarter',59.9370,30.3110],['Васильевский остров','Vasilyevsky Island',59.9410,30.2700],['Петроградская сторона','Petrograd Side',59.9600,30.3050],['Литейная часть','Liteyny quarter',59.9430,30.3480],['Коломна','Kolomna',59.9220,30.2850],['Невский проспект','Nevsky Prospekt',59.9338,30.3350]],
    sights:[['Петропавловская крепость','The Peter and Paul Fortress',59.9500,30.3166,'sight'],['Исаакиевский собор','St Isaac’s Cathedral',59.9341,30.3062,'sight'],['Мариинский театр','The Mariinsky Theatre',59.9257,30.2960,'theatre'],['Кунсткамера','The Kunstkamera',59.9415,30.3046,'museum'],['Дворцовая набережная','Palace Embankment',59.9440,30.3240,'embankment'],['Университетская набережная','University Embankment',59.9405,30.2985,'embankment'],['Английская набережная','English Embankment',59.9330,30.2900,'embankment']]},
  paris:{ru:'Париж',en:'Paris',at:[48.8566,2.3522],ov:'Paris',
    quarters:[['Остров Сите','Île de la Cité',48.8546,2.3477],['Маре','Le Marais',48.8590,2.3610],['Сен-Жермен-де-Пре','Saint-Germain-des-Prés',48.8540,2.3330],['Латинский квартал','The Latin Quarter',48.8490,2.3470],['Монмартр','Montmartre',48.8867,2.3431],['Елисейские Поля','The Champs-Élysées',48.8698,2.3076]],
    sights:[['Лувр','The Louvre',48.8606,2.3376,'museum'],['Музей Орсе','Musée d’Orsay',48.8600,2.3266,'museum'],['Центр Помпиду','Centre Pompidou',48.8607,2.3522,'museum'],['Собор Парижской Богоматери','Notre-Dame de Paris',48.8530,2.3499,'sight'],['Площадь Бастилии','Place de la Bastille',48.8532,2.3692,'sight'],['Набережная Конти','Quai de Conti',48.8574,2.3383,'embankment']]},
  london:{ru:'Лондон',en:'London',at:[51.5074,-0.1278],ov:'London',
    quarters:[['Блумсбери','Bloomsbury',51.5220,-0.1250],['Вестминстер','Westminster',51.4995,-0.1270],['Южный Кенсингтон','South Kensington',51.4940,-0.1740],['Мейфэр','Mayfair',51.5110,-0.1470],['Ковент-Гарден','Covent Garden',51.5120,-0.1230],['Сити','The City',51.5150,-0.0900],['Бэнксайд','Bankside',51.5070,-0.0990]],
    sights:[['Британский музей','The British Museum',51.5194,-0.1270,'museum'],['Национальная галерея','The National Gallery',51.5089,-0.1283,'museum'],['Тейт Модерн','Tate Modern',51.5076,-0.0994,'museum'],['Тейт Британия','Tate Britain',51.4910,-0.1278,'museum'],['Музей Виктории и Альберта','The Victoria and Albert Museum',51.4966,-0.1722,'museum'],['Набережная Виктории','Victoria Embankment',51.5085,-0.1195,'embankment']]},
  rome:{ru:'Рим',en:'Rome',at:[41.8960,12.4820],
    quarters:[['Монти','Monti',41.8950,12.4930],['Трастевере','Trastevere',41.8890,12.4690],['Кампо Марцио','Campo Marzio',41.9010,12.4770],['Борго','Borgo',41.9030,12.4600]],
    sights:[['Колизей','The Colosseum',41.8902,12.4922,'sight'],['Римский форум','The Roman Forum',41.8925,12.4853,'sight'],['Капитолийские музеи','The Capitoline Museums',41.8931,12.4828,'museum'],['Пантеон','The Pantheon',41.8986,12.4769,'sight'],['Музеи Ватикана','The Vatican Museums',41.9065,12.4536,'museum'],['Галерея Боргезе','Galleria Borghese',41.9142,12.4921,'museum'],['Остров Тиберина','Tiber Island',41.8906,12.4775,'embankment']]},
  vienna:{ru:'Вена',en:'Vienna',at:[48.2082,16.3738],
    quarters:[['Внутренний город','Innere Stadt',48.2085,16.3720],['Виден','Wieden',48.1920,16.3700],['Ландштрассе','Landstraße',48.1980,16.3940],['Нойбау','Neubau',48.2020,16.3480],['Леопольдштадт','Leopoldstadt',48.2160,16.3850]],
    sights:[['Музей истории искусств','Kunsthistorisches Museum',48.2038,16.3617,'museum'],['Альбертина','The Albertina',48.2047,16.3681,'museum'],['Верхний Бельведер','The Upper Belvedere',48.1915,16.3809,'museum'],['Хофбург','The Hofburg',48.2066,16.3655,'sight'],['Собор Святого Стефана','St Stephen’s Cathedral',48.2085,16.3731,'sight'],['Венская государственная опера','The Vienna State Opera',48.2030,16.3690,'theatre']]},
  yerevan:{ru:'Ереван',en:'Yerevan',at:[40.1811,44.5136],
    quarters:[['Кентрон','Kentron',40.1810,44.5130],['Эребуни','Erebuni',40.1400,44.5400],['Арабкир','Arabkir',40.2060,44.5100]],
    sights:[['Матенадаран','The Matenadaran',40.1919,44.5214,'museum'],['Национальная галерея Армении','The National Gallery of Armenia',40.1790,44.5136,'museum'],['Каскад','The Cascade',40.1913,44.5156,'sight'],['Театр оперы и балета','The Opera and Ballet Theatre',40.1860,44.5149,'theatre'],['Музей «Эребуни»','The Erebuni Museum',40.1404,44.5369,'museum'],['Северный проспект','Northern Avenue',40.1835,44.5145,'embankment']]},
  kyiv:{ru:'Киев',en:'Kyiv',at:[50.4501,30.5234],
    quarters:[['Подол','Podil',50.4660,30.5150],['Верхний город','The Upper Town',50.4540,30.5150],['Печерск','Pechersk',50.4370,30.5480]],
    sights:[['Софийский собор','St Sophia’s Cathedral',50.4529,30.5143,'sight'],['Киево-Печерская лавра','The Kyiv Pechersk Lavra',50.4343,30.5573,'sight'],['Андреевская церковь','St Andrew’s Church',50.4590,30.5180,'sight'],['Золотые ворота','The Golden Gate',50.4489,30.5133,'sight'],['Андреевский спуск','Andriyivskyy Descent',50.4605,30.5165,'embankment']]},
};

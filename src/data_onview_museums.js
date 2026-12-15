// ON VIEW · Catalogue evidence and city programmes. A holding never implies public access.

/** @type {OnViewVenue[]} */
const OV_VENUES=[
  {
    "venueId": "paris-fondation-louis-vuitton",
    "city": "Paris",
    "name": [
      "Фонд Louis Vuitton",
      "Fondation Louis Vuitton"
    ],
    "address": [
      "Булонский лес, авеню Махатмы Ганди, 8",
      "8 avenue du Mahatma Gandhi, Bois de Boulogne"
    ],
    "lat": 48.87667,
    "lon": 2.26333,
    "url": "https://www.fondationlouisvuitton.fr/en/visit"
  },
  {
    "venueId": "london-royal-academy",
    "city": "London",
    "name": [
      "Королевская академия художеств",
      "Royal Academy of Arts"
    ],
    "address": [
      "Берлингтон-хаус, Пикадилли",
      "Burlington House, Piccadilly, W1J 0BD"
    ],
    "lat": 51.50917,
    "lon": -0.13944,
    "url": "https://www.royalacademy.org.uk/plan-your-visit"
  },
  {
    "venueId": "new-york-met-fifth-avenue",
    "city": "New York",
    "name": [
      "Метрополитен-музей на Пятой авеню",
      "The Met Fifth Avenue"
    ],
    "address": [
      "Пятая авеню, 1000",
      "1000 Fifth Avenue"
    ],
    "lat": 40.7794,
    "lon": -73.9631,
    "url": "https://www.metmuseum.org/plan-your-visit"
  },
  {
    "venueId": "new-york-christies",
    "city": "New York",
    "name": [
      "Аукционный дом Christie’s",
      "Christie’s New York"
    ],
    "address": [
      "Рокфеллер-плаза, 20",
      "20 Rockefeller Plaza"
    ],
    "lat": 40.758575,
    "lon": -73.980023,
    "url": "https://www.christies.com/en/locations/new-york"
  },
  {
    "venueId": "basel-kunstmuseum",
    "city": "Basel",
    "name": [
      "Художественный музей Базеля",
      "Kunstmuseum Basel"
    ],
    "address": [
      "Санкт-Альбан-Грабен, 8",
      "St. Alban-Graben 8"
    ],
    "lat": 47.554032,
    "lon": 7.594193,
    "url": "https://kunstmuseumbasel.ch/en/visit/plan-your-visit"
  },
  {
    "venueId": "venice-giardini",
    "city": "Venice",
    "name": [
      "Сады Биеннале",
      "Giardini della Biennale"
    ],
    "address": [
      "Кастелло, виале Тренто, 1260",
      "Viale Trento 1260, Castello"
    ],
    "lat": 45.429291,
    "lon": 12.356997,
    "url": "https://www.labiennale.org/en/art/2026/prepare-your-visit"
  },
  {
    "venueId": "tokyo-nmwa",
    "city": "Tokyo",
    "name": [
      "Национальный музей западного искусства",
      "The National Museum of Western Art"
    ],
    "address": [
      "Тайто, парк Уэно, 7-7",
      "7-7 Ueno-koen, Taito-ku"
    ],
    "lat": 35.71556,
    "lon": 139.77583,
    "url": "https://www.nmwa.go.jp/en/visit/map.html"
  },
  {
    "venueId": "msk-ton-centre",
    "city": "Moscow",
    "name": [
      "ТОН-ЦЕНТР",
      "TON Centre"
    ],
    "address": [
      "Комсомольская площадь, 3/30, стр. 1",
      "3/30 Komsomolskaya Square, building 1"
    ],
    "lat": 55.781164,
    "lon": 37.653135,
    "url": "https://ton-center.ru/"
  },
  {
    "venueId": "msk-ges-2",
    "city": "Moscow",
    "name": [
      "Дом культуры «ГЭС-2»",
      "GES-2 House of Culture"
    ],
    "address": [
      "Болотная набережная, 15",
      "15 Bolotnaya Embankment"
    ],
    "lat": 55.742628,
    "lon": 37.612764,
    "url": "https://ges-2.org/contacts"
  },
  {
    "venueId": "msk-garage",
    "city": "Moscow",
    "name": [
      "Музей современного искусства «Гараж»",
      "Garage Museum of Contemporary Art"
    ],
    "address": [
      "Крымский Вал, 9, стр. 32",
      "9 Krymsky Val, building 32"
    ],
    "lat": 55.727875,
    "lon": 37.60164,
    "url": "https://garagemca.org/visit"
  },
  {
    "venueId": "msk-sovcom",
    "city": "Moscow",
    "name": [
      "Аукционный дом «Совком»",
      "Sovcom Auction House"
    ],
    "address": [
      "Улица Щепкина, 28",
      "28 Shchepkina Street"
    ],
    "lat": 55.779008,
    "lon": 37.629484,
    "url": "https://sovcom.ru/galereya/contacts/"
  },
  {
    "venueId": "spb-manege",
    "city": "Saint Petersburg",
    "name": [
      "Музейно-выставочный комплекс «Манеж»",
      "Manege Museum and Exhibition Complex"
    ],
    "address": [
      "Исаакиевская площадь, 1",
      "1 St Isaac’s Square"
    ],
    "lat": 59.934,
    "lon": 30.3024,
    "url": "https://manege.spb.ru/contacts/"
  },
  {
    "venueId": "msk-pushkin-gallery",
    "city": "Moscow",
    "name": [
      "ГМИИ им. А.С. Пушкина · Галерея нового искусства",
      "Pushkin State Museum of Fine Arts · Gallery of Modern Art"
    ],
    "address": [
      "ул. Волхонка, 14",
      "14 Volkhonka Street"
    ],
    "lat": 55.746668,
    "lon": 37.605123,
    "url": "https://pushkinmuseum.art/museum/buildings/gallery/index.php"
  },
  {
    "venueId": "msk-pushkin-museum",
    "city": "Moscow",
    "name": [
      "ГМИИ им. А.С. Пушкина · Главное здание",
      "Pushkin State Museum of Fine Arts · Main Building"
    ],
    "address": [
      "ул. Волхонка, 12",
      "12 Volkhonka Street"
    ],
    "lat": 55.7473,
    "lon": 37.6053,
    "url": "https://pushkinmuseum.art/museum/buildings/main/index.php"
  },
  {
    "venueId": "spb-hermitage-general-staff",
    "city": "Saint Petersburg",
    "name": [
      "Государственный Эрмитаж · Главный штаб",
      "State Hermitage Museum · General Staff Building"
    ],
    "address": [
      "Дворцовая площадь, 6–8",
      "6–8 Palace Square"
    ],
    "lat": 59.938175,
    "lon": 30.317354,
    "url": "https://visit-petersburg.ru/leisure/places/tp-194587-ermitazh-glavnyy-shtab/"
  },
  {
    "venueId": "spb-hermitage-winter-palace",
    "city": "Saint Petersburg",
    "name": [
      "Государственный Эрмитаж · Главный музейный комплекс",
      "State Hermitage Museum · Main Museum Complex"
    ],
    "address": [
      "Дворцовая площадь, 2",
      "2 Palace Square"
    ],
    "lat": 59.939845,
    "lon": 30.314021,
    "url": "https://visit-petersburg.ru/leisure/places/zimniy-dvorets-gosudarstvennyy-ermitazh/"
  },
  {
    "venueId": "msk-tretyakov-lavrushinsky",
    "city": "Moscow",
    "name": [
      "Третьяковская галерея в Лаврушинском переулке",
      "Tretyakov Gallery, Lavrushinsky Lane"
    ],
    "address": [
      "Лаврушинский переулок, 10",
      "10 Lavrushinsky Lane"
    ],
    "lat": 55.741641254077,
    "lon": 37.620162382126,
    "url": "https://www.tretyakovgallery.ru/for-visitors/museums/istoricheskoe-zdanie/"
  },
  {
    "venueId": "msk-tretyakov-krymsky",
    "city": "Moscow",
    "name": [
      "Новая Третьяковка",
      "New Tretyakov Gallery"
    ],
    "address": [
      "Крымский Вал, 10",
      "10 Krymsky Val"
    ],
    "lat": 55.7349699579,
    "lon": 37.605693398148,
    "url": "https://www.tretyakovgallery.ru/for-visitors/museums/novaya-tretyakovka/"
  },
  {
    "venueId": "spb-rusmuseum-mikhailovsky",
    "city": "Saint Petersburg",
    "name": [
      "Русский музей, Михайловский дворец",
      "State Russian Museum, Mikhailovsky Palace"
    ],
    "address": [
      "Инженерная ул., 4",
      "4 Inzhenernaya Street"
    ],
    "lat": 59.938832156832,
    "lon": 30.331950114206,
    "url": "https://rusmuseum.ru/museums/mikhailovsky-palace/"
  },
  {
    "venueId": "spb-rusmuseum-benois",
    "city": "Saint Petersburg",
    "name": [
      "Русский музей, корпус Бенуа",
      "State Russian Museum, Benois Wing"
    ],
    "address": [
      "Наб. канала Грибоедова, 2",
      "2 Griboyedov Canal Embankment"
    ],
    "lat": 59.938648300375,
    "lon": 30.328825505279,
    "url": "https://rusmuseum.ru/museums/benois-wing/"
  },
  {
    "venueId": "spb-rusmuseum-marble",
    "city": "Saint Petersburg",
    "name": [
      "Русский музей, Мраморный дворец",
      "State Russian Museum, Marble Palace"
    ],
    "address": [
      "Миллионная ул., 5/1",
      "5/1 Millionnaya Street"
    ],
    "lat": 59.944853857472,
    "lon": 30.32659047803,
    "url": "https://rusmuseum.ru/museums/marble-palace/"
  },
  {
    "venueId": "chelyabinsk-art-gallery",
    "city": "Chelyabinsk",
    "name": [
      "Челябинский государственный музей изобразительных искусств, Картинная галерея",
      "Chelyabinsk State Museum of Fine Arts, Picture Gallery"
    ],
    "address": [
      "Ул. Труда, 92а",
      "92a Truda Street"
    ],
    "lat": 55.1682091,
    "lon": 61.4018364,
    "url": "https://chelmusart.ru/node/17701"
  },
  {
    "venueId": "spb-erarta",
    "city": "Saint Petersburg",
    "name": [
      "Музей современного искусства Эрарта",
      "Erarta Museum of Contemporary Art"
    ],
    "address": [
      "29-я линия Васильевского острова, 2",
      "2, 29th Line of Vasilyevsky Island"
    ],
    "lat": 59.932206,
    "lon": 30.25144,
    "url": "https://www.erarta.com/ru/visit/contacts/"
  },
  {
    "venueId": "msk-russian-impressionism",
    "city": "Moscow",
    "name": [
      "Музей русского импрессионизма",
      "Museum of Russian Impressionism"
    ],
    "address": [
      "Ленинградский проспект, 15, стр. 11",
      "15 Leningradsky Prospekt, building 11"
    ],
    "lat": 55.780328,
    "lon": 37.570409,
    "url": "https://www.rusimp.su/guest#schedule"
  },
  {
    "venueId": "msk-mamm",
    "city": "Moscow",
    "name": [
      "Мультимедиа Арт Музей, Москва",
      "Multimedia Art Museum, Moscow"
    ],
    "address": [
      "ул. Остоженка, 16",
      "16 Ostozhenka Street"
    ],
    "lat": 55.741545,
    "lon": 37.598576,
    "url": "https://mamm.art/museum/"
  },
  {
    "venueId": "msk-ekaterina",
    "city": "Moscow",
    "name": [
      "Фонд культуры «ЕКАТЕРИНА»",
      "Ekaterina Cultural Foundation"
    ],
    "address": [
      "ул. Кузнецкий Мост, 21/5, подъезд 8, вход с Большой Лубянки",
      "21/5 Kuznetsky Most, entrance 8 from Bolshaya Lubyanka"
    ],
    "lat": 55.762004,
    "lon": 37.626448,
    "url": "https://ekaterina-foundation.ru/rus/contacts/"
  },
  {
    "venueId": "msk-ovcharenko-winzavod",
    "city": "Moscow",
    "name": [
      "OVCHARENKO, Винзавод",
      "OVCHARENKO, Winzavod"
    ],
    "address": [
      "4-й Сыромятнический пер., 1/8, стр. 9",
      "1/8 4th Syromyatnichesky Lane, building 9"
    ],
    "lat": 55.756259,
    "lon": 37.665714,
    "url": "https://ovcharenko.art/ru/contact/"
  },
  {
    "venueId": "msk-triumph",
    "city": "Moscow",
    "name": [
      "Галерея «Триумф»",
      "Triumph Gallery"
    ],
    "address": [
      "ул. Ильинка, 3/8, стр. 5",
      "3/8 Ilyinka Street, building 5"
    ],
    "lat": 55.754843,
    "lon": 37.624357,
    "url": "https://triumph.gallery/about/"
  },
  {
    "venueId": "spb-marina-gisich",
    "city": "Saint Petersburg",
    "name": [
      "Галерея Марины Гисич",
      "Marina Gisich Gallery"
    ],
    "address": [
      "наб. реки Фонтанки, 121",
      "121 Fontanka River Embankment"
    ],
    "lat": 59.920683,
    "lon": 30.311508,
    "url": "https://www.gisich.com/ru/contacts/"
  },
  {
    "venueId": "msk-pop-off-art-winzavod",
    "city": "Moscow",
    "name": [
      "pop/off/art, Винзавод",
      "pop/off/art, Winzavod"
    ],
    "address": [
      "4-й Сыромятнический пер., 1, стр. 9",
      "1 4th Syromyatnichesky Lane, building 9"
    ],
    "lat": 55.755807,
    "lon": 37.665661,
    "url": "https://popoffart.com/contacts"
  },
  {
    "venueId": "paris-jardin-acclimatation",
    "city": "Paris",
    "name": [
      "Сад Акклиматасьон",
      "Jardin d’Acclimatation"
    ],
    "address": [
      "Карфур-де-Саблон, Булонский лес",
      "Carrefour des Sablons, Bois de Boulogne"
    ],
    "lat": 48.87775,
    "lon": 2.26912,
    "url": "https://www.jardindacclimatation.fr/"
  },
  {
    "venueId": "london-tate-modern",
    "city": "London",
    "name": [
      "Тейт Модерн",
      "Tate Modern"
    ],
    "address": [
      "Набережная Бэнксайд",
      "Bankside, London SE1 9TG"
    ],
    "lat": 51.50765,
    "lon": -0.09935,
    "url": "https://www.tate.org.uk/visit/tate-modern"
  },
  {
    "venueId": "basel-tinguely",
    "city": "Basel",
    "name": [
      "Музей Тенгели",
      "Museum Tinguely"
    ],
    "address": [
      "Пауль-Захер-Анлаге, 1",
      "Paul Sacher-Anlage 1"
    ],
    "lat": 47.55887,
    "lon": 7.61246,
    "url": "https://www.tinguely.ch/en.html"
  },
  {
    "venueId": "venice-arsenale",
    "city": "Venice",
    "name": [
      "Арсенал, вход на Биеннале",
      "Arsenale, Biennale entrance"
    ],
    "address": [
      "Кастелло, Кампо-делла-Тана, 2169/F",
      "Campo della Tana 2169/F, Castello"
    ],
    "lat": 45.43276,
    "lon": 12.34963,
    "url": "https://www.labiennale.org/en/venues/arsenale"
  },
  {
    "venueId": "tokyo-national-museum",
    "city": "Tokyo",
    "name": [
      "Токийский национальный музей",
      "Tokyo National Museum"
    ],
    "address": [
      "Тайто, парк Уэно, 13-9",
      "13-9 Ueno Park, Taito-ku"
    ],
    "lat": 35.71754,
    "lon": 139.77645,
    "url": "https://www.tnm.jp/?lang=en"
  },
  {
    "venueId": "chelyabinsk-opera",
    "city": "Chelyabinsk",
    "name": [
      "Театр оперы и балета им. М. И. Глинки",
      "Glinka Opera and Ballet Theatre"
    ],
    "address": [
      "Площадь Искусств, 1",
      "1 Arts Square"
    ],
    "lat": 55.16742,
    "lon": 61.4017,
    "url": "https://www.chelopera.ru/"
  }
];
/** @type {OnViewMuseum[]} */
const OV_COLLECTION=[
  {
    "id": "ru-aivazovsky-ninth-wave",
    "artist": "Ivan Aivazovsky",
    "artistRu": "Иван Айвазовский",
    "title": "The Ninth Wave",
    "titleRu": "Девятый вал",
    "year": "1850",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "221 × 332 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-2202",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/18_19/zh_2202/index.php",
      "provenance": [
        "В 1897 году картина поступила из Эрмитажа.",
        "The painting came from the Hermitage in 1897."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Aivazovsky",
      "titleRu": "Айвазовский",
      "url": "https://rusmuseum.ru/exhibitions/current/ayvazovskiy/",
      "from": "2026-10-16",
      "to": "2027-05-10"
    },
    "note": [
      "В списке выставки две морские катастрофы с похожими названиями. «Девятый вал» 1850 года меньше «Волны» 1889 года.",
      "The exhibition includes two disasters at sea with similar titles. The Ninth Wave of 1850 is smaller than The Wave of 1889."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vangogh-arles-arena",
    "artist": "Vincent van Gogh",
    "artistRu": "Винсент ван Гог",
    "title": "Arena at Arles",
    "titleRu": "Арена в Арле",
    "year": "1888",
    "size": "73 × 92.3 cm",
    "medium": [
      "фанера, масло",
      "oil on plywood"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "6529",
      "url": "https://www.newestmuseum.ru/data/authors/g/gogh_vincent_van/arena_in_arles.php",
      "provenance": [
        "Из собрания Сергея Щукина. В Эрмитаже с 1931 года.",
        "From the collection of Sergei Shchukin. In the Hermitage since 1931."
      ]
    },
    "show": {
      "title": "Gustave Fayet and Russian Collectors",
      "city": "Moscow",
      "venueId": "msk-pushkin-gallery",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "from": "2026-10-09",
      "to": "2027-02-28",
      "url": "https://pushkinmuseum.art/events/archive/2026/exhibitions/gustave_fayet/index.php",
      "titleRu": "Гюстав Файе и русские коллекционеры"
    },
    "note": [
      "В каталоге ГМНЗИ для «Арены» указана фанера. Московская выставка называет картину в числе займов из Эрмитажа.",
      "The collection catalogue specifies plywood as the support. The Pushkin Museum names the painting among the loans from the Hermitage."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-gauguin-fayet-self-portrait",
    "artist": "Paul Gauguin",
    "artistRu": "Поль Гоген",
    "title": "Self-Portrait",
    "titleRu": "Автопортрет",
    "year": "1890 (?) / 1894 (?)",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "46 × 37 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3264",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78111",
      "provenance": [
        "ГМИИ называет это полотно среди работ из собрания Гюстава Файе. Дата поступления в музей — 1948 год.",
        "The Pushkin Museum identifies the painting as part of Gustave Fayet’s collection. It entered the museum in 1948."
      ],
      "extraUrl": "https://pushkinmuseum.art/events/archive/2026/exhibitions/gustave_fayet/index.php"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "from": "2026-10-09",
      "to": "2027-02-28",
      "url": "https://pushkinmuseum.art/events/archive/2026/exhibitions/gustave_fayet/index.php",
      "title": "Gustave Fayet and Russian Collectors",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "titleRu": "Гюстав Файе и русские коллекционеры"
    },
    "note": [
      "На выставке в зале 16 указан «Автопортрет». В каталоге ГМИИ обе датировки этого небольшого холста, 1890 и 1894 годы, даны со знаком вопроса.",
      "The exhibition in Room 16 lists a Self-Portrait. The museum catalogue gives two possible dates for this small canvas, 1890 and 1894, both uncertain."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-gauguin-great-buddha",
    "artist": "Paul Gauguin",
    "artistRu": "Поль Гоген",
    "title": "The Great Buddha",
    "titleRu": "Великий Будда",
    "year": "1899",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "134 × 95 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3368",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78115",
      "provenance": [
        "Собрание Ивана Морозова, 10 октября 1908 года. В ГМИИ с 1948 года.",
        "Ivan Morozov collection, 10 October 1908. At the Pushkin Museum since 1948."
      ],
      "extraUrl": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=41"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "from": "2026-10-09",
      "to": "2027-02-28",
      "url": "https://pushkinmuseum.art/events/archive/2026/exhibitions/gustave_fayet/index.php",
      "title": "Gustave Fayet and Russian Collectors",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "titleRu": "Гюстав Файе и русские коллекционеры"
    },
    "note": [
      "В парижском каталоге Морозовых работа названа The Great Buddha. Размеры 134 × 95 см совпадают с московской записью. Теперь картину показывает выставка о Гюставе Файе.",
      "The Morozov catalogue lists The Great Buddha at 134 × 95 cm, matching the Moscow record. The Pushkin Museum names it in the exhibition on Gustave Fayet."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-gauguin-ruperupe",
    "artist": "Paul Gauguin",
    "artistRu": "Поль Гоген",
    "title": "Ruperupe (The Fruit Harvest)",
    "titleRu": "RUPERUPE («О, Таити, чудесный край!» Сбор плодов)",
    "year": "1899",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "128 × 190 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3268",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78116",
      "provenance": [
        "ГМИИ называет это полотно среди работ из собрания Гюстава Файе. Дата поступления в музей — 1948 год.",
        "The Pushkin Museum identifies the painting as part of Gustave Fayet’s collection. It entered the museum in 1948."
      ],
      "extraUrl": "https://pushkinmuseum.art/events/archive/2026/exhibitions/gustave_fayet/index.php"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "from": "2026-10-09",
      "to": "2027-02-28",
      "url": "https://pushkinmuseum.art/events/archive/2026/exhibitions/gustave_fayet/index.php",
      "title": "Gustave Fayet and Russian Collectors",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "titleRu": "Гюстав Файе и русские коллекционеры"
    },
    "note": [
      "На выставке использовано название «Сбор плодов». В каталоге ГМИИ оно приведено вместе с таитянским Ruperupe и русским переводом «О, Таити, чудесный край!».",
      "The exhibition uses the title The Fruit Harvest. The Pushkin catalogue pairs it with the Tahitian title Ruperupe and a Russian translation meaning “Oh Tahiti, wonderful land!”"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-gauguin-ford",
    "artist": "Paul Gauguin",
    "artistRu": "Поль Гоген",
    "title": "The Ford (The Flight)",
    "titleRu": "Брод (Бегство)",
    "year": "1901",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "76 × 95 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3270",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78117",
      "provenance": [
        "ГМИИ называет это полотно среди работ из собрания Гюстава Файе. Дата поступления в музей — 1948 год.",
        "The Pushkin Museum identifies the painting as part of Gustave Fayet’s collection. It entered the museum in 1948."
      ],
      "extraUrl": "https://pushkinmuseum.art/events/archive/2026/exhibitions/gustave_fayet/index.php"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "from": "2026-10-09",
      "to": "2027-02-28",
      "url": "https://pushkinmuseum.art/events/archive/2026/exhibitions/gustave_fayet/index.php",
      "title": "Gustave Fayet and Russian Collectors",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "titleRu": "Гюстав Файе и русские коллекционеры"
    },
    "note": [
      "В перечне работ Гогена на выставке Файе картина названа «Брод». Второе название, «Бегство», приведено в карточке Ж-3270.",
      "The Fayet exhibition names this painting as The Ford. The museum catalogue records an alternative title, The Flight, under Ж-3270."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-gauguin-still-life-parrots",
    "artist": "Paul Gauguin",
    "artistRu": "Поль Гоген",
    "title": "Still Life with Parrots",
    "titleRu": "Натюрморт с попугаями",
    "year": "1902",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "62 × 76 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3371",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78118",
      "provenance": [
        "ГМИИ называет это полотно среди работ из собрания Гюстава Файе. Дата поступления в музей — 1948 год.",
        "The Pushkin Museum identifies the painting as part of Gustave Fayet’s collection. It entered the museum in 1948."
      ],
      "extraUrl": "https://pushkinmuseum.art/events/archive/2026/exhibitions/gustave_fayet/index.php"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "from": "2026-10-09",
      "to": "2027-02-28",
      "url": "https://pushkinmuseum.art/events/archive/2026/exhibitions/gustave_fayet/index.php",
      "title": "Gustave Fayet and Russian Collectors",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "titleRu": "Гюстав Файе и русские коллекционеры"
    },
    "note": [
      "В перечне выставки указаны и автор, и полное название натюрморта. В собрании ГМИИ этому названию соответствует горизонтальный холст 1902 года.",
      "The exhibition lists both the artist and the full title. The matching work in the Pushkin collection is a horizontal canvas dated 1902."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-matisse-tableware-fruit",
    "artist": "Henri Matisse",
    "artistRu": "Анри Матисс",
    "title": "Tableware and Fruit on a Red and Black Carpet",
    "titleRu": "Посуда и фрукты на красно-черном ковре",
    "year": "1906",
    "size": "65.5 × 73.3 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "8998",
      "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/dishes_and_fruit_on_a_red_black_carpet.php",
      "provenance": [
        "Из собрания Сергея Щукина. В Эрмитаже с 1948 года.",
        "From the collection of Sergei Shchukin. In the Hermitage since 1948."
      ]
    },
    "show": {
      "title": "Gustave Fayet and Russian Collectors",
      "city": "Moscow",
      "venueId": "msk-pushkin-gallery",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "from": "2026-10-09",
      "to": "2027-02-28",
      "url": "https://pushkinmuseum.art/events/archive/2026/exhibitions/gustave_fayet/index.php",
      "titleRu": "Гюстав Файе и русские коллекционеры"
    },
    "note": [
      "В списке займов из Эрмитажа Пушкинский музей называет этот натюрморт вместе с «Ареной в Арле» ван Гога.",
      "The Pushkin Museum names this still life alongside Van Gogh’s Arena at Arles among the Hermitage loans."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kandinsky-composition-vii",
    "artist": "Wassily Kandinsky",
    "artistRu": "Василий Кандинский",
    "title": "Composition VII",
    "titleRu": "Композиция VII",
    "year": "1913",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "200 × 300 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "13230",
      "url": "https://my.tretyakov.ru/app/masterpiece/10873",
      "provenance": [
        "Картина поступила из Государственного музея нового западного искусства в 1929 году.",
        "Transferred from the State Museum of New Western Art in 1929."
      ]
    },
    "show": {
      "title": "Styles and Movements. From the Avant-Garde to Digital Art",
      "from": "2026-11-24",
      "to": "2027-03-28",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/stili-i-napravleniya-ot-avangarda-do-tsifrovogo-iskusstva/",
      "extraUrl": "https://www.tretyakovgallery.ru/upload/iblock/4cd/bmqet6yp8xwbzag2rlvifhs82fowsn0c.pdf#page=3",
      "city": "Moscow",
      "venueId": "msk-tretyakov-krymsky",
      "venue": "New Tretyakov Gallery",
      "titleRu": "Стили и направления. От авангарда до цифрового искусства"
    },
    "note": [
      "В галерее работ на странице выставки указаны римская цифра VII, год 1913 и собрание ГТГ. Ширина полотна по музейной описи составляет три метра.",
      "The exhibition caption gives the Roman numeral VII, the year 1913 and the Tretyakov collection. The museum catalogue records a width of three metres."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-polenov-moscow-courtyard",
    "artist": "Vasily Polenov",
    "artistRu": "Василий Поленов",
    "title": "Moscow Courtyard",
    "titleRu": "Московский дворик",
    "year": "1878",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "64.5 × 80.1 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "2670",
      "url": "https://my.tretyakov.ru/app/masterpiece/8398",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1878 году.",
        "Pavel Tretyakov bought the painting from the artist in 1878."
      ],
      "extraUrl": "https://my.tretyakov.ru/app/masterpiece/16832"
    },
    "show": {
      "title": "Pavel Tretyakov and Vasily Polenov. The State Tretyakov Gallery at 170",
      "from": "2026-07-28",
      "to": "2027-01-17",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/pavel-tretyakov-i-vasiliy-polenov-k-170-letiyu-gosudarstvennoy-tretyakovskoy-galerei/",
      "extraUrl": "https://www.tretyakovgallery.ru/upload/iblock/442/m6empfj3tt41s466wurf5ro4xn2ds9qk.pdf#page=4",
      "city": "Moscow",
      "venueId": "msk-tretyakov-lavrushinsky",
      "venue": "Tretyakov Gallery, Lavrushinsky Lane",
      "titleRu": "Павел Третьяков и Василий Поленов. К 170-летию Государственной Третьяковской галереи"
    },
    "note": [
      "В «Московском дворике» виден торец дома в усадьбе Николая Баумгартена. Эту же усадьбу Поленов изобразил в «Бабушкином саду». В каталоге у картин соседние номера.",
      "Moscow Courtyard shows the end wall of a house on Nikolai Baumgarten’s property. Polenov depicted the same estate in Grandmother’s Garden. The two paintings have consecutive inventory numbers."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-polenov-grandmothers-garden",
    "artist": "Vasily Polenov",
    "artistRu": "Василий Поленов",
    "title": "Grandmother’s Garden",
    "titleRu": "Бабушкин сад",
    "year": "1878",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "54.7 × 65 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "2671",
      "url": "https://my.tretyakov.ru/app/masterpiece/16832",
      "provenance": [
        "Каталог указывает покупку у автора и 1892 год. Буклет выставки называет покупателем Сергея Третьякова.",
        "The catalogue records a purchase from the artist in 1892. The exhibition booklet identifies Sergei Tretyakov as the buyer."
      ],
      "extraUrl": "https://my.tretyakov.ru/app/masterpiece/8398"
    },
    "show": {
      "title": "Pavel Tretyakov and Vasily Polenov. The State Tretyakov Gallery at 170",
      "from": "2026-07-28",
      "to": "2027-01-17",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/pavel-tretyakov-i-vasiliy-polenov-k-170-letiyu-gosudarstvennoy-tretyakovskoy-galerei/",
      "extraUrl": "https://www.tretyakovgallery.ru/upload/iblock/442/m6empfj3tt41s466wurf5ro4xn2ds9qk.pdf#page=4",
      "city": "Moscow",
      "venueId": "msk-tretyakov-lavrushinsky",
      "venue": "Tretyakov Gallery, Lavrushinsky Lane",
      "titleRu": "Павел Третьяков и Василий Поленов. К 170-летию Государственной Третьяковской галереи"
    },
    "note": [
      "Выставочное описание датирует оба вида усадьбы 1878 годом. «Бабушкин сад» шириной 65 см уже «Московского дворика» на 15,1 см.",
      "The exhibition dates both views of the estate to 1878. At 65 cm across, Grandmother’s Garden is 15.1 cm narrower than Moscow Courtyard."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-fedotov-major",
    "artist": "Pavel Fedotov",
    "artistRu": "Павел Федотов",
    "title": "The Major’s Marriage Proposal",
    "titleRu": "Сватовство майора",
    "year": "1848",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "58.7 × 75.4 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "5210",
      "url": "https://my.tretyakov.ru/app/masterpiece/8451",
      "provenance": [
        "В 1925 году работа из собрания Ф. И. Прянишникова поступила из Московского публичного и Румянцевского музея.",
        "Formerly in F. I. Pryanishnikov’s collection. Transferred from the Moscow Public and Rumyantsev Museum in 1925."
      ]
    },
    "show": {
      "title": "Collectors’ Choices. The Tretyakov Gallery at 170",
      "from": "2026-06-25",
      "to": "2027-03-21",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/vybor-kollektsionerov-k-170-letiyu-so-dnya-osnovaniya-tretyakovskoy-galerei/",
      "extraUrl": "https://www.tretyakovgallery.ru/upload/iblock/997/rm0vry15b8cff0roz9q0i0n98rp4jjq9.pdf#page=5",
      "city": "Moscow",
      "venueId": "msk-tretyakov-lavrushinsky",
      "venue": "Tretyakov Gallery, Lavrushinsky Lane",
      "titleRu": "Выбор коллекционеров. К 170-летию со дня основания Третьяковской галереи"
    },
    "note": [
      "На выставочном маршруте указан холст 1848 года из ГТГ. Музейная запись связывает его с собранием Фёдора Прянишникова.",
      "The exhibition route identifies the Tretyakov’s 1848 canvas. The museum record traces it to the collection of Fyodor Pryanishnikov."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-bryullov-self-portrait",
    "artist": "Karl Bryullov",
    "artistRu": "Карл Брюллов",
    "title": "Self-Portrait",
    "titleRu": "Автопортрет",
    "year": "1848",
    "medium": [
      "Картон, масло",
      "Oil on card"
    ],
    "size": "64.1 × 54 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "5051",
      "url": "https://my.tretyakov.ru/app/masterpiece/8644",
      "provenance": [
        "В 1925 году работа из собрания Ф. И. Прянишникова поступила из Московского публичного и Румянцевского музея.",
        "Formerly in F. I. Pryanishnikov’s collection. Transferred from the Moscow Public and Rumyantsev Museum in 1925."
      ]
    },
    "show": {
      "title": "Collectors’ Choices. The Tretyakov Gallery at 170",
      "from": "2026-06-25",
      "to": "2027-03-21",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/vybor-kollektsionerov-k-170-letiyu-so-dnya-osnovaniya-tretyakovskoy-galerei/",
      "extraUrl": "https://www.tretyakovgallery.ru/upload/iblock/997/rm0vry15b8cff0roz9q0i0n98rp4jjq9.pdf#page=4",
      "city": "Moscow",
      "venueId": "msk-tretyakov-lavrushinsky",
      "venue": "Tretyakov Gallery, Lavrushinsky Lane",
      "titleRu": "Выбор коллекционеров. К 170-летию со дня основания Третьяковской галереи"
    },
    "note": [
      "В подписи к автопортрету на выставке стоит 1848 год. Характерная деталь описания в каталоге — бледная рука с выступающими венами. Основа работы — картон.",
      "The exhibition dates the self-portrait to 1848. The catalogue singles out the pale hand with prominent veins. Bryullov painted on card."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-jacobi-court-jesters",
    "artist": "Valery Jacobi",
    "artistRu": "Валерий Якоби",
    "title": "Jesters at the Court of Empress Anna Ioannovna",
    "titleRu": "Шуты при дворе императрицы Анны Иоанновны",
    "year": "1872",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "132.5 × 212.3 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "5279",
      "url": "https://my.tretyakov.ru/app/masterpiece/21506",
      "provenance": [
        "В 1925 году картина из собрания К. Т. Солдатёнкова поступила из Московского публичного и Румянцевского музея.",
        "Formerly in K. T. Soldatyonkov’s collection. Transferred from the Moscow Public and Rumyantsev Museum in 1925."
      ]
    },
    "show": {
      "title": "Collectors’ Choices. The Tretyakov Gallery at 170",
      "from": "2026-06-25",
      "to": "2027-03-21",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/vybor-kollektsionerov-k-170-letiyu-so-dnya-osnovaniya-tretyakovskoy-galerei/",
      "extraUrl": "https://www.tretyakovgallery.ru/upload/iblock/997/rm0vry15b8cff0roz9q0i0n98rp4jjq9.pdf#page=7",
      "city": "Moscow",
      "venueId": "msk-tretyakov-lavrushinsky",
      "venue": "Tretyakov Gallery, Lavrushinsky Lane",
      "titleRu": "Выбор коллекционеров. К 170-летию со дня основания Третьяковской галереи"
    },
    "note": [
      "Якоби и Якобий — два написания одной фамилии. Музей приводит оба варианта в каталоге и в подписи к картине 1872 года на выставке.",
      "The museum gives two Russian spellings of Jacobi’s surname, Якоби and Якобий, in both the catalogue and the exhibition caption for the 1872 painting."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-ivanov-priam",
    "artist": "Alexander Ivanov",
    "artistRu": "Александр Иванов",
    "title": "Priam Begging Achilles for the Body of Hector",
    "titleRu": "Приам, испрашивающий у Ахиллеса тело Гектора",
    "year": "1824",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "102.5 × 125.3 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "7974",
      "url": "https://my.tretyakov.ru/app/masterpiece/8660",
      "provenance": [
        "В 1925 году картина поступила из Московского публичного и Румянцевского музея. В описи отмечен дар К. Т. Солдатёнкова.",
        "Transferred from the Moscow Public and Rumyantsev Museum in 1925. The catalogue records a gift from K. T. Soldatyonkov."
      ]
    },
    "show": {
      "title": "Collectors’ Choices. The Tretyakov Gallery at 170",
      "from": "2026-06-25",
      "to": "2027-03-21",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/vybor-kollektsionerov-k-170-letiyu-so-dnya-osnovaniya-tretyakovskoy-galerei/",
      "city": "Moscow",
      "venueId": "msk-tretyakov-lavrushinsky",
      "venue": "Tretyakov Gallery, Lavrushinsky Lane",
      "titleRu": "Выбор коллекционеров. К 170-летию со дня основания Третьяковской галереи"
    },
    "note": [
      "Иванов обратился к сцене из XXIV песни «Илиады». За эту академическую работу 1824 года он получил малую золотую медаль.",
      "Ivanov chose a scene from Book XXIV of the Iliad. This 1824 academy painting earned him a small gold medal."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-borovikovsky-lopukhina",
    "artist": "Vladimir Borovikovsky",
    "artistRu": "Владимир Боровиковский",
    "title": "Portrait of Maria Ivanovna Lopukhina",
    "titleRu": "Портрет М.И. Лопухиной",
    "year": "1797",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "73.5 × 59 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "102",
      "url": "https://my.tretyakov.ru/app/masterpiece/8633",
      "provenance": [
        "Павел Третьяков приобрёл портрет у В. С. и П. Ф. Перфильевых между 1885 и 1890 годами.",
        "Pavel Tretyakov acquired the portrait from V. S. and P. F. Perfilyev between 1885 and 1890."
      ]
    },
    "show": {
      "title": "Collectors’ Choices. The Tretyakov Gallery at 170",
      "from": "2026-06-25",
      "to": "2027-03-21",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/vybor-kollektsionerov-k-170-letiyu-so-dnya-osnovaniya-tretyakovskoy-galerei/",
      "city": "Moscow",
      "venueId": "msk-tretyakov-lavrushinsky",
      "venue": "Tretyakov Gallery, Lavrushinsky Lane",
      "titleRu": "Выбор коллекционеров. К 170-летию со дня основания Третьяковской галереи"
    },
    "note": [
      "Каталог сокращает имя модели до инициалов М. И. В подписи к портрету на выставке имя приведено полностью. В 1797 году Марии Ивановне Лопухиной было восемнадцать лет.",
      "The catalogue abbreviates the sitter’s given names to M. I. The exhibition caption spells them out. Maria Ivanovna Lopukhina was eighteen in 1797."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-savrasov-rooks",
    "artist": "Alexei Savrasov",
    "artistRu": "Алексей Саврасов",
    "title": "The Rooks Have Arrived",
    "titleRu": "Грачи прилетели",
    "year": "1871",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "62 × 48.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "828",
      "url": "https://my.tretyakov.ru/app/masterpiece/8449",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1871 году.",
        "Pavel Tretyakov bought the painting from the artist in 1871."
      ]
    },
    "show": {
      "title": "Collectors’ Choices. The Tretyakov Gallery at 170",
      "from": "2026-06-25",
      "to": "2027-03-21",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/vybor-kollektsionerov-k-170-letiyu-so-dnya-osnovaniya-tretyakovskoy-galerei/",
      "extraUrl": "https://www.tretyakovgallery.ru/upload/iblock/997/rm0vry15b8cff0roz9q0i0n98rp4jjq9.pdf#page=7",
      "city": "Moscow",
      "venueId": "msk-tretyakov-lavrushinsky",
      "venue": "Tretyakov Gallery, Lavrushinsky Lane",
      "titleRu": "Выбор коллекционеров. К 170-летию со дня основания Третьяковской галереи"
    },
    "note": [
      "В ноябре 1871 года пейзаж показали на первой выставке передвижников. В первоначальном названии стоял восклицательный знак. В современной музейной записи его нет.",
      "The landscape appeared at the first exhibition of the Wanderers in November 1871. The original title ended in an exclamation mark, which the present catalogue omits."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-levitan-eternal-peace",
    "artist": "Isaac Levitan",
    "artistRu": "Исаак Левитан",
    "title": "Above Eternal Peace",
    "titleRu": "Над вечным покоем",
    "year": "1894",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "152 × 207.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "1486",
      "url": "https://my.tretyakov.ru/app/masterpiece/9903",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1894 году.",
        "Pavel Tretyakov bought the painting from the artist in 1894."
      ]
    },
    "show": {
      "title": "Collectors’ Choices. The Tretyakov Gallery at 170",
      "from": "2026-06-25",
      "to": "2027-03-21",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/vybor-kollektsionerov-k-170-letiyu-so-dnya-osnovaniya-tretyakovskoy-galerei/",
      "extraUrl": "https://www.tretyakovgallery.ru/upload/iblock/997/rm0vry15b8cff0roz9q0i0n98rp4jjq9.pdf#page=8",
      "city": "Moscow",
      "venueId": "msk-tretyakov-lavrushinsky",
      "venue": "Tretyakov Gallery, Lavrushinsky Lane",
      "titleRu": "Выбор коллекционеров. К 170-летию со дня основания Третьяковской галереи"
    },
    "note": [
      "Левитан работал над картиной летом 1894 года на озере Удомля. Выставочная подпись называет тот же год, а музейная запись указывает ширину холста — 207,5 см.",
      "Levitan worked on the painting at Lake Udomlya in the summer of 1894. The exhibition caption gives the same year and the catalogue records a width of 207.5 cm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-aivazovsky-wave",
    "artist": "Ivan Aivazovsky",
    "artistRu": "Иван Айвазовский",
    "title": "The Wave",
    "titleRu": "Волна",
    "year": "1889",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "304 × 505 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-2200",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_2200/index.php",
      "provenance": [
        "В 1891 году художник подарил картину Александру III. В 1897 году её передал музею Николай II.",
        "The artist gave the painting to Alexander III in 1891. Nicholas II donated it to the museum in 1897."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Aivazovsky",
      "titleRu": "Айвазовский",
      "url": "https://rusmuseum.ru/exhibitions/current/ayvazovskiy/",
      "from": "2026-10-16",
      "to": "2027-05-10"
    },
    "note": [
      "Год и размер отличают эту марину от «Девятого вала». Ширина холста превышает пять метров.",
      "The year and scale distinguish this seascape from The Ninth Wave. The canvas is just over five metres wide."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-aivazovsky-creation",
    "artist": "Ivan Aivazovsky",
    "artistRu": "Иван Айвазовский",
    "title": "The Creation of the World",
    "titleRu": "Сотворение мира",
    "year": "1864",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "195 × 236 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1789",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/ayvazovskiy_ik_sotvorenie_mira_1864_zh_1789/index.php",
      "provenance": [
        "Дар императора Николая II в 1897 году.",
        "A gift from Emperor Nicholas II in 1897."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Aivazovsky",
      "titleRu": "Айвазовский",
      "url": "https://rusmuseum.ru/exhibitions/current/ayvazovskiy/",
      "from": "2026-10-16",
      "to": "2027-05-10"
    },
    "note": [
      "В экспозиции представлены две библейские сцены 1864 года. «Сотворение мира» и «Всемирный потоп» перечислены отдельно.",
      "The exhibition lists two biblical scenes from 1864 separately, The Creation of the World and The Deluge."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-aivazovsky-pushkin",
    "artist": "Ivan Aivazovsky",
    "artistRu": "Иван Айвазовский",
    "title": "Pushkin on the Summit of Ai-Petri at Sunrise",
    "titleRu": "Пушкин на вершине Ай-Петри при восходе солнца",
    "year": "1899",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "135 × 250 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-11746",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/ayvazovskiy_ik_as_pushkin_na_vershine_ay_petri_pri_voshode_solnca_1899_zh_11746/index.php",
      "provenance": [
        "Музей получил картину в 1988 году от Н. О. Анкудиновой из Ленинграда.",
        "The museum received the painting from N. O. Ankudinova in Leningrad in 1988."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Aivazovsky",
      "titleRu": "Айвазовский",
      "url": "https://rusmuseum.ru/exhibitions/current/ayvazovskiy/",
      "from": "2026-10-16",
      "to": "2027-05-10"
    },
    "note": [
      "В подписи к картине и в каталоге совпадают имя поэта, вершина Ай-Петри, время суток и год.",
      "Both the exhibition caption and the catalogue identify the poet, the summit of Ai-Petri, the time of day and the year."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-aivazovsky-mercury",
    "artist": "Ivan Aivazovsky",
    "artistRu": "Иван Айвазовский",
    "title": "The Brig Mercury Meets the Russian Squadron after Its Victory over Two Turkish Ships",
    "titleRu": "Бриг «Меркурий» после победы над двумя турецкими судами встречается с русской эскадрой",
    "year": "1848",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "123.5 × 190 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-2209",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/17_19/ayvazovskiy_ik_brig_merkuriy_1848_zh_2209/index.php",
      "provenance": [
        "В 1936 году картина поступила из собрания Мраморного дворца.",
        "The painting came from the Marble Palace collection in 1936."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Aivazovsky",
      "titleRu": "Айвазовский",
      "url": "https://rusmuseum.ru/exhibitions/current/ayvazovskiy/",
      "from": "2026-10-16",
      "to": "2027-05-10"
    },
    "note": [
      "Полное название уточняет момент встречи после сражения. В списке выставки и карточке музея он описан одинаково.",
      "The full title identifies the encounter after the battle. The exhibition and the catalogue describe the same moment."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kandinsky-red-church",
    "artist": "Wassily Kandinsky",
    "artistRu": "Василий Кандинский",
    "title": "Red Church",
    "titleRu": "Красная церковь",
    "year": "1901–1903",
    "medium": [
      "масло на фанере",
      "oil on plywood"
    ],
    "size": "28 × 19.2 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "ЖБ-1163",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kandinskiy_v._v._krasnaya_cerkov._mezhdu_1901_i_1903._zhb-1163/index.php",
      "provenance": [
        "В 1930 году поступила из Третьяковской галереи.",
        "Transferred from the Tretyakov Gallery in 1930."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "A Tribute to Wassily Kandinsky on the 160th Anniversary of His Birth",
      "titleRu": "Посвящение Василию Кандинскому. К 160-летию со дня рождения",
      "url": "https://rusmuseum.ru/exhibitions/current/posvyashchenie-vasiliyu-kandinskomu-k-160-letiyu-so-dnya-rozhdeniya/",
      "from": "2026-12-05",
      "to": "2027-02-15"
    },
    "note": [
      "Эта небольшая работа написана маслом на фанере. Каталог и подпись на выставке датируют её промежутком между 1901 и 1903 годами.",
      "This small painting is in oil on plywood. Both the catalogue and exhibition label date it to between 1901 and 1903."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kandinsky-two-ovals",
    "artist": "Wassily Kandinsky",
    "artistRu": "Василий Кандинский",
    "title": "Two Ovals (Composition No. 218)",
    "titleRu": "Два овала (Композиция № 218)",
    "year": "1919",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "107 × 89.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Жб-1406",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kandinskiy_vv_dva_ovala_1919_zhb_1406/index.php",
      "provenance": [
        "Поступила в 1926–1928 годах из Музея художественной культуры через ГИНХУК в Ленинграде.",
        "Received in 1926–28 from the Museum of Artistic Culture via the State Institute of Artistic Culture in Leningrad."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "A Tribute to Wassily Kandinsky on the 160th Anniversary of His Birth",
      "titleRu": "Посвящение Василию Кандинскому. К 160-летию со дня рождения",
      "url": "https://rusmuseum.ru/exhibitions/current/posvyashchenie-vasiliyu-kandinskomu-k-160-letiyu-so-dnya-rozhdeniya/",
      "from": "2026-12-05",
      "to": "2027-02-15"
    },
    "note": [
      "Кандинский написал несколько композиций с овалами. У картины 1919 года «Два овала» в музейном каталоге есть второе обозначение, № 218.",
      "Kandinsky painted several compositions with ovals. The museum also identifies the 1919 painting Two Ovals as Composition No. 218."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kandinsky-saint-george",
    "artist": "Wassily Kandinsky",
    "artistRu": "Василий Кандинский",
    "title": "Saint George (II)",
    "titleRu": "Святой Георгий (II)",
    "year": "1911",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "107 × 95.2 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Жб-1698",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kandinskiy_vv_svyatoy_georgiy_ii_1911_zhb_1698/index.php",
      "provenance": [
        "Поступила в 1926–1928 годах из Музея художественной культуры через ГИНХУК в Ленинграде.",
        "Received in 1926–28 from the Museum of Artistic Culture via the State Institute of Artistic Culture in Leningrad."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "A Tribute to Wassily Kandinsky on the 160th Anniversary of His Birth",
      "titleRu": "Посвящение Василию Кандинскому. К 160-летию со дня рождения",
      "url": "https://rusmuseum.ru/exhibitions/current/posvyashchenie-vasiliyu-kandinskomu-k-160-letiyu-so-dnya-rozhdeniya/",
      "from": "2026-12-05",
      "to": "2027-02-15"
    },
    "note": [
      "Римская цифра II входит в название и повторяется в списке выставки. Обе записи указывают 1911 год и масло на холсте.",
      "The Roman numeral II is part of the title in both records. Each gives 1911 and oil on canvas."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-serov-yusupova",
    "artist": "Valentin Serov",
    "artistRu": "Валентин Серов",
    "title": "Portrait of Princess Zinaida Yusupova",
    "titleRu": "Портрет княгини З. Н. Юсуповой",
    "year": "1902",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "181.5 × 133 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4307",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/serov_va_portret_knyagini_zn_yusupovoy_1902_zh_4307/index.php",
      "provenance": [
        "В 1925 году портрет поступил из Юсуповского дворца-музея в Ленинграде.",
        "Transferred from the Yusupov Palace Museum in Leningrad in 1925."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "venue": "State Russian Museum, Mikhailovsky Palace",
      "city": "Saint Petersburg",
      "title": "Great Women in Russian Art",
      "titleRu": "Великая. Образ женщины в русском искусстве",
      "url": "https://rusmuseum.ru/exhibitions/current/velikaya-obraz-zhenshchiny-v-russkom-iskusstve/",
      "from": "2026-06-06",
      "to": "2027-01-11"
    },
    "note": [
      "В собрании музея есть целая серия портретов Юсуповых работы Серова. Выставочная подпись раскрывает инициалы княгини Зинаиды Николаевны и называет 1902 год.",
      "The museum holds several portraits of the Yusupov family by Serov. The exhibition caption spells out Zinaida Nikolaevna’s name and gives the year 1902."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-serov-orlova",
    "artist": "Valentin Serov",
    "artistRu": "Валентин Серов",
    "title": "Portrait of Princess Olga Orlova",
    "titleRu": "Портрет княгини Ольги Орловой",
    "year": "1911",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "237.5 × 160 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4289",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_4289/index.php",
      "provenance": [
        "Поступил в 1912 году от В. Н. и О. К. Орловых.",
        "Received from V. N. and O. K. Orlov in 1912."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "venue": "State Russian Museum, Mikhailovsky Palace",
      "city": "Saint Petersburg",
      "title": "Great Women in Russian Art",
      "titleRu": "Великая. Образ женщины в русском искусстве",
      "url": "https://rusmuseum.ru/exhibitions/current/velikaya-obraz-zhenshchiny-v-russkom-iskusstve/",
      "from": "2026-06-06",
      "to": "2027-01-11"
    },
    "note": [
      "В выставочной подписи и каталоге указана девичья фамилия Ольги Константиновны, Белосельская-Белозерская. Это портрет 1911 года.",
      "Both the exhibition caption and the catalogue identify the sitter by her maiden name, Beloselskaya-Belozerskaya, and date the portrait to 1911."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-nesterov-amazon",
    "artist": "Mikhail Nesterov",
    "artistRu": "Михаил Нестеров",
    "title": "Portrait of Olga Nesterova (The Amazon)",
    "titleRu": "Портрет О. М. Нестеровой («Амазонка»)",
    "year": "1906",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "175 × 86.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4336",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_4336/index.php",
      "provenance": [
        "Музей получил портрет в 1907 году от художника из Киева.",
        "The museum received the portrait from the artist in Kyiv in 1907."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "venue": "State Russian Museum, Mikhailovsky Palace",
      "city": "Saint Petersburg",
      "title": "Great Women in Russian Art",
      "titleRu": "Великая. Образ женщины в русском искусстве",
      "url": "https://rusmuseum.ru/exhibitions/current/velikaya-obraz-zhenshchiny-v-russkom-iskusstve/",
      "from": "2026-06-06",
      "to": "2027-01-11"
    },
    "note": [
      "Музей называет модель дочерью художника. В обеих записях у портрета Ольги Нестеровой 1906 года есть второе название «Амазонка».",
      "The museum identifies the sitter as the artist’s daughter. Both records give The Amazon as a second title for Olga Nesterova’s 1906 portrait."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vangogh-red-vineyard-arles",
    "artist": "Vincent van Gogh",
    "artistRu": "Винсент ван Гог",
    "title": "The Red Vineyard at Arles. Montmajour",
    "titleRu": "Красные виноградники в Арле. Монмажур",
    "year": "1888",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "73 × 91 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3372",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78770",
      "provenance": [
        "По каталогу ГМИИ картина поступила в музей в 1948 году.",
        "The Pushkin Museum records the painting’s accession in 1948."
      ],
      "extraUrl": "https://conservation.pushkinmuseum.art/data/specprojects/van-gogh-red-vineyard/"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 16",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/events/archive/2026/exhibitions/gustave_fayet/index.php",
      "titleRu": "Галерея нового искусства · Зал 16"
    },
    "note": [
      "ГМИИ датирует картину ноябрём 1888 года. В перечне постоянной экспозиции указан зал 16. В нём проходит выставка о Файе, поэтому перед визитом стоит уточнить доступность картины.",
      "The Pushkin Museum dates the work to November 1888. Its permanent display list places it in Room 16, which is hosting the Fayet exhibition. Check availability with the museum before visiting."
    ],
    "checked": "2026-12-15",
    "checkAccess": "pushkin-fayet"
  },
  {
    "id": "ru-picasso-harlequin-companion",
    "artist": "Pablo Picasso",
    "artistRu": "Пабло Пикассо",
    "title": "Harlequin and His Companion (The Travelling Acrobats)",
    "titleRu": "Арлекин и его подружка (странствующие гимнасты)",
    "year": "1901",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "73 × 60 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3400",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/77605",
      "provenance": [
        "По каталогу ГМИИ картина поступила в музей в 1948 году.",
        "The Pushkin Museum records the painting’s accession in 1948."
      ],
      "extraUrl": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=34"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 21",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 21"
    },
    "note": [
      "В московском перечне у картины есть второе название «Странствующие гимнасты». Парижское досье на странице 34 указывает для этой пары 1901 год и размер 73 × 60 см.",
      "The Moscow list also calls this pair The Travelling Acrobats. The Paris press kit on page 34 dates the work to 1901 and gives the same dimensions of 73 × 60 cm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-picasso-acrobat-ball",
    "artist": "Pablo Picasso",
    "artistRu": "Пабло Пикассо",
    "title": "Young Acrobat on a Ball",
    "titleRu": "Девочка на шаре",
    "year": "1905",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "147 × 95 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3399",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/77609",
      "provenance": [
        "В 1913 году Иван Морозов купил картину из собрания Гертруды и Лео Стайнов. В ГМИИ с 1948 года.",
        "Ivan Morozov bought the painting from the collection of Gertrude and Leo Stein in 1913. It entered the Pushkin Museum in 1948."
      ],
      "extraUrl": "https://pushkinmuseum.art/events/archive/2022/exhibitions/morozov/index.php"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 21",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 21"
    },
    "note": [
      "В парижском досье выставки Морозовых картина названа Young Acrobat on a Ball. Подпись на странице 51 указывает ГМИИ, 1905 год и размер 147 × 95 см.",
      "The Morozov press kit calls the painting Young Acrobat on a Ball. Page 51 credits the Pushkin Museum and gives the date 1905 and dimensions of 147 × 95 cm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-matisse-pink-studio",
    "artist": "Henri Matisse",
    "artistRu": "Анри Матисс",
    "title": "The Artist’s Studio (The Pink Studio)",
    "titleRu": "Мастерская художника (Розовая мастерская)",
    "year": "1911",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "182 × 222 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3295",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78208",
      "provenance": [
        "Картина входила в собрание Сергея Щукина. ГМИИ зарегистрировал поступление в 1948 году.",
        "Formerly in Sergei Shchukin’s collection. The Pushkin Museum records its accession in 1948."
      ],
      "extraUrl": "https://www.fondationlouisvuitton.fr/en/events/icons-of-modern-art-the-shchukin-collection"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 20",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 20"
    },
    "note": [
      "В парижской подписи L’Atelier du peintre (L’Atelier rose) указаны 1911 год и ГМИИ. Оба варианта названия приведены и в московском перечне зала 20.",
      "The Paris caption for L’Atelier du peintre (L’Atelier rose) gives the year 1911 and credits the Pushkin Museum. Both titles appear in the list for Room 20."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-cezanne-bathers-pushkin",
    "artist": "Paul Cézanne",
    "artistRu": "Поль Сезанн",
    "title": "Bathers",
    "titleRu": "Купание",
    "year": "1890–1894",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "26 × 40 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3414",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78274",
      "provenance": [
        "Собрание Ивана Морозова, 5 октября 1909 года. В ГМИИ с 1948 года.",
        "Ivan Morozov collection, 5 October 1909. At the Pushkin Museum since 1948."
      ],
      "extraUrl": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=47"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 15",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 15"
    },
    "note": [
      "Для этой небольшой версии «Купания» ГМИИ даёт интервал 1890–1894. Парижский каталог сужает его до 1892–1894 годов. Размер холста в обоих источниках — 26 × 40 см.",
      "The Pushkin dates this small version of Bathers to 1890–94. The Paris catalogue narrows the range to 1892–94. Both give the dimensions as 26 × 40 cm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-matisse-fruit-bronze",
    "artist": "Henri Matisse",
    "artistRu": "Анри Матисс",
    "title": "Fruit and Bronze",
    "titleRu": "Фрукты и бронза",
    "year": "1909–1910",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "91 × 118.3 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3394",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78207",
      "provenance": [
        "Иван Морозов заказал работу 12 мая 1909 года. В ГМИИ с 1948 года.",
        "Ivan Morozov commissioned the work on 12 May 1909. It entered the Pushkin Museum in 1948."
      ],
      "extraUrl": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=57"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 20",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 20"
    },
    "note": [
      "ГМИИ датирует натюрморт 1909–1910 годами. Досье выставки Морозовых разделяет дату заказа, 1909 год, и дату картины, 1910 год.",
      "The Pushkin dates the still life to 1909–10. The Morozov press kit distinguishes the 1909 commission from the painting dated 1910."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-renoir-jeanne-samary-pushkin",
    "artist": "Pierre-Auguste Renoir",
    "artistRu": "Пьер Огюст Ренуар",
    "title": "Portrait of Jeanne Samary",
    "titleRu": "Портрет Жанны Самари",
    "year": "1877",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "56 × 47 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3405",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78254",
      "provenance": [
        "Собрание Ивана Морозова, 26 ноября 1904 года. В ГМИИ с 1948 года.",
        "Ivan Morozov collection, 26 November 1904. At the Pushkin Museum since 1948."
      ],
      "extraUrl": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=33"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 11",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 11"
    },
    "note": [
      "В парижском досье портреты соседствуют на страницах 33 и 34. Московский портрет размером 56 × 47 см датирован 1877 годом. Портрет в полный рост из Эрмитажа написан годом позже.",
      "The Paris press kit places two portraits on pages 33 and 34. The Moscow canvas measures 56 × 47 cm and dates from 1877. The full-length Hermitage portrait followed a year later."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-manet-guinguette",
    "artist": "Édouard Manet",
    "artistRu": "Эдуард Мане",
    "title": "La Guinguette (The Country Inn)",
    "titleRu": "Кабачок",
    "year": "1878–1879",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "72 × 92 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3443",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78191",
      "provenance": [
        "Собрание Михаила Морозова, 6 марта 1900 года. В ГМИИ с 1948 года.",
        "Mikhail Morozov collection, 6 March 1900. At the Pushkin Museum since 1948."
      ],
      "extraUrl": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=34"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 10",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 10"
    },
    "note": [
      "В парижском досье картина названа La Guinguette и датирована 1878 годом. ГМИИ указывает 1878–1879 годы и высоту 72 см. В Париже её записали как 72,4 см.",
      "The Paris press kit names La Guinguette and dates it to 1878. The Pushkin gives 1878–79 and a height of 72 cm. The Paris caption gives 72.4 cm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-munch-white-night",
    "artist": "Edvard Munch",
    "artistRu": "Эдвард Мунк",
    "title": "White Night. Åsgårdstrand (Girls on the Bridge)",
    "titleRu": "Белая ночь. Осгардстран (Девушки на мосту)",
    "year": "1902–1903",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "86 × 75.8 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3437",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/77337",
      "provenance": [
        "Собрание Михаила Морозова, 1903 год. В ГМИИ с 1948 года.",
        "Mikhail Morozov collection, 1903. At the Pushkin Museum since 1948."
      ],
      "extraUrl": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=43"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 12",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 12"
    },
    "note": [
      "В московском каталоге приведены оба названия и интервал 1902–1903. Парижское досье указывает 1903 год. Отличительный размер этой версии — 86 × 75,8 см.",
      "The Moscow catalogue gives both titles and the date range 1902–03. The Paris press kit gives 1903. This version measures 86 × 75.8 cm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-gauguin-flowers-of-france",
    "artist": "Paul Gauguin",
    "artistRu": "Поль Гоген",
    "title": "Te Tiare Farani (Flowers of France)",
    "titleRu": "TE TIARE FARANI («Цветы Франции»)",
    "year": "1891",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "72 × 92 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3370",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78107",
      "provenance": [
        "Собрание Ивана Морозова, 29 апреля 1908 года. В ГМИИ с 1948 года.",
        "Ivan Morozov collection, 29 April 1908. At the Pushkin Museum since 1948."
      ],
      "extraUrl": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=41"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 17",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 17"
    },
    "note": [
      "Подпись в парижском досье сохраняет таитянское название Te Tiare Farani. Указаны 1891 год и тот же размер холста, что в московском каталоге.",
      "The Paris caption retains the Tahitian title Te Tiare Farani. Its date of 1891 and the canvas dimensions match the Moscow catalogue."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-degas-blue-dancers",
    "artist": "Edgar Degas",
    "artistRu": "Эдгар Дега",
    "title": "Blue Dancers",
    "titleRu": "Голубые танцовщицы",
    "year": "≈ 1898",
    "medium": [
      "пастель на бумаге",
      "pastel on paper"
    ],
    "size": "65 × 65 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3273",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78123",
      "provenance": [
        "Предыдущий владелец по каталогу ГМИИ — Государственный музей нового западного искусства. Пастель поступила в 1948 году.",
        "The Pushkin Museum lists the State Museum of New Western Art as the previous owner. The pastel entered the collection in 1948."
      ]
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 10",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 10"
    },
    "note": [
      "Среди нескольких танцевальных сцен Дега в зале 10 «Голубые танцовщицы» выделяет квадратный формат пастели на бумаге. Музей датирует её приблизительно.",
      "The square format and pastel on paper distinguish Blue Dancers among the Degas works in Room 10. The museum gives an approximate date."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-monet-white-water-lilies",
    "artist": "Claude Monet",
    "artistRu": "Клод Моне",
    "title": "White Water Lilies",
    "titleRu": "Белые кувшинки",
    "year": "1899",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "89 × 93 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3309",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78229",
      "provenance": [
        "Из собрания Сергея Щукина. В ГМИИ с 1948 года.",
        "From Sergei Shchukin’s collection. At the Pushkin Museum since 1948."
      ],
      "extraUrl": "https://pushkinmuseum.art/data/publications/2019/schukin_monet/index.php?lang=ru"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 14",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 14"
    },
    "note": [
      "В перечне зала 14 указаны именно «Белые кувшинки». Среди многочисленных версий мотива эту работу отличают 1899 год и почти квадратный формат 89 × 93 см.",
      "Room 14 lists White Water Lilies by its full title. The 1899 date and nearly square format of 89 × 93 cm identify this canvas within the series."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-monet-rouen-evening",
    "artist": "Claude Monet",
    "artistRu": "Клод Моне",
    "title": "Rouen Cathedral in the Evening",
    "titleRu": "Руанский собор вечером",
    "year": "1892–1894",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "100 × 65 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3312",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78227",
      "provenance": [
        "По каталогу ГМИИ картина поступила в музей в 1948 году.",
        "The Pushkin Museum records the painting’s accession in 1948."
      ]
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 14",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 14"
    },
    "note": [
      "У вечернего вида и полуденного собора из того же зала одинаковая ширина. Высота вечернего холста — 100 см, полуденного — 101 см.",
      "The evening and midday canvases in the same room share a width of 65 cm. The evening view is 100 cm high, the midday view 101 cm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-monet-rouen-midday",
    "artist": "Claude Monet",
    "artistRu": "Клод Моне",
    "title": "Rouen Cathedral at Midday (The Portal and the Tour d’Albane)",
    "titleRu": "Руанский собор в полдень («Портал и башня д’Албань»)",
    "year": "1893–1894",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "101 × 65 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3313",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78228",
      "provenance": [
        "Из собрания Сергея Щукина. В ГМИИ с 1948 года.",
        "From Sergei Shchukin’s collection. At the Pushkin Museum since 1948."
      ],
      "extraUrl": "https://pushkinmuseum.art/data/publications/2019/schukin_monet/index.php?lang=ru"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 14",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 14"
    },
    "note": [
      "У полуденной версии музей называет портал и башню. Она проходит под номером Ж-3313. У соседнего вечернего вида другой номер, Ж-3312.",
      "The museum names the portal and tower in the midday version, Ж-3313. The evening view in the same room carries a separate number, Ж-3312."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-cezanne-pierrot-harlequin",
    "artist": "Paul Cézanne",
    "artistRu": "Поль Сезанн",
    "title": "Pierrot and Harlequin",
    "titleRu": "Пьеро и Арлекин",
    "year": "≈ 1888",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "102 × 81 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3335",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78270",
      "provenance": [
        "По каталогу ГМИИ картина поступила в музей в 1948 году.",
        "The Pushkin Museum records the painting’s accession in 1948."
      ]
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 15",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 15"
    },
    "note": [
      "В списке зала 15 у картины есть дополнительное название «Марди-Гра». В каталоге она записана как «Пьеро и Арлекин» с приблизительной датой создания.",
      "Room 15 lists an alternative title, Mardi Gras. The collection catalogue uses Pierrot and Harlequin and gives an approximate date."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-pissarro-opera-snow",
    "artist": "Camille Pissarro",
    "artistRu": "Камиль Писсарро",
    "title": "Avenue de l’Opéra, Paris. Snow Effect, Morning",
    "titleRu": "Оперный проезд в Париже. Эффект снега. Утро.",
    "year": "1898",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "65 × 82 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3323",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78240",
      "provenance": [
        "По каталогу ГМИИ картина поступила в музей в 1948 году.",
        "The Pushkin Museum records the painting’s accession in 1948."
      ]
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 10",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 10"
    },
    "note": [
      "И каталог, и перечень зала 10 уточняют погоду и время суток. Для видов Оперного проезда Писсарро эти слова помогают различать варианты одного мотива.",
      "Both the catalogue and the list for Room 10 specify snow and morning light. These details distinguish the work from Pissarro’s other views of the Avenue de l’Opéra."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-sisley-frost-louveciennes",
    "artist": "Alfred Sisley",
    "artistRu": "Альфред Сислей",
    "title": "Frost in Louveciennes",
    "titleRu": "Мороз в Лувесьенне",
    "year": "1873",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "46 × 61 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3420",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78283",
      "provenance": [
        "По каталогу ГМИИ картина поступила в музей в 1948 году.",
        "The Pushkin Museum records the painting’s accession in 1948."
      ]
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 14",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 14"
    },
    "note": [
      "В перечне зала 14 совпадают автор и название с указанием Лувесьенна. В каталоге это горизонтальный холст 1873 года размером 46 × 61 см.",
      "The Room 14 list gives Sisley’s name and the location, Louveciennes. The catalogue identifies a horizontal canvas from 1873 measuring 46 × 61 cm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-courbet-wave-pushkin",
    "artist": "Gustave Courbet",
    "artistRu": "Гюстав Курбе",
    "title": "The Wave",
    "titleRu": "Волна",
    "year": "≈ 1869",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "47.5 × 65 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-1279",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/77998",
      "provenance": [
        "По каталогу ГМИИ картина поступила в музей в 1926 году.",
        "The Pushkin Museum records the painting’s accession in 1926."
      ]
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 9",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 9"
    },
    "note": [
      "В зале 9 ГМИИ перечисляет два морских пейзажа Курбе отдельно. «Волна» записана в каталоге под номером Ж-1279, «Море» имеет собственную запись.",
      "The Pushkin lists two Courbet seascapes separately in Room 9. The Wave is recorded under Ж-1279, while The Sea has its own entry."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-matisse-goldfish",
    "artist": "Henri Matisse",
    "artistRu": "Анри Матисс",
    "title": "Red Fish (Goldfish)",
    "titleRu": "Красные рыбы (Золотые рыбки)",
    "year": "1912",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "140 × 98 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3299",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78209",
      "provenance": [
        "По каталогу ГМИИ картина поступила в музей в 1948 году.",
        "The Pushkin Museum records the painting’s accession in 1948."
      ]
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 20",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 20"
    },
    "note": [
      "Оба названия — «Красные рыбы» и «Золотые рыбки» — относятся к одному холсту 1912 года. В каталоге и списке зала 20 они приведены вместе.",
      "Red Fish and Goldfish are two titles for the same 1912 canvas. The collection catalogue and the Room 20 list give both names together."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-picasso-vollard-pushkin",
    "artist": "Pablo Picasso",
    "artistRu": "Пабло Пикассо",
    "title": "Portrait of Ambroise Vollard",
    "titleRu": "Портрет Амбруаза Воллара",
    "year": "1910",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "92 × 66 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3401",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/77613",
      "provenance": [
        "До 1919 года картина находилась в собрании Ивана Морозова, затем в Государственном музее нового западного искусства. В ГМИИ с 1948 года.",
        "In Ivan Morozov’s collection until 1919, then at the State Museum of New Western Art. At the Pushkin Museum since 1948."
      ],
      "extraUrl": "https://pushkinmuseum.art/data/fonds/europe_and_america/j/1001_2000/zh_3401/index.php?lang=ru"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "title": "Gallery of Modern Art · Room 21",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "permanent": true,
      "url": "https://pushkinmuseum.art/museum/buildings/gallery/eksponati.php",
      "extraUrl": "https://pushkinmuseum.art/museum/buildings/gallery/index.php",
      "titleRu": "Галерея нового искусства · Зал 21"
    },
    "note": [
      "Электронный каталог даёт 92 × 66 см. На другой странице ГМИИ указано 92 × 65,5 см. Номер Ж-3401, полное имя модели и 1910 год совпадают.",
      "The digital catalogue gives 92 × 66 cm. A second Pushkin record gives 92 × 65.5 cm. The inventory number Ж-3401, the sitter’s full name and the year 1910 agree."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-malevich-black-square",
    "artist": "Kazimir Malevich",
    "artistRu": "Казимир Малевич",
    "title": "Black Suprematist Square",
    "titleRu": "Черный супрематический квадрат",
    "year": "1915",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "79.5 × 79.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "11925",
      "url": "https://my.tretyakov.ru/app/masterpiece/8403",
      "provenance": [
        "В 1929 году работа поступила из Музея живописной культуры.",
        "Transferred from the Museum of Painterly Culture in 1929."
      ]
    },
    "show": {
      "title": "New Tretyakov Gallery. 20th-Century Art",
      "permanent": true,
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/iskusstvo-khkh-veka/",
      "city": "Moscow",
      "venueId": "msk-tretyakov-krymsky",
      "venue": "New Tretyakov Gallery",
      "titleRu": "Новая Третьяковка. Искусство ХХ века"
    },
    "note": [
      "В описании экспозиции упомянуты два «Чёрных квадрата». Инвентарный номер 11925 принадлежит версии 1915 года. Вторую музей датирует 1929 годом.",
      "The gallery lists two versions of Black Square on display. Inventory no. 11925 belongs to the 1915 version. The museum dates the other to 1929."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-petrov-vodkin-red-horse",
    "artist": "Kuzma Petrov-Vodkin",
    "artistRu": "Кузьма Петров-Водкин",
    "title": "Bathing the Red Horse",
    "titleRu": "Купание красного коня",
    "year": "1912",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "160 × 186 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "Ж-375",
      "url": "https://my.tretyakov.ru/app/masterpiece/8399",
      "provenance": [
        "В 1961 году К. К. Басевич подарила картину галерее.",
        "K. K. Basevich donated the painting to the gallery in 1961."
      ]
    },
    "show": {
      "title": "New Tretyakov Gallery. 20th-Century Art",
      "permanent": true,
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/iskusstvo-khkh-veka/",
      "city": "Moscow",
      "venueId": "msk-tretyakov-krymsky",
      "venue": "New Tretyakov Gallery",
      "titleRu": "Новая Третьяковка. Искусство ХХ века"
    },
    "note": [
      "Музей называет полотно 1912 года в начале маршрута по обновлённым залам 1–14. Номер картины в собрании — Ж-375.",
      "The museum names the 1912 painting at the beginning of its route through galleries 1–14. Its inventory number is Ж-375."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-ivanov-appearance-of-christ",
    "artist": "Alexander Ivanov",
    "artistRu": "Александр Иванов",
    "title": "The Appearance of Christ to the People (The Appearance of the Messiah)",
    "titleRu": "Явление Христа народу (Явление Мессии)",
    "year": "1837–1857",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "540 × 750 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "8016",
      "url": "https://my.tretyakov.ru/app/masterpiece/8710",
      "provenance": [
        "В 1925 году полотно поступило из Московского публичного и Румянцевского музея. В истории поступления отмечен дар Александра II.",
        "Transferred from the Moscow Public and Rumyantsev Museum in 1925. The acquisition record cites a gift from Alexander II."
      ]
    },
    "show": {
      "title": "Permanent display",
      "permanent": true,
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/shedevry-russkogo-iskusstva-xi-nachala-xx-veka/",
      "city": "Moscow",
      "venueId": "msk-tretyakov-lavrushinsky",
      "venue": "Tretyakov Gallery, Lavrushinsky Lane",
      "titleRu": "Лаврушинский переулок. Шедевры русского искусства XI – начала XX века"
    },
    "note": [
      "В путеводителе работа названа «Явление Христа народу». В описи дано и второе название, «Явление Мессии». Ширина основного полотна — 750 см.",
      "The gallery guide calls this The Appearance of Christ to the People. The catalogue adds The Appearance of the Messiah as an alternative title. The finished canvas is 750 cm wide."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-chagall-promenade",
    "artist": "Marc Chagall",
    "artistRu": "Марк Шагал",
    "title": "The Promenade",
    "titleRu": "Прогулка",
    "year": "1917",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "170 × 163.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "ЖБ-1726",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/shagal_mz_progulka_1917_zhb_1726/index.php",
      "provenance": [
        "В 1920 году картина поступила из Государственного музейного фонда отдела ИЗО Наркомпроса.",
        "The painting came from the State Museum Fund of the People’s Commissariat for Education in 1920."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Our Avant-Garde",
      "titleRu": "Наш авангард",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/postoyannaya-ekspozitsiya-nash-avangard/",
      "permanent": true
    },
    "note": [
      "На двойном портрете Шагал держит за руку летящую Беллу. Каталог датирует холст 1917 годом, подпись в экспозиции даёт более широкий интервал, 1917–1918 годы.",
      "Chagall holds the airborne Bella by the hand in this double portrait. The catalogue dates the canvas to 1917. The display caption gives the broader range 1917–18."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-filonov-proletariat",
    "artist": "Pavel Filonov",
    "artistRu": "Павел Филонов",
    "title": "Formula of the Petrograd Proletariat",
    "titleRu": "Формула петроградского пролетариата",
    "year": "1920–1921",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "154 × 117 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-9567",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/filonov_pn_formula_petrogradskogo_proletariata_19201921_zh_9567/index.php",
      "provenance": [
        "В 1977 году работа поступила от Е. Н. Глебовой.",
        "Received from E. N. Glebova in 1977."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Our Avant-Garde",
      "titleRu": "Наш авангард",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/postoyannaya-ekspozitsiya-nash-avangard/",
      "permanent": true
    },
    "note": [
      "В названии нескольких работ Филонова встречается слово «формула». В экспозиции указана именно «Формула петроградского пролетариата» с датировкой 1920–1921.",
      "Filonov used the word “formula” in several titles. The display specifically names Formula of the Petrograd Proletariat and dates it to 1920–21."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-malevich-three-women",
    "artist": "Kazimir Malevich",
    "artistRu": "Казимир Малевич",
    "title": "Three Female Figures",
    "titleRu": "Три женские фигуры",
    "year": "early 1930s",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "47 × 63.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-9471",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/malevich_k.s._tri_zhenskie_figuri._nachalo_1930-h._zh-9471/index.php",
      "provenance": [
        "Полотно из собрания Русского музея. Номер в каталоге — Ж-9471.",
        "A canvas from the Russian Museum, listed under Ж-9471."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Our Avant-Garde",
      "titleRu": "Наш авангард",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/postoyannaya-ekspozitsiya-nash-avangard/",
      "permanent": true
    },
    "note": [
      "И в каталоге, и в подписи к экспонату названы начало 1930-х годов, масло на холсте и размер 47 × 63,5 см. Точный год не указан.",
      "Both records give the early 1930s, oil on canvas and dimensions of 47 × 63.5 cm. Neither specifies a single year."
    ],
    "checked": "2026-12-15",
    "yearRu": "начало 1930-х"
  },
  {
    "id": "ru-kandinsky-improvisation-eleven",
    "artist": "Wassily Kandinsky",
    "artistRu": "Василий Кандинский",
    "title": "Improvisation 11",
    "titleRu": "Импровизация 11",
    "year": "1910",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "97.5 × 106.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Жб-1423",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kandinskiy_vv_improvizaciya_11_1910_zhb_1423/index.php",
      "provenance": [
        "Русский музей хранит картину под номером Жб-1423.",
        "The Russian Museum lists this work under Жб-1423."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Our Avant-Garde",
      "titleRu": "Наш авангард",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/postoyannaya-ekspozitsiya-nash-avangard/",
      "permanent": true
    },
    "note": [
      "В серии «Импровизации» номер отличает одно полотно от другого. У одиннадцатого совпадают также год и размеры 97,5 × 106,5 см.",
      "The number distinguishes this painting from other works in the Improvisations series. The year and dimensions of 97.5 × 106.5 cm also match."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-goncharova-laundresses",
    "artist": "Natalia Goncharova",
    "artistRu": "Наталия Гончарова",
    "title": "The Laundresses",
    "titleRu": "Прачки",
    "year": "1911",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "102 × 146 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "ЖБ-1321",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/goncharova_ns_prachki_1911_zb1321/index.php",
      "provenance": [
        "Музейная запись ЖБ-1321 относится к собранию Русского музея.",
        "The Russian Museum records the canvas under ЖБ-1321."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Our Avant-Garde",
      "titleRu": "Наш авангард",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/postoyannaya-ekspozitsiya-nash-avangard/",
      "permanent": true
    },
    "note": [
      "В списке произведений «Нашего авангарда» «Прачки» Гончаровой датированы 1911 годом. Там же приведены точные размеры холста, 102 × 146 см.",
      "The display list identifies Goncharova’s Laundresses by its date, 1911, and by the exact dimensions of the canvas, 102 × 146 cm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-mashkov-pheasants",
    "artist": "Ilya Mashkov",
    "artistRu": "Илья Машков",
    "title": "Lady with Pheasants",
    "titleRu": "Дама с фазанами",
    "year": "1911",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "177 × 133 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Жб-1240",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/mashkov_i._i._dama_s_fazanami._1911._zhb-1240/index.php",
      "provenance": [
        "Картина находится в собрании Русского музея под номером Жб-1240.",
        "The painting belongs to the Russian Museum, inventory number Жб-1240."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Our Avant-Garde",
      "titleRu": "Наш авангард",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/postoyannaya-ekspozitsiya-nash-avangard/",
      "permanent": true
    },
    "note": [
      "Музей обращает внимание на платье с крупными розами. В списке экспозиции этот портрет можно узнать по названию и размеру 177 × 133 см.",
      "The catalogue draws attention to the large roses on the dress. The display list identifies the portrait by its title and dimensions of 177 × 133 cm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-larionov-barber",
    "artist": "Mikhail Larionov",
    "artistRu": "Михаил Ларионов",
    "title": "The Barber",
    "titleRu": "Парикмахер",
    "year": "1907",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "77.5 × 59.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "ЖБ-1366",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zhb_1366/index.php",
      "provenance": [
        "В 1920 году полотно поступило из Отдела изобразительных искусств Наркомпроса в Москве.",
        "Received in 1920 from the Fine Arts Department of the People’s Commissariat for Education in Moscow."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Our Avant-Garde",
      "titleRu": "Наш авангард",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/postoyannaya-ekspozitsiya-nash-avangard/",
      "permanent": true
    },
    "note": [
      "Список экспозиции и карточка музея дают одно название и один год, 1907. Это вертикальный холст высотой 77,5 см.",
      "The display and catalogue agree on the title and date of 1907. The painting is a vertical canvas 77.5 cm high."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-grigoriev-meyerhold",
    "artist": "Boris Grigoriev",
    "artistRu": "Борис Григорьев",
    "title": "Portrait of Vsevolod Meyerhold",
    "titleRu": "Портрет В. Э. Мейерхольда",
    "year": "1916",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "247 × 168 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-5823",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_5823/index.php",
      "provenance": [
        "Музей получил портрет в 1920 году из собрания А. А. Коровина.",
        "The portrait entered the museum in 1920 from the collection of A. A. Korovin."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Our Avant-Garde",
      "titleRu": "Наш авангард",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/postoyannaya-ekspozitsiya-nash-avangard/",
      "permanent": true
    },
    "note": [
      "В описании портрета режиссёра музей выделяет мотивы маски и двойника. Название, дата и техника совпадают с подписью в экспозиции.",
      "The museum points to the motifs of the mask and the double in this portrait of the theatre director. The title, date and medium match the display caption."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-konchalovsky-family",
    "artist": "Pyotr Konchalovsky",
    "artistRu": "Пётр Кончаловский",
    "title": "Family Portrait",
    "titleRu": "Семейный портрет",
    "year": "1911",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "179 × 239 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-10121",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/konchalovskiy_pp__semeyniy_portret_1911/index.php",
      "provenance": [
        "В 1980 году портрет поступил от сына художника М. П. Кончаловского.",
        "Received in 1980 from the artist’s son, Mikhail Konchalovsky."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Our Avant-Garde",
      "titleRu": "Наш авангард",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/postoyannaya-ekspozitsiya-nash-avangard/",
      "permanent": true
    },
    "note": [
      "Выставочная подпись добавляет к названию слова «на фоне китайского панно». В каталоге приведён рассказ художника о китайской картине на заднем плане.",
      "The display adds “against a Chinese panel” to the title. The catalogue quotes the artist describing the Chinese painting in the background."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-repin-barge-haulers",
    "artist": "Ilya Repin",
    "artistRu": "Илья Репин",
    "title": "Barge Haulers on the Volga",
    "titleRu": "Бурлаки на Волге",
    "year": "1870–1873",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "132 × 283 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4056",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_4056/index.php",
      "provenance": [
        "Поступили в 1918 году из бывшего дворца великого князя Владимира Александровича в Петрограде.",
        "Received in 1918 from the former palace of Grand Duke Vladimir Alexandrovich in Petrograd."
      ],
      "extraUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._burlaki_na_volge._1870._zh-7928/index.php"
    },
    "show": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "venue": "State Russian Museum, Mikhailovsky Palace",
      "city": "Saint Petersburg",
      "title": "Russian Art of the Second Half of the 19th Century",
      "titleRu": "Русское искусство второй половины XIX века",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/russian-art-of-second-half-of-xix-century/",
      "permanent": true
    },
    "note": [
      "В музейном каталоге есть и одноимённый эскиз 1870 года. Большая картина размером 132 × 283 см датирована 1870–1873 годами.",
      "The collection also includes a sketch with the same title from 1870. The large painting measures 132 × 283 cm and dates from 1870–73."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-repin-cossacks",
    "artist": "Ilya Repin",
    "artistRu": "Илья Репин",
    "title": "Zaporozhian Cossacks",
    "titleRu": "Запорожцы",
    "year": "1880–1891",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "203 × 358 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4005",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_4005/index.php",
      "provenance": [
        "Картина поступила из Эрмитажа в 1897 году.",
        "The painting came from the Hermitage in 1897."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "venue": "State Russian Museum, Mikhailovsky Palace",
      "city": "Saint Petersburg",
      "title": "Russian Art of the Second Half of the 19th Century",
      "titleRu": "Русское искусство второй половины XIX века",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/russian-art-of-second-half-of-xix-century/",
      "permanent": true
    },
    "note": [
      "В описании постоянной экспозиции заглавие развёрнуто в «Запорожцы пишут письмо турецкому султану». В каталоге этот сюжет указан под коротким названием «Запорожцы».",
      "The display calls the work Zaporozhian Cossacks Writing a Letter to the Turkish Sultan. The catalogue uses the shorter title Zaporozhian Cossacks."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kuindzhi-moonlit-night",
    "artist": "Arkhip Kuindzhi",
    "artistRu": "Архип Куинджи",
    "title": "Moonlit Night on the Dnieper",
    "titleRu": "Лунная ночь на Днепре",
    "year": "1880",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "105 × 144 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4191",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kuindzhi_ai_lunnaya_noch_na_dnepre_1880_zh_4191/index.php",
      "provenance": [
        "Картина из собрания Мраморного дворца поступила в музей в 1928 году.",
        "The painting entered the museum in 1928 from the Marble Palace collection."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "venue": "State Russian Museum, Mikhailovsky Palace",
      "city": "Saint Petersburg",
      "title": "Russian Art of the Second Half of the 19th Century",
      "titleRu": "Русское искусство второй половины XIX века",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/russian-art-of-second-half-of-xix-century/",
      "permanent": true
    },
    "note": [
      "Перечень постоянной экспозиции называет реку в заглавии. В каталоге под этим названием значится холст Куинджи 1880 года из Мраморного дворца.",
      "The permanent display list gives the name of the river in the title. The catalogue identifies Kuindzhi’s 1880 canvas from the Marble Palace under that title."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-ge-last-supper",
    "artist": "Nikolai Ge",
    "artistRu": "Николай Ге",
    "title": "The Last Supper",
    "titleRu": "Тайная вечеря",
    "year": "1863",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "283 × 382 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4141",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_4141/index.php",
      "provenance": [
        "В 1897 году картина поступила из Академии художеств.",
        "Received from the Academy of Arts in 1897."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "venue": "State Russian Museum, Mikhailovsky Palace",
      "city": "Saint Petersburg",
      "title": "Russian Art of the Second Half of the 19th Century",
      "titleRu": "Русское искусство второй половины XIX века",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/russian-art-of-second-half-of-xix-century/",
      "permanent": true
    },
    "note": [
      "В каталоге отдельно упомянуты этюды голов апостолов. В перечне постоянной экспозиции указана «Тайная вечеря» Ге, большая композиция 1863 года.",
      "The catalogue discusses studies of the apostles’ heads separately. The permanent display list names Ge’s Last Supper, the large composition of 1863."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-surikov-snow-fortress",
    "artist": "Vasily Surikov",
    "artistRu": "Василий Суриков",
    "title": "The Capture of the Snow Fortress",
    "titleRu": "Взятие снежного городка",
    "year": "1891",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "156 × 282 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4235",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_4235/index.php",
      "provenance": [
        "Полотно поступило от В. В. фон Мекка в 1908 году.",
        "Received from V. V. von Meck in 1908."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "venue": "State Russian Museum, Mikhailovsky Palace",
      "city": "Saint Petersburg",
      "title": "Russian Art of the Second Half of the 19th Century",
      "titleRu": "Русское искусство второй половины XIX века",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/russian-art-of-second-half-of-xix-century/",
      "permanent": true
    },
    "note": [
      "Сюжет картины связан с сибирской масленичной игрой. В описании залов работа названа среди четырёх картин Сурикова.",
      "The subject comes from a Siberian Shrovetide game. The gallery text names this work alongside three other paintings by Surikov."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-surikov-alps",
    "artist": "Vasily Surikov",
    "artistRu": "Василий Суриков",
    "title": "Suvorov Crossing the Alps in 1799",
    "titleRu": "Переход Суворова через Альпы в 1799 году",
    "year": "1899",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "495 × 373 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4242",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_4242/index.php",
      "provenance": [
        "Поступила от Сурикова в 1899 году.",
        "The museum received the painting from Surikov in 1899."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "venue": "State Russian Museum, Mikhailovsky Palace",
      "city": "Saint Petersburg",
      "title": "Russian Art of the Second Half of the 19th Century",
      "titleRu": "Русское искусство второй половины XIX века",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/russian-art-of-second-half-of-xix-century/",
      "permanent": true
    },
    "note": [
      "В названии указан год события, 1799. Само полотно художник написал сто лет спустя, в 1899 году.",
      "The date in the title, 1799, refers to the crossing. Surikov painted the canvas a century later, in 1899."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-myasoyedov-mowers",
    "artist": "Grigory Myasoyedov",
    "artistRu": "Григорий Мясоедов",
    "title": "Harvest Time (The Mowers)",
    "titleRu": "Страдная пора (Косцы)",
    "year": "1887",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "179 × 275 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-6899",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_6899/index.php",
      "provenance": [
        "Поступила в 1959 году из Центрального хранилища музейных фондов.",
        "Received from the Central Repository of Museum Collections in 1959."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "venue": "State Russian Museum, Mikhailovsky Palace",
      "city": "Saint Petersburg",
      "title": "Russian Art of the Second Half of the 19th Century",
      "titleRu": "Русское искусство второй половины XIX века",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/russian-art-of-second-half-of-xix-century/",
      "permanent": true
    },
    "note": [
      "В перечне постоянной экспозиции указано короткое название «Косцы». В карточке полотна 1887 года оно стоит в скобках после слов «Страдная пора».",
      "The display uses the short title The Mowers. The catalogue entry for the 1887 painting gives it in brackets after Harvest Time."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-dvornikov-sea",
    "artist": "Tit Dvornikov",
    "artistRu": "Тит Дворников",
    "title": "By the Sea",
    "titleRu": "У моря",
    "year": "1912",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "size": "61 × 50 cm",
    "collection": {
      "venueId": "msk-russian-impressionism",
      "url": "https://www.rusimp.su/paints/u-morya-1912-god",
      "provenance": [
        "Собрание Музея русского импрессионизма.",
        "Collection of the Museum of Russian Impressionism."
      ],
      "extraUrl": "https://web.archive.org/web/20240416131215/https://www.rusimp.su/ru/collection/object/8"
    },
    "show": {
      "title": "Permanent display",
      "venue": "Museum of Russian Impressionism",
      "venueId": "msk-russian-impressionism",
      "city": "Moscow",
      "permanent": true,
      "url": "https://www.rusimp.su/permanent-exhibition",
      "extraUrl": "https://www.rusimp.su/paints/u-morya-1912-god",
      "titleRu": "Постоянная экспозиция"
    },
    "note": [
      "В голубых и песочных тонах морского пейзажа выделяется оранжевый мазок. Им Дворников обозначил пояс на платье одной из девушек.",
      "A single orange stroke stands out against the blues and sandy tones of the shore. Dvornikov used it for the belt of one woman’s dress."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-zhukovsky-autumn",
    "artist": "Stanislav Zhukovsky",
    "artistRu": "Станислав Жуковский",
    "title": "Autumn Forest",
    "titleRu": "Осенний лес",
    "year": "1911",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "size": "63 × 90 cm",
    "collection": {
      "venueId": "msk-russian-impressionism",
      "url": "https://www.rusimp.su/paints/osenniy-les-1911",
      "provenance": [
        "Собрание Музея русского импрессионизма.",
        "Collection of the Museum of Russian Impressionism."
      ],
      "extraUrl": "https://web.archive.org/web/20240416150551/https://www.rusimp.su/ru/collection/object/15"
    },
    "show": {
      "title": "Permanent display",
      "venue": "Museum of Russian Impressionism",
      "venueId": "msk-russian-impressionism",
      "city": "Moscow",
      "permanent": true,
      "url": "https://www.rusimp.su/permanent-exhibition",
      "extraUrl": "https://www.rusimp.su/paints/osenniy-les-1911",
      "titleRu": "Постоянная экспозиция"
    },
    "note": [
      "Жуковский часто работал на пленэре в Тверской губернии. Музей предполагает, что там написан и «Осенний лес», но точное место неизвестно.",
      "Zhukovsky often painted outdoors in Tver province. The museum suggests he may have painted Autumn Forest there. The exact location is unknown."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-tarkhov-room",
    "artist": "Nikolai Tarkhov",
    "artistRu": "Николай Тархов",
    "title": "Mother’s Room in the Morning",
    "titleRu": "Мамина комната утром",
    "year": "1910s",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "size": "100.4 × 139.7 cm",
    "collection": {
      "venueId": "msk-russian-impressionism",
      "url": "https://www.rusimp.su/paints/mamina-komnata-utrom-1910-g",
      "provenance": [
        "Собрание Музея русского импрессионизма.",
        "Collection of the Museum of Russian Impressionism."
      ],
      "extraUrl": "https://web.archive.org/web/20240416143524/https://www.rusimp.su/ru/collection/object/60"
    },
    "show": {
      "title": "Permanent display",
      "venue": "Museum of Russian Impressionism",
      "venueId": "msk-russian-impressionism",
      "city": "Moscow",
      "permanent": true,
      "url": "https://www.rusimp.su/permanent-exhibition",
      "extraUrl": "https://www.rusimp.su/paints/mamina-komnata-utrom-1910-g",
      "titleRu": "Постоянная экспозиция"
    },
    "note": [
      "В комнате изображены жена художника и двое их детей. Музей датирует полотно десятилетием, без точного года.",
      "Tarkhov painted his wife and their two children in this interior. The museum dates the canvas to the 1910s without giving a specific year."
    ],
    "checked": "2026-12-15",
    "yearRu": "1910-е"
  },
  {
    "id": "ru-shemyakin-hyacinths",
    "artist": "Mikhail Fyodorovich Shemyakin",
    "artistRu": "Михаил Шемякин",
    "title": "Hyacinths at Night",
    "titleRu": "Гиацинты ночью",
    "year": "1912",
    "medium": [
      "картон, масло",
      "oil on cardboard"
    ],
    "size": "93.5 × 71 cm",
    "collection": {
      "venueId": "msk-russian-impressionism",
      "url": "https://www.rusimp.su/paints/giacinty-nochyu-1912-g",
      "provenance": [
        "Собрание Музея русского импрессионизма.",
        "Collection of the Museum of Russian Impressionism."
      ],
      "extraUrl": "https://web.archive.org/web/20240418115021/https://rusimp.su/ru/collection/object/218"
    },
    "show": {
      "title": "Permanent display",
      "venue": "Museum of Russian Impressionism",
      "venueId": "msk-russian-impressionism",
      "city": "Moscow",
      "permanent": true,
      "url": "https://www.rusimp.su/permanent-exhibition",
      "extraUrl": "https://www.rusimp.su/paints/giacinty-nochyu-1912-g",
      "titleRu": "Постоянная экспозиция"
    },
    "note": [
      "Михаил Фёдорович Шемякин возвращался к гиацинтам при разном освещении. Ночной вариант 1912 года написан на картоне.",
      "Shemyakin returned to hyacinths in different lighting conditions. He painted this night scene on cardboard in 1912."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-serov-window",
    "artist": "Valentin Serov",
    "artistRu": "Валентин Серов",
    "title": "Window",
    "titleRu": "Окно",
    "year": "1886",
    "medium": [
      "холст на картоне, масло",
      "oil on canvas laid on cardboard"
    ],
    "size": "30.5 × 29.7 cm",
    "collection": {
      "venueId": "msk-russian-impressionism",
      "url": "https://www.rusimp.su/paints/okno-1886",
      "provenance": [
        "Собрание Музея русского импрессионизма.",
        "Collection of the Museum of Russian Impressionism."
      ],
      "extraUrl": "https://web.archive.org/web/20240519175831/https://rusimp.su/ru/collection/object/40"
    },
    "show": {
      "title": "Permanent display",
      "venue": "Museum of Russian Impressionism",
      "venueId": "msk-russian-impressionism",
      "city": "Moscow",
      "permanent": true,
      "url": "https://www.rusimp.su/permanent-exhibition",
      "extraUrl": "https://www.rusimp.su/paints/okno-1886",
      "titleRu": "Постоянная экспозиция"
    },
    "note": [
      "«Окно» — этюд к картине «У окна», на которой Серов изобразил Ольгу Трубникову. Музей показывает небольшой этюд 1886 года.",
      "Window is a study for At the Window, Serov’s portrait of Olga Trubnikova. The museum displays the small study from 1886."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-korovin-park",
    "artist": "Konstantin Korovin",
    "artistRu": "Константин Коровин",
    "title": "In the Park",
    "titleRu": "В парке",
    "year": "1880",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "size": "35 × 27.5 cm",
    "collection": {
      "venueId": "msk-russian-impressionism",
      "url": "https://www.rusimp.su/paints/v-parke-1880",
      "provenance": [
        "Собрание Музея русского импрессионизма.",
        "Collection of the Museum of Russian Impressionism."
      ],
      "extraUrl": "https://web.archive.org/web/20240416143017/https://www.rusimp.su/ru/collection/object/20"
    },
    "show": {
      "title": "Permanent display",
      "venue": "Museum of Russian Impressionism",
      "venueId": "msk-russian-impressionism",
      "city": "Moscow",
      "permanent": true,
      "url": "https://www.rusimp.su/permanent-exhibition",
      "extraUrl": "https://www.rusimp.su/paints/v-parke-1880",
      "titleRu": "Постоянная экспозиция"
    },
    "note": [
      "Коровин написал этот этюд в студенческие годы. В собрании есть и другая работа «В парке» — картина Николая Григорьева 1936 года.",
      "Korovin painted this work as a student. The museum also owns a painting titled In the Park by Nikolai Grigoryev, dated 1936."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-bogdanov-belsky-summer",
    "artist": "Nikolai Bogdanov-Belsky",
    "artistRu": "Николай Богданов-Бельский",
    "title": "Summer",
    "titleRu": "Лето",
    "year": "1911",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "size": "165.2 × 117.2 cm",
    "collection": {
      "venueId": "msk-russian-impressionism",
      "url": "https://www.rusimp.su/paints/bogdanov-belsky-leto",
      "provenance": [
        "Собрание Музея русского импрессионизма.",
        "Collection of the Museum of Russian Impressionism."
      ],
      "extraUrl": "https://web.archive.org/web/20240222142842/https://rusimp.su/ru/collection/object/23"
    },
    "show": {
      "title": "Permanent display",
      "venue": "Museum of Russian Impressionism",
      "venueId": "msk-russian-impressionism",
      "city": "Moscow",
      "permanent": true,
      "url": "https://www.rusimp.su/permanent-exhibition",
      "extraUrl": "https://www.rusimp.su/paints/bogdanov-belsky-leto",
      "titleRu": "Постоянная экспозиция"
    },
    "note": [
      "У окна сидит кошка, в комнате стоят букеты васильков, а за окном видна читающая девушка. Эти детали помогают узнать «Лето» 1911 года.",
      "A cat on the windowsill, cornflowers indoors and a young woman reading in the garden help identify this Summer from 1911."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-baranov-rossine-path",
    "artist": "Vladimir Baranov-Rossiné",
    "artistRu": "Владимир Баранов-Россине",
    "title": "Garden Path",
    "titleRu": "Дорожка в саду",
    "year": "1907",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "size": "99 × 101 cm",
    "collection": {
      "venueId": "msk-russian-impressionism",
      "url": "https://www.rusimp.su/paints/dorozhka-v-sadu-1907-g",
      "provenance": [
        "Собрание Музея русского импрессионизма.",
        "Collection of the Museum of Russian Impressionism."
      ],
      "extraUrl": "https://web.archive.org/web/20240416134232/https://www.rusimp.su/ru/collection/object/3"
    },
    "show": {
      "title": "Permanent display",
      "venue": "Museum of Russian Impressionism",
      "venueId": "msk-russian-impressionism",
      "city": "Moscow",
      "permanent": true,
      "url": "https://www.rusimp.su/permanent-exhibition",
      "extraUrl": "https://www.rusimp.su/paints/dorozhka-v-sadu-1907-g",
      "titleRu": "Постоянная экспозиция"
    },
    "note": [
      "На почти квадратном холсте Баранов-Россине положил краску отдельными мазками. Вблизи они напоминают мозаику, издали складываются в садовый пейзаж.",
      "Baranov-Rossiné covered this nearly square canvas in separate strokes. Up close they resemble a mosaic. From a distance the garden comes into view."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-monet-luncheon-pushkin",
    "artist": "Claude Monet",
    "artistRu": "Клод Моне",
    "title": "Luncheon on the Grass",
    "titleRu": "Завтрак на траве",
    "year": "1866",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "130 × 181 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3307",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78221",
      "provenance": [
        "Из собрания Сергея Щукина. В ГМИИ с 1948 года.",
        "From Sergei Shchukin’s collection. At the Pushkin Museum since 1948."
      ],
      "extraUrl": "https://pushkinmuseum.art/data/publications/2019/schukin_monet/index.php?lang=ru"
    },
    "show": {
      "venueId": "msk-pushkin-gallery",
      "from": "2026-12-22",
      "to": "2027-03-28",
      "url": "https://pushkinmuseum.art/events/archive/2026/exhibitions/art_about_food/index.php?lang=ru",
      "title": "Food in Art",
      "venue": "Pushkin State Museum of Fine Arts · Gallery of Modern Art",
      "city": "Moscow",
      "titleRu": "Искусство про еду"
    },
    "note": [
      "В подписи к экспонату на странице «Искусства про еду» указаны имя Моне, 1866 год и ГМИИ. Холст можно будет увидеть в разделе «Пикник».",
      "The caption for Food in Art identifies Monet, the year 1866 and the Pushkin Museum. The organisers place the painting in the section on picnics."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vangogh-seascape-saintes-maries",
    "artist": "Vincent van Gogh",
    "artistRu": "Винсент ван Гог",
    "title": "Seascape at Saintes-Maries",
    "titleRu": "Море в Сент-Мари",
    "year": "1888",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "44.5 × 54.5 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3438",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78769",
      "provenance": [
        "Собрание Михаила Морозова, 1901 год. В ГМИИ с 1948 года.",
        "Mikhail Morozov collection, 1901. At the Pushkin Museum since 1948."
      ],
      "extraUrl": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=43"
    },
    "show": {
      "venueId": "paris-fondation-louis-vuitton",
      "from": "2021-09-22",
      "to": "2022-04-03",
      "url": "https://www.fondationlouisvuitton.fr/en/events/icones-de-lart-moderne-la-collection-morozov",
      "title": "The Morozov Collection. Icons of Modern Art",
      "venue": "Fondation Louis Vuitton",
      "city": "Paris",
      "extraUrl": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=43",
      "titleRu": "Коллекция Морозовых. Иконы современного искусства"
    },
    "note": [
      "Фонд указывает ГМИИ в подписи к морскому пейзажу. На странице 43 парижского досье совпадают 1888 год, техника и размеры. ГМИИ уточняет месяц создания — июнь.",
      "The foundation credits the Pushkin Museum. Page 43 of the Paris press kit confirms the year, medium and dimensions. The museum dates the painting to June 1888."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vangogh-prison-courtyard",
    "artist": "Vincent van Gogh",
    "artistRu": "Винсент ван Гог",
    "title": "The Prison Courtyard",
    "titleRu": "Прогулка заключенных",
    "year": "1890",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "80 × 64 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3373",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78772",
      "provenance": [
        "Собрание Ивана Морозова, 23 октября 1909 года. В ГМИИ с 1948 года.",
        "Ivan Morozov collection, 23 October 1909. At the Pushkin Museum since 1948."
      ],
      "extraUrl": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=53"
    },
    "show": {
      "venueId": "paris-fondation-louis-vuitton",
      "from": "2021-09-22",
      "to": "2022-04-03",
      "url": "https://www.fondationlouisvuitton.fr/en/events/icones-de-lart-moderne-la-collection-morozov",
      "title": "The Morozov Collection. Icons of Modern Art",
      "venue": "Fondation Louis Vuitton",
      "city": "Paris",
      "extraUrl": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=53",
      "titleRu": "Коллекция Морозовых. Иконы современного искусства"
    },
    "note": [
      "В Париже картине посвятили зал 10. В досье выставки она проходит под названием The Prison Courtyard. Совпадают 1890 год, техника и размеры 80 × 64 см.",
      "Room 10 in Paris was devoted to this painting. The exhibition’s entry for The Prison Courtyard matches the year 1890, the medium and the dimensions of 80 × 64 cm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-gauguin-cafe-arles",
    "artist": "Paul Gauguin",
    "artistRu": "Поль Гоген",
    "title": "Café at Arles",
    "titleRu": "Кафе в Арле",
    "year": "1888",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "72 × 92 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3367",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78105",
      "provenance": [
        "Собрание Ивана Морозова, 10 октября 1908 года. В ГМИИ с 1948 года.",
        "Ivan Morozov collection, 10 October 1908. At the Pushkin Museum since 1948."
      ],
      "extraUrl": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=40"
    },
    "show": {
      "venueId": "paris-fondation-louis-vuitton",
      "from": "2021-09-22",
      "to": "2022-04-03",
      "url": "https://www.fondationlouisvuitton.fr/en/events/icones-de-lart-moderne-la-collection-morozov",
      "title": "The Morozov Collection. Icons of Modern Art",
      "venue": "Fondation Louis Vuitton",
      "city": "Paris",
      "extraUrl": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=40",
      "titleRu": "Коллекция Морозовых. Иконы современного искусства"
    },
    "note": [
      "На странице 40 парижского досье указан холст Гогена из ГМИИ. В записи Café at Arles совпадают год и размеры. Авторство особенно важно для арльских сцен, которые писал и Ван Гог.",
      "Page 40 of the Paris press kit credits Gauguin and the Pushkin Museum. The date and dimensions of Café at Arles match. Van Gogh also painted café scenes in Arles."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-derain-drying-sails",
    "artist": "André Derain",
    "artistRu": "Андре Дерен",
    "title": "Drying the Sails",
    "titleRu": "Просушка парусов",
    "year": "1905",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "82 × 101 cm",
    "collection": {
      "venueId": "msk-pushkin-gallery",
      "inventory": "Ж-3377",
      "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78127",
      "provenance": [
        "Собрание Ивана Морозова, 5 октября 1907 года. В ГМИИ с 1948 года.",
        "Ivan Morozov collection, 5 October 1907. At the Pushkin Museum since 1948."
      ],
      "extraUrl": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=43"
    },
    "show": {
      "venueId": "paris-fondation-louis-vuitton",
      "from": "2021-09-22",
      "to": "2022-04-03",
      "url": "https://www.fondationlouisvuitton.fr/en/events/icones-de-lart-moderne-la-collection-morozov",
      "title": "The Morozov Collection. Icons of Modern Art",
      "venue": "Fondation Louis Vuitton",
      "city": "Paris",
      "extraUrl": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=43",
      "titleRu": "Коллекция Морозовых. Иконы современного искусства"
    },
    "note": [
      "В досье фонда указано, что Дерен написал «Просушку парусов» в Коллиуре. В подписи на странице 43 названы ГМИИ, 1905 год и размер 82 × 101 см.",
      "The foundation locates Drying the Sails in Collioure. The caption on page 43 names the Pushkin Museum, the year 1905 and the dimensions of 82 × 101 cm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-matisse-dance",
    "artist": "Henri Matisse",
    "artistRu": "Анри Матисс",
    "title": "Dance",
    "titleRu": "Танец",
    "year": "1910",
    "size": "258 × 390 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "9673",
      "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/dance/index.php",
      "provenance": [
        "Из собрания Сергея Щукина. В Эрмитаже с 1948 года.",
        "From the collection of Sergei Shchukin. In the Hermitage since 1948."
      ]
    },
    "show": {
      "title": "Shchukin. Biography of a Collection",
      "city": "Moscow",
      "venueId": "msk-pushkin-museum",
      "venue": "Pushkin State Museum of Fine Arts · Main Building",
      "from": "2019-06-19",
      "to": "2019-09-15",
      "url": "https://pushkinmuseum.art/events/archive/2019/exhibitions/shchukin/index.php",
      "titleRu": "Щукин. Биография коллекции"
    },
    "note": [
      "Щукин заказал панно для лестницы своего особняка. В 2019 году Пушкинский музей отвёл «Танцу» Белый зал.",
      "Shchukin commissioned the panel for the staircase of his mansion. In 2019 the Pushkin Museum dedicated its White Hall to Dance."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-monet-montgeron-pond",
    "artist": "Claude Monet",
    "artistRu": "Клод Моне",
    "title": "Pond at Montgeron",
    "titleRu": "Берег пруда в Монжероне",
    "year": "1876",
    "size": "174 × 194 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "6562",
      "url": "https://www.newestmuseum.ru/data/authors/m/monet_claude/shore_of_the_pond_in_montgeron.php",
      "provenance": [
        "Из собрания Ивана Морозова.",
        "From the collection of Ivan Morozov."
      ]
    },
    "show": {
      "title": "The Morozov Collection. Icons of Modern Art",
      "city": "Paris",
      "venueId": "paris-fondation-louis-vuitton",
      "venue": "Fondation Louis Vuitton",
      "from": "2021-09-22",
      "to": "2022-04-03",
      "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=38",
      "extraUrl": "https://presse.fondationlouisvuitton.fr/frequentation-morozov-2022/",
      "titleRu": "Коллекция Морозовых. Иконы современного искусства"
    },
    "note": [
      "ГМНЗИ указывает высоту 174 см, парижский каталог — 175 см. Сюжет, ширина и собрание совпадают. Иван Морозов купил «Пруд» в 1908 году.",
      "The collection records a height of 174 cm and the Paris catalogue gives 175 cm. The subject, width and collector agree. Morozov bought the pond scene in 1908."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-monet-montgeron-garden",
    "artist": "Claude Monet",
    "artistRu": "Клод Моне",
    "title": "Corner of the Garden at Montgeron",
    "titleRu": "Уголок сада в Монжероне",
    "year": "1876",
    "size": "175 × 194 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "9152",
      "url": "https://www.newestmuseum.ru/data/authors/m/monet_claude/corner_of_the_garden_in_montgeron.php",
      "provenance": [
        "Из собрания Ивана Морозова.",
        "From the collection of Ivan Morozov."
      ]
    },
    "show": {
      "title": "The Morozov Collection. Icons of Modern Art",
      "city": "Paris",
      "venueId": "paris-fondation-louis-vuitton",
      "venue": "Fondation Louis Vuitton",
      "from": "2021-09-22",
      "to": "2022-04-03",
      "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=37",
      "extraUrl": "https://presse.fondationlouisvuitton.fr/frequentation-morozov-2022/",
      "titleRu": "Коллекция Морозовых. Иконы современного искусства"
    },
    "note": [
      "В каталоге выставки указана дата покупки «Уголка сада» Иваном Морозовым — 14 мая 1907 года. Вид пруда появился в его собрании годом позже.",
      "The exhibition catalogue dates Morozov’s acquisition of the garden scene to 14 May 1907. He bought the pond view the following year."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-renoir-jeanne-samary-full",
    "artist": "Pierre-Auguste Renoir",
    "artistRu": "Пьер Огюст Ренуар",
    "title": "Portrait of the Actress Jeanne Samary (Full Length)",
    "titleRu": "Портрет актрисы Жанны Самари (в рост)",
    "year": "1878",
    "size": "173 × 103 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "9003",
      "url": "https://www.newestmuseum.ru/data/authors/r/renoir_pierre_auguste/portrait_of_actress_jeanne_samari/index.php",
      "provenance": [
        "Михаил Морозов купил портрет в галерее Бернхейм-Жен в 1902 году. В Эрмитаже с 1948 года.",
        "Mikhail Morozov bought this portrait from Bernheim-Jeune in 1902. It entered the Hermitage in 1948."
      ]
    },
    "show": {
      "title": "The Morozov Collection. Icons of Modern Art",
      "city": "Paris",
      "venueId": "paris-fondation-louis-vuitton",
      "venue": "Fondation Louis Vuitton",
      "from": "2021-09-22",
      "to": "2022-04-03",
      "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=34",
      "extraUrl": "https://presse.fondationlouisvuitton.fr/frequentation-morozov-2022/",
      "titleRu": "Коллекция Морозовых. Иконы современного искусства"
    },
    "note": [
      "Фонд показывает два портрета. На эрмитажном стоит «Renoir 78». В Париже указано 174 × 101,5 см, в ГМНЗИ — 173 × 103 см. Меньший портрет 1877 года хранится в ГМИИ.",
      "The Paris guide lists two portraits. The Hermitage canvas is signed “Renoir 78” and measures 174 × 101.5 cm in the Paris guide, 173 × 103 cm in the collection record. The smaller 1877 portrait belongs to the Pushkin Museum."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-gauguin-woman-fruit",
    "artist": "Paul Gauguin",
    "artistRu": "Поль Гоген",
    "title": "Woman Holding a Fruit (Eu haere ia oe)",
    "titleRu": "Женщина, держащая плод (Eu haere ia oe)",
    "year": "1893",
    "size": "92.5 × 73.5 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "9120",
      "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/eu_haere_ia_oe/index.php",
      "provenance": [
        "Из собрания Ивана Морозова.",
        "From the collection of Ivan Morozov."
      ]
    },
    "show": {
      "title": "The Morozov Collection. Icons of Modern Art",
      "city": "Paris",
      "venueId": "paris-fondation-louis-vuitton",
      "venue": "Fondation Louis Vuitton",
      "from": "2021-09-22",
      "to": "2022-04-03",
      "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=40",
      "extraUrl": "https://presse.fondationlouisvuitton.fr/frequentation-morozov-2022/",
      "titleRu": "Коллекция Морозовых. Иконы современного искусства"
    },
    "note": [
      "Парижский каталог приводит второе название картины — «Куда ты идёшь?». Фонд указывает дату покупки — 29 апреля 1908 года.",
      "The Paris catalogue adds the question “Where Are You Going?” to the title and dates the purchase to 29 April 1908."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-gauguin-nave-nave-moe",
    "artist": "Paul Gauguin",
    "artistRu": "Поль Гоген",
    "title": "The Miraculous Spring (Nave nave moe)",
    "titleRu": "Чудесный источник (Nave nave moe)",
    "year": "1894",
    "size": "74 × 100 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "6510",
      "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/nave_nave_moe/index.php",
      "provenance": [
        "По данным ГМНЗИ, 18 февраля 1895 года Эмиль Шуффенекер купил лот 23 в парижском Hôtel Drouot за 340 франков. Позже картина вошла в собрание Ивана Морозова, в 1931 году — в Эрмитаж.",
        "The museum records Émile Schuffenecker’s purchase of lot 23 for 340 francs at the Hôtel Drouot, Paris, on 18 February 1895. The painting later belonged to Ivan Morozov and entered the Hermitage in 1931."
      ],
      "historicSale": {
        "city": "Paris",
        "label": [
          "Отель Друо",
          "Hôtel Drouot"
        ],
        "lot": "23",
        "date": "1895-02-18",
        "url": "https://archive.org/download/frick-31072002502393/31072002502393.pdf#page=9"
      }
    },
    "show": {
      "title": "Brother Ivan. The Collections of Mikhail and Ivan Morozov",
      "city": "Moscow",
      "venueId": "msk-pushkin-museum",
      "venue": "Pushkin State Museum of Fine Arts · Main Building",
      "from": "2022-06-28",
      "to": "2022-10-30",
      "url": "https://morozov.pushkinmuseum.art/",
      "extraUrl": "https://pushkinmuseum.art/events/archive/2022/exhibitions/morozov/index.php",
      "titleRu": "Брат Иван. Коллекции Михаила и Ивана Морозовых"
    },
    "note": [
      "На странице 9 каталога торгов под № 23 стоит «Nave Nave Moe». Цену приводит музейная хроника. О комиссии сведений нет.",
      "The sale catalogue lists “Nave Nave Moe” as no. 23 on page 9. The museum chronology gives the price. Neither source specifies a buyer’s premium."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-cezanne-blue-landscape",
    "artist": "Paul Cézanne",
    "artistRu": "Поль Сезанн",
    "title": "Blue Landscape",
    "titleRu": "Голубой пейзаж",
    "year": "c. 1904–1906",
    "size": "101.5 × 82.5 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "8993",
      "url": "https://www.newestmuseum.ru/data/authors/s/cezanne_paul/blue_landscape.php",
      "provenance": [
        "Из собрания Ивана Морозова. В Эрмитаже с 1948 года.",
        "From the collection of Ivan Morozov. In the Hermitage since 1948."
      ]
    },
    "show": {
      "title": "Brother Ivan. The Collections of Mikhail and Ivan Morozov",
      "city": "Moscow",
      "venueId": "msk-pushkin-museum",
      "venue": "Pushkin State Museum of Fine Arts · Main Building",
      "from": "2022-06-28",
      "to": "2022-10-30",
      "url": "https://morozov.pushkinmuseum.art/",
      "extraUrl": "https://pushkinmuseum.art/events/archive/2022/exhibitions/morozov/index.php",
      "titleRu": "Брат Иван. Коллекции Михаила и Ивана Морозовых"
    },
    "note": [
      "В разделе «Сезанн. Alter ego» московский гид указывает «Голубой пейзаж», примерную дату и сокращение «ГЭ» — Государственный Эрмитаж.",
      "The Moscow exhibition guide names Blue Landscape in its “Cézanne. Alter ego” section, with the same approximate dates and the abbreviation for the State Hermitage."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-cezanne-victoire-hermitage",
    "artist": "Paul Cézanne",
    "artistRu": "Поль Сезанн",
    "title": "Mont Sainte-Victoire",
    "titleRu": "Гора св. Виктории",
    "year": "c. 1896–1898",
    "size": "80 × 100 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "8991",
      "url": "https://www.newestmuseum.ru/data/authors/s/cezanne_paul/mount_st_victoria.php",
      "provenance": [
        "Из собрания Ивана Морозова.",
        "From the collection of Ivan Morozov."
      ]
    },
    "show": {
      "title": "The Morozov Collection. Icons of Modern Art",
      "city": "Paris",
      "venueId": "paris-fondation-louis-vuitton",
      "venue": "Fondation Louis Vuitton",
      "from": "2021-09-22",
      "to": "2022-04-03",
      "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=47",
      "extraUrl": "https://presse.fondationlouisvuitton.fr/frequentation-morozov-2022/",
      "titleRu": "Коллекция Морозовых. Иконы современного искусства"
    },
    "note": [
      "У эрмитажного вида горы формат 80 × 100 см. В парижском каталоге указана дата приобретения Иваном Морозовым — 9 октября 1909 года.",
      "This Hermitage view measures 80 × 100 cm. The Paris catalogue dates Morozov’s acquisition to 9 October 1909."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-rembrandt-flora",
    "artist": "Rembrandt van Rijn",
    "artistRu": "Рембрандт ван Рейн",
    "title": "Flora",
    "titleRu": "Флора",
    "year": "1634",
    "size": "125 × 101 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-winter-palace",
      "inventory": "732",
      "url": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=69",
      "provenance": [
        "В 1770 году «Флора» фигурировала на аукционе собрания Хармена Аренца в Амстердаме. До 1775 года картина поступила в Эрмитаж.",
        "Flora appeared at the Harmen Arents sale in Amsterdam in 1770. The Hermitage acquired it before 1775."
      ],
      "extraUrl": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=71"
    },
    "show": {
      "title": "Dutch and Flemish Paintings from the Hermitage",
      "city": "New York",
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "from": "1988-03-26",
      "to": "1988-06-05",
      "url": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=69",
      "extraUrl": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=5",
      "titleRu": "Голландская и фламандская живопись из Эрмитажа"
    },
    "note": [
      "В каталоге под № 22 указаны подпись и дата в левом нижнем углу. Это версия 1634 года с Саскией в образе Флоры.",
      "Entry 22 locates the signature and date at lower left. This is the 1634 portrayal of Saskia as Flora."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-rembrandt-sacrifice-isaac",
    "artist": "Rembrandt van Rijn",
    "artistRu": "Рембрандт ван Рейн",
    "title": "The Sacrifice of Isaac",
    "titleRu": "Жертвоприношение Авраама",
    "year": "1635",
    "size": "193 × 132.5 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-winter-palace",
      "inventory": "727",
      "url": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=75",
      "provenance": [
        "16 сентября 1760 года картину продали в Амстердаме под № 1. В 1779 году Эрмитаж приобрёл её из собрания Уолпола в Хоутон-холле.",
        "The painting sold as lot 1 in Amsterdam on 16 September 1760. The Hermitage acquired it from the Walpole collection at Houghton Hall in 1779."
      ],
      "historicSale": {
        "city": "Amsterdam",
        "label": [
          "Торги в Амстердаме",
          "Amsterdam sale"
        ],
        "lot": "1",
        "date": "1760-09-16",
        "url": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=75"
      }
    },
    "show": {
      "title": "Dutch and Flemish Paintings from the Hermitage",
      "city": "New York",
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "from": "1988-03-26",
      "to": "1988-06-05",
      "url": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=75",
      "extraUrl": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=5",
      "titleRu": "Голландская и фламандская живопись из Эрмитажа"
    },
    "note": [
      "Каталог выставки, № 24. На эрмитажной картине ангел появляется слева. В мюнхенской версии 1636 года он подлетает к Аврааму сзади.",
      "Exhibition entry 24 identifies the angel approaching from the left. In the Munich version of 1636 the angel approaches Abraham from behind."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-rembrandt-holy-family",
    "artist": "Rembrandt van Rijn",
    "artistRu": "Рембрандт ван Рейн",
    "title": "The Holy Family",
    "titleRu": "Святое семейство",
    "year": "1645",
    "size": "117 × 91 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-winter-palace",
      "inventory": "741",
      "url": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=78",
      "provenance": [
        "Картина поступила в Эрмитаж в 1772 году из парижского собрания Кроза.",
        "The Hermitage acquired the painting from the Crozat collection in Paris in 1772."
      ]
    },
    "show": {
      "title": "Dutch and Flemish Paintings from the Hermitage",
      "city": "New York",
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "from": "1988-03-26",
      "to": "1988-06-05",
      "url": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=78",
      "extraUrl": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=5",
      "titleRu": "Голландская и фламандская живопись из Эрмитажа"
    },
    "note": [
      "Среди работ Рембрандта на этот сюжет каталог выделяет полотно с подписью «Rembrandt f. 1645» слева внизу. В издании указаны добавленные сверху и снизу полосы холста.",
      "The catalogue identifies this version by the lower-left signature “Rembrandt f. 1645”. It also records the strips of canvas added at the upper and lower edges."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-rubens-roman-charity",
    "artist": "Peter Paul Rubens",
    "artistRu": "Питер Пауль Рубенс",
    "title": "Roman Charity",
    "titleRu": "Отцелюбие римлянки",
    "year": "c. 1612",
    "size": "140.5 × 180.3 cm",
    "medium": [
      "масло, переведено с дерева на холст",
      "oil, transferred from panel to canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-winter-palace",
      "inventory": "470",
      "url": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=125",
      "provenance": [
        "Эрмитаж приобрёл картину из брюссельского собрания Кобенцля в 1768 году.",
        "The painting entered the Hermitage from the Cobenzl collection in Brussels in 1768."
      ]
    },
    "show": {
      "title": "Dutch and Flemish Paintings from the Hermitage",
      "city": "New York",
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "from": "1988-03-26",
      "to": "1988-06-05",
      "url": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=125",
      "extraUrl": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=5",
      "titleRu": "Голландская и фламандская живопись из Эрмитажа"
    },
    "note": [
      "Каталог, № 45. Рубенс написал несколько версий истории Кимона и Перо. Эту перевели с дерева на холст в 1846 году.",
      "Catalogue entry 45 distinguishes several versions of the story of Cimon and Pero. This one was transferred from panel to canvas in 1846."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-rubens-stone-carriers",
    "artist": "Peter Paul Rubens",
    "artistRu": "Питер Пауль Рубенс",
    "title": "Landscape with Stone Carriers",
    "titleRu": "Пейзаж с возчиками камней",
    "year": "c. 1620",
    "size": "86 × 126.5 cm",
    "medium": [
      "масло, переведено с дерева на холст",
      "oil, transferred from panel to canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-winter-palace",
      "inventory": "480",
      "url": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=127",
      "provenance": [
        "В 1779 году Эрмитаж приобрёл пейзаж из собрания Уолпола в Хоутон-холле.",
        "The Hermitage acquired the landscape from the Walpole collection at Houghton Hall in 1779."
      ]
    },
    "show": {
      "title": "Dutch and Flemish Paintings from the Hermitage",
      "city": "New York",
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "from": "1988-03-26",
      "to": "1988-06-05",
      "url": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=127",
      "extraUrl": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=5",
      "titleRu": "Голландская и фламандская живопись из Эрмитажа"
    },
    "note": [
      "В каталоге, № 46, упомянут и рисунок с повозкой. Именно рисунок оказался на торгах Christie’s в 1984 году.",
      "Entry 46 also discusses a drawing of a cart. The Christie’s sale in 1984 concerned that drawing."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vrubel-seated-demon",
    "artist": "Mikhail Vrubel",
    "artistRu": "Михаил Врубель",
    "title": "Seated Demon",
    "titleRu": "Демон (сидящий)",
    "year": "1890",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "116.5 × 213.8 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "5600",
      "url": "https://my.tretyakov.ru/app/masterpiece/8393",
      "provenance": [
        "В 1917 году картина поступила из собрания В. О. Гиршмана.",
        "The painting entered the gallery from the collection of V. O. Girshman in 1917."
      ]
    },
    "show": {
      "title": "Mikhail Vrubel",
      "from": "2021-11-03",
      "to": "2022-03-13",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/mikhail-vrubel/",
      "extraUrl": "https://www.tretyakovgallery.ru/upload/iblock/31e/ukqjzb5f1xuehlq7rem4ul4llyi9uwj4.pdf#page=4",
      "city": "Moscow",
      "venueId": "msk-tretyakov-krymsky",
      "venue": "New Tretyakov Gallery",
      "titleRu": "Михаил Врубель"
    },
    "note": [
      "Буклет выставки объединяет три картины о Демоне. У сидящего Демона указана дата 1890, у летящего — 1899, у поверженного — 1902.",
      "The exhibition booklet brings together three paintings of the Demon. It dates Seated Demon to 1890, Flying Demon to 1899 and Demon Downcast to 1902."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vrubel-pearl",
    "artist": "Mikhail Vrubel",
    "artistRu": "Михаил Врубель",
    "title": "The Pearl",
    "titleRu": "Жемчужина",
    "year": "1904",
    "medium": [
      "Картон, гуашь, пастель, уголь, бумажная аппликация",
      "Gouache, pastel, charcoal and paper appliqué on card"
    ],
    "size": "35 × 43.7 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "5291",
      "url": "https://my.tretyakov.ru/app/masterpiece/8993",
      "provenance": [
        "В 1925 году работа поступила из Московского Румянцевского музея.",
        "Transferred from the Rumyantsev Museum in Moscow in 1925."
      ]
    },
    "show": {
      "title": "Mikhail Vrubel",
      "from": "2021-11-03",
      "to": "2022-03-13",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/mikhail-vrubel/",
      "extraUrl": "https://www.tretyakovgallery.ru/upload/iblock/31e/ukqjzb5f1xuehlq7rem4ul4llyi9uwj4.pdf#page=23",
      "city": "Moscow",
      "venueId": "msk-tretyakov-krymsky",
      "venue": "New Tretyakov Gallery",
      "titleRu": "Михаил Врубель"
    },
    "note": [
      "В галерее работ выставки указана «Жемчужина» 1904 года. В каталоге среди материалов листа названы уголь и бумажная аппликация.",
      "The exhibition gallery identifies The Pearl of 1904. The catalogue lists charcoal and paper appliqué among the materials used on this sheet."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-repin-unexpected-return",
    "artist": "Ilya Repin",
    "artistRu": "Илья Репин",
    "title": "They Did Not Expect Him",
    "titleRu": "Не ждали",
    "year": "1884–1888",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "160.5 × 167.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "740",
      "url": "https://my.tretyakov.ru/app/masterpiece/8415",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1885 году.",
        "Pavel Tretyakov bought the painting from the artist in 1885."
      ]
    },
    "show": {
      "title": "Ilya Repin",
      "from": "2019-03-16",
      "to": "2019-08-18",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/ilya-repin-1/",
      "extraUrl": "https://www.tretyakovgallery.ru/upload/medialibrary/c5c/c5ced29ea7def9be9444e32404d23f32.pdf#page=5",
      "city": "Moscow",
      "venueId": "msk-tretyakov-krymsky",
      "venue": "New Tretyakov Gallery",
      "titleRu": "Илья Репин"
    },
    "note": [
      "В буклете выставки под № 4 стоит полотно 1884–1888 годов. Каталог объясняет, почему дата покупки попадает в этот промежуток. Репин продолжал работу над фигурой вернувшегося ссыльного.",
      "The exhibition plan lists the 1884–1888 canvas as no. 4. The catalogue explains why the purchase date falls within this period. Repin continued to rework the returning exile."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-repin-baroness",
    "artist": "Ilya Repin",
    "artistRu": "Илья Репин",
    "title": "Portrait of Baroness V. I. Uexküll von Gyllenband",
    "titleRu": "Портрет баронессы В.И. Икскуль фон Гильденбандт",
    "year": "1889",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "196.5 × 71.7 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "753",
      "url": "https://my.tretyakov.ru/app/masterpiece/8407",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1891 году.",
        "Pavel Tretyakov bought the painting from the artist in 1891."
      ]
    },
    "show": {
      "title": "Ilya Repin",
      "from": "2019-03-16",
      "to": "2019-08-18",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/ilya-repin-1/",
      "extraUrl": "https://www.tretyakovgallery.ru/upload/medialibrary/c5c/c5ced29ea7def9be9444e32404d23f32.pdf#page=5",
      "city": "Moscow",
      "venueId": "msk-tretyakov-krymsky",
      "venue": "New Tretyakov Gallery",
      "titleRu": "Илья Репин"
    },
    "note": [
      "Под № 10 в буклете названы баронесса и год создания портрета, 1889. Узкий вертикальный холст в музейном каталоге имеет ширину 71,7 см.",
      "Entry 10 on the exhibition plan names the baroness and dates the portrait to 1889. The museum lists the narrow upright canvas as 71.7 cm wide."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-repin-alexander-iii",
    "artist": "Ilya Repin",
    "artistRu": "Илья Репин",
    "title": "Alexander III Receiving Rural District Elders in the Courtyard of the Petrovsky Palace in Moscow",
    "titleRu": "Прием волостных старшин Александром III во дворе Петровского дворца в Москве",
    "year": "1886",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "292.7 × 490 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "Ж-10",
      "url": "https://my.tretyakov.ru/app/masterpiece/10939",
      "provenance": [
        "В 1953 году полотно поступило из Большого Кремлёвского дворца.",
        "Transferred from the Grand Kremlin Palace in 1953."
      ]
    },
    "show": {
      "title": "Ilya Repin",
      "from": "2019-03-16",
      "to": "2019-08-18",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/ilya-repin-1/",
      "extraUrl": "https://www.tretyakovgallery.ru/upload/medialibrary/c5c/c5ced29ea7def9be9444e32404d23f32.pdf#page=5",
      "city": "Moscow",
      "venueId": "msk-tretyakov-krymsky",
      "venue": "New Tretyakov Gallery",
      "titleRu": "Илья Репин"
    },
    "note": [
      "На плане выставки картина отмечена под № 6. Приём состоялся в мае 1883 года. Репин завершил полотно в 1886-м.",
      "The painting is no. 6 on the exhibition plan. The reception took place in May 1883. Repin completed the canvas in 1886."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kustodiev-chaliapin",
    "artist": "Boris Kustodiev",
    "artistRu": "Борис Кустодиев",
    "title": "Portrait of Feodor Chaliapin",
    "titleRu": "Портрет Ф. И. Шаляпина",
    "year": "1922",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "99 × 80 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1869",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_1869/index.php",
      "provenance": [
        "В 1928 году портрет поступил из Третьяковской галереи.",
        "Transferred from the Tretyakov Gallery in 1928."
      ]
    },
    "show": {
      "venueId": "chelyabinsk-art-gallery",
      "venue": "Chelyabinsk State Museum of Fine Arts, Picture Gallery",
      "city": "Chelyabinsk",
      "title": "Boris Kustodiev. Portrait of Feodor Chaliapin",
      "titleRu": "Борис Кустодиев. Портрет Ф. И. Шаляпина",
      "url": "https://rusmuseum.ru/exhibitions/archive/boris-kustodiev-portrait-of-fyodor-chaliapin/",
      "extraUrl": "https://chelmusart.ru/node/17983",
      "from": "2018-09-26",
      "to": "2018-10-21"
    },
    "note": [
      "Русский музей уточняет, что в Челябинск отправилось авторское повторение 1922 года. Его высота 99 см. Первый, большой портрет хранится в музее-квартире Шаляпина.",
      "The Russian Museum specifies that Chelyabinsk received Kustodiev’s 1922 version, 99 cm tall. The larger, earlier portrait is in the Chaliapin Apartment Museum."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kustodiev-tea",
    "artist": "Boris Kustodiev",
    "artistRu": "Борис Кустодиев",
    "title": "Merchant’s Wife at Tea",
    "titleRu": "Купчиха за чаем",
    "year": "1918",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "120 × 120 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1868",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_1868/index.php",
      "provenance": [
        "В 1925 году картина поступила из Государственного музейного фонда в Ленинграде.",
        "Received in 1925 from the State Museum Fund in Leningrad."
      ],
      "extraUrl": "https://rusmuseumvrm.ru/online_resources/virtual_tours/virtualniy_tur_mecenati/index.php"
    },
    "show": {
      "venueId": "spb-rusmuseum-marble",
      "venue": "State Russian Museum, Marble Palace",
      "city": "Saint Petersburg",
      "title": "For the Glory of Russia. Entrepreneurs and Patrons from the 18th to the Early 20th Century",
      "titleRu": "Для Славы Всероссийской. Предприниматели и меценаты в России XVIII — начала XX веков",
      "url": "https://rusmuseum.ru/exhibitions/archive/dlya-slavy-vserossiyskoy-predprinimateli-i-metsenaty-v-rossii-xviii-nachala-xx-vekov/",
      "extraUrl": "https://rusmuseumvrm.ru/data/vtours/mecenaty/items/zh_1868/index.php",
      "from": "2024-06-06",
      "to": "2024-08-26"
    },
    "note": [
      "В пятом зале выставки «Для Славы Всероссийской» находились две «Купчихи» Кустодиева. Картина с чаепитием квадратная. В подписи к ней указан номер Ж-1868.",
      "Room 5 displayed two of Kustodiev’s paintings of merchants’ wives. The tea scene is square and the label gives the inventory number Ж-1868."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kustodiev-mirror",
    "artist": "Boris Kustodiev",
    "artistRu": "Борис Кустодиев",
    "title": "Merchant’s Wife with a Mirror",
    "titleRu": "Купчиха с зеркалом",
    "year": "1920",
    "medium": [
      "масло на холсте",
      "oil on canvas"
    ],
    "size": "141 × 108 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-7654",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_b._m._kupchiha_s_zerkalom._1920._zh-7654/index.php",
      "provenance": [
        "В 1962 году поступила из ленинградского клуба МВД имени Ф. Э. Дзержинского.",
        "Received in 1962 from the Dzerzhinsky Club of the Ministry of Internal Affairs in Leningrad."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-marble",
      "venue": "State Russian Museum, Marble Palace",
      "city": "Saint Petersburg",
      "title": "For the Glory of Russia. Entrepreneurs and Patrons from the 18th to the Early 20th Century",
      "titleRu": "Для Славы Всероссийской. Предприниматели и меценаты в России XVIII — начала XX веков",
      "url": "https://rusmuseum.ru/exhibitions/archive/dlya-slavy-vserossiyskoy-predprinimateli-i-metsenaty-v-rossii-xviii-nachala-xx-vekov/",
      "extraUrl": "https://rusmuseumvrm.ru/data/vtours/mecenaty/items/zh-7654/index.php",
      "from": "2024-06-06",
      "to": "2024-08-26"
    },
    "note": [
      "В подписи пятого зала указаны номер Ж-7654 и размер 141 × 108 см. Полотно с зеркалом написано двумя годами позже «Купчихи за чаем».",
      "The label in Room 5 gives inventory number Ж-7654 and dimensions of 141 × 108 cm. Kustodiev painted this version with a mirror two years after Merchant’s Wife at Tea."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-matisse-music",
    "artist": "Henri Matisse",
    "artistRu": "Анри Матисс",
    "title": "Music",
    "titleRu": "Музыка",
    "year": "1910",
    "size": "260 × 389 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "9674",
      "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/music/index.php",
      "provenance": [
        "Сергей Щукин купил панно у Матисса.",
        "Sergei Shchukin acquired the panel directly from Matisse."
      ]
    },
    "show": null,
    "note": [
      "В Осеннем салоне 1910 года «Музыку» показали вместе с «Танцем». Дата и подпись Матисса стоят справа внизу.",
      "Music appeared alongside Dance at the 1910 Salon d’Automne. The signature and date are at lower right."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-matisse-red-room",
    "artist": "Henri Matisse",
    "artistRu": "Анри Матисс",
    "title": "The Red Room (Harmony in Red)",
    "titleRu": "Красная комната (Гармония в красном)",
    "year": "1908",
    "size": "180 × 220 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "9660",
      "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/red_room%20.php",
      "provenance": [
        "Из собрания Сергея Щукина.",
        "From the collection of Sergei Shchukin."
      ]
    },
    "show": null,
    "note": [
      "«Гармония в красном» — другое название «Красной комнаты». В каталоге оба названия стоят под № 9660.",
      "Harmony in Red is another title for The Red Room. Both names appear under no. 9660."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-matisse-conversation",
    "artist": "Henri Matisse",
    "artistRu": "Анри Матисс",
    "title": "The Conversation",
    "titleRu": "Разговор",
    "year": "1909–1912",
    "size": "177 × 217 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "6521",
      "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/conversation.php",
      "provenance": [
        "Из собрания Сергея Щукина. В Эрмитаже с 1930 года.",
        "From the collection of Sergei Shchukin. In the Hermitage since 1930."
      ]
    },
    "show": null,
    "note": [
      "ГМНЗИ датирует «Разговор» интервалом с 1909 по 1912 год. В старой описи музея полотно значилось под № 122.",
      "The Museum of New Western Art dated The Conversation to 1909–1912 and recorded it as no. 122 in its inventory."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-picasso-two-sisters",
    "artist": "Pablo Picasso",
    "artistRu": "Пабло Пикассо",
    "title": "Two Sisters (The Meeting)",
    "titleRu": "Две сестры (Свидание)",
    "year": "1902",
    "size": "152 × 100 cm",
    "medium": [
      "холст на дереве, масло",
      "oil on canvas mounted on wood"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "9071",
      "url": "https://www.newestmuseum.ru/data/authors/p/picasso_pablo/two_sisters_rendezvous.php",
      "provenance": [
        "Из собрания Сергея Щукина. В Эрмитаже с 1948 года.",
        "From the collection of Sergei Shchukin. In the Hermitage since 1948."
      ]
    },
    "show": null,
    "note": [
      "Отличительная деталь записи о «Двух сёстрах» — холст наклеен на дерево.",
      "The museum identifies the support as canvas mounted on wood."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-picasso-brickworks",
    "artist": "Pablo Picasso",
    "artistRu": "Пабло Пикассо",
    "title": "Brick Factory in Tortosa (Factory at Horta de Ebro)",
    "titleRu": "Кирпичный завод в Тортосе (Фабрика Хорта дель Эбро)",
    "year": "1909",
    "size": "53 × 60 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "9047",
      "url": "https://www.newestmuseum.ru/data/authors/p/picasso_pablo/brick_factory_in_tortosa.php",
      "provenance": [
        "Из собрания Сергея Щукина. В Эрмитаже с 1948 года.",
        "From the collection of Sergei Shchukin. In the Hermitage since 1948."
      ]
    },
    "show": null,
    "note": [
      "Название с Тортосой и вариант с Орта-дель-Эбро относятся к одной записи, № 9047.",
      "The titles referring to Tortosa and Horta de Ebro share a single inventory number, 9047."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-picasso-dryad",
    "artist": "Pablo Picasso",
    "artistRu": "Пабло Пикассо",
    "title": "Dryad",
    "titleRu": "Дриада",
    "year": "1908",
    "size": "186 × 107 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "7704",
      "url": "https://www.newestmuseum.ru/data/authors/p/picasso_pablo/dryad.php",
      "provenance": [
        "Из собрания Сергея Щукина. В Эрмитаже с 1934 года.",
        "From the collection of Sergei Shchukin. In the Hermitage since 1934."
      ]
    },
    "show": null,
    "note": [
      "В истории «Дриады» зафиксированы два перевода. В 1932 году картину передали Наркомпросу, в 1934-м — Эрмитажу.",
      "The catalogue traces two transfers for Dryad, first to the People’s Commissariat for Education in 1932 and then to the Hermitage in 1934."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-picasso-three-women",
    "artist": "Pablo Picasso",
    "artistRu": "Пабло Пикассо",
    "title": "Three Women",
    "titleRu": "Три женщины",
    "year": "1908",
    "size": "199.5 × 178.5 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "9658",
      "url": "https://www.newestmuseum.ru/data/authors/p/picasso_pablo/three_women.php",
      "provenance": [
        "Из собрания Сергея Щукина. В Эрмитаже с 1948 года.",
        "From the collection of Sergei Shchukin. In the Hermitage since 1948."
      ]
    },
    "show": null,
    "note": [
      "У полотна две музейные записи. В ГМНЗИ оно значилось под № 254, в Эрмитаже — под № 9658.",
      "The painting is listed as no. 254 at the former Museum of New Western Art and no. 9658 at the Hermitage."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-monet-lady-garden",
    "artist": "Claude Monet",
    "artistRu": "Клод Моне",
    "title": "Lady in the Garden",
    "titleRu": "Дама в саду",
    "year": "1867",
    "size": "50 × 65.2 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "6505",
      "url": "https://www.newestmuseum.ru/data/authors/m/monet_claude/woman_in_the_garden.php",
      "provenance": [
        "Из собрания Сергея Щукина. В Эрмитаже с 1930 года.",
        "From the collection of Sergei Shchukin. In the Hermitage since 1930."
      ]
    },
    "show": null,
    "note": [
      "Каталог связывает пейзаж 1867 года с Сергеем Щукиным. Два вида Монжерона принадлежали Ивану Морозову.",
      "The catalogue traces this 1867 garden scene to Sergei Shchukin. Ivan Morozov owned the two Montgeron views."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-monet-waterloo-fog",
    "artist": "Claude Monet",
    "artistRu": "Клод Моне",
    "title": "Waterloo Bridge. Effect of Fog (London Fog)",
    "titleRu": "Мост Ватерлоо. Эффект тумана (Туман в Лондоне)",
    "year": "1903",
    "size": "65 × 100 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "6545",
      "url": "https://www.newestmuseum.ru/data/authors/m/monet_claude/waterloo_bridge_fog_effect/index.php",
      "provenance": [
        "В ноябре 1906 года Иван Морозов купил картину в галерее Дюран-Рюэля. В Эрмитаже с 1930 года.",
        "Ivan Morozov bought the painting from Durand-Ruel in November 1906. It entered the Hermitage in 1930."
      ]
    },
    "show": null,
    "note": [
      "В серии лондонских мостов эту версию отличают дата у подписи справа внизу и размеры 65 × 100 см.",
      "The date beside Monet’s signature at lower right and the 65 × 100 cm format identify this version of Waterloo Bridge."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-renoir-girl-fan",
    "artist": "Pierre-Auguste Renoir",
    "artistRu": "Пьер Огюст Ренуар",
    "title": "Girl with a Fan",
    "titleRu": "Девушка с веером",
    "year": "1880",
    "size": "65 × 50 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "6507",
      "url": "https://www.newestmuseum.ru/data/authors/r/renoir_pierre_auguste/girl_with_a_fan.php",
      "provenance": [
        "Из собрания Ивана Морозова.",
        "From the collection of Ivan Morozov."
      ]
    },
    "show": null,
    "note": [
      "Картина из собрания Ивана Морозова проходит в описи ГМНЗИ под № 389. В Эрмитаже ей присвоили № 6507.",
      "Morozov’s painting appears under no. 389 in the former Museum of New Western Art inventory and no. 6507 at the Hermitage."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vangogh-etten-garden",
    "artist": "Vincent van Gogh",
    "artistRu": "Винсент ван Гог",
    "title": "Memory of the Garden at Etten (Ladies of Arles)",
    "titleRu": "Воспоминание о саде в Эттене (Арльские дамы)",
    "year": "1888",
    "size": "73 × 92 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "9116",
      "url": "https://www.newestmuseum.ru/data/authors/g/gogh_vincent_van/reminiscence_of_the_garden_at_etten.php",
      "provenance": [
        "Из собрания Сергея Щукина.",
        "From the collection of Sergei Shchukin."
      ]
    },
    "show": null,
    "note": [
      "«Арльские дамы» — второе название того же полотна. Другую работу 1888 года, «Арену в Арле», ван Гог написал на фанере.",
      "Ladies of Arles is an alternative title for this canvas. Van Gogh used plywood for the Arena at Arles, also painted in 1888."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vangogh-cottages",
    "artist": "Vincent van Gogh",
    "artistRu": "Винсент ван Гог",
    "title": "Cottages",
    "titleRu": "Хижины",
    "year": "1890",
    "size": "59.5 × 72.5 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "9117",
      "url": "https://www.newestmuseum.ru/data/authors/g/gogh_vincent_van/hut.php",
      "provenance": [
        "Из собрания Ивана Морозова.",
        "From the collection of Ivan Morozov."
      ]
    },
    "show": null,
    "note": [
      "Музей датирует пейзаж 1890 годом. Близкий сюжет с хижинами среди олив и кипарисов ван Гог написал годом раньше.",
      "The museum dates these cottages to 1890. Van Gogh’s view of huts among olive trees and cypresses dates to the previous year."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-gauguin-tahitian-pastorals",
    "artist": "Paul Gauguin",
    "artistRu": "Поль Гоген",
    "title": "Tahitian Pastorals",
    "titleRu": "Таитянские пасторали",
    "year": "1892",
    "size": "87.5 × 113.7 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "9119",
      "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/pastorales/index.php",
      "provenance": [
        "Картину выставили на торги в парижском Hôtel Drouot 18 февраля 1895 года. В апреле 1908 года Иван Морозов купил её у Амбруаза Воллара за 10 000 франков.",
        "The painting was offered at the Hôtel Drouot in Paris on 18 February 1895. Ivan Morozov paid Ambroise Vollard 10,000 francs for it in April 1908."
      ],
      "extraUrl": "https://archive.org/download/frick-31072002502393/31072002502393.pdf#page=9"
    },
    "show": null,
    "note": [
      "ГМНЗИ датирует работу 1892 годом и приводит надпись «Pastorales tahitiennes 1893 Paul Gauguin». Результат торгов 1895 года не указан.",
      "The museum dates the work to 1892 and transcribes the inscription “Pastorales tahitiennes 1893 Paul Gauguin”. The auction result is unrecorded here."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-gauguin-women-seashore",
    "artist": "Paul Gauguin",
    "artistRu": "Поль Гоген",
    "title": "Women on the Seashore (Maternity)",
    "titleRu": "Женщины на берегу моря (Материнство)",
    "year": "1899",
    "size": "95.5 × 73.5 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "8979",
      "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/motherhood.php",
      "provenance": [
        "Из собрания Сергея Щукина. В Эрмитаже с 1948 года.",
        "From the collection of Sergei Shchukin. In the Hermitage since 1948."
      ]
    },
    "show": null,
    "note": [
      "Эрмитажное «Материнство» определяют по размеру 95,5 × 73,5 см и номеру 8979. У Гогена несколько вариантов этой композиции.",
      "The Hermitage version of Maternity measures 95.5 × 73.5 cm and carries inventory no. 8979. Gauguin painted several versions of the composition."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-cezanne-lady-blue",
    "artist": "Paul Cézanne",
    "artistRu": "Поль Сезанн",
    "title": "Lady in Blue",
    "titleRu": "Дама в голубом",
    "year": "c. 1900",
    "size": "90 × 73.5 cm",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "collection": {
      "venueId": "spb-hermitage-general-staff",
      "inventory": "8990",
      "url": "https://www.newestmuseum.ru/data/authors/s/cezanne_paul/woman_in_blue/index.php",
      "provenance": [
        "Из собрания Сергея Щукина. В Эрмитаже с 1948 года.",
        "From the collection of Sergei Shchukin. In the Hermitage since 1948."
      ]
    },
    "show": null,
    "note": [
      "ГМНЗИ датирует портрет примерно 1900 годом. В комментарии сопоставляет его с «Сидящей женщиной в голубом» из собрания Филлипса в Вашингтоне.",
      "The museum dates this portrait to around 1900. Its commentary compares it with Seated Woman in Blue in the Phillips Collection, Washington."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-serov-europa",
    "artist": "Valentin Serov",
    "artistRu": "Валентин Серов",
    "title": "The Rape of Europa",
    "titleRu": "Похищение Европы",
    "year": "1910",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "71 × 98.7 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "1535",
      "url": "https://my.tretyakov.ru/app/masterpiece/8492",
      "provenance": [
        "В 1911 году Совет Третьяковской галереи приобрёл картину у О. Ф. Серовой.",
        "The Tretyakov Gallery Council acquired the painting from O. F. Serova in 1911."
      ],
      "extraUrl": "https://www.sothebys.com/en/buy/auction/2025/faberge-imperial-revolutionary-art-l25113/nude-study-for-the-rape-of-europe"
    },
    "show": null,
    "note": [
      "В 1910 году Серов работал над несколькими вариантами. В каталоге ГТГ под № 1535 записано полотно 71 × 98,7 см. На торгах Sotheby’s в 2025 году фигурировал рисунок сангиной 42,5 × 26,5 см.",
      "Serov worked on several versions in 1910. The gallery lists the 71 × 98.7 cm canvas as no. 1535. The work at Sotheby’s in 2025 was a 42.5 × 26.5 cm drawing in red chalk."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-serov-girl-with-peaches",
    "artist": "Valentin Serov",
    "artistRu": "Валентин Серов",
    "title": "Girl with Peaches",
    "titleRu": "Девочка с персиками",
    "year": "1887",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "91 × 85 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "13011",
      "url": "https://my.tretyakov.ru/app/masterpiece/8394",
      "provenance": [
        "В 1929 году галерея приобрела портрет у А. С. Мамонтовой.",
        "The gallery acquired the portrait from A. S. Mamontova in 1929."
      ]
    },
    "show": null,
    "note": [
      "На портрете 1887 года изображена Вера Мамонтова. Год создания и год поступления в музей разделяют 42 года.",
      "The sitter in this 1887 portrait is Vera Mamontova. The gallery acquired the painting 42 years after Serov painted it."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-serov-mika-morozov",
    "artist": "Valentin Serov",
    "artistRu": "Валентин Серов",
    "title": "Mika Morozov",
    "titleRu": "Мика Морозов",
    "year": "1901",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "62.3 × 70.6 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "5325",
      "url": "https://my.tretyakov.ru/app/masterpiece/8424",
      "provenance": [
        "В 1917 году М. К. Морозова передала портрет из собрания М. А. и М. К. Морозовых.",
        "M. K. Morozova transferred the portrait from the collection of M. A. and M. K. Morozov in 1917."
      ]
    },
    "show": null,
    "note": [
      "В 1901 году Серов написал Мику маслом на холсте. Каталог упоминает и графические портреты подросшего мальчика, датированные 1905 годом.",
      "Serov painted Mika in oils in 1901. The catalogue also mentions drawings of the older boy from 1905."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vrubel-swan-princess",
    "artist": "Mikhail Vrubel",
    "artistRu": "Михаил Врубель",
    "title": "The Swan Princess",
    "titleRu": "Царевна-Лебедь",
    "year": "1900",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "142.5 × 93.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "Ж-42",
      "url": "https://my.tretyakov.ru/app/masterpiece/8395",
      "provenance": [
        "В 1917 году М. К. Морозова подарила картину из собрания М. А. и М. К. Морозовых.",
        "M. K. Morozova donated the painting from the collection of M. A. and M. K. Morozov in 1917."
      ]
    },
    "show": null,
    "note": [
      "Врубель писал «Царевну-Лебедь», когда работал над оформлением оперы Римского-Корсакова. Музей описывает самостоятельную картину маслом высотой 142,5 см.",
      "Vrubel painted The Swan Princess while working on designs for Rimsky-Korsakov’s opera. The catalogue identifies a separate oil painting measuring 142.5 cm in height."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-repin-ivan-the-terrible",
    "artist": "Ilya Repin",
    "artistRu": "Илья Репин",
    "title": "Ivan the Terrible and His Son Ivan on 16 November 1581",
    "titleRu": "Иван Грозный и сын его Иван 16 ноября 1581 года",
    "year": "1885",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "199.5 × 254 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "743",
      "url": "https://my.tretyakov.ru/app/masterpiece/8408",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1885 году.",
        "Pavel Tretyakov bought the painting from the artist in 1885."
      ],
      "extraUrl": "https://www.tretyakovgallery.ru/exhibitions/o/ilya-repin-1/"
    },
    "show": null,
    "note": [
      "Дата в заглавии относится к событию. Само полотно музей датирует 1885 годом. В списке изданий выставки 2019 года есть книга о картине, но одной этой записи для подтверждения показа недостаточно.",
      "The date in the title refers to the event. The museum dates the canvas to 1885. The 2019 exhibition page lists a book about the painting, which alone does not establish that the canvas was shown."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-perov-dostoevsky",
    "artist": "Vasily Perov",
    "artistRu": "Василий Перов",
    "title": "Portrait of Fyodor Dostoevsky",
    "titleRu": "Портрет Ф.М. Достоевского",
    "year": "1872",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "99.6 × 81 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "386",
      "url": "https://my.tretyakov.ru/app/masterpiece/8429",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1872 году.",
        "Pavel Tretyakov bought the painting from the artist in 1872."
      ]
    },
    "show": null,
    "note": [
      "Автор портрета — Василий Перов. Инициалы Ф. М. в музейном названии принадлежат изображённому писателю. Высота холста — 99,6 см.",
      "Vasily Perov painted the portrait. The initials F. M. in its Russian title refer to the writer who sat for it. The canvas measures 99.6 cm in height."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-perov-hunters",
    "artist": "Vasily Perov",
    "artistRu": "Василий Перов",
    "title": "Hunters at Rest",
    "titleRu": "Охотники на привале",
    "year": "1871",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "119 × 183 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "383",
      "url": "https://my.tretyakov.ru/app/masterpiece/8413",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1871 году.",
        "Pavel Tretyakov bought the painting from the artist in 1871."
      ]
    },
    "show": null,
    "note": [
      "На картине 1871 года рассказчик сидит слева, на груди у него бинокль. Размеры этого полотна — 119 × 183 см.",
      "In the gallery’s 1871 painting, the storyteller sits on the left with binoculars on his chest. This canvas measures 119 × 183 cm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-perov-troika",
    "artist": "Vasily Perov",
    "artistRu": "Василий Перов",
    "title": "Troika. Apprentices Hauling Water",
    "titleRu": "Тройка. Ученики-мастеровые везут воду",
    "year": "1866",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "124 × 168.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "364",
      "url": "https://my.tretyakov.ru/app/masterpiece/8400",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1867 году.",
        "Pavel Tretyakov bought the painting from the artist in 1867."
      ]
    },
    "show": null,
    "note": [
      "Вторая часть названия поясняет, кого Перов назвал тройкой. Трое детей тянут в гору обледенелую бочку с водой.",
      "The subtitle explains the word Troika. Three children haul a barrel of water up the road."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-shishkin-pine-forest",
    "artist": "Ivan Shishkin",
    "artistRu": "Иван Шишкин",
    "title": "Morning in a Pine Forest",
    "titleRu": "Утро в сосновом лесу",
    "year": "1889",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "139 × 213 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "841",
      "url": "https://my.tretyakov.ru/app/masterpiece/8390",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1889 году.",
        "Pavel Tretyakov bought the painting from the artist in 1889."
      ],
      "extraUrl": "https://my.tretyakov.ru/app/masterpiece/79580"
    },
    "show": null,
    "note": [
      "Для картины и её эскиза совпадают автор, год и техника. Ширина большого полотна — 213 см, эскиза — 40,1 см. Галерея учитывает их под разными номерами.",
      "The painting and its study share an artist, a date and a medium. The canvas is 213 cm wide, the study 40.1 cm. The gallery assigns each a separate inventory number."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-shishkin-pine-forest-study",
    "artist": "Ivan Shishkin",
    "artistRu": "Иван Шишкин",
    "title": "Morning in a Pine Forest. Study for the Painting of the Same Name (1889, Tretyakov Gallery)",
    "titleRu": "Утро в сосновом лесу. Эскиз одноименной картины (1889, ГТГ)",
    "year": "1889",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "28.3 × 40.1 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "10342",
      "url": "https://my.tretyakov.ru/app/masterpiece/79580",
      "provenance": [
        "В 1917 году галерея приобрела эскиз у И. В. Лясковской.",
        "The gallery acquired the study from I. V. Lyaskovskaya in 1917."
      ],
      "extraUrl": "https://my.tretyakov.ru/app/masterpiece/8390"
    },
    "show": null,
    "note": [
      "Музей называет этот холст эскизом. Он поступил под № 10342. У законченной картины того же года номер 841.",
      "The gallery identifies this canvas as a study, inventory no. 10342. The finished painting of the same year carries no. 841."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-malevich-woman-with-rake",
    "artist": "Kazimir Malevich",
    "artistRu": "Казимир Малевич",
    "title": "Woman with a Rake",
    "titleRu": "Женщина с граблями",
    "year": "1930–1931",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "99 × 74 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "22571",
      "url": "https://my.tretyakov.ru/app/masterpiece/8852",
      "provenance": [
        "Галерея приобрела работу у художника в 1932 году.",
        "The gallery acquired the work from the artist in 1932."
      ]
    },
    "show": null,
    "note": [
      "На холсте Малевич указал 1915 год. Музей объясняет расхождение с авторской надписью и датирует картину 1930–1931 годами.",
      "Malevich inscribed the date 1915 on the canvas. The museum discusses the discrepancy and dates the painting to 1930–1931."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-malevich-haymaking",
    "artist": "Kazimir Malevich",
    "artistRu": "Казимир Малевич",
    "title": "At the Haymaking",
    "titleRu": "На сенокосе",
    "year": "1928–1929",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "86.5 × 66 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "10612",
      "url": "https://my.tretyakov.ru/app/masterpiece/8850",
      "provenance": [
        "В 1929 году галерея приобрела полотно у Малевича.",
        "The gallery bought the canvas from Malevich in 1929."
      ]
    },
    "show": null,
    "note": [
      "Слова «мотив 1909» в авторской надписи отсылают к раннему замыслу. По датировке музея Малевич написал этот холст в 1928–1929 годах.",
      "The artist’s inscription refers to a motif of 1909. The museum dates this particular canvas to 1928–1929."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-goncharova-peacock",
    "artist": "Natalia Goncharova",
    "artistRu": "Наталия Гончарова",
    "title": "Peacock in Bright Sunlight (Egyptian Style)",
    "titleRu": "Павлин под ярким солнцем (стиль египетский)",
    "year": "1911",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "129 × 144 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "10931",
      "url": "https://my.tretyakov.ru/app/masterpiece/8474",
      "provenance": [
        "В 1929 году работа поступила из Музея живописной культуры.",
        "Transferred from the Museum of Painterly Culture in 1929."
      ]
    },
    "show": null,
    "note": [
      "У Гончаровой есть целая серия изображений павлина. Уточнение «стиль египетский» и размеры 129 × 144 см помогают выбрать нужную запись.",
      "Goncharova made a series of peacock paintings. The words “Egyptian Style” and the dimensions of 129 × 144 cm distinguish this one."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-goncharova-haymaking",
    "artist": "Natalia Goncharova",
    "artistRu": "Наталия Гончарова",
    "title": "Haymaking",
    "titleRu": "Сенокос",
    "year": "1911",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "118 × 96.7 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "11954",
      "url": "https://my.tretyakov.ru/app/masterpiece/8868",
      "provenance": [
        "В 1929 году работа поступила из Музея живописной культуры.",
        "Transferred from the Museum of Painterly Culture in 1929."
      ],
      "extraUrl": "https://my.tretyakov.ru/app/masterpiece/8850"
    },
    "show": null,
    "note": [
      "Полотно Гончаровой датировано 1911 годом. Близкое название «На сенокосе» носит более поздняя картина Малевича высотой 86,5 см.",
      "Goncharova’s canvas dates from 1911. The similarly titled At the Haymaking is a later work by Malevich measuring 86.5 cm in height."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-larionov-resting-soldier",
    "artist": "Mikhail Larionov",
    "artistRu": "Михаил Ларионов",
    "title": "Soldier at Rest",
    "titleRu": "Отдыхающий солдат",
    "year": "1911",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "120 × 132 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "10318",
      "url": "https://my.tretyakov.ru/app/masterpiece/8410",
      "provenance": [
        "В 1927 году работа поступила из Музея живописной культуры.",
        "Transferred from the Museum of Painterly Culture in 1927."
      ]
    },
    "show": null,
    "note": [
      "Каталог различает холст 1911 года и одноимённую литографию 1912 года из Российской государственной библиотеки.",
      "The catalogue distinguishes the 1911 canvas from a 1912 lithograph of the same name in the Russian State Library."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-larionov-winter",
    "artist": "Mikhail Larionov",
    "artistRu": "Михаил Ларионов",
    "title": "Winter. The Seasons (New Primitivism)",
    "titleRu": "Зима. Времена года (новый примитив)",
    "year": "1912",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "100 × 122.3 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "11950",
      "url": "https://my.tretyakov.ru/app/masterpiece/8888",
      "provenance": [
        "В 1929 году работа поступила из Музея живописной культуры.",
        "Transferred from the Museum of Painterly Culture in 1929."
      ],
      "extraUrl": "https://www.tretyakovgallery.ru/exhibitions/o/stili-i-napravleniya-ot-avangarda-do-tsifrovogo-iskusstva/"
    },
    "show": null,
    "note": [
      "Третьяковской галерее принадлежат «Зима» и «Весна» 1912 года. На странице выставки «Стили и направления» подписана «Весна». Для «Зимы» это не подтверждает показ.",
      "The Tretyakov owns both Winter and Spring, painted in 1912. The Styles and Movements caption names Spring. It gives no evidence that Winter was shown."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kandinsky-white-oval",
    "artist": "Wassily Kandinsky",
    "artistRu": "Василий Кандинский",
    "title": "White Oval",
    "titleRu": "Белый овал",
    "year": "1919",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "80 × 93 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "11924",
      "url": "https://my.tretyakov.ru/app/masterpiece/10869",
      "provenance": [
        "В 1929 году работа поступила из Музея живописной культуры.",
        "Transferred from the Museum of Painterly Culture in 1929."
      ]
    },
    "show": null,
    "note": [
      "Название описывает внутреннюю форму композиции. Сам холст прямоугольный, 80 × 93 см. Музей связывает это решение с приёмом «картина в картине».",
      "The title describes a shape within the composition. The canvas itself is a rectangle, 80 × 93 cm. The museum links this device to the idea of a picture within a picture."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kandinsky-cold-forms",
    "artist": "Wassily Kandinsky",
    "artistRu": "Василий Кандинский",
    "title": "Improvisation of Cold Forms",
    "titleRu": "Импровизация холодных форм",
    "year": "1914",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "119.5 × 139.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "10945",
      "url": "https://my.tretyakov.ru/app/masterpiece/10830",
      "provenance": [
        "В 1928 году работа поступила из Музея живописной культуры.",
        "Transferred from the Museum of Painterly Culture in 1928."
      ]
    },
    "show": null,
    "note": [
      "Музей связывает импровизацию с композициями V, VI и VII. У полотна 1914 года собственная запись и номер 10945.",
      "The museum relates this improvisation to Compositions V, VI and VII. The 1914 canvas has its own catalogue entry, no. 10945."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-ovchinnikov-odysseus",
    "artist": "Vladimir Ovchinnikov",
    "artistRu": "Владимир Овчинников",
    "title": "Odysseus and Sirens",
    "titleRu": "Одиссей и сирены",
    "year": "1999",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "size": "195 × 130 cm",
    "collection": {
      "venueId": "spb-erarta",
      "url": "https://www.erarta.com/ru/museum/collection/works/detail/H090220001/",
      "provenance": [
        "Собрание музея Эрарта. Дата поступления в карточке не указана.",
        "Erarta Museum collection. The catalogue entry gives no acquisition date."
      ],
      "extraUrl": "https://www.erarta.com/en/museum/collection/works/detail/H090220001/"
    },
    "show": null,
    "note": [
      "У Овчинникова мифологический сюжет занимает вертикальный холст высотой почти два метра.",
      "Ovchinnikov uses a vertical canvas nearly two metres high for the mythological scene."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-mikhailov-sisyphus",
    "artist": "Vyacheslav Mikhailov",
    "artistRu": "Вячеслав Михайлов",
    "title": "Legend of Sisyphus",
    "titleRu": "Легенда о Сизифе",
    "year": "1990",
    "medium": [
      "картон, смешанная техника",
      "mixed media on cardboard"
    ],
    "size": "120 × 100 cm",
    "collection": {
      "venueId": "spb-erarta",
      "url": "https://www.erarta.com/ru/museum/collection/works/detail/H080517008/",
      "provenance": [
        "Собрание музея Эрарта. Дата поступления в карточке не указана.",
        "Erarta Museum collection. The catalogue entry gives no acquisition date."
      ],
      "extraUrl": "https://www.erarta.com/en/museum/collection/works/detail/H080517008/"
    },
    "show": null,
    "note": [
      "Эрарта относит «Легенду о Сизифе» к живописи и указывает картон как основу.",
      "Erarta classifies Legend of Sisyphus as a painting and identifies cardboard as its support."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-yanovsky-walls",
    "artist": "Dmitry Yanovsky",
    "artistRu": "Дмитрий Яновский",
    "title": "From “The Walls” Series",
    "titleRu": "Из цикла «Стены»",
    "year": "2006",
    "medium": [
      "холст, смешанная техника",
      "mixed media on canvas"
    ],
    "size": "181 × 131 cm",
    "collection": {
      "venueId": "spb-erarta",
      "url": "https://www.erarta.com/ru/museum/collection/works/detail/Z080703006/",
      "provenance": [
        "Собрание музея Эрарта. Дата поступления в карточке не указана.",
        "Erarta Museum collection. The catalogue entry gives no acquisition date."
      ],
      "extraUrl": "https://www.erarta.com/en/museum/collection/works/detail/Z080703006/"
    },
    "show": null,
    "note": [
      "Вместо отдельного названия музей приводит название цикла. Для сверки важны год и размер холста.",
      "The museum gives the series title only. The year and dimensions distinguish this canvas within the series."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-khudyakov-farewell",
    "artist": "Konstantin Khudyakov",
    "artistRu": "Константин Худяков",
    "title": "Farewell of Slavianka",
    "titleRu": "Прощание Славянки",
    "year": "2006",
    "medium": [
      "печать UltraChrome",
      "UltraChrome print"
    ],
    "size": "115 × 175 cm",
    "collection": {
      "venueId": "spb-erarta",
      "url": "https://www.erarta.com/ru/museum/collection/works/detail/Y110614001/",
      "provenance": [
        "Собрание музея Эрарта. Дата поступления в карточке не указана.",
        "Erarta Museum collection. The catalogue entry gives no acquisition date."
      ],
      "extraUrl": "https://www.erarta.com/en/museum/collection/works/detail/Y110614001/"
    },
    "show": null,
    "note": [
      "В каталоге «Прощание Славянки» отнесено к печатной графике. Музей уточняет способ печати — UltraChrome.",
      "Erarta lists Farewell of Slavianka as a print and specifies the UltraChrome process."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-margolin-elizabeth",
    "artist": "Dmitry Margolin",
    "artistRu": "Дмитрий Марголин",
    "title": "Elizabeth",
    "titleRu": "Елизавета",
    "year": "2012",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "size": "181 × 135 cm",
    "collection": {
      "venueId": "spb-erarta",
      "url": "https://www.erarta.com/ru/museum/collection/works/detail/Y150203003/",
      "provenance": [
        "Собрание музея Эрарта. Дата поступления в карточке не указана.",
        "Erarta Museum collection. The catalogue entry gives no acquisition date."
      ],
      "extraUrl": "https://www.erarta.com/en/museum/collection/works/detail/Y150203003/"
    },
    "show": null,
    "note": [
      "Карточка даёт одно имя, «Елизавета». Фамилия модели в ней не указана.",
      "The title gives only the first name Elizabeth. The entry does not identify the sitter by surname."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-pesterev-rain-two",
    "artist": "Alexander Pesterev",
    "artistRu": "Александр Пестерев",
    "title": "Rain − 2",
    "titleRu": "Дождь − 2",
    "year": "2011",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "size": "60.5 × 75.8 cm",
    "collection": {
      "venueId": "spb-erarta",
      "url": "https://www.erarta.com/ru/museum/collection/works/detail/RP30082011002/",
      "provenance": [
        "Собрание музея Эрарта. Дата поступления в карточке не указана.",
        "Erarta Museum collection. The catalogue entry gives no acquisition date."
      ],
      "extraUrl": "https://www.erarta.com/en/museum/collection/works/detail/RP30082011002/"
    },
    "show": null,
    "note": [
      "Цифра 2 входит в название картины. При сверке стоит сохранить и десятые доли сантиметра в обоих измерениях.",
      "The numeral 2 is part of the title. Both measurements are recorded to the nearest millimetre."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-sopina-angel",
    "artist": "Yulia Sopina",
    "artistRu": "Юлия Сопина",
    "title": "Angel",
    "titleRu": "Ангел",
    "year": "2008",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "size": "110 × 80 cm",
    "collection": {
      "venueId": "spb-erarta",
      "url": "https://www.erarta.com/ru/museum/collection/works/detail/Y131219007/",
      "provenance": [
        "Собрание музея Эрарта. Дата поступления в карточке не указана.",
        "Erarta Museum collection. The catalogue entry gives no acquisition date."
      ],
      "extraUrl": "https://www.erarta.com/en/museum/collection/works/detail/Y131219007/"
    },
    "show": null,
    "note": [
      "У Юлии Сопиной «Ангел» написан маслом в 2008 году. В том же собрании есть металлический «Ангел» Дмитрия Гутова 2012 года.",
      "Sopina painted Angel in oils in 2008. The collection also includes a metal Angel by Dmitry Gutov from 2012."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-savrasov-pioneer",
    "artist": "Evgeniy Savrasov",
    "artistRu": "Евгений Саврасов",
    "title": "Pioneer Girl",
    "titleRu": "Пионерка",
    "year": "1967",
    "medium": [
      "холст, авторская техника",
      "author’s technique on canvas"
    ],
    "size": "110 × 132 cm",
    "collection": {
      "venueId": "spb-erarta",
      "url": "https://www.erarta.com/ru/museum/collection/works/detail/Y090703001/",
      "provenance": [
        "Собрание музея Эрарта. Дата поступления в карточке не указана.",
        "Erarta Museum collection. The catalogue entry gives no acquisition date."
      ],
      "extraUrl": "https://www.erarta.com/en/museum/collection/works/detail/Y090703001/"
    },
    "show": null,
    "note": [
      "В графе техники музей указывает авторскую технику на холсте. Состав красочного слоя не раскрыт.",
      "Erarta describes the artist’s own technique on canvas. The entry does not specify the pigments or binder."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-gorban-conscripts",
    "artist": "Pyotr Gorban",
    "artistRu": "Петр Горбань",
    "title": "Conscripts",
    "titleRu": "Призывники",
    "year": "1985",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "size": "151 × 296 cm",
    "collection": {
      "venueId": "spb-erarta",
      "url": "https://www.erarta.com/ru/museum/collection/works/detail/G081009403/",
      "provenance": [
        "Собрание музея Эрарта. Дата поступления в карточке не указана.",
        "Erarta Museum collection. The catalogue entry gives no acquisition date."
      ],
      "extraUrl": "https://www.erarta.com/en/museum/collection/works/detail/G081009403/"
    },
    "show": null,
    "note": [
      "Ширина «Призывников» почти вдвое больше высоты. Эрарта указывает единый размер всего холста.",
      "Conscripts is nearly twice as wide as it is high. Erarta gives one measurement for the entire canvas."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-nikiforov-repair",
    "artist": "Yuri Nikiforov",
    "artistRu": "Юрий Никифоров",
    "title": "Repairing the Destroyed Surface",
    "titleRu": "Ремонт разрушенной поверхности",
    "year": "2008",
    "medium": [
      "холст, смешанная техника",
      "mixed media on canvas"
    ],
    "size": "180 × 309 cm",
    "collection": {
      "venueId": "spb-erarta",
      "url": "https://www.erarta.com/ru/museum/collection/works/detail/Y080711001/",
      "provenance": [
        "Собрание музея Эрарта. Дата поступления в карточке не указана.",
        "Erarta Museum collection. The catalogue entry gives no acquisition date."
      ],
      "extraUrl": "https://www.erarta.com/en/museum/collection/works/detail/Y080711001/"
    },
    "show": null,
    "note": [
      "Слово «ремонт» входит в название картины 2008 года. Музей описывает технику работы как смешанную.",
      "The word “repairing” is part of the title of this 2008 painting. The museum describes the technique as mixed media."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-rybakov-shore",
    "artist": "Nikolai Rybakov",
    "artistRu": "Николай Рыбаков",
    "title": "Melancholy at the Shore",
    "titleRu": "Тоскующий на берегу",
    "year": "2013",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "size": "110 × 110 cm",
    "collection": {
      "venueId": "spb-erarta",
      "url": "https://www.erarta.com/ru/museum/collection/works/detail/Y250714001/",
      "provenance": [
        "Собрание музея Эрарта. Дата поступления в карточке не указана.",
        "Erarta Museum collection. The catalogue entry gives no acquisition date."
      ],
      "extraUrl": "https://www.erarta.com/en/museum/collection/works/detail/Y250714001/"
    },
    "show": null,
    "note": [
      "Квадратный формат помогает узнать работу Рыбакова. Каждая сторона холста составляет 110 см.",
      "The square format helps identify Rybakov’s painting. Each side measures 110 cm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-zubkov-pier",
    "artist": "Gennady Zubkov",
    "artistRu": "Геннадий Зубков",
    "title": "By the Pier",
    "titleRu": "У причала",
    "year": "1967–1994",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "size": "180 × 200 cm",
    "collection": {
      "venueId": "spb-erarta",
      "url": "https://www.erarta.com/ru/museum/collection/works/detail/Y110323001/",
      "provenance": [
        "Собрание музея Эрарта. Дата поступления в карточке не указана.",
        "Erarta Museum collection. The catalogue entry gives no acquisition date."
      ],
      "extraUrl": "https://www.erarta.com/en/museum/collection/works/detail/Y110323001/"
    },
    "show": null,
    "note": [
      "Музей датирует «У причала» интервалом 1967–1994. Обе даты относятся к созданию картины.",
      "Erarta dates By the Pier to 1967–1994. Both dates refer to the making of the painting."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-volosenkov-venus",
    "artist": "Felix Volosenkov",
    "artistRu": "Феликс Волосенков",
    "title": "Venus of Sverdlovsk",
    "titleRu": "Свердловская Венера",
    "year": "1967",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "size": "75 × 200 cm",
    "collection": {
      "venueId": "spb-erarta",
      "url": "https://www.erarta.com/ru/museum/collection/works/detail/H080517005/",
      "provenance": [
        "Собрание музея Эрарта. Дата поступления в карточке не указана.",
        "Erarta Museum collection. The catalogue entry gives no acquisition date."
      ],
      "extraUrl": "https://www.erarta.com/en/museum/collection/works/detail/H080517005/"
    },
    "show": null,
    "note": [
      "У этой «Венеры» вытянутый горизонтальный формат. При высоте 75 см ширина холста достигает двух метров.",
      "This Venus occupies a long horizontal canvas two metres wide and only 75 cm high."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-chahal-popolo",
    "artist": "Gor Chahal",
    "artistRu": "Гор Чахал",
    "title": "Untitled",
    "titleRu": "Без названия",
    "year": "1992",
    "medium": [
      "бумага, чернила",
      "ink on paper"
    ],
    "size": "77.1 × 108.2 × 3.2 cm",
    "collection": {
      "venueId": "msk-garage",
      "url": "https://garagemca.org/collection/catalogue/CT512",
      "provenance": [
        "Дар Антона Белова, 2026.",
        "Gift of Anton Belov, 2026."
      ],
      "inventory": "МСИГ_ОФ_420_Г_435"
    },
    "show": null,
    "note": [
      "Чахал изобразил площадь Пьяцца-дель-Пополо с обелиском и фонтанами. У другого рисунка 1992 года с тем же названием в центре внимания городские ворота.",
      "Chahal depicts Piazza del Popolo with its obelisk and fountains. Another untitled drawing from 1992 focuses on the city gate."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-yakhnin-self-portrait-one",
    "artist": "Andrei Yakhnin",
    "artistRu": "Андрей Яхнин",
    "title": "Self-Portrait No. 1",
    "titleRu": "Автопортрет № 1",
    "year": "1990",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "size": "140 × 130 cm",
    "collection": {
      "venueId": "msk-garage",
      "url": "https://garagemca.org/collection/catalogue/CT513",
      "provenance": [
        "Дар Антона Белова, 2026.",
        "Gift of Anton Belov, 2026."
      ],
      "inventory": "МСИГ_ОФ_375/2_Ж_90",
      "extraUrl": "https://garagemca.org/open-storage"
    },
    "show": null,
    "note": [
      "Год и размеры у двух автопортретов совпадают. Первый имеет инвентарный номер с окончанием Ж_90. Сроки открытого хранения музей не указывает.",
      "Both self-portraits share the same date and dimensions. The inventory number for the first ends in Ж_90. Garage gives no dates for its open storage display."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-yakhnin-self-portrait-two",
    "artist": "Andrei Yakhnin",
    "artistRu": "Андрей Яхнин",
    "title": "Self-Portrait No. 2",
    "titleRu": "Автопортрет № 2",
    "year": "1990",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "size": "140 × 130 cm",
    "collection": {
      "venueId": "msk-garage",
      "url": "https://garagemca.org/collection/catalogue/CT514",
      "provenance": [
        "Дар Антона Белова, 2026.",
        "Gift of Anton Belov, 2026."
      ],
      "extraUrl": "https://garagemca.org/open-storage"
    },
    "show": null,
    "note": [
      "Номер 2 входит в название. Инвентарный номер музей не публикует. Пометка «Открытое хранение» относится к сменной экспозиции без указанных для картины дат.",
      "No. 2 forms part of the title. The museum gives no inventory number. Open storage is a rotating display and no dates are given for this canvas."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-sotnikov-map-leningrad",
    "artist": "Ivan Sotnikov",
    "artistRu": "Иван Сотников",
    "title": "Paradise. Map of Leningrad",
    "titleRu": "Рай. Карта Ленинграда",
    "year": "1987",
    "medium": [
      "холст, масло",
      "oil on canvas"
    ],
    "size": "150 × 200 cm",
    "collection": {
      "venueId": "msk-garage",
      "url": "https://garagemca.org/collection/catalogue/CT515",
      "provenance": [
        "Музей приобрёл картину у Ники Войтяцкой в 2026 году.",
        "Acquired from Nika Voityatskaya in 2026."
      ],
      "inventory": "МСИГ_ОФ_486_Ж_167",
      "extraUrl": "https://garagemca.org/open-storage"
    },
    "show": null,
    "note": [
      "Сотников соединяет на одной карте день и ночь, лето и зиму. Музей отмечает «Открытое хранение», но дат показа картины не приводит.",
      "Sotnikov brings day and night, summer and winter together on one map. The museum lists the painting in open storage without specifying display dates."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-mironenko-farewell",
    "artist": "Vladimir Mironenko",
    "artistRu": "Владимир Мироненко",
    "title": "Farewell, Executive Committee",
    "titleRu": "Прощай, исполком",
    "year": "1986",
    "medium": [
      "холст, масло, ацетатный лак",
      "oil and acetate varnish on canvas"
    ],
    "size": "96 × 605 cm",
    "collection": {
      "venueId": "msk-garage",
      "url": "https://garagemca.org/collection/catalogue/CT516",
      "provenance": [
        "Музей приобрёл работу у художника в 2026 году.",
        "Acquired from the artist in 2026."
      ],
      "inventory": "МСИГ_ОФ_484_Ж_165"
    },
    "show": null,
    "note": [
      "Впервые полотно показали в Битцевском парке 30 ноября 1986 года. Для показа на открытом воздухе Мироненко выбрал крупные фигуры и холст длиной более шести метров.",
      "The painting was first shown in Bitsa Park on 30 November 1986. Mironenko chose large figures and a canvas over six metres long for the outdoor setting."
    ],
    "checked": "2026-12-15"
  }
];
/** @type {OnViewEvent[]} */
const OV_EVENTS=[
  {
    "id": "exhibition-hockney-pool",
    "venueId": "paris-fondation-louis-vuitton",
    "category": "exhibition",
    "title": [
      "Дэвид Хокни 25",
      "David Hockney 25"
    ],
    "from": "2025-04-09",
    "to": "2025-09-01",
    "url": "https://www.fondationlouisvuitton.fr/en/events/david-hockney-25",
    "description": [
      [
        "Хокни сам участвовал в отборе более четырёхсот работ за семь десятилетий. Рядом с ранней живописью в залах появились рисунки на iPad и видеоинсталляции.",
        "Hockney helped select more than four hundred works spanning seven decades. The galleries brought his early paintings together with iPad drawings and video installations."
      ],
      [
        "Пресс-релиз фонда называет две картины с бассейном. В A Bigger Splash 1967 года виден всплеск воды. В Portrait of an Artist 1972 года один человек плывёт, второй смотрит на него с края бассейна.",
        "The Fondation’s press release names two pool paintings. A Bigger Splash from 1967 shows water rising into the air. In Portrait of an Artist from 1972, a man at the poolside watches a swimmer."
      ]
    ],
    "workIds": [
      "hockney-pool"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "exhibition-rothko-no-7",
    "venueId": "paris-fondation-louis-vuitton",
    "category": "exhibition",
    "title": [
      "Марк Ротко",
      "Mark Rothko"
    ],
    "from": "2023-10-18",
    "to": "2024-04-02",
    "url": "https://www.fondationlouisvuitton.fr/en/events/mark-rothko",
    "description": [
      [
        "Ретроспектива начиналась с городских сцен и ранней фигуративной живописи. Хронологическая развеска позволяла проследить, как место фигур постепенно занимали большие цветовые поля.",
        "The retrospective opened with city scenes and early figurative paintings. The chronological hang showed how large fields of colour gradually took the place of figures."
      ],
      [
        "Ротко не раз давал картинам один и тот же номер. В каталоге фонда у No. 7 указаны год создания, 1951-й, и точный размер холста, 240,7 × 138,7 см.",
        "Rothko used the same numbers for different paintings. The Fondation’s caption identifies No. 7 by its date, 1951, and by the dimensions of the canvas, 240.7 × 138.7 cm."
      ]
    ],
    "workIds": [
      "rothko-no-7"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "gustave-fayet-paris",
    "venueId": "paris-fondation-louis-vuitton",
    "category": "exhibition",
    "title": [
      "Гюстав Файе. Коллекционер и художник",
      "Gustave Fayet. Collector and Designer"
    ],
    "from": "2026-10-09",
    "to": "2027-03-08",
    "url": "https://www.fondationlouisvuitton.fr/en/events/gustave-fayet-collector-designer-icons-of-modern-art",
    "description": [
      [
        "В Париже впервые за столетие собрали вместе более 250 произведений из разошедшейся по миру коллекции Гюстава Файе. Вторую часть выставки составляют 374 работы самого Файе.",
        "More than 250 works from Gustave Fayet’s dispersed collection are reunited in Paris for the first time in a century. The second part of the exhibition presents 374 works by Fayet himself."
      ],
      [
        "О дружбе с Одилоном Редоном рассказывает заказ для аббатства Фонфруад на юге Франции. Файе предложил художнику создать для аббатства монументальный декоративный ансамбль.",
        "Fayet’s friendship with Odilon Redon led to a commission for Fontfroide Abbey in southern France. Fayet invited the artist to design a monumental decorative scheme for the abbey."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "exhibition-bacon-oresteia",
    "venueId": "london-royal-academy",
    "category": "exhibition",
    "title": [
      "Фрэнсис Бэкон. Человек и зверь",
      "Francis Bacon. Man and Beast"
    ],
    "from": "2022-01-29",
    "to": "2022-04-17",
    "url": "https://www.royalacademy.org.uk/exhibition/francis-bacon",
    "description": [
      [
        "Королевская академия проследила, как Бэкон изображал движение человеческого тела, наблюдая за животными. В восьмом зале кураторы собрали триптихи.",
        "The Royal Academy explored how Bacon’s observations of animals informed his paintings of the human body in motion. The curators brought his triptychs together in Gallery 8."
      ],
      [
        "На левой створке триптиха по «Орестее» Эсхила есть мотив, навеянный фотографией ныряющего пеликана. В путеводителе работа 1981 года стоит под номером 55.",
        "A photograph of a diving pelican inspired a motif on the left panel of the triptych after Aeschylus’s Oresteia. The guide lists the 1981 work as number 55."
      ]
    ],
    "workIds": [
      "bacon-oresteia"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "exhibition-marshall-past-times",
    "venueId": "london-royal-academy",
    "category": "exhibition",
    "title": [
      "Керри Джеймс Маршалл. Истории",
      "Kerry James Marshall. The Histories"
    ],
    "from": "2025-09-20",
    "to": "2026-01-18",
    "url": "https://www.royalacademy.org.uk/exhibition/kerry-james-marshall",
    "description": [
      [
        "На выставке в Берлингтон-хаусе Маршалл обращался к истории живописи, комиксам и собственным воспоминаниям. В Past Times семья отдыхает у озера в чикагском парке.",
        "The Burlington House exhibition traced Marshall’s references to art history, comics and his own memories. In Past Times, a family relaxes beside a lake in a Chicago park."
      ],
      [
        "Над радиоприёмниками художник поместил строки из песен The Temptations и Снуп Догга. В путеводителе академии эта сцена описана как работа 1997 года, выполненная акрилом и коллажем на холсте.",
        "Lines from songs by The Temptations and Snoop Dogg rise above the radios. The Academy’s guide identifies the scene as a 1997 work in acrylic and collage on canvas."
      ]
    ],
    "workIds": [
      "marshall-past-times"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "peggy-guggenheim-london",
    "venueId": "london-royal-academy",
    "category": "exhibition",
    "title": [
      "Пегги Гуггенхайм в Лондоне. Как складывалась коллекция",
      "Peggy Guggenheim in London. The Making of a Collector"
    ],
    "from": "2026-11-21",
    "to": "2027-03-14",
    "url": "https://www.royalacademy.org.uk/exhibition/peggy-guggenheim-in-london",
    "description": [
      [
        "В январе 1938 года Пегги Гуггенхайм открыла свою первую галерею на Корк-стрит рядом с Королевской академией. За полтора года Guggenheim Jeune провела больше двадцати выставок.",
        "In January 1938 Peggy Guggenheim opened her first gallery on Cork Street, just around the corner from the Royal Academy. Guggenheim Jeune hosted more than twenty exhibitions in eighteen months."
      ],
      [
        "Здесь состоялась первая персональная выставка Василия Кандинского в Великобритании. В нынешней экспозиции произведения из ранних показов галереи соседствуют с другими работами того времени.",
        "The gallery gave Vasily Kandinsky his first solo exhibition in Britain. The Academy brings works from those early displays together with related pieces from the same period."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "exhibition-raphael-muse",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Рафаэль. Возвышенная поэзия",
      "Raphael. Sublime Poetry"
    ],
    "from": "2026-03-29",
    "to": "2026-06-28",
    "url": "https://www.metmuseum.org/exhibitions/raphael-sublime-poetry",
    "description": [
      [
        "Метрополитен-музей показал, как Рафаэль готовил композиции для фресок. Один из листов для «Парнаса» в Ватикане изображает музу Полигимнию.",
        "The Met explored how Raphael prepared compositions for frescoes. One of the sheets for the Vatican’s Parnassus depicts the muse Polyhymnia."
      ],
      [
        "Под линиями чёрного мела сохранились следы проколов и нажима стилуса. Эти детали помогают узнать рисунок, который в аукционном каталоге назван «Голова музы».",
        "Beneath the black chalk are pounce marks and traces of a stylus. These details help identify the drawing catalogued at auction as Head of a Muse."
      ]
    ],
    "workIds": [
      "raphael-muse"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "krasner-pollock-new-york",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Краснер и Поллок. Длящееся прошлое",
      "Krasner and Pollock. Past Continuous"
    ],
    "from": "2026-10-04",
    "to": "2027-01-31",
    "url": "https://www.metmuseum.org/exhibitions/krasner-and-pollock-past-continuous",
    "description": [
      [
        "В зале 899 Метрополитен-музея собрано более 120 произведений Ли Краснер и Джексона Поллока. Название выставке дала картина Краснер Past Continuous 1976 года.",
        "Gallery 899 at The Met brings together more than 120 works by Lee Krasner and Jackson Pollock. The exhibition takes its title from Krasner’s 1976 painting Past Continuous."
      ],
      [
        "Оба художника искали способ передать движение в абстрактной живописи. Можно сравнить, как Поллок разбрызгивал краску и как Краснер перерабатывала формы, подсказанные природой.",
        "Both artists explored motion in abstraction. Look at the paths of Pollock’s drips of paint alongside the forms Krasner drew from the natural world."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "christies-21st-century-may-2024",
    "venueId": "new-york-christies",
    "category": "auction",
    "title": [
      "Christie’s. Вечерние торги искусством XXI века",
      "Christie’s 21st Century Evening Sale"
    ],
    "from": "2024-05-14",
    "to": "2024-05-14",
    "url": "https://www.christies.com/auction/auction-23171-nyr/browse-lots",
    "description": [
      [
        "Для пилотной выборки ON VIEW выбраны нью-йоркские торги Christie’s. В выборку вошли первые десять проданных картин по порядку каталога, от лота 27A Эрнста Ёдзи Йегера до лота 36A Жан-Мишеля Баския.",
        "This New York sale is the starting point for the ON VIEW pilot. The sample follows the first ten paintings sold in catalogue order, from lot 27A by Ernst Yohji Jaeger to lot 36A by Jean-Michel Basquiat."
      ],
      [
        "В карточках сохранены все десять результатов, включая работы без подтверждённой выставки. Для каждого лота сведения о показах проверены отдельно от цены продажи.",
        "The record keeps all ten results, including works with no confirmed exhibition. Each painting’s display history was checked independently of the sale price."
      ]
    ],
    "workIds": [
      "jaeger-two-windows",
      "yamaguchi-sally",
      "fratino-flower-market",
      "peyton-matthew",
      "marshall-black-tony",
      "mehretu-mumbaphilia",
      "yiadom-boakye-black-allegiance",
      "hodges-service",
      "wong-mikey-pinero",
      "basquiat-popeye"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "basel-duebi-mueller",
    "venueId": "basel-kunstmuseum",
    "category": "exhibition",
    "title": [
      "Ван Гог, Ходлер и кабриолет",
      "Van Gogh, Hodler, and a Cabriolet"
    ],
    "from": "2026-09-19",
    "to": "2027-02-07",
    "url": "https://kunstmuseumbasel.ch/en/exhibitions/2026/van-gogh-hodler-und-ein-cabriolet",
    "description": [
      [
        "Гертруда Дюби-Мюллер собирала живопись, фотографировала и позировала Фердинанду Ходлеру. В корпусе Neubau около восьмидесяти произведений из её собрания дополнены фотографиями и документами.",
        "Gertrud Dübi-Müller collected paintings, took photographs and sat for Ferdinand Hodler. In the Neubau, photographs and documents accompany around eighty works from her collection."
      ],
      [
        "Одной из её первых покупок стал «Портрет Шарля-Эльзеара Трабюка» Ван Гога 1889 года. С Ходлером её связывала дружба. В одном из писем он просил её ездить помедленнее.",
        "One of her earliest purchases was Van Gogh’s 1889 Portrait of Charles-Elzéard Trabuc. Hodler became a friend and wrote to her urging her to drive more slowly."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "lichtenstein-prints-basel",
    "venueId": "basel-kunstmuseum",
    "category": "exhibition",
    "title": [
      "Рой Лихтенштейн. Сладких снов, детка!",
      "Roy Lichtenstein. Sweet Dreams, Baby!"
    ],
    "from": "2026-08-22",
    "to": "2027-03-14",
    "url": "https://kunstmuseumbasel.ch/en/exhibitions/2026/roy-lichtenstein-sweet-dreams-baby",
    "description": [
      [
        "В корпусе Neubau показано около пятидесяти листов печатной графики Роя Лихтенштейна. Поводом для выставки стал дар фонда художника графическому собранию музея.",
        "The Neubau presents around fifty prints by Roy Lichtenstein. A gift from the artist’s foundation to the museum’s Department of Prints and Drawings prompted the exhibition."
      ],
      [
        "В этих листах можно проследить, как художник увеличивал фрагменты комиксов и переносил в искусство образы с витрин и рекламных проспектов. Многие оттиски публика видит впервые.",
        "The prints show how Lichtenstein enlarged details from comics and borrowed imagery from shop windows and advertising brochures. Many are on public display for the first time."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "biennale-arte-2026",
    "venueId": "venice-giardini",
    "category": "exhibition",
    "title": [
      "Венецианская биеннале. В минорных тональностях",
      "Biennale Arte 2026. In Minor Keys"
    ],
    "from": "2026-05-09",
    "to": "2026-11-22",
    "url": "https://www.labiennale.org/en/art/2026",
    "description": [
      [
        "В названии 61-й международной художественной выставки куратор Койо Куо обратилась к музыке. В своём вступлении она предложила посетителям замедлиться и услышать звуки, теряющиеся в общем шуме.",
        "Curator Koyo Kouoh turned to music for the title of the 61st International Art Exhibition. Her introduction invited visitors to slow down and listen for sounds lost in the surrounding noise."
      ],
      [
        "Вход со стороны виале Тренто вёл в сады Джардини. Другие части проекта разместились в Арсенале, на площадках по всей Венеции и в Форте-Маргера.",
        "The Viale Trento entrance led into the Giardini. Other parts of the exhibition occupied the Arsenale, sites across Venice and Forte Marghera."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "biennale-architettura-2027",
    "venueId": "venice-giardini",
    "category": "exhibition",
    "title": [
      "Венецианская биеннале архитектуры. Двадцатая выставка",
      "20th International Architecture Exhibition"
    ],
    "from": "2027-05-08",
    "to": "2027-11-21",
    "url": "https://www.labiennale.org/en/architecture/2027",
    "description": [
      [
        "Кураторами выставки стали Ван Шу и Лу Вэньюй. Вместе они основали бюро Amateur Architecture Studio в 1997 году и участвовали в создании архитектурной школы Китайской академии искусств.",
        "Wang Shu and Lu Wenyu are curating the exhibition. They founded Amateur Architecture Studio in 1997 and helped establish the School of Architecture at the China Academy of Art."
      ],
      [
        "Для публики выставка откроется 8 мая, после двух дней предварительных показов. Основные площадки находятся в садах Джардини и в Арсенале.",
        "The exhibition opens to the public on 8 May after two preview days. The principal venues are the Giardini and the Arsenale."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "turner-tokyo",
    "venueId": "tokyo-nmwa",
    "category": "exhibition",
    "title": [
      "Тёрнер. Возвышенное в диалоге с современным искусством",
      "Turner. Painting the Sublime, in Dialogue with Contemporary Art"
    ],
    "from": "2026-10-24",
    "to": "2027-02-21",
    "url": "https://www.nmwa.go.jp/en/exhibitions/2026turner.html",
    "description": [
      [
        "Из лондонской галереи Тейт в Токио привезли более восьмидесяти произведений Уильяма Тёрнера. В живописи и акварелях художник наблюдает за светом, морскими бурями и дымом промышленной эпохи.",
        "More than eighty works by J. M. W. Turner have travelled to Tokyo from Tate in London. His paintings and watercolours trace changes in light, storms at sea and the smoke of industrialisation."
      ],
      [
        "В каждом разделе произведения Тёрнера соседствуют с послевоенными и современными работами. Сравнение помогает увидеть, как разные художники передают масштаб природных явлений.",
        "Each section pairs Turner with post-war and contemporary artists. The juxtapositions show how different artists convey the scale of natural forces."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "matisse-tokyo",
    "venueId": "tokyo-nmwa",
    "category": "exhibition",
    "title": [
      "Матисс. Поэзия чёрного и белого",
      "Matisse. The Poetry of Black and White"
    ],
    "from": "2027-03-20",
    "to": "2027-07-19",
    "url": "https://www.nmwa.go.jp/en/exhibitions/2027matisse.html",
    "description": [
      [
        "В зале временных выставок музей представит эстампы и другие произведения Анри Матисса. Большинство работ предоставит Фонд Пьера и Таны Матисс.",
        "The museum’s Special Exhibition Wing will present prints and other works by Henri Matisse. Most will come from the Pierre and Tana Matisse Foundation."
      ],
      [
        "Название выставки предлагает всмотреться в отношения линии и пустого пространства. На листе бумаги белое поле участвует в построении формы наравне с чёрным штрихом.",
        "The title invites a closer look at the space around a line. On a sheet of paper the white ground helps to shape a form as much as a black stroke does."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "oberton-moscow-2026",
    "venueId": "msk-ton-centre",
    "category": "auction",
    "title": [
      "«Обертон». Ярмарка графики Cosmoscow",
      "Oberton. Cosmoscow’s Works on Paper Fair"
    ],
    "from": "2026-12-04",
    "to": "2026-12-06",
    "url": "https://www.cosmoscow.com/ru/news/174/",
    "description": [
      [
        "На второй ярмарке «Обертон» в ТОН-ЦЕНТРЕ собрались 39 галерей. В Москву приехали галеристы из Петербурга, Нижнего Новгорода, Воронежа и Владивостока.",
        "The second edition of Oberton brought 39 galleries to the TON Centre. Galleries travelled to Moscow from Saint Petersburg, Nizhny Novgorod, Voronezh and Vladivostok."
      ],
      [
        "Галерея Anna Nova показывала Александру Гарт, а работы Виктора Пивоварова можно было увидеть сразу на двух стендах, Iragui и «ПЛЮС». В календаре указаны дни очной ярмарки.",
        "Anna Nova showed works by Alexandra Gart, while Iragui and PLUS both exhibited Viktor Pivovarov. The dates refer to the fair at the venue."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "ges2-twenty-thousand-years",
    "venueId": "msk-ges-2",
    "category": "exhibition",
    "title": [
      "Вещи, идолы, бананы. 20 000 лет скульптуры",
      "Things, Idols, Bananas. 20,000 Years of Sculpture"
    ],
    "from": "2026-12-04",
    "to": "2027-04-04",
    "url": "https://ges-2.org/projects/things-idols-bananas",
    "description": [
      [
        "В пространстве «Проспект» Франческо Бонами и Дмитрий Белкин собрали более пятидесяти произведений. Их история скульптуры начинается с палеолитических венер и доходит до «Комедианта» Маурицио Каттелана.",
        "Francesco Bonami and Dmitry Belkin have brought together more than fifty works in the Prospekt space. Their history of sculpture runs from Palaeolithic Venus figures to Maurizio Cattelan’s Comedian."
      ],
      [
        "Что меняется, когда у скульптуры появляется ещё одна версия? Рядом с ранними отливками и авторскими репликами можно увидеть уменьшенную «Большую глину № 4» Урса Фишера.",
        "What changes when a sculpture exists in more than one version? The exhibition includes early casts, artists’ replicas and a smaller version of Urs Fischer’s Big Clay No. 4."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "ges2-five-years-moscow",
    "venueId": "msk-ges-2",
    "category": "date",
    "title": [
      "Пять лет в городе. Юбилейная программа «ГЭС-2»",
      "Five Years in the City. GES-2 anniversary programme"
    ],
    "from": "2026-12-01",
    "to": "2026-12-19",
    "url": "https://ges-2.org/five-years-in-the-city-programme",
    "description": [
      [
        "К пятилетию Дома культуры участники городских лабораторий представляют свои фильмы и звуковые работы. Показы и прослушивания дополняют архивную выставку «Пять лет в городе».",
        "Participants in the urban workshops are presenting films and sound works for the House of Culture’s fifth anniversary. These screenings and listening sessions accompany the archive exhibition Five Years in the City."
      ],
      [
        "19 декабря в 18:30 в Актовом зале покажут фильм «Минус два». Слава Федоров и Генрих Игнатов больше полутора лет наблюдали за московскими клубами зимнего плавания. После показа зрители смогут обсудить фильм с авторами.",
        "At 18:30 on 19 December the Assembly Hall will screen Minus Two. Slava Fedorov and Genrikh Ignatov spent over eighteen months with Moscow winter swimming clubs. The filmmakers will join a discussion afterwards."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "maslyaev-art-system-lecture",
    "venueId": "msk-garage",
    "category": "lecture",
    "title": [
      "Алексей Масляев о российском искусстве на рубеже 1980–1990-х",
      "Alexey Maslyaev on Russian art at the turn of the 1990s"
    ],
    "from": "2026-12-17",
    "to": "2026-12-17",
    "url": "https://garagemca.org/event/alexey-maslyaev-s-lecture-the-russian-art-system-in-the-individual-and-collective-imagination-at-the-turn-of-the-1980s-and-1990s",
    "description": [
      [
        "Как изменилось представление художников о своей профессии, когда для советского андеграунда открылись публичные выставочные залы? Алексей Масляев обратится к 1989–1991 годам, которым посвящён проект «Другие диапазоны».",
        "How did artists see their profession once public exhibition spaces opened to the Soviet underground? Alexey Maslyaev revisits the years 1989 to 1991, the focus of the museum’s project Other Ranges."
      ],
      [
        "Отдельный сюжет лекции посвящён галерее в Трёхпрудном переулке. На примере её проектов 1991–1993 годов куратор расскажет, как художники создавали своё сообщество. Начало в 19:30 в лектории музея.",
        "Maslyaev examines how artists built a community through the projects of the gallery on Tryokhprudny Lane between 1991 and 1993. The talk begins at 19:30 in the museum auditorium."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "sovcom-auction-203",
    "venueId": "msk-sovcom",
    "category": "auction",
    "title": [
      "«Совком». Аукцион сезона № 203",
      "Sovcom. Season Auction No. 203"
    ],
    "from": "2027-02-04",
    "to": "2027-02-04",
    "url": "https://sovcom.ru/auktsiony/budushchiy-auktsion-203-auktsion-sezona-4-fevralya-2027-g-shchepkina-28/",
    "description": [
      [
        "В начале каталога московского аукциона стоят два листа Льва Бакста. Лоты 3 и 4 связаны с костюмами для балетов «Голубой бог» и «Дафнис и Хлоя». Оба листа выполнены в технике пошуара.",
        "Two sheets by Léon Bakst appear early in the Moscow catalogue. Lots 3 and 4 are pochoir prints of costume designs for the ballets Le Dieu bleu and Daphnis et Chloé."
      ],
      [
        "За ними следуют венецианская акварель Александра Бенуа и эскиз костюма Мстислава Добужинского к «Евгению Онегину». Это состав предварительного каталога. Результаты станут известны после торгов.",
        "The next lots are a Venetian watercolour by Alexandre Benois and Mstislav Dobuzhinsky’s costume design for Eugene Onegin. These entries come from the advance catalogue. Results will follow the sale."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "stage-of-action-manege",
    "venueId": "spb-manege",
    "category": "exhibition",
    "title": [
      "Сцена действия",
      "Scene of Action"
    ],
    "from": "2026-09-25",
    "to": "2027-02-14",
    "url": "https://manege.spb.ru/events/vystavochnyj-proekt-sczena-dejstviya/",
    "description": [
      [
        "К 150-летию Союза театральных деятелей Манеж собрал более тысячи экспонатов из 98 собраний. Живопись, скульптура, графика и документы помогают представить, что видел зритель в театре разных эпох.",
        "For the 150th anniversary of the Union of Theatre Workers, Manege has brought together over a thousand objects from 98 collections. Paintings, sculpture, drawings and documents evoke what audiences saw in theatres of different eras."
      ],
      [
        "Занавес к «Маскараду» Мейерхольда создали по эскизам Александра Головина. Впервые в музейном зале его дополнили арлекином, верхней частью сценического обрамления.",
        "The curtain for Meyerhold’s Masquerade was made to designs by Alexander Golovin. For the first time in a museum, it appears with the matching valance that framed the top of the stage."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "benois-film-manege",
    "venueId": "spb-manege",
    "category": "premiere",
    "title": [
      "Премьера фильма о выставке «Все Бенуа — Всё Бенуа»",
      "Premiere of the film about the Benois exhibition"
    ],
    "from": "2026-12-11",
    "to": "2026-12-11",
    "url": "https://manege.spb.ru/events/premera-filma-o-vystavke-vse-benua-vsyo-benua/",
    "description": [
      [
        "В аванзале Манежа представили фильм Татьяны Павлычевой о выставке «Все Бенуа — Всё Бенуа». В последние дни работы выставки камера прошла через все залы одним непрерывным планом.",
        "The Manege foyer hosted the premiere of Tatyana Pavlycheva’s film about the Benois exhibition. In the exhibition’s final days, the camera moved through every gallery in a single continuous take."
      ],
      [
        "В фильм вошли кадры демонтажа. На них видно, как произведения из более чем семидесяти музеев и других учреждений покидают залы после закрытия выставки.",
        "The film also follows the exhibition as it is taken down. Works from more than seventy museums and other institutions leave the galleries after the show closes."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "meyerhold-masquerade-lecture",
    "venueId": "spb-manege",
    "category": "lecture",
    "title": [
      "Александр Чепуров о «Маскараде» Мейерхольда",
      "Alexander Chepurov on Meyerhold’s Masquerade"
    ],
    "from": "2026-12-16",
    "to": "2026-12-16",
    "url": "https://manege.spb.ru/events/vystavochnyj-proekt-sczena-dejstviya-lekcyy/",
    "description": [
      [
        "В феврале 1917 года Александринский театр впервые показал «Маскарад» Лермонтова в постановке Всеволода Мейерхольда. Александр Чепуров расскажет о почти тридцатилетней сценической жизни спектакля.",
        "The Alexandrinsky Theatre first staged Vsevolod Meyerhold’s production of Lermontov’s Masquerade in February 1917. Alexander Chepurov will trace its run of nearly thirty years."
      ],
      [
        "В программе лекции есть записи голосов актёров, подлинные костюмы и трёхмерные реконструкции сцен. Начало в 19:00. Для посещения выставки потребуется отдельный билет.",
        "The lecture brings together recordings of the actors’ voices, original costumes and 3D reconstructions of scenes. It starts at 19:00. The exhibition requires a separate ticket."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "night-at-manege-2026",
    "venueId": "spb-manege",
    "category": "date",
    "title": [
      "Ночь в Манеже на выставке «Сцена действия»",
      "A night at Manege. Scene of Action"
    ],
    "from": "2026-12-19",
    "to": "2026-12-20",
    "url": "https://manege.spb.ru/events/noch-v-manezhe-na-vystavke-sczena-dejstviya/",
    "description": [
      [
        "Вечер начнётся 19 декабря в 21:30 с прогулки по выставке. Вместе с Екатериной Беспаловой участники рассмотрят, как живопись, предметы быта и документы помогают читать спектакль в контексте его времени.",
        "The evening starts at 21:30 on 19 December with a tour led by Yekaterina Bespalova. Paintings, everyday objects and documents help place stage productions in their historical setting."
      ],
      [
        "Актёры Александринского театра Олеся Соколова и Виктор Шуралёв проведут тренинг по движению и взаимодействию в пространстве. Ночная программа закончится 20 декабря в 10:00.",
        "Alexandrinsky Theatre actors Olesya Sokolova and Viktor Shuralyov will lead a workshop on movement and interaction in space. The overnight programme ends at 10:00 on 20 December."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "venueId": "msk-pushkin-gallery",
    "title": [
      "Гюстав Файе и русские коллекционеры",
      "Gustave Fayet and Russian Collectors"
    ],
    "url": "https://pushkinmuseum.art/events/archive/2026/exhibitions/gustave_fayet/index.php",
    "category": "exhibition",
    "checked": "2026-12-15",
    "from": "2026-10-09",
    "to": "2027-02-28",
    "id": "pushkin-fayet",
    "description": [
      [
        "В зале 16 собрание Гюстава Файе можно проследить по полотнам Гогена, которые позднее вошли в российские коллекции. Рядом с «Великим Буддой» и «Бродом» музей показывает «Натюрморт с попугаями».",
        "Room 16 traces Gustave Fayet’s collection through Gauguin paintings that later entered Russian collections. The display brings together The Great Buddha, The Ford and Still Life with Parrots."
      ],
      [
        "Файе был и покровителем Одилона Редона. Две его пастели дополняют рассказ о собирателе. Эрмитаж предоставил для выставки «Арену в Арле» Ван Гога и натюрморт Матисса.",
        "Fayet also supported Odilon Redon. Two of Redon’s pastels shed light on that relationship. The Hermitage contributed Van Gogh’s arena scene in Arles and a still life by Matisse."
      ]
    ],
    "workIds": [
      "ru-gauguin-fayet-self-portrait",
      "ru-gauguin-great-buddha",
      "ru-gauguin-ruperupe",
      "ru-gauguin-ford",
      "ru-gauguin-still-life-parrots",
      "ru-vangogh-arles-arena",
      "ru-matisse-tableware-fruit"
    ]
  },
  {
    "venueId": "msk-pushkin-gallery",
    "title": [
      "Искусство про еду",
      "Food in Art"
    ],
    "url": "https://pushkinmuseum.art/events/archive/2026/exhibitions/art_about_food/index.php?lang=ru",
    "category": "exhibition",
    "checked": "2026-12-15",
    "from": "2026-12-22",
    "to": "2027-03-28",
    "id": "pushkin-food",
    "description": [
      [
        "В семи залах первого этажа Галереи нового искусства путь еды прослеживается от рынка и кухни до накрытого стола. Рядом с картинами и утварью представлены двенадцать рецептов из кулинарных трактатов XVI–XIX веков.",
        "Across seven rooms on the ground floor of the Gallery of Modern Art, the exhibition follows food from market and kitchen to table. Twelve recipes from sixteenth- to nineteenth-century cookbooks accompany paintings and utensils."
      ],
      [
        "В финальном разделе «Пикник» всего один экспонат — «Завтрак на траве» Клода Моне. Кураторы предлагают присмотреться к пирогу на скатерти и сопоставить его с французским рецептом.",
        "The final section, Picnic, contains just one painting, Claude Monet’s Luncheon on the Grass. The curators invite visitors to compare the pie on the cloth with a French recipe."
      ]
    ],
    "workIds": [
      "ru-monet-luncheon-pushkin"
    ]
  },
  {
    "venueId": "msk-pushkin-museum",
    "title": [
      "Маркиза де Помпадур. Триумф рококо",
      "Madame de Pompadour. The Triumph of Rococo"
    ],
    "url": "https://pushkinmuseum.art/events/archive/2026/exhibitions/marquise_de_pompadour/index.php",
    "category": "exhibition",
    "checked": "2026-12-15",
    "from": "2026-12-01",
    "to": "2027-03-14",
    "id": "pushkin-pompadour",
    "description": [
      [
        "В Белом зале, на колоннадах и в залах 19–21 выставка рассказывает о заказах маркизы де Помпадур. Её поддержка связывала придворных художников с мастерами севрского фарфора и французских шпалер.",
        "The White Hall, colonnades and Rooms 19–21 explore Madame de Pompadour’s patronage. Her support connected court artists with the craftspeople of Sèvres and the French tapestry workshops."
      ],
      [
        "«Аллегорию комедии» и «Аллегорию трагедии» Карла Ван Лоо музей датирует одним годом, 1752-м. Пара даёт повод сравнить, как живописец передавал характер двух театральных жанров.",
        "The museum dates Carle van Loo’s Allegory of Comedy and Allegory of Tragedy to 1752. The pair invites a comparison of how the painter conveyed the character of each theatrical genre."
      ]
    ],
    "workIds": []
  },
  {
    "venueId": "msk-pushkin-museum",
    "title": [
      "Линия, ставшая ветром. Японизм в русской цветной гравюре рубежа XIX–XX веков",
      "A Line Turned to Wind. Japonisme in Russian Colour Prints at the Turn of the Twentieth Century"
    ],
    "url": "https://pushkinmuseum.art/events/archive/2026/exhibitions/japonism/index.php?lang=ru",
    "category": "exhibition",
    "checked": "2026-12-15",
    "from": "2026-12-08",
    "to": "2027-02-28",
    "id": "pushkin-japonism",
    "description": [
      [
        "В зале 14а японские ксилографии соседствуют с цветными гравюрами Анны Остроумовой-Лебедевой, Марии Якунчиковой и Вадима Фалилеева. Отправной точкой служат работы Хокусая и Хиросигэ.",
        "In Room 14a, Japanese woodcuts appear alongside colour prints by Anna Ostroumova-Lebedeva, Maria Yakunchikova and Vadim Falileev. Works by Hokusai and Hiroshige provide a starting point."
      ],
      [
        "Здесь можно проследить, как меняется изображение воды, от водоворотов в проливе Наруто у Хокусая до видов с лодками и мостами. Другие разделы посвящены состояниям природы, растениям и животным.",
        "Visitors can trace the treatment of water from Hokusai’s whirlpools in the Naruto Strait to views of boats and bridges. Other sections turn to weather, plants and animals."
      ]
    ],
    "workIds": []
  },
  {
    "venueId": "paris-fondation-louis-vuitton",
    "title": [
      "Коллекция Морозовых. Иконы современного искусства",
      "The Morozov Collection. Icons of Modern Art"
    ],
    "url": "https://www.fondationlouisvuitton.fr/en/events/icones-de-lart-moderne-la-collection-morozov",
    "category": "exhibition",
    "checked": "2026-12-15",
    "from": "2021-09-22",
    "to": "2022-04-03",
    "id": "flv-paris-morozov",
    "description": [
      [
        "В Париже фонд собрал около двухсот работ из коллекций Михаила и Ивана Морозовых. Два портрета Жанны Самари кисти Ренуара позволяют различить покупки братьев. Московский портрет 1877 года принадлежал Ивану, петербургский 1878 года — Михаилу.",
        "The foundation reunited some two hundred works from the collections of Mikhail and Ivan Morozov. Two Renoir portraits of Jeanne Samary distinguish the brothers’ purchases. Ivan owned the 1877 Moscow painting and Mikhail the 1878 portrait now in St Petersburg."
      ],
      [
        "В зале 10 «Прогулка заключённых» Ван Гога получила отдельное пространство. В досье фонда сохранились сведения о покупке картины Иваном Морозовым в октябре 1909 года.",
        "Room 10 gave Van Gogh’s The Prison Courtyard a space of its own. The foundation’s press kit records Ivan Morozov’s acquisition of the painting in October 1909."
      ]
    ],
    "workIds": [
      "ru-vangogh-seascape-saintes-maries",
      "ru-vangogh-prison-courtyard",
      "ru-gauguin-cafe-arles",
      "ru-derain-drying-sails",
      "ru-gauguin-great-buddha",
      "ru-picasso-harlequin-companion",
      "ru-picasso-acrobat-ball",
      "ru-cezanne-bathers-pushkin",
      "ru-matisse-fruit-bronze",
      "ru-renoir-jeanne-samary-pushkin",
      "ru-manet-guinguette",
      "ru-munch-white-night",
      "ru-gauguin-flowers-of-france",
      "ru-renoir-jeanne-samary-full",
      "ru-monet-montgeron-garden",
      "ru-monet-montgeron-pond",
      "ru-gauguin-woman-fruit",
      "ru-cezanne-victoire-hermitage"
    ]
  },
  {
    "venueId": "paris-fondation-louis-vuitton",
    "title": [
      "Иконы современного искусства. Коллекция Щукина",
      "Icons of Modern Art. The Shchukin Collection"
    ],
    "url": "https://www.fondationlouisvuitton.fr/en/events/icons-of-modern-art-the-shchukin-collection",
    "category": "exhibition",
    "checked": "2026-12-15",
    "from": "2016-10-22",
    "to": "2017-03-05",
    "id": "flv-paris-shchukin",
    "description": [
      [
        "При участии ГМИИ и Эрмитажа фонд объединил в Париже 130 произведений из собрания Сергея Щукина. Среди московских работ была «Розовая мастерская» Анри Матисса, написанная в 1911 году.",
        "With loans from the Pushkin Museum and the Hermitage, the foundation reunited 130 works from Sergei Shchukin’s collection in Paris. The Moscow loans included Henri Matisse’s The Pink Studio, painted in 1911."
      ],
      [
        "Заказ Матиссу для лестницы особняка Щукина стал темой видеоинсталляции Питера Гринуэя и Саскии Боддеке. Она возвращала зрителя к обстоятельствам, в которых коллекционер выбирал произведения для своего дома.",
        "A video installation by Peter Greenaway and Saskia Boddeke revisited Shchukin’s commission for the staircase of his Moscow residence. It explored the circumstances in which the collector chose works for his home."
      ]
    ],
    "workIds": [
      "ru-matisse-pink-studio"
    ]
  },
  {
    "id": "shchukin-biography-2019",
    "venueId": "msk-pushkin-museum",
    "category": "exhibition",
    "title": [
      "Щукин. Биография коллекции",
      "Shchukin. Biography of a Collection"
    ],
    "from": "2019-06-19",
    "to": "2019-09-15",
    "url": "https://pushkinmuseum.art/events/archive/2019/exhibitions/shchukin/index.php",
    "description": [
      [
        "В Пушкинском музее собрали полотна из московского особняка Сергея Щукина. Каждый период его увлечений получил свой зал, от первых покупок Моне до раннего Пикассо.",
        "The Pushkin Museum brought together paintings from Sergei Shchukin’s Moscow mansion. Each room explored a phase of his collecting, from his first Monets to early Picasso."
      ],
      [
        "В особняке «Танец» Матисса встречал гостей на лестнице. На Волхонке этому панно из Эрмитажа отвели Белый зал, самое большое пространство музея.",
        "In Shchukin’s home, Matisse’s Dance greeted visitors on the staircase. In Moscow the Hermitage panel had the museum’s largest space, the White Hall, to itself."
      ]
    ],
    "workIds": [
      "ru-matisse-dance"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "brother-ivan-morozov-2022",
    "venueId": "msk-pushkin-museum",
    "category": "exhibition",
    "title": [
      "Брат Иван. Коллекции Михаила и Ивана Морозовых",
      "Brother Ivan. The Collections of Mikhail and Ivan Morozov"
    ],
    "from": "2022-06-28",
    "to": "2022-10-30",
    "url": "https://morozov.pushkinmuseum.art/",
    "description": [
      [
        "В главном здании Пушкинского музея встретились работы из собраний двух братьев. Эрмитаж привёз 67 произведений, Третьяковская галерея — 63.",
        "The Pushkin Museum reunited works collected by two brothers. The State Hermitage lent 67 works and the Tretyakov Gallery contributed 63."
      ],
      [
        "В разделе о Сезанне показали «Голубой пейзаж». В зале Гогена можно было увидеть «Чудесный источник», купленный в Париже на торгах 1895 года ещё до того, как он оказался у Ивана Морозова.",
        "The Cézanne section included Blue Landscape. Gauguin’s section featured The Miraculous Spring, which had changed hands at a Paris auction in 1895 before it entered Ivan Morozov’s collection."
      ]
    ],
    "workIds": [
      "ru-gauguin-nave-nave-moe",
      "ru-cezanne-blue-landscape"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "hermitage-dutch-flemish-met-1988",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Голландская и фламандская живопись из Эрмитажа",
      "Dutch and Flemish Paintings from the Hermitage"
    ],
    "from": "1988-03-26",
    "to": "1988-06-05",
    "url": "https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=5",
    "description": [
      [
        "Метрополитен-музей представил голландскую и фламандскую живопись XVII века из Эрмитажа. Среди займов были «Флора» Рембрандта и «Отцелюбие римлянки» Рубенса.",
        "The Met presented seventeenth-century Dutch and Flemish paintings from the Hermitage. Loans included Rembrandt’s Flora and Rubens’s Roman Charity."
      ],
      [
        "Каталог позволяет проследить путь двух работ. «Жертвоприношение Авраама» Рембрандта и «Пейзаж с возчиками камней» Рубенса поступили в Эрмитаж в 1779 году из английского собрания Уолпола.",
        "The catalogue traces Rembrandt’s Sacrifice of Isaac and Rubens’s Landscape with Stone Carriers to the Walpole collection in England. The Hermitage bought both paintings in 1779."
      ]
    ],
    "workIds": [
      "ru-rembrandt-flora",
      "ru-rembrandt-sacrifice-isaac",
      "ru-rembrandt-holy-family",
      "ru-rubens-roman-charity",
      "ru-rubens-stone-carriers"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "tretyakov-collectors-choice-2026",
    "venueId": "msk-tretyakov-lavrushinsky",
    "category": "exhibition",
    "title": [
      "Выбор коллекционеров. К 170-летию со дня основания Третьяковской галереи",
      "Collectors’ Choices. The Tretyakov Gallery at 170"
    ],
    "from": "2026-06-25",
    "to": "2027-03-21",
    "url": "https://www.tretyakovgallery.ru/exhibitions/o/vybor-kollektsionerov-k-170-letiyu-so-dnya-osnovaniya-tretyakovskoy-galerei/",
    "description": [
      [
        "Маршрут по постоянной экспозиции объединяет работы из собраний Фёдора Прянишникова, Козьмы Солдатёнкова и Павла Третьякова. В залах можно сравнить, какую русскую живопись выбирали три коллекционера XIX века.",
        "This route through the permanent galleries brings together works owned by Fyodor Pryanishnikov, Kozma Soldatyonkov and Pavel Tretyakov. Their choices offer three views of Russian painting in the 19th century."
      ],
      [
        "Взгляните на две картины 1848 года из собрания Прянишникова. Брюллов в автопортрете оставляет в центре внимания лицо и руку, а в «Сватовстве майора» Федотов распределяет действие между несколькими героями.",
        "Two works from Pryanishnikov’s collection date from 1848. Bryullov draws the eye to his face and hand in his self-portrait, while Fedotov divides the action among several figures in The Major’s Marriage Proposal."
      ]
    ],
    "workIds": [
      "ru-fedotov-major",
      "ru-bryullov-self-portrait",
      "ru-jacobi-court-jesters",
      "ru-ivanov-priam",
      "ru-borovikovsky-lopukhina",
      "ru-savrasov-rooks",
      "ru-levitan-eternal-peace"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "tretyakov-polenov-2026",
    "venueId": "msk-tretyakov-lavrushinsky",
    "category": "exhibition",
    "title": [
      "Павел Третьяков и Василий Поленов. К 170-летию Государственной Третьяковской галереи",
      "Pavel Tretyakov and Vasily Polenov. The State Tretyakov Gallery at 170"
    ],
    "from": "2026-07-28",
    "to": "2027-01-17",
    "url": "https://www.tretyakovgallery.ru/exhibitions/o/pavel-tretyakov-i-vasiliy-polenov-k-170-letiyu-gosudarstvennoy-tretyakovskoy-galerei/",
    "description": [
      [
        "В 1876 году Третьяков купил первую для своего собрания картину Поленова «Право господина». Выставка прослеживает, как складывались отношения художника и коллекционера.",
        "Tretyakov bought his first painting by Polenov, The Right of the Master, in 1876. The exhibition traces the relationship between the artist and the collector."
      ],
      [
        "«Московский дворик» и «Бабушкин сад» написаны в 1878 году. В обоих полотнах узнаётся одна московская усадьба. Попробуйте отыскать торец дома в первом пейзаже и фасад во втором.",
        "Moscow Courtyard and Grandmother’s Garden both date from 1878 and depict the same Moscow property. Look for the end wall of the house in the first painting and its façade in the second."
      ]
    ],
    "workIds": [
      "ru-polenov-moscow-courtyard",
      "ru-polenov-grandmothers-garden"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "tretyakov-styles-avant-garde-2026",
    "venueId": "msk-tretyakov-krymsky",
    "category": "exhibition",
    "title": [
      "Стили и направления. От авангарда до цифрового искусства",
      "Styles and Movements. From the Avant-Garde to Digital Art"
    ],
    "from": "2026-11-24",
    "to": "2027-03-28",
    "url": "https://www.tretyakovgallery.ru/exhibitions/o/stili-i-napravleniya-ot-avangarda-do-tsifrovogo-iskusstva/",
    "description": [
      [
        "В залах 60 и 61 на Крымском Валу прослеживаются связи между художественными направлениями XX и начала XXI века. Рядом оказываются мастера, предлагавшие разные ответы на вопрос о задачах живописи.",
        "Galleries 60 and 61 on Krymsky Val trace links between art movements of the 20th and early 21st centuries. The artists offer different answers to the question of what painting can do."
      ],
      [
        "В подборке музея «Весна» Ларионова и «Композиция VII» Кандинского разделены всего годом. Сравните условные фигуры из цикла «Времена года» с тем, как Кандинский строит пространство цветом и линией.",
        "Just one year separates Larionov’s Spring and Kandinsky’s Composition VII in the museum’s selection. Compare the stylised figures from The Seasons with the way Kandinsky builds space through colour and line."
      ]
    ],
    "workIds": [
      "ru-kandinsky-composition-vii"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "tretyakov-vrubel-2021",
    "venueId": "msk-tretyakov-krymsky",
    "category": "exhibition",
    "title": [
      "Михаил Врубель",
      "Mikhail Vrubel"
    ],
    "from": "2021-11-03",
    "to": "2022-03-13",
    "url": "https://www.tretyakovgallery.ru/exhibitions/o/mikhail-vrubel/",
    "description": [
      [
        "На трёх этажах Новой Третьяковки разместили более 300 произведений из 14 музеев. Кураторы выбрали поворотной точкой 1902 год, когда Врубель написал «Демона поверженного».",
        "The New Tretyakov Gallery brought together more than 300 works from 14 museums across three floors. The curators chose 1902, the year Vrubel painted Demon Downcast, as the turning point."
      ],
      [
        "По разные стороны этой даты оказались «Демон (сидящий)» и «Жемчужина». В первой работе художник писал маслом на широком холсте. Во второй соединил на небольшом листе картона гуашь, пастель, уголь и бумажную аппликацию.",
        "Seated Demon and The Pearl fall on either side of that date. Vrubel used oil on a broad canvas for the former and combined gouache, pastel, charcoal and pieces of paper on a small sheet of card for the latter."
      ]
    ],
    "workIds": [
      "ru-vrubel-seated-demon",
      "ru-vrubel-pearl"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "tretyakov-repin-2019",
    "venueId": "msk-tretyakov-krymsky",
    "category": "exhibition",
    "title": [
      "Илья Репин",
      "Ilya Repin"
    ],
    "from": "2019-03-16",
    "to": "2019-08-18",
    "url": "https://www.tretyakovgallery.ru/exhibitions/o/ilya-repin-1/",
    "description": [
      [
        "Ретроспектива охватывала более полувека работы Репина, от 1870-х до конца 1920-х годов. В буклете выставки сохранился план, на котором отмечены тринадцать произведений.",
        "The retrospective covered more than half a century of Repin’s work, from the 1870s to the late 1920s. The exhibition booklet includes a floor plan marking thirteen works."
      ],
      [
        "Под номером 4 на плане стоит «Не ждали» 1884–1888 годов. В другом издании выставки рядом с этим полотном разобран ранний вариант той же композиции. Дата помогает отличить одну работу от другой.",
        "Number 4 on the plan is They Did Not Expect Him, dated 1884–1888. A second exhibition booklet also discusses an early version of the composition. The date helps distinguish the two works."
      ]
    ],
    "workIds": [
      "ru-repin-unexpected-return",
      "ru-repin-baroness",
      "ru-repin-alexander-iii"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-aivazovsky-benois-2026",
    "venueId": "spb-rusmuseum-benois",
    "category": "exhibition",
    "title": [
      "Айвазовский",
      "Aivazovsky"
    ],
    "from": "2026-10-16",
    "to": "2027-05-10",
    "url": "https://rusmuseum.ru/exhibitions/current/ayvazovskiy/",
    "description": [
      [
        "В корпусе Бенуа собраны 120 картин и более 30 графических листов Ивана Айвазовского. «Девятый вал» впервые после комплексной реставрации показывают рядом с другими морскими пейзажами художника.",
        "The Benois Wing brings together 120 paintings and more than 30 works on paper by Ivan Aivazovsky. The Ninth Wave returns to public view after conservation, alongside other seascapes by the artist."
      ],
      [
        "Сопоставьте «Девятый вал» 1850 года и «Волну» 1889 года. Между ними почти сорок лет. В поздней картине, шириной более пяти метров, можно проследить, как меняется масштаб человека на фоне моря.",
        "Compare The Ninth Wave of 1850 with The Wave of 1889. Almost forty years separate them. In the later painting, over five metres wide, look at how the human figures change in scale against the sea."
      ]
    ],
    "workIds": [
      "ru-aivazovsky-ninth-wave",
      "ru-aivazovsky-wave",
      "ru-aivazovsky-creation",
      "ru-aivazovsky-pushkin",
      "ru-aivazovsky-mercury"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kandinsky-160-benois",
    "venueId": "spb-rusmuseum-benois",
    "category": "exhibition",
    "title": [
      "Посвящение Василию Кандинскому. К 160-летию со дня рождения",
      "A Tribute to Wassily Kandinsky on the 160th Anniversary of His Birth"
    ],
    "from": "2026-12-05",
    "to": "2027-02-15",
    "url": "https://rusmuseum.ru/exhibitions/current/posvyashchenie-vasiliyu-kandinskomu-k-160-letiyu-so-dnya-rozhdeniya/",
    "description": [
      [
        "В выставку вошло более 70 работ Кандинского и художников его круга. Основу составили произведения из собрания Русского музея. Отдельный раздел знакомит с современниками художника.",
        "The exhibition brings together over 70 works by Kandinsky and his circle, drawn largely from the Russian Museum. A separate section introduces his contemporaries."
      ],
      [
        "В ранней «Красной церкви» цвет ещё связан с очертаниями здания. В «Двух овалах» 1919 года проследите, как цветовые пятна и линии сами задают движение взгляда.",
        "In the early Red Church, colour still follows the outline of the building. In Two Ovals of 1919, follow the way patches of colour and lines guide the eye."
      ]
    ],
    "workIds": [
      "ru-kandinsky-red-church",
      "ru-kandinsky-two-ovals",
      "ru-kandinsky-saint-george"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-great-women-mikhailovsky",
    "venueId": "spb-rusmuseum-mikhailovsky",
    "category": "exhibition",
    "title": [
      "Великая. Образ женщины в русском искусстве",
      "Great Women in Russian Art"
    ],
    "from": "2026-06-06",
    "to": "2027-01-11",
    "url": "https://rusmuseum.ru/exhibitions/current/velikaya-obraz-zhenshchiny-v-russkom-iskusstve/",
    "description": [
      [
        "Одиннадцать парадных залов Михайловского дворца заняли более 300 произведений. Портреты императриц и великих княгинь соседствуют с изображениями художниц, писательниц, актрис и меценаток.",
        "More than 300 works fill eleven state rooms of the Mikhailovsky Palace. Portraits of empresses and grand duchesses hang alongside images of artists, writers, actresses and patrons."
      ],
      [
        "В портретах Зинаиды Юсуповой и Ольги Орловой работы Серова сравните позы моделей и то, как художник вписывает их в интерьер. Серов написал их с интервалом в девять лет.",
        "Compare the poses and interiors in Serov’s portraits of Zinaida Yusupova and Olga Orlova. The artist completed the two paintings nine years apart."
      ]
    ],
    "workIds": [
      "ru-serov-yusupova",
      "ru-serov-orlova",
      "ru-nesterov-amazon"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-chaliapin-chelyabinsk-2018",
    "venueId": "chelyabinsk-art-gallery",
    "category": "exhibition",
    "title": [
      "Борис Кустодиев. Портрет Ф. И. Шаляпина",
      "Boris Kustodiev. Portrait of Feodor Chaliapin"
    ],
    "from": "2018-09-26",
    "to": "2018-10-21",
    "url": "https://rusmuseum.ru/exhibitions/archive/boris-kustodiev-portrait-of-fyodor-chaliapin/",
    "description": [
      [
        "В челябинской Картинной галерее для одного портрета освободили целую стену. Из Петербурга привезли работу Бориса Кустодиева, где Шаляпин стоит на фоне зимней ярмарки.",
        "Chelyabinsk’s Picture Gallery cleared a wall for a single portrait. The painting from Saint Petersburg shows Feodor Chaliapin against the backdrop of a winter fair."
      ],
      [
        "У портрета есть две авторские версии. В Челябинске показывали уменьшенное повторение 1922 года из Русского музея. Большой холст принадлежит музею-квартире певца в Петербурге.",
        "Kustodiev painted two versions of the portrait. Chelyabinsk showed the smaller version he made in 1922, now in the Russian Museum. The larger canvas is in the singer’s former apartment in Saint Petersburg."
      ]
    ],
    "workIds": [
      "ru-kustodiev-chaliapin"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-patrons-marble-palace-2024",
    "venueId": "spb-rusmuseum-marble",
    "category": "exhibition",
    "title": [
      "Для Славы Всероссийской. Предприниматели и меценаты в России XVIII — начала XX веков",
      "For the Glory of Russia. Entrepreneurs and Patrons from the 18th to the Early 20th Century"
    ],
    "from": "2024-06-06",
    "to": "2024-08-26",
    "url": "https://rusmuseum.ru/exhibitions/archive/dlya-slavy-vserossiyskoy-predprinimateli-i-metsenaty-v-rossii-xviii-nachala-xx-vekov/",
    "description": [
      [
        "Семь залов Мраморного дворца отвели истории русского купечества. Портреты предпринимателей и их близких позволяют проследить судьбы нескольких поколений одной семьи.",
        "Seven rooms of the Marble Palace explored the history of Russian merchants. Portraits of entrepreneurs and their relatives traced the fortunes of families across generations."
      ],
      [
        "«Купчиха за чаем» Кустодиева предлагает иной взгляд на эту среду. Рассмотрите предметы на столе и городской пейзаж за спиной героини. Музей сохранил панорамы выставки в виртуальном туре.",
        "Kustodiev’s Merchant’s Wife at Tea offers another view of this social world. Look at the objects on the table and the town behind the sitter. The museum has preserved panoramic views of the galleries in a virtual tour."
      ]
    ],
    "workIds": [
      "ru-kustodiev-tea",
      "ru-kustodiev-mirror"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "erarta-monakhov-city",
    "venueId": "spb-erarta",
    "category": "exhibition",
    "title": [
      "Рубен Монахов. Сначала был Город",
      "Ruben Monakhov. First There Was the City"
    ],
    "from": "2026-12-11",
    "to": "2027-02-28",
    "url": "https://www.erarta.com/ru/calendar/exhibitions/detail/021226/",
    "description": [
      [
        "Рубен Монахов пишет Петербург маслом. На его полотнах город можно узнать по свету на глухой стене дома или по меняющемуся цвету Невы.",
        "Ruben Monakhov paints St Petersburg in oils. Light on a blank wall or a shift in the colour of the Neva can be enough to identify the city."
      ],
      [
        "Художник оставляет мало примет сегодняшнего дня. Попробуйте определить время постройки соседних домов и время суток по их теням.",
        "The artist leaves few signs of the present day. Try dating the neighbouring buildings and telling the time of day from their shadows."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "russian-impressionism-peterhof",
    "venueId": "msk-russian-impressionism",
    "category": "exhibition",
    "title": [
      "Время музейных поэтов. Вадим Знаменов и его Петергоф",
      "The Age of Museum Poets. Vadim Znamenov and His Peterhof"
    ],
    "from": "2026-10-22",
    "to": "2027-01-24",
    "url": "https://www.rusimp.su/exhibitions",
    "description": [
      [
        "Вадим Знаменов отдал Петергофу 55 лет. В Москве история послевоенного восстановления дворцов рассказана через собрание, которое он помогал формировать.",
        "Vadim Znamenov devoted 55 years to Peterhof. In Moscow, the collection he helped build tells the story of the post-war restoration of the palaces."
      ],
      [
        "Из фондов Петергофа привезли работы Александра Бенуа, Зинаиды Серебряковой и Бориса Кустодиева. Среди видов самого парка — «Гуляние в Петергофе» Василия Кучумова 1921 года.",
        "Peterhof has lent works by Alexandre Benois, Zinaida Serebriakova and Boris Kustodiev. Views of the grounds include Vasily Kuchumov’s A Stroll in Peterhof from 1921."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "mamm-metro",
    "venueId": "msk-mamm",
    "category": "exhibition",
    "title": [
      "Метро — пульс времени",
      "Metro — The Pulse of Time"
    ],
    "from": "2026-09-23",
    "to": "2027-02-20",
    "url": "https://mamm.art/exhibitions/2026/metro/",
    "description": [
      [
        "Фотографии, архитектурные эскизы и кинохроника показывают, как менялось московское метро с 1930-х годов. Среди ранних работ — «Иллюминация. Схема метро» Александра Родченко, 1932.",
        "Photographs, architectural sketches and newsreels trace the Moscow Metro from the 1930s onwards. Early works include Alexander Rodchenko’s Illumination. Metro Map from 1932."
      ],
      [
        "Сравните свет в первых подземных залах со снимками пассажиров 1960-х. Камера всё чаще задерживается на людях и их повседневных маршрутах.",
        "Compare the lighting of the first underground halls with photographs of passengers from the 1960s. The camera turns increasingly to people and their everyday journeys."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "garage-print-space",
    "venueId": "msk-garage",
    "category": "exhibition",
    "title": [
      "Пространство печати",
      "The Space of Print"
    ],
    "from": "2026-08-26",
    "to": "2027-02-14",
    "url": "https://garagemca.org/open-storage/the-space-of-print",
    "description": [
      [
        "В галерее «Скайлайт» собрано более двухсот зинов российских авторов из библиотеки «Гаража». Эти малотиражные издания художники выпускают и распространяют сами.",
        "The Skylight Gallery brings together more than two hundred zines by Russian authors from the Garage Library. Artists publish and distribute these small editions themselves."
      ],
      [
        "Экспозиция устроена как город. Книги о самонаблюдении занимают целую площадь, для отдельных исследовательских сюжетов отведён переулок.",
        "The display takes the form of a city. Publications about self-reflection fill a square, while individual research projects occupy a side street."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "ekaterina-history-black",
    "venueId": "msk-ekaterina",
    "category": "exhibition",
    "title": [
      "История чёрного цвета",
      "A History of Black"
    ],
    "from": "2026-09-16",
    "to": "2026-11-29",
    "url": "https://ekaterina-foundation.ru/rus/exhibitions/2026/history-of-black/",
    "description": [
      [
        "Дмитрий Гайков и Алёна Дятко собрали в восьми залах произведения более восьмидесяти художников. Около половины работ авторы создали для выставки.",
        "Curators Dmitry Gaikov and Alyona Dyatko brought works by more than eighty artists into eight rooms. The artists made roughly half of the works for the exhibition."
      ],
      [
        "Путь от образа первозданного хаоса к первым пигментам открывал разговор о значениях чёрного. Среди участников были Эрик Булатов, Эдуард Штейнберг и Ольга Тобрелутс.",
        "The route led from images of primordial chaos to the earliest pigments, tracing the meanings of black. Participants included Erik Bulatov, Eduard Steinberg and Olga Tobreluts."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "ovcharenko-kulkov-trivium",
    "venueId": "msk-ovcharenko-winzavod",
    "category": "exhibition",
    "title": [
      "Влад Кульков. Тривиум",
      "Vlad Kulkov. Trivium"
    ],
    "from": "2026-12-02",
    "to": "2027-01-24",
    "url": "https://ovcharenko.art/ru/exhibitions/274-vlad-kulkov-trivium/overview/",
    "description": [
      [
        "Влад Кульков начинает рассказ о выставке с перекрёстка трёх дорог. Дальше появляются тёмная вода, пекари из Экло и паук за кулисами заброшенной сцены.",
        "Vlad Kulkov opens his account of the exhibition at a junction of three roads. Dark water, the bakers of Eeklo and a spider behind an abandoned stage follow."
      ],
      [
        "В списке работ можно проследить, как эти образы переходят в названия. Среди произведений 2026 года — «Пекарь» и «Покой Экло».",
        "The checklist traces these images into the titles of individual works. The 2026 pieces include Baker and Eeklo Sustain."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "triumph-impossible-to-pass-by",
    "venueId": "msk-triumph",
    "category": "exhibition",
    "title": [
      "Невозможно пройти мимо",
      "Impossible to Pass By"
    ],
    "from": "2026-12-01",
    "to": "2026-12-12",
    "url": "https://triumph.gallery/exhibitions/partners/impossible-to-pass-by/",
    "description": [
      [
        "Галерея «Триумф» предложила художникам и фотографам взглянуть на город с непривычного ракурса. Фотографы выбрали для этой серии три здания Capital Group.",
        "Triumph Gallery invited artists and photographers to look at the city from unfamiliar angles. The photographers focused on three buildings developed by Capital Group."
      ],
      [
        "В подборке галереи можно сопоставить горизонтальный «Бадаевский» Глеба Леонова с его вертикальной работой «Мимоходом». Первая работа имеет размер 110 × 165 см, вторая — 165 × 110 см.",
        "Compare Gleb Leonov’s horizontal Badayevsky with his vertical In Passing. One measures 110 × 165 cm, the other 165 × 110 cm."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "gisich-ragimov-dream",
    "venueId": "spb-marina-gisich",
    "category": "exhibition",
    "title": [
      "Керим Рагимов. Мечта",
      "Kerim Ragimov. The Dream"
    ],
    "from": "2026-11-28",
    "to": "2027-02-14",
    "url": "https://www.gisich.com/ru/exhibitions/572/",
    "description": [
      [
        "В главном зале галереи Марины Гисич показана новая подборка из «Человеческого проекта». Для больших полотен Керим Рагимов выбирает фотографии из журналов, интернета и частных архивов.",
        "The main room at Marina Gisich Gallery presents a new selection from the Human Project. Kerim Ragimov draws on photographs from magazines, the internet and private archives for these large paintings."
      ],
      [
        "Вторая часть, «Мечта: пыльца», возвращает к 1990-м. Тогда художник нередко писал на бытовых тканях, которые растягивал прямо на стене.",
        "The second part, Dream: Pollen, returns to the 1990s. At the time Ragimov often painted on household fabrics stretched directly on the wall."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "pop-off-art-grigoryev-polyphony",
    "venueId": "msk-pop-off-art-winzavod",
    "category": "exhibition",
    "title": [
      "Алексей Григорьев. Полифония форм",
      "Alexey Grigoriev. Polyphony of Forms"
    ],
    "from": "2026-12-09",
    "to": "2027-01-20",
    "url": "https://www.popoffart.com/exhibitions/2026/polifoniya-form",
    "description": [
      [
        "На Винзаводе галерея pop/off/art показывает около двадцати металлических скульптур Алексея Григорьева и его графику. На поверхности фигур остаются видны арматура и сварные швы.",
        "At Winzavod, pop/off/art presents around twenty metal sculptures by Alexey Grigoriev alongside his works on paper. Reinforcing bars and weld seams remain visible on the figures."
      ],
      [
        "Фёдор Веткалов написал для выставки звуковую композицию. В ней мелодические фразы встречаются с металлическим шумом повседневных предметов.",
        "Fedor Vetkalov composed a sound work for the exhibition. It brings melodic phrases together with metallic noises drawn from everyday life."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "hermitage-days-palace-square",
    "category": "date",
    "venueId": "spb-hermitage-general-staff",
    "title": [
      "Дни Эрмитажа. Петербург. Здесь остаются имена",
      "Hermitage Days. Petersburg. The Names Remain"
    ],
    "url": "https://hermitageday.ru/archive/2026-peterburg/",
    "description": [
      [
        "На два вечера фасад Главного штаба стал экраном. Световые проекции заняли двадцать колонн и 228 окон со стороны Дворцовой площади.",
        "For two evenings the General Staff Building became a screen. Projections spanned twenty columns and 228 windows facing Palace Square."
      ],
      [
        "В спектакле стихи, музыка и научные формулы складывались в портрет города. В те же вечера здесь показывали работы финалистов конкурса «Страна СВЕТА».",
        "Poetry, music and mathematical formulas formed a portrait of the city. The same evenings featured work by the finalists of the Land of Light media art competition."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "from": "2026-12-05",
    "to": "2026-12-06"
  }
];

// Calendar dates are civil days at the venue. A show closing in New York
// can still be open after midnight in Moscow.
/** @type {Record<string,string>} */
const OV_TIME_ZONES={
  Moscow:'Europe/Moscow','Saint Petersburg':'Europe/Moscow',Chelyabinsk:'Asia/Yekaterinburg',
  Paris:'Europe/Paris',London:'Europe/London','New York':'America/New_York',
  Basel:'Europe/Zurich',Venice:'Europe/Rome',Tokyo:'Asia/Tokyo'
};
/** @param {string} city @param {Date} at */
function ovVenueDay(city,at){
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:OV_TIME_ZONES[city],year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(at);
  return ['year','month','day'].map(k=>parts.find(p=>p.type===k)?.value).join('-');
}
